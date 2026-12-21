import { Fragment, type CSSProperties, type ReactNode } from 'react';
import type { Metadata } from 'next';
import { ClipboardCheck, FileText, RotateCcw, ShieldCheck, Wrench } from 'lucide-react';
import settings from '@/data/settings.json';
import { CATEGORIES, bestsellers, brands, deals, docBySlug, featured, inCat, newest, photoFirst, posts, stocked, type Product } from '@/lib/catalog';
import { heroSlides } from '@/lib/hero';
import { SERVICES } from '@/lib/taxonomy';
import { SITE, img, ksh, wa } from '@/lib/site';
import { Grid, GuideCard, HelpBand, ProductCard, Sec, orderText } from '@/components/Ui';
import { Hero, Tabs } from '@/components/Client';
import { Icon, WhatsApp } from '@/components/Icon';
import { Img } from '@/components/Img';

export const metadata: Metadata = { alternates: { canonical: '/' }, description: 'Buy water pumps, solar panels, inverters, batteries and water heaters in Nairobi, with installation across Kenya. Compare prices in KSh and get a quote on WhatsApp.' };
const JOBS: [string, string, string, string][] = [
  ['Equip a borehole', 'Pump, motor, pipes and cable', 'pump', '/product-category/submersible-borehole-pumps/'], ['Pump water with solar', 'Solar pumps and pump inverters', 'solarpump', '/product-category/solar-water-pump/'],
  ['Power a home', 'Panels, hybrid inverter, battery', 'panel', '/solar-panels-installation-in-kenya/'], ['Keep the lights on', 'Backup systems and batteries', 'battery', '/product-category/solar-batteries/'],
  ['Heat water', 'Solar water heaters', 'heater', '/product-category/solar-water-heater/'], ['Irrigate a farm', 'Drip, sprinklers and pumps', 'drop', '/irrigation-equipment-installation-in-kenya/'],
  ['Store water', 'Steel tanks and towers', 'tank', '/fabricated-steel-water-tank-installation-in-kenya/'], ['Clean your water', 'Testing and purification', 'filter', '/water-purification-systems-installation-in-kenya/']];
const Rail = ({ items, eager = 0 }: { items: Product[]; eager?: number }) => <>{items.map((p, i) => <ProductCard key={p.slug} p={p} eager={i < eager} />)}</>;

