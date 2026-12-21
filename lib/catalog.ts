import fs from 'node:fs';
import path from 'node:path';
import missing from '@/data/missing-images.json';
import redirects from '@/data/redirects.json';
import { ALL_CATS, BRANDS, CATEGORIES as MAIN_CATS, catBySlug, typeFor, type Cat } from './taxonomy';
import { cut, decode, img, plain } from './site';

const read = <T,>(f: string): T => JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', f), 'utf8'));
/** Images already gone (404) from the old server when they were copied. */
export const missingImages = new Set<string>(missing);
const lost = (src: string) => missingImages.has(img(src).split('/site-images/')[1] ?? '');
const gone = new Set(Object.keys({ ...redirects.duplicates, ...redirects.notFound, ...redirects.wordpress, ...redirects.merged, ...redirects.renamed }));

type Raw = { id: number; slug: string; name: string; sku: string; price: number | null; regular_price: number | null; in_stock: boolean; short_description: string; description: string; brands: { name: string }[]; images: { src: string; alt: string; own?: boolean }[] } & Partial<{ type_slug: string | null; brand_slug: string | null; label: string | null; featured: boolean; bestseller: boolean; new_arrival: boolean; specs: [string, string][]; features: string; benefits: string; applications: string; warranty: string; delivery_info: string; manual_url: string | null; datasheet_url: string | null; video_url: string | null; model: string | null; mpn: string | null; gtin: string | null; related: string[]; family: string | null; variant_label: string | null; seo_title: string | null; seo_description: string | null; noindex: boolean; created_at: string }>;
export type Product = {
  id: number; slug: string; name: string; price: number; was: number; off: number; inStock: boolean; sku: string;
  short: string; html: string; text: string; bullets: string[]; specs: [string, string][]; ownSpecs: boolean;
  type: Cat & { parent?: Cat }; dept: Cat; brand?: (typeof BRANDS)[number]; images: { src: string; alt: string }[]; photo: boolean; href: string;
  label: string; featured: boolean; bestseller: boolean; isNew: boolean; created: string; more: [string, string[]][]; warranty: string; delivery: string; files: [string, string][]; video: string; model: string; mpn: string; gtin: string; related: string[]; family: string; variant: string; seoTitle: string; seoText: string; noindex: boolean;
};
const cleanName = (n: string) => decode(n).replace(/\s*[|–-]?\s*\b0?7\d{8}\b/g, '').replace(/\s*[|–-]\s*$/, '').replace(/PEDROLLO/, 'Pedrollo').replace(/(\d)Kw\b/g, '$1kW').replace(/\s+/g, ' ').trim();

