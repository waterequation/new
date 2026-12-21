import type { Metadata } from 'next';
import { Img } from '@/components/Img';
import { ClipboardCheck, Phone, RotateCcw, ShieldCheck, Wrench } from 'lucide-react';
import { productBySlug, products, type Product } from '@/lib/catalog';
import { linkedProducts, relatedDocs, relatedProducts } from '@/lib/linker';
import { SITE, abs, cut, img, ksh, wa } from '@/lib/site';
import { AddButton, BuyNow } from '@/components/Cart';
import { Gallery } from '@/components/Client';
import { WhatsApp } from '@/components/Icon';
import { Crumbs, Grid, GuideCard, Ld, Price, Sec, line, orderText } from '@/components/Ui';
type P = { params: Promise<{ slug: string }> };
const relatedFor = (p: Product) => [...new Map([...p.related.flatMap((s) => productBySlug.get(s) ?? []), ...relatedProducts(p.href, 5)].map((x) => [x.slug, x])).values()].filter((x) => x.slug !== p.slug).slice(0, 5);
export const dynamicParams = false;
export const generateStaticParams = () => products.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = productBySlug.get((await params).slug)!; const base = p.name.length > 60 ? p.name.split(/ [–-] |: /)[0] : p.name;
  const title = p.seoTitle ? { absolute: p.seoTitle } : /kenya|nairobi|tanzania|dodoma|somalia|dar es salaam/i.test(base) ? (/price/i.test(base) ? base : `${base}: Price`) : `${base} Price in Kenya`;
  return { title, description: p.seoText || cut(p.short || p.text), alternates: { canonical: p.href }, ...(p.noindex && { robots: { index: false, follow: true } }), openGraph: { title: p.seoTitle || p.name, url: p.href, images: [p.photo ? img(p.images[0].src) : '/og.jpg'] } };
}
export default async function Page({ params }: P) {
  const p = productBySlug.get((await params).slug)!; const kin = p.family ? products.filter((x) => x.family === p.family).sort((a, b) => parseFloat(a.variant) - parseFloat(b.variant) || a.variant.localeCompare(b.variant)) : []; const L = linkedProducts.get(p.slug)!; const cat = `/product-category/${p.type.slug}/`;
  const crumbs: [string, string][] = [['Shop', '/shop/'], ...(p.type.parent ? [[p.type.parent.name, `/product-category/${p.type.parent.slug}/`] as [string, string]] : []), [p.type.name, cat], [p.name, p.href]];
  return <div className="wrap"><Crumbs items={crumbs} />
    <article className="card pdp"><div>{p.off > 0 && <span className="off">−{p.off}%</span>}<Gallery main={p.images.map((i, k) => <Img card key={i.src} widths={[480, 828]} src={img(i.src)} alt={i.alt} width={720} height={720} sizes="(max-width:900px) 92vw, 600px" priority={k === 0} />)} thumbs={p.images.map((i) => <Img card key={i.src} widths={[96, 160]} src={img(i.src)} alt={i.alt} width={76} height={76} sizes="76px" />)} /></div>
      <div className="pdp-b"><h1>{p.name}</h1>{p.brand && <p className="by">Brand: <a href={`/brand/${p.brand.slug}/`}>{p.brand.name}</a></p>}<Price p={p} /><p className={p.inStock ? 'stock' : 'stock no'}>{p.inStock ? 'In stock' : 'Out of stock'}</p><p className="lead">{p.short}</p>
        <ul className="ticks">{(p.ownSpecs || !p.specs.length ? p.bullets : p.specs.map((x) => x.join(': '))).map((b) => { const [h, ...r] = b.split(': '); return <li key={b}><ShieldCheck size={17} aria-hidden /><span>{r.length ? <><b>{h}:</b> {r.join(': ')}</> : b}</span></li>; })}</ul>
        {kin.length > 1 && <nav className="chips kin" aria-label="Other options"><span>Options</span>{kin.map((x) => <a key={x.slug} href={x.href} aria-current={x.slug === p.slug ? 'page' : undefined}>{x.variant || x.name}</a>)}</nav>}
        <div className="two"><BuyNow item={line(p)} label={p.price ? 'Buy now' : 'Get a price'} /><AddButton item={line(p)} label="Add to cart" /></div>
        <a className="btn blue wide" href={wa(orderText(p))} target="_blank" rel="noopener"><WhatsApp /> Order on WhatsApp</a><a className="btn line wide" href={`tel:${SITE.tel}`}><Phone size={18} aria-hidden /> Call {SITE.phone}</a>
        <ul className="facts"><li><ClipboardCheck size={20} aria-hidden /><span><b>We check the match first</b>Send your site details and we confirm the model on your quote</span></li><li><Wrench size={20} aria-hidden /><span><b>Installation available</b>Priced separately on your quote</span></li><li><RotateCcw size={20} aria-hidden /><span><b>30-day returns</b>On unused items. <a href="/refund_returns/">See the policy</a></span></li></ul></div></article>
    <section className="card pad prose">{p.ownSpecs && <><h2>Specifications</h2><div className="scroll"><table className="spec"><tbody>{p.specs.map(([a, b]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td></tr>)}</tbody></table></div></>}<div dangerouslySetInnerHTML={{ __html: L.html }} />{p.more.map(([h, l]) => <div key={h}><h2>{h}</h2><ul>{l.map((x) => <li key={x}>{x}</li>)}</ul></div>)}{(p.warranty || p.delivery) && <div><h2>Delivery, returns and warranty</h2>{p.delivery && <p>{p.delivery} <a href="/refund_returns/">See the returns policy</a>.</p>}{p.warranty && <p>{p.warranty}</p>}</div>}{(p.files.length > 0 || p.video) && <div><h2>Downloads and video</h2><ul>{p.files.map(([n, u]) => <li key={n}><a href={u} target="_blank" rel="noopener">{p.name}: {n.toLowerCase()}</a></li>)}{p.video && <li><a href={p.video} target="_blank" rel="noopener">Watch the {p.name} video</a></li>}</ul></div>}<p className="morefrom">More from us: <a href={cat}>all {p.type.name.toLowerCase()}</a>{p.brand && <> · <a href={`/brand/${p.brand.slug}/`}>{p.brand.name} range</a></>}</p></section>
    <Sec title="Related products" more={[`More ${p.type.name}`, cat]}><Grid items={relatedFor(p)} /></Sec>
    <Sec title="Helpful guides" more={['All guides', '/news/']}><div className="guides">{relatedDocs(p.href).slice(0, 3).map((d) => <GuideCard key={d.slug} d={d} />)}</div></Sec>
    <Ld data={{ '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.short || cut(p.text, 300), ...(p.photo && { image: p.images.map((i) => new URL(img(i.src), SITE.url).href) }), sku: p.sku || String(p.id), ...(p.mpn && { mpn: p.mpn }), ...(p.gtin && { gtin: p.gtin }), ...(p.model && { model: p.model }), ...(p.ownSpecs && { additionalProperty: p.specs.map(([name, value]) => ({ '@type': 'PropertyValue', name, value })) }), category: [p.type.parent?.name, p.type.name].filter(Boolean).join(' > '), url: abs(p.href), ...(p.brand && { brand: { '@type': 'Brand', name: p.brand.name } }), ...(p.price > 0 && { offers: { '@type': 'Offer', url: abs(p.href), price: p.price, priceCurrency: 'KES', availability: `https://schema.org/${p.inStock ? 'InStock' : 'OutOfStock'}`, itemCondition: 'https://schema.org/NewCondition', seller: { '@id': SITE.url + '/#org' } } }) }} /></div>;
}
