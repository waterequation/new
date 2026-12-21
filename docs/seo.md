# SEO structure

## Topical map

| Part | Here |
| --- | --- |
| Source context | A Kenyan company that sells and installs water and solar equipment |
| Central entity | Water and solar systems |
| Central search intent | Buy or install a water or solar system in Kenya |
| Core section | `/product-category/`, `/product/`, `/brand/`, service and county pages |
| Outer section | Guides, grouped in 8 topics under `/news/topic/` |

Each guide topic lists the shop categories and the service it supports. Links run from guides to the core section first, then sideways to close topics.

## Automatic internal links (`lib/linker.ts`)

Links are written into the HTML at build time as normal `<a href>` elements.

- Phrases come from category synonyms, services, brands and guide titles. One phrase always opens one page.
- At most one new link per paragraph, about one per 110 words, ten per page. Never in headings, never to the same page twice.
- Old links are checked too. Dead links are removed, redirected links go straight to the final page, and links whose words do not match their destination are dropped.
- "Related" lists use text similarity. Pages with fewer than three links get added to their closest relatives.

New articles and products are linked on the next build. To add a phrase, edit `synonyms` in `lib/taxonomy.ts` or `EXTRA` in `lib/linker.ts`.

## Machine-readable files

- `/sitemap.xml` is an index of six groups: products, categories, brands, services, guides, pages. Products and guides include their images.
- `/robots.txt` allows everything and points at the sitemap. Cloudflare adds its own rules in front of it while its managed robots.txt setting is on.
- `/llms.txt` summarises the business, categories, prices and guides for AI assistants. `/llm.txt` redirects to it. Google does not use this file.
- Structured data: Organization and Store, WebSite, BreadcrumbList, Product with Offer, Article, Service, FAQPage, CollectionPage with ItemList, AboutPage, ContactPage.
- Image alt text comes from the product or page title. In articles, a written alt is kept when it is descriptive; otherwise the title and nearest heading are used.

## Search Console issues and what changed

| Issue (21 Dec 2026) | Pages | Change |
| --- | --- | --- |
| Blocked by robots.txt | 517 | The new site never creates `?add-to-cart=` links. Old ones open the clean page, whose canonical tag points to the address without the parameter, and robots.txt no longer hides that from Google. |
| Excluded by noindex | 161 | Tag, author and old category archives redirect. Only cart, search and empty categories are noindex. |
| Not found (404) | 105 | Every dead internal link found in the content is redirected. The rest need the URL list from Search Console. |
| Crawled, not indexed | 103 | Duplicates merged, one category per product, more links to weak pages. |
| Page with redirect | 87 | Internal links now open the final URL directly. |
| Alternate canonical | 69 | One self-referencing canonical per page. |

The Search Console export holds totals only. To finish the 404s, open each reason in the Pages report, export it, and add the URLs to `data/redirects.json`.

## Pages to review with traffic data

These compete for the same search. They were left live because merging the wrong one can lose rankings. Compare clicks in Search Console, keep the strongest, redirect the rest.

- Solar panel prices: `/best-solar-panels-prices-in-kenya/`, `/solar-panels-prices-in-kenya/`, `/price-of-solar-panel-in-kenya/`, `/cost-of-solar-panels-kenya/`, `/solar-panel-cost-in-kenya/`, `/solar-panel-price-list-in-kenya/`
- Water pumps: `/water-pumps-in-kenya/`, `/top-water-pumps-in-kenya/`
- Solar pump prices: `/solar-water-pump-price/`, `/solar-water-pump-prices-in-kenya/`, `/best-solar-powered-water-pump-in-kenya/`
- Varuna: `/varuna-pumps-in-kenya/`, `/varuna-pump/`
- Water heaters: `/solar-water-heater-in-nairobi/`, `/best-solar-water-heaters-in-nairobi/`
- Borehole pumps: `/borehole-water-pump/`, `/top-borehole-water-pump-in-kenya/`

County pages for irrigation (Narok, Meru, Kajiado, Machakos) and steel tanks (Narok, Meru, Laikipia, Machakos) share about 82% of their text. Purification in Machakos and Kajiado share 84%. Add local detail to each (projects, water conditions, photos, prices) or merge them into the national page.
