import type { Metadata } from 'next';
import { Img } from '@/components/Img';
import { counties, docBySlug, docs, inCat } from '@/lib/catalog';
import { linkedDocs, relatedDocs, relatedProducts } from '@/lib/linker';
import { SERVICES, TOPICS, catBySlug } from '@/lib/taxonomy';
import { SITE, abs, autoAlt, img, ownPic, plain, wa } from '@/lib/site';
import { Crumbs, Grid, GuideCard, HelpBand, Ld, Sec, type Crumb } from '@/components/Ui';
import { WhatsApp } from '@/components/Icon';
import { AboutPage, PolicyPage } from '@/components/InfoPage';
type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => docs.map(({ slug }) => ({ slug }));
const LEGAL = ['privacy-policy', 'refund_returns', 'about'];
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const d = docBySlug.get((await params).slug)!; const url = `/${d.slug}/`;
  return { title: d.seoTitle ? { absolute: d.seoTitle } : d.title.length > 48 ? { absolute: d.title } : d.title, ...(d.noindex && { robots: { index: false, follow: true } }), description: d.description, alternates: { canonical: url }, openGraph: { title: d.title, description: d.description, url, type: d.type === 'post' ? 'article' : 'website', ...(d.image && { images: [img(d.image)] }) } };
}
export default async function Page({ params }: P) {
  const d = docBySlug.get((await params).slug)!, L = linkedDocs.get(d.slug)!, url = `/${d.slug}/`;
  const topic = (TOPICS.find((t) => t.slug === d.cluster) ?? TOPICS[0]), sv = SERVICES.find((s) => s.key === d.service?.[0]), legal = LEGAL.includes(d.slug);
  const heads = [...L.html.matchAll(/<h2[^>]*id="(s\d+)"[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => [m[1], plain(m[2])]);
  const crumbs: Crumb[] = sv ? [['Services', '/services/'], ...(d.slug === sv.slug ? [] : [[sv.name, `/${sv.slug}/`] as Crumb]), [d.title, url]] : d.type === 'page' ? [['Services', '/services/'], [d.title, url]] : [['Guides', '/news/'], [topic.name, `/news/topic/${topic.slug}/`], [d.title, url]];
  const cats = topic.cats.flatMap((c) => catBySlug.get(c) ?? []); const shop = relatedProducts(url, 4).filter((p) => p); const day = (s: string) => new Date(s.replace(' ', 'T') + 'Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const org = { '@id': SITE.url + '/#org' };
  if (d.slug === 'about') return <><AboutPage d={d} html={L.html} /><Ld data={{ '@context': 'https://schema.org', '@type': 'AboutPage', name: d.title, description: d.description, url: abs(url), about: org }} /></>;
  if (legal) return <><PolicyPage d={d} html={L.html} /><Ld data={{ '@context': 'https://schema.org', '@type': 'WebPage', name: d.title, description: d.description, url: abs(url), publisher: org, inLanguage: 'en-KE' }} /></>;
  return <div className="wrap"><Crumbs items={crumbs} /><div className={'art'}><article className="card pad prose"><h1>{d.title}</h1>
      {d.type === 'post' && <p className="meta">By {d.author} · Updated <time dateTime={d.modified.slice(0, 10)}>{day(d.modified)}</time></p>}
      {d.image && !L.html.slice(0, 1500).includes('<img') && <Img className="lead-i" widths={[480, 828]} src={img(d.image)} alt={autoAlt(d.title, d.imageAlt)} width={860} height={484} sizes="(max-width:900px) 92vw, 860px" priority />}
      {heads.length > 4 && <details className="toc"><summary>On this page</summary><ol>{heads.map(([id, t]) => <li key={id}><a href={'#' + id}>{t}</a></li>)}</ol></details>}
      <div dangerouslySetInnerHTML={{ __html: L.html }} /></article>
    {<aside><div className="card pad ask"><strong>Get a price for your site</strong><p>Tell us what you need and where. We reply with a recommendation and a quote.</p><a className="btn orange wide" href={wa(`Hello Water Equation Solar, I have read "${d.title}" and would like a quote.`)} target="_blank" rel="noopener"><WhatsApp /> WhatsApp us</a><a className="btn line wide" href={`tel:${SITE.tel}`}>Call {SITE.phone}</a></div>
      <nav className="card pad side" aria-label="Shop this topic"><strong>Shop this topic</strong><ul>{cats.map((c) => <li key={c.slug}><a href={`/product-category/${c.slug}/`}>{c.name}</a>{inCat(c.slug).length > 0 && <small>{inCat(c.slug).length}</small>}</li>)}</ul></nav>
      {(sv || topic.service) && <nav className="card pad side" aria-label="Installation"><strong>{sv ? `${sv.name} by county` : 'Installation'}</strong><ul>{sv ? [{ href: `/${sv.slug}/`, county: 'All of Kenya' }, ...counties(sv.key)].filter((c) => c.href !== url).map((c) => <li key={c.href}><a href={c.href}>{c.county}</a></li>) : topic.service && docBySlug.has(topic.service) && topic.service !== d.slug ? <li><a href={`/${topic.service}/`}>{docBySlug.get(topic.service)!.title}</a></li> : <li><a href="/services/">All services</a></li>}</ul></nav>}</aside>}</div>
    {<><Sec title="Products for this job" more={['Shop all', `/product-category/${cats[0].slug}/`]}><Grid items={shop} /></Sec><Sec title="Related guides" more={[topic.name, `/news/topic/${topic.slug}/`]}><div className="guides">{relatedDocs(url).map((x) => <GuideCard key={x.slug} d={x} />)}</div></Sec><HelpBand /></>}
    {d.type === 'post' && <Ld data={{ '@context': 'https://schema.org', '@type': 'Article', headline: d.title.slice(0, 110), description: d.description, image: d.image ? [ownPic(d.image, false)] : undefined, datePublished: d.date.replace(' ', 'T') + 'Z', dateModified: d.modified.replace(' ', 'T') + 'Z', author: { '@type': 'Person', name: d.author, url: SITE.url + '/about/' }, publisher: org, mainEntityOfPage: abs(url), about: topic.name, articleSection: topic.name, wordCount: d.words, inLanguage: 'en-KE', isPartOf: { '@id': abs('/#web') } }} />}
    {d.faqs.length > 1 && <Ld data={{ '@context': 'https://schema.org', '@type': 'FAQPage', '@id': abs(url) + '#faq', mainEntity: d.faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }} />}
    {d.type === 'page' && <Ld data={{ '@context': 'https://schema.org', '@type': 'Service', name: d.title, description: d.description, provider: org, url: abs(url), serviceType: sv?.name ?? topic.name, areaServed: { '@type': d.service && d.service[1] !== 'kenya' ? 'AdministrativeArea' : 'Country', name: d.service && d.service[1] !== 'kenya' ? d.service[1].replace(/^./, (c) => c.toUpperCase()) + ' County' : 'Kenya' } }} />}</div>;
}
