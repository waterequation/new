import { SITE } from '@/lib/site';
export const dynamic = 'force-static';
export const GET = () => new Response(`# ${SITE.name}
# Old WordPress URLs are not blocked, so crawlers can follow their redirects.
User-agent: *
Allow: /

Sitemap: ${SITE.url}/sitemap.xml
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
