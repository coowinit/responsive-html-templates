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
const units = {
  px: "CSS 像素。数值固定，画布缩放不会改变计算值。",
  "%": "百分比的参照由属性决定。这里普通块的宽度参考父容器内容宽度，高度通常需要父级有明确高度。",
  em: "设置字号时参考父级字号。用于自身宽度、内边距时参考当前元素计算后的字号。",
  rem: "参考根元素 html 的字号。本实验单独调整预览页面的根字号。",
  vw: "1vw 是视口宽度的 1%。改变父容器不会改变 vw。",
  vh: "1vh 是大视口高度的 1%。在本实验的独立视口内等于高度的 1%。",
  vmin: "视口宽、高中较短一边的 1%。试试切换横屏和竖屏。",
  vmax: "视口宽、高中较长一边的 1%。",
  ch: "当前字体中数字 0 的进宽。60ch 并不表示恰好容纳 60 个汉字。",
  dvh: "动态视口高度的 1%。真实手机上会随浏览器工具栏变化。此处 iframe 内通常与 vh 相同。",
};
const keys = Object.keys(units),
  props = {
    width: "宽度",
    height: "高度",
    "font-size": "字号",
    padding: "内边距",
  };
const cases = [
  [
    "居中内容容器",
    "拉宽视口，观察 max-width 何时接管宽度。",
    "max",
    { v: 90, u: "%", limit: 720 },
  ],
  [
    "自适应产品图片",
    "调整父容器，观察图片高度如何保持 3:2。",
    "image",
    { v: 100, u: "%" },
  ],
  [
    "全屏 Banner",
    "对比 vh 与 dvh，再改变视口高度。",
    "banner",
    { v: 100, u: "dvh", prop: "height" },
  ],
  ["流式标题", "拖动视口宽度，寻找字号不再变化的两端。", "func", {}],
  [
    "自适应按钮",
    "改变元素字号，观察按钮四周留白。",
    "button",
    { prop: "padding", v: 1, u: "em" },
  ],
  [
    "文章阅读宽度",
    "用 ch 控制行长，窄屏时由可用宽度限制。",
    "article",
    { v: 38, u: "ch" },
  ],
  [
    "固定侧栏与正文",
    "从可用宽度扣除侧栏宽度，观察剩余空间。",
    "side",
    { fn: "calc", sub: 160 },
  ],
  [
    "响应式产品卡片",
    "用 min() 同时限制百分比宽度和 rem 上限。",
    "card",
    { fn: "min", v: 90, u: "%", limit: 24 },
  ],
];
const tasks = [
  [
    "固定宽度",
    "设置宽度为 300px。",
    "basic",
    { u: "px", v: 180 },
    "宽度不随父级变化。",
    "width: 300px;",
  ],
  [
    "父容器的一半",
    "让目标宽度始终占父容器的 50%。",
    "basic",
    { u: "px", v: 300 },
    "检查目标宽度与父级宽度的比值是否为一半。",
    "width: 50%;",
  ],
  [
    "视口的一半",
    "让宽度始终等于视口宽度的一半。",
    "basic",
    { v: 40 },
    "选择参考视口宽度的单位。",
    "width: 50vw;",
  ],
  [
    "视口高度",
    "将目标高度设为视口高度的 80%。",
    "basic",
    { v: 50, prop: "height" },
    "每 1vh 相当于视口高度的百分之一。",
    "height: 80vh;",
  ],
  [
    "根字号的两倍",
    "用 rem 让字号为根字号的两倍，根字号 16px 时得到 32px。",
    "basic",
    { prop: "font-size", v: 32, u: "px" },
    "先看根字号，再用 32 ÷ 16。",
    "font-size: 2rem;",
  ],
  [
    "相对父级字号",
    "用 em 让目标字号为父级字号的 1.5 倍。",
    "basic",
    { prop: "font-size", v: 1, u: "rem", pf: 20 },
    "font-size 上的 em 取父级计算字号。",
    "font-size: 1.5em;",
  ],
  [
    "按钮留白",
    "用 em 设置按钮四边内边距，各等于自身字号。",
    "button",
    { v: 16, u: "px", prop: "padding" },
    "调整按钮字号，观察留白是否同步变化。",
    "padding: 1em;",
  ],
  [
    "限制内容宽度",
    "设置宽度 100%，最大宽度 720px。",
    "max",
    { v: 90, limit: 560 },
    "先占满可用空间，再加一个上限。",
    "width: 100%; max-width: 720px;",
  ],
  [
    "修复百分比高度",
    "让父容器高度明确为 300px，目标高度为其 50%。",
    "basic",
    { prop: "height", auto: true, ph: 240 },
    "关闭父级自动高度，再调整父级高度。",
    ".parent { height: 300px; } .target { height: 50%; }",
  ],
  [
    "预留侧栏",
    "用 calc() 从 100% 中减去固定侧栏 160px。",
    "side",
    { fn: "calc", sub: 96 },
    "正文和侧栏宽度相加应为 100%。",
    "width: calc(100% - 160px);",
  ],
  [
    "限制卡片宽度",
    "取可用宽度的 90% 和 24rem 中较小的值。",
    "card",
    { fn: "min", v: 80, limit: 20 },
    "min() 会选更小的候选值。",
    "width: min(90%, 24rem);",
  ],
  [
    "流式字号",
    "用 clamp() 设置首选 3vw，最小 16px，最大 36px。",
    "func",
    { low: 12, rate: 2, high: 40 },
    "从小到大拖动视口，检查下限、流动区间和上限。",
    "font-size: clamp(16px, 3vw, 36px);",
  ],
];
let page = 0,
  index = 0,
  mode = 0,
  s,
  last,
  undo = [],
  redo = [],
  code = 0,
  tab = 0,
  hint = 0,
  full = false,
  editing = null,
  drag = null,
  source = "",
  output = "",
  timer,
  scale = 1;
const completed = new Set(),
  folds = new Set(),
  list = () => (page === 3 ? cases : tasks),
  kind = () =>
    page === 0
      ? ["basic", "nest"][mode]
      : page === 1
        ? "compare"
        : page === 2
          ? "func"
          : list()[index][2];
