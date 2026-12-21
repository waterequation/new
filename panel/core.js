// Shared by the staff dashboard and the customer account page.
import { createClient } from '@supabase/supabase-js';
import { createElement } from 'lucide';
export const URL_ = 'https://filduybotjipdbrsvouj.supabase.co';
export const FILES = URL_ + '/storage/v1/object/public/site-images/';
export const sb = createClient(URL_, 'sb_publishable_YTjhQie46agXVt3m1aLSIA_m1hG7b85', { auth: { storageKey: 'we-auth' } });
/** Build elements. Text always goes in as text, so nothing a customer types can run as code. */
export function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else if (k in e && !['list', 'form', 'style', 'role'].includes(k) && !k.startsWith('aria')) e[k] = v; else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat(9).filter((x) => x != null && x !== false).map((x) => (x instanceof Node ? x : String(x)))); return e;
}
export const icon = (i, size = 18, w = 2) => { const s = createElement(i, { width: size, height: size, 'stroke-width': w }); s.setAttribute('aria-hidden', 'true'); return s; };
export const ksh = (n) => 'KSh ' + Math.round(Number(n) || 0).toLocaleString('en-US');
export const day = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Nairobi' }) : '');
export const when = (d) => (d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Nairobi' }) : '');
export const today = () => new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10);
export const waLink = (phone, text = '') => 'https://wa.me/' + String(phone).replace(/\D/g, '').replace(/^0(?=\d{9}$)/, '254') + (text ? '?text=' + encodeURIComponent(text) : '');
export const st = (s) => h('span', { class: 'st ' + String(s).replace(/\W/g, '') }, s);
export const run = async (q) => { const r = await q; if (r.error) throw new Error(nice(r.error)); return r; };
export const nice = (e) => {
  const m = e?.message ?? String(e);
  if (e?.code === '23505' || /duplicate key/.test(m)) return 'That web address or name is already used. Choose another.';
  if (e?.code === '23503') return 'Something else still uses this. Move or remove that first.';
  if (e?.code === '42501' || /row-level security/.test(m)) return 'Your account is not allowed to do that.';
  if (/Failed to fetch|NetworkError/.test(m)) return 'No connection. Check your internet and try again.'; return m;
};
const WP = /^https?:\/\/(?:www\.)?waterequationsolar\.com\/wp-content\/uploads\//i;
export const pic = (src) => { if (!src || !WP.test(src)) return src || ''; let p = src.replace(WP, ''); try { p = decodeURIComponent(p); } catch {} return FILES + p.normalize('NFKD').replace(/[^A-Za-z0-9._/-]+/g, '-'); };
export const thumb = (src, w = 160) => { const u = pic(src); return u.startsWith(FILES) ? `/_vercel/image?url=${encodeURIComponent(u)}&w=${w}&q=70` : u; };
