import { NextResponse, type NextRequest } from 'next/server';

/** Parameters WordPress and WooCommerce used to create duplicate URLs. Search Console reports 517 blocked URLs. */
const DROP = ['add-to-cart', 'add_to_wishlist', 'orderby', 'replytocom', 'product-page', 'per_page', 'filter_brand', 'min_price', 'max_price', 'amp', 'p', 'page_id', 'attachment_id', 'preview'];

export function proxy(req: NextRequest) {
  const url = new URL(req.url);
  const hit = DROP.filter((k) => url.searchParams.has(k));
  if (!hit.length) return NextResponse.next();
  hit.forEach((k) => url.searchParams.delete(k));
  return NextResponse.redirect(url, 301);
}
export const config = { matcher: ['/((?!_next|.*\\.).*)'] };
