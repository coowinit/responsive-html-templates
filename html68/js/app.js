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
const modes = ["static", "relative", "absolute", "fixed", "sticky"],
  cn = ["默认定位", "相对定位", "绝对定位", "固定定位", "粘性定位"];
const theory = [
  "默认定位，四边偏移无效。普通块的 z-index 通常无效，Flex 和 Grid 子项可以例外。",
  "先按普通流排版，再相对原位置移动。原来的空间保留，后面的 C 不会补位。",
  "脱离普通流。本例以最近的非 static 祖先的内边距边界定位。若没有这样的祖先，则使用初始包含块。",
  "脱离普通流。本例中 B 相对实验视口定位，滚动时位置保持不变。transform 等属性也可能让祖先成为固定定位的包含块。",
  "保留普通流位置，以最近滚动视口的边缘为阈值，并受包含块限制。纵向吸附至少需要一个非 auto 的垂直偏移。",
];
const modeIcons = [
  "M4 3h16v6H4zM4 15h16v6H4z",
  "M3 3h12v4M3 3v12h4M9 9h12v12H9z",
  "M12 2v5m0 10v5M2 12h5m10 0h5M5 12a7 7 0 1 0 14 0 7 7 0 1 0-14 0",
  "M8 3h8l-1 7 4 5H5l4-5zM12 15v7",
  "M3 3h18v5H3zM12 21V11m-4 4 4-4 4 4",
];
const edges = ["top", "right", "bottom", "left"],
  edgeCN = ["上", "右", "下", "左"];
const anchors = ["tl", "tc", "tr", "cl", "mid", "cr", "bl", "bc", "br"],
  anchorsCN = [
    "左上",
    "顶部居中",
    "右上",
    "左侧居中",
    "居中",
    "右侧居中",
    "左下",
    "底部居中",
    "右下",
  ];
const centered = (k) =>
  (s.center === true && ["left", "top"].includes(k)) || s.center === k;
const modesEl = $("#modes");
modesEl.innerHTML = modes
  .map((m, i) => {
    paths[m] = modeIcons[i];
    return (
      '<button data-pos="' +
      m +
      '">' +
      icon(m) +
      m +
      "<small>" +
      cn[i] +
      "</small></button>"
    );
  })
  .join("");
$("#anchors").innerHTML = anchors
  .map(
    (a, i) =>
      `<button data-anchor="${a}" aria-label="${anchorsCN[i]}" title="${anchorsCN[i]}"><svg viewBox="0 0 24 24" width="19" height="19"><rect x="2" y="2" width="20" height="20" rx="4" fill="none" stroke="currentColor" opacity=".36"/><rect x="${4 + (i % 3) * 5}" y="${4 + Math.floor(i / 3) * 5}" width="6" height="6" rx="1.5" fill="currentColor"/></svg></button>`,
  )
  .join("");
$("#sheet").innerHTML =
  "<b>定位速查 · 点击一行进入实验</b>" +
  modes
    .map(
      (m, i) =>
        `<button data-jump="${m}"><strong>${m}</strong><span>${[2, 3].includes(i) ? "脱离流" : "保留占位"}</span><span>${["普通流 · 正文", "自身原位 · 微调", "包含块 · 角标", "通常是视口 · 悬浮按钮", "滚动视口与包含块 · 吸顶"][i]}</span></button>`,
    )
    .join("");
$("#fields").innerHTML = edges
  .map(
    (k, i) =>
      '<div class="row"><button data-edge="' +
      k +
      '" title="切换 ' +
      k +
      ' 与 auto">' +
      k +
      '</button><input type="range" aria-label="' +
      k +
      ' 滑块" id="r' +
      k +
      '" data-key="' +
      k +
      '" min="-400" max="680"><input type="number" placeholder="auto" aria-label="' +
      k +
      ' 数值" id="n' +
      k +
      '" data-key="' +
      k +
      '" min="-400" max="680"></div>',
  )
  .join("");
for (const btn of all(".fold")) {
  btn.insertAdjacentHTML("afterbegin", icon("down"));
  btn.setAttribute("aria-expanded", true);
}
const initial = () => ({
  pos: "absolute",
  parent: true,
  top: 160,
  left: 298,
  right: null,
  bottom: null,
  raw: false,
  center: false,
  z: null,
  isolate: false,
  parentZ: 1,
});
const stickyPreset = { pos: "sticky", top: 12, left: null };
const stackPreset = { top: 94, left: 180, z: 2 };
const cases = [
  [
    "产品图片角标",
    "选择右上角，调整标签与图片边缘的距离。",
    { right: 18, top: 18, left: null },
    "badge",
  ],
  [
    "首屏文案",
    "拖动标题组，观察背景图和文字的相对位置。",
    { top: 160, left: 36 },
    "hero",
  ],
  [
    "回到顶部",
    "滚动页面，观察右下角按钮与视口边缘的距离。",
    { pos: "fixed", right: 20, bottom: 20, left: null, top: null },
    "back",
  ],
  [
    "吸顶导航",
    "向下滚动，看导航栏何时吸附，又在何时离开。",
    { ...stickyPreset, top: 0 },
    "navigation",
  ],
  [
    "粘性侧栏",
    "滚动文章，观察目录怎样受文章容器底部约束。",
    { ...stickyPreset, top: 22 },
    "sidebar",
  ],
  [
    "弹窗居中",
    "选择居中。50% 取自视口，translate 的百分比取自弹窗自身。",
    { pos: "fixed", center: true, left: 0, top: 0 },
    "modal",
  ],
  [
    "播放按钮",
    "将圆形播放按钮置于图片中心。尝试取消父容器定位。",
    { center: true, top: 0, left: 0 },
    "play",
  ],
  [
    "卡片重叠",
    "修改 B 的层级，看看它能否同时盖住 A 和 C。",
    stackPreset,
    "stack",
  ],
];
const oldTasks = [
  [
    "回到普通流",
    "让 B 使用默认定位，回到 A 和 C 之间。",
    {},
    "normal",
    () => s.pos === "static",
    "选择不使用任何定位偏移的默认方式。",
    "static 会让 B 按文档顺序排列。",
  ],
  [
    "保留原来的空间",
    "用 relative 让 B 向右移动 60px，向下移动 20px。",
    { pos: "relative", left: 0, top: 0 },
    "normal",
    () => s.pos === "relative" && offsetX() === 60 && offsetY() === 20,
    "使用左上方向。正的 left 向右移动，正的 top 向下移动。",
    "C 的位置不变，因为 B 仍保留原来的空间。",
  ],
  [
    "给角标找参照物",
    "让 B 相对图片定位，固定在右上角，距上、右各 16px。",
    { parent: false, top: 40, left: 40 },
    "badge",
    () =>
      s.pos === "absolute" &&
      s.parent &&
      !s.center &&
      s.top === 16 &&
      s.right === 16,
    "将父容器设为 relative，B 设为 absolute，再选右上。",
    "最近的定位祖先为图片容器，右上偏移始终以该容器为准。",
  ],
  [
    "覆盖图片中心",
    "用 absolute、50% 和 translate 让播放按钮在父容器内居中。",
    { pos: "relative", top: 0, left: 0 },
    "play",
    () =>
      s.pos === "absolute" &&
      s.parent &&
      s.center === true &&
      !s.raw &&
      s.left === 0 &&
      s.top === 0,
    "先选择 absolute，再点击居中预设。",
    "50% 定位到容器中心，再向回移动自身宽高的一半。",
  ],
  [
    "固定在视口",
    "把 B 固定在视口右下角，距右、下各 20px，再滚动至少 160px。",
    { pos: "absolute", left: null, top: null, right: 10, bottom: 10 },
    "back",
    () =>
      s.pos === "fixed" &&
      !s.center &&
      s.right === 20 &&
      s.bottom === 20 &&
      scrollYpx >= 160,
    "选择 fixed 和右下角，设置偏移后拉动滚动条。",
    "fixed 在本例中始终以视口为准。",
  ],
  [
    "吸附到顶部",
    "把 B 设为 sticky，top 为 0。滚动至少 200px，让它正贴在视口顶部。",
    { ...stickyPreset, pos: "relative", top: 18 },
    "navigation",
    () =>
      s.pos === "sticky" &&
      s.top === 0 &&
      scrollYpx >= 200 &&
      Math.abs(rect(".target").top) < 1,
    "调整 top 后向下滚动。滚得太远时，父容器会把 B 一起带走。",
    "sticky 只在指定的滚动区间内吸附。",
  ],
  [
    "调整遮挡顺序",
    "保持父容器 relative、B 为 absolute，使 B 在重叠处盖住 C（层级 3）。",
    stackPreset,
    "stack",
    () => stackPass() && !s.isolate,
    "在同一层叠上下文中，把 B 的 z-index 调到 3 以上。",
    "相同层级时，后绘制的 C 在上方。",
  ],
  [
    "跨越层叠上下文",
    "B 的层级已经是 9。保留父容器 relative 和 B 的 absolute，让 B 在重叠处盖住 C。",
    { ...stackPreset, isolate: true, z: 9 },
    "stack",
    () => stackPass(),
    "提高父级的 z-index。",
    "子元素的层级不能直接超越父级所在的层叠上下文。",
  ],
];
const tasks = [
  ...oldTasks.slice(0, 2),
  [
    "移动但保留空间",
    "让 B 在视口内向右移动至少 100px，垂直位置不变，C 留在原处。",
    { pos: "static", left: 0, top: 0 },
    "normal",
    () => s.pos === "relative" && offsetX() >= 100 && offsetY() === 0,
    "选 relative，设置 left 为 100，top 为 0。",
    "相对定位仍会为 B 保留空间。",
  ],
  [
    "让 C 向前补位",
    "用 absolute 让 C 补到 B 原位，把 B 放在 C 右边，两者不要重叠。",
    { pos: "relative", top: 0, left: 0 },
    "normal",
    () => s.pos === "absolute" && rect(".target").left >= rect(".other").right,
    "选择 absolute，再点九宫格右上。",
    "B 脱离普通流，C 填补空位。",
  ],
  oldTasks[2],
  [
    "修复角标参照",
    "保持上、右各 24px，让角标跟随图片右上角。",
    { parent: false, top: 24, right: 24, left: null },
    "badge",
    () =>
      s.pos === "absolute" &&
      s.parent &&
      !s.center &&
      s.top === 24 &&
      s.right === 24,
    "将图片父容器从 static 切换为 relative。",
    "保持偏移不变，改变包含块也会改变最终位置。",
  ],
  ...oldTasks.slice(3, 6),
  [
    "留出吸顶间距",
    "用 sticky 让导航吸附后距顶部 20px，滚动至少 200px。",
    { ...stickyPreset, top: 0 },
    "navigation",
    () => s.pos === "sticky" && s.top === 20 && scrollYpx >= 200,
    "设置 top 为 20，点击吸附中。",
    "top 指定吸附阈值，父容器的边界仍然有效。",
  ],
  ...oldTasks.slice(6),
];
tasks[11][1] = "保留父级独立层叠上下文和 B 的绝对定位，提高父层级让 B 盖住 C。";
tasks[11][5] = "保持父级 relative，点击「父级 → 4」或输入大于 3 的层级。";
tasks[10][1] += " 请保持父级 z-index 为 auto。";
const clues = [
  "哪种定位是默认值？",
  "移动后原来的位置需要留空吗？",
  "哪种偏移不影响后续元素？",
  "什么情况下兄弟元素会补位？",
  "偏移要从图片哪两条边算起？",
  "偏移已经正确，问题出在谁是参照物。",
  "两个 50% 把按钮的哪个点放在了中心？",
  "滚动时哪个参照物不会移动？",
  "观察阈值线与顶部的距离。",
  "吸附时要保留多少间距？",
  "同一上下文里，3 和 3 谁先绘制？",
  "C 和 B 的父级谁更靠前？",
];
const answers = [
  ".target { position: static; }",
  "relative; left: 60px; top: 20px",
  "relative; left: 100px; top: 0",
  "absolute; top: 16px; right: 16px",
  "absolute; top: 16px; right: 16px",
  "absolute; top: 24px; right: 24px",
  "absolute; top: 50%; left: 50%; transform: translate(-50%, -50%)",
  "fixed; right: 20px; bottom: 20px",
  "sticky; top: 0",
  "sticky; top: 20px",
  "absolute; z-index: 5",
  "absolute; z-index: 9",
];
function checkGoal() {
  const r = rect(".target"),
    p = rect(".parent"),
    near = (a, b) => Math.abs(a - b) < 1,
    c = inside(".other")?.getBoundingClientRect();
  const geometry = [
    () => near(r.x, startRect.x) && near(c.top, r.bottom + 16),
    () => near(r.x - startRect.x, 60) && near(r.y - startRect.y, 20),
    () =>
      r.right <= 680 && r.x - startRect.x >= 100 && near(c.y, startRect.y + 96),
    () =>
      near(c.y, startRect.y) && r.right <= 680 && r.top >= 0 && r.bottom <= 444,
    () => near(p.right - r.right, 16) && near(r.top - p.top, 16),
    () => near(p.right - r.right, 24) && near(r.top - p.top, 24),
    () =>
      near(r.x + r.width / 2, p.x + p.width / 2) &&
      near(r.y + r.height / 2, p.y + p.height / 2),
    () => near(r.right, 660) && near(r.bottom, 424),
    () => near(r.top, 0),
    () => near(r.top, 20),
    () => true,
    () => s.isolate && s.parentZ > 3,
  ];
  return (
    lesson()[4]() &&
    geometry[index]() &&
    r.left >= -0.5 &&
    r.right <= 680.5 &&
    r.top >= -0.5 &&
    r.bottom <= 444.5
  );
}
let view = 0,
  index = 0,
  s = initial(),
  historyList = [],
  redoList = [],
  last = null,
  tab = 0,
  codeTab = 0,
  active = "pos",
  scrollYpx = 0,
  anim = 0,
  drag = null,
  edit = null,
  showHint = 0,
  codeText = "",
  exportText = "",
  timer;
