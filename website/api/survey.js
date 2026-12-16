import Stripe from 'stripe';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

// Vexeom Aviation Pressure Survey: role-specific wording, same item IDs and scoring
// [id, indicator, text, reversed]  reversed = resilience-keyed (scored 6 - x)
const CORE = [
  ['f1', 'fatigue', "I have started a duty or training session already tired.", 0],
  ['f2', 'fatigue', 'I have felt alert and able to concentrate throughout my duties.', 1],
  ['w1', 'workload', 'My workload or training schedule has been more than I could keep up with.', 0],
  ['w2', 'workload', 'I have had enough time to prepare and complete my work to the standard I expect.', 1],
  ['m1', 'finance', 'Money worries have been on my mind during work or training.', 0],
  ['m6', 'finance', 'I have known how I will fund the next stage of my training or career.', 1],
  ['s1', 'security', 'I have worried that my role, contract or progression could be taken away.', 0],
  ['s2', 'security', 'I have felt secure about where my career is heading.', 1],
  ['o2', 'morale', 'I have felt motivated by my work in aviation.', 1],
  ['o3', 'morale', 'I have felt emotionally drained by my work or training.', 0],
  ['v1', 'voice', 'I have kept quiet about an error, concern or near miss that I should have reported.', 0],
  ['v2', 'voice', 'I have felt able to raise a safety concern without worrying about the consequences.', 1],
  ['b1', 'balance', 'My schedule has stopped me being present for family, friends or commitments that matter to me.', 0],
  ['b2', 'balance', 'I have had enough time away from work to properly recover.', 1],
  ['r1', 'retention', 'I have seriously thought about quitting my training, my job or aviation altogether.', 0],
  ['r2', 'retention', 'I have felt committed to a long-term career in aviation.', 1],
];
const PILOT = [
  ['p2', 'My roster has left too little recovery time between duties.', 0],
  ['p4', 'I have felt pressure to operate when I was not fully fit to.', 0],
  ['p7', 'I have felt supported by my training organisation or employer.', 1],
  ['p9', 'I have felt I needed to keep a health, sleep or personal issue to myself to protect my licence or medical.', 0],
];
const SECTOR = [ // general aviation module for roles other than pilot
  ['a1', 'I have felt pressure to complete or sign off work I was not fully satisfied with.', 0],
  ['a4', 'I have felt pressure to work when I was not fully fit to.', 0],
  ['a7', 'I have felt supported by my organisation when things went wrong.', 1],
  ['a9', 'I have felt I needed to keep a health, sleep or personal issue to myself to protect my job or licence.', 0],
];
const QUICK = { f1: 'fatigue', w1: 'workload', m1: 'finance', r1: 'retention' };
const LABELS = { fatigue: 'Fatigue and sleep', workload: 'Workload', finance: 'Financial pressure', security: 'Job security', morale: 'Morale and purpose', voice: 'Speaking up safely', balance: 'Work-life balance', retention: 'Intent to stay', role: 'Operational pressure' };
const VERSION = '3.1';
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
    steps: ['Ask directly what is known about your role, contract or progression timeline, and write it down.', 'Keep your licences, records and qualifications current so you are ready for any move.', 'Understand your contract and rights, and speak to a union representative or Citizens Advice if needed.'] },
  morale: { text: ['Motivation is dipping. Noticing it early makes it easier to turn round.', 'Morale is low and may be starting to affect how you work.', 'Morale is very low. This is worth talking about with someone rather than carrying alone.'],
    steps: ['Identify what has changed recently: workload, people, progress or circumstances.', 'Discuss development, variety or goals with a mentor, instructor or manager you trust.', 'Use your employee assistance or peer support programme if you have one, or speak to your GP.'] },
  voice: { text: ['You sometimes hold back concerns. In aviation that is worth addressing early.', 'You often do not feel safe raising concerns, which is a safety risk in itself.', 'You do not feel safe raising concerns. This matters for your wellbeing and for flight safety.'],
    steps: ['Find one trusted person or route you can raise issues through.', 'Check whether your organisation has a just-culture policy and a confidential reporting system.', 'Use independent confidential reporting such as CHIRP, and seek union or representative support if you need it.'] },
  balance: { text: ['Work is starting to crowd your personal life.', 'Work and training are regularly squeezing out recovery and the people who matter to you.', 'Work-life balance is severely strained, which reduces recovery and resilience.'],
    steps: ['Protect one fixed block of personal time each week and treat it as non-negotiable.', 'Tell the people close to you what your schedule looks like for the next month so they can plan with you.', 'Discuss roster, bidding or scheduling options with your employer or training provider.'] },
  retention: { text: ['You are weighing your options. That is normal, and worth doing deliberately.', 'You are regularly thinking about leaving your organisation or the profession.', 'You are seriously considering leaving. Make sure the decision is yours and well informed.'],
    steps: ['Write down what would need to change for you to stay, and what you would lose by leaving.', 'Raise the specific causes with your employer or training provider before deciding.', 'Talk to a mentor, someone further along in your field or a careers adviser about the options in and outside your current route.'] },
  role: { text: ['Operational pressures are building.', 'Operational pressures such as recovery time, fitness to work or support are affecting you regularly.', 'Operational pressures are high. A written record makes them easier to raise.'],
    steps: ['Pick the single operational pressure that affects you most and focus on that first.', 'Keep a record of specifics such as dates, duty hours and incidents.', 'Raise it formally with your manager, safety representative or union, and use CHIRP if you need confidentiality.'] }
};
const STRENGTH = {
  fatigue: 'You are managing rest and alertness well relative to your demands.',
  workload: 'Your workload looks sustainable and well controlled.',
  finance: 'Money is not a major source of pressure for you right now.',
  security: 'You feel relatively secure about your role and next steps.',
  morale: 'Your motivation and sense of purpose are a real asset.',
  voice: 'You feel able to speak up, which supports both you and safety.',
  balance: 'You are protecting time for recovery and life outside work.',
  retention: 'You are committed to your path and can see a future in it.',
  role: 'Operational pressures are relatively contained for you.'
};
const lim = (k, n) => { const h = (globalThis.__vxSv = globalThis.__vxSv || new Map()); const now = Date.now(); const r = (h.get(k) || []).filter(t => now - t < 3600000); if (r.length >= n) return false; h.set(k, r.concat(now)); return true; };
const OPS = [ // operational pressure, common to safety-critical aviation roles
  ['u1', 'I have felt pressure to work or fly when I was not fully fit to.', 0],
  ['u2', 'I have felt I needed to keep a health, sleep or personal issue to myself to protect my job, licence or medical.', 0],
  ['u3', 'My roster or shift pattern has left too little recovery time between duties.', 0],
  ['u4', 'I have felt supported by my organisation or training provider when things went wrong.', 1]
];
const ROLES = ["pilot", "cadet", "instructor", "cabin", "atc", "engineer", "other"];
const ROLE_TEXT = {
 "pilot": {
  "f1": "I have reported for a flight duty already tired.",
  "f2": "I have stayed fully alert through the critical phases of my flights.",
  "w1": "My roster has asked more of me than I could keep up with.",
  "w2": "I have had enough time to prepare properly for my flights, checks and training.",
  "m1": "Money worries have been on my mind while I was flying or preparing to fly.",
  "m6": "I have felt in control of my finances, including any training debt.",
  "s1": "I have worried about losing my position, base or upgrade prospects.",
  "s2": "I have felt secure about where my flying career is heading.",
  "o2": "I have felt motivated by my work as a pilot.",
  "o3": "I have felt emotionally drained by my work.",
  "v1": "I have kept quiet about an error, concern or near miss that I should have reported.",
  "v2": "I have felt able to raise a safety concern without worrying about the consequences.",
  "b1": "My roster has stopped me being there for the people or commitments that matter to me.",
  "b2": "My days off have been enough to properly recover.",
  "r1": "I have seriously thought about leaving my airline or leaving flying.",
  "r2": "I have felt committed to a long-term career as a pilot.",
  "u1": "I have felt pressure to fly when I was not fully fit to.",
  "u2": "I have kept a health, sleep or personal issue to myself to protect my licence or medical.",
  "u3": "My roster has left too little rest between duties.",
  "u4": "I have felt my operator would support me if I reported fatigue or made a mistake."
 },
 "cadet": {
  "f1": "I have started a lesson, flight or exam already tired.",
  "f2": "I have been able to concentrate fully during lessons and flights.",
  "w1": "My training schedule has been more than I could keep up with.",
  "w2": "I have had enough time to study and prepare before lessons, flights and exams.",
  "m1": "The cost of my training has been on my mind while I was studying or flying.",
  "m6": "I have known how I will pay for the rest of my training.",
  "s1": "I have worried that my training will not lead to a flying job.",
  "s2": "I have felt confident about my progress through training.",
  "o2": "I have felt motivated by my training.",
  "o3": "I have felt emotionally drained by my training.",
  "v1": "I have kept quiet about a mistake or concern because I was worried about my training record.",
  "v2": "I have felt able to raise a safety concern with an instructor without it counting against me.",
  "b1": "Training has stopped me being there for the people or commitments that matter to me.",
  "b2": "I have had enough time away from training to properly recover.",
  "r1": "I have seriously thought about quitting my training.",
  "r2": "I have felt committed to becoming a professional pilot.",
  "u1": "I have felt pressure to fly a lesson when I was not fully fit to.",
  "u2": "I have kept a health, sleep or personal issue to myself to protect my medical or my place on the course.",
  "u3": "My schedule has left too little rest between flights, lessons and exams.",
  "u4": "I have felt supported by my flight school when I was struggling."
 },
 "instructor": {
  "f1": "I have started a day of instructing already tired.",
  "f2": "I have stayed fully alert throughout my instructional flights.",
  "w1": "The number of students or flights I have been given has been more than I could manage.",
  "w2": "I have had enough time to brief and debrief my students properly.",
  "m1": "Money worries have been on my mind while I was instructing.",
  "m6": "My income from instructing has been enough to cover my living costs.",
  "s1": "I have worried about having enough work or flying hours in the coming months.",
  "s2": "I have felt secure about where my career is heading.",
  "o2": "I have felt motivated by my work as an instructor.",
  "o3": "I have felt emotionally drained by my work.",
  "v1": "I have kept quiet about an error, concern or near miss that I should have reported.",
  "v2": "I have felt able to raise a safety concern with my school without worrying about the consequences.",
  "b1": "My schedule has stopped me being there for the people or commitments that matter to me.",
  "b2": "I have had enough time off to properly recover.",
  "r1": "I have seriously thought about leaving instructing or leaving aviation.",
  "r2": "I have felt committed to a long-term career in aviation.",
  "u1": "I have felt pressure to fly when I was not fully fit to.",
  "u2": "I have kept a health, sleep or personal issue to myself to protect my licence or medical.",
  "u3": "My schedule has left too little rest between flying days.",
  "u4": "I have felt my school would support me if I reported a problem or made a mistake."
 },
 "cabin": {
  "f1": "I have reported for a duty already tired.",
  "f2": "I have stayed fully alert throughout my duties.",
  "w1": "My roster has asked more of me than I could keep up with.",
  "w2": "I have had enough time on board to carry out my duties to the standard I expect.",
  "m1": "Money worries have been on my mind while I was working.",
  "m6": "My pay has been enough to cover my living costs.",
  "s1": "I have worried about my contract, hours or base being cut.",
  "s2": "I have felt secure in my job.",
  "o2": "I have felt motivated by my work as cabin crew.",
  "o3": "Dealing with passengers has left me emotionally drained.",
  "v1": "I have kept quiet about a safety concern or incident that I should have reported.",
  "v2": "I have felt able to raise a safety concern without worrying about the consequences.",
  "b1": "My roster has stopped me being there for the people or commitments that matter to me.",
  "b2": "My days off have been enough to properly recover.",
  "r1": "I have seriously thought about leaving my airline or leaving cabin crew work.",
  "r2": "I have felt committed to a long-term career in aviation.",
  "u1": "I have felt pressure to work a flight when I was not fully fit to.",
  "u2": "I have kept a health, sleep or personal issue to myself to protect my job.",
  "u3": "My roster has left too little rest between duties.",
  "u4": "I have felt supported by my airline after a difficult flight or incident."
 },
 "atc": {
  "f1": "I have started a shift already tired.",
  "f2": "I have stayed fully alert while on position, including during quiet periods.",
  "w1": "The workload on position has been more than I could comfortably handle.",
  "w2": "I have had enough breaks from position during my shifts.",
  "m1": "Money worries have been on my mind while I was working.",
  "m6": "My pay has been enough to cover my living costs.",
  "s1": "I have worried about losing my validation or my place at my unit.",
  "s2": "I have felt secure about where my career is heading.",
  "o2": "I have felt motivated by my work as a controller.",
  "o3": "I have felt emotionally drained by my work.",
  "v1": "I have kept quiet about an occurrence, error or concern that I should have reported.",
  "v2": "I have felt my unit would treat an honest report fairly.",
  "b1": "My shift pattern has stopped me being there for the people or commitments that matter to me.",
  "b2": "My rest days have been enough to properly recover.",
  "r1": "I have seriously thought about leaving my unit or leaving air traffic control.",
  "r2": "I have felt committed to a long-term career in air traffic control.",
  "u1": "I have felt pressure to work a shift when I was not fully fit to.",
  "u2": "I have kept a health, sleep or personal issue to myself to protect my licence or medical.",
  "u3": "My shift pattern has left too little rest between shifts.",
  "u4": "I have felt supported by my unit after a difficult shift or occurrence."
 },
 "engineer": {
  "f1": "I have started a shift already tired.",
  "f2": "I have stayed fully alert through the whole of my shift.",
  "w1": "The work planned for my shifts has been more than I could complete properly.",
  "w2": "I have had enough time to complete tasks to the standard I expect.",
  "m1": "Money worries have been on my mind while I was working.",
  "m6": "My pay has been enough to cover my living costs.",
  "s1": "I have worried about my contract, hours or job being cut.",
  "s2": "I have felt secure in my job.",
  "o2": "I have felt motivated by my work in aviation engineering.",
  "o3": "I have felt emotionally drained by my work.",
  "v1": "I have kept quiet about an error, defect or concern that I should have reported.",
  "v2": "I have felt able to report a mistake I made without worrying about the consequences.",
  "b1": "My shift pattern has stopped me being there for the people or commitments that matter to me.",
  "b2": "My rest days have been enough to properly recover.",
  "r1": "I have seriously thought about leaving my organisation or leaving aviation engineering.",
  "r2": "I have felt committed to a long-term career in aviation engineering.",
  "u1": "I have felt pressure to sign off work I was not fully satisfied with.",
  "u2": "I have kept a health, sleep or personal issue to myself to protect my job or licence.",
  "u3": "My shift pattern has left too little rest between shifts.",
  "u4": "I have felt my organisation would back me if I refused to sign off work I was not happy with."
 },
 "other": {
  "f1": "I have started a working day or shift already tired.",
  "f2": "I have stayed fully alert throughout my working day.",
  "w1": "My workload has been more than I could keep up with.",
  "w2": "I have had enough time to complete my work to the standard I expect.",
  "m1": "Money worries have been on my mind while I was working.",
  "m6": "I have felt in control of my finances.",
  "s1": "I have worried about my job, contract or progression.",
  "s2": "I have felt secure in my job.",
  "o2": "I have felt motivated by my work in aviation.",
  "o3": "I have felt emotionally drained by my work.",
  "v1": "I have kept quiet about an error, concern or near miss that I should have reported.",
  "v2": "I have felt able to raise a safety concern without worrying about the consequences.",
  "b1": "My work schedule has stopped me being there for the people or commitments that matter to me.",
  "b2": "I have had enough time away from work to properly recover.",
  "r1": "I have seriously thought about leaving my organisation or leaving aviation.",
  "r2": "I have felt committed to a long-term career in aviation.",
  "u1": "I have felt pressure to work when I was not fully fit to.",
  "u2": "I have kept a health, sleep or personal issue to myself to protect my job.",
  "u3": "My schedule has left too little rest between working days or shifts.",
  "u4": "I have felt supported by my organisation when things went wrong."
 }
};
const T = (role, id, def) => ((ROLE_TEXT[role] || ROLE_TEXT.other)[id]) || def;
const roleSet = (role) => OPS.map(([id, t, r]) => [id, T(role, id, t), r]);
const roleLabels = () => LABELS;
const fullQ = (role) => { // interleave domains so items from one area are not answered in a block
  const groups = {};
  CORE.forEach(([id, ind, t]) => (groups[ind] = groups[ind] || []).push({ id, text: T(role, id, t) }));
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
    if (!data) { // vx-test-codes: one-time codes, used up the moment they are entered
      const now = new Date();
      // vx-multi-use: each code allows several people (max_uses), each with a private 24-hour session
      if (code.startsWith('TK-')) {
        const { data: ss } = await sb.from('test_sessions').select('key,code,expires_at,submitted_at').eq('key', code).maybeSingle();
        if (!ss || ss.submitted_at || new Date(ss.expires_at) < now) return { error: 'This preview session has finished. Email info@vexeom.com if you would like another.' };
        return { org: null, member: await member(req, sb), test: ss.code, testSession: ss.key, unlocked: true };
      }
      const { data: tc } = await sb.from('test_codes').select('code,expires_at,used_at,uses,max_uses').eq('code', code).maybeSingle();
      if (!tc) return { error: 'That code was not recognised. Check it and try again, or email info@vexeom.com.' };
      if (tc.expires_at && new Date(tc.expires_at) < now) return { error: 'This preview code has expired. Email info@vexeom.com and we will send you a fresh one straight away.' };
      const used = tc.uses || 0;
      if (used >= (tc.max_uses || 5)) return { error: 'This preview code has reached its limit. Email info@vexeom.com and we will send you a fresh one straight away.' };
      const { data: red } = await sb.from('test_codes').update({ uses: used + 1, used_at: tc.used_at || now.toISOString() }).eq('code', code).eq('uses', used).select('code');
      if (!red || !red.length) return { error: 'Please try again in a moment.' };
      const key = 'TK-' + crypto.randomBytes(12).toString('hex').toUpperCase();
      const { error: se } = await sb.from('test_sessions').insert({ key, code, expires_at: new Date(now.getTime() + 24 * 3600000).toISOString() });
      if (se) { console.error('test session error:', se.message); return { error: 'Please try again in a moment.' }; }
      return { org: null, member: await member(req, sb), test: code, testKey: key, testSession: key, unlocked: true };
    }
    org = data;
  }
  const m = await member(req, sb);
  return { org, member: m, unlocked: !!m || !!(org && org.active) };
}
export default async function handler(req, res) {
  const mode = String((req.query && req.query.mode) || (req.body && req.body.mode) || 'full');
  const roleIn = String((req.query && req.query.role) || (req.body && req.body.role) || 'pilot');
  const role = ROLES.includes(roleIn) ? roleIn : 'pilot';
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
      if (!a.unlocked) return res.status(402).json({ error: 'The full survey is for members and for people whose organisation has given them a code.' });
      return res.status(200).json({ mode: 'full', version: VERSION, questions: fullQ(role), labels: roleLabels(role), role, test_key: a.testKey || undefined });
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
    if (!a.unlocked) return res.status(402).json({ error: 'The full survey is for members and for people whose organisation has given them a code.' });
    if (!valid(fullQ(role), answers)) return res.status(400).json({ error: 'Please answer every question' });
    if (a.test) { // vx-test-submit: one completed survey per person (session)
      const { data: done } = await sb.from('test_sessions').update({ submitted_at: new Date().toISOString() }).eq('key', a.testSession || '').is('submitted_at', null).select('key');
      if (!done || !done.length) return res.status(400).json({ error: 'This preview session has finished. Email info@vexeom.com if you would like another.' });
      await sb.from('test_codes').update({ submitted_at: new Date().toISOString() }).eq('code', a.test).is('submitted_at', null);
    }
    const scores = score(answers, role);
    let previous = null;
    if (a.member) {
      try { const { data: pr } = await sb.from('member_results').select('scores,created_at').eq('email', a.member.email).order('created_at', { ascending: false }).limit(1); if (pr && pr[0] && pr[0].scores) previous = { scores: pr[0].scores, at: pr[0].created_at }; } catch (e) { console.error('previous result error:', e.message); }
    }
    let saved = false, shared = false;
    if (a.member && req.body.save === true) {
      const { error } = await sb.from('member_results').insert({ email: a.member.email, scores });
      if (error) console.error('save result error:', error.message); else saved = true;
    }
    if (a.org && a.org.active && req.body.share === true) {
      const { count } = await sb.from('survey_responses').select('id', { count: 'exact', head: true }).eq('org_id', a.org.id);
      if (a.org.seats && count >= a.org.seats) return res.status(409).json({ error: 'This organisation has used all its seats.' });
      const { error } = await sb.from('survey_responses').insert({ org_id: a.org.id, role, scores });
      if (error) { console.error(error); return res.status(500).json({ error: 'Could not save' }); }
      shared = true;
    }
    const b = await bench(sb, 'full', scores, ip, contribute && !a.test);
    const ranked = Object.keys(scores).filter(k => k !== 'overall').sort((x, y) => scores[y] - scores[x]);
    const guidance = ranked.filter(k => scores[k] >= 35).slice(0, 3).map(k => {
      const lv = scores[k] >= 65 ? 2 : scores[k] >= 50 ? 1 : 0;
      return { key: k, level: LEVELS[lv], text: GUIDE[k].text[lv], steps: GUIDE[k].steps };
    });
    const strengths = ranked.slice(-2).reverse().filter(k => scores[k] < 50).map(k => ({ key: k, text: STRENGTH[k] }));
    return res.status(200).json({ mode: 'full', version: VERSION, items: CORE.length + roleSet(role).length, role, scores, labels: roleLabels(role), guidance, strengths, previous, saved, shared, bench: b, plan: a.member ? a.member.plan : 'firm' });
  } catch (e) {
    console.error('survey error:', e.message);
    return res.status(500).json({ error: 'Could not process your request' });
  }
}
