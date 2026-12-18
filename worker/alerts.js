// Email alerts: sign-up with double opt-in, unsubscribe, and emailing new contract changes through Resend.
//
// Needs the D1 binding DB and the Worker secret RESEND_API_KEY. Without them the endpoints send people to the
// error page and the cron job does nothing. The tables are created on first use.
//
// Flow: a form posts to /api/alerts/subscribe -> confirmation email -> /alerts/confirm?t=... shows a button that
// posts to /api/alerts/confirm. The hourly cron job (scheduled) queues every new change in
// worker/alerts.generated.js for the people who follow it and sends one email per person, within a daily cap.
import ALERTS from './alerts.generated.js';

const FROM = 'F1 Contracts <alerts@mail.f1-contracts.com>'; // Resend domain mail.f1-contracts.com (EU)
const REPLY_TO = 'hi@f1-contracts.com';
const DAILY_CAP = 90; // Resend's free plan allows 100 emails a day
const CONFIRM_DAILY_CAP = 30; // part of DAILY_CAP that sign-ups may use
const IP_HOURLY_CAP = 5; // sign-ups per IP address per hour
const RECENT_DAYS = 14; // older changes are never emailed (e.g. a corrected date)
export const TOKEN = /^[0-9a-f]{40}$/;
const EMAIL = /^[^\s@<>()",;:\\[\]]+@[^\s@<>()",;:\\[\]]+\.[a-z]{2,}$/i;

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS subs (
     id INTEGER PRIMARY KEY, email TEXT NOT NULL, topic TEXT NOT NULL, lang TEXT NOT NULL,
     token TEXT NOT NULL UNIQUE, confirmed INTEGER NOT NULL DEFAULT 0, created TEXT NOT NULL, ip TEXT,
     UNIQUE (email, topic))`,
  'CREATE TABLE IF NOT EXISTS notified (key TEXT PRIMARY KEY, at TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS outbox (sub_id INTEGER NOT NULL, key TEXT NOT NULL, PRIMARY KEY (sub_id, key))',
  'CREATE TABLE IF NOT EXISTS sendlog (day TEXT NOT NULL, kind TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, kind))',
  'CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)',
];
let schemaReady = false;
async function ensureSchema(db) {
  if (schemaReady) return;
  await db.batch(SCHEMA.map((q) => db.prepare(q)));
  schemaReady = true;
}

export const alertsReady = (env) => Boolean(env.DB && env.RESEND_API_KEY);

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

async function sentToday(db, kind) {
  const q = kind
    ? db.prepare('SELECT COALESCE(SUM(n), 0) AS n FROM sendlog WHERE day = ? AND kind = ?').bind(day(), kind)
    : db.prepare('SELECT COALESCE(SUM(n), 0) AS n FROM sendlog WHERE day = ?').bind(day());
  return (await q.first())?.n ?? 0;
}
const logSent = (db, kind, n) =>
  db
    .prepare('INSERT INTO sendlog (day, kind, n) VALUES (?, ?, ?) ON CONFLICT (day, kind) DO UPDATE SET n = n + excluded.n')
    .bind(day(), kind, n)
    .run();

// ---------- Resend ----------

/**
 * POST to Resend. The idempotency key makes a retry (or a second cron run after a failed database write) send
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
  if (!alertsReady(env) || email.length > 254 || !EMAIL.test(email) || !ALERTS.topics[topic]) return seeOther(pagePath(lang, 'error'));

  const db = env.DB;
  await ensureSchema(db);
  const ip = request.headers.get('CF-Connecting-IP') ?? '';
  const recent = await db
    .prepare("SELECT COUNT(*) AS n FROM subs WHERE ip = ? AND created > datetime('now', '-1 hour')")
    .bind(ip)
    .first();
  if ((recent?.n ?? 0) >= IP_HOURLY_CAP) return seeOther(pagePath(lang, 'error'));
  if ((await sentToday(db, 'confirm')) >= CONFIRM_DAILY_CAP || (await sentToday(db)) >= DAILY_CAP) return seeOther(pagePath(lang, 'error'));

  const existing = await db.prepare('SELECT id, token, confirmed FROM subs WHERE email = ? AND topic = ?').bind(email, topic).first();
  // Already following this: say "check your inbox" without sending anything, so the form reveals nothing.
  if (existing?.confirmed) return seeOther(pagePath(lang, 'check'));
  const token = existing?.token ?? newToken();
  if (existing) {
    await db.prepare("UPDATE subs SET lang = ?, ip = ?, created = datetime('now') WHERE id = ?").bind(lang, ip, existing.id).run();
  } else {
    await db
      .prepare("INSERT INTO subs (email, topic, lang, token, confirmed, created, ip) VALUES (?, ?, ?, ?, 0, datetime('now'), ?)")
      .bind(email, topic, lang, token, ip)
      .run();
  }
  try {
    await resend(env, '/emails', confirmEmail(email, lang, topic, token), `confirm-${token}-${lang}-${day()}`);
  } catch (err) {
    console.log(`alerts: confirmation email failed: ${err.message}`);
    return seeOther(pagePath(lang, 'error'));
  }
  await logSent(db, 'confirm', 1);
  return seeOther(pagePath(lang, 'check'));
}

async function confirm(request, env) {
  const t = String((await formOf(request)).get('t') ?? '');
  if (!alertsReady(env) || !TOKEN.test(t)) return seeOther(pagePath('en', 'error'));
  await ensureSchema(env.DB);
  const row = await env.DB.prepare('SELECT id, lang FROM subs WHERE token = ?').bind(t).first();
  if (!row) return seeOther(pagePath('en', 'error'));
  await env.DB.prepare('UPDATE subs SET confirmed = 1 WHERE id = ?').bind(row.id).run();
  return seeOther(pagePath(row.lang, 'done'));
}

async function unsubscribe(request, env, url) {
  const form = await formOf(request);
  const t = String(form.get('t') ?? url.searchParams.get('t') ?? '');
  const oneClick = form.get('List-Unsubscribe') === 'One-Click';
  const scope = url.searchParams.get('scope') === 'one' ? 'one' : 'all';
  if (!alertsReady(env) || !TOKEN.test(t)) return oneClick ? new Response('Bad request', { status: 400 }) : seeOther(pagePath('en', 'error'));
  await ensureSchema(env.DB);
  const db = env.DB;
  const row = await db.prepare('SELECT id, email, lang FROM subs WHERE token = ?').bind(t).first();
  if (row) {
    const where = scope === 'all' ? 'SELECT id FROM subs WHERE email = ?' : 'SELECT ?';
    const arg = scope === 'all' ? row.email : row.id;
    await db.batch([
      db.prepare(`DELETE FROM outbox WHERE sub_id IN (${where})`).bind(arg),
      scope === 'all' ? db.prepare('DELETE FROM subs WHERE email = ?').bind(row.email) : db.prepare('DELETE FROM subs WHERE id = ?').bind(row.id),
    ]);
  }
  if (oneClick) return new Response('Unsubscribed', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  return seeOther(pagePath(row?.lang ?? 'en', 'removed'));
}

/** Handles /api/alerts/*. Returns null for any other path. */
export async function handleAlertsApi(request, env, url) {
  if (!url.pathname.startsWith('/api/alerts/')) return null;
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

// ---------- Cron: queue and send ----------

export async function runAlerts(env) {
  if (!alertsReady(env)) return;
  const db = env.DB;
  await ensureSchema(db);
  await db.batch([
    db.prepare("DELETE FROM subs WHERE confirmed = 0 AND created < datetime('now', '-7 days')"),
    db.prepare("DELETE FROM sendlog WHERE day < date('now', '-30 days')"),
  ]);

  // Queue changes not seen before. On the very first run, everything already published counts as seen.
  const seen = new Set((await db.prepare('SELECT key FROM notified').all()).results.map((r) => r.key));
  const initialized = await db.prepare("SELECT v FROM meta WHERE k = 'initialized'").first();
  const cutoff = new Date(Date.now() - RECENT_DAYS * 86400000).toISOString().slice(0, 10);
  const fresh = ALERTS.changes.filter((c) => !seen.has(c.key));
  const stmts = [];
  for (const c of fresh) {
    if (initialized && c.date.slice(0, 10) >= cutoff.slice(0, c.date.length)) {
      stmts.push(
        db
          .prepare(
            `INSERT OR IGNORE INTO outbox (sub_id, key) SELECT id, ? FROM subs WHERE confirmed = 1 AND topic IN (${c.topics.map(() => '?').join(', ')})`,
          )
          .bind(c.key, ...c.topics),
      );
    }
    stmts.push(db.prepare("INSERT OR IGNORE INTO notified (key, at) VALUES (?, datetime('now'))").bind(c.key));
  }
  if (!initialized) stmts.push(db.prepare("INSERT OR REPLACE INTO meta (k, v) VALUES ('initialized', datetime('now'))"));
  if (stmts.length) await db.batch(stmts);

  // Send: one email per address, as many as today's cap allows. The rest waits for the next run.
  const budget = Math.min(100, DAILY_CAP - (await sentToday(db)));
  if (budget <= 0) return;
  const queued = (
    await db
      .prepare('SELECT o.key, s.id, s.email, s.topic, s.lang, s.token FROM outbox o JOIN subs s ON s.id = o.sub_id ORDER BY s.email, s.id')
      .all()
  ).results;
  if (!queued.length) return;
  const byKey = new Map(ALERTS.changes.map((c) => [c.key, c]));
  const people = new Map();
  const stale = [];
  for (const r of queued) {
    if (!byKey.has(r.key)) {
      stale.push(db.prepare('DELETE FROM outbox WHERE sub_id = ? AND key = ?').bind(r.id, r.key));
      continue;
    }
    const p = people.get(r.email) ?? { subs: new Map(), keys: new Set(), rows: [] };
    p.subs.set(r.id, r);
    p.keys.add(r.key);
    p.rows.push(r);
    people.set(r.email, p);
  }
  if (stale.length) await db.batch(stale);
  const batch = [...people.entries()].slice(0, budget);
  if (!batch.length) return;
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
  } catch (err) {
    console.log(`alerts: sending ${emails.length} update email(s) failed: ${err.message}`);
    return;
  }
  await db.batch(batch.flatMap(([, p]) => p.rows.map((r) => db.prepare('DELETE FROM outbox WHERE sub_id = ? AND key = ?').bind(r.id, r.key))));
  await logSent(db, 'update', emails.length);
  console.log(`alerts: sent ${emails.length} update email(s)`);
}
