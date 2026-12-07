import { whoami } from './account.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  const who = await whoami(req);
  if (!who) return res.status(401).json({ error: 'Not signed in' });
  const { data, error } = await who.supabase.from('member_results').select('id,created_at,scores').eq('email', who.email).order('created_at', { ascending: false }).limit(60);
  if (error) { console.error(error); return res.status(500).json({ error: 'Unable to load' }); }
  return res.status(200).json({ items: data });
}
