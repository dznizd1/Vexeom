import Stripe from 'stripe';

const PLANS = {
  atlas: { amount: 9999, mode: 'subscription', name: 'Vexeom Atlas', description: 'Monthly membership: full 20-question survey, all nine indicators, benchmark comparison, priority areas and 90-day plan, saved history, trend and confidential PDF reports. Renews monthly until cancelled.' },
  citadel: { amount: 74999, mode: 'payment', name: 'Vexeom Citadel', description: 'One-time payment. Permanent member access to the full 20-question survey, confidential PDF reports, pressure profile and priority email support. No renewals.' }
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { tier, embedded, action, id } = req.body || {};
  if (action === 'consent') {
    if (typeof id !== 'string' || !/^cs_(live|test)_[A-Za-z0-9]+$/.test(id)) return res.status(400).json({ error: 'Invalid session' });
    try {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
      await stripe.checkout.sessions.update(id, { metadata: { immediate_access_consent: 'yes', consent_at: new Date().toISOString() } });
      return res.status(200).json({ ok: true });
    } catch (err) {
      console.error('Consent record error:', err.message);
      return res.status(200).json({ ok: false });
    }
  }
  const plan = PLANS[tier];
  if (!plan) return res.status(400).json({ error: 'Invalid tier' });
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const base = ['https://vexeom.com', 'https://www.vexeom.com'].includes(req.headers.origin) ? req.headers.origin : 'https://vexeom.com';
    const recurring = plan.mode === 'subscription';
    const common = {
      mode: plan.mode, metadata: { tier, immediate_access_consent: 'pending' }, billing_address_collection: 'auto', allow_promotion_codes: true,
      line_items: [{ quantity: 1, price_data: { currency: 'gbp', unit_amount: plan.amount, ...(recurring ? { recurring: { interval: 'month' } } : {}), product_data: { name: plan.name, description: plan.description } } }],
      ...(recurring ? {} : { customer_creation: 'always', invoice_creation: { enabled: true } }),
      custom_text: { submit: { message: recurring
        ? 'Monthly subscription billed in GBP and renewing until you cancel. By subscribing you ask us to start your membership immediately and acknowledge that your 14-day right to cancel ends once the service has been fully provided.'
        : 'One-time payment in GBP with no renewals. By purchasing you ask us to give you access immediately and acknowledge that your 14-day right to cancel ends once access has been provided.' } }
    };
    if (embedded) {
      const es = await stripe.checkout.sessions.create({ ...common, ui_mode: 'embedded', return_url: base + '/paid.html?session_id={CHECKOUT_SESSION_ID}&tier=' + tier });
      return res.status(200).json({ clientSecret: es.client_secret, id: es.id });
    }
    const hs = await stripe.checkout.sessions.create({ ...common, success_url: base + '/paid.html?session_id={CHECKOUT_SESSION_ID}&tier=' + tier, cancel_url: base + '/access.html' });
    return res.status(200).json({ url: hs.url });
  } catch (err) {
    console.error('Stripe error:', err);
    return res.status(500).json({ error: 'Failed to create checkout session' });
  }
}
