import { NewsView, newsMeta } from '@/components/NewsView';
import { POSTS_PER_PAGE, laterPages, posts } from '@/lib/catalog';
type P = { params: Promise<{ n: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => laterPages([[{}, posts.length]], POSTS_PER_PAGE);
export const generateMetadata = async ({ params }: P) => newsMeta(+(await params).n);
export default async function Page({ params }: P) { return <NewsView page={+(await params).n} />; }
