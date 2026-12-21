import { Img } from './Img';
import type { ReactNode } from 'react';
import { PER_PAGE, pageCount, type Product } from '@/lib/catalog';
import { abs, img, ksh } from '@/lib/site';
import { Crumbs, Grid, Ld, Pager, type Crumb } from './Ui';

export function Banner({ title, intro, crumbs, items }: { title: string; intro: string; crumbs: Crumb[]; items: Product[] }) {
  const priced = items.filter((p) => p.price), off = Math.max(0, ...items.map((p) => p.off));
  return <section className="ban"><div><Crumbs items={crumbs} /><h1>{title}</h1><p>{intro}</p><ul>{items.length > 0 && <li><b>{items.length}</b> product{items.length === 1 ? '' : 's'}</li>}{priced.length > 0 && <li>From <b>{ksh(Math.min(...priced.map((p) => p.price)))}</b></li>}{off > 0 && <li className="hot">Up to <b>{off}% off</b></li>}<li>Installation available</li></ul></div>
    {items.filter((p) => p.photo).length > 2 && <div className="fan" aria-hidden>{items.filter((p) => p.photo).slice(0, 3).map((p) => <Img card key={p.slug} widths={[160, 320]} src={img(p.images[0].src)} alt={p.name} width={160} height={160} sizes="160px" />)}</div>}</section>;
}
export function Listing({ items, page, base, children }: { items: Product[]; page: number; base: string; children?: ReactNode }) {
  const from = (page - 1) * PER_PAGE, shown = items.slice(from, from + PER_PAGE);
  return <>{children}<div className="show card"><p>Showing <b>{from + 1}-{from + shown.length}</b> of <b>{items.length}</b> products</p><a href="/deals/">See all deals →</a></div><Grid items={shown} eager={8} /><Pager base={base} page={page} pages={pageCount(items.length)} />
    <Ld data={{ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: shown.map((p, i) => ({ '@type': 'ListItem', position: from + i + 1, url: abs(p.href), name: p.name })) }} /></>;
}
