"use strict";
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const paths = {
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 3q-1 .5-1 2 M12 17h.01",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 11v6 M12 7h.01",
  reset: "M4 10a8 8 0 1 1 1 7 M4 4v6h6",
  undo: "M9 5 3 11l6 6 M4 11h10q7 0 7 8",
  redo: "M15 5l6 6-6 6 M20 11H10q-7 0-7 8",
  tune: "M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z",
  calc: "M5 2h14v20H5z M8 6h8 M9 11h.1 M15 11h.1 M9 15h.1 M15 15h.1 M9 18h.1 M15 18h.1",
  copy: "M9 9h12v12H9zM5 15H3V3h12v2",
  book: "M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14",
  code: "M6 6l-5 6 5 6 M18 6l5 6-5 6 M15 3 9 21",
  download: "M12 2v13m-5-5 5 5 5-5M3 16v5h18v-5",
  close: "M5 5l14 14M19 5 5 19",
  fit: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  link: "M9 15l6-6M7 11l-2 2a4.25 4.25 0 0 0 6 6l2-2m-2-10 2-2a4.25 4.25 0 0 1 6 6l-2 2",
  up: "M6 15l6-6 6 6",
  down: "M6 9l6 6 6-6",
};
const icon = (k) =>
  '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[k] +
  '"/></svg>';
all("[data-i]").forEach((e) => {
  if (e.tagName === "BUTTON")
    e.setAttribute("aria-label", e.title || e.textContent);
  e.insertAdjacentHTML("afterbegin", icon(e.dataset.i));
});

const embedded = {};
const esc = (t) =>
  String(t)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const photos = [
  ["湖畔露台", "decking-01.webp", 1536, 1024],
  ["竖纹墙板", "cladding-01.webp", 1536, 1024],
  ["庭院栅栏", "fencing-01.webp", 1536, 1024],
  ["几何纹样", "tile.svg", 120, 120],
];
const names = ["背景实验", "尺寸对比", "定位原理", "应用案例", "动手练习"],
  sizes = [
    "cover",
    "contain",
    "auto",
    "100% auto",
    "auto 100%",
    "100% 100%",
    "自定义",
  ],
  reps = ["no-repeat", "repeat", "repeat-x", "repeat-y", "space", "round"],
  boxes = ["border-box", "padding-box", "content-box"];
const base = {
  img: 0,
  w: 600,
  h: 288,
  size: "cover",
  bw: 240,
  bh: 160,
  auto: true,
  x: 50,
  y: 50,
  unit: "%",
  repeat: "no-repeat",
  origin: "padding-box",
  clip: "border-box",
  border: 0,
  pad: 0,
  bg: "#eaf0f8",
  clear: true,
  mask: false,
  fixed: false,
};
const cases = [
  [
    "首屏横幅",
    "拖动图片上下移动，让地平线留在画面中。",
    { w: 800, h: 320, y: 30 },
  ],
  [
    "产品分类卡片",
    "改变卡片比例，观察墙板两侧的裁切。",
    { img: 1, w: 360, h: 410 },
  ],
  [
    "完整产品展示",
    "对比 contain 和 cover，看看哪种保留完整照片。",
    { img: 2, w: 540, h: 280, size: "contain", clear: false },
  ],
  [
    "左文右图",
    "图片靠右，左侧留出文字空间。",
    { img: 1, size: "auto 100%", w: 760, h: 264, x: 100, clear: false },
  ],
  [
    "手机端保留主体",
    "先比较同一定位下的座椅，再单独调整各设备。",
    { w: 375, h: 460, x: 50 },
  ],
  [
    "图案平铺",
    "切换 repeat、round 和 space，观察边缘。",
    { img: 3, size: "自定义", bw: 96, repeat: "repeat", x: 0, y: 0 },
  ],
  [
    "深色遮罩横幅",
    "渐变作为第一层背景，让白色标题更清晰。",
    { mask: true, img: 2 },
  ],
  [
    "固定背景区块",
    "在画布内部上下滚动。fixed 参照实验窗口，移动端支持可能不同。",
    { fixed: true, img: 0, w: 680, h: 270 },
  ],
];
const tasks = [
  [
    "禁止重复",
    "只保留一张图案。",
    { img: 3, size: "auto", repeat: "repeat" },
    "关闭平铺。",
    "background-repeat: no-repeat;",
  ],
  [
    "完整显示",
    "用 contain 等比显示整张照片，不平铺，允许留白。",
    {},
    "选择 contain，让宽和高都不超出定位区。",
    "background-size: contain;",
  ],
  [
    "铺满容器",
    "用 cover 让单张照片等比铺满，不留白。",
    { size: "contain" },
    "选择 cover，等比缩放到宽和高都覆盖定位区。",
    "background-size: cover;",
  ],
  [
    "居中定位",
    "用百分比让图案在两个方向居中。",
    { img: 3, size: "auto", x: 0, y: 0 },
    "点九宫格中心。",
    "background-position: 50% 50%;",
  ],
  [
    "右下对齐",
    "用百分比将图案贴紧右下角。",
    { img: 3, size: "auto" },
    "两个方向都用 100%。",
    "background-position: 100% 100%;",
  ],
  [
    "宽度自适应",
    "宽度跟随容器，高度按原比例计算。",
    { size: "auto" },
    "宽度设为 100%，高度交给浏览器。",
    "background-size: 100% auto;",
  ],
  [
    "固定尺寸",
    "把照片设为固定的 240 × 160px。",
    { bw: 180, bh: 120, auto: false },
    "选择自定义并分别输入宽和高。",
    "background-size: 240px 160px;",
  ],
  [
    "水平平铺",
    "让图案只沿水平方向重复。",
    { img: 3, size: "auto" },
    "x 轴代表水平方向。",
    "background-repeat: repeat-x;",
  ],
  [
    "垂直平铺",
    "让图案只沿垂直方向重复。",
    { img: 3, size: "auto" },
    "y 轴代表垂直方向。",
    "background-repeat: repeat-y;",
  ],
  [
    "保留右侧座椅",
    "在竖版中用 cover 和百分比定位，向左拖动单张照片，让右侧座椅完整可见。",
    { w: 320, h: 420, x: 0 },
    "向左拖动照片，或点右侧定位键。",
    "background-position: 100% 50%;",
  ],
  [
    "限制绘制范围",
    "保留内边距，让单张背景只在内容区绘制并铺满内容区。",
    { pad: 28, border: 8, img: 2 },
    "展开高级，调整 background-clip。",
    "background-clip: content-box;",
  ],
  [
    "响应式首屏",
    "在宽屏和窄屏都等比铺满、居中且不平铺。",
    { size: "auto", x: 0, y: 0, repeat: "repeat" },
    "组合 cover、居中与禁止平铺。",
    "background-size: cover; background-position: 50% 50%; background-repeat: no-repeat;",
  ],
];
const tips = {
  size: [
    "background-size",
    "cover 取两个缩放比例中较大的一个，保证铺满。contain 取较小的一个，保证单张图完整放入定位区。",
  ],
  x: [
    "background-position",
    "百分比对齐图片和定位区的同一比例点。图片比区域大时，剩余空间为负，百分比越大，图片越往左或上移。",
  ],
  repeat: [
    "background-repeat",
    "repeat 复制图块，space 在至少能放两张时分配间隙，round 会调整图块尺寸以铺满整数张。",
  ],
  origin: [
    "background-origin",
    "指定背景尺寸和位置以哪个盒子为参照。试试添加边框和内边距，再切换三个盒子。",
  ],
  clip: [
    "background-clip",
    "控制绘制的截止边界。用它可以让背景只画到内容区域，而不改变图片定位。",
  ],
  bg: [
    "background-color",
    "底色位于所有背景图层下方。试试 contain 和不平铺，观察未覆盖区域。",
  ],
  w: [
    "容器尺寸",
    "背景图不会自动撑开空元素。拖动白色手柄改变容器尺寸，图片本身的原始比例保持不变。",
  ],
  fixed: [
    "background-attachment",
    "fixed 背景相对视口固定，元素滚动时只改变露出的部分。此处用独立窗口演示。",
  ],
  img: [
    "background-image",
    "背景图适合装饰。传达重要信息的图片建议使用带替代文本的 img 元素。",
  ],
};
let page = 0,
  idx = 0,
  s,
  sub = 0,
  lang = 0,
  key = "size",
  undo = [],
  redo = [],
  drag = null,
  zoom = 1,
  full = false,
  source = "",
  hint = 0,
  done = new Set(),
  closed = new Set(),
  timer,
  editing;
const n = (v) => +v.toFixed(2),
  px = (v) => n(v) + "px",
  cap = (v, a, b) => Math.max(a, Math.min(b, v)),
  path = (x) => "images/" + photos[x.img][1],
  url = (x) => embedded[path(x)] || path(x);
const isCompare = () => page === 1,
  list = () => (page === 3 ? cases : tasks);
function initial() {
  return {
    ...base,
    lock: 0,
    independent: false,
    device: 0,
    points: [],
    ...(page >= 3
      ? list()[idx][2]
      : page === 2
        ? { w: 480, h: 400, x: 25 }
        : page === 1
          ? { w: 360, h: 380 }
          : {}),
  };
}
function geometry(x) {
  const [, , iw, ih] = photos[x.img],
    inset = (k) =>
      k === "border-box" ? 0 : x.border + (k === "content-box" ? x.pad : 0),
    o = inset(x.origin),
    c = inset(x.clip),
    w = x.w - 2 * o,
    h = x.h - 2 * o;
  let k =
    x.size === "cover"
      ? Math.max(w / iw, h / ih)
      : x.size === "contain"
        ? Math.min(w / iw, h / ih)
        : x.size === "100% auto"
          ? w / iw
          : x.size === "auto 100%"
            ? h / ih
            : x.size === "自定义"
              ? x.bw / iw
              : 1;
  let a = iw * k,
    b = ih * k;
  if (x.size === "100% 100%") {
    a = w;
    b = h;
  }
  if (x.size === "自定义" && !x.auto) b = x.bh;
  if (x.repeat === "round") {
    a = w / Math.max(1, Math.round(w / a));
    b = h / Math.max(1, Math.round(h / b));
  }
  const dx = Math.abs(w - a) < 1e-7 ? 0 : w - a,
    dy = Math.abs(h - b) < 1e-7 ? 0 : h - b;
  const shift = (d, t, v) =>
    x.repeat === "space" && d + 1e-7 >= t ? 0 : x.unit === "%" ? (d * v) / 100 : v;
  const left = shift(dx, a, x.x),
    top = shift(dy, b, x.y),
    l = left + o,
    t = top + o,
    r = l + a,
    u = t + b,
    cut = [c - l, c - t, r - x.w + c, u - x.h + c].map((z) => Math.max(z, 0));
  return { iw, ih, o, c, w, h, a, b, dx, dy, left, top, l, t, r, u, cut };
}
function sizeCSS(x) {
  return x.size === "自定义"
    ? px(x.bw) + " " + (x.auto ? "auto" : px(x.bh))
    : x.size;
}
function background(x, src = url(x)) {
  return {
    "background-color": x.clear ? "transparent" : x.bg,
    "background-image":
      (x.mask ? "linear-gradient(#10263c99,#10263c99), " : "") +
      'url("' +
      src +
      '")',
    "background-size": (x.mask ? "100% 100%, " : "") + sizeCSS(x),
    "background-position": (x.mask ? "0 0, " : "") + posText(x),
    "background-repeat": (x.mask ? "no-repeat, " : "") + x.repeat,
    "background-origin": x.origin,
    "background-clip": x.clip,
    "background-attachment": x.fixed ? "fixed" : "scroll",
  };
}
function box(x, src) {
  return {
    "box-sizing": "border-box",
    width: px(x.w),
    height: px(x.h),
    padding: px(x.pad),
    border: px(x.border) + " solid #6b72bb55",
    ...background(x, src),
  };
}
function style(el, obj) {
  for (const [k, v] of Object.entries(obj)) el.style.setProperty(k, v);
}
function textCase() {
  return page === 3
    ? {
        0: "湖畔露台",
        1: "木纹墙板",
        3: "自然之境",
        6: "庭院时光",
        7: "林间小憩",
      }[idx] || ""
    : "";
}
function markup() {
  const content =
    '<section class="banner">' +
    (textCase() ? "<h2>" + textCase() + "</h2>" : "") +
    "</section>";
  return s.fixed
    ? "<p>向下滚动，留意背景的位置</p>" +
        content +
        "<footer>继续滚动观察背景</footer>"
    : content;
}
function css(core = false, src = path(s)) {
  let obj = box(s, src);
  if (!core) obj.width = "min(100%, " + px(s.w) + ")";
  if (responsive()) {
    obj.width = "min(100%, 1280px)";
    obj.height = "480px";
    obj["background-position"] = (s.mask ? "0 0, " : "") + posText(pointFor(2));
  }
  if (core) {
    if (!s.border) delete obj.border;
    if (!s.pad) delete obj.padding;
    if (s.clear) delete obj["background-color"];
    if (!s.fixed) delete obj["background-attachment"];
    if (s.origin === base.origin) delete obj["background-origin"];
    if (s.clip === base.clip) delete obj["background-clip"];
  }
  let str =
    ($("#comments").checked
      ? "/* " + (core ? "当前容器与背景" : "宽度随可用空间缩小") + " */\n"
      : "") +
    ".banner {\n" +
    Object.entries(obj)
      .map(
        ([k, v], i, arr) =>
          (k.startsWith("background-") &&
          !arr[i - 1][0].startsWith("background-")
            ? "\n"
            : "") +
          ($("#comments").checked && labels[k]
            ? "  /* " + labels[k] + " */\n"
            : "") +
          "  " +
          k +
          ": " +
          v +
          ";",
      )
      .join("\n") +
    "\n}";
  if (!core)
    str +=
      "\nbody { margin: 0; font-family: Arial,sans-serif; }\n.banner { margin: auto; display: grid; align-items: center; }\n.banner h2 { color: " +
      (page === 3 && idx === 3 ? "#163452" : "white") +
      "; margin: 0 6%; font-size: 30px; text-shadow: 0 2px 10px #18243433; }\np,footer { padding: 24px; color:#384668; }\nfooter { height:100vh; }";
  return str + (responsive() ? responsiveCSS() : "");
}
function output(src) {
  return (
    '<!doctype html>\n<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Background Lab · 背景示例</title><style>' +
    css(false, src) +
    "</style></head><body>" +
    markup() +
    "</body></html>"
  );
}

