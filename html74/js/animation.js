const art =
  '<svg width="100%" height="100%" viewBox="0 0 220 116" xmlns="http://www.w3.org/2000/svg"><rect width="220" height="116" fill="#d8e5f0"/><circle cx="157" cy="31" r="19" fill="#fff5cd"/><path d="M0 81L73 15 154 90 210 44 220 48V116H0" fill="#869caf"/><path d="M0 65Q73 105 115 68T220 57V116H0" fill="#387875"/><path d="M0 112Q120 56 220 97V116H0" fill="#184850"/></svg>';
const product =
  '<svg width="220" height="116" viewBox="0 0 220 116" xmlns="http://www.w3.org/2000/svg"><rect width="220" height="116" fill="#e5dfd4"/><ellipse cx="115" cy="99" rx="58" ry="7" fill="#c1b5a6"/><path d="M87 42C87 0 133 0 133 42" fill="none" stroke="#685340" stroke-width="5"/><path d="M71 36H149L159 96H61Z" fill="#87533c"/><path d="M71 36H149L144 67H76Z" fill="#b87954"/><rect x="104" y="59" width="12" height="14" rx="3" fill="#eac080"/><path d="M66 90H153" stroke="#e6b593" stroke-dasharray="3 3"/></svg>';
const scenes = [
  [
    '',
    'width:54px;height:54px;border-radius:50%;border:6px solid #dedbff;border-top-color:#5749df;background:transparent',
  ],
  ['立即体验 →', 'width:146px;height:48px;border-radius:25px;font-size:16px;box-shadow:0 7px 24px #5749df45'],
  [
    '',
    'width:16px;height:16px;background:#109d78;border-radius:50%',
    '<b style="position:absolute;left:25px;white-space:nowrap">服务在线</b>',
  ],
  ['✧', 'border-radius:19px;width:66px;height:66px;background:#227c76;font-size:48px'],
  [
    '<div style="width:100%;height:82px;overflow:hidden;border-radius:9px">' +
      art +
      '</div><b>山野漫游　·　春日特辑</b>',
    'display:grid;width:196px;height:130px;background:white;color:#304059;padding:8px;font-size:14px;box-shadow:0 8px 26px #1c345026',
  ],
  ['✓　更改已保存', 'width:182px;height:52px;background:#147b69;font-size:15px'],
  ['查看详情　↗', 'width:142px;height:48px;font-size:16px'],
  [
    '请输入有效邮箱',
    'width:205px;height:44px;border:2px solid #cf4646;background:#fff6f6;color:#b42121;font-size:14px',
  ],
  ['✓', 'border-radius:50%;background:#0c9277;width:76px;height:76px;font-size:42px'],
  [
    product,
    'width:220px;height:116px;overflow:hidden;border-radius:0',
    '',
    'overflow:hidden;border-radius:12px',
  ],
  [
    '',
    'width:76px;height:96px;background:linear-gradient(110deg,transparent,#ffffffc9,transparent);border-radius:0',
    '',
    'width:230px;overflow:hidden;background:linear-gradient(#dee3ee 0 32%,#f7f8fd 32% 45%,#dee3ee 45% 65%,#f7f8fd 65% 78%,#dee3ee 78%);border-radius:9px',
  ],
  [
    '',
    'width:45px;height:45px;border-radius:50%;background:#f27c49;box-shadow:inset -6px -6px 12px #b633362e',
    '',
    'border-bottom:2px solid #999eb2;padding:0 55px',
  ],
];
function component(m) {
  const [content, style, after = '', wrap = ''] = scenes[m.sample] || [
    'F<sup style="font-size:17px;position:absolute;top:10px;right:13px">↗</sup>',
    '',
  ];
  return {
    html: '<div class="scene"><div class="box">' + content + '</div>' + after + '</div>',
    style:
      '.scene{position:relative;display:flex;align-items:center;justify-content:center;' +
      wrap +
      '}\n.box{box-sizing:border-box;display:flex;position:relative;align-items:center;justify-content:center;width:106px;height:80px;background:#5749df;color:white;font:bold 52px system-ui;border-radius:12px;' +
      style +
      '}',
  };
}
function exportPage(m) {
  const a = component(m);
  return (
    '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Animation Lab · ' +
    (cases[m.sample]?.[0] || m.key) +
    '</title><style>body{margin:0;display:grid;place-items:center;min-height:100vh;background:#f7f8fd;font:15px system-ui}button{padding:9px 16px;border:0;border-radius:8px;background:#5749df;color:white;cursor:pointer}footer{position:fixed;bottom:12px}' +
    a.style +
    '\n' +
    css(m) +
    '\n@media(prefers-reduced-motion:reduce){.box{animation:none!important}}</style>' +
    a.html +
    '<footer><button id="run">重新播放</button> <button id="hold">暂停 / 继续</button></footer><script>const box=document.querySelector(".box");document.getElementById("run").onclick=()=>{box.style.animation="none";void box.offsetWidth;box.style.animation="";box.style.animationPlayState="running"};document.getElementById("hold").onclick=()=>box.style.animationPlayState=getComputedStyle(box).animationPlayState==="paused"?"running":"paused"<' +
    '/script></html>'
  );
}
const linked = (m) => m.name === m.key,
  active = (m) => (m.d === 0 ? 0 : m.n === 'infinite' ? Infinity : m.d * m.n),
  total = (m) => (linked(m) ? Math.max(0, m.l + active(m)) : 0);
