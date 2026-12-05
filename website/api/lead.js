const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY
);

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const ip0 = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x'; const hh = (globalThis.__vxL = globalThis.__vxL || new Map()); const rr = (hh.get(ip0) || []).filter(t => Date.now() - t < 3600000); if (rr.length >= 10) return res.status(429).json({ error: 'Too many requests' }); hh.set(ip0, rr.concat(Date.now()));
  const { email, name, source, details } = req.body || {};
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ error: 'Valid email required' });
  }
  const { error } = await supabase.from('leads').insert({ email, name, source, details: (details && typeof details === 'object') ? details : null });
  if (error) {
    console.error(error);
    return res.status(500).json({ error: 'Could not save' });
  }
  return res.status(200).json({ ok: true });
};
