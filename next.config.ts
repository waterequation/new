import type { NextConfig } from 'next';
import map from './data/redirects.json';
import { BRANDS } from './lib/taxonomy';

const IMAGES = 'https://filduybotjipdbrsvouj.supabase.co/storage/v1/object/public/site-images';
const to = (source: string, destination: string) => ({ source, destination, statusCode: 301 as const });

const config: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  images: { remotePatterns: [{ protocol: 'https', hostname: 'filduybotjipdbrsvouj.supabase.co', pathname: '/storage/v1/object/public/**' }], formats: ['image/webp'], qualities: [75], deviceSizes: [420, 640, 828, 1200], imageSizes: [96, 160, 320], minimumCacheTTL: 2678400 },
  async redirects() {
    const listed = Object.entries({ ...map.duplicates, ...map.notFound, ...map.wordpress }).map(([a, b]) => to(a, b));
    // Brand pages used to exist twice, as /product-category/x and /brand/x.
    const brands = BRANDS.flatMap((b) => [
      ...[b.slug, ...b.aliases].map((s) => to(`/product-category/${s}`, `/brand/${b.slug}/`)),
      ...b.aliases.map((s) => to(`/brand/${s}`, `/brand/${b.slug}/`)),
    ]);
    const seen = new Set<string>();
    return [
      ...[...listed, ...brands].filter((r) => !seen.has(r.source) && seen.add(r.source)),
      // WordPress patterns
      to('/:y(\\d{4})/:m(\\d{2})/:d(\\d{2})/:slug', '/:slug/'),
      to('/:y(\\d{4})/:m(\\d{2})/:rest*', '/news/'),
      to('/author/:rest*', '/about/'),
      to('/category/:rest*', '/news/'),
      to('/tag/:rest*', '/news/'),
      to('/product-tag/:rest*', '/shop/'),
      to('/news/page/:n', '/news/'),
      to('/:slug/feed', '/:slug/'),
      to('/wp-content/uploads/:path*', `${IMAGES}/:path*`),
    ];
  },
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
    ] }];
  },
};
export default config;
