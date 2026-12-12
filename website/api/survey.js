import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

// Vexeom Pilot Pressure Survey, instrument v2.0
// [id, indicator, text, reversed]  reversed = resilience-keyed (scored 6 - x)
const CORE = [
  ['f1', 'fatigue', "I have felt too tired to perform at my best, even after a full night's rest.", 0],
  ['f2', 'fatigue', 'I have felt alert and able to concentrate throughout my duties.', 1],
  ['f3', 'fatigue', 'I have struggled to stay alert during duties, lessons or study.', 0],
  ['f4', 'fatigue', 'I have started a duty or training session already feeling tired.', 0],
  ['f5', 'fatigue', 'My sleep has left me feeling refreshed.', 1],
  ['f6', 'fatigue', 'I have been able to get the sleep I need on most nights.', 1],
  ['w1', 'workload', 'The demands of my duties have exceeded what I can sustain.', 0],
  ['w2', 'workload', 'I have had enough time to prepare and complete my work to the standard I expect.', 1],
  ['w3', 'workload', 'I have had to work or study at a pace that felt rushed.', 0],
  ['w4', 'workload', 'I have felt mentally overloaded by the number of things I need to track.', 0],
  ['w5', 'workload', 'I have had enough say over how and when I complete my work.', 1],
  ['w6', 'workload', 'My overall workload has felt manageable.', 1],
  ['m1', 'finance', 'Money worries have affected my sleep, focus or decisions.', 0],
  ['m2', 'finance', 'I could comfortably absorb an unexpected major expense.', 1],
  ['m3', 'finance', 'I have worried about how I will repay training loans or other debts.', 0],
  ['m4', 'finance', 'I have cut back on essentials such as food, rest or travel to cover costs.', 0],
  ['m5', 'finance', 'I have felt in control of my finances.', 1],
  ['m6', 'finance', 'I have known how I will fund the next stage of my training or career.', 1],
  ['s1', 'security', 'I have worried that my role, contract or progression could be taken away.', 0],
  ['s2', 'security', 'I feel confident about my position in the industry over the next year.', 1],
  ['s3', 'security', 'I have worried that a single failed check or assessment could end my career.', 0],
  ['s4', 'security', 'Industry news, hiring freezes or redundancies have made me anxious about my future.', 0],
  ['s5', 'security', 'I have felt that my skills and experience are valued.', 1],
  ['s6', 'security', 'I have had a clear picture of my next career step.', 1],
  ['o1', 'morale', 'I have felt discouraged about my career.', 0],
  ['o2', 'morale', 'I have felt proud of, and motivated by, my work in aviation.', 1],
  ['o3', 'morale', 'I have felt emotionally drained by my work or training.', 0],
  ['o4', 'morale', 'I have felt cynical about my organisation or the industry.', 0],
  ['o5', 'morale', 'I have felt a sense of achievement from my work.', 1],
  ['o6', 'morale', 'I have looked forward to my next duty or training session.', 1],
  ['v1', 'voice', 'I have held back from reporting an error, concern or near miss.', 0],
  ['v2', 'voice', 'I believe I could raise a safety concern without negative consequences.', 1],
  ['v3', 'voice', 'I have worried that admitting a mistake would count against me.', 0],
  ['v4', 'voice', 'I have stayed silent when I disagreed with a decision at work or in training.', 0],
  ['v5', 'voice', 'Instructors, captains or managers have welcomed questions and challenge.', 1],
  ['v6', 'voice', 'When I have raised a concern, it has been taken seriously.', 1],
  ['b1', 'balance', 'My schedule has stopped me being present for family, friends or commitments that matter to me.', 0],
  ['b2', 'balance', 'I have had enough time away from work to properly recover.', 1],
  ['b3', 'balance', 'Work or training has caused tension in my personal relationships.', 0],
  ['b4', 'balance', 'I have cancelled personal plans because of work or training demands.', 0],
  ['b5', 'balance', 'I have had time for exercise, interests or rest that I value.', 1],
  ['b6', 'balance', 'I have been able to plan my personal life with confidence.', 1],
  ['r1', 'retention', 'I have considered leaving the industry, or my current employer.', 0],
  ['r2', 'retention', 'I can see myself still pursuing this career in three years.', 1],
  ['r3', 'retention', 'I have looked into jobs or courses outside aviation.', 0],
  ['r4', 'retention', 'I have felt that the costs of this career outweigh the rewards.', 0],
  ['r5', 'retention', 'I would recommend this career to someone I care about.', 1],
  ['r6', 'retention', 'I intend to stay with my current organisation or course for the foreseeable future.', 1]
];
const PILOT = [
  ['p1', 'Training, type-rating or licence costs have caused me financial strain.', 0],
  ['p2', 'My roster has left too little recovery time between duties.', 0],
  ['p3', 'I have worried about a check, assessment or licence renewal.', 0],
  ['p4', 'I have felt pressure to operate when I was not fully fit to.', 0],
  ['p5', 'I have been uncertain about my route into, or progression within, an airline.', 0],
  ['p6', 'Irregular duty times have disrupted my sleep.', 0],
  ['p7', 'I have felt supported by my training organisation or employer.', 1],
  ['p8', 'I have faced changes or disruption to my schedule that I could not plan around.', 0],
  ['p9', 'I have felt I needed to keep a health, sleep or personal issue to myself to protect my licence or medical.', 0],
  ['p10', 'I have felt well prepared for my next check, test or assessment.', 1]
];
const SECTOR = [ // general aviation module for roles other than pilot
  ['a1', 'I have felt pressure to complete or sign off work I was not fully satisfied with.', 0],
  ['a2', 'Shift patterns or irregular hours have disrupted my sleep.', 0],
  ['a3', 'I have worried about an audit, check, licence or certification.', 0],
  ['a4', 'I have felt pressure to work when I was not fully fit to.', 0],
  ['a5', 'Staffing levels have left too little margin for error in my work.', 0],
  ['a6', 'I have been uncertain about my progression or next role in the industry.', 0],
  ['a7', 'I have felt supported by my organisation when things went wrong.', 1],
  ['a8', 'I have faced schedule changes or disruption that I could not plan around.', 0],
  ['a9', 'I have felt I needed to keep a health, sleep or personal issue to myself to protect my job or licence.', 0],
  ['a10', 'I have felt well prepared for the safety-critical parts of my role.', 1]
];
const QUICK = { f1: 'fatigue', w1: 'workload', m1: 'finance', r1: 'retention' };
const LABELS = { fatigue: 'Fatigue and sleep', workload: 'Workload', finance: 'Financial pressure', security: 'Job security', morale: 'Morale and purpose', voice: 'Speaking up safely', balance: 'Work-life balance', retention: 'Intent to stay', role: 'Pilot-specific pressure' };
const VERSION = '2.0';
const LEVELS = ['MONITOR', 'ATTENTION', 'PRIORITY'];
// text by level [watch 35-49, act 50-64, priority 65+], then three concrete steps
const GUIDE = {
  fatigue: { text: ['Tiredness is starting to build. Small changes to your sleep routine now prevent bigger problems later.', 'Fatigue is affecting you regularly. Treat sleep as part of your preparation, not what is left over.', 'Fatigue is high, and fatigue is a recognised safety risk. Seeing it clearly is the first step; avoid safety-critical work when you are not fit.'],
    steps: ['Protect a fixed sleep window before every early duty or lesson, and plan backwards from report time.', 'Keep a simple two-week sleep and duty log so you can see patterns and show them to someone if needed.', 'Use your organisation\'s fatigue or safety reporting route when rest is squeezed, and see your GP if poor sleep persists.'] },
  workload: { text: ['Your workload is stretching you. Getting ahead of it now keeps it sustainable.', 'Workload is regularly above what you can comfortably sustain.', 'Workload is at a level that is hard to sustain and can erode performance and safety margins.'],
    steps: ['List everything on your plate this month and agree with your manager or instructor what can wait.', 'Block preparation time for checks, lessons and study as if it were a duty.', 'If demands stay high, raise it formally with your manager or safety representative, with specifics on hours and tasks.'] },
  finance: { text: ['Money worries are present. Clarity on your numbers usually reduces the pressure.', 'Financial pressure is affecting your focus or decisions.', 'Financial pressure is high and is likely affecting sleep and concentration.'],
    steps: ['Write down your fixed costs, debts and the cost of the next stage of training in one place.', 'Use free, impartial guidance from MoneyHelper, and Citizens Advice for debt.', 'Ask your training organisation or employer about payment plans, bonds or support schemes before pressure builds further.'] },
  security: { text: ['There is some uncertainty about your role or progression.', 'Job insecurity is weighing on you regularly.', 'Job insecurity is high and is likely affecting your wellbeing and decisions.'],
    steps: ['Ask directly what is known about your role, contract or progression timeline, and write it down.', 'Keep your logbook, records and recurrent training current so you are ready for any move.', 'Understand your contract and rights, and speak to a union representative or Citizens Advice if needed.'] },
  morale: { text: ['Motivation is dipping. Noticing it early makes it easier to turn round.', 'Morale is low and may be starting to affect how you work.', 'Morale is very low. This is worth talking about with someone rather than carrying alone.'],
    steps: ['Identify what has changed recently: workload, people, progress or circumstances.', 'Discuss development, variety or goals with a mentor, instructor or manager you trust.', 'Use your employee assistance or peer support programme if you have one, or speak to your GP.'] },
  voice: { text: ['You sometimes hold back concerns. In aviation that is worth addressing early.', 'You often do not feel safe raising concerns, which is a safety risk in itself.', 'You do not feel safe raising concerns. This matters for your wellbeing and for flight safety.'],
    steps: ['Find one trusted person or route you can raise issues through.', 'Check whether your organisation has a just-culture policy and a confidential reporting system.', 'Use independent confidential reporting such as CHIRP, and seek union or representative support if you need it.'] },
  balance: { text: ['Work is starting to crowd your personal life.', 'Work and training are regularly squeezing out recovery and the people who matter to you.', 'Work-life balance is severely strained, which reduces recovery and resilience.'],
    steps: ['Protect one fixed block of personal time each week and treat it as non-negotiable.', 'Tell the people close to you what your schedule looks like for the next month so they can plan with you.', 'Discuss roster, bidding or scheduling options with your employer or training provider.'] },
  retention: { text: ['You are weighing your options. That is normal, and worth doing deliberately.', 'You are regularly thinking about leaving your organisation or the profession.', 'You are seriously considering leaving. Make sure the decision is yours and well informed.'],
    steps: ['Write down what would need to change for you to stay, and what you would lose by leaving.', 'Raise the specific causes with your employer or training provider before deciding.', 'Talk to a mentor, experienced pilot or careers adviser about the options in and outside your current route.'] },
  role: { text: ['Pressures specific to your role are building.', 'Role-specific pressures such as rostering, checks, staffing or costs are affecting you regularly.', 'Role-specific pressures are high. A written record makes them easier to raise.'],
    steps: ['Pick the single role-specific pressure that affects you most and focus on that first.', 'Keep a record of specifics such as dates, duty hours and incidents.', 'Raise it formally with your manager, safety representative or union, and use CHIRP if you need confidentiality.'] }
};
const STRENGTH = {
  fatigue: 'You are managing rest and alertness well relative to your demands.',
  workload: 'Your workload looks sustainable and well controlled.',
  finance: 'Money is not a major source of pressure for you right now.',
  security: 'You feel relatively secure about your role and next steps.',
  morale: 'Your motivation and sense of purpose are a real asset.',
  voice: 'You feel able to speak up, which supports both you and safety.',
  balance: 'You are protecting time for recovery and life outside flying.',
  retention: 'You are committed to your path and can see a future in it.',
  role: 'Pressures specific to your role are relatively contained.'
};
const lim = (k, n) => { const h = (globalThis.__vxSv = globalThis.__vxSv || new Map()); const now = Date.now(); const r = (h.get(k) || []).filter(t => now - t < 3600000); if (r.length >= n) return false; h.set(k, r.concat(now)); return true; };
const roleSet = r => (r === 'other' ? SECTOR : PILOT);
const roleLabels = r => (r === 'other' ? { ...LABELS, role: 'Role-specific pressure' } : LABELS);
const fullQ = (role) => { // interleave domains so items from one area are not answered in a block
  const groups = {};
  CORE.forEach(([id, ind, t]) => (groups[ind] = groups[ind] || []).push({ id, text: t }));
  groups.role = roleSet(role).map(([id, t]) => ({ id, text: t }));
  const keys = Object.keys(groups), out = [];
  for (let i = 0; out.length < CORE.length + roleSet(role).length; i++) keys.forEach(k => { if (groups[k][i]) out.push(groups[k][i]); });
  return out;
};
const quickQ = () => Object.keys(QUICK).map(id => ({ id, text: CORE.find(x => x[0] === id)[2] }));
const valid = (qs, a) => qs.every(q => Number.isInteger(a[q.id]) && a[q.id] >= 1 && a[q.id] <= 5);
function score(a, role) {
  const sums = {}, cnt = {};
  const add = (k, v) => { sums[k] = (sums[k] || 0) + v; cnt[k] = (cnt[k] || 0) + 1; };
  CORE.forEach(([id, ind, , rev]) => add(ind, rev ? 6 - a[id] : a[id]));
  roleSet(role).forEach(([id, , rev]) => add('role', rev ? 6 - a[id] : a[id]));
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
  const role = String((req.query && req.query.role) || (req.body && req.body.role) || 'pilot') === 'other' ? 'other' : 'pilot';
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
      return res.status(200).json({ mode: 'full', version: VERSION, questions: fullQ(role), labels: roleLabels(role), role });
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
    if (!valid(fullQ(role), answers)) return res.status(400).json({ error: 'Please answer every question' });
    const scores = score(answers, role);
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
    const ranked = Object.keys(scores).filter(k => k !== 'overall').sort((x, y) => scores[y] - scores[x]);
    const guidance = ranked.filter(k => scores[k] >= 35).slice(0, 3).map(k => {
      const lv = scores[k] >= 65 ? 2 : scores[k] >= 50 ? 1 : 0;
      return { key: k, level: LEVELS[lv], text: GUIDE[k].text[lv], steps: GUIDE[k].steps };
    });
    const strengths = ranked.slice(-2).reverse().filter(k => scores[k] < 50).map(k => ({ key: k, text: STRENGTH[k] }));
    return res.status(200).json({ mode: 'full', version: VERSION, items: CORE.length + roleSet(role).length, role, scores, labels: roleLabels(role), guidance, strengths, saved, shared, bench: b, plan: a.member ? a.member.plan : 'firm' });
  } catch (e) {
    console.error('survey error:', e.message);
    return res.status(500).json({ error: 'Could not process your request' });
  }
}
