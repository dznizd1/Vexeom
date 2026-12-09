import Stripe from 'stripe';

const PLANS = {
  atlas: { amount: 4999, name: 'Vexeom Atlas', description: 'Monthly membership: full pilot survey reports, written guidance, saved results and trend, shareable result card. Renews monthly until cancelled.' },
  citadel: { amount: 19999, name: 'Vexeom Citadel', description: 'Monthly professional membership: everything in Atlas, plus downloadable PDF reports and priority email support. Renews monthly until cancelled.' }
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { tier, embedded } = req.body || {};
  const plan = PLANS[tier];
  if (!plan) return res.status(400).json({ error: 'Invalid tier' });
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const base = ['https://vexeom.com', 'https://www.vexeom.com'].includes(req.headers.origin) ? req.headers.origin : 'https://vexeom.com';
    const common = {
      mode: 'subscription', metadata: { tier }, billing_address_collection: 'auto', allow_promotion_codes: true,
      line_items: [{ quantity: 1, price_data: { currency: 'gbp', unit_amount: plan.amount, recurring: { interval: 'month' }, product_data: { name: plan.name, description: plan.description } } }],
      custom_text: { submit: { message: 'Monthly subscription billed in GBP and renewing until you cancel. By subscribing you ask us to start your membership immediately and acknowledge that your 14-day right to cancel ends once the service has been fully provided.' } }
    };
    if (embedded) {
      const es = await stripe.checkout.sessions.create({ ...common, ui_mode: 'embedded', return_url: base + '/paid.html?session_id={CHECKOUT_SESSION_ID}&tier=' + tier });
      return res.status(200).json({ clientSecret: es.client_secret });
    }
    const hs = await stripe.checkout.sessions.create({ ...common, success_url: base + '/paid.html?session_id={CHECKOUT_SESSION_ID}&tier=' + tier, cancel_url: base + '/access.html' });
    return res.status(200).json({ url: hs.url });
  } catch (err) {
    console.error('Stripe error:', err);
    return res.status(500).json({ error: 'Failed to create checkout session' });
  }
}
