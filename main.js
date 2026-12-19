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

/* ---------- hero canvas: Zero Trust gate in action ---------- */
const cv = $('#mesh'), ctx = cv.getContext('2d');
const C = { teal: '#3fd0b6', coral: '#ff6b4a', paper: '#eaf3f1', muted: '#9fbab6', line: 'rgba(234,243,241,.16)', deep: '#0b2b2f' };
let W = 0, H = 0, nodes = {}, users = [], packets = [], sparks = [], dust = [], flash = { c: C.teal, t: 0 }, ok = 0, bad = 0, last = 0, spawnT = 0, mx = 0, my = 0;
const names = ['Analyst', 'AI agent', 'Service', 'Contractor', 'Unknown'];
const why = {
  pass: { en: ['identity verified, answer sent', 'policy allows this data, answer sent', 'clean prompt, answer sent', 'device trusted, answer sent'],
          ar: ['تم التحقق من الهوية، أُرسلت الإجابة', 'السياسة تسمح بهذه البيانات، أُرسلت الإجابة', 'طلب نظيف، أُرسلت الإجابة', 'جهاز موثوق، أُرسلت الإجابة'] },
  block: { en: ['prompt injection blocked', 'stolen token rejected', 'data leak attempt blocked', 'no access to HR files, denied', 'jailbreak attempt blocked'],
           ar: ['تم منع حقن الأوامر', 'تم رفض رمز مسروق', 'تم منع محاولة تسريب بيانات', 'لا صلاحية لملفات الموارد البشرية، مرفوض', 'تم منع محاولة كسر القيود'] }
};
const feed = $('#feed');
const pick = a => a[Math.floor(Math.random() * a.length)];
const logEvent = (who, evil) => {
  const li = document.createElement('li');
  if (evil) li.className = 'x';
  const b = document.createElement('b'), sp = document.createElement('span');
  b.textContent = who; sp.textContent = pick(t(evil ? why.block : why.pass));
  li.append(b, sp); feed.prepend(li);
  while (feed.children.length > 5) feed.lastChild.remove();
};

const layout = () => {
  const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1;
  W = r.width; H = r.height;
  cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
  const g = Math.min(W, H);
  users = names.map((n, i) => ({ n, x: W * .1, y: H * (.14 + i * .17), ph: i * 1.3, bad: n === 'Unknown' ? .8 : n === 'Contractor' ? .3 : .12 }));
  nodes = {
    gate: { x: W * .5, y: H * .5, r: Math.max(40, g * .085) },
    model: { x: W * .86, y: H * .5, r: Math.max(28, g * .06) },
    docs: { x: W * .84, y: H * .18, r: g * .035 },
    logs: { x: W * .84, y: H * .82, r: g * .035 }
  };
  dust = Array.from({ length: Math.round(W * H / 9000) }, () => ({ x: Math.random() * W, y: Math.random() * H, v: .1 + Math.random() * .25, a: Math.random() * 6.28 }));
};

const bez = (a, b, k, bend) => {
  const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2 + bend, u = 1 - k;
  return { x: u * u * a.x + 2 * u * k * cx + k * k * b.x, y: u * u * a.y + 2 * u * k * cy + k * k * b.y };
};
const uPos = (u, time) => ({ x: u.x + Math.sin(time / 1300 + u.ph) * 6, y: u.y + Math.cos(time / 1700 + u.ph) * 8 });
const spawn = () => { const u = pick(users); packets.push({ u, t: 0, leg: 0, evil: Math.random() < u.bad, sp: .0045 + Math.random() * .003, bend: (Math.random() - .5) * 60 }); };
const label = (txt, x, y, col, size = 12, align = 'center') => { ctx.font = `600 ${size}px Inter, system-ui, sans-serif`; ctx.fillStyle = col; ctx.textAlign = align; ctx.fillText(txt, x, y); };
const drawNode = (n, col, txt, sub) => {
  ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 6.283); ctx.fillStyle = C.deep; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = col; ctx.stroke();
  label(txt, n.x, n.y + 4, C.paper, 12.5);
  if (sub) label(sub, n.x, n.y + n.r + 18, C.muted, 11.5);
};
const hexPath = (x, y, r) => { ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i - Math.PI / 2; ctx[i ? 'lineTo' : 'moveTo'](x + r * Math.cos(a), y + r * Math.sin(a)); } ctx.closePath(); };

