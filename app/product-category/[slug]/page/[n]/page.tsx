import { CategoryView, categoryMeta } from '@/components/CategoryView';
import { ALL_CATS } from '@/lib/taxonomy';
import { inCat, pageCount } from '@/lib/catalog';
type P = { params: Promise<{ slug: string; n: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => ALL_CATS.flatMap((c) => Array.from({ length: pageCount(inCat(c.slug).length) - 1 }, (_, i) => ({ slug: c.slug, n: String(i + 2) })));
export const generateMetadata = async ({ params }: P) => { const p = await params; return categoryMeta(p.slug, +p.n); };
export default async function Page({ params }: P) { const p = await params; return <CategoryView slug={p.slug} page={+p.n} />; }
