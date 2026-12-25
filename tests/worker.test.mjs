// Routing, caching, headers and email alert endpoints of the Worker, run against the built site (npm run build first).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';
import { afterEach, test } from 'node:test';

// Wrangler imports .bin files as an ArrayBuffer; do the same here.
registerHooks({
  load(url, context, next) {
    if (!url.endsWith('.bin')) return next(url, context);
    const source = `import { readFileSync } from 'node:fs'; export default new Uint8Array(readFileSync(${JSON.stringify(fileURLToPath(url))})).buffer;`;
    return { format: 'module', source, shortCircuit: true };
  },
});
const { default: worker } = await import('../worker/index.js');
const f1 = JSON.parse(readFileSync(new URL('../src/data/f1data.json', import.meta.url), 'utf8'));

const HOST = 'https://www.f1-contracts.com';
const realFetch = globalThis.fetch;
afterEach(() => (globalThis.fetch = realFetch));
const call = (path, { env = {}, ...init } = {}) => worker.fetch(new Request(path.startsWith('http') ? path : HOST + path, init), env, {});
const redirects = async (from, status, to) => {
  const res = await call(from);
  assert.equal(res.status, status, from);
  assert.equal(res.headers.get('location'), HOST + to, from);
};

test('pages, files and unknown paths', async () => {
  for (const p of ['/', '/es', '/drivers/max-verstappen', '/guides', '/sitemap.xml', '/changes.xml']) assert.equal((await call(p)).status, 200, p);
  for (const p of ['/nope', '/es/nope', '/drivers/nope', '/%E0%A4%A', '/404.html', '/es/404.html', '/constructor', '/__proto__', '/a%5Cb', '/en/nope']) {
    const res = await call(p);
    assert.equal(res.status, 404, p);
    assert.match(res.headers.get('content-type'), /text\/html/, p);
  }
});

test('one address per page', async () => {
  await redirects('/drivers/', 301, '/drivers');
  await redirects('/drivers/index.html', 301, '/drivers');
  await redirects('/index.html', 301, '/');
  await redirects('//evil.com//', 301, '/evil.com');
  await redirects('/Drivers/Max-Verstappen?a=1', 301, '/drivers/max-verstappen?a=1');
  await redirects('/en', 301, '/');
  await redirects('/en/drivers', 301, '/drivers');
  await redirects('https://f1-contracts.com/drivers', 301, '/drivers');
  await redirects('http://www.f1-contracts.com/drivers?a=1', 301, '/drivers?a=1');
  await redirects('http://f1-contracts.com/drivers', 301, '/drivers');
  assert.equal((await call('http://f1-contracts.com/robots.txt')).status, 200);
});

test('English-only pages and addresses from other seasons lead to a page that exists', async () => {
  await redirects('/es/privacy', 302, '/privacy');
  await redirects('/de/guides', 302, '/guides');
  await redirects('/out-of-contract', 302, '/driver-market');
  await redirects(`/es/out-of-contract/${f1.nextSeason}`, 302, '/es/driver-market');
  const [a, b] = f1.drivers.filter((d) => d.status !== 'leaving' && d.team === f1.teams[0].id).map((d) => d.id);
  const [x, y] = (await call(`/compare/${a}-vs-${b}`)).status === 200 ? [a, b] : [b, a];
  assert.equal((await call(`/compare/${x}-vs-${y}`)).status, 200);
  await redirects(`/nl/compare/${y}-vs-${x}`, 302, `/nl/compare/${x}-vs-${y}`);
  await redirects('/compare/ayrton-senna-vs-alain-prost', 302, '/compare');
});

test('unchanged files answer 304, also with the weak ETag Cloudflare sends out', async () => {
  const etag = (await call('/sitemap.xml')).headers.get('etag');
  for (const h of [etag, `W/${etag}`, `"x", W/${etag}`]) assert.equal((await call('/sitemap.xml', { headers: { 'If-None-Match': h } })).status, 304, h);
  assert.equal((await call('/sitemap.xml', { headers: { 'If-None-Match': '"x"' } })).status, 200);
});

test('what changes with a deploy is not kept in caches', async () => {
  for (const p of ['/', '/sitemap.xml', '/changes.xml']) assert.match((await call(p)).headers.get('cache-control'), /max-age=0/, p);
});

