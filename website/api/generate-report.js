export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const hits = (globalThis.__vxRate = globalThis.__vxRate || new Map());
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 3600000);
  if (recent.length >= 15) return res.status(429).json({ error: 'Too many requests' });
  hits.set(ip, recent.concat(now));
  if (!['https://vexeom.com', 'https://www.vexeom.com'].includes(req.headers.origin || '')) return res.status(403).json({ error: 'Forbidden' });
  const { prompt } = req.body || {};
  if (typeof prompt !== 'string' || prompt.length > 12000) return res.status(400).json({ error: 'Invalid prompt' });

  if (!prompt) {
    return res.status(400).json({ error: 'Missing prompt' });
  }

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: 'openai/gpt-oss-120b',
        reasoning_effort: 'low',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 4000
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Groq API error:', data);
      return res.status(response.status).json({ error: 'Groq API error', details: data });
    }

    const text = data.choices?.[0]?.message?.content || '';
    return res.status(200).json({ text });

  } catch (err) {
    console.error('Server error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