const buttons = (items, k, cur) =>
  items
    .map(
      (v, i) =>
        `<button data-${k}="${i}" class="${cur === i ? "on" : ""}">${v}</button>`,
    )
    .join("");
const select = (k, items) =>
  `<select aria-label="${k}" data-k="${k}">${items.map((v) => `<option ${s[k] === v ? "selected" : ""}>${v}</option>`).join("")}</select>`;
function field(k, title, min, max, step = 1) {
  return `<div class="row"><label for="n${k}">${title}</label>${["range", "number"].map((t) => `<input type="${t}" data-k="${k}" ${t === "number" ? 'id="n' + k + '"' : ""} min="${t === "number" && ["x", "y"].includes(k) ? -1000000 : min}" max="${t === "number" && ["x", "y"].includes(k) ? 1000000 : max}" step="${t === "number" ? "any" : step}" aria-label="${title}" value="${s[k]}">`).join("")}</div>`;
}
function group(k, title, en, keys, body) {
  return `<section class="group"><div class="bar"><button data-group="${k}" data-en="${en}" class="${closed.has(k) ? "collapsed" : ""}" aria-expanded="${!closed.has(k)}">${icon("down")}${title}<small>${en}</small></button><button data-reset="${keys}" title="重置${title}">${icon("reset")}</button></div><div class="panel" ${closed.has(k) ? "hidden" : ""}>${body}</div></section>`;
}
const check = (k, title) =>
  `<label><input type="checkbox" data-k="${k}" ${s[k] ? "checked" : ""}>${title}</label>`;
const ratios = ["16:9", "21:9", "4:3", "3:2", "1:1", "9:16"];
function panel() {
  const min = s.unit === "%" ? 0 : -2000,
    max = s.unit === "%" ? 100 : 2000;
  const pos = $("aside").scrollTop;
  $("#controls").innerHTML =
    group(
      "img",
      "背景图片",
      "Image",
      "img",
      `<div class="photos">${photos.map(([name], i) => `<button data-img="${i}" title="${name}" class="${s.img === i ? "on" : ""}" style="background-image:url('${url({ img: i })}')"></button>`).join("")}</div><div class="caption">${photos[s.img][0]}<small>${photos[s.img][2]} × ${photos[s.img][3]} px</small></div>`,
    ) +
    group(
      "size",
      "背景尺寸",
      "Size",
      "size bw bh auto",
      `<div class="grid">${buttons(sizes.slice(0, 6), "size", sizes.indexOf(s.size))}</div><button class="custom ${s.size === "自定义" ? "on" : ""}" data-size="6">自定义宽高</button>` +
        (s.size === "自定义"
          ? field("bw", "宽 px", 16, 1600) +
            check("auto", "高度自动 · 保持比例") +
            (s.auto ? "" : field("bh", "高 px", 16, 1200))
          : ""),
    ) +
    group(
      "x",
      "背景定位",
      "Position",
      "x y unit",
      `<div class="pos"><div class="pad">${buttons(["↖", "↑", "↗", "←", "⊙", "→", "↙", "↓", "↘"], "point", s.unit === "%" && s.x % 50 === 0 && s.y % 50 === 0 ? (s.y / 50) * 3 + s.x / 50 : -1)}</div><div>${select("unit", ["%", "px"])}<small>拖动图片改变位置<br>双击图片恢复居中</small></div></div>` +
        axis("x", "水平", min, max) +
        axis("y", "垂直", min, max),
    ) +
    group(
      "repeat",
      "背景平铺",
      "Repeat",
      "repeat",
      `<div class="grid">${buttons(reps, "rep", reps.indexOf(s.repeat))}</div>${page === 0 || page === 2 ? '<button class="custom" id="tileDemo">图案实验 · 500px ÷ 120px</button>' : ""}`,
    ) +
    group(
      "w",
      "容器尺寸",
      "Container",
      "w h lock",
      field("w", "宽 px", 160, 1440) +
        field("h", "高 px", 120, 1000) +
        `<div class="inline"><button id="lock"></button><button id="native">原图比例</button></div><div class="note" id="aspect"></div><div class="grid">${buttons(ratios, "ratio", -1)}</div>`,
    ) +
    group(
      "bg",
      "背景颜色",
      "Color",
      "bg clear mask",
      `<div class="row">${check("clear", "透明底色")}<input aria-label="背景色" type="color" data-k="bg" value="${s.bg}"></div>` +
        check("mask", "深色渐变遮罩"),
    ) +
    group(
      "clip",
      "高级",
      "Advanced",
      "border pad origin clip fixed",
      '<button id="boxDemo" class="custom">盒模型演示 · 12px / 32px</button>' +
        field("border", "边框", 0, 15) +
        field("pad", "内边距", 0, 40) +
        `<div class="row">定位区域${select("origin", boxes)}</div><div class="row">绘制范围${select("clip", boxes)}</div>${check("fixed", "固定背景 · 独立滚动窗口")}<p class="note">先增加边框和内边距，再比较 origin 与 clip。</p>`,
    );
  $("aside").scrollTop = pos;
}
function lesson() {
  $("#lesson").hidden = page < 3;
  if (page === 1) {
    $("#lesson").hidden = false;
    $("#lesson").innerHTML =
      '<div class="toolbar"><b>同图对比</b><button data-shape="480x270">横版</button><button data-shape="360x360">方形</button><button data-shape="300x400">竖版</button><button data-shape="480x320">3:2</button></div>';
    return;
  }
  if (page < 3) return;
  $("#lesson").innerHTML =
    `<div class="toolbar"><select id="pick" aria-label="选择${page === 3 ? "案例" : "练习"}">${list()
      .map(
        ([name], i) =>
          `<option value="${i}" ${i === idx ? "selected" : ""}>${i + 1} / ${list().length}　${name}</option>`,
      )
      .join(
        "",
      )}</select><button id="next">下一个</button>${page === 4 ? '<button id="hint">提示</button><button id="again">重练</button>' : ""}</div><div>${list()[idx][1]}</div>${responsive() ? '<div class="toolbar modes"><button data-mode="0">统一定位</button><button data-mode="1">独立定位</button><button id="plan">载入参考方案</button></div><div id="devicePoints"></div>' : ""}<div id="check"></div><div id="answer"></div>${seatMode() ? '<div class="toolbar"><label><input type="checkbox" id="seeSeat" checked>座椅参考框</label><b id="seatState"></b></div>' : ""}`;
}
function grade(g) {
  const center = s.unit === "%" && s.x === 50 && s.y === 50,
    off = s.repeat === "no-repeat",
    fill = g.a >= g.w - 0.01 && g.b >= g.h - 0.01;
  const checks = [
    [
      ["不平铺", off],
      ["完整图案", g.a < g.w && g.b < g.h && g.cut.every((z) => z < 0.01)],
    ],
    [
      ["contain", s.size === "contain"],
      ["整图可见", g.cut.every((v) => v < 0.01)],
      ["不平铺", off],
    ],
    [
      ["cover", s.size === "cover"],
      [
        "铺满",
        fill &&
          g.left <= 0.01 &&
          g.top <= 0.01 &&
          g.r >= s.w - 0.01 &&
          g.u >= s.h - 0.01,
      ],
    ],
    [
      ["百分比居中", center],
      [
        "两轴对称",
        Math.abs(g.left * 2 - g.dx) + Math.abs(g.top * 2 - g.dy) < 0.01,
      ],
    ],
    [
      ["两个方向 100%", s.unit === "%" && s.x === 100 && s.y === 100],
      ["贴紧右下角", Math.abs(g.r - s.w) + Math.abs(g.u - s.h) < 0.01],
    ],
    [
      ["宽 100% 高 auto", s.size === "100% auto"],
      ["宽度匹配", Math.abs(g.a - g.w) < 0.01],
    ],
    [
      ["固定宽高", s.size === "自定义" && !s.auto],
      ["240 × 160", Math.abs(g.a - 240) + Math.abs(g.b - 160) < 0.01],
    ],
    [
      ["repeat-x", s.repeat === "repeat-x"],
      ["能排两列", g.a * 2 <= g.w],
    ],
    [
      ["repeat-y", s.repeat === "repeat-y"],
      ["能排两行", g.b * 2 <= g.h],
    ],
    [
      ["cover", s.size === "cover"],
      ["百分比定位", s.unit === "%"],
      ["保持竖版", s.w < s.h],
      ["右侧主体在画面内", g.dx < 0 && chair(g).inside],
    ],
    [
      ["content-box", s.clip === "content-box"],
      ["内边距可见", s.pad > 0 && g.c > s.border],
    ],
    [
      ["居中", center],
      ["不平铺", off],
      ...devices.map(([w, h], i) => {
        const z = geometry({ ...s, w, h });
        return [
          deviceNames[i] + "铺满",
          s.size === "cover" &&
            z.l <= 0.01 &&
            z.t <= 0.01 &&
            z.r >= w - 0.01 &&
            z.u >= h - 0.01,
        ];
      }),
    ],
  ][idx];
  if (
    idx !== 10 &&
    !intersects(g, s) &&
    off
  )
    checks.push(["让图片回到画面", false]);
  if (
    idx === 10 &&
    (g.l > g.c + 0.01 || g.t > g.c + 0.01 || g.r < s.w - g.c - 0.01 || g.u < s.h - g.c - 0.01)
  )
    checks.push(["让图片覆盖内容区", false]);
  if (
    [7, 8].includes(idx) &&
    (idx === 7 ? g.t >= s.h || g.u <= 0 : g.l >= s.w || g.r <= 0)
  )
    checks.push(["图案需在画面内", false]);
  if ([3, 4].includes(idx) && (!g.dx || !g.dy))
    checks.push(["请保留两轴移动空间", false]);
  if (
    idx === 9 &&
    (!fill || g.l > 0.01 || g.t > 0.01 || g.r < s.w - 0.01 || g.u < s.h - 0.01)
  )
    checks.push(["铺满画面", false]);
  if (idx === 7 || idx === 8) {
    const axis = tileAxis(g, idx === 7 ? 0 : 1);
    if (axis.points.length < 2) checks.push(["需要看见重复图块", false]);
  }
  if (s.fixed) checks.push(["关闭固定背景", false]);
  if (s.img !== initial().img) checks.push(["恢复练习图片", false]);
  if (![0, 1, 7, 8, 11].includes(idx) && !off) checks.push(["关闭重复", false]);
  if (idx !== 10 && (s.pad || s.border))
    checks.push(["重置边框和内边距", false]);
  const ok = checks.every((a) => a[1]);
  if (ok && !drag && !editing) done.add(idx);
  $("#check").innerHTML =
    checks
      .map(
        ([title, yes]) =>
          `<span class="${yes ? "success" : "fail"}">${yes ? "✓" : "○"} ${title}</span>`,
      )
      .join("") +
    (ok && !drag && !editing ? '<b class="success">✓ 通过</b>' : "");
  $("#answer").textContent =
    ok && !drag && !editing
      ? conclusions[idx]
      : hint === 1
        ? "观察 · " + hints[idx]
        : hint === 2
          ? "操作 · " + tasks[idx][3]
          : hint === 3
            ? tasks[idx][4]
            : ok
              ? "松开手柄或确认输入后完成。"
              : diagnose(g, checks);
  $("#tabs small").textContent = done.size + "/12";
}
function init() {
  prior = null;
  sourcePrev = {};
  s = initial();
  frameOnly = false;
  $("#detail").hidden = false;
  $("#fold").classList.remove("collapsed");
  key =
    page === 2
      ? "x"
      : page === 4
        ? [
            "repeat",
            "size",
            "size",
            "x",
            "x",
            "size",
            "size",
            "repeat",
            "repeat",
            "x",
            "clip",
            "size",
          ][idx]
        : "size";
  sub = page === 2 ? 1 : s.repeat !== "no-repeat" ? 2 : 0;
  hint = 0;
  undo = [];
  redo = [];
  full = false;
  editing = drag = null;
  closed = new Set(["bg", "clip"]);
  if (key === "clip" || s.fixed)
    closed = new Set(["img", "size", "x", "bg", "repeat"]);
  if (key === "repeat" || (page === 3 && idx === 5)) closed.add("x");
  if (isCompare()) closed = new Set(["repeat", "x", "bg", "clip"]);
  if (page === 2) closed.add("img");
  if (responsive()) closed = new Set(["img", "repeat", "bg", "clip"]);
  if (page === 3 && idx === 6) closed.delete("bg");
  if (page === 4 && idx === 11) closed.add("img");
  $("#tabs").innerHTML =
    buttons(names, "page", page) + `<small>${done.size}/12</small>`;
  lesson();
  panel();
  render();
  $("aside").scrollTop = $("#lab").scrollTop = 0;
}
const stage = $("#stage"),
  board = $("#board");
