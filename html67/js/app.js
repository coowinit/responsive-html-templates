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
const names = { c: "内容", a: "内边距", b: "边框", m: "外边距" },
  props = { c: "Content", a: "Padding", b: "Border", m: "Margin" },
  sides = ["上", "右", "下", "左"],
  keys = Object.keys(names);
const four = (n) => [n, n, n, n],
  defaults = () => ({
    w: 320,
    h: 144,
    a: four(40),
    b: four(8),
    m: four(40),
    box: false,
    outline: false,
    link: { a: true, b: true, m: true },
  });
const max = { w: 800, h: 500, a: 120, b: 40, m: 140 },
  min = (k) => (k === "w" ? 60 : k === "h" ? 40 : 0);
let s = defaults(),
  view = 0,
  axis = 0,
  tab = 0,
  focus = "a",
  attr = "a",
  full = false,
  drag = null,
  source = "",
  html = "",
  timer;
let past = [],
  future = [],
  index = 0,
  done = new Set(),
  fold = new Set();
const dims = (box = s.box, state = s) => {
  const pair = (k) => [state[k][1] + state[k][3], state[k][0] + state[k][2]],
    plus = (a, b) => a.map((v, i) => v + b[i]);
  const extra = plus(pair("a"), pair("b")),
    c = [state.w, state.h].map((v, i) => Math.max(0, v - (box ? extra[i] : 0))),
    a = plus(c, pair("a")),
    b = plus(a, pair("b"));
  return { c, a, b, m: plus(b, pair("m")) };
};
let ruler = "b",
  sheet = 0,
  collapsed = false,
  previous = null,
  hint = false,
  analysisMode = false,
  tour = -1,
  backup,
  sandboxState;
const eq = (k, v) => s[k].join() === (Array.isArray(v) ? v : four(v)).join();
const exercises = [
  [
    "四边留白",
    "四边内边距都设为 20px。",
    { a: four(8) },
    () => eq("a", 20),
    "保持链条联动，调节任意一边。",
  ],
  [
    "上下与左右",
    "上下内边距 20px，左右 40px。",
    { a: four(10) },
    () => eq("a", [20, 40, 20, 40]),
    "点击链条取消联动，分别设置四边。",
  ],
  [
    "左侧留白",
    "只保留左侧 32px 外边距，其余三侧为 0。",
    { m: four(0) },
    () => eq("m", [0, 0, 0, 32]),
    "使用四值简写时，第 4 个值代表左侧。",
    "m",
  ],
  [
    "四值简写",
    "按上、右、下、左依次设置内边距为 8、16、24、32px。",
    {},
    () => eq("a", [8, 16, 24, 32]),
    "从上方开始，顺时针调整。",
  ],
  [
    "四边边框",
    "让四边边框都为 5px。",
    { b: four(1) },
    () => eq("b", 5),
    "调整 border-width，观察宽度变化。",
    "b",
  ],
  [
    "反推声明宽度",
    "用 content-box，左右内边距各 20px、边框各 5px，使边框盒宽 300px。",
    { w: 300, a: four(20), b: four(5) },
    () =>
      !s.box &&
      [1, 3].every((i) => s.a[i] === 20 && s.b[i] === 5) &&
      dims().b[0] === 300,
    "从目标宽度扣掉两侧内边距和边框。",
    "c",
  ],
  [
    "锁定边框盒",
    "使用 border-box，声明宽度与边框盒均为 320px，内边距四边 24px、边框四边 4px。",
    { a: four(24), b: four(4) },
    () => s.box && s.w === 320 && eq("a", 24) && eq("b", 4),
    "切换左侧尺寸模式，看看蓝色区域如何变化。",
    "c",
  ],
  [
    "反推内容高度",
    "使用 border-box，四边内边距 20px、边框 4px，使内容高度为 100px。",
    { box: true, h: 120, a: four(20), b: four(4) },
    () => s.box && eq("a", 20) && eq("b", 4) && dims().c[1] === 100,
    "目标内容高度加上下的内边距和边框，就是所需声明高度。",
    "c",
  ],
  [
    "修复满宽溢出",
    "让 100% 宽的盒子正好放入 360px 父容器。保留四边内边距 24px、边框 4px，外边距为 0。",
    { w: 360, h: 120, a: four(24), b: four(4), m: four(0) },
    () => dims().m[0] === 360 && eq("a", 24) && eq("b", 4) && eq("m", 0),
    "试试将内边距和边框计入声明宽度。",
    "c",
  ],
  [
    "产品卡片",
    "边框盒宽 300px，含外边距宽 360px，左右留白相等，内边距四边 16px，边框四边 2px。",
    { box: true, w: 300, h: 210, m: four(10), a: four(16), b: four(2) },
    () =>
      dims().b[0] === 300 &&
      s.m[1] === 30 &&
      s.m[3] === 30 &&
      eq("a", 16) &&
      eq("b", 2),
    "把剩下的 60px 平均分给左右外边距。",
    "m",
  ],
];
const card =
  '<img src="decking.webp" width="300" height="120" alt="户外地板"><strong>湖畔露台</strong><small>自然橡木 · 户外地板</small>';
const cases = [
  [
    "产品卡片",
    "加宽边框，观察卡片是否变宽。切换 border-box 再试一次。",
    { w: 300, h: 184, b: four(2), a: four(20), m: four(24) },
    card,
    null,
    "b",
  ],
  [
    "行动按钮",
    "增加 padding，观察文字与边框之间的距离，再试试外边距。",
    { w: 120, h: 40, b: four(2), a: [10, 24, 10, 24], m: four(24) },
    "查看系列 →",
  ],
  [
    "满宽溢出",
    "父容器宽 360px。为什么 width 为 100% 仍会溢出？试试 border-box。",
    { w: 360, h: 100, a: four(24), b: four(4), m: four(0) },
    "宽度为 100% 的内容区",
  ],
  [
    "文章区块",
    "调整上、下外边距，再切换排列方式，观察两个区块的实际间距。",
    { w: 264, h: 60, a: four(12), b: four(1), m: [20, 0, 32, 0] },
    "<strong>庭院手记</strong><br>从露台延伸到花园",
    null,
    "m",
  ],
  [
    "图片容器",
    "切换轮廓线，再改变边框宽度。观察哪一个影响尺寸。",
    { w: 320, h: 180, b: four(6), a: four(12), m: four(20) },
    '<img src="decking.webp" width="320" height="180" alt="庭院地板">',
    null,
    "b",
  ],
  [
    "双栏布局",
    "两栏各宽 50%，禁止收缩并允许换行。切换尺寸模式让它们并排。",
    { w: 180, h: 96, a: four(18), b: four(2), m: four(0) },
    "露台地板",
  ],
  [
    "表单输入框",
    "输入框占满 360px 父容器。调整内边距并观察边界。",
    { w: 360, h: 52, a: [8, 16, 8, 16], b: four(2), m: four(0), box: true },
    "",
  ],
];
const scene = () =>
  view === 2 ? cases[index] : view === 3 ? exercises[index] : null;
const percent = () =>
  (view === 2 && [2, 5, 6].includes(index)) || (view === 3 && index === 8);
const actual = () =>
  !analysisMode && (view === 2 || (view === 3 && index >= 8));
