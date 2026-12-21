import type { Metadata } from 'next';
import { newest } from '@/lib/catalog';
import { Banner, Listing } from '@/components/Listing';
export const metadata: Metadata = { title: 'New Pumps & Solar Products', description: 'The newest pumps, panels, inverters and accessories in our Nairobi shop, with prices in Kenya shillings.', alternates: { canonical: '/new-arrivals/' } };
export default function Page() { const items = newest.slice(0, 24); return <div className="wrap"><Banner title="New arrivals" intro="The products most recently added to the shop." crumbs={[['New arrivals', '/new-arrivals/']]} items={items} /><Listing items={items} page={1} base="/new-arrivals/" /></div>; }