stage.innerHTML =
  '<div id="ghost"></div><div id="cuts"></div><div id="frame"></div><div id="picture"></div><div id="zone"></div><div id="paint"></div><div id="overlay"></div><div id="cross"></div><div id="measure"></div><div id="move" tabindex="0" role="button" aria-label="拖动图片或用方向键定位，回车恢复居中"></div><button id="gx" class="grip" title="拖动调整容器宽度">Ⅱ</button><button id="gy" class="grip" title="拖动调整容器高度">＝</button>';
const rect = (el, x, y, w, h) =>
  Object.assign(el.style, {
    left: x + "px",
    top: y + "px",
    width: w + "px",
    height: h + "px",
  });
function intersects(g, x) {
  return g.r > g.c && g.u > g.c && g.l < x.w - g.c && g.t < x.h - g.c;
}
function draw(g) {
  const compare = isCompare() && !s.fixed,
    level = +$("#level").value,
    detail = level === 2,
    one = s.repeat === "no-repeat",
    show = detail && one && !frameOnly && intersects(g, s);
  $("#compare").hidden = !compare;
  $("#fixed").hidden = !s.fixed;
  stage.hidden = compare || s.fixed;
  $("#legend").hidden = compare || s.fixed;
  $("#fit").disabled = compare || s.fixed;
  $("#sub").hidden = s.fixed;
  if (s.fixed) {
    const doc = output(url(s));
    if ($("#fixed").srcdoc !== doc) $("#fixed").srcdoc = doc;
    return;
  }
  if (compare) {
    $("#compare").innerHTML = ["cover", "contain", "100% 100%"]
      .map(
        (v, i) =>
          `<div><button data-size="${[0, 1, 5][i]}" class="${s.size === v ? "on" : ""}">${i === 2 ? "Stretch" : v}</button><section><div></div></section></div>`,
      )
      .join("");
    all("#compare section").forEach((el, i) => {
      let k = Math.min(
        (el.parentElement.clientWidth * (innerWidth <= 640 ? 0.36 : 1)) / s.w,
        (innerWidth <= 640 ? 90 : board.clientHeight - 162) / s.h,
      );
      const x = { ...s, size: ["cover", "contain", "100% 100%"][i] },
        m = geometry(x);
      const info = document.createElement("small");
      info.innerHTML =
        ["等比铺满", "等比完整", "按宽高填充"][i] +
        "<br>" +
        n(m.a) +
        " × " +
        n(m.b);
      info.innerHTML += `<code>background-size: ${x.size};</code>${compareTag(x, m)}`;
      el.parentElement.append(info);
      el.style.width = k * s.w + "px";
      el.style.height = k * s.h + "px";
      style(
        el.firstChild,
        box({
          ...s,
          size: ["cover", "contain", "100% 100%"][i],
          repeat: "no-repeat",
        }),
      );
      el.firstChild.style.transform = "scale(" + k + ")";
    });
    return;
  }
  const { l, t, a, b, r, u, c, o, w, h, cut } = g;
  const stable =
    show &&
    !full &&
    s.unit === "%" &&
    s.x >= 0 &&
    s.x <= 100 &&
    s.y >= 0 &&
    s.y <= 100 &&
    board.clientWidth >= 500 &&
    Math.max(a / s.w, b / s.h) < 2.55;
  const left = stable ? Math.min(0, w - a) : show ? Math.min(0, l) : 0,
    top = stable ? Math.min(0, h - b) : show ? Math.min(0, t) : 0,
    right = stable ? s.w - left : show ? Math.max(s.w, r) : s.w,
    bottom = stable ? s.h - top : show ? Math.max(s.h, u) : s.h;
  // 将画布和裁切范围作为整体缩放，不改变 CSS 像素读数。
  const ww = board.clientWidth,
    hh = board.clientHeight;
  if (!drag || !drag.moved) {
    zoom = full
      ? 1
      : Math.min(
          1.12,
          (ww - 56) / (right - left),
          (hh - (detail ? 78 : 54)) / (bottom - top),
        );
    const x = Math.max(25, (ww - (right - left) * zoom) / 2) - left * zoom,
      y =
        Math.max(
          detail ? 45 : 22,
          (hh - (bottom - top) * zoom) / 2 + (detail ? 10 : 0),
        ) -
        top * zoom;
    rect(stage, x, y, s.w, s.h);
    stage.style.transform = "scale(" + zoom + ")";
  } else {
    stage.style.width = px(s.w);
    stage.style.height = px(s.h);
  }
  $("#scale").textContent = "画布 " + Math.round(zoom * 100) + "%";
  const ghost = $("#ghost"),
    pic = $("#picture");
  style(pic, box(s));
  pic.style.display = "grid";
  pic.style.alignItems = "center";
  pic.innerHTML = textCase()
    ? `<h2 style="margin:0 6%;font:700 30px Arial;color:${idx === 3 ? "#163452" : "white"};text-shadow:0 2px 10px #18243433">${textCase()}</h2>`
    : "";
  ghost.hidden = !show;
  rect(ghost, l, t, a, b);
  ghost.style.background = "url('" + url(s) + "') 0 0 / 100% 100%";
  const x0 = Math.max(l, c),
    x1 = Math.min(r, s.w - c),
    mid = Math.max(0, x1 - x0);
  const slices = [
    [l, t, Math.min(a, cut[0]), b],
    [x0, t, mid, Math.min(b, cut[1])],
    [Math.max(l, s.w - c), t, Math.min(a, cut[2]), b],
    [x0, Math.max(t, s.h - c), mid, Math.min(b, cut[3])],
  ];
  $("#cuts").replaceChildren();
  if (show)
    slices.forEach(([x, y, w, h], i) => {
      if (w <= 0.01 || h <= 0.01) return;
      const el = document.createElement("div");
      el.className = "cut";
      rect(el, x, y, w, h);
      if (w * zoom > 108 && h * zoom > 32)
        el.innerHTML = `<b style="font-size:${12 / zoom}px">${"左上右下"[i]}裁 ${px([w, h, w, h][i])}</b>`;
      $("#cuts").append(el);
    });
  // 绘制范围以外仅显示半透明参考，不让原图穿透内容区。
  $("#frame").style.clipPath = "inset(" + c + "px)";
  const zone = $("#zone"),
    paint = $("#paint"),
    cross = $("#cross"),
    measure = $("#measure");
  zone.hidden = !level;
  rect(zone, o, o, w, h);
  paint.hidden = !level || c === o;
  rect(paint, c, c, s.w - 2 * c, s.h - 2 * c);
  cross.hidden =
    !level ||
    s.repeat === "space" ||
    (!show && s.unit === "px" && (l < 0 || t < 0 || l > s.w || t > s.h)) ||
    (s.unit === "%" && (s.x < 0 || s.x > 100 || s.y < 0 || s.y > 100)) ||
    (one && !intersects(g, s));
  cross.style.left = px(s.unit === "%" ? o + (w * s.x) / 100 : l);
  cross.style.top = px(s.unit === "%" ? o + (h * s.y) / 100 : t);
  measure.hidden = !detail;
  measure.style.left = px(s.w / 2);
  measure.style.top = px(Math.min(0, show ? t : 0) - 7 / zoom);
  measure.style.fontSize = 12 / zoom + "px";
  measure.style.padding = 3 / zoom + "px " + 8 / zoom + "px";
  measure.textContent = "容器 " + s.w + " × " + s.h + " px";
  for (const id of ["gx", "gy", "cross"])
    $("#" + id).style.transform =
      "translate(-50%,-50%) scale(" + 1 / zoom + ")";
  visual(g, level);
  all("#legend span")
    .slice(0, 4)
    .forEach(
      (el, i) =>
        (el.hidden = ![
          level,
          show,
          show && cut.some((v) => v > 0.01),
          !cross.hidden,
        ][i]),
    );
}
function explain(g) {
  const { iw, ih, a, b, w, h, dx, dy, left, top, cut } = g,
    one = s.repeat === "no-repeat",
    pct = s.unit === "%";
  let tip = s.fixed
    ? "固定背景以独立窗口为参照，滚动查看效果。"
    : isCompare()
      ? "三幅图均关闭平铺。点击标题切换代码和计算结果，Stretch 对应 100% 100%。"
      : !one
        ? tips.repeat[1]
        : pct && (dx === 0 || dy === 0)
          ? dx === dy
            ? "两轴尺寸都吻合，百分比定位不会产生位移。"
            : (dx === 0 ? "水平" : "垂直") +
              "剩余空间为 0，调节该轴百分比不会移动。试着" +
              (dx === 0 ? "上下" : "左右") +
              "拖动图片。"
          : "拖动图片观察位置，紫色标记显示定位点。白色手柄调整容器尺寸。";
  if (page === 2 && !s.fixed && one)
    tip =
      "偏移量 =（定位区尺寸 − 图片尺寸）× 定位百分比。负值向左或向上。" +
      (!pct ? "当前使用 px，直接指定偏移。" : "");
  if (page === 2 && pct && !s.fixed && one && (!dx || !dy))
    tip +=
      (!dx && !dy ? "两轴" : !dx ? "水平" : "垂直") +
      "剩余空间为 0，调整对应百分比不会移动。";
  if (page === 0 && key === "clip" && !s.fixed)
    tip = "蓝框表示定位区域。橙色虚线表示不同于定位区的绘制边界。";
  if (
    !s.fixed &&
    !isCompare() &&
    one &&
    s.unit === "px" &&
    (g.r <= g.c || g.u <= g.c || g.l >= s.w - g.c || g.t >= s.h - g.c)
  )
    tip = "图片已移出绘制范围。双击容器恢复居中。";
  $("#tip span").textContent = tip;
  $("#sub").innerHTML = buttons(
    ["尺寸解析", "定位计算", one ? "裁切与留白" : "平铺计算", "本次变化"],
    "sub",
    sub,
  );
  const dim = (x, y) => n(x) + " × " + n(y),
    facts =
      sub === 0
        ? [
            ["定位区域", dim(w, h)],
            ["实际图片", dim(a, b)],
            ["原始图片", dim(iw, ih)],
          ]
        : sub === 1
          ? [
              ["剩余空间", dim(dx, dy)],
              ["水平偏移", px(left)],
              ["垂直偏移", px(top)],
            ]
          : [
              ["绘制范围", dim(s.w - g.c * 2, s.h - g.c * 2)],
              ["左 / 右", px(cut[0]) + " / " + px(cut[2])],
              ["上 / 下", px(cut[1]) + " / " + px(cut[3])],
            ];
  const formula = (label, d, t, pos, v) =>
    s.repeat === "space" && d + 1e-7 >= t
      ? label + "由平铺间隙决定"
      : label +
        " " +
        (pct
          ? `(${n(d + t)} − ${n(t)}) × ${pos}% ${Math.abs(n(((n(d + t) - n(t)) * pos) / 100) - n(v)) < 0.001 ? "=" : "≈"} `
          : "直接偏移 ") +
        px(v);
  const fx = formula("X", dx, a, s.x, left),
    fy = formula("Y", dy, b, s.y, top);
  let msg =
    sub === 2
      ? !one
        ? "平铺时只列出定位图块超出边界的长度。"
        : cut.some((v) => v > 0.01)
          ? "按缩放后的 CSS 像素计算，超出绘制范围的部分在实际网页中不可见。"
          : "整张图片都在绘制范围内。"
      : sub === 1
        ? ""
        : Math.abs(a / iw - b / ih) < 0.000001
          ? "等比缩放约 " + n((a / iw) * 100) + "%"
          : "宽高分别缩放，图片比例已改变。";
  if (
    sub === 0 &&
    ["cover", "contain"].includes(s.size) &&
    s.repeat !== "round"
  )
    msg =
      (s.size === "cover" ? "取较大值" : "取较小值") +
      " · " +
      n((w / iw) * 100) +
      "% 与 " +
      n((h / ih) * 100) +
      "% → " +
      n((a / iw) * 100) +
      "%";
  $("#detail").innerHTML = s.fixed
    ? "固定背景的位置由预览窗口决定。关闭高级设置中的固定背景后，可继续拖动和计算。"
    : '<div class="facts">' +
      facts
        .map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`)
        .join("") +
      '</div><div class="formula">' +
      (sub === 2
        ? msg
        : `<span>${fx}</span><span>${fy}</span>` +
          (sub === 0 ? `<em>${msg}</em>` : "")) +
      "</div>";
}
function code() {
  $("#langs").innerHTML = buttons(
    ["核心 CSS", "完整 CSS", "HTML"],
    "lang",
    lang,
  );
  $("#comments").disabled = lang === 2;
  source = lang === 2 ? markup() : css(!lang);
  const [prop, desc] = tips[s.fixed ? "fixed" : key] || tips.size;
  const next = {};
  let scope = "";
  const markupCode = source
    .split("\n")
    .map((line) => {
      if (line.startsWith("@media"))
        scope = line.includes("480px") ? "phone" : "tablet";
      if (line === "}") scope = "";
      const pos = line.indexOf(":"),
        name = line.slice(0, pos).trim();
      if (pos < 0 || lang === 2 || !linkMap[name])
        return "<div>" + esc(line) + "</div>";
      const v = line.slice(pos + 1);
      const token = scope + name;
      next[token] = v;
      const diff =
        oldCode === lang &&
        sourcePrev[token] != null &&
        sourcePrev[token] !== v;
      const active =
        (name === prop ||
          (key === "w" && ["width", "height"].includes(name))) &&
        (!responsive() ||
          !["background-position", "height"].includes(name) ||
          scope === ["phone", "tablet", ""][s.device]);
      return `<div class="${active ? "hot" : ""}">${scope ? "    " : "  "}<button class="jump" data-link="${name}" title="定位到设置">${name}</button>:<strong class="${diff ? "changed" : ""}">${esc(v)}</strong></div>`;
    })
    .join("");
  if (
    $("#source").dataset.raw !== source ||
    $("#source").dataset.prop !== prop ||
    $("#source").dataset.device !== String(s.device)
  ) {
    $("#source").innerHTML = markupCode;
    $("#source").dataset.raw = source;
    $("#source").dataset.prop = prop;
    $("#source").dataset.device = s.device;
    const hot = $("#source .hot"),
      pre = $("#source");
    if (hot && innerWidth > 1050 && pre.clientHeight) {
      const y =
        hot.getBoundingClientRect().top - pre.getBoundingClientRect().top;
      if (y < 0 || y + hot.offsetHeight > pre.clientHeight)
        pre.scrollTop += y - pre.clientHeight * 0.4;
    }
  }
  oldCode = lang;
  sourcePrev = next;
  $("article h3").textContent = prop;
  $("article p").textContent = desc;
  $("article code").textContent =
    key === "w" && !s.fixed
      ? `width: ${s.w}px; height: ${s.h}px;`
      : prop + ": " + background(s, path(s))[prop] + ";";
}
function render() {
  rememberPoint();
  $("#undo").disabled = !undo.length;
  $("#redo").disabled = !redo.length;
  $("#fit").lastChild.textContent = full ? "原大" : "适应";
  $("#fit").title = full ? "点击适应画布" : "点击按原始尺寸查看";
  $("#fit").setAttribute("aria-label", $("#fit").title);
  all("[data-k]").forEach((el) => {
    if (el !== editing) {
      if (el.type === "checkbox") el.checked = s[el.dataset.k];
      else el.value = s[el.dataset.k];
    }
  });
  all("[data-point]").forEach((el, i) =>
    el.classList.toggle(
      "on",
      s.unit === "%" && s.x === (i % 3) * 50 && s.y === Math.floor(i / 3) * 50,
    ),
  );
  $("#devices").innerHTML = buttons(
    ["手机", "平板", "桌面"],
    "device",
    devices.findIndex(([w, h]) => w === s.w && h === s.h),
  );
  all("[data-point]").forEach((el, i) => {
    el.title = [
      "左上",
      "上中",
      "右上",
      "左中",
      "居中",
      "右中",
      "左下",
      "下中",
      "右下",
    ][i];
    el.innerHTML = pinIcon(i);
    el.title +=
      " · " +
      ["left", "center", "right"][i % 3] +
      " " +
      ["top", "center", "bottom"][Math.floor(i / 3)];
    el.setAttribute("aria-label", el.title);
  });
  $("#fold").setAttribute("aria-expanded", String(!$("#detail").hidden));
  if (isCompare()) {
    all("[data-rep], #controls [data-k=fixed]").forEach(
      (el) => (el.disabled = true),
    );
    all("#controls [data-size]").forEach(
      (el) => (el.disabled = ![0, 1, 5].includes(+el.dataset.size)),
    );
    all("#controls [data-k=size] option").forEach(
      (el) => (el.disabled = ![0, 1, 5].includes(el.index)),
    );
  }
  const g = geometry(s);
  explain(g);
  code();
  if (page === 4) grade(g);
  draw(g);
  extra(g);
  updateLesson(g);
}
function toast(t) {
  clearTimeout(timer);
  $("#toast").textContent = t;
  $("#toast").hidden = false;
  timer = setTimeout(() => ($("#toast").hidden = true), 2300);
}
function save(prev = { ...s }) {
  prior = prev;
  undo.push(prev);
  if (undo.length > 70) undo.shift();
  redo = [];
}
function change(k, v) {
  key =
    {
      y: "x",
      unit: "x",
      h: "w",
      pad: "origin",
      border: "origin",
      bw: "size",
      bh: "size",
      auto: "size",
      mask: "img",
      clear: "bg",
      fixed: v ? "fixed" : "size",
    }[k] || k;
  if (k === "unit") {
    convertUnit(v);
    return;
  }
  if (k === "w" || k === "h") {
    resize(k, v);
    return;
  }
  if (k === "bg") s.clear = false;
  if (k === "fixed" && v) full = false;
  s[k] = v;
}
function refresh() {
  panel();
  render();
}
function finish() {
  if (!editing) return;
  editing = null;
  render();
}
$("#controls").oninput = (e) => {
  const el = e.target,
    k = el.dataset.k;
  if (!k || !["range", "number", "color"].includes(el.type)) return;
  if (editing !== el) {
    save();
    editing = el;
  }
  if (el.value === "") return;
  const v =
    el.type === "color"
      ? el.value
      : cap(
          ["x", "y"].includes(k) ? n(+el.value) : Math.round(+el.value),
          +el.min,
          +el.max,
        );
  change(k, v);
  render();
};
$("#controls").onchange = (e) => {
  const el = e.target;
  if (!el.dataset.k) return;
  if (el.type === "checkbox" || el.tagName === "SELECT") {
    save();
    change(el.dataset.k, el.type === "checkbox" ? el.checked : el.value);
    refresh();
  } else finish();
};
$("#controls").addEventListener("focusout", finish);
$("#controls").ondblclick = (e) => {
  const el = e.target.closest("label[for]");
  if (!el) return;
  const k = el.htmlFor.slice(1);
  save();
  if (["x", "y"].includes(k)) {
    const g = geometry(s);
    change(k, s.unit === "%" ? 50 : tidy((k === "x" ? g.dx : g.dy) / 2));
  } else change(k, initial()[k]);
  refresh();
};
$("#controls").onkeydown = (e) => {
  if (e.key === "Enter") e.target.blur();
};
$("#lesson").onchange = (e) => {
  if (e.target.id === "seeSeat") return render();
  idx = +e.target.value;
  init();
};
$("#comments").onchange = code;
$("#level").onchange = render;
$("#manual").innerHTML =
  "<p>先拖动照片，再改变容器宽高。详细解析中的斜纹为被裁掉的区域，棋盘格代表透明背景。九宫格使用百分比，切换到 px 可越过容器边缘。选中画面后用方向键微调数值，回车居中，Shift 加速，Esc 取消拖动。</p>" +
  Object.values(tips)
    .map(([t, v]) => `<b>${t}</b><p>${v}</p>`)
    .join("") +
  "<p>百分比滑块覆盖 0 到 100%，输入框可输入负数和超过 100 的数。剩余为零时非零像素不能换算，保留原位置。拖动时靠近常用百分比会吸附，按住 Alt 关闭吸附。单文件预览版导出的 HTML 内含图片。项目版在浏览器限制读取本地图片时使用相对路径，导出文件与 images 目录放在同一层。</p>";
async function download() {
  const snapshot = path(s);
  const src = await new Promise((resolve, reject) => {
    if (embedded[path(s)]) return resolve(url(s));
    const im = new Image();
    im.onload = () => {
      try {
        const cv = document.createElement("canvas");
        cv.width = im.naturalWidth;
        cv.height = im.naturalHeight;
        cv.getContext("2d").drawImage(im, 0, 0);
        resolve(cv.toDataURL("image/webp", 0.95));
      } catch {
        resolve(path(s));
      }
    };
    im.onerror = reject;
    im.src = url(s);
  });
  if (snapshot !== path(s)) return toast("图片已更换，请重新导出");
  const html = output(src),
    a = document.createElement("a");
  a.download = "background-example.html";
  a.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  toast(
    src.startsWith("data:")
      ? "已导出独立 HTML"
      : "本地浏览器限制，请将示例与 images 文件夹放在同级",
  );
}
document.onclick = async (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const d = b.dataset,
    id = b.id;
  if (handleNew(id, d)) return;
  if (d.page != null) {
    page = +d.page;
    idx = 0;
    init();
    return;
  }
  if (d.group) {
    closed.has(d.group) ? closed.delete(d.group) : closed.add(d.group);
    panel();
    render();
    return;
  }
  if (d.link) return locate(d.link);
  if (d.lang != null) {
    lang = +d.lang;
    code();
    return;
  }
  if (d.sub != null) {
    sub = +d.sub;
    $("#detail").hidden = false;
    $("#fold").classList.remove("collapsed");
    render();
    return;
  }
  if (id === "next") {
    idx = (idx + 1) % list().length;
    init();
    return;
  }
  if (id === "reset" || id === "again") return init();
  if (id === "hint") {
    hint = (hint + 1) % 4;
    return render();
  }
  if (id === "help" || id === "guide") return $("dialog").showModal();
  if (id === "close") return $("dialog").close();
  if (id === "export") {
    try {
      await download();
    } catch {
      toast("请检查图片路径");
    }
    return;
  }
  if (id === "copy") {
    try {
      await navigator.clipboard.writeText(source);
      toast("代码已复制");
    } catch {
      const t = document.createElement("textarea");
      t.value = source;
      document.body.append(t);
      t.select();
      toast(document.execCommand("copy") ? "代码已复制" : "请手动选择代码复制");
      t.remove();
    }
    return;
  }
  if (id === "toggle") {
    if (innerWidth <= 1050) return $("#code").scrollIntoView();
    $("#code").hidden = !$("#code").hidden;
    $("main").classList.toggle("wide", $("#code").hidden);
    return render();
  }
  if (id === "back") return $("#lab").scrollIntoView();
  if (id === "fold") {
    $("#detail").hidden = !$("#detail").hidden;
    $("#fold").setAttribute("aria-expanded", String(!$("#detail").hidden));
    b.classList.toggle("collapsed");
    return render();
  }
  if (id === "fit") {
    full = !full;
    return render();
  }
  if (id === "undo" || id === "redo") {
    let a = id === "undo" ? undo : redo;
    if (a.length) {
      (a === undo ? redo : undo).push({ ...s });
      prior = { ...s };
      s = a.pop();
      refresh();
    }
    return;
  }
  if (id === "tileDemo") {
    save();
    Object.assign(s, {
      img: 3,
      w: 500,
      h: 260,
      repeat: "repeat",
      size: "auto",
      x: 0,
      y: 0,
      unit: "%",
      pad: 0,
      border: 0,
      fixed: false,
      mask: false,
    });
    key = "repeat";
    s.lock = 0;
    sub = 2;
    return refresh();
  }
  if (d.quick) {
    save();
    change(d.quick, +d.val);
    sub = 1;
    return render();
  }
  if (d.shape) {
    save();
    s.lock = 0;
    [s.w, s.h] = d.shape.split("x").map(Number);
    key = "w";
    return refresh();
  }
  if (!Object.keys(d).length) return;
  save();
  if (d.reset) {
    const z = initial();
    if (d.reset === "x y unit") s.remember = undefined;
    for (const k of d.reset.split(" ")) s[k] = z[k];
    key = d.reset.split(" ")[0];
    if (key === "border") key = "clip";
  }
  if (d.img != null) change("img", +d.img);
  if (d.size != null) {
    if (sub !== 3) sub = 0;
    change("size", sizes[d.size]);
    if (isCompare()) s.repeat = "no-repeat";
  }
  if (d.rep != null) {
    change("repeat", reps[d.rep]);
    if (isCompare()) s.repeat = "no-repeat";
    if (!isCompare()) sub = s.repeat === "no-repeat" ? 0 : 2;
  }
  if (d.point != null) {
    Object.assign(s, {
      unit: "%",
      x: (d.point % 3) * 50,
      y: Math.floor(d.point / 3) * 50,
    });
    key = "x";
    sub = 1;
  }
  if (d.device != null) switchDevice(+d.device);
  if (d.ratio != null) matchRatio(...ratios[d.ratio].split(":").map(Number));
  refresh();
};
for (const el of all("#move,.grip")) {
  const k = el.id === "gx" ? "w" : el.id === "gy" ? "h" : "x";
  el.onpointerdown = (e) => {
    if (e.button || drag) return;
    e.preventDefault();
    el.focus({ preventScroll: true });
    el.setPointerCapture(e.pointerId);
    drag = {
      el,
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      prev: { ...s },
      g: geometry(s),
      zoom,
    };
  };
  el.onpointermove = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const { prev, g, zoom: z } = drag,
      dx = (e.clientX - drag.x) / z,
      dy = (e.clientY - drag.y) / z;
    if (!drag.moved && Math.hypot(dx, dy) < 1) return;
    drag.moved = true;
    drag.cx = e.clientX;
    drag.cy = e.clientY;
    drag.snap = "";
    key = k;
    if (k === "x") {
      if (s.repeat === "space" && g.dx + 1e-7 >= g.a && g.dy + 1e-7 >= g.b) {
        toast("space 已固定首尾图块，切换到 no-repeat 再拖动");
        return;
      }
      const move = (v, dist, remain, sz) => {
        if (!dist || (s.repeat === "space" && remain + 1e-7 >= sz)) return v;
        if (s.unit === "px") return cap(n(v + dist), -1000000, 1000000);
        if (!remain) return v;
        const raw = cap(
            n(v + (dist / remain) * 100),
            Math.min(v, 0),
            Math.max(100, v),
          ),
          snap = Math.round(raw / 25) * 25;
        if (
          !e.altKey &&
          snap >= 0 &&
          snap <= 100 &&
          Math.abs(((raw - snap) * remain * z) / 100) <
            Math.min(5, Math.abs(remain * z) * 0.08)
        ) {
          drag.snap = snap === 50 ? "已对齐中心" : snap + "%";
          return snap;
        }
        return raw;
      };
      s.x = move(prev.x, dx, g.dx, g.a);
      s.y = move(prev.y, dy, g.dy, g.b);
      sub = 1;
    } else
      resize(
        k,
        k === "w" ? cap(prev.w + dx, 160, 1440) : cap(prev.h + dy, 120, 1000),
      );
    render();
  };
  el.onlostpointercapture = (e) => {
    if (drag && drag.id === e.pointerId) {
      if (JSON.stringify(drag.prev) !== JSON.stringify(s)) save(drag.prev);
      drag = null;
      render();
    }
  };
  el.onpointercancel = cancel;
  el.ondblclick = () => {
    save();
    key = k;
    if (k === "x") Object.assign(s, { x: 50, y: 50, unit: "%" });
    else resize(k, initial()[k]);
    refresh();
  };
  el.onkeydown = (e) => {
    if (k === "x" && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      el.ondblclick();
      return;
    }
    if (!e.key.startsWith("Arrow")) return;
    e.preventDefault();
    const field =
      k === "x" ? (["ArrowUp", "ArrowDown"].includes(e.key) ? "y" : "x") : k;
    const min = k === "w" ? 160 : k === "h" ? 120 : -1000000,
      max = k === "w" ? 1440 : k === "h" ? 1000 : 1000000;
    save();
    change(
      field,
      cap(
        n(
          s[field] +
            (e.shiftKey ? 10 : 1) *
              (["ArrowUp", "ArrowLeft"].includes(e.key) ? -1 : 1),
        ),
        min,
        max,
      ),
    );
    render();
  };
}
function cancel() {
  if (!drag) return;
  const d = drag;
  drag = null;
  s = d.prev;
  d.el.releasePointerCapture(d.id);
  refresh();
}
document.onkeydown = (e) => {
  if (e.key === "Escape") cancel();
  if (
    !e.target.matches("input,select") &&
    (e.ctrlKey || e.metaKey) &&
    ["z", "y"].includes(e.key.toLowerCase())
  ) {
    e.preventDefault();
    $(e.shiftKey || e.key === "y" ? "#redo" : "#undo").click();
  }
};

// 参考框采用原图归一化坐标，跟随背景缩放、平移。
const seatMode = () => (page === 3 && idx === 4) || (page === 4 && idx === 9);
function chair(g) {
  const l = g.l + 0.744 * g.a,
    t = g.t + 0.326 * g.b,
    r = g.l + 0.974 * g.a,
    b = g.t + 0.606 * g.b;
  const visible = l < s.w - g.c && r > g.c && t < s.h - g.c && b > g.c;
  const inside = l >= g.c && r <= s.w - g.c && t >= g.c && b <= s.h - g.c;
  return {
    l,
    t,
    w: r - l,
    h: b - t,
    inside,
    label: inside ? "主体完整可见" : visible ? "主体部分被裁切" : "主体已移出",
    color: inside ? "#047657" : visible ? "#b8530e" : "#b12747",
  };
}
function metrics(x, g) {
  const { l, t, r, u, a, b, c } = g,
    W = x.w - 2 * c,
    H = x.h - 2 * c;
  const cuts = g.cut.map((v, i) => Math.min(v, i % 2 ? b : a));
  const blank = [l - c, t - c, x.w - c - r, x.h - c - u].map((v, i) =>
    cap(v, 0, i % 2 ? H : W),
  );
  const view = [
    Math.max(0, W - blank[0] - blank[2]),
    Math.max(0, H - blank[1] - blank[3]),
  ];
  return { cuts, blank, view, W, H };
}
const has = (arr) => arr.some((v) => v > 0.001);
function compareTag(x, g) {
  const m = metrics(x, g),
    labels = [];
  if (has(m.cuts)) labels.push('<em class="crop">存在裁切</em>');
  if (has(m.blank)) labels.push('<em class="space">存在留白</em>');
  if (Math.abs(g.a / g.iw - g.b / g.ih) > 0.00001)
    labels.push('<em class="stretch">比例改变</em>');
  return labels.join("") || '<em class="exact">比例吻合</em>';
}
const axisNames = ["水平", "垂直"];
function tileAxis(g, i) {
  const region = i ? g.h : g.w,
    step = i ? g.b : g.a,
    start = i ? g.top : g.left;
  const off = s.repeat === "no-repeat" || s.repeat === (i ? "repeat-x" : "repeat-y"),
    count = Math.floor(region / step + 1e-8);
  const space = s.repeat === "space" && count >= 2;
  const gap = space ? Math.max(0, region - count * step) / (count - 1) : 0;
  let points = [];
  if (off || (s.repeat === "space" && !space)) points = [start];
  else if (space)
    points = Array.from({ length: count }, (_, j) => j * (step + gap));
  else
    for (
      let j = Math.floor(-start / step);
      start + j * step < region - 1e-6;
      j++
    )
      points.push(start + j * step);
  points = points.filter((v) => v + step > 1e-6 && v < region - 1e-6);
  const whole = points.filter(
    (v) => v >= -1e-6 && v + step <= region + 1e-6,
  ).length;
  return {
    points,
    step,
    gap,
    whole,
    region,
    space,
    partial: points.length - whole,
  };
}
function tileText(g) {
  const orig = geometry({ ...s, repeat: "no-repeat" });
  return [0, 1]
    .map((i) => {
      const q = tileAxis(g, i),
        part = q.partial ? " + " + q.partial + " 段局部" : "";
      let why =
        s.repeat === "space"
          ? q.space
            ? `间隙 (${n(q.region)} − ${q.whole} × ${n(q.step)}) ÷ ${q.whole - 1} ≈ ${px(q.gap)}`
            : "不足两张，按定位值放置"
          : s.repeat === "round"
            ? `图块 ${px(i ? orig.b : orig.a)} → ${px(q.step)}`
            : `每块 ${px(q.step)}`;
      return `<div><b>${axisNames[i]} · ${q.whole} 张完整${part}</b>${why}</div>`;
    })
    .join("");
}
function visual(g, level) {
  const layer = $("#overlay"),
    m = metrics(s, g),
    detail = level === 2,
    one = s.repeat === "no-repeat",
    z = zoom;
  layer.replaceChildren();
  const mark = (cls, x, y, w, h, html = "") => {
    const el = document.createElement("div");
    el.className = cls;
    rect(el, x, y, w, h);
    el.innerHTML = html;
    layer.append(el);
    return el;
  };
  const [L, T, R, B] = m.blank;
  $("#blankKey").hidden = frameOnly || !detail || !one || !has(m.blank);
  $("#tileKey").hidden = !detail || one;
  if (detail && one && !frameOnly) {
    if (has(m.blank) && intersects(g, s)) {
      const line = mark("imageOutline", g.l, g.t, g.a, g.b);
      line.style.outline = `${1.6 / z}px dashed #11926a`;
    }

    [
      [g.c, g.c, L, m.H],
      [g.c + L, g.c, m.view[0], T],
      [s.w - g.c - R, g.c, R, m.H],
      [g.c + L, s.h - g.c - B, m.view[0], B],
    ].forEach(([x, y, w, h], i) => {
      if (w < 0.001 || h < 0.001) return;
      const desc = "左上右下"[i] + "留白 " + px(m.blank[i]);
      const label =
        w * z >= 88 && h * z > 32
          ? desc
          : w * z > 43 && h * z > 50
            ? px(m.blank[i])
            : "";
      mark(
        "vacant",
        x,
        y,
        w,
        h,
        label ? `<b style="font-size:${11 / z}px">${label}</b>` : "",
      );
    });
  }
  if (detail && !one) {
    drawTiles(g, mark, z);
    const xs = tileAxis(g, 0),
      ys = tileAxis(g, 1);
    const grid = mark("tiling", g.o, g.o, g.w, g.h);
    if (!xs.points.length || !ys.points.length) return;
    // 用两组边界线表示网格，节点数只随行列数之和增长。
    for (const [a, axis] of [
      [xs, 0],
      [ys, 1],
    ]) {
      for (const pos of a.points) {
        const el = document.createElement("i");
        rect(
          el,
          axis ? 0 : pos,
          axis ? pos : 0,
          axis ? g.w : a.step,
          axis ? a.step : g.h,
        );
        el.style[axis ? "borderBlock" : "borderInline"] =
          `${1 / z}px dashed #6851d8cc`;
        grid.append(el);
      }
    }
  }
  if (
    detail &&
    one &&
    s.unit === "%" &&
    s.x >= 0 &&
    s.x <= 100 &&
    s.y >= 0 &&
    s.y <= 100 &&
    (page === 2 || sub === 1 || drag?.el.id === "move")
  ) {
    const x = g.o + (g.w * s.x) / 100,
      y = g.o + (g.h * s.y) / 100;
    const horizontal = Math.abs(g.dx) >= Math.abs(g.dy);
    const a = horizontal ? g.o : g.o,
      b = horizontal ? g.l : g.t,
      end = horizontal ? x : y;
    const edge = horizontal
      ? cap(y, 28 / z, s.h - 28 / z)
      : cap(x, 37 / z, s.w - 37 / z);
    for (const [start, sign, word] of [
      [a, -1, "定位区"],
      [b, 1, "图片"],
    ]) {
      const length = end - start;
      if (length * z < 6) continue;
      const bar = mark(
        "ruler " + (horizontal ? "hr" : "vr"),
        horizontal ? start : edge + (sign * 10) / z,
        horizontal ? edge + (sign * 10) / z : start,
        horizontal ? length : 0,
        horizontal ? 0 : length,
      );
      bar.style.color = sign < 0 ? "#2159ae" : "#087458";
      if (length * z > 108 && (horizontal ? s.h : s.w) * z > 110)
        bar.innerHTML = `<b style="font-size:${11 / z}px;transform:translate(-50%,-50%) ${horizontal ? "" : "rotate(-90deg)"}">${word} ${px(length)}</b>`;
    }
  }
  if (seatMode() && s.img === 0 && one && intersects(g, s) && level && $("#seeSeat")?.checked) {
    const a = chair(g),
      el = mark("seat", a.l, a.t, a.w, a.h);
    el.style.border = `${2 / z}px dashed white`;
    el.style.boxShadow = "0 0 0 2px " + a.color;
  }
}
function calcRows(g, m) {
  const axis = (i) => {
    const a = m.cuts[i],
      b = m.cuts[i + 2],
      c = m.blank[i],
      d = m.blank[i + 2],
      v = m.view[i];
    const side = i ? ["上", "下"] : ["左", "右"];
    const eq = (u, w, title) =>
      `${side[0]}${title} ${n(u)} + 可见 ${n(v)} + ${side[1]}${title} ${n(w)} ${Math.abs(n(u) + n(v) + n(w) - n(u + v + w)) < 1e-6 ? "=" : "≈"} ${px(u + v + w)}`;
    if (!v) return axisNames[i] + "无交集，图片已移出该轴绘制范围。";
    return (
      [
        a + b > 0.001 ? eq(a, b, "裁") : "",
        c + d > 0.001 ? eq(c, d, "留白") : "",
      ]
        .filter(Boolean)
        .join("<br>") || axisNames[i] + "吻合 · " + px(v)
    );
  };
  return axis(0) + "<br>" + axis(1);
}
function summary(x) {
  if (x.fixed) return "固定背景";
  const g = geometry(x),
    m = metrics(x, g);
  const sum = (arr) => n(arr[0] + arr[2]) + " / " + n(arr[1] + arr[3]);
  return [
    sizeCSS(x) + " · " + x.repeat,
    n((g.a / g.iw) * 100) + "% × " + n((g.b / g.ih) * 100) + "%",
    `${x.w} × ${x.h} → ${n(g.a)} × ${n(g.b)}`,
    `${x.x}${x.unit} ${x.y}${x.unit} · ${px(g.left)}, ${px(g.top)}`,
    x.repeat === "no-repeat" ? sum(m.cuts) + " px" : "平铺",
    x.repeat === "no-repeat" ? sum(m.blank) + " px" : "平铺",
  ];
}
let prior = null,
  sourcePrev = {},
  oldCode = 0;
