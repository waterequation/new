import { Bold, Code, Download, Heading2, Heading3, Heading4, Image as Img, Italic, Link, List, ListOrdered, Plus, Redo2, RefreshCw, Search, Table, Trash2, Underline, Undo2, Upload, X, ChevronLeft, ChevronRight } from 'lucide';
import { FILES, h, icon, nice, run, sb, thumb } from './core.js';

export const toast = (text, bad) => { let b = document.querySelector('.toasts'); if (!b) document.body.append((b = h('div', { class: 'toasts', role: 'status' }))); const t = h('div', { class: bad ? 'bad' : '' }, text); b.append(t); setTimeout(() => t.remove(), bad ? 7000 : 3500); };
export const attempt = async (btn, fn) => { if (btn) btn.disabled = true; try { return await fn(); } catch (e) { toast(nice(e), true); } finally { if (btn) btn.disabled = false; } };
export const btn = (label, onclick, kind = '', ic) => h('button', { type: 'button', class: 'b ' + kind, onclick: (e) => onclick(e.currentTarget) }, ic && icon(ic, 17), label);
export const ibtn = (label, ic, onclick, kind = '') => h('button', { type: 'button', class: 'ib ' + kind, 'aria-label': label, title: label, onclick: (e) => onclick(e.currentTarget) }, icon(ic, 17));
export function modal(title, body, actions = []) {
  const d = h('dialog', { class: 'modal' }, h('div', { class: 'mh' }, h('h2', {}, title), ibtn('Close', X, () => d.close())), h('div', { class: 'mb' }, body), actions.length > 0 && h('div', { class: 'mf' }, actions));
  d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal(); return d;
}
export const ask = (title, text, yes = 'Delete') => new Promise((ok) => { let v = false; const d = modal(title, h('p', {}, text), [btn('Cancel', () => d.close(), 'line'), btn(yes, () => { v = true; d.close(); }, 'red')]); d.addEventListener('close', () => ok(v)); });
export const card = (title, ...kids) => h('section', { class: 'card' }, title && h('h2', {}, title), ...kids);
export const banner = (title, crumb, back) => h('div', { class: 'ban' }, h('div', {}, h('h2', {}, title), h('p', {}, crumb)), back && h('a', { class: 'ib', href: back, 'aria-label': 'Back' }, icon(ChevronLeft, 20)));
export const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/[^\w\s.-]/g, '').replace(/[\s_.]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 90).replace(/-$/, '');

