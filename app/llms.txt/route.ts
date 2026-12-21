import { CATEGORIES, brands, docs, inCat, posts, stocked } from '@/lib/catalog';
import { SERVICES, TOPICS } from '@/lib/taxonomy';
import { SITE, abs, ksh } from '@/lib/site';
export const dynamic = 'force-static';
const li = (name: string, path: string, note: string) => `- [${name}](${abs(path)}): ${note}`;
export const GET = () => {
  const from = (s: string) => { const p = inCat(s).filter((x) => x.price).map((x) => x.price); return `${inCat(s).length} products${p.length ? `, from ${ksh(Math.min(...p))}` : ''}`; };
  return new Response(`# ${SITE.name}

> ${SITE.legal} sells and installs water pumps, solar panels, inverters, batteries, solar water heaters, steel tanks, irrigation and water purification systems in Kenya.

- Phone and WhatsApp: ${SITE.phone}
- Email: ${SITE.email}
- Address: ${SITE.address}, Kenya
- Hours: ${SITE.hours}
- Map: ${SITE.map}
- Prices are in Kenya shillings. Orders and quotes are confirmed by phone or WhatsApp.
- Every product with price, stock and specifications: ${abs('/llms-full.txt')}

## Shop

${stocked.map((c) => li(c.name, `/product-category/${c.slug}/`, `${from(c.slug)}. ${c.intro}`)).join('\n')}
${li('Brands', '/brand/', brands.map((b) => b.name).join(', '))}

## Priced by quote

${CATEGORIES.filter((c) => c.quoteOnly).map((c) => li(c.name, `/product-category/${c.slug}/`, c.intro)).join('\n')}

## Installation services

${SERVICES.map((s) => li(s.name, `/${s.slug}/`, s.blurb)).join('\n')}

## Guides

${TOPICS.map((t) => `### ${t.name}\n\n${[li('All ' + t.name.toLowerCase() + ' guides', `/news/topic/${t.slug}/`, t.intro), ...posts.filter((d) => d.cluster === t.slug).slice(0, 8).map((d) => li(d.title, `/${d.slug}/`, d.description))].join('\n')}`).join('\n\n')}

## Company

${li('About', '/about/', 'Who we are, mission and services')}
${li('Projects', '/projects/', 'Recent installations')}
${li('Contact', '/contact/', 'Phone, WhatsApp, email and map')}
${docs.some((d) => d.slug === 'refund_returns') ? li('Returns', '/refund_returns/', '30-day returns on unused items') : ''}
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