const conclusions = [
  "no-repeat 只绘制一次。",
  "contain 保留原始比例，让整图放进定位区。",
  "cover 等比覆盖，超出边界的部分被裁切。",
  "居中时两侧剩余空间平分。",
  "100% 对齐的是两者的末端。",
  "auto 让高度随固有比例变化。",
  "固定像素尺寸不随容器缩放。",
  "repeat-x 只向左右复制。",
  "repeat-y 只向上下复制。",
  "向左移图可以让右侧座椅进入手机画面。",
  "clip 只改变绘制边界。",
  "宽屏和窄屏均覆盖，裁切方向可能不同。",
];
const hints = [
  "先观察是否出现多张图。",
  "关注图片的四条边。",
  "检查是否有一边出现留白。",
  "比较两侧的剩余空间。",
  "让右边和下边都贴齐。",
  "想一想哪一边需要随宽度变化。",
  "需要分别指定两边的长度。",
  "只允许左右复制。",
  "只允许上下复制。",
  "观察座椅最右侧是否还在蓝框外。",
  "留意内边距是否仍显示图片。",
  "同时检查尺寸、位置和平铺。",
];
function extra(g) {
  const m = metrics(s, g),
    tile = s.repeat !== "no-repeat",
    tip = $("#tip span"),
    p = $("#detail");
  if (!s.fixed) {
    if (isCompare()) {
      if (Math.abs(g.w / g.h - g.iw / g.ih) < 1e-6 && s.unit === "%")
        tip.textContent =
          "容器和图片比例相同，三种尺寸模式效果一致。切换竖版或横版再比较。";
    } else if (tile) {
      tip.textContent =
        s.repeat === "space"
          ? "space 优先排入完整图块，把剩余空间平均分给中间的间隙。"
          : s.repeat === "round"
            ? "round 先取最接近的整数张数，再按每个方向分别调整图块尺寸。"
            : "虚线标出定位区内的图块边界。试试 space 或 round，比较边缘和间隙。";
    } else if ((key === "origin" || key === "clip") && !s.pad && !s.border)
      tip.textContent =
        "边框和内边距均为 0，三个盒子的边界重合。先增加内边距，再切换属性。";
    else if (key === "size" || key === "img") {
      tip.textContent =
        Math.abs(g.a / g.iw - g.b / g.ih) > 0.00001
          ? "宽高使用不同的缩放比例，图片发生变形。试试 cover 或 contain。"
          : has(m.cuts)
            ? "橙色斜纹标出超出绘制边界的部分。拖动图片，观察两侧裁切量如何变化。"
            : has(m.blank)
              ? "图片没有覆盖整个绘制区。浅蓝色带是图片未覆盖的空间，试着改变定位。"
              : "图片与绘制范围吻合。拖动白色手柄改变容器比例。";
    }
    if (tile && (!tileAxis(g, 0).points.length || !tileAxis(g, 1).points.length))
      tip.textContent = "图块在某一轴上完全移出了定位区。双击容器恢复居中。";
    if (tile && sub === 2)
      p.innerHTML =
        '<div class="tileTable">' +
        tileText(g) +
        "</div><small>按定位区域统计，每轴分别计算 · 实际图块 " +
        px(g.a) +
        " × " +
        px(g.b) +
        "</small>";
    else if (sub === 2)
      p.innerHTML =
        '<div class="math">' +
        calcRows(g, m) +
        "</div><small>单位为 CSS 像素 · 可见部分按绘制边界计算</small>";
    else if (sub === 1 && s.unit === "%" && s.repeat !== "space") {
      const i = Math.abs(g.dx) >= Math.abs(g.dy) ? 0 : 1,
        v = i ? s.y : s.x;
      p.insertAdjacentHTML(
        "beforeend",
        `<div class="pairCalc">${axisNames[i]}对齐点　定位区 ${n(i ? g.h : g.w)} × ${v}% − 图片 ${n(i ? g.b : g.a)} × ${v}% ${Math.abs(n(((n(i ? g.h : g.w) - n(i ? g.b : g.a)) * v) / 100) - n(i ? g.top : g.left)) < 1e-6 ? "=" : "≈"} ${px(i ? g.top : g.left)}</div>`,
      );
    }
    if (sub === 0 && !tile && !isCompare()) {
      const i =
        m.cuts[0] + m.cuts[2] + m.blank[0] + m.blank[2] >
        m.cuts[1] + m.cuts[3] + m.blank[1] + m.blank[3]
          ? 0
          : 1;
      const cut = m.cuts[i] + m.cuts[i + 2] > 0.001,
        arr = cut ? m.cuts : m.blank;
      if (arr[i] + arr[i + 2] > 0.001 && m.view[i] > 0)
        p.querySelector(".formula").innerHTML =
          `<span class="${cut ? "crop" : "space"}">${i ? "上" : "左"}${cut ? "裁" : "留白"} ${n(arr[i])} + 可见 ${n(m.view[i])} + ${i ? "下" : "右"}${cut ? "裁" : "留白"} ${n(arr[i + 2])} ${Math.abs(n(arr[i]) + n(m.view[i]) + n(arr[i + 2]) - n(arr[i] + m.view[i] + arr[i + 2])) < 1e-6 ? "=" : "≈"} ${px(arr[i] + m.view[i] + arr[i + 2])}</span><em>缩放 ${n((g.a / g.iw) * 100)}% × ${n((g.b / g.ih) * 100)}%</em>`;
    }
  }
  if (sub === 1 && s.unit === "px" && !s.fixed && s.repeat !== "space") {
    const line = (axis, d, v) =>
      axis +
      " " +
      (d
        ? `${v} ÷ (${n(d)}) × 100% ≈ ${n((v * 100) / d)}%`
        : v
          ? "剩余 0，不能反算"
          : "剩余 0，任意百分比都对应 0px");
    p.insertAdjacentHTML(
      "beforeend",
      '<div class="pairCalc">' +
        line("X", g.dx, s.x) +
        "　·　" +
        line("Y", g.dy, s.y) +
        "</div>",
    );
  }
  if (sub === 3 && !s.fixed) {
    const a = prior && summary(prior),
      b = summary(s);
    p.innerHTML = !a
      ? "先改变尺寸、定位或平铺，再查看前后对比。"
      : typeof a === "string"
        ? "上一步使用了固定背景，参照物已切换。"
        : '<div class="delta">' +
          ["属性", "修改前", "修改后"].map((k) => "<b>" + k + "</b>").join("") +
          b
            .map(
              (v, i) =>
                `<span>${["尺寸 / 平铺", "缩放 横 / 纵", "容器 → 图片", "定位 · 偏移", "裁切 横 / 纵", "留白 横 / 纵"][i]}</span><span>${a[i]}</span><span class="${a[i] !== v ? "diff" : ""}">${v}</span>`,
            )
            .join("") +
          "</div>";
    if (
      prior?.size === "cover" &&
      s.size === "contain" &&
      !tile &&
      has(m.blank)
    )
      tip.textContent =
        "切换为 contain 后，图片等比放入定位区，剩余空间变成留白。";
  }
  for (const [i, k] of ["x", "y"].entries()) {
    const el = $("#status" + k),
      d = i ? g.dy : g.dx;
    el.textContent = s.fixed
      ? "以视口为准"
      : s.repeat === "space" && d >= (i ? g.b : g.a)
        ? "间隙自动分配"
        : !d && s.unit === "%"
          ? "百分比无位移"
          : d < 0
            ? "图片较大 " + px(-d)
            : d > 0
              ? "剩余 " + px(d)
              : "像素直接偏移";
    el.closest(".axis").classList.toggle(
      "mute",
      !d && s.unit === "%" && !s.fixed,
    );
  }
  all("[data-quick]").forEach((btn) =>
    btn.classList.toggle("on", s[btn.dataset.quick] === +btn.dataset.val),
  );
  const floater = $("#dragInfo");
  floater.hidden = !drag?.moved;
  if (!floater.hidden)
    floater.textContent =
      drag.el.id === "move"
        ? `X ${s.x}${s.unit} · ${px(g.left)}　 Y ${s.y}${s.unit} · ${px(g.top)}`
        : `宽 ${s.w}px　高 ${s.h}px`;
  if (
    !s.fixed &&
    !tile &&
    !isCompare() &&
    +$("#level").value !== 2 &&
    (tip.textContent.includes("橙色斜纹") ||
      tip.textContent.includes("浅蓝色带"))
  )
    tip.textContent = "选择详细解析，可查看裁切和留白标注。";
  if (
    !s.fixed &&
    !tile &&
    !isCompare() &&
    !intersects(g, s)
  )
    tip.textContent = "图片已移出绘制范围。双击容器恢复居中。";
  if (
    !s.fixed &&
    tile &&
    +$("#level").value !== 2 &&
    tip.textContent.startsWith("虚线")
  )
    tip.textContent =
      "选择详细解析可查看图块边界，切换 space 和 round 比较边缘。";
  if (seatMode()) {
    const a = chair(g),
      el = $("#seatState");
    el.textContent =
      s.img !== 0 || tile || s.fixed ? "请用单张露台图" : a.label;
    el.style.color = a.color;
    if (page === 3 && s.img === 0 && !tile && !s.fixed) {
      $("article h3").textContent = "响应式定位 · " + deviceNames[s.device];
      $("article p").textContent =
        "预览使用容器预设。生成的媒体查询按网页视口宽度切换，手动调整的容器宽高仅用于实验。";
      $("article code").textContent =
        "background-position: " + posText(s) + ";";
    }
  }
}

