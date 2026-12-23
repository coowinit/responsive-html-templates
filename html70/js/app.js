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
const round = (n) => +n.toFixed(3),
  px = (n) => round(n) + "px",
  cap = (x, min, max) => Math.min(max, Math.max(min, x));
const samples = {
  基线: "Agyp\nAgyp",
  多段: "一段文字的节奏，来自字与字、行与行的距离。缩窄文本区域，看看每行能容纳多少字。\n\n再看第二段。这里保留了原文中的空行，试着改变行高。",
  中文: "阳光穿过木栅栏，在露台上留下细长的影子。沿着木纹的方向，看风吹动树梢，也让目光在行与行之间稍作停留。",
  英文: "Good typography gives words room to breathe. Follow the grain of the timber as afternoon light moves slowly across the garden.",
  混排: "好的排版让文字自由呼吸。Type is rhythm. 字号决定文字的尺度，行高为阅读留出空间。试着调节左侧滑块，观察每一行的变化。",
  长单词:
    "An extraordinarilylongunbreakableproductidentifierOutdoorDeckingCollection2026ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz1234567890 stands here.",
  空白: "第一行    保留间隔？\n第二行    A   B   C\n\n第三行    Outdoor Living",
  标题: "湖畔露台的午后",
  溢出: "户外空间设计指南 · 从地板选材到露台、墙面与庭院栅栏的配色搭配，打造自然舒适的居住空间。",
  描述: "阳光穿过木栅栏，在露台上留下细长的影子。深浅交错的木纹与庭院的绿意相互映衬，让室内与室外自然相连。选择合适的铺装方向，搭配柔和的灯光，营造舒适的休憩空间。".repeat(
    3,
  ),
};
const families = {
  无衬线: "Arial, 'Microsoft YaHei', sans-serif",
  衬线: "Georgia, 'Songti SC', serif",
  等宽: "'Courier New', monospace",
  系统: "system-ui, sans-serif",
};
const base = {
  box: 0,
  keep: true,
  intent: "",
  w: 680,
  h: 418,
  size: 22,
  unit: "px",
  weight: 400,
  style: "normal",
  family: "无衬线",
  color: "#253453",
  line: 1.8,
  lu: "倍",
  letter: 0,
  word: 0,
  align: "left",
  indent: 0,
  deco: "none",
  transform: "none",
  vertical: "baseline",
  badge: false,
  space: "normal",
  wrap: "normal",
  breaks: "normal",
  overflow: "visible",
  ellipsis: false,
  multi: false,
  lines: 3,
  parent: 16,
  fixed: 24,
  child: 24,
  rate: 4,
  low: 18,
  high: 44,
  text: samples.混排,
  lang: "混排",
  gap: 18,
};
const cases = [
  [
    "首屏标题",
    "让标题在背景图片上清晰易读。",
    {
      size: 44,
      weight: 700,
      line: 1.22,
      letter: 1,
      lang: "标题",
      color: "#ffffff",
    },
  ],
  [
    "文章正文",
    "调整行距和段间距，分辨它们的作用。",
    { size: 18, line: 1.85, lang: "中文" },
  ],
  [
    "产品卡片",
    "调节描述文字，观察标题和正文的视觉层级。",
    { size: 16, line: 1.6, lang: "中文" },
  ],
  [
    "导航菜单",
    "缩窄视口，观察字距如何影响换行。",
    {
      size: 16,
      weight: 600,
      letter: 1,
      text: "产品系列 | 空间灵感 | 材料指南 | 联系我们",
    },
  ],
  [
    "按钮文字",
    "搭配字重、字距和英文大小写。",
    {
      size: 15,
      weight: 700,
      letter: 2,
      transform: "uppercase",
      color: "#ffffff",
      text: "Explore collection",
    },
  ],
  [
    "单行标题省略",
    "分别关闭不换行、裁切和省略号。",
    {
      lang: "溢出",
      space: "nowrap",
      overflow: "hidden",
      ellipsis: true,
      weight: 700,
    },
  ],
  [
    "多行描述省略",
    "改变最大行数，再切换视口宽度。",
    { lang: "描述", size: 17, multi: true, overflow: "hidden" },
  ],
  [
    "响应式标题",
    "在不同视口观察字号的上下限。",
    { lang: "标题", weight: 700, line: 1.25, rate: 5, low: 24, high: 48 },
  ],
];
// 每题包含目标、起点、观察提示、操作提示与参考声明
const tasks = [
  [
    "字号",
    "用 px 将字号设为 24px。",
    { size: 16 },
    "观察字号读数。",
    "选择 px 并调节字号。",
    "font-size: 24px;",
  ],
  [
    "字重",
    "将标题字重设为 700。",
    { lang: "标题", size: 32 },
    "观察字重的数值。",
    "用字重选项选择粗体。",
    "font-weight: 700;",
  ],
  [
    "无单位行高",
    "使用 1.5 倍的无单位行高。",
    { size: 16, line: 24, lu: "px" },
    "当前行高相同，写法不同。",
    "切换到「倍」，保留倍率。",
    "line-height: 1.5;",
  ],
  [
    "反推行高",
    "让 16px 文字的行高达到 28px，接受等效写法。",
    { size: 16, line: 1.25 },
    "先确认字号是 16px。",
    "倍数等于行高除以字号。",
    "line-height: 1.75;",
  ],
  [
    "字符间距",
    "设置 2px 的字符间距。",
    {},
    "注意字符与单词的区别。",
    "调整 letter-spacing。",
    "letter-spacing: 2px;",
  ],
  [
    "水平居中",
    "让每一行文本水平居中。",
    { lang: "标题" },
    "查看文字两端的留白。",
    "在排列与装饰中选择居中。",
    "text-align: center;",
  ],
  [
    "首行缩进",
    "让段落首行缩进 2em。",
    { lang: "中文" },
    "只改变第一行的起点。",
    "首行缩进以当前字号为单位。",
    "text-indent: 2em;",
  ],
  [
    "英文大写",
    "通过 CSS 将英文转换为大写。",
    { lang: "英文" },
    "保留原始文本。",
    "选择大小写转换中的全部大写。",
    "text-transform: uppercase;",
  ],
  [
    "长词换行",
    "使用 overflow-wrap 让长单词在必要时断开，避免水平溢出。",
    { lang: "长单词", size: 18 },
    "观察单词是否越过边界。",
    "允许换行，再设置长词断行。",
    "overflow-wrap: anywhere;",
  ],
  [
    "单行省略",
    "让长标题只显示一行，并在末尾显示省略号。",
    { lang: "溢出" },
    "先让文本保持在同一行。",
    "隐藏溢出内容，再开启省略号。",
    "white-space: nowrap; overflow: hidden; text-overflow: ellipsis;",
  ],
  [
    "三行省略",
    "用多行截断保留前三行文字。",
    { lang: "描述", lines: 2, size: 18 },
    "先让内容正常换行。",
    "开启多行截断，设置行数并隐藏溢出。",
    "display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden;",
  ],
  [
    "响应式字号",
    "使用 clamp()，最小 20px、首选 4vw、最大 40px。",
    { lang: "标题", weight: 700, rate: 3 },
    "切换手机和桌面观察字号。",
    "先设上下限，再修改中间的 vw 系数。",
    "font-size: clamp(20px, 4vw, 40px);",
  ],
];
const dict = {
  "font-family": "按顺序寻找能显示字符的字体。中英文可能来自不同字体。",
  "font-size":
    "字号描述字体的 em 方框，字形可见高度因字体而异。 在字体实验中，根元素与父级基础字号均为 16px。",
  "font-weight":
    "数字指定期望字重。字体缺少对应字重时，浏览器会匹配邻近字重或合成粗体。",
  "line-height":
    "无单位值传递倍数，子级用自己的字号相乘。px 和百分比传递父级算出的长度。",
  "letter-spacing": "在字符之间增加或减少间距。过大的负值会让字形重叠。",
  "word-spacing": "改变空格等分隔符的间距。没有空格的中文通常变化不明显。",
  "text-align": "控制行内内容在行框内的对齐方式。两端对齐通常不拉伸末行。",
  "text-indent": "正值缩进首行。这里的 1em 等于当前文字的字号。",
  "text-transform": "改变字母的显示形式，原始文本保持不变。",
  "vertical-align": "调整行内元素相对行框的对齐位置，可用行内标签观察。",
  "white-space":
    "控制空格、显式换行与自动折行。nowrap 禁止自动折行，pre-wrap 保留空白并允许折行。",
  "overflow-wrap": "允许长单词在必要时断开。anywhere 也会影响最小内容宽度。",
  "word-break":
    "break-all 允许在许多字符间断行。keep-all 会限制中日韩文字内部的换行。",
  "text-overflow":
    "单行省略需要受限宽度、实际溢出、不换行和裁切。ellipsis 只控制溢出标记。",
  "line-clamp":
    "本例使用兼容写法，组合 -webkit-box、纵向排列、最大行数和溢出隐藏。",
  "clamp()": "中间值随视口变化，低于最小值或超过最大值时由边界限制。",
};
let page = 0,
  index = 0,
  s,
  undo = [],
  redo = [],
  last,
  editing,
  drag,
  tab = 0,
  code = 0,
  hint = 0,
  full = false,
  scale = 1,
  source = "",
  output = "",
  result,
  previous = "",
  focus = "line-height",
  timer;
const done = new Set(),
  folds = new Set(),
  list = () => (page === 3 ? cases : tasks),
  flow = () =>
    page === 2 ||
    (page === 3 && [5, 6].includes(index)) ||
    (page === 4 && [8, 9, 10].includes(index)),
  fluid = () => (page === 3 && index === 7) || (page === 4 && index === 11);
function defaults() {
  const a =
    page === 0
      ? { lang: "基线", size: 40, line: 1.5 }
      : page === 1
        ? { line: 1.5, w: 760 }
        : page === 2
          ? { lang: "长单词", size: 18, w: 560 }
          : page >= 3
            ? list()[index][2]
            : {};
  return { ...base, ...a, text: a.text ?? samples[a.lang || "混排"] };
}
function note(t) {
  clearTimeout(timer);
  $("#toast").textContent = t;
  timer = setTimeout(() => ($("#toast").textContent = ""), 2200);
}
const specs = {
  size: ["字号", 8, 96, 1],
  weight: ["字重", 100, 900, 100],
  line: ["行高", 0.6, 3, 0.05],
  letter: ["字符间距", -3, 16, 0.25, "px"],
  word: ["单词间距", 0, 30, 0.5, "px"],
  indent: ["首行缩进", 0, 5, 0.5, "em"],
  fixed: ["固定行高", 8, 96, 1, "px"],
  parent: ["父级字号", 12, 32, 1, "px"],
  child: ["子级字号", 10, 48, 1, "px"],
  lines: ["最大行数", 1, 8, 1, "行"],
  low: ["最小字号", 10, 28, 1, "px"],
  high: ["最大字号", 28, 80, 1, "px"],
  rate: ["首选字号", 1, 8, 0.1, "vw"],
  gap: ["段落间距", 0, 60, 1, "px"],
  w: ["视口宽度", 300, 1440, 1, "px"],
  h: ["视口高度", 240, 720, 1, "px"],
};
function spec(k) {
  let [name, min, max, step, u] = specs[k];
  if (k === "size") {
    u = s.unit;
    if (u !== "px") [min, max, step] = [0.5, 6, 0.0625];
  }
  if (k === "line") {
    u = s.lu;
    if (u === "px") [min, max, step] = [1, 288, 0.5];
    if (u === "%") [min, max, step] = [10, 400, 5];
    if (u === "倍") [min, max, step] = [0.1, 4, 0.05];
    max = Math.max(max, s.line);
    min = Math.min(min, s.line);
  }
  return [name, min, max, step, u || ""];
}
function field(k) {
  let [name, min, max, step, u] = spec(k),
    attr = `data-k="${k}" min="${min}" max="${max}" step="any" aria-label="${name}"`;
  return `<div class="pair"><label title="双击恢复默认值" for="n${k}">${name}</label><small>${u}</small></div><div class="row"><input type="range" ${attr}><input type="number" id="n${k}" ${attr}></div>${presets(k)}`;
}
function group(id, label, en, body, keys) {
  const hide = folds.has(id);
  return `<section class="group"><div class="sub"><button class="label ${hide ? "closed" : ""}" data-fold="${id}" aria-expanded="${!hide}">${icon("down")}${label} <small>${en}</small></button><button title="重置${label}" data-reset="${keys}">${icon("reset")}</button></div><div ${hide ? "hidden" : ""}>${body}</div></section>`;
}
const options = (a) =>
  Array.isArray(a) ? a.map((v) => [v, v]) : Object.entries(a);
