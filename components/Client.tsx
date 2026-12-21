'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, LayoutGrid, ChevronDown, Menu, X, Search as SearchIcon } from 'lucide-react';

/** Opens and closes a panel that is already in the HTML, so crawlers see every link. */
export function Explore({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false); const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) return; const c = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false); const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false); document.addEventListener('click', c); document.addEventListener('keydown', k); return () => { document.removeEventListener('click', c); document.removeEventListener('keydown', k); }; }, [open]);
  return <div className="explore" ref={ref} data-open={open}><button type="button" aria-expanded={open} aria-controls="explore-panel" onClick={() => setOpen(!open)}><LayoutGrid size={19} aria-hidden />Explore All Categories<ChevronDown size={17} aria-hidden /></button><div id="explore-panel" className="explore-panel">{children}</div></div>;
}
export function Drawer({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false); document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, [open]);
  return <><button type="button" className="burger" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}><Menu size={26} /></button>
    <div className="scrim" data-open={open} onClick={() => setOpen(false)} /><div className="drawer" data-open={open} inert={!open}><button type="button" className="close" aria-label="Close menu" onClick={() => setOpen(false)}><X size={24} /></button>{children}</div></>;
}
export function Hero({ slides }: { slides: ReactNode[] }) {
  const [i, setI] = useState(0); const [stop, setStop] = useState(false); const n = slides.length;
  useEffect(() => { if (stop || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const t = setInterval(() => setI((x) => (x + 1) % n), 6500); return () => clearInterval(t); }, [stop, n]);
  const go = (k: number) => { setStop(true); setI((k + n) % n); };
  return <section className="hero" aria-label="Offers" onMouseEnter={() => setStop(true)} onFocus={() => setStop(true)}>{slides.map((s, k) => <div key={k} className="slide" data-on={k === i} inert={k !== i}>{s}</div>)}
    <button type="button" className="arr l" aria-label="Previous offer" onClick={() => go(i - 1)}><ChevronLeft size={20} /></button><button type="button" className="arr r" aria-label="Next offer" onClick={() => go(i + 1)}><ChevronRight size={20} /></button>
    <div className="dots">{slides.map((_, k) => <button type="button" key={k} aria-label={`Offer ${k + 1}`} aria-current={k === i} onClick={() => go(k)} />)}</div></section>;
}
export function Tabs({ title, tabs, more }: { title: string; tabs: { label: string; body: ReactNode; href?: string }[]; more: { href: string; label: string } }) {
  const [i, setI] = useState(0); const box = useRef<HTMLDivElement>(null);
  const move = (d: number) => { const e = box.current?.querySelector<HTMLElement>('[data-on=true] .rail'); e?.scrollBy({ left: d * e.clientWidth * 0.8, behavior: 'smooth' }); };
  return <section className="sec"><div className="sec-h"><h2>{title}</h2><div className="tabs" role="tablist" aria-label={title}>{tabs.map((t, k) => <button key={t.label} type="button" role="tab" aria-selected={k === i} onClick={() => setI(k)}>{t.label}</button>)}</div><a className="more" href={tabs[i].href ?? more.href}>{more.label} →</a></div>
    <div className="railbox" ref={box}><button type="button" className="arr l" aria-label="Scroll left" onClick={() => move(-1)}><ChevronLeft size={20} /></button>{tabs.map((t, k) => <div key={t.label} role="tabpanel" data-on={k === i} hidden={k !== i}><div className="rail">{t.body}</div></div>)}<button type="button" className="arr r" aria-label="Scroll right" onClick={() => move(1)}><ChevronRight size={20} /></button></div></section>;
}
export function Gallery({ main, thumbs }: { main: ReactNode[]; thumbs: ReactNode[] }) {
  const [i, setI] = useState(0);
  return <div className="gal"><div className="gal-m">{main.map((m, k) => <div key={k} hidden={k !== i}>{m}</div>)}</div>{thumbs.length > 1 && <div className="gal-t">{thumbs.map((t, k) => <button type="button" key={k} aria-label={`Photo ${k + 1}`} aria-current={k === i} onClick={() => setI(k)}>{t}</button>)}</div>}</div>;
}
type Hit = { n: string; u: string; k: string; c: string; p: string };
export function SearchPage({ cats }: { cats: { slug: string; name: string }[] }) {
  const [q, setQ] = useState(''); const [c, setC] = useState(''); const [all, setAll] = useState<Hit[] | null>(null); const [bad, setBad] = useState(false);
  useEffect(() => { const s = new URLSearchParams(location.search); setQ(s.get('q') ?? ''); setC(s.get('category') ?? ''); fetch('/search-index.json').then((r) => { if (!r.ok) throw 0; return r.json(); }).then(setAll).catch(() => setBad(true)); }, []);
  const w = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = (all ?? []).filter((h) => (!c || h.c.split(' ').includes(c)) && (w.length || c) && w.every((x) => h.n.toLowerCase().includes(x.replace(/s$/, '')))).slice(0, 60);
  return <><form className="sform" role="search" onSubmit={(e) => { e.preventDefault(); history.replaceState(null, '', `/search/?q=${encodeURIComponent(q)}${c ? `&category=${c}` : ''}`); }}><label className="sr" htmlFor="sc">Category</label><select id="sc" value={c} onChange={(e) => setC(e.target.value)}><option value="">All categories</option>{cats.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}</select><label className="sr" htmlFor="sq">Search</label><input id="sq" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search pumps, panels, inverters…" /><button type="submit"><SearchIcon size={18} aria-hidden />Search</button></form>
    <p className="muted" aria-live="polite">{bad ? 'Search could not load. Refresh the page to try again.' : !all ? 'Loading…' : w.length || c ? `${hits.length} result${hits.length === 1 ? '' : 's'}` : 'Type what you are looking for.'}</p>
    <ul className="hits">{hits.map((h) => <li key={h.u}><a href={h.u}><span>{h.k}</span><strong>{h.n}</strong><em>{h.p}</em></a></li>)}</ul></>;
}
export function QuoteForm({ wa, services }: { wa: string; services: string[] }) {
  const [f, setF] = useState({ name: '', need: services[0], place: '', msg: '' }); const on = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const text = `Hello Water Equation Solar, I would like a quote.\nName: ${f.name}\nService: ${f.need}\nLocation: ${f.place}\nDetails: ${f.msg}`;
  return <form className="quote" onSubmit={(e) => { e.preventDefault(); window.open(`https://wa.me/${wa}?text=${encodeURIComponent(text)}`, '_blank', 'noopener'); }}>
    <label>Your name<input required value={f.name} onChange={on('name')} autoComplete="name" /></label><label>What do you need?<select value={f.need} onChange={on('need')}>{services.map((s) => <option key={s}>{s}</option>)}</select></label>
    <label>Town or county<input required value={f.place} onChange={on('place')} autoComplete="address-level2" /></label><label>Details<textarea rows={4} value={f.msg} onChange={on('msg')} placeholder="Borehole depth, daily water need, roof size, appliances…" /></label><button className="btn orange" type="submit">Send on WhatsApp</button></form>;
}
