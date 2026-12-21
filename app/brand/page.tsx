import type { Metadata } from 'next';
import { brands, inBrand } from '@/lib/catalog';
import { Crumbs, List } from '@/components/Ui';
export const metadata: Metadata = { title: 'Pump & Solar Brands We Sell in Kenya', description: 'Grundfos, Pedrollo, Empower, Jinko, JA Solar, Longi, Veichi, SRNE and more. Browse pumps, panels, inverters and batteries by brand.', alternates: { canonical: '/brand/' } };
export default function Page() { return <div className="wrap"><Crumbs items={[['Brands', '/brand/']]} /><h1 className="h1">Shop by brand</h1><div className="brands">{brands.map((b) => <a className="card" key={b.slug} href={`/brand/${b.slug}/`}><strong>{b.name}</strong><small>{b.count} product{b.count === 1 ? '' : 's'}</small><span>{[...new Set(inBrand(b.slug).map((p) => p.type.name))].slice(0, 3).join(', ')}</span></a>)}</div><List name="Brands" url="/brand/" items={brands.map((b) => ({ name: b.name, href: `/brand/${b.slug}/` }))} /></div>; }
