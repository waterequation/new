import type { Metadata } from 'next';
import { brands, docs, inBrand } from '@/lib/catalog';
import { Banner, Listing } from '@/components/Listing';
import { linkHtml } from '@/lib/linker';
import { plain } from '@/lib/site';
import { Guide, GuideCard, HelpBand, Sec } from '@/components/Ui';
type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => brands.map(({ slug }) => ({ slug }));
const info = (slug: string) => { const b = brands.find((x) => x.slug === slug)!, items = inBrand(slug), types = [...new Map(items.map((p) => [p.type.slug, p.type])).values()]; const kinds = types.map((t) => t.name.toLowerCase()); return { b, items, types, what: kinds.length > 1 ? kinds.slice(0, -1).join(', ') + ' and ' + kinds.at(-1) : kinds[0] }; };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { b, items, types, what } = info((await params).slug); return { title: `${b.name} ${types.length === 1 ? types[0].name : 'Products'} in Kenya: Prices`, description: `Compare ${items.length} ${b.name} product${items.length === 1 ? '' : 's'} in Kenya, including ${what}, with prices in KSh and installation by Water Equation Solar.`, alternates: { canonical: `/brand/${b.slug}/` }, robots: items.length > 1 ? undefined : { index: false, follow: true } }; }
export default async function Page({ params }: P) {
  const { b, items, types, what } = info((await params).slug); const guides = docs.filter((d) => b.test.test(d.title)).slice(0, 6);
  return <div className="wrap"><Banner title={`${b.name} in Kenya`} intro={`${b.name} ${what} supplied by Water Equation Solar in Nairobi. Compare models and prices, then send us your site details to confirm the right one.`} crumbs={[['Brands', '/brand/'], [b.name, `/brand/${b.slug}/`]]} items={items} /><nav className="chips row" aria-label="Types"><span>Types</span>{types.map((t) => <a key={t.slug} href={`/product-category/${t.slug}/`}>{t.name}</a>)}</nav><Listing items={items.slice(0, 24)} page={1} base={`/brand/${b.slug}/`} />{b.guide && <Guide title={`${b.name} buying guide`} html={linkHtml(b.guide, `/brand/${b.slug}/`, items[0].type.topic, plain(b.guide).split(' ').length, b.name).html} />}{guides.length > 0 && <Sec title={`${b.name} guides`}><div className="guides">{guides.map((d) => <GuideCard key={d.slug} d={d} />)}</div></Sec>}<HelpBand /></div>;
}
