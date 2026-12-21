import { TopicView, inTopic, topicMeta } from '@/components/NewsView';
import { POSTS_PER_PAGE, laterPages } from '@/lib/catalog';
import { TOPICS } from '@/lib/taxonomy';
type P = { params: Promise<{ slug: string; n: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => laterPages(TOPICS.map((t) => [{ slug: t.slug }, inTopic(t.slug).length]), POSTS_PER_PAGE);
export const generateMetadata = async ({ params }: P) => { const p = await params; return topicMeta(p.slug, +p.n); };
export default async function Page({ params }: P) { const p = await params; return <TopicView slug={p.slug} page={+p.n} />; }
