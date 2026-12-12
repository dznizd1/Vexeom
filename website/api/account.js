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

export async function lifetimeOrders(sb, email, stripe) {
  const safe = email.replace(/[\\%_]/g, '\\$&');
  const { data } = await sb.from('orders').select('stripe_session_id,amount_total,created_at').ilike('email', safe).eq('tier', 'citadel').eq('status', 'paid');
  const out = [];
  for (const o of data || []) {
    try {
      const s = await stripe.checkout.sessions.retrieve(o.stripe_session_id, { expand: ['payment_intent.latest_charge'] });
      const ch = s.payment_intent && s.payment_intent.latest_charge;
      if (s.payment_status === 'paid' && !(ch && (ch.refunded || ch.amount_refunded > 0))) out.push(o);
    } catch (e) { console.error('lifetime check error:', e.message); }
  }
  return out;
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && !(req.method === 'POST' && req.query && req.query.view === 'prefs')) return res.status(405).end();
  const who = await whoami(req);
  if (!who) return res.status(401).json({ error: 'Not signed in' });
  const view = req.query && req.query.view;
  if (view === 'prefs') {
    try {
      if (req.method === 'POST') {
        const on = !!(req.body && req.body.daily);
        if (on) await who.supabase.from('subscribers').upsert({ email: who.email, source: 'account', consent_text: 'Turned on in account settings.', consent_at: new Date().toISOString(), unsubscribed_at: null }, { onConflict: 'email' });
        else await who.supabase.from('subscribers').update({ unsubscribed_at: new Date().toISOString() }).eq('email', who.email);
        return res.status(200).json({ daily: on });
      }
      const { data } = await who.supabase.from('subscribers').select('unsubscribed_at').eq('email', who.email).maybeSingle();
      return res.status(200).json({ daily: !!data && !data.unsubscribed_at });
    } catch (e) { console.error('prefs error:', e.message); return res.status(500).json({ error: 'Unable to save' }); }
  }
  if (view === 'invoices' || view === 'export') {
    try {
      if (view === 'invoices') {
        const customers = await customersFor(who.supabase, who.email);
        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
        const out = [];
        for (const customer of customers) {
          const inv = await stripe.invoices.list({ customer, limit: 24 });
          inv.data.forEach(i => out.push({ number: i.number, created: i.created * 1000, amount: (i.amount_paid || i.total || 0) / 100, currency: i.currency, status: i.status, url: i.hosted_invoice_url }));
        }
        out.sort((x, y) => y.created - x.created);
        return res.status(200).json({ invoices: out });
      }
      const { data: results } = await who.supabase.from('member_results').select('created_at,scores').eq('email', who.email).order('created_at');
      const { data: sub } = await who.supabase.from('subscribers').select('created_at,unsubscribed_at,source').eq('email', who.email).maybeSingle();
      return res.status(200).json({ email: who.email, exported_at: new Date().toISOString(), saved_results: results || [], daily_brief_subscription: sub || null });
    } catch (e) { console.error('account view error:', e.message); return res.status(500).json({ error: 'Unable to load' }); }
  }
  if (req.query && req.query.view === 'org') {
    try {
      const { data: admins } = await who.supabase.from('org_admins').select('org_id, organisations(name, join_code)').eq('email', who.email);
      const orgs = [];
      for (const ad of admins || []) {
        const { data: stats } = await who.supabase.rpc('org_group_stats', { p_org: ad.org_id });
        const { count } = await who.supabase.from('survey_responses').select('id', { count: 'exact', head: true }).eq('org_id', ad.org_id);
        orgs.push({ name: ad.organisations.name, code: ad.organisations.join_code, responses: (count || 0) >= 10 ? count : null, stats: stats || [] });
      }
      return res.status(200).json({ orgs });
    } catch (e) { console.error('org view error:', e.message); return res.status(500).json({ error: 'Unable to load organisation' }); }
  }
  try {
    const customers = await customersFor(who.supabase, who.email);
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const memberships = [];
    for (const customer of customers) {
      const subs = await stripe.subscriptions.list({ customer, status: 'all', limit: 10 }); // Stripe allows 4 expand levels max; product fetched below
      for (const s of subs.data) {
        const item = s.items.data[0];
        const price = item && item.price;
        let product = price && price.product;
        if (typeof product === 'string') { try { product = await stripe.products.retrieve(product); } catch (e) { product = null; } }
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
    (await lifetimeOrders(who.supabase, who.email, stripe)).forEach(o => memberships.push({ plan: 'Citadel', status: 'active', amount: o.amount_total != null ? o.amount_total / 100 : null, currency: 'gbp', renews: null, cancelAtPeriodEnd: false, started: Date.parse(o.created_at) || null, oneTime: true }));
    memberships.sort((a, b) => (b.started || 0) - (a.started || 0));
    return res.status(200).json({ email: who.email, memberships, canManage: customers.length > 0 });
  } catch (e) {
    console.error('account error:', e.message);
    return res.status(500).json({ error: 'Unable to load your account', detail: e.message });
  }
}