const locked = (k) => percent() && k === "w";
function init() {
  sideIndex = -1;
  hintStep = 0;
  articleFlex = false;
  targetOpen = false;
  tour = -1;
  s = Object.assign(defaults(), structuredClone(scene()?.[2] || {}));
  for (const k of ["a", "m", "b"]) s.link[k] = new Set(s[k]).size === 1;
  focus = attr = scene()?.[5] || "a";
  axis = +((view === 3 && index === 7) || (view === 2 && index === 3));
  hint = false;
  analysisMode = false;
  sheet = 0;
  previous = null;
  ruler = "b";
  past = [];
  future = [];
  full = false;
  tab = 0;
  fold.clear();
  controls();
  render();
}
function controls() {
  $("#controls").innerHTML = keys
    .map((k) => {
      const title = k === "c" ? "声明尺寸" : names[k],
        linked = s.link[k];
      const row = (key, i, name) =>
        '<div class="row"><label for="n' +
        key +
        i +
        '">' +
        name +
        "</label>" +
        ["range", "number"]
          .map(
            (t) =>
              '<input type="' +
              t +
              '" aria-label="' +
              title +
              name +
              (t === "range" ? "滑块" : "数值") +
              '" id="' +
              t[0] +
              key +
              i +
              '" data-k="' +
              key +
              '" data-j="' +
              i +
              '" min="' +
              min(key) +
              '" max="' +
              max[key] +
              '" ' +
              (locked(key) ? "disabled" : "") +
              ">",
          )
          .join("") +
        "</div>";
      const fields =
        k === "c"
          ? '<div class="seg"><button data-box="0">content-box</button><button data-box="1">border-box</button></div>' +
            row("w", 0, "宽度") +
            row("h", 0, "高度")
          : linked
            ? row(k, 0, "四边")
            : sides.map((n, i) => row(k, i, n)).join("");
      return (
        '<div class="group ' +
        (fold.has(k) ? "closed" : "") +
        '"><div class="sub"><button data-focus="' +
        k +
        '">' +
        dot(k) +
        title +
        " <small>" +
        (k === "c" ? "Size" : props[k]) +
        "</small></button>" +
        (k === "c"
          ? ""
          : '<button data-link="' +
            k +
            '" aria-pressed="' +
            linked +
            '" class="' +
            (linked ? "on" : "") +
            '" title="' +
            (linked ? "取消四边联动" : "四边联动，以顶部为准") +
            '">' +
            icon("link") +
            "</button>") +
        '<button data-reset="' +
        k +
        '" title="恢复' +
        title +
        '">' +
        icon("reset") +
        '</button><button data-fold="' +
        k +
        '" aria-expanded="' +
        !fold.has(k) +
        '" title="展开或折叠' +
        title +
        '">' +
        icon(fold.has(k) ? "down" : "up") +
        '</button></div><div class="fields">' +
        fields +
        '<small class="short"></small></div></div>'
      );
    })
    .join("");
}
function dot(k) {
  return '<span class="dot" style="--tone:var(--' + k + ')"></span>';
}
function save() {
  previous = structuredClone(s);
  past.push(structuredClone(s));
  if (past.length > 80) past.shift();
  future = [];
}
function rewind(a, b) {
  if (a.length) {
    previous = s;
    b.push(s);
    s = a.pop();
    controls();
    render();
  }
}
function change(k, i, v) {
  sideIndex = i;
  if (!s.link[k] && ["a", "m", "b"].includes(k)) axis = +(i % 2 === 0);
  v = Math.max(min(k), Math.min(max[k], Math.round(v)));
  if (k === "w" || k === "h") {
    if (locked(k)) return;
    s[k] = v;
    axis = +(k === "h");
    focus = "c";
  } else {
    if (s.link[k]) s[k] = four(v);
    else s[k][i] = v;
    focus = k;
  }
  attr = focus;
  render();
}
let editing;
$("#controls").oninput = (e) => {
  const t = e.target,
    { k, j } = t.dataset;
  if (!k || t.value === "") return;
  if (editing !== t) {
    save();
    editing = t;
  }
  change(k, +j, +t.value);
};
$("#controls").onchange = (e) => {
  const field = e.target;
  if (field.type === "number" && field.value !== "") {
    const n = get(field.dataset.k, +field.dataset.j);
    if (n !== Number(field.value)) notify("已按允许范围取整为 " + n + "px");
  }
  editing = null;
  render();
};
$("#controls").addEventListener(
  "focusout",
  (e) => {
    const commit = editing === e.target;
    editing = null;
    if (commit) render();
    if (e.target.type === "number")
      e.target.value = get(e.target.dataset.k, +e.target.dataset.j);
  },
  true,
);
const get = (k, i) => s[k]?.[i] ?? s[k];
function tabs(name, value) {
  all("[data-" + name + "]").forEach((t) => {
    const active = t.dataset[name] == value;
    t.classList.toggle("on", active);
    t.setAttribute("aria-pressed", active);
  });
}
function render() {
  syncModes();
  if (pairMode()) return pairRender();
  if (!drag) $("#float").textContent = "";
  all("#controls input").forEach((t) => {
    if (t !== editing || t.type === "range")
      t.value = get(t.dataset.k, +t.dataset.j);
  });
  $("#marks").disabled = actual() || view === 1;
  $("#diff").disabled = actual() || view === 1;
  $("#outline").checked = s.outline;
  $("#undo").disabled = !past.length;
  $("#redo").disabled = !future.length;
  for (const [k, v] of Object.entries({
    box: +s.box,
    axis,
    view,
    code: tab,
    ruler,
    sheet,
  }))
    tabs(k, v);
  const d = dims(),
    real = actual();
  $("#ruler").hidden = real || view === 1 || !$("#marks").checked;
  $("#reading").textContent = d[ruler].join(" × ") + " px";
  $("#legend").style.display = real || view === 1 ? "none" : "flex";
  $("#legend").innerHTML = keys
    .map(
      (k) =>
        '<button data-focus="' +
        k +
        '" class="' +
        (focus === k ? "on" : "") +
        '">' +
        dot(k) +
        names[k] +
        "<small>" +
        value(k) +
        "</small></button>",
    )
    .join("");
  all(".group").forEach((el, i) => {
    const k = keys[i],
      short = el.querySelector(".short");
    el.dataset.layer = k;
    el.classList.toggle("chosen", k === focus);
    short.textContent =
      k === "c"
        ? s.box
          ? "声明宽高包含内边距和边框"
          : "声明宽高只包含内容区"
        : props[k].toLowerCase() +
          (k === "b" ? "-width" : "") +
          ": " +
          value(k);
    if (k !== "c" && !s.link[k]) short.textContent += " · " + explainSides(k);
    short.title = k === "c" ? "声明宽度与高度" : explainSides(k);
    let label = el.querySelector(".sub small");
    label.textContent = fold.has(k)
      ? i === 0
        ? s.w + " × " + s.h
        : value(k)
      : i === 0
        ? "Size"
        : props[k];
    label.title = label.textContent;
  });
  $("#comments").disabled = tab === 1;
  lesson();
  math();
  code();
  highlight(focus, false);
  enhance();
}
function value(k) {
  return k === "c" ? dims().c.join(" × ") : shorthand(s[k]);
}
function explainSides(k) {
  const [t, r, b, l] = s[k];
  return r !== l
    ? "上 " + t + "、右 " + r + "、下 " + b + "、左 " + l + "px"
    : t !== b
      ? "上 " + t + "、左右 " + r + "、下 " + b + "px"
      : t !== r
        ? "上下 " + t + "、左右 " + r + "px"
        : "四边均为 " + t + "px";
}
const signed = (n) => (n > 0 ? "+" : "") + n;
function feedback() {
  if (scene()[3]())
    return drag || editing?.type === "range"
      ? "已对准目标，松开确认。"
      : "数值符合目标，按 Enter 确认。";

  const d = dims(),
    diff = (n, t) =>
      n === t
        ? "尺寸正确，请核对其余条件。"
        : "当前 " +
          n +
          "px，比目标" +
          (n > t ? "多" : "少") +
          Math.abs(n - t) +
          "px。";
  if (index < 5) {
    const k = scene()[5] || "a",
      target = [
        four(20),
        [20, 40, 20, 40],
        [0, 0, 0, 32],
        [8, 16, 24, 32],
        four(5),
      ][index];
    const i = s[k].findIndex((n, j) => n !== target[j]);
    return sides[i] + "侧" + names[k] + " · " + diff(s[k][i], target[i]);
  }
  const missed = goals().find(([, goal, current]) => goal !== current);
  if (missed && typeof missed[1] === "string")
    return (
      missed[0] +
      " · 当前 " +
      missed[2] +
      "，目标 " +
      missed[1] +
      (missed[0].startsWith("左右") ? "px" : "") +
      "。"
    );
  if (index === 5) return "边框盒宽 · " + diff(d.b[0], 300);
  if (index === 6) return "边框盒宽 · " + diff(d.b[0], 320);
  if (index === 7) return "内容高度 · " + diff(d.c[1], 100);
  if (index === 9 && d.b[0] !== 300) return "边框盒宽 · " + diff(d.b[0], 300);
  return "含外边距宽 · " + diff(d.m[0], 360);
}
// 预览实时更新。只在编辑完成后计入进度，防止滚动或键入时途经正确值。
function answerCommitted() {
  return !editing && !drag && scene()[3]();
}
function lesson() {
  const el = $("#lesson"),
    list = view === 2 ? cases : exercises,
    d = dims();
  $("#progress").textContent = done.size + "/10";
  el.hidden = !view && tour < 0;
  el.innerHTML = "";
  let tip =
    "拖动手柄调整" +
    names[focus] +
    "，按住 Shift 每次调整 10px。点击色块可锁定属性。";
  if (tour >= 0) {
    el.innerHTML =
      "<div><b>入门 " +
      (tour + 1) +
      "/5 · " +
      ["内容区", "加入内边距", "加入边框", "加入外边距", "切换尺寸模式"][tour] +
      '</b><button id="advance" class="primary">' +
      (tour === 4 ? "完成" : "下一步") +
      '</button><button id="finish">退出</button></div>';
    tip = [
      "拖动蓝色区域的手柄，改变内容宽度或高度。",
      "绿色区域让内容远离边框。试着向外拖动。",
      "黄色边框也占据空间，观察宽度算式。",
      "橙色区域是盒子外面的留白。切换到含外边距标尺。",
      "现在为 border-box，试着切回 content-box 并比较。",
    ][tour];
  } else if (view === 1) {
    const first = dims(false),
      other = dims(true);
    el.innerHTML =
      "<div><b>同步调整</b>" +
      ["a", "b", "m"]
        .map(
          (k) => '<button data-add="' + k + '">' + names[k] + " +10</button>",
        )
        .join("") +
      "</div><p>声明宽度 " +
      s.w +
      "px　·　边框盒相差 <b>" +
      (first.b[0] - other.b[0]) +
      "px</b>　·　内容宽度 " +
      first.c[0] +
      " / " +
      other.c[0] +
      "px</p>";
    tip =
      "两图比例相同。下方算式和代码对应 " +
      (s.box ? "border-box" : "content-box") +
      "。";
  } else if (view > 1) {
    const exam = view === 3,
      ok = exam && answerCommitted();
    if (ok) {
      done.add(index);
      $("#progress").textContent = done.size + "/10";
    }
    el.innerHTML =
      '<div><label class="picker"><span>' +
      (index + 1) +
      " / " +
      list.length +
      "　" +
      scene()[0] +
      '</span><select aria-label="选择任务">' +
      list
        .map(
          ([n], i) =>
            '<option value="' +
            i +
            '" ' +
            (i === index ? "selected" : "") +
            ">" +
            (i + 1) +
            " · " +
            n +
            (exam && done.has(i) ? " ✓" : "") +
            "</option>",
        )
        .join("") +
      "</select></label>" +
      (!exam || index >= 8
        ? '<button id="analyze">' +
          (analysisMode ? "实际效果" : "盒模型解析") +
          "</button>"
        : "") +
      '<button id="next">下一个 →</button></div><p>' +
      scene()[1] +
      "</p>";
    if (exam) {
      el.innerHTML +=
        '<div class="result"><span role="status" id="feedback" class="' +
        (ok ? "ok" : "") +
        '">' +
        (ok
          ? done.size === 10
            ? "全部完成！"
            : "已达标，试试下一题。"
          : feedback()) +
        '</span><button id="hint">' +
        (hint ? "收起提示" : "提示") +
        '</button><button id="showmath">看算式</button><button id="resetTask">重做本题</button></div>';
      if (hint) tip = scene()[4];
      else if (actual())
        tip = "调整左侧参数，点击「盒模型解析」查看单个元素的分层。";
    } else if (index === 3)
      tip =
        "实际间隔为 max(" +
        s.m[2] +
        ", " +
        s.m[0] +
        ") = " +
        Math.max(s.m[2], s.m[0]) +
        "px。单盒尺寸不扣除合并部分。";
    else if (index === 5)
      tip =
        "两栏合计 " +
        d.m[0] * 2 +
        "px，" +
        (d.m[0] * 2 > 360
          ? "超出 360px，第二栏换行。"
          : "可以在 360px 内并排。");
    else if (percent())
      tip =
        "边框盒及左右外边距合计 " +
        d.m[0] +
        "px，超出父容器 " +
        Math.max(0, d.m[0] - 360) +
        "px。";
    else if (actual())
      tip = "左侧调整参数，切换「盒模型解析」查看单个组件的四层结构。";
  }
  if ($("#diff").checked && previous && !actual() && view !== 1 && !hint)
    tip =
      "紫色虚线表示调整前的" +
      ghostKeys()
        .map((k) => ({ c: "内容区", b: "边框盒", m: "外边距边界" })[k])
        .join("和") +
      "。" +
      changeText();
  $("#instruction").textContent = tip;
}
function changeText() {
  if (!previous) return "先修改一个数值，观察修改前后的尺寸变化。";
  const d = dims(),
    before = dims(previous.box, previous);
  const diff = ["c", "b", "m"].map(
    (k, i) =>
      ["内容", "边框盒", "含外边距"][i] +
      signed(d[k][axis] - before[k][axis]) +
      "px",
  );
  return (axis ? "高度" : "宽度") + "变化　" + diff.join("　");
}
function math() {
  const d = dims(),
    i = axis,
    unit = i ? "高" : "宽",
    pair = (k) => (i ? [s[k][0], s[k][2]] : [s[k][3], s[k][1]]);
  const part = (k, label, n) =>
    '<span data-layer="' +
    k +
    '" style="background:color-mix(in srgb,var(--' +
    k +
    ') 42%,white)">' +
    label +
    " " +
    n +
    "</span>";
  const total = (n) => "<strong>= " + n + " px</strong>",
    num = (k) => pair(k).reduce((a, b) => a + b),
    decl = [s.w, s.h][i];
  const lower = s.box && d.b[i] > decl;
  $("#math").hidden = collapsed;
  $("#collapse").innerHTML = icon(collapsed ? "up" : "down");
  $("#collapse").title = collapsed ? "展开计算面板" : "折叠计算面板";
  $("#collapse").setAttribute("aria-label", $("#collapse").title);
  $("#collapse").setAttribute("aria-expanded", !collapsed);
  $("#calc").classList.toggle("mini", collapsed);
  const note = lower
    ? "内容最小为 0，内边距与边框之和已撑大边框盒。"
    : s.box
      ? "声明尺寸包含边框与内边距。外边距另计。"
      : "声明尺寸等于内容尺寸。外边距按单盒未合并计算。";
  let body =
    '<div class="formula">' +
    (s.box ? "内容区" + unit : "边框盒" + unit) +
    part("c", s.box ? "声明" : "内容", decl) +
    (s.box ? " − " : " + ") +
    part("a", "内边距", pair("a").join(s.box ? " − " : " + ")) +
    (s.box ? " − " : " + ") +
    part("b", "边框", pair("b").join(s.box ? " − " : " + ")) +
    total(s.box ? d.c[i] : d.b[i]) +
    "</div>";
  if (lower)
    body =
      '<div class="formula">内容' +
      unit +
      " = max(0, " +
      decl +
      " − " +
      num("a") +
      " − " +
      num("b") +
      ") " +
      total(0) +
      "</div>";
  body +=
    '<div class="formula">含外边距' +
    part("b", "边框盒", d.b[i]) +
    " + " +
    part("m", "外边距", pair("m").join(" + ")) +
    total(d.m[i]) +
    '</div><div id="note">' +
    note +
    "</div>";
  if (sheet === 1) {
    body = "<b>" + changeText() + "</b>";
    if (previous) {
      const before = dims(previous.box, previous);
      const changes = ["a", "b", "m"].flatMap((k) => {
        const old = previous[k],
          delta = num(k) - (i ? old[0] + old[2] : old[1] + old[3]);
        return delta ? [names[k] + "合计 " + signed(delta) + "px"] : [];
      });
      const reason =
        s.box !== previous.box
          ? "切换了 box-sizing，声明尺寸保持不变。"
          : changes.length
            ? changes.join("，") +
              "。" +
              (s.box
                ? "内边距和边框优先占用声明尺寸内的空间。"
                : "内边距与边框计入边框盒，外边距另计。")
            : "当前方向的间距总和没有变化。";
      body +=
        '<div class="formula">' +
        ["c", "b", "m"]
          .map((k, n) =>
            part(
              k,
              ["内容", "边框盒", "含外边距"][n],
              before[k][i] + " → " + d[k][i],
            ),
          )
          .join("") +
        "</div>";
      body +=
        '<div id="note">' +
        ["a", "b", "m"]
          .filter((k) => s[k].join() != previous[k].join())
          .map(
            (k) => names[k] + " " + shorthand(previous[k]) + " → " + value(k),
          )
          .join("　") +
        "　" +
        reason +
        "</div>";
    }
  }
  if (sheet === 2)
    body =
      "<b>由内向外</b>　边框盒" +
      unit +
      " = " +
      d.c[i] +
      " + " +
      num("a") +
      " + " +
      num("b") +
      " = " +
      d.b[i] +
      "px<br><b>由外向内</b>　内容" +
      unit +
      " = " +
      d.b[i] +
      " − " +
      num("a") +
      " − " +
      num("b") +
      " = " +
      d.c[i] +
      'px<p id="note">' +
      (focus === "c"
        ? note
        : names[focus] +
          " · " +
          explainSides(focus) +
          "。" +
          descriptions[focus][1]) +
      "</p>";
  $("#math").innerHTML = body;
}
const stage = $("#stage"),
  px = (n) => n + "px",
  pos = (x, y) => "left:" + px(x) + ";top:" + px(y) + ";",
  size = (w, h) => "width:" + px(w) + ";height:" + px(h) + ";";
