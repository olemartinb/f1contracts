// Email alerts: sign-up with double opt-in, unsubscribe, and emailing new contract changes through Resend.
//
// Needs the KV binding ALERTS and the Worker secret RESEND_API_KEY. Without them the endpoints send people to the
// error page and the cron job does nothing.
//
// Flow: a form posts to /api/alerts/subscribe -> confirmation email -> /alerts/confirm?t=... shows a button that
// posts to /api/alerts/confirm. At most every 30 minutes, piggybacking on normal site traffic (maybeRunAlerts; the
// free plan's cron triggers are used up by other Workers on the account), the Worker queues every new change in
// worker/alerts.generated.js for the people who follow it and sends one email per person, within a daily cap.
//
// KV keys:
//   sub:<token>        one sign-up: { email, topic, lang, confirmed, created, ip }; metadata { e, t, l, c } so the
//                      cron job can list followers without reading each key. Unconfirmed ones expire after 7 days.
//   email:<sha256>     { <topic>: <token> } for one address, to find its sign-ups. Expires with them while none is confirmed.
//   ip:<address>       sign-ups from that address in the last hour.
//   sent:<day>:<kind>  emails sent that day ("confirm" or "update").
//   state              { initialized, notified: [change keys], outbox: [{ t: token, k: change key }] }; only
//                      runAlerts writes it.
//   lastrun            when runAlerts last started (ms).
import ALERTS from './alerts.generated.js';

const FROM = 'F1 Contracts <alerts@mail.f1-contracts.com>'; // Resend domain mail.f1-contracts.com (EU)
const REPLY_TO = 'hi@f1-contracts.com';
const DAILY_CAP = 90; // Resend's free plan allows 100 emails a day
const CONFIRM_DAILY_CAP = 30; // part of DAILY_CAP that sign-ups may use
const IP_HOURLY_CAP = 5; // sign-ups per IP address per hour
const RECENT_DAYS = 14; // older changes are never emailed (e.g. a corrected date)
const UNCONFIRMED_TTL = 7 * 86400;
export const TOKEN = /^[0-9a-f]{40}$/;
const EMAIL = /^[^\s@<>()",;:\\[\]]+@[^\s@<>()",;:\\[\]]+\.[a-z]{2,}$/i;

export const alertsReady = (env) => Boolean(env.ALERTS && env.RESEND_API_KEY);

const strings = (lang) => ALERTS.strings[lang] ?? ALERTS.strings.en;
const fill = (s, x) => s.replace('{x}', x);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pagePath = (lang, kind) => `${strings(lang).prefix}/alerts/${kind}`;
const seeOther = (location) => new Response(null, { status: 303, headers: { Location: location, 'Cache-Control': 'no-store' } });
const day = () => new Date().toISOString().slice(0, 10);