const done = new Set(),
  frame = $("#preview"),
  doc = frame.contentDocument,
  win = frame.contentWindow;
const inside = (q) => doc.querySelector(q),
  rect = (q) => inside(q).getBoundingClientRect();
const lesson = () =>
  view === 3 ? cases[index] : view === 4 ? tasks[index] : null;
const kind = () => lesson()?.[3] || ["normal", "scroll", "stack"][view];
const stack = () => kind() === "stack";
const scrollable = () =>
  ["scroll", "navigation", "sidebar", "back"].includes(kind()) ||
  (["fixed", "sticky"].includes(s.pos) && !stack() && kind() !== "modal");
const preset = () =>
  Object.assign(
    initial(),
    lesson()?.[2] ||
      (view === 1 ? stickyPreset : view === 2 ? stackPreset : {}),
  );
const offsetX = () => s.left ?? -(s.right ?? 0),
  offsetY = () => s.top ?? -(s.bottom ?? 0);
const px = (v) => (v === null ? "auto" : v + "px");
const clamp = (n, min, max) => Math.min(max, Math.max(min, Math.round(n)));
// 仅在 B 与 C 的可见形状都命中时才比较。圆角外的空白不算重叠。
function stackHit() {
  const a = rect(".target"),
    b = rect(".other");
  const left = Math.max(0, a.left, b.left),
    right = Math.min(680, a.right, b.right);
  const top = Math.max(0, a.top, b.top),
    bottom = Math.min(444, a.bottom, b.bottom);
  if (right <= left || bottom <= top) return null;
  const B = inside(".target"),
    C = inside(".other");
  for (const dx of [0.5, 0.25, 0.75])
    for (const dy of [0.5, 0.25, 0.75]) {
      const layers = doc.elementsFromPoint(
        left + (right - left) * dx,
        top + (bottom - top) * dy,
      );
      const bi = layers.indexOf(B),
        ci = layers.indexOf(C);
      if (bi !== -1 && ci !== -1) return bi < ci ? "B" : "C";
    }
  return null;
}
function stackPass() {
  return (
    s.parent &&
    s.pos === "absolute" &&
    (s.isolate ? s.parentZ : s.z) > 3 &&
    stackHit() === "B"
  );
}
function tabs(key, value) {
  for (const el of all("[data-" + key + "]")) {
    const on = el.dataset[key] == value;
    el.classList.toggle("on", on);
    el.setAttribute("aria-pressed", on);
  }
}
function notify(text) {
  $("#toast").textContent = text;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#toast").textContent = ""), 2000);
}
function save() {
  last = { ...s };
  historyList.push(last);
  if (historyList.length > 80) historyList.shift();
  redoList = [];
}
function rewind(from, to) {
  if (!from.length) return;
  last = { ...s };
  to.push(last);
  s = from.pop();
  active = "pos";
  render();
}
function reset() {
  stop();
  $("#collapse").setAttribute("aria-expanded", "true");
  s = preset();
  last = null;
  edit = drag = null;
  historyList = [];
  redoList = [];
  active = "pos";
  tab = codeTab = 0;
  showHint = 0;
  if (innerWidth > 1030)
    $("aside").scrollTop = stack() ? $("aside").scrollHeight : 0;
  win.scrollTo(0, 0);
  scrollYpx = 0;
  $("#lab").scrollTop = 0;
  $("#collapse").title = "收起解析";
  $("#collapse").setAttribute("aria-label", "收起解析");
  $("#details").hidden = false;
  $("#collapse").innerHTML = icon("down");
  buildLesson();
  render();
  if (innerWidth > 1030 && stack())
    $("aside").scrollTop = $("aside").scrollHeight;
}
function buildLesson() {
  const el = $("#lesson");
  el.hidden = view === 0;
  if (view === 0) {
    el.innerHTML = "";
    return;
  }
  if (view === 1)
    el.innerHTML =
      '<div><b>滚动观察</b><button data-quick="relative">随页面滚动</button><button data-quick="fixed">固定</button><button data-quick="sticky">粘性</button></div><p>切换模式后拖动滚动条，观察 B 与视口、父容器的距离。</p>';
  if (view === 2)
    el.innerHTML =
      '<div><b>层叠顺序</b><button data-level="2">B 在 C 下方</button><button data-level="5">B 在 C 上方</button><button data-level="9">父级限制</button><button id="testChild">B → 999</button><button id="testParent">父级 → 4</button></div><p>A 和 B 在父容器中，C 在容器外。三个预设会恢复重叠位置。</p>';
  if (view >= 3) {
    const list = view === 3 ? cases : tasks;
    el.innerHTML =
      '<div><label class="picker"><span>' +
      (view === 4
        ? ["基础 · ", "参照 · ", "进阶 · "][Math.floor(index / 4)]
        : "") +
      (index + 1) +
      " / " +
      list.length +
      "　" +
      lesson()[0] +
      '</span><select aria-label="选择' +
      (view === 3 ? "案例" : "练习") +
      '">' +
      list
        .map(
          (v, i) =>
            '<option value="' +
            i +
            '">' +
            (i + 1) +
            " / " +
            list.length +
            "　" +
            v[0] +
            "</option>",
        )
        .join("") +
      '</select></label><button id="next">下一个 →</button>' +
      (view === 4
        ? '<button id="hint">提示</button><button id="again">再练一次</button>'
        : "") +
      "</div><p>" +
      lesson()[1] +
      "</p>" +
      (view === 4 ? '<p id="feedback" role="status"></p>' : "");
    el.querySelector("select").value = index;
  }
}
function grade() {
  if (view !== 4) return;
  const ok = checkGoal(),
    committed = ok && !drag && !edit;
  if (committed) done.add(index);
  $("#progress").textContent = done.size + "/" + tasks.length;
  $("#feedback").classList.toggle("ok", committed);
  if (!$("#checks"))
    $("#feedback").insertAdjacentHTML("beforebegin", '<div id="checks"></div>');
  $("#checks").innerHTML = criteria(ok)
    .map(
      ([label, yes]) =>
        `<span class="${yes ? "met" : ""}">${yes ? "✓" : "○"} ${label}</span>`,
    )
    .join("");

  const proof = [
    "默认定位 · 顺序 A/B/C",
    "relative · 右 60px · 下 20px",
    "保留占位 · C 未移动",
    "脱离普通流 · C 已补位",
    "父容器定位 · 右上各 16px",
    "参照已修复 · 偏移 24px",
    "两轴中心重合",
    "视口固定 · 右下各 20px",
    "吸顶 0px · 已滚动",
    "吸顶 20px · 已滚动",
    "实际重叠 · B 在上方",
    "父层级超过 3 · B 在上方",
  ];
  const source =
    index === 0
      ? answers[0]
      : ([4, 5, 6, 10, 11].includes(index)
          ? ".parent { position: relative;" +
            (index === 11 ? " z-index: 4;" : "") +
            " } "
          : "") +
        ".target { position: " +
        answers[index] +
        "; }";
  $("#feedback").innerHTML = committed
    ? (done.size === 12 ? "全部完成！" : "✓ 已达标　") +
      proof[index] +
      "。" +
      lesson()[6]
    : ok
      ? "松开或确认数值即可完成。"
      : [
          "调整参数或拖动 B，系统会检查属性和实际位置。",
          "想一想　" + clues[index],
          "试一试　" + lesson()[5],
          "<code>" + source + "</code>",
        ][showHint];
  $("#hint").textContent = ["提示 1/3", "提示 2/3", "参考代码", "收起提示"][
    showHint
  ];
  $("#hint").hidden = committed;
  $("#again").hidden = !committed;
  $("#next").textContent = index === 11 ? "回到首题" : "下一题 →";
  all("#lesson option").forEach((e, i) => {
    const t =
      i +
      1 +
      " / " +
      tasks.length +
      "　" +
      tasks[i][0] +
      (done.has(i) ? " ✓" : "");
    if (e.textContent !== t) e.textContent = t;
  });
}
function anchor() {
  if (!["absolute", "fixed"].includes(s.pos)) return "";
  if (edges.some((k) => s[k] !== null && s[k] !== (centered(k) ? 0 : 16)))
    return "";
  if (s.center === true) return s.raw ? "" : "mid";
  if (
    (s.left === null && s.right === null) ||
    (s.top === null && s.bottom === null)
  )
    return "";
  return (
    (centered("top") ? "c" : s.top !== null ? "t" : "b") +
    (centered("left") ? "c" : s.left !== null ? "l" : "r")
  );
}
function updatePanel() {
  tabs("view", view);
  tabs("pos", s.pos);
  tabs("parent", +s.parent);
  tabs("anchor", anchor());
  tabs("tab", tab);
  tabs("code", codeTab);
  tabs("quick", s.pos);
  $("#undo").disabled = !historyList.length;
  $("#redo").disabled = !redoList.length;
  const normal = s.pos === "static";
  $("#stages").title = "按实测的吸附起点与边界滚动";
  $("#isolateLabel").title = "开启时默认父层级为 1，取消后恢复 auto";
  $("#parentTip").textContent =
    s.pos === "absolute"
      ? s.parent
        ? "B 以父容器的内边距边界为准。"
        : "当前没有定位祖先，B 以初始包含块为准。"
      : s.pos === "fixed"
        ? "本例的父容器不会改变 fixed 的参照物。"
        : "选 absolute 可观察父容器的作用。";
  $("#quickBox").hidden = !["absolute", "fixed"].includes(s.pos);
  $("#anchorTitle").textContent =
    anchorsCN[anchors.indexOf(anchor())] || "自定义";
  $("#anchorTip").textContent = s.center
    ? "50% 对齐起点，再反移自身的一半。"
    : "点击九宫格定位，边距预设 16px。";
  $("#swap").hidden = s.pos !== "absolute";
  $("#swap").textContent = s.parent
    ? "对比 · 改用初始包含块"
    : "对比 · 改用父容器";
  $("#boost").hidden = !stack();
  edges.forEach((k, i) => {
    const n = $("#n" + k),
      r = $("#r" + k),
      btn = $('[data-edge="' + k + '"]');
    btn.disabled = n.disabled = r.disabled = normal;
    btn.classList.toggle("on", !normal && s[k] !== null);
    n.classList.toggle("auto", s[k] === null);
    if (n !== edit) n.value = s[k] ?? "";
    r.value = s[k] ?? 0;
  });
  $("#offsetTip").textContent = normal
    ? "static 下偏移不生效。"
    : s.center
      ? "居中轴的数值为相对中心的偏移量。"
      : "点击方向名切换 auto。每轴只启用一侧。";
  // 数字框可输入到 999。拖动时保持刻度稳定，避免滑块跳动。
  const slider = $("#zRange");
  if (edit !== slider) slider.max = String(Math.max(12, s.z ?? 0));
  slider.setAttribute(
    "aria-valuetext",
    normal ? "未应用" : String(s.z ?? "auto"),
  );
  slider.title = "快速调节 0～" + slider.max + "，数字框可输入 0～999";
  $("#autoZ").disabled = normal;
  $("#autoZ").checked = s.z === null;
  for (const el of [$("#z"), $("#zRange")]) {
    el.disabled = normal;
    if (edit !== el) el.value = s.z ?? (el.id === "z" ? "" : 0);
  }
  $("#z").placeholder = "auto";
  $("#isolateLabel").hidden = !stack();
  $("#isolate").checked = s.isolate;
  $("#isolate").disabled = !s.parent;
  $("#zTip").textContent = stack()
    ? s.isolate
      ? "父级 z-index 为 " + s.parentZ + "，外部 C 为 3。"
      : "A 为 1，C 为 3。试试让 B 大于 3。"
    : "本例可输入 0～999。auto 与 0 对层叠上下文的影响可能不同。";
  $("#scrollTools").hidden = !scrollable();
  $("#comments").disabled = codeTab === 2;
  $("#ghost").disabled = stack();
  $("#frameTitle").textContent = "实验视口　680 × 444 px";
  $("#flow").hidden =
    kind() !== "normal" || !["absolute", "relative"].includes(s.pos);
  $("#flow").textContent =
    s.pos === "absolute" ? "对比 relative" : "对比 absolute";
  $("#stepCenter").hidden = s.center !== true;
  $("#stepCenter").textContent = s.raw
    ? "② 补偿自身宽高的一半"
    : "① 只看 50% 定位起点";
  $("#parentBox").hidden = !stack();
  if (edit !== $("#pz")) $("#pz").value = s.isolate ? s.parentZ : "";
  tabs("pz", s.isolate ? s.parentZ : "auto");
  $("#yellow").hidden = !stack() || !s.isolate;
  $('[data-guide="ghost"]').hidden = stack();
  $("#snap").parentNode.hidden =
    !["absolute", "fixed"].includes(s.pos) || !!s.center;
  if (s.raw && s.center) {
    $("#anchorTitle").textContent = "仅定位起点";
    $("#anchorTip").textContent = "50% 参考包含块，尚未反向平移。";
  }
  if (normal) $("#zTip").textContent = "static 下本实验不输出 z-index。";
}
// 实验画布与独立导出共用布局和 CSS，辅助图层只存在于实验室中。
const baseCSS = `* { box-sizing: border-box; }
body {
  margin: 0;
  font: 16px/1.5 system-ui, sans-serif;
  color: #203050;
}
.page {
  display: flow-root;
  min-height: 444px;
}
.parent {
  width: min(540px, 88%);
  height: 320px;
  margin: 62px auto 0;
  padding: 24px 28px;
  background: #f3f7ff;
  border-radius: 12px;
}
.tile {
  width: 156px;
  height: 80px;
  margin-bottom: 16px;
  display: grid;
  place-content: center;
  text-align: center;
  border-radius: 10px;
  font-weight: 700;
  color: white;
  font-size: 21px;
}
.tile small {
  font-size: 13px;
  font-weight: 500;
}
.first { background: #099e92; }
.other { background: #eb8432; }
.target {
  background: #5847e9;
  color: white;
  box-shadow: 0 5px 12px #5141c52b;
}`;
function example() {
  const k = kind(),
    a = '<div class="tile first">A<small>前一个元素</small></div>',
    b = '<div class="tile target">B<small>' + s.pos + "</small></div>",
    c = '<div class="tile other">C<small>后一个元素</small></div>';
  let children = [a, b, c],
    outside = "",
    style = "",
    extra = "",
    label = "";
  const sceneScroll = scrollable();
  if (["absolute", "fixed"].includes(s.pos))
    style += "\n.tile.target { margin-bottom: 0; }";
  if (sceneScroll)
    style +=
      "\n.page { min-height: 1360px; }\n.parent { margin-top: 148px; height: 660px; }";
  if (stack()) {
    children = [
      '<div class="tile first">A<small>z-index: 1</small></div>',
      '<div class="tile target">B<small>z-index: ' +
        (s.z ?? "auto") +
        "</small></div>",
    ];
    outside = '<div class="tile other">C<small>z-index: 3</small></div>';
    extra =
      "\n.first {\n  position: absolute;\n  left: 70px;\n  top: 46px;\n  z-index: 1;\n}\n.other {\n  position: absolute;\n  left: 53%;\n  top: 208px;\n  z-index: 3;\n}";
    style +=
      "\n.tile { width: 192px; height: 126px; }\n.first, .target { place-content: start; padding: 20px 24px; text-align: left; }\n.other { place-content: center end; padding-right: 28px; text-align: right; }";
  }
  if (["badge", "hero", "play", "back"].includes(k)) {
    const titles = {
      badge: "新品 NEW",
      hero: "<strong>湖畔露台</strong><br>探索自然的户外空间",
      play: "▶",
      back: "↑",
    };
    children = ['<div class="target">' + titles[k] + "</div>"];
    style +=
      '\n.parent {\n  background: linear-gradient(#15233911,#15233944), url("decking.webp") center / cover;\n}\n.target { padding: 10px 18px; border-radius: 8px; width: max-content; font-weight: 600; }';
    if (k === "hero")
      style +=
        "\n.target { background: #102b39b0; padding: 16px 26px; }\n.target strong { font-size: 32px; }";
    if (k === "play" || k === "back")
      style +=
        "\n.target { width: 62px; height: 62px; display: grid; place-items: center; padding: 0; border-radius: 50%; font-size: 26px; }";
    if (k === "back") style += "\n.parent { margin-top: 32px; height: 356px; }";
  }
  if (k === "modal") {
    children = [
      '<div class="target"><strong>欢迎体验</strong><br>这是一个居中弹窗</div>',
    ];
    style +=
      "\n.page { background:#25395c70; }\n.parent { background: transparent; }\n.target { width: 280px; padding: 32px; text-align: center; border-radius: 16px; background: white; color: #243052; }\n.target strong { font-size: 26px; }";
  }
  if (k === "navigation" || k === "sidebar") {
    children = [
      '<div class="target">' +
        (k === "navigation"
          ? "木境　 /　 产品系列　　 空间灵感　　 联系我们"
          : "文章目录<br><br>01　选材<br>02　安装<br>03　维护") +
        "</div>",
      '<article><h2>户外空间指南</h2><div class="lines"></div></article>',
    ];
    style +=
      "\n.parent { padding: 0; border-radius: 0; }\n.target { width: " +
      (k === "navigation" ? "min(540px,88vw)" : "145px") +
      "; padding: 18px; border-radius: 8px; font-size: 16px; }\narticle { padding: 16px 24px; }\n.lines { height: 380px; background: repeating-linear-gradient(#d2deee 0 6px, transparent 6px 24px); }";
    if (k === "sidebar")
      style +=
        "\n.parent { display: flex; align-items: flex-start; }\narticle { flex: 1; }";
  }
  if (sceneScroll) {
    outside += "\n  <footer>后续内容 · 继续滚动，观察 B 的位置</footer>";
    style +=
      "\nfooter { margin: 32px auto; width: 82%; height: 410px; padding-top: 32px; text-align: center; color: #61718b; background: #f5f7fb; border-radius: 12px; }";
  }
  const markup =
    '<main class="page">\n  <section class="parent">\n    ' +
    children.join("\n    ") +
    "\n  </section>\n  " +
    outside +
    "\n</main>";
  const insets = edges.map((e) =>
    centered(e)
      ? s[e]
        ? "calc(50% " + (s[e] < 0 ? "-" : "+") + " " + Math.abs(s[e]) + "px)"
        : "50%"
      : px(s[e]),
  );
  const core =
    "/* 父容器 */\n.parent {\n  position: " +
    (s.parent ? "relative" : "static") +
    ";" +
    (stack() && s.isolate ? "\n  z-index: " + s.parentZ + ";" : "") +
    "\n}\n\n/* 定位元素 B */\n.target {\n  position: " +
    s.pos +
    ";\n" +
    (s.pos === "static"
      ? ""
      : edges.map((k, i) => "  " + k + ": " + insets[i] + ";").join("\n") +
        "\n" +
        (s.center && !s.raw
          ? "  transform: " +
            (s.center === true
              ? "translate(-50%, -50%)"
              : centered("left")
                ? "translateX(-50%)"
                : "translateY(-50%)") +
            ";\n"
          : "") +
        "  z-index: " +
        (s.z ?? "auto") +
        ";\n") +
    "}" +
    extra;
  if (stack() && s.isolate) style += "\n.parent { background: #fff4d5; }";
  const css = core + "\n\n/* 示例外观与尺寸 */\n" + baseCSS + style;
  return { core, css, markup };
}
let oldMarkup = "",
  startRect = null;