function diagram(box, compare) {
  const d = dims(box),
    [W, H] = d.m,
    [w, h] = d.c,
    x = s.m[3],
    y = s.m[0];
  const elem = (cls, X, Y, body, style = "") =>
    '<div class="' +
    cls +
    '" style="' +
    pos(X, Y) +
    style +
    '">' +
    body +
    "</div>";
  let out = "",
    X = 0,
    Y = 0;
  const starts = {};
  for (const k of ["m", "b", "a", "c"]) {
    const [u, v] = d[k];
    starts[k] = [X, Y];
    const title =
      !$("#marks").checked && !compare
        ? w > 48 && h > 28
          ? "内容"
          : ""
        : w >= 166 && h >= 78
          ? "<div>内容区 · Content<strong>" +
            (compare ? w : editable("w", 0, w)) +
            " × " +
            (compare ? h : editable("h", 0, h)) +
            "</strong></div>"
          : w >= 90 && h >= 30
            ? (compare ? w : editable("w", 0, w)) +
              " × " +
              (compare ? h : editable("h", 0, h))
            : "";
    out += elem(
      "layer " + k,
      X,
      Y,
      k === "c" && title ? '<div class="innerSize">' + title + "</div>" : "",
      size(u, v) +
        (k === "b" && s.outline
          ? "outline:3px dashed #6550ec;outline-offset:4px;"
          : ""),
    );
    if (k === "c") break;
    if ($("#marks").checked && !compare) {
      if (s[k][0] >= 24 && u >= 260)
        out += elem(
          "tag",
          X + 12,
          Y + s[k][0] / 2,
          names[k] + " · " + props[k],
        );
      const locations = [
        [X + u / 2, Y + s[k][0] / 2],
        [X + u - s[k][1] / 2, Y + v / 2],
        [X + u / 2, Y + v - s[k][2] / 2],
        [X + s[k][3] / 2, Y + v / 2],
      ];
      s[k].forEach((n, i) => {
        if (
          n >= (i % 2 ? 23 : 19) &&
          (k !== focus || n >= (i % 2 ? 34 : 31)) &&
          u > 55 &&
          v > 34
        )
          out += elem("value", ...locations[i], editable(k, i, n));
      });
    }
    X += s[k][3];
    Y += s[k][0];
  }
  if (
    !compare &&
    $("#marks").checked &&
    s.b[0] > 0 &&
    s.b[0] < 19 &&
    W > 210 &&
    s.m[0] >= 12
  )
    out += elem(
      "thin",
      W + 5,
      y + s.b[0] / 2,
      editable("b", 0, "上 " + s.b[0]),
      "--lead:" + px(s.m[1] + 5) + ";",
    );
  if (compare)
    out += elem(
      "mode",
      W / 2,
      -22,
      (box ? "border-box" : "content-box") + "　" + d.b.join(" × ") + " px",
    );
  else {
    if ($("#marks").checked) {
      const measure = (v, rotate) =>
        "width:" +
        v +
        "px;" +
        (rotate ? "transform:translate(-50%,-50%) rotate(-90deg)" : "");
      const [rw, rh] = d[ruler],
        [rx, ry] = starts[ruler];
      if (rw > 66)
        out += elem(
          "measure",
          rx + rw / 2,
          -26,
          "<span>" + rw + " px</span>",
          measure(rw),
        );
      if (rh > 66)
        out += elem(
          "measure",
          -26,
          ry + rh / 2,
          "<span>" + rh + " px</span>",
          measure(rh, true),
        );
    }
    if ($("#diff").checked && previous) {
      const old = dims(previous.box, previous);
      for (const key of ghostKeys()) {
        const offset = (j) =>
          (key === "m" ? 0 : previous.m[j]) +
          (key === "c" ? previous.b[j] + previous.a[j] : 0);
        out += elem(
          "ghost",
          (W - old.m[0]) / 2 + offset(3),
          (H - old.m[1]) / 2 + offset(0),
          "",
          size(...old[key]),
        );
      }
    }
    const boundary = box ? { a: "c", b: "a", c: "b", m: "m" }[focus] : focus;
    const [l, t] = starts[boundary],
      [u, v] = d[boundary];
    [
      [l + u / 2, t],
      [l + u, t + v / 2],
      [l + u / 2, t + v],
      [l, t + v / 2],
    ].forEach(([a, b], i) => {
      if (locked(i % 2 ? "w" : "h") && focus === "c") return;
      if (v < 32 && i % 2 === 0) b += i === 0 ? -16 : 16;
      if (u < 32 && i % 2 === 1) a += i === 3 ? -16 : 16;
      out +=
        '<button class="handle ' +
        (i % 2 ? "side" : "") +
        '" data-side="' +
        i +
        '" aria-label="调节' +
        names[focus] +
        sides[i] +
        '侧" style="' +
        pos(a, b) +
        '"></button>';
    });
  }
  return out;
}
function paint() {
  if (pairMode()) return pairPaint();
  const d = dims(),
    compare = view === 1,
    real = actual(),
    other = dims(true),
    first = dims(false);
  let W = d.m[0],
    H = d.m[1],
    content = "";
  if (compare) {
    const wide =
      stage.clientWidth >= 660 && first.m[0] >= 200 && other.m[0] >= 200;
    W = wide ? first.m[0] + other.m[0] + 60 : first.m[0];
    H = wide ? first.m[1] : first.m[1] + other.m[1] + 66;
    const left = wide ? first.m[0] + 60 : (W - other.m[0]) / 2,
      top = wide ? (H - other.m[1]) / 2 : first.m[1] + 66;
    content =
      diagram(false, true) +
      '<div style="position:absolute;' +
      pos(left, top) +
      '">' +
      diagram(true, true) +
      "</div>";
  } else if (real) {
    if (percent()) W = Math.max(W, 360);
    if (view === 2 && index === 5) {
      if (d.m[0] * 2 > 360) H *= 2;
    }
    if (view === 2 && index === 3)
      H = H * 2 - (articleFlex ? 0 : Math.min(s.m[0], s.m[2]));
    content =
      '<iframe title="实际组件效果" sandbox="" style="border:0;position:absolute;' +
      pos(-12, -12) +
      size(W + 24, H + 24) +
      '"></iframe>';
  } else content = diagram(s.box, false);
  if (nearOn()) {
    const vertical = flow > 0,
      gap = gapSize(),
      margin = s.m[vertical ? 2 : 1],
      edge = (vertical ? H : W) - margin;
    const x = vertical ? (W - 144) / 2 : edge + gap,
      y = vertical ? edge + gap : (H - 90) / 2;
    content +=
      '<div class="reference" style="' +
      pos(x, y) +
      size(vertical ? 144 : 104, vertical ? 62 : 90) +
      '">参照元素<small>' +
      (vertical ? "上边距 20px" : "左边距 0px") +
      "</small></div>";
    content +=
      '<div class="gapline ' +
      (vertical ? "vertical" : "") +
      '" style="' +
      (vertical
        ? pos(W / 2 + 44, edge) + size(0, gap)
        : pos(edge, H / 2 + 32) + size(gap, 0)) +
      '"><b>' +
      gap +
      "px</b></div>";
    if (vertical) H = y + 62;
    else W = x + 104;
  } else if (real && view === 2 && index === 3) {
    const gap = articleGap();
    content +=
      '<div class="gapline vertical articleGap" style="' +
      pos(W - 8, s.m[0] + d.b[1]) +
      size(0, gap) +
      '"><b>' +
      gap +
      "px</b></div>";
  }
  const pad = real
    ? index === 3
      ? 58
      : 20
    : compare
      ? Math.max(44, (260 - W) / 2)
      : 49;
  // 在大幅缩小盒子后，为上一次的虚线轮廓留足空间。
  const oldMargin =
    !real && !compare && previous && $("#diff").checked
      ? dims(previous.box, previous).m
      : d.m;
  const padX = Math.max(pad, (oldMargin[0] - d.m[0]) / 2 + 6);
  const padY = Math.max(pad, (oldMargin[1] - d.m[1]) / 2 + 6);
  const scale =
    drag?.scale ??
    (full
      ? 1
      : Math.min(
          1,
          stage.clientWidth / (W + padX * 2),
          stage.clientHeight / (H + padY * 2),
        ));
  stage.innerHTML =
    '<div class="pane" style="' +
    size((W + 2 * padX) * scale, (H + 2 * padY) * scale) +
    '"><div class="diagram" data-scale="' +
    scale +
    '" style="' +
    pos(padX * scale, padY * scale) +
    size(W, H) +
    "transform:scale(" +
    scale +
    ')">' +
    content +
    "</div></div>";
  if (
    !real &&
    !compare &&
    focus !== "c" &&
    $("#marks").checked &&
    stage.querySelectorAll('.digit[data-edit="' + focus + '"]').length < 4
  ) {
    const strip = document.createElement("div");
    strip.className = "tinyValues";
    strip.innerHTML =
      names[focus] +
      "　" +
      sides
        .map((name, i) => name + " " + editable(focus, i, s[focus][i]))
        .join("　");
    stage.append(strip);
  }
  if (real)
    $("#stage iframe").srcdoc = html.replace("margin: 32px", "margin: 12px");
  $("#zoom").innerHTML =
    icon("fit") +
    (full ? "原大" : "适应") +
    " " +
    Math.round(scale * 100) +
    "%";
}
new ResizeObserver(paint).observe(stage);
function shorthand(v) {
  const [t, r, b, l] = v;
  return (r !== l ? v : t !== b ? [t, r, b] : t !== r ? [t, r] : [t])
    .map(px)
    .join(" ");
}
const descriptions = {
  c: [
    "width / height",
    "content-box 把声明尺寸给内容区。border-box 则先从声明尺寸中扣除内边距和边框，剩下的才是内容区。",
  ],
  a: [
    "padding",
    "内边距位于内容和边框之间。增加它可以让文字远离边框。四值简写按上、右、下、左排列。",
  ],
  m: [
    "margin",
    "外边距位于边框之外，用来隔开相邻元素。它不计入 width，相邻普通块的上下外边距有时会合并。",
  ],
  b: [
    "border",
    "边框围住内容和内边距。左右边框都计入边框盒宽度，上下边框都计入高度。",
  ],
  box: [
    "box-sizing",
    "切换模式不会改变声明宽高。border-box 下，内容尺寸最低为 0。若边框与内边距之和更大，边框盒会超过声明尺寸。",
  ],
  outline: [
    "outline",
    "轮廓线画在边框之外，不参与尺寸计算。切换它时，边框盒的宽高保持不变。",
  ],
};
function code() {
  const real = view === 2 || (view === 3 && index >= 8),
    button = view === 2 && index === 1,
    parent = percent(),
    dual = view === 2 && index === 5,
    form = view === 2 && index === 6;
  const tag = button ? "button" : "div",
    content =
      view === 2
        ? scene()[3]
        : view === 3 && index === 9
          ? card
          : view === 3 && index === 8
            ? "满宽内容"
            : "";
  let markup = form
    ? '<input class="box" aria-label="姓名" placeholder="请输入姓名">'
    : "<" + tag + ' class="box">' + content + "</" + tag + ">";
  if (view === 2 && index === 3)
    markup = '<div class="articles">\n' + markup + "\n" + markup + "\n</div>";
  if (dual) markup += "\n" + markup.replace("露台地板", "外墙饰板");
  if (parent)
    markup =
      '<div class="parent">\n  ' + markup.replaceAll("\n", "\n  ") + "\n</div>";
  const base =
    (view === 2 && index === 3
      ? ".articles {\n  display: " +
        (articleFlex ? "flex;\n  flex-direction: column" : "flow-root") +
        ";\n}\n\n"
      : "") +
    (parent
      ? ".parent {\n  width: 360px;\n  display: " +
        (dual ? "flex;\n  flex-wrap: wrap" : "flow-root") +
        ";\n  outline: 1px dashed #64718a;\n}\n\n"
      : "") +
    ".box {\n" +
    (dual ? "  flex-shrink: 0;\n  min-width: 0;\n" : "") +
    "  box-sizing: " +
    (s.box ? "border-box" : "content-box") +
    ";\n  width: " +
    (parent ? (dual ? "50%" : "100%") : px(s.w)) +
    ";\n  height: " +
    px(s.h) +
    ";\n\n  /* 内边距与边框 */\n  padding: " +
    shorthand(s.a) +
    ";\n" +
    (new Set(s.b).size === 1
      ? "  border: " + px(s.b[0]) + " solid #5365df;\n"
      : "  border-style: solid;\n  border-width: " +
        shorthand(s.b) +
        ";\n  border-color: #5365df;\n") +
    "\n  /* 外边距 */\n  margin: " +
    shorthand(s.m) +
    ";\n" +
    (s.outline
      ? "  outline: 3px dashed #6550ec;\n  outline-offset: 4px;\n"
      : "");
  const css =
    base +
    "  background: " +
    (button ? "#493ed6" : "#eef3ff") +
    ";\n" +
    (real
      ? "  color: " +
        (button ? "white" : "#172856") +
        ";\n  font: 16px/1.5 system-ui;\n  overflow: auto;\n  border-radius: 10px;\n" +
        (button || form ? "  display: block;\n  appearance: none;\n" : "")
      : "") +
    "}" +
    (content.includes("<img")
      ? "\n.box img {\n  width: 100%;\n  height: " +
        (content === card ? "60%" : "100%") +
        ";\n  object-fit: cover;\n  display: block;\n}\n.box strong, .box small {\n  display: block;\n  margin-top: 6px;\n}"
      : "");
  html =
    '<!doctype html>\n<html lang="zh-CN">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>盒模型示例</title>\n<style>\nbody { margin: 32px; display: flow-root; }\n' +
    css +
    "\n</style>\n<body>\n" +
    markup.replace("decking.webp", photo) +
    "\n</body>\n</html>";
  source = tab === 1 ? markup : tab === 2 ? css : base + "}";
  if (tab !== 1 && !$("#comments").checked)
    source = source.replace(/  \/\*.*?\*\/\n/g, "");
  if (tab === 1 && content.includes("decking.webp"))
    source =
      "<!-- 将 decking.webp 换成你的图片路径，导出 HTML 已内嵌图片 -->\n" +
      source;
  const match = {
    c: /^(width|height)$/,
    a: /^padding/,
    b: /^border(?:-|$)/,
    m: /^margin/,
    box: /^box-sizing/,
    outline: /^outline/,
  };
  $("#source").innerHTML = source
    .split("\n")
    .map((line, i) => {
      let txt = line.replaceAll("&", "&amp;").replaceAll("<", "&lt;"),
        active = false;
      const parts = line.match(/^  ([\w-]+): (.*);$/);
      if (parts) {
        active = match[attr].test(parts[1]);
        txt = "  <b>" + parts[1] + "</b>: <em>" + parts[2] + "</em>;";
      } else if (line.includes("/*"))
        txt = '<span class="comment">' + txt + "</span>";
      else if (line.startsWith(".") || tab === 1) txt = "<u>" + txt + "</u>";
      return (
        '<span class="line ' +
        (active ? "active" : "") +
        '" data-n="' +
        String(i + 1).padStart(2, "0") +
        '"><span>' +
        txt +
        "</span></span>"
      );
    })
    .join("");
  $("#attr").textContent = descriptions[attr][0];
  $("#desc").textContent = descriptions[attr][1];
}
function handleInfo(i) {
  const k = focus === "c" ? (i % 2 ? "w" : "h") : focus;
  return { k, i, start: get(k, i), scale: +$(".diagram").dataset.scale };
}
stage.onpointerdown = (e) => {
  const t = e.target.closest("[data-side]");
  if (!t || e.button !== 0 || drag) return;
  if (editing) editing.blur();
  e.preventDefault();
  stage.setPointerCapture(e.pointerId);
  drag = {
    ...handleInfo(+t.dataset.side),
    x: e.clientX,
    y: e.clientY,
    id: e.pointerId,
  };
};
stage.onpointermove = (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const { i, k, start, scale, x, y } = drag;
  const delta =
    [y - e.clientY, e.clientX - x, e.clientY - y, x - e.clientX][i] / scale;
  const step = e.shiftKey ? 10 : 1;
  const unit =
    delta *
    (s.link[k] || (s.box && ["a", "b"].includes(k)) ? 1 : 2) *
    (s.box && ["a", "b"].includes(k) ? -1 : 1);
  if (!drag.saved) {
    if (!Math.round(unit / step)) return;
    save();
    drag.saved = true;
  }
  change(k, i, start + Math.round(unit / step) * step);
  const n = get(k, i);
  floating(
    e,
    (k === "w"
      ? "width"
      : k === "h"
        ? "height"
        : props[k].toLowerCase() +
          "-" +
          ["top", "right", "bottom", "left"][i]) +
      "　" +
      start +
      " → " +
      n +
      "px　" +
      signed(n - start) +
      dragImpact(i),
  );
  const h = $('[data-side="' + i + '"]');
  if (h) h.classList.add("dragging");
};
stage.onlostpointercapture = () => {
  const moved = drag?.saved;
  drag = null;
  $("#float").textContent = "";
  if (moved) render();
  else paint();
};
stage.onkeydown = (e) => {
  if (!e.target.matches("[data-side]") || !e.key.startsWith("Arrow")) return;
  e.preventDefault();
  const { k, i, start } = handleInfo(+e.target.dataset.side);
  save();
  change(
    k,
    i,
    start +
      (["ArrowUp", "ArrowRight"].includes(e.key) ? 1 : -1) *
        (e.shiftKey ? 10 : 1),
  );
  $('[data-side="' + i + '"]')?.focus();
};
function notify(msg) {
  $("#toast").textContent = msg;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#toast").textContent = ""), 1900);
}
async function copy() {
  try {
    await navigator.clipboard.writeText(source);
  } catch {
    const el = document.createElement("textarea");
    el.value = source;
    document.body.append(el);
    el.select();
    const ok = document.execCommand("copy");
    el.remove();
    if (!ok) return notify("请手动选择并复制代码");
  }
  notify("已复制 " + (tab ? "HTML" : "CSS"));
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("button");
  if (!t) return;
  const d = t.dataset;
  if (extensionClick(t, d)) return;
  if (d.view !== undefined) {
    if (d.view == view && tour < 0) return;
    const next = +d.view;
    if (tour >= 0) finishTour();
    if (next === view) return;
    const fresh = view > 1 || next > 1;
    if (view < 2 && next > 1)
      sandboxState = { s, past, future, axis, focus, attr, previous };
    study = 0;
    sideIndex = -1;
    view = next;
    index = 0;
    if (fresh && next > 1) return init();
    if (fresh) {
      ({ s, past, future, axis, focus, attr, previous } = sandboxState);
      full = false;
      controls();
    }
  } else if (d.focus) {
    sideIndex = -1;
    focus = attr = d.focus;
    if (fold.delete(focus)) controls();
    if (innerWidth > 740) {
      const panel = $("aside"),
        row = $('.sub [data-focus="' + focus + '"]');
      if (
        row.getBoundingClientRect().bottom >
          panel.getBoundingClientRect().bottom ||
        row.getBoundingClientRect().top < panel.getBoundingClientRect().top
      )
        row.scrollIntoView({ block: "nearest" });
    }
  } else if (d.fold) {
    fold.has(d.fold) ? fold.delete(d.fold) : fold.add(d.fold);
    controls();
    return render();
  } else if (d.link) {
    const k = d.link;
    save();
    s.link[k] = !s.link[k];
    if (s.link[k]) s[k] = four(s[k][0]);
    focus = attr = k;
    controls();
  } else if (d.reset) {
    save();
    const k = d.reset,
      base = Object.assign(defaults(), structuredClone(scene()?.[2] || {}));
    if (k === "c") {
      s.w = base.w;
      s.h = base.h;
      s.box = base.box;
    } else {
      s[k] = base[k];
      s.link[k] = new Set(s[k]).size === 1;
    }
    focus = attr = k;
    controls();
  } else if (d.box !== undefined) {
    save();
    s.box = !!+d.box;
    attr = "box";
  } else if (d.axis !== undefined) axis = +d.axis;
  else if (d.code !== undefined) tab = +d.code;
  else if (t.id === "undo") return rewind(past, future);
  else if (t.id === "redo") return rewind(future, past);
  else if (t.id === "reset" || t.id === "resetTask") {
    if (tour >= 0) finishTour();
    if (view === 0) {
      $("#near").checked = false;
      $("#diff").checked = false;
      $("#marks").checked = true;
      flow = 0;
    }
    return init();
  } else if (t.id === "begin") {
    $("dialog").close();
    return startTour();
  } else if (t.id === "advance") return advance();
  else if (t.id === "finish") return finishTour();
  else if (t.id === "hint") {
    hintStep = (hintStep + 1) % 4;
    hint = hintStep > 0;
  } else if (t.id === "showmath") {
    sheet = 0;
    collapsed = false;
    requestAnimationFrame(() =>
      $("#calc").scrollIntoView({ block: "nearest" }),
    );
  } else if (t.id === "analyze") analysisMode = !analysisMode;
  else if (t.id === "collapse") collapsed = !collapsed;
  else if (d.ruler) ruler = d.ruler;
  else if (d.sheet) {
    sheet = +d.sheet;
    collapsed = false;
  } else if (d.add) {
    save();
    const k = d.add;
    s[k] = s[k].map((v) => Math.min(max[k], v + 10));
    attr = focus = k;
  } else if (t.id === "next") {
    index = (index + 1) % (view === 2 ? cases : exercises).length;
    return init();
  } else if (t.id === "help") return $("dialog").showModal();
  else if (t.closest("dialog")) return $("dialog").close();
  else if (t.id === "zoom") full = !full;
  else if (t.id === "copy") return copy();
  else if (t.id === "export") {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    a.download = "box-model.html";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    return;
  } else return;
  render();
});
$("#lesson").onchange = (e) => {
  index = +e.target.value;
  init();
};
function floating(e, msg) {
  const el = $("#float");
  el.textContent = msg;
  el.style.left = px(
    Math.max(4, Math.min(innerWidth - el.offsetWidth - 6, e.clientX + 16)),
  );
  el.style.top = px(Math.max(5, e.clientY - 54));
}
function highlight(k, hover) {
  all("[data-layer],.layer,.line,[data-focus]").forEach((el) => {
    const key =
      el.dataset.layer ||
      el.dataset.focus ||
      (el.classList.contains("layer") ? el.classList[1] : null);
    const prop = el.querySelector("b")?.textContent;
    if (el.classList.contains("line")) {
      if (tab === 1) return;
      const rule = {
        c: /^(width|height)$/,
        a: /^padding/,
        m: /^margin/,
        b: /^border(-width|-style|-color)?$/,
        box: /^box-sizing/,
        outline: /^outline/,
      };
      el.classList.toggle(
        "active",
        rule[hover ? k : attr]?.test(prop || "") || false,
      );
    } else el.classList.toggle("hot", hover && key === k);
  });
  $("#attr").textContent = descriptions[hover ? k : attr][0];
  $("#desc").textContent = descriptions[hover ? k : attr][1];
}
stage.addEventListener("pointermove", (e) => {
  if (drag || !$("#direct").hidden) return;
  const item = e.target.closest(".layer");
  if (!item) {
    $("#float").textContent = "";
    highlight(focus, false);
    return;
  }
  const k = item.classList[1];
  highlight(k, true);
  floating(
    e,
    names[k] +
      " · " +
      props[k] +
      "　" +
      (k === "c" ? value(k) + " px" : explainSides(k)),
  );
});
stage.addEventListener("pointerleave", () => {
  if (!drag) {
    $("#float").textContent = "";
    highlight(focus, false);
  }
});
stage.addEventListener("click", (e) => {
  if (e.target.closest("[data-edit]")) return;
  const layer = e.target.closest(".layer");
  if (!layer) return;
  $("#float").textContent = "";
  $('#controls [data-focus="' + layer.classList[1] + '"]').click();
});
function startTour() {
  if (tour >= 0) return;
  backup = {
    study,
    sideIndex,
    fold: new Set(fold),
    marks: $("#marks").checked,
    diff: $("#diff").checked,
    view,
    index,
    s,
    past,
    future,
    previous,
    focus,
    axis,
    attr,
    ruler,
    tab,
    sheet,
    analysisMode,
    full,
    collapsed,
  };
  study = 0;
  sideIndex = -1;
  $("#marks").checked = true;
  $("#diff").checked = false;
  tour = 0;
  view = 0;
  s = defaults();
  s.b = four(0);
  s.a = four(0);
  s.m = four(0);
  past = [];
  future = [];
  previous = null;
  attr = focus = ruler = "c";
  tab = axis = sheet = 0;
  collapsed = full = false;
  fold.clear();
  controls();
  render();
}
function finishTour() {
  if (!backup) return;
  $("#marks").checked = backup.marks;
  $("#diff").checked = backup.diff;
  ({
    study,
    sideIndex,
    fold,
    view,
    index,
    s,
    past,
    future,
    previous,
    focus,
    axis,
    attr,
    ruler,
    tab,
    sheet,
    analysisMode,
    full,
    collapsed,
  } = backup);
  tour = -1;
  backup = null;
  controls();
  render();
}
function advance() {
  if (tour === 4) return finishTour();
  tour++;
  sideIndex = -1;
  save();
  const k = ["c", "a", "b", "m", "c"][tour];
  if (tour < 4) {
    s[k] = defaults()[k];
    s.link[k] = true;
  } else s.box = true;
  focus = k;
  attr = tour === 4 ? "box" : k;
  ruler = tour === 3 ? "m" : "b";
  controls();
  render();
}
$("#comments").onchange = render;
$("#marks").onchange = render;
$("#diff").onchange = render;