function newToken() {
  const b = crypto.getRandomValues(new Uint8Array(20));
  return [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
}

// ---------- Storage (KV) ----------

const getJson = async (kv, key) => (await kv.get(key, 'json')) ?? null;
const emailKey = async (email) => `email:${await digest(email)}`;

async function putSub(kv, token, sub) {
  await kv.put(`sub:${token}`, JSON.stringify(sub), {
    metadata: { e: sub.email, t: sub.topic, l: sub.lang, c: sub.confirmed ? 1 : 0 },
    ...(sub.confirmed ? {} : { expirationTtl: UNCONFIRMED_TTL }),
  });
}

async function sentToday(kv, kind) {
  const kinds = kind ? [kind] : ['confirm', 'update'];
  const counts = await Promise.all(kinds.map((k) => kv.get(`sent:${day()}:${k}`)));
  return counts.reduce((n, c) => n + (Number(c) || 0), 0);
}
async function logSent(kv, kind, n) {
  const key = `sent:${day()}:${kind}`;
  await kv.put(key, String((Number(await kv.get(key)) || 0) + n), { expirationTtl: 3 * 86400 });
}

// ---------- Resend ----------

/**
 * POST to Resend. The idempotency key makes a retry (or a second cron run after a failed storage write) send
 * nothing twice. Retries once on 429 and 5xx; other errors are thrown.
 */
async function resend(env, path, body, idempotencyKey) {
  const base = env.RESEND_API_URL || 'https://api.resend.com';
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(base + path, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
        ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
      },
      body: JSON.stringify(body),
    });
    if (res.ok) return res.json();
    const retry = res.status === 429 || res.status >= 500;
    if (!retry || attempt >= 1) throw new Error(`Resend ${path}: HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
    const wait = Math.min(Number(res.headers.get('retry-after')) || 1, 5);
    await new Promise((r) => setTimeout(r, wait * 1000));
  }
}

async function digest(text) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}

function layout(lang, inner, footer = '') {
  return `<!doctype html><html lang="${esc(lang)}"><body style="margin:0;background:#f4f4f0;font-family:Arial,Helvetica,sans-serif;color:#26282c">
<div style="max-width:560px;margin:0 auto;padding:24px 16px">
<p style="margin:0 0 20px;font-size:20px;font-weight:900;font-style:italic;letter-spacing:.5px">F1&nbsp;CONTRACTS</p>
<div style="background:#ffffff;padding:20px 20px 8px;border-top:6px solid #ffd400">${inner}</div>
<div style="padding:16px 4px;font-size:12px;line-height:1.5;color:#6b6e75">${footer}</div>
</div></body></html>`;
}

function confirmEmail(email, lang, topic, token) {
  const s = strings(lang);
  const phrase = ALERTS.topics[topic].phrase[lang] ?? ALERTS.topics[topic].phrase.en;
  const link = `${ALERTS.site}${pagePath(lang, 'confirm')}?t=${token}`;
  const intro = fill(s.confirmIntro, phrase);
  return {
    from: FROM,
    to: [email],
    reply_to: REPLY_TO,
    subject: s.confirmSubject,
    html: layout(
      lang,
      `<p style="font-size:16px;line-height:1.5">${esc(intro)}</p>
<p style="margin:24px 0"><a href="${esc(link)}" style="background:#ffd400;color:#26282c;padding:12px 20px;font-weight:bold;text-decoration:none;display:inline-block">${esc(s.confirmButton)}</a></p>`,
      esc(s.confirmIgnore),
    ),
    text: `${intro}\n\n${s.confirmButton}: ${link}\n\n${s.confirmIgnore}\n`,
  };
}

/** One email for one address: every queued change, with a stop link for each topic the address follows. */
function updateEmail(email, subs, changes) {
  const lang = subs[0].lang;
  const s = strings(lang);
  const subject = changes.length === 1 ? fill(s.updateSubject, changes[0].name) : fill(s.updatesSubject, String(changes.length));
  const phrases = subs.map((r) => ALERTS.topics[r.topic]?.phrase[lang] ?? r.topic);
  const unsub = (token) => `${ALERTS.site}${pagePath(lang, 'unsubscribe')}?t=${token}`;
  const blocks = changes.map(
    (c) => `<h2 style="margin:0 0 4px;font-size:18px">${esc(c.name)}</h2>
<p style="margin:0 0 8px;font-size:13px;color:#6b6e75">${esc(c.dateText[lang] ?? c.date)}</p>
<p style="margin:0 0 8px;font-size:16px;line-height:1.5">${esc(c.text[lang] ?? c.text.en)}</p>
<p style="margin:0 0 20px;font-size:14px"><a href="${esc(c.url[lang] ?? c.url.en)}" style="color:#26282c;font-weight:bold">${esc(s.readMore)} →</a>
&nbsp;·&nbsp; ${esc(s.source)}: <a href="${esc(c.source.url)}" style="color:#26282c">${esc(c.source.label)}</a></p>`,
  );
  const footer = [
    esc(fill(s.why, phrases.join(', '))),
    ...subs.map((r, i) => `<a href="${esc(unsub(r.token))}" style="color:#6b6e75">${esc(fill(s.stopTopic, phrases[i]))}</a>`),
  ].join('<br>');
  const text = [
    ...changes.map((c) => `${c.name} (${c.dateText[lang] ?? c.date})\n${c.text[lang] ?? c.text.en}\n${s.readMore}: ${c.url[lang] ?? c.url.en}\n${s.source}: ${c.source.label} ${c.source.url}\n`),
    fill(s.why, phrases.join(', ')),
    ...subs.map((r, i) => `${fill(s.stopTopic, phrases[i])}: ${unsub(r.token)}`),
  ].join('\n');
  return {
    from: FROM,
    to: [email],
    reply_to: REPLY_TO,
    subject,
    html: layout(lang, blocks.join(''), footer),
    text,
    headers: {
      'List-Unsubscribe': `<${ALERTS.site}/api/alerts/unsubscribe?scope=all&t=${subs[0].token}>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    },
  };
}

// ---------- HTTP endpoints ----------

async function formOf(request) {
  try {
    return await request.formData();
  } catch {
    return new FormData();
  }
}

