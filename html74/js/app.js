const main = document.querySelector('main'),
  dlg = document.querySelector('dialog'),
  sessions = new Map();
let w,
  dragging = false,
  guide = -1;
const isQuiz = () => w.kind === 'task' && w.i >= 10 && w.i <= 14,
  codeOnly = () => w.kind === 'task' && [15, 16].includes(w.i);
const warn = (msg) => ($('inputMsg').textContent = msg);
const viewState = () => ({
  sel: w.sel,
  t: w.t,
  pre: w.pre,
  inspect: w.inspect,
  cycle: w.cycle,
  track: w.track,
  sec: w.sec,
});
const snap = () => copy({ m: w.m, raw: w.raw, err: w.err, ...viewState() });
// Seeking is not an edit. Keep the observation context with the current revision.
function keepView() {
  const h = w.hist[w.at]?.a;
  if (h && w.raw === h.raw && JSON.stringify(w.m) === JSON.stringify(h.m)) Object.assign(h, viewState());
}
function remember(label) {
  const a = snap();
  if (JSON.stringify(w.hist[w.at]?.a) === JSON.stringify(a)) return;
  w.hist.splice(w.at + 1);
  w.hist.push({ label, a });
  if (w.hist.length > 100) w.hist.shift();
  w.at = w.hist.length - 1;
  buttons();
}
function buttons() {
  $('undo').disabled = w.at === 0 || w.solved;
  $('redo').disabled = w.at === w.hist.length - 1 || w.solved;
}
function goHistory(i) {
  if (w.solved || !w.hist[i]) return;
  dlg.close();
  w.at = i;
  Object.assign(w, copy(w.hist[i].a));
  w.cycle = w.hist[i].a.cycle;
  w.msg = '';
  render();
}
function enter(key, reset = false) {
  pause();
  stopCompare();
  dlg.close();
  if (guide >= 0) endGuide();
  const [kind, n] = key.split('/'),
    i = +n;
  if (reset && sessions.get(key)?.err) {
    dlg.close();
    if (w.key !== key) enter(key);
    warn('已恢复未应用的代码草稿。修正或采用面板参数后再重置。');
    return;
  }
  if (reset || !sessions.has(key)) {
    const m =
      kind === 'lesson'
        ? lessons[i][3]()
        : kind === 'case'
          ? example(i)
          : kind === 'task'
            ? taskModel(i)
            : standard();
    w = {
      key,
      kind,
      i,
      m,
      view: 2,
      sel: 0,
      track: 'transform',
      t: 0,
      inspect: null,
      pre: true,
      tab: 0,
      raw: null,
      err: '',
      hist: [],
      at: -1,
      sec: false,
      chapter: kind === 'lesson' ? i : 0,
      observed: {},
      solved: false,
      msg: '',
      hint: 0,
      answer: '',
      tangent: false,
    };
    sessions.set(key, w);
    remember('初始状态');
  } else w = sessions.get(key);
  $('source').classList.remove('expanded');
  $('stage').classList.remove('max');
  main.className = '';
  $('speed').value = '1×';
  for (const a of [main, document.querySelector('aside'), document.querySelector('article')]) a.scrollTop = 0;
  scrollTo(0, 0);
  render();
  if (kind === 'lesson' && innerWidth > 900 && innerWidth < 1024) main.classList.add('drawer');
  if (codeOnly() || isQuiz()) requestAnimationFrame(() => $('source').scrollIntoView({ block: 'end' }));
}
function render() {
  pause();
  warn('');
  all('nav button').forEach((b, i) =>
    b.classList.toggle('on', ['lesson', 'free', 'case', 'task'][i] === w.kind),
  );
  all('[data-view]').forEach((b) => b.classList.toggle('on', +b.dataset.view === w.view));
  $('control').hidden = w.view === 3;
  $('timeline').hidden = w.view === 3 || w.view === 0;
  $('options').hidden = w.view === 3 || w.view === 0;
  $('badge').hidden = w.view !== 2;
  $('canvas').classList.toggle('dots', $('dots').checked && w.view > 0 && w.view !== 3);
  $('curve').hidden = w.view !== 2;
  for (const id of ['markers', 'route']) $(id).parentElement.hidden = w.m.sample != null;
  $('caseBar').textContent = cases[w.m.sample]?.[0] || '';
  $('base').classList.toggle('on', w.sel === -1);
  $('big').textContent = $('source').classList.contains('expanded') ? '收起编辑' : '展开编辑';
  if (w.sel >= 0 && !w.m.k.some((a) => a.p === w.sel)) {
    w.sel = 0;
    w.inspect = null;
  }
  scene = mount($('sceneHost'), w.m, w.view === 3, w.view > 0 && w.view !== 3);
  fields();
  timeline();
  codePanel();
  teaching();
  taskUI();
  buttons();
  draw();
  guideUI();
}
function change(label, keep = false, transient = false) {
  pause();
  w.raw = null;
  w.err = '';
  w.msg = '';
  if (!keep && w.inspect == null) w.cycle = phase(w.m, w.t).i;
  if (!keep) {
    w.inspect = w.sel < 0 ? null : w.sel / 100;
    w.pre = w.sel < 0;
  }
  w.t = clamp(w.t, 0, total(w.m));
  if (w.inspect != null) {
    alignInspection();
  }
  if (!transient) remember(label);
  render();
  stepGuide('change');
}
function opts(list, v) {
  return list
    .map((s, i) => '<option value="' + s + '" ' + (s === v ? 'selected' : '') + '>' + s + '</option>')
    .join('');
}
function select(id, label, list, v) {
  return (
    '<div class="row"><label for="' +
    id +
    '">' +
    label +
    '</label><select class="push" id="' +
    id +
    '">' +
    opts(list, v) +
    '</select></div>'
  );
}
function param(id, label, v, min, max, step = 1) {
  const attr =
    ' min="' + min + '" max="' + max + '" step="' + step + '" value="' + v + '" aria-label="' + label + '"';
  return (
    '<div class="param"><span>' +
    label +
    '</span><input type="range" data-slide="' +
    id +
    '"' +
    attr +
    '><input type="number" id="' +
    id +
    '"' +
    attr +
    '></div>'
  );
}
function fields() {
  const m = w.m,
    a = current(),
    base = w.sel < 0,
    titles = ['X px', 'Y px', '旋转 °', '倍率'],
    u = w.sec ? 1000 : 1;
  const group = (title, small = '') =>
    '<div class="group"><div class="row"><b>' + title + '</b><code>' + small + '</code></div>';
  let html =
    '<div class="row">名称 <input type="text" id="name" aria-label="动画名称" value="' +
    m.name +
    '"><button id="off" class="soft">' +
    (m.name === 'none' ? '启用' : '停用') +
    '</button></div><div class="row"><small>@keyframes</small><input aria-label="关键帧名称" id="key" type="text" value="' +
    m.key +
    '"></div>';
  html +=
    group('编辑状态', base ? '基础样式' : '关键帧 ' + w.sel + '%') +
    '<div class="row">' +
    [-1, ...m.k.map((a) => a.p)]
      .map(
        (p) =>
          '<button class="' +
          (p === w.sel ? 'on' : '') +
          '" data-frame="' +
          p +
          '">' +
          (p < 0 ? '基础' : p + '%') +
          '</button>',
      )
      .join('') +
    '</div>';
  if (!base && w.sel > 0 && w.sel < 100) html += param('offset', '位置 %', w.sel, 1, 99);
  if (!base && Object.keys(a).length === 1) html += '<small>隐式端点 · 使用基础样式</small>';
  for (let j = 0; j < names.length; j++) {
    const k = names[j];
    if (!(k in a)) continue;
    html +=
      '<div class="row"><b>' +
      cn[j] +
      '</b><code>' +
      k +
      '</code><button title="移除声明" data-drop="' +
      k +
      '">×</button></div>';
    if (!j)
      a[k].forEach(
        (v, i) =>
          (html += param(
            'v' + i,
            titles[i],
            v,
            [-500, -400, -1080, 0][i],
            [500, 400, 1080, 4][i],
            i === 3 ? 0.01 : 1,
          )),
      );
    else if (j === 2)
      html += '<input type="color" id="color" class="swatch" aria-label="背景色" value="' + a[k] + '">';
    else html += param('prop' + j, j === 1 ? 'α' : 'px', a[k], 0, j === 1 ? 1 : 500, j === 1 ? 0.01 : 1);
  }
  html +=
    '<select id="add" aria-label="添加属性"><option value="">＋ 添加属性</option>' +
    names
      .filter((k) => !(k in a))
      .map((k) => '<option>' + k + '</option>')
      .join('') +
    '</select>';
  if (!base && w.sel < 100)
    html +=
      '<details ' +
      (a.e ? 'open' : '') +
      '><summary>高级 · 本段缓动</summary>' +
      select('local', '本帧开始', ['继承', ...new Set([...easeList, a.e || custom])], a.e || '继承') +
      '</details>';
  html +=
    '</div>' +
    group('单次时长', 'duration') +
    select('unit', '时间单位', ['ms', 's'], w.sec ? 's' : 'ms') +
    param('d', w.sec ? '秒' : '毫秒', m.d / u, 0, 10000 / u, 1 / u) +
    '<div class="row">' +
    [0, 200, 500, 1000, 2000, 3000, 5000]
      .map((d) => '<button data-d="' + d + '">' + asTime(d, w.sec) + '</button>')
      .join('') +
    '</div>' +
    param('l', '延迟', m.l / u, -5000 / u, 5000 / u, 1 / u) +
    '</div>';
  html +=
    group('循环与方向', 'iteration') +
    param('n', '次数', m.n === 'infinite' ? 1 : m.n, 0, 10, 0.1) +
    '<div class="row">' +
    [0, 1, 2, 2.5, 3, 5, 'infinite']
      .map((n) => '<button class="' + (m.n === n ? 'on' : '') + '" data-count="' + n + '">' + n + '</button>')
      .join('') +
    '</div>' +
    select('g', '播放方向', dirs, m.g) +
    select('f', '填充模式', fills, m.f) +
    select('s', 'CSS 播放', ['running', 'paused'], m.s) +
    '</div>';
  html +=
    group('缓动函数', 'timing-function') +
    '<div class="fx" id="fx">' +
    easeList
      .map(
        (z, i) =>
          '<button class="' +
          (m.e === z || (i === 5 && m.e.startsWith('cubic')) || (i === 6 && m.e.startsWith('steps'))
            ? 'on'
            : '') +
          '" data-fx="' +
          i +
          '"><svg viewBox="0 0 30 24"><path d="' +
          path(z, 30, 24) +
          '" fill="none" stroke="#5749df" stroke-width="2"/></svg>' +
          ([, , , , , '自定义', 'steps'][i] || z) +
          '</button>',
      )
      .join('') +
    '</div>';
  if (m.e.startsWith('steps'))
    html +=
      param('stepsControl', '阶数', coords(m.e)[0], 1, 30) +
      select('edge', '跳变', ['start', 'end'], m.e.includes('start') ? 'start' : 'end');
  if (m.e.startsWith('cubic'))
    html += coords(m.e)
      .map((v, i) =>
        param('bez' + i, ['x₁', 'y₁', 'x₂', 'y₂'][i], v, i % 2 ? -0.45 : 0, i % 2 ? 1.45 : 1, 0.01),
      )
      .join('');
  $('fields').innerHTML = html + '</div>';
  $('fields').inert = locked();
  if (m.n === 'infinite') {
    $('n').disabled = true;
    document.querySelector('[data-slide="n"]').disabled = true;
  }
}
function setField(id, v, temp = false) {
  if (locked()) return;
  const m = w.m,
    a = current(),
    u = w.sec ? 1000 : 1;
  if (id === 'add') {
    if (!v) return;
    a[v] = copy(w.sel < 0 ? defaults[v] : at(m, v, w.sel / 100));
  } else if (id === 'offset') {
    return moveNode(v, temp);
  } else if (id === 'name' || id === 'key') {
    if (!identifier(v) && !(id === 'name' && v === 'none')) {
      fields();
      return warn('请使用英文字母开头的动画名称，避开 CSS 关键字。');
    }
    if (id === 'name' && linked(m) && v !== 'none') m.key = v;
    m[id] = v;
  } else if (id === 'local') {
    if (v === '继承') delete a.e;
    else a.e = v;
  } else if (id === 'unit') {
    w.sec = v === 's';
    fields();
    codePanel();
    return;
  } else if (id === 'color') a['background-color'] = v;
  else if (id.startsWith('v')) a.transform[+id[1]] = v;
  else if (id.startsWith('prop')) a[names[+id.slice(4)]] = v;
  else if (id.startsWith('bez')) {
    let c = coords(m.e);
    c[+id[3]] = v;
    m.e = 'cubic-bezier(' + c.join(', ') + ')';
  } else if (id === 'stepsControl' || id === 'edge')
    m.e = 'steps(' + $('stepsControl').value + ', ' + $('edge').value + ')';
  else if (id === 'd' || id === 'l') {
    const prev = phase(m, w.t);
    m[id] = Math.round(v * u);
    if (!w.pre && w.inspect == null && id === 'd' && prev.label !== '延迟等待')
      w.t = m.l + (prev.i + prev.q) * m.d;
  } else m[id] = v;
  if (id === 'local') w.track = names.find((k) => k in a) || w.track;
  if (id === 'add') w.track = v;
  if (id.startsWith('prop')) w.track = names[+id.slice(4)];
  if (/^v[0-3]$/.test(id)) w.track = 'transform';
  if (id === 'color') w.track = 'background-color';
  const keep = !/^(v\d|prop\d|add|color)$/.test(id);
  if (temp) {
    pause();
    w.raw = null;
    w.msg = '';
    w.t = clamp(w.t, 0, total(w.m));
    if (!keep && w.inspect == null) w.cycle = phase(w.m, w.t).i;
    if (!keep) {
      w.pre = w.sel < 0;
      w.inspect = w.pre ? null : w.sel / 100;
    }
    scene = mount($('sceneHost'), m, w.view === 3, w.view > 0 && w.view !== 3);
    if (w.inspect != null) alignInspection();
    timeline();
    draw();
    codePanel();
  } else change('修改 ' + id, keep);
}
function moveNode(v, temp = false) {
  if (locked() || w.sel <= 0 || w.sel >= 100) return;
  const p = Math.round(clamp(v, 1, 99));
  if (p !== w.sel && w.m.k.some((a) => a.p === p)) {
    if (!temp) fields();
    return warn('该位置已有关键帧，请选择其他位置。');
  }
  current().p = p;
  w.sel = p;
  w.m.k.sort((a, b) => a.p - b.p);
  change('移动关键帧', false, temp);
}
function addNode(duplicate) {
  if (locked() || w.m.k.length >= 8) return;
  const m = w.m,
    points = m.k.map((a) => a.p),
    target = Math.round(position() * 100);
  let p = target;
  if (points.includes(p)) {
    const gaps = points
      .slice(1)
      .map((z, i) => [points[i], z])
      .filter(([x, y]) => y - x > 1)
      .sort((a, b) => b[1] - b[0] - (a[1] - a[0]));
    p = Math.floor((gaps[0][0] + gaps[0][1]) / 2);
  }
  const a = duplicate ? { ...copy(current()), p } : { p };
  // Preserve unwrapped angles. Read other properties from the actual component.
  const values = {};
  if (!duplicate && propsUsed(m).some((k) => k !== 'transform')) {
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:-4000px;top:0;width:600px;height:400px;visibility:hidden';
    document.body.append(host);
    try {
      const probe = mount(host, { ...m, name: m.key });
      probe.show(0, false, p / 100);
      const style = getComputedStyle(probe.box);
      for (const k of propsUsed(m)) {
        if (k === 'transform') continue;
        const raw = style.getPropertyValue(k);
        if (k === 'background-color') values[k] = hex(raw);
        else {
          check(k === 'opacity' || /^[0-9.]+px$/.test(raw), '当前组件使用非像素尺寸，无法无损插帧。');
          values[k] = round(parseFloat(raw));
        }
      }
    } catch (error) {
      return warn('无法按当前样式插帧。' + error.message);
    } finally {
      host.remove();
    }
  }
  if (!duplicate)
    for (const k of propsUsed(m)) {
      const v = values[k] ?? at(m, k, p / 100);
      if (
        (k === 'transform' && v.some((n, i) => Math.abs(n) > [500, 400, 1080, 4][i] || (i === 3 && n < 0))) ||
        (typeof v === 'number' && (v < 0 || v > (k === 'opacity' ? 1 : 500)))
      )
        return warn('该位置的超调值超出面板范围，请换一个位置。');
      a[k] = v;
    }
  if (!duplicate && !propsUsed(m).length) return warn('请先给关键帧添加至少一项变化属性。');
  m.k.push(a);
  m.k.sort((a, b) => a.p - b.p);
  w.sel = p;
  change(duplicate ? '复制帧' : '新增关键帧');
  warn('已在 ' + p + '% 插入。新增分段会改变缓动节奏。');
}
function drag(ev, move, finish = () => remember('拖动调整')) {
  ev.preventDefault();
  pause();
  dragging = true;
  function up(e) {
    dragging = false;
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
    finish(e);
  }
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
}