function seg(k, a) {
  return `<div class="seg">${options(a)
    .map(([v, t]) => `<button data-set="${k}" data-val="${v}">${t}</button>`)
    .join("")}</div>`;
}
function select(k, t, a) {
  return `<label class="choice">${t}<select data-k="${k}">${options(a)
    .map(([v, l]) => `<option value="${v}">${l}</option>`)
    .join("")}</select></label>`;
}
function check(k, t) {
  return `<label class="box"><input type="checkbox" data-k="${k}">${t}</label>`;
}
function panel() {
  let a = "";
  if (page === 1) {
    a = group(
      "inherit",
      "行高继承",
      "Inheritance",
      seg("trial", { parent: "改变父级", child: "改变子级", back: "复原" }) +
        field("parent") +
        field("child") +
        field("line") +
        field("fixed") +
        `<div class="note">同步对比倍数、固定值和百分比。在上方改变子级字号，观察三组结果。</div>`,
      "parent child line fixed",
    );
  } else {
    if (flow()) {
      if (page !== 4)
        a += group(
          "quick",
          "快捷实验",
          "Presets",
          seg("demo", {
            long: "长词",
            one: "单行",
            many: "多行",
            blank: "空白",
          }),
          "space wrap breaks overflow ellipsis multi lines text lang intent",
        );
      a += group(
        "wrap",
        "换行与溢出",
        "Overflow",
        select("space", "空白处理", [
          "normal",
          "nowrap",
          "pre",
          "pre-wrap",
          "pre-line",
          "break-spaces",
        ]) +
          select("wrap", "长词断行", ["normal", "anywhere", "break-word"]) +
          select("breaks", "断词规则", ["normal", "break-all", "keep-all"]) +
          select("overflow", "溢出处理", [
            "visible",
            "hidden",
            "auto",
            "scroll",
            "clip",
          ]) +
          check("ellipsis", "单行省略号 · ellipsis") +
          check("multi", "多行截断 · line-clamp") +
          (s.multi ? field("lines") : ""),
        "space wrap breaks overflow ellipsis multi lines",
      );
    }
    if (fluid())
      a += group(
        "fluid",
        "流式字号",
        "clamp()",
        field("low") + field("rate") + field("high"),
        "low rate high",
      );
    a += group(
      "font",
      "字体样式",
      "Font",
      select("family", "字体", Object.keys(families)) +
        (!fluid() ? field("size") + seg("unit", ["px", "em", "rem"]) : "") +
        field("weight") +
        seg("style", { normal: "常规", italic: "斜体", oblique: "倾斜" }) +
        `<label class="choice">文字颜色<input type="color" data-k="color"><code id="hex"></code></label>`,
      "family size unit weight style color",
    );
    a += group(
      "space",
      "行高与间距",
      "Spacing",
      field("line") +
        seg("lu", { 倍: "无单位", px: "px", "%": "%" }) +
        seg("keep", { true: "保持实际行高", false: "载入示例值" }) +
        field("letter") +
        field("word") +
        (page === 3 && index === 1 ? field("gap") : ""),
      "line lu letter word gap keep",
    );
    a += group(
      "align",
      "文本排列",
      "Text",
      seg("align", {
        left: "左对齐",
        center: "居中",
        right: "右对齐",
        justify: "两端",
      }) +
        field("indent") +
        (page === 0
          ? check("badge", "显示行内标签") +
            (s.badge
              ? select("vertical", "垂直对齐", [
                  "baseline",
                  "middle",
                  "top",
                  "bottom",
                  "super",
                  "sub",
                ])
              : "")
          : ""),
      "align indent badge vertical",
    );
    a += group(
      "decoration",
      "文本装饰",
      "Decoration",
      seg("deco", {
        none: "无",
        underline: "下划线",
        "line-through": "删除线",
        overline: "上划线",
      }) +
        select("transform", "大小写", {
          none: "原样",
          uppercase: "全部大写",
          lowercase: "全部小写",
          capitalize: "词首大写",
        }),
      "deco transform",
    );
    if (page < 4)
      a += group(
        "text",
        "预览文字",
        "Content",
        seg("lang", ["中文", "英文", "混排"]) +
          `<textarea maxlength="1000" data-k="text" aria-label="自定义预览文字"></textarea>`,
        "text lang",
      );
  }
  a += group(
    "viewport",
    "实验视口",
    "Viewport",
    field("w") + field("h"),
    "w h",
  );
  const prevScroll = $("#controls").scrollTop;
  $("#controls").innerHTML = a;
  $("#controls").scrollTop = prevScroll;
  $("#samples").hidden = page !== 0;
  $("#samples").innerHTML =
    page === 0
      ? "<small>预览内容</small>" +
        seg("lang", ["基线", "标题", "中文", "英文", "混排", "长单词", "多段"])
      : "";
  for (const b of all(
    '[data-set="align"],[data-set="deco"],[data-set="style"][data-val="italic"]',
  )) {
    b.title = b.textContent;
    b.setAttribute("aria-label", b.title);
    b.innerHTML =
      icon(b.dataset.val) + (b.dataset.set === "style" ? b.title : "");
  }
  for (const b of all('[data-quick="weight"]'))
    if (b.dataset.num === "700") {
      b.title = "粗体 700";
      b.innerHTML = icon("bold") + "700";
    }
}

// 由同一份 HTML 和 CSS 驱动画布、练习校验、代码及下载。
function build(x) {
  const rule = (name, o) =>
    name +
    " {\n" +
    Object.entries(o)
      .map(([k, v]) => "  " + k + ": " + v + ";")
      .join("\n") +
    "\n}";
  let css = "",
    html = "",
    core = "";
  if (page === 1) {
    const fixed = x.fixed,
      labels = ["无单位", "固定长度", "百分比"],
      vals = [x.line, fixed + "px", round(x.line * 100) + "%"];
    core =
      "/* 子元素不另设行高 */\n" +
      rule(".parent", { "font-size": x.parent + "px" }) +
      "\n" +
      rule(".child", { "font-size": x.child + "px" }) +
      "\n" +
      vals.map((v, i) => rule(".row" + i, { "line-height": v })).join("\n");
    html = vals
      .map(
        (v, i) =>
          `<div class="parent row${i}"><span>${labels[i]} · ${v}</span><div class="child">Aa 字间<br>Rhythm</div><div class="calc"><small>${["继承倍数", "继承长度", "继承父级计算值"][i]}</small><strong>${[x.child + " × " + x.line, px(x.fixed), x.parent + " × " + round(x.line * 100) + "%"][i]}</strong><b>${px([x.child * x.line, x.fixed, x.parent * x.line][i])}</b></div></div>`,
      )
      .join("\n");
    css =
      ".calc{border-top:1px solid #31467c22;margin-top:18px;padding-top:13px;display:grid;gap:6px;font:14px/1.4 Arial;color:#425477}.calc b{font-size:20px;color:#523cc3}.calc small{font-size:12px}.row1 .calc b{color:#087667}.row2 .calc b{color:#a4531d}@media(max-width:590px){.calc{display:flex;align-items:center;justify-content:space-between;margin-top:8px;padding-top:6px}}.parent {padding:16px;border-radius:12px;background:#f3f6ff;color:#234065}.parent span{font:600 13px Arial,sans-serif;color:#5747ca}.child{margin:16px 0 4px;overflow-wrap:anywhere}.row1{background:#edf8f7}.row2{background:#fff4e9}main{display:grid;gap:12px;grid-template-columns:repeat(3,minmax(0,1fr))}@media(max-width:590px){main{grid-template-columns:1fr}}";
  } else {
    const prop = {
      "font-family": families[x.family],
      "font-size": fluid()
        ? `clamp(${x.low}px, ${x.rate}vw, ${x.high}px)`
        : x.size + x.unit,
      "font-weight": x.weight,
      "font-style": x.style,
      color: x.color,
      "line-height": x.line + (x.lu === "倍" ? "" : x.lu),
      "letter-spacing": x.letter + "px",
      "word-spacing": x.word + "px",
      "text-align": x.align,
      "text-indent": x.indent + "em",
      "text-decoration": x.deco,
      "text-transform": x.transform,
    };
    if (flow()) {
      Object.assign(prop, {
        "white-space": x.space,
        "overflow-wrap": x.wrap,
        "word-break": x.breaks,
        overflow: x.overflow,
        "text-overflow": x.ellipsis ? "ellipsis" : "clip",
      });
      if (x.multi)
        Object.assign(prop, {
          display: "-webkit-box",
          "-webkit-box-orient": "vertical",
          "-webkit-line-clamp": x.lines,
        });
    }
    if (canResize() && x.box)
      Object.assign(prop, {
        width: x.box + "px",
        "max-width": "100%",
        "margin-inline": "auto",
      });
    if (page === 0 && x.lang === "多段") prop["white-space"] = "pre-line";
    if (baseDemo(x)) prop["white-space"] = "nowrap";
    core =
      "/* 当前文本 */\n" +
      rule(".type", prop) +
      (x.badge ? "\n" + rule(".tag", { "vertical-align": x.vertical }) : "");
    const text = esc(x.text),
      target = `<p class="type">${x.badge ? '<span class="tag">Aa</span> ' : ""}${text}</p>`;
    html = target;
    css =
      ".type{margin:0;min-width:0}.tag{font-size:.55em;background:#614fe4;color:white;border-radius:4px;padding:2px 5px}";
    if (page === 0 || (page === 4 && !flow() && !fluid())) {
      html = `<div class="eyebrow">TYPE STUDY　 /　01</div>\n<h2>文字的节奏 <i>Rhythm</i></h2>\n${target}`;
      css +=
        ".eyebrow{font:700 11px Arial;color:#6956de;letter-spacing:2px}h2{font-size:clamp(24px,5vw,38px);letter-spacing:-.04em;margin:10px 0 42px;color:#192943}i{font:italic 1em Georgia,serif;color:#6252d9}";
    }
    if (flow() && page !== 3) {
      html = `<h2>Text overflow　<span>文本边界</span></h2>\n${target}`;
      css +=
        "h2{font:600 16px Arial;color:#293750;margin:0 0 24px}h2 span{font:12px Arial;color:#6052c8}.type{outline:1px dashed #8b85d9}";
    }
    if (page === 3 || fluid()) {
      switch (fluid() ? 7 : index) {
        case 0:
          html = `<div class="hero">${target}</div>`;
          css += `.hero{background:linear-gradient(#14231d40,#14231d99),url("images/decking-01.webp") center/cover;padding:100px 7%;border-radius:14px}`;
          break;
        case 1:
          html = `<h2>庭院里的光影</h2>${target}<p class="type">午后的光线渐渐柔和，木墙上斑驳的树影随风摇曳。坐下来，听一听远处的鸟鸣。</p>`;
          core += "\n" + rule(".type + .type", { "margin-top": x.gap + "px" });
          break;
        case 2:
          html = `<article><img src="images/cladding-01.webp" alt="庭院外墙木饰面" width="1536" height="1024"><h2>自然木纹墙板</h2>${target}</article>`;
          css +=
            "article{max-width:370px;margin:auto;border:1px solid #dce6e4;border-radius:12px;overflow:hidden}img{width:100%;height:155px;object-fit:cover}article h2{margin:12px 18px 6px}.type{margin:0 18px 18px}";
          break;
        case 3:
          html =
            '<nav class="type">' +
            text
              .split("|")
              .map((t) => "<span>" + t.trim() + "</span>")
              .join(" ") +
            "</nav>";
          css +=
            "nav{padding-block:18px;border-block:1px solid #d1d9e6}nav span{display:inline-block;margin-right:1em}";
          break;
        case 4:
          html = `<button class="type" type="button">${text}</button>`;
          css +=
            "button{background:#174d40;border:none;border-radius:9px;padding:14px 22px;max-width:100%;overflow-wrap:anywhere}main{text-align:center}";
          break;
        case 5:
        case 6:
          html = `<img src="images/fencing-01.webp" alt="庭院栅栏" width="1536" height="1024">${target}`;
          css +=
            "img{display:block;width:100%;height:155px;object-fit:cover;margin-bottom:20px;border-radius:10px}";
          break;
        case 7:
          html = `<h2 class="type">${text}</h2>`;
          css +=
            "main{padding:40px 16px;background:#edf6f3;border-radius:14px}";
          break;
      }
    }
  }
  if (baseDemo(x)) {
    html = `<div class="eyebrow">BASELINE　 /　01</div><h2>看懂基线 <i>Agyp</i></h2><p class="type">${x.badge ? '<span class="tag">Aa</span> ' : ""}<span class="pin"></span>Agyp<br><span class="pin"></span>Agyp</p>`;
    css +=
      ".pin{display:inline-block;vertical-align:baseline;width:0;height:0}";
  }
  const fullCSS =
    core +
    "\n\n/* 示例外观 */\n* {box-sizing:border-box}\nhtml {font-size:16px}\nbody {margin:0;padding:32px 7%;min-height:100vh;display:grid;align-items:center;grid-template-columns:minmax(0,1fr);font-family:Arial,'Microsoft YaHei',sans-serif;color:#1d3047}\nmain {width:100%;max-width:940px;min-width:0;margin:auto}\n" +
    css.replaceAll("}", "}\n");
  return { core, css: fullCSS, html: "<main>\n" + html + "\n</main>" };
}
const images = (str) =>
  Object.entries(embedded).reduce((t, [k, v]) => t.replaceAll(k, v), str);
