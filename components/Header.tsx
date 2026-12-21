import { Img } from './Img';
import { ChevronDown, ChevronRight, House, LayoutGrid, ShoppingCart, MapPin, Phone, Search, Truck, FileText, BadgePercent, UserRound, Flame, Package, BadgeCheck, BookOpen, Building2, HardHat } from 'lucide-react';
import { CATEGORIES, counties, deals, inCat, stocked, stockedKids, topBrands, topPick } from '@/lib/catalog';
import { SERVICES, type Cat } from '@/lib/taxonomy';
import { SITE, img, ksh, wa } from '@/lib/site';
import { CartLink } from './Cart';
import { Burger, Drawer, Explore } from './Client';
import { Icon, WhatsApp } from './Icon';

/** Lucide icons, drawn heavier for the phone bottom menu. */
const BOLD = { size: 24, strokeWidth: 2.75, 'aria-hidden': true } as const;
const url = (c: { slug: string }) => `/product-category/${c.slug}/`;
const n = (x: number) => `${x} product${x === 1 ? '' : 's'}`;

function Mega({ c }: { c: Cat }) {
  const kids = stockedKids(c), pick = topPick(c.slug), tb = topBrands(c.slug).slice(0, 6), count = inCat(c.slug).length;
  return <div className="mega"><div className="mega-l"><div className="mega-h"><span className="ibox big"><Icon name={c.icon} size={24} /></span><div><strong>{c.name}</strong><small>{n(count)}{kids.length > 0 && ` · ${kids.length} types`}</small></div><a className="pill dark" href={url(c)}>Shop all {c.name.toLowerCase()} <ChevronRight size={15} aria-hidden /></a></div>
    {kids.length ? <ul className="mega-k">{kids.map((k) => <li key={k.slug}><a href={url(k)}><span className="ibox"><Icon name={k.icon} size={18} /></span><span><b>{k.name}</b><small>{n(inCat(k.slug).length)}</small></span></a></li>)}</ul>
      : <ul className="mega-k">{inCat(c.slug).slice(0, 6).map((p) => <li key={p.slug}><a href={p.href}><span className="ibox"><Icon name={c.icon} size={18} /></span><span><b>{p.name}</b><small>{p.price ? ksh(p.price) : 'Ask for price'}</small></span></a></li>)}</ul>}</div>
    {tb.length > 0 && <div className="mega-b"><p>Top brands</p><ul>{tb.map((b) => <li key={b.slug}><a href={`/brand/${b.slug}/`}>{b.name}<span>{b.count}</span></a></li>)}</ul><a className="all" href="/brand/">All brands →</a></div>}
    {pick && <div className="mega-p"><span className="tag">Top pick</span><a href={pick.href} className="mega-pi">{pick.off > 0 && <span className="off">−{pick.off}%</span>}<Img card widths={[320]} src={img(pick.images[0].src)} alt={pick.name} width={220} height={160} sizes="220px" /></a><a className="mega-pn" href={pick.href}>{pick.name}</a><p><strong>{ksh(pick.price)}</strong>{pick.was > 0 && <del>{ksh(pick.was)}</del>}</p></div>}
  </div>;
}
function ServicesMega() {
  return <div className="mega svc">{SERVICES.map((s) => <div key={s.key}><a className="svc-h" href={`/${s.slug}/`}><span className="ibox"><Icon name={s.icon} size={18} /></span>{s.name}</a><ul>{counties(s.key).map((c) => <li key={c.href}><a href={c.href}>{c.county}</a></li>)}</ul></div>)}</div>;
}
function DealsMega() {
  const best = deals[0], tiles: [typeof Flame, string, string, string][] = [[Flame, 'All deals', `${deals.length} products below their usual price`, '/deals/'], [Package, 'New arrivals', 'Latest stock in the shop', '/new-arrivals/'], [BadgeCheck, 'Shop by brand', 'Grundfos, Veichi, Jinko, SRNE…', '/brand/'], [LayoutGrid, 'All categories', 'Pumps, solar, batteries and more', '/product-category/']];
  return <div className="mega dealm"><ul>{tiles.map(([I, a, b, h]) => <li key={h}><a href={h}><span className="ibox big"><I size={23} strokeWidth={2} aria-hidden /></span><span><b>{a}</b><small>{b}</small></span></a></li>)}</ul>
    {best && <div className="mega-p"><span className="tag">Biggest saving</span><a href={best.href} className="mega-pi"><span className="off">−{best.off}%</span><Img card widths={[320]} src={img(best.images[0].src)} alt={best.name} width={220} height={160} sizes="220px" /></a><a className="mega-pn" href={best.href}>{best.name}</a><p><strong>{ksh(best.price)}</strong><del>{ksh(best.was)}</del></p><a className="btn amber wide" href="/deals/">See all deals <ChevronRight size={16} aria-hidden /></a></div>}</div>;
}
/** Everything that does not fit in the bar, so the bar never runs off the screen however many categories are switched on. */
function MoreMega({ cats }: { cats: Cat[] }) {
  const links: [typeof Flame, string, string][] = [[HardHat, 'Our projects', '/projects/'], [Building2, 'About us', '/about/'], [BookOpen, 'Guides and news', '/news/'], [Package, 'New arrivals', '/new-arrivals/'], [BadgeCheck, 'Shop by brand', '/brand/'], [Phone, 'Contact us', '/contact/']];
  return <div className="mega morem"><div>{cats.length > 0 && <><p className="more-t">More categories</p><ul className="mega-k">{cats.map((c) => <li key={c.slug}><a href={url(c)}><span className="ibox big"><Icon name={c.icon} size={22} /></span><span><b>{c.name}</b><small>{inCat(c.slug).length ? n(inCat(c.slug).length) : 'Made to order'}</small></span></a></li>)}</ul></>}</div>
    <div className="mega-b"><p>Company</p><ul>{links.map(([I, t, h]) => <li key={h}><a href={h}><I size={17} aria-hidden />{t}</a></li>)}</ul></div>
    <div className="mega-p"><span className="tag">Need help choosing?</span><p className="more-p">Tell us your borehole depth, water use or power bill. We recommend a system and send a price.</p><a className="btn amber wide" href={wa('Hello Water Equation Solar, please help me choose the right system.')} target="_blank" rel="noopener"><WhatsApp size={18} /> WhatsApp us</a></div></div>;
}
const BAR = 5;
export default function Header() {
  const on = CATEGORIES.filter((c) => c.nav !== false), nav = on.filter((c) => inCat(c.slug).length).slice(0, BAR), rest = on.filter((c) => !nav.includes(c));
  return <header>
    <div className="top"><div className="wrap"><span><Truck size={15} aria-hidden /> Supply and installation across Kenya</span><nav aria-label="Help"><a href="/news/">Guides</a><a href="/contact/">Contact us</a><a href="/refund_returns/">Returns</a></nav></div></div>
    <div className="bar wrap">
      <Burger />
      <a href="/" className="logo"><img src="/logo.webp" alt="Water Equation & Solar System home" width={227} height={78} /></a>
      <form className="sform" role="search" action="/search/"><label className="sr" htmlFor="hc">Category</label><select id="hc" name="category" defaultValue=""><option value="">All categories</option>{stocked.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select><label className="sr" htmlFor="hq">Search products</label><input id="hq" name="q" type="search" placeholder="Search pumps, solar panels, inverters…" required /><button type="submit" aria-label="Search"><Search size={18} aria-hidden /><span>Search</span></button></form>
      <div className="acts"><a className="hd-act wa" href={wa('Hello Water Equation Solar, I would like to make an enquiry.')} target="_blank" rel="noopener"><span className="hd-ic"><WhatsApp size={22} /></span><span className="hd-tx"><small>Call / WhatsApp</small><strong>{SITE.phone}</strong></span></a>
        <a className="hd-act q" href="/contact/"><span className="hd-ic amber"><FileText size={21} strokeWidth={1.7} aria-hidden /></span><span className="hd-tx"><small>Installation</small><strong>Get a quote</strong></span></a><a className="hd-act acc" href="/account/" aria-label="My account"><span className="hd-ic amber"><UserRound size={22} strokeWidth={2.2} aria-hidden /></span><span className="hd-tx"><small>Hello,</small><strong data-user>Sign in</strong></span></a><CartLink /></div>
    </div>
    <div className="nav"><div className="wrap"><Explore><ul>{CATEGORIES.map((c) => <li key={c.slug}><a href={url(c)}><Icon name={c.icon} /><span>{c.name}</span>{stockedKids(c).length > 0 && <ChevronRight size={15} aria-hidden />}</a>{stockedKids(c).length > 0 && <ul>{stockedKids(c).map((k) => <li key={k.slug}><a href={url(k)}>{k.name}</a></li>)}</ul>}</li>)}</ul><a className="all" href="/product-category/">View all categories →</a></Explore>
      <nav aria-label="Main navigation"><ul>{nav.map((c) => <li key={c.slug}><a href={url(c)}>{c.short ?? c.name}<ChevronDown size={14} aria-hidden /></a><Mega c={c} /></li>)}<li><a href="/services/">Services<ChevronDown size={14} aria-hidden /></a><ServicesMega /></li><li><a href="/product-category/">More<ChevronDown size={14} aria-hidden /></a><MoreMega cats={rest} /></li><li className="deal"><a href="/deals/"><BadgePercent size={17} aria-hidden />Deals<ChevronDown size={14} aria-hidden /></a><DealsMega /></li></ul></nav></div></div>
  </header>;
}
/** Phone menu drawer and bottom bar. */
export function MobileNav() {
  return <><Drawer><nav aria-label="Mobile"><div className="dr-q"><a href="/deals/">Deals</a><a href="/new-arrivals/">New arrivals</a><a href="/brand/">Brands</a><a href="/news/">Guides</a><a href="/account/">My account</a></div><p>Shop by category</p>{CATEGORIES.map((c) => stockedKids(c).length ? <details key={c.slug}><summary><Icon name={c.icon} />{c.name}<ChevronDown size={16} aria-hidden /></summary><a href={url(c)}>All {c.name.toLowerCase()} <small>{inCat(c.slug).length}</small></a>{stockedKids(c).map((k) => <a key={k.slug} href={url(k)}>{k.name} <small>{inCat(k.slug).length}</small></a>)}</details> : <a className="dr-l" key={c.slug} href={url(c)}><Icon name={c.icon} />{c.name}</a>)}<p>Services</p>{SERVICES.map((s) => <a className="dr-l" key={s.key} href={`/${s.slug}/`}><Icon name={s.icon} />{s.name}</a>)}<a className="btn blue wide" href={`tel:${SITE.tel}`}>Call {SITE.phone}</a></nav></Drawer>
    <nav className="tabbar" aria-label="Quick navigation"><a href="/"><House {...BOLD} />Home</a><button type="button" data-menu aria-expanded="false" aria-controls="drawer"><LayoutGrid {...BOLD} />Categories</button><a href="/deals/"><BadgePercent {...BOLD} />Deals</a><a href="/cart/"><span><ShoppingCart {...BOLD} /><i className="badge" data-count hidden>0</i></span>Cart</a><a href={wa('Hello Water Equation Solar, I would like to make an enquiry.')} target="_blank" rel="noopener"><WhatsApp size={24} weight={2.5} />WhatsApp</a></nav></>;
}
export function Footer() {
  return <footer><div className="ft-top"><h2>Get a price today</h2><p>Send your site details on WhatsApp and our team will reply with a recommendation and quote.</p><a href={wa('Hello Water Equation Solar, I would like a quote.')} target="_blank" rel="noopener"><span><WhatsApp size={18} /> Message us on WhatsApp</span><b>Get a quote</b></a></div>
    <svg className="ft-w" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden><path d="M0 40C240 0 420 90 720 50S1200 10 1440 46V90H0Z" /></svg>
    <div className="ft"><div className="wrap ft-g"><div><a href="/" className="ft-logo"><img src="/logo.webp" alt="Water Equation & Solar System home" width={204} height={70} loading="lazy" /></a><p>Water pumps, solar systems, tanks, irrigation and water treatment, supplied and installed for homes, farms, businesses and institutions in Kenya.</p><div className="soc">{([['whatsapp', 'WhatsApp', wa('Hello')], ['facebook', 'Facebook', SITE.facebook], ['youtube', 'YouTube', SITE.youtube], ['tiktok', 'TikTok', SITE.tiktok]] as const).filter((x) => x[2]).map(([k, n, h]) => <a key={k} href={h} target="_blank" rel="noopener" aria-label={n}><img src={`/icons/${k}.svg`} alt="" width={22} height={22} loading="lazy" /></a>)}<a className="alt" href={`tel:${SITE.tel}`} aria-label="Call us"><Phone size={19} strokeWidth={2.5} /></a><a className="alt" href={SITE.map} target="_blank" rel="noopener" aria-label="Find us on Google Maps"><MapPin size={19} strokeWidth={2.5} /></a></div></div>
      <div><h2>Shop</h2><ul>{stocked.slice(0, 6).map((c) => <li key={c.slug}><a href={url(c)}>{c.name}</a></li>)}<li><a href="/product-category/">All categories</a></li></ul></div>
      <div><h2>Services</h2><ul>{SERVICES.map((s) => <li key={s.key}><a href={`/${s.slug}/`}>{s.name}</a></li>)}<li><a href="/projects/">Our projects</a></li></ul></div>
      <div><h2>Quick links</h2><ul>{deals.length > 0 && <li><a href="/deals/">Deals</a></li>}<li><a href="/new-arrivals/">New arrivals</a></li><li><a href="/brand/">Shop by brand</a></li><li><a href="/about/">About us</a></li><li><a href="/news/">Guides and news</a></li><li><a href="/refund_returns/">Returns and refunds</a></li><li><a href="/account/">My account</a></li></ul></div>
      <div><h2>Contact information</h2><address><a href={SITE.map} target="_blank" rel="noopener">{SITE.address}</a><a href={`tel:${SITE.tel}`}>Call: {SITE.phone}</a><a href={wa('Hello')} target="_blank" rel="noopener">WhatsApp: {SITE.phone}</a><a href={`mailto:${SITE.email}`}>{SITE.email}</a><span>{SITE.hours}</span></address></div></div>
      <div className="ft-b"><p>© 2026 {SITE.legal} · <a href="/privacy-policy/">Privacy</a> · <a href="/refund_returns/">Returns</a> · <a href="/sitemap.xml">Sitemap</a></p></div></div></footer>;
}
