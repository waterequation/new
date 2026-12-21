import type { Metadata } from 'next';
import { stocked } from '@/lib/catalog';
export const metadata: Metadata = { title: 'Page not found', robots: { index: false } };
export default function NotFound() { return <div className="wrap nf"><h1 className="h1">We cannot find that page</h1><p className="sub">It may have moved. Search the shop or pick a category.</p><p><a className="btn blue" href="/search/">Search</a> <a className="btn line" href="/shop/">Browse all products</a></p><nav className="chips" aria-label="Categories">{stocked.map((c) => <a key={c.slug} href={`/product-category/${c.slug}/`}>{c.name}</a>)}</nav></div>; }
