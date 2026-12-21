import { posts, products, stocked, inCat } from '@/lib/catalog';
import { SERVICES } from '@/lib/taxonomy';
import { SITE, abs, ksh } from '@/lib/site';
export const dynamic = 'force-static';
/** The whole catalogue as plain text, so an AI assistant can answer price and size questions from one file. */
const one = (p: (typeof products)[number]) => [`### ${p.name}`, `- Page: ${abs(p.href)}`, `- Price: ${p.price ? ksh(p.price) + (p.was > 0 ? ` (was ${ksh(p.was)})` : '') : 'on request'}`, `- Availability: ${p.inStock ? 'in stock' : 'out of stock'}`, p.brand && `- Brand: ${p.brand.name}`, p.model && `- Model: ${p.model}`, ...(p.ownSpecs ? p.specs.map(([a, b]) => `- ${a}: ${b}`) : []), '', p.short].filter((x) => typeof x === 'string').join('\n');
export const GET = () => new Response(`# ${SITE.name}: full catalogue

> ${SITE.legal}, ${SITE.address}, Kenya. Phone and WhatsApp ${SITE.phone}. Prices are in Kenya shillings and are confirmed on the quote.

${stocked.map((c) => `## ${c.name}\n\n${c.intro}\n\n${inCat(c.slug).filter((p) => !p.noindex).map(one).join('\n\n')}`).join('\n\n')}

## Installation services

${SERVICES.map((s) => `- [${s.name}](${abs(`/${s.slug}/`)}): ${s.blurb}`).join('\n')}

## Guides

${posts.filter((d) => !d.noindex).map((d) => `- [${d.title}](${abs(`/${d.slug}/`)}): ${d.description}`).join('\n')}
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
