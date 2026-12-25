// Crawls every built page (npm run build first): links, anchors, ids, share images and broken text.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const dist = fileURLToPath(new URL('../dist', import.meta.url));
const SITE = (process.env.SITE_URL?.trim() || 'https://www.f1-contracts.com').replace(/\/+$/, '');
const fileOf = (p) => (p === '/' ? 'index.html' : /\.[a-z0-9]+$/i.test(p) ? p.slice(1) : `${p.slice(1)}/index.html`);
const pages = new Map(
  readdirSync(dist, { recursive: true })
    .filter((f) => f.endsWith('.html'))
    .map((f) => [f.split(path.sep).join('/'), readFileSync(path.join(dist, f), 'utf8')]),
);
const ids = new Map([...pages].map(([f, html]) => [f, [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])]));

test('every internal link, anchor and share image exists', () => {
  const broken = new Set();
  for (const [file, html] of pages) {
    const urls = [...html.matchAll(/\s(?:href|src)="([^"]*)"/g), ...html.matchAll(/(?:og|twitter):(?:image|url)" content="([^"]*)"/g)].map((m) => m[1]);
    for (const url of urls) {
      const local = url === SITE ? '/' : url.startsWith(`${SITE}/`) ? url.slice(SITE.length) : url;
      if (!/^[/#](?!\/)/.test(local)) continue;
      const [p, anchor] = local.split('#');
      const target = p ? fileOf(p.split('?')[0]) : file;
      if (!existsSync(path.join(dist, target))) broken.add(`${file} -> ${url}`);
      else if (anchor && !ids.get(target)?.includes(anchor)) broken.add(`${file} -> ${url} (no such id)`);
    }
  }
  assert.deepEqual([...broken], []);
});

test('ids are unique on each page', () => {
  const dupes = [...ids].flatMap(([f, list]) => list.filter((x, i) => list.indexOf(x) !== i).map((x) => `${f}#${x}`));
  assert.deepEqual(dupes, []);
});

test('no broken text, and structured data parses', () => {
  const found = [];
  for (const [file, html] of pages) {
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    for (const x of ld) JSON.parse(x);
    const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, '|');
    for (const m of [text, ...ld].join('\n').matchAll(/\bundefined\b|\bNaN\b|\[object |Invalid Date|[^.]\.\.(?!\.)|<!--app-html/g)) {
      found.push(`${file}: ${m.input.slice(Math.max(0, m.index - 40), m.index + 20)}`);
    }
  }
  assert.deepEqual(found, []);
});
