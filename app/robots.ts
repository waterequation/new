import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site';
// Nothing old is blocked here on purpose: Google has to be able to crawl the old URLs to see their 301 redirects.
export default function robots(): MetadataRoute.Robots { return { rules: { userAgent: '*', allow: '/' }, sitemap: SITE.url + '/sitemap.xml' }; }