const defaults = () => ({
  keep: true,
  w: 800,
  h: 480,
  p: 600,
  ph: 288,
  root: 16,
  pf: 20,
  font: 16,
  u: "%",
  v: 50,
  prop: "width",
  auto: false,
  advanced: false,
  factor: 1.5,
  mult: 1.5,
  child: "em",
  pad: 1,
  fn: "clamp",
  low: 16,
  rate: 3,
  high: 36,
  sub: 160,
  limit: 480,
  ...(page >= 3
    ? list()[index][3]
    : kind() === "compare"
      ? { w: 1000, h: 560 }
      : kind() === "nest"
        ? { pf: 16 }
        : {}),
});
const n = (x) => Number(x.toFixed(2)),
  px = (x) => n(x) + "px",
  clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function tabs(key, val) {
  for (const el of all("[data-" + key + "]")) {
    let on = el.dataset[key] == val;
    el.classList.toggle("on", on);
    el.setAttribute("aria-pressed", on);
  }
}
function note(msg) {
  $("#toast").textContent = msg;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#toast").textContent = ""), 2100);
}
const specs = {
  w: ["视口宽度", "width", 320, 1600],
  h: ["视口高度", "height", 260, 1000],
  p: ["父容器宽度", "width", 100, 1400],
  ph: ["父容器高度", "height", 50, 900],
  root: ["根元素字号", "html", 10, 32],
  pf: ["父级字号", "parent", 10, 48],
  font: ["元素字号", "target", 10, 48],
  v: ["设置值", "", 0, 1600, 0.01],
  mult: ["子级字号", "", 0.25, 3, 0.05],
  factor: ["父级字号", "em", 0.5, 2, 0.05],
  pad: ["内边距", "em", 0, 2, 0.1],
  sub: ["扣除宽度", "px", 40, 280],
  low: ["最小值", "px", 8, 28],
  high: ["最大值", "px", 28, 80],
  rate: ["首选值", "vw", 0.5, 8, 0.1],
  limit: ["宽度上限", "px", 100, 1200],
};
function field(k) {
  let [name, unit, min, max, step = 1] = specs[k];
  if (k === "v") {
    unit = s.u;
    max = { px: 1400, "%": 150, rem: 64, em: 64, ch: 100 }[unit] || 120;
    if (["font-size", "padding"].includes(s.prop))
      max = { px: 120, "%": 150, em: 6, rem: 6, ch: 12 }[unit] || 12;
    if (kind() === "basic") max = Math.max(max, Math.ceil(s.v));
    if (kind() === "card") max = 100;
  }
  if (k === "limit" && kind() === "card") {
    min = 8;
    max = 60;
    unit = "rem";
  }
  if (k === "mult") unit = s.child;
  if (k === "v") step = "any";
  let attrs =
    ' data-k="' +
    k +
    '" min="' +
    min +
    '" max="' +
    max +
    '" step="' +
    step +
    '" value="' +
    s[k] +
    '"';
  return (
    '<div class="pair"><label for="n' +
    k +
    '">' +
    name +
    "</label><small>" +
    (unit || "px") +
    '</small></div><div class="row"><input aria-label="' +
    name +
    '滑块" type="range"' +
    attrs +
    '><input id="n' +
    k +
    '" type="number"' +
    attrs +
    "></div>"
  );
}
function group(id, name, en, body, fields) {
  return (
    '<section class="group"><div class="sub"><button class="label ' +
    (folds.has(id) ? "closed" : "") +
    '" data-fold="' +
    id +
    '" aria-expanded="' +
    !folds.has(id) +
    '">' +
    icon("down") +
    name +
    " <small>" +
    en +
    '</small></button><button title="重置' +
    name +
    '" data-reset="' +
    fields +
    '">' +
    icon("reset") +
    "</button></div><div " +
    (folds.has(id) ? "hidden" : "") +
    ">" +
    body +
    "</div></section>"
  );
}
function buttons(key, items, style = "seg") {
  return (
    '<div class="' +
    style +
    '">' +
    Object.entries(items)
      .map(
        ([k, v]) => "<button data-" + key + '="' + k + '">' + v + "</button>",
      )
      .join("") +
    "</div>"
  );
}
function panel() {
  let k = kind(),
    html = page === 0 ? buttons("mode", ["基础单位", "EM / REM 嵌套"]) : "";
  if (["basic", "button", "max", "image", "article", "banner"].includes(k)) {
    let choices =
      k === "banner"
        ? ["vh", "dvh"]
        : k === "basic" && !s.advanced
          ? keys.slice(0, 6)
          : k === "button"
            ? ["px", "em", "rem"]
            : k === "article"
              ? ["ch", "px", "rem"]
              : k === "basic"
                ? keys
                : ["%", "px", "vw"];
    html += group(
      "value",
      "目标元素",
      "Target",
      (k === "basic"
        ? '<select id="prop" aria-label="目标属性">' +
          Object.entries(props)
            .map(
              ([key, v]) =>
                '<option value="' + key + '">' + v + " · " + key + "</option>",
            )
            .join("") +
          "</select>"
        : "") +
        buttons(
          "unit",
          Object.fromEntries(choices.map((u) => [u, u])),
          "pills",
        ) +
        (k === "basic"
          ? '<label><input type="checkbox" id="advanced">显示进阶单位</label>'
          : "") +
        field("v") +
        (k === "max" ? field("limit") : "") +
        '<div id="brief" class="note"></div>',
      "prop u v advanced limit keep",
    );
  }
  if (k === "nest")
    html += group(
      "nest",
      "嵌套字号",
      "Font size",
      field("factor") +
        buttons("child", { em: "em", rem: "rem" }) +
        field("mult") +
        field("pad"),
      "factor child mult pad",
    );
  if (k === "compare")
    html += group(
      "comp",
      "对比设置",
      "Compare",
      '<div class="note">四条起始宽度均为 300px。每次只改变一个参照物，观察哪条发生变化。</div>',
      "w h p root",
    );
  if (["func", "side", "card"].includes(k)) {
    let controls =
      s.fn === "clamp"
        ? ["low", "rate", "high"]
        : s.fn === "calc"
          ? ["sub"]
          : k === "card"
            ? ["v", "limit"]
            : ["v", "limit"];
    html += group(
      "func",
      "尺寸函数",
      "Function",
      (k === "func"
        ? buttons("fn", {
            calc: "calc",
            min: "min",
            max: "max",
            clamp: "clamp",
          })
        : "") +
        controls.map(field).join("") +
        '<div class="note" id="brief"></div>',
      "fn low rate high v limit sub",
    );
  }
  if (["basic", "image", "compare", "nest"].includes(k))
    html += group(
      "parent",
      "父容器",
      "Parent",
      field("p") +
        (k === "basic"
          ? '<label><input type="checkbox" id="auto">高度自动 · auto</label>' +
            field("ph")
          : ""),
      "p ph auto",
    );
  if (["basic", "button", "article", "nest", "card", "compare"].includes(k))
    html += group(
      "fonts",
      "字体参照",
      "Font",
      field("root") +
        (k === "basic" ? field("pf") : "") +
        (["basic", "button", "article"].includes(k) && s.prop !== "font-size"
          ? field("font")
          : ""),
      "root pf font",
    );
  html += group("view", "实验视口", "Viewport", field("w") + field("h"), "w h");
  if (page === 0 && k === "basic")
    html += group(
      "percent",
      "快捷实验 · 百分比",
      "%",
      buttons("preset", props, "mini"),
      "prop u v p ph auto pf",
    );
  $("#controls").innerHTML = html;
  if (page === 0 && k === "basic") {
    $("#prop").insertAdjacentHTML(
      "afterend",
      buttons("keep", ["保持实际尺寸", "载入示例值"], "seg switcher"),
    );
    tabs("keep", s.keep ? 0 : 1);
    shortcuts();
  }
  for (const el of all("[data-unit]")) {
    const u = el.dataset.unit;
    el.title = units[u];
    el.innerHTML =
      "<b>" + u + "</b><small>" + unitNames[keys.indexOf(u)] + "</small>";
  }
  for (const el of all(".pair label")) el.title = "双击恢复默认值";
  if (k === "compare")
    $("#controls .note").insertAdjacentHTML(
      "afterend",
      buttons(
        "trial",
        { p: "改变父宽", root: "改变根字号", w: "改变视口", equal: "恢复等宽" },
        "mini",
      ),
    );
  if (k === "func" && s.fn === "clamp")
    $("#brief").insertAdjacentHTML(
      "afterend",
      buttons("zone", ["最小区间", "流动区间", "最大区间"]),
    );

  for (const key of ["prop", "advanced", "auto"]) {
    let el = $("#" + key);
    if (el) el[key === "prop" ? "value" : "checked"] = s[key];
  }
  for (const key of ["mode", "unit", "child", "fn"])
    tabs(key, key === "mode" ? mode : key === "unit" ? s.u : s[key]);
}
function lesson() {
  $("#lesson").hidden = page < 3;
  if (page < 3) {
    $("#lesson").innerHTML = "";
    return;
  }
  $("#lesson").innerHTML =
    '<div><select aria-label="选择内容" id="pick">' +
    list()
      .map(
        (a, i) =>
          '<option value="' +
          i +
          '">' +
          (i + 1) +
          " / " +
          list().length +
          "　" +
          a[0] +
          (page === 4 && completed.has(i) ? " ✓" : "") +
          "</option>",
      )
      .join("") +
    '</select><button id="next">下一个 →</button>' +
    (page === 4
      ? '<button id="hint">提示</button><button id="again">重练</button>'
      : "") +
    "</div><p>" +
    list()[index][1] +
    '</p><p id="feedback" role="status"></p>';
  $("#pick").value = index;
}
function reset() {
  clearTimeout(timer);
  $("#toast").textContent = "";
  $("#source").scrollTop = 0;
  $("#preview").contentWindow.scrollTo(0, 0);
  s = defaults();
  last = null;
  editing = drag = null;
  undo = [];
  redo = [];
  tab = code = hint = 0;
  full = false;
  folds.clear();
  $("#detail").hidden = false;
  $("#fold").classList.remove("closed");
  lesson();
  panel();
  render();
  $("aside").scrollTop = $("#lab").scrollTop = 0;
}
function save() {
  last = { ...s };
  snapshots.set(last, measured);
  undo.push(last);
  if (undo.length > 80) undo.shift();
  redo = [];
}
function rewind(a, b) {
  if (!a.length) return;
  last = { ...s };
  snapshots.set(last, measured);
  b.push(last);
  s = a.pop();
  panel();
  render();
}
// 画布、校验视口和导出页面使用同一份 CSS 和 HTML。
// 单文件预览版在这里注入图片。分目录项目使用相对路径，直接替换 WebP 即可。
const embedded = {};
function withImages(code) {
  return code.replace(
    /images\/[a-z]+-01\.webp/g,
    (path) => embedded[path] || path,
  );
}
const files = ["decking-01", "cladding-01", "fencing-01"].map(
  (v) => "images/" + v + ".webp",
);
function build(x) {
  const k = kind(),
    val = x.v + x.u,
    root = "html { font-size: " + x.root + "px; }",
    size = x.prop;
  let core = "",
    style = "",
    inner = '<div class="target">尺寸实验</div>',
    width = x.p + "px";
  const rule = (name, css) =>
    name + " {\n  " + css.split("; ").join(";\n  ") + ";\n}";
  if (k === "basic") {
    core =
      "/* 根元素与父容器 */\n" +
      root +
      "\n" +
      rule(
        ".parent",
        "width: " +
          width +
          "; height: " +
          (x.auto ? "auto" : x.ph + "px") +
          "; font-size: " +
          x.pf +
          "px",
      ) +
      "\n\n/* 目标属性 */\n" +
      rule(
        ".target",
        (size === "font-size" ? "" : "font-size: " + x.font + "px; ") +
          size +
          ": " +
          val,
      );
    inner =
      '<div class="target">' +
      (size === "width" || size === "height"
        ? "<b>" + val + "</b><span>" + size + "</span>"
        : "Aa · 文字") +
      "</div>";
    style =
      ".stage {padding: 58px 0;} .parent {display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr);place-items:center;background:#f0f6ff;border-radius:12px;} .target {display:grid;place-content:center;text-align:center;background:#5545e7;color:white;border-radius:10px;box-shadow:0 7px 16px #4739cf26;white-space:nowrap;" +
      (size === "width"
        ? "height:104px;"
        : size === "height"
          ? "width:150px;"
          : "width:max-content;") +
      "} .target b{font-size:1.7em;line-height:1.3}.target span{opacity:.88;font-family:monospace}";
    if (x.auto) style += " .parent {display:block} .target{margin-inline:auto}";
  } else if (k === "compare") {
    const values = ["300px", "50%", "18.75rem", "30vw"];
    core =
      root +
      "\n" +
      rule(".parent", "width: " + width) +
      "\n" +
      values.map((v, i) => rule(".bar" + i, "width: " + v)).join("\n");
    inner = values
      .map((v, i) => '<div class="target bar' + i + '">' + v + "</div>")
      .join("\n");
    style =
      ".parent{padding-block:24px;display:grid;grid-template-columns:100%;gap:16px;background:#eef5ff;border-radius:10px}.target{display:flex;align-items:center;justify-content:center;height:60px;color:white;font:bold 18px monospace;border-radius:0 8px 8px 0;background:#5646df}.bar1{background:#2675cf}.bar2{background:#078778}.bar3{background:#c55c14}";
  } else if (k === "nest") {
    core =
      root +
      "\n" +
      rule(".parent", "width: " + width + "; font-size: " + x.factor + "em") +
      "\n" +
      rule(
        ".target",
        "font-size: " + x.mult + x.child + "; padding: " + x.pad + "em",
      );
    inner = '父元素 · Parent<div class="target">子元素 · Child</div>';
    style =
      ".parent{background:#edf5ff;text-align:center;padding-block:20px;color:#2167b6;border-radius:10px}.target{background:#5747df;color:white;border-radius:8px;width:max-content;margin:16px auto 0}";
  } else if (k === "image") {
    core =
      rule(".parent", "width: " + width + "; max-width: 100%") +
      "\n" +
      rule(".target", "width: " + val + "; height: auto");
    inner =
      '<img class="target" src="' +
      files[1] +
      '" alt="木纹外墙板" width="1536" height="1024">';
    style = ".target{display:block;border-radius:10px}";
  } else if (k === "banner") {
    core = rule(".target", "height: " + val);
    inner =
      '<section class="target"><h2>自然延伸的空间</h2>OUTDOOR LIVING</section>';
    style =
      '.parent{width:100%}.target{display:grid;place-content:center;text-align:center;color:#fff;background:linear-gradient(#16241e55,#16241e55),url("' +
      files[0] +
      '") center/cover}.target h2{font-size:clamp(26px,5vw,60px);margin:0}';
  } else if (k === "button") {
    core =
      root +
      "\n" +
      rule(".target", "font-size: " + x.font + "px; padding: " + val);
    inner = '<button class="target">查看产品 →</button>';
    style =
      ".target{font-family:inherit;font-weight:bold;color:white;background:#176254;border:none;border-radius:8px}.parent{text-align:center}";
  } else if (k === "article") {
    core =
      root +
      "\n" +
      rule(
        ".target",
        "font-size: " + x.font + "px; width: " + val + "; max-width: 100%",
      );
    inner =
      '<article class="target"><h2>庭院里的光影</h2>清晨的阳光落在露台上，木纹随着光线逐渐清晰。沿着栅栏种下的草木，在墙面投下细小的影子。<p>Light moves across the garden, tracing the grain of the deck and the edges of every leaf.</p></article>';
    style =
      ".parent{width:100%}.target{margin:auto;line-height:1.9;color:#26483f;overflow-wrap:anywhere}.target h2{margin:0}";
  } else if (k === "max") {
    core = rule(
      ".target",
      "width: " + val + "; max-width: " + x.limit + "px; margin-inline: auto",
    );
    inner =
      '<section class="target"><h2>探索户外空间</h2>宽度随视口改变，内容始终居中。</section>';
    style =
      ".parent{width:100%}.target{background:#e1f2ec;color:#195946;padding-block:50px;text-align:center;border-radius:12px}";
  } else if (k === "card") {
    core =
      root +
      "\n" +
      rule(".target", "width: min(" + x.v + "%, " + x.limit + "rem)");
    inner =
      '<article class="target"><img src="' +
      files[2] +
      '" alt="庭院栅栏" width="1536" height="1024"><h2>庭院栅栏</h2><p>在开放与私密之间，留一分自然。</p></article>';
    style =
      ".parent{width:100%}.target{margin:auto;border-radius:14px;overflow:hidden;box-shadow:0 6px 28px #203b3822;color:#1c5347;padding-bottom:20px}.target img{width:100%;height:auto;display:block}.target h2,.target p{margin:14px 20px 0}";
  } else if (k === "side") {
    core =
      rule(".parent", "display: flex; width: 100%") +
      "\n" +
      rule("aside", "width: " + x.sub + "px") +
      "\n" +
      rule(".target", "width: calc(100% - " + x.sub + "px)");
    inner = '<aside>侧栏</aside><section class="target">正文区域</section>';
    style =
      "aside,.target{height:240px;display:grid;place-content:center;min-width:0}aside{background:#164d45;color:white}.target{background:#e2f2ef;color:#164d45}";
  } else {
    const title = x.fn === "clamp",
      expr = title
        ? "clamp(" + x.low + "px, " + x.rate + "vw, " + x.high + "px)"
        : x.fn === "calc"
          ? "calc(100% - " + x.sub + "px)"
          : x.fn + "(" + x.v + "%, " + x.limit + "px)";
    core = rule(".target", (title ? "font-size: " : "width: ") + expr);
    inner = title
      ? '<h2 class="target">让文字随视口呼吸</h2>'
      : '<div class="target">' + x.fn + "()</div>";
    style =
      ".parent{width:100%;text-align:center;" +
      (title ? "padding-block:100px;background:#f5f6ff;" : "") +
      "}.target{margin:auto;color:#4a3dd0;" +
      (title
        ? ""
        : "background:#eeecff;font:bold 24px/140px monospace;border-radius:12px;") +
      "}";
  }
  const css =
    core +
    "\n\n/* 示例外观 */\n* { box-sizing: border-box; }\nbody { margin: 0; color:#19263e; font-family:Arial,sans-serif; line-height:1.5; }\n.stage { min-height:100vh; display:grid; grid-template-columns:100%; align-items:center; justify-items:safe center; }\n" +
    style.replaceAll("}", "}\n");
  const html =
    '<main class="stage">\n  <div class="parent">\n    ' +
    inner.replaceAll("\n", "\n    ") +
    "\n  </div>\n</main>";
  return { core, css, html };
}
const assist = `html{scrollbar-width:none}::-webkit-scrollbar{display:none}.guide .parent{outline:2px dashed #3482d6;outline-offset:1px}.guide .target{outline:1.5px solid #7965f3;outline-offset:2px}.guide .stage{box-shadow:inset 0 0 0 1.5px #edb570}.marker{position:absolute;pointer-events:none;z-index:2;background:#246fbe;color:white;padding:3px 10px;border-radius:5px;font:600 var(--tag,14px)/1.35 Arial,sans-serif;white-space:nowrap}.measure{position:absolute;border-top:1.5px solid #5a48dc;text-align:center;color:#5140c7;font:bold var(--tag,15px)/1.65 monospace;white-space:nowrap;pointer-events:none}.measure:before,.measure:after{content:"";position:absolute;top:-5px;height:9px;border-left:2px solid #5a48dc}.measure:before{left:0}.measure:after{right:0}.grip{position:absolute;z-index:5;width:16px;height:40px;touch-action:none;cursor:ew-resize;border:2px solid #2673ca;color:#2673ca;background:white;border-radius:5px;display:grid;place-items:center;font:12px monospace;user-select:none}`;
function draw(frame, x, b, live) {
  frame.width = x.w;
  frame.height = x.h;
  const d = frame.contentDocument;
  if (!d.querySelector("#css")) {
    d.open();
    d.write(
      '<!doctype html><html lang="zh-CN"><head><style id="css"></style><style>' +
        assist +
        '</style></head><body><div id="content"></div><div id="overlay"></div><div class="grip" title="拖动蓝色手柄调整父容器宽度">Ⅱ</div></body></html>',
    );
    d.close();
    if (live) {
      d.addEventListener("keydown", cancelDrag);
      const v = d.createElement("div");
      v.id = "vertical";
      v.title = "拖动调整父容器高度";
      v.textContent = "=";
      v.className = "grip";
      d.body.append(v);
      v.onpointerdown = (e) => begin(e, "ph", v);
      v.onpointermove = move;
      v.onlostpointercapture = end;
      let g = d.querySelector(".grip");
      g.onpointerdown = (e) => begin(e, "p", g);
      handle(v, "ph");
      handle(g, "p");
      g.onpointermove = move;
      g.onlostpointercapture = end;
    }
  }
  const q = (t) => d.querySelector(t),
    r = (t) => q(t).getBoundingClientRect();
  if (frame.markup !== b.html) {
    q("#content").innerHTML = withImages(b.html);
    frame.markup = b.html;
  }
  if (frame.scene !== page + "-" + mode + "-" + index) {
    frame.contentWindow.scrollTo(0, 0);
    frame.scene = page + "-" + mode + "-" + index;
  }
  q("#css").textContent = withImages(b.css);
  const show = live && $("#guides").checked;
  d.body.classList.toggle("guide", show);
  const p = r(".parent"),
    t = r(".target"),
    st = d.defaultView.getComputedStyle(q(".target"));
  const m = {
    p: p.width,
    ph: p.height,
    w: t.width,
    h: t.height,
    font: parseFloat(st.fontSize),
    pad: parseFloat(st.paddingLeft),
    bars: [...d.querySelectorAll(".target")].map(
      (el) => el.getBoundingClientRect().width,
    ),
  };
  const overlay = q("#overlay"),
    g = q(".grip");
  g.style.display = "none";
  if (live) {
    const k = kind(),
      sx = frame.contentWindow.scrollX,
      sy = frame.contentWindow.scrollY;
    const tag = (a, b, text, color) =>
      '<div class="marker" style="left:' +
      Math.max(0, a + sx) +
      "px;top:" +
      Math.max(0, b + sy) +
      "px;background:" +
      color +
      '">' +
      text +
      "</div>";
    let marks = "";
    if (show) {
      if (["basic", "nest", "image", "compare"].includes(k)) {
        marks += tag(
          p.x + sx < 0 ? -sx : p.x,
          p.y - 34,
          "父容器　" + px(m.p) + (k === "basic" ? " × " + px(m.ph) : ""),
          "#256fc2",
        );
        g.style.cssText =
          "display:grid;left:" +
          Math.max(0, p.right + sx - 9) +
          "px;top:" +
          (p.top + sy + p.height / 2 - 20) +
          "px";
      }
      if (k === "func" && x.fn === "clamp") {
        const state =
          x.low === x.high
            ? "固定"
            : (x.w * x.rate) / 100 < x.low
              ? "下限"
              : (x.w * x.rate) / 100 > x.high
                ? "上限"
                : "流动";
        marks += tag(
          (x.w - 154) / 2,
          t.top - 64,
          "Aa　" + px(m.font) + "　·　" + state,
          "#5645de",
        );
        marks += tag(
          (x.w - 220) / 2,
          t.bottom + 30,
          "clamp(" + x.low + "px, " + x.rate + "vw, " + x.high + "px)",
          "#364764",
        );
      }
      if (k === "compare")
        [...d.querySelectorAll(".target")].forEach((el) => {
          let a = el.getBoundingClientRect();
          marks += tag(a.right + 10, a.y + 16, px(a.width), "#334766");
        });
      else if (k === "basic" && x.prop === "height")
        marks += tag(
          t.right + 12,
          t.top + t.height / 2 - 12,
          px(m.h),
          "#5545dc",
        );
      else if (["basic", "nest", "image", "max", "side", "card"].includes(k)) {
        const label =
          k === "nest" || x.prop === "font-size"
            ? "字号 " + px(m.font)
            : x.prop === "padding"
              ? "内边距 " + px(m.pad)
              : px(m.w);
        marks +=
          '<div class="measure" style="left:' +
          (t.left + sx) +
          "px;top:" +
          (t.bottom + sy + (k === "image" ? 10 : 19)) +
          "px;width:" +
          t.width +
          'px">' +
          label +
          "</div>";
      }
    }
    overlay.innerHTML = marks;
    decorate(d, x, m, p, t, show, sx, sy);
  }
  return m;
}
function formula(x, m) {
  let k = kind(),
    ref,
    base,
    value,
    calc,
    why,
    title,
    tip,
    actual = m.w;
  if (k === "basic" || k === "button" || k === "image") {
    const f = x.prop === "font-size",
      h = x.prop === "height",
      pad = x.prop === "padding";
    actual = f ? m.font : h ? m.h : pad ? m.pad : m.w;
    ref = {
      px: "CSS 像素",
      "%": f ? "父级字号" : h ? "父容器高度" : "父容器宽度",
      em: f ? "父级字号" : "元素字号",
      rem: "根元素字号",
      vw: "视口宽度",
      vh: "视口高度",
      dvh: "动态视口高度",
      vmin: "视口短边",
      vmax: "视口长边",
      ch: "字符 0 进宽",
    }[x.u];
    base = basis(x, x.u, m);
    value =
      (base * x.v) /
      (x.u.startsWith("v") || ["dvh", "%"].includes(x.u) ? 100 : 1);
    calc =
      x.u === "px"
        ? px(x.v)
        : n(base) +
          " × " +
          x.v +
          (!["em", "rem", "ch"].includes(x.u) ? "%" : "") +
          " = " +
          px(value);
    if (h && x.auto && x.u === "%") {
      calc = "父级高度不确定 → auto";
      ref = "父级高度 auto";
      base = null;
      value = undefined;
    }
    title = x.prop + ": " + x.v + x.u;
    why = units[x.u];
    tip =
      k === "image"
        ? "图片高度随宽度等比变化，原图比例 3:2。"
        : x.u === "%" && pad
          ? "百分比内边距以包含块宽度为基准，包含上下两侧。"
          : x.u === "%" && h && x.auto
            ? "当前父级高度由内容撑开。关闭自动高度再比较。"
            : x.u === "%"
              ? "拖动蓝色手柄调整父容器宽度，再对比改变视口的效果。"
              : "改变" + ref + "，观察右侧代码和实测尺寸。";
    if (x.u === "px")
      tip = "试着改变父容器和视口宽度，检查固定像素尺寸是否改变。";
    if (x.u === "%" && f)
      why = "字号百分比参考父元素计算后的字号。100% 与父级字号相同。";
    if (x.u === "%" && f)
      tip = "修改父级字号，观察目标文字的大小。字号百分比参考父级计算字号。";
    if (x.u === "%" && pad)
      why = "本例中，四个方向的百分比内边距都按包含块的宽度计算。";
    if (x.u === "ch") why += " 字体改变时，数字 0 的进宽也可能改变。";
    if (x.u === "ch") tip = "本例通过测量同一字体下 100ch 的长度来估算 1ch。";
    if (h && x.u === "%")
      why =
        "在本例的普通流中，明确的父容器高度是百分比高度的计算依据。若父级依赖内容确定高度，百分比高度按 auto 处理。";
    if (h && x.u === "%" && !x.auto)
      tip = "改变父容器高度，再勾选高度自动，观察百分比高度的变化。";
    if (k === "button")
      tip =
        x.u === "em"
          ? "增大元素字号，观察四边内边距是否同步改变。"
          : "增大元素字号，再对比 em 留白的变化。";
    if (k === "image" && x.p > x.w)
      tip =
        "父级设置 " +
        px(x.p) +
        "，受 max-width: 100% 限制，实际宽度为 " +
        px(m.p) +
        "。";
    if (k === "image") why += " height: auto 让图片根据固有比例确定高度。";
  } else if (k === "compare") {
    return {
      title: "相同宽度，不同参照",
      why: "px 固定，% 跟随父容器，rem 跟随根字号，vw 跟随视口。初始等宽仅代表此时的计算结果相同。",
      tip: "试着只改变一个参照物。蓝色手柄调整父级，白色手柄调整视口。",
      rows: ["300px", "50%", "18.75rem", "30vw"].map((a, i) => [
        a,
        px(m.bars[i]),
      ]),
      calc:
        "父宽 " +
        x.p +
        " × 50%　·　根字号 " +
        x.root +
        " × 18.75　·　视口 " +
        x.w +
        " × 30%",
      ref: "独立参照",
    };
  } else if (k === "nest") {
    base = x.root * x.factor;
    value = (x.child === "em" ? base : x.root) * x.mult;
    actual = m.font;
    ref = x.child === "em" ? "父级字号" : "根字号";
    title = "em 与 rem";
    calc =
      n(x.child === "em" ? base : x.root) + " × " + x.mult + " = " + px(value);
    why = units.em + " rem 始终参考根字号。";
    tip =
      "父级 " +
      x.root +
      " × " +
      x.factor +
      " = " +
      px(base) +
      "　·　子级内边距 " +
      n(m.font) +
      " × " +
      x.pad +
      " = " +
      px(m.pad);
    base = x.child === "em" ? base : x.root;
  } else if (k === "banner") {
    ref = "视口高度";
    base = x.h;
    value = (base * x.v) / 100;
    actual = m.h;
    calc = base + " × " + x.v + "% = " + px(value);
    title = x.v + x.u;
    why = units[x.u];
  } else if (k === "max") {
    base = m.p;
    ref = "宽度上限";
    let target =
      x.v * (x.u === "px" ? 1 : x.u === "vw" ? x.w / 100 : base / 100);
    value = Math.min(target, x.limit);
    calc = "min(" + n(target) + ", " + x.limit + ")";
    base = x.limit;
    title = "max-width";
    why =
      "当 width 超过上限时，max-width 会限制元素宽度。此处 min-width 没有额外限制。";
  } else if (k === "article") {
    ref = "可用宽度";
    base = m.p;
    title = "阅读行长 · " + x.u;
    why = units[x.u];
    const size = x.v * basis(x, x.u, m);
    value = Math.min(base, size);
    calc = x.v + x.u + " ≈ " + px(size) + "，上限 " + px(base);
  } else if (x.fn === "clamp") {
    actual = m.font;
    let pref = (x.w * x.rate) / 100;
    value = clamp(pref, x.low, x.high);
    ref =
      pref < x.low ? "最小值生效" : pref > x.high ? "最大值生效" : "首选值生效";
    if (x.low === x.high) ref = "上下限相同";
    base = value;
    title = "clamp() · 流式字号";
    calc = x.w + " × " + x.rate + "% = " + px(pref);
    why = "首选值随视口变化，低于下限时取最小值，超过上限时取最大值。";
    tip =
      "拖动视口，查看流动区间。两处转折约在 " +
      n((x.low * 100) / x.rate) +
      "px 和 " +
      n((x.high * 100) / x.rate) +
      "px。";
  } else {
    base = m.p;
    ref = "包含块宽度";
    title = x.fn + "()";
    let a = (base * x.v) / 100,
      b = x.limit * (k === "card" ? x.root : 1);
    if (x.fn === "calc") {
      value = base - x.sub;
      calc = base + " − " + x.sub + " = " + px(value);
      why = "calc() 可以混合单位。加减号两侧要保留空格。";
    } else {
      value = Math[x.fn](a, b);
      calc = x.fn + "(" + n(a) + ", " + n(b) + ")";
      why =
        x.fn === "min"
          ? "min() 取较小值，可以用来限制最大宽度。"
          : "max() 取较大值，可能让元素超出容器。";
    }
  }
  return {
    title,
    why,
    calc,
    ref,
    tip: tip || why,
    rows: [
      [
        "当前参照",
        ref + (base == null || ref === "CSS 像素" ? "" : " · " + px(base)),
      ],
      ["计算过程", calc],
      [
        "浏览器实测",
        px(actual) +
          (value !== undefined && Math.abs(value - actual) < 0.08 ? " ✓" : ""),
      ],
    ],
  };
}
function grade() {
  const y = {
    ...s,
    w: s.w === 375 ? 1280 : 375,
    h: 640,
    p: 360,
    root: 20,
    pf: 24,
    font: 24,
    ph: 400,
  };
  const near = (a, b) => Math.abs(a - b) < 0.08;
  function test(x, m) {
    let unit = (u) => x.u === u;
    return [
      () => x.prop === "width" && unit("px") && near(m.w, 300),
      () => x.prop === "width" && unit("%") && near(m.w, x.p / 2),
      () => x.prop === "width" && unit("vw") && near(m.w, x.w / 2),
      () => x.prop === "height" && unit("vh") && near(m.h, x.h * 0.8),
      () => x.prop === "font-size" && unit("rem") && near(m.font, x.root * 2),
      () => x.prop === "font-size" && unit("em") && near(m.font, x.pf * 1.5),
      () => unit("em") && near(m.pad, m.font),
      () =>
        unit("%") &&
        x.v === 100 &&
        x.limit === 720 &&
        near(m.w, Math.min(x.w, 720)),
      () =>
        !x.auto &&
        x.prop === "height" &&
        unit("%") &&
        x.v === 50 &&
        near(m.h, x.ph / 2),
      () => x.sub === 160 && near(m.w, x.w - 160),
      () =>
        x.limit === 24 &&
        x.v === 90 &&
        near(m.w, Math.min(x.w * 0.9, 24 * x.root)),
      () =>
        x.fn === "clamp" &&
        x.low === 16 &&
        x.rate === 3 &&
        x.high === 36 &&
        near(m.font, clamp(x.w * 0.03, 16, 36)),
    ][index]();
  }
  const results = [
    s,
    y,
    { ...y, w: 1440, h: 720, ph: 500, p: 720, pf: 18, root: 14, font: 20 },
  ].map((x, i) => {
    const m = i ? draw($("#probe"), x, build(x), false) : measured;
    return { x, m, pass: test(x, m) };
  });
  const checks = results.map((v) => v.pass);
  renderChecks(results);
  const ok = checks.every(Boolean) && validRule();
  const goal = [
    "width",
    "width",
    "width",
    "height",
    "font-size",
    "font-size",
    "padding",
    "width",
    "height",
    "width",
    "width",
    "font-size",
  ][index];
  const required = ["px", "%", "vw", "vh", "rem", "em", "em", "%", "%"][index];
  const guide =
    required && s.prop !== goal
      ? "请先选择 " + goal + " 属性。"
      : required && s.u !== required
        ? "当前使用 " + s.u + "，目标单位为 " + required + "。"
        : index === 8 && (s.auto || s.ph !== 300)
          ? "关闭高度自动，设父级高度为 300px。"
          : index === 11 && s.fn !== "clamp"
            ? "选择 clamp() 函数。"
            : "单位或函数已选，继续检查数值和参照物。";

  if (ok && !editing && !drag) completed.add(index);
  $("#progress").textContent = completed.size + "/12";
  $("#feedback").className = ok ? "ok" : "";
  $("#feedback").textContent = ok
    ? editing || drag
      ? "已对准，请松开或确认数值。"
      : "✓ 已通过当前场景和两组变化测试。" +
        (completed.size === 12 ? "全部完成！" : "")
    : hint === 1
      ? [
          "观察目标宽度，缩小父容器。",
          "观察父容器宽度与目标宽度的比例。",
          "拖动白色手柄改变视口宽度。",
          "拖动视口底部，留意总高度。",
          "调整根字号，观察目标字号。",
          "调整父级字号，观察目标字号。",
          "调整按钮字号，观察留白。",
          "切换手机和桌面，留意宽度上限。",
          "先检查父容器是否有明确高度。",
          "留意侧栏占用的固定空间。",
          "留意视口宽度和根字号。",
          "拖动视口，寻找字号停止变化的位置。",
        ][index]
      : hint === 2
        ? hints2[index]
        : hint === 3
          ? tasks[index][5]
          : (required && (s.prop !== goal || s.u !== required)) ||
              (index === 8 && (s.auto || s.ph !== 300)) ||
              (index === 11 && s.fn !== "clamp")
            ? guide
            : tasks[index][4];
  if (
    !ok &&
    !hint &&
    $("#checks .checkgrid div:first-child.same") &&
    $("#checks .miss")
  )
    $("#feedback").textContent =
      "当前实测符合目标，但更换环境后不再匹配。" + tasks[index][4];
  if (
    !ok &&
    !hint &&
    $("#checks .checkgrid div:first-child.same") &&
    index === 1 &&
    s.u === "px"
  )
    $("#feedback").textContent =
      "当前宽度碰巧相等。换一个父容器宽度，再看固定值能否保持比例。";
  if (!ok && !hint && !$("#checks .miss")) {
    if (required && (s.prop !== goal || s.u !== required))
      $("#feedback").textContent = guide;
    else if (index === 8 && (s.auto || s.ph !== 300))
      $("#feedback").textContent = guide;
    else if (!validRule())
      $("#feedback").textContent =
        "三组实测都在允许误差内，但设置值未精确匹配。请核对题目要求的数值。";
  }
  $("#hint").textContent = ["提示", "计算思路", "参考代码", "收起"][hint];
  $("#hint").hidden = ok;
  $("#again").hidden = !ok;
  $("#pick").selectedOptions[0].textContent =
    index +
    1 +
    " / 12　" +
    tasks[index][0] +
    (completed.has(index) ? " ✓" : "");
}
function esc(t) {
  return t
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
let measured, info;
function details() {
  $("#fold").setAttribute("aria-expanded", !$("#detail").hidden);
  tabs("tab", tab);
  let text = info.rows
    .map(([a, b]) => "<div><small>" + a + "</small><b>" + b + "</b></div>")
    .join("");
  let diff = last
    ? Object.keys(s)
        .filter((k) => last[k] !== s[k])
        .map(
          (k) =>
            (specs[k]?.[0] ||
              {
                u: "单位",
                prop: "属性",
                fn: "函数",
                auto: "自动高度",
                child: "子级单位",
                keep: "保持尺寸",
                advanced: "进阶单位",
              }[k] ||
              k) +
            "　" +
            last[k] +
            " → " +
            s[k],
        )
        .join("<br>")
    : "";
  if (tab === 0 && ["basic", "compare", "nest"].includes(kind()))
    return explain();
  if (tab === 1 && last && snapshots.has(last)) diff += difference();
  $("#detail").innerHTML =
    tab === 1
      ? diff || "拖动或修改任意参数，查看最近一次变化。"
      : tab === 2
        ? "<b>" + info.title + "</b><p>" + info.why + "</p>"
        : '<div class="facts" style="' +
          (kind() === "compare" ? "grid-template-columns:repeat(4,1fr)" : "") +
          '">' +
          text +
          "</div><p>" +
          (kind() === "compare"
            ? info.calc
            : kind() === "func" && s.fn === "clamp"
              ? curve()
              : info.title +
                "　·　" +
                (measured.w > measured.p + 0.1
                  ? "目标超出父级宽度，可在画布内滚动查看。"
                  : "数值按 CSS 像素显示，画布缩放不参与计算。")) +
          "</p>";
}
function curve() {
  const xs = [
    320,
    clamp((100 * s.low) / s.rate, 320, 1600),
    clamp((100 * s.high) / s.rate, 320, 1600),
    1600,
  ];
  const x = (w) => 40 + (w - 320) / 4,
    y = (w) => 42 - (clamp((w * s.rate) / 100, s.low, s.high) * 36) / s.high;
  const line = ["#5272af", "#5849dc", "#098567"]
    .map(
      (c, i) =>
        `<path stroke="${c}" stroke-width="3" d="M${x(xs[i])} ${y(xs[i])} L${x(xs[i + 1])} ${y(xs[i + 1])}"/>`,
    )
    .join("");
  return `<svg role="img" aria-label="视口宽度 320 至 1600 像素时的字号曲线" width="100%" height="44" viewBox="0 0 400 46"><path stroke="#ccd4e8" d="M40 42H360"/>${line}${xs
    .slice(1, 3)
    .filter((w) => w > 320 && w < 1600)
    .map(
      (w) =>
        `<path stroke="#8892ad" stroke-dasharray="2 2" d="M${x(w)} 4V43"/><circle cx="${x(w)}" cy="${y(w)}" r="3" fill="#fff" stroke="#5247dc"><title>${px(w)}</title></circle>`,
    )
    .join(
      "",
    )}<circle r="4" fill="#ef8338" cx="${x(s.w)}" cy="${y(s.w)}"/><g fill="#66758c" font-size="11"><text x="6" y="41">320</text><text x="367" y="41">1600</text></g></svg>`;
}
function resize() {
  $("#toggle").title = innerWidth <= 1050 ? "前往实时代码" : "显示或隐藏代码";
  const board = $("#board"),
    available =
      board.clientWidth - parseFloat(getComputedStyle(board).paddingInline) * 2;
  let height =
    innerWidth > 1050
      ? Math.max(
          188,
          innerHeight -
            422 -
            (page === 4 ? 158 : page === 3 ? 100 : 0) -
            (kind() === "func" && s.fn === "clamp" ? 30 : 0),
        )
      : 500;
  scale = full
    ? 1
    : Math.min(
        1,
        Math.max(180, available) / s.w,
        Math.max(Math.min(270, available) / s.w, height / s.h),
      );
  const space = $("#space");
  space.style.width = s.w * scale + "px";
  space.style.height = s.h * scale + "px";
  $("#preview").style.transform = "scale(" + scale + ")";
  $("#window").style.width = s.w * scale + "px";
  $("#window").classList.toggle("tiny", s.w * scale < 300);
  $("#ratio").textContent = Math.round(scale * 100) + "%";
  $("#dims").textContent = s.w + " × " + s.h + " px";
  $("#zoom").lastChild.textContent = full ? "原大" : "适应";
  board.classList.toggle("full", full);
  const doc = $("#preview").contentDocument;
  doc.documentElement.style.setProperty(
    "--tag",
    Math.min(23, Math.max(14, 11.5 / scale)) + "px",
  );
  for (const el of doc.querySelectorAll(".marker")) {
    const left = parseFloat(el.style.left);
    if (Number.isFinite(left))
      el.style.left =
        Math.max(0, Math.min(left, s.w - el.offsetWidth - 3)) + "px";
  }
}
function render() {
  for (const btn of all("[data-device]")) {
    btn.classList.toggle("on", btn.dataset.device === s.w + "," + s.h);
  }
  $("#toggle").setAttribute("aria-expanded", !$("#code").hidden);
  $("#fold").setAttribute("aria-expanded", !$("#detail").hidden);
  tabs("page", page);
  tabs("code", code);
  $("#undo").disabled = !undo.length;
  $("#redo").disabled = !redo.length;
  for (const el of all("[data-k]")) {
    if (el !== editing) el.value = s[el.dataset.k];
    el.disabled = el.dataset.k === "ph" && s.auto;
  }
  const b = build(s);
  measured = draw($("#preview"), s, b, true);
  info = formula(s, measured);
  if ($("#brief"))
    $("#brief").textContent = info.ref + "　·　" + info.rows.at(-1)[1];
  $("#tip span").textContent = info.tip;
  $("#explain h3").textContent = info.title;
  $("#explain p").textContent = info.why;
  $("#comments").disabled = code === 2;
  source = [b.core, b.css, b.html][code];
  if (!$("#comments").checked && code !== 2)
    source = source.replace(/\/\*.*?\*\/\n/g, "");
  $("#source").innerHTML = source
    .split("\n")
    .map((t, i) => {
      const str = esc(t),
        c = t.startsWith("/*")
          ? "comment"
          : /^  (width|height|padding|font-size|max-width):/.test(t)
            ? "hot"
            : "";
      return (
        '<span class="line ' +
        c +
        '" data-n="' +
        String(i + 1).padStart(2, "0") +
        '"><span>' +
        str.replace(/^  ([\w-]+): (.*);$/, "  <b>$1</b>: <em>$2</em>;") +
        "</span></span>"
      );
    })
    .join("");
  output =
    '<!doctype html>\n<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CSS Units Lab · 尺寸示例</title><style>\n' +
    b.css +
    "\n</style></head><body>\n" +
    b.html +
    "\n</body></html>";
  output = withImages(output);
  if (page === 4) grade();
  details();
  updateTeaching();
  resize();
  enhance();
  trackCode();
  if (files.some((path) => b.css.includes(path) || b.html.includes(path)))
    $("#explain p").textContent += " 复制时请保留 images/ 目录。";
}
function begin(e, k, el) {
  if (e.button !== 0 || drag) return;
  e.preventDefault();
  el.setPointerCapture(e.pointerId);
  drag = {
    el,
    id: e.pointerId,
    prev: last,
    history: [...undo],
    future: redo,
    before: { ...s },
    k,
    x: e.clientX,
    y: e.clientY,
    v: kind() === "image" && k === "p" ? measured.p : s[k],
    scale,
    moved: false,
  };
}
function move(e) {
  if (!drag) return;
  const { k, x, y, v, scale } = drag;
  let delta =
    k === "ph"
      ? (e.clientY - y) * (v + 116 < s.h ? 2 : 1)
      : k === "p"
        ? (e.clientX - x) * (v < s.w ? 2 : 1)
        : k === "w"
          ? (2 * (e.clientX - x)) / scale
          : (e.clientY - y) / scale;
  if (!drag.moved) {
    if (Math.abs(delta) < 1) return;
    save();
    drag.moved = true;
  }
  const raw = Math.round(v + delta),
    snap = [
      100, 200, 300, 320, 360, 375, 400, 480, 600, 720, 768, 800, 960, 1024,
      1200, 1280, 1440,
    ].find((n) => Math.abs(n - raw) <= 3);
  s[k] = clamp(e.shiftKey ? raw : (snap ?? raw), specs[k][2], specs[k][3]);
  render();
}
function end() {
  if (!drag) return;
  drag = null;
  render();
}
for (const [id, k] of [
  ["resizeX", "w"],
  ["resizeY", "h"],
]) {
  const el = $("#" + id);
  handle(el, k);
  el.onpointerdown = (e) => begin(e, k, el);
  el.onpointermove = move;
  el.onlostpointercapture = end;
  el.onkeydown = (e) => {
    if (!e.key.startsWith("Arrow")) return;
    e.preventDefault();
    save();
    s[k] = clamp(
      s[k] +
        (["ArrowLeft", "ArrowUp"].includes(e.key) ? -1 : 1) *
          (e.shiftKey ? 10 : 1),
      specs[k][2],
      specs[k][3],
    );
    render();
  };
}
function setUnit(u) {
  s.u = u;
  const text = ["font-size", "padding"].includes(s.prop);
  s.v = text
    ? ({ px: 24, "%": 100, em: 1.5, rem: 1.5, ch: 2 }[u] ?? 3)
    : ({ px: 300, "%": 50, em: 15, rem: 18.75, ch: 32 }[u] ?? 50);
}
function finish() {
  if (!editing) return;
  if (
    editing.type === "number" &&
    (editing.value === "" || +editing.value !== s[editing.dataset.k])
  )
    note("数值已按输入范围调整");
  editing = null;
  render();
}
$("#controls").addEventListener("input", (e) => {
  const el = e.target,
    k = el.dataset.k;
  if (!k) return;
  if (editing !== el) {
    save();
    editing = el;
  }
  if (el.value === "") return;
  s[k] = precise(clamp(+el.value, +el.min, +el.max));
  if (el.type === "range" && k === "v")
    s[k] = clamp(
      precise(Math.round(s[k] / tick(false)) * tick(false)),
      +el.min,
      +el.max,
    );
  if (+el.step === 1) s[k] = Math.round(s[k]);
  else if (el.step !== "any")
    s[k] = precise(Math.round(s[k] / Number(el.step)) * Number(el.step));
  render();
});
$("#controls").addEventListener("focusout", finish);
$("#controls").onchange = (e) => {
  let el = e.target;
  if (el.dataset.k) return finish();
  if (
    el.id === "advanced" &&
    !el.checked &&
    keys.indexOf(s.u) >= 6 &&
    page === 0 &&
    s.keep
  ) {
    convert("px", false);
    el.checked = s.advanced;
    return;
  }
  save();
  if (el.id === "prop") {
    s.prop = el.value;
    setUnit(s.u);
    revealRef();
  } else {
    s[el.id] = el.checked;
    if (el.id === "advanced" && !el.checked && keys.indexOf(s.u) >= 6) {
      setUnit("px");
    }
  }
  panel();
  render();
};
$("#lesson").onchange = (e) => {
  index = +e.target.value;
  reset();
};
$("#ruler").onchange = $("#guides").onchange = $("#comments").onchange = render;
$("#devices").innerHTML = [
  [375, 667, "手机"],
  [768, 600, "平板"],
  [1280, 720, "桌面"],
]
  .map(
    ([w, h, name]) =>
      '<button data-device="' +
      w +
      "," +
      h +
      '" title="' +
      w +
      " × " +
      h +
      '">' +
      name +
      "</button>",
  )
  .join("");
$("#units").innerHTML = keys
  .map(
    (u) =>
      '<button data-jump="' + u + '"><b>' + u + "</b>" + units[u] + "</button>",
  )
  .join("");
document.onclick = async (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const d = b.dataset,
    id = b.id;
  if (d.page !== undefined) {
    if (page === +d.page) return;
    page = +d.page;
    index = mode = 0;
    return reset();
  }
  if (d.mode !== undefined) {
    if (mode === +d.mode) return;
    mode = +d.mode;
    return reset();
  }
  if (d.jump) {
    $("dialog").close();
    page = mode = index = 0;
    reset();
    s.advanced = keys.indexOf(d.jump) >= 6;
    setUnit(d.jump);
    panel();
    return render();
  }
  if (d.fold) {
    folds.has(d.fold) ? folds.delete(d.fold) : folds.add(d.fold);
    panel();
    return render();
  }
  if (d.code !== undefined) {
    code = +d.code;
    $("#source").scrollTop = 0;
    return render();
  }
  if (d.tab !== undefined) {
    tab = +d.tab;
    $("#detail").hidden = false;
    $("#fold").classList.remove("closed");
    return details();
  }
  switch (id) {
    case "backLab":
      $("#lab").scrollIntoView({ block: "start" });
      return;
    case "help":
    case "sheet":
      return $("dialog").showModal();
    case "close":
      return $("dialog").close();
    case "reset":
    case "again":
      return reset();
    case "undo":
      return rewind(undo, redo);
    case "redo":
      return rewind(redo, undo);
    case "zoom":
      full = !full;
      return resize();
    case "toggle":
      if (innerWidth <= 1050) {
        $("#code").hidden = false;
        $("main").classList.remove("wide");
        b.setAttribute("aria-expanded", "true");
        $("#code").scrollIntoView({ block: "start" });
        return;
      }
      $("#code").hidden = !$("#code").hidden;
      $("main").classList.toggle("wide", $("#code").hidden);
      b.setAttribute("aria-expanded", !$("#code").hidden);
      return resize();
    case "fold":
      $("#detail").hidden = !$("#detail").hidden;
      b.classList.toggle("closed", $("#detail").hidden);
      b.setAttribute("aria-expanded", !$("#detail").hidden);
      return resize();
    case "hint":
      hint = (hint + 1) % 4;
      return grade();
    case "next":
      index = (index + 1) % list().length;
      return reset();
    case "copy": {
      try {
        await navigator.clipboard.writeText(source);
      } catch {
        let a = document.createElement("textarea");
        document.body.append(a);
        a.value = source;
        a.select();
        let ok = false;
        try {
          ok = document.execCommand("copy");
        } catch {
        } finally {
          a.remove();
        }
        if (!ok) return note("请手动选中代码复制");
      }
      return note("已复制" + ["核心 CSS", "完整 CSS", "HTML"][code]);
    }
    case "export": {
      let a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([output], { type: "text/html" }));
      a.download = "units-demo.html";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 3000);
      return note(
        output.includes("images/")
          ? "请将导出文件放在 images 文件夹旁"
          : "已导出 HTML",
      );
    }
  }
  if (id) return;
  if (d.keep !== undefined && s.keep === (d.keep === "0")) return;
  if (d.keep !== undefined) {
    save();
    s.keep = d.keep === "0";
    panel();
    return render();
  }
  if (d.quick !== undefined) {
    if (s.v !== +d.quick) {
      save();
      s.v = +d.quick;
      render();
    }
    return;
  }
  if ((d.fn && d.fn === s.fn) || (d.child && d.child === s.child)) return;
  if (d.unit && s.u === d.unit) return;
  if (d.unit && page === 0 && s.keep) return convert(d.unit);
  save();
  if (d.preset) {
    Object.assign(s, {
      prop: d.preset,
      u: "%",
      v: { width: 50, height: 50, padding: 10, "font-size": 150 }[d.preset],
      auto: d.preset === "height",
      ph: 300,
      p: 600,
      pf: 20,
      font: 16,
    });
    revealRef();
    folds.delete("parent");
    folds.delete("value");
    $("aside").scrollTop = 0;
  }
  if (d.trial) {
    if (d.trial === "equal") s = defaults();
    else {
      const k = d.trial,
        target = { p: 400, w: 800, root: 20 }[k];
      s[k] = s[k] === target ? defaults()[k] : target;
    }
  }
  if (d.zone !== undefined) s.w = zones()[+d.zone];

  if (d.reset) {
    const init = defaults();
    for (const key of d.reset.split(" ")) s[key] = init[key];
    if (keys.indexOf(s.u) >= 6) s.advanced = true;
  }
  if (d.device) [s.w, s.h] = d.device.split(",").map(Number);
  if (d.unit && d.unit !== s.u) {
    setUnit(d.unit);
    revealRef();
    note("已载入 " + s.v + s.u + " 示例，可继续调整数值");
  }
  if (d.fn && s.fn !== d.fn) {
    s.fn = d.fn;
  }
  if (d.child) s.child = d.child;
  panel();
  render();
};
document.onkeydown = (e) => {
  if (e.target.matches("input,select") || $("dialog").open) return;
  if ((e.metaKey || e.ctrlKey) && ["z", "y"].includes(e.key.toLowerCase())) {
    e.preventDefault();
    $(e.shiftKey || e.key.toLowerCase() === "y" ? "#redo" : "#undo").click();
  }
};
// 保留数值精度。展示用的 px() 只负责格式化，不参与下一次换算。
const snapshots = new WeakMap();
const precise = (v) => +v.toFixed(8);
const unitNames = [
  "固定像素",
  "百分比",
  "相对字号",
  "根字号",
  "视口宽度",
  "视口高度",
  "视口短边",
  "视口长边",
  "字符进宽",
  "动态高度",
];
const colors = {
  p: "#226fbe",
  ph: "#226fbe",
  w: "#b9530f",
  h: "#b9530f",
  pf: "#007d91",
  font: "#007d91",
  root: "#087d5d",
  px: "#55637b",
};
function reference(x) {
  const f = x.prop === "font-size";
  return {
    "%": f ? "pf" : x.prop === "height" ? "ph" : "p",
    em: f ? "pf" : "font",
    rem: "root",
    px: "px",
    vw: "w",
    vh: "h",
    dvh: "h",
    vmin: x.w <= x.h ? "w" : "h",
    vmax: x.w >= x.h ? "w" : "h",
    ch: f ? "pf" : "font",
  }[x.u];
}
function basis(x, u, m) {
  const f = x.prop === "font-size";
  if (u === "ch") {
    const d = $("#preview").contentDocument,
      el = d.querySelector(f ? ".parent" : ".target"),
      meter = d.createElement("i");
    meter.style.cssText =
      "position:absolute;visibility:hidden;width:100ch;font:" +
      d.defaultView.getComputedStyle(el).font;
    d.body.append(meter);
    const result = meter.getBoundingClientRect().width / 100;
    meter.remove();
    return result;
  }
  return {
    px: 1,
    "%": f ? x.pf : x.prop === "height" ? m.ph : m.p,
    em: f ? x.pf : x.font,
    rem: x.root,
    vw: x.w,
    vh: x.h,
    dvh: x.h,
    vmin: Math.min(x.w, x.h),
    vmax: Math.max(x.w, x.h),
  }[u];
}
function actual(m, prop = s.prop) {
  return m[
    { width: "w", height: "h", "font-size": "font", padding: "pad" }[prop]
  ];
}
function convert(u, advanced = s.advanced) {
  if (s.u === u) return;
  if (s.auto && s.prop === "height" && u === "%")
    return note("父级高度为 auto，先设置明确高度才能换算为 %。");
  const base = basis(s, u, measured),
    amount = actual(measured);
  const value = precise(
    (amount * (["em", "rem", "ch", "px"].includes(u) ? 1 : 100)) / base,
  );
  if (!base || !Number.isFinite(value) || value > 10000)
    return note("参照值为零或换算超出上限，请先调整参照。");
  const trial = { ...s, u, advanced, v: value },
    m = draw($("#probe"), trial, build(trial), false);
  if (Math.abs(actual(m) - amount) > 0.08)
    return note("浏览器无法保持此尺寸，已保留原单位。");
  save();
  exchanges.set(last, { u, v: value, base, amount });
  s = trial;
  revealRef();
  panel();
  render();
}
function tick(shift) {
  if (["em", "rem"].includes(s.u)) return shift ? 0.5 : 0.1;
  if (["vw", "vh", "vmin", "vmax", "dvh"].includes(s.u)) return shift ? 5 : 0.5;
  return shift ? (s.u === "px" ? 10 : 5) : 1;
}
function cancelDrag(e) {
  if (!drag || e.key !== "Escape") return;
  const d = drag;
  drag = null;
  s = d.before;
  undo = d.history;
  redo = d.future;
  last = d.prev;
  if (d.el.hasPointerCapture(d.id)) d.el.releasePointerCapture(d.id);
  render();
}
document.addEventListener("keydown", cancelDrag);
$("#controls").addEventListener("keydown", (e) => {
  const el = e.target,
    k = el.dataset.k;
  if (!k) return;
  if (e.key === "Enter") {
    el.blur();
    return;
  }
  if (
    !["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"].includes(e.key) ||
    (el.type === "number" && ["ArrowLeft", "ArrowRight"].includes(e.key))
  )
    return;
  e.preventDefault();
  finish();
  save();
  const delta =
    k === "v" ? tick(e.shiftKey) : Number(el.step) * (e.shiftKey ? 10 : 1);
  s[k] = precise(
    clamp(
      s[k] + delta * (["ArrowUp", "ArrowRight"].includes(e.key) ? 1 : -1),
      +el.min,
      +el.max,
    ),
  );
  render();
});
$("#controls").ondblclick = (e) => {
  const el = e.target.closest(".pair")?.querySelector("label");
  if (!el) return;
  const k = el.htmlFor.slice(1);
  save();
  if (k === "v" && s.u !== defaults().u) setUnit(s.u);
  else s[k] = defaults()[k];
  panel();
  render();
};
function zones() {
  const lower = (s.low * 100) / s.rate,
    upper = (s.high * 100) / s.rate;
  const choose = (a, b) => (a > b ? null : Math.round((a + b) / 2));
  return [
    choose(320, Math.min(1600, Math.ceil(lower) - 1)),
    s.low === s.high
      ? null
      : choose(
          Math.max(320, Math.ceil(lower)),
          Math.min(1600, Math.floor(upper)),
        ),
    choose(Math.max(320, Math.floor(upper) + 1), 1600),
  ];
}
function decorate(d, x, m, p, t, show, sx, sy) {
  const o = d.querySelector("#overlay"),
    v = d.querySelector("#vertical"),
    k = kind(),
    key = reference(x);
  v.style.display = "none";
  const container = d.querySelector(".parent"),
    stage = d.querySelector(".stage");
  d.querySelector(".target").style.removeProperty("outline");
  d.querySelector(".target").style.removeProperty("color");
  container.style.outline = "";
  stage.style.boxShadow = "";
  const insert = (html) => o.insertAdjacentHTML("beforeend", html);
  if (show && k === "basic") {
    guides12(d, x, m, p, t, sx, sy, insert);
    const focused = ["p", "ph"].includes(key);
    container.style.outline = focused
      ? "2px dashed #257ace"
      : "1px dashed #9eb6cc";
    if (!focused) d.querySelector(".marker").style.background = "#6a8098";
    if (["w", "h"].includes(key))
      stage.style.boxShadow = "inset 0 0 0 3px #ed9435";
    if (!x.auto)
      v.style.cssText = `display:grid;height:16px;width:46px;cursor:ns-resize;left:${p.left + sx + p.width / 2 - 23}px;top:${p.bottom + sy - 8}px`;
    if (["root", "font", "pf"].includes(key)) {
      const title =
        x.u === "ch"
          ? "1ch ≈ " + px(basis(x, "ch", m))
          : { root: "根字号", font: "自身字号", pf: "父级字号" }[key] +
            " " +
            px(x[key]);
      insert(
        `<div class="marker" style="background:${colors[key]};right:15px;top:20px">${title}</div>`,
      );
    }
  }
  if (show && k === "compare" && last && snapshots.get(last)) {
    const old = snapshots.get(last).bars;
    d.querySelectorAll(".target").forEach((el, i) => {
      if (old[i] === m.bars[i]) return;
      const a = el.getBoundingClientRect();
      insert(
        `<div style="position:absolute;pointer-events:none;left:${a.x + sx}px;top:${a.y + sy - 4}px;width:${old[i]}px;height:${a.height + 8}px;outline:2px dashed #73859e;border-radius:5px"></div>`,
      );
      const label = o.querySelectorAll(".marker")[i + 1];
      label.style.background = "#087b62";
      label.textContent += "  (" + delta(m.bars[i] - old[i]) + ")";
    });
  }
  if (show && k === "nest") {
    const tag = o.querySelector(".marker");
    tag.style.background = x.child === "em" ? "#05788a" : "#108264";
    tag.textContent =
      x.child === "em"
        ? "父级 " + px(x.root * x.factor) + " → 子级 " + px(m.font)
        : "根元素 " + px(x.root) + " → 子级 " + px(m.font);
  }
  if ($("#ruler").checked) {
    let ticks = "";
    for (let i = 0; i < x.w - 26; i += 100)
      ticks += `<text x="${i + 3}" y="13">${i}</text>`;
    for (let i = 100; i < x.h - 16; i += 100)
      ticks += `<text x="4" y="${i - 2}">${i}</text>`;
    insert(
      `<svg width="${x.w}" height="${x.h}" style="position:absolute;top:0;left:0;pointer-events:none;z-index:4;font:12px monospace;fill:#596980"><defs><pattern id="ticks" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 6V0H6" fill="none" stroke="#94a5bf"/></pattern></defs><path d="M0 0H${x.w}V16H30V${x.h}H0Z" fill="#f5f8fcee"/><path d="M0 0H${x.w}V5H5V${x.h}H0Z" fill="url(#ticks)"/>${ticks}</svg>`,
    );
  }
}
function delta(a) {
  return (a > 0 ? "+" : "") + px(a);
}
function difference() {
  const prev = snapshots.get(last);
  if (kind() === "compare")
    return (
      "<p>" +
      measured.bars
        .map(
          (v, i) => info.rows[i][0] + "　" + px(prev.bars[i]) + " → " + px(v),
        )
        .join("　 /　 ") +
      "</p>"
    );
  if (kind() !== "basic" || last.prop !== s.prop) return "";
  const a = actual(prev),
    b = actual(measured);
  return `<p>${reason()}</p><p>实测　${px(a)} → <b>${px(b)}</b>　${n(b - a) === 0 ? "保持不变" : delta(b - a)}</p>`;
}
function explain() {
  let k = kind(),
    out = "";
  if (k === "basic") {
    const explicit = !(s.u === "%" && s.prop === "height" && s.auto),
      base = basis(s, s.u, measured),
      v = actual(measured),
      checked = info.rows[2][1].includes("✓");
    const ratio = ["%", "vw", "vh", "dvh", "vmin", "vmax"].includes(s.u);
    const exact =
      explicit && Math.abs((n(base) * s.v) / (ratio ? 100 : 1) - n(v)) < 1e-8;
    const expr = !explicit
      ? "父级高度未确定，按 auto 布局"
      : s.u === "px"
        ? "固定像素 " + s.v + "px"
        : `<b style="color:var(--ref)">${px(base)}</b> × <b>${s.v}${["px", "em", "rem", "ch"].includes(s.u) ? "" : "%"}</b>`;
    out = `<div class="facts"><div><small>当前参照</small><b style="color:var(--ref)">${info.rows[0][1]}</b></div><div><small>CSS 设置</small><b>${s.prop}: ${s.v}${s.u}</b></div><div><small>浏览器实测</small><b>${info.rows[2][1]}</b></div></div><div class="equation"><span>计算过程</span> ${expr} ${checked ? (exact ? "=" : "≈") : "→"} <strong>${px(v)}</strong></div>`;
  } else if (k === "compare") {
    const prior = snapshots.get(last)?.bars || [300, 300, 300, 300];
    out =
      '<div class="facts compare">' +
      measured.bars
        .map(
          (v, i) =>
            `<div class="${v !== prior[i] ? "changed" : ""}"><small>${info.rows[i][0]}</small><b>${px(v)}</b>${v !== prior[i] ? px(prior[i]) + " → " + px(v) + " (" + delta(v - prior[i]) + ")" : "保持不变"}</div>`,
        )
        .join("") +
      "</div>";
  } else {
    const p = s.root * s.factor,
      ref = s.child === "em" ? p : s.root;
    out = `<div class="chain"><b>根 ${px(s.root)}</b> → 父 ${s.root} × ${s.factor} = <b>${px(p)}</b> → 子 ${n(ref)} × ${s.mult} = <strong>${px(measured.font)}</strong></div><p>子级字号参考${s.child === "em" ? "父级" : "根元素"}。内边距参考自身字号，${n(measured.font)} × ${s.pad} = ${px(measured.pad)}。</p>`;
  }
  $("#detail").innerHTML = out;
}
const usage = {
  px: "细边框、固定图标",
  "%": "流式图片与容器",
  em: "随字号缩放的按钮留白",
  rem: "全站字号与统一间距",
  vw: "流式尺寸，建议配合上下限",
  vh: "首屏高度",
  dvh: "移动端动态全屏",
  vmin: "受短边限制的方形图标",
  vmax: "需要覆盖长边的装饰",
  ch: "限制文章行长",
};
function updateTeaching() {
  const k = kind(),
    key = k === "nest" ? (s.child === "em" ? "pf" : "root") : reference(s);
  document.documentElement.style.setProperty("--ref", colors[key]);
  for (const label of all(".pair"))
    label.classList.toggle(
      "focusRef",
      k === "basic" && label.querySelector("label").htmlFor === "n" + key,
    );
  $("#refBadge").textContent = ["basic", "nest"].includes(k) ? info.ref : "";
  $("#use").textContent =
    "适用场景 · " +
    (k === "compare"
      ? "比较等宽组件的响应差异"
      : k === "nest"
        ? "组件文字和内边距联动"
        : k === "func"
          ? {
              clamp: "流式标题",
              min: "限制最大宽度",
              max: "保证最小宽度",
              calc: "扣除固定留白",
            }[s.fn]
          : k === "side"
            ? "固定侧栏与自适应正文"
            : k === "card"
              ? "响应式产品卡片"
              : usage[s.u]);
  if (k === "basic") {
    if (s.u === "%" && s.prop === "width" && s.v === 100)
      $("#tip span").textContent =
        "100% 填满父容器内容宽度。父容器未铺满视口时，100% 与 100vw 不等宽。";
    if (measured.w > measured.p + 0.1)
      $("#tip span").textContent =
        "目标比父级宽 " +
        px(measured.w - measured.p) +
        "。缩小目标值或增大父容器再观察。";
    if (
      last &&
      last.prop === s.prop &&
      snapshots.has(last) &&
      last.u === s.u &&
      last.v === s.v
    ) {
      const a = actual(snapshots.get(last)),
        b = actual(measured);
      if (
        a === b &&
        (s.p !== last.p || s.pf !== last.pf || s.w !== last.w) &&
        ["px", "rem"].includes(s.u)
      )
        $("#tip span").textContent =
          s.u === "px"
            ? "固定像素不随父宽、视口或父级字号改变。"
            : "rem 参考根字号，父容器宽度、视口与父级字号不直接改变它。";
    }
    const v =
      last && last.prop === s.prop && snapshots.has(last)
        ? actual(snapshots.get(last))
        : null;
    if (v !== null)
      $("#brief").textContent =
        px(v) +
        " → " +
        px(actual(measured)) +
        "　" +
        (n(actual(measured) - v) === 0
          ? "尺寸不变"
          : delta(actual(measured) - v));
  }
  if (k === "func" && s.fn === "clamp") {
    const limits = zones();
    all("[data-zone]").forEach((el, i) => {
      el.disabled = limits[i] === null;
      el.title = el.disabled ? "当前视口范围无此区间" : limits[i] + "px";
      el.classList.toggle(
        "on",
        !el.disabled &&
          i ===
            ((s.w * s.rate) / 100 < s.low
              ? 0
              : (s.w * s.rate) / 100 > s.high
                ? 2
                : 1),
      );
    });
    $("#tip span").textContent =
      "临界宽度 " +
      px((100 * s.low) / s.rate) +
      " 和 " +
      px((100 * s.high) / s.rate) +
      "。" +
      ((s.w * s.rate) / 100 < s.low
        ? "当前由最小值限制。"
        : (s.w * s.rate) / 100 > s.high
          ? "当前由最大值限制。"
          : "当前随视口宽度变化。");
  }
  if (k === "func" && ["min", "max"].includes(s.fn))
    $("#tip span").textContent =
      "实际采用 " +
      (Math.abs(measured.w - s.limit) < 0.05
        ? "固定候选值 " + px(s.limit)
        : "百分比候选值 " + s.v + "%") +
      "。" +
      info.why;
}
function validRule() {
  if (index === 11) return s.low === 16 && s.high === 36 && s.rate === 3;
  if (index === 10) return s.v === 90 && s.limit === 24;
  if (index === 9) return s.sub === 160;
  if (index === 8) return !s.auto && s.ph === 300 && s.v === 50;
  if (index === 7) return s.v === 100 && s.limit === 720;
  const v = [300, 50, 50, 80, 2, 1.5, 1][index];
  return s.v === v;
}
function renderChecks(results) {
  const goal = [
      "width",
      "width",
      "width",
      "height",
      "font-size",
      "font-size",
      "padding",
      "width",
      "height",
      "width",
      "width",
      "font-size",
    ][index],
    u = [
      "px",
      "%",
      "vw",
      "vh",
      "rem",
      "em",
      "em",
      "%",
      "%",
      "calc",
      "min",
      "clamp",
    ][index];
  const matched = (index < 9 ? s.u : s.fn) === u,
    attr =
      (index === 11 ? (s.fn === "clamp" ? "font-size" : "width") : s.prop) ===
      goal;
  let body = results
    .map(({ x, m }, i) => {
      const want = [
        300,
        x.p / 2,
        x.w / 2,
        x.h * 0.8,
        x.root * 2,
        x.pf * 1.5,
        x.font,
        Math.min(x.w, 720),
        x.ph / 2,
        x.w - 160,
        Math.min(x.w * 0.9, 24 * x.root),
        clamp(x.w * 0.03, 16, 36),
      ][index];
      const got = actual(m, goal),
        hit = Math.abs(got - want) < 0.08;
      const label = [
        "视口 " + x.w,
        "父宽 " + x.p,
        "视口 " + x.w,
        "视高 " + x.h,
        "根字号 " + x.root,
        "父字号 " + x.pf,
        "自身字号 " + x.font,
        "视口 " + x.w,
        "父高 " + (x.auto ? "auto" : x.ph),
        "视口 " + x.w,
        "视口 " + x.w + " / 根 " + x.root,
        "视口 " + x.w,
      ][index];
      return `<div class="${hit ? "same" : "miss"}"><small>${i === 0 ? "当前 · " : ""}${label}</small><span>${hit ? "✓" : "×"} ${px(got)} / ${px(want)}</span></div>`;
    })
    .join("");
  let el = $("#checks");
  if (!el) {
    $("#feedback").insertAdjacentHTML(
      "afterend",
      '<section id="checks"></section>',
    );
    el = $("#checks");
  }
  el.innerHTML = `<div class="criteria">${attr ? "✓" : "○"} ${goal}　${matched ? "✓" : "○"} ${u}　${validRule() ? "✓" : "○"} 数值<span>实测 / 目标</span></div><div class="checkgrid">${body}</div>`;
}

