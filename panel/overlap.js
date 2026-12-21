// Finds products, guides and pages that repeat each other or chase the same Google search.
// Plain functions with no page code, so the dashboard and `npm run overlap` give the same answer.
const PLACES = 'nairobi,mombasa,kisumu,nakuru,eldoret,kiambu,thika,meru,embu,narok,kajiado,machakos,laikipia,nanyuki,kirinyaga,nyeri,muranga,kitui,makueni,garissa,wajir,mandera,marsabit,isiolo,turkana,lodwar,kitale,kakamega,bungoma,busia,siaya,kisii,nyamira,migori,homabay,kericho,bomet,nandi,baringo,samburu,pokot,kilifi,malindi,kwale,lamu,tana,taita,taveta,voi,nyandarua,naivasha,ruiru,juja,ngong,kitengela,athi,tanzania,dodoma,arusha,dar,uganda,kampala,somalia,mogadishu,rwanda,ethiopia,sudan'.split(',');
const STOP = new Set('a an the in on of for and or to with from by at is are be it its your our you we us near kenya kenyan best top good great quality affordable cheap cheapest low reliable leading trusted buy sale sell available online shop new latest complete ultimate full right system solution equipment service range model type set unit watt price pricing list product series up small large high quality into large array use using need everything know what which why when where can does do all about use'.split(' '));
const INTENT = [['choose', /\b(choos\w*|select\w*|how to (buy|pick)|buying guide|which)\b/], ['compare', /\b(vs|versus|compar\w*|difference)\b/], ['care', /\b(maint\w*|repair\w*|troubleshoot\w*|servicing|clean\w*)\b/], ['install', /\binstall\w*\b/], ['company', /\b(compan(y|ies)|supplier\w*|dealer\w*|installers?)\b/], ['learn', /\b(how|benefits?|advantages?|guide|tips|why|works?|importance|types of|role|impact|future|sustainable)\b/], ['size', /\b(siz(e|ing)|calculat\w*|how many)\b/]];
const UNIT = [[/(\d+(?:\.\d+)?)\s*(?:horse ?power|hp)\b/g, 'hp'], [/(\d+(?:\.\d+)?)\s*kwh\b/g, 'kwh'], [/(\d+(?:\.\d+)?)\s*(?:kw|kva)\b/g, 'kw'], [/(\d+(?:\.\d+)?)\s*(?:watts?|wp|w)\b/g, 'w'], [/(\d+(?:\.\d+)?)\s*(?:litres?|liters?|ltrs?|l)\b/g, 'l'], [/(\d+(?:\.\d+)?)\s*(?:inch(?:es)?|"|”|″)/g, 'in'], [/(\d+(?:\.\d+)?)\s*(?:ah)\b/g, 'ah'], [/(\d+(?:\.\d+)?)\s*(?:v|volts?)\b/g, 'v'], [/(\d+(?:\.\d+)?)\s*(?:mm²|mm2|mm)/g, 'mm']];
const same = (s) => s.replace(/\bnon (?=[a-z])/g, 'non').replace(/(submersible|borehole|deep ?well)( (submersible|borehole|deep ?well|water|electric))* pump/g, 'boreholepump').replace(/solar[- ]powered/g, 'solar').replace(/solar (module|pv panel)/g, 'solar panel').replace(/water (heating|heater)/g, 'waterheater').replace(/water pumping/g, 'water pump').replace(/water pump/g, 'pump').replace(/pressure pump/g, 'booster pump').replace(/monocrystalline/g, 'mono').replace(/purif\w+|water treatment|filtration/g, 'waterfilter').replace(/submersible (water )?cable/g, 'pump cable').replace(/drip irrigation/g, 'dripirrigation').replace(/gel batter/g, 'batter');
const one = (w) => (w.length > 3 && /[^s]s$/.test(w) ? w.replace(/ies$/, 'y').replace(/(ch|sh|x|ss)es$/, '$1').replace(/s$/, '') : w);

/** What a title is about: subject words, sizes, places and the job the reader wants done. */
export function sign(title) {
  let s = ' ' + String(title ?? '').toLowerCase().normalize('NFKD').replace(/[’']/g, '').replace(/¼/g, '.25').replace(/½/g, '.5').replace(/\b20[12]\d\b/g, ' ') + ' '; const sizes = new Set();
  for (const [re, u] of UNIT) s = s.replace(re, (_, n) => { sizes.add(+n + u); return ' '; });
  const intent = new Set(INTENT.filter(([, re]) => re.test(s)).map(([k]) => k)); s = same(s.replace(/[^a-z0-9.\s-]/g, ' ').replace(/-/g, ' ').replace(/\s+/g, ' ').replace(/(pump|heater|panel|inverter|batterie|cable|pipe|tank)s\b/g, (m, a) => (a === 'batterie' ? 'battery' : a)));
  const words = s.split(/[\s.]+/).filter(Boolean), places = new Set(words.filter((w) => PLACES.includes(w)));
  const core = new Set(words.map(one).filter((w) => w.length > 1 && !STOP.has(w) && !PLACES.includes(w) && !/^\d+$/.test(w) && !INTENT.some(([, re]) => re.test(w)))); return { core, sizes, places, intent };
}
const eq = (a, b) => a.size === b.size && [...a].every((x) => b.has(x)), hit = (a, b) => [...a].filter((x) => b.has(x)).length, alike = (a, b) => { const n = hit(a, b); return n ? n / (a.size + b.size - n) : 0; };
const text = (html) => String(html ?? '').replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&\w+;|&#\d+;/g, ' ').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w && !PLACES.includes(w));
function shingles(html) { const w = text(html), s = new Set(); for (let i = 0; i + 6 <= w.length; i++) s.add(w.slice(i, i + 6).join(' ')); return s; }
const code = (x) => { const c = String(x ?? '').toLowerCase().replace(/[^a-z0-9]/g, ''); return c.length > 4 ? c : ''; };

/** kind: product, page, post or category. dept maps a category to its parent, so a panel filed one level up is still compared. */
export const item = (kind, r, dept = {}) => ({ kind, id: r.id ?? r.slug, slug: r.slug, title: r.name ?? r.title ?? '', status: r.status ?? 'publish', hidden: !!r.noindex, brand: r.brand_slug || '', type: dept[r.type_slug] || r.type_slug || '', codes: ['gtin', 'mpn', 'model', 'sku'].map((k) => code(r[k])).filter(Boolean), sig: sign(r.name ?? r.title), sh: kind === 'category' ? new Set() : shingles([r.short_description, r.benefits, r.description && kind === 'product' ? r.description : '', r.content ?? r.html].filter(Boolean).join(' ')), url: kind === 'product' ? `/product/${r.slug}/` : kind === 'category' ? `/product-category/${r.slug}/` : `/${r.slug}/` });
export const keyOf = (a, b) => [a, b].map((x) => x.kind[0] + (x.kind === 'post' ? 'o' : '') + ':' + x.id).sort().join('|');
const RANK = { category: 4, product: 3, page: 2, post: 1 };
const keepFirst = (a, b) => (RANK[b.kind] - RANK[a.kind] || (a.status === 'publish' ? 0 : 1) - (b.status === 'publish' ? 0 : 1) || a.sig.places.size - b.sig.places.size || b.sh.size - a.sh.size || (+a.id || 0) - (+b.id || 0));
const SELLS = (s) => ![...s.intent].some((i) => ['choose', 'compare', 'care', 'learn', 'size', 'company', 'install'].includes(i));

/** Compares two items. Returns null, or {level: 'duplicate' | 'competing' | 'similar', score, why, fix, keep, drop}. */
export function compare(a, b, copied = null) {
  const A = a.sig, B = b.sig, places = eq(A.places, B.places), bothP = a.kind === 'product' && b.kind === 'product', oneP = a.kind === 'product' || b.kind === 'product', cat = a.kind === 'category' || b.kind === 'category'; if (a.kind === 'category' && b.kind === 'category') return null;
  const small = Math.min(a.sh.size, b.sh.size), n = small > 40 ? copied ?? hit(a.sh.size < b.sh.size ? a.sh : b.sh, a.sh.size < b.sh.size ? b.sh : a.sh) : 0, body = small > 40 ? n / small : 0, pct = Math.round(body * 100);
  const sizes = eq(A.sizes, B.sizes), clash = A.sizes.size && B.sizes.size && !sizes, brand = a.brand && b.brand && a.brand !== b.brand, type = !a.type || !b.type || a.type === b.type, name = alike(A.core, B.core), goal = eq(A.intent, B.intent);
  const [keep, drop] = [a, b].sort(keepFirst), out = (level, score, why, fix) => ({ level, score: Math.round(Math.min(score, 1) * 100), why, fix, keep, drop });
  const share = bothP && a.codes.find((c) => b.codes.includes(c));
  const merge = `Keep “${keep.title}” and merge the other into it.`;
  if (share) return out('duplicate', 1, 'Same model number, part number, barcode or SKU.', merge);
  if (bothP) {
    if (brand || clash) return body >= 0.7 ? out('similar', body, `${pct}% of the text is the same, though the ${brand ? 'brand' : 'size'} differs.`, 'Rewrite one so it says what is different: output, size, who it suits.') : null;
    if (!places) return null;
    if (type && sizes && name === 1) return out('duplicate', 1, 'Same product type, brand and size.', merge);
    if (type && sizes && A.sizes.size && name >= 0.6) return out('competing', name, 'Same type and size, with nearly the same name.', 'If it is the same item, merge it. If not, put the real difference in both names.');
    if (body >= 0.6) return out(body >= 0.85 ? 'duplicate' : 'competing', body, `${pct}% of the text is the same${sizes && A.sizes.size ? ', for the same size' : ''}.`, 'If it is the same item, merge it. If not, rewrite one around its real difference.');
    if (type && name >= 0.8 && (sizes || !A.sizes.size || !B.sizes.size)) return out('similar', name, 'Very close names in the same category.', 'Add the size or model to the name that lacks it.');
    return body >= 0.4 ? out('similar', body, `${pct}% of the text is the same.`, 'Rewrite the shared parts for this product.') : null;
  }
  if (cat) {
    const o = a.kind === 'category' ? b : a, c = a.kind === 'category' ? a : b; if (o.sig.places.size || o.sig.sizes.size || o.brand || c.sig.core.size === 0 || !eq(o.sig.core, c.sig.core) || !SELLS(o.sig)) return null;
    return out('competing', 0.95, `Both target “${c.title.toLowerCase()} in Kenya”. The category page should win that search.`, o.kind === 'product' ? 'Name the exact model and size in the product.' : 'Merge it into the category, or change the title to answer a question, such as how to choose.');
  }
  if (!places) return body >= 0.6 ? out('similar', body, `${pct}% of the text is the same and mainly the place changes. Google may treat such pages as doorway pages.`, 'Add real local detail: a job done there, water depth, travel cost, a photo.') : null;
  if (body >= 0.6) return out('duplicate', body, `${pct}% of the text is the same.`, merge);
  if (clash) return null;
  if (oneP) { const o = a.kind === 'product' ? b : a; return name === 1 && sizes && A.core.size > 1 && SELLS(o.sig) ? out('competing', 0.9, 'The article and the product target the same buying search.', 'Merge the article into the product, or turn it into a how-to or comparison.') : null; }
  if (name === 1 && goal) return out(a.kind === b.kind ? 'duplicate' : 'competing', 1, 'Same subject and same purpose.', merge);
  if (name >= 0.7 && goal) return out('competing', name, 'Nearly the same subject and purpose, so they compete for one search.', 'Merge them, or give each a clearly different question to answer.');
  if (name === 1 && A.core.size > 1 && (!A.intent.size || !B.intent.size)) return out('similar', 0.6, 'Same subject. The purpose of one is not clear from its title.', 'Make the titles say what each page answers.');
  return body >= 0.35 ? out('similar', body, `${pct}% of the text is the same.`, 'Rewrite or remove the shared parts.') : null;
}
const ORDER = { duplicate: 0, competing: 1, similar: 2 }, sorted = (l) => l.sort((x, y) => ORDER[x.level] - ORDER[y.level] || y.score - x.score);
/** One item against all others. */
export const check = (x, all, skip = new Set()) => sorted(all.filter((y) => !(y.kind === x.kind && String(y.id) === String(x.id)) && !y.hidden && !skip.has(keyOf(x, y))).flatMap((y) => compare(x, y) ?? []));
/** Every pair on the site. Counts shared text once through an index, so it stays fast. */
export function scan(all, skip = new Set()) {
  const l = all.filter((x) => !x.hidden), idx = new Map(), shared = l.map(() => new Map()), out = [];
  l.forEach((x, i) => x.sh.forEach((s) => { const w = idx.get(s); if (!w) return idx.set(s, [i]); if (w.length < 60) { w.forEach((j) => shared[i].set(j, (shared[i].get(j) ?? 0) + 1)); w.push(i); } }));
  l.forEach((x, i) => { for (let j = 0; j < i; j++) { if (skip.has(keyOf(x, l[j]))) continue; const r = compare(x, l[j], shared[i].get(j) ?? 0); if (r) out.push(r); } }); return sorted(out);
}
/** Folds pairs that belong together, so nine look-alike pages show as one line, not thirty-six. */
export function groups(pairs) {
  const g = []; for (const p of pairs) { const a = [p.keep, p.drop], hitg = p.level === 'similar' ? g.filter((x) => x.level === 'similar' && a.some((i) => x.items.has(i))) : []; const t = hitg[0] ?? { level: p.level, pairs: [], items: new Set() }; if (!hitg.length) g.push(t); hitg.slice(1).forEach((o) => { o.pairs.forEach((q) => t.pairs.push(q)); o.items.forEach((i) => t.items.add(i)); g.splice(g.indexOf(o), 1); }); t.pairs.push(p); a.forEach((i) => t.items.add(i)); }
  return g.map((x) => ({ ...x, items: [...x.items], score: Math.max(...x.pairs.map((p) => p.score)) }));
}
