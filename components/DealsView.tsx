import type { Metadata } from 'next';
import { deals } from '@/lib/catalog';
import { Banner, Listing } from './Listing';
export const dealsMeta = (n: number): Metadata => ({ title: `Deals on Pumps & Solar in Kenya${n > 1 ? `, page ${n}` : ''}`, description: (n > 1 ? `Page ${n}. ` : '') + 'Current price cuts on solar panels, pumps, inverters and controllers, shown with the usual price.', alternates: { canonical: n > 1 ? `/deals/page/${n}/` : '/deals/' } });
export const DealsView = ({ page }: { page: number }) => <div className="wrap"><Banner title="Deals" intro="Products currently priced below their usual price." crumbs={[['Deals', '/deals/']]} items={deals} /><Listing items={deals} page={page} base="/deals/" /></div>;