function draw(frame, x, b, live = false) {
  frame.width = x.w;
  frame.height = x.h;
  // 同步外层布局与内部视口，再读取 vw 与媒体查询的计算样式。
  void frame.offsetWidth;
  void frame.contentWindow.innerWidth;
  const d = frame.contentDocument;
  if (!d.querySelector("#rules")) {
    d.open();
    d.write(
      '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style id="rules"></style><style>html{scrollbar-width:thin}#overlay{pointer-events:none;position:absolute;inset:0;z-index:2}</style></head><body><div id="paper" style="display:contents"></div><div id="overlay"></div></body></html>',
    );
    d.close();
  }
  const q = (v) => d.querySelector(v),
    style = (el) => d.defaultView.getComputedStyle(el);
  if (frame.mark !== b.html) {
    q("#paper").innerHTML = images(b.html);
    frame.mark = b.html;
    frame.contentWindow.scrollTo(0, 0);
  }
  if (frame.styles !== b.css) {
    q("#rules").textContent = images(b.css);
    frame.styles = b.css;
  }
  const overlay = q("#overlay");
  overlay.replaceChildren();
  d.body.style.paddingBottom = baseDemo(x) ? "98px" : "";
  d.body.style.paddingTop = baseDemo(x) ? "20px" : "";

  const boxes = [...d.querySelectorAll(page === 1 ? ".child" : ".type")];
  const data = boxes.map((el, i) => {
    const st = style(el),
      font = parseFloat(st.fontSize),
      line = parseFloat(st.lineHeight),
      r = el.getBoundingClientRect(),
      height = el.clientHeight;
    const count = Math.round(
      (r.height -
        parseFloat(st.paddingTop) -
        parseFloat(st.paddingBottom) -
        parseFloat(st.borderTopWidth) -
        parseFloat(st.borderBottomWidth)) /
        line,
    );
    let natural = height,
      total = count,
      full = el.scrollWidth;
    const pins = el.querySelectorAll(".pin");
    if (flow()) {
      const z = el.cloneNode(true);
      z.style.cssText =
        "position:absolute;visibility:hidden;top:0;left:0;width:max-content;max-width:none;white-space:nowrap;display:block;-webkit-line-clamp:unset;overflow:visible";
      el.after(z);
      full = z.getBoundingClientRect().width;
      z.remove();
    }
    if (flow() && x.multi) {
      const clone = el.cloneNode(true);
      clone.style.cssText = `position:absolute;visibility:hidden;width:${r.width}px;display:block;-webkit-line-clamp:unset;overflow:visible`;
      el.after(clone);
      natural = clone.scrollHeight;
      total = Math.round(clone.getBoundingClientRect().height / line);
      clone.remove();
    }
    if (live && i === 0) setupGrip(d, el, r, x);
    if (live && guideLevel() !== "clean" && r.width && r.height) {
      // 在独立行内格式化上下文中用零高行内块测量基线，保持正文不变。
      const meter = d.createElement("div");
      meter.style.cssText =
        "position:absolute;visibility:hidden;white-space:nowrap;top:0;left:0;width:1px;font-family:" +
        st.fontFamily +
        ";font-size:" +
        font +
        "px;font-weight:" +
        st.fontWeight +
        ";font-style:" +
        st.fontStyle +
        ";line-height:" +
        line +
        "px";
      meter.innerHTML =
        '<i style="display:inline-block;width:0;height:0;vertical-align:baseline"></i>Aa文';
      d.body.append(meter);
      const baseline =
        meter.firstChild.getBoundingClientRect().top -
        meter.getBoundingClientRect().top;
      meter.remove();
      const shade = Math.max(0, (line - font) / 2);
      const layer = d.createElement("div");
      layer.style.cssText = `position:absolute;left:${r.x + d.defaultView.scrollX}px;top:${r.y + d.defaultView.scrollY + parseFloat(st.paddingTop)}px;width:${r.width}px;height:${Math.max(0, height - parseFloat(st.paddingTop) - parseFloat(st.paddingBottom))}px;overflow:hidden;outline:1px dashed #5272dd88;background:repeating-linear-gradient(to bottom,#29ae941f 0 ${shade}px,#6d58eb18 ${shade}px ${line - shade}px,#29ae941f ${line - shade}px ${line}px),repeating-linear-gradient(to bottom,#2474c47a 0 1px,transparent 1px ${line}px),repeating-linear-gradient(to bottom,transparent 0 ${Math.max(0, baseline - 0.7)}px,#df7d3277 ${Math.max(0, baseline - 0.7)}px ${Math.max(1, baseline + 0.35)}px,transparent ${Math.max(1, baseline + 0.35)}px ${line}px)`;
      if (x.badge || (page === 3 && [3, 4].includes(index)))
        layer.style.background = "none";
      if (line < font && layer.style.background !== "none")
        layer.style.background = layer.style.background.slice(
          layer.style.background.indexOf("repeating-linear-gradient", 2),
        );
      layer.style.outline = "1px dashed #119777a8";
      if (!x.badge && baseDemo(x)) {
        layer.style.background =
          `repeating-linear-gradient(to bottom,#2474c47a 0 1px,transparent 1px ${line}px)` +
          (guideLevel() === "detail" && font <= line
            ? `,repeating-linear-gradient(to bottom,#29ae941f 0 ${shade}px,#6d58eb18 ${shade}px ${line - shade}px,#29ae941f ${line - shade}px ${line}px)`
            : "");
        markDistance(
          d,
          el,
          overlay,
          r,
          r.top + d.defaultView.scrollY,
          line,
          font,
        );
      } else if (
        guideLevel() === "basic" &&
        line >= font &&
        layer.style.background !== "none"
      )
        layer.style.background = layer.style.background.slice(
          layer.style.background.indexOf("repeating-linear-gradient", 2),
        );
      if (page === 0 && !x.badge && i === 0 && guideLevel() === "detail")
        annotate(overlay, r, font, line, d);
      overlay.prepend(layer);
    }
    return {
      font,
      line,
      count,
      weight: +st.fontWeight,
      letter: parseFloat(st.letterSpacing) || 0,
      align: st.textAlign,
      indent: parseFloat(st.textIndent),
      transform: st.textTransform,
      wide: el.scrollWidth > el.clientWidth + 1,
      total,
      full,
      gap:
        pins.length === 2
          ? pins[1].getBoundingClientRect().top -
            pins[0].getBoundingClientRect().top
          : 0,
      clipped: natural > height + 1,
      overflow: st.overflowX,
      ellipsis: st.textOverflow,
      clamp: st.webkitLineClamp,
      width: r.width,
      height: r.height,
      vertical: st.webkitBoxOrient === "vertical",
    };
  });
  return { ...data[0], all: data };
}

