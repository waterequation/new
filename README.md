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
