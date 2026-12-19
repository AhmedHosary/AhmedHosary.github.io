/* Home page: renders content from data.js and runs the animations. */
{
const { S, $, esc, t, calm, fine } = APP;

/* ---------- content ---------- */
const renderHome = () => {
  document.querySelectorAll('.v0').forEach(e => e.textContent = t(S.ui.venn)[0]);
  document.querySelectorAll('.v1').forEach(e => e.textContent = t(S.ui.venn)[1]);
  document.querySelectorAll('.v2').forEach(e => e.textContent = t(S.ui.venn)[2]);

  $('#oems').innerHTML = S.oems.map((o, i) => `<li style="--i:${i}">${esc(o)}</li>`).join('');

  $('#delivers').innerHTML = S.delivers.map(d => `
    <div class="deliver reveal"><h3>${esc(t(d.t))}</h3><p>${esc(t(d.d))}</p></div>`).join('');

  $('#stack').innerHTML = '<span class="attack" id="attack"><i></i><em>' + esc(t(S.ui.hardAttack)) + '</em></span>' + S.layers.map((l, i) => `
    <div class="layer" style="--i:${i}"><div class="lt"><b>${esc(t(l.t))}</b><code>${esc(l.k)}</code></div>
    <p><span>${esc(t(S.ui.hardStops))}:</span> ${esc(t(l.s))}</p></div>`).join('');

  $('#cards').innerHTML = S.projects.map(p => `
    <article class="card reveal${p.flag ? ' flag' : ''}">
      <span class="status${p.live ? '' : ' next'}">${esc(t(p.status))}</span>
      <h3>${esc(t(p.title))}</h3>
      <p>${esc(t(p.text))}</p>
      <ul class="tags">${p.tags.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <a class="more" href="project.html#${esc(p.id)}">${esc(t(S.ui.more))} <span aria-hidden="true">→</span></a>
    </article>`).join('');

  $('#timeline').innerHTML = '<span class="fill" id="fill"></span>' + S.jobs.map(j => `
    <li class="reveal"><div class="when">${esc(t(j.when))}</div><h3>${esc(t(j.role))}</h3><div class="org">${esc(j.org)}</div>
    ${j.oems.length ? `<ul class="chips">${j.oems.map(o => `<li>${esc(o)}</li>`).join('')}</ul>` : ''}
    <ul>${t(j.points).map(x => `<li>${esc(x)}</li>`).join('')}</ul></li>`).join('');

  const all = S.skills.flatMap(g => g.l);
  $('#track').innerHTML = [...all, ...all].map(s => `<span>${esc(s)} ·</span>`).join('');
  $('#groups').innerHTML = S.skills.map(g => `
    <div class="group reveal"><h3>${esc(t(g.g))}</h3><ul class="tags">${g.l.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('');

  $('#steps').innerHTML = S.certs.map(c => `
    <li class="reveal" data-p="${c.p}"><div class="state">${esc(t(c.state))}</div><h3>${esc(c.title)}</h3><p>${esc(t(c.text))}</p></li>`).join('');

  $('#posts').innerHTML = S.posts.length
    ? S.posts.map(p => `<a class="post reveal" href="${esc(p.url)}" target="_blank" rel="noopener"><span>${esc(p.date)}</span><b>${esc(t(p.title))}</b></a>`).join('')
    : S.topics.map(x => `<div class="post reveal"><b>${esc(t(x))}</b></div>`).join('');

  restartSwap();
  restartStack();
};
APP.renders.unshift(renderHome);

/* ---------- timeline fill ---------- */
APP.onScroll = () => {
  const tl = $('#timeline'), fill = $('#fill');
  if (!tl || !fill) return;
  const r = tl.getBoundingClientRect();
  fill.style.height = Math.max(0, Math.min(r.height - 12, innerHeight * .6 - r.top)) + 'px';
};

/* ---------- rotating headline words ---------- */
let swapTimer = 0;
function restartSwap() {
  clearTimeout(swapTimer);
  const words = t(S.ui.swap), el = $('#swap');
  el.textContent = words[0];
  if (calm) return;
  let w = 0, i = words[0].length, del = true;
  const step = () => {
    const word = words[w];
    i += del ? -1 : 1;
    el.textContent = word.slice(0, i) || '\u200b';
    let wait = del ? 30 : 65;
    if (!del && i === word.length) { del = true; wait = 2200; }
    else if (del && i === 0) { del = false; w = (w + 1) % words.length; wait = 300; }
    swapTimer = setTimeout(step, wait);
  };
  swapTimer = setTimeout(step, 2600);
}

/* ---------- hardening stack: an attack falls until a layer stops it ---------- */
let stackTimer = 0;
function restartStack() {
  clearTimeout(stackTimer);
  const stack = $('#stack'), dot = $('#attack');
  const layers = [...stack.querySelectorAll('.layer')];
  if (calm) { layers[3].classList.add('hit'); return; }
  const run = () => {
    layers.forEach(l => l.classList.remove('hit', 'pass'));
    const stopAt = Math.floor(Math.random() * layers.length);
    dot.classList.remove('go'); dot.style.top = '-34px';
    let k = 0;
    const next = () => {
      const l = layers[k];
      dot.classList.add('go');
      dot.style.top = (l.offsetTop + l.offsetHeight / 2 - 12) + 'px';
      stackTimer = setTimeout(() => {
        if (k === stopAt) { l.classList.add('hit'); dot.classList.add('boom'); stackTimer = setTimeout(() => { dot.classList.remove('boom'); run(); }, 2600); }
        else { l.classList.add('pass'); k++; next(); }
      }, 520);
    };
    stackTimer = setTimeout(next, 500);
  };
  run();
}

/* ---------- hero canvas: rings of defense around a protected chip ---------- */
const cv = $('#mesh'), ctx = cv.getContext('2d');
const C = { teal: '63,208,182', coral: '255,107,74', paper: '234,243,241', deep: '#0b2b2f' };
let W = 0, H = 0, cx = 0, cy = 0, R = 0, core = 0, rings = [], shots = [], sparks = [], dust = [], last = 0, spawnT = 0, mx = 0, my = 0, corePulse = 0;

const layout = () => {
  const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1;
  W = r.width; H = r.height;
  cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
  cx = W / 2; cy = H / 2; R = Math.min(W, H) * .46; core = R * .2;
  rings = Array.from({ length: 6 }, (_, i) => ({
    r: core * 1.7 + (R - core * 1.7) * i / 5,
    spin: (i % 2 ? -1 : 1) * (.00006 + i * .00002),
    dash: [[2, 7], [14, 10], [4, 4], [26, 8, 4, 8], [1, 9], [40, 14]][i],
    w: i === 5 ? 1.2 : 1.6, a: 0, glow: 0
  }));
  dust = Array.from({ length: Math.round(W * H / 7000) }, () => ({ x: Math.random() * W, y: Math.random() * H, v: .08 + Math.random() * .2, a: Math.random() * 6.28 }));
};

const spawn = () => {
  const ang = Math.random() * 6.283, good = Math.random() < .28;
  // attacks are stopped at an outer ring more often than an inner one
  const stop = good ? -1 : Math.min(5, Math.floor(6 - Math.sqrt(Math.random() * 36)));
  shots.push({ ang, d: R * 1.25, good, stop, v: .7 + Math.random() * .5 });
};

const chip = (s, glow) => {
  ctx.save(); ctx.translate(cx, cy);
  ctx.strokeStyle = `rgba(${C.paper},.55)`; ctx.lineWidth = 2;
  for (let k = -2; k <= 2; k++) {
    const o = k * s * .32;
    [[o, -s, o, -s * 1.35], [o, s, o, s * 1.35], [-s, o, -s * 1.35, o], [s, o, s * 1.35, o]].forEach(([a, b, c2, d]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c2, d); ctx.stroke(); });
  }
  if (glow) { ctx.shadowColor = `rgba(${C.teal},1)`; ctx.shadowBlur = 30 * glow; }
  ctx.fillStyle = C.deep; ctx.strokeStyle = `rgba(${C.teal},1)`; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(-s, -s, s * 2, s * 2, s * .22); ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = `rgba(${C.teal},.5)`; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(-s * .5, -s * .5, s, s, s * .12); ctx.stroke();
  ctx.fillStyle = `rgba(${C.teal},${.35 + .35 * Math.sin(last / 500) ** 2})`;
  ctx.beginPath(); ctx.roundRect(-s * .28, -s * .28, s * .56, s * .56, 3); ctx.fill();
  ctx.restore();
};

const frame = time => {
  const dt = Math.min(50, time - (last || time)); last = time;
  ctx.clearRect(0, 0, W, H);
  ctx.save(); ctx.translate(mx * 12, my * 10);

  for (const p of dust) {
    p.a += .002 * dt; p.x += Math.cos(p.a) * p.v; p.y += Math.sin(p.a) * p.v;
    if (p.x < 0) p.x = W; if (p.x > W) p.x = 0; if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
    ctx.fillStyle = `rgba(${C.paper},.16)`; ctx.fillRect(p.x, p.y, 1.5, 1.5);
  }

  // rings
  for (const g of rings) {
    g.a += g.spin * dt; g.glow = Math.max(0, g.glow - .02 * dt / 16);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(g.a);
    ctx.setLineDash(g.dash);
    ctx.strokeStyle = g.glow ? `rgba(${C.coral},${.25 + .75 * g.glow})` : `rgba(${C.paper},.22)`;
    ctx.lineWidth = g.w + g.glow * 2;
    if (g.glow) { ctx.shadowColor = `rgba(${C.coral},1)`; ctx.shadowBlur = 18 * g.glow; }
    ctx.beginPath(); ctx.arc(0, 0, g.r, 0, 6.283); ctx.stroke();
    ctx.restore();
  }
  ctx.setLineDash([]); ctx.shadowBlur = 0;

  // traffic
  spawnT += dt; if (spawnT > 520) { spawnT = 0; spawn(); }
  for (const s of shots) {
    s.d -= s.v * dt / 16 * (R / 260);
    const limit = s.good ? core : rings[s.stop].r;
    if (s.d <= limit) {
      s.dead = true;
      if (s.good) corePulse = 1;
      else {
        rings[s.stop].glow = 1;
        const x = cx + Math.cos(s.ang) * limit, y = cy + Math.sin(s.ang) * limit;
        for (let i = 0; i < 14; i++) { const a = s.ang + (Math.random() - .5) * 2.4, v = .6 + Math.random() * 2.2; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1 }); }
      }
      continue;
    }
    const x = cx + Math.cos(s.ang) * s.d, y = cy + Math.sin(s.ang) * s.d, col = s.good ? C.teal : C.coral;
    const tx = cx + Math.cos(s.ang) * (s.d + 22), ty = cy + Math.sin(s.ang) * (s.d + 22);
    const grad = ctx.createLinearGradient(tx, ty, x, y);
    grad.addColorStop(0, `rgba(${col},0)`); grad.addColorStop(1, `rgba(${col},.9)`);
    ctx.strokeStyle = grad; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(x, y); ctx.stroke();
    ctx.fillStyle = `rgba(${col},1)`; ctx.shadowColor = `rgba(${col},1)`; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0;
  }
  shots = shots.filter(s => !s.dead);
  for (const p of sparks) { p.x += p.vx; p.y += p.vy; p.vx *= .95; p.vy *= .95; p.life -= .025 * dt / 16; ctx.fillStyle = `rgba(${C.coral},${Math.max(0, p.life)})`; ctx.fillRect(p.x, p.y, 2.2, 2.2); }
  sparks = sparks.filter(p => p.life > 0);

  corePulse = Math.max(0, corePulse - .025 * dt / 16);
  if (corePulse) { ctx.strokeStyle = `rgba(${C.teal},${corePulse})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, core * (1.5 + (1 - corePulse) * .8), 0, 6.283); ctx.stroke(); }
  chip(core * .62, corePulse);
  ctx.restore();
  if (!calm) requestAnimationFrame(frame);
};

const ro = new ResizeObserver(layout);
ro.observe(cv);
layout();
if (fine && !calm) cv.closest('.hero').addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
if (calm) { for (let i = 0; i < 8; i++) spawn(); shots.forEach((s, i) => { s.d = R * (.5 + i * .08); }); }

APP.start();
requestAnimationFrame(frame);
}