async function subscribe(request, env) {
  const form = await formOf(request);
  const lang = ALERTS.langs.includes(form.get('lang')) ? form.get('lang') : 'en';
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const topic = String(form.get('topic') ?? '');
  if (form.get('website')) return seeOther(pagePath(lang, 'check')); // honeypot: pretend it worked
  if (!alertsReady(env) || email.length > 254 || !EMAIL.test(email) || !Object.hasOwn(ALERTS.topics, topic)) return seeOther(pagePath(lang, 'error'));

  const kv = env.ALERTS;
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  const ipCount = Number(await kv.get(`ip:${ip}`)) || 0;
  if (ipCount >= IP_HOURLY_CAP) return seeOther(pagePath(lang, 'error'));
  if ((await sentToday(kv, 'confirm')) >= CONFIRM_DAILY_CAP || (await sentToday(kv)) >= DAILY_CAP) return seeOther(pagePath(lang, 'error'));
  await kv.put(`ip:${ip}`, String(ipCount + 1), { expirationTtl: 3600 });

  const ek = await emailKey(email);
  const index = (await getJson(kv, ek)) ?? {};
  const existing = index[topic] ? await getJson(kv, `sub:${index[topic]}`) : null;
  // Already following this: say "check your inbox" without sending anything, so the form reveals nothing.
  if (existing?.confirmed) return seeOther(pagePath(lang, 'check'));
  const token = existing ? index[topic] : newToken();
  await putSub(kv, token, { email, topic, lang, confirmed: false, created: new Date().toISOString(), ip });
  index[topic] = token;
  const others = await Promise.all(Object.values(index).map((x) => getJson(kv, `sub:${x}`)));
  await kv.put(ek, JSON.stringify(index), others.some((s) => s?.confirmed) ? {} : { expirationTtl: UNCONFIRMED_TTL });
  try {
    await resend(env, '/emails', confirmEmail(email, lang, topic, token), `confirm-${token}-${lang}-${day()}`);
  } catch (err) {
    console.log(`alerts: confirmation email failed: ${err.message}`);
    return seeOther(pagePath(lang, 'error'));
  }
  await logSent(kv, 'confirm', 1);
  return seeOther(pagePath(lang, 'check'));
}

async function confirm(request, env) {
  const t = String((await formOf(request)).get('t') ?? '');
  if (!alertsReady(env) || !TOKEN.test(t)) return seeOther(pagePath('en', 'error'));
  const sub = await getJson(env.ALERTS, `sub:${t}`);
  if (!sub) return seeOther(pagePath('en', 'error'));
  if (!sub.confirmed) {
    await putSub(env.ALERTS, t, { ...sub, confirmed: true, confirmedAt: new Date().toISOString() });
    // Written again without an expiry date, now that the address has a confirmed sign-up.
    const ek = await emailKey(sub.email);
    await env.ALERTS.put(ek, JSON.stringify({ ...(await getJson(env.ALERTS, ek)), [sub.topic]: t }));
  }
  return seeOther(pagePath(sub.lang, 'done'));
}

async function unsubscribe(request, env, url) {
  const form = await formOf(request);
  const t = String(form.get('t') ?? url.searchParams.get('t') ?? '');
  const oneClick = form.get('List-Unsubscribe') === 'One-Click';
  const scope = url.searchParams.get('scope') === 'one' ? 'one' : 'all';
  if (!alertsReady(env) || !TOKEN.test(t)) return oneClick ? new Response('Bad request', { status: 400 }) : seeOther(pagePath('en', 'error'));
  const kv = env.ALERTS;
  const sub = await getJson(kv, `sub:${t}`);
  if (sub) {
    const ek = await emailKey(sub.email);
    const index = (await getJson(kv, ek)) ?? {};
    const tokens = scope === 'all' ? [...new Set([t, ...Object.values(index)])] : [t];
    await Promise.all(tokens.map((x) => kv.delete(`sub:${x}`)));
    for (const [topic, x] of Object.entries(index)) if (tokens.includes(x)) delete index[topic];
    if (Object.keys(index).length) await kv.put(ek, JSON.stringify(index));
    else await kv.delete(ek);
  }
  if (oneClick) return new Response('Unsubscribed', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  return seeOther(pagePath(sub?.lang ?? 'en', 'removed'));
}

/** Handles /api/alerts/*. Returns null for any other path. */
export async function handleAlertsApi(request, env, url) {
  if (!url.pathname.startsWith('/api/alerts/')) return null;
  // Mail apps without one-click support open the List-Unsubscribe link in the browser: show the page with the button.
  if (url.pathname === '/api/alerts/unsubscribe' && (request.method === 'GET' || request.method === 'HEAD')) {
    const t = url.searchParams.get('t') ?? '';
    const sub = alertsReady(env) && TOKEN.test(t) ? await getJson(env.ALERTS, `sub:${t}`).catch(() => null) : null;
    return seeOther(`${pagePath(sub?.lang ?? 'en', 'unsubscribe')}?t=${encodeURIComponent(t)}`);
  }
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });
  try {
    if (url.pathname === '/api/alerts/subscribe') return await subscribe(request, env);
    if (url.pathname === '/api/alerts/confirm') return await confirm(request, env);
    if (url.pathname === '/api/alerts/unsubscribe') return await unsubscribe(request, env, url);
  } catch (err) {
    console.log(`alerts: ${url.pathname} failed: ${err.stack ?? err}`);
    return seeOther(pagePath('en', 'error'));
  }
  return new Response('Not found', { status: 404 });
}

