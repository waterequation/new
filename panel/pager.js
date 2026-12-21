// One pager for every list in the dashboard and the customer account.
import { h } from './core.js';
/** Which numbers to show: first, last, and the ones around the current page. null is a gap. */
export const numbers = (page, pages) => { const s = [...new Set([1, page - 1, page, page + 1, pages, ...(page <= 3 ? [2, 3, 4] : []), ...(page >= pages - 2 ? [pages - 1, pages - 2, pages - 3] : [])])].filter((x) => x >= 1 && x <= pages).sort((a, b) => a - b); return s.flatMap((x, i) => (i && x - s[i - 1] === 2 ? [x - 1, x] : i && x - s[i - 1] > 2 ? [null, x] : [x])); };
const arrow = (d) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); for (const [k, v] of Object.entries({ width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) s.setAttribute(k, v); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); s.append(p); return s; };
const SIZES = [10, 25, 50, 100];
/** go(page) with pages counted from 1. Pass resize(size) to offer a rows-per-page choice. */
export function pager({ page, size, total, go, resize, word = 'records' }) {
  const pages = Math.max(1, Math.ceil(total / size)), from = (page - 1) * size + 1, b = (t, d, to, off) => h('button', { type: 'button', class: 'pgr-a', disabled: off, 'aria-label': t, onclick: () => go(to) }, d === '-' && arrow('m15 18-6-6 6-6'), h('span', {}, t), d === '+' && arrow('m9 18 6-6-6-6'));
  return h('div', { class: 'pgr' }, h('p', { class: 'pgr-i' }, total ? ['Showing ', h('b', {}, `${from.toLocaleString('en')}–${Math.min(from + size - 1, total).toLocaleString('en')}`), ' of ', h('b', {}, total.toLocaleString('en')), ' ' + word] : ''),
    pages > 1 && h('nav', { 'aria-label': 'Pages' }, b('Previous', '-', page - 1, page === 1), h('span', { class: 'pgr-m' }, `Page ${page} of ${pages}`), h('ul', {}, numbers(page, pages).map((n) => h('li', {}, n ? h('button', { type: 'button', 'aria-label': `Page ${n}`, 'aria-current': n === page ? 'page' : null, onclick: () => n !== page && go(n) }, n) : h('span', { 'aria-hidden': 'true' }, '…')))), b('Next', '+', page + 1, page === pages)),
    resize && total > SIZES[0] && h('label', { class: 'pgr-s' }, 'Rows', h('select', { 'aria-label': 'Rows per page', onchange: (e) => resize(+e.target.value) }, [...new Set([...SIZES, size])].sort((x, y) => x - y).map((n) => h('option', { value: n, selected: n === size }, n)))));
}
/** Pages for a list that is already loaded. draw(part) returns what to show. Call .set(list) after a filter. */
export function paged(list, size, draw, word) {
  let page = 1; const body = h('div', { class: 'pgd' }), foot = h('div'), el = h('div', { class: 'pgw' }, body, foot);
  const show = (jump) => { body.replaceChildren(...[draw(list.slice((page - 1) * size, page * size))].flat(9).filter(Boolean)); foot.replaceChildren(...(list.length > size ? [pager({ page, size, total: list.length, word, go: (n) => { page = n; show(true); } })] : [])); if (jump) toTop(el); };
  el.set = (l) => { list = l; page = 1; show(); }; show(); return el;
}
/** After turning a page, bring the start of the list into view if it has scrolled away. */
export const toTop = (el) => { const y = el.getBoundingClientRect().top; if (y < 60 || y > innerHeight - 120) scrollTo({ top: y + scrollY - 90, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
