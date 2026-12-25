const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
// Phone menu
const burger = $('.burger'), nav = $('#nav');
const menu = on => { burger.setAttribute('aria-expanded', on); nav.classList.toggle('on', on); document.body.style.overflow = on ? 'hidden' : ''; };
burger.onclick = () => menu(burger.getAttribute('aria-expanded') !== 'true');
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('on')) { menu(false); burger.focus(); } });
matchMedia('(min-width:900px)').addEventListener('change', e => e.matches && menu(false));
// Policies on phones
$$('.fold h2 button').forEach(b => b.onclick = () => b.setAttribute('aria-expanded', b.closest('.fold').classList.toggle('open')));
$('.showall')?.addEventListener('click', () => $('.pol').classList.add('full'));
// Services categories, gallery filters
const press = (btns, b) => btns.forEach(x => x.setAttribute('aria-pressed', x === b));
const tabs = $$('.tab'); tabs.forEach(b => b.onclick = () => { press(tabs, b); $$('.svc').forEach(s => s.hidden = b.dataset.cat === 'add' && s.dataset.cat !== 'add'); });
const fil = $$('.filters button'); fil.forEach(b => b.onclick = () => { press(fil, b); $('.wall').dataset.show = b.dataset.show; });

// Photo viewer
const dlg = $('dialog.look');
if (dlg) {
  const L = JSON.parse($('#looks').textContent); let at = -1, opener;
  const n2 = n => String(n).padStart(2, '0');
  const show = i => {
    at = (i + L.length) % L.length; const l = L[at], im = $('.lk .frame img', dlg);
    im.src = `/barbiieminksss-preview/img/${n2(l.n)}-1000.webp`; im.alt = `${l.a} ${l.b} by BarbiieMinksss`.trim();
    $('h2 .a', dlg).textContent = l.a; $('h2 .b', dlg).textContent = l.b; $('.d', dlg).textContent = l.desc;
    $('[data-n]', dlg).textContent = `${at + 1} of ${L.length}`; $('.money b', dlg).textContent = l.price; $('.money span', dlg).textContent = '·\u2002' + l.time; $('.money em', dlg).textContent = l.dep || '';
    $('.btn', dlg).setAttribute('aria-label', `Book ${l.a} ${l.b} on GlossGenius`);
    if (!dlg.open) { dlg.showModal(); document.body.style.overflow = 'hidden'; }
  };
  const sync = () => { const i = L.findIndex(l => '#' + l.id === location.hash); if (i >= 0) show(i); else if (dlg.open) dlg.close(); };
  const go = d => { const l = L[(at + d + L.length) % L.length]; history.replaceState(null, '', '#' + l.id); show(at + d); };
  $$('.tile').forEach(t => t.addEventListener('click', () => { opener = t; }));
  addEventListener('hashchange', sync); sync();
  $$('[data-close]', dlg).forEach(b => b.onclick = () => dlg.close());
  $('[data-prev]', dlg).onclick = () => go(-1); $('[data-next]', dlg).onclick = () => go(1);
  dlg.addEventListener('close', () => { document.body.style.overflow = ''; if (location.hash) history.replaceState(null, '', location.pathname); opener?.focus({ preventScroll: true }); });
  dlg.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); });
  let x0; dlg.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
  dlg.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 60) go(d < 0 ? 1 : -1); }, { passive: true });
}

// Rolling gallery on the front page: a fresh order each visit, swipeable, and it rests when someone is using it
const strip = $('.strip');
if (strip) {
  const items = [...strip.children]; for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; }
  const copies = items.map(a => { const c = a.cloneNode(true); c.tabIndex = -1; c.setAttribute('aria-hidden', 'true'); return c; });
  strip.replaceChildren(...items, ...copies);
  const btn = $('.roll'), calm = matchMedia('(prefers-reduced-motion: reduce)'); let on = !calm.matches, held = false, seen = false, rest = 0, last = 0, x = 0;
  const label = () => { btn.textContent = on ? 'Pause' : 'Play'; btn.setAttribute('aria-label', on ? 'Pause the rolling photos' : 'Play the rolling photos'); }; btn.removeAttribute('aria-pressed'); btn.hidden = false; label();
  btn.onclick = () => { on = !on; label(); };
  strip.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') held = true; }); strip.addEventListener('pointerleave', () => held = false);
  strip.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) rest = Infinity; }); strip.addEventListener('focusout', () => rest = 0);
  for (const t of ['touchstart', 'touchmove', 'touchend', 'wheel']) strip.addEventListener(t, () => rest = performance.now() + 1800, { passive: true });
  new IntersectionObserver(e => seen = e[0].isIntersecting).observe(strip);
  const tick = now => {
    const dt = Math.min(50, now - last), half = copies[0].offsetLeft - items[0].offsetLeft; last = now;
    if (Math.abs(strip.scrollLeft - x) > 2) x = strip.scrollLeft; // someone swiped
    if (on && !held && seen && now > rest) x += dt * .038;
    if (x >= half) x -= half; if (Math.abs(strip.scrollLeft - x) >= .5) strip.scrollLeft = x;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// Reviews the artist has approved join the five that came from GlossGenius
export const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
export const stars = n => { const s = el('span', 'stars'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', `${n} out of 5 stars`); s.append('★'.repeat(n)); if (n < 5) s.append(el('i', '', '★'.repeat(5 - n))); return s; };
const card = r => {
  const q = el('blockquote', 'quote'); q.dataset.kind = 'review';
  if (r.photos.length) { q.classList.add('has'); const p = el('div', 'pics'); r.photos.forEach((u, i) => { const im = el('img'); im.src = u; im.alt = `Photo ${i + 1} from ${r.name}`; im.loading = 'lazy'; p.append(im); }); q.append(p); }
  q.append(stars(r.rating)); if (r.message) q.append(el('p', '', `“${r.message}”`));
  const c = el('cite', '', r.name); if (r.service) c.append(el('small', '', r.service)); q.append(c); return q;
};
if ($('[data-count]') || $('[data-reviews]')) Promise.resolve([]).then(list => {
  if (!list.length) return;
  const n = 5 + list.length, avg = (25 + list.reduce((a, r) => a + r.rating, 0)) / n;
  $$('[data-count]').forEach(e => e.textContent = n); $$('[data-avg]').forEach(e => e.textContent = avg.toFixed(1));
  const cols = $$('.wall .col'), cards = $('[data-reviews]'), only = $('[data-ratings]');
  list.forEach((r, i) => {
    if (cols.length && (r.message || r.photos.length)) { const c = card(r); c.style.setProperty('--o', 1); cols[(i + 1) % 3].prepend(c); }
    if (cards) { if (r.message || r.photos.length) cards.append(card(r)); else { const li = el('li'); li.append(el('span', '', r.name), stars(r.rating)); only.append(li); } }
  });
}).catch(() => {});
