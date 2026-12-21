'use client';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { ShoppingCart, Minus, Plus, Trash2, Check } from 'lucide-react';
import { ksh, wa, SITE } from '@/lib/site';
import { WhatsApp } from './Icon';

export type Line = { slug: string; name: string; price: number; image: string; qty: number };
const KEY = 'we-cart-v1', EMPTY: Line[] = [];
let lines: Line[] = EMPTY, loaded = false; const subs = new Set<() => void>();
const load = () => { if (loaded || typeof window === 'undefined') return; loaded = true; try { const v = JSON.parse(localStorage.getItem(KEY) ?? '[]'); if (Array.isArray(v)) lines = v; } catch {} };
const set = (l: Line[]) => { lines = l; try { localStorage.setItem(KEY, JSON.stringify(l)); } catch {} subs.forEach((f) => f()); };
const useCart = () => useSyncExternalStore((f) => { load(); subs.add(f); queueMicrotask(f); return () => subs.delete(f); }, () => lines, () => EMPTY);
const add = (p: Omit<Line, 'qty'>) => { load(); set(lines.some((l) => l.slug === p.slug) ? lines.map((l) => (l.slug === p.slug ? { ...l, qty: l.qty + 1 } : l)) : [...lines, { ...p, qty: 1 }]); };

export function CartLink() {
  const n = useCart().reduce((s, l) => s + l.qty, 0);
  return <a className="hd-act" href="/cart/" aria-label={`Cart, ${n} items`}><span className="hd-ic amber"><ShoppingCart size={22} strokeWidth={1.7} aria-hidden /></span><span className="hd-tx"><small>Cart</small><strong>{n} {n === 1 ? 'item' : 'items'}</strong></span></a>;
}
export function AddButton({ item, label }: { item: Omit<Line, 'qty'>; label?: string }) {
  const [ok, setOk] = useState(false);
  useEffect(() => { if (ok) { const t = setTimeout(() => setOk(false), 1600); return () => clearTimeout(t); } }, [ok]);
  return <button type="button" className={label ? 'btn amber' : 'round amber'} aria-label={`Add ${item.name} to cart`} onClick={() => { add(item); setOk(true); }}>{ok ? <Check size={18} aria-hidden /> : <ShoppingCart size={18} aria-hidden />}{label && <span aria-live="polite">{ok ? 'Added' : label}</span>}</button>;
}
export function BuyNow({ item, className = 'btn orange', label = 'Buy now' }: { item: Omit<Line, 'qty'>; className?: string; label?: string }) {
  return <button type="button" className={className} aria-label={`${label}: ${item.name}`} onClick={() => { load(); if (!lines.some((l) => l.slug === item.slug)) add(item); location.href = '/cart/'; }}>{label}</button>;
}
export function CartPage() {
  const l = useCart(); const [name, setName] = useState(''); const [place, setPlace] = useState('');
  const qty = (s: string, q: number) => set(q < 1 ? l.filter((x) => x.slug !== s) : l.map((x) => (x.slug === s ? { ...x, qty: q } : x)));
  const total = l.reduce((s, x) => s + x.price * x.qty, 0), ask = l.some((x) => !x.price);
  if (!l.length) return <div className="card pad"><p>Your cart is empty.</p><p><a className="btn blue" href="/shop/">Browse products</a></p></div>;
  const text = ['Hello Water Equation Solar, I would like to order:', ...l.map((x) => `- ${x.qty} x ${x.name}${x.price ? ` (${ksh(x.price)} each)` : ' (price please)'}`), total ? `Total: ${ksh(total)}${ask ? ' plus items to be priced' : ''}` : '', name && `Name: ${name}`, place && `Deliver to: ${place}`].filter(Boolean).join('\n');
  return <div className="cart">
    <ul className="card">{l.map((x) => <li key={x.slug}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={x.image} alt="" width={76} height={76} />
      <div><a href={`/product/${x.slug}/`}>{x.name}</a><p>{x.price ? ksh(x.price) : 'Price on request'}</p></div>
      <div className="qty"><button type="button" aria-label={`One less ${x.name}`} onClick={() => qty(x.slug, x.qty - 1)}><Minus size={15} /></button><span>{x.qty}</span><button type="button" aria-label={`One more ${x.name}`} onClick={() => qty(x.slug, x.qty + 1)}><Plus size={15} /></button></div>
      <button type="button" className="del" aria-label={`Remove ${x.name}`} onClick={() => qty(x.slug, 0)}><Trash2 size={17} /></button></li>)}</ul>
    <aside className="card pad"><h2>Order summary</h2>
      <p className="sum"><span>Total</span><strong>{ksh(total)}</strong></p>{ask && <p className="muted">Some items are priced on request. We will confirm them when you send the order.</p>}
      <label>Your name<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
      <label>Delivery town or county<input value={place} onChange={(e) => setPlace(e.target.value)} autoComplete="address-level2" /></label>
      <a className="btn blue wide" href={wa(text)} target="_blank" rel="noopener"><WhatsApp /> Send order on WhatsApp</a>
      <a className="btn line wide" href={`tel:${SITE.tel}`}>Call {SITE.phone}</a>
      <p className="muted">We confirm stock, delivery cost and payment with you before anything is charged.</p></aside></div>;
}
