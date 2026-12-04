import { whoami } from './account.js';

export default async function handler(req, res) {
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
