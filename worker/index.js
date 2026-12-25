// Cloudflare Worker that serves the pre-built site, packed by scripts/embed-assets.mjs.
import assets from './assets.generated.js';
import packed from './assets.generated.bin';
import { handleAlertsApi, maybeRunAlerts, runAlerts, TOKEN } from './alerts.js';

const CANONICAL_HOST = 'www.f1-contracts.com';
const REDIRECT_HOSTS = new Set(['f1-contracts.com']);
const ROOT_FILES = new Set(['/ads.txt', '/robots.txt']);

// Pages that moved: old path (without language prefix) -> new path.
const MOVED = {};

const SECURITY_HEADERS = {
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  // Only rules that cannot block analytics or ads: no script or style sources are listed.
  'Content-Security-Policy': "base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'",
};

// Share images live in the public repo instead of the Worker bundle (scripts/embed-assets.mjs).
const OG_ORIGIN = 'https://raw.githubusercontent.com/olemartinb/f1contracts/main/public';
async function ogImage(pathname, method) {
  const upstream = await fetch(OG_ORIGIN + pathname, { cf: { cacheTtl: 86400, cacheEverything: true } }).catch((err) => {
    console.log(`og: ${pathname} failed: ${err}`);
    return null;
  });
  if (!upstream?.ok) {
    const missing = upstream?.status === 404;
    return new Response(missing ? 'Not found' : 'Image not available right now', { status: missing ? 404 : 503, headers: { 'Cache-Control': 'no-store' } });
  }
  const type = pathname.endsWith('.png') ? 'image/png' : 'image/jpeg';
  const headers = { 'Content-Type': type, 'Cache-Control': 'public, max-age=86400' };
  return new Response(method === 'HEAD' ? null : upstream.body, { headers });
}

const bytes = (path) => new Uint8Array(packed, assets[path].start, assets[path].length);

function cacheControl(path) {
  if (path.startsWith('/assets/')) return 'public, max-age=31536000, immutable';
  // The sitemap, the RSS feed and the page hashes change with every deploy, like the pages.
  if (/\.(html|xml|json)$/.test(path)) return 'public, max-age=0, must-revalidate';
  return 'public, max-age=86400';
}

// The stylesheet is small (6 kB compressed) and blocks rendering, so pages carry it inline: a visitor from a search
// result saves a round trip. Done here, not in the build, so the bundle holds one copy instead of one per page. The
// ETag still covers it: the page's own HTML names the stylesheet by its content hash.
function pageHtml(path) {
  return new TextDecoder().decode(bytes(path)).replace(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/, (tag, href) =>
    assets[href] ? `<style>${new TextDecoder().decode(bytes(href))}</style>` : tag,
  );
}

function resolve(pathname) {
  if (pathname === '/') return '/index.html';
  if (Object.hasOwn(assets, pathname)) return pathname;
  if (Object.hasOwn(assets, `${pathname}/index.html`)) return `${pathname}/index.html`;
  return null;
}

const splitLang = (pathname) => {
  const m = pathname.match(/^\/(es|pt|de|nl|it|fr)(?=\/|$)/);
  return m ? [m[0], pathname.slice(m[0].length) || '/'] : ['', pathname];
};

/** Another address for a path without a page: { to, status }, or null. The target always exists. */
function elsewhere(pathname) {
  // /Drivers/Max-Verstappen -> /drivers/max-verstappen
  const lower = pathname.toLowerCase();
  if (lower !== pathname && resolve(lower)) return { to: lower, status: 301 };
  // English has no prefix: /en/drivers -> /drivers
  const en = pathname.match(/^\/en(\/.*)?$/);
  if (en && resolve(en[1] ?? '/')) return { to: en[1] ?? '/', status: 301 };
  // English-only pages (privacy, guides): /es/guides -> /guides. Temporary, since they may be translated later.
  const [prefix, rest] = splitLang(pathname);
  if (prefix && resolve(rest)) return { to: rest, status: 302 };
  // Years and teammate pairs come and go with the season, so old addresses lead to the current page.
  const pair = rest.match(/^\/compare\/([a-z-]+)-vs-([a-z-]+)$/);
  const to =
    pair && resolve(`${prefix}/compare/${pair[2]}-vs-${pair[1]}`) ? `/compare/${pair[2]}-vs-${pair[1]}`
    : pair ? '/compare'
    : /^\/out-of-contract(\/20\d\d)?$/.test(rest) ? '/driver-market'
    : null;
  return to && resolve(prefix + to) ? { to: prefix + to, status: 302 } : null;
}

