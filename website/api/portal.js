import Stripe from 'stripe';
import { whoami, customersFor } from './account.js';

const ATLAS = { product: 'prod_UkmdMp7M1RKo9f', price: 'price_1Uiu3MJIAO3tY6L9DIz2OmcK' };
const CITADEL = { product: 'prod_UkOdc3tXboP9f5', price: 'price_1Uiu3bJIAO3tY6L9CqrTx0bv' };
const BACK = 'https://vexeom.com/account.html';

async function portalConfig(stripe) {
  const list = await stripe.billingPortal.configurations.list({ active: true, limit: 20 });
  const found = list.data.find(c => c.metadata && c.metadata.source === 'vexeom' && c.metadata.v === '2');
  if (found) return found.id;
  const c = await stripe.billingPortal.configurations.create({
    business_profile: { headline: 'Manage your Vexeom membership' },
    features: {
      invoice_history: { enabled: true },
      payment_method_update: { enabled: true },
      customer_update: { enabled: true, allowed_updates: ['email', 'name'] },
      subscription_cancel: { enabled: true, mode: 'at_period_end', cancellation_reason: { enabled: false } },
      subscription_update: {
        enabled: true, default_allowed_updates: ['price'], proration_behavior: 'always_invoice',
        products: [{ product: ATLAS.product, prices: [ATLAS.price] }, { product: CITADEL.product, prices: [CITADEL.price] }]
      }
    },
    metadata: { source: 'vexeom', v: '2' }
  });
  return c.id;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const who = await whoami(req);
  if (!who) return res.status(401).json({ error: 'Not signed in' });
  try {
    const customers = await customersFor(who.supabase, who.email);
    if (!customers.length) return res.status(404).json({ error: 'No billing profile found' });
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const params = { customer: customers[0], configuration: await portalConfig(stripe), return_url: BACK };
    if ((req.body || {}).action === 'upgrade') {
      let found = null;
      for (const customer of customers) {
        const subs = await stripe.subscriptions.list({ customer, status: 'active', limit: 5 });
        const sub = subs.data.find(s => s.items.data[0] && s.items.data[0].price.id !== CITADEL.price);
        if (sub) { found = { customer, sub }; break; }
      }
      if (!found) return res.status(400).json({ error: 'No upgradable plan' });
      params.customer = found.customer;
      params.flow_data = {
        type: 'subscription_update_confirm',
        subscription_update_confirm: { subscription: found.sub.id, items: [{ id: found.sub.items.data[0].id, price: CITADEL.price, quantity: 1 }] },
        after_completion: { type: 'redirect', redirect: { return_url: BACK + '?upgraded=1' } }
      };
    }
    const session = await stripe.billingPortal.sessions.create(params);
    return res.status(200).json({ url: session.url });
  } catch (e) {
    console.error('portal error:', e.message);
    return res.status(500).json({ error: 'Unable to open billing' });
  }
}
