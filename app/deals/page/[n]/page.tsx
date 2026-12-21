import { DealsView, dealsMeta } from '@/components/DealsView';
import { deals, laterPages } from '@/lib/catalog';
type P = { params: Promise<{ n: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => laterPages([[{}, deals.length]]);
export const generateMetadata = async ({ params }: P) => dealsMeta(+(await params).n);
export default async function Page({ params }: P) { return <DealsView page={+(await params).n} />; }