function lesson() {
  $("#lesson").hidden = page < 3;
  if (page < 3) {
    $("#lesson").innerHTML = "";
    return;
  }
  $("#lesson").innerHTML =
    '<div><select id="pick" aria-label="题目或案例">' +
    list()
      .map(
        (item, i) =>
          `<option value="${i}">${i + 1} / ${list().length}　${item[0]}${page === 4 && done.has(i) ? " ✓" : ""}</option>`,
      )
      .join("") +
    '</select><button id="next">下一个 →</button>' +
    (page === 4
      ? '<button id="hint">提示</button><button id="again">重练</button>'
      : "") +
    "</div><p>" +
    list()[index][1] +
    "</p>" +
    (page === 4
      ? '<div id="checks"></div><p id="feedback" role="status"></p>'
      : "");
  $("#pick").value = index;
}
function criterion(m, w) {
  const near = (a, b) => Math.abs(a - b) < 0.05;
  return [
    () => near(m.font, 24),
    () => m.weight === 700,
    () => near(m.line, m.font * 1.5),
    () => near(m.font, 16) && near(m.line, 28),
    () => near(m.letter, 2),
    () => m.align === "center",
    () => near(m.indent, m.font * 2),
    () => m.transform === "uppercase",
    () => !m.wide && m.count > 1,
    () =>
      m.wide &&
      m.count === 1 &&
      m.ellipsis === "ellipsis" &&
      ["hidden", "clip"].includes(m.overflow),
    () =>
      m.vertical &&
      m.count === 3 &&
      m.clipped &&
      m.clamp === "3" &&
      m.overflow === "hidden",
    () => near(m.font, cap(w * 0.04, 20, 40)),
  ][index]();
}
function diagnosis() {
  if (index === 8) {
    if (["nowrap", "pre"].includes(s.space))
      return "当前空白规则禁止自动换行。";
    if (s.breaks !== "normal")
      return "先把 word-break 设为 normal，单独验证 overflow-wrap。";
    if (s.multi) return "先关闭多行截断，查看原始长词。";
    if (s.wrap === "normal") return "长词没有可用的断点，试试调整长词断行。";
  }
  if (index === 9) {
    if (s.space !== "nowrap")
      return "文字还可以折行。先用 white-space 限制为单行。";
    if (!["hidden", "clip"].includes(s.overflow))
      return "单行已就绪，还需要裁切超出边界的文字。";
    if (!s.ellipsis) return "已裁切，末尾还缺少省略标记。";
  }
  if (index === 10) {
    if (["nowrap", "pre"].includes(s.space))
      return "当前规则不允许自动换行，请恢复 normal。";
    if (!s.multi) return "先启用多行截断，观察出现的行数设置。";
    if (s.lines !== 3) return "当前上限为 " + s.lines + " 行，目标为 3 行。";
    if (s.overflow !== "hidden") return "行数已设置，还需要隐藏溢出部分。";
  }
  return tasks[index][3];
}
function grade() {
  const rule = [
    s.unit === "px" && s.size === 24,
    s.weight === 700,
    s.lu === "倍" && s.line === 1.5,
    s.size * (s.unit === "px" ? 1 : 16) === 16 && round(linePixels()) === 28,
    s.letter === 2,
    s.align === "center",
    s.indent === 2,
    s.transform === "uppercase",
    !["nowrap", "pre"].includes(s.space) &&
      s.wrap !== "normal" &&
      s.breaks === "normal" &&
      !s.multi,
    s.space === "nowrap" &&
      s.ellipsis &&
      !s.multi &&
      ["hidden", "clip"].includes(s.overflow),
    s.multi &&
      s.lines === 3 &&
      s.overflow === "hidden" &&
      !["pre", "nowrap"].includes(s.space),
    s.low === 20 && s.rate === 4 && s.high === 40,
  ][index];
  const vary = [2, 6].includes(index);
  const contexts = vary
    ? [s, ...[20, 32].map((size) => ({ ...s, size, unit: "px" }))]
    : index >= 8
      ? [
          s,
          { ...s, w: s.w < 500 ? 680 : 360 },
          { ...s, w: s.w >= 1000 ? 680 : 1200 },
        ]
      : [s];
  const stats = contexts.map((x, i) => {
    const w = x.w,
      m = i ? draw($("#probe"), x, build(x)) : result;
    return {
      label: vary ? "字号 " + px(m.font) : index >= 8 ? w + "px" : "实测",
      pass: criterion(m, w),
      value: [
        px(m.font),
        m.weight,
        px(m.line),
        px(m.line),
        px(m.letter),
        m.align,
        px(m.indent),
        m.transform,
        m.wide ? "仍溢出" : m.count + " 行",
        m.wide ? m.count + " 行" : "未溢出",
        m.count + " 行",
        px(m.font),
      ][index],
    };
  });
  const hits = stats.every((v) => v.pass),
    ok = hits && rule,
    settled = ok && !editing && !drag;
  if (settled) done.add(index);
  $("#progress").textContent = done.size + "/12";
  $("#checks").innerHTML =
    `<div class="criteria">${rule ? "✓" : "○"} 声明匹配<span>${vary ? "改变字号验证" : index >= 8 ? "改变视口验证" : "当前效果"}</span></div><div class="checkgrid">${stats.map((v, i) => `<div class="${v.pass ? "same" : "miss"}"><small>${i ? "" : "当前 · "}${v.label}</small><span>${v.pass ? "✓" : "×"} ${v.value}</span></div>`).join("")}</div>`;
  $("#feedback").className = settled ? "ok" : "";
  $("#feedback").textContent = settled
    ? "✓ " + (done.size === 12 ? "全部完成！" : "通过。") + summaries[index]
    : ok
      ? "确认数值或松开手柄后完成。"
      : hint
        ? tasks[index][hint + 2]
        : hits
          ? "实测效果相同，声明还不符合题意。" + tasks[index][4]
          : rule
            ? "声明正确，请检查字号、行数及是否真的发生溢出。"
            : diagnosis();
  $("#hint").hidden = settled;
  $("#again").hidden = !settled;
  $("#hint").textContent = ["提示", "计算思路", "参考代码", "收起"][hint];
  if (settled)
    $("#pick").selectedOptions[0].textContent =
      index + 1 + " / 12　" + tasks[index][0] + " ✓";
}
const property = {
  size: "font-size",
  unit: "font-size",
  family: "font-family",
  weight: "font-weight",
  line: "line-height",
  lu: "line-height",
  letter: "letter-spacing",
  word: "word-spacing",
  align: "text-align",
  indent: "text-indent",
  transform: "text-transform",
  badge: "vertical-align",
  vertical: "vertical-align",
  wrap: "overflow-wrap",
  breaks: "word-break",
  space: "white-space",
  ellipsis: "text-overflow",
  overflow: "text-overflow",
  multi: "line-clamp",
  lines: "line-clamp",
  style: "font-style",
  color: "color",
  deco: "text-decoration",
  gap: "margin-top",
};
Object.assign(dict, {
  "font-style":
    "italic 优先使用斜体字形，oblique 使用倾斜样式。具体效果取决于字体。",
  color: "颜色作用于当前文字。请同时观察它与背景的对比度。",
  "text-decoration": "装饰线绘制在文字周围，不改变行高。",
  "margin-top": "段间距位于段落盒子之间，行高控制段落内部每行的排布。",
});
function linePixels() {
  return (
    s.line *
    (s.lu === "倍" ? result.font : s.lu === "%" ? result.font / 100 : 1)
  );
}
function teaching() {
  const m = result;
  const key = page === 1 ? "line-height" : fluid() ? "clamp()" : focus;
  let tip =
    "调节行高，观察橙色基线之间的距离。紫色带表示字号大小，不等于字形可见高度。";
  let rows = [
    ["计算字号", px(m.font)],
    ["CSS 行高", px(m.line)],
    ["额外行距", px(m.line - m.font)],
  ];
  let formula =
    s.lu === "px"
      ? "固定行高 " + px(s.line)
      : px(m.font) +
        " × " +
        s.line +
        (s.lu === "%" ? "%" : "") +
        " ≈ " +
        px(m.line);
  if (page === 1) {
    rows = m.all.map((v, i) => [
      [s.line + " 倍", px(s.fixed), round(s.line * 100) + "%"][i],
      px(v.line),
    ]);
    formula = `子级行高　倍数 ${s.child} × ${s.line} = ${px(m.line)}　·　固定值 ${px(s.fixed)}　·　百分比继承 ${px(s.parent * s.line)}`;
    tip = "只改变子级字号。无单位行高跟着子级变化，另两组继承父级算好的长度。";
    if (m.all.some((t) => t.line < t.font))
      tip += " 行高小于字号时，文字可能重叠。";
  } else if (fluid()) {
    const pref = (s.w * s.rate) / 100;
    rows = [
      ["最小值", px(s.low)],
      ["首选 " + s.rate + "vw", px(pref)],
      ["实际字号", px(m.font)],
    ];
    formula = `clamp(${s.low}px, ${px(pref)}, ${s.high}px) = ${px(m.font)}`;
    tip =
      "当前" +
      (s.low === s.high
        ? "上下限相同"
        : pref < s.low
          ? "使用最小字号"
          : pref > s.high
            ? "使用最大字号"
            : "字号随视口变化") +
      "。拖动右侧手柄验证。";
  } else if (flow()) {
    rows = [
      ["可用宽度", px(m.width)],
      ["文字行数", m.count + " 行"],
      ["溢出状态", m.wide ? "横向溢出" : m.clipped ? "超出行数" : "未溢出"],
    ];
    formula = `${s.space}　·　${s.wrap}　·　overflow: ${s.overflow}`;
    tip = s.multi
      ? ["nowrap", "pre"].includes(s.space)
        ? "当前空白规则不允许自动折行。"
        : s.overflow !== "hidden"
          ? "将 overflow 设为 hidden，隐藏截断后的文字。"
          : m.clipped
            ? "实际内容超过 " + s.lines + " 行，已截断。"
            : "内容未超过行数上限。试着缩窄视口。"
      : s.ellipsis
        ? s.space !== "nowrap"
          ? "尝试 nowrap，将文字限制在一行。"
          : !["hidden", "clip"].includes(s.overflow)
            ? "设置 overflow: hidden 来裁切文字。"
            : !m.wide
              ? "还有足够空间，缩窄视口看看。"
              : "已满足单行省略的三个条件，文字确实超出可用宽度。"
        : m.wide
          ? "内容超宽。尝试 overflow-wrap: anywhere，或对照 nowrap 的效果。"
          : "调整空白和断词规则。拖动视口边缘，观察断行位置。";
  } else if (page === 3 && [3, 4].includes(index))
    tip = "此处标出组件边界。用字距和字重调整文字，切换手机视口检查换行。";
  else if (s.badge)
    tip = "行内标签可能撑高行框。此时只标出边界，面板显示文字的 CSS 行高。";
  else if (m.line < m.font)
    tip = "行高小于字号，字形可能互相覆盖。试着增加行高。";
  else if (key !== "line-height") tip = dict[key] || tip;
  if (!flow() && !fluid() && page !== 1)
    formula +=
      "　·　" + (s.badge ? "含行内标签" : "首个文本块 " + m.count + " 行");
  $("#tip span").textContent = tip;
  $("#legend").classList.toggle(
    "simple",
    s.badge || (page === 3 && [3, 4].includes(index)),
  );
  $("#refBadge").textContent =
    page === 1
      ? "子级对比"
      : fluid()
        ? "视口 " + s.w + "px"
        : flow()
          ? "文本边界"
          : px(m.font) + " / " + px(m.line);
  $("#explain h3").textContent = key;
  $("#explain p").textContent = dict[key] || dict["line-height"];
  $("#use").textContent =
    page === 1
      ? "试一试 · 把子级从 24px 改为 16px。"
      : flow()
        ? "试一试 · 固定文本，只改变一个换行条件。"
        : fluid()
          ? "试一试 · 比较手机和桌面字号。"
          : "提示 · 字体与可用字重取决于本机环境。";
  const diff = last
    ? Object.keys(s)
        .filter((k) => s[k] !== last[k])
        .map(
          (k) =>
            esc(property[k] || specs[k]?.[0] || labNames[k] || k) +
            "　" +
            esc(last[k]) +
            " → " +
            esc(s[k]),
        )
        .join("<br>")
    : "";
  $("#detail").innerHTML =
    tab === 0
      ? '<div class="facts">' +
        rows
          .map(([a, b]) => `<div><small>${a}</small><b>${b}</b></div>`)
          .join("") +
        "</div><p>" +
        formula +
        "</p>"
      : tab === 1
        ? diff || "调整参数后，这里会显示上次变化。"
        : `<b>${key}</b><p>${dict[key]}</p>`;
}
function fit() {
  const board = $("#board"),
    avail =
      board.clientWidth - parseFloat(getComputedStyle(board).paddingLeft) * 2;
  const height =
    innerWidth <= 1050
      ? 490
      : Math.max(
          176,
          innerHeight -
            412 -
            ($("#lesson").hidden ? 0 : $("#lesson").offsetHeight) -
            ($("#extras").hidden ? 0 : $("#extras").offsetHeight) -
            $("#samples").offsetHeight -
            (innerWidth < 1180 ? 24 : 0),
        );
  scale = full ? 1 : Math.min(1, avail / s.w, height / s.h);
  $("#space").style.width = $("#window").style.width = scale * s.w + "px";
  $("#space").style.height = scale * s.h + "px";
  $("#preview").style.transform = "scale(" + scale + ")";
  $("#ratio").textContent = Math.round(scale * 100) + "%";
  $("#window").classList.toggle("tiny", scale * s.w < 310);
  $("#dims").textContent = s.w + " × " + s.h + " px";
  $("#board").classList.toggle("full", full);
  $("#zoom").lastChild.textContent = full ? "原大" : "适应";
}
function render() {
  for (const el of all("[data-k]")) {
    let val = s[el.dataset.k];
    if (el.type === "checkbox") el.checked = val;
    else if (editing !== el) el.value = val;
  }
  if ($("#nline") && page !== 1) {
    const holder = $("#nline").closest(".row").nextElementSibling;
    if (holder?.classList.contains("shortcuts") && s.lu === "px")
      holder.outerHTML = presets("line");
  }
  if ($("#hex")) $("#hex").textContent = s.color;
  for (const el of all(
    "[data-set],[data-page],[data-tab],[data-code],[data-device]",
  )) {
    const a = el.dataset,
      on = a.set
        ? String(s[a.set]) === a.val
        : a.device
          ? +a.device === s.w
          : a.page != null
            ? +a.page === page
            : a.code != null
              ? +a.code === code
              : +a.tab === tab;
    el.classList.toggle("on", on);
    el.setAttribute("aria-pressed", on);
  }
  $("#undo").disabled = !undo.length;
  $("#redo").disabled = !redo.length;
  const b = build(s);
  result = draw($("#preview"), s, b, true);
  source = [b.core, b.css, b.html][code];
  if (flow() && code === 0)
    source = source
      .split("\n")
      .filter(
        (v) =>
          !/^  (font-family|font-weight|font-style|color|text-align|text-indent|text-transform|text-decoration|letter-spacing|word-spacing):/.test(
            v,
          ),
      )
      .join("\n")
      .replace("当前文本", "换行与溢出 · 全部样式见完整 CSS");
  $("#comments").disabled = code === 2;
  if (!$("#comments").checked && code !== 2)
    source = source.replace(/\/\*.*?\*\/\n/g, "");
  const prev = previous.split("\n"),
    lines = source.split("\n");
  $("#source").innerHTML = lines
    .map((v, i) => {
      const hot =
          v
            .trim()
            .startsWith(
              (focus === "line-clamp" ? "-webkit-line-clamp" : focus) + ":",
            ) ||
          (fluid() && v.includes("clamp(")),
        changed = previous && prev.length === lines.length && prev[i] !== v;
      return `<span class="line ${hot ? "hot" : ""} ${changed ? "edited" : ""}" data-n="${String(i + 1).padStart(2, "0")}"><span>${esc(v).replace(/^  ([\w-]+): (.*);$/, "  <b>$1</b>: <em>$2</em>;")}</span></span>`;
    })
    .join("");
  if (previous !== source) {
    const row = $("#source .edited") || $("#source .hot");
    if (row && code !== 2)
      $("#source").scrollTop = Math.max(
        0,
        row.offsetTop - $("#source").offsetTop - 90,
      );
  }
  previous = source;
  output = images(
    `<!doctype html>\n<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Typography Lab · 排版示例</title><style>\n${b.css}\n</style></head><body>\n${b.html}\n</body></html>`,
  );
  if (page === 4) grade();
  teaching();
  guidance(
    page === 1 ? "line-height" : fluid() ? "clamp()" : focus,
    $("#tip span").textContent,
  );
  inspect(result, beforeMetrics.get(last));
  fit();
  $("#toggle").setAttribute("aria-expanded", !$("#code").hidden);
}

