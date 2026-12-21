import { BrandView, brandMeta } from '@/components/BrandView';
import { brands } from '@/lib/catalog';
type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => brands.map(({ slug }) => ({ slug }));
export const generateMetadata = async ({ params }: P) => brandMeta((await params).slug, 1);
export default async function Page({ params }: P) { return <BrandView slug={(await params).slug} page={1} />; }
