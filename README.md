# Water Equation Solar

Online shop and service site for Water Equation & Solar System Ltd. Next.js writes the pages as plain HTML, any static host can serve them, and products and images live in Supabase.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # syncs products from Supabase, builds, then strips unused code into out/
npm start        # serves out/ the same way the live host does
npm run audit    # after a build: checks links, orphans, titles, headings, structured data
```

## Go live

The site runs on HostAfrica HCode: it builds `main` with `npm run build` and serves `out/` with `serve`. `scripts/host.mjs` writes the redirects and headers from `scripts/redirects.mjs` into `out/serve.json` on every build.

1. Merge into `main` and wait for the host to rebuild.
2. The shop lives on `https://www.waterequationsolar.com`. Canonical tags and sitemaps use that address, so `waterequationsolar.com` without www must redirect (301) to it. Set that up at the domain host.
3. In Search Console, submit `https://www.waterequationsolar.com/sitemap.xml`.

Keep the WordPress site and its hosting until traffic has settled on the new one.

## Everyday changes

| To change | Where |
| --- | --- |
| Price, stock, product text | `products` table in Supabase, live after the next automatic publish |
| Articles and service pages | `data/content.json` |
| Home banner products, photos and facts | `lib/hero.ts` |
| Categories, brands, topics | `lib/taxonomy.ts` |
| Redirects | `data/redirects.json`, then `npm run redirects` |
| Menus, cart, search behaviour | `public/site.js` |
| Phone, email, address | `lib/site.ts` |

A product's category comes from its name (`typeFor` in `lib/taxonomy.ts`), so it always has exactly one.

Images stay in Supabase in their original format. `scripts/images.mjs` turns every image on a page into WebP during the build, so no image converter is needed on the host. If one cannot be made, the page shows the original. Social preview images keep their original format, because some apps do not accept WebP.

See `docs/seo.md` for the topical map, internal links and redirects.

## Staff dashboard and customer accounts

- `/admin/` is the staff dashboard and `/account/` is the customer area. Both are static pages that talk to Supabase. Source: `panel/`.
- Edits are saved in Supabase at once. The public pages are ready-built HTML, so they change when the site is rebuilt. `.github/workflows/publish.yml` checks Supabase every 10 minutes and, when something public changed, commits the new `data/` to `main`, which makes HCode rebuild. To publish at once, open GitHub, Actions, Publish dashboard edits, Run workflow.
- Orders, enquiries and checkout upsells are live at once and need no publish.
- Access is enforced in the database (`supabase/migrations/`), not in the page. Customers can only read their own orders, enquiries and profile. Prices are always taken from the database.

First set-up:

1. Supabase, SQL editor: `insert into public.staff_invites values ('you@example.com', 'owner');` using a lowercase email you control.
2. Supabase, Authentication, URL Configuration: set the Site URL to the live address and add `https://<live address>/account/` to the redirect list. Keep "Confirm email" switched on, because staff access depends on it.
3. Supabase, Authentication, SMTP: add an email sender. The built-in one only sends a few test emails.
4. Register at `/account/` with the email from step 1, confirm it, then open `/admin/`.

Done by the database: SKUs (`WE-PMP-3596`, given once, never changed), stock (taken when an order is confirmed, returned when it is cancelled), and drafts (a product without a photo cannot be published). Status `merged` marks old duplicates whose address redirects.

Redirects added in the dashboard become 301s at the next build.

## Duplicate and competing content

- `panel/overlap.js` compares titles, sizes, brands, model numbers, places and text. The dashboard uses it in SEO, Duplicate checker, and in the product, post and page editors, which warn while you type and ask before a clash is published.
- **Merge** unpublishes the weaker page and redirects its address. **Not a problem** is remembered in `settings`, key `overlap_ok`.
- `npm run overlap` prints the same list from the last sync. Add `--all` for every pair, or `--strict` to fail when there is an exact duplicate.
- Main category pages show a price range for each type and sub-categories show every product with its price (`PriceList` in `components/CategoryView.tsx`).
- `robots.txt` names the AI crawlers and allows them. `/llms.txt` is a summary of the shop and `/llms-full.txt` lists every product with price, stock and specifications.

## Product pages, pictures and merged addresses

- Each product follows one order: opening, 3 to 5 benefits, specifications, "is it right for you", delivery and returns. The first rewrite is kept in `scripts/copy/`. After that, edit products in the dashboard.
- `scripts/images.mjs` makes all WebP files at build time and stores them under `/i/`. The first build downloads every picture, so it takes a few minutes longer. Later builds reuse the cache.
- `data/redirects.json` holds every 301. `merged` = duplicates and competing pages, `renamed` = better product addresses. Run `npm run redirects` after changing it.