function axis(k, title, min, max) {
  return `<div class="axis">${field(k, title, min, max, 0.01)}<div class="ticks"><small id="status${k}"></small>${s.unit === "%" ? [0, 25, 50, 75, 100].map((v) => `<button data-quick="${k}" data-val="${v}" title="${v}%">${v}</button>`).join("") : ""}</div></div>`;
}
function pinIcon(i) {
  const angle = [-135, -90, -45, 180, 0, 0, 135, 90, 45][i];
  return `<svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65">${i === 4 ? '<circle cx="10" cy="10" r="6.5"/><circle cx="10" cy="10" r="1" fill="currentColor"/>' : `<path transform="rotate(${angle} 10 10)" d="M3 10h14m-6-6 6 6-6 6"/>`}</svg>`;
}
const linkMap = {
  "background-repeat": "repeat",
  "background-image": "img",
  "background-size": "size",
  "background-position": "x",
  "background-origin": "origin",
  "background-clip": "clip",
  "background-color": "bg",
  "background-attachment": "fixed",
  width: "w",
  height: "h",
  padding: "pad",
  border: "border",
};
function locate(name) {
  const k = linkMap[name];
  if (!k) return;
  const part =
    { origin: "clip", fixed: "clip", pad: "clip", border: "clip", h: "w" }[k] ||
    k;
  closed.delete(part);
  key = k === "border" || k === "pad" ? "origin" : k === "h" ? "w" : k;
  refresh();
  const el = $("[data-group=" + part + "]").closest(".group");
  el.scrollIntoView({ block: "nearest" });
  el.classList.add("found");
  setTimeout(() => el.classList.remove("found"), 1200);
}
const legendInfo = [
  "蓝框由 background-origin 决定，是计算背景尺寸和位置的参照。",
  "虚线表示缩放后的完整图片，实际网页只显示绘制范围内的部分。",
  "橙色斜纹在实际页面中不可见，改变定位可重新分配两侧裁切量。",
  "百分比模式下，图片和定位区域的同一比例点重合。px 模式显示图片左上角。",
  "未被图片覆盖的区域会露出背景色或下层内容。",
  "虚线标出定位区内每张图块的边界。",
];
all("#legend span").forEach((el, i) => {
  el.tabIndex = 0;
  el.setAttribute("role", "button");
  const show = () => {
    stage.dataset.light = i;
    $("#legendInfo").textContent = legendInfo[i];
    $("#legendInfo").hidden = false;
  };
  const hide = () => {
    delete stage.dataset.light;
    $("#legendInfo").hidden = true;
  };
  el.onpointerenter = el.onfocus = show;
  el.onclick = () => {
    if (pinned === i) {
      pinned = -1;
      hide();
    } else {
      pinned = i;
      show();
    }
  };
  el.onpointerleave = () => {
    if (pinned !== i) hide();
  };
  el.onblur = () => {
    pinned = -1;
    hide();
  };
  el.onkeydown = (e) => {
    if (e.key === "Escape") {
      pinned = -1;
      hide();
    }
    if (e.key === "Enter") el.click();
  };
});
document.addEventListener("pointerdown", (e) => {
  if (!e.target.closest("#legend span")) {
    pinned = -1;
    delete stage.dataset.light;
    $("#legendInfo").hidden = true;
  }
});

