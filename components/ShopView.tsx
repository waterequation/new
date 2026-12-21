import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { newest, pageCount, stocked } from '@/lib/catalog';
import { Banner, Listing } from './Listing';
export const shopMeta = (n: number): Metadata => ({ title: `Shop Water Pumps & Solar Equipment in Kenya${n > 1 ? `, page ${n}` : ''}`, description: (n > 1 ? `Page ${n}. ` : '') + 'Every pump, solar panel, inverter, battery, water heater and borehole product we sell, with prices in Kenya shillings.', alternates: { canonical: n > 1 ? `/shop/page/${n}/` : '/shop/' } });
export function ShopView({ page }: { page: number }) {
  if (page > pageCount(newest.length)) notFound();
  return <div className="wrap"><Banner title="Shop all products" intro="Pumps, solar panels, inverters, batteries, water heaters and borehole supplies in one list. Pick a category to narrow it down." crumbs={[['Shop', '/shop/']]} items={newest} /><Listing items={newest} page={page} base="/shop/"><nav className="chips row" aria-label="Categories"><span>Categories</span><a href="/new-arrivals/">New arrivals</a>{stocked.map((c) => <a key={c.slug} href={`/product-category/${c.slug}/`}>{c.name}</a>)}</nav></Listing></div>;
}
