// Adds the staff dashboard (/admin/), the customer account script (/account/) and redirect pages to out/. Runs after optimize.mjs.
import { createHash } from 'node:crypto';
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { build } from 'esbuild';
const pack = async (name, ext) => {
  const r = await build({ entryPoints: [`panel/${name}.${ext}`], bundle: true, minify: true, write: false, format: 'esm', target: 'es2022', external: ['/fonts/*'], legalComments: 'none' });
  const text = r.outputFiles[0].text, p = `/assets/${name}.${createHash('sha256').update(text).digest('hex').slice(0, 10)}.${ext}`;
  await writeFile('out' + p, text); return [p, text.length];
};
await mkdir('out/assets', { recursive: true });
const [[adminJs, n1], [adminCss], [accountJs, n2]] = [await pack('admin', 'js'), await pack('admin', 'css'), await pack('account', 'js')];
await mkdir('out/admin', { recursive: true });
await writeFile('out/admin/index.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Water Equation | Staff workspace</title><link rel="icon" href="/logo.webp"><link rel="preload" href="/fonts/figtree.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${adminCss}"><script type="module" src="${adminJs}"></script></head><body><div id="app"><p class="boot">Loading…</p></div><noscript>This page needs JavaScript.</noscript></body></html>`);
const acc = 'out/account/index.html'; await writeFile(acc, (await readFile(acc, 'utf8')).replace('</head>', `<script type="module" src="${accountJs}"></script></head>`));
// Redirects added in the dashboard. Google treats an instant refresh as a permanent redirect. `npm run redirects` turns them into 301s.
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); let n = 0;
for (const [from, to] of JSON.parse(await readFile('data/settings.json', 'utf8')).redirects) {
  const dir = path.join('out', decodeURIComponent(from)); if (!path.resolve(dir).startsWith(path.resolve('out') + path.sep)) continue;
  const f = path.join(dir, 'index.html'); if (await access(f).then(() => true, () => false)) continue;
  await mkdir(dir, { recursive: true }); await writeFile(f, `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Moved</title><meta http-equiv="refresh" content="0;url=${esc(to)}"><link rel="canonical" href="https://waterequationsolar.com${esc(to)}"></head><body><a href="${esc(to)}">This page has moved</a></body></html>`); n++;
}
console.log(`dashboard ${(n1 / 1024).toFixed(0)} KB, account ${(n2 / 1024).toFixed(0)} KB, ${n} redirect pages`);