function reset() {
  s = defaults();
  if (innerWidth <= 600) s.w = 375;
  undo = [];
  redo = [];
  hint = tab = code = 0;
  drag = editing = last = null;
  full = false;
  previous = "";
  focus = flow()
    ? s.multi
      ? "line-clamp"
      : s.ellipsis
        ? "text-overflow"
        : "overflow-wrap"
    : page === 4
      ? [
          "font-size",
          "font-weight",
          "line-height",
          "line-height",
          "letter-spacing",
          "text-align",
          "text-indent",
          "text-transform",
        ][index] || "line-height"
      : "line-height";
  folds.clear();
  for (const k of ["align", "decoration", "text", "viewport"]) folds.add(k);
  if (flow() || fluid()) {
    folds.add("font");
    folds.add("space");
  }
  if (page === 4) {
    if (index <= 1) folds.add("space");
    if (index >= 2 && index <= 7) folds.add("font");
    if (index >= 5) folds.add("space");
    if (index === 5 || index === 6) folds.delete("align");
    if (index === 7) folds.delete("decoration");
  }
  $("#detail").hidden = false;
  $("#fold").classList.remove("closed");
  $("#fold").setAttribute("aria-expanded", "true");
  lesson();
  panel();
  render();
  $("#preview").contentWindow.scrollTo(0, 0);
  $("aside").scrollTop = $("#lab").scrollTop = 0;
}
function save() {
  last = { ...s };
  beforeMetrics.set(last, result);
  undo.push(last);
  if (undo.length > 80) undo.shift();
  redo = [];
}
function rewind(a, b) {
  if (!a.length) return;
  last = { ...s };
  beforeMetrics.set(last, result);
  b.push(last);
  s = a.pop();
  panel();
  render();
}
function update(k, v) {
  if (property[k]) focus = property[k];
  if (k === "keep") {
    s.keep = v === "true";
    focus = "line-height";
    return;
  }
  if (k === "trial") {
    if (v === "back") {
      const init = defaults();
      for (const key of ["parent", "child", "line", "fixed"])
        s[key] = init[key];
    } else s[v] = s[v] === 20 ? defaults()[v] : 20;
    return;
  }
  if (k === "lu" && !s.keep) {
    s.lu = v;
    s.line = { 倍: 1.5, px: 24, "%": 150 }[v];
    return;
  }
  if (k === "lu") {
    const value = +linePixels().toFixed(8);
    s.line = +Number(
      v === "倍"
        ? value / result.font
        : v === "%"
          ? (value / result.font) * 100
          : value,
    ).toFixed(10);
  }
  if (k === "unit") s.size = +(result.font / (v === "px" ? 1 : 16)).toFixed(10);
  if (k === "demo") {
    s.intent = v;
    const long = v === "long",
      many = v === "many",
      one = v === "one";
    const lang = long ? "长单词" : many ? "描述" : one ? "溢出" : "空白";
    Object.assign(s, {
      lang,
      text: samples[lang],
      space: one ? "nowrap" : v === "blank" ? "pre-wrap" : "normal",
      wrap: "normal",
      breaks: "normal",
      overflow: many || one ? "hidden" : "visible",
      multi: many,
      ellipsis: one,
      lines: 3,
    });
    focus = one
      ? "text-overflow"
      : many
        ? "line-clamp"
        : long
          ? "overflow-wrap"
          : "white-space";
    return;
  }
  if (k === "lang") {
    s.text = samples[v];
    if (v === "基线" && page === 0) focus = "line-height";
    if (v === "标题" && page === 0) focus = "font-weight";
  }
  if (k === "text") s.lang = "自定义";
  if (k === "multi" && v) {
    s.ellipsis = false;
    s.intent = "many";
  }
  if (k === "ellipsis" && v) {
    s.multi = false;
    s.intent = "one";
  }
  s[k] = v;
}
function finish() {
  if (editing) {
    if (
      editing.type === "number" &&
      (editing.value === "" ||
        Math.abs(+editing.value - s[editing.dataset.k]) > 1e-6)
    )
      note("已按有效范围或步长调整");
    editing = null;
    render();
  }
}
$("#controls").oninput = (e) => {
  const el = e.target,
    k = el.dataset.k;
  if (!k || el.matches("select,[type=checkbox]")) return;
  if (editing !== el) {
    save();
    editing = el;
  }
  let v = el.value;
  if (specs[k]) {
    if (v === "") return;
    const [, min, max, step] = spec(k);
    v = cap(+v, min, max);
    if (el.type === "range" || ["lines", "w", "h", "weight"].includes(k))
      v = cap(round(Math.round(v / step) * step), min, max);
  }
  update(k, v);
  render();
};
$("#controls").onchange = (e) => {
  const el = e.target,
    k = el.dataset.k;
  if (!k) return;
  if (!el.matches("select,[type=checkbox]")) return finish();
  save();
  update(k, el.type === "checkbox" ? el.checked : el.value);
  panel();
  render();
};
$("#controls").addEventListener("focusout", finish);
$("#controls").ondblclick = (e) => {
  const label = e.target.closest("label[for]");
  if (!label) return;
  const k = label.htmlFor.slice(1);
  if (!specs[k]) return;
  finish();
  save();
  s[k] = defaults()[k];
  if (k === "line") s.lu = defaults().lu;
  if (k === "size") s.unit = defaults().unit;
  panel();
  render();
};
$("#controls").onkeydown = (e) => {
  const el = e.target,
    k = el.dataset.k;
  if (!specs[k]) return;
  if (e.key === "Enter") return el.blur();
  if (
    !["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key) ||
    (el.type === "number" && ["ArrowLeft", "ArrowRight"].includes(e.key))
  )
    return;
  e.preventDefault();
  finish();
  save();
  const [, min, max, step] = spec(k);
  update(
    k,
    cap(
      round(
        s[k] +
          (e.shiftKey
            ? {
                weight: 200,
                size: s.unit === "px" ? 5 : 0.25,
                letter: 1,
                word: 2,
                indent: 1,
                line: s.lu === "倍" ? 0.25 : step * 10,
              }[k] || step * 10
            : step) *
            (["ArrowUp", "ArrowRight"].includes(e.key) ? 1 : -1),
      ),
      min,
      max,
    ),
  );
  render();
};
$("#lesson").onchange = (e) => {
  index = +e.target.value;
  reset();
};
for (const id of ["guides", "comments"]) $("#" + id).onchange = render;
$("#devices").innerHTML = [
  [375, "手机"],
  [768, "平板"],
  [1280, "桌面"],
]
  .map(([w, l]) => `<button data-device="${w}">${l}</button>`)
  .join("");
$("#dict").innerHTML = Object.entries(dict)
  .map(([k, v]) => `<p><b>${k}</b><br>${v}</p>`)
  .join("");
document.onclick = async (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  if (btn.id === "boxRead") {
    if (s.box) {
      save();
      s.box = 0;
      render();
    }
    return;
  }
  if (btn.hasAttribute("data-locate")) {
    if (!btn.dataset.locate && page === 2) {
      $("#preview").contentDocument.querySelector("#textGrip").focus();
      $("#tip span").textContent =
        "拖动蓝色手柄或使用左右方向键，缩窄文字区域。";
      return;
    }
    folds.delete("wrap");
    panel();
    render();
    let k = btn.dataset.locate || "space";
    let el = $("#controls [data-k=" + k + "]") || $("#controls [data-k=multi]");
    if (el) {
      el.focus();
      el.scrollIntoView({ block: "nearest" });
    }
    return;
  }
  const d = btn.dataset,
    id = btn.id;
  if (d.page != null) {
    if (+d.page === page) return;
    page = +d.page;
    index = 0;
    return reset();
  }
  if (d.fold) {
    folds.has(d.fold) ? folds.delete(d.fold) : folds.add(d.fold);
    panel();
    return render();
  }
  if (d.tab != null) {
    tab = +d.tab;
    $("#detail").hidden = false;
    $("#fold").classList.remove("closed");
    $("#fold").setAttribute("aria-expanded", "true");
    return render();
  }
  if (d.code != null) {
    code = +d.code;
    previous = "";
    $("#source").scrollTop = 0;
    return render();
  }
  if (d.quick) {
    const k = d.quick,
      v = +d.num;
    if (s[k] !== v) {
      save();
      update(k, v);
      panel();
      render();
    }
    return;
  }
  if (d.device || d.set || d.reset) {
    if (d.set && String(s[d.set]) === d.val && d.set !== "lang") return;
    save();
    if (d.device) s.w = +d.device;
    if (d.set) update(d.set, d.val);
    if (d.reset) {
      const start = defaults();
      if (innerWidth <= 600) start.w = 375;
      for (const k of d.reset.split(" ")) s[k] = start[k];
    }
    panel();
    return render();
  }
  switch (id) {
    case "undo":
      return rewind(undo, redo);
    case "redo":
      return rewind(redo, undo);
    case "reset":
    case "again":
      return reset();
    case "next":
      index = (index + 1) % list().length;
      return reset();
    case "hint":
      hint = (hint + 1) % 4;
      grade();
      return fit();
    case "help":
    case "sheet":
      return $("dialog").showModal();
    case "close":
      return $("dialog").close();
    case "fold":
      $("#detail").hidden = !$("#detail").hidden;
      btn.classList.toggle("closed", $("#detail").hidden);
      btn.setAttribute("aria-expanded", !$("#detail").hidden);
      return fit();
    case "zoom":
      full = !full;
      return fit();
    case "backLab":
      return $("#lab").scrollIntoView();
    case "toggle":
      $("#code").hidden = innerWidth > 1050 && !$("#code").hidden;
      $("main").classList.toggle("wide", $("#code").hidden);
      btn.setAttribute("aria-expanded", !$("#code").hidden);
      fit();
      if (innerWidth <= 1050) $("#code").scrollIntoView();
      return;
    case "copy": {
      try {
        await navigator.clipboard.writeText(source);
      } catch {
        const area = document.createElement("textarea");
        document.body.append(area);
        area.value = source;
        area.select();
        let ok = false;
        try {
          ok = document.execCommand("copy");
        } catch {}
        area.remove();
        if (!ok) return note("请手动选择代码复制");
      }
      return note("已复制" + ["核心 CSS", "完整 CSS", "HTML"][code]);
    }
    case "export": {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([output], { type: "text/html" }));
      a.download = "typography-demo.html";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 3000);
      return note(
        output.includes("images/")
          ? "请将导出页放在 images 文件夹旁"
          : "已导出 HTML",
      );
    }
  }
};
for (const [id, k] of [
  ["resizeX", "w"],
  ["resizeY", "h"],
]) {
  const el = $("#" + id),
    axis = k === "w" ? "clientX" : "clientY";
  el.onpointerdown = (e) => {
    if (e.button || drag) return;
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    drag = {
      el,
      id: e.pointerId,
      start: e[axis],
      before: { ...s },
      scale,
      history: [...undo],
      future: redo,
      prev: last,
    };
  };
  el.onpointermove = (e) => {
    if (!drag || drag.el !== el) return;
    const diff = e[axis] - drag.start;
    if (!drag.changed && Math.abs(diff) < 2) return;
    if (!drag.changed) {
      save();
      drag.changed = true;
    }
    s[k] = cap(
      Math.round(drag.before[k] + (diff * (k === "w" ? 2 : 1)) / drag.scale),
      specs[k][1],
      specs[k][2],
    );
    render();
  };
  el.onlostpointercapture = () => {
    drag = null;
    render();
  };
  el.ondblclick = () => {
    save();
    s[k] = innerWidth <= 600 && k === "w" ? 375 : defaults()[k];
    render();
  };
  el.onkeydown = (e) => {
    if (!e.key.startsWith("Arrow")) return;
    e.preventDefault();
    save();
    s[k] = cap(
      s[k] +
        (e.shiftKey ? 10 : 1) *
          (["ArrowUp", "ArrowLeft"].includes(e.key) ? -1 : 1),
      specs[k][1],
      specs[k][2],
    );
    render();
  };
}
document.onkeydown = (e) => {
  if (drag && e.key === "Escape") {
    const d = drag;
    drag = null;
    s = d.before;
    last = d.prev;
    undo = d.history;
    redo = d.future;
    d.el.releasePointerCapture(d.id);
    render();
    return;
  }
  if (e.target.matches("input,select,textarea") || $("dialog").open) return;
  if ((e.ctrlKey || e.metaKey) && ["z", "y"].includes(e.key.toLowerCase())) {
    e.preventDefault();
    $(e.shiftKey || e.key.toLowerCase() === "y" ? "#redo" : "#undo").click();
  }
};