test('security headers on every kind of response', async () => {
  const all = await Promise.all([call('/'), call('/nope'), call('/drivers/'), call('/', { method: 'POST' }), call('/api/alerts/subscribe')]);
  assert.deepEqual(all.map((r) => r.status), [200, 404, 301, 405, 405]);
  for (const r of all) {
    assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
    assert.match(r.headers.get('strict-transport-security'), /max-age=\d+/);
    assert.match(r.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  }
});

test('share images: a failing source is a clean, uncached error', async () => {
  const og = '/og/drivers/max-verstappen.jpg';
  globalThis.fetch = async () => new Response('img');
  assert.equal((await call(og)).status, 200);
  globalThis.fetch = async () => new Response('', { status: 404 });
  assert.equal((await call(og)).status, 404);
  globalThis.fetch = async () => { throw new Error('network down'); };
  const res = await call(og);
  assert.equal(res.status, 503);
  assert.equal(res.headers.get('cache-control'), 'no-store');
});

test('HEAD has no body', async () => {
  const res = await call('/drivers', { method: 'HEAD' });
  assert.equal(res.status, 200);
  assert.equal(await res.text(), '');
});

test('the stylesheet is inline, so nothing blocks the first paint', async () => {
  for (const p of ['/', '/drivers/max-verstappen', '/nope', '/alerts/confirm']) {
    const html = await (await call(p)).text();
    assert.match(html, /<style>[^<]*@font-face/, p);
    assert.doesNotMatch(html, /<link rel="stylesheet"/, p);
  }
});

// ---------- Email alerts ----------

function alertsEnv() {
  const store = new Map();
  const ttl = new Map();
  const ALERTS = {
    get: async (k, type) => (store.has(k) ? (type === 'json' ? JSON.parse(store.get(k)) : store.get(k)) : null),
    put: async (k, v, o = {}) => { store.set(k, v); ttl.set(k, o.expirationTtl); },
    delete: async (k) => { store.delete(k); },
  };
  const mails = [];
  globalThis.fetch = async (url, init) => { mails.push(JSON.parse(init.body)); return Response.json({ id: '1' }); };
  const key = (prefix) => [...store.keys()].find((k) => k.startsWith(prefix));
  // No waitUntil in the calls below, so the background sending does not run.
  return { env: { ALERTS, RESEND_API_KEY: 'test' }, store, ttl, mails, key };
}
const post = (env, path, fields) => call(path, { env, method: 'POST', body: new URLSearchParams(fields) });

test('sign up, confirm and unsubscribe', async () => {
  const { env, store, ttl, mails, key } = alertsEnv();
  let res = await post(env, '/api/alerts/subscribe', { email: 'Reader@example.com', topic: 'all', lang: 'es' });
  assert.equal(res.headers.get('location'), '/es/alerts/check');
  assert.equal(mails.length, 1);
  assert.deepEqual(mails[0].to, ['reader@example.com']);
  const token = key('sub:').slice(4);
  assert.ok(ttl.get(key('sub:')) && ttl.get(key('email:')), 'an unconfirmed sign-up expires, the address index too');

  res = await post(env, '/api/alerts/confirm', { t: token });
  assert.equal(res.headers.get('location'), '/es/alerts/done');
  assert.equal(ttl.get(key('sub:')), undefined);
  assert.equal(ttl.get(key('email:')), undefined);

  // A second, unconfirmed topic must not make the confirmed one expire.
  await post(env, '/api/alerts/subscribe', { email: 'reader@example.com', topic: `driver:${f1.drivers[0].id}`, lang: 'es' });
  assert.equal(mails.length, 2);
  assert.equal(ttl.get(key('email:')), undefined);

  // The List-Unsubscribe link opened in a browser shows the page and removes nothing.
  res = await call(`/api/alerts/unsubscribe?scope=all&t=${token}`, { env });
  assert.equal(res.status, 303);
  assert.equal(res.headers.get('location'), `/es/alerts/unsubscribe?t=${token}`);
  assert.ok(key('sub:'));

  res = await post(env, `/api/alerts/unsubscribe?scope=all&t=${token}`, { 'List-Unsubscribe': 'One-Click' });
  assert.equal(res.status, 200);
  assert.deepEqual([...store.keys()].filter((k) => /^(sub|email):/.test(k)), []);
});

test('bad sign-ups store nothing and send nothing', async () => {
  const { env, store, mails } = alertsEnv();
  for (const fields of [{ email: 'a@example.com', topic: 'constructor' }, { email: 'a@example.com', topic: 'nope' }, { email: 'not-an-address', topic: 'all' }]) {
    assert.equal((await post(env, '/api/alerts/subscribe', fields)).headers.get('location'), '/alerts/error');
  }
  assert.equal(store.size, 0);
  assert.equal(mails.length, 0);
});
