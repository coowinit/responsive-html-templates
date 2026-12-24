'use strict';
const $ = (id) => document.getElementById(id),
  all = (q) => [...document.querySelectorAll(q)],
  clone = structuredClone,
  clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n)),
  num = (n) => +n.toFixed(3);
const props = [
  'transform',
  'opacity',
  'background-color',
  'color',
  'width',
  'height',
  'border-radius',
  'box-shadow',
];
const cn = ['变换', '不透明度', '背景色', '文字色', '宽度', '高度', '圆角', '阴影'];
const tr = (x = 0, y = 0, r = 0, s = 1) =>
  'translate(' + x + 'px, ' + y + 'px) rotate(' + r + 'deg) scale(' + s + ')';
const shadow = (n) => '0px ' + n + 'px ' + n * 2 + 'px rgba(28, 32, 88, 0.24)';
const pairs = [
  [tr(), tr(180)],
  ['1', '0.3'],
  ['#5749df', '#088577'],
  ['#333b50', '#5749df'],
  ['130px', '230px'],
  ['80px', '150px'],
  ['12px', '50px'],
  [shadow(0), shadow(12)],
];
function track(i = 0, d = 1000, e = 'ease', l = 0, a = pairs[i][0], b = pairs[i][1]) {
  return { i, d, e, l, a, b, on: true };
}
function model(rows = [track()], sample = -1, trigger = 0) {
  return { rows, sample, trigger, scope: 'list', placement: false };
}
const samples = [
  ['按钮背景变色', '悬停后切换品牌色，移开后平滑恢复。', '立即体验', [track(2, 250)], 1],
  ['导航文字变色', '比较文字颜色变化与背景变化。', '产品介绍　↗', [track(3, 300)], 1],
  ['图标淡入淡出', '观察图标透明度，元素仍占据原有空间。', '✦', [track(1, 450, 'ease', 0, '0.18', '1')], 2],
  ['圆角按钮', '从小圆角变为胶囊形。', '了解详情', [track(6, 480)], 1],
  [
    '商品卡片悬浮',
    '上移与阴影加深分别设置时长。',
    '<div class="art"></div><b>云屿 · 山野系列</b><small>轻量旅行画册　¥ 89</small>',
    [track(0, 300, 'ease-out', 0, tr(), tr(0, -10)), track(7, 400)],
    1,
  ],
  [
    '图片悬停放大',
    '图片在固定窗口内放大，外框不跟着变。',
    '',
    [track(0, 500, 'ease-out', 0, tr(), tr(0, 0, 0, 1.18))],
    1,
  ],
  ['导航下划线', '固定左边缘，只沿横向展开。', '', [track(0, 300, 'ease', 0, 'scaleX(0)', 'scaleX(1)')], 1],
  [
    '输入框聚焦',
    '点击或按 Tab 聚焦，失焦时观察返回。',
    '',
    [track(7, 220, 'ease', 0, '0px 0px 0px 0px rgba(87,73,223,0)', '0px 0px 0px 4px rgba(87,73,223,0.24)')],
    3,
  ],
  [
    '侧边栏滑入',
    '点击切换菜单，快速点击可中途返回。',
    '<b>工作空间</b><br>项目概览<br>我的收藏<br>设置',
    [track(0, 400, 'ease-out', 0, tr(-145), tr())],
    2,
  ],
  [
    '开关按钮',
    '滑块位移与底色分别变化。',
    '',
    [track(0, 260, 'ease', 0, tr(), tr(50)), track(2, 320, 'ease', 0, '#b9bfd4', '#5749df')],
    2,
  ],
  [
    'FAQ 折叠面板',
    '用明确高度展开内容，稍后提高不透明度。',
    '<div>过渡需要两个不同的状态。<br>切换状态时，浏览器计算中间值。</div>',
    [track(5, 450, 'ease', 0, '0px', '88px'), track(1, 280, 'ease', 100, '0', '1')],
    2,
  ],
  [
    '图片遮罩与文字浮现',
    '先让遮罩逐渐出现，文字稍后上移进入。',
    '',
    [track(1, 400, 'ease', 0, '0', '1'), track(0, 400, 'ease-out', 200, tr(0, 140), tr())],
    1,
  ],
];
const sampleModel = (i) => model(clone(samples[i][3]), i, samples[i][4]);
const lessons = [
  [
    '认识过渡',
    '先观察瞬间切换，再把持续时间调到 1000ms 并播放。',
    'A 是初始状态，B 是目标状态。transform 改变外观，transition 控制两个状态之间的过程。',
    '只写过渡而没有属性值变化，看不到运动。',
    0,
    () => model([track(0, 0)]),
    (m) => first(m).d === 1000 && first(m).on,
  ],
  [
    '选择过渡属性',
    '保留位置与背景色的变化，只让位置平滑过渡。关闭背景色轨道的「参与过渡」。',
    '变化的属性可以多于过渡的属性。all 匹配可参与的变化，none 关闭所有过渡。',
    '某些属性值组合无法连续插值，本实验使用确定的数值和颜色。',
    2,
    () => model([track(), track(2)]),
    (m) => m.scope === 'list' && m.rows.find((r) => r.i === 0)?.on && m.rows.some((r) => r.i === 2 && !r.on),
  ],
  [
    '控制持续时间',
    '比较不同时长，把持续时间设为 1.5 秒。',
    '1s 等于 1000ms。距离相同时，持续时间越长，平均速度越低。',
    '持续时间不能为负，0ms 与正延迟组合会等待后切换。',
    3,
    () => model(),
    (m) => first(m).d === 1500,
  ],
  [
    '读懂缓动曲线',
    '打开双画布对比，播放五轨竞速，返回后选择 ease-in。',
    '横轴是时间，纵轴是变化进度，斜率表示变化快慢。控制点可改变曲线，steps 会让数值分段跳变。',
    '50% 的时间未必对应一半位移。自定义曲线的纵向值还可以超过终点。',
    5,
    () => model(),
    (m) => first(m).e === 'ease-in',
  ],
  [
    '理解延迟',
    '先比较正负延迟，然后设置等待 300ms，变化 1000ms。',
    '正延迟先等待。负延迟会从已经经过一部分时间的位置进入。',
    '当负延迟抵消全部时长时，直接进入目标状态。',
    11,
    () => model([track(0, 2000, 'linear', -500)]),
    (m) => first(m).d === 1000 && first(m).l === 300,
  ],
  [
    '读写简写',
    '在 CSS 中修改 transition 简写，设为 transform 匀速 800ms，延迟 100ms。',
    '简写中第一个时间是时长，第二个是延迟。省略时长和延迟时默认各为 0s，默认缓动为 ease。',
    '多个属性用逗号分开，曲线函数内部的逗号属于参数。',
    1,
    () => model(),
    (m) =>
      w.raw !== null &&
      declarationInfo().short &&
      first(m).d === 800 &&
      first(m).l === 100 &&
      first(m).e === 'linear',
  ],
  [
    '多属性联合过渡',
    '给已有卡片上移设 300ms，阴影设 400ms。',
    '按属性分别计算时间，以最晚完成的轨道为准。长属性列表过短时循环匹配，多余值忽略。',
    'transform 内的多个函数共享这一项过渡的时间。',
    4,
    () => model([track(0, 800, 'ease', 0, tr(), tr(0, -10)), track(7, 800)], 4),
    (m) => m.scope === 'list' && [[0, 300], [7, 400]].every(([id, expected]) => {
      const r = m.rows.find((a) => a.i === id);
      return r && enabled(m, r) && timing(m, r).d === expected && finish(m, r) > 0;
    }),
  ],
  [
    '真实交互与排错',
    '先用「仅目标」在纯预览移入再移出，再改为「基础状态」重复观察。触屏可各点两次，最后回教学验证。',
    '进入目标状态时使用目标状态的过渡规则。把规则放在基础样式，往返都可使用。快速反向时浏览器可能缩短返回时间。',
    '为键盘保留焦点反馈，尊重减少动态效果偏好。手机上可点击切换。',
    9,
    () => ({ ...sampleModel(0), placement: true }),
    (m) => !m.placement,
  ],
];
const first = (m) => m.rows[0];
