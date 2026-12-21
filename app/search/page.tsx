import type { Metadata } from 'next';
import { SearchPage } from '@/components/Client';
import { stocked } from '@/lib/catalog';
export const metadata: Metadata = { title: 'Search', robots: { index: false, follow: true } };
export default function Page() { return <div className="wrap search"><h1 className="h1">Search</h1><SearchPage cats={stocked.map(({ slug, name }) => ({ slug, name }))} /></div>; }