// 三个预设均以实验容器为参照。每次覆盖一个定位快照，避免把新值写进撤销历史。
const devices = [
    [375, 460],
    [768, 416],
    [1280, 480],
  ],
  deviceNames = ["手机", "平板", "桌面"];
const responsive = () => page === 3 && idx === 4;
// 像素模式下单独记住每台设备在零剩余轴上原来的百分比。
const point = (x) => ({
  x: x.x, y: x.y, unit: x.unit,
  remember: x.unit === "px" ? x.remember : undefined,
});
const posText = (x) => x.x + x.unit + " " + x.y + x.unit;
const tidy = (x) => +x.toFixed(6);
function rememberPoint() {
  if (!responsive() || !s.independent) return;
  const copy = (s.points || []).slice();
  copy[s.device] = point(s);
  s.points = copy;
}
function pointFor(i) {
  return (s.independent && s.points?.[i]) || point(s);
}
function switchDevice(i) {
  rememberPoint();
  s.device = i;
  [s.w, s.h] = devices[i];
  s.lock = 0;
  if (responsive()) {
    Object.assign(s, pointFor(i));
    key = "x";
  } else key = "w";
}
function responsiveCSS() {
  return [1, 0]
    .map(
      (i) =>
        `\n@media (max-width: ${i ? 768 : 480}px) {\n  .banner {\n    height: ${devices[i][1]}px;\n    background-position: ${s.mask ? "0 0, " : ""}${posText(pointFor(i))};\n  }\n}`,
    )
    .join("");
}
function convertUnit(v) {
  if (v === s.unit) return;
  if (s.fixed) {
    toast("固定背景参照独立视口，请先关闭固定背景再换算");
    return;
  }
  const g = geometry(s);
  const remains = [g.dx, g.dy];
  if (v === "%" && remains.some((d, i) => d === 0 && s[i ? "y" : "x"] !== 0)) {
    toast("剩余空间为 0，非零像素偏移不能用百分比表示，已保留原值");
    return;
  }
  const desired = ["x", "y"].map((k, i) => {
    const d = remains[i];
    if (v === "px") return tidy((d * s[k]) / 100);
    return d ? tidy((100 * s[k]) / d) : (s.remember?.[k] ?? 50);
  });
  if (v === "px") s.remember = { x: s.x, y: s.y };
  if (v === "%" && remains.includes(0))
    toast("零剩余轴无法唯一反算，沿用上次百分比或居中值");
  [s.x, s.y] = desired;
  s.unit = v;
}
function ratio(w, h) {
  if (!Number.isInteger(w) || !Number.isInteger(h)) return n(w / h) + " : 1";
  const gcd = (a, b) => (b ? gcd(b, a % b) : a),
    d = gcd(w, h);
  return w / d + ":" + h / d;
}
function resize(k, v) {
  if (!s.lock) {
    s[k] = Math.round(v);
    return;
  }
  const q = s.lock;
  const w = cap(
    k === "w" ? v : v * q,
    Math.max(160, 120 * q),
    Math.min(1440, 1000 * q),
  );
  s.w = Math.round(w);
  s.h = Math.round(w / q);
}
function matchRatio(a, b) {
  const f = cap(
    Math.round(s.w / a),
    Math.ceil(Math.max(160 / a, 120 / b)),
    Math.floor(Math.min(1440 / a, 1000 / b)),
  );
  s.w = f * a;
  s.h = f * b;
  if (s.lock) s.lock = a / b;
  key = "w";
}
function handleNew(id, d) {
  if (id === "boxDemo") {
    save();
    Object.assign(s, {
      border: 12,
      pad: 32,
      origin: "padding-box",
      clip: "border-box",
      fixed: false,
      repeat: "no-repeat",
      size: "cover",
      unit: "%",
      x: 50,
      y: 50,
    });
    key = "origin";
    $("#level").value = "2";
  } else if (id === "lock") {
    save();
    s.lock = s.lock ? 0 : s.w / s.h;
    key = "w";
  } else if (id === "native") {
    save();
    let [, , w, h] = photos[s.img];
    matchRatio(...ratio(w, h).split(":").map(Number));
  } else if (id === "frameOnly") {
    frameOnly = !frameOnly;
    full = false;
    board.scrollTop = board.scrollLeft = 0;
  } else if (d.mode != null || id === "plan") {
    if (d.mode != null && s.independent === !!+d.mode) return true;
    save();
    s.independent = id === "plan" || d.mode === "1";
    s.points = devices.map((_, i) =>
      id === "plan" ? { x: [100, 70, 50][i], y: 50, unit: "%" } : point(s),
    );
    if (id === "plan") {
      Object.assign(s, s.points[s.device], {
        size: "cover",
        img: 0,
        repeat: "no-repeat",
        fixed: false,
        origin: "padding-box",
        clip: "border-box",
        border: 0,
        pad: 0,
        lock: 0,
      });
      [s.w, s.h] = devices[s.device];
    }
    key = "x";
  } else return false;
  refresh();
  return true;
}
function ratioNote(g) {
  const sx = g.w / g.iw,
    sy = g.h / g.ih,
    equal = Math.abs(sx - sy) < 1e-7;
  const cover = s.size === "cover",
    along = sx > sy ? "上下" : "左右",
    free = sx > sy ? "左右" : "上下";
  const how = equal
    ? "比例相同，尺寸吻合"
    : cover
      ? along + "方向裁切"
      : free + "方向留白";
  return `图片 ${ratio(g.iw, g.ih)}（${n(g.iw / g.ih)}） · 定位区 ${ratio(g.w, g.h)}（${n(g.w / g.h)}） · ${s.unit === "px" || s.x < 0 || s.x > 100 || s.y < 0 || s.y > 100 || g.c !== g.o ? "居中时" : ""}${how}`;
}
function scaleBars(g) {
  const vals = [g.w / g.iw, g.h / g.ih],
    big = Math.max(...vals),
    small = Math.min(...vals);
  return `<div class="scales">${vals.map((v, i) => `<div class="scaleRow ${(s.size === "cover" ? big : small) === v ? "chosen" : ""}"><span>${i ? "高" : "宽"} ${i ? g.h : g.w} ÷ ${i ? g.ih : g.iw}</span><i><i style="width:${(v * 100) / big}%"></i></i><strong>${n(v * 100)}%</strong></div>`).join("")}<div class="choices"><span class="${s.size === "cover" ? "selected" : ""}">Cover 取大值　${n(big * 100)}%</span><span class="${s.size === "contain" ? "selected" : ""}">Contain 取小值　${n(small * 100)}%</span></div></div>`;
}
function diagnose(g, checks) {
  if (s.img !== initial().img) return "先恢复本题的示例图片，再验证效果。";
  if (s.fixed) return "固定背景以视口为参照，请关闭固定背景。";
  if (idx !== 10 && (s.pad || s.border))
    return "先重置高级分组中的边框和内边距。";
  if ([1, 2, 9, 11].includes(idx) && s.size === "100% 100%")
    return "宽高分别拉伸，容器比例改变时图片会变形。选择等比缩放模式。";
  if (
    [2, 9, 11].includes(idx) &&
    s.size === "cover" &&
    has(metrics(s, g).blank)
  )
    return "尺寸足够，但偏移后露出了空白。双击图片恢复居中，再调整位置。";
  if (checks.some(([name]) => name === "让图片回到画面" || name === "图案需在画面内"))
    return "图片已移出画面。双击容器恢复居中，再检查本题设置。";
  if (checks.some(([name]) => name === "让图片覆盖内容区"))
    return "背景没有覆盖整个内容区。选择 cover，再将图片居中。";
  if (idx === 9)
    return s.w >= s.h
      ? "选择手机竖版尺寸。"
      : s.size !== "cover"
        ? "先选择 cover。"
        : s.unit !== "%"
          ? "请用百分比定位，方便适配不同宽度。"
          : s.repeat !== "no-repeat"
            ? "关闭平铺，检查单张照片。"
            : chair(g).label + "。向左拖动照片，直到右侧座椅完整进入蓝框。";
  const advice = [
    "多余图块来自重复绘制。请关闭平铺，保留一张完整图案。",
    "选择能完整放入图片的尺寸，检查是否平铺或移出边界。",
    "照片要等比铺满，四边都不能露出空白。",
    "让两轴均保留移动空间，观察居中后两侧距离。",
    "对齐的是两者的右边和下边，试试九宫格。",
    "宽度跟随容器，高度按图片比例自动计算。",
    "关闭高度自动，分别输入 240 和 160。",
    "只沿 X 轴重复，至少要放得下两列。",
    "只沿 Y 轴重复，至少要放得下两行。",
    "",
    "先保留内边距，再将绘制范围限制在内容区。",
    "依次检查居中、不平铺和等比铺满三个条件。",
  ];
  return checks.find((a) => !a[1])?.[0] + " 未满足。" + advice[idx];
}
const labels = {
  width: "容器宽度",
  height: "容器高度",
  "background-image": "图片与遮罩",
  "background-size": "背景尺寸",
  "background-position": "背景定位",
  "background-repeat": "平铺方式",
  "background-origin": "定位参照",
  "background-clip": "绘制范围",
  "background-attachment": "滚动行为",
  "background-color": "背景底色",
};
const helpNotes = {
  size: "横幅常用 cover，需保留完整照片时用 contain。铺满并不保证整图可见。",
  x: "保留主体时先检查裁切方向。百分比参照剩余空间，不直接乘图片宽度。",
  repeat: "纹理适合平铺。space 只能排一张时会重新使用定位值。",
  origin: "改变参照时留意边框与内边距是否为零。",
  clip: "绘制边界不决定背景尺寸。",
  bg: "底色位于图片下方，图片完全覆盖时看不到它。",
  img: "装饰性图片可作背景，正文图片应提供替代文本。",
  w: "拖动白色手柄验证比例变化，背景自身不会撑开容器。",
  fixed: "固定背景在移动浏览器上可能呈现不同效果。",
};
let frameOnly = false,
  pinned = -1;
