import { BrandView, brandMeta } from '@/components/BrandView';
import { brands, inBrand, laterPages } from '@/lib/catalog';
type P = { params: Promise<{ slug: string; n: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => laterPages(brands.map((b) => [{ slug: b.slug }, inBrand(b.slug).length]));
export const generateMetadata = async ({ params }: P) => { const p = await params; return brandMeta(p.slug, +p.n); };
export default async function Page({ params }: P) { const p = await params; return <BrandView slug={p.slug} page={+p.n} />; }
