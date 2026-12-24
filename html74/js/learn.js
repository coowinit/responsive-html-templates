let saved = { done: [], passed: [], solo: [], tried: {}, helped: {}, tour: false };
try {
  Object.assign(saved, JSON.parse(localStorage.getItem('animation74') || '{}'));
} catch {}
function save() {
  try {
    localStorage.setItem('animation74', JSON.stringify(saved));
  } catch {}
}
function mark(k, i) {
  if (!saved[k].includes(i)) saved[k].push(i);
  save();
}
let suspended = null;
function resumeNative() {
  const a = suspended;
  suspended = null;
  if (a && w.view === 3 && scene.anim === a && w.m.s === 'running' && a.playState === 'paused') a.play();
}
function modal(title, html, wide = false) {
  if (!dlg.open && w.view === 3 && scene.anim?.playState === 'running') {
    suspended = scene.anim;
    suspended.pause();
  }
  pause();
  stopCompare();
  $('title').textContent = title;
  $('body').innerHTML = html;
  dlg.classList.toggle('wide', wide);
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
function list(kind) {
  const data = kind === 'task' ? tasks : cases;
  modal(
    kind === 'task' ? '动手练习 · 20 题' : '应用案例 · 12 个',
    data
      .map(
        ([name, desc], i) =>
          '<button class="list" data-item="' +
          i +
          '">' +
          pad(i) +
          '　' +
          name +
          (kind === 'task' && saved.passed.includes(i) ? '　✓' : '') +
          '<small>' +
          desc +
          '</small></button>',
      )
      .join(''),
  );
  all('[data-item]').forEach(
    (b) => (b.onclick = () => (kind === 'task' ? enter('task/' + b.dataset.item) : demo(+b.dataset.item))),
  );
}
const caseNotes = [
  '试着把 linear 换成 ease。每圈的加减速会让加载图标像是停顿了一下。',
  '一轮只负责放大，第二轮才缩小。把 alternate 换成 normal，观察接缝处为何跳回。',
  '只改变灯的透明度，让状态文字始终可读。比较最低透明度 0 和 0.3。',
  '减少位移比单纯缩短时长更能避免晃动。切换为 linear，观察转向时的速度变化。',
  '延迟时用 backwards 防止卡片提前出现，结束后用 forwards 保持可见，both 同时覆盖两段。',
  '从右侧进入时先快后慢。若改为反向，消息可能在结束后完全透明。',
  '放大后短暂缩到 1 以下再恢复，产生回弹感。避免把提醒设置为无限循环。',
  '连续改变水平位移的正负号，振幅逐次减小。最后一帧回到零，避免表单错位。',
  '在 65% 处先放大到 1.18，再降到 1。试着降低峰值，观察弹性怎样改变。',
  '外框裁切固定，缩放只作用于图片。放大倍率过高会裁掉主体。',
  '两端都要让亮带完全移出裁切区。缩短水平距离可以看到循环接缝。',
  '上升时用 ease-out 减速，下降时用 ease-in 加速。每次反弹更低，对应的时间区间也更短。',
];
function demo(i) {
  const [title, prop, tip] = cases[i];
  modal(
    pad(i) + ' · ' + title,
    '<iframe title="独立案例预览" sandbox="allow-scripts"></iframe><b>' +
      prop +
      '</b><p>' +
      tip +
      '</p><p class="hint">' +
      caseNotes[i] +
      '</p><div class="row"><button id="backList">全部案例</button><button id="copyExample">复制 CSS</button><button id="exportExample">下载 HTML</button><button class="push primary" id="loadSample">载入实验室</button></div>',
  );
  document.querySelector('iframe').srcdoc = exportPage(example(i));
  const key = 'case/' + i;
  if (sessions.has(key)) $('loadSample').textContent = '继续上次实验';
  $('loadSample').onclick = () => enter(key);
  $('backList').onclick = () => list('case');
  $('copyExample').onclick = () => clip(css(example(i)), $('copyExample'));
  $('exportExample').onclick = () => download(example(i));
}
const narrow = matchMedia('(max-width:900px)');
function positionChapter() {
  const slot = narrow.matches && w.kind === 'lesson' ? main : document.querySelector('article');
  if ($('chapter').parentElement !== slot) slot.prepend($('chapter'));
}
narrow.addEventListener('change', positionChapter);
function teaching() {
  positionChapter();
  const i = w.chapter,
    [title, goal, text, , demoId] = lessons[i],
    learning = w.kind === 'lesson';
  $('chapter').innerHTML =
    '<small>' +
    (learning ? '学习模式 · ' + (i + 1) + ' / 8' : '知识速查') +
    '</small><select id="pick" aria-label="学习章节">' +
    lessons
      .map(
        ([s], j) =>
          '<option value="' +
          j +
          '" ' +
          (i === j ? 'selected' : '') +
          '>' +
          pad(j) +
          '　' +
          s +
          (saved.done.includes(j) ? ' ✓' : '') +
          '</option>',
      )
      .join('') +
    '</select>' +
    (learning
      ? '<div id="mission">' +
        goal +
        '<div id="result" role="status"></div><button id="lessonCheck" class="primary">验证本章</button></div>'
      : '');
  $('teach').innerHTML =
    '<b>' +
    title +
    '</b><p>' +
    text +
    '</p><button class="soft" id="related">案例 · ' +
    cases[demoId][0] +
    ' ↗</button><h3>容易忽略的细节</h3><p>' +
    [
      '名称区分大小写。没有有效时长就看不到持续运动。',
      '省略某个属性的端点时，基础样式会参与计算。',
      '50% 指一轮的一半时间，不一定是一半距离。',
      '100% 上设置缓动，没有下一段可作用。',
      '2.5 次会在第 3 轮中途结束。',
      '负延迟可以跳过整轮。forwards 不一定停在 100%。',
      '慢放不会改写持续时间。暂停的 CSS 动画仍可用时间轴检查。',
      '系统偏好减少动态效果时，真实案例会使用静态样式。',
    ][i] +
    '</p>';
  $('pick').onchange = (e) => {
    if (learning) enter('lesson/' + e.target.value);
    else {
      w.chapter = +e.target.value;
      teaching();
    }
  };
  $('related').onclick = () => demo(demoId);
  if (learning) $('lessonCheck').onclick = () => verifyLesson(i);
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b),
  tf = (m, p) => m.k.find((a) => a.p === p)?.transform,
  ends = (m) => same(tf(m, 0), [0, 0, 0, 1]) && same(tf(m, 100), [200, 0, 0, 1]),
  ready = (m) => linked(m) && m.d > 0 && m.n !== 0 && total(m) > 0 && m.s === 'running';
function shorthand(full = false) {
  const body = (w.raw || '').replace(/\/\*[\s\S]*?\*\//g, ' ').match(/\.box\s*\{([^{}]*)\}/)?.[1] || '';
  return (
    body
      .split(';')
      .map((s) => s.trim().split(':')[0].trim().toLowerCase())
      .filter(
        (k) =>
          ['animation', 'animation-duration', 'animation-delay'].includes(k) ||
          (full && ['animation-direction', 'animation-iteration-count', 'animation-play-state'].includes(k)),
      )
      .at(-1) === 'animation'
  );
}
// Sample the actual browser animation without moving the student's playhead.
function measure(m, times) {
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:-4000px;top:0;width:600px;height:400px;visibility:hidden';
  document.body.append(host);
  try {
    const view = mount(host, m);
    return times.map((t) => {
      view.show(t);
      const s = getComputedStyle(view.box),
        matrix = new DOMMatrix(s.transform === 'none' ? undefined : s.transform);
      return {
        x: matrix.e,
        y: matrix.f,
        opacity: Number(s.opacity),
        width: parseFloat(s.width),
        height: parseFloat(s.height),
        color: s.backgroundColor,
        visible:
          Number(s.opacity) > 0 &&
          parseFloat(s.width) > 0 &&
          parseFloat(s.height) > 0 &&
          Math.abs(matrix.a * matrix.d - matrix.b * matrix.c) > 1e-8,
      };
    });
  } finally {
    host.remove();
  }
}
let motionError = '';
function motionFail(message) {
  motionError = message;
  return false;
}
function checkMotion(m, i) {
  if (!ready(m) || m.n !== 1 || reversed(m.g, 0) || (![5, 7].includes(i) && m.l !== 0)) return false;
  if (i === 0) {
    const [start, mid, end] = measure(m, [0, m.d / 2, m.d - 0.01]);
    if (!mid.visible || !end.visible) return motionFail('卡片不可见，请检查透明度、宽度和高度。');
    return (
      (Math.abs(start.x) < 0.01 && Math.abs(end.x - 200) < 0.05) ||
      motionFail('请检查运动起点和终点，避免单步跳变。')
    );
  }
  if (i === 2) {
    const high = measure(m, [1000])[0];
    return (
      (high.visible && Math.abs(high.y + 60) < 0.01) || motionFail('请确保 1000ms 时高点可见，Y 为 −60px。')
    );
  }
  if (i === 5) {
    const [wait, end] = measure(m, [0, total(m)]);
    return (
      (wait.visible &&
        end.visible &&
        wait.color === 'rgb(87, 73, 223)' &&
        end.color === 'rgb(9, 136, 121)') ||
      motionFail('等待时应看见紫色起点，结束后应看见绿色终点。请检查透明度和尺寸。')
    );
  }
  const [wait, end] = measure(m, [0, total(m)]);
  const original = measure(example(4), [1000])[0];
  if (end.width !== original.width || end.height !== original.height)
    return motionFail(
      '请保留原卡片尺寸 ' + original.width + ' × ' + original.height + 'px，避免内容被挤压。',
    );
  return wait.opacity === 0 && end.opacity === 1 && Math.abs(end.y) < 0.01;
}
function verifyLesson(i) {
  const m = w.m;
  motionError = '';
  let ok = [
    () => ends(m) && m.k.length === 2 && m.d === 2000 && w.played === JSON.stringify(m) && checkMotion(m, 0),
    () => ends(m) && tf(m, 50)?.[1] === -80,
    () => m.d === 4000 && tf(m, 25)?.[1] === -60 && m.k.length === 3 && ends(m) && checkMotion(m, 2),
    () =>
      w.observed.linear != null &&
      w.observed['ease-in-out'] != null &&
      Math.abs(w.observed.linear - w.observed['ease-in-out']) > 0.01 &&
      segment(m, 'transform', 0.25).e === 'ease-in-out' &&
      same(
        m.k.map((a) => a.transform),
        lessons[3][3]().k.map((a) => a.transform),
      ) &&
      m.k.length === 3 &&
      tf(m, 60),
    () => w.raced && m.n === 2 && m.g === 'alternate' && ends(m),
    () =>
      m.l === 1000 &&
      m.f === 'both' &&
      !reversed(m.g, 0) &&
      m.n === 1 &&
      same(m.k, fillDemo().k) &&
      checkMotion(m, 5),
    () =>
      linked(m) &&
      shorthand(true) &&
      m.s === 'paused' &&
      m.n === 3 &&
      m.d === 2000 &&
      m.l === 500 &&
      m.g === 'alternate' &&
      ends(m),
    () =>
      m.f === 'both' &&
      m.l === 200 &&
      w.preview === JSON.stringify(m) &&
      w.view !== 3 &&
      same(m.k, example(4).k) &&
      checkMotion(m, 7),
  ][i]();
  if (w.err || !ok || (i !== 6 && !ready(m))) {
    $('result').textContent = w.err
      ? '先修复 CSS 草稿。'
      : !linked(m)
        ? '请对齐动画名称。'
        : motionError
          ? motionError
          : i === 6 && !shorthand(true)
            ? '请在同一条 animation 简写中设置两个时间、次数、方向和暂停状态，移除后续覆盖。'
            : i === 6 && (m.d !== 2000 || m.l !== 500 || m.n !== 3 || m.g !== 'alternate' || m.s !== 'paused')
              ? '请检查简写中的' +
                (m.d !== 2000
                  ? '第一个时间 2s'
                  : m.l !== 500
                    ? '第二个时间 500ms'
                    : m.n !== 3
                      ? '循环次数 3'
                      : m.g !== 'alternate'
                        ? '方向 alternate'
                        : '播放状态 paused') +
                '。'
              : i !== 6 && m.s === 'paused'
                ? '当前 CSS 已暂停，请恢复 running。'
                : i !== 6 && (!m.d || !total(m))
                  ? '没有可播放的时间，请检查时长、次数和负延迟。'
                  : i === 0 && (!ends(m) || m.k.length !== 2)
                    ? '请保留两端，水平位置从 0px 到 200px。'
                    : i === 0 && m.d !== 2000
                      ? '当前时长 ' + m.d + 'ms，请改为 2000ms。'
                      : [0, 2, 5, 7].includes(i) && reversed(m.g, 0)
                        ? (i === 2
                            ? '反向时 25% 高点在一轮的 75% 处。'
                            : '当前方向可能改变起点或最终可见性。') + '请选 normal。'
                        : [0, 2, 5, 7].includes(i) && m.n !== 1
                          ? '本章需要一次完整动画，请将次数设为 1。'
                          : [0, 2].includes(i) && m.l !== 0
                            ? '延迟改变实际到达时间，请将延迟设为 0ms。'
                            : i === 3 && segment(m, 'transform', 0.25).start.e
                              ? '当前区间使用局部缓动。请在 0% 帧选择「继承」，再对比全局缓动。'
                              : [
                                  '请用当前配置实际播放一次。',
                                  '检查 50% 帧的 Y 和首尾位置。',
                                  '保留两端，将原高点移到 25%。',
                                  '请用两种缓动依次点击 25% 刻度。',
                                  '请播放方向对比，观察第二轮换向，再设置往返两轮。',
                                  '请保留正向一轮，检查等待与填充。',
                                  '请直接在简写中修改两个时间和播放参数。',
                                  '修好后进入纯预览，再回到教学模式。',
                                ][i];
    return;
  }
  mark('done', i);
  modal(
    '第 ' + (i + 1) + ' 章 · 验证通过',
    '<p>' +
      lessons[i][2] +
      '</p><button class="primary" id="nextLesson">' +
      (i === 7 ? '查看学习记录' : '下一章') +
      '</button><button id="practice">练一道题</button>',
  );
  $('nextLesson').onclick = () => (i === 7 ? records() : enter('lesson/' + (i + 1)));
  $('practice').onclick = () => enter('task/' + [0, 5, 6, 9, 11, 14, 16, 19][i]);
}
const tasks = [
  [
    '第一个动画',
    '修复名称，让 moveBox 的位移生效。',
    '将动画名称改为 moveBox。',
    '元素通过名称找到同名的 @keyframes，大小写也必须一致。',
    0,
  ],
  [
    '调整速度',
    '保持向右移动 200px，单次时长改为 2 秒。',
    'duration 设为 2000ms。',
    '2s 与 2000ms 等价。距离不变时，时长越大，平均速度越低。',
    2,
  ],
  [
    '延迟开始',
    '开始移动前等待半秒。',
    'delay 设为 500ms。',
    '正延迟只在动画开始前等待，不会在每轮之前重复。',
    5,
  ],
  [
    '无限旋转',
    '让圆环绕中心每轮匀速旋转 360°，无限循环。',
    '100% 旋转 360°，选 linear 和 infinite。',
    '一整圈的首尾外观相同，匀速能避免接缝处减速。',
    4,
  ],
  [
    '暂停动画',
    '通过 CSS 播放状态暂停动画。',
    '选择 paused。',
    '教学暂停只改变观察时刻，animation-play-state 会写入导出的样式。',
    6,
  ],
  [
    '添加中间帧',
    '在 50% 处向右 100px，Y 为 −50px，保留两端。',
    '在 50% 添加帧，设置 X 100、Y −50。',
    '起点到中点上升，中点到终点下降。向上移动对应负 Y。',
    1,
  ],
  [
    '调整到达时间',
    '设为 4 秒，把原高点移到第 1 秒。',
    '持续 4000ms，高点改到 25%。',
    '1000 除以 4000 等于 25%，百分比以单次时长为基准。',
    2,
  ],
  [
    '小球跳跃',
    '在 50% 处垂直上升 80px，最后回到原地。',
    '中间帧设为 X 0、Y −80。',
    '两端均为零位移，中间帧决定最高点。',
    1,
  ],
  [
    '淡入放大',
    '0% 透明且缩放 0.5，100% 不透明且倍率 1。',
    '两端分别设置 opacity 0、1 和倍率 0.5、1。',
    '不透明度与缩放可以在同一轮中一起变化。',
    1,
  ],
  [
    '多阶段移动',
    '设置四帧，0%、25%、75%、100% 的 X 依次为 0、100、100、200px。',
    '在 25% 和 75% 都设 X 100。',
    '相邻两帧属性值相同，中间半轮就会保持静止。',
    3,
  ],
  [
    '计算总时间',
    '每轮 2s，共 3 轮，延迟 1s，何时结束？',
    '7 秒',
    '等待只加一次，1 + 2 × 3 = 7 秒。',
    2,
    ['6 秒', '7 秒', '9 秒'],
  ],
  [
    '结束位置',
    'alternate 播放 2 次，forwards 保留哪个位置？',
    '0%',
    '第一轮正向，第二轮反向，最终回到 0%。',
    4,
    ['0%', '50%', '100%'],
  ],
  [
    '负延迟跨轮',
    '每轮 2 秒，3 轮，延迟 −2500ms，从哪里进入？',
    '第 2 轮 500ms',
    '跳过完整的 2000ms 后，还会再跳过 500ms。',
    5,
    ['第 1 轮 500ms', '第 2 轮 500ms', '第 3 轮起点'],
  ],
  [
    '半轮停留',
    '正向匀速 0 到 200px，2.5 轮且 forwards，结束时 X 是多少？',
    '100px',
    '最后半轮只走完一半距离，匀速移动 200 × 0.5 = 100px。',
    4,
    ['0px', '100px', '200px'],
  ],
  [
    '等待时填充',
    '等待时显示首帧，结束后恢复基础样式，应选择什么？',
    'backwards',
    'backwards 只在开始前填充，both 还会在结束后填充。',
    5,
    fills,
  ],
  [
    '修复名称',
    '直接修改 CSS 中错误的动画名称，使其关联 moveBox。',
    '将 moveB0x 改成 moveBox。',
    '名称中的数字 0 与字母 o 不同，未匹配时浏览器不会运行该动画。',
    0,
  ],
  [
    '修复简写',
    '直接编辑 animation 简写，时长 2 秒，延迟 500ms。',
    '在简写中先写 2s，再写 500ms。',
    '两个时间的先后顺序有意义，第一个是持续时间，第二个才是等待时间。',
    6,
  ],
  [
    '防止闪回',
    '让卡片正向移动一轮后停在 200px，保留原始样式。',
    '选择 forwards 或 both。',
    '向前填充保留最后一次迭代的结束效果，基础样式不会被改写。',
    5,
  ],
  [
    '呼吸按钮',
    '从倍率 1 到 1.12，无限往返，先放大。',
    '选择 alternate 和 infinite。',
    '交替方向会让每轮从上一轮结束的位置继续，避免突然跳回。',
    4,
  ],
  [
    '卡片入场',
    '从 Y 40px、透明到原位、不透明。等待 200ms，播放 800ms，等待和结束均填充。',
    '设置两端 Y 40→0、opacity 0→1，800ms、200ms、both。',
    '等待时保持隐藏，滑入后保持可见。总用时 1000ms。',
    7,
  ],
];
function taskModel(i) {
  const m = model();
  if (i === 0 || i === 15) m.name = i ? 'moveB0x' : 'wrong';
  if (i === 1) m.d = 1000;
  if (i === 3) return { ...example(0), n: 1, e: 'ease', k: [frame(0), frame(100, 0, 0, 180)] };
  if (i === 6 || i === 7)
    return model(
      [frame(0), frame(50, i === 6 ? 100 : 0, -40), frame(100, i === 6 ? 200 : 0)],
      i === 7 ? { sample: 11 } : {},
    );
  if (i === 8) return model([frame(0, 0, 0, 0, 1, { opacity: 1 }), frame(100, 0, 0, 0, 1, { opacity: 1 })]);
  if (i === 9) m.k = [frame(0), frame(25, 50), frame(75, 150), frame(100, 200)];
  if (i === 10) Object.assign(m, { n: 3, l: 1000 });
  if (i === 11) Object.assign(m, { n: 2, g: 'alternate' });
  if (i === 12) Object.assign(m, { n: 3, l: -2500 });
  if (i === 13) m.n = 2.5;
  if (i === 14) return { ...fillDemo(), f: 'backwards' };
  if (i === 16) Object.assign(m, { d: 500, l: 2000 });
  if (i === 17) m.f = 'none';
  if (i === 18) return { ...example(1), g: 'normal', n: 1 };
  if (i === 19)
    return {
      ...example(4),
      d: 1000,
      l: 0,
      f: 'none',
      k: [frame(0, 0, 10, 0, 1, { opacity: 0.5 }), frame(100, 0, 0, 0, 1, { opacity: 1 })],
    };
  return m;
}
let frameIssue = '';
function compareFrames(actual, expected) {
  const value = (v) => (v === undefined ? '未声明' : String(v));
  for (const target of expected) {
    const a = actual.find((x) => x.p === target.p);
    const label = target.p + '% 帧';
    if (!a) return '缺少 ' + label + '，请核对时间轴上的节点位置。';
    for (const key of names) {
      if (same(a[key], target[key])) continue;
      if (key === 'transform' && a[key] && target[key]) {
        const j = a[key].findIndex((v, k) => v !== target[key][k]);
        return (
          label +
          '的' +
          ['水平位移', '垂直位移', '旋转角度', '缩放倍率'][j] +
          '为 ' +
          a[key][j] +
          ['px', 'px', '°', ''][j] +
          '，请对照题目检查。'
        );
      }
      return label + '的 ' + key + ' 当前为 ' + value(a[key]) + '，请检查这一项。';
    }
  }
  const extra = actual.find((a) => !expected.some((x) => x.p === a.p));
  return extra ? '多出了 ' + extra.p + '% 帧，请检查它对分段的影响。' : '';
}
function validTask(i, m) {
  frameIssue = '';
  if (isQuiz()) return !w.err && w.answer === tasks[i][2];
  if (
    w.err ||
    !linked(m) ||
    m.d <= 0 ||
    !total(m) ||
    m.n === 0 ||
    (i !== 4 && m.s !== 'running') ||
    (codeOnly() && !w.raw)
  )
    return false;
  // Assess the prescribed frame positions and property values. Timing and direction
  // are checked independently, so comments and unrelated declarations cannot pass.
  const orig = taskModel(i);
  // The shorthand exercise assesses the two time tokens. An omitted zero
  // endpoint inherits the untransformed box and is equivalent here.
  if ([3, 16].includes(i)) {
    m = copy(m);
    m.k[0].transform ??= m.b.transform || defaults.transform;
    if (same(m.b.transform, defaults.transform)) delete m.b.transform;
  }
  const wanted = copy(orig);
  switch (i) {
    case 0:
    case 15:
      if (m.name !== 'moveBox') return false;
      break;
    case 1:
    case 16:
      wanted.d = 2000;
      if (i === 16) {
        wanted.l = 500;
        if (!shorthand()) return false;
      }
      break;
    case 2:
      wanted.l = 500;
      break;
    case 3:
      wanted.n = 'infinite';
      wanted.k = example(0).k;
      if (!uniform(segment(m, 'transform', 0.25).e)) return false;
      break;
    case 4:
      wanted.s = 'paused';
      break;
    case 5:
      wanted.k.splice(1, 0, frame(50, 100, -50));
      break;
    case 6:
      wanted.d = 4000;
      wanted.k[1].p = 25;
      break;
    case 7:
      wanted.k[1] = frame(50, 0, -80);
      break;
    case 8:
      wanted.k[0] = frame(0, 0, 0, 0, 0.5, { opacity: 0 });
      break;
    case 9:
      wanted.k[1] = frame(25, 100);
      wanted.k[2] = frame(75, 100);
      break;
    case 17:
      if (!['both', 'forwards'].includes(m.f)) return false;
      break;
    case 18:
      wanted.g = 'alternate';
      wanted.n = 'infinite';
      break;
    case 19:
      wanted.k = example(4).k;
      wanted.d = 800;
      wanted.l = 200;
      if (m.f !== 'both') return false;
      break;
  }
  frameIssue = compareFrames(m.k, wanted.k);
  return (
    !frameIssue &&
    same(m.b, orig.b) &&
    m.l === wanted.l &&
    m.n === wanted.n &&
    m.g === wanted.g &&
    m.s === wanted.s &&
    (![1, 6, 16, 19].includes(i) || m.d === wanted.d) &&
    (i !== 3 || uniform(segment(m, 'transform', 0.5).e)) &&
    (i === 4 || !m.k.some((a) => a.p < 100 && (a.e || m.e).startsWith('steps(1,')))
  );
}
function explainTask(i, m) {
  const expected = taskModel(i);
  if (w.err) return '草稿未应用。' + w.err + (codeOnly() ? ' 需要重来时可恢复题目代码。' : '');
  if (!linked(m)) return '当前名称 ' + m.name + ' 与 @keyframes ' + m.key + ' 不一致。';
  if (!m.d || !m.n || !total(m)) return '可播放时长为 0ms。检查时长、次数和负延迟。';
  if (i === 3) {
    const a = tf(m, 0) ?? m.b.transform ?? defaults.transform,
      b = tf(m, 100);
    if (!a || !b || a[2] !== 0 || b[2] !== 360)
      return '请从 0° 转到 360°，当前起点为 ' + a[2] + '°，终点为 ' + (b ? b[2] + '°' : '未声明') + '。';
    const e = segment(m, 'transform', 0.5).e;
    if (!uniform(e)) return '当前区间实际使用 ' + e + '，请选择 linear 或等效匀速曲线。';
  }
  if (i === 16 && !shorthand())
    return '持续时间和延迟要写在同一条 animation 简写中，不能被后面的时间声明覆盖。';
  const target = {
    d: { 1: 2000, 6: 4000, 16: 2000, 19: 800 }[i],
    l: { 2: 500, 16: 500, 19: 200 }[i] ?? expected.l,
    n: [3, 18].includes(i) ? 'infinite' : expected.n,
    g: i === 18 ? 'alternate' : expected.g,
    s: i === 4 ? 'paused' : 'running',
  };
  for (const key of Object.keys(target)) {
    if (target[key] !== undefined && m[key] !== target[key]) {
      const unit = ['d', 'l'].includes(key) ? 'ms' : '';
      const control = $(key);
      if (control && !codeOnly()) {
        control.classList.add('attention');
        setTimeout(() => control.classList.remove('attention'), 2800);
      }
      return (
        { d: '单次时长', l: '延迟', n: '循环次数', g: '方向', s: '播放状态' }[key] +
        '当前为 ' +
        m[key] +
        unit +
        '，目标为 ' +
        target[key] +
        unit +
        '。'
      );
    }
  }
  if ((i === 17 && !['forwards', 'both'].includes(m.f)) || (i === 19 && m.f !== 'both'))
    return '当前填充为 ' + m.f + '。' + (i === 17 ? '结束后要保留最后一帧。' : '等待和结束两段都要填充。');
  if (i === 16) return '时间顺序已正确。请保留从原位向右移动 200px 的两端及基础样式。';
  if (m.k.some((a) => a.p < 100 && (a.e || m.e).startsWith('steps(1,')))
    return '当前区间只有一次跳变，请使用可见的连续变化。';
  if ([0, 15].includes(i) && m.name !== 'moveBox') return '当前名称为 ' + m.name + '，请保留指定的 moveBox。';
  return frameIssue || '请核对基础样式，保留题目提供的初始设置。';
}
function taskUI() {
  const bar = $('taskBar');
  bar.hidden = w.kind !== 'task';
  if (bar.hidden) {
    bar.innerHTML = '';
    return;
  }
  const i = w.i,
    [title, goal, answer, why, ch, options] = tasks[i];
  bar.innerHTML =
    '<b>练习 ' +
    pad(i) +
    '/20 · ' +
    title +
    '</b>　' +
    goal +
    ' ' +
    (options
      ? '<select aria-label="选择答案" id="answer"><option value="">请选择</option>' +
        opts(options, w.answer) +
        '</select>'
      : '') +
    (w.solved
      ? '<button id="why">答案解析</button><button id="retry">重练</button><button id="more" class="primary">' +
        (i === 19 ? '学习记录' : '下一题') +
        '</button>'
      : '<button id="check" class="primary">检查答案</button><button id="hint">提示 ' +
        w.hint +
        '/3</button>') +
    '<button id="leave">退出</button><span role="status" id="feedback"></span>';
  $('feedback').textContent = w.msg;
  if (w.msg) bar.scrollTop = bar.scrollHeight;
  $('leave').onclick = () => enter('free/0');
  if (options) {
    $('answer').disabled = w.solved;
    $('answer').onchange = (e) => (w.answer = e.target.value);
  }
  if (w.solved) {
    $('retry').onclick = () => enter(w.key, true);
    $('more').onclick = () => (i === 19 ? records() : enter('task/' + (i + 1)));
    $('why').onclick = () => {
      modal(
        title + ' · 答案解析',
        '<b>' +
          answer +
          '</b><p id="reason">' +
          why +
          '</p><button id="goChapter">关联章节 · ' +
          lessons[ch][0] +
          '</button>',
      );
      $('goChapter').onclick = () => enter('lesson/' + ch);
    };
    return;
  }
  $('hint').onclick = () => {
    saved.helped[i] = true;
    save();
    w.hint = Math.min(3, w.hint + 1);
    w.msg = [lessons[ch][0], lessons[ch][2], answer][w.hint - 1];
    taskUI();
  };
  $('check').onclick = () => {
    saved.tried[i] = (saved.tried[i] || 0) + 1;
    save();
    if (validTask(i, w.m)) {
      w.solved = true;
      mark('passed', i);
      if (!saved.helped[i]) mark('solo', i);
      w.msg = '回答正确！';
      render();
    } else {
      w.msg = options ? '请再想想 · ' + lessons[ch][0] : explainTask(i, w.m);
      taskUI();
    }
  };
}
function records() {
  modal(
    '学习记录',
    '<b>章节 ' +
      saved.done.length +
      ' / 8　练习 ' +
      saved.passed.length +
      ' / 20</b><p>独立完成 ' +
      saved.solo.length +
      ' 题 · 仅保存在本浏览器</p>' +
      lessons
        .map(
          ([s], i) =>
            '<button data-link="lesson/' + i + '">' + (saved.done.includes(i) ? '✓ ' : '') + s + '</button>',
        )
        .join('') +
      '<hr>' +
      tasks
        .map(
          ([s], i) =>
            '<button class="list" data-link="task/' +
            i +
            '">' +
            pad(i) +
            ' · ' +
            s +
            '　' +
            (saved.passed.includes(i) ? '✓ ' : '') +
            '<small>尝试 ' +
            (saved.tried[i] || 0) +
            ' 次</small></button>',
        )
        .join(''),
  );
  all('[data-link]').forEach((b) => (b.onclick = () => enter(b.dataset.link)));
}