$("#outline").onchange = (e) => {
  save();
  s.outline = e.target.checked;
  attr = "outline";
  render();
};
// 参照物、两种对比和教学反馈
let study = 0,
  flow = 0,
  sideIndex = -1,
  articleFlex = false,
  targetOpen = false,
  hintStep = 0,
  editTarget = null;
const pairMode = () => view === 1 && study === 1;
const nearOn = () => view === 0 && tour < 0 && $("#near").checked;
const gapSize = () =>
  flow === 0 ? s.m[1] : flow === 1 ? Math.max(20, s.m[2]) : 20 + s.m[2];
const articleGap = () =>
  articleFlex ? s.m[0] + s.m[2] : Math.max(s.m[0], s.m[2]);
function syncModes() {
  const paired = pairMode();
  $("#compareNav").hidden = view !== 1;
  $("#nearLabel").hidden = view !== 0 || tour >= 0;
  $("#nearNav").hidden = !nearOn();
  $("#controls").hidden = paired;
  $("#pairControls").hidden = !paired;
  $("#calc").hidden = paired;
  for (const q of ["#undo", "#redo", "#zoom", "#marks", "#diff", "#outline"]) {
    const el = $(q);
    (el.closest("label") || el).hidden = paired;
  }
  tabs("study", study);
  tabs("flow", flow);
}
function extensionClick(t, d) {
  if (t.id === "left" || t.id === "right") {
    const side = t.id,
      hide = $("main").classList.toggle("hide-" + side);
    t.setAttribute("aria-pressed", hide);
    t.classList.toggle("on", hide);
    return true;
  }
  if (d.study !== undefined) {
    study = +d.study;
    if (study && $("main").classList.contains("hide-left")) $("#left").click();
    render();
    return true;
  }
  if (d.flow !== undefined) {
    flow = +d.flow;
    render();
    return true;
  }
  if (d.article !== undefined) {
    articleFlex = !!+d.article;
    render();
    return true;
  }
  if (d.space !== undefined) {
    $("#space").value = d.space;
    pairRender();
    return true;
  }
  if (t.id === "goal") {
    targetOpen = !targetOpen;
    render();
    return true;
  }
  if (pairMode() && t.id === "reset") {
    $("#space").value = 30;
    pairRender();
    return true;
  }
  if (d.link || d.reset || d.box || d.add || t.id === "undo" || t.id === "redo")
    sideIndex = -1;
  return false;
}
$("#near").onchange = render;
$("#space").oninput = pairRender;
function pairPaint() {
  const n = +$("#space").value,
    w = 204 + n * 2,
    h = 100 + n * 2;
  const row = stage.clientWidth > 575;
  const width = row ? w * 2 + 28 : w,
    height = row ? h + 74 : 2 * (h + 74) + 16;
  const scale = Math.min(
    1,
    (stage.clientWidth - 12) / width,
    (stage.clientHeight - 12) / height,
  );
  const item = (inner) =>
    '<section class="sample" style="width:' +
    w +
    'px"><b>' +
    (inner ? "A　内边距 · Padding" : "B　外边距 · Margin") +
    '</b><div class="hatch"><div class="sampleBox" style="' +
    (inner ? "padding:" : "margin:") +
    n +
    'px"><div><strong>庭院手记</strong><small>内容区 200 × 96</small></div></div></div><span>边框盒 ' +
    (inner ? w : 204) +
    "px　·　总宽 " +
    w +
    "px</span></section>";
  stage.innerHTML =
    '<div class="pane" style="' +
    size(width * scale, height * scale) +
    '"><div class="samples" style="transform:scale(' +
    scale +
    ");flex-direction:" +
    (row ? "row" : "column") +
    ";gap:" +
    (row ? 28 : 16) +
    'px">' +
    item(true) +
    item(false) +
    "</div></div>";
}
function pairRender() {
  $("#tip").className = "";
  const n = +$("#space").value,
    w = 204 + 2 * n;
  $("#amount").textContent = n + "px";
  tabs("space", n);
  tabs("code", tab);
  tabs("view", view);
  $("#ruler").hidden = true;
  $("#legend").style.display = "none";
  $("#lesson").hidden = false;
  $("#lesson").innerHTML =
    "<b>相同总宽，不同留白</b><p>内容宽 200px，边框各 2px。两张卡片都占 " +
    w +
    "px，边框盒相差 " +
    2 * n +
    "px。</p>";
  $("#instruction").textContent =
    "A 的背景覆盖内边距，B 的外边距是透明的。" +
    (n ? "将留白调到 0，观察两者何时相同。" : "两张卡片现在一样大。");
  const markup =
    '<div class="pair">\n  <div class="inside">庭院手记</div>\n  <div class="outside">庭院手记</div>\n</div>';
  const core =
    ".pair {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 24px;\n}\n.pair > div {\n  box-sizing: content-box;\n  flex-shrink: 0;\n  width: 200px;\n  height: 96px;\n  border: 2px solid #375774;\n}\n/* 背景覆盖内边距 */\n.inside { padding: " +
    n +
    "px; }\n/* 透明外边距 */\n.outside { margin: " +
    n +
    "px; }";
  const css =
    core +
    "\n.pair > div {\n  background: #a5e7ce;\n  display: grid;\n  place-items: center;\n}";
  source = tab === 1 ? markup : tab === 2 ? css : core;
  $("#comments").disabled = tab === 1;
  if (tab !== 1 && !$("#comments").checked)
    source = source.replace(/\/\*.*?\*\/\n/g, "");
  $("#source").textContent = source;
  $("#attr").textContent = "padding / margin";
  $("#desc").textContent =
    "A 的边框盒宽为 200 + 4 + " +
    2 * n +
    " = " +
    w +
    "px。B 的边框盒宽始终为 204px，外部再留出 " +
    2 * n +
    "px。";
  html =
    '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>内外边距对比</title><style>' +
    css +
    "</style>" +
    markup +
    "</html>";
  pairPaint();
}
function ghostKeys() {
  if (!previous) return [];
  if (s.box !== previous.box) return ["b", "c"];
  if (s.m.join() !== previous.m.join()) return ["m"];
  if (
    s.box &&
    (s.a.join() !== previous.a.join() || s.b.join() !== previous.b.join())
  )
    return dims().b.join() !== dims(previous.box, previous).b.join()
      ? ["b", "c"]
      : ["c"];
  return ["b"];
}
function dragImpact(i) {
  if (!previous) return "";
  const before = dims(previous.box, previous),
    now = dims(),
    j = +(i % 2 === 0);
  const k = focus === "m" ? "m" : now.b[j] !== before.b[j] ? "b" : "c";
  return (
    "　" +
    { m: "含外边距", c: "内容", b: "边框盒" }[k] +
    (j ? "高" : "宽") +
    " " +
    signed(now[k][j] - before[k][j]) +
    "px"
  );
}
function editable(k, i, label) {
  if (locked(k)) return label;
  return (
    '<span class="digit" tabindex="0" role="button" title="双击编辑" data-edit="' +
    k +
    '" data-index="' +
    i +
    '">' +
    label +
    "</span>"
  );
}
const input = $("#direct");
function beginNumber(el) {
  if (!el) return;
  const k = el.dataset.edit,
    i = +el.dataset.index;
  if (locked(k)) return;
  const r = el.getBoundingClientRect();
  $("#float").textContent = "";
  const dim = k === "w" ? 0 : k === "h" ? 1 : -1;
  const offset = dim >= 0 && s.box ? dims(false).b[dim] - [s.w, s.h][dim] : 0;
  editTarget = { k, i, original: dim >= 0 ? dims().c[dim] : get(k, i), offset };
  input.min = Math.max(0, min(k) - offset);
  input.max = max[k] - offset;
  input.value = editTarget.original;
  input.hidden = false;
  input.style.left = px(
    Math.min(innerWidth - 80, Math.max(3, r.left + r.width / 2 - 38)),
  );
  input.style.top = px(
    Math.max(4, Math.min(innerHeight - 42, r.top + r.height / 2 - 18)),
  );
  input.focus({ preventScroll: true });
  input.select();
}
function closeNumber(commit) {
  if (!editTarget) return;
  const { k, i, original, offset } = editTarget;
  editTarget = null;
  input.hidden = true;
  if (!commit || input.value === "") return;
  const v = Math.min(
    +input.max,
    Math.max(+input.min, Math.round(+input.value)),
  );
  if (v !== Number(input.value)) notify("已按允许范围取整为 " + v + "px");
  if (v !== original) {
    save();
    change(k, i, v + offset);
    if (offset)
      notify("内容 " + v + "px，声明尺寸已换算为 " + (v + offset) + "px");
  }
}
input.onblur = () => closeNumber(true);
input.onkeydown = (e) => {
  if (e.key === "Escape" || e.key === "Enter") {
    e.preventDefault();
    closeNumber(e.key === "Enter");
  }
  if (["ArrowUp", "ArrowDown"].includes(e.key)) {
    e.preventDefault();
    input.value = Math.max(
      +input.min,
      Math.min(
        +input.max,
        +input.value + (e.key === "ArrowUp" ? 1 : -1) * (e.shiftKey ? 10 : 1),
      ),
    );
  }
};
stage.addEventListener("dblclick", (e) =>
  beginNumber(e.target.closest("[data-edit]")),
);
stage.addEventListener("pointerup", (e) => {
  if (e.pointerType === "touch") beginNumber(e.target.closest("[data-edit]"));
});
stage.addEventListener("keydown", (e) => {
  if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-edit]")) {
    e.preventDefault();
    beginNumber(e.target);
  }
});
document.addEventListener("keydown", (e) => {
  if (
    !(e.ctrlKey || e.metaKey) ||
    e.target.matches("input,select,textarea,[contenteditable]") ||
    pairMode() ||
    drag ||
    $("dialog").open
  )
    return;
  const k = e.key.toLowerCase();
  if (!["z", "y"].includes(k)) return;
  e.preventDefault();
  $(k === "y" || e.shiftKey ? "#redo" : "#undo").click();
});
function selectFromMath(el) {
  const k = el.dataset.layer;
  if ($("main").classList.contains("hide-left")) $("#left").click();
  $('#controls [data-focus="' + k + '"]').click();
}
$("#math").onpointerover = (e) => {
  const el = e.target.closest("[data-layer]");
  if (el) highlight(el.dataset.layer, true);
};
$("#math").onpointerout = () => highlight(focus, false);
$("#math").onclick = (e) => {
  const el = e.target.closest("[data-layer]");
  if (el) selectFromMath(el);
};
$("#math").onkeydown = (e) => {
  if ((e.key === "Enter" || e.key === " ") && e.target.dataset.layer) {
    e.preventDefault();
    selectFromMath(e.target);
  }
};
function markSide() {
  const k = focus,
    i = sideIndex;
  if (i < 0 || k === "c" || s.link[k]) return;
  const field = $("#n" + k + i);
  if (field) field.closest(".row").classList.add("picked");
  const h = $('[data-side="' + i + '"]');
  if (h) h.classList.add("picked");
  for (const el of all('[data-edit="' + k + '"][data-index="' + i + '"]'))
    el.classList.add("picked");
  const posIndex = i === 0 || i === 3 ? 0 : 1;
  for (const el of all('#math [data-layer="' + k + '"]')) {
    if (
      sheet !== 0 ||
      axis !== +(i % 2 === 0) ||
      !el.textContent.startsWith(names[k])
    )
      continue;
    let count = 0;
    el.innerHTML = el.textContent.replace(/\d+/g, (n) =>
      count++ === posIndex ? '<b class="sideDigit">' + n + "</b>" : n,
    );
  }
  const short = shorthand(s[k]).split(" "),
    n = short.length,
    at = n === 1 ? 0 : n === 2 ? i % 2 : n === 3 && i === 3 ? 1 : i;
  if (tab !== 1)
    for (const line of all(".line")) {
      const prop = line.querySelector("b")?.textContent;
      if (
        prop !== { a: "padding", m: "margin", b: "border-width" }[k] &&
        !(k === "b" && prop === "border")
      )
        continue;
      const value = line.querySelector("em");
      value.innerHTML = value.textContent
        .split(" ")
        .map((v, j) => (j === at ? "<mark>" + v + "</mark>" : v))
        .join(" ");
    }
  if (attr === focus)
    $("#desc").textContent =
      "正在调整" +
      sides[i] +
      "侧" +
      names[k] +
      "。当前简写的第 " +
      (at + 1) +
      " 个值控制这一侧。" +
      explainSides(k) +
      "。";
}
const tips12 = [
  [
    "四侧内边距相同，可用一个值表示。",
    "padding: 20px",
    "一个值同时控制上、右、下、左四边。",
  ],
  [
    "两个值分别控制上下和左右。",
    "padding: 20px 40px",
    "两值简写先写垂直方向，再写水平方向。",
  ],
  [
    "四值顺序为上、右、下、左。",
    "margin: 0 0 0 32px",
    "外边距改变边框外的空间。",
  ],
  [
    "从上方顺时针设置四边。",
    "padding: 8px 16px 24px 32px",
    "四值简写的最后一项控制左边。",
  ],
  [
    "横向边框总宽 = 左边框 + 右边框。",
    "border: 5px solid",
    "边框两侧合计占用 10px。",
  ],
  [
    "内容宽 = 目标边框盒宽 − 水平内边距 − 水平边框。",
    "300 − 40 − 10 = 250px",
    "content-box 下要先扣除左右内边距和边框。",
  ],
  [
    "声明宽 = 内容宽 + 左右内边距 + 左右边框。",
    "box-sizing: border-box，width: 320px",
    "320px 内含 48px 内边距和 8px 边框，内容宽 264px。",
  ],
  [
    "声明高 = 内容高 + 上下内边距 + 上下边框。",
    "100 + 40 + 8 = 148px",
    "用 border-box 反推高度时要加回上下两侧的空间。",
  ],
  [
    "父容器宽 = 内容宽 + 48 + 8。",
    "width: 100%，box-sizing: border-box",
    "本例的 100% 对应父容器内容宽 360px。使用 border-box 后，内容宽为 360 − 48 − 8 = 304px。",
  ],
  [
    "单侧外边距 = （总宽 − 边框盒宽）÷ 2。",
    "(360 − 300) ÷ 2 = 30px，左右各 30px",
    "外边距不计入边框盒宽度。",
  ],
];
function goals() {
  const d = dims(),
    rows = [];
  const add = (title, goal, current) => rows.push([title, goal, current]);
  const sidesGoal = (k, n) => add(names[k], String(n), shorthand(s[k]));
  const both = (k, n) =>
    add("左右" + names[k], n + " / " + n, s[k][3] + " / " + s[k][1]);
  const mode = (v) =>
    add(
      "模式",
      v ? "border-box" : "content-box",
      s.box ? "border-box" : "content-box",
    );
  if (index < 5)
    sidesGoal(
      scene()[5] || "a",
      ["20px", "20px 40px", "0px 0px 0px 32px", "8px 16px 24px 32px", "5px"][
        index
      ],
    );
  if (index === 5) {
    mode(false);
    both("a", 20);
    both("b", 5);
    add("边框盒宽", 300, d.b[0]);
  }
  if (index === 6) {
    mode(true);
    add("声明宽", 320, s.w);
    sidesGoal("a", "24px");
    sidesGoal("b", "4px");
    add("边框盒宽", 320, d.b[0]);
  }
  if (index === 7) {
    mode(true);
    sidesGoal("a", "20px");
    sidesGoal("b", "4px");
    add("内容高", 100, d.c[1]);
  }
  if (index === 8) {
    sidesGoal("a", "24px");
    sidesGoal("b", "4px");
    sidesGoal("m", "0px");
    add("占宽", 360, d.m[0]);
  }
  if (index === 9) {
    sidesGoal("a", "16px");
    sidesGoal("b", "2px");
    both("m", 30);
    add("边框盒宽", 300, d.b[0]);
    add("占宽", 360, d.m[0]);
  }
  return rows;
}
function goalSVG() {
  const t = Object.assign(defaults(), scene()[2]);
  if (index < 5)
    t[scene()[5] || "a"] = [
      four(20),
      [20, 40, 20, 40],
      [0, 0, 0, 32],
      [8, 16, 24, 32],
      four(5),
    ][index];
  if (index === 5) t.w = 250;
  if ([6, 8].includes(index)) t.box = true;
  if (index === 7) t.h = 148;
  if (index === 9) t.m = four(30);
  const d = dims(t.box, t);
  let x = 0,
    y = 0;
  return (
    '<svg aria-label="参考布局" viewBox="0 0 ' +
    d.m.join(" ") +
    '">' +
    ["m", "b", "a", "c"]
      .map((k) => {
        const rect =
          '<rect x="' +
          x +
          '" y="' +
          y +
          '" width="' +
          d[k][0] +
          '" height="' +
          d[k][1] +
          '" fill="var(--' +
          k +
          ')"/>';
        if (k !== "c") {
          x += t[k][3];
          y += t[k][0];
        }
        return rect;
      })
      .join("") +
    "</svg>"
  );
}
function exercisePanel() {
  const lesson = $("#lesson"),
    ok = answerCommitted(),
    rows = goals(),
    passed = rows.filter((r) => r[1] === r[2]).length;
  $("#hint").textContent = ["思路", "看公式", "参考答案", "收起提示"][hintStep];
  const goal = document.createElement("button");
  goal.id = "goal";
  goal.textContent = "目标 " + passed + "/" + rows.length;
  $("#hint").before(goal);
  if (targetOpen)
    lesson.insertAdjacentHTML(
      "beforeend",
      '<div class="goals">' +
        goalSVG() +
        "<table><thead><tr><th>检查项</th><th>目标</th><th>当前</th></tr></thead><tbody>" +
        rows
          .map(
            ([name, a, b]) =>
              "<tr><td>" +
              name +
              "</td><td>" +
              a +
              '</td><td class="' +
              (a === b ? "pass" : "pending") +
              '">' +
              b +
              (a === b ? " ✓" : " · 待调") +
              "</td></tr>",
          )
          .join("") +
        "</tbody></table></div>",
    );
  if (hintStep && !ok)
    lesson.insertAdjacentHTML(
      "beforeend",
      '<p class="reveal">' +
        [
          "",
          "思路 · " + scene()[4],
          "公式 · " + tips12[index][0],
          "参考 · " + tips12[index][1],
        ][hintStep] +
        "</p>",
    );
  if (ok) {
    $("#hint").hidden = true;
    $("#instruction").textContent = tips12[index][2];
    $("#tip").className = "success";
  } else if (hintStep)
    $("#instruction").textContent =
      "调整参数后自动判定。点击「目标」对照当前值。";
}
function enhance() {
  all(".row.picked").forEach((el) => el.classList.remove("picked"));
  const d = dims(),
    tip = $("#instruction");
  $("#tip").className = "";
  for (const k of ["c", "b", "m"]) {
    const btn = $('[data-ruler="' + k + '"]');
    btn.innerHTML =
      { c: "内容尺寸", b: "边框盒尺寸", m: "含外边距" }[k] +
      "<b>" +
      d[k].join(" × ") +
      " px</b>";
  }
  all("#math [data-layer]").forEach((el) => {
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    const k = el.dataset.layer;
    if (
      previous &&
      (k === "c"
        ? previous.w !== s.w || previous.h !== s.h
        : s[k].join() !== previous[k].join())
    )
      el.classList.add("changed");
  });
  if (view === 0 && tour < 0) {
    tip.textContent =
      "双击画布数字可直接编辑，拖动白色手柄调整" +
      names[focus] +
      "。Shift 可按 10px 步进。";
    if (previous && attr === "outline")
      tip.textContent = "轮廓线不参与布局，切换前后边框盒尺寸不变。";
    else if (previous && focus === "m" && s.m.join() !== previous.m.join())
      tip.textContent =
        "外边距位于边框之外。边框盒宽度不变，含外边距宽度为 " + d.m[0] + "px。";
    else if (
      previous &&
      s.box &&
      focus === "a" &&
      s.a.join() !== previous.a.join()
    )
      tip.textContent =
        "border-box 优先容纳边框和内边距，剩余内容尺寸为 " +
        d.c.join(" × ") +
        "px。";
    if ($("#diff").checked && previous)
      tip.textContent =
        "虚线为调整前的" +
        ghostKeys()
          .map((k) => ({ m: "外边距边界", b: "边框盒", c: "内容区" })[k])
          .join("和") +
        "。" +
        changeText();
    if (nearOn())
      tip.textContent =
        (flow === 0
          ? "右外边距 " + s.m[1] + " + 参照左外边距 0"
          : flow === 1
            ? "普通流相邻正外边距合并，max(" + s.m[2] + ", 20)"
            : "Flex 外边距不合并，" + s.m[2] + " + 20") +
        " = " +
        gapSize() +
        "px。";
  }
  if (view === 2 && index === 3) {
    $("#lesson").insertAdjacentHTML(
      "beforeend",
      '<div class="articleSwitch"><button data-article="0">普通文档流</button><button data-article="1">Flex 纵向</button></div>',
    );
    tabs("article", +articleFlex);
    tip.textContent =
      (articleFlex
        ? "外边距不合并，" + s.m[2] + " + " + s.m[0]
        : "相邻正外边距合并，max(" + s.m[2] + ", " + s.m[0] + ")") +
      " = " +
      articleGap() +
      "px。";
  }
  if (view === 2 && percent() && d.m[0] * (index === 5 ? 2 : 1) > 360) {
    $("#tip").className = "warning";
    tip.textContent += " 检查两侧边框、内外边距和尺寸模式。";
  }
  if (view === 0 && tour < 0 && attr === "outline")
    tip.textContent =
      "轮廓线不参与尺寸计算。切换它不会改变内容区或边框盒的宽高。";
  if (view === 3) exercisePanel();
  if (d.c.includes(0) && view !== 1 && !(view === 3 && answerCommitted())) {
    $("#tip").className = "warning";
    tip.textContent =
      "内容区有一边已缩到 0px。请减少内边距或边框，或增加声明尺寸。";
  }
  paint();
  markSide();
}

init();
