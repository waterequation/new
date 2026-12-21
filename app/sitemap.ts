import type { MetadataRoute } from 'next';
import { brands, docs, inCat, products } from '@/lib/catalog';
import { ALL_CATS, TOPICS } from '@/lib/taxonomy';
import { abs, img } from '@/lib/site';
/** Only canonical, indexable pages. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [...['/', '/shop/', '/product-category/', '/brand/', '/deals/', '/new-arrivals/', '/services/', '/projects/', '/news/', '/contact/'].map((u) => ({ url: abs(u) })),
    ...ALL_CATS.filter((c) => inCat(c.slug).length).map((c) => ({ url: abs(`/product-category/${c.slug}/`) })), ...brands.filter((b) => b.count > 1).map((b) => ({ url: abs(`/brand/${b.slug}/`) })), ...TOPICS.map((t) => ({ url: abs(`/news/topic/${t.slug}/`) })),
    ...products.map((p) => ({ url: abs(p.href), images: p.images.slice(0, 3).map((i) => img(i.src).replace(/&/g, '&amp;')) })), ...docs.map((d) => ({ url: abs(`/${d.slug}/`), lastModified: d.modified.replace(' ', 'T') + 'Z' }))];
}
