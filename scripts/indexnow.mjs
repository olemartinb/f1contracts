// After a deploy, tell IndexNow search engines (Bing, DuckDuckGo via Bing, Yandex, Seznam, Naver) which
// pages changed, so they re-crawl them right away instead of waiting. Google does not use IndexNow.
//
// Submits the pages whose content differs from the live site at build time (.indexnow-urls.json, written by
// scripts/prerender.mjs). If the build could not compare with the live site, it falls back to URLs in
// dist/sitemap.xml whose <lastmod> is within the last 2 days. --all submits every URL.
// Never fails the deploy: problems are logged and the script exits 0.
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const all = process.argv.includes('--all');

try {
  const keyFile = (await readdir(path.join(root, 'public'))).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
  if (!keyFile) throw new Error('no IndexNow key file in public/');
  const key = keyFile.slice(0, -4);

  const sitemap = await readFile(path.join(root, 'dist', 'sitemap.xml'), 'utf8');
  const cutoff = new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10);
  const entries = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)];
  const compared = all ? null : await readFile(path.join(root, '.indexnow-urls.json'), 'utf8').then(JSON.parse, () => null);
  const urls = compared?.compared
    ? compared.urls
    : entries.filter(([, , lastmod]) => all || lastmod >= cutoff).map(([, loc]) => loc);
  if (!urls.length) {
    console.log('IndexNow: no recently changed pages to submit');
    process.exit(0);
  }
  const host = new URL(urls[0]).host;
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host, key, keyLocation: `https://${host}/${keyFile}`, urlList: urls.slice(0, 10000) }),
  });
  console.log(`IndexNow: submitted ${urls.length} URL(s), response ${res.status}`);
} catch (err) {
  console.log(`IndexNow: skipped (${err.message})`);
}
