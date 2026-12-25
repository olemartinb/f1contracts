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
};

// Share images live in the public repo instead of the Worker bundle (scripts/embed-assets.mjs).
const OG_ORIGIN = 'https://raw.githubusercontent.com/olemartinb/f1contracts/main/public';
async function ogImage(pathname, method) {
  const upstream = await fetch(OG_ORIGIN + pathname, { cf: { cacheTtl: 86400, cacheEverything: true } });
  if (!upstream.ok) return new Response('Not found', { status: 404, headers: SECURITY_HEADERS });
  const type = pathname.endsWith('.png') ? 'image/png' : 'image/jpeg';
  const headers = { 'Content-Type': type, 'Cache-Control': 'public, max-age=86400', ...SECURITY_HEADERS };
  return new Response(method === 'HEAD' ? null : upstream.body, { headers });
}

const bytes = (path) => new Uint8Array(packed, assets[path].start, assets[path].length);

function cacheControl(path) {
  if (path.startsWith('/assets/')) return 'public, max-age=31536000, immutable';
  if (path.endsWith('.html')) return 'public, max-age=0, must-revalidate';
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
  if (assets[pathname]) return pathname;
  if (assets[`${pathname}/index.html`]) return `${pathname}/index.html`;
  return null;
}

// Not-found page in the visitor's language (dist/404.html, dist/<lang>/404.html), with status 404.
function notFound(pathname, method) {
  const prefix = pathname.match(/^\/(es|pt|de|nl|it|fr)(\/|$)/)?.[1];
  const page = prefix && assets[`/${prefix}/404.html`] ? `/${prefix}/404.html` : '/404.html';
  const headers = { 'Cache-Control': 'public, max-age=0, must-revalidate', ...SECURITY_HEADERS };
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

export default {
  async fetch(request, env, ctx) {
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

    // English-only pages have no language versions; send /es/privacy etc. to the English page.
    const englishOnly = url.pathname.match(/^\/(es|pt|de|nl|it|fr)(\/privacy)\/?$/);
    if (englishOnly) {
      url.pathname = englishOnly[2];
      return Response.redirect(url.toString(), 301);
    }

    // Clean URLs: /index.html -> /, /privacy/ and /privacy/index.html -> /privacy
    let pathname;
    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      return notFound(url.pathname, request.method);
    }
    const clean = pathname.replace(/\/index\.html$/, '/').replace(/(.)\/$/, '$1');
    if (clean !== pathname) {
      url.pathname = clean;
      return Response.redirect(url.toString(), 301);
    }

    if (/^\/og\/[\w/-]+\.(jpg|png)$/.test(pathname)) return ogImage(pathname, request.method);

    const moved = pathname.match(/^(\/(?:es|pt|de|nl|it|fr))?(\/.*)$/);
    if (moved && MOVED[moved[2]]) {
      url.pathname = (moved[1] ?? '') + MOVED[moved[2]];
      return Response.redirect(url.toString(), 301);
    }

    const path = resolve(pathname);
    if (!path || path.endsWith('/404.html')) return notFound(pathname, request.method);

    // Alert confirm/unsubscribe pages: put the link's token into the page's form.
    if (/\/alerts\/(confirm|unsubscribe)\/index\.html$/.test(path)) {
      const t = url.searchParams.get('t') ?? '';
      const html = pageHtml(path).replaceAll('__TOKEN__', TOKEN.test(t) ? t : '');
      return new Response(request.method === 'HEAD' ? null : html, {
        headers: { 'Content-Type': assets[path].type, 'Cache-Control': 'no-store', ...SECURITY_HEADERS },
      });
    }

    const { type, etag } = assets[path];
    const headers = { 'Content-Type': type, 'Cache-Control': cacheControl(path), ETag: etag, ...SECURITY_HEADERS };
    // Cloudflare marks the ETag weak (W/) when it compresses the page.
    if (request.headers.get('If-None-Match')?.replace(/^W\//, '') === etag) return new Response(null, { status: 304, headers });
    return new Response(request.method === 'HEAD' ? null : path.endsWith('.html') ? pageHtml(path) : bytes(path), { headers });
  },

  // Not scheduled today (the account's free cron triggers are used up); fetch() runs the same job via
  // maybeRunAlerts. Add a cron trigger in wrangler.jsonc to use this instead.
  async scheduled(event, env, ctx) {
    ctx.waitUntil(runAlerts(env));
  },
};
