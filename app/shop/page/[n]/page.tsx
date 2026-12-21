import { ShopView, shopMeta } from '@/components/ShopView';
import { pageCount, products } from '@/lib/catalog';
type P = { params: Promise<{ n: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => Array.from({ length: pageCount(products.length) - 1 }, (_, i) => ({ n: String(i + 2) }));
export const generateMetadata = async ({ params }: P) => shopMeta(+(await params).n);
export default async function Page({ params }: P) { return <ShopView page={+(await params).n} />; }
