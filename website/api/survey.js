import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

// [id, indicator, text, reversed]
const CORE = [
  ['f1', 'fatigue', "I have felt too tired to perform at my best, even after a full night's rest.", 0],
  ['f2', 'fatigue', 'I have felt alert and able to concentrate throughout my duties.', 1],
  ['w1', 'workload', 'The demands of my duties have exceeded what I can sustain.', 0],
  ['w2', 'workload', 'I have had enough time to prepare and complete my work to the standard I expect.', 1],
  ['m1', 'finance', 'Money worries have affected my sleep, focus or decisions.', 0],
  ['m2', 'finance', 'I could comfortably absorb an unexpected major expense.', 1],
  ['s1', 'security', 'I have worried that my role, contract or progression could be taken away.', 0],
  ['s2', 'security', 'I feel confident about my position in the industry over the next year.', 1],
  ['o1', 'morale', 'I have felt discouraged about my career.', 0],
  ['o2', 'morale', 'I have felt proud of, and motivated by, my work as a pilot.', 1],
  ['v1', 'voice', 'I have held back from reporting an error, concern or near miss.', 0],
  ['v2', 'voice', 'I believe I could raise a safety concern without negative consequences.', 1],
  ['b1', 'balance', 'My schedule has stopped me being present for family, friends or commitments that matter to me.', 0],
  ['b2', 'balance', 'I have had enough time away from work to properly recover.', 1],
  ['r1', 'retention', 'I have considered leaving flying, or my current employer.', 0],
  ['r2', 'retention', 'I can see myself still pursuing this career in three years.', 1]
];
const PILOT = [
  ['p1', 'Training, type-rating or licence costs have caused me financial strain.', 0],
  ['p2', 'My roster has left too little recovery time between duties.', 0],
  ['p3', 'I have worried about a check, assessment or licence renewal.', 0],
  ['p4', 'I have felt pressure to operate when I was not fully fit to.', 0],
  ['p5', 'I have been uncertain about my route into, or progression within, an airline.', 0],
  ['p6', 'Irregular duty times have disrupted my sleep.', 0],
  ['p7', 'I have felt supported by my training organisation or employer.', 1],
  ['p8', 'I have faced changes or disruption to my schedule that I could not plan around.', 0]
];
const QUICK = { f1: 'fatigue', w1: 'workload', m1: 'finance', r1: 'retention' };
const LABELS = { fatigue: 'Fatigue and sleep', workload: 'Workload', finance: 'Financial pressure', security: 'Job security', morale: 'Morale and purpose', voice: 'Speaking up safely', balance: 'Work-life balance', retention: 'Intent to stay', role: 'Pilot-specific pressure' };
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
const lim = (k, n) => { const h = (globalThis.__vxSv = globalThis.__vxSv || new Map()); const now = Date.now(); const r = (h.get(k) || []).filter(t => now - t < 3600000); if (r.length >= n) return false; h.set(k, r.concat(now)); return true; };
const fullQ = () => [...CORE.map(([id, , t]) => ({ id, text: t })), ...PILOT.map(([id, t]) => ({ id, text: t }))];
const quickQ = () => Object.keys(QUICK).map(id => ({ id, text: CORE.find(x => x[0] === id)[2] }));
const valid = (qs, a) => qs.every(q => Number.isInteger(a[q.id]) && a[q.id] >= 1 && a[q.id] <= 5);
function score(a) {
  const sums = {}, cnt = {};
  const add = (k, v) => { sums[k] = (sums[k] || 0) + v; cnt[k] = (cnt[k] || 0) + 1; };
  CORE.forEach(([id, ind, , rev]) => add(ind, rev ? 6 - a[id] : a[id]));
  PILOT.forEach(([id, , rev]) => add('role', rev ? 6 - a[id] : a[id]));
  const out = {};
  Object.keys(sums).forEach(k => { out[k] = Math.round(((sums[k] / cnt[k]) - 1) / 4 * 100); });
  const v = Object.values(out);
  out.overall = Math.round(v.reduce((x, y) => x + y, 0) / v.length);
  return out;
}
async function bench(sb, kind, scores, ip, contribute) {
  let r = { ready: false, n: 0, min: 30 };
  try { const { data } = await sb.rpc('benchmark_rank', { p_kind: kind, p_scores: scores }); if (data) r = data; } catch (e) { console.error('bench error:', e.message); }
  if (contribute && lim(ip + ':b', 6)) { try { await sb.from('benchmark_scores').insert({ kind, scores }); } catch (e) { console.error('bench save error:', e.message); } }
  return r;
}
async function member(req, sb) {
  const token = (req.headers.authorization || '').replace(/^Bearer /, '');
  if (!token) return null;
  const { data } = await sb.auth.getUser(token);
  const u = data && data.user;
  if (!u || !u.email || !u.email_confirmed_at) return null;
  const email = u.email.toLowerCase();
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  try { const acc = await import('./account.js'); if (acc.lifetimeOrders && (await acc.lifetimeOrders(sb, email, stripe)).length) return { email, plan: 'citadel' }; } catch (e) { console.error('lifetime check error:', e.message); }
  const safe = email.replace(/[\\%_]/g, '\\$&');
  const { data: orders } = await sb.from('orders').select('stripe_customer_id').ilike('email', safe);
  const ids = [...new Set((orders || []).map(o => o.stripe_customer_id).filter(Boolean))];
  for (const customer of ids) {
    const subs = await stripe.subscriptions.list({ customer, status: 'active', limit: 1 });
    if (subs.data.length) return { email, plan: 'atlas' };
  }
  return null;
}
async function access(req, sb) {
  const code = String(req.headers['x-org-code'] || (req.body && req.body.org_code) || '').trim().toUpperCase();
  let org = null;
  if (code) {
    const { data } = await sb.from('organisations').select('id,active,seats').eq('join_code', code).maybeSingle();
    if (!data) return { error: 'That organisation code was not recognised.' };
    org = data;
  }
  const m = await member(req, sb);
  return { org, member: m, unlocked: !!m || !!(org && org.active) };
}
export default async function handler(req, res) {
  const mode = String((req.query && req.query.mode) || (req.body && req.body.mode) || 'full');
  if (mode === 'quick') { // quick-bench: the snapshot never depends on payments or accounts
    if (req.method === 'GET') return res.status(200).json({ mode, questions: quickQ() });
    if (req.method === 'POST') {
      const ipq = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';
      if (!lim(ipq, 40)) return res.status(429).json({ error: 'Too many requests' });
      const ans = (req.body && req.body.answers) || {};
      if (!valid(quickQ(), ans)) return res.status(400).json({ error: 'Please answer every question' });
      const areasQ = {};
      Object.keys(QUICK).forEach(id => { areasQ[QUICK[id]] = Math.round((ans[id] - 1) / 4 * 100); });
      const overallQ = Math.round((Object.keys(QUICK).reduce((s, id) => s + ans[id], 0) / 4 - 1) / 4 * 100);
      let bq = { ready: false, n: 0, min: 30 };
      try {
        const sbq = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
        bq = await Promise.race([bench(sbq, 'quick', { ...areasQ, overall: overallQ }, ipq, !(req.body && req.body.bench === false)), new Promise(r => setTimeout(() => r(bq), 4000))]);
      } catch (e) { console.error('quick benchmark error:', e.message); }
      return res.status(200).json({ mode: 'quick', overall: overallQ, areas: areasQ, labels: LABELS, bench: bq });
    }
  }
  const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
  try {
    if (req.method === 'GET') {
      if (mode === 'quick') return res.status(200).json({ mode, questions: quickQ() });
      const a = await access(req, sb);
      if (a.error) return res.status(400).json({ error: a.error });
      if (!a.unlocked) return res.status(402).json({ error: 'The full survey is for members and pilots covered by their firm.' });
      return res.status(200).json({ mode: 'full', questions: fullQ(), labels: LABELS });
    }
    if (req.method !== 'POST') return res.status(405).end();
    const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';
    if (!lim(ip, 40)) return res.status(429).json({ error: 'Too many requests' });
    const answers = (req.body && req.body.answers) || {};
    const contribute = !(req.body && req.body.bench === false);
    if (mode === 'quick') {
      if (!valid(quickQ(), answers)) return res.status(400).json({ error: 'Please answer every question' });
      const areas = {};
      Object.keys(QUICK).forEach(id => { areas[QUICK[id]] = Math.round((answers[id] - 1) / 4 * 100); });
      const overall = Math.round(Object.keys(QUICK).reduce((s, id) => s + answers[id], 0) / 4 * 0 + (Object.keys(QUICK).reduce((s, id) => s + answers[id], 0) / 4 - 1) / 4 * 100);
      const b = await bench(sb, 'quick', { ...areas, overall }, ip, contribute);
      return res.status(200).json({ mode: 'quick', overall, areas, labels: LABELS, bench: b });
    }
    const a = await access(req, sb);
    if (a.error) return res.status(400).json({ error: a.error });
    if (!a.unlocked) return res.status(402).json({ error: 'The full survey is for members and pilots covered by their firm.' });
    if (!valid(fullQ(), answers)) return res.status(400).json({ error: 'Please answer every question' });
    const scores = score(answers);
    let saved = false, shared = false;
    if (a.member && req.body.save === true) {
      const { error } = await sb.from('member_results').insert({ email: a.member.email, scores });
      if (error) console.error('save result error:', error.message); else saved = true;
    }
    if (a.org && a.org.active && req.body.share === true) {
      const { count } = await sb.from('survey_responses').select('id', { count: 'exact', head: true }).eq('org_id', a.org.id);
      if (a.org.seats && count >= a.org.seats) return res.status(409).json({ error: 'This organisation has used all its seats.' });
      const { error } = await sb.from('survey_responses').insert({ org_id: a.org.id, role: 'pilot', scores });
      if (error) { console.error(error); return res.status(500).json({ error: 'Could not save' }); }
      shared = true;
    }
    const b = await bench(sb, 'full', scores, ip, contribute);
    const guidance = Object.keys(scores).filter(k => k !== 'overall' && scores[k] >= 35).sort((x, y) => scores[y] - scores[x]).slice(0, 3).map(k => ({ key: k, text: GUIDE[k][scores[k] >= 65 ? 1 : 0] }));
    return res.status(200).json({ mode: 'full', scores, labels: LABELS, guidance, saved, shared, bench: b, plan: a.member ? a.member.plan : 'firm' });
  } catch (e) {
    console.error('survey error:', e.message);
    return res.status(500).json({ error: 'Could not process your request' });
  }
}
