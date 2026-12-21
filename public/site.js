// Everything interactive on the site. No framework.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const WA = '254738344112', KEY = 'we-cart-v1';
  const ksh = (n) => 'KSh ' + Math.round(n).toLocaleString('en-US');
  const wa = (t) => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t);
  const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const k in props) k in e ? (e[k] = props[k]) : e.setAttribute(k, props[k]); e.append(...kids.filter((x) => x != null)); return e; };

  /* cart */
  let lines = [];
  const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(v)) lines = v; } catch {} };
  const count = () => { const n = lines.reduce((s, l) => s + l.qty, 0); $$('[data-count]').forEach((b) => { b.textContent = n; b.hidden = !n; }); $$('[data-count-text]').forEach((b) => (b.textContent = n + (n === 1 ? ' item' : ' items'))); };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch {} count(); };
  const put = (p, more = true) => { const l = lines.find((x) => x.slug === p.slug); if (!l) lines.push({ ...p, qty: 1 }); else if (more) l.qty++; save(); };
  read(); count();

  /* menu */
  const drawer = $('#drawer'); let from;
  const menu = (open) => { drawer.inert = !open; document.documentElement.classList.toggle('menu', open); $$('[data-menu]').forEach((b) => b.setAttribute('aria-expanded', open)); if (open) { from = document.activeElement; $('.close', drawer).focus(); } else from?.focus(); };
  const ex = $('[data-explore]'); const explore = (o) => { ex.classList.toggle('open', o); $('button', ex).setAttribute('aria-expanded', o); };

  /* pictures that wait */
  const wake = (r) => $$('img[data-src]', r).forEach((i) => { i.sizes = i.dataset.sizes; i.srcset = i.dataset.srcset; i.src = i.dataset.src; delete i.dataset.src; });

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
    else if (b.parentElement === ex) explore(!ex.classList.contains('open'));
    else if (b.dataset.slide) { const r = $('.rail', b.parentElement); r.scrollBy({ left: b.dataset.slide * r.clientWidth * 0.85, behavior: 'smooth' }); }
    else if (b.getAttribute('role') === 'tab') {
      const box = b.closest('[data-tabs]'), all = $$('[role=tab]', box), i = all.indexOf(b), rail = $('.rail', box);
      box.first ??= [...rail.childNodes]; all.forEach((x) => x.setAttribute('aria-selected', x === b));
      rail.replaceChildren(...(i ? [$$('template', box)[i - 1].content.cloneNode(true)] : box.first)); rail.scrollLeft = 0; $('.more', box).href = b.dataset.href;
    } else if (b.closest('.gal-t')) { const g = b.closest('[data-gallery]'), all = $$('.gal-t button', g), i = all.indexOf(b); all.forEach((x, k) => x.setAttribute('aria-current', k === i)); $$('.gal-m > div', g).forEach((x, k) => (x.hidden = k !== i)); }
  });
  document.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (ex) explore(false); if (!drawer.inert) menu(false); });

  /* quote form */
  $('[data-quote]')?.addEventListener('submit', (e) => { e.preventDefault(); const f = new FormData(e.target); open(wa(`Hello Water Equation Solar, I would like a quote.\nName: ${f.get('name')}\nService: ${f.get('need')}\nLocation: ${f.get('place')}\nDetails: ${f.get('msg')}`), '_blank', 'noopener'); });

  /* search page */
  const sp = $('[data-search]');
  if (sp) {
    const q = $('input', sp), c = $('select', sp), p = $('p', sp), ul = $('ul', sp), u = new URLSearchParams(location.search); let all;
    q.value = u.get('q') || ''; c.value = u.get('category') || '';
    const draw = () => {
      if (!all) return; const w = q.value.toLowerCase().split(/\s+/).filter(Boolean);
      const hits = w.length || c.value ? all.filter((h) => (!c.value || h.c.split(' ').includes(c.value)) && w.every((x) => h.n.toLowerCase().includes(x.replace(/s$/, '')))).slice(0, 60) : [];
      p.textContent = w.length || c.value ? hits.length + (hits.length === 1 ? ' result' : ' results') : 'Type what you are looking for.';
      ul.replaceChildren(...hits.map((h) => el('li', {}, el('a', { href: h.u }, el('span', {}, h.k), el('strong', {}, h.n), el('em', {}, h.p)))));
    };
    fetch('/search-index.json').then((r) => (r.ok ? r.json() : Promise.reject())).then((j) => { all = j; draw(); }).catch(() => (p.textContent = 'Search could not load. Refresh the page to try again.'));
    q.oninput = c.onchange = draw; $('form', sp).onsubmit = (e) => { e.preventDefault(); history.replaceState(null, '', '/search/?q=' + encodeURIComponent(q.value) + (c.value ? '&category=' + c.value : '')); draw(); };
  }

  /* cart page */
  const cp = $('[data-cart]');
  if (cp) {
    const list = $('.cart-l', cp), send = $('[data-send]', cp), f = $$('input', cp);
    const text = () => { const total = lines.reduce((s, x) => s + x.price * x.qty, 0), ask = lines.some((x) => !x.price); return ['Hello Water Equation Solar, I would like to order:', ...lines.map((x) => `- ${x.qty} x ${x.name}${x.price ? ` (${ksh(x.price)} each)` : ' (price please)'}`), total && `Total: ${ksh(total)}${ask ? ' plus items to be priced' : ''}`, f[0].value && 'Name: ' + f[0].value, f[1].value && 'Deliver to: ' + f[1].value].filter(Boolean).join('\n'); };
    const draw = () => {
      $('.cart', cp).hidden = !lines.length; $('.none', cp).hidden = !!lines.length;
      $('[data-total]', cp).textContent = ksh(lines.reduce((s, x) => s + x.price * x.qty, 0)); $('[data-ask]', cp).hidden = !lines.some((x) => !x.price); send.href = wa(text());
      const step = (x, n) => { x.qty += n; if (x.qty < 1) lines = lines.filter((y) => y !== x); save(); draw(); };
      list.replaceChildren(...lines.map((x) => el('li', {}, el('img', { src: x.image, alt: '', width: 76, height: 76 }), el('div', {}, el('a', { href: '/product/' + x.slug + '/' }, x.name), el('p', {}, x.price ? ksh(x.price) : 'Price on request')),
        el('div', { className: 'qty' }, el('button', { type: 'button', ariaLabel: 'One less ' + x.name, onclick: () => step(x, -1) }, '−'), el('span', {}, String(x.qty)), el('button', { type: 'button', ariaLabel: 'One more ' + x.name, onclick: () => step(x, 1) }, '+')), el('button', { type: 'button', className: 'del', onclick: () => step(x, -x.qty) }, 'Remove'))));
    };
    f.forEach((i) => (i.oninput = () => (send.href = wa(text())))); draw();
  }
  addEventListener('pageshow', (e) => { if (e.persisted) { read(); count(); } });
})();
