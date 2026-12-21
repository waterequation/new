// Redirects and headers for the site. scripts/host.mjs turns them into out/serve.json on every build.
import { readFile } from 'node:fs/promises';
import { BRANDS } from '../lib/taxonomy.ts';
const map = JSON.parse(await readFile(new URL('../data/redirects.json', import.meta.url), 'utf8'));
const IMAGES = 'https://filduybotjipdbrsvouj.supabase.co/storage/v1/object/public/site-images';
const file = (p) => /\.\w+$/.test(p); const r = (source, destination) => ({ source: file(source) || source.endsWith(')') ? source : source + '/', destination, statusCode: 301 });
const edited = JSON.parse(await readFile(new URL('../data/settings.json', import.meta.url), 'utf8')).redirects;
const all = [
  ...Object.entries({ ...map.duplicates, ...map.notFound, ...map.wordpress, ...map.merged, ...map.renamed }).map(([a, b]) => r(a, b)),
  ...edited.map(([a, b]) => r(a.replace(/\/$/, ''), b)),
  // Brand pages used to exist twice, as /product-category/x and /brand/x.
  ...BRANDS.flatMap((b) => [...[b.slug, ...b.aliases].map((s) => r(`/product-category/${s}`, `/brand/${b.slug}/`)), ...b.aliases.map((s) => r(`/brand/${s}`, `/brand/${b.slug}/`))]),
  // WordPress patterns
  r('/:y(\\d{4})/:m(\\d{2})/:d(\\d{2})/:slug', '/:slug/'), r('/:y(\\d{4})/:m(\\d{2})/(.*)', '/news/'), r('/:y(\\d{4})/:m(\\d{2})', '/news/'),
  r('/author/(.*)', '/about/'), r('/category/(.*)', '/news/'), r('/tag/(.*)', '/news/'), r('/product-tag/(.*)', '/shop/'), r('/news/page/(.*)', '/news/'), r('/:slug/feed', '/:slug/'),
  r('/wp-content/uploads/(.*)', `${IMAGES}/$1`),
];
const seen = new Set(); const h = (source, headers) => ({ source, headers: Object.entries(headers).map(([key, value]) => ({ key, value })) });
const year = { 'Cache-Control': 'public, max-age=31536000, immutable' };
const SB = 'https://filduybotjipdbrsvouj.supabase.co';
const PRIVATE = { 'X-Robots-Tag': 'noindex, nofollow', 'X-Frame-Options': 'DENY', 'Cache-Control': 'no-cache', 'Content-Security-Policy': `default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob: https:; connect-src 'self' ${SB}; form-action 'none'; base-uri 'none'; frame-ancestors 'none'` };
export const config = {
  redirects: all.filter((x) => !seen.has(x.source) && seen.add(x.source)),
  headers: [h('/(.*)', { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN' }), h('/assets/(.*)', year), h('/fonts/(.*)', year), h('/i/(.*)', year), h('/version.json', { 'Cache-Control': 'no-store' }), h('/admin/(.*)', PRIVATE), h('/account/(.*)', { 'X-Robots-Tag': 'noindex' }), h('/llms-full.txt', { 'Content-Type': 'text/plain; charset=utf-8' }), h('/llms.txt', { 'Content-Type': 'text/plain; charset=utf-8' })],
};
