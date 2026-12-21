// Pulls products from Supabase into data/products.json. Runs before every build.
// With --soft it keeps the committed snapshot if Supabase cannot be reached.
import { writeFile, readFile } from 'node:fs/promises';
const URL_ = process.env.SUPABASE_URL ?? 'https://filduybotjipdbrsvouj.supabase.co';
const KEY = process.env.SUPABASE_PUBLISHABLE_KEY ?? 'sb_publishable_YTjhQie46agXVt3m1aLSIA_m1hG7b85';
const FILE = new URL('../data/products.json', import.meta.url);
const cols = 'id,slug,name,sku,price,regular_price,on_sale,in_stock,short_description,description,categories,brands,tags,attributes,images,permalink';
try {
  const r = await fetch(`${URL_}/rest/v1/products?select=${cols}&order=id&limit=2000`, { headers: { apikey: KEY }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const rows = await r.json();
  const old = JSON.parse(await readFile(FILE, 'utf8').catch(() => '[]'));
  // A sudden large drop is more likely a fault than a clear-out.
  if (rows.length < old.length * 0.5) throw new Error(`only ${rows.length} products returned, had ${old.length}`);
  await writeFile(FILE, JSON.stringify(rows, null, 0));
  console.log(`Synced ${rows.length} products`);
} catch (e) {
  if (!process.argv.includes('--soft')) throw e;
  console.warn('Using saved products:', e.message);
}
