/**
 * Automatic internal links.
 *
 * Follows Google's link guidance (developers.google.com/search/docs/crawling-indexing/links-crawlable):
 * real <a href> elements, descriptive and concise anchors, links placed in sentences, never stacked side by side.
 * Follows the topical map: guides (outer section) pass links to shop and service pages (core section) first,
 * then to closely related guides.
 *
 * Rules
 *  - one phrase always points to one page, sitewide
 *  - a page is linked at most once per article, never to itself, never from a heading or an existing link
 *  - at most one new link per paragraph, and about one per 110 words, 10 at most
 *  - a guide only links to another guide in the same or a neighbouring topic
 *  - pages with fewer than 3 contextual links are added to their closest relatives' "Related" lists
 */
import { parse, HTMLElement, TextNode, type Node } from 'node-html-parser';
import redirects from '@/data/redirects.json';
import { ALL_CATS, TOPICS, SERVICES } from './taxonomy';
import { docs, products, brands, inCat, missingImages, type Doc, type Product } from './catalog';
import { autoAlt, img, plain, webp } from './site';

type Target = { href: string; topic: string; rank: number };
const NEAR: Record<string, string[]> = {
  'solar-pumps': ['water-pumps', 'boreholes', 'solar-power', 'irrigation'], 'water-pumps': ['solar-pumps', 'boreholes', 'irrigation', 'tanks'],
  boreholes: ['water-pumps', 'solar-pumps', 'water-treatment', 'tanks'], 'solar-power': ['solar-pumps', 'solar-water-heating'],
  'solar-water-heating': ['solar-power', 'tanks'], tanks: ['boreholes', 'water-treatment', 'water-pumps', 'irrigation'],
  irrigation: ['solar-pumps', 'water-pumps', 'tanks'], 'water-treatment': ['boreholes', 'tanks'],
};
const PLACES = 'kenya|nairobi|meru|narok|kiambu|kajiado|machakos|embu|laikipia|kirinyaga|eldoret|kisumu|karen|nanyuki|nyahururu|tanzania|dodoma|somalia|dar es salaam';
const phrases = new Map<string, Target>();
const add = (phrase: string, t: Target) => {
  const p = phrase.toLowerCase().replace(/\s+/g, ' ').trim();
  if (p.split(' ').length < 2 || p.length > 60) return;
  const old = phrases.get(p);
  if (!old || old.rank > t.rank) phrases.set(p, t);
};
// Core section: shop categories, services, brands
for (const c of ALL_CATS) if (!c.quoteOnly && inCat(c.slug).length) (c.synonyms ?? [c.name]).forEach((s) => add(s, { href: `/product-category/${c.slug}/`, topic: c.topic, rank: 1 }));
const S = (slug: string, topic: string, ...p: string[]) => p.forEach((x) => add(x, { href: `/${slug}/`, topic, rank: 0 }));
S(SERVICES[0].slug, 'boreholes', 'borehole pump installation', 'borehole pumps installation', 'install a borehole pump', 'pump installation');
S(SERVICES[1].slug, 'solar-power', 'solar panel installation', 'solar panels installation', 'solar installation');
S(SERVICES[2].slug, 'water-treatment', 'water purification systems', 'water purification system', 'water purification', 'water treatment systems', 'water treatment');
S(SERVICES[3].slug, 'irrigation', 'irrigation equipment', 'irrigation systems', 'irrigation system');
S(SERVICES[4].slug, 'tanks', 'steel water tank fabrication', 'steel water tanks', 'steel water tank', 'steel tanks', 'fabricated steel tanks');
for (const b of brands) {
  const pump = /pump/.test(b.slug) || ['pedrollo', 'dayliff'].includes(b.slug);
  add(`${b.name.replace(/ Solar$/, '')} ${pump ? 'pumps' : /solar|hanti/.test(b.slug) ? 'solar panels' : 'inverters'}`, { href: `/brand/${b.slug}/`, topic: pump ? 'water-pumps' : 'solar-power', rank: 2 });
}
// Outer section: guides and location pages, from their own titles
for (const d of docs) {
  if (['privacy-policy', 'refund_returns', 'about'].includes(d.slug)) continue;
  const t: Target = { href: `/${d.slug}/`, topic: d.cluster, rank: d.type === 'page' ? 3 : 4 };
  const base = plain(d.title).split(/[:?(]/)[0].replace(/\b20\d\d\b|\bguide$/gi, ' ').replace(/^(the |a |top \d* ?|best )/i, '');
  add(base, t);
  const short = base.replace(new RegExp(`\\s+in (${PLACES})\\b.*$`, 'i'), '').replace(/\s+(near|for home|kenya)\b.*$/i, '').replace(/^(how to|types of) /i, '');
  if (short.split(' ').length >= 2 && !d.service) add(short, t);
}
const EXTRA: Record<string, string[]> = {
  'borehole-casing-types-and-their-uses': ['borehole casing'], 'borehole-yield-test-explained': ['yield test', 'pump test', 'test pumping'], 'hydrogeological-survey-in-kenya': ['hydrogeological survey'],
  'borehole-permits-and-regulations-in-kenya': ['borehole permit', 'borehole permits'], 'borehole-water-testing-in-kenya': ['water test', 'water testing'], 'hard-water-in-kenya': ['hard water'],
  'drip-irrigation-system-in-kenya': ['drip irrigation', 'drip irrigation system'], 'types-of-dam-liners-in-kenya': ['dam liners', 'dam liner'], 'solar-battery-sizing-guide-in-kenya': ['battery sizing', 'battery bank'],
  'solar-inverter-sizing-guide-in-kenya': ['inverter sizing'], 'how-to-size-a-solar-water-pump-in-kenya': ['total dynamic head', 'pump sizing', 'size a solar pump'], 'off-grid-vs-hybrid-solar-systems-in-kenya': ['hybrid solar system', 'off-grid system', 'off-grid solar'],
  'water-tower-construction-in-kenya': ['water tower', 'tank tower'], 'pressed-steel-tanks-in-kenya': ['pressed steel tanks', 'pressed steel tank'], 'solar-panel-with-charge-controller': ['charge controller'], 'monocrystalline-vs-polycrystalline-solar-panels': ['polycrystalline panels', 'polycrystalline solar panels'],
  'hdpe-pipes-in-kenya': ['hdpe pipes', 'hdpe pipe'], 'water-pans': ['water pans', 'water pan'], 'solar-system-payback-period-in-kenya': ['payback period'], 'solar-panel-maintenance-guide-in-kenya': ['clean the panels', 'panel cleaning'],
};
for (const [slug, l] of Object.entries(EXTRA)) { const d = docs.find((x) => x.slug === slug); if (d) l.forEach((p) => phrases.set(p, { href: `/${slug}/`, topic: d.cluster, rank: 2 })); }

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+');
const ALL = new RegExp(`(?<![\\w-])(${[...phrases.keys()].sort((a, b) => b.length - a.length).map(esc).join('|')})(?![\\w-])`, 'gi');

const moved: Record<string, string> = { ...redirects.duplicates, ...redirects.notFound, ...redirects.wordpress };
const valid = new Set<string>(['/', '/shop/', '/cart/', '/contact/', '/about/', '/services/', '/projects/', '/news/', '/deals/', '/new-arrivals/', '/brand/', '/product-category/',
  ...docs.map((d) => `/${d.slug}/`), ...products.map((p) => p.href), ...ALL_CATS.map((c) => `/product-category/${c.slug}/`), ...brands.map((b) => `/brand/${b.slug}/`), ...TOPICS.map((t) => `/news/topic/${t.slug}/`)]);
/** Points an old internal href straight at its final page, so no internal link goes through a redirect. Null = no such page. */
export function resolve(href: string): string | null {
  let h = href.replace(/^https?:\/\/(www\.)?waterequationsolar\.com/i, '') || '/';
  if (!h.startsWith('/')) return href;
  const [p0, hash] = h.split('#'); let p = p0.split('?')[0].replace(/^\/\d{4}\/\d\d\/\d\d\//, '/').replace(/\/?$/, '/');
  p = moved[p.replace(/\/$/, '')] ?? p;
  const old = p.match(/^\/product-category\/([^/]+)\/$/);
  if (old && !valid.has(p)) { const b = brands.find((x) => x.slug === old[1] || x.aliases.includes(old[1])); if (b) p = `/brand/${b.slug}/`; }
  return valid.has(p) ? p + (hash ? '#' + hash : '') : null;
}

const LSTOP = new Set('the and for with your you our are how what best top guide kenya water solar equation installation'.split(' '));
const stems = (s: string) => new Set((s.toLowerCase().match(/[a-z0-9]{3,}/g) ?? []).filter((w) => !LSTOP.has(w)).map((w) => w.replace(/(ing|ers?|s)$/, '')));
/** Old articles carry links whose words have nothing to do with the page they open, e.g. "dam liners" -> solar panels. */
function misleading(anchor: string, around: string, to: string, self: string): boolean {
  if (/^\/(contact|about|shop|services|projects|news)?\/?$/.test(to)) return false;
  const t = stems(to.replace(/[-/]/g, ' ')); if (!t.size) return false;
  // Link text that is just this page's own title belongs to this page, not to another one.
  if (anchor.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') === self.replace(/\//g, '')) return true;
  const a = stems(anchor), me = stems(self.replace(/[-/]/g, ' '));
  if (a.size > 1 && [...me].every((w) => a.has(w)) && ![...t].some((w) => a.has(w))) return true;
  if ([...a].some((w) => t.has(w))) return false;
  return [...stems(around)].filter((w) => t.has(w)).length < 2;
}
const BLOCKED = new Set(['A', 'H2', 'H3', 'H4', 'TH', 'FIGCAPTION', 'BUTTON', 'IFRAME']);
export type Linked = { html: string; out: string[]; auto: number };

export function linkHtml(html: string, self: string, topic: string, words: number, title: string): Linked {
  const root = parse(html);
  const out = new Set<string>();
  for (const a of root.querySelectorAll('a')) {
    const raw = a.getAttribute('href') ?? '';
    const local = raw.startsWith('/') || /waterequationsolar\.com/i.test(raw);
    if (!local) { if (/^http/.test(raw)) a.setAttribute('rel', 'noopener'); continue; }
    const to = resolve(raw), path = to?.split('#')[0];
    // Drop dead links, links to this page, and repeats of a link already made. Keep the words.
    if (!to || path === self || out.has(path!) || misleading(a.text, a.closest('p, li, td')?.text ?? '', path!, self)) a.replaceWith(...a.childNodes);
    else { a.setAttribute('href', to); a.removeAttribute('rel'); a.removeAttribute('target'); out.add(path!); }
  }
  for (const h of root.querySelectorAll('h1')) h.tagName = 'H2';
  let under = ''; const usedAlt = new Set<string>();
  for (const i of root.querySelectorAll('h2, h3, img')) {
    if (i.tagName !== 'IMG') { under = plain(i.innerHTML).slice(0, 80); continue; }
    const src = img(i.getAttribute('src') ?? '');
    if (missingImages.has(src.split('/site-images/')[1] ?? '')) { i.remove(); continue; }
    i.setAttribute('src', webp(src, 828).replace(/&/g, '&amp;'));
    if (!/\.svg$/i.test(src)) { i.setAttribute('srcset', ([420, 640, 828, 1200] as const).map((w) => `${webp(src, w)} ${w}w`).join(', ').replace(/&/g, '&amp;')); i.setAttribute('sizes', `(max-width: 900px) 92vw, ${Math.min(Number(i.getAttribute('width')) || 830, 830)}px`); } i.setAttribute('loading', 'lazy'); i.setAttribute('decoding', 'async');
    i.removeAttribute('class');
    let a = autoAlt(title, i.getAttribute('alt') ?? '', under);
    if (usedAlt.has(a)) a = autoAlt(title, '', under);
    for (let n = 2, b = a; usedAlt.has(a); n++) a = `${b}, photo ${n}`;
    usedAlt.add(a); i.setAttribute('alt', a.replace(/"/g, '&quot;'));
  }
  for (const f of root.querySelectorAll('iframe')) { f.setAttribute('loading', 'lazy'); f.setAttribute('title', 'Video'); f.setAttribute('allowfullscreen', ''); }
  for (const t of root.querySelectorAll('table')) { t.insertAdjacentHTML('beforebegin', '<div class="scroll">' + t.outerHTML + '</div>'); t.remove(); }
  root.querySelectorAll('h2').forEach((h, i) => h.setAttribute('id', 's' + (i + 1)));

  const cap = Math.min(10, Math.max(3, Math.round(words / 110)));
  const near = new Set([topic, ...(NEAR[topic] ?? [])]);
  let auto = 0;
  const visit = (n: Node): boolean => {
    if (n instanceof HTMLElement) { if (BLOCKED.has(n.tagName)) return false; for (const c of [...n.childNodes]) if (visit(c)) return true; return false; }
    if (!(n instanceof TextNode)) return false;
    ALL.lastIndex = 0;
    for (let m; (m = ALL.exec(n.rawText)); ) {
      const t = phrases.get(m[1].toLowerCase().replace(/\s+/g, ' '))!;
      if (t.href === self || out.has(t.href) || !near.has(t.topic)) continue;
      const a = parse(`<a href="${t.href}">${m[1]}</a>`).firstChild!;
      const box = n.parentNode!, parts = [new TextNode(n.rawText.slice(0, m.index), box), a, new TextNode(n.rawText.slice(m.index + m[1].length), box)];
      a.parentNode = box; box.childNodes.splice(box.childNodes.indexOf(n), 1, ...parts);
      out.add(t.href); auto++;
      return true;
    }
    return false;
  };
  for (const b of root.querySelectorAll('p, li, td')) {
    if (auto >= cap) break;
    if (b.querySelector('a') || b.querySelector('p, ul, ol') || b.text.length < 60) continue;
    visit(b);
  }
  return { html: root.toString(), out: [...out], auto };
}

/* ---------- similarity (TF-IDF) for related lists ---------- */
const STOP = new Set('the and for with that this your you are can from our has have not kenya will its when into more than use used also which they water solar system need how what'.split(' '));
const tok = (s: string) => (s.toLowerCase().match(/[a-z][a-z0-9-]{2,}|\d+k?w/g) ?? []).filter((w) => !STOP.has(w)).map((w) => w.replace(/s$/, ''));
type Vec = Map<string, number>;
type Item = { href: string; topic: string; vec: Vec; kind: 'doc' | 'product' };
const items: Item[] = []; const df = new Map<string, number>();
{
  const src = [
    ...docs.filter((d) => !['privacy-policy', 'refund_returns', 'about'].includes(d.slug)).map((d) => ({ href: `/${d.slug}/`, topic: d.cluster, kind: 'doc' as const, words: [...tok(d.title), ...tok(d.title), ...tok(d.title), ...tok(d.title), ...tok(plain(d.html))] })),
    ...products.map((p) => ({ href: p.href, topic: p.type.topic, kind: 'product' as const, words: [...tok(p.name), ...tok(p.name), ...tok(p.name), ...tok(p.name), ...tok(p.type.name), ...tok(p.text)] })),
  ];
  const tfs = src.map((s) => { const m: Vec = new Map(); s.words.forEach((w) => m.set(w, (m.get(w) ?? 0) + 1)); m.forEach((_, w) => df.set(w, (df.get(w) ?? 0) + 1)); return m; });
  src.forEach((s, i) => {
    const v: Vec = new Map(); let n = 0;
    tfs[i].forEach((c, w) => { const x = (1 + Math.log(c)) * Math.log(src.length / df.get(w)!); if (x > 0) { v.set(w, x); n += x * x; } });
    n = Math.sqrt(n) || 1; v.forEach((x, w) => v.set(w, x / n));
    items.push({ href: s.href, topic: s.topic, kind: s.kind, vec: v });
  });
}
const byHref = new Map(items.map((i) => [i.href, i]));
const sim = (a: Vec, b: Vec) => { let s = 0; const [x, y] = a.size < b.size ? [a, b] : [b, a]; x.forEach((v, k) => { s += v * (y.get(k) ?? 0); }); return s; };
const rankCache = new Map<string, Item[]>();
const ranked = (href: string, kind: 'doc' | 'product') => {
  const k = kind + href; let r = rankCache.get(k);
  if (!r) { const me = byHref.get(href); r = me ? items.filter((i) => i.kind === kind && i.href !== href).map((i) => [i, sim(me.vec, i.vec) + (i.topic === me.topic ? 0.08 : 0)] as const).sort((a, b) => b[1] - a[1]).slice(0, 40).map((x) => x[0]) : []; rankCache.set(k, r); }
  return r;
};

/* ---------- sitewide graph, so no page is left without links ---------- */
export const linkedDocs = new Map<string, Linked>(docs.map((d) => [d.slug, linkHtml(d.html, `/${d.slug}/`, d.cluster, d.words, d.title)]));
export const linkedProducts = new Map<string, Linked>(products.map((p) => [p.slug, linkHtml(p.html, p.href, p.type.topic, p.text.split(' ').length, p.name)]));
const RELATED = 5;
const related = new Map<string, string[]>();
const inbound = new Map<string, number>(items.map((i) => [i.href, 0]));
const bump = (h: string) => inbound.has(h) && inbound.set(h, inbound.get(h)! + 1);
for (const d of docs) if (byHref.has(`/${d.slug}/`)) { const l = ranked(`/${d.slug}/`, 'doc').slice(0, RELATED).map((i) => i.href); related.set(`/${d.slug}/`, l); l.forEach(bump); }
for (const l of [...linkedDocs.values(), ...linkedProducts.values()]) l.out.forEach(bump);
for (const i of items.filter((x) => x.kind === 'doc')) {
  for (const n of ranked(i.href, 'doc')) {
    if (inbound.get(i.href)! >= 3) break;
    const l = related.get(n.href)!; if (l.includes(i.href) || l.length >= 8) continue;
    l.push(i.href); bump(i.href);
  }
}
const docAt = new Map(docs.map((d) => [`/${d.slug}/`, d])); const prodAt = new Map(products.map((p) => [p.href, p]));
export const relatedDocs = (href: string): Doc[] => (related.get(href) ?? ranked(href, 'doc').slice(0, 4).map((i) => i.href)).map((h) => docAt.get(h)!).filter(Boolean);
export const relatedProducts = (href: string, n = 5): Product[] => {
  const me = prodAt.get(href);
  const l = ranked(href, 'product').map((i) => prodAt.get(i.href)!);
  return (me ? [...l.filter((p) => p.dept.slug === me.dept.slug), ...l.filter((p) => p.dept.slug !== me.dept.slug)] : l.filter((p) => p.type.topic === byHref.get(href)?.topic).concat(l.filter((p) => p.type.topic !== byHref.get(href)?.topic))).slice(0, n);
};
/** Guides that best support a shop category. */
export const docsForCat = (topic: string, name: string, n = 6): Doc[] => {
  const q = new Set(tok(name));
  return docs.filter((d) => d.type === 'post' && d.cluster === topic).map((d) => [d, tok(d.title).filter((w) => q.has(w)).length] as const).sort((a, b) => b[1] - a[1] || b[0].date.localeCompare(a[0].date)).slice(0, n).map((x) => x[0]);
};
