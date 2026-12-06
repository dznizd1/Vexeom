import Stripe from 'stripe';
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
    ['g6', 'I am unsure whether my hours or contract will continue.']] },
  cabin: { label: 'Cabin crew', q: [
    ['k1', 'My duty and rest patterns leave me exhausted between flights.'],
    ['k2', 'Aggression from passengers is hard for me to shake off.'],
    ['k3', 'Short-notice roster changes make planning my life difficult.'],
    ['k4', 'I feel pressure to keep working when I am unwell.'],
    ['k5', 'My pay does not cover my living costs without extra hours.'],
    ['k6', 'I am unsure my contract, base or route will remain secure.']] },
  atc: { label: 'Air traffic control', q: [
    ['t1', 'Sustained traffic complexity leaves me mentally exhausted after a shift.'],
    ['t2', 'My roster does not give me enough recovery time.'],
    ['t3', 'I have worked when I was not fully fit to hold the responsibility.'],
    ['t4', 'Staffing levels mean I cannot take proper breaks.'],
    ['t5', 'I worry about the effect of an error on my licence or career.'],
    ['t6', 'I find it hard to disconnect after a difficult session.']] },
  facilities: { label: 'Cleaning, catering and facilities staff', q: [
    ['f1', 'The physical demands of my work leave me exhausted or in pain.'],
    ['f2', 'I am given too much to do in the time available.'],
    ['f3', 'My hours change at short notice, or I do not get enough hours.'],
    ['f4', 'My pay does not cover my basic living costs.'],
    ['f5', 'I have been treated without respect at work.'],
    ['f6', 'I am unsure whether my job or contract will continue.']] },
  corporate: { label: 'Finance, commercial and corporate staff', q: [
    ['m1', 'I am under sustained pressure to meet targets or deadlines.'],
    ['m2', 'I regularly work beyond my contracted hours.'],
    ['m3', 'Restructuring or cost cutting makes me worried about my role.'],
    ['m4', 'I do not feel my work is valued.'],
    ['m5', 'I find it hard to switch off from work.'],
    ['m6', 'I would find it hard to raise concerns about decisions I disagree with.']] },
  leader: { label: 'Airport or airline leader', q: [
    ['l1', 'The weight of decisions I carry is affecting my sleep or health.'],
    ['l2', 'I feel isolated in my role.'],
    ['l3', 'Pressure from owners, regulators or investors is hard for me to manage.'],
    ['l4', 'I do not have enough time to look after my own wellbeing.'],
    ['l5', 'I worry that problems in my organisation will be blamed on me.'],
    ['l6', 'I am not confident I would hear about problems early.']] }
};
const LABELS = { fatigue: 'Fatigue and sleep', workload: 'Workload', finance: 'Financial pressure', security: 'Job security', morale: 'Morale and purpose', voice: 'Speaking up safely', balance: 'Work-life balance', retention: 'Intent to stay', role: 'Role-specific pressure' };
const GUIDE = {
  fatigue: ['Tiredness is building. Protect your sleep opportunity, keep a consistent wind-down, and use your employer fatigue reporting route if rest is being squeezed.', 'Fatigue is high and can affect safety and judgement. Report it through your organisation fatigue or safety process, avoid safety-critical work when unfit, and speak to your GP if sleep problems persist.'],
  workload: ['Your workload is stretching you. Agree priorities with your manager and name what can wait.', 'Workload is at a level that is hard to sustain. Raise it formally with your manager or safety representative, with specifics on hours and tasks.'],
  finance: ['Money worries are present. List your fixed costs and use free guidance such as MoneyHelper.', 'Financial pressure is high. Free, impartial help is available from MoneyHelper and Citizens Advice. Ask your employer about support schemes before pressure builds.'],
  security: ['There is some uncertainty about your role. Ask directly what is known, and keep your records and skills current.', 'Job insecurity is high. Understand your contract and rights, keep records, and consider speaking to a union representative or Citizens Advice.'],
  morale: ['Motivation is dipping. Identify what has changed, and discuss variety or development with someone you trust.', 'Morale is low. Talk it through with a trusted colleague or mentor, or your employee assistance programme if you have one.'],
  voice: ['You sometimes hold back concerns. Find one trusted route to raise issues, and check whether your organisation has a just-culture reporting policy.', 'You do not feel safe raising concerns, which is a safety risk in itself. Use confidential reporting routes such as CHIRP, the independent confidential aviation reporting programme, and seek union or representative support.'],
  balance: ['Work is crowding your personal life. Protect one fixed block of personal time each week and be clear about your limits.', 'Work-life balance is severely strained. Discuss roster or schedule options, and tell someone close to you what is happening.'],
  retention: ['You are weighing your options. Write down what would need to change for you to stay.', 'You are seriously considering leaving. Before deciding, raise the specific causes with your employer and talk to a mentor or career adviser.'],
  role: ['Pressures specific to your job are building. Pick the one that affects you most and raise it with your manager or representative.', 'Pressures specific to your job are high. Document specifics such as dates, hours and incidents, and raise them formally with your manager, safety representative or union.']
};
async function isMember(req, sb) {
  const token = (req.headers.authorization || '').replace(/^Bearer /, '');
  if (!token) return false;
  const { data } = await sb.auth.getUser(token);
  const u = data && data.user;
  if (!u || !u.email || !u.email_confirmed_at) return false;
  const safe = u.email.toLowerCase().replace(/[\\%_]/g, '\\$&');
  const { data: orders } = await sb.from('orders').select('stripe_customer_id').ilike('email', safe);
  const ids = [...new Set((orders || []).map(o => o.stripe_customer_id).filter(Boolean))];
  if (!ids.length) return false;
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  for (const customer of ids) {
    const subs = await stripe.subscriptions.list({ customer, status: 'active', limit: 1 });
    if (subs.data.length) return true;
  }
  return false;
}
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
  const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
  const code = String((req.body && req.body.org_code) || '').trim().toUpperCase();
  let org = null, unlocked = false, shared = false;
  try {
    if (code) {
      const { data } = await sb.from('organisations').select('id,active,seats').eq('join_code', code).maybeSingle();
      if (!data) return res.status(400).json({ error: 'That organisation code was not recognised.' });
      org = data; unlocked = !!data.active;
    }
    if (!unlocked) unlocked = await isMember(req, sb);
    if (org && org.active && req.body.share === true) {
      const { count: used } = await sb.from('survey_responses').select('id', { count: 'exact', head: true }).eq('org_id', org.id);
      if (org.seats && used >= org.seats) return res.status(409).json({ error: 'This organisation has used all its seats.' });
      const { error } = await sb.from('survey_responses').insert({ org_id: org.id, role, scores });
      if (error) { console.error(error); return res.status(500).json({ error: 'Could not save' }); }
      shared = true;
    }
  } catch (e) { console.error('survey error:', e.message); return res.status(500).json({ error: 'Could not process' }); }
  if (!unlocked) {
    const top = Object.keys(scores).filter(k => k !== 'overall').sort((a, b) => scores[b] - scores[a])[0];
    return res.status(200).json({ scores: { overall: scores.overall, [top]: scores[top] }, labels: LABELS, locked: true, shared });
  }
  const guidance = Object.keys(scores).filter(k => k !== 'overall' && scores[k] >= 35).sort((a, b) => scores[b] - scores[a]).slice(0, 3).map(k => ({ key: k, text: GUIDE[k][scores[k] >= 65 ? 1 : 0] }));
  return res.status(200).json({ scores, labels: LABELS, guidance, locked: false, shared });
}
