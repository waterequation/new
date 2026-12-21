import type { CSSProperties, ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { badge, type Doc, type Product } from '@/lib/catalog';
import { SITE, abs, img, ksh, wa, webp } from '@/lib/site';
import { AddButton, BuyNow } from './Cart';
import { WhatsApp } from './Icon';
import { Img } from './Img';

export const Ld = ({ data }: { data: object }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
export const line = (p: Product) => ({ slug: p.slug, name: p.name, price: p.price, image: webp(img(p.images[0].src), 160, true) });
export const orderText = (p: Product) => `Hello Water Equation Solar, I would like to order: ${p.name}${p.price ? ` (${ksh(p.price)})` : ''}.`;
export const alt = (p: Product) => p.images[0]?.alt || p.name;

export function Price({ p }: { p: Product }) { return <p className="price">{p.was > 0 && <del>{ksh(p.was)}</del>}<strong>{p.price ? ksh(p.price) : 'Ask for price'}</strong></p>; }
export function ProductCard({ p, priority, eager }: { p: Product; priority?: boolean; eager?: boolean }) {
  return <article className="pc"><a href={p.href} className="pc-i" tabIndex={-1} aria-hidden>{badge(p) && <span className="flag">{badge(p)}</span>}{p.off > 0 && <span className="cut">−{p.off}%</span>}<Img card src={img(p.images[0].src)} alt={alt(p)} width={320} height={320} widths={[320, 480]} sizes="(max-width:760px) 44vw, 270px" priority={priority} eager={eager} /></a>
    <div className="pc-b"><a className="pc-c" href={`/product-category/${p.type.slug}/`}>{p.type.name}</a><h3><a href={p.href}>{p.name}</a></h3><Price p={p} /><p className={p.inStock ? 'stock' : 'stock no'}>{p.inStock ? 'In stock' : 'Out of stock'}</p>
      <div className="pc-a"><BuyNow item={line(p)} className="pill" label={p.price ? 'Buy now' : 'Get price'} /><AddButton item={line(p)} /><a className="round blue" href={wa(orderText(p))} target="_blank" rel="noopener" aria-label={`Order ${p.name} on WhatsApp`}><WhatsApp size={18} /></a></div></div></article>;
}
export const Grid = ({ items, eager = 0 }: { items: Product[]; eager?: number }) => <div className="grid">{items.map((p, i) => <ProductCard key={p.slug} p={p} priority={i < Math.min(eager, 2)} eager={i < eager} />)}</div>;
export function GuideCard({ d }: { d: Doc }) { return <article className="gc">{d.image && <Img src={img(d.image)} alt={d.title} width={380} height={214} widths={[320, 480]} sizes="(max-width:760px) 120px, 330px" />}<div><h3><a href={`/${d.slug}/`}>{d.title}</a></h3><p>{d.description}</p></div></article>; }
export const List = ({ name, url, items }: { name: string; url: string; items: { name: string; href: string }[] }) => <Ld data={{ '@context': 'https://schema.org', '@type': 'CollectionPage', name, url: abs(url), isPartOf: { '@id': abs('/#web') }, mainEntity: { '@type': 'ItemList', numberOfItems: items.length, itemListElement: items.map((i, k) => ({ '@type': 'ListItem', position: k + 1, name: i.name, url: abs(i.href) })) } }} />;
export type Crumb = [name: string, href: string];
export function Crumbs({ items }: { items: Crumb[] }) {
  return <><nav className="crumbs" aria-label="Breadcrumb"><a href="/">Home</a>{items.map(([n, h], i) => <span key={h}> / {i === items.length - 1 ? <b aria-current="page">{n}</b> : <a href={h}>{n}</a>}</span>)}</nav>
    <Ld data={{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ...items].map(([name, h], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(h) })) }} /></>;
}
export function Sec({ title, more, children }: { title: string; more?: [string, string]; children: ReactNode }) { return <section className="sec"><div className="sec-h"><h2>{title}</h2>{more && <a className="more" href={more[1]}>{more[0]} →</a>}</div>{children}</section>; }
/** First, last and the pages around this one. null is a gap. */
const around = (page: number, pages: number) => { const s = [...new Set([1, page - 1, page, page + 1, pages, ...(page <= 3 ? [2, 3, 4] : []), ...(page >= pages - 2 ? [pages - 1, pages - 2, pages - 3] : [])])].filter((x) => x >= 1 && x <= pages).sort((a, b) => a - b); return s.flatMap((x, i) => (i && x - s[i - 1] === 2 ? [x - 1, x] : i && x - s[i - 1] > 2 ? [null, x] : [x])); };
export function Pager({ base, page, total, size, word = 'products' }: { base: string; page: number; total: number; size: number; word?: string }) {
  const pages = Math.ceil(total / size); if (pages < 2) return null; const u = (n: number) => (n === 1 ? base : `${base}page/${n}/`), from = (page - 1) * size + 1;
  const prev = <><ChevronLeft size={18} strokeWidth={2.4} aria-hidden /><span>Previous</span></>, next = <><span>Next</span><ChevronRight size={18} strokeWidth={2.4} aria-hidden /></>;
  return <div className="pgr big" style={{ '--at': `${Math.round((page / pages) * 100)}%` } as CSSProperties}><p>Showing <b>{from}–{Math.min(from + size - 1, total)}</b> of <b>{total}</b> {word}</p>
    <nav aria-label="Pages">{page > 1 ? <a className="pgr-a" rel="prev" href={u(page - 1)}>{prev}</a> : <span className="pgr-a" aria-disabled="true">{prev}</span>}<span className="pgr-m">Page {page} of {pages}</span>
      <ul>{around(page, pages).map((n, i) => <li key={i}>{n ? <a href={u(n)} aria-label={`Page ${n}`} aria-current={n === page ? 'page' : undefined}>{n}</a> : <span aria-hidden>…</span>}</li>)}</ul>{page < pages ? <a className="pgr-a" rel="next" href={u(page + 1)}>{next}</a> : <span className="pgr-a" aria-disabled="true">{next}</span>}</nav></div>;
}
export function HelpBand({ title = 'Not sure what your site needs?', text = 'Tell us your borehole depth, daily water use or monthly power bill, and we will recommend a system and send a price.' }: { title?: string; text?: string }) {
  return <section className="help"><div><h2>{title}</h2><p>{text}</p></div><div><a className="btn white" href={`tel:${SITE.tel}`}>Call {SITE.phone}</a><a className="btn blue2" href={wa('Hello Water Equation Solar, I would like some advice.')} target="_blank" rel="noopener"><WhatsApp /> Chat on WhatsApp</a></div></section>;
}
/** Buying guide shown under a shop listing. */
export const Guide = ({ title, html }: { title: string; html: string }) => html ? <section className="card pad prose guide"><h2>{title}</h2><div dangerouslySetInnerHTML={{ __html: html }} /></section> : null;
