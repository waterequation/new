import type { Metadata } from 'next';
import { posts, docs } from '@/lib/catalog';
import { TOPICS, catBySlug } from '@/lib/taxonomy';
import { Crumbs, GuideCard, HelpBand, List } from '@/components/Ui';
type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => TOPICS.map(({ slug }) => ({ slug }));
const get = async (p: P['params']) => { const s = (await p).slug; return TOPICS.find((t) => t.slug === s)!; };
export async function generateMetadata({ params }: P): Promise<Metadata> { const t = await get(params); return { title: `${t.name} Guides for Kenya`, description: t.intro, alternates: { canonical: `/news/topic/${t.slug}/` } }; }
export default async function Page({ params }: P) {
  const t = await get(params); const list = posts.filter((d) => d.cluster === t.slug), pages = docs.filter((d) => d.type === 'page' && !d.service && d.cluster === t.slug && !['about', 'privacy-policy', 'refund_returns'].includes(d.slug));
  return <div className="wrap"><Crumbs items={[['Guides', '/news/'], [t.name, `/news/topic/${t.slug}/`]]} /><h1 className="h1">{t.name} guides</h1><p className="sub">{t.intro}</p><nav className="chips row" aria-label="Shop"><span>Shop</span>{t.cats.filter((c) => catBySlug.has(c)).map((c) => <a key={c} href={`/product-category/${c}/`}>{catBySlug.get(c)!.name}</a>)}</nav><div className="guides">{[...list, ...pages].map((d) => <GuideCard key={d.slug} d={d} />)}</div><HelpBand /><List name={`${t.name} guides`} url={`/news/topic/${t.slug}/`} items={[...list, ...pages].map((d) => ({ name: d.title, href: `/${d.slug}/` }))} /></div>;
}
