import type { Metadata } from 'next';
import { CartPage } from '@/components/Cart';
export const metadata: Metadata = { title: 'Your Cart', robots: { index: false, follow: true } };
export default function Page() { return <div className="wrap"><h1 className="h1">Your cart</h1><CartPage /></div>; }