export default function Home() {
  const intro = docBySlug.get('about');
  /** Order and visibility come from the dashboard, Homepage sections. */
  const parts: Record<string, ReactNode> = {
    'trust': <section className="trust" aria-label="Why buy from us">{([[ClipboardCheck, 'Site assessment', 'We check your site before we recommend'], [Wrench, 'Installation team', 'Fitted, tested and handed over'], [RotateCcw, '30-day returns', 'On unused items in original packaging'], [FileText, 'Written quotes', 'Clear prices before any work starts']] as const).map(([I, a, b]) => <div key={a}><span className="ibox big"><I size={22} strokeWidth={1.7} aria-hidden /></span><p><strong>{a}</strong>{b}</p></div>)}</section>,
    'popular': <Tabs title="Popular products" more={{ href: '/shop/', label: 'View all' }} tabs={[...(featured.length ? [{ label: 'Featured', body: <Rail items={featured} eager={5} /> }] : []), ...(bestsellers.length ? [{ label: 'Best sellers', body: <Rail items={bestsellers.slice(0, 12)} /> }] : []), { label: 'On offer', body: <Rail items={deals.slice(0, 10)} />, href: '/deals/' }, { label: 'New arrivals', body: <Rail items={newest.slice(0, 10)} />, href: '/new-arrivals/' }]} />,
    'by-category': <Tabs title="Shop by category" more={{ href: '/product-category/', label: 'View all' }} tabs={stocked.slice(0, 6).map((c) => ({ label: c.short ?? c.name, href: `/product-category/${c.slug}/`, body: <Rail items={inCat(c.slug).filter((p) => p.price).reverse().sort(photoFirst).slice(0, 10)} /> }))} />,
    'by-job': <Sec title="Shop by job" more={['All services', '/services/']}><div className="jobs card">{JOBS.map(([a, b, i, h], k) => <a key={a} href={h}><span className={k % 3 ? 'ibox big' : 'ibox big fill'}><Icon name={i} size={24} /></span><strong>{a}</strong><small>{b}</small></a>)}</div></Sec>,
    'deals': deals.length > 3 && <Sec title="Today's deals" more={['View all', '/deals/']}><Grid items={deals.slice(0, 8)} /></Sec>,
    'categories': <Sec title="Browse categories" more={['All categories', '/product-category/']}><div className="cats">{CATEGORIES.map((c) => <a key={c.slug} href={`/product-category/${c.slug}/`}><span className="ibox big"><Icon name={c.icon} size={24} /></span>{c.name}</a>)}</div></Sec>,
    'services': <Sec title="Installation services" more={['All services', '/services/']}><div className="svcs">{SERVICES.map((s) => <a key={s.key} href={`/${s.slug}/`}><Img widths={[320, 480]} src={img(s.image)} alt={s.name} width={320} height={220} sizes="(max-width:600px) 92vw, 260px" /><strong>{s.name}</strong><p>{s.blurb}</p></a>)}</div></Sec>,
    'help': <HelpBand />,
    'brands': <Sec title="Shop by brand" more={['All brands', '/brand/']}><div className="chips">{brands.map((b) => <a key={b.slug} href={`/brand/${b.slug}/`}>{b.name}<span>{b.count}</span></a>)}</div></Sec>,
    'guides': <Sec title="Guides for buyers and farmers" more={['All guides', '/news/']}><div className="guides">{posts.slice(0, 6).map((d) => <GuideCard key={d.slug} d={d} />)}</div></Sec>,
  };
  return <div className="wrap">
    <div className="herobox"><Hero slides={heroSlides.map(({ p, title, facts, image, focus }, i) => <div key={p.slug} className="sl"><div className="sl-i" style={{ '--at': focus } as CSSProperties}><Img src={img(image.src)} alt={p.name} width={828} height={828} widths={[480, 828]} sizes="(max-width:760px) 94vw, (max-width:1140px) 62vw, 560px" priority={i === 0} later={i > 0} /></div>
        <div className="sl-t"><span className="tag">{p.type.name}</span><h2>{title[0]} <em>{title[1]}</em></h2><ul>{facts.map((f) => <li key={f}><ShieldCheck size={17} aria-hidden />{f}</li>)}</ul><p className="sl-p">{p.price ? ksh(p.price) : 'Ask for price'}{p.was > 0 && <del>{ksh(p.was)}</del>}</p><div><a className="btn orange" href={wa(orderText(p))} target="_blank" rel="noopener">Order on WhatsApp →</a><a className="ul" href={p.href}>View details</a></div></div></div>)} />
      <div className="tiles"><a className="tile a" href="/services/"><span className="tag">Installation</span><strong>We install what we sell</strong><p>Borehole pumps, solar, tanks, irrigation and water treatment, from site assessment to handover.</p><b>See our services →</b><Icon name="solarpump" size={92} /></a>
        <a className="tile b" href={wa('Hello Water Equation Solar, I would like a quote.')} target="_blank" rel="noopener"><span className="tag">Need a quote?</span><strong>Order on WhatsApp</strong><p>Send your site details and get a recommendation and a price.</p><b>{SITE.phone} →</b><WhatsApp size={92} /></a></div></div>
    <section className="card pad intro"><h1>Water pumps, solar systems and installation in Kenya</h1><p><strong>{SITE.legal}</strong> supplies and installs <a href="/product-category/water-pumps/">water pumps</a>, <a href="/product-category/solar-panels/">solar panels</a>, <a href="/product-category/solar-inverters/">inverters</a>, <a href="/product-category/solar-batteries/">batteries</a> and <a href="/product-category/solar-water-heater/">solar water heaters</a> from {SITE.address}. We also build steel tanks, set up irrigation and treat water for homes, farms, businesses and institutions. {intro && <a href="/about/">More about us</a>}</p></section>
    {(settings.home.sections as { key: string; on: boolean }[]).filter((x) => x.on).map((x) => <Fragment key={x.key}>{parts[x.key]}</Fragment>)}
  </div>;
}
