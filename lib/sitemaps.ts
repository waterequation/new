import { brands, docs, inCat, posts, products } from './catalog';
import { ALL_CATS, TOPICS } from './taxonomy';
import { abs, ownPic } from './site';
type Entry = { path: string; mod?: string; images?: string[] };
const doc = (d: (typeof docs)[number]): Entry => ({ path: `/${d.slug}/`, mod: d.modified.slice(0, 10), images: d.image ? [ownPic(d.image, false)] : [] });
const open = docs.filter((d) => !d.noindex);
const INFO = ['about', 'privacy-policy', 'refund_returns'];
/** One group per page type, so Search Console shows indexing for each on its own. Canonical, indexable pages only. */
export const GROUPS: Record<string, Entry[]> = {
  products: products.filter((p) => !p.noindex).map((p) => ({ path: p.href, images: p.images.filter((i) => !i.src.startsWith('/')).map((i) => ownPic(i.src)) })),
  categories: [{ path: '/shop/' }, { path: '/product-category/' }, ...ALL_CATS.filter((c) => inCat(c.slug).length).map((c) => ({ path: `/product-category/${c.slug}/` }))],
  brands: [{ path: '/brand/' }, ...brands.filter((b) => b.count > 1).map((b) => ({ path: `/brand/${b.slug}/` }))],
  services: [{ path: '/services/' }, ...open.filter((d) => d.type === 'page' && !INFO.includes(d.slug)).map(doc)],
  guides: [{ path: '/news/' }, ...TOPICS.map((t) => ({ path: `/news/topic/${t.slug}/` })), ...posts.filter((d) => !d.noindex).map(doc)],
  pages: [{ path: '/' }, { path: '/contact/' }, { path: '/projects/' }, { path: '/deals/' }, { path: '/new-arrivals/' }, ...open.filter((d) => INFO.includes(d.slug)).map((d) => ({ path: `/${d.slug}/`, mod: d.modified.slice(0, 10) }))],
};
const x = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const HEAD = '<?xml version="1.0" encoding="UTF-8"?>\n';
const send = (body: string) => new Response(HEAD + body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
const newest = (e: Entry[]) => e.map((i) => i.mod ?? '').sort().at(-1);
export const indexXml = () => send(`<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.entries(GROUPS).map(([k, e]) => `<sitemap><loc>${abs(`/sitemaps/${k}.xml`)}</loc>${newest(e) ? `<lastmod>${newest(e)}</lastmod>` : ''}</sitemap>`).join('\n')}\n</sitemapindex>`);
export const groupXml = (k: string) => send(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${GROUPS[k].map((e) => `<url><loc>${x(abs(e.path))}</loc>${e.mod ? `<lastmod>${e.mod}</lastmod>` : ''}${(e.images ?? []).map((i) => `<image:image><image:loc>${x(i)}</image:loc></image:image>`).join('')}</url>`).join('\n')}\n</urlset>`);
