// Adds the staff dashboard (/admin/), the customer account script (/account/) to out/. Runs after optimize.mjs.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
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
console.log(`dashboard ${(n1 / 1024).toFixed(0)} KB, account ${(n2 / 1024).toFixed(0)} KB`);
