import { createClient } from '@supabase/supabase-js';

const CORE = [
  ['c1', 'fatigue', "I feel tired even after a normal night's sleep."],
  ['c2', 'fatigue', 'I have made, or nearly made, a mistake because I was tired.'],
  ['c3', 'workload', 'My workload is more than I can comfortably manage.'],
  ['c4', 'workload', 'I do not get enough time to complete tasks properly.'],
  ['c5', 'finance', 'I worry about money in a way that affects my work or rest.'],
  ['c6', 'finance', 'An unexpected cost would put me under real strain.'],
  ['c7', 'security', 'I worry about losing my job or my contract.'],
  ['c8', 'morale', 'I feel less motivated by this work than I used to.'],
  ['c9', 'voice', 'I hesitate to report mistakes or concerns at work.'],
  ['c10', 'voice', 'I feel I would be blamed if I raised a safety concern.'],
  ['c11', 'balance', 'My work schedule makes family or personal life hard to sustain.'],
  ['c12', 'retention', 'I have seriously thought about leaving my current role in the past three months.']
];
const ROLES = {
  pilot: { label: 'Pilot or cadet', q: [
    ['p1', 'Training or type-rating costs are putting me under financial pressure.'],
    ['p2', 'My roster leaves too little recovery time between duties.'],
    ['p3', 'I worry about passing my next check or licence renewal.'],
    ['p4', 'I feel pressure to fly when I am not fully fit to.'],
    ['p5', 'I am uncertain about my route into, or progression within, an airline.'],
    ['p6', 'Irregular duty times are disrupting my sleep.']] },
  engineer: { label: 'Engineer or maintenance technician', q: [
    ['e1', 'Time pressure leaves me feeling rushed on maintenance tasks.'],
    ['e2', 'My shifts or hours do not give me enough rest.'],
    ['e3', 'I have been asked to complete or sign off work I was not comfortable with.'],
    ['e4', 'Tool, part or staffing shortages make my job harder.'],
    ['e5', 'I worry about my licence or authorisation status.'],
    ['e6', 'The physical demands of the job leave me exhausted or in pain.']] },
  ground: { label: 'Airport, ground handling or support staff', q: [
    ['g1', 'The physical demands of my work leave me exhausted or in pain.'],
    ['g2', 'My shift pattern changes at short notice.'],
    ['g3', 'I feel pressure to work faster than is safe.'],
    ['g4', 'My pay does not cover my basic living costs.'],
    ['g5', 'I have felt unsafe or unsupported at work.'],
    ['g6', 'I am unsure whether my hours or contract will continue.']] }
};
const LABELS = { fatigue: 'Fatigue and sleep', workload: 'Workload', finance: 'Financial pressure', security: 'Job security', morale: 'Morale and purpose', voice: 'Speaking up safely', balance: 'Work-life balance', retention: 'Intent to stay', role: 'Role-specific pressure' };
const lim = (k, n) => { const h = (globalThis.__vxSv = globalThis.__vxSv || new Map()); const now = Date.now(); const r = (h.get(k) || []).filter(t => now - t < 3600000); if (r.length >= n) return false; h.set(k, r.concat(now)); return true; };

function questionsFor(role) {
  return [...CORE.map(([id, ind, t]) => ({ id, text: t })), ...ROLES[role].q.map(([id, t]) => ({ id, text: t }))];
}
function score(role, answers) {
  const sums = {}, cnt = {};
  const add = (ind, v) => { sums[ind] = (sums[ind] || 0) + v; cnt[ind] = (cnt[ind] || 0) + 1; };
  CORE.forEach(([id, ind]) => add(ind, answers[id]));
  ROLES[role].q.forEach(([id]) => add('role', answers[id]));
  const out = {};
  Object.keys(sums).forEach(k => { out[k] = Math.round(((sums[k] / cnt[k]) - 1) / 4 * 100); });
  const vals = Object.values(out);
  out.overall = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  return out;
}

export default async function handler(req, res) {
  const role = String((req.query && req.query.role) || (req.body && req.body.role) || '');
  if (req.method === 'GET') {
    if (!ROLES[role]) return res.status(200).json({ roles: Object.keys(ROLES).map(k => ({ id: k, label: ROLES[k].label })) });
    return res.status(200).json({ role, questions: questionsFor(role), labels: LABELS });
  }
  if (req.method !== 'POST') return res.status(405).end();
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';
  if (!lim(ip, 30)) return res.status(429).json({ error: 'Too many requests' });
  if (!ROLES[role]) return res.status(400).json({ error: 'Choose a role' });
  const answers = (req.body && req.body.answers) || {};
  for (const q of questionsFor(role)) if (!Number.isInteger(answers[q.id]) || answers[q.id] < 1 || answers[q.id] > 5) return res.status(400).json({ error: 'Please answer every question' });
  const scores = score(role, answers);
  let shared = false;
  const code = String((req.body && req.body.org_code) || '').trim().toUpperCase();
  if (code && req.body.share === true) {
    try {
      const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
      const { data: org } = await sb.from('organisations').select('id').eq('join_code', code).maybeSingle();
      if (!org) return res.status(400).json({ error: 'That organisation code was not recognised.' });
      const { error } = await sb.from('survey_responses').insert({ org_id: org.id, role, scores });
      if (error) { console.error(error); return res.status(500).json({ error: 'Could not save' }); }
      shared = true;
    } catch (e) { console.error('survey error:', e.message); return res.status(500).json({ error: 'Could not save' }); }
  }
  return res.status(200).json({ scores, labels: LABELS, shared });
}