function toProduct(r: Raw): Product {
  const name = cleanName(r.name);
  const type = (catBySlug.get(r.type_slug ?? '') ?? catBySlug.get(typeFor(name)) ?? ALL_CATS[0]);
  const named = BRANDS.find((b) => b.slug === r.brand_slug) ?? BRANDS.find((b) => b.test.test(name));
  // Product records list up to nine brands each, so only trust the list when it names a single one.
  const listed = [...new Set((r.brands ?? []).map((b) => BRANDS.find((x) => x.test.test(b.name))).filter(Boolean))];
  const price = Number(r.price) || 0, reg = Number(r.regular_price) || 0;
  const first = r.short_description.match(/<p[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? r.short_description;
  const bullets = [...r.short_description.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1])).slice(0, 5);
  const own = (r.specs ?? []).filter(([a, b]) => a && b), items = (t?: string) => (t ?? '').split('\n').map((x) => x.trim()).filter(Boolean), safe = (u?: string | null) => (/^https:\/\//.test(u ?? '') ? u! : '');
  const specs: [string, string][] = own.length ? own : [...r.description.matchAll(/<tr[^>]*>\s*<t[hd][^>]*>((?:(?!<\/t[hd]>)[\s\S])*)<\/t[hd]>\s*<td[^>]*>((?:(?!<\/td>)[\s\S])*)<\/td>/g)].map((m) => [plain(m[1]), plain(m[2])] as [string, string]).filter(([a, b]) => a && b && !/^(specification|feature|item|design input)$/i.test(a) && a.length < 60 && b.length < 90).slice(0, 5);
  const photos = (r.images ?? []).filter((i) => !lost(i.src)).map((i, k) => ({ src: i.src, alt: i.own && i.alt ? i.alt : k ? `${name}, photo ${k + 1}` : name }));
  return {
    id: r.id, slug: r.slug, name, price, was: reg > price ? reg : 0, off: reg > price && price ? Math.round((1 - price / reg) * 100) : 0, inStock: r.in_stock, sku: r.sku,
    short: plain(first), html: r.description, text: plain([r.short_description, r.benefits ?? '', own.map((x) => x.join(' ')).join(', '), r.description].join(' ')), bullets: items(r.benefits).length ? items(r.benefits) : bullets, specs, ownSpecs: own.length > 0, type, dept: type.parent ?? type,
    brand: named ?? (listed.length === 1 ? listed[0] : undefined), images: photos.length ? photos : [{ src: `/ph/${type.icon}.svg`, alt: name }], photo: photos.length > 0, href: `/product/${r.slug}/`,
    label: r.label ?? '', featured: !!r.featured, bestseller: !!r.bestseller, isNew: !!r.new_arrival, created: r.created_at ?? '', more: ([['Features', items(r.features)], ['Where it is used', items(r.applications)]] as [string, string[]][]).filter((x) => x[1].length),
    warranty: r.warranty ?? '', delivery: r.delivery_info ?? '', files: ([['Manual', safe(r.manual_url)], ['Datasheet', safe(r.datasheet_url)]] as [string, string][]).filter((x) => x[1]), video: safe(r.video_url), model: r.model ?? '', mpn: r.mpn ?? '', gtin: r.gtin ?? '', related: r.related ?? [], family: r.family ?? '', variant: r.variant_label ?? '', seoTitle: r.seo_title ?? '', seoText: r.seo_description ?? '', noindex: !!r.noindex,
  };
}
export const products: Product[] = read<Raw[]>('products.json').filter((r) => !gone.has(`/product/${r.slug}`)).map(toProduct);
export const productBySlug = new Map(products.map((p) => [p.slug, p]));
/** Products with a real photo lead every list. */
export const photoFirst = (a: Product, b: Product) => Number(b.photo) - Number(a.photo);
export const newest = [...products].sort((a, b) => photoFirst(a, b) || Number(b.isNew) - Number(a.isNew) || b.id - a.id);
export const featured = products.filter((p) => p.featured).slice(0, 12);
export const bestsellers = products.filter((p) => p.bestseller);
/** The corner badge: the label staff chose, then best seller, new, featured. */
const fresh = new Set([...products].sort((a, b) => b.id - a.id).slice(0, 10).map((p) => p.slug));
export const badge = (p: Product) => p.label || (p.bestseller ? 'Bestseller' : p.isNew || fresh.has(p.slug) ? 'New arrival' : p.featured ? 'Featured' : '');
export const deals = products.filter((p) => p.off > 0).sort((a, b) => b.off - a.off);
export const inCat = (slug: string) => products.filter((p) => p.type.slug === slug || p.dept.slug === slug);
export const inBrand = (slug: string) => products.filter((p) => p.brand?.slug === slug).sort((a, b) => photoFirst(a, b));
export const brands = BRANDS.map((b) => ({ ...b, count: inBrand(b.slug).length })).filter((b) => b.count).sort((a, b) => b.count - a.count);
export const topBrands = (cat: string) => {
  const m = new Map<string, number>(); inCat(cat).forEach((p) => p.brand && m.set(p.brand.slug, (m.get(p.brand.slug) ?? 0) + 1));
  return [...m].map(([s, n]) => ({ ...BRANDS.find((b) => b.slug === s)!, count: n })).sort((a, b) => b.count - a.count);
};
/** Mega menu pick: best discount with a price, else the newest priced product. */
export const topPick = (cat: string) => { const l = inCat(cat).filter((p) => p.price && p.photo); return [...l].sort((a, b) => b.off - a.off || b.id - a.id)[0]; };
/** A category appears by itself once it has a published product, or when it is quote only. */
export const CATEGORIES = MAIN_CATS.filter((c) => c.quoteOnly || inCat(c.slug).length);
export const stocked = CATEGORIES.filter((c) => inCat(c.slug).length);
export const stockedKids = (c: Cat) => (c.children ?? []).filter((k) => inCat(k.slug).length);
export { ALL_CATS, catBySlug };

export type Doc = { type: 'post' | 'page'; id: number; slug: string; title: string; html: string; faqs: [string, string][]; description: string; image: string; imageAlt: string; date: string; modified: string; author: string; cluster: string; service: [string, string] | null; words: number; seoTitle?: string; noindex?: boolean };
export const docs: Doc[] = read<Doc[]>('content.json').filter((d) => !gone.has('/' + d.slug)).map((d) => (d.image && lost(d.image) ? { ...d, image: '' } : d));
export const docBySlug = new Map(docs.map((d) => [d.slug, d]));
export const posts = docs.filter((d) => d.type === 'post').sort((a, b) => b.date.localeCompare(a.date));
export const counties = (key: string) => docs.filter((d) => d.service?.[0] === key && d.service[1] !== 'kenya').map((d) => ({ href: `/${d.slug}/`, county: d.service![1].replace(/^./, (c) => c.toUpperCase()) })).sort((a, b) => a.county.localeCompare(b.county));
export const PER_PAGE = 24;
export const POSTS_PER_PAGE = 12;
export const pageCount = (n: number, size = PER_PAGE) => Math.max(1, Math.ceil(n / size));
/** Addresses for page 2 and up. A static build refuses an empty list, so a short one gets a page 1 that scripts/host.mjs turns into a redirect. */
export const laterPages = <T extends object>(lists: [T, number][], size = PER_PAGE): (T & { n: string })[] => { const l = lists.flatMap(([x, total]) => Array.from({ length: pageCount(total, size) - 1 }, (_, i) => ({ ...x, n: String(i + 2) }))); return l.length ? l : [{ ...lists[0][0], n: '1' }]; };
export const metaFor = (s: string) => cut(s);