/* ---------- form fields ---------- */
let uid = 0;
/** One field. f: {k, label, type, options, hint, required, max, count, rows, placeholder}. Returns an element with .get(). */
export function field(f, v) {
  const id = 'f' + ++uid; let e, get, hint = f.hint && h('small', { id: id + 'h' }, f.hint);
  const a = { id, placeholder: f.placeholder ?? '', required: !!f.required, 'aria-describedby': f.hint ? id + 'h' : null };
  if (f.type === 'rich') { const r = rich(v, f.label), w = h('div', { class: 'f' }, h('span', { class: 'lab' }, f.label), r, hint); w.get = r.get; w.input = r.querySelector('.ed'); return w; }
  if (f.type === 'check') { e = h('input', { id, type: 'checkbox', checked: !!v }); const w = h('label', { class: 'sw' }, e, h('span', {}, h('b', {}, f.label), hint)); w.get = () => e.checked; w.input = e; return w; }
  if (f.type === 'select') { e = h('select', a, f.options.map((o) => { const [val, t] = Array.isArray(o) ? o : [o, o]; return h('option', { value: val, selected: String(val) === String(v ?? '') }, t); })); get = () => e.value || null; }
  else if (f.type === 'area' || f.type === 'lines') { e = h('textarea', { ...a, rows: f.rows ?? 4, value: f.type === 'lines' ? (v ?? []).join('\n') : v ?? '' }); get = () => (f.type === 'lines' ? e.value.split('\n').map((x) => x.trim()).filter(Boolean) : e.value.trim()); }
  else { e = h('input', { ...a, type: f.type ?? 'text', value: v ?? '', min: f.min, max: f.type === 'number' ? f.max : null, step: f.type === 'number' ? f.step ?? 'any' : null, maxLength: f.type === 'number' || !f.limit ? 524288 : f.limit }); if (f.list) e.setAttribute('list', f.list); get = () => (f.type === 'number' ? (e.value === '' ? null : Number(e.value)) : e.value.trim() || (f.nul ? null : '')); }
  const n = f.count && h('i', {}), tick = () => { if (n) { n.textContent = `${e.value.length}/${f.count}`; n.className = e.value.length > f.count ? 'over' : ''; } }; e.addEventListener('input', tick); tick();
  const w = h('div', { class: 'f' }, h('label', { htmlFor: id }, f.label, f.required && h('em', {}, ' *'), n), e, hint); w.get = get; w.input = e; w.set = (x) => { e.value = x; tick(); }; return w;
}
/** Whole form from a list of fields. Returns {el, get}. */
export function form(fields, row = {}) { const m = {}; const el = h('div', { class: 'fs' }, fields.map((f) => (m[f.k] = field(f, row[f.k])))); return { el, m, get: () => { for (const f of fields) if (f.required && !m[f.k].input.value.trim()) { m[f.k].input.focus(); throw new Error(f.label + ' is required.'); } return Object.fromEntries(fields.map((f) => [f.k, m[f.k].get()])); } }; }
/** Rows of name and value, used for specifications, FAQs and links. */
export function pairs(rows, [a, b], long) {
  const box = h('div', { class: 'pairs' }); const add = (r = ['', '']) => { const x = h('div', {}, h('input', { value: r[0] ?? '', placeholder: a, 'aria-label': a }), long ? h('textarea', { value: r[1] ?? '', rows: 3, placeholder: b, 'aria-label': b }) : h('input', { value: r[1] ?? '', placeholder: b, 'aria-label': b }), ibtn('Remove', Trash2, () => x.remove(), 'red')); box.append(x); };
  (rows ?? []).forEach(add); const w = h('div', {}, box, btn('Add', () => add(), 'line sm', Plus)); w.get = () => [...box.children].map((x) => [...x.querySelectorAll('input,textarea')].map((i) => i.value.trim())).filter((r) => r[0] && r[1]); w.clear = () => box.replaceChildren(); w.add = add; return w;
}