// 每次操作只保存起点，跨单位换算使用未格式化的值。
const beforeMetrics = new WeakMap();
const glyphs = {
  left: "M3 5h18M3 10h12M3 15h18M3 20h10",
  right: "M3 5h18M9 10h12M3 15h18M11 20h10",
  center: "M3 5h18M6 10h12M3 15h18M7 20h10",
  justify: "M3 5h18M3 10h18M3 15h18M3 20h18",
  bold: "M6 4h7a4 4 0 0 1 0 8H6zm0 8h8a4 4 0 0 1 0 8H6z",
  italic: "M10 4h9M5 20h9M14 4l-5 16",
  underline: "M6 4v7a6 6 0 0 0 12 0V4M4 21h16",
  "line-through":
    "M18 6c-1-4-12-4-12 1 0 2 2 3 5 4M3 12h18M15 13c7 4-3 12-10 5",
  overline: "M4 3h16M6 21l6-14 6 14M8 16h8",
  none: "M5 5l14 14M19 5 5 19",
};
Object.assign(paths, glyphs);
function presets(k) {
  const data = {
    size: [14, 16, 20, 24, 32, 48],
    weight: [300, 400, 500, 600, 700, 900],
    line: [1, 1.2, 1.5, 1.8, 2],
    letter: [-1, 0, 1, 2],
    word: [0, 2, 4, 8],
    indent: [0, 1, 2],
  }[k];
  if (!data) return "";
  const unit = k === "line" ? s.lu : k === "size" ? s.unit : spec(k)[4];
  const font = fluid()
    ? cap((s.w * s.rate) / 100, s.low, s.high)
    : s.size * (s.unit === "px" ? 1 : 16);
  return (
    '<div class="shortcuts">' +
    data
      .map((a) => {
        const v =
          k === "size" && unit !== "px"
            ? a / 16
            : k === "line"
              ? +(a * (unit === "%" ? 100 : unit === "px" ? font : 1)).toFixed(
                  7,
                )
              : a;
        return `<button data-quick="${k}" data-num="${v}" title="${specs[k][0]} ${v}${unit}">${round(v)}</button>`;
      })
      .join("") +
    "</div>"
  );
}
const summaries = [
  "字号决定 em 长度，不等于字形高度。",
  "700 表示粗体，实际字形取决于字体。",
  "无单位行高会把倍数传给子级。",
  "28 ÷ 16 = 1.75，百分比也可写 175%。",
  "字符间距会改变一行能容纳的文字量。",
  "居中控制的是行内内容。",
  "2em 随当前字号变化。",
  "大小写转换不改动原始文本。",
  "长词可以在必要时断开。",
  "不换行、裁切和省略标记需要配合使用。",
  "多行截断同时需要行数上限和足够长的内容。",
  "字号随视口变化，并受最小值和最大值约束。",
];
const examples = {
  "font-family": [
    "font-family: Arial, sans-serif;",
    "指定备用字体，避免个别字符缺失。",
  ],
  "font-size": [
    "font-size: 1.25rem;",
    "rem 参考根字号，em 用于字号时参考父级。",
  ],
  "font-weight": ["font-weight: 700;", "比较 400 与 700，留意可用字重。"],
  "line-height": [
    "line-height: 1.5;",
    "正文可从 1.5～1.8 倍开始试，标题可试 1.1～1.4 倍。",
  ],
  "letter-spacing": ["letter-spacing: 1px;", "适合微调标题，负值过大会重叠。"],
  "word-spacing": ["word-spacing: 4px;", "切换英文文本观察单词间的空格。"],
  "text-align": ["text-align: center;", "适合短标题，长段落应兼顾阅读。"],
  "text-indent": [
    "text-indent: 2em;",
    "缩进相对当前字号，不保证恰好是两个字形。",
  ],
  "text-transform": [
    "text-transform: uppercase;",
    "用于英文按钮，不转换汉字。",
  ],
  "vertical-align": [
    "vertical-align: middle;",
    "用于行内标签，无法让整个块级盒子居中。",
  ],
  "white-space": ["white-space: pre-wrap;", "对照 normal 观察连续空格。"],
  "overflow-wrap": ["overflow-wrap: anywhere;", "适合长网址和产品编号。"],
  "word-break": ["word-break: normal;", "优先保留正常断词，避免切碎所有单词。"],
  "text-overflow": [
    "text-overflow: ellipsis;",
    "单行标题还需不换行、裁切以及实际溢出。",
  ],
  "line-clamp": [
    "-webkit-line-clamp: 3;",
    "配合纵向 -webkit-box 和 overflow: hidden。",
  ],
  "clamp()": [
    "font-size: clamp(20px, 4vw, 40px);",
    "用手机和桌面视口验证两个边界。",
  ],
  "font-style": ["font-style: italic;", "英文引文可以尝试斜体。"],
  color: ["color: #253453;", "注意背景色与文字颜色的对比。"],
  "text-decoration": ["text-decoration: underline;", "下划线可帮助识别链接。"],
  "margin-top": ["margin-top: 1em;", "段落间距与行高分别控制。"],
};
function rules(m) {
  const multiple =
    page === 4 && index === 9
      ? false
      : s.multi ||
        (page === 4 && index === 10) ||
        (page === 3 && index === 6 && !s.ellipsis) ||
        (!s.ellipsis && s.intent === "many");
  const single =
    !multiple &&
    (s.ellipsis ||
      s.intent === "one" ||
      s.space === "nowrap" ||
      (page === 4 && index === 9) ||
      (page === 3 && index === 5));
  if (!multiple && !single) return [];
  return multiple
    ? [
        ["允许折行", !["nowrap", "pre"].includes(s.space)],
        ["纵向盒", s.multi && m.vertical],
        [
          "行数 " + (page === 4 ? "3" : s.lines),
          s.multi && m.clamp === String(page === 4 ? 3 : s.lines),
        ],
        ["隐藏溢出", m.overflow === "hidden"],
        ["实际截断", m.clipped && m.count === s.lines],
      ]
    : [
        ["宽度受限", m.width > 0 && m.width <= s.w],
        ["文字超宽", m.full > m.width + 0.5],
        ["不换行", s.space === "nowrap"],
        ["裁切", ["hidden", "clip"].includes(m.overflow)],
        ["省略标记", m.ellipsis === "ellipsis"],
      ];
}
function deltaTable(prev, m) {
  const items =
    page === 1
      ? ["无单位", "固定长度", "百分比"].map((t, i) => [
          t,
          px(prev.all[i].line),
          px(m.all[i].line),
        ])
      : [
          ["字号", px(prev.font), px(m.font)],
          ["行高", px(prev.line), px(m.line)],
          ["行数", prev.count, m.count],
          ["文本高度", px(prev.height), px(m.height)],
          ["可用宽度", px(prev.width), px(m.width)],
        ];
  return (
    '<div class="deltas">' +
    items
      .map(
        ([k, a, b]) =>
          `<div class="${a !== b ? "changed" : ""}"><small>${k}</small><b>${a} → ${b}</b></div>`,
      )
      .join("") +
    "</div>"
  );
}
function guidance(key, tip) {
  const m = result,
    prev = beforeMetrics.get(last),
    facts = rules(m);
  const info = examples[key] || examples["line-height"];
  $("#use").innerHTML = `<code>${esc(info[0])}</code><div>${info[1]}</div>`;
  const aux = $("#extras");
  aux.hidden = !flow() || !facts.length;
  if (!aux.hidden) {
    aux.innerHTML =
      "<b>条件检查</b>" +
      facts
        .map(
          ([label, ok]) =>
            `<span class="${ok ? "yes" : "missing"}">${ok ? "✓" : "×"} ${label}</span>`,
        )
        .join("");
    if (!s.multi && !s.ellipsis)
      tip =
        facts[0][0] === "允许折行"
          ? "多行截断已关闭。打开后再检查行数与溢出。"
          : "省略标记未启用。即使文字已被裁切，末尾也不会出现省略号。";
  }
  if (
    flow() &&
    s.space === "nowrap" &&
    !s.ellipsis &&
    !s.multi &&
    s.intent !== "one" &&
    index !== 9
  )
    tip = "nowrap 已禁止自动折行。先切回 normal，再测试长单词。";
  if (!flow() && page !== 1) {
    if (key === "word-spacing" && !/\s/.test(s.text))
      tip = "这段文字没有空格，单词间距可能看不出变化。试试英文。";
    else if (key === "text-transform" && !/[A-Za-z]/.test(s.text))
      tip = "这段文字没有英文字母。切换英文或混排，观察大小写。";
    else if (s.letter <= -2 && key === "letter-spacing")
      tip = "字符间距为负，字形可能互相覆盖。";
  }
  if (
    prev &&
    last.lu !== s.lu &&
    s.keep &&
    page !== 1 &&
    last.unit === s.unit &&
    last.size === s.size &&
    last.line !== s.line &&
    Math.abs(prev.line - m.line) < 0.05
  ) {
    tip =
      "保持行高　" +
      (s.lu === "px"
        ? "直接使用 " + px(m.line)
        : px(prev.line) +
          " ÷ " +
          px(m.font) +
          (s.lu === "%" ? " × 100" : "") +
          " ≈ " +
          s.line +
          (s.lu === "%" ? "%" : " 倍")) +
      "。改变字号再比较。";
  } else if (prev && page !== 1 && s.w !== last.w) {
    tip = `可用宽度 ${px(prev.width)} → ${px(m.width)}，行数 ${prev.count} → ${m.count}，文本高度 ${px(m.height)}。${m.wide ? "存在横向溢出。" : m.clipped ? "超出行数限制。" : "未检测到溢出。"}`;
  } else if (
    prev &&
    page === 0 &&
    m.font !== prev.font &&
    last.lu === s.lu &&
    last.line === s.line
  ) {
    tip = `字号 ${px(prev.font)} → ${px(m.font)}，${s.lu === "px" ? "固定行高保持 " + px(m.line) : "行高 " + px(prev.line) + " → " + px(m.line)}，行数 ${prev.count} → ${m.count}。`;
  }
  $("#tip span").textContent = tip;
  const summary = $("#detail");
  if (tab === 1 && prev)
    summary.insertAdjacentHTML("afterbegin", deltaTable(prev, m));
  if (tab === 0 && page === 0)
    summary.querySelector("p").textContent +=
      `　·　额外行距 ${px(m.line)} − ${px(m.font)} = ${px(m.line - m.font)}`;
  if (tab === 0 && page === 1)
    summary.querySelector("p").textContent =
      `子级 ${s.child} × ${s.line} = ${px(m.line)}　·　继承 ${px(s.fixed)}　·　父级 ${s.parent} × ${round(s.line * 100)}% ≈ ${px(m.all[2].line)}`;
  if (prev && m.count !== prev.count && page !== 1)
    $("#refBadge").textContent = `${prev.count} → ${m.count} 行`;
  $("#refBadge").classList.toggle(
    "flash",
    !!prev && m.count !== prev.count && page !== 1,
  );
  for (const el of all("[data-quick]")) {
    const k = el.dataset.quick;
    el.classList.toggle(
      "chosen",
      Math.abs(s[k] - Number(el.dataset.num)) < 1e-5,
    );
  }
  for (const el of all(".pair label"))
    el.classList.toggle("accent", property[el.htmlFor.slice(1)] === key);
}
function annotate(overlay, r, font, line, d) {
  const el = d.createElement("div"),
    left = r.left + d.defaultView.scrollX,
    top = r.top + d.defaultView.scrollY;
  el.style.cssText = `position:absolute;left:${left}px;top:${top}px;width:${r.width}px;font:600 12px/18px Arial,sans-serif;white-space:nowrap`;
  const bar = (pos, h, col, y) =>
    `<i style="position:absolute;${pos}: -12px;top:${y}px;width:7px;height:${h}px;border-block:1px solid ${col};border-${pos}:2px solid ${col}"></i>`;
  el.innerHTML =
    bar("left", line, "#317acc", 0) +
    (font <= line ? bar("right", font, "#7652d1", (line - font) / 2) : "") +
    `<div style="position:absolute;top:${-26 - Math.max(0, (font - line) / 2)}px;display:flex;justify-content:space-between;width:${Math.max(r.width, Math.min(294, d.documentElement.clientWidth * 0.86))}px;left:50%;transform:translateX(-50%);font-size:${r.width < 330 ? 10 : 12}px"><span style="color:#2065ad">行高 ${px(line)}</span><span style="color:#64748b">额外行距 ${px(line - font)}</span><span style="color:#6744c7">字号 ${px(font)}</span></div>`;
  overlay.append(el);
  if (baseDemo(s)) showLeading(d, overlay, r, line, font, el);
}

