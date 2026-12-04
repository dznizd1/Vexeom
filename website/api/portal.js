import Stripe from 'stripe';
import { whoami, customersFor } from './account.js';

async function portalConfig(stripe) {
  const list = await stripe.billingPortal.configurations.list({ active: true, limit: 20 });
  const found = list.data.find(c => c.metadata && c.metadata.source === 'vexeom');
  if (found) return found.id;
  const c = await stripe.billingPortal.configurations.create({
    business_profile: { headline: 'Manage your Vexeom membership' },
    features: {
      invoice_history: { enabled: true },
      payment_method_update: { enabled: true },
      customer_update: { enabled: true, allowed_updates: ['email', 'name'] },
      subscription_cancel: { enabled: true, mode: 'at_period_end', cancellation_reason: { enabled: false } }
    },
    metadata: { source: 'vexeom' }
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
    const session = await stripe.billingPortal.sessions.create({
      customer: customers[0],
      configuration: await portalConfig(stripe),
      return_url: 'https://vexeom.com/account.html'
    });
    return res.status(200).json({ url: session.url });
  } catch (e) {
    console.error('portal error:', e.message);
    return res.status(500).json({ error: 'Unable to open billing' });
  }
}