// 反算只在主动执行等尺寸换算时显示，避免把载入示例误认为换算。
const exchanges = new WeakMap();
const myths = {
  px: "CSS 像素与屏幕物理像素可能不同。",
  "%": "百分比的参照随属性而变。",
  em: "用于字号时看父级，用于留白时看自身。",
  rem: "根字号可变，1rem 并非固定为 16px。",
  vw: "父容器变窄，视口宽度可能保持不变。",
  vh: "横向缩放窗口不一定改变高度。",
  vmin: "横竖切换后，短边可能换轴。",
  vmax: "长边取宽、高中的较大值。",
  dvh: "模拟视口没有动态地址栏，通常与 vh 相同。",
  ch: "1ch 取数字 0 的进宽，不能用它统计汉字。",
};
const hints2 = [
  "用目标宽度直接填写固定像素值。",
  "把目标宽度除以父宽，再乘 100 得到百分数。",
  "将目标宽度除以视口宽度，再乘 100。",
  "把目标高度除以视口高度，再乘 100。",
  "目标字号 ÷ 根字号，得到 rem 的倍数。",
  "目标字号 ÷ 父级字号，得到 em 的倍数。",
  "单边内边距 ÷ 按钮自身字号。",
  "宽度取可用空间和宽度上限中较小的一个。",
  "确定父高后，用目标高度 ÷ 父高 × 100。",
  "从全部可用宽度中扣除侧栏宽度。",
  "先算可用宽度 × 90%，再与根字号 × 24 比较。",
  "先算视口宽度 × 3%，再限制到 16 至 36px。",
];
function shortcuts() {
  const small = ["padding", "font-size"].includes(s.prop);
  const vals =
    {
      px: small ? [8, 16, 24, 32] : [16, 100, 200, 300],
      "%": s.prop === "font-size" ? [50, 100, 125, 150] : [25, 50, 75, 100],
      em: [0.5, 1, 1.5, 2],
      rem: [0.5, 1, 1.5, 2],
      ch: small ? [1, 2, 4, 8] : [20, 40, 60, 80],
    }[s.u] || (small ? [1, 2, 4, 8] : [10, 25, 50, 100]);
  $("#nv")
    .closest(".row")
    .insertAdjacentHTML(
      "afterend",
      '<div class="quick">' +
        vals
          .map((v) => `<button data-quick="${v}">${v}${s.u}</button>`)
          .join("") +
        "</div>",
    );
}
function revealRef() {
  const key = reference(s),
    id = {
      p: "parent",
      ph: "parent",
      pf: "fonts",
      font: "fonts",
      root: "fonts",
      w: "view",
      h: "view",
    }[key];
  if (id) folds.delete(id);
}
function handle(el, k) {
  el.title = specs[k][0] + " · 拖动微调，Shift 关闭吸附，双击复原";
  el.ondblclick = () => {
    if (s[k] === defaults()[k]) return;
    save();
    s[k] = defaults()[k];
    render();
  };
}
function inverse() {
  const entry = exchanges.get(last);
  if (!entry || entry.u !== s.u || entry.v !== s.v) return "";
  const { amount, base, u } = entry;
  const ratio = !["em", "rem", "ch", "px"].includes(u);
  return (
    "保持尺寸 · " +
    last.v +
    last.u +
    " → " +
    (u === "px"
      ? "实测 " + px(amount)
      : px(amount) +
        " ÷ " +
        px(base) +
        (ratio ? " × 100" : "") +
        " ≈ " +
        s.v +
        u)
  );
}
function reason() {
  const prev = snapshots.get(last);
  if (!prev || last.prop !== s.prop) return "";
  if (inverse()) return inverse();
  const keys = ["p", "ph", "pf", "font", "root", "w", "h"].filter(
    (k) => s[k] !== last[k],
  );
  if (!keys.length || last.u !== s.u || last.v !== s.v) return "";
  const diff = n(actual(measured) - actual(prev)),
    label = keys
      .map((k) => specs[k][0] + " " + last[k] + " → " + s[k] + "px")
      .join("、");
  const why =
    s.u === "px"
      ? "固定像素不随参照物变化"
      : s.auto && s.prop === "height" && s.u === "%"
        ? "父高未确定，按 auto 布局"
        : s.prop === "padding" && s.u === "%"
          ? "四边内边距都参考父容器宽度"
          : (s.u === "%" ? "百分比" : s.u) + " 参考" + info.ref;
  return (
    label +
    "。" +
    why +
    "，" +
    (diff ? "实测变化 " + delta(diff) : "实测尺寸不变") +
    "。"
  );
}
function enhance() {
  const k = kind(),
    tip = $("#tip span");
  if (k === "basic") {
    tabs("quick", s.v);
    const msg = reason();
    if (msg) tip.textContent = msg;
    else if (s.prop === "padding" && s.u === "%")
      tip.textContent =
        "水平书写时，上下左右都参考父宽。试着只改变父高，再改变父宽。";
    else if (s.auto && s.prop === "height" && s.u === "%")
      tip.textContent =
        "父级高度为 auto，子级百分比高度按 auto 处理。取消自动高度后再观察。";
    else if (s.u === "%" && s.prop === "width" && s.v !== 100)
      tip.textContent =
        "拖动蓝色手柄改变父宽，观察目标宽度如何保持 " + s.v + "% 的比例。";
    if (
      measured.w > measured.p + 0.1 ||
      (!s.auto && measured.h > measured.ph + 0.1)
    )
      tip.textContent += " 目标超出父级边界。";
  }
  if (k === "func" && s.fn === "clamp" && s.low === s.high)
    tip.textContent =
      "上下限相等，字号始终为 " + px(s.low) + "。改变任一边界可恢复流动区间。";
  if (k === "func" && ["min", "max"].includes(s.fn)) {
    const v = (measured.p * s.v) / 100;
    tip.textContent = `百分比候选 ${px(measured.p)} × ${s.v}% = ${px(v)}，固定候选 ${px(s.limit)}。取较${s.fn === "min" ? "小" : "大"}值 ${px(measured.w)}。`;
  }
  if (["basic", "article", "button", "image", "banner", "max"].includes(k))
    $("#use").insertAdjacentHTML(
      "beforeend",
      '<div class="myth">易错点 · ' + myths[s.u] + "</div>",
    );
  if (drag && drag.moved)
    $("#dims").textContent = specs[drag.k][0] + " " + px(s[drag.k]);
}
let priorCode = "",
  priorTab = -1,
  flashUntil = 0,
  flashRow = -1;
