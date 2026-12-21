import { SITE } from '@/lib/site';
export const dynamic = 'force-static';
/** Named so there is no doubt: search, answer and training crawlers of the AI services may all read the shop. */
const AI = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot', 'Applebot-Extended', 'Amazonbot', 'Bingbot', 'CCBot', 'Meta-ExternalAgent', 'Meta-ExternalFetcher', 'DuckAssistBot', 'MistralAI-User', 'cohere-ai', 'Bytespider'];
export const GET = () => new Response(`# ${SITE.name}
# Old WordPress URLs are not blocked, so crawlers can follow their redirects.
# Short summary for AI assistants: ${SITE.url}/llms.txt
# Every product with price, stock and specifications: ${SITE.url}/llms-full.txt

User-agent: *
Allow: /

${AI.map((a) => 'User-agent: ' + a).join('\n')}
Allow: /

Sitemap: ${SITE.url}/sitemap.xml
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
