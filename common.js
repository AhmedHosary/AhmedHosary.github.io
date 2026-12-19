/* Shared by every page: language, navigation, scroll effects, photo. */
{
const S = window.SITE;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;

let lang = 'en';
try { lang = localStorage.getItem('lang') || (navigator.language || '').startsWith('ar') && 'ar' || 'en'; } catch (e) {}
if (location.hash === '#ar') lang = 'ar';
const t = v => v == null ? '' : typeof v === 'string' ? v : (v[lang] ?? v.en);

const applyLang = () => {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach(el => { el.textContent = t(S.ui[el.dataset.t]); });
  document.querySelectorAll('[data-h]').forEach(el => { el.innerHTML = t(S.ui[el.dataset.h]); }); // site-authored markup only
};

window.APP = { S, $, esc, t, calm, fine, get lang() { return lang; }, renders: [] };

const render = () => { applyLang(); APP.renders.forEach(f => f()); observe(); };

$('#langBtn')?.addEventListener('click', () => {
  lang = lang === 'ar' ? 'en' : 'ar';
  try { localStorage.setItem('lang', lang); } catch (e) {}
  render();
});

/* photo with initials fallback */
const photo = $('#photo');
if (photo) {
  const show = () => { photo.hidden = false; $('#initials').hidden = true; };
  photo.addEventListener('load', show);
  if (photo.complete && photo.naturalWidth) show();
}

/* links from data */
document.querySelectorAll('[data-link]').forEach(a => {
  const k = a.dataset.link;
  if (k === 'github') a.href = 'https://github.com/' + encodeURIComponent(S.github);
  if (k === 'linkedin') a.href = S.linkedin;
  if (k === 'posts') a.href = S.linkedin + 'recent-activity/all/';
  if (k === 'email') { a.href = 'mailto:' + S.email; a.textContent = S.email; }
});

/* reveal on scroll + counters + bars */
const countUp = el => {
  const end = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now();
  if (calm) { el.textContent = end + suf; return; }
  const tick = now => { const k = Math.min(1, (now - t0) / 1400); el.textContent = Math.round(end * (1 - (1 - k) ** 3)) + suf; if (k < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
};
const seen = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target;
  el.classList.add('in');
  el.querySelectorAll('[data-count]').forEach(countUp);
  if (el.dataset.p) el.style.setProperty('--p', el.dataset.p + '%');
  seen.unobserve(el);
}), { threshold: .12 });
const observe = () => document.querySelectorAll('.reveal:not(.in)').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; seen.observe(el); });

/* nav state + progress */
const nav = $('#nav'), bar = $('#progress');
const onScroll = () => {
  const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
  nav.classList.toggle('solid', y > 30);
  bar.style.width = (max > 0 ? y / max * 100 : 0) + '%';
  let cur = '';
  document.querySelectorAll('main section[id]').forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .4) cur = s.id; });
  document.querySelectorAll('.links a').forEach(a => a.classList.toggle('on', a.getAttribute('href').endsWith('#' + cur)));
  APP.onScroll?.();
};
addEventListener('scroll', onScroll, { passive: true });

/* cursor glow + magnetic buttons + card tilt (re-bound after each render) */
const glow = $('#glow');
if (fine && !calm) addEventListener('pointermove', e => { glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; }, { passive: true });
APP.bindFx = () => {
  if (!fine || calm) return;
  document.querySelectorAll('.magnet:not([data-fx])').forEach(b => {
    b.dataset.fx = 1;
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .28}px)`; });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });
  document.querySelectorAll('.card:not([data-fx])').forEach(c => {
    c.dataset.fx = 1;
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
      c.style.transform = `perspective(900px) rotateX(${(.5 - y) * 4}deg) rotateY(${(x - .5) * 5}deg)`;
    });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });
};
APP.renders.push(() => APP.bindFx());

APP.start = () => { render(); onScroll(); };
}
