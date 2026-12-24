'use strict';
const $ = (id) => document.getElementById(id),
  all = (q) => Array.from(document.querySelectorAll(q)),
  copy = structuredClone,
  round = (x) => +x.toFixed(4),
  clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  pct = (x) => round(x * 100) + '%',
  pad = (i) => String(i + 1).padStart(2, '0');
const names = ['transform', 'opacity', 'background-color', 'border-radius', 'width', 'height'],
  cn = ['变换', '不透明度', '背景色', '圆角', '宽度', '高度'],
  dirs = ['normal', 'reverse', 'alternate', 'alternate-reverse'],
  fills = ['none', 'forwards', 'backwards', 'both'],
  easeList = [...Object.keys(curves), custom, stairs];
const defaults = {
  transform: [0, 0, 0, 1],
  opacity: 1,
  'background-color': '#5749df',
  'border-radius': 12,
  width: 106,
  height: 80,
};
const frame = (p, x = 0, y = 0, r = 0, s = 1, more = {}) => ({ p, transform: [x, y, r, s], ...more });
const model = (k = [frame(0), frame(100, 200)], opt = {}) => ({
  name: 'moveBox',
  key: 'moveBox',
  d: 2000,
  l: 0,
  e: 'linear',
  n: 1,
  g: 'normal',
  f: 'forwards',
  s: 'running',
  b: {},
  k,
  ...opt,
});
const standard = () =>
  model([frame(0), frame(50, 120, -60, 180, 1.15), frame(100, 240, 0, 360)], { e: 'ease-in-out' });
const fillDemo = () =>
  model(
    [
      frame(0, 80, 0, 0, 1, { 'background-color': '#5749df' }),
      frame(100, 240, 0, 0, 1, { 'background-color': '#098879' }),
    ],
    { b: { 'background-color': '#8190a9' }, l: 1000, f: 'none' },
  );
