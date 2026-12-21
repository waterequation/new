import { ShopView, shopMeta } from '@/components/ShopView';
import { laterPages, products } from '@/lib/catalog';
type P = { params: Promise<{ n: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => laterPages([[{}, products.length]]);
export const generateMetadata = async ({ params }: P) => shopMeta(+(await params).n);
export default async function Page({ params }: P) { return <ShopView page={+(await params).n} />; }
