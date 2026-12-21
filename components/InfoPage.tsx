import { BadgeCheck, Building2, CalendarDays, Clock, Eye, Mail, MapPin, Phone, ShieldCheck, Target, Wrench, Zap, Handshake, ListChecks, type LucideIcon } from 'lucide-react';
import { brands, products, type Doc } from '@/lib/catalog';
import { SERVICES } from '@/lib/taxonomy';
import { SITE, img, plain, wa } from '@/lib/site';
import { Img } from './Img';
import { WhatsApp } from './Icon';
import { Crumbs, Sec } from './Ui';

/**
 * About, Privacy and Returns. The words come from the dashboard (Pages, Policy pages); this file only designs them.
 * First paragraph = introduction. A second one with a date = the date label. A list before the first heading = the "At a glance" cards.
 * Every heading 2 starts a section. Numbered lists become steps, and sub-headings on the About page become cards.
 */
type Part = { id: string; title: string; html: string };
function split(html: string) {
  const at = html.search(/<h2/), top = at < 0 ? html : html.slice(0, at);
  const paras = [...top.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => plain(m[1]));
  const date = paras.find((p) => p.length < 60 && /\b20\d\d\b/.test(p)) ?? '';
  const glance = [...top.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) => { const b = m[1].match(/<strong>([\s\S]*?)<\/strong>([\s\S]*)/); return b ? [plain(b[1]).replace(/[.:]$/, ''), plain(b[2])] : [plain(m[1]), '']; });
  const parts: Part[] = at < 0 ? [] : html.slice(at).split(/(?=<h2)/).map((x, i) => { const m = x.match(/<h2([^>]*)>([\s\S]*?)<\/h2>([\s\S]*)/)!; return { id: m[1].match(/id="([^"]+)"/)?.[1] ?? `p${i}`, title: plain(m[2]), html: m[3] }; });
  return { intro: paras.filter((p) => p !== date).join(' '), date, glance, parts };
}
const Reach = () => <div className="reach"><a className="btn orange" href={wa('Hello Water Equation Solar, I have a question.')} target="_blank" rel="noopener"><WhatsApp /> WhatsApp us</a><a className="btn line" href={`tel:${SITE.tel}`}><Phone size={18} aria-hidden /> {SITE.phone}</a><a className="btn line" href={`mailto:${SITE.email}`}><Mail size={18} aria-hidden /> Email us</a></div>;

export function PolicyPage({ d, html }: { d: Doc; html: string }) {
  const { intro, date, glance, parts } = split(html), url = `/${d.slug}/`;
  return <div className="wrap info">
    <section className="ban ihero"><div><Crumbs items={[[d.title, url]]} /><h1>{d.title}</h1><p>{intro}</p>{date && <ul><li><CalendarDays size={15} aria-hidden /> {date}</li></ul>}</div><span className="iart" aria-hidden>{/privacy/.test(d.slug) ? <ShieldCheck size={150} strokeWidth={1.1} /> : <ListChecks size={150} strokeWidth={1.1} />}</span></section>
    {glance.length > 0 && <ul className="glance" aria-label="At a glance">{glance.map(([a, b]) => <li key={a}><BadgeCheck size={24} aria-hidden /><strong>{a}</strong><span>{b}</span></li>)}</ul>}
    <div className="pol"><aside><nav className="card pad" aria-label="On this page"><strong>On this page</strong><ol>{parts.map((p) => <li key={p.id}><a href={'#' + p.id}>{p.title}</a></li>)}</ol></nav></aside>
      <div className="card pol-b">{parts.map((p, i) => <section key={p.id} id={p.id} className={/\b(cannot|not)\b/i.test(p.title) ? 'no' : undefined}><h2><i aria-hidden>{i + 1}</i>{p.title}</h2><div className="rt" dangerouslySetInnerHTML={{ __html: p.html }} /></section>)}
        <section className="pol-c"><h2>Questions?</h2><p>Talk to us at {SITE.address}. We are open {SITE.hours}.</p><Reach /></section></div></div></div>;
}

const ICONS: LucideIcon[] = [Target, Handshake, BadgeCheck, Zap, Phone, Wrench];
const U = 'https://waterequationsolar.com/wp-content/uploads/2025/02/';
const SHOTS = [['468758132_491721107252720_7391773608249765842_n-768x1024.jpg', 'Borehole for residential plots'], ['470203438_500650009693163_8060572509415790373_n-768x1024.jpg', 'Borehole at a garden in Kilifi County'], ['480759872_549318851492945_7318624448884383423_n-819x1024.jpg', 'Solar installation on a farm']];
export function AboutPage({ d, html }: { d: Doc; html: string }) {
  const { intro, parts } = split(html), aim = parts.filter((p) => /mission|vision/i.test(p.title));

  const facts: [string, string][] = [[String(products.length), 'products in our shop'], [String(brands.length), 'brands'], [String(SERVICES.length), 'installation services'], ["30", "days to return unused items"]];
  let first = true;
  return <div className="wrap info">
    <section className="ban ihero ab"><div><Crumbs items={[[d.title, '/about/']]} /><h1>{d.title}</h1><p>{intro}</p><Reach /></div><div className="ab-i">{SHOTS.slice(0, 2).map(([f, a], i) => <Img key={f} widths={[320, 480]} src={img(U + f)} alt={a} width={300} height={380} sizes="(max-width:760px) 44vw, 260px" priority={i === 0} />)}</div></section>
    <dl className="facts card">{facts.map(([a, b]) => <div key={b}><dt>{b}</dt><dd>{a}</dd></div>)}</dl>
    {parts.map((p) => {
      if (aim.includes(p)) return p === aim[0] ? <section className="aims" key={p.id}>{aim.map((x, i) => <div key={x.id} id={x.id}>{i ? <Eye size={30} aria-hidden /> : <Target size={30} aria-hidden />}<h2>{x.title}</h2><div dangerouslySetInnerHTML={{ __html: x.html }} /></div>)}</section> : null;
      const cards = p.html.split(/(?=<h3)/).filter((x) => x.startsWith('<h3'));
      if (cards.length > 1) return <Sec key={p.id} title={p.title}><div className="whys">{cards.map((c, i) => { const m = c.match(/<h3[^>]*>([\s\S]*?)<\/h3>([\s\S]*)/)!, I = ICONS[i % ICONS.length]; return <article className="card pad" key={i}><span className="ibox big"><I size={23} aria-hidden /></span><h3>{plain(m[1])}</h3><div dangerouslySetInnerHTML={{ __html: m[2] }} /></article>; })}</div></Sec>;
      if (/^\s*<ol/.test(p.html)) return <Sec key={p.id} title={p.title}><div className="flow" dangerouslySetInnerHTML={{ __html: p.html }} /></Sec>;
      const lead = first; first = false;
      return <div key={p.id} className="stack"><section className="who card"><div className="rt"><h2>{p.title}</h2><div dangerouslySetInnerHTML={{ __html: p.html }} /></div>{lead && <Img widths={[480, 640]} src={img(U + SHOTS[2][0])} alt={SHOTS[2][1]} width={560} height={460} sizes="(max-width:900px) 92vw, 520px" />}</section>
        {lead && <Sec title="What we install" more={['All services', '/services/']}><div className="svcs">{SERVICES.map((s) => <a key={s.key} href={`/${s.slug}/`}><Img widths={[320, 480]} src={img(s.image)} alt={s.name} width={320} height={220} sizes="(max-width:600px) 92vw, 260px" /><strong>{s.name}</strong><p>{s.blurb}</p></a>)}</div></Sec>}</div>;
    })}
    <section className="visit card"><div className="pad"><h2>Visit or call us</h2><ul><li><MapPin size={20} aria-hidden /><span><b>Address</b>{SITE.address}</span></li><li><Clock size={20} aria-hidden /><span><b>Opening hours</b>{SITE.hours}</span></li><li><Phone size={20} aria-hidden /><span><b>Phone and WhatsApp</b><a href={`tel:${SITE.tel}`}>{SITE.phone}</a></span></li><li><Building2 size={20} aria-hidden /><span><b>Company</b>{SITE.legal}</span></li></ul><div className="reach"><a className="btn blue" href={SITE.map} target="_blank" rel="noopener">Get directions</a><a className="btn line" href="/projects/">See our projects</a></div></div><iframe title="Map to Water Equation & Solar System" src={SITE.mapEmbed} loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /></section></div>;
}
