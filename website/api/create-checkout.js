import Stripe from 'stripe';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { tier, embedded } = req.body;

  if (tier === 'organisation') {
    const seatPrice = process.env.ORG_SEAT_PRICE;
    const ob = req.body || {};
    const seats = Math.min(5000, Math.max(10, parseInt(ob.seats, 10) || 0));
    const orgName = String(ob.org_name || '').trim().slice(0, 120);
    const mail = String(ob.email || '').trim().toLowerCase();
    if (!seatPrice || !seatPrice.startsWith('price_')) return res.status(503).json({ error: 'Organisation plans are not available yet. Please enquire.' });
    if (!orgName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return res.status(400).json({ error: 'Enter your organisation name and a valid work email.' });
    try {
      const st = new Stripe(process.env.STRIPE_SECRET_KEY);
      const os = await st.checkout.sessions.create({
        mode: 'subscription', customer_email: mail, billing_address_collection: 'required', allow_promotion_codes: true,
        line_items: [{ price: seatPrice, quantity: seats }],
        metadata: { tier: 'organisation', org_name: orgName, seats: String(seats) },
        success_url: 'https://vexeom.com/organisations.html?paid=1', cancel_url: 'https://vexeom.com/organisations.html'
      });
      return res.status(200).json({ url: os.url });
    } catch (e) { console.error('org checkout error:', e.message); return res.status(500).json({ error: 'Could not start checkout' }); }
  }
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