// 基线示范用零高度行内块定位每行的实际基线，其他文本使用同字体参照。
const guideLevel = () => $("#guides").value;
const baseDemo = (x) => page === 0 && x.lang === "基线";
const canResize = () => page === 0 || page === 2;

const labNames = {
  lu: "行高单位",
  lang: "样本",
  text: "预览文字",
  keep: "保持行高",
  box: "容器宽度",
  intent: "实验",
};
function markDistance(d, el, overlay, r, dy, line, font) {
  const probes = [...el.querySelectorAll(".pin")];
  if (probes.length !== 2 || s.badge) return;
  const ys = probes.map((e) => e.getBoundingClientRect().top - r.top);
  const gap = ys[1] - ys[0];
  const wrap = d.createElement("div");
  wrap.style.cssText = `position:absolute;left:${r.x + d.defaultView.scrollX}px;top:${dy}px;width:${r.width}px;height:${r.height}px;font:600 13px/1.4 Arial,sans-serif;color:#a64612`;
  let html = ys
    .map(
      (y, i) =>
        `<div style="position:absolute;top:${y}px;left:0;right:0;border-top:1.5px solid #e47c32"></div>`,
    )
    .join("");
  const room =
    r.width > font * 3.3 + 110 &&
    s.align === "left" &&
    s.indent === 0 &&
    s.letter <= 4;
  if (guideLevel() === "detail" && room && gap >= 24) {
    html += `<div style="position:absolute;top:${ys[0]}px;right:24px;width:1.5px;height:${gap}px;background:#de741f"><i style="position:absolute;left:-3px;top:0;border:solid #de741f;border-width:2px 2px 0 0;width:6px;height:6px;transform:rotate(-45deg)"></i><i style="position:absolute;bottom:0;left:-3px;border:solid #de741f;border-width:2px 2px 0 0;width:6px;height:6px;transform:rotate(135deg)"></i></div><span style="position:absolute;right:36px;top:${(ys[0] + ys[1]) / 2}px;transform:translateY(-50%);background:#fff5e9;padding:1px 7px;border-radius:4px">相距 ${px(gap)}</span>`;
    if (r.width > font * 3.3 + 340 && gap > 37)
      html += ys
        .map(
          (y, i) =>
            `<span style="position:absolute;right:155px;top:${y - 21}px;font-size:12px">第${i + 1}行基线</span>`,
        )
        .join("");
  }
  wrap.innerHTML = html;
  overlay.append(wrap);
}
function setupGrip(d, el, r, x) {
  let g = d.querySelector("#textGrip");
  if (!g) {
    g = d.createElement("button");
    g.id = "textGrip";
    g.textContent = "Ⅱ";
    g.title = "拖动改变文本宽度 · 双击恢复自适应";
    g.setAttribute("aria-label", g.title);
    g.style.cssText =
      "position:absolute;touch-action:none;cursor:ew-resize;z-index:6;background:#3074da;color:white;border:2px solid white;box-shadow:0 1px 5px #14296733;border-radius:8px;width:17px;height:36px;padding:0;font:12px Arial";
    d.body.append(g);
    g.onpointerdown = (e) => {
      if (drag || e.button) return;
      e.preventDefault();
      g.focus({ preventScroll: true });
      g.setPointerCapture(e.pointerId);
      drag = {
        el: g,
        id: e.pointerId,
        start: e.clientX,
        before: { ...s },
        width: result.width,
        history: [...undo],
        future: redo,
        prev: last,
      };
    };
    g.onpointermove = (e) => {
      if (!drag || drag.el !== g) return;
      const move = e.clientX - drag.start;
      if (!drag.changed && Math.abs(move) < 1) return;
      if (!drag.changed) {
        save();
        drag.changed = true;
      }
      s.box = cap(
        Math.round(drag.width + move * 2),
        110,
        Math.ceil(Math.min(s.w * 0.86, 940)),
      );
      render();
    };
    g.onlostpointercapture = () => {
      if (drag?.el === g) {
        drag = null;
        render();
      }
    };
    g.ondblclick = () => {
      if (s.box) {
        save();
        s.box = 0;
        render();
      }
    };
    g.onkeydown = (e) => {
      if (e.key === "Escape") {
        document.onkeydown(e);
        return;
      }
      if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
      e.preventDefault();
      save();
      s.box = cap(
        Math.round(result.width) +
          (e.key === "ArrowLeft" ? -1 : 1) * (e.shiftKey ? 10 : 1),
        110,
        Math.ceil(s.w * 0.86),
      );
      render();
    };
  }
  g.hidden = !canResize() || guideLevel() === "clean";
  g.style.left = r.right + d.defaultView.scrollX + 3 + "px";
  g.style.top =
    r.top +
    d.defaultView.scrollY +
    Math.min(Math.max(r.height / 2, 18), x.h * 0.62) -
    18 +
    "px";
}
function inspect(m, prev) {
  const level = guideLevel(),
    tip = $("#tip span"),
    detail = $("#detail");
  $("#legend").dataset.level = level;
  $("#legendHelp").hidden = true;
  $("#leadingKey").hidden = !m.all.some((a) => a.line > a.font);
  $("#legend span:nth-of-type(2)").hidden = !m.all.some(
    (a) => a.line >= a.font,
  );
  if (page === 0 && level === "detail" && tab === 0 && !baseDemo(s) && !s.badge)
    detail.querySelector("p").textContent +=
      `　·　上下各 ${px((m.line - m.font) / 2)}`;
  const active = canResize();
  $("#boxRead").hidden = !active;
  if (active)
    $("#boxRead").textContent =
      "文本 " + round(m.width).toFixed(0) + "px" + (s.box ? " · 复原" : "");
  $("#boxRead").disabled = !s.box;
  if (page === 1 && prev) {
    const changed = m.all.map(
      (a, i) => Math.abs(a.line - prev.all[i].line) > 0.001,
    );
    const names = ["无单位", "固定长度", "百分比"];
    const cards = $("#preview").contentDocument.querySelectorAll(".parent");
    changed.forEach((yes, i) => {
      if (yes && level !== "clean")
        cards[i].style.boxShadow = "0 0 0 2px #7361de";
      else cards[i].style.boxShadow = "";
    });
    const diff = changed
      .map((yes, i) =>
        yes
          ? names[i] + " " + px(prev.all[i].line) + " → " + px(m.all[i].line)
          : "",
      )
      .filter(Boolean);
    if (diff.length)
      tip.textContent =
        diff.join("，") +
        "。" +
        (last.parent !== s.parent && last.child === s.child
          ? "父级先用自己的字号计算百分比，子级继承这个长度。"
          : last.child !== s.child && last.parent === s.parent
            ? "子级用自己的字号乘继承的倍数，已算好的长度保持不变。"
            : "对照每组父级声明，观察继承结果。");
    if (tab === 0)
      all("#detail .facts div").forEach((t, i) =>
        t.classList.toggle("updated", changed[i]),
      );
  }
  if (baseDemo(s) && !s.badge) {
    const gap = m.gap;
    tip.textContent =
      level === "clean"
        ? "选「基础辅助」看橙色基线。A 的底部靠近它，g、y、p 的尾部会伸到它下方。"
        : `橙线是字母的基线。A 的底部靠近它，g、y、p 的尾部伸到线下。${gap > 0 ? "两条线相距 " + px(gap) + "。" : ""}`;
    if (
      prev &&
      last.lang === s.lang &&
      m.line !== prev.line &&
      level !== "clean"
    )
      tip.textContent = `两行基线间距由 ${px(prev.gap || prev.line)} 变为 ${px(gap)}。${m.font === prev.font ? "字号没变，字母仍然靠着各自的基线。" : "字号也变了，比较字形和两线间距。"}`;
    if (m.line < m.font) tip.textContent += " 行高小于字号，字形可能重叠。";
    if (
      prev &&
      last.lu !== s.lu &&
      s.keep &&
      Math.abs(prev.line - m.line) < 0.05
    )
      tip.textContent = `行高保持 ${px(m.line)}　·　${px(m.line)} ÷ ${px(m.font)} ≈ ${round(m.line / m.font)} 倍。再改变字号，看看间距会不会变。`;
    if (
      level === "detail" &&
      (focus === "line-height" || m.line <= m.font) &&
      (!prev || last.lu === s.lu)
    )
      tip.textContent =
        m.line < m.font
          ? "行高小于字号，上下各压缩 " +
            px((m.font - m.line) / 2) +
            "。字形可能重叠，负数表示压缩量。"
          : m.line === m.font
            ? "行高等于字号，上下各增加 0px。字形本身仍可能带有留白。"
            : "浅紫色带表示字号，浅绿色带表示上下均分的额外行距。g、y、p 的尾部伸到橙色基线下方。";
    if (level === "detail" && m.line > m.font && focus === "font-size")
      tip.textContent = `字号区域变为 ${px(m.font)}，上下各分得 ${px((m.line - m.font) / 2)}。字形的可见高度会随字体变化。`;
    if (!m.gap) tip.textContent = "当前没有可测的两条基线。";
    if (tab === 0)
      detail.querySelector("p").textContent =
        `${s.lu === "px" ? "固定行高 " + px(s.line) : px(m.font) + " × " + round(s.line) + (s.lu === "%" ? "%" : "") + (Math.abs((round(m.font) * round(s.line)) / (s.lu === "%" ? 100 : 1) - round(m.line)) < 1e-8 ? " = " : " ≈ ") + px(m.line)}　·　两条基线实测相距 ${px(gap)}　·　行高减字号并不直接表示字形间的空白。`;
    if (tab === 2)
      detail.innerHTML =
        "<b>基线是字形排齐的参照线</b><p>辅助线是实验室额外画的标记。蓝色行框表示一行的空间，橙线标出字母排齐的位置。用行高减去字号，再除以 2，就得到上下各自分到的量。字形本身也可能有留白。调大行高会把相邻的行拉开。中文方块字不一定贴着这条线。</p>";
    if (level === "detail" && tab === 0)
      detail.querySelector("p").textContent =
        detail.querySelector("p").textContent.split("　·　")[0] +
        `　·　每侧 (${round(m.line)} − ${round(m.font)}) ÷ 2 ${Math.abs((round(m.line) - round(m.font)) / 2 - round((m.line - m.font) / 2)) < 1e-7 ? "=" : "≈"} ${px((m.line - m.font) / 2)}　·　基线间距实测 ${px(gap)}` +
        (Math.abs(gap - m.line) > 0.0005 ? "（浏览器按亚像素取整）" : "");
    if (focus === "line-height") {
      $("#explain h3").textContent = "基线与行高 · line-height";
      $("#explain p").textContent =
        "橙线标出字母排齐的位置。固定字号，试着把行高从 1 倍调到 2 倍，观察上下各分到多少空间。";
    }
  }
  if (
    page === 0 &&
    !baseDemo(s) &&
    prev &&
    prev.count !== m.count &&
    s.text === last.text
  )
    tip.textContent = `可用宽度 ${px(prev.width)} → ${px(m.width)}，行数 ${prev.count} → ${m.count}，文本高度 ${px(prev.height)} → ${px(m.height)}。`;
  if (page === 0 && prev && s.box !== last.box)
    tip.textContent = `文本宽度 ${px(prev.width)} → ${px(m.width)}，行数 ${prev.count} → ${m.count}，高度 ${px(prev.height)} → ${px(m.height)}。${m.wide ? "文字超出边界。" : ""}`;
  if (page === 0 && tab === 0 && !baseDemo(s))
    detail.querySelector("p").textContent += `　·　文本高 ${px(m.height)}`;
  if (flow()) {
    const facts = rules(m),
      many = facts[0]?.[0] === "允许折行",
      ex = $("#extras");
    if (facts.length) {
      const need = many
        ? m.total > (page === 4 && index === 10 ? 3 : s.lines)
        : m.full > m.width + 0.5;
      const ok = facts.every((f) => f[1]),
        state = ok ? "已生效" : !need ? "无需截断" : "条件未满足";
      ex.innerHTML =
        `<b class="${ok ? "yes" : need ? "missing" : "neutral"}">${state}</b>` +
        facts
          .map(([name, yes], i) => {
            const target = (
              many
                ? ["space", "multi", "lines", "overflow", "multi"]
                : ["", "space", "space", "overflow", "ellipsis"]
            )[i];
            const name2 = (
              many
                ? [s.space, "纵向盒", name, s.overflow, "实际截断"]
                : [
                    "宽 " + Math.round(m.width),
                    "全文 " + Math.round(m.full),
                    s.space,
                    s.overflow,
                    m.ellipsis,
                  ]
            )[i];
            return `<button data-locate="${target}" title="${name}" class="${!need && !yes ? "neutral" : yes ? "yes" : "missing"}">${!need && !yes ? "·" : yes ? "✓" : "×"} ${name2}</button>`;
          })
          .join("");
      if (!need && !ok)
        tip.textContent =
          "内容可以完整显示。试着缩窄容器或增加文字，看看何时需要截断。";
      else if (ok)
        tip.textContent = many
          ? `全文约 ${m.total} 行，显示 ${m.count} 行，隐藏约 ${m.total - m.count} 行。`
          : `单行内容比容器宽约 ${px(Math.max(0, m.full - m.width))}。尝试关闭省略号，观察末尾变化。`;
      else if (
        !many &&
        s.space === "nowrap" &&
        !["hidden", "clip"].includes(m.overflow)
      )
        tip.textContent = `文字超宽约 ${px(m.full - m.width)}，当前 overflow 为 ${s.overflow}。点击条件定位到溢出设置。`;
      if (tab === 0)
        detail.querySelector("p").textContent = many
          ? `同宽完整内容约 ${m.total} 行　·　当前 ${m.count} 行　·　隐藏约 ${Math.max(0, m.total - m.count)} 行`
          : `不换行全文约 ${px(m.full)}　·　可用 ${px(m.width)}　·　超出约 ${px(Math.max(0, m.full - m.width))}`;
    }
  }
  if (
    page === 4 &&
    index === 2 &&
    s.lu === "px" &&
    Math.abs(m.line - m.font * 1.5) < 0.05 &&
    !hint
  )
    $("#feedback").textContent =
      "当前行高正确，但固定长度不会随字号变化。请尝试无单位倍率。";
  const pair = {
    "font-size": "字号控制字体大小，行高控制每行空间。",
    "letter-spacing": "字符间距影响字符，单词间距主要影响空格。",
    "word-spacing": "对比中文和英文，看看空格在哪里。",
    "margin-top": "行高改变段落内部，外边距改变段落之间。",
    "overflow-wrap": "anywhere 在需要时断词，break-all 可在更多位置断开。",
    "word-break": "对比长词折行与强制断词。",
    "white-space": "white-space 控制换行，text-overflow 控制裁切处的标记。",
    "text-overflow": "ellipsis 只控制标记，不会自动禁止换行。",
  };
  if (pair[focus] && !fluid() && page !== 1)
    $("#use div").textContent = pair[focus];
}

