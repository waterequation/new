import type { Metadata } from 'next';
import { Img } from '@/components/Img';
import { counties, docs } from '@/lib/catalog';
import { SERVICES } from '@/lib/taxonomy';
import { img } from '@/lib/site';
import { Crumbs, HelpBand, Sec } from '@/components/Ui';
export const metadata: Metadata = { title: 'Water & Solar Installation Services in Kenya', description: 'Borehole pump, solar panel, water purification, irrigation and steel tank installation in Nairobi, Kiambu, Machakos, Kajiado, Narok, Meru, Embu, Laikipia and Kirinyaga.', alternates: { canonical: '/services/' } };
const STEPS = [['Consultation', 'We listen to your needs and discuss your water or energy challenges.'], ['Site assessment', 'We look at the site, water requirements, power supply and installation conditions.'], ['Design and quotation', 'We recommend equipment and give you a clear quotation.'], ['Planning', 'After approval we organise equipment, materials and a schedule.'], ['Installation', 'Technicians install and configure the system to the agreed specification.'], ['Testing and support', 'We test, show you how it works and support you after handover.']];
export default function Page() {
  const other = docs.filter((d) => d.type === 'page' && !d.service && !['about', 'privacy-policy', 'refund_returns'].includes(d.slug));
  return <div className="wrap"><Crumbs items={[['Services', '/services/']]} /><h1 className="h1">Installation services</h1><p className="sub">From steel tanks to solar pumping, we supply the equipment and do the work.</p>
    <div className="slist">{SERVICES.map((s) => <section className="card" key={s.key}><Img widths={[480, 640]} src={img(s.image)} alt={s.name} width={360} height={280} sizes="(max-width:700px) 92vw, 340px" /><div><h2><a href={`/${s.slug}/`}>{s.name}</a></h2><p>{s.blurb}</p><div className="chips">{counties(s.key).map((c) => <a key={c.href} href={c.href}>{c.county}</a>)}</div></div></section>)}</div>
    <Sec title="How we work" more={['See our projects', '/projects/']}><ol className="steps">{STEPS.map(([a, b]) => <li key={a} className="card pad"><strong>{a}</strong><p>{b}</p></li>)}</ol></Sec><Sec title="More solutions"><ul className="glist card pad">{other.map((d) => <li key={d.slug}><a href={`/${d.slug}/`}>{d.title}</a></li>)}</ul></Sec><HelpBand /></div>;
}
