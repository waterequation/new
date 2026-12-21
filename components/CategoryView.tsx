import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { catBySlug, counties, docBySlug, inCat, pageCount, photoFirst, posts, stockedKids, topBrands, type Product } from '@/lib/catalog';
import { docsForCat, linkHtml } from '@/lib/linker';
import { SERVICES, TOPICS } from '@/lib/taxonomy';
import { cut, ksh, plain, wa } from '@/lib/site';
import { Banner, Listing } from './Listing';
import { Guide, GuideCard, HelpBand, Sec, type Crumb } from './Ui';

const u = (s: string) => `/product-category/${s}/`;
export function categoryMeta(slug: string, page: number): Metadata {
  const c = catBySlug.get(slug); if (!c) return {};
  const items = inCat(slug), p = page > 1 ? `, page ${page}` : '';
  return { title: c.quoteOnly || !items.length ? `${c.name} in Kenya` : `${c.name} in Kenya: Prices & Brands${p}`, description: (page > 1 ? `Page ${page}. ` : '') + cut(c.intro, 145), alternates: { canonical: page > 1 ? `${u(slug)}page/${page}/` : u(slug) }, robots: items.length ? undefined : { index: false, follow: true } };
}
const SIZE = /(\d+(?:\.\d+)?)\s?(HP|kWh|kW|W|L|Ah|Inch)\b/i;
/** "What does it cost" in one table: the question most people type into Google. Main categories show a range for each type, so they never repeat the lists of their own sub-categories. */
function PriceList({ name, items, kids }: { name: string; items: Product[]; kids: { slug: string; name: string }[] }) {
  const l = items.filter((p) => p.price > 0); if (l.length < 3) return null; const p = l.map((x) => x.price), low = Math.min(...p), high = Math.max(...p);
  const size = (x: Product) => { const m = SIZE.exec(x.name); return m ? `${m[1]}${m[2].toLowerCase() === 'inch' ? ' inch' : m[2]}` : ''; };
  const rows: [string, string, string][] = kids.length > 1 ? kids.flatMap((k) => { const q = inCat(k.slug).filter((x) => x.price > 0).map((x) => x.price); return q.length ? [[k.name, u(k.slug), Math.min(...q) === Math.max(...q) ? ksh(q[0]) : `${ksh(Math.min(...q))} to ${ksh(Math.max(...q))}`] as [string, string, string]] : []; }) : [...l].sort((a, b) => a.price - b.price).map((x) => [x.name, x.href, ksh(x.price)]);
  const sizes = kids.length > 1 ? null : new Map([...l].map((x) => [x.href, size(x)])), show = sizes && [...sizes.values()].filter(Boolean).length > rows.length / 2;
  return <section className="card pad prose guide" id="prices"><h2>{name} price list in Kenya</h2><p>{name} at Water Equation Solar cost {ksh(low)}{high > low && <> to {ksh(high)}</>}, across {l.length} priced products. Delivery and installation are quoted for your site.</p>
    <div className="scroll"><table><thead><tr><th scope="col">{kids.length > 1 ? 'Type' : 'Product'}</th>{show && <th scope="col">Size</th>}<th scope="col">Price</th></tr></thead><tbody>{rows.map(([n, h, v]) => <tr key={h}><td><a href={h}>{n}</a></td>{show && <td>{sizes!.get(h) || '–'}</td>}<td className="nw">{v}</td></tr>)}</tbody></table></div></section>;
}
export function CategoryView({ slug, page }: { slug: string; page: number }) {
  const c = catBySlug.get(slug); if (!c) notFound();
  const items = inCat(slug).sort((a, b) => Number(!!b.price) - Number(!!a.price) || photoFirst(a, b) || b.off - a.off || b.id - a.id);
  if (page > pageCount(items.length)) notFound();
  const crumbs: Crumb[] = [['Categories', '/product-category/'], ...(c.parent ? [[c.parent.name, u(c.parent.slug)] as Crumb] : []), [c.name, u(slug)]];
  const kids = c.parent ? stockedKids(c.parent).filter((k) => k.slug !== slug) : stockedKids(c), tb = topBrands(slug);
  const service = c.service ?? c.parent?.service, sv = service && SERVICES.find((s) => s.slug === service), sd = service && docBySlug.get(service);
  let guides = docsForCat(c.topic, c.name + ' ' + (c.synonyms ?? []).join(' '));
  if (slug === 'dam-liners') guides = posts.filter((d) => /liner|pan/.test(d.slug)); if (slug === 'greenhouses-and-dryers') guides = posts.filter((d) => /greenhouse|dryer/.test(d.slug));
  return <div className="wrap"><Banner title={c.name} intro={c.intro} crumbs={crumbs} items={items} />
    {kids.length > 0 && <nav className="chips row" aria-label="Types"><span>{c.parent ? 'Related types' : 'Shop by type'}</span>{kids.map((k) => <a key={k.slug} href={u(k.slug)}>{k.name}</a>)}</nav>}
    {tb.length > 1 && <nav className="chips row" aria-label="Brands"><span>Brands</span>{tb.map((b) => <a key={b.slug} href={`/brand/${b.slug}/`}>{b.name}</a>)}</nav>}
    {items.length > 0 ? <Listing items={items} page={page} base={u(slug)} /> : <section className="card pad quoteonly"><h2>Made to your site, priced by quote</h2><p>We do not list fixed prices for {c.name.toLowerCase()}, because size and site conditions change the cost. Send us the details below and we will reply with a recommendation and a price.</p><p><a className="btn orange" href={wa(`Hello Water Equation Solar, I would like a quote for ${c.name.toLowerCase()}.`)} target="_blank" rel="noopener">Ask for a quote</a>{sd && <a className="btn line" href={`/${sd.slug}/`}>See the installation service</a>}</p></section>}
    {page === 1 && <PriceList name={c.name} items={items} kids={c.parent ? [] : stockedKids(c)} />}
    {page === 1 && c.guide && <Guide title={`${c.name} buying guide`} html={linkHtml(c.guide, u(slug), c.topic, plain(c.guide).split(' ').length, c.name).html} />}
    {page === 1 && sv && <Sec title={`${sv.name} by county`} more={['How the service works', `/${sv.slug}/`]}><div className="chips">{counties(sv.key).map((x) => <a key={x.href} href={x.href}>{sv.name} in {x.county}</a>)}</div></Sec>}
    {page === 1 && guides.length > 0 && <Sec title="Read before you buy" more={['More guides', `/news/topic/${TOPICS.find((t) => t.slug === c.topic)!.slug}/`]}><div className="guides">{guides.map((d) => <GuideCard key={d.slug} d={d} />)}</div></Sec>}
    <HelpBand title={`Need help choosing ${c.name.toLowerCase()}?`} /></div>;
}
