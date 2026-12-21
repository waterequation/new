import { merchantXml } from '@/lib/feed';
export const dynamic = 'force-static';
/** Product feed for Google Merchant Center. Rebuilt with the site, so prices and stock always match the pages. */
export const GET = () => new Response(merchantXml(), { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
