import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
  const since = new Date(Date.now() - 14 * 86400000).toISOString();
  const { data, error } = await supabase
    .from('news_items')
    .select('source,title,url,summary,published_at,why')
    .gte('published_at', since)
    .order('published_at', { ascending: false })
    .limit(24);
  if (error) { console.error(error); return res.status(500).json({ error: 'unavailable' }); }
  res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=3600');
  return res.status(200).json({ items: data });
}
