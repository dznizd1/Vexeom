import { createClient } from '@supabase/supabase-js';
export default async function handler(req, res) {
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
