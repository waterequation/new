import { products, type Product } from './catalog';
import { SITE, abs, cut, ownPic, plain } from './site';

/** Google's own category numbers, by our category. Google picks one itself for anything not listed. */
const GOOGLE: Record<string, number> = { 'submersible-borehole-pumps': 500100, 'solar-water-pump': 500100, 'booster-pumps': 500097, 'drainage-sewage-pumps': 500102, 'petrol-water-pumps': 500101, 'diesel-water-pumps': 500101, 'water-pumps': 500096, 'solar-panels': 4714, 'solar-inverters': 5142, 'solar-water-heater': 621, 'pump-motors': 7275, 'borehole-pipes': 2216, 'submersible-cable': 2345, 'cable-management': 499768, 'irrigation-equipment': 3568, 'water-purification-systems': 2273 };
const x = (s: string) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const tag = (k: string, v: string | number | undefined | null) => (v ? `<g:${k}>${x(String(v))}</g:${k}>` : '');
/** Google shows only products it can verify: a price, a real photo and an indexable page. */
export const inFeed = (p: Product) => p.price > 0 && p.photo && !p.noindex;
/** Sold by length or area: the unit is in the title, so the price is never mistaken for the whole roll. */
const UNIT: Record<string, [string, string, string]> = { 'dam-liners': ['per square metre', '1 sqm', '1 sqm'], 'submersible-cable': ['per metre', '1 m', '1 m'] };
function item(p: Product) {
  const unit = UNIT[p.type.slug], title = cut(p.name + (unit ? `, ${unit[0]}` : ''), 150), id = p.sku || String(p.id);
  // “No identifier” is only said of unbranded goods. A branded product without a code stays silent, so Google can match it.
  const text = plain([p.short, ...p.bullets.map((b) => b.replace(/[.\s]*$/, '.')), p.specs.length ? `Specifications: ${p.specs.map(([a, b]) => `${a}: ${b}`).join('; ')}.` : ''].join(' '));
  const pics = [...new Set(p.images.map((i) => i.src))], mpn = p.mpn || p.model;
  return `<item>${tag('id', id)}${tag('title', title)}${tag('description', cut(text || p.name, 4900))}${tag('link', abs(p.href))}${tag('image_link', ownPic(pics[0]))}${pics.slice(1, 11).map((s) => tag('additional_image_link', ownPic(s))).join('')}${tag('availability', p.inStock ? 'in_stock' : 'out_of_stock')}${tag('price', `${(p.was || p.price).toFixed(2)} KES`)}${p.was ? tag('sale_price', `${p.price.toFixed(2)} KES`) : ''}${unit ? tag('unit_pricing_measure', unit[1]) + tag('unit_pricing_base_measure', unit[2]) : ''}${tag('condition', 'new')}${tag('brand', p.brand?.name)}${tag('gtin', p.gtin)}${tag('mpn', mpn)}${p.brand || p.gtin || mpn ? '' : tag('identifier_exists', 'no')}${tag('google_product_category', GOOGLE[p.type.slug] ?? GOOGLE[p.dept.slug])}${tag('product_type', [p.type.parent?.name, p.type.name].filter(Boolean).join(' > '))}</item>`;
}
export const merchantXml = () => `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>${x(SITE.legal)}</title><link>${SITE.url}</link><description>Products, prices and stock from ${x(SITE.name)}</description>\n${products.filter(inFeed).map(item).join('\n')}\n</channel></rss>\n`;