function updateLesson(g) {
  const detail = $("#detail"),
    tip = $("#tip span"),
    clean = $("#level").value === "0",
    isSingle = s.repeat === "no-repeat";
  $("#stage").classList.toggle("clean", clean);
  $("#stage").classList.toggle("only", frameOnly && isSingle && +$("#level").value === 2);
  $("#stage").classList.toggle("moving", !!drag?.moved);
  $("#frameOnly").hidden =
    !isSingle || $("#level").value !== "2" || s.fixed || isCompare() || !intersects(g, s);
  $("#frameOnly").textContent = frameOnly ? "看完整图" : "仅看容器";
  $("#scale").textContent = "画布 " + Math.round(zoom * 100) + "%";
  $("#lock").textContent = s.lock ? "已锁定" : "锁定比例";
  $("#lock").classList.toggle("on", !!s.lock);
  $("#aspect").textContent =
    "容器 " + ratio(s.w, s.h) + " · 图片 " + ratio(g.iw, g.ih);
  for (const k of ["x", "y"]) {
    const d = k === "x" ? g.dx : g.dy,
      value = s[k],
      size = k === "x" ? g.a : g.b;
    const msg = s.fixed
      ? "参照视口"
      : s.repeat === "space" && d + 1e-7 >= size
        ? "由间隙决定"
        : s.unit === "%"
          ? d === 0
            ? "剩余 0 · 无位移"
            : `${n(value)}% → ${px((value * d) / 100)}`
          : d === 0
            ? value
              ? "零空间 · 无法换算"
              : "百分比不唯一"
            : `${n(value)}px → ${n((value * 100) / d)}%`;
    $("#status" + k).textContent = msg;
  }
  if (
    !s.fixed &&
    isSingle &&
    key === "x" &&
    s.unit === "%" &&
    (s.x < 0 || s.x > 100 || s.y < 0 || s.y > 100)
  ) {
    tip.textContent =
      "已保留超出 0%～100% 的输入值。滑块仅覆盖常规范围，紫色对齐点可能在容器外。";
  }
  const info = {
    img: photos[s.img][0],
    size: sizeCSS(s),
    x: posText(s),
    repeat: s.repeat,
    w: s.w + " × " + s.h,
    bg: s.clear ? "透明" : s.bg,
    clip: s.fixed ? "fixed" : s.clip,
  };
  all("[data-group]").forEach((el) => {
    const k = el.dataset.group;
    el.querySelector("small").textContent = closed.has(k)
      ? info[k]
      : el.dataset.en;
    el.classList.toggle(
      "focus",
      k === ({ fixed: "clip", origin: "clip" }[key] || key),
    );
  });
  if (
    !s.fixed &&
    sub === 0 &&
    (s.size === "cover" || s.size === "contain") &&
    isSingle
  ) {
    const old = detail.querySelector(".formula");
    if (old) old.querySelector("em")?.remove();
    detail.querySelector(".facts")?.remove();
    detail.insertAdjacentHTML(
      "afterbegin",
      `<div class="calcHead"><b>实际图片 ${n(g.a)} × ${n(g.b)}px</b><small>${ratioNote(g)}</small></div>` +
        scaleBars(g),
    );
    if (!old?.querySelector(".crop,.space")) old?.remove();
  }
  if (
    sub === 3 &&
    prior &&
    !s.fixed &&
    !prior.fixed &&
    prior.size === s.size &&
    s.size === "cover" &&
    isSingle &&
    prior.repeat === "no-repeat"
  ) {
    const a = geometry(prior),
      where = (z) =>
        Math.abs(z.dx) > 0.001
          ? "左右"
          : Math.abs(z.dy) > 0.001
            ? "上下"
            : "无";
    if (where(a) !== where(g))
      tip.textContent = `容器从 ${prior.w} × ${prior.h} 变为 ${s.w} × ${s.h}，裁切方向从${where(a)}变为${where(g)}。`;
  }
  if (!s.fixed && isSingle && key === "x" && s.unit === "%") {
    const direction =
      !g.dx && !g.dy
        ? "两轴均无移动空间"
        : !g.dx
          ? "↕ 可上下移动"
          : !g.dy
            ? "↔ 可左右移动"
            : "两轴均可移动";
    if (!seatMode()) tip.textContent = direction + "。" + tip.textContent;
  }
  if (
    !s.fixed &&
    isSingle &&
    Math.abs(g.w - g.a) < 0.001 &&
    Math.abs(g.h - g.b) < 0.001 &&
    g.left === 0 &&
    g.top === 0
  )
    tip.textContent =
      "图片与定位区域边界重合。百分比定位没有位移，试着改变容器比例。";
  if (!s.fixed && sub === 0 && isSingle && g.c !== g.o)
    tip.textContent = "尺寸与比例按蓝色定位区域计算，实际裁切按绘制边界计算。";
  if (
    key === "origin" &&
    s.pad > 0 &&
    s.border > 0 &&
    !s.fixed &&
    +$("#level").value === 2
  )
    tip.textContent =
      "蓝框是定位参照，橙色虚线是绘制边界。两者重合时只显示蓝框。切换 origin，再切换 clip 比较。";
  if (responsive()) {
    all("[data-mode]").forEach((el) =>
      el.classList.toggle("on", Number(el.dataset.mode) === +s.independent),
    );
    all("[data-device]").forEach((el) =>
      el.classList.toggle("on", Number(el.dataset.device) === s.device),
    );
    $("#devicePoints").innerHTML = devices
      .map(
        (v, i) =>
          `<button data-device="${i}" class="${i === s.device ? "on" : ""}">${deviceNames[i]} · ${posText(pointFor(i))}</button>`,
      )
      .join("");
    if (!s.fixed)
      tip.textContent =
        (s.independent
          ? "独立定位，每台设备保留自己的位置。"
          : "统一定位，切换设备只改变容器尺寸。") +
        (!g.dx && s.unit === "%"
          ? "当前水平剩余空间为 0，改变水平百分比不会移图。"
          : "观察座椅是否完整可见。");
  }
  if (frameOnly && !s.fixed && isSingle && +$("#level").value === 2 && !isCompare() && !responsive())
    tip.textContent = "仅显示容器内部。点「看完整图」可查看裁切和留白标注。";
  if (!s.fixed && !isCompare() && isSingle && !intersects(g, s))
    tip.textContent = "图片已完全移出绘制范围。双击容器或点九宫格中心恢复居中。";
  $("#useNote").textContent =
    helpNotes[s.fixed ? "fixed" : key] || helpNotes.size;
  if (drag?.moved) {
    const el = $("#dragInfo");
    if (drag.snap) el.textContent += " · " + drag.snap;
    const box = board.getBoundingClientRect();
    el.style.left =
      cap(
        drag.cx - box.x - el.offsetWidth / 2,
        5,
        box.width - el.offsetWidth - 5,
      ) +
      board.scrollLeft +
      "px";
    el.style.top =
      cap(
        drag.cy - box.y > 82 ? drag.cy - box.y - 62 : drag.cy - box.y + 24,
        4,
        box.height - el.offsetHeight - 4,
      ) +
      board.scrollTop +
      "px";
  }
}