// Not-found page in the visitor's language (dist/404.html, dist/<lang>/404.html), with status 404.
function notFound(pathname, method) {
  const [prefix] = splitLang(pathname);
  const page = assets[`${prefix}/404.html`] ? `${prefix}/404.html` : '/404.html';
  const headers = { 'Cache-Control': 'public, max-age=0, must-revalidate' };
  if (!assets[page]) {
    return new Response('Page not found. Go to https://www.f1-contracts.com/', {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', ...headers },
    });
  }
  return new Response(method === 'HEAD' ? null : pageHtml(page), {
    status: 404,
    headers: { 'Content-Type': assets[page].type, ...headers },
  });
}

// Cloudflare marks the ETag weak (W/) when it compresses the page, so compare without the prefix.
const etagMatches = (header, etag) => Boolean(header) && header.split(',').some((t) => t.trim().replace(/^W\//, '') === etag);

async function handle(request, env, ctx) {
  const url = new URL(request.url);
  maybeRunAlerts(env, ctx);

  // One address for the site: https://www. Crawlers fetch ROOT_FILES from the root domain, so those are
  // served directly instead of redirecting.
  const insecure = url.protocol === 'http:' && url.hostname === CANONICAL_HOST;
  if ((insecure || REDIRECT_HOSTS.has(url.hostname)) && !ROOT_FILES.has(url.pathname)) {
    url.protocol = 'https:';
    url.hostname = CANONICAL_HOST;
    return Response.redirect(url.toString(), 301);
  }
  // Email alert sign-up, confirm and unsubscribe (worker/alerts.js).
  const api = await handleAlertsApi(request, env, url);
  if (api) return api;

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
  }

  // Clean URLs: /index.html -> /, /privacy/ and /privacy/index.html -> /privacy, // -> /
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    return notFound(url.pathname, request.method);
  }
  if (/[\u0000-\u001f\\]/.test(pathname)) return notFound('/', request.method);
  const clean = pathname.replace(/\/{2,}/g, '/').replace(/\/index\.html$/, '/').replace(/(.)\/$/, '$1');
  if (clean !== pathname) {
    url.pathname = clean;
    return Response.redirect(url.toString(), 301);
  }

  if (/^\/og\/[\w/-]+\.(jpg|png)$/.test(pathname)) return ogImage(pathname, request.method);

  const [prefix, rest] = splitLang(pathname);
  if (MOVED[rest]) {
    url.pathname = prefix + MOVED[rest];
    return Response.redirect(url.toString(), 301);
  }

  const path = resolve(pathname);
  if (!path || path.endsWith('/404.html')) {
    const other = path ? null : elsewhere(pathname);
    if (!other) return notFound(pathname, request.method);
    url.pathname = other.to;
    return Response.redirect(url.toString(), other.status);
  }

  // Alert confirm/unsubscribe pages: put the link's token into the page's form.
  if (/\/alerts\/(confirm|unsubscribe)\/index\.html$/.test(path)) {
    const t = url.searchParams.get('t') ?? '';
    const html = pageHtml(path).replaceAll('__TOKEN__', TOKEN.test(t) ? t : '');
    return new Response(request.method === 'HEAD' ? null : html, {
      headers: { 'Content-Type': assets[path].type, 'Cache-Control': 'no-store' },
    });
  }

  const { type, etag } = assets[path];
  const headers = { 'Content-Type': type, 'Cache-Control': cacheControl(path), ETag: etag };
  if (etagMatches(request.headers.get('If-None-Match'), etag)) return new Response(null, { status: 304, headers });
  return new Response(request.method === 'HEAD' ? null : path.endsWith('.html') ? pageHtml(path) : bytes(path), { headers });
}

export default {
  /** Every response, redirects and errors included, gets the security headers. */
  async fetch(request, env, ctx) {
    let res;
    try {
      res = await handle(request, env, ctx);
    } catch (err) {
      console.log(`fetch: ${request.url} failed: ${err.stack ?? err}`);
      res = new Response('Something went wrong. Please try again.', {
        status: 500,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
      });
    }
    const headers = new Headers(res.headers);
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) headers.set(k, v);
    return new Response(res.body, { status: res.status, headers });
  },

  // Not scheduled today (the account's free cron triggers are used up); fetch() runs the same job via
  // maybeRunAlerts. Add a cron trigger in wrangler.jsonc to use this instead.
  async scheduled(event, env, ctx) {
    ctx.waitUntil(runAlerts(env));
  },
};
