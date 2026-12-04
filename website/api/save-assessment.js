import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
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
