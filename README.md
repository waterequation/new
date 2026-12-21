# Water Equation Solar

Online shop and service site for Water Equation & Solar System Ltd. Next.js writes the pages as plain HTML, Vercel serves them, and products and images live in Supabase.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # syncs products from Supabase, builds, then strips unused code into out/
npm start        # previews out/
npm run redirects # rewrites vercel.json after changing redirects or brands
npm run audit    # after a build: checks links, orphans, titles, headings, structured data
```

## Go live

1. Import this repository in Vercel. Leave the project settings as they are; `vercel.json` controls the build. No environment variables are required; `.env.example` lists the optional ones.
2. Check the preview URL.
3. Add `waterequationsolar.com` to the Vercel project and change the DNS records at Cloudflare.
4. In Search Console, submit `https://waterequationsolar.com/sitemap.xml`.

Keep the WordPress site and its hosting until traffic has settled on the new one.

## Everyday changes

| To change | Where |
| --- | --- |
| Price, stock, product text | `products` table in Supabase, then redeploy |
| Articles and service pages | `data/content.json` |
| Home banner products, photos and facts | `lib/hero.ts` |
| Categories, brands, topics | `lib/taxonomy.ts` |
| Redirects | `data/redirects.json`, then `npm run redirects` |
| Menus, cart, search behaviour | `public/site.js` |
| Phone, email, address | `lib/site.ts` |

A product's category comes from its name (`typeFor` in `lib/taxonomy.ts`), so it always has exactly one.

Images stay in Supabase in their original format. Every image on a page is converted to WebP, resized and cached by Vercel (`/_vercel/image`). Social preview images keep their original format, because some apps do not accept WebP.

See `docs/seo.md` for the topical map, internal links and redirects.

## Staff dashboard and customer accounts

- `/admin/` is the staff dashboard and `/account/` is the customer area. Both are static pages that talk to Supabase. Source: `panel/`.
- Edits are saved in Supabase at once. The public pages are ready-built HTML, so they change when the site is rebuilt: press **Publish** in the dashboard.
- Orders, enquiries and checkout upsells are live at once and need no publish.
- Access is enforced in the database (`supabase/migrations/`), not in the page. Customers can only read their own orders, enquiries and profile. Prices are always taken from the database.

First set-up:

1. Supabase, SQL editor: `insert into public.staff_invites values ('you@example.com', 'owner');` using a lowercase email you control.
2. Supabase, Authentication, URL Configuration: set the Site URL to the live address and add `https://<live address>/account/` to the redirect list. Keep "Confirm email" switched on, because staff access depends on it.
3. Supabase, Authentication, SMTP: add an email sender. The built-in one only sends a few test emails.
4. Register at `/account/` with the email from step 1, confirm it, then open `/admin/`.
5. Vercel, project settings, Git, Deploy Hooks: create one for `main` and paste it in the dashboard under Settings, Publishing & integrations.

Redirects added in the dashboard work as instant redirect pages. Run `npm run sync && npm run redirects` and commit `vercel.json` to turn them into 301s.

## Product pages, pictures and merged addresses

- Each product follows one order: opening, 3 to 5 benefits, specifications, "is it right for you", delivery and returns. The first rewrite is kept in `scripts/copy/`. After that, edit products in the dashboard.
- `scripts/images.mjs` makes all WebP files at build time and stores them under `/i/`. The first build downloads every picture, so it takes a few minutes longer. Later builds reuse the cache.
- `data/redirects.json` holds every 301. `merged` = duplicates and competing pages, `renamed` = better product addresses. Run `npm run redirects` after changing it.
