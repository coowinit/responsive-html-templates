const modes = [
  '自由对比',
  '过渡与动画',
  '两帧与多帧',
  '不同持续时间',
  '不同循环次数',
  '四种播放方向',
  '四种填充模式',
  '正负延迟',
];
let compareFrame = 0;
function stopCompare() {
  cancelAnimationFrame(compareFrame);
  compareFrame = 0;
}
function compare(index = 0) {
  pause();
  if (!w.ab) w.ab = [copy(w.m), copy(w.m)];
  const race = index === 5 || index === 6;
  let ms = [...w.ab];
  if (index === 1) ms = [model(), model([frame(0), frame(50, 100, -60), frame(100, 200)])];
  if (index === 2) ms = [model(), model([frame(0), frame(50, 100, -60), frame(100, 200)])];
  if (index === 3) ms = [model(), { ...model(), d: 1000 }];
  if (index === 4) ms = [model(), { ...model(), n: 3 }];
  if (index === 5) ms = dirs.map((g) => ({ ...model(), n: 4, d: 1200, g }));
  if (index === 6) ms = fills.map((f) => ({ ...fillDemo(), f }));
  if (index === 7)
    ms = [
      { ...model(), l: 1000 },
      { ...model(), l: -1000 },
    ];
  const edit = (m, i) =>
    '<div class="row"><label>时长 <input aria-label="时长 ' +
    i +
    '" data-c="' +
    i +
    '-d" type="number" min="0" max="10000" value="' +
    m.d +
    '"></label>' +
    (race
      ? '<label>次数 <input data-c="' + i + '-n" type="number" min="1" max="10" value="' + m.n + '"></label>'
      : '<label>延迟 <input data-c="' +
        i +
        '-l" type="number" min="-5000" max="5000" value="' +
        m.l +
        '"></label>') +
    '<select aria-label="缓动 ' +
    i +
    '" data-c="' +
    i +
    '-e">' +
    opts([...new Set([...easeList, m.e])], m.e) +
    '</select></div>';
  modal(
    '同步对比',
    '<div class="row"><select id="mode">' +
      modes
        .map((z, i) => '<option value="' + i + '" ' + (index === i ? 'selected' : '') + '>' + z + '</option>')
        .join('') +
      '</select><button id="race" class="soft">四种方向</button><button id="fillRace" class="soft">填充模式</button></div><p>' +
      [
        '两个独立快照，时间单位为 ms。修改后不会覆盖主画布。',
        'A 需要切换状态，B 可以自主经过中间关键帧。点击播放触发两者。',
        '观察中间关键帧如何改变路径。',
        '比较两者到达终点的时间。',
        '一次与三次，单轮速度相同。',
        '同一时刻观察四种方向。箭头标出当前轮次的运动方向。',
        '灰色为基础样式，紫色为起点，绿色为终点。请比较等待和结束阶段。',
        '正延迟仍在等待时，负延迟已进入动画中途。',
      ][index] +
      '</p>' +
      (index === 5 ? edit(ms[0], 0) : '') +
      '<div class="' +
      (race ? '' : 'duo') +
      '">' +
      ms
        .map(
          (m, i) =>
            '<div class="' +
            (race ? 'race' : '') +
            '"><b>' +
            (race ? (index === 5 ? m.g : m.f) : 'AB'[i] + (index === 1 ? [' · 过渡', ' · 动画'][i] : '')) +
            '</b><div class="preview" id="preview' +
            i +
            '"></div><small id="desc' +
            i +
            '"></small>' +
            (!index ? edit(m, i) + '<button data-use="' + i + '">当前 → ' + 'AB'[i] + '</button>' : '') +
            '</div>',
        )
        .join('') +
      '</div><input id="sync" type="range" min="0" step="any" aria-label="同步时间"><div class="row"><button id="go" class="primary">同步播放</button><button id="halt">暂停</button><button id="again">重置</button><output id="when" class="push"></output></div>',
    true,
  );
  $('mode').onchange = (e) => compare(+e.target.value);
  $('race').onclick = () => compare(5);
  $('fillRace').onclick = () => compare(6);
  let t = 0,
    D,
    stages = [],
    transition;
  function setup() {
    stopCompare();
    D = Math.max(...ms.map((m) => (isFinite(total(m)) ? total(m) : Math.max(m.d * 3, m.d * 3 + m.l))), 1);
    $('sync').max = D;
    stages = ms.map((m, i) => {
      const host = $('preview' + i);
      if (race) {
        host.innerHTML = '<i></i>';
        return host.firstChild;
      }
      if (index === 1 && !i) {
        const root = host.attachShadow({ mode: 'open' });
        root.innerHTML =
          '<style>.demo{position:absolute;left:10%;top:40%;background:#5749df;color:white;border-radius:10px;padding:9px 17px;font:bold 22px system-ui;transition:left 2s linear}.demo.on{left:70%}</style><div class="demo">F</div>';
        const el = root.querySelector('.demo');
        void el.offsetWidth;
        el.classList.add('on');
        transition = el.getAnimations()[0];
        transition?.pause();
        return {
          show: (t) => {
            if (transition) transition.currentTime = t;
          },
        };
      }
      return mount(host, m);
    });
    if (index === 5)
      $('sync').style.background =
        'repeating-linear-gradient(90deg,transparent 0, transparent calc(' +
        100 / ms[0].n +
        '% - 2px), #8a7ddd calc(' +
        100 / ms[0].n +
        '% - 2px),#8a7ddd ' +
        100 / ms[0].n +
        '%)';
    display(0);
  }
  function display(time) {
    t = clamp(time, 0, D);
    $('sync').value = t;
    $('when').textContent = timeText(t) + ' / ' + timeText(D) + 'ms';
    ms.forEach((m, i) => {
      const held = m.s === 'paused';
      const stamp = held ? 0 : t;
      const h = phase(m, stamp);
      if (race) {
        const x = h.base ? 0 : index === 5 ? progress(m.e, h.p) : 0.33 + 0.67 * h.p;
        stages[i].style.left = 'calc(' + pct(x) + ' - ' + 24 * x + 'px)';
        stages[i].style.background = h.base
          ? '#8190a9'
          : index === 6
            ? 'rgb(' +
              [87, 73, 223].map((c, j) => Math.round(c + ([9, 136, 121][j] - c) * h.p)).join(',') +
              ')'
            : '#5749df';
      } else stages[i].show(stamp);
      $('desc' + i).classList.toggle('switched', race && h.i > 0 && h.q < 0.25);
      $('desc' + i).textContent =
        (held ? 'CSS 已暂停 · ' : '') +
        (h.label === '动画中' ? '第 ' + (h.i + 1) + ' 轮 ' + (h.rev ? '←' : '→') : h.label) +
        (h.base ? ' · 基础样式' : ' · ' + pct(h.p));
    });
  }
  setup();
  all('[data-use]').forEach(
    (b) =>
      (b.onclick = () => {
        w.ab[+b.dataset.use] = copy(w.m);
        compare();
      }),
  );
  all('[data-c]').forEach(
    (b) =>
      (b.onchange = () => {
        const [i, k] = b.dataset.c.split('-');
        if (!b.checkValidity() || !b.value) {
          b.value = ms[i][k];
          return;
        }
        for (const m of race ? ms : [ms[i]]) m[k] = k === 'e' ? b.value : +b.value;
        setup();
      }),
  );
  $('sync').oninput = (e) => {
    stopCompare();
    display(+e.target.value);
  };
  $('again').onclick = () => {
    stopCompare();
    display(0);
  };
  $('halt').onclick = stopCompare;
  $('go').onclick = () => {
    stopCompare();
    if (t >= D) display(0);
    let start = performance.now() - t;
    function tick(now) {
      if (!dlg.open) return;
      display(now - start);
      if (index === 5 && ms[0].d > 0 && ms[0].n >= 2 && t >= ms[0].d) w.raced = true;
      if (t < D) compareFrame = requestAnimationFrame(tick);
    }
    compareFrame = requestAnimationFrame(tick);
  };
}
