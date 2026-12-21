import type { Metadata } from 'next';
import { docs, posts } from '@/lib/catalog';
import { TOPICS } from '@/lib/taxonomy';
import { Crumbs, GuideCard, Sec } from '@/components/Ui';
export const metadata: Metadata = { title: 'Guides: Pumps, Boreholes, Solar & Irrigation in Kenya', description: 'Practical guides on solar pumps, boreholes, solar power, tanks, irrigation and water treatment in Kenya, with prices, sizing help and installation advice.', alternates: { canonical: '/news/' } };
export default function Page() {
  return <div className="wrap"><Crumbs items={[['Guides', '/news/']]} /><h1 className="h1">Guides and news</h1><nav className="chips row" aria-label="Topics"><span>Topics</span>{TOPICS.map((t) => <a key={t.slug} href={`/news/topic/${t.slug}/`}>{t.name}</a>)}</nav>
    <Sec title="Latest"><div className="guides">{posts.slice(0, 9).map((d) => <GuideCard key={d.slug} d={d} />)}</div></Sec>{TOPICS.map((t) => <Sec key={t.slug} title={t.name} more={['See all', `/news/topic/${t.slug}/`]}><ul className="glist card pad">{docs.filter((d) => d.type === 'post' && d.cluster === t.slug).slice(0, 8).map((d) => <li key={d.slug}><a href={`/${d.slug}/`}>{d.title}</a></li>)}</ul></Sec>)}</div>;
}
