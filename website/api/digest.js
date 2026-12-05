import { createClient } from '@supabase/supabase-js';
const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export default async function handler(req, res) {
  if (!process.env.CRON_SECRET || req.headers.authorization !== 'Bearer ' + process.env.CRON_SECRET) return res.status(401).json({ error: 'Unauthorised' });
  const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
  const since = new Date(Date.now() - 30 * 3600000).toISOString();
  const { data: items } = await sb.from('news_items').select('source,title,url,why,published_at').gte('created_at', since).order('published_at', { ascending: false }).limit(8);
  if (!items || !items.length) return res.status(200).json({ sent: 0, reason: 'no news today' });
  const { data: subs } = await sb.from('subscribers').select('email,unsub_token').is('unsubscribed_at', null).limit(5000);
  if (!subs || !subs.length) return res.status(200).json({ sent: 0, reason: 'no subscribers' });
  const day = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const rows = items.map(i => '<tr><td style="padding:16px 0;border-bottom:1px solid #12263A"><div style="font-family:monospace;font-size:10px;letter-spacing:2px;color:#8296AB">' + esc(i.source).toUpperCase() + '</div><a href="' + esc(i.url) + '" style="color:#E8EDF2;font-size:17px;line-height:1.4;text-decoration:none">' + esc(i.title) + '</a>' + (i.why ? '<div style="margin-top:8px;padding:10px 14px;background:#0A1320;border-left:2px solid #2BC4E8;color:#8296AB;font-size:13px;line-height:1.6">' + esc(i.why) + '</div>' : '') + '</td></tr>').join('');
  const mail = s => {
    const link = 'https://vexeom.com/api/unsubscribe?t=' + s.unsub_token;
    const html = '<div style="background:#050B14;padding:32px 12px;font-family:Helvetica,Arial,sans-serif"><div style="max-width:560px;margin:0 auto;background:#0A1320;border-top:3px solid #2BC4E8;padding:32px"><div style="font-family:monospace;letter-spacing:5px;color:#E8EDF2;font-size:18px">VEX<span style="color:#2BC4E8">E</span>OM</div><div style="font-family:monospace;font-size:10px;letter-spacing:3px;color:#8296AB;margin:6px 0 22px">DAILY BRIEF — ' + esc(day).toUpperCase() + '</div><table width="100%" cellpadding="0" cellspacing="0">' + rows + '</table><p style="font-size:11px;line-height:1.7;color:#8296AB;margin-top:24px">Headlines link to their original publishers. Notes are AI-generated from the headline and summary, are not editorial reporting and are not career advice.<br/><a href="' + link + '" style="color:#2BC4E8">Unsubscribe</a> at any time.</p></div></div>';
    return { from: 'Vexeom <info@vexeom.com>', to: [s.email], subject: 'Vexeom Daily Brief — ' + day, html, headers: { 'List-Unsubscribe': '<' + link + '>', 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } };
  };
  let sent = 0, failed = 0;
  for (let i = 0; i < subs.length; i += 100) {
    const batch = subs.slice(i, i + 100).map(mail);
    try {
      const r = await fetch('https://api.resend.com/emails/batch', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + process.env.RESEND_API_KEY }, body: JSON.stringify(batch) });
      if (r.ok) sent += batch.length; else { failed += batch.length; console.error('digest batch failed: HTTP ' + r.status); }
    } catch (e) { failed += batch.length; console.error('digest error:', e.message); }
  }
  return res.status(200).json({ sent, failed });
}
