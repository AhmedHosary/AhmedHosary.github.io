/* Project page: shows the project named in the address, e.g. project.html#zero-trust-gateway */
{
const { S, $, esc, t, calm } = APP;
let flowTimer = 0;

const current = () => {
  const id = decodeURIComponent(location.hash.slice(1));
  return S.projects.find(p => p.id === id) || S.projects[0];
};

const renderProject = () => {
  const p = current(), i = S.projects.indexOf(p), next = S.projects[(i + 1) % S.projects.length];
  document.title = t(p.title) + ' · ' + t(S.ui.name);
  const st = $('#pStatus');
  st.textContent = t(p.status);
  st.className = 'status' + (p.live ? '' : ' next') + (p.flag ? ' hot' : '');
  $('#pTitle').textContent = t(p.title);
  $('#pText').textContent = t(p.text);
  $('#pProblem').textContent = t(p.problem);
  $('#pFlow').innerHTML = p.flow.map((f, k) => `<li style="--i:${k}"><span>${esc(f)}</span></li>`).join('');
  $('#pPoints').innerHTML = t(p.points).map(x => `<li>${esc(x)}</li>`).join('');
  $('#pTags').innerHTML = p.tags.map(x => `<li>${esc(x)}</li>`).join('');
  $('#pCode').innerHTML = p.repo
    ? `<a class="btn ghost magnet" href="${esc(p.repo)}" target="_blank" rel="noopener">${esc(t(S.ui.codeLink))}</a>`
    : esc(t(S.ui.codeSoon));
  const demo = $('#pDemo');
  if (p.demo) {
    demo.className = 'demo has-video';
    demo.innerHTML = `<video src="${esc(p.demo.video)}" poster="${esc(p.demo.poster)}" controls playsinline preload="none"></video>`;
    $('#pDemoCap').textContent = t(p.demo.caption);
  } else {
    demo.className = 'demo';
    demo.innerHTML = `<span class="play" aria-hidden="true"></span><p>${esc(t(S.ui.demoSoon))}</p>`;
    $('#pDemoCap').textContent = '';
  }
  $('#pNext').href = 'project.html#' + encodeURIComponent(next.id);
  $('#pNext').title = t(next.title);

  // a request travels through the controls, one box at a time
  clearTimeout(flowTimer);
  const boxes = [...document.querySelectorAll('#pFlow li')];
  if (calm) return;
  let k = 0;
  const step = () => {
    boxes.forEach((b, j) => { b.classList.toggle('on', j === k); b.classList.toggle('done', j < k); });
    k = (k + 1) % (boxes.length + 2);
    flowTimer = setTimeout(step, k === 0 ? 1200 : 700);
  };
  step();
};
APP.renders.unshift(renderProject);

addEventListener('hashchange', () => { APP.start(); scrollTo(0, 0); });
APP.start();
}
