import type { Metadata } from 'next';
import { deals } from '@/lib/catalog';
import { Banner, Listing } from '@/components/Listing';
export const metadata: Metadata = { title: 'Deals on Pumps & Solar in Kenya', description: 'Current price cuts on solar panels, pumps, inverters and controllers, shown with the usual price.', alternates: { canonical: '/deals/' } };
export default function Page() { const items = deals; return <div className="wrap"><Banner title="Deals" intro="Products currently priced below their usual price." crumbs={[['Deals', '/deals/']]} items={items} /><Listing items={items} page={1} base="/deals/" /></div>; }
