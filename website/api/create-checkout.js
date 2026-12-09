import Stripe from 'stripe';

const ATLAS_ITEM = { quantity: 1, price_data: { currency: 'gbp', unit_amount: 4999, recurring: { interval: 'month' }, product_data: { name: 'Vexeom Atlas', description: 'Monthly membership: full pilot survey reports, written guidance, saved results and trend, member account. Renews monthly until cancelled.' } } };

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { tier, embedded } = req.body;

    if (tier === 'citadel') {
    try {
      const st = new Stripe(process.env.STRIPE_SECRET_KEY);
      const cb = ['https://vexeom.com', 'https://www.vexeom.com'].includes(req.headers.origin) ? req.headers.origin : 'https://vexeom.com';
      const cp = {
        mode: 'payment', customer_creation: 'always', invoice_creation: { enabled: true }, billing_address_collection: 'auto', allow_promotion_codes: true,
        metadata: { tier: 'citadel' },
        line_items: [{ quantity: 1, price_data: { currency: 'gbp', unit_amount: parseInt(process.env.CITADEL_PRICE_PENCE, 10) || 19999, product_data: { name: 'Vexeom Citadel', description: 'One-time payment. Permanent member access to the full pilot survey, written guidance and saved results. No renewals.' } } }],
        custom_text: { submit: { message: 'One-time payment in GBP with no renewals. By purchasing you ask us to give you access immediately and acknowledge that your 14-day right to cancel ends once access has been provided.' } }
      };
      if (embedded) {
        const es = await st.checkout.sessions.create({ ...cp, ui_mode: 'embedded', return_url: cb + '/paid.html?session_id={CHECKOUT_SESSION_ID}&tier=citadel' });
        return res.status(200).json({ clientSecret: es.client_secret });
      }
      const hs = await st.checkout.sessions.create({ ...cp, success_url: cb + '/paid.html?session_id={CHECKOUT_SESSION_ID}&tier=citadel', cancel_url: cb + '/access.html' });
      return res.status(200).json({ url: hs.url });
    } catch (e) { console.error('citadel checkout error:', e.message); return res.status(500).json({ error: 'Failed to create checkout session' }); }
  }
  const priceMap = {
    atlas: 'price_1Uiu3MJIAO3tY6L9DIz2OmcK'
  };

  const priceId = priceMap[tier];

  if (!priceId) {
    return res.status(400).json({ error: 'Invalid tier' });
  }

  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const base = ['https://vexeom.com', 'https://www.vexeom.com'].includes(req.headers.origin) ? req.headers.origin : 'https://vexeom.com';

    if (embedded) {
      const emb = await stripe.checkout.sessions.create({
        ui_mode: 'embedded',
        custom_text: { submit: { message: 'Monthly subscription billed in GBP and renewing until you cancel. By subscribing you ask us to start your membership immediately and acknowledge that your 14-day right to cancel ends once the service has been fully provided. See our terms and privacy policy at vexeom.com.' } },
        mode: 'subscription',
        metadata: { tier },
        billing_address_collection: 'auto',
        allow_promotion_codes: true,
        line_items: [ATLAS_ITEM],
        return_url: `${base}/paid.html?session_id={CHECKOUT_SESSION_ID}&tier=${tier}`
      });
      return res.status(200).json({ clientSecret: emb.client_secret });
    }
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      metadata: { tier },
      billing_address_collection: 'auto',
      allow_promotion_codes: true,
      custom_text: { submit: { message: 'Billed monthly in GBP. Payments secured by Stripe.' } },
      line_items: [ATLAS_ITEM],
      success_url: `${base}/full-assessment.html?session_id={CHECKOUT_SESSION_ID}&tier=${tier}`,
      cancel_url: `${base}/access.html`,
    });

    return res.status(200).json({ url: session.url });

  } catch (err) {
    console.error('Stripe error:', err);
    return res.status(500).json({ error: 'Failed to create checkout session' });
  }
}
