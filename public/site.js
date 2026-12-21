// Everything interactive on the site. No framework.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const WA = document.documentElement.dataset.wa, KEY = 'we-cart-v1';
  const ksh = (n) => 'KSh ' + Math.round(n).toLocaleString('en-US');
  const wa = (t) => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t);
  const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const k in props) k in e ? (e[k] = props[k]) : e.setAttribute(k, props[k]); e.append(...kids.filter((x) => x != null)); return e; };

  /* database: public key, every table is guarded by access rules */
  const DB = 'https://filduybotjipdbrsvouj.supabase.co', PUB = 'sb_publishable_YTjhQie46agXVt3m1aLSIA_m1hG7b85';
  const me = () => { try { const s = JSON.parse(localStorage.getItem('we-auth') || 'null'); return s && s.expires_at * 1000 > Date.now() + 20000 ? s : null; } catch { return null; } };
  const db = async (path, body) => {
    const s = me(), h = { apikey: PUB, 'Content-Type': 'application/json' }; if (s && body) h.Authorization = 'Bearer ' + s.access_token;
    const r = await fetch(DB + '/rest/v1/' + path, { method: body ? 'POST' : 'GET', headers: h, body: body && JSON.stringify(body) }), t = await r.text(), j = t ? JSON.parse(t) : null;
    if (!r.ok) throw new Error(j?.code === 'P0001' ? j.message : 'We could not reach the shop just now. Please order on WhatsApp instead.'); return j;
  };
  const say = (box, t) => { box.textContent = t || ''; box.hidden = !t; };
  { const u = me()?.user; if (u) $$('[data-user]').forEach((e) => (e.textContent = (u.user_metadata?.name || u.email).split(/[ @]/)[0].slice(0, 16))); }

  /* cart */
  let lines = [];
  const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(v)) lines = v.map((l) => { const m = /^\/_vercel\/image\?url=([^&]+)/.exec(l.image || ''); return m ? { ...l, image: decodeURIComponent(m[1]) } : l; }); } catch {} };
  const count = () => { const n = lines.reduce((s, l) => s + l.qty, 0); $$('[data-count]').forEach((b) => { b.textContent = n; b.hidden = !n; }); $$('[data-count-text]').forEach((b) => (b.textContent = n + (n === 1 ? ' item' : ' items'))); };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch {} count(); };
  const put = (p, more = true) => { const l = lines.find((x) => x.slug === p.slug); if (!l) lines.push({ ...p, qty: 1 }); else if (more) l.qty++; save(); };
  read(); count();

  /* menu */
  const drawer = $('#drawer'); let from;
  const menu = (open) => { drawer.inert = !open; document.documentElement.classList.toggle('menu', open); $$('[data-menu]').forEach((b) => b.setAttribute('aria-expanded', open)); if (open) { from = document.activeElement; $('.close', drawer).focus(); } else from?.focus(); };
  const ex = $('[data-explore]'); const explore = (o) => { ex.classList.toggle('open', o); $('button', ex).setAttribute('aria-expanded', o); };

  /* pictures that wait */
  const wake = (r) => $$('img[data-src]', r).forEach((i) => { i.sizes = i.dataset.sizes; if (i.dataset.srcset) i.srcset = i.dataset.srcset; i.src = i.dataset.src; delete i.dataset.src; });

  ex?.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && $('button', ex).setAttribute('aria-expanded', true));
  ex?.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && explore(false));

  /* The blurred stand-in behind a picture goes away once the picture is there. */
  const clear = (i) => { if (i.style.background) i.style.background = ''; };
  document.addEventListener('load', (e) => e.target.tagName === 'IMG' && clear(e.target), true); $$('img[style]').forEach((i) => i.complete && i.naturalWidth && clear(i));

  /* Speed. Once the page is up, fetch the rest of its pictures so they are ready before anyone scrolls to them. */
  const light = navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType || '');
  const early = () => { const l = $$('main img[loading=lazy]'); let i = 0; const next = () => { const g = l[i++]; if (!g) return; g.loading = 'eager'; g.complete ? next() : (g.addEventListener('load', next, { once: true }), g.addEventListener('error', next, { once: true })); }; for (let k = 0; k < 6; k++) next(); };
  if (!light) { const start = () => setTimeout(early, 200); document.readyState === 'complete' ? start() : addEventListener('load', start); }
  /* Safari and Firefox have no prerendering, so fetch the next page when a link is hovered or touched. */
  if (!light && !HTMLScriptElement.supports?.('speculationrules')) {
    const seen = new Set(), warm = (e) => { const a = e.target.closest?.('a[href]'); if (!a || a.origin !== location.origin || a.search || /^\/(cart|account|admin)\//.test(a.pathname) || seen.has(a.pathname) || a.pathname === location.pathname) return; seen.add(a.pathname); document.head.append(el('link', { rel: 'prefetch', href: a.pathname })); };
    document.addEventListener('pointerover', warm, { passive: true }); document.addEventListener('touchstart', warm, { passive: true });
  }
  document.addEventListener('prerenderingchange', () => { read(); count(); });

  /* hero */
  const hero = $('[data-hero]');
  if (hero) {
    const s = $$('.slide', hero), d = $$('[data-dot]', hero); let at = 0, timer;
    const go = (k) => { at = (k + s.length) % s.length; wake(s[at]); wake(s[(at + 1) % s.length]); s.forEach((e, i) => { e.dataset.on = i === at; e.inert = i !== at; }); d.forEach((e, i) => e.setAttribute('aria-current', i === at)); };
    const stop = () => clearInterval(timer);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) addEventListener('load', () => { timer = setInterval(() => document.hidden || go(at + 1), 7000); setTimeout(() => wake(s[1]), 3000); });
    hero.addEventListener('mouseenter', stop); hero.addEventListener('focusin', stop);
    hero.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; stop(); b.dataset.go ? go(at + +b.dataset.go) : go(+b.dataset.dot); });
    let x = null; hero.addEventListener('touchstart', (e) => { x = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', (e) => { const m = e.changedTouches[0].clientX - x; if (Math.abs(m) > 45) { stop(); go(at + (m < 0 ? 1 : -1)); } }, { passive: true });
  }

  document.addEventListener('click', (e) => {
    const t = e.target, b = t.closest('button, [data-close]');
    if (ex && !ex.contains(t)) explore(false);
    if (!b) return;
    if (b.dataset.add) { put(JSON.parse(b.dataset.add)); b.classList.add('ok'); const s = $('span', b), o = s?.textContent; if (s) s.textContent = 'Added'; setTimeout(() => { b.classList.remove('ok'); if (s) s.textContent = o === 'Added' ? 'Add to cart' : o; }, 1500); }
    else if (b.dataset.buy) { put(JSON.parse(b.dataset.buy), false); location.href = '/cart/'; }
    else if ('menu' in b.dataset) menu(true);
    else if ('close' in b.dataset) menu(false);
    else if (b.parentElement === ex) explore(e.pointerType === 'mouse' && matchMedia('(hover:hover)').matches ? true : !ex.classList.contains('open'));
    else if (b.dataset.slide) { const r = $('.rail', b.parentElement); r.scrollBy({ left: b.dataset.slide * r.clientWidth * 0.85, behavior: 'smooth' }); }
    else if (b.getAttribute('role') === 'tab') {
      const box = b.closest('[data-tabs]'), all = $$('[role=tab]', box), i = all.indexOf(b), rail = $('.rail', box);
      box.first ??= [...rail.childNodes]; all.forEach((x) => x.setAttribute('aria-selected', x === b));
      rail.replaceChildren(...(i ? [$$('template', box)[i - 1].content.cloneNode(true)] : box.first)); rail.scrollLeft = 0; $('.more', box).href = b.dataset.href;
    } else if (b.closest('.gal-t')) { const g = b.closest('[data-gallery]'), all = $$('.gal-t button', g), i = all.indexOf(b); all.forEach((x, k) => x.setAttribute('aria-current', k === i)); $$('.gal-m > div', g).forEach((x, k) => (x.hidden = k !== i)); }
  });
  document.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (ex) explore(false); if (!drawer.inert) menu(false); });

  /* quote form */
  $('[data-quote]')?.addEventListener('submit', async (e) => {
    e.preventDefault(); const form = e.target, f = new FormData(form), b = $('button', form), err = $('.err', form), ok = $('.good', form); b.disabled = true; say(err); say(ok);
    try { await db('rpc/send_enquiry', { p_name: f.get('name'), p_phone: f.get('phone'), p_need: f.get('need'), p_place: f.get('place'), p_message: f.get('msg') }); form.reset(); say(ok, 'Thank you. We have your message and will contact you soon.'); }
    catch (x) { say(err, x.message.replace('order on WhatsApp', 'message us on WhatsApp')); }
    b.disabled = false;
  });

  /* search page */
  const sp = $('[data-search]');
  if (sp) {
    const q = $('input', sp), c = $('select', sp), p = $('p', sp), ul = $('ul', sp), u = new URLSearchParams(location.search), pg = $('[data-pages]', sp), SIZE = 20; let all, page = 1, was = '';
    q.value = u.get('q') || ''; c.value = u.get('category') || '';
    const draw = () => {
      if (!all) return; const w = q.value.toLowerCase().split(/\s+/).filter(Boolean);
      const hits = w.length || c.value ? all.filter((h) => (!c.value || h.c.split(' ').includes(c.value)) && w.every((x) => h.n.toLowerCase().includes(x.replace(/s$/, '')))) : [];
      const key = q.value + c.value, pages = Math.ceil(hits.length / SIZE), from = (page = key === was ? Math.min(page, pages || 1) : 1, was = key, (page - 1) * SIZE);
      p.textContent = w.length || c.value ? hits.length + (hits.length === 1 ? ' result' : ' results') : 'Type what you are looking for.';
      ul.replaceChildren(...hits.slice(from, from + SIZE).map((h) => el('li', {}, el('a', { href: h.u }, el('span', {}, h.k), el('strong', {}, h.n), el('em', {}, h.p)))));
      const to = (n, t, x = {}) => { const b = el('button', { type: 'button', ...x }, t); b.onclick = () => { if (n === page) return; page = n; draw(); sp.scrollIntoView(); }; return b; };
      const end = (n, t, off) => to(n, t, { class: 'pgr-a', ...(off && { disabled: '' }) }), near = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) < 2);
      pg.replaceChildren(...(pages > 1 ? [el('div', { class: 'pgr big', style: `--at:${(page / pages) * 100}%` }, el('p', {}, `Showing ${from + 1}–${Math.min(from + SIZE, hits.length)} of ${hits.length} results`), el('nav', { 'aria-label': 'Pages' }, end(page - 1, '‹ Previous', page === 1), el('span', { class: 'pgr-m' }, `Page ${page} of ${pages}`), el('ul', {}, ...near.flatMap((n, i) => [...(i && n - near[i - 1] > 1 ? [el('li', {}, el('span', {}, '…'))] : []), el('li', {}, to(n, String(n), { 'aria-label': 'Page ' + n, ...(n === page && { 'aria-current': 'page' }) }))])), end(page + 1, 'Next ›', page === pages)))] : []));
    };
    fetch('/search-index.json').then((r) => (r.ok ? r.json() : Promise.reject())).then((j) => { all = j; draw(); }).catch(() => (p.textContent = 'Search could not load. Refresh the page to try again.'));
    q.oninput = c.onchange = draw; $('form', sp).onsubmit = (e) => { e.preventDefault(); history.replaceState(null, '', '/search/?q=' + encodeURIComponent(q.value) + (c.value ? '&category=' + c.value : '')); draw(); };
  }

  /* cart page */
  const cp = $('[data-cart]');
  if (cp) {
    const list = $('.cart-l', cp), send = $('[data-send]', cp), form = $('[data-order]', cp), f = form.elements, err = $('.err', form), ups = $('.ups', cp); let offers = [], fresh = '';
    const total = (l) => l.reduce((s, x) => s + x.price * x.qty, 0);
    const text = (l, ref) => { const t = total(l), ask = l.some((x) => !x.price); return [ref ? `Hello Water Equation Solar, I have placed order ${ref}:` : 'Hello Water Equation Solar, I would like to order:', ...l.map((x) => `- ${x.qty} x ${x.name}${x.price ? ` (${ksh(x.price)} each)` : ' (price please)'}`), t && `Total: ${ksh(t)}${ask ? ' plus items to be priced' : ''}`, f.name.value && 'Name: ' + f.name.value, f.town.value && 'Deliver to: ' + f.town.value].filter(Boolean).join('\n'); };
    const draw = () => {
      $('.cart', cp).hidden = !lines.length; $('.none', cp).hidden = !!lines.length;
      $('[data-total]', cp).textContent = ksh(total(lines)); $('[data-ask]', cp).hidden = !lines.some((x) => !x.price); send.href = wa(text(lines));
      const step = (x, n) => { x.qty += n; if (x.qty < 1) lines = lines.filter((y) => y !== x); save(); draw(); };
      list.replaceChildren(...lines.map((x) => el('li', {}, el('img', { src: x.image, alt: '', width: 76, height: 76 }), el('div', {}, el('a', { href: '/product/' + x.slug + '/' }, x.name), el('p', {}, x.price ? ksh(x.price) : 'Price on request')),
        el('div', { className: 'qty' }, el('button', { type: 'button', ariaLabel: 'One less ' + x.name, onclick: () => step(x, -1) }, '−'), el('span', {}, String(x.qty)), el('button', { type: 'button', ariaLabel: 'One more ' + x.name, onclick: () => step(x, 1) }, '+')), el('button', { type: 'button', className: 'del', onclick: () => step(x, -x.qty) }, 'Remove'))));
      drawOffers();
    };
    /* add-ons chosen by staff */
    const live = 'https://filduybotjipdbrsvouj.supabase.co/storage/v1/object/public/site-images/', pic = (u) => { u = u.replace(/^https?:\/\/(www\.)?waterequationsolar\.com\/wp-content\/uploads\//i, ''); try { u = decodeURIComponent(u); } catch {} return /^https:/.test(u) ? u : live + u.normalize('NFKD').replace(/[^A-Za-z0-9._/-]+/g, '-'); };
    const drawOffers = async () => {
      const key = lines.map((l) => l.slug).sort().join(); if (!offers.length || !lines.length) return (ups.hidden = true);
      if (key !== fresh) { fresh = key; drawOffers.map = await db('products?select=id,slug,type:site_categories!products_type_slug_fkey(slug,parent_slug)&slug=in.(' + lines.map((l) => l.slug).join() + ')').catch(() => []); }
      const has = drawOffers.map || [], hit = offers.filter((o) => o.product && !lines.some((l) => l.slug === o.product.slug) && (o.rule === 'always' || (o.rule === 'product' ? has.some((p) => p.id === o.trigger_product_id) : has.some((p) => p.type && [p.type.slug, p.type.parent_slug].includes(o.category_slug))))).slice(0, 3);
      ups.hidden = !hit.length;
      $('ul', ups).replaceChildren(...hit.map((o) => { const p = o.product, price = Math.round(((+p.price || 0) * (100 - o.discount)) / 100), image = p.images?.[0] ? pic(p.images[0].src) : '/logo.webp';
        return el('li', {}, el('img', { src: image, alt: '', width: 64, height: 64 }), el('div', {}, el('strong', {}, p.name), el('small', {}, o.pitch), price ? ksh(price) + (o.discount ? ` (${o.discount}% off)` : '') : 'Price on request'), el('button', { type: 'button', className: 'btn amber', onclick: () => { lines.push({ slug: p.slug, name: p.name, price, image, qty: 1, upsell: o.id }); save(); draw(); } }, 'Add')); }));
    };
    { const u = me()?.user; if (u) { f.name.value = u.user_metadata?.name || ''; f.phone.value = u.user_metadata?.phone || ''; f.email.value = u.email || ''; } }
    form.oninput = () => (send.href = wa(text(lines)));
    form.onsubmit = async (e) => {
      e.preventDefault(); const b = $('button', form); b.disabled = true; b.textContent = 'Placing your order…'; say(err);
      try {
        const r = await db('rpc/place_order', { p_items: lines.map((l) => ({ slug: l.slug, qty: l.qty, upsell: l.upsell })), p_name: f.name.value, p_phone: f.phone.value, p_town: f.town.value, p_email: f.email.value });
        $('[data-ref]', cp).textContent = r.reference; $('[data-next]', cp).textContent = r.needs_price ? 'We will call you with the price of the items marked "price on request".' : 'Total: ' + ksh(r.total) + '. We will call you to confirm.'; $('[data-confirm]', cp).href = wa(text(r.items, r.reference));
        lines = []; save(); draw(); $('.none', cp).hidden = true; $('.done', cp).hidden = false; $('.done', cp).scrollIntoView({ block: 'center' });
      } catch (x) { say(err, x.message); }
      b.disabled = false; b.textContent = 'Place order';
    };
    draw(); if (lines.length) db('upsells?select=id,rule,category_slug,trigger_product_id,pitch,discount,product:products!upsells_product_id_fkey(slug,name,price,images)&active=is.true&order=position').then((o) => { offers = o; drawOffers(); }).catch(() => {});
  }
  addEventListener('pageshow', (e) => { if (e.persisted) { read(); count(); } });
})();
