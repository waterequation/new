import type { Metadata } from 'next';
import { WhatsApp } from '@/components/Icon';
import { SITE } from '@/lib/site';
export const metadata: Metadata = { title: 'Your Cart', robots: { index: false, follow: true } };
export default function Page() {
  return <div className="wrap" data-cart><h1 className="h1">Your cart</h1><div className="card pad none"><p>Your cart is empty.</p><br /><a className="btn blue" href="/shop/">Browse products</a></div>
    <div className="cart" hidden><ul className="card cart-l" /><aside className="card pad"><h2>Order summary</h2><p className="sum"><span>Total</span><strong data-total>KSh 0</strong></p><p className="muted" data-ask hidden>Some items are priced on request. We will confirm them when you send the order.</p>
      <label>Your name<input autoComplete="name" /></label><label>Delivery town or county<input autoComplete="address-level2" /></label><a className="btn blue wide" data-send href={`https://wa.me/${SITE.wa}`} target="_blank" rel="noopener"><WhatsApp /> Send order on WhatsApp</a><a className="btn line wide" href={`tel:${SITE.tel}`}>Call {SITE.phone}</a><p className="muted">We confirm stock, delivery cost and payment with you before anything is charged.</p></aside></div></div>;
}
