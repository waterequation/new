// Makes every WebP picture the built pages use, once, at build time, so visitors get ready-made files from the CDN
// and never wait for a conversion. Also puts a tiny blurred copy in the page, so a picture's place is never blank.
// Finished files are cached in node_modules/.cache, which Vercel keeps between builds. A picture that cannot be fetched keeps its on-demand address.
import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
const OUT = 'out', CACHE = 'node_modules/.cache/we-images', RE = /\/_vercel\/image\?url=([^&"'\s]+)&(?:amp;)?w=(\d+)&(?:amp;)?q=70/g;
const files = (await readdir(OUT, { recursive: true, withFileTypes: true })).filter((e) => e.name.endsWith('.html')).map((e) => path.join(e.parentPath, e.name));
const want = new Map(), html = new Map();
for (const f of files) { const h = await readFile(f, 'utf8'); html.set(f, h); for (const [, u, w] of h.matchAll(RE)) (want.get(u) ?? want.set(u, new Set()).get(u)).add(+w); }
await mkdir(CACHE, { recursive: true }); await mkdir(path.join(OUT, 'i'), { recursive: true });
const load = async (url) => { for (let i = 0; ; i++) { try { if (url.startsWith('/')) return await readFile(path.join(OUT, url)); const r = await fetch(url, { signal: AbortSignal.timeout(30000) }); if (r.ok) return Buffer.from(await r.arrayBuffer()); if (r.status < 500 || i > 1) return null; } catch (e) { if (i > 1) return null; } await new Promise((r) => setTimeout(r, 800 * (i + 1))); } };
const done = new Map(), queue = [...want]; let made = 0, failed = 0, stop = false, misses = 0;
const work = async () => {
  for (let job; (job = queue.pop()); ) {
    const [u, ws] = job; if (stop) { failed++; continue; } const url = decodeURIComponent(u), key = createHash('sha256').update(url).digest('hex').slice(0, 14); let src; const got = { w: {}, blur: '' }; let ok = true;
    const make = async (name, fn) => { const c = path.join(CACHE, name); try { return await readFile(c); } catch {} src ??= await load(url); if (!src) throw new Error('missing'); const b = await fn(sharp(src).rotate()); await writeFile(c, b); return b; };
    try {
      for (const w of ws) { const name = `${key}-${w}.webp`; await make(name, (s) => s.resize({ width: w, withoutEnlargement: true }).webp({ quality: 72 }).toBuffer()); await copyFile(path.join(CACHE, name), path.join(OUT, 'i', name)); got.w[w] = '/i/' + name; made++; }
      got.blur = (await make(`${key}-b.webp`, (s) => s.resize({ width: 12 }).webp({ quality: 30 }).toBuffer())).toString('base64'); misses = 0;
    } catch { ok = false; failed++; if (++misses > 40 && !done.size) stop = true; }
    if (ok) done.set(u, got);
  }
};
await Promise.all(Array.from({ length: 10 }, work));
const blur = new Map([...done.values()].map((g) => [Object.values(g.w)[0].slice(3, 17), g.blur]));
for (const [f, h0] of html) {
  let h = h0.replace(RE, (m, u, w) => done.get(u)?.w[w] ?? m);
  // The blurred copy sits behind the picture until it has loaded. Logos and very small thumbnails do not need one.
  h = h.replace(/<img ([^>]*?)src="\/i\/([0-9a-f]{14})-(\d+)\.webp"([^>]*)>/g, (m, a, k, w, b) => { if (+w < 200 || /style=/.test(a + b)) return m; const d = blur.get(k); return d ? `<img ${a}src="/i/${k}-${w}.webp"${b} style="background:url(data:image/webp;base64,${d}) center/cover">` : m; });
  if (h !== h0) await writeFile(f, h);
}
console.log(`${done.size} pictures ready (${made} WebP files)${failed ? `, ${failed} left on demand` : ''}`);