const reversed = (g, i) =>
  g === 'reverse' || (g === 'alternate' && i % 2 === 1) || (g === 'alternate-reverse' && i % 2 === 0);
function phase(m, t, pre = false) {
  let D = active(m),
    u = clamp(t - m.l, 0, D),
    after = t >= m.l + D,
    before = t < m.l;
  let it = m.d ? u / m.d : 0;
  if (after) it = m.n === 'infinite' ? 1 : +m.n;
  const i = Math.max(0, after ? Math.ceil(it) - 1 : Math.floor(it)),
    q = clamp(it - i),
    rev = reversed(m.g, i);
  const base =
    pre ||
    !linked(m) ||
    (before && !['both', 'backwards'].includes(m.f)) ||
    (after && !['both', 'forwards'].includes(m.f));
  return {
    i,
    q,
    rev,
    p: rev ? 1 - q : q,
    base,
    label: !linked(m) ? '动画未关联' : pre ? '基础样式' : before ? '延迟等待' : after ? '已结束' : '动画中',
  };
}
function segment(m, k, p) {
  const list = m.k.filter((a) => k in a || a.p === 0 || a.p === 100);
  const end = list.find((a) => a.p > p * 100 + 1e-8) || list.at(-1),
    start = list[list.indexOf(end) - 1],
    e = start.e || m.e;
  const r = clamp((p * 100 - start.p) / (end.p - start.p));
  return { a: start.p, b: end.p, e, r, q: progress(e, r), start, end };
}
function propsUsed(m) {
  return names.filter((k) => m.k.some((a) => k in a));
}
function at(m, k, p) {
  const seg = segment(m, k, p),
    a = seg.start[k] ?? m.b[k] ?? defaults[k],
    b = seg.end[k] ?? m.b[k] ?? defaults[k];
  const mix = (x, y) => round(x + (y - x) * seg.q);
  if (k === 'transform') return a.map((v, i) => mix(v, b[i]));
  if (k === 'background-color')
    return (
      '#' +
      [1, 3, 5]
        .map((i) =>
          Math.round(clamp(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16)), 0, 255))
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
    );
  return mix(a, b);
}
function mount(host, m, native = false, marks = false) {
  const root = host.shadowRoot || host.attachShadow({ mode: 'open' }),
    a = component(m);
  root.innerHTML =
    '<style>:host{display:block;position:relative;overflow:hidden}.world{position:absolute;left:50%;top:50%;width:0;height:0}.item{position:absolute;transform:translate(-50%,-50%)}.ref{position:absolute;border:2px dashed #9da8bd;border-radius:11px;box-sizing:border-box;color:#556078;font:11px system-ui}.ref span{position:absolute;top:-18px}.ref.last{border-color:#36a68f;color:#117863}.path{position:absolute;overflow:visible;pointer-events:none}' +
    a.style +
    '\n' +
    css(m) +
    (native ? '@media(prefers-reduced-motion:reduce){.box{animation:none!important}}' : '') +
    '</style><div class="world"><div id="guides"></div><div class="item">' +
    a.html +
    '</div></div>';
  const world = root.querySelector('.world'),
    box = root.querySelector('.box'),
    guides = root.querySelector('#guides');
  const anim = box.getAnimations()[0];
  if (!native && anim) {
    anim.pause();
    anim.currentTime = 0;
  }
  const baseW = box.offsetWidth,
    baseH = box.offsetHeight;
  const poses = Array.from({ length: 101 }, (_, i) => at(m, 'transform', i / 100)).concat([
    m.b.transform || defaults.transform,
  ]);
  const xs = poses.map((a) => a[0]),
    ys = poses.map((a) => a[1]),
    cx = (Math.min(...xs) + Math.max(...xs)) / 2,
    cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const maxDim = (k, d) => Math.max(d, ...m.k.map((a) => a[k] || 0), m.b[k] || 0);
  const W = maxDim('width', baseW),
    H = maxDim('height', baseH);
  let width = 0,
    height = 0;
  for (const [x, y, r, s] of poses) {
    const sn = Math.abs(Math.sin((r * Math.PI) / 180) * s),
      cs = Math.abs(Math.cos((r * Math.PI) / 180) * s);
    width = Math.max(width, Math.abs(x - cx) * 2 + W * cs + H * sn);
    height = Math.max(height, Math.abs(y - cy) * 2 + H * cs + W * sn);
  }
  if (m.sample === 10) width = 240;
  function fit() {
    const z = clamp(
      Math.min((host.clientWidth - 34) / (width || 1), (host.clientHeight - 46) / (height || 1)),
      0.04,
      1,
    );
    world.style.transform = 'scale(' + z + ') translate(' + -cx + 'px,' + -cy + 'px)';
  }
  if (marks && m.sample == null) {
    if ($('route').checked)
      guides.innerHTML =
        '<svg class="path" width="1" height="1"><polyline fill="none" stroke="#aeb4d5" stroke-width="2" stroke-dasharray="5 5" points="' +
        poses
          .slice(0, -1)
          .map(([x, y]) => x + ',' + y)
          .join(' ') +
        '"/></svg>';
    if (
      $('markers').checked &&
      ![0, 1].some((p) => same(at(m, 'transform', p), m.b.transform || defaults.transform))
    ) {
      const [x, y, r, s] = m.b.transform || defaults.transform;
      guides.innerHTML +=
        '<div class="ref" style="color:#9b5508;border-color:#d58930;border-style:dotted;left:' +
        x +
        'px;top:' +
        y +
        'px;width:' +
        (m.b.width || 106) +
        'px;height:' +
        (m.b.height || 80) +
        'px;transform:translate(-50%,-50%) rotate(' +
        r +
        'deg) scale(' +
        s +
        ')"><span>基础</span></div>';
    }
    if ($('markers').checked)
      for (const p of [0, 1]) {
        const [x, y, r, s] = at(m, 'transform', p);
        guides.innerHTML +=
          '<div class="ref ' +
          (p ? 'last' : '') +
          '" style="left:' +
          x +
          'px;top:' +
          y +
          'px;width:' +
          at(m, 'width', p) +
          'px;height:' +
          at(m, 'height', p) +
          'px;transform:translate(-50%,-50%) rotate(' +
          r +
          'deg) scale(' +
          s +
          ')"><span>' +
          (p ? '100%' : '0%') +
          '</span></div>';
      }
  }
  fit();
  let mode = '';
  function show(t, pre = false, p = null) {
    if (!anim || native) return;
    const next = pre ? 'base' : p == null ? 'time' : 'inspect';
    if (next !== mode) {
      anim.effect.updateTiming(
        next === 'time'
          ? {
              delay: m.l,
              duration: m.d,
              iterations: m.n === 'infinite' ? Infinity : m.n,
              fill: m.f,
              direction: m.g,
            }
          : { delay: 0, duration: 1000, iterations: 1, fill: pre ? 'none' : 'both', direction: 'normal' },
      );
      mode = next;
    }
    anim.currentTime = pre ? -1 : p == null ? t : p * 1000;
  }
  return { fit, show, box, anim };
}
