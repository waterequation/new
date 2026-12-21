import { CategoryView, categoryMeta } from '@/components/CategoryView';
import { ALL_CATS } from '@/lib/taxonomy';
import { inCat, laterPages } from '@/lib/catalog';
type P = { params: Promise<{ slug: string; n: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => laterPages(ALL_CATS.map((c) => [{ slug: c.slug }, inCat(c.slug).length]));
export const generateMetadata = async ({ params }: P) => { const p = await params; return categoryMeta(p.slug, +p.n); };
export default async function Page({ params }: P) { const p = await params; return <CategoryView slug={p.slug} page={+p.n} />; }
