import { ShopView, shopMeta } from '@/components/ShopView';
export const metadata = shopMeta(1);
export default function Page() { return <ShopView page={1} />; }