const frame = time => {
  const dt = Math.min(50, time - (last || time)); last = time;
  ctx.clearRect(0, 0, W, H);
  ctx.save(); ctx.translate(mx * 10, my * 8);
  for (const p of dust) {
    p.a += .002 * dt; p.x += Math.cos(p.a) * p.v; p.y += Math.sin(p.a) * p.v;
    if (p.x < 0) p.x = W; if (p.x > W) p.x = 0; if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
    ctx.fillStyle = 'rgba(159,186,182,.28)'; ctx.fillRect(p.x, p.y, 1.6, 1.6);
  }
  const { gate, model, docs, logs } = nodes;
  ctx.lineWidth = 1.2; ctx.strokeStyle = C.line;
  for (const u of users) { const p = uPos(u, time); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo((p.x + gate.x) / 2, (p.y + gate.y) / 2, gate.x, gate.y); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(gate.x, gate.y); ctx.lineTo(model.x, model.y); ctx.stroke();
  ctx.setLineDash([4, 6]);
  ctx.beginPath(); ctx.moveTo(model.x, model.y); ctx.lineTo(docs.x, docs.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(gate.x, gate.y); ctx.quadraticCurveTo(gate.x + 40, logs.y, logs.x, logs.y); ctx.stroke();
  ctx.setLineDash([]);
  spawnT += dt; if (spawnT > 420) { spawnT = 0; spawn(); }
  for (const k of packets) {
    k.t += k.sp * dt / 16;
    let pos;
    if (k.leg === 0) {
      pos = bez(uPos(k.u, time), gate, Math.min(k.t, 1), k.bend);
      if (k.t >= 1) {
        if (k.evil) {
          bad++; k.dead = true; flash = { c: C.coral, t: 1 }; logEvent(k.u.n, true);
          for (let i = 0; i < 16; i++) { const an = Math.random() * 6.28, s = 1 + Math.random() * 2.6; sparks.push({ x: gate.x - gate.r * .9, y: gate.y, vx: Math.cos(an) * s - 1.2, vy: Math.sin(an) * s, life: 1 }); }
        } else { ok++; k.leg = 1; k.t = 0; flash = { c: C.teal, t: 1 }; logEvent(k.u.n, false); }
      }
    } else {
      pos = bez(gate, model, Math.min(k.t, 1), 0);
      if (k.t >= 1) { k.dead = true; model.pulse = 1; }
    }
    if (k.dead) continue;
    const col = k.evil ? C.coral : C.teal;
    ctx.shadowColor = col; ctx.shadowBlur = 14; ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(pos.x, pos.y, k.evil ? 4.2 : 3.6, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0;
  }
  packets = packets.filter(k => !k.dead);
  for (const s of sparks) { s.x += s.vx; s.y += s.vy; s.vx *= .96; s.vy *= .96; s.life -= .022 * dt / 16; ctx.fillStyle = `rgba(255,107,74,${Math.max(0, s.life)})`; ctx.fillRect(s.x, s.y, 2.4, 2.4); }
  sparks = sparks.filter(s => s.life > 0);
  for (const u of users) {
    const p = uPos(u, time);
    ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, 6.283); ctx.fillStyle = u.n === 'Unknown' ? C.coral : C.paper; ctx.fill();
    label(u.n, p.x, p.y - 14, C.muted, 11.5);
  }
  drawNode(docs, C.line, 'Docs');
  drawNode(logs, C.line, 'Logs');
  model.pulse = Math.max(0, (model.pulse || 0) - .03);
  if (model.pulse) { ctx.beginPath(); ctx.arc(model.x, model.y, model.r + 14 * (1 - model.pulse), 0, 6.283); ctx.strokeStyle = `rgba(63,208,182,${model.pulse})`; ctx.lineWidth = 2; ctx.stroke(); }
  drawNode(model, C.teal, 'LLM', 'AI assistant');
  flash.t = Math.max(0, flash.t - .03);
  ctx.save(); ctx.translate(gate.x, gate.y); ctx.rotate(time / 2600);
  ctx.setLineDash([10, 8]); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(234,243,241,.35)';
  ctx.beginPath(); ctx.arc(0, 0, gate.r * 1.35, 0, 6.283); ctx.stroke(); ctx.restore(); ctx.setLineDash([]);
  if (flash.t) { ctx.shadowColor = flash.c; ctx.shadowBlur = 30 * flash.t; }
  hexPath(gate.x, gate.y, gate.r); ctx.fillStyle = C.deep; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = flash.t ? flash.c : C.paper; ctx.stroke(); ctx.shadowBlur = 0;
  label('Zero Trust', gate.x, gate.y - 2, C.paper, 11.5);
  label('gateway', gate.x, gate.y + 14, C.paper, 11.5);
  label('identity · policy · guardrails', gate.x, gate.y + gate.r * 1.35 + 22, C.muted, 11.5);
  ctx.restore();
  ctx.textAlign = 'right'; label(`verified ${ok}   ·   blocked ${bad}`, W - 4, 18, C.muted, 12, 'right');
  if (!calm) requestAnimationFrame(frame);
};

const ro = new ResizeObserver(layout);
ro.observe(cv);
layout();
if (fine && !calm) cv.closest('.hero').addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
if (calm) { for (let i = 0; i < 6; i++) spawn(); packets.forEach((k, i) => { k.t = .2 + i * .12; }); }

APP.start();
[['Analyst', false], ['Unknown', true], ['AI agent', false]].forEach(([n, e]) => logEvent(n, e));
requestAnimationFrame(frame);
}