/* ---------- pictures ---------- */
/** Makes a WebP copy no wider than 1600px, so staff can upload phone photos as they are. */
async function shrink(file) {
  const bmp = await createImageBitmap(file); const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height)); const c = h('canvas', { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) }); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const b = await new Promise((r) => c.toBlob(r, 'image/webp', 0.86)); return b && b.type === 'image/webp' ? [b, 'webp'] : [file, file.type.split('/')[1].replace('jpeg', 'jpg')];
}
export async function upload(file) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('Use a JPEG, PNG or WebP picture.'); if (file.size > 15e6) throw new Error('That picture is over 15 MB.');
  const [body, ext] = await shrink(file), d = new Date(), path = `uploads/${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${slugify(file.name.replace(/\.\w+$/, '')) || 'photo'}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
  await run(sb.storage.from('site-images').upload(path, body, { contentType: body.type, cacheControl: '31536000' }));
  await run(sb.from('media').insert({ src: FILES + path, path, content_type: body.type, bytes: body.size, status: 'done' })); return FILES + path;
}
export const uploader = (done, multiple) => { const i = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', multiple: !!multiple, class: 'sr' }); const l = h('label', { class: 'drop' }, i, icon(Upload, 24), h('b', {}, 'Drop pictures here or click to upload'), h('small', {}, 'JPEG, PNG or WebP. Saved as WebP automatically.'));
  const take = async (files) => { l.classList.add('busy'); for (const f of files) try { done(await upload(f)); } catch (e) { toast(nice(e), true); } l.classList.remove('busy'); i.value = ''; };
  i.onchange = () => take([...i.files]); l.ondragover = (e) => { e.preventDefault(); l.classList.add('over'); }; l.ondragleave = () => l.classList.remove('over'); l.ondrop = (e) => { e.preventDefault(); l.classList.remove('over'); take([...e.dataTransfer.files]); }; return l; };
export function mediaGrid(onpick, tools) {
  let page = 0, q = ''; const grid = h('div', { class: 'media' }), more = btn('Load more', () => load(), 'line');
  const load = async (reset) => { if (reset) { page = 0; grid.replaceChildren(); } let s = sb.from('media').select('src,path,bytes').eq('status', 'done').order('updated_at', { ascending: false }).order('path').range(page * 60, page * 60 + 59); if (q) s = s.ilike('path', `%${q.replace(/[%_\\]/g, '')}%`); const { data } = await run(s); page++; more.hidden = data.length < 60;
    if (!data.length && page === 1) grid.append(h('p', { class: 'none' }, 'No pictures found.')); grid.append(...data.map((m) => { const x = h('div', {}, h('button', { type: 'button', onclick: () => onpick(FILES + m.path) }, h('img', { src: thumb(FILES + m.path, 320), alt: m.path.split('/').pop(), loading: 'lazy' })), h('small', { title: m.path }, m.path.split('/').pop()), tools && h('label', { class: 'mt' }, h('input', { type: 'checkbox', 'aria-label': 'Select ' + m.path.split('/').pop(), onchange: (e) => { x.classList.toggle('on', e.target.checked); tools(m, e.target.checked, () => x.remove()); } }))); return x; })); };
  const box = h('div', { class: 'mbox' }, searchBox('Search pictures by file name', (v) => { q = v; attempt(null, () => load(true)); }), uploader(() => load(true), true), grid, more); attempt(null, () => load()); return box;
}
export const pickImage = () => new Promise((ok) => { let v = null; const u = field({ label: 'Or paste an image address', placeholder: 'https://' }); const d = modal('Choose a picture', h('div', {}, u, btn('Use this address', () => { const x = u.get(); if (/^https:\/\//.test(x)) { v = x; d.close(); } else toast('The address must start with https://', true); }, 'line sm'), mediaGrid((x) => { v = x; d.close(); }))); d.classList.add('wide'); d.addEventListener('close', () => ok(v)); });
/** One picture with alt text. */
export function imageField(src, alt, altHint) {
  let cur = src || ''; const view = h('div', { class: 'shot' }), a = alt === undefined ? null : field({ label: 'Image description (alt text)', count: 125, placeholder: altHint, hint: 'Leave empty to use the title automatically.' }, alt);
  const draw = () => view.replaceChildren(cur ? h('img', { src: thumb(cur, 640), alt: '' }) : h('span', {}, 'No picture yet')); draw(); const set = (x) => { if (x) { cur = x; draw(); } };
  const w = h('div', { class: 'imgf' }, view, uploader(set), h('div', { class: 'row' }, btn('Choose from library', async () => set(await pickImage()), 'line sm', Img), btn('Remove', () => { cur = ''; draw(); }, 'line sm')), a); w.get = () => cur; w.alt = () => a?.get() ?? ''; return w;
}
/** Ordered gallery. First picture is the main one. */
export function gallery(list) {
  let l = (list ?? []).map((x) => ({ ...x })); const box = h('div', { class: 'gal' });
  const draw = () => box.replaceChildren(...l.map((x, i) => h('div', {}, h('img', { src: thumb(x.src, 320), alt: '' }), i === 0 && h('b', {}, 'Main'), h('input', { value: x.own ? x.alt ?? '' : '', placeholder: 'Alt text (automatic)', 'aria-label': `Alt text for picture ${i + 1}`, oninput: (e) => { x.alt = e.target.value; x.own = !!e.target.value.trim(); } }), h('span', {}, ibtn('Move earlier', ChevronLeft, () => { if (i) { [l[i - 1], l[i]] = [l[i], l[i - 1]]; draw(); } }), ibtn('Move later', ChevronRight, () => { if (i < l.length - 1) { [l[i + 1], l[i]] = [l[i], l[i + 1]]; draw(); } }), ibtn('Remove', Trash2, () => { l.splice(i, 1); draw(); }, 'red')))));
  const put = (src) => { if (!src) return; if (l.length >= 20) return toast('Up to 20 pictures per product.', true); l.push({ src, alt: '' }); draw(); }; draw();
  const w = h('div', {}, box, uploader(put, true), btn('Choose from library', async () => put(await pickImage()), 'line sm', Img)); w.get = () => l; return w;
}

/* ---------- rich text ---------- */
export function clean(html) {
  const d = new DOMParser().parseFromString(html, 'text/html');
  d.querySelectorAll('script,style,object,embed,form,input,button,link,meta,base,svg,math,template,noscript').forEach((e) => e.remove());
  d.querySelectorAll('iframe').forEach((e) => { if (!/^https:\/\/(www\.)?(youtube\.com|youtube-nocookie\.com|google\.com\/maps)\//.test(e.getAttribute('src') ?? '')) e.remove(); });
  d.querySelectorAll('h1').forEach((e) => { const n = d.createElement('h2'); n.append(...e.childNodes); e.replaceWith(n); });
  const keep = new Set(['href', 'src', 'alt', 'title', 'colspan', 'rowspan', 'width', 'height', 'allowfullscreen', 'target', 'rel']);
  d.querySelectorAll('*').forEach((e) => { for (const a of [...e.attributes]) if (!keep.has(a.name) || (/^(href|src)$/.test(a.name) && !/^(https?:|mailto:|tel:|\/|#)/i.test(a.value.trim()))) e.removeAttribute(a.name); });
  d.querySelectorAll('span,font').forEach((e) => e.replaceWith(...e.childNodes)); return d.body.innerHTML.trim();
}
export function rich(html, label = 'Content') {
  const ed = h('div', { class: 'ed', contentEditable: 'true', role: 'textbox', 'aria-multiline': 'true', 'aria-label': label }), src = h('textarea', { class: 'src', hidden: true, 'aria-label': label + ' HTML', spellcheck: false }); ed.innerHTML = clean(html ?? '') || '<p><br></p>';
  const cmd = (c, v) => { ed.focus(); document.execCommand(c, false, v); }, block = (t) => () => { const cur = document.queryCommandValue('formatBlock').toLowerCase(); cmd('formatBlock', cur === t ? 'p' : t); };
  const keepSel = () => { const s = getSelection(); const r = s.rangeCount && ed.contains(s.anchorNode) ? s.getRangeAt(0) : null; return () => { ed.focus(); if (r) { s.removeAllRanges(); s.addRange(r); } }; };
  const link = () => { const back = keepSel(), f = field({ label: 'Link address', placeholder: '/product-category/solar-panels/ or https://', hint: 'Leave empty to remove the link.' }); const d = modal('Link', f, [btn('Save link', () => { const u = f.get(); if (u && !/^(https?:\/\/|\/|mailto:|tel:|#)/.test(u)) return toast('Start with / or https://', true); d.close(); back(); u ? document.execCommand('createLink', false, u) : document.execCommand('unlink'); })]); };
  const image = async () => { const back = keepSel(), u = await pickImage(); if (!u) return; back(); const fig = h('figure', {}, h('img', { src: thumb(u, 828).startsWith('/_v') ? u : u, alt: '' })); document.execCommand('insertHTML', false, fig.outerHTML + '<p><br></p>'); };
  const table = () => cmd('insertHTML', '<table><tbody><tr><th>Item</th><th>Detail</th></tr><tr><td>…</td><td>…</td></tr><tr><td>…</td><td>…</td></tr></tbody></table><p><br></p>');
  const flip = (b) => { const on = src.hidden; if (on) src.value = clean(ed.innerHTML); else ed.innerHTML = clean(src.value); src.hidden = !on; ed.hidden = on; b.classList.toggle('on', on); };
  const T = [['Bold', Bold, () => cmd('bold')], ['Italic', Italic, () => cmd('italic')], ['Underline', Underline, () => cmd('underline')], 0, ['Heading', Heading2, block('h2')], ['Subheading', Heading3, block('h3')], ['Small heading', Heading4, block('h4')], 0, ['Bullet list', List, () => cmd('insertUnorderedList')], ['Numbered list', ListOrdered, () => cmd('insertOrderedList')], ['Link', Link, link], ['Picture', Img, image], ['Insert table', Table, table], 0, ['Undo', Undo2, () => cmd('undo')], ['Redo', Redo2, () => cmd('redo')], 0, ['Edit HTML', Code, flip]];
  ed.addEventListener('paste', (e) => { e.preventDefault(); const t = e.clipboardData, x = t.getData('text/html'); document.execCommand('insertHTML', false, x ? clean(x) : t.getData('text/plain').split(/\n{2,}/).map((p) => h('p', {}, p).outerHTML).join('')); });
  const bar = h('div', { class: 'tb', role: 'toolbar', 'aria-label': label + ' formatting' }, T.map((t) => (t ? (() => { const b = ibtn(t[0], t[1], t[2]); b.addEventListener('mousedown', (e) => e.preventDefault()); return b; })() : h('i', {}))));
  const w = h('div', { class: 'rich' }, bar, ed, src); w.get = () => { const v = clean(src.hidden ? ed.innerHTML : src.value); return v.replace(/<p>(<br>|\s|&nbsp;)*<\/p>/g, '') ? v : ''; }; return w;
}

/* ---------- lists ---------- */
export function searchBox(label, on) { let t; return h('label', { class: 'sb' }, icon(Search, 17), h('input', { type: 'search', placeholder: label, 'aria-label': label, oninput: (e) => { clearTimeout(t); t = setTimeout(() => on(e.target.value.trim()), 250); } })); }
export function csv(name, rows) { const c = (v) => { let s = v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v); if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }; const k = Object.keys(rows[0] ?? {}); const a = h('a', { href: URL.createObjectURL(new Blob(['\ufeff' + [k.map(c).join(), ...rows.map((r) => k.map((x) => c(r[x])).join())].join('\r\n')], { type: 'text/csv' })), download: `${name}-${new Date().toISOString().slice(0, 10)}.csv` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
/** Long lists of ids go out in parts, so the request address never gets too long. */
export const parts = async (ids, fn) => { const out = []; for (let i = 0; i < ids.length; i += 80) { const r = await fn(ids.slice(i, i + 80)); if (r?.data) out.push(...r.data); } return out; };
const plural = (n, w = 'record') => `${n} ${n === 1 ? w : w.endsWith('y') ? w.slice(0, -1) + 'ies' : w + 's'}`;
/** Change chosen fields on many records. Only ticked fields are saved. */
export function bulkEdit(table, id, fields, ids, done) {
  const rows = fields.map((f) => { const x = field({ ...f, required: false }, f.type === 'check' ? false : ''), tick = h('input', { type: 'checkbox', 'aria-label': 'Change ' + f.label }), on = () => (tick.checked = true); x.addEventListener('input', on); x.addEventListener('change', on); return { f, x, tick, el: h('div', { class: 'be' }, tick, x) }; });
  const d = modal(`Edit ${plural(ids.length)}`, h('div', {}, h('p', { class: 'mute' }, 'Only ticked fields change. The rest stay as they are.'), rows.map((r) => r.el)), [btn('Cancel', () => d.close(), 'line'), btn('Save', (b) => attempt(b, async () => {
    const v = {}; for (const { f, x, tick } of rows) if (tick.checked) { const val = x.get(); if (f.must && (val == null || val === '')) throw new Error(`Choose a value for ${f.label}, or untick it.`); v[f.k] = f.type === 'number' && val != null ? Math.round(val) : val; }
    if (!Object.keys(v).length) throw new Error('Tick at least one field to change.'); await parts(ids, (l) => run(sb.from(table).update(v).in(id, l))); d.close(); toast(plural(ids.length) + ' changed'); await done(); }))]);
}
/**
 * A table page with tabs, search, filters, sorting, pages, ticks, bulk actions, export and delete.
 * o: {title, table, select, id, tabs:{k,items:[[value,label]],start}, cols:[{t,v(row)}], search:[columns], filters:[{label,k,options}], sort:[[label,col,asc]], base(query), create, actions(row,reload), remove, exportCols, size,
 *     bulk:[[label, fn(ids, rows, reload)]], edit:[fields for bulk edit], guard(row) throws when a record must stay, after(row) after a delete}
 */
export function list(o) {
  let q = '', page = 0, total = 0, sort = o.sort?.[0], tab = o.tabs?.start ?? '', shown = [], last = null; const size = o.size ?? 25, pick = new Map(), F = {}, id = o.id ?? 'id', one = o.word ?? 'record';
  const ticks = () => [...body.querySelectorAll('input.tk')], body = h('tbody'), info = h('span'), pages = h('div', { class: 'pg' }), bulk = h('div', { class: 'bulk', hidden: true }), tabs = h('div', { class: 'ltabs', role: 'group', 'aria-label': 'Show' });
  const setPage = (on) => { shown.forEach((r) => (on ? pick.set(r[id], r) : pick.delete(r[id]))); marks(); };
  const all = h('input', { type: 'checkbox', 'aria-label': 'Select all on this page', onchange: () => setPage(all.checked) }), all2 = h('input', { type: 'checkbox', onchange: () => setPage(all2.checked) });
  const tabbed = (s, v) => (v ? s.eq(o.tabs.k, v) : s);
  const query = (cols, count) => { let s = sb.from(o.table).select(cols, count ? { count: 'exact' } : undefined); if (o.base) s = o.base(s); if (o.tabs) s = tabbed(s, tab); for (const f of o.filters ?? []) if (F[f.label]) s = f.apply ? f.apply(s, F[f.label]) : s.eq(f.k, F[f.label]); const w = q.replace(/[%_\\,()"']/g, ' ').trim(); if (w) s = s.or(o.search.map((c) => `${c}.ilike."%${w}%"`).join()); if (sort) s = s.order(sort[1], { ascending: !!sort[2], nullsFirst: false }); return s.order(id); };
  const everything = async () => { const out = []; for (let i = 0; ; i += 500) { const { data } = await run(query(o.select ?? '*').range(i, i + 499)); out.push(...data); if (data.length < 500) return out; } };
  const erase = async (rows) => {
    const stay = [], go = rows.filter((r) => { try { o.guard?.(r); return true; } catch (e) { stay.push(e.message); return false; } }); if (!go.length) throw new Error(stay[0]);
    const what = go.length === 1 ? `“${o.name?.(go[0]) ?? go[0].name ?? go[0].title ?? go[0].reference ?? ''}” will be removed.` : `${plural(go.length, one)} will be removed.`;
    if (!(await ask(go.length === 1 ? `Delete this ${one}?` : `Delete ${plural(go.length, one)}?`, `${what} This cannot be undone.${stay.length ? `\n\n${stay.length} of your selection will stay. ${stay[0]}` : ''}`))) return;
    await parts(go.map((r) => r[id]), (l) => run(sb.from(o.table).delete().in(id, l))); go.forEach((r) => pick.delete(r[id])); for (const r of go) await o.after?.(r); toast(go.length === 1 ? 'Deleted' : plural(go.length, one) + ' deleted'); window.pubState?.(); await load();
  };
  const finish = async () => { pick.clear(); window.pubState?.(); await load(); };
  function marks() {
    ticks().forEach((c) => { c.checked = pick.has(c.row[id]); c.closest('tr').classList.toggle('on', c.checked); }); const n = shown.filter((r) => pick.has(r[id])).length; for (const c of [all, all2]) { c.checked = n > 0 && n === shown.length; c.indeterminate = n > 0 && n < shown.length; }
    bulk.hidden = !pick.size; const ids = () => [...pick.keys()];
    bulk.replaceChildren(...[h('b', {}, `${pick.size} selected`), total > pick.size && total > shown.length && btn(`Select all ${total}`, (b) => attempt(b, async () => { (await everything()).forEach((r) => pick.set(r[id], r)); marks(); }), 'link'), btn('Clear', () => { pick.clear(); marks(); }, 'link'), h('i', { class: 'gap' }),
      o.edit && btn('Edit', () => bulkEdit(o.table, id, o.edit, ids(), finish), 'line sm'), ...(o.bulk ?? []).map(([t, fn]) => btn(t, (b) => attempt(b, async () => { if ((await fn(ids(), [...pick.values()], finish)) === false) return; toast('Done'); await finish(); }), 'line sm')),
      btn('Export', () => csv(o.table, [...pick.values()]), 'line sm'), o.remove !== false && btn('Delete', (b) => attempt(b, () => erase([...pick.values()])), 'red sm')].filter(Boolean));
  }
  const drawTabs = async () => { if (!o.tabs) return; const c = await Promise.all(o.tabs.items.map(async ([v]) => { let s = sb.from(o.table).select(id, { count: 'exact', head: true }); if (o.base) s = o.base(s); return (await run(tabbed(s, v))).count ?? 0; })); tabs.replaceChildren(...o.tabs.items.map(([v, t], i) => h('button', { type: 'button', 'aria-pressed': String(v === tab), onclick: () => { tab = v; re(); } }, t, h('span', {}, c[i])))); };
  const load = async () => {
    const { data, count } = await run(query(o.select ?? '*', true).range(page * size, page * size + size - 1)); total = count ?? 0; if (!data.length && page) { page = 0; return load(); } const rows = o.join ? await o.join(data) : data; shown = rows; last = null;
    body.replaceChildren(...(rows.length ? rows.map((r, i) => { const c = h('input', { type: 'checkbox', class: 'tk', 'aria-label': 'Select ' + (o.name?.(r) ?? r.name ?? r.title ?? r.reference ?? 'row') }); c.row = r;
      // Shift and click ticks everything in between.
      c.onclick = (e) => { const from = e.shiftKey && last != null ? Math.min(last, i) : i, to = e.shiftKey && last != null ? Math.max(last, i) : i; for (let k = from; k <= to; k++) c.checked ? pick.set(rows[k][id], rows[k]) : pick.delete(rows[k][id]); last = i; marks(); };
      return h('tr', {}, h('td', { class: 'ck' }, c), o.cols.map((x) => h('td', { 'data-l': x.t }, x.v(r))), h('td', { class: 'ac' }, h('span', {}, o.actions?.(r, load), o.remove !== false && ibtn('Delete', Trash2, (b) => attempt(b, () => erase([r])), 'red')))); }) : [h('tr', {}, h('td', { colSpan: o.cols.length + 2, class: 'none' }, q ? 'Nothing matches that search.' : tab || Object.values(F).some(Boolean) ? 'Nothing here.' : o.empty ?? 'No records yet.'))]));
    const n = Math.ceil(total / size); info.textContent = total ? `Showing ${page * size + 1}-${page * size + data.length} of ${total}` : ''; const go = (p) => () => { page = p; attempt(null, load); };
    pages.replaceChildren(...(n > 1 ? [h('button', { type: 'button', disabled: !page, 'aria-label': 'Previous page', onclick: go(page - 1) }, '‹'), ...[...new Set([0, page - 1, page, page + 1, n - 1])].filter((p) => p >= 0 && p < n).map((p) => h('button', { type: 'button', 'aria-current': p === page ? 'page' : null, onclick: go(p) }, p + 1)), h('button', { type: 'button', disabled: page >= n - 1, 'aria-label': 'Next page', onclick: go(page + 1) }, '›')] : [])); marks(); drawTabs().catch(() => {});
  };
  const re = () => { page = 0; pick.clear(); attempt(null, load); };
  const sel = (label, opts, on) => h('select', { 'aria-label': label, onchange: (e) => on(e.target.value) }, opts.map(([v, t]) => h('option', { value: v }, t)));
  const el = h('section', { class: 'card tbl' }, h('div', { class: 'th' }, h('h2', {}, o.title), h('div', { class: 'row' }, ibtn('Refresh', RefreshCw, (b) => attempt(b, load)), btn('Export', (b) => attempt(b, async () => { const { data } = await run(query(o.exportCols ?? '*').limit(1000)); data.length ? csv(o.table, data) : toast('Nothing to export', true); }), 'line', Download), o.create && (typeof o.create[1] === 'string' ? h('a', { class: 'b', href: o.create[1] }, icon(Plus, 17), o.create[0]) : btn(o.create[0], () => o.create[1](load), '', Plus)))),
    o.tabs && tabs, h('div', { class: 'fl' }, o.search && searchBox('Search…', (v) => { q = v; re(); }), h('div', { class: 'row' }, (o.filters ?? []).map((f) => sel(f.label, [['', f.label], ...f.options.map((x) => (Array.isArray(x) ? x : [x, x]))], (v) => { F[f.label] = v; re(); })), o.sort?.length > 1 && sel('Sort', o.sort.map((s, i) => [i, s[0]]), (v) => { sort = o.sort[v]; re(); }))), h('label', { class: 'pickall' }, all2, 'Select all on this page'), bulk,
    h('div', { class: 'sc' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', { class: 'ck' }, all), o.cols.map((c) => h('th', {}, c.t)), h('th', { class: 'ac' }, 'Action'))), body)), h('div', { class: 'tf' }, info, pages));
  el.reload = load; attempt(null, load); return el;
}
/** Create or edit a simple record in a pop-up. */
export function quick(title, table, fields, row, done, opt = {}) {
  const f = form(fields, row ?? opt.start ?? {}); const d = modal(title, f.el, [btn('Cancel', () => d.close(), 'line'), btn('Save', (b) => attempt(b, async () => { let v = f.get(); if (opt.map) v = opt.map(v, row); const id = opt.id ?? 'id'; if (row) await run(sb.from(table).update(v).eq(id, row[id])); else await run(sb.from(table).insert(v)); toast('Saved'); d.close(); done?.(); }))]); opt.ready?.(f, d); return d;
}
