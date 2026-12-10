import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

export const config = { api: { bodyParser: false } };

async function getRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const rawBody = await getRawBody(req);
  const sig = req.headers['stripe-signature'];
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

  let event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature failed:', err.message);
    return res.status(400).json({ error: 'Invalid signature' });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const email = session.customer_details?.email;
    const tier = session.metadata?.tier || session.success_url?.match(/tier=([^&]+)/)?.[1] || 'atlas';

    const tierNames = { atlas: 'Atlas', citadel: 'Citadel' };
    const tierPrices = { atlas: '£99.99/month', citadel: '£329.99 one-time' };
    const tierName = tierNames[tier] || 'Atlas';
    const tierPrice = tierPrices[tier] || '£99.99/month';

    let isNew = true;
    try {
      const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
      const { data, error } = await supabase
        .from('orders')
        .upsert({
          stripe_session_id: session.id,
          email,
          tier,
          amount_total: session.amount_total,
          currency: session.currency,
          stripe_customer_id: session.customer,
          stripe_subscription_id: session.subscription,
          status: 'paid'
        }, { onConflict: 'stripe_session_id', ignoreDuplicates: true })
        .select();
      if (error) console.error('Supabase save failed:', error);
      else isNew = data.length > 0;
    } catch (e) {
      console.error('Supabase error:', e);
    }

    if (email) {
      try {
        const sbA = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
        if (tier === 'organisation' && session.subscription) {
          const subKey = String(session.subscription);
          const { data: exist } = await sbA.from('organisations').select('id').eq('stripe_subscription_id', subKey).maybeSingle();
          if (!exist) {
            const { data: org } = await sbA.from('organisations').insert({ name: (session.metadata && session.metadata.org_name) || 'New organisation', active: true, seats: parseInt(session.metadata && session.metadata.seats, 10) || 10, stripe_subscription_id: subKey, contact_email: email.toLowerCase() }).select('id,join_code').single();
            if (org) {
              await sbA.from('org_admins').insert({ org_id: org.id, email: email.toLowerCase() });
              const oh = '<div style="background:#050B14;padding:32px 12px;font-family:Helvetica,Arial,sans-serif"><div style="max-width:520px;margin:0 auto;background:#0A1320;border-top:3px solid #2BC4E8;padding:32px;color:#8296AB;line-height:1.7"><div style="font-family:monospace;letter-spacing:5px;color:#E8EDF2;font-size:18px;margin-bottom:20px">VEX<span style="color:#2BC4E8">E</span>OM</div><h2 style="color:#E8EDF2;font-weight:600;margin:0 0 10px">Your organisation is live.</h2><p>Share this code with your pilots. They enter it on the survey to unlock their full report and, if they choose, add their anonymous scores to your group results.</p><p style="font-family:monospace;font-size:26px;letter-spacing:6px;color:#2BC4E8;margin:18px 0">' + org.join_code + '</p><p>Group results appear under the Organisation tab of your account, only for groups of 10 or more. Individuals are never shown. You will receive a separate email to set your password.</p></div></div>';
              await fetch('https://api.resend.com/emails', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + process.env.RESEND_API_KEY }, body: JSON.stringify({ from: 'Vexeom <info@vexeom.com>', to: [email], subject: 'Your Vexeom organisation is live', html: oh }) });
            }
          }
        }
        const mail = email.toLowerCase();
        const cr = await sbA.auth.admin.createUser({ email: mail, email_confirm: true });
        if (!cr.error && isNew) {
          const lk = await sbA.auth.admin.generateLink({ type: 'recovery', email: mail, options: { redirectTo: 'https://vexeom.com/account.html' } });
          const link = lk.data && lk.data.properties && lk.data.properties.action_link;
          if (link) {
            const ah = '<div style="background:#050B14;padding:32px 12px;font-family:Helvetica,Arial,sans-serif"><div style="max-width:520px;margin:0 auto;background:#0A1320;border-top:3px solid #2BC4E8;padding:32px;color:#8296AB;line-height:1.7"><div style="font-family:monospace;letter-spacing:5px;color:#E8EDF2;font-size:18px;margin-bottom:20px">VEX<span style="color:#2BC4E8">E</span>OM</div><h2 style="color:#E8EDF2;font-weight:600;margin:0 0 10px">Set up your account.</h2><p>Your membership is active. Choose a password to sign in and open your account. This link can be used once and expires soon. If it expires, use Forgot password at vexeom.com/account.html.</p><p style="margin:24px 0"><a href="' + link + '" style="background:#2BC4E8;color:#021018;text-decoration:none;font-family:monospace;letter-spacing:3px;font-size:12px;padding:14px 28px;display:inline-block">SET YOUR PASSWORD</a></p></div></div>';
            await fetch('https://api.resend.com/emails', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + process.env.RESEND_API_KEY }, body: JSON.stringify({ from: 'Vexeom <info@vexeom.com>', to: [email], subject: 'Set up your Vexeom account', html: ah }) });
          }
        }
      } catch (e) { console.error('account provisioning error:', e.message); }
    }
    if (email && isNew && tier !== 'organisation') {
      const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"/></head><body style="margin:0;padding:0;background:#050B14;font-family:'IBM Plex Mono',monospace;"><table width="100%" cellpadding="0" cellspacing="0" style="background:#050B14;padding:48px 0;"><tr><td align="center"><table width="560" cellpadding="0" cellspacing="0" style="background:#0A1320;border:1px solid #12263A;border-top:2px solid #0F8FB3;"><tr><td style="padding:40px 48px 32px;"><div style="font-family:monospace;font-size:18px;font-weight:500;letter-spacing:4px;color:#E8EDF2;margin-bottom:4px;">VEX<span style="color:#0F8FB3;">E</span>OM</div><div style="font-family:monospace;font-size:10px;letter-spacing:2px;color:#3A5A7A;margin-bottom:32px;">AVIATION CAREER INTELLIGENCE</div><div style="font-family:monospace;font-size:10px;letter-spacing:3px;color:#F26B21;margin-bottom:16px;">SUBSCRIPTION CONFIRMED</div><h1 style="font-size:22px;font-weight:600;color:#E8EDF2;margin:0 0 8px;letter-spacing:-0.5px;">${tierName} access activated.</h1><p style="font-size:14px;color:#8296AB;line-height:1.7;margin:0 0 32px;">Your ${tierName} ${tier === 'citadel' ? 'access is now active' : 'subscription is now active at ' + tierPrice}. Your intelligence platform access has been confirmed.</p><table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #12263A;margin-bottom:32px;"><tr style="border-bottom:1px solid #12263A;"><td style="padding:12px 16px;font-family:monospace;font-size:10px;letter-spacing:2px;color:#3A5A7A;">TIER</td><td style="padding:12px 16px;font-family:monospace;font-size:12px;color:#E8EDF2;">${tierName}</td></tr><tr style="border-bottom:1px solid #12263A;"><td style="padding:12px 16px;font-family:monospace;font-size:10px;letter-spacing:2px;color:#3A5A7A;">BILLING</td><td style="padding:12px 16px;font-family:monospace;font-size:12px;color:#E8EDF2;">${tierPrice} — ${tier === 'citadel' ? 'No renewals' : 'Monthly recurring'}</td></tr><tr><td style="padding:12px 16px;font-family:monospace;font-size:10px;letter-spacing:2px;color:#3A5A7A;">STATUS</td><td style="padding:12px 16px;font-family:monospace;font-size:12px;color:#F26B21;">ACTIVE</td></tr></table><table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:32px;"><tr><td align="center"><a href="https://vexeom.com/full-assessment.html" style="display:inline-block;background:#0F8FB3;color:#ffffff;font-family:monospace;font-size:11px;letter-spacing:3px;padding:16px 40px;text-decoration:none;">BEGIN YOUR ASSESSMENT &rarr;</a></td></tr></table><p style="font-size:12px;color:#3A5A7A;line-height:1.7;margin:0;font-family:monospace;">Questions — <a href="mailto:info@vexeom.com" style="color:#0F8FB3;text-decoration:none;">info@vexeom.com</a></p></td></tr><tr><td style="padding:20px 48px;border-top:1px solid #12263A;"><p style="font-family:monospace;font-size:10px;color:#1E3A5A;letter-spacing:1px;margin:0;">&copy; 2026 VEXEOM &mdash; AVIATION CAREER INTELLIGENCE &mdash; ENGLAND &amp; WALES</p></td></tr></table></td></tr></table></body></html>`;

      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${process.env.RESEND_API_KEY}` },
        body: JSON.stringify({ from: 'Vexeom <info@vexeom.com>', to: [email], subject: `${tierName} access confirmed — Vexeom`, html })
      });
    }
  }

  if (['customer.subscription.updated', 'customer.subscription.deleted', 'invoice.payment_failed'].includes(event.type)) {
    try {
      const o = event.data.object;
      const failed = event.type === 'invoice.payment_failed';
      const subId = failed ? (o.subscription || (o.parent && o.parent.subscription_details && o.parent.subscription_details.subscription)) : o.id;
      const status = failed ? 'past_due' : (event.type === 'customer.subscription.deleted' ? 'cancelled' : o.status);
      if (subId) { const sbL = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY); await sbL.from('orders').update({ status }).eq('stripe_subscription_id', subId); await sbL.from('organisations').update({ active: !['cancelled', 'canceled', 'unpaid', 'incomplete_expired'].includes(status) }).eq('stripe_subscription_id', subId); }
    } catch (e) { console.error('lifecycle error:', e.message); }
  }

  return res.status(200).json({ received: true });
}
