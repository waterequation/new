import { CategoryView, categoryMeta } from '@/components/CategoryView';
import { ALL_CATS } from '@/lib/taxonomy';
import { inCat } from '@/lib/catalog';
type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => ALL_CATS.filter((c) => c.quoteOnly || inCat(c.slug).length).map(({ slug }) => ({ slug }));
export const generateMetadata = async ({ params }: P) => categoryMeta((await params).slug, 1);
export default async function Page({ params }: P) { return <CategoryView slug={(await params).slug} page={1} />; }
