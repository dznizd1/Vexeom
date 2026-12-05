import Stripe from 'stripe';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { tier, embedded } = req.body;

  const priceMap = {
    atlas: 'price_1Uiu3MJIAO3tY6L9DIz2OmcK',
    citadel: 'price_1Uiu3bJIAO3tY6L9CqrTx0bv'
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
        line_items: [{ price: priceId, quantity: 1 }],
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
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${base}/full-assessment.html?session_id={CHECKOUT_SESSION_ID}&tier=${tier}`,
      cancel_url: `${base}/access.html`,
    });

    return res.status(200).json({ url: session.url });

  } catch (err) {
    console.error('Stripe error:', err);
    return res.status(500).json({ error: 'Failed to create checkout session' });
  }
}