function drawTiles(g, mark, z) {
  const xs = tileAxis(g, 0),
    ys = tileAxis(g, 1);
  if (!xs.points.length || !ys.points.length) return;
  const x =
      xs.points.find((v) => v >= 0 && v + g.a <= g.w + 0.001) ?? xs.points[0],
    y = ys.points.find((v) => v >= 0 && v + g.b <= g.h + 0.001) ?? ys.points[0];
  const data = (text) =>
    `<b style="font-size:${11 / z}px;padding:${3 / z}px">${text}</b>`;
  const start = Math.max(0, x),
    end = Math.min(x + g.a, g.w),
    t = Math.max(0, y),
    b = Math.min(y + g.b, g.h);
  const label =
    (end - start) * z > 88 && (b - t) * z > 42
      ? data(
          x < 0 || y < 0 || end - start < g.a - 0.001 || b - t < g.b - 0.001
            ? "局部图块"
            : n(g.a) + " × " + n(g.b),
        )
      : "";
  mark("tileFocus", g.o + start, g.o + t, end - start, b - t, label);
  for (const [i, a] of [xs, ys].entries()) {
    for (const v of a.points) {
      if (v >= -0.001 && v + a.step <= a.region + 0.001) continue;
      const lo = Math.max(v, 0),
        size = Math.min(v + a.step, a.region) - lo;
      mark(
        "partial",
        g.o + (i ? 0 : lo),
        g.o + (i ? lo : 0),
        i ? g.w : size,
        i ? size : g.h,
        size * z > 16 && a.region * z > 120 && a.whole > 0
          ? data(px(size))
          : "",
      );
    }
    if (a.space && a.gap > 0.01 && a.region * z > 200) {
      const mid = a.step + a.gap / 2;
      mark(
        "gapArrow",
        g.o + (i ? g.w * 0.67 : mid),
        g.o + (i ? mid : g.h * 0.73),
        0,
        0,
        data((i ? "↕ " : "↔ ") + px(a.gap)),
      );
    }
  }
}

window.onresize = () => {
  if (innerWidth <= 1050) {
    $("#code").hidden = false;
    $("main").classList.remove("wide");
  }
  render();
};
init();
new ResizeObserver(() => {
  if (!drag) draw(geometry(s));
}).observe(board);