function render() {
  updatePanel();
  const { core, css, markup } = example();
  const clean = css.replace("decking.webp", photo);
  exportText =
    '<!doctype html>\n<html lang="zh-CN">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>CSS 定位示例</title>\n<style>\n' +
    clean +
    "\n</style>\n</head>\n<body>\n" +
    markup +
    "\n</body>\n</html>";
  codeText = [core, css, markup][codeTab];
  if (codeTab !== 2 && !$("#comments").checked)
    codeText = codeText.replace(/\/\*.*?\*\/\n/g, "");
  if (codeTab === 1 && css.includes("decking.webp") && $("#comments").checked)
    codeText = "/* 请替换图片路径，导出时已内嵌图片 */\n" + codeText;
  showCode();
  const hit = $("#source .active");
  if (hit && codeTab !== 2) {
    const area = $("#source"),
      r = hit.getBoundingClientRect(),
      a = area.getBoundingClientRect();
    if (r.top < a.top || r.bottom > a.bottom)
      area.scrollTop += r.top - a.top - 45;
  }
  const oldC = inside(".other")?.getBoundingClientRect().top;
  if (oldMarkup !== markup) {
    doc.body.innerHTML = markup;
    oldMarkup = markup;
    const el = inside(".target");
    el.tabIndex = 0;
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", "拖动 B 或使用方向键");
  }
  const y = scrollYpx;
  inside("#styles").textContent = clean;
  inside(".target").classList.toggle("movable", s.pos !== "static");
  win.scrollTo(0, y);
  $("#scroll").max = Math.max(0, doc.documentElement.scrollHeight - 444);
  measureOrigin();
  if (
    kind() === "normal" &&
    last &&
    oldC != null &&
    ["relative", "absolute"].includes(s.pos) &&
    ["relative", "absolute"].includes(last.pos) &&
    oldC !== rect(".other").top &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    const c = rect(".other"),
      arrow = document.createElement("div");
    arrow.className = "flowArrow";
    arrow.textContent = oldC > c.top ? "↑ C 补位" : "↓ C 复位";
    arrow.style.cssText =
      "left:" + c.left + "px;top:" + (Math.max(c.top, oldC) + 24) + "px";
    $("#viewport").append(arrow);
    setTimeout(() => arrow.remove(), 600);
  }
  if (
    kind() === "normal" &&
    last &&
    last.pos !== s.pos &&
    oldC != null &&
    oldC !== rect(".other").top &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    inside(".other").animate(
      [
        { boxShadow: "0 0 0 7px #f8af5daa" },
        { boxShadow: "0 0 0 0 transparent" },
      ],
      { duration: 350 },
    );
  refresh();
}
function showCode() {
  const escape = (t) => t.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
  $("#source").innerHTML = codeText
    .split("\n")
    .map((line, i) => {
      const match = line.match(/^  ([\w-]+): (.*);$/);
      let txt = escape(line),
        on = false;
      if (match) {
        const [, prop, val] = match;
        const parent = i < codeText.split("\n").indexOf("}");
        on =
          active === "parent"
            ? parent && prop === "position"
            : active === "z"
              ? prop === "z-index" && i < 17
              : active === "offset"
                ? ((edges.includes(prop) && val !== "auto") ||
                    prop === "transform") &&
                  i < 17
                : !parent && prop === "position" && i < 10;
        txt = "  <b>" + prop + "</b>: <em>" + escape(val) + "</em>;";
      } else if (line.startsWith("/*"))
        txt = '<span class="comment">' + txt + "</span>";
      else if (line.includes("{") || codeTab === 2) txt = "<u>" + txt + "</u>";
      return (
        '<span class="line ' +
        (on ? "active" : match?.[2] === "auto" ? "muted" : "") +
        '" data-n="' +
        String(i + 1).padStart(2, "0") +
        '"><span>' +
        txt +
        "</span></span>"
      );
    })
    .join("");
  $("#property").textContent = stack()
    ? "z-index"
    : active === "parent"
      ? "position · parent"
      : active === "offset"
        ? "inset · 四边偏移"
        : "position: " + s.pos;
  $("#description").textContent = stack()
    ? "父级独立分组时，先比较父级与 C。同一层级且绘制顺序由文档顺序决定时，本例后出现的 C 在上方。"
    : active === "parent"
      ? "此处父级为 relative 时会成为 absolute 子元素的包含块。仅设置 relative 且 z-index 为 auto，不会单独创建层叠上下文。"
      : active === "offset" && s.pos !== "static"
        ? "inset 按上、右、下、左简写。当前值为 " +
          edges.map((k) => shownValue(s, k)).join(" ") +
          "。auto 由布局规则决定，不等于 0。"
        : theory[modes.indexOf(s.pos)];
}
function measureOrigin() {
  // 短暂恢复普通流取得真实占位矩形，不插入额外的占位节点。
  const el = inside(".target"),
    y = win.scrollY;
  el.style.cssText = "position:static;transform:none";
  const r = el.getBoundingClientRect();
  startRect = { x: r.x, y: r.y + y, w: r.width, h: r.height };
  el.style.cssText = "";
  win.scrollTo(0, y);
}
const hue = "#5142dc";
const box = (x, y, w, h, color, dash = "6 4") =>
  '<rect x="' +
  x +
  '" y="' +
  y +
  '" width="' +
  w +
  '" height="' +
  h +
  '" rx="9" fill="none" stroke="' +
  color +
  '" stroke-width="1.6" stroke-dasharray="' +
  dash +
  '"/>';
function tag(x, y, text, color) {
  const width = Math.max(
    48,
    Array.from(text).reduce(
      (sum, c) => sum + (c.charCodeAt(0) > 255 ? 13 : 7.3),
      18,
    ),
  );
  y = Math.min(430, Math.max(14, y));
  x = Math.max(width / 2 + 3, Math.min(677 - width / 2, x));
  return (
    '<g transform="translate(' +
    x +
    " " +
    y +
    ')"><rect x="' +
    -width / 2 +
    '" y="-11" width="' +
    width +
    '" height="22" rx="5" fill="' +
    color +
    '"/><text fill="white" font-size="12" font-weight="550" text-anchor="middle" y="4">' +
    text +
    "</text></g>"
  );
}
function line(x, y, X, Y, text) {
  if (Math.abs(x - X) + Math.abs(y - Y) < 6) return "";
  const vertical = x === X;
  return (
    '<path d="M' +
    x +
    " " +
    y +
    " L" +
    X +
    " " +
    Y +
    '" stroke="' +
    hue +
    '" stroke-width="1.4" stroke-dasharray="4 3" marker-start="url(#arr)" marker-end="url(#arr)"/>' +
    (text
      ? tag(
          (x + X) / 2 + (vertical ? 44 : 0),
          (y + Y) / 2 + (vertical ? 0 : -15),
          text,
          hue,
        )
      : "")
  );
}
function refresh() {
  const r = rect(".target"),
    p = rect(".parent"),
    abs = s.pos === "absolute",
    rel = s.pos === "relative",
    st = s.pos === "sticky",
    fixed = s.pos === "fixed",
    out = abs || fixed;
  scrollYpx = Math.round(win.scrollY);
  $("#scroll").value = scrollYpx;
  $("#distance").textContent = scrollYpx + " px";
  const origin = {
    left: startRect.x,
    top: startRect.y - scrollYpx,
    right: startRect.x + startRect.w,
    bottom: startRect.y - scrollYpx + startRect.h,
  };
  const ref =
    abs && s.parent
      ? p
      : rel || s.pos === "static"
        ? origin
        : {
            left: 0,
            right: 680,
            top: abs ? -scrollYpx : 0,
            bottom: abs ? 444 - scrollYpx : 444,
          };
  const name = abs
    ? s.parent
      ? "父容器"
      : "初始包含块"
    : rel
      ? "自身原位置"
      : fixed
        ? "实验视口"
        : st
          ? "滚动视口"
          : "普通文档流";
  let svg =
    '<defs><marker id="arr" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto-start-reverse"><path d="M0 0L6 3L0 6Z" fill="' +
    hue +
    '"/></marker></defs>';

  if ($("#ref").checked) {
    const parentActive = abs && s.parent;
    svg += box(
      p.x,
      p.y,
      p.width,
      p.height,
      parentActive ? "#287cde" : "#a4b4cc",
    );
    if (p.y >= 26 && kind() !== "modal")
      svg += tag(
        p.x + 91,
        p.y - 15,
        "父容器 · " +
          (s.parent ? "relative" : "static") +
          (stack() && s.isolate ? " · z " + s.parentZ : ""),
        parentActive ? "#2474cb" : "#536985",
      );
    if (fixed || st || (abs && !s.parent))
      svg += box(2, ref.top + 2, 676, 440, "#287cde");
  }
  if ($("#ref").checked && rel)
    svg += box(
      origin.left - 5,
      origin.top - 5,
      startRect.w + 10,
      startRect.h + 10,
      "#287cde",
    );
  if (
    $("#ghost").checked &&
    (out || rel || st) &&
    !stack() &&
    (out || r.x !== origin.left || r.y !== origin.top)
  ) {
    svg += box(
      origin.left - 3,
      origin.top - 3,
      startRect.w + 6,
      startRect.h + 6,
      "#8694ae",
      "4 4",
    );
    if (
      (kind() === "normal" || kind() === "scroll") &&
      (r.left > origin.right + 85 || (rel && r.right < 505))
    )
      svg += tag(
        (rel ? Math.max(r.right, origin.right) : origin.right) + 50,
        origin.top + startRect.h - 14,
        out ? "B 已离流" : "B 占位",
        "#63728c",
      );
  }
  if ($("#guide").checked) {
    if ((out || rel) && !s.center && !stack()) {
      const right = s.right !== null,
        bottom = s.bottom !== null;
      const x = right ? "right" : "left",
        y = bottom ? "bottom" : "top";
      if (s[x] !== null) {
        const midY = r.top + r.height / 2;
        if (Math.abs(s[x]) < 105) {
          svg += line(ref[x], midY, r[x], midY, "");
          svg += tag(
            Math.min(615, Math.max(62, (r[x] + ref[x]) / 2)),
            r.bottom < 399 ? r.bottom + 23 : r.top - 23,
            x + " " + px(s[x]),
            hue,
          );
        } else svg += line(ref[x], midY, r[x], midY, x + " " + px(s[x]));
      }
      if (s[y] !== null) {
        const midX = r.left + r.width / 2;
        if (Math.abs(s[y]) < 45) {
          svg += line(midX, ref[y], midX, r[y], "");
          svg += tag(
            r.left > 120 ? r.left - 58 : r.right + 58,
            Math.min(428, Math.max(16, (r[y] + ref[y]) / 2)),
            y + " " + px(s[y]),
            hue,
          );
        } else svg += line(midX, ref[y], midX, r[y], y + " " + px(s[y]));
      }
    } else if (s.center) {
      const cx = (ref.left + ref.right) / 2,
        cy = (ref.top + ref.bottom) / 2;
      if (centered("left"))
        svg += `<path d="M${cx} 0v444" stroke="#6152dc" stroke-dasharray="5 4"/>`;
      else {
        const k = s.left !== null ? "left" : "right";
        if (s[k] != null)
          svg +=
            line(ref[k], r.y + r.height / 2, r[k], r.y + r.height / 2, "") +
            tag(r.x + r.width / 2, r.bottom + 20, k + " " + px(s[k]), hue);
      }
      if (centered("top"))
        svg += `<path d="M0 ${cy}h680" stroke="#6152dc" stroke-dasharray="5 4"/>`;
      else {
        const k = s.top !== null ? "top" : "bottom";
        if (s[k] != null)
          svg +=
            line(r.x + r.width / 2, ref[k], r.x + r.width / 2, r[k], "") +
            tag(r.x - 56, r.y + 20, k + " " + px(s[k]), hue);
      }
    }
    if (st && s.top !== null && s.top >= 0 && s.top < 444)
      svg +=
        '<path d="M0 ' +
        s.top +
        'h680" stroke="#6e48df" stroke-dasharray="6 5"/>' +
        tag(612, Math.max(14, s.top + 14), "top " + px(s.top), hue);
    if (s.pos !== "static" && !stack())
      for (const x of [r.left, r.right])
        for (const y of [r.top, r.bottom])
          svg +=
            '<rect x="' +
            (x - 4) +
            '" y="' +
            (y - 4) +
            '" width="8" height="8" rx="2" stroke="#5546e8" fill="white"/>';
  }
  if (
    st &&
    s.bottom !== null &&
    s.bottom >= 0 &&
    s.bottom < 444 &&
    $("#guide").checked
  )
    svg +=
      `<path d="M0 ${444 - s.bottom}h680" stroke="#6e48df" stroke-dasharray="6 5"/>` +
      tag(610, 430 - s.bottom, "bottom " + px(s.bottom), hue);
  if (
    $("#ghost").checked &&
    !stack() &&
    !out &&
    s.pos !== "static" &&
    (Math.abs(origin.left - r.left) > 1 || Math.abs(origin.top - r.top) > 1)
  )
    svg =
      '<rect x="' +
      origin.left +
      '" y="' +
      origin.top +
      '" width="' +
      startRect.w +
      '" height="' +
      startRect.h +
      '" fill="#8294ad" opacity=".12"/>' +
      svg;
  $("#guides").innerHTML = svg;
  avoidLabels();
  $("#coords").textContent = "X " + num(r.x) + "　Y " + num(r.y);
  for (const el of all("[data-guide]"))
    el.setAttribute("aria-pressed", $("#" + el.dataset.guide).checked);

  const visible = r.bottom > 0 && r.top < 444 && r.left < 680 && r.right > 0;
  let tip =
    s.pos === "static"
      ? "B 在普通流中。选择其他定位方式后可拖动。"
      : st
        ? "拖动滚动条观察吸附。上下拖动 B 可调整垂直阈值。"
        : "拖动 B 改变偏移，按住 Shift 可按 10px 步进。切换父容器观察参照变化。";
  const front = stack() ? stackHit() : null,
    overlap = front !== null,
    onTop = front === "B";
  if (stack())
    tip = !overlap
      ? "B 与 C 没有重叠。拖动 B 到 C 上方，再比较层级。"
      : s.isolate
        ? "黄色区域是独立层叠上下文。外部先比较父级 " +
          s.parentZ +
          " 和 C 的 3。"
        : "B 与 C 可直接比较层级。试试父级限制。";
  else if (active === "parent" && abs)
    tip = "偏移值未变。当前参照为" + name + "，观察 B 的位置变化。";
  else if (s.center)
    tip = "50% 从参照物计算，translate 中的百分比从 B 自身尺寸计算。";
  if (st && s.top === null && s.bottom === null)
    tip = "top 和 bottom 都是 auto，垂直方向不会吸附。";

  if (drag?.saved)
    tip =
      "正在拖动　" +
      edges
        .filter(
          (k) =>
            s[k] != null &&
            (s.pos !== "sticky" || k === "top" || k === "bottom"),
        )
        .map((k) => k + " " + (centered(k) ? "中心偏移 " : "") + px(s[k]))
        .join("　") +
      "　·　松开完成";
  if (!visible)
    tip =
      st && r.bottom <= 0
        ? "B 已随父容器离开视口，向上滚动可再次观察吸附过程。"
        : "B 已离开视口。尝试滚动或点击「找回元素」。";
  if (
    visible &&
    !drag &&
    s.pos === "sticky" &&
    s.top === null &&
    s.bottom !== null
  )
    tip = "仅设 bottom 会限制下边缘，不会产生顶部吸附。";
  if (visible && s.raw && s.center && !drag)
    tip = "尚未反移。50% 确定起点，点击左侧第 ② 步把 B 的中心对齐。";
  $("#tipText").textContent = tip;
  const stickyState = st
    ? s.top === null
      ? "上方未设阈值"
      : Math.abs(r.top - s.top) < 1
        ? "吸附在阈值处"
        : r.top < s.top
          ? "受父容器底部限制"
          : "尚未到达阈值"
    : "";
  $("#stages").hidden = !st || !scrollable() || s.top === null;
  if (!$("#stages").hidden) {
    const points = stagePoints();
    all("[data-stage]").forEach((el, i) => (el.disabled = points[i] === null));
    tabs("stage", r.top > s.top + 0.5 ? 0 : r.top < s.top - 0.5 ? 2 : 1);
  }
  $("#status").innerHTML = stack()
    ? (overlap ? (onTop ? "B 盖住 C" : "C 盖住 B") : "未重叠") +
      " · " +
      (s.isolate ? "独立父级" : "共同上下文")
    : (abs && s.parent ? "视口 › " : "") +
      "<strong>" +
      (st
        ? "滚动视口 + 父级边界"
        : name + (abs && s.parent ? " relative" : "")) +
      "</strong> › B " +
      s.pos;
  $("#status").title = stack()
    ? "外层比较父级和 C"
    : abs
      ? $("#parentTip").textContent
      : theory[modes.indexOf(s.pos)];
  $("#viewport").title = abs
    ? $("#parentTip").textContent
    : theory[modes.indexOf(s.pos)];
  $("#home").classList.toggle("on", !visible);
  $("#details").innerHTML =
    tab === 0
      ? explain({
          r,
          p,
          ref,
          origin,
          name,
          abs,
          rel,
          st,
          fixed,
          out,
          stickyState,
          overlap,
          onTop,
        })
      : tab === 1
        ? changes()
        : diagnosis();
  grade();
}
function shownValue(v, k) {
  if (k === "parentZ") return v.isolate ? v.parentZ : "auto";
  if (k === "center")
    return v.center === true
      ? "双轴"
      : v.center === "left"
        ? "水平"
        : v.center === "top"
          ? "垂直"
          : "关闭";
  if (v.pos === "static") return "未应用";
  if (k === "z") return v.z ?? "auto";
  if ((v.center === true && ["left", "top"].includes(k)) || v.center === k)
    return v[k]
      ? "calc(50% " + (v[k] < 0 ? "−" : "+") + " " + Math.abs(v[k]) + "px)"
      : "50%";
  return px(v[k]);
}
function changes() {
  if (!last) return "先拖动 B 或修改设置，这里会显示前后差异。";
  const refName = (v) =>
    v.pos === "absolute"
      ? v.parent
        ? "父容器"
        : "初始包含块"
      : ["普通流", "自身原位置", "", "实验视口", "滚动视口"][
          modes.indexOf(v.pos)
        ];
  const out = (v) => ["absolute", "fixed"].includes(v.pos);
  const before = out(last) !== out(s);
  const diff = [
    ["定位参照", refName(last), refName(s)],
    ["普通流占位", out(last) ? "不保留" : "保留", out(s) ? "不保留" : "保留"],
  ];
  if (before && ["normal", "scroll"].includes(kind()))
    diff.push([
      "C 的位置",
      out(last) ? "补位" : "原位",
      out(s) ? "补位" : "原位",
    ]);
  const names = {
    raw: "仅定位起点",
    parentZ: "父级层级",
    pos: "position",
    parent: "父容器定位",
    center: "居中",
    z: "z-index",
    isolate: "父级层叠上下文",
  };
  const fmt = (v) =>
    v === null ? "auto" : typeof v === "boolean" ? (v ? "开启" : "关闭") : v;
  for (const k of Object.keys(s))
    if (s[k] !== last[k] || [...edges, "z", "parentZ"].includes(k))
      diff.push([
        names[k] || k,
        ...[last, s].map((v) =>
          k === "parent"
            ? v.parent
              ? "relative"
              : "static"
            : [...edges, "center", "parentZ", "z"].includes(k)
              ? shownValue(v, k)
              : fmt(v[k]),
        ),
      ]);
  const rows = diff.filter((a) => a[1] !== a[2]);
  return rows.length
    ? "<table><tr><th>属性</th><th>修改前</th><th>修改后</th></tr>" +
        rows
          .map(
            (row) =>
              "<tr>" +
              row.map((cell) => "<td>" + cell + "</td>").join("") +
              "</tr>",
          )
          .join("") +
        "</table>"
    : "参数没有变化。";
}
function setAnchor(a) {
  const cx = a === "mid" || a.endsWith("c"),
    cy = a === "mid" || a.startsWith("c"),
    r = a.endsWith("r"),
    b = a.startsWith("b");
  Object.assign(s, {
    raw: false,
    center: cx && cy ? true : cx ? "left" : cy ? "top" : false,
    left: r ? null : cx ? 0 : 16,
    right: r ? 16 : null,
    top: b ? null : cy ? 0 : 16,
    bottom: b ? 16 : null,
  });
}
function place(k, v) {
  const axis = ["right", "left"].includes(k) ? "left" : "top";
  if (
    centered(axis) &&
    ((v === null && k === axis) || (v !== null && k !== axis))
  )
    s.center = s.center === true ? (axis === "top" ? "left" : "top") : false;
  if (s.center !== true) s.raw = false;
  s[k] = v;
  if (v !== null) s[edges[(edges.indexOf(k) + 2) % 4]] = null;
}
function fillAutoOffsets(start) {
  if (!["absolute", "fixed"].includes(start.pos)) return;
  const r = rect(".target"),
    p =
      start.pos === "absolute" && start.parent
        ? rect(".parent")
        : { x: 0, y: start.pos === "absolute" ? -scrollYpx : 0 };
  if (start.left === null && start.right === null)
    start.left = Math.round(r.x - p.x);
  if (start.top === null && start.bottom === null)
    start.top = Math.round(r.y - p.y);
}
function moveBy(dx, dy, start) {
  const x = start.right !== null ? "right" : "left",
    y = start.bottom !== null ? "bottom" : "top";
  if (
    drag &&
    $("#snap").checked &&
    !start.center &&
    ["fixed", "absolute"].includes(start.pos)
  ) {
    const { r, p } = drag;
    function snap(delta, a, b, len, size) {
      const gap = [a, b - size, (a + b - size) / 2]
        .map((n) => n - len - delta)
        .find((n) => Math.abs(n) <= 5);
      return delta + Math.round(gap ?? 0);
    }
    dx = snap(dx, p.left, p.right, r.x, r.width);
    dy = snap(dy, p.top, p.bottom, r.y, r.height);
  }
  if (start.pos !== "sticky" && dx !== 0)
    place(x, clamp((start[x] ?? 0) + (x === "left" ? dx : -dx), -400, 680));
  if (start.pos === "sticky") {
    if (dy !== 0)
      place(y, clamp((start[y] ?? 0) + (y === "top" ? dy : -dy), -400, 680));
  } else if (dy !== 0)
    place(y, clamp((start[y] ?? 0) + (y === "top" ? dy : -dy), -400, 680));
  active = "offset";
  render();
}
function changeMode(mode) {
  if (mode === s.pos) return;
  if (s.center && !["absolute", "fixed"].includes(mode))
    notify("已退出百分比居中，保留像素微调值");
  s.pos = mode;
  active = "pos";
  if (!["absolute", "fixed"].includes(mode)) s.center = false;
  if (!s.center) s.raw = false;
}
function stop() {
  cancelAnimationFrame(anim);
  anim = 0;
  $("#play").textContent = "自动滚动";
}
function play() {
  if (anim) return stop();
  if (scrollYpx >= +$("#scroll").max - 1) win.scrollTo(0, 0);
  const start = win.scrollY,
    t = performance.now();
  $("#play").textContent = "暂停滚动";
  const tick = (now) => {
    const y = start + (now - t) * 0.105;
    win.scrollTo(0, y);
    if (y >= +$("#scroll").max) return stop();
    anim = requestAnimationFrame(tick);
  };
  anim = requestAnimationFrame(tick);
}
function commit() {
  if (!edit) return;
  const el = edit;
  if (
    el.type === "number" &&
    el.value !== "" &&
    +el.value !==
      (el.id === "pz" ? s.parentZ : el.id === "z" ? s.z : s[el.dataset.key])
  )
    notify("输入已按可用范围取整");
  edit = null;
  render();
}
$("aside").addEventListener("input", (e) => {
  const el = e.target,
    k = el.dataset.key;
  if (!k && !["z", "zRange", "pz"].includes(el.id)) return;
  if (el !== edit) {
    stop();
    edit = el;
    save();
  }
  const n = el.value === "" ? null : clamp(+el.value, +el.min, +el.max);
  if (k) {
    place(k, n);
    active = "offset";
  } else {
    if (el.id === "pz") {
      s.parent = true;
      s.isolate = n !== null;
      s.parentZ = n ?? 1;
    } else s.z = n;
    active = "z";
  }
  render();
});
$("aside").addEventListener("change", (e) => {
  const id = e.target.id;
  if (id === "autoZ" || id === "isolate") {
    save();
    active = "z";
    if (id === "autoZ") s.z = e.target.checked ? null : 1;
    else {
      s.isolate = e.target.checked;
      s.parentZ = 1;
    }
    render();
  } else commit();
});
$("aside").addEventListener("focusout", commit);
$("#scroll").oninput = (e) => {
  stop();
  win.scrollTo(0, +e.target.value);
  refresh();
};
for (const id of ["guide", "ref", "ghost"]) $("#" + id).onchange = refresh;
$("#comments").onchange = render;
$("#lesson").onchange = (e) => {
  index = +e.target.value;
  reset();
};
async function copy() {
  try {
    await navigator.clipboard.writeText(codeText);
  } catch {
    const el = document.createElement("textarea");
    el.value = codeText;
    document.body.append(el);
    el.select();
    const ok = document.execCommand("copy");
    el.remove();
    if (!ok) return notify("请手动选择代码复制");
  }
  notify("已复制 " + ["核心 CSS", "完整 CSS", "HTML"][codeTab]);
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("button");
  if (!t) return;
  const d = t.dataset;
  if (t.classList.contains("fold")) {
    const folded = t.closest(".group").classList.toggle("closed");
    t.setAttribute("aria-expanded", !folded);
    t.querySelector("svg").outerHTML = icon(folded ? "up" : "down");
    return;
  }
  if (d.jump) {
    $("dialog").close();
    view = ["fixed", "sticky"].includes(d.jump) ? 1 : 0;
    index = 0;
    reset();
    changeMode(d.jump);
    if (d.jump === "relative") {
      s.left = 60;
      s.top = 20;
    }
    return render();
  }
  if (t.closest("dialog")) return $("dialog").close();
  if (t.id === "compare") {
    $("dialog").showModal();
    return $("#sheet").scrollIntoView({ block: "nearest" });
  }
  if (t.id === "clearGuides") {
    $("#snap").checked = false;
    for (const k of ["ref", "ghost", "guide"]) $("#" + k).checked = true;
    return refresh();
  }
  if (t.id === "toggleCode") {
    const off = $("main").classList.toggle("wide");
    $("#code").hidden = off;
    t.setAttribute("aria-expanded", !off);
    return;
  }
  if (d.guide) {
    $("#" + d.guide).click();
    return;
  }
  if (d.stage !== undefined) {
    stop();
    win.scrollTo(0, stagePoints()[+d.stage]);
    return refresh();
  }
  if (t.id === "again") return reset();
  if (d.view !== undefined) {
    if (view === +d.view) return;
    view = +d.view;
    index = 0;
    return reset();
  }
  if (d.tab !== undefined) {
    $("#collapse").title = "收起解析";
    $("#collapse").setAttribute("aria-label", "收起解析");
    tab = +d.tab;
    $("#collapse").setAttribute("aria-expanded", true);
    $("#details").hidden = false;
    $("#collapse").innerHTML = icon("down");
    tabs("tab", tab);
    return refresh();
  }
  if (d.code !== undefined) {
    codeTab = +d.code;
    return render();
  }
  switch (t.id) {
    case "reset":
      return reset();
    case "undo":
      return rewind(historyList, redoList);
    case "redo":
      return rewind(redoList, historyList);
    case "help":
      return $("dialog").showModal();
    case "collapse":
      $("#details").hidden = !$("#details").hidden;
      t.setAttribute("aria-expanded", !$("#details").hidden);
      t.title = $("#details").hidden ? "展开解析" : "收起解析";
      t.setAttribute("aria-label", t.title);
      t.innerHTML = icon($("#details").hidden ? "up" : "down");
      return;
    case "copy":
      return copy();
    case "export": {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([exportText], { type: "text/html" }),
      );
      a.download = "position-demo.html";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      return;
    }
    case "next":
      index = (index + 1) % (view === 3 ? cases : tasks).length;
      return reset();
    case "hint":
      showHint = (showHint + 1) % 4;
      return grade();
    case "play":
      return play();
    case "backTop":
      stop();
      win.scrollTo(0, 0);
      return refresh();
  }
  stop();
  save();
  if (t.id === "flow")
    changeMode(s.pos === "absolute" ? "relative" : "absolute");
  else if (t.id === "stepCenter") {
    s.left = s.top = 0;
    s.raw = !s.raw;
    active = "offset";
  } else if (d.pz !== undefined) {
    s.parent = true;
    s.isolate = d.pz !== "auto";
    if (s.isolate) s.parentZ = +d.pz;
    active = "z";
  } else if (t.id === "tryFix") {
    if (stack())
      Object.assign(s, stackPreset, {
        parent: true,
        parentZ: 4,
        isolate: true,
        pos: "absolute",
        center: false,
        raw: false,
        right: null,
        bottom: null,
      });
    else if (s.pos === "sticky") {
      Object.assign(s, stickyPreset, { bottom: null, right: null });
      win.scrollTo(0, 300);
      scrollYpx = 300;
    } else if (s.raw && s.center) s.raw = false;
    else if (s.pos === "absolute" && !s.parent) s.parent = true;
    else if (s.pos === "absolute") changeMode("relative");
    else changeMode(s.pos === "static" ? "relative" : "absolute");
  } else if (
    ["testChild", "testParent", "childUp", "parentUp"].includes(t.id)
  ) {
    if (["testChild", "childUp"].includes(t.id)) s.z = 999;
    else Object.assign(s, { parent: true, isolate: true, parentZ: 4 });
    active = "z";
  } else if (t.id === "swap") {
    s.parent = !s.parent;
    if (!s.parent) s.isolate = false;
    active = "parent";
  } else if (d.pos) {
    changeMode(d.pos);
  } else if (d.parent !== undefined) {
    s.parent = !!+d.parent;
    if (!s.parent) s.isolate = false;
    active = "parent";
  } else if (d.anchor) {
    setAnchor(d.anchor);
    active = "offset";
  } else if (d.edge) {
    place(d.edge, s[d.edge] === null ? 0 : null);
    active = "offset";
  } else if (d.reset) {
    const init = preset();
    const fields = {
      pos: ["pos"],
      offset: [...edges, "center", "raw"],
      parent: ["parent"],
      z: ["z", "isolate", "parentZ"],
    }[d.reset];
    fields.forEach((k) => (s[k] = init[k]));
    if (!s.parent) s.isolate = false;
    if (!["absolute", "fixed"].includes(s.pos)) s.center = false;
    if (!s.center) s.raw = false;
    active = d.reset;
  } else if (d.level) {
    s = Object.assign(initial(), stackPreset, {
      z: +d.level,
      isolate: +d.level === 9,
    });
    active = "z";
  } else if (d.quick) {
    Object.assign(s, {
      pos: d.quick,
      left: d.quick === "fixed" ? 98 : null,
      top: d.quick === "relative" ? 0 : 12,
      right: null,
      bottom: null,
      raw: false,
      center: false,
    });
    active = "pos";
  } else if (t.id === "home") {
    win.scrollTo(0, 0);
    scrollYpx = 0;
    Object.assign(s, {
      top: s.pos === "sticky" ? 12 : 0,
      left: 0,
      right: null,
      bottom: null,
      raw: false,
      center: false,
    });
    if (s.pos === "absolute" || s.pos === "fixed")
      s.center = !(s.pos === "absolute" && s.parent && scrollable());
    active = "offset";
  }
  render();
});
function keys(e) {
  if (e.key === "Escape" && drag) {
    const d = drag;
    drag = null;
    historyList = d.history;
    redoList = d.redo;
    last = d.prior;
    s = d.original;
    const el = inside(".target");
    if (el.hasPointerCapture(d.id)) el.releasePointerCapture(d.id);
    render();
    return;
  }

  if (e.target.matches("input,select,textarea") || drag || $("dialog").open)
    return;
  if ((e.ctrlKey || e.metaKey) && ["z", "y"].includes(e.key.toLowerCase())) {
    e.preventDefault();
    const redo = e.shiftKey || e.key.toLowerCase() === "y";
    $(redo ? "#redo" : "#undo").click();
    return;
  }
  if (
    e.target.matches(".target") &&
    s.pos !== "static" &&
    e.key.startsWith("Arrow")
  ) {
    e.preventDefault();
    if (s.pos === "sticky" && ["ArrowLeft", "ArrowRight"].includes(e.key))
      return;
    const start = { ...s };
    fillAutoOffsets(start);
    stop();
    save();
    const step = e.shiftKey ? 10 : 1;
    moveBy(
      e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0,
      e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0,
      start,
    );
  }
}
document.addEventListener("keydown", keys);
doc.open();
doc.write(
  '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style id="styles"></style><style>html{scrollbar-width:none}::-webkit-scrollbar{display:none}.movable{cursor:grab;touch-action:none;user-select:none}.movable:active{cursor:grabbing}.target:focus-visible{outline:3px solid #695ced;outline-offset:3px}</style></head><body></body></html>',
);
doc.close();
doc.addEventListener("keydown", keys);
win.addEventListener("scroll", refresh);
win.addEventListener("wheel", stop, { passive: true });
doc.addEventListener("pointerdown", (e) => {
  const el = e.target.closest(".movable");
  if (!el || drag || e.button !== 0) return;
  stop();
  el.focus({ preventScroll: true });
  el.setPointerCapture(e.pointerId);
  const start = { ...s };
  fillAutoOffsets(start);
  const bounds =
    s.pos === "absolute" && s.parent
      ? rect(".parent")
      : {
          left: 0,
          right: 680,
          top: s.pos === "absolute" ? -scrollYpx : 0,
          bottom: 444 - (s.pos === "absolute" ? scrollYpx : 0),
        };
  drag = {
    r: rect(".target"),
    p: bounds,
    history: [...historyList],
    redo: redoList,
    prior: last,
    original: { ...s },
    x: e.clientX,
    y: e.clientY,
    start,
    id: e.pointerId,
  };
});
doc.addEventListener("pointermove", (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const step = e.shiftKey ? 10 : 1;
  const dx = Math.round((e.clientX - drag.x) / step) * step,
    dy = Math.round((e.clientY - drag.y) / step) * step;
  if (!drag.saved) {
    if ((!dx && !dy) || (s.pos === "sticky" && !dy)) return;
    save();
    drag.saved = true;
  }
  s = { ...drag.original };
  moveBy(dx, dy, drag.start);
});
doc.addEventListener("lostpointercapture", () => {
  drag = null;
  refresh();
});
function resize() {
  const scale = $("#space").clientWidth / 680;
  $("#viewport").style.transform = "scale(" + scale + ")";
  $("#space").style.height = 444 * scale + "px";
  $("#scale").textContent = "适应 " + Math.round(scale * 100) + "%";
}
new ResizeObserver(resize).observe($("#space"));
resize();
reset();

