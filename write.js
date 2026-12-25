import { el, stars } from '/barbiieminksss-preview/site.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const form = $('form.paper'), okBox = $('.ok'), ok = $('.ok input'), send = $('[data-submit]');
let photos = [], busy = false, done = false;
const err = (id, msg) => { const e = $(id); e.hidden = !msg; if (msg && msg !== true) e.textContent = msg; };
const step = (name, push = true) => {
  $$('[data-step]').forEach(s => s.hidden = s.dataset.step !== name);
  if (push) history.pushState({ step: name }, ''); scrollTo({ top: 0, behavior: 'instant' }); $(`[data-step=${name}] h1`).focus({ preventScroll: true });
};
history.replaceState({ step: 'write' }, '');
addEventListener('popstate', e => { if (done) { location.href = '/barbiieminksss-preview/gallery/'; return; } const s = e.state?.step === 'preview' && valid() ? 'preview' : 'write'; if (s === 'preview') draw(); step(s, false); });

// Photos are redrawn at a sensible size before they leave the phone; this also drops hidden data such as location.
async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const im = new Image(); im.src = url; await im.decode();
    const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .86);
  } finally { URL.revokeObjectURL(url); }
}
async function add(input) {
  const files = [...input.files]; input.value = ''; if (busy) return; busy = true; let msg = '';
  for (const f of files) {
    if (photos.length >= 3) { msg = 'You can add up to 3 photos.'; break; }
    if (f.size > 30e6) { msg = `${f.name} is too large. Choose a photo under 30 MB.`; continue; }
    try { photos.push(await shrink(f)); } catch { msg = /hei[cf]/i.test(f.name + f.type) ? 'This browser can’t open HEIC photos. Choose a JPG or PNG, or use your iPhone.' : `${f.name} couldn’t be opened. Choose a JPG or PNG.`; }
  }
  busy = false; ok.checked = false; err('#e-photo', msg); draw();
  if (!$('[data-step=preview]').hidden) err('#e-send', msg);
}
function thumbs() {
  $$('[data-thumbs]').forEach((t, k) => {
    t.replaceChildren(...photos.map((p, i) => { const d = el('div'), f = el('span', 'frame'), im = el('img'), b = el('button', '', 'Remove'); im.src = p; im.alt = `Your photo ${i + 1}`; b.type = 'button'; b.setAttribute('aria-label', `Remove photo ${i + 1}`); b.onclick = () => { photos.splice(i, 1); ok.checked = false; draw(); }; f.append(im); d.append(f, b); return d; }));
    if (k === 1 && photos.length < 3) { const l = el('label', 'addp'), i = el('i', '', '+'), n = el('input'); n.type = 'file'; n.accept = 'image/*,.heic,.heif'; n.multiple = true; n.setAttribute('aria-label', 'Add photo'); n.onchange = () => add(n); l.append(i, 'Add photo', n); t.append(l); }
  });
  $('[data-pc]').textContent = photos.length; okBox.hidden = !photos.length;
}
const data = () => { const d = new FormData(form); return { rating: +d.get('rating') || 0, name: d.get('name').trim(), service: d.get('service'), message: d.get('message').trim() }; };
function draw() {
  thumbs(); const v = data(), c = el('div', 'sample' + (photos.length ? ' p' : '')), t = el('div', 't');
  if (photos[0]) { const f = el('span', 'frame'), im = el('img'); im.src = photos[0]; im.alt = ''; f.append(im); c.append(f); }
  t.append(el('p', 'k', 'Client review'), stars(v.rating || 5)); if (v.message) t.append(el('p', 'm', `“${v.message}”`)); if (v.service) t.append(el('p', v.message ? 'sv' : 'm', v.service)); t.append(el('p', '', v.name)); c.append(t); $('[data-card]').replaceChildren(c);
}
function valid(showErr) { const v = data(); if (showErr) { err('#e-rating', !v.rating); err('#e-name', !v.name); form.name.setAttribute('aria-invalid', !v.name); } return v.rating && v.name; }
$('.drop input').onchange = e => add(e.target);
form.addEventListener('input', () => { const v = data(); if (v.rating) err('#e-rating', false); if (v.name) err('#e-name', false); });
form.onsubmit = e => { e.preventDefault(); if (busy) return; if (!valid(true)) { (data().rating ? form.elements.name : $('#r5')).focus(); return; } err('#e-send', ''); draw(); step('preview'); };
$('[data-edit]').onclick = () => history.back();
send.onclick = async () => {
  if (busy) return; if (photos.length && !ok.checked) { err('#e-send', 'Tick the box to confirm you can share these photos.'); ok.focus(); return; }
  busy = true; send.disabled = true; err('#e-send', '');
  try {
        done = true; $('[data-thanks]').textContent = 'This is a preview, so nothing was sent. On the finished site, your review will appear in Gallery & Reviews once the artist approves it.';
    form.reset(); photos = []; step('thanks');
  } catch (x) { err('#e-send', x.message && !/fetch|load/i.test(x.message) ? x.message : 'Your review wasn’t sent. Check your connection and try again.'); }
  busy = false; send.disabled = false;
};
