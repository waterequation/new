// Lists products, guides and pages that repeat or compete with each other: `npm run overlap`. Same rules as the dashboard's duplicate checker.
import { readFile } from 'node:fs/promises';
import { build } from 'esbuild';
const r = await build({ entryPoints: ['panel/overlap.js'], bundle: true, write: false, format: 'esm' });
const { item, scan } = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
const read = async (f) => JSON.parse(await readFile(`data/${f}.json`, 'utf8')), [p, c, t] = [await read('products'), await read('content'), await read('taxonomy')], skip = new Set((await read('settings')).overlap_ok ?? []);
const found = scan([...t.categories.map((x) => item('category', x)), ...p.map((x) => item('product', x, Object.fromEntries(t.categories.map((c) => [c.slug, c.parent_slug])))), ...c.map((x) => item(x.type, x))], skip);
for (const l of ['duplicate', 'competing', 'similar']) { const m = found.filter((x) => x.level === l); console.log(`\n${l.toUpperCase()} (${m.length})`); for (const x of m.slice(0, process.argv.includes('--all') ? 1e9 : 25)) console.log(`${String(x.score).padStart(3)}  ${x.keep.url}  <-  ${x.drop.url}\n     ${x.why}`); }
if (process.argv.includes('--strict') && found.some((x) => x.level === 'duplicate')) process.exitCode = 1;
