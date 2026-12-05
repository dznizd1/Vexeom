import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';
import { whoami } from './account.js';

async function list(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  const who = await whoami(req);
  if (!who) return res.status(401).json({ error: 'Not signed in' });
  const id = req.query && req.query.id;
  if (id) {
    if (!/^[0-9a-f-]{36}$/.test(id)) return res.status(400).json({ error: 'Bad id' });
    const { data } = await who.supabase.from('assessments').select('id,title,tier,created_at,report').eq('email', who.email).eq('id', id).maybeSingle();
    return data ? res.status(200).json(data) : res.status(404).json({ error: 'Not found' });
  }
  const { data, error } = await who.supabase.from('assessments').select('id,title,tier,created_at').eq('email', who.email).order('created_at', { ascending: false }).limit(50);
  if (error) { console.error(error); return res.status(500).json({ error: 'Unable to load' }); }
  return res.status(200).json({ items: data });
}


async function save(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { session_id, report, title } = req.body || {};
  if (!/^cs_(live|test)_[A-Za-z0-9]+$/.test(session_id || '')) return res.status(400).json({ error: 'Bad session' });
  if (typeof report !== 'string' || report.length < 20 || report.length > 60000) return res.status(400).json({ error: 'Bad report' });
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const s = await stripe.checkout.sessions.retrieve(session_id);
    const paid = s.status === 'complete' && (s.payment_status === 'paid' || s.payment_status === 'no_payment_required');
    const email = s.customer_details && s.customer_details.email;
    if (!paid || !email) return res.status(403).json({ error: 'Not paid' });
    const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
    const { count } = await supabase.from('assessments').select('id', { count: 'exact', head: true }).eq('email', email.toLowerCase());
    if ((count || 0) >= 200) return res.status(429).json({ error: 'Limit reached' });
    const { error } = await supabase.from('assessments').insert({
      email: email.toLowerCase(), tier: (s.metadata && s.metadata.tier) || null, kind: 'full',
      title: String(title || 'Pilot Intelligence Report').slice(0, 120), report, stripe_session_id: session_id
    });
    if (error) { console.error(error); return res.status(500).json({ error: 'Save failed' }); }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('save-assessment error:', e.message);
    return res.status(500).json({ error: 'Save failed' });
  }
}

export default function handler(req, res) { return req.method === 'POST' ? save(req, res) : list(req, res); }
