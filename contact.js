const f = document.querySelector('.contact form'), st = f.querySelector('.status'), b = f.querySelector('.btn');
const bad = { name: v => !v.trim(), email: v => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()), message: v => !v.trim() };
const check = k => { const i = f.elements[k], x = bad[k](i.value); i.parentElement.querySelector('.err').hidden = !x; i.setAttribute('aria-invalid', x); return !x; };
Object.keys(bad).forEach(k => f.elements[k].addEventListener('input', () => { if (f.elements[k].getAttribute('aria-invalid') === 'true') check(k); }));
f.onsubmit = async e => {
  e.preventDefault(); st.textContent = '';
  const wrong = Object.keys(bad).filter(k => !check(k)); if (wrong.length) { f.elements[wrong[0]].focus(); return; }
  b.disabled = true;
  f.reset(); st.textContent = 'This is a preview, so nothing was sent.';
  b.disabled = false;
};
