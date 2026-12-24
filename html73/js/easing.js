const curves = {
  linear: [0, 0, 1, 1],
  ease: [0.25, 0.1, 0.25, 1],
  'ease-in': [0.42, 0, 1, 1],
  'ease-out': [0, 0, 0.58, 1],
  'ease-in-out': [0.42, 0, 0.58, 1],
};
const custom = 'cubic-bezier(0.25, 0.1, 0.25, 1)',
  stairs = 'steps(5, end)';
const coords = (e) =>
  curves[e] ||
  e
    .slice(e.indexOf('(') + 1, -1)
    .split(',')
    .map(Number);
function uniform(e) {
  if (e === 'linear') return true;
  if (!e.startsWith('cubic-bezier(')) return false;
  const [x1, y1, x2, y2] = coords(e);
  return x1 === y1 && x2 === y2;
}
function progress(e, p) {
  if (e === 'linear') return p;
  if (e.startsWith('steps')) {
    const n = coords(e)[0];
    return Math.min(1, (Math.floor(p * n) + (e.includes('start') ? 1 : 0)) / n);
  }
  if (p === 0 || p === 1) return p;
  const [x, y, z, h] = coords(e),
    c = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  let l = 0,
    r = 1;
  for (let i = 0; i < 27; i++) {
    const t = (l + r) / 2;
    if (c(x, z, t) < p) l = t;
    else r = t;
  }
  return c(y, h, (l + r) / 2);
}
const enabled = (m, r) => m.scope === 'all' || (m.scope === 'list' && r.on);
const timing = (m, r) => (m.scope === 'all' ? first(m) : r);
function finish(m, r) {
  const t = timing(m, r);
  return enabled(m, r) && r.a !== r.b ? Math.max(0, t.d + t.l) : 0;
}
const total = (m) => Math.max(...m.rows.map((r) => finish(m, r)));
function phase(m, r, t, before = false) {
  const { d, l, e } = timing(m, r),
    end = finish(m, r);
  if (before) return { p: 0, q: 0, label: '初始 A' };
  if (!end || t >= end) return { p: 1, q: 1, label: r.a === r.b ? '两状态相同' : '已完成' };
  if (t < l) return { p: 0, q: 0, label: '等待中' };
  const p = clamp((t - l) / d);
  return { p, q: progress(e, p), label: '过渡中' };
}
function path(e, W, H) {
  let s = 'M0 ' + H * (1 - progress(e, 0));
  const n = e.startsWith('steps') ? coords(e)[0] : 80;
  for (let j = 1; j <= n; j++) {
    const x = j / n;
    if (e.startsWith('steps')) s += 'H' + x * W;
    s += 'L' + x * W + ' ' + H * (1 - progress(e, x));
  }
  return s;
}
function curve() {
  const e = timing(w.m, row()).e,
    bez = e.startsWith('cubic'),
    steps = e.startsWith('steps'),
    v = coords(e);
  const handles = bez
    ? [0, 2]
        .map(
          (i) =>
            '<line x1="' +
            (i ? 210 : 0) +
            '" y1="' +
            (i ? 0 : 100) +
            '" x2="' +
            210 * v[i] +
            '" y2="' +
            100 * (1 - v[i + 1]) +
            '" stroke="#897cf5"/><circle data-point="' +
            i +
            '" cx="' +
            210 * v[i] +
            '" cy="' +
            100 * (1 - v[i + 1]) +
            '" r="7" fill="#5749df"/>',
        )
        .join('')
    : '';
  $('curve').innerHTML =
    '<div class="row"><b>缓动曲线</b><small class="push">进度 ↑　时间 →</small></div><svg viewBox="' +
    (bez ? '-25 -56 260 215' : '-25 -18 255 146') +
    '" ><path d="M0 0V100H210 M0 50H210 M105 0V100 M0 100L210 0" stroke="#d4d8e5" stroke-dasharray="4 3" fill="none"/><path d="' +
    path(e, 210, 100) +
    '" stroke="#5749df" stroke-width="3" fill="none"/><g font-size="12" fill="#64708b"><text x="-15" y="110">0</text><text x="182" y="117">100%</text><text x="-21" y="-6">1</text></g><path id="cross" stroke="#09877b" fill="none" stroke-dasharray="3 2"/><path id="slope" d="M-24 0H24" stroke="#dd721d" stroke-width="2"/><circle id="cursor" r="5" fill="#09877b"/>' +
    handles +
    '</svg><div id="progressPair"></div><label class="slopeToggle"><input type="checkbox" id="tangent" ' +
    (w.tangent ? 'checked' : '') +
    ' ' +
    (steps ? 'disabled' : '') +
    '>切线 · 越陡变化越快</label>' +
    (bez
      ? '<small>拖动控制点或修改 x₁、y₁、x₂、y₂</small><div class="row">' +
        v
          .map(
            (n, i) =>
              '<input type="number" step=".01" aria-label="控制参数 ' +
              (i + 1) +
              '" data-bez="' +
              i +
              '" value="' +
              n +
              '">',
          )
          .join('') +
        '</div><button id="defaultCurve">恢复曲线</button>'
      : steps
        ? '<label>阶梯数 <input type="number" id="count" min="1" max="30" value="' +
          v[0] +
          '"></label><select id="jump"><option>end</option><option ' +
          (e.includes('start') ? 'selected' : '') +
          '>start</option></select>'
        : '');
  $('tangent').onchange = (e) => {
    w.tangent = e.target.checked;
    paint();
  };
  if (bez) {
    const set = () => {
      timing(w.m, row()).e = 'cubic-bezier(' + v.join(', ') + ')';
      commit('调整曲线');
    };
    all('[data-bez]').forEach(
      (a, i) =>
        (a.onchange = () => {
          v[i] = clamp(+a.value, i % 2 ? -0.45 : 0, i % 2 ? 1.45 : 1);
          set();
        }),
    );
    $('defaultCurve').onclick = () => {
      timing(w.m, row()).e = custom;
      commit('重置曲线');
    };
    all('[data-point]').forEach(
      (el) =>
        (el.onpointerdown = (ev) => {
          const i = +el.dataset.point,
            matrix = el.ownerSVGElement.getScreenCTM().inverse();
          pause();
          const move = (event) => {
            const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix);
            v[i] = num(clamp(p.x / 210));
            v[i + 1] = num(clamp(1 - p.y / 100, -0.45, 1.45));
            timing(w.m, row()).e = 'cubic-bezier(' + v.join(', ') + ')';
            w.raw = null;
            curve();
            mount();
            paint();
            code();
          };
          const up = () => {
            for (const k of ['pointerup', 'pointercancel']) window.removeEventListener(k, up);
            window.removeEventListener('pointermove', move);
            set();
          };
          window.addEventListener('pointermove', move);
          for (const k of ['pointerup', 'pointercancel']) window.addEventListener(k, up);
        }),
    );
  }
  if (steps)
    $('count').onchange = $('jump').onchange = () => {
      timing(w.m, row()).e =
        'steps(' + clamp(Math.round(+$('count').value), 1, 30) + ', ' + $('jump').value + ')';
      commit('调整阶梯');
    };
}