const cases = [
  [
    '环形加载',
    '匀速旋转',
    '保持首尾角度相差整圈，避免接缝停顿。',
    'spin',
    [frame(0), frame(100, 0, 0, 360)],
    { d: 1000, n: 'infinite' },
  ],
  [
    '呼吸按钮',
    '交替缩放',
    '交替播放让按钮从放大状态自然缩回。',
    'breathe',
    [frame(0), frame(100, 0, 0, 0, 1.12)],
    { d: 900, g: 'alternate', e: 'ease-in-out', n: 'infinite' },
  ],
  [
    '在线状态灯',
    '透明度',
    '亮度逐渐减弱再恢复，保留旁边的文字提示。',
    'online',
    [
      { p: 0, opacity: 1 },
      { p: 100, opacity: 0.3 },
    ],
    { n: 'infinite', g: 'alternate', d: 850 },
  ],
  [
    '上下浮动图标',
    '垂直位移',
    '负 Y 让图标上移，缓入缓出让换向更柔和。',
    'floatUp',
    [frame(0), frame(100, 0, -26)],
    { g: 'alternate', e: 'ease-in-out', n: 'infinite', d: 1350 },
  ],
  [
    '卡片淡入上移',
    '透明度与移动',
    '从下方进入，最后保持清晰。延迟期间也要避免闪现。',
    'enterCard',
    [frame(0, 0, 40, 0, 1, { opacity: 0 }), frame(100, 0, 0, 0, 1, { opacity: 1 })],
    { d: 800, e: 'ease-out', l: 200, f: 'both' },
  ],
  [
    '消息提示滑入',
    '横移与显现',
    '从右侧进入。短距离配合减速能快速传达反馈。',
    'notice',
    [frame(0, 96, 0, 0, 1, { opacity: 0 }), frame(100, 0, 0, 0, 1, { opacity: 1 })],
    { d: 600, e: 'ease-out' },
  ],
  [
    '按钮提醒',
    '多段缩放',
    '一次有节制的强调比持续闪烁更易阅读。',
    'attention',
    [frame(0), frame(30, 0, 0, 0, 1.15), frame(55, 0, 0, 0, 0.96), frame(100)],
    { d: 820, e: 'ease-out' },
  ],
  [
    '表单错误抖动',
    '多次换向',
    '快速左右移动，最后回到原位。错误也要用文字说明。',
    'shake',
    [0, -10, 8, -6, 4, 0].map((x, i) => frame(i * 20, x)),
    { d: 480 },
  ],
  [
    '成功图标弹出',
    '缩放超调',
    '先超过目标倍率，再回到 1，形成弹出效果。',
    'success',
    [frame(0, 0, 0, 0, 0), frame(65, 0, 0, 0, 1.18), frame(100)],
    { d: 650, e: 'ease-out' },
  ],
  [
    '商品图片放大',
    '长时长缩放',
    '外框固定并裁切溢出区域，只有图片缓慢放大。',
    'zoomIn',
    [frame(0), frame(100, 0, 0, 0, 1.22)],
    { d: 4200, g: 'alternate', n: 'infinite', e: 'ease-in-out' },
  ],
  [
    '骨架屏扫光',
    '平移与循环',
    '高光完全离开裁切区域后再从左侧进入。',
    'shimmer',
    [frame(0, -180), frame(100, 180)],
    { n: 'infinite', d: 1500 },
  ],
  [
    '弹跳小球',
    '分段缓动',
    '上升时减速，下降时加速。每次触地后弹起高度降低。',
    'bounce',
    [0, -80, 0, -36, 0, -12, 0].map((y, i) =>
      frame(
        [0, 25, 50, 67, 84, 92, 100][i],
        0,
        y,
        0,
        1,
        i === 6 ? {} : { e: i % 2 ? 'ease-in' : 'ease-out' },
      ),
    ),
    { d: 1600 },
  ],
];
function example(i) {
  let [, , , name, k, opt] = cases[i];
  return model(copy(k), { ...opt, key: name, name, sample: i });
}
const lessons = [
  [
    '认识 CSS 动画',
    '点击播放，让卡片在 2 秒内向右移动 200px。',
    'transition 常用于状态切换。animation 关联一组关键帧，应用后即可按时间运行。名称必须匹配。',
    () => model(),
    0,
  ],
  [
    '认识 @keyframes',
    '在 50% 添加一帧，把 Y 改为 −80px，保留两端。',
    'from 等同于 0%，to 等同于 100%。未指定的属性会在它自己的相邻关键帧间变化。',
    () => model(),
    7,
  ],
  [
    '关键帧与时间',
    '将单次时长设为 4000ms，把 50% 的高点拖到 25%。',
    '在正向一轮中，关键帧位置乘以单次时长就是到达时间。4000ms 的四分之一是 1 秒。',
    () => model([frame(0), frame(50, 100, -60), frame(100, 200)]),
    3,
  ],
  [
    '分段缓动',
    '用 linear 定位到 25%，再切换 ease-in-out，在同一位置观察曲线。',
    '缓动分别作用于相邻属性关键帧区间。0% 到 60% 这一段中，25% 对应局部时间的 41.67%。',
    () => model([frame(0), frame(60, 130, -50), frame(100, 200)]),
    11,
  ],
  [
    '循环与方向',
    '在双画布中播放四种方向对比至第二轮，再设为 alternate、2 次。',
    '单次时长不会被循环次数平分。alternate 的奇数轮正向，偶数轮反向。反向时缓动也反转。',
    () => model(),
    1,
  ],
  [
    '延迟与填充',
    '设置等待 1000ms，等待时显示紫色起点，结束后保留绿色终点。',
    '灰色是基础样式。backwards 影响等待期间，forwards 影响结束后，both 兼顾两者。试试切换反向。',
    () => ({ ...fillDemo(), l: 0 }),
    4,
  ],
  [
    '简写与暂停',
    '编辑 CSS 简写，设为每轮 2s、延迟 500ms、3 次、alternate、paused。',
    '简写中的第一个时间为时长，第二个为延迟。CSS 暂停会影响导出，教学控制器只用于检查时间。',
    () => model(),
    2,
  ],
  [
    '应用与排错',
    '修复卡片动画名称，保持 200ms 延迟，选择 both，进入纯预览后回来验证。',
    '检查名称、持续时间与填充。动画结束后应可阅读。减少动态效果时也要保留可用的静态内容。',
    () => ({ ...example(4), name: 'missing', f: 'none' }),
    4,
  ],
];