// 数值均在 iframe 的 CSS 像素坐标系中计算，显示时再取舍小数。
function num(n) {
  return +n.toFixed(2);
}
function stagePoints() {
  const r = rect(".target"),
    p = rect(".parent"),
    pad = parseFloat(win.getComputedStyle(inside(".parent")).paddingBottom),
    margin = parseFloat(win.getComputedStyle(inside(".target")).marginBottom);
  const from = startRect.y - s.top,
    until = p.bottom + win.scrollY - pad - margin - r.height - s.top,
    max = +$("#scroll").max;
  const lo = Math.max(0, from),
    hi = Math.min(max, until);
  return [
    from > 0 ? Math.min(max, Math.max(0, from - 100)) : null,
    hi >= lo ? Math.round((lo + hi) / 2) : null,
    until < max ? Math.min(max, Math.max(0, until + 28)) : null,
  ];
}
function avoidLabels() {
  const taken = [...doc.querySelectorAll(".tile,.target")].map((el) =>
    el.getBoundingClientRect(),
  );
  for (const g of all("#guides g")) {
    const { e: x, f: y } = g.transform.baseVal.getItem(0).matrix,
      { width: w, height: h } = g.getBBox();
    const spots = [
      [0, 0],
      [0, -30],
      [0, 30],
      [60, 0],
      [-60, 0],
      [0, -60],
      [0, 60],
      [105, 0],
      [-105, 0],
      [0, 94],
      [0, -94],
    ];
    const free = spots.find(([dx, dy]) => {
      const l = x + dx - w / 2,
        t = y + dy - h / 2;
      return (
        l >= 1 &&
        t >= 1 &&
        l + w <= 679 &&
        t + h <= 443 &&
        taken.every(
          (b) =>
            l + w + 2 < b.left ||
            t + h + 2 < b.top ||
            l > b.right + 2 ||
            t > b.bottom + 2,
        )
      );
    });
    if (free) {
      const a = x + free[0],
        b = y + free[1];
      g.setAttribute("transform", `translate(${a} ${b})`);
      taken.push({
        left: a - w / 2,
        right: a + w / 2,
        top: b - h / 2,
        bottom: b + h / 2,
      });
    }
  }
}
// 对右、下定位减去目标的实际边框盒尺寸。普通流位置通过短暂恢复 static 实测。
function equation(axis, r, ref) {
  const x = axis === "X",
    a = x ? "left" : "top",
    b = x ? "right" : "bottom",
    size = x ? r.width : r.height,
    used = r[a];
  let v = ref[a],
    expr = String(num(v));
  function add(t, label) {
    expr += (t < 0 ? " − " : " + ") + (label || num(Math.abs(t)));
    v += t;
  }
  if (s.pos === "relative") add(x ? offsetX() : offsetY());
  else if (s.pos === "static") expr = "普通流 " + expr;
  else if (centered(a)) {
    const span = ref[b] - ref[a];
    add(span / 2, num(span) + "÷2");
    if (s[a]) add(s[a]);
    if (!s.raw) add(-size / 2, num(size) + "÷2");
  } else if (s[a] !== null) add(s[a]);
  else if (s[b] !== null) {
    v = ref[b];
    expr = String(num(v));
    add(-s[b]);
    add(-size);
  } else return axis + "　auto → 实测 " + num(used) + "px";
  return (
    axis +
    "　" +
    expr +
    " = " +
    num(v) +
    "px" +
    (Math.abs(v - used) < 0.05 ? " ✓" : " · 实测 " + num(used) + "px")
  );
}
function explain({
  r,
  p,
  ref,
  origin,
  name,
  abs,
  rel,
  st,
  fixed,
  out,
  stickyState,
  overlap,
  onTop,
}) {
  const facts = (...items) =>
    '<div id="facts">' +
    items
      .map(([k, v]) => "<div><small>" + k + "</small><b>" + v + "</b></div>")
      .join("") +
    "</div>";
  if (stack()) {
    const z = s.pos === "static" ? "无效" : (s.z ?? "auto");
    return (
      facts(
        ["外层 · 父级", s.isolate ? s.parentZ : "auto"],
        [s.isolate ? "内部 · B" : "外层 · B", z],
        ["外层 · C", "3"],
      ) +
      "<p>" +
      (s.isolate
        ? "先比较父级 " +
          s.parentZ +
          " 与 C 的 3。B 的 " +
          z +
          " 只在父级内部排序。"
        : "父级没有独立分组，B 与 C 在同一上下文比较。") +
      (overlap ? (onTop ? "B 在上方。" : "C 在上方。") : "拖动 B 与 C 重叠。") +
      "</p>"
    );
  }
  if (st) {
    const stage =
      s.top !== null
        ? stickyState
        : s.bottom === null
          ? "垂直方向未吸附"
          : r.top < origin.top - 0.5
            ? "底部约束生效"
            : "随内容滚动";
    return (
      facts(
        ["定位参照", "滚动视口"],
        ["普通流占位", "保留"],
        ["当前状态", stage],
      ) +
      "<p>原位 Y " +
      num(origin.top) +
      "px　·　实际 Y " +
      num(r.top) +
      "px　·　父容器底边 Y " +
      num(p.bottom) +
      "px</p>"
    );
  }
  const sibling = ["normal", "scroll"].includes(kind());
  return (
    facts(
      [rel ? "偏移起点" : "定位参照", name],
      ["普通流占位", out ? "不保留" : "保留"],
      [
        sibling ? "后续元素 C" : "定位方式",
        sibling ? (out ? "向前补位" : "保持原位") : s.pos,
      ],
    ) +
    '<div class="math" title="视口坐标，✓ 表示与浏览器实测一致">' +
    ["X", "Y"].map((k) => "<span>" + equation(k, r, ref) + "</span>").join("") +
    "</div>"
  );
}
function diagnosis() {
  const why = stack()
    ? "先看父级。相对定位父级设为 auto 时不独立分组，设为 0 时会独立分组。试试把父级提高到 4。"
    : s.pos === "sticky"
      ? "检查垂直阈值和可滚动空间。父容器到达底边时会带走 B。试试 top 为 12px 的示例。"
      : s.raw && s.center
        ? "两个 50% 只把 B 的起点移到中心，还要反向平移自身宽高的一半。"
        : s.pos === "absolute" && !s.parent
          ? "本例没有定位祖先，B 使用初始包含块。试试让父容器建立包含块。"
          : theory[modes.indexOf(s.pos)] +
            (s.pos === "fixed"
              ? " 为正文预留空间可避免遮挡。切换 absolute 观察滚动区别。"
              : "");
  return "<p>" + why + ' <button id="tryFix">试一试</button></p>';
}
function criteria(ok) {
  const r = rect(".target"),
    c = inside(".other")?.getBoundingClientRect(),
    close = (a, b) => Math.abs(a - b) < 0.6;
  const mode = [
    "static",
    "relative",
    "relative",
    "absolute",
    "absolute",
    "absolute",
    "absolute",
    "fixed",
    "sticky",
    "sticky",
    "absolute",
    "absolute",
  ][index];
  const steps = [[mode, s.pos === mode]];
  if (index === 0)
    steps.push([
      "顺序 A/B/C",
      close(r.y, startRect.y) && close(c.top, r.bottom + 16),
    ]);
  if (index === 1 || index === 2)
    steps.push(
      [
        index === 1 ? "向右 60px" : "向右 ≥100px",
        index === 1 ? offsetX() === 60 : offsetX() >= 100,
      ],
      [
        index === 1 ? "向下 20px" : "垂直不变",
        offsetY() === (index === 1 ? 20 : 0),
      ],
      ["C 保持原位", close(c.y, startRect.y + 96)],
    );
  if (index === 3)
    steps.push(
      ["C 补位", close(c.y, startRect.y)],
      ["B 位于右侧", r.x >= c.right],
    );
  if ([4, 5, 6].includes(index)) steps.push(["父级 relative", s.parent]);
  if (index === 4 || index === 5) {
    const n = index === 4 ? 16 : 24;
    for (const k of ["top", "right"])
      steps.push([
        k + " " + n + "px" + (s[k] === n ? "" : "（" + px(s[k]) + "）"),
        s[k] === n && !centered(k),
      ]);
  }
  if (index === 6)
    steps.push(
      ["双轴 50%", s.center === true && s.left === 0 && s.top === 0],
      ["自身反移", s.center === true && !s.raw],
    );
  if (index === 7)
    steps.push(
      ["右 20px", s.right === 20],
      ["下 20px", s.bottom === 20],
      ["滚动 ≥160px", scrollYpx >= 160],
    );
  if (index === 8 || index === 9) {
    const n = index === 8 ? 0 : 20;
    steps.push(
      ["top " + n + "px", s.top === n],
      ["滚动 ≥200px", scrollYpx >= 200],
      [
        "已吸附",
        s.pos === "sticky" && close(r.top, n) && startRect.y - scrollYpx < n,
      ],
    );
  }
  if (index >= 10)
    steps.push(
      ["父级 relative", s.parent],
      [
        index === 10 ? "父级 auto" : "父级 > 3",
        index === 10 ? !s.isolate : s.isolate && s.parentZ > 3,
      ],
      ["重叠处 B 在上", stackHit() === "B"],
    );
  if (r.left < -0.5 || r.right > 680.5 || r.top < -0.5 || r.bottom > 444.5)
    steps.push(["请让 B 完整可见", false]);
  steps.push(["布局达标", ok]);
  return steps;
}
for (const [i, btn] of all("[data-anchor]").entries()) {
  const y = Math.floor(i / 3),
    x = i % 3;
  btn.title =
    anchorsCN[i] +
    " · " +
    ["top: 16px", "top: 50%", "bottom: 16px"][y] +
    "; " +
    ["left: 16px", "left: 50%", "right: 16px"][x] +
    (x === 1 || y === 1
      ? "; transform: " +
        (x === 1 && y === 1
          ? "translate(-50%, -50%)"
          : x === 1
            ? "translateX(-50%)"
            : "translateY(-50%)")
      : "");
}
$("#status").onmouseenter = () => $("#guides").classList.add("emphasis");
$("#status").onmouseleave = () => $("#guides").classList.remove("emphasis");
