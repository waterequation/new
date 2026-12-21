// Makes every WebP picture the built pages use, once, at build time, so visitors get ready-made files and never wait for a conversion.
// Works on any host: nothing is converted when a page is visited. A picture that cannot be made here is served as the original from Supabase.
// Also puts a tiny blurred copy in the page, so a picture's place is never blank. Finished files are cached in node_modules/.cache.
import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
const OUT = 'out', CACHE = 'node_modules/.cache/we-images', RE = /(https?:\/\/[^\/"'\s<>]+)?\/_pic\?url=([^&"'\s]+)&(?:amp;)?w=(\d+)((?:&(?:amp;)?c=1)?)/g, LIMIT = Date.now() + 12 * 60e3;
const sharp = await import('sharp').then((m) => m.default, (e) => (console.warn('sharp is not available, using original pictures: ' + e.message), null)); sharp?.cache(false); sharp?.concurrency(1);
const files = (await readdir(OUT, { recursive: true, withFileTypes: true })).filter((e) => /\.(html|xml)$/.test(e.name)).map((e) => path.join(e.parentPath, e.name));
const id = (u, c) => (c ? 'c' : '') + u, want = new Map(), html = new Map();
for (const f of files) { const h = await readFile(f, 'utf8'); html.set(f, h); for (const [, , u, w, c] of h.matchAll(RE)) { const k = id(u, c); if (!want.has(k)) want.set(k, { url: decodeURIComponent(u), card: !!c, ws: new Set() }); want.get(k).ws.add(+w); } }
await mkdir(CACHE, { recursive: true }); await mkdir(path.join(OUT, 'i'), { recursive: true });
const load = async (url) => { for (let i = 0; ; i++) { try { if (url.startsWith('/')) return await readFile(path.join(OUT, url)); const r = await fetch(url, { signal: AbortSignal.timeout(30000) }); if (r.ok) return Buffer.from(await r.arrayBuffer()); if (r.status < 500 || i > 1) return null; } catch { if (i > 1) return null; } await new Promise((r) => setTimeout(r, 800 * (i + 1))); } };
/** Product shots often sit in a wide white margin. Cuts a square around the product, never into it. Photos without a plain light margin stay as they are. */
export const fill = async (buf) => {
  const s = await sharp(buf).rotate().toBuffer({ resolveWithObject: true }), W = s.info.width, H = s.info.height;
  const [r, g, b] = await sharp(s.data).extract({ left: 0, top: 0, width: 1, height: 1 }).flatten({ background: '#fff' }).toColourspace('srgb').raw().toBuffer(); if (Math.min(r, g, b ?? r) < 225) return s.data;
  const t = await sharp(s.data).flatten({ background: '#fff' }).trim({ threshold: 20 }).toBuffer({ resolveWithObject: true }).catch(() => null); if (!t) return s.data;
  const { width: w, height: h, trimOffsetLeft: x = 0, trimOffsetTop: y = 0 } = t.info, side = Math.min(Math.round(Math.max(w, h) * 1.06), W, H); if (side < 60) return s.data;
  const at = (o, len, max) => Math.max(0, Math.min(max - side, Math.round(-o + len / 2 - side / 2)));
  return sharp(s.data).flatten({ background: '#fff' }).extract({ left: at(x, w, W), top: at(y, h, H), width: side, height: side }).toBuffer();
};
const done = new Map(), queue = sharp ? [...want] : []; let made = 0, stop = false, misses = 0;
const work = async () => {
  for (let job; (job = queue.pop()); ) {
    const [k, { url, card, ws }] = job; if (stop || Date.now() > LIMIT) continue; const key = createHash('sha256').update(url + (card ? '#card1' : '')).digest('hex').slice(0, 14), got = { w: {}, blur: '' }; let src;
    const make = async (name, fn) => { const c = path.join(CACHE, name); try { return await readFile(c); } catch {} if (!src) { src = await load(url); if (!src) throw new Error('missing'); if (card) src = await fill(src); } const b = await fn(sharp(src).rotate()); await writeFile(c, b); return b; };
    try {
      for (const w of ws) { const name = `${key}-${w}.webp`; await make(name, (s) => s.resize({ width: w, withoutEnlargement: true }).webp({ quality: 72 }).toBuffer()); await copyFile(path.join(CACHE, name), path.join(OUT, 'i', name)); got.w[w] = '/i/' + name; made++; }
      got.blur = (await make(`${key}-b.webp`, (s) => s.resize({ width: 12 }).webp({ quality: 30 }).toBuffer())).toString('base64'); misses = 0; done.set(k, got);
    } catch { if (++misses > 40 && !done.size) stop = true; }
  }
};
await Promise.all(Array.from({ length: 6 }, work));
const blur = new Map([...done.values()].map((g) => [Object.values(g.w)[0].slice(3, 17), g.blur]));
for (const [f, h0] of html) {
  let h = h0.replace(RE, (m, host, u, w, c) => { const p = done.get(id(u, c))?.w[w]; return p ? (host ?? '') + p : decodeURIComponent(u); });
  // The blurred copy sits behind the picture until it has loaded. Logos and very small thumbnails do not need one.
  h = h.replace(/<img ([^>]*?)src="\/i\/([0-9a-f]{14})-(\d+)\.webp"([^>]*)>/g, (m, a, k, w, b) => { if (+w < 200 || /style=/.test(a + b)) return m; const d = blur.get(k); return d ? `<img ${a}src="/i/${k}-${w}.webp"${b} style="background:url(data:image/webp;base64,${d}) center/cover">` : m; });
  if (h !== h0) await writeFile(f, h);
}
console.log(`${done.size} pictures ready (${made} WebP files)${want.size > done.size ? `, ${want.size - done.size} served as originals` : ''}`);
