import type { Metadata } from 'next';
import { CATEGORIES, inCat, stockedKids } from '@/lib/catalog';
import { Icon } from '@/components/Icon';
import { Crumbs, HelpBand, List } from '@/components/Ui';
export const metadata: Metadata = { title: 'All Categories: Pumps, Solar, Tanks & Irrigation', description: 'Browse every Water Equation Solar category: water pumps, solar panels, inverters, batteries, water heaters, borehole supplies, tanks, irrigation and water purification.', alternates: { canonical: '/product-category/' } };
export default function Page() {
  return <div className="wrap"><Crumbs items={[['Categories', '/product-category/']]} /><h1 className="h1">All categories</h1><div className="allcats">{CATEGORIES.map((c) => <section key={c.slug} className="card pad"><h2><span className="ibox big"><Icon name={c.icon} size={24} /></span><a href={`/product-category/${c.slug}/`}>{c.name}</a></h2><p>{c.intro}</p>{stockedKids(c).length > 0 ? <ul>{stockedKids(c).map((k) => <li key={k.slug}><a href={`/product-category/${k.slug}/`}>{k.name}</a> <small>{inCat(k.slug).length}</small></li>)}</ul> : <p className="muted">{c.quoteOnly ? 'Priced by quote' : `${inCat(c.slug).length} products`}</p>}</section>)}</div><HelpBand /><List name="All categories" url="/product-category/" items={CATEGORIES.map((c) => ({ name: c.name, href: `/product-category/${c.slug}/` }))} /></div>;
}
