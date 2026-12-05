import { createClient } from '@supabase/supabase-js';
const lim = (k, n) => { const h = (globalThis.__vxS = globalThis.__vxS || new Map()); const now = Date.now(); const r = (h.get(k) || []).filter(t => now - t < 3600000); if (r.length >= n) return false; h.set(k, r.concat(now)); return true; };
const clip = (v, n) => String(v || '').trim().slice(0, n) || null;
async function subscribe(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';
  if (!lim(ip, 5)) return res.status(429).json({ error: 'Too many requests. Please try again later.' });
  const b = req.body || {};
  if (b.website) return res.status(200).json({ ok: true });
  const email = String(b.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return res.status(400).json({ error: 'Enter a valid email address.' });
  if (b.consent !== true) return res.status(400).json({ error: 'Please tick the consent box.' });
  const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
  const row = { email, first_name: clip(b.first_name, 80), last_name: clip(b.last_name, 80), phone: clip(b.phone, 40), job_title: clip(b.job_title, 120), company: clip(b.company, 160), source: clip(b.source, 40), consent_text: 'I agree to receive daily emails from Vexeom. I can unsubscribe at any time.', consent_at: new Date().toISOString(), unsubscribed_at: null };
  Object.keys(row).forEach(k => { if (row[k] === null && k !== 'unsubscribed_at') delete row[k]; });
  try {
    const { data: prev } = await sb.from('subscribers').select('id,unsubscribed_at').eq('email', email).maybeSingle();
    const isNew = !prev || !!prev.unsubscribed_at;
    const { data, error } = await sb.from('subscribers').upsert(row, { onConflict: 'email' }).select('unsub_token').single();
    if (error) { console.error(error); return res.status(500).json({ error: 'Something went wrong.' }); }
    if (isNew) {
      const link = 'https://vexeom.com/api/unsubscribe?t=' + data.unsub_token;
      const html = '<div style="background:#050B14;padding:32px 12px;font-family:Helvetica,Arial,sans-serif"><div style="max-width:520px;margin:0 auto;background:#0A1320;border-top:3px solid #2BC4E8;padding:32px;color:#8296AB;line-height:1.7"><div style="font-family:monospace;letter-spacing:5px;color:#E8EDF2;font-size:18px;margin-bottom:20px">VEX<span style="color:#2BC4E8">E</span>OM</div><h2 style="color:#E8EDF2;font-weight:600;margin:0 0 10px">You are subscribed.</h2><p>You will receive our daily aerospace career intelligence. Thank you for joining.</p><p style="font-size:12px;margin-top:24px">Not you, or no longer interested? <a href="' + link + '" style="color:#2BC4E8">Unsubscribe</a> at any time.</p></div></div>';
      await fetch('https://api.resend.com/emails', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + process.env.RESEND_API_KEY }, body: JSON.stringify({ from: 'Vexeom <info@vexeom.com>', to: [email], subject: 'Welcome to Vexeom', html }) });
    }
    return res.status(200).json({ ok: true });
  } catch (e) { console.error('subscribe error:', e.message); return res.status(500).json({ error: 'Something went wrong.' }); }
}

async function unsub(req, res) {
  const t = String((req.query && req.query.t) || '');
  let msg = 'This unsubscribe link is not valid.';
  if (/^[0-9a-f]{36}$/.test(t)) {
    const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
    const { error } = await sb.from('subscribers').update({ unsubscribed_at: new Date().toISOString() }).eq('unsub_token', t);
    msg = error ? 'Something went wrong. Please email info@vexeom.com.' : 'You have been unsubscribed. You will receive no further emails.';
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.status(200).send('<!DOCTYPE html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;background:#050B14;color:#E8EDF2;font-family:Helvetica,Arial,sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center;text-align:center;padding:24px"><div><div style="font-family:monospace;letter-spacing:5px;margin-bottom:18px">VEX<span style="color:#2BC4E8">E</span>OM</div><p>' + msg + '</p><p style="margin-top:20px"><a href="https://vexeom.com" style="color:#2BC4E8">Back to vexeom.com</a></p></div></body>');
}

export default function handler(req, res) { return (req.method === 'GET' || (req.query && req.query.t)) ? unsub(req, res) : subscribe(req, res); }