function trackCode() {
  const lines = source.split("\n"),
    old = priorCode.split("\n");
  if (
    code !== 2 &&
    priorTab === code &&
    priorCode &&
    last &&
    old.length === lines.length
  ) {
    const changed = lines.findIndex(
      (line, i) => line !== old[i] && line.includes(":"),
    );
    if (changed >= 0) {
      const row = $("#source").children[changed],
        box = $("#source");
      flashRow = changed;
      flashUntil = performance.now() + 1200;
      row.classList.add("edited");
      const diff =
        row.getBoundingClientRect().top - box.getBoundingClientRect().top;
      if (diff < 0 || diff > box.clientHeight - 25)
        box.scrollTop += diff - box.clientHeight / 2;
    }
  }
  if (
    source === priorCode &&
    priorTab === code &&
    performance.now() < flashUntil
  )
    $("#source").children[flashRow]?.classList.add("edited");
  else if (priorTab !== code || !last) flashUntil = 0;
  priorCode = source;
  priorTab = code;
}
function guides12(d, x, m, p, t, sx, sy, insert) {
  const target = d.querySelector(".target"),
    old = snapshots.get(last);
  const left = t.left + sx,
    top = t.top + sy;
  if (
    old &&
    last.prop === x.prop &&
    ["width", "height"].includes(x.prop) &&
    Math.abs(actual(old) - actual(m)) > 0.08
  ) {
    const w = x.prop === "width" ? old.w : m.w,
      h = x.prop === "height" ? old.h : m.h;
    insert(
      `<div style="position:absolute;pointer-events:none;left:${left + (t.width - w) / 2}px;top:${top + (x.auto ? 0 : (t.height - h) / 2)}px;width:${w}px;height:${h}px;border:2px dashed #8491a9;border-radius:10px;opacity:.85"></div>`,
    );
  }
  if (m.w > m.p + 0.1 || (!x.auto && m.h > m.ph + 0.1))
    target.style.outline = "2px solid #dc695d";
  if (x.u === "%" && x.prop === "width" && m.w <= m.p && p.height > 170) {
    const y = top - 18;
    insert(
      `<svg style="position:absolute;left:0;top:0;pointer-events:none" width="${x.w}" height="${x.h}"><path d="M${p.x + sx} ${y}H${left}v13 M${left + t.width} ${y + 13}v-13H${p.right + sx}" stroke="#428ed7" stroke-dasharray="4 3" fill="none"/></svg>`,
    );
  }
  if (["width", "height"].includes(x.prop)) {
    const small =
      t.width < Math.max(78, target.querySelector("b").scrollWidth + 10) ||
      t.height < x.font * 3.1;
    target.style.color = small ? "transparent" : "white";
    if (small)
      insert(
        `<div class="marker" style="background:#5848db;left:${Math.max(4, left + t.width / 2 - 42)}px;top:${Math.max(3, top - 33)}px">${x.v + x.u}</div>`,
      );
  }
}

window.onresize = resize;
reset();
