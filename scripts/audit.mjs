// Crawls the built HTML and checks links, orphans, titles, headings, images and structured data. Run after `npm run build`.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parse } from 'node-html-parser';
const ROOT = 'out'; const files = [];
const walk = async (d) => { for (const e of await readdir(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) await walk(p); else if (e.name.endsWith('.html') && !/^google/.test(e.name) && !e.name.startsWith('_') && !p.includes('404') && !p.startsWith(path.join(ROOT, 'admin'))) files.push(p); } };
await walk(ROOT);
const pages = new Map();
for (const f of files) {
  const raw = await readFile(f, 'utf8'); if (raw.includes('http-equiv="refresh"')) continue; const url = ('/' + path.relative(ROOT, f).replace(/index\.html$/, ''));
  const doc = parse(raw, { blockTextElements: { script: true, style: false } });
  const main = doc.querySelector('main'); const hrefs = (r) => r.querySelectorAll('a[href]').map((a) => a.getAttribute('href')).filter((h) => h.startsWith('/')).map((h) => h.split(/[?#]/)[0]).filter(Boolean);
  const ld = doc.querySelectorAll('script[type="application/ld+json"]').map((s) => { try { return JSON.parse(s.rawText); } catch { return 'BAD'; } });
  pages.set(url, { title: doc.querySelector('title')?.text ?? '', desc: doc.querySelector('meta[name=description]')?.getAttribute('content') ?? '', canon: doc.querySelector('link[rel=canonical]')?.getAttribute('href') ?? '', noindex: /noindex/.test(doc.querySelector('meta[name=robots]')?.getAttribute('content') ?? ''), h1: doc.querySelectorAll('h1').length, all: hrefs(doc), main: hrefs(main ?? doc), prose: new Set(hrefs(doc.querySelector('.prose') ?? parse(''))), noAlt: (main ?? doc).querySelectorAll('img').filter((i) => i.getAttribute('alt') == null).length, bad: ld.includes('BAD'), empty: doc.querySelectorAll('a').filter((a) => !a.text.trim() && !a.getAttribute('aria-label') && !a.querySelector('img')).length });
}
const broken = new Map(), inn = new Map([...pages.keys()].map((k) => [k, new Set()]));
for (const [u, p] of pages) { for (const h of p.all) if (!pages.has(h) && !/\.\w+$/.test(h)) broken.set(h, [...(broken.get(h) ?? []), u]); for (const h of p.main) if (h !== u) inn.get(h)?.add(u); }
const idx = [...pages].filter(([, p]) => !p.noindex); const dup = (k) => { const m = new Map(); idx.forEach(([u, p]) => m.set(p[k], [...(m.get(p[k]) ?? []), u])); return [...m].filter(([, v]) => v.length > 1); };
const counts = idx.map(([u]) => inn.get(u).size).sort((a, b) => a - b); const prose = idx.filter(([, p]) => p.prose.size).map(([, p]) => p.prose.size);
const r = {
  pages: pages.size, indexable: idx.length, brokenLinks: Object.fromEntries([...broken].map(([k, v]) => [k, v.slice(0, 3)])), orphans: idx.filter(([u]) => u !== '/' && !inn.get(u).size).map((x) => x[0]), fewerThan3Inbound: idx.filter(([u]) => inn.get(u).size < 3 && u !== '/').map(([u]) => [u, inn.get(u).size]), medianInbound: counts[counts.length >> 1],
  avgLinksInText: +(prose.reduce((a, b) => a + b, 0) / prose.length).toFixed(1), noTextLinks: idx.filter(([u, p]) => p.prose.size === 0 && /^\/(product\/|[^/]+\/$)/.test(u) && pages.get(u).main.length < 60).length,
  duplicateTitles: dup('title'), duplicateDescriptions: dup('desc'), h1Problems: [...pages].filter(([, p]) => p.h1 !== 1).map((x) => x[0]), missingCanonical: idx.filter(([, p]) => !p.canon).map((x) => x[0]), longTitles: idx.filter(([, p]) => p.title.length > 75).length, noDescription: idx.filter(([, p]) => !p.desc).map((x) => x[0]), imagesWithoutAlt: [...pages].reduce((s, [, p]) => s + p.noAlt, 0), badStructuredData: [...pages].filter(([, p]) => p.bad).map((x) => x[0]), emptyLinks: [...pages].filter(([, p]) => p.empty).length,
};
await writeFile('audit.json', JSON.stringify(r, null, 1)); console.log(JSON.stringify(r, null, 1));
if (broken.size || r.orphans.length || r.badStructuredData.length) process.exitCode = 1;
