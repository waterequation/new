// Runs after `next build`. The pages are finished HTML, so the React runtime is dead weight: remove it,
// put the stylesheet in the page (no blocking request) and add the small site script.
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
const OUT = 'out';
const files = (await readdir(OUT, { recursive: true, withFileTypes: true })).filter((e) => e.isFile()).map((e) => path.join(e.parentPath, e.name));
const js = (await readFile('public/site.js', 'utf8')).replace(/^\s*\/\/.*$/gm, '').replace(/^\s*\/\*.*\*\/\s*$/gm, '').replace(/^\s+/gm, '').replace(/\n{2,}/g, '\n');
const jsPath = `/assets/site.${createHash('sha256').update(js).digest('hex').slice(0, 10)}.js`;
const css = new Map(); let before = 0, after = 0, n = 0;
const sheet = async (href) => { if (!css.has(href)) css.set(href, await readFile(path.join(OUT, href.split('?')[0]), 'utf8')); return css.get(href); };
// Chrome builds the next page, pictures included, as the visitor is about to open it.
const same = { and: [{ href_matches: '/*' }, { not: { href_matches: '/*\\?*' } }, { not: { href_matches: '/cart/*' } }, { not: { href_matches: '/account/*' } }, { not: { href_matches: '/admin/*' } }] };
const rules = JSON.stringify({ prefetch: [{ where: same, eagerness: 'moderate' }], prerender: [{ where: same, eagerness: 'moderate' }] });
// Google Tag Manager, on every public page. Not on /account/, where people sign in, nor in the dashboard.
// A page Chrome prepares in advance only counts once the visitor really opens it.
const GTM = 'GTM-WXDXWXTC';
// The address without www shows the same site once the host accepts it. Carts and sign-ins belong to one address, so everyone moves on to www, on the same page.
const www = `<script>location.hostname==='waterequationsolar.com'&&location.replace('https://www.waterequationsolar.com'+location.pathname+location.search+location.hash)</script>`;
const tag = `<script>(function(w,d,l){function go(){w[l]=w[l]||[];w[l].push({'gtm.start':Date.now(),event:'gtm.js'});var j=d.createElement('script');j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id=${GTM}';d.head.appendChild(j)}d.prerendering?d.addEventListener('prerenderingchange',go,{once:true}):go()})(window,document,'dataLayer')</script>`;
const noTag = `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM}" height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe></noscript>`;
for (const f of files.filter((x) => x.endsWith('.html'))) {
  let h = await readFile(f, 'utf8'); before += h.length; n++;
  const sheets = [...h.matchAll(/<link rel="stylesheet" href="([^"]+)"[^>]*>/g)].map((m) => m[1]);
  if (!sheets.length) throw new Error('No stylesheet found in ' + f);
  const style = (await Promise.all([...new Set(sheets)].map(sheet))).join('');
  h = h.replace(/<link rel="stylesheet"[^>]*>/g, '').replace(/<link rel="preload" as="(?:script|style)"[^>]*>/g, '').replace(/<link rel="preload" as="image"[^>]*logo\.webp[^>]*>/g, '')
    .replace(/<script(?![^>]*application\/ld\+json)[^>]*>[\s\S]*?<\/script>/g, '').replace(/<!--(?:\$|\/\$| )*?-->/g, '').replace(/<div hidden=""><\/div>/g, '')
    .replace(/ (?:stroke-linecap="round" stroke-linejoin="round" )class="lucide[^"]*"/g, ' class="i"')
    .replace(/<\/head>/, `<style>${style}</style><script src="${jsPath}" defer></script><script type="speculationrules">${rules}</script></head>`);
  h = h.replace(/<head>/, (m) => m + www);
  if (f !== path.join(OUT, 'account', 'index.html')) h = h.replace('</head>', () => tag + '</head>').replace(/<body[^>]*>/, (m) => m + noTag);
  if (/_next\//.test(h)) throw new Error('Leftover runtime reference in ' + f);
  after += h.length; await writeFile(f, h);
}
await mkdir(path.join(OUT, 'assets'), { recursive: true }); await writeFile(path.join(OUT, jsPath), js);
await rm(path.join(OUT, '_next'), { recursive: true, force: true }); await rm(path.join(OUT, 'site.js'), { force: true });
for (const f of files.filter((x) => x.endsWith('.txt') && !/^out\/(robots|llms|llms-full)\.txt$/.test(x))) await rm(f, { force: true });
for (const d of ['404', '_not-found']) await rm(path.join(OUT, d), { recursive: true, force: true });
console.log(`${n} pages, average HTML ${(before / n / 1024).toFixed(0)} KB -> ${(after / n / 1024).toFixed(0)} KB, script ${(js.length / 1024).toFixed(1)} KB`);
