import type { Metadata } from 'next';
import { POSTS_PER_PAGE as SIZE, docs, posts, type Doc } from '@/lib/catalog';
import { TOPICS, catBySlug } from '@/lib/taxonomy';
import { Crumbs, GuideCard, HelpBand, List, Pager, Sec } from './Ui';
const part = (l: Doc[], page: number) => l.slice((page - 1) * SIZE, page * SIZE), pg = (n: number) => (n > 1 ? `, page ${n}` : ''), lead = (n: number) => (n > 1 ? `Page ${n}. ` : ''), at = (base: string, n: number) => (n > 1 ? `${base}page/${n}/` : base);
const items = (l: Doc[]) => l.map((d) => ({ name: d.title, href: `/${d.slug}/` }));

export const newsMeta = (n: number): Metadata => ({ title: `Guides: Pumps, Boreholes, Solar & Irrigation in Kenya${pg(n)}`, description: lead(n) + 'Practical guides on solar pumps, boreholes, solar power, tanks, irrigation and water treatment in Kenya, with prices, sizing help and installation advice.', alternates: { canonical: at('/news/', n) } });
export function NewsView({ page }: { page: number }) {
  const shown = part(posts, page);
  return <div className="wrap"><Crumbs items={[['Guides', '/news/']]} /><h1 className="h1">Guides and news</h1><nav className="chips row" aria-label="Topics"><span>Topics</span>{TOPICS.map((t) => <a key={t.slug} href={`/news/topic/${t.slug}/`}>{t.name}</a>)}</nav>
    <Sec title={page > 1 ? `All guides, page ${page}` : 'Latest guides'}><div className="guides">{shown.map((d) => <GuideCard key={d.slug} d={d} />)}</div></Sec><Pager base="/news/" page={page} total={posts.length} size={SIZE} word="guides" />
    {page === 1 ? TOPICS.map((t) => <Sec key={t.slug} title={t.name} more={['See all', `/news/topic/${t.slug}/`]}><ul className="glist card pad">{docs.filter((d) => d.type === 'post' && d.cluster === t.slug).slice(0, 8).map((d) => <li key={d.slug}><a href={`/${d.slug}/`}>{d.title}</a></li>)}</ul></Sec>) : <HelpBand />}
    {page > 1 && <List name={`Guides, page ${page}`} url={at('/news/', page)} items={items(shown)} />}</div>;
}
const topic = (slug: string) => TOPICS.find((t) => t.slug === slug)!;
export const inTopic = (slug: string) => [...posts.filter((d) => d.cluster === slug), ...docs.filter((d) => d.type === 'page' && !d.service && d.cluster === slug && !['about', 'privacy-policy', 'refund_returns'].includes(d.slug))];
export const topicMeta = (slug: string, n: number): Metadata => { const t = topic(slug); return { title: `${t.name} Guides for Kenya${pg(n)}`, description: lead(n) + t.intro, alternates: { canonical: at(`/news/topic/${slug}/`, n) } }; };
export function TopicView({ slug, page }: { slug: string; page: number }) {
  const t = topic(slug), base = `/news/topic/${slug}/`, all = inTopic(slug), shown = part(all, page);
  return <div className="wrap"><Crumbs items={[['Guides', '/news/'], [t.name, base]]} /><h1 className="h1">{t.name} guides</h1>{page === 1 && <p className="sub">{t.intro}</p>}<nav className="chips row" aria-label="Shop"><span>Shop</span>{t.cats.filter((c) => catBySlug.has(c)).map((c) => <a key={c} href={`/product-category/${c}/`}>{catBySlug.get(c)!.name}</a>)}</nav><div className="guides">{shown.map((d) => <GuideCard key={d.slug} d={d} />)}</div><Pager base={base} page={page} total={all.length} size={SIZE} word="guides" /><HelpBand /><List name={`${t.name} guides${pg(page)}`} url={at(base, page)} items={items(shown)} /></div>;
}
