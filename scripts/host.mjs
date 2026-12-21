// Writes out/serve.json, which gives the live host (HostAfrica HCode, running `serve out`) its 301 redirects and headers.
// Every old address also gets a small page that moves the visitor on, for any host that does not read serve.json.
import { access, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { config as v } from './redirects.mjs';
const site = JSON.parse(await readFile('data/settings.json', 'utf8')).redirects;
const list = v.redirects.filter((r) => r.statusCode === 301).map((r) => [r.source.replace(/(.)\/$/, '$1'), r.destination]);
for (const [a, b] of site) if (!list.some(([s]) => s === a.replace(/(.)\/$/, '$1'))) list.unshift([a.replace(/(.)\/$/, '$1'), b]);
// Lists grow and shrink. A page number that no longer exists goes back to the start of its list, and page 1 is the list itself.
const all = (await readdir('out', { recursive: true, withFileTypes: true })).filter((e) => e.isDirectory() && e.name === 'page').map((e) => path.join(e.parentPath, e.name));
for (const d of new Set([...all, 'out/news/page', 'out/deals/page', 'out/shop/page'])) {
  await rm(path.join(d, '1'), { recursive: true, force: true }); const base = '/' + path.relative('out', path.dirname(d)).split(path.sep).join('/'), have = new Set(await readdir(d).catch(() => [])), last = Math.max(1, ...[...have].map(Number).filter(Boolean));
  for (let n = 1; n <= Math.max(last + 5, base === '/news' ? 30 : 0); n++) if (!have.has(String(n))) list.push([`${base}/page/${n}`, base + '/']);
}
// Straight to the final page, even when that page was merged later.
const goes = new Map(list.map(([a, b]) => [a, b])); for (const r of list) for (let i = 0; i < 5; i++) { const n = goes.get(r[1].replace(/(.)\/$/, '$1')); if (!n || n === r[1]) break; r[1] = n; }
const plain = (s) => !/[:(*]/.test(s);
const redirects = list.map(([source, destination]) => source.startsWith('/wp-content/uploads/')
  ? { source: '/wp-content/uploads/:y/:m/:file', destination: destination.replace('$1', ':y/:m/:file'), type: 301 } : { source: source.replace('(.*)', '*'), destination, type: 301 });
const glob = (s) => s.replace('(.*)', '**');
// Google Search Console ownership file. It must open at exactly this address, so it is left out of the short addresses below.
const GOOGLE = 'googled6bcec568dc8d017.html';
await writeFile('out/' + GOOGLE, 'google-site-verification: ' + GOOGLE);
const config = { trailingSlash: true, cleanUrls: ['/', '/!(google*.html)', '/!(google*.html)/**'], directoryListing: false, redirects, headers: v.headers.map((h) => ({ ...h, source: glob(h.source) })) };
await writeFile('out/serve.json', JSON.stringify(config));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'), root = path.resolve('out') + path.sep; let n = 0;
const base = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.waterequationsolar.com').replace(/\/$/, '').replace('//waterequationsolar.com', '//www.waterequationsolar.com');
for (const [from, to] of list) {
  if (!plain(from) || /\.\w+$/.test(from)) continue; const dir = path.join('out', decodeURIComponent(from)), f = path.join(dir, 'index.html');
  if (!path.resolve(dir).startsWith(root) || (await access(f).then(() => true, () => false))) continue;
  await mkdir(dir, { recursive: true }); await writeFile(f, `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Moved</title><meta http-equiv="refresh" content="0;url=${esc(to)}"><link rel="canonical" href="${esc(to.startsWith('/') ? base + to : to)}"></head><body><a href="${esc(to)}">This page has moved</a></body></html>`); n++;
}
// Tells the dashboard which saved changes are already live.
await writeFile('out/version.json', await readFile('data/synced.json', 'utf8'));
console.log(`${redirects.length} redirects in serve.json, ${n} redirect pages`);
