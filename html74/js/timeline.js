let scene,
  playing = false,
  raf = 0,
  last = 0,
  curveKey = '',
  bandKey = '';
const current = () => w.m.k.find((a) => a.p === w.sel) || w.m.b;
const locked = () => !!(w.err || w.solved || codeOnly() || isQuiz());
function pause() {
  const wasPlaying = playing;
  playing = false;
  cancelAnimationFrame(raf);
  $('play').textContent = w && !w.pre && w.t > 0 && w.t < total(w.m) ? '▶ 继续' : '▶ 播放';
  if (wasPlaying) keepView();
  if (wasPlaying && $('insight'))
    $('insight').innerHTML = $('insight').innerHTML.replace('教学播放中', '教学已暂停');
}
function play(restart = false) {
  const m = w.m;
  pause();
  if (w.view === 3) {
    render();
    return;
  }
  if (!linked(m)) return warn('动画名称与 @keyframes 不一致，请先修复。');
  if (m.s === 'paused') return warn('CSS 已暂停。请将播放状态改为 running，或手动拖动时间轴检查。');
  const outside = w.inspect != null && inspectionIssue();
  if (restart || w.pre || outside || w.t >= total(m)) w.t = 0;
  if (outside && !restart) warn('已从全局起点播放。' + outside);
  else warn('');
  w.inspect = null;
  w.pre = false;
  last = performance.now();
  playing = true;
  $('play').textContent = 'Ⅱ 暂停';
  w.played = JSON.stringify(m);
  draw();
  stepGuide('play');
  function tick(now) {
    if (!playing) return;
    w.t = clamp(w.t + Math.max(0, now - last) * parseFloat($('speed').value), 0, total(m));
    last = now;
    if (w.t >= total(m)) pause();
    draw();
    if (playing) raf = requestAnimationFrame(tick);
  }
  raf = requestAnimationFrame(tick);
}
function seek(t, pre = false) {
  pause();
  w.t = clamp(t, 0, total(w.m));
  w.pre = pre;
  w.inspect = null;
  draw();
  keepView();
}
function mappedTime() {
  const m = w.m,
    i = w.cycle ?? 0;
  return m.l + (i + (reversed(m.g, i) ? 1 - w.inspect : w.inspect)) * m.d;
}
function alignInspection() {
  const m = w.m;
  w.cycle = clamp(
    w.cycle ?? phase(m, w.t).i,
    0,
    m.n === 'infinite' ? Infinity : Math.max(0, Math.ceil(m.n) - 1),
  );
  w.t = clamp(mappedTime(), 0, total(m));
}
function inspectionIssue() {
  if (w.inspect == null) return '';
  if (!linked(w.m)) return '动画未关联。';
  if (!active(w.m)) return '没有可播放的有效轮次。';
  if (mappedTime() < -1e-6) return '该位置已被负延迟跳过。';
  if (mappedTime() > total(w.m) + 1e-6) return '该位置超出最后一轮的播放范围。';
  const h = phase(w.m, w.t);
  if (h.base || Math.abs(h.p - w.inspect) > 1e-6) return '全局时间已进入下一轮或恢复基础样式。';
  return '';
}
function inspect(p) {
  pause();
  if (w.inspect == null) w.cycle = phase(w.m, w.t).i;
  w.pre = false;
  w.inspect = p / 100;
  alignInspection();
  draw();
  keepView();
}
function selectFrame(p) {
  pause();
  w.sel = p;
  w.pre = p < 0;
  if (p < 0) {
    w.t = 0;
    w.inspect = null;
  } else inspect(p);
  fields();
  timeline();
  draw();
  keepView();
  stepGuide('select');
}
function windowFor(m) {
  const D = total(m);
  if (isFinite(D)) return [0, D];
  const i = Math.floor(Math.max(0, w.t - m.l) / m.d);
  return [i < 3 ? 0 : Math.max(0, m.l + (i - 1) * m.d), m.l + (i < 3 ? 3 : i + 2) * m.d];
}
const timeText = (n) => +n.toFixed(4);
function cycleText(m, h) {
  if (m.n === 0) return '未执行有效循环';
  if (!m.d) return '时长为 0ms，没有持续运动';
  if (m.n === 'infinite') return '第 ' + (h.i + 1) + ' 轮 · 无限循环';
  if (!Number.isInteger(m.n) && h.i === Math.floor(m.n)) {
    const part = m.n % 1 === 0.5 ? '半轮' : pct(m.n % 1) + ' 的一轮';
    return h.label === '已结束'
      ? '已完成 ' + Math.floor(m.n) + ' 轮及' + part
      : '第 ' + (h.i + 1) + ' 轮 · 本轮只播放 ' + pct(m.n % 1);
  }
  return '第 ' + (h.i + 1) + ' / ' + Math.ceil(m.n) + ' 轮';
}
function bands(m, h) {
  const [lo, hi] = windowFor(m),
    key = [lo, hi].join();
  if (key !== bandKey) {
    bandKey = key;
    $('seek').min = lo;
    $('seek').max = hi || 1;
    $('seek').disabled = hi === 0;
    let html = '';
    function add(a, b, label, cls) {
      let width = (Math.min(hi, b) - Math.max(a, lo)) / (hi - lo);
      if (width > 0)
        html += '<span class="' + cls + '" style="width:' + pct(width) + '">' + label + '</span>';
    }
    if (m.l > 0) add(0, m.l, '等待', 'wait');
    if (m.d > 0 && hi > 0)
      for (
        let i = Math.max(0, Math.floor((lo - m.l) / m.d));
        i < Math.ceil((hi - m.l) / m.d) && i < (m.n === 'infinite' ? Infinity : m.n);
        i++
      ) {
        const rev = reversed(m.g, i);
        add(m.l + i * m.d, m.l + (i + 1) * m.d, i + 1 + (rev ? ' ←' : ' →'), rev ? 'back' : '');
      }
    $('bands').innerHTML = html + '<i></i>';
  }
  $('seek').value = w.t;
  $('bands').lastElementChild.style.left = pct((w.t - lo) / (hi - lo || 1));
  $('clock').textContent =
    timeText(w.t) + ' / ' + (isFinite(total(m)) ? round(hi) + 'ms' : '∞ · ' + lo + '–' + hi + 'ms');
}
function positionNodes() {
  const rail = $('rail'),
    width = rail.clientWidth;
  if (!width) return;
  const ends = [];
  for (const node of rail.querySelectorAll('[data-node]')) {
    const x = (width * Number(node.dataset.node)) / 100;
    let lane = 0;
    while (ends[lane] > x) lane++;
    ends[lane] = x + 30;
    node.style.top = 'calc(50% + ' + lane * 32 + 'px)';
    node.style.setProperty('--lift', lane * 32 + 'px');
    if (lane) delete node.dataset.tag;
  }
  rail.style.marginBottom = 6 + Math.max(0, ends.length - 1) * 32 + 'px';
}
function timeline() {
  const m = w.m;
  bandKey = '';
  curveKey = '';
  $('rail').innerHTML =
    m.k
      .map(
        (a) =>
          '<button aria-label="关键帧 ' +
          a.p +
          '%" class="' +
          (w.sel === a.p ? 'on ' : '') +
          (Object.keys(a).length === 1 ? 'implicit' : '') +
          '" style="left:' +
          a.p +
          '%" data-node="' +
          a.p +
          '" title="' +
          a.p +
          '% · ' +
          round((m.d * a.p) / 100) +
          'ms · ' +
          (declarations(a) || '隐式端点') +
          '"></button>',
      )
      .join('') + '<i></i>';
  const rail = $('rail');
  rail.classList.toggle('hasFrame', w.sel >= 0);
  rail.style.setProperty('--selected', clamp(w.sel, 7, 93) + '%');
  rail.dataset.label = w.sel + '% · ' + timeText((m.d * w.sel) / 100) + 'ms';
  rail.querySelectorAll('button').forEach((b) => {
    const x = +b.dataset.node;
    if (
      x !== w.sel &&
      ![0, 25, 50, 75, 100].includes(x) &&
      m.k.every((f) => f.p === x || Math.abs(f.p - x) * rail.clientWidth >= 66 * 100)
    )
      b.dataset.tag = x + '%';
  });
  positionNodes();
  $('ticks').innerHTML = [0, 25, 50, 75, 100]
    .map(
      (p) =>
        '<button data-tick="' + p + '">' + p + '%<small>' + round((m.d * p) / 100) + 'ms</small></button>',
    )
    .join('');
  $('remove').disabled = locked() || w.sel <= 0 || w.sel === 100;
  $('insert').disabled = locked() || m.k.length >= 8;
  $('duplicate').disabled = $('insert').disabled || w.sel < 0;
  $('end').disabled = !isFinite(total(m));
  $('skipNote').classList.toggle('negative', m.l < 0);
  $('skipNote').textContent =
    m.l < 0 ? '负延迟 · 从已过 ' + -m.l + 'ms 的位置进入' + (total(m) === 0 ? '，已到结束阶段' : '') : '';
}
function position() {
  return w.inspect ?? phase(w.m, w.t, w.pre).p;
}
function draw() {
  if (!scene) return;
  if (!playing) $('play').textContent = !w.pre && w.t > 0 && w.t < total(w.m) ? '▶ 继续' : '▶ 播放';
  const m = w.m,
    unlinked = !linked(m),
    D = total(m);
  if (w.view === 3) {
    $('insight').textContent = '纯预览运行真实 CSS 动画。返回教学视图可以继续检查时间轴。';
    $('live').textContent =
      '原生 CSS · ' +
      (unlinked
        ? '名称未关联'
        : matchMedia('(prefers-reduced-motion: reduce)').matches
          ? '已减少动态效果'
          : m.s === 'paused'
            ? '已暂停'
            : '按实际参数播放') +
      ' · 点击画布重播';
    return;
  }
  const h = phase(m, w.t, w.pre),
    ins = w.inspect != null,
    p = position(),
    base = (!ins && h.base) || unlinked;
  scene.show(w.t, w.pre, w.inspect);
  const k = propsUsed(m).includes(w.track) ? w.track : propsUsed(m)[0] || 'transform';
  const seg = segment(m, k, p),
    cs = getComputedStyle(scene.box);
  let val = cs.getPropertyValue(k);
  if (k === 'transform') {
    const mat = new DOMMatrix(cs.transform === 'none' ? undefined : cs.transform);
    let v = base ? m.b.transform || defaults.transform : at(m, k, p);
    val = 'X ' + round(mat.e) + ' · Y ' + round(mat.f) + 'px · ' + round(v[2]) + '° · ×' + round(v[3]);
  }
  $('live').textContent = cn[names.indexOf(k)] + '　' + val;
  if (w.inspect == null && !w.pre && D === 0 && linked(m) && m.l < 0)
    $('skipNote').textContent = '负延迟抵消了全部活动时长，当前直接进入结束阶段。';
  const status = unlinked ? '未关联' : ins ? '单轮检查' : h.label,
    idx = cycleText(m, h);
  const issue = inspectionIssue();
  $('windowNote').hidden = !issue;
  $('windowNote').textContent = issue ? '独立预览 · ' + issue + ' 播放将从全局起点开始。' : '';
  for (const id of ['bands', 'seek', 'clock']) $(id).classList.toggle('mutedTime', !!issue);
  if (issue) {
    $('play').textContent = '▶ 从头播放';
  }
  const editable = w.sel < 0 ? '基础样式' : w.sel + '% 帧';
  const observing = base ? '基础样式' : pct(p);
  const mismatch = base ? w.sel !== -1 : Math.abs(p * 100 - w.sel) > 0.0001;
  $('observing').textContent = '编辑 ' + editable + '　·　观察 ' + observing;
  $('editing').textContent = mismatch ? '参数将修改 ' + editable + '，当前观察 ' + observing : '';
  $('readout').classList.toggle('different', mismatch);
  $('selectObserved').hidden =
    playing || !mismatch || base || !m.k.some((a) => Math.abs(a.p - p * 100) < 0.0001);
  if (!playing && guide === 1 && ins && p === 0.5 && w.sel !== 50)
    if ($('tour').querySelector('p'))
      $('tour').querySelector('p').textContent = '当前只是观察 50%。请点击上方的空心菱形，选中关键帧。';

  $('badge').textContent = status + (w.pre ? '' : ' · ' + (ins ? pct(p) : base ? '基础样式' : idx));
  $('rail').style.setProperty('--a', seg.a + '%');
  $('rail').style.setProperty('--b', seg.b + '%');
  $('rail').querySelector('i').style.left = pct(p);
  $('position').textContent = pct(p) + ' · ' + timeText(p * m.d) + 'ms';
  bands(m, h);
  $('stats').textContent = ins
    ? '单轮检查 · 忽略延迟与填充，拖动全局播放指针回到全局时间。'
    : status +
      ' · ' +
      (base
        ? '显示基础样式'
        : idx + (active(m) ? ' · ' + (h.rev ? '反向 ←' : '正向 →') + ' · 本轮 ' + pct(h.q) : '')) +
      (isFinite(D) ? ' · 剩余 ' + timeText(D - w.t) + 'ms' : base || ins ? ' · 无限循环' : '');
  let detail = ins
    ? '正在检查一轮中的关键帧。此处可直接预览端点，不代表动画结束后会保留它。'
    : unlinked
      ? '动画名称没有匹配到关键帧。'
      : w.pre
        ? '点击播放，观察基础样式如何进入动画。'
        : h.label === '延迟等待'
          ? '还需等待 ' +
            timeText(m.l - w.t) +
            'ms。' +
            (base ? '使用基础样式。' : '填充显示第一轮的起始状态。')
          : h.label === '已结束'
            ? base
              ? '填充模式没有保留动画，已恢复基础样式。'
              : '保留结束位置 ' + pct(p) + ' 的动画效果。'
            : '第 ' +
              (h.i + 1) +
              ' 轮已过 ' +
              timeText(h.q * m.d) +
              'ms。' +
              (h.rev ? '本轮反向，关键帧百分比随时间减小。' : '本轮正向，关键帧百分比随时间增大。');
  if (!ins && !w.pre && linked(m)) {
    if (!active(m)) detail = idx + '。' + detail;
    else if (h.label === '已结束' && !base)
      detail = idx + '，最后一轮' + (h.rev ? '反向' : '正向') + '。' + detail;
    else if (h.label === '动画中') detail += ' 当前对应关键帧位置 ' + pct(p) + '。';
  }
  $('insight').innerHTML =
    '<b>实时解析</b><div>' +
    detail +
    '</div><small>CSS ' +
    m.s +
    ' · ' +
    m.g +
    ' · ' +
    m.f +
    '<br>活动时长 ' +
    (isFinite(active(m)) ? round(active(m)) + 'ms' : '∞') +
    ' · ' +
    (playing
      ? '教学播放中'
      : ins
        ? '单轮定位'
        : w.pre
          ? '未触发'
          : h.label === '已结束'
            ? '播放结束'
            : '教学已暂停') +
    '</small>';
  if (w.view === 2) plot(seg, k, base);
  if (w.view === 2 && w.sel >= 0 && !(k in current()) && propsUsed(m).includes(k)) {
    const note = document.createElement('p');
    note.textContent =
      w.sel +
      '% 未声明 ' +
      k +
      '，' +
      (w.sel === 0 || w.sel === 100 ? '该端点取基础样式。' : '由相邻有效关键帧决定。');
    $('insight').append(note);
  }
  if (
    w.key === 'lesson/3' &&
    w.view === 2 &&
    !w.err &&
    !base &&
    ins &&
    p === 0.25 &&
    k === 'transform' &&
    seg.a === 0 &&
    seg.b === 60
  ) {
    const x = new DOMMatrix(cs.transform).e;
    if (seg.e === 'linear') w.observed = { linear: x };
    if (seg.e === 'ease-in-out' && w.observed.linear != null) w.observed[seg.e] = x;
  }
}
function plot(seg, k, base) {
  let { e, r, q } = seg;
  if (curveKey !== e + k + seg.a) {
    curveKey = e + k + seg.a;
    const v = coords(e),
      bez = e.startsWith('cubic');
    $('curve').innerHTML =
      '<div class="row"><b>分段缓动</b><select class="push" aria-label="观察属性" id="track">' +
      propsUsed(w.m)
        .map((z) => '<option ' + (z === k ? 'selected' : '') + '>' + z + '</option>')
        .join('') +
      '</select></div><div id="curveTitle"></div><svg viewBox="' +
      (bez ? '-24 -53 258 206' : '-24 -14 258 140') +
      '"><path d="M0 0V100H210 M0 50H210 M105 0V100 M0 100L210 0" stroke="#c5cde2" stroke-dasharray="4 3" fill="none"/><path d="' +
      path(e, 210, 100) +
      '" stroke="#5749df" stroke-width="3" fill="none"/><text x="174" y="117" font-size="12">100%</text><path id="cross" fill="none" stroke="#09877b" stroke-dasharray="3 2"/><path id="slope" stroke="#dc721c" d="M-25 0H25"/><circle id="cursor" r="5" fill="#09877b"/>' +
      (bez
        ? [0, 2]
            .map(
              (i) =>
                '<circle data-point="' +
                i +
                '" cx="' +
                v[i] * 210 +
                '" cy="' +
                100 * (1 - v[i + 1]) +
                '" r="7" fill="#5845df"/>',
            )
            .join('')
        : '') +
      '</svg><div id="progressPair"></div><label><input type="checkbox" id="tangent" ' +
      (w.tangent ? 'checked' : '') +
      ' ' +
      (e.startsWith('steps') ? 'disabled' : '') +
      '>切线 · 斜率表示变化快慢</label>';
    $('track').onchange = (ev) => {
      w.track = ev.target.value;
      keepView();
      draw();
    };
    $('tangent').onchange = (ev) => {
      w.tangent = ev.target.checked;
      draw();
    };
    all('[data-point]').forEach((b) => (b.onpointerdown = (ev) => dragBezier(ev, e, seg.start)));
  }
  $('curveTitle').textContent =
    seg.a + '% – ' + seg.b + '% · ' + e + ' · ' + (seg.start.e ? seg.a + '% 局部缓动' : '全局缓动');
  $('progressPair').textContent = base ? '当前显示基础样式' : '区间时间 ' + pct(r) + ' · 变化 ' + pct(q);
  const x = r * 210,
    y = (1 - q) * 100;
  $('cursor').setAttribute('cx', x);
  $('cursor').setAttribute('cy', y);
  $('cross').setAttribute('d', 'M0 ' + y + 'H' + x + 'V100');
  const angle =
    (Math.atan2(
      (progress(e, clamp(r - 0.001)) - progress(e, clamp(r + 0.001))) * 100,
      (clamp(r + 0.001) - clamp(r - 0.001)) * 210,
    ) *
      180) /
    Math.PI;
  $('slope').setAttribute('transform', 'translate(' + x + ' ' + y + ') rotate(' + angle + ')');
  for (let id of ['cursor', 'cross', 'slope'])
    $(id).style.display = base || (id === 'slope' && (!w.tangent || e.startsWith('steps'))) ? 'none' : '';
}
function dragBezier(ev, e, start) {
  if (locked()) return;
  pause();
  const matrix = ev.target.ownerSVGElement.getScreenCTM().inverse(),
    i = +ev.target.dataset.point,
    v = coords(e),
    p = start.p;
  drag(ev, (event) => {
    const a = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix);
    v[i] = round(clamp(a.x / 210));
    v[i + 1] = round(clamp(1 - a.y / 100, -0.45, 1.45));
    const target = start.e ? w.m.k.find((a) => a.p === p) : w.m;
    target.e = 'cubic-bezier(' + v.join(', ') + ')';
    change('调整曲线', true, true);
  });
}