// ---------- Queue and send ----------

const CHECK_EVERY = 10 * 60 * 1000; // per Worker instance, before looking at KV
const RUN_EVERY = 30 * 60 * 1000; // across all instances
let lastCheck = 0;

/** Called on every request: runs runAlerts in the background at most every 30 minutes. */
export function maybeRunAlerts(env, ctx) {
  if (!alertsReady(env) || !ctx?.waitUntil) return;
  const now = Date.now();
  if (now - lastCheck < CHECK_EVERY) return;
  lastCheck = now;
  ctx.waitUntil(
    (async () => {
      const last = Number(await env.ALERTS.get('lastrun')) || 0;
      if (Date.now() - last < RUN_EVERY) return;
      await env.ALERTS.put('lastrun', String(Date.now()), { expirationTtl: 86400 });
      await runAlerts(env);
    })().catch((err) => console.log(`alerts: run failed: ${err.stack ?? err}`)),
  );
}

async function confirmedFollowers(kv) {
  const out = [];
  let cursor;
  do {
    const page = await kv.list({ prefix: 'sub:', cursor });
    for (const k of page.keys) if (k.metadata?.c) out.push({ token: k.name.slice(4), topic: k.metadata.t });
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return out;
}

export async function runAlerts(env) {
  if (!alertsReady(env)) return;
  const kv = env.ALERTS;
  const state = (await getJson(kv, 'state')) ?? { initialized: false, notified: [], outbox: [] };
  let dirty = false;

  // Queue changes not seen before. On the very first run, everything already published counts as seen.
  const seen = new Set(state.notified);
  const fresh = ALERTS.changes.filter((c) => !seen.has(c.key));
  if (fresh.length) {
    const cutoff = new Date(Date.now() - RECENT_DAYS * 86400000).toISOString().slice(0, 10);
    const recent = state.initialized ? fresh.filter((c) => c.date >= cutoff.slice(0, c.date.length)) : [];
    const followers = recent.length ? await confirmedFollowers(kv) : [];
    for (const c of recent) {
      for (const f of followers) if (c.topics.includes(f.topic)) state.outbox.push({ t: f.token, k: c.key });
    }
    // Keep only keys that still exist, so the list does not grow forever.
    const live = new Set(ALERTS.changes.map((c) => c.key));
    state.notified = [...new Set([...state.notified, ...fresh.map((c) => c.key)])].filter((k) => live.has(k));
    state.initialized = true;
    dirty = true;
  } else if (!state.initialized) {
    state.initialized = true;
    dirty = true;
  }

  // Send: one email per address, as many as today's cap allows. The rest waits for the next run.
  const budget = Math.min(100, DAILY_CAP - (await sentToday(kv)));
  if (state.outbox.length && budget > 0) {
    const byKey = new Map(ALERTS.changes.map((c) => [c.key, c]));
    const subs = new Map();
    for (const t of new Set(state.outbox.map((o) => o.t))) subs.set(t, await getJson(kv, `sub:${t}`));
    const people = new Map();
    const keep = [];
    for (const o of state.outbox) {
      const sub = subs.get(o.t);
      if (!sub?.confirmed || !byKey.has(o.k)) continue; // unsubscribed since, or the change is gone
      const p = people.get(sub.email) ?? { subs: new Map(), keys: new Set(), items: [] };
      p.subs.set(o.t, { ...sub, token: o.t });
      p.keys.add(o.k);
      p.items.push(o);
      people.set(sub.email, p);
    }
    const batch = [...people.entries()].slice(0, budget);
    const sentItems = new Set();
    if (batch.length) {
      const emails = batch.map(([email, p]) =>
        updateEmail(
          email,
          [...p.subs.values()],
          ALERTS.changes.filter((c) => p.keys.has(c.key)),
        ),
      );
      try {
        const key = await digest(batch.map(([email, p]) => `${email}:${[...p.keys].sort().join(',')}`).join('|'));
        await resend(env, '/emails/batch', emails, `updates-${key}`);
        for (const [, p] of batch) for (const o of p.items) sentItems.add(o);
        await logSent(kv, 'update', emails.length);
        console.log(`alerts: sent ${emails.length} update email(s)`);
      } catch (err) {
        console.log(`alerts: sending ${emails.length} update email(s) failed: ${err.message}`);
      }
    }
    // Drop what was sent and what can no longer be sent; keep the rest for the next run.
    for (const o of state.outbox) {
      const sub = subs.get(o.t);
      if (sub?.confirmed && byKey.has(o.k) && !sentItems.has(o)) keep.push(o);
    }
    if (keep.length !== state.outbox.length) {
      state.outbox = keep;
      dirty = true;
    }
  }
  if (dirty) await kv.put('state', JSON.stringify(state));
}
