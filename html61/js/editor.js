const $ = (id) => document.getElementById(id);
const edit = $("edit");
let current,
  draft,
  format = "both",
  generated;
let baseline,
  undo = [],
  redo = [],
  paper,
  lastKey,
  lastTime;
let resetRequested = false,
  initialPaper,
  initialFreeze,
  crowded;
const clone = () => ({ ...draft });
function update(k, value) {
  if (draft[k] === value) return;
  if (k !== lastKey || Date.now() - lastTime > 550) {
    undo.push(clone());
    if (undo.length > 80) undo.shift();
  }
  resetRequested = false;
  lastKey = k;
  lastTime = Date.now();
  redo = [];
  draft[k] = value;
  if (k === "tag") draft.url = "";
  if (current.iconByOption?.[k]?.[value])
    draft.icon = current.iconByOption[k][value];
  if (k === "preset" && value !== "custom") {
    const [size, x, y, height] = {
      s: [13, 16, 8, 34],
      m: [15, 22, 11, 42],
      l: [18, 28, 14, 52],
    }[value];
    Object.assign(draft, { size, x, y, height, heightMode: "min" });
  } else if (["size", "x", "y", "height", "heightMode"].includes(k))
    draft.preset = "custom";
  if (["fg", "hf"].includes(k)) draft.adapt = "no";
  sync();
  refresh();
}
function sync() {
  for (const [k, v] of Object.entries(draft)) {
    const a = $("f-" + k);
    if (!a) continue;
    if (a !== document.activeElement) a.value = v;
    const b = a.nextElementSibling;
    if (b && b !== document.activeElement) b.value = v;
  }
}
function restore(value) {
  lastKey = null;
  draft = { ...value };
  sync();
  refresh();
}
function swap(from, to) {
  if (!from.length) return;
  to.push(clone());
  restore(from.pop());
}
$("undo").onclick = () => swap(undo, redo);
$("redo").onclick = () => swap(redo, undo);
function replaceDraft(value) {
  undo.push(clone());
  redo = [];
  restore(value);
}
$("reset").onclick = () => {
  replaceDraft(defaults(current));
  resetRequested = true;
  $("hover").checked = false;
  refresh();
};
$("revert").onclick = () => replaceDraft(baseline);
edit.onkeydown = (e) => {
  if (
    !(e.ctrlKey || e.metaKey) ||
    e.target.matches("input[type=text],input[type=number],textarea")
  )
    return;
  let k = e.key.toLowerCase();
  if (k !== "y" && k !== "z") return;
  e.preventDefault();
  if (k === "y" || e.shiftKey) $("redo").click();
  else $("undo").click();
};
function openEditor(d, values) {
  current = d;
  openedVersion = versions.get(d.id);
  resetRequested = false;
  $("freeze").checked = values.adapt !== "yes" || !changes.has(d.id);
  draft = { ...values };
  format = "both";
  baseline = clone();
  undo = [];
  redo = [];
  lastKey = null;
  paper =
    d.flat && values.adapt === "no" ? backgrounds.get(d.id) || canvas : canvas;
  $("title").textContent = d.name + " · " + number(d);
  $("hover").checked = false;
  $("stage").style.setProperty("--canvas", canvas);
  buildFields();
  swatches($("paint"), paper, (v) => {
    paper = v;
    $("stage").style.setProperty("--canvas", v);
    refresh();
  });
  initialPaper = paper;
  initialFreeze = $("freeze").checked;
  edit.showModal();
  refresh();
  $("fields").scrollTop = edit.scrollTop = 0;
}
function buildFields() {
  const form = $("fields");
  form.replaceChildren();
  function field(k, label, type = "text", values, wide = false) {
    const box = document.createElement("label");
    if (wide) box.className = "wide";
    box.id = "row-" + k;
    box.htmlFor = "f-" + k;
    box.textContent = label;
    const pair = document.createElement("div");
    pair.className = "pair";
    box.append(pair);
    form.append(box);
    function control(kind) {
      const input = document.createElement(
        kind === "select" ? "select" : "input",
      );
      if (kind === "select")
        Object.entries(values).forEach(([v, name]) =>
          input.add(new Option(name, v)),
        );
      else input.type = kind;
      input.setAttribute("aria-label", label);
      if (type === "range") [input.min, input.max, input.step] = values;
      input.value = draft[k];
      pair.append(input);
      return input;
    }
    const a = control(type);
    a.id = "f-" + k;
    if (type === "range" || type === "color") {
      const b = control(type === "range" ? "number" : "text");
      if (type === "color") b.maxLength = 7;
      a.oninput = () => {
        b.value = a.value;
        update(k, type === "range" ? +a.value : a.value);
      };
      b.oninput = () => {
        if (
          (type === "range" && (!b.value || !b.validity.valid)) ||
          (type === "color" && !/^#[a-f\d]{6}$/i.test(b.value))
        )
          return;
        a.value = b.value;
        a.oninput();
      };
      b.onblur = () => (b.value = a.value);
    } else {
      a.maxLength = k === "url" ? 2048 : k === "cls" ? 64 : 100;
      a.oninput = () => {
        update(k, k === "weight" ? +a.value : a.value);
      };
    }
  }
  function section(title) {
    const h = document.createElement("strong");
    h.textContent = title;
    h.className = "wide";
    form.append(h);
  }
  section("内容与行为");
  field("text", "按钮文字", "text", null, true);
  if (current.subtitle) field("subtitle", "辅助文字", "text", null, true);
  field("tag", "标签类型", "select", targetTypes);
  field("tab", "打开方式", "select", { same: "当前窗口", new: "新窗口" });
  field("url", "目标地址或联系方式", "text", null, true);
  field("icon", "图标", "select", {
    "": "无图标",
    arrow: "右箭头",
    ne: "斜箭头",
    down: "下载",
    star: "星光",
    play: "播放",
    send: "发送",
    heart: "爱心",
    ticket: "票券",
    key: "快捷键",
    wave: "声波",
    gear: "设置",
    diamond: "钻石",
    plus: "加号",
  });
  field("side", "图标位置", "select", { left: "左侧", right: "右侧" });
  section("造型与动效");
  for (const [k, c] of Object.entries(current.controls || {})) {
    if (c.options) field(k, c.label, "select", c.options);
    else
      field(k, c.label + " " + (c.unit || ""), "range", [
        c.min,
        c.max,
        c.step ?? 1,
      ]);
  }
  if (!current.noRadius) field("r", "圆角 px", "range", [0, 100, 1]);
  if (!current.noBorder) field("w", "边框 px", "range", [0, 6, 1]);
  field("t", "时长 ms", "range", [0, 1500, 10]);
  section("颜色");
  if (current.flat)
    field(
      "adapt",
      "预览与导出配色",
      "select",
      { yes: "按背景自动适配", no: "使用指定颜色" },
      true,
    );
  else {
    field("bg", "背景", "color");
    field("hb", "悬停背景", "color");
  }
  field("fg", "文字", "color");
  field("hf", "悬停文字", "color");
  if (draft.a) field("a", "强调色", "color");
  if (!current.noBorder) field("edge", "边框颜色", "color");
  section("尺寸与字体");
  field("preset", "尺寸预设", "select", {
    custom: "自定义",
    s: "Small",
    m: "Medium",
    l: "Large",
  });
  field("weight", "字重", "select", {
    400: "400 常规",
    500: "500 中等",
    600: "600 半粗",
    700: "700 粗体",
    800: "800 加粗",
  });
  field("widthMode", "宽度", "select", {
    auto: "内容自适应",
    fixed: "固定宽度",
    full: "占满容器",
  });
  field("width", "宽度 px", "range", [60, 960, 1]);
  field("heightMode", "高度", "select", {
    auto: "内容自适应",
    min: "最小高度",
    fixed: "指定高度（防裁切）",
  });
  field("height", "高度 px", "range", [24, 200, 1]);
  field("size", "字号 px", "range", [10, 32, 1]);
  field("x", "水平内边距 px", "range", [0, 60, 1]);
  field("y", "垂直内边距 px", "range", [0, 36, 1]);
  section("迁移设置");
  field("mode", "类名模式", "select", {
    auto: "自动独立（推荐）",
    default: "固定编号",
    custom: "自定义",
  });
  field("cls", "CSS 类名");
  refresh();
}
function refresh() {
  $("freezeLine").hidden = !current.flat || draft.adapt !== "yes";
  for (const [field, [parent, value]] of Object.entries(
    current.visibleWhen || {},
  )) {
    $("row-" + field).hidden = draft[parent] !== value;
  }
  const o = draft,
    d = current;
  for (const [k, show] of Object.entries({
    url: isLink(o),
    side: !!o.icon,
    tab: ["a", "wa"].includes(o.tag),
    width: o.widthMode === "fixed",
    height: o.heightMode !== "auto",
    y: o.heightMode !== "fixed",
    cls: o.mode === "custom",
  }))
    $("row-" + k).hidden = !show;
  $("f-url").placeholder =
    {
      a: "/contact/ 或 https://…",
      email: "sales@example.com",
      tel: "+1 555 123 4567",
      wa: "+15551234567",
      download: "/files/catalog.pdf",
    }[o.tag] || "";
  $("undo").disabled = !undo.length;
  $("redo").disabled = !redo.length;
  const msg = validate(o, d);
  $("warn").textContent = msg;
  $("copy").disabled = $("save").disabled = !!msg;
  const v = resolveColors(d, o, paper);
  const code = generate(d, msg ? { ...v, mode: "auto", tag: "button" } : v);
  generated = code;
  $("source").value = msg ? "" : code[format];
  $("copy").textContent =
    "复制" + { both: "完整代码", html: " HTML", css: " CSS" }[format];
  for (const b of $("tabs").children)
    b.setAttribute("aria-pressed", b.dataset.tab === format);
  const el = $("boundary");
  el.style.width = $("container").value;
  preview(el, $("hover").checked && !msg ? generate(d, v, true) : code);
  const b = el.shadowRoot.lastChild;
  const hints = [msg ? "预览暂用普通按钮" : "." + code.cls];
  if (o.mode !== "auto") hints.push("同名样式会相互覆盖");
  if (o.tag === "download") hints.push("建议使用同源文件地址");
  if (
    o.mode === "custom" &&
    [...changes].some(
      ([id, c]) => id !== d.id && c.mode === "custom" && c.cls === o.cls,
    )
  )
    hints.push("其他草稿正在使用此类名");
  if (d.flat) hints.push("导出文字 " + v.fg + " / " + v.hf);
  if (!msg && isLink(v)) hints.push("目标 " + destination(v));
  if (!msg && ["a", "download"].includes(o.tag)) {
    const kind = addressKind(o.url.trim());
    if (kind === "domain") hints.push("按外部网站处理，站内文件请加 ./");
    if (kind === "file") hints.push("按相对文件处理，外部网站请加 https://");
  }
  const warnings = colorWarnings(d, v, paper);
  if (warnings.length) hints.push(...warnings);
  $("fit").hidden = true;
  crowded = false;
  if (edit.open) {
    $("measure").textContent = b.offsetWidth + " × " + b.offsetHeight + " px";
    const label = b.querySelector(".wem-label");
    if (o.heightMode === "fixed" && b.offsetHeight > o.height) {
      hints.push(
        "为防裁切，高度已从 " +
          o.height +
          " 自动增至 " +
          b.offsetHeight +
          " px",
      );
      $("fit").hidden = false;
    }
    const box = b.getBoundingClientRect();
    const outside = [label, b.querySelector(".wem-mark")]
      .filter(Boolean)
      .some((n) => {
        const r = n.getBoundingClientRect();
        return (
          r.left < box.left - 1 ||
          r.right > box.right + 1 ||
          r.top < box.top - 1 ||
          r.bottom > box.bottom + 1
        );
      });
    crowded = outside || tooManyLines(b);
    if (crowded) {
      const recommended = minimumWidth(b);
      hints.push(
        (o.subtitle ? "双行信息过密" : "内容超界或超过两行") +
          "，建议宽度 " +
          recommended +
          "，也可缩短文案或移除图标",
      );
      $("fit").hidden = false;
    }
    if (o.widthMode === "fixed" && b.offsetWidth < o.width)
      hints.push("预览受容器限制，导出指定宽度仍为 " + o.width + " px");
    $("fit").textContent = crowded ? "紧凑适配（保留宽度）" : "自动适配内容";
  }
  $("hint").classList.toggle(
    "attention",
    !!warnings.length || !$("fit").hidden,
  );
  $("hint").textContent = hints.join(" · ");
}
$("container").onchange = refresh;
$("tabs").onclick = (e) => {
  if (e.target.dataset.tab) {
    format = e.target.dataset.tab;
    refresh();
  }
};
$("hover").onchange = refresh;
// Measure each text block separately, including the subtitle.
function tooManyLines(button) {
  const label = button.querySelector(".wem-label");
  if (label.clientWidth < 1 || label.scrollWidth > label.clientWidth + 1)
    return true;
  return [...label.children].some((child) => {
    const line = parseFloat(getComputedStyle(child).lineHeight);
    return child.getBoundingClientRect().height > line * 2 + 1;
  });
}
function minimumWidth(button) {
  const probe = button.cloneNode(true);
  probe.style.cssText =
    "position:fixed;visibility:hidden;pointer-events:none;top:0;left:0;max-width:none;transform:none;transition:none";
  button.after(probe);
  let low = 60,
    high = 961;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    probe.style.width = mid + "px";
    probe.style.setProperty("--wem-limit", mid + "px");
    if (tooManyLines(probe)) low = mid + 1;
    else high = mid;
  }
  probe.remove();
  return low > 960 ? "超过 960 px" : low + " px 起";
}
$("fit").onclick = () => {
  const next = { ...draft, heightMode: "min", preset: "custom" };
  if (crowded) {
    Object.assign(next, current.compactControls || {});
    next.x = Math.min(4, next.x);
    next.size = Math.min(13, next.size);
    next.y = Math.min(6, next.y);
  }
  if (JSON.stringify(next) === JSON.stringify(draft)) {
    notify("已保留宽度，请按提示增加宽度或缩短文字");
    return;
  }
  replaceDraft(next);
};
$("save").onclick = () => commit(openedVersion);
$("copy").onclick = () => copyCode(generated[format]);
function requestClose() {
  const dirty =
    JSON.stringify(draft) !== JSON.stringify(baseline) ||
    (current.flat &&
      (paper !== initialPaper || $("freeze").checked !== initialFreeze));
  if (!dirty) return edit.close();
  $("saveExit").disabled = $("save").disabled;
  $("leaveHint").textContent = $("save").disabled
    ? "请先继续编辑并修正输入，再保存。"
    : "放弃后将丢失本次未保存的修改。";
  $("unsaved").showModal();
}
edit.oncancel = (e) => {
  e.preventDefault();
  requestClose();
};
$("discard").onclick = () => {
  $("unsaved").close();
  edit.close();
};
$("saveExit").onclick = () => {
  $("unsaved").close();
  $("save").click();
};
document.querySelectorAll("[data-close]").forEach(
  (b) =>
    (b.onclick = () => {
      const dialog = b.closest("dialog");
      if (dialog === edit) requestClose();
      else dialog.close();
    }),
);