// 半行距按计算字号分配，独立于字形墨迹范围。
function showLeading(d, overlay, r, line, font, el) {
  const half = (line - font) / 2,
    neg = half < 0,
    room =
      r.width > font * 3.5 + 380 &&
      s.align === "left" &&
      !s.indent &&
      s.letter <= 4 &&
      font >= 28;
  if (
    room &&
    half >= 2 &&
    font + half >= 37 &&
    r.width * 0.33 > font * 2.9 + 14
  ) {
    const index = Math.round(r.width * 0.33);
    const note = (y, h, text, color, dy) =>
      `<div style="position:absolute;left:${index}px;top:${y}px;box-sizing:border-box;width:6px;height:${h}px;border-left:1.5px solid;border-block:1px solid;color:${color}"><span style="position:absolute;left:10px;top:calc(50% + ${dy}px);transform:translateY(-50%);font-size:11px;background:#ffffffda;padding:0 4px;border-radius:4px">${text}</span></div>`;
    el.insertAdjacentHTML(
      "beforeend",
      note(0, half, "上方 " + px(half), "#00775f", 0) +
        note(half, font, "字号区域 " + px(font), "#5944bd", 0) +
        note(line - half, half, "下方 " + px(half), "#00775f", 0),
    );
  }
  const strip = d.createElement("div"),
    w = Math.min(536, d.documentElement.clientWidth * 0.88),
    small = w < 405;
  strip.id = "formula";
  strip.style.cssText = `position:absolute;top:${r.bottom + d.defaultView.scrollY + 17 + Math.max(0, -half)}px;left:50%;transform:translateX(-50%);width:${w}px;display:grid;grid-template-columns:1fr auto 1fr auto 1fr auto 1fr;gap:${small ? 3 : 9}px;align-items:center;text-align:center;font:600 ${small ? 12 : 15}px/1.4 Arial,sans-serif;color:#6c7a90`;
  const part = (label, v, fg, bg) =>
    `<div style="background:${bg};color:${fg};padding:5px 0;border-radius:7px"><div style="font-size:${small ? 10 : 12}px;font-weight:400">${label}</div><strong style="font-size:${small && px(v).length > 6 ? 10 : small ? 12 : 15}px">${px(v)}</strong></div>`;
  const space = (label) =>
    part(
      label + (neg ? "压缩" : small ? "空间" : "额外空间"),
      Math.abs(half),
      neg ? "#9e4818" : "#00705e",
      neg ? "#fff2e3" : "#e7f8f3",
    );
  const size = part("字号区域", font, "#5d45c5", "#f1eeff");
  const eq =
    Math.abs(round(half) * 2 + round(font) - round(line)) < 1e-7 ? "=" : "≈";
  strip.innerHTML =
    (neg
      ? size + "<b>−</b>" + space("上方") + "<b>−</b>"
      : space("上方") + "<b>+</b>" + size + "<b>+</b>") +
    space("下方") +
    "<b>" +
    eq +
    "</b>" +
    part("行高", line, "#245da4", "#e9f3ff");
  overlay.append(strip);
}
const legendTips = [
  "蓝线标出每行的边界。相同字体样式的简单文本中，相邻基线的距离通常等于行高。",
  "紫色带按 font-size 绘制。字母有高有低，字形不一定填满这个区域。",
  "橙线是字母排齐的参照线。A 靠近它，g、y、p 的尾部伸到线下。",
  "绿色带表示上下均分的额外行距，每侧为（行高 − 字号）÷ 2。它和字形之间实际可见的空白可能不同。",
];
const helpBox = $("#legendHelp");
all("#legend span").forEach((item, i) => {
  item.tabIndex = 0;
  item.setAttribute("aria-label", item.textContent + "。" + legendTips[i]);
  const show = () => {
    helpBox.textContent = legendTips[i];
    helpBox.hidden = false;
    const r = item.getBoundingClientRect();
    helpBox.style.left =
      cap(
        r.left + r.width / 2 - helpBox.offsetWidth / 2,
        8,
        innerWidth - helpBox.offsetWidth - 8,
      ) + "px";
    helpBox.style.top =
      (r.top > helpBox.offsetHeight + 10
        ? r.top - helpBox.offsetHeight - 8
        : r.bottom + 8) + "px";
  };
  item.onmouseenter = item.onfocus = item.onclick = show;
  item.onmouseleave = item.onblur = () => (helpBox.hidden = true);
  item.onkeydown = (e) => {
    if (e.key === "Escape") helpBox.hidden = true;
  };
});
document.addEventListener("pointerdown", (e) => {
  if (!e.target.closest("#legend span")) helpBox.hidden = true;
});
document.addEventListener("scroll", () => (helpBox.hidden = true), true);

window.onresize = fit;
reset();
