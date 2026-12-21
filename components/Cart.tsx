import { ShoppingCart } from 'lucide-react';
/** Buttons are plain HTML. public/site.js reads data-item and does the work. */
export type Item = { slug: string; name: string; price: number; image: string };
export function CartLink() { return <a className="hd-act" href="/cart/" aria-label="Cart"><span className="hd-ic amber"><ShoppingCart size={22} strokeWidth={1.7} aria-hidden /><i className="badge" data-count hidden>0</i></span><span className="hd-tx"><small>Cart</small><strong data-count-text>0 items</strong></span></a>; }
export function AddButton({ item, label }: { item: Item; label?: string }) { return <button type="button" className={label ? 'btn amber' : 'round amber'} aria-label={`Add ${item.name} to cart`} data-add={JSON.stringify(item)}><ShoppingCart size={18} aria-hidden />{label && <span>{label}</span>}</button>; }
export function BuyNow({ item, className = 'btn orange', label = 'Buy now' }: { item: Item; className?: string; label?: string }) { return <button type="button" className={className} aria-label={`${label}: ${item.name}`} data-buy={JSON.stringify(item)}>{label}</button>; }
