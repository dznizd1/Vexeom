import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

export async function whoami(req) {
  const token = (req.headers.authorization || '').replace(/^Bearer /, '');
  if (!token) return null;
  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
  const { data, error } = await supabase.auth.getUser(token);
  const u = data && data.user;
  if (error || !u || !u.email || !u.email_confirmed_at) return null;
  return { supabase, email: u.email.toLowerCase() };
}

export async function customersFor(supabase, email) {
  const safe = email.replace(/[\\%_]/g, '\\$&');
  const { data } = await supabase.from('orders').select('stripe_customer_id,created_at').ilike('email', safe).order('created_at', { ascending: false });
  const seen = new Set();
  return (data || []).map(o => o.stripe_customer_id).filter(c => c && !seen.has(c) && seen.add(c));
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  const who = await whoami(req);
  if (!who) return res.status(401).json({ error: 'Not signed in' });
  try {
    const customers = await customersFor(who.supabase, who.email);
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const memberships = [];
    for (const customer of customers) {
      const subs = await stripe.subscriptions.list({ customer, status: 'all', limit: 10, expand: ['data.items.data.price.product'] });
      for (const s of subs.data) {
        const item = s.items.data[0];
        const price = item && item.price;
        const product = price && price.product;
        memberships.push({
          plan: (product && product.name) || 'Membership',
          status: s.status,
          amount: price && price.unit_amount != null ? price.unit_amount / 100 : null,
          currency: price ? price.currency : 'gbp',
          renews: (s.current_period_end || (item && item.current_period_end) || 0) * 1000 || null,
          cancelAtPeriodEnd: !!s.cancel_at_period_end,
          started: s.start_date ? s.start_date * 1000 : null
        });
      }
    }
    memberships.sort((a, b) => (b.started || 0) - (a.started || 0));
    return res.status(200).json({ email: who.email, memberships, canManage: customers.length > 0 });
  } catch (e) {
    console.error('account error:', e.message);
    return res.status(500).json({ error: 'Unable to load your account', detail: e.message });
  }
}
