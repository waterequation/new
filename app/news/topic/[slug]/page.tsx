import { TopicView, topicMeta } from '@/components/NewsView';
import { TOPICS } from '@/lib/taxonomy';
type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => TOPICS.map(({ slug }) => ({ slug }));
export const generateMetadata = async ({ params }: P) => topicMeta((await params).slug, 1);
export default async function Page({ params }: P) { return <TopicView slug={(await params).slug} page={1} />; }
