// Pulls everything staff edit in the dashboard from Supabase into data/. Runs before every build.
// With --soft it keeps the committed files if Supabase cannot be reached.
import { writeFile, readFile } from 'node:fs/promises';
const URL_ = process.env.SUPABASE_URL ?? 'https://filduybotjipdbrsvouj.supabase.co';
const KEY = process.env.SUPABASE_PUBLISHABLE_KEY ?? 'sb_publishable_YTjhQie46agXVt3m1aLSIA_m1hG7b85';
const file = (n) => new URL(`../data/${n}.json`, import.meta.url);
const old = async (n) => JSON.parse(await readFile(file(n), 'utf8'));
const get = async (q) => {
  const rows = [];
  for (let from = 0; ; from += 500) {
    const r = await fetch(`${URL_}/rest/v1/${q}`, { headers: { apikey: KEY, Range: `${from}-${from + 499}` }, signal: AbortSignal.timeout(30000) });
    if (!r.ok) throw new Error(`HTTP ${r.status} for ${q.split('?')[0]}`);
    const page = await r.json(); rows.push(...page); if (page.length < 500) return rows;
  }
};
// A sudden large drop is more likely a fault than a clear-out.
const enough = (name, rows, had) => { if (rows.length < had * 0.5) throw new Error(`only ${rows.length} ${name} returned, had ${had}`); return rows; };
// Addresses the shop itself uses. Old WordPress shells of these pages stay out even if someone publishes them.
const TAKEN = ['shop', 'cart', 'account', 'admin', 'news', 'deals', 'contact', 'search', 'services', 'projects', 'brand', 'product', 'product-category', 'new-arrivals', 'assets', 'icons', 'fonts', 'sitemaps'];
const stamp = (d) => (d ? new Date(d).toISOString().slice(0, 19).replace('T', ' ') : '');
const started = new Date().toISOString();
try {
  const [products, content, categories, brands, settings, redirects] = await Promise.all([get('products?select=*&status=eq.publish&order=id'), get('content?select=*&status=eq.publish&order=id'), get('site_categories?select=*&order=position,slug'), get('brands?select=*&order=position,slug'), get('settings?select=key,value'), get('redirects?select=from_path,to_path&order=from_path')]);
  enough('products', products, (await old('products')).length); enough('pages', content, (await old('content')).length); enough('categories', categories, (await old('taxonomy')).categories.length); enough('brands', brands, (await old('taxonomy')).brands.length);
  const base = await old('settings'), s = Object.fromEntries(settings.map((x) => [x.key, x.value]));
  const docs = content.map((d) => ({ type: d.type, id: d.id, slug: d.slug, title: d.title, html: d.content, faqs: d.faqs ?? [], description: d.description, image: d.featured_image ?? '', imageAlt: d.image_alt, date: stamp(d.published_at), modified: stamp(d.modified_at ?? d.published_at), author: d.author, cluster: d.cluster, service: d.service, words: d.content.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length, seoTitle: d.seo_title ?? '', noindex: d.noindex })).filter((d) => d.date <= stamp(Date.now()) && !TAKEN.includes(d.slug));
  await writeFile(file('products'), JSON.stringify(products)); await writeFile(file('content'), JSON.stringify(docs));
  await writeFile(file('taxonomy'), JSON.stringify({ categories, brands }, null, 1));
  await writeFile(file('settings'), JSON.stringify({ contact: { ...base.contact, ...s.contact }, home: { ...base.home, ...s.home }, overlap_ok: Array.isArray(s.overlap_ok) ? s.overlap_ok : [], redirects: redirects.map((r) => [r.from_path, r.to_path]) }, null, 1));
  await writeFile(file('synced'), JSON.stringify({ synced: started }));
  console.log(`Synced ${products.length} products, ${docs.length} pages and posts, ${categories.length} categories, ${brands.length} brands`);
} catch (e) {
  if (!process.argv.includes('--soft')) throw e;
  console.warn('Using saved data:', e.message);
}
