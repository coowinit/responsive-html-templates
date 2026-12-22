let only = false,
  canvas = "#ffffff",
  timer;
function notify(msg) {
  const toast = $("toast");
  (edit.open ? edit : document.body).append(toast);
  toast.textContent = msg;
  clearTimeout(timer);
  timer = setTimeout(() => (toast.textContent = ""), 2200);
}
async function copyCode(value) {
  try {
    await navigator.clipboard.writeText(value);
    notify("已复制到剪贴板");
    return;
  } catch {}
  const area = document.createElement("textarea");
  area.value = value;
  area.style.cssText = "position:fixed;top:0;left:0;opacity:0";
  (edit.open ? edit : document.body).append(area);
  area.select();
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {}
  area.remove();
  if (copied) return notify("已复制到剪贴板");
  const manual = $("manual"),
    box = manual.querySelector("textarea");
  box.value = value;
  manual.showModal();
  box.focus();
  box.select();
}
function swatches(el, start, change) {
  el.innerHTML = '<div class="swatches"><span>预览背景</span></div>';
  const box = el.firstChild;
  const paint = (v, active) => {
    [...box.children].forEach((b) => {
      if (b.tagName === "BUTTON") b.setAttribute("aria-pressed", b === active);
      else b.classList.toggle("active", b === active);
    });
    change(v);
  };
  let selected;
  for (const [v, title] of [
    ["#ffffff", "纯白"],
    ["#e6e9f2", "浅灰"],
    ["#202331", "深色"],
  ]) {
    const b = document.createElement("button");
    b.title = title;
    b.setAttribute("aria-label", title);
    b.style.background = v;
    b.onclick = () => paint(v, b);
    box.append(b);
    if (v === start) selected = b;
  }
  const custom = document.createElement("label");
  custom.className = "custom";
  custom.title = "自定义背景";
  custom.innerHTML = '<input aria-label="自定义背景" type="color">';
  box.append(custom);
  const input = custom.firstChild;
  input.value = selected ? "#eeeadf" : start;
  input.oninput = () => paint(input.value, custom);
  paint(start, selected || custom);
}

function checkDesign(d) {
  if (
    !Number.isInteger(d?.id) ||
    d.id <= 0 ||
    !d.name ||
    typeof d.css !== "string" ||
    !d.colors
  )
    throw Error("检查编号、名称、颜色和模板");
  const cfg = defaults(d);
  if (typeof d.text !== "string" || typeof d.name !== "string")
    throw Error("请检查名称与文案");
  if (cfg.a && !/^#[a-f0-9]{6}$/i.test(cfg.a)) throw Error("无效强调色");
  if (d.css.includes("var(--wem-a)") && !cfg.a) throw Error("缺少强调色");
  const reserved = defaults({ ...d, controls: {} });
  for (const k of Object.keys(d.controls || {}))
    if (
      Object.hasOwn(reserved, k) ||
      [
        "root",
        "hover",
        "name",
        "axis",
        "origin",
        "inner",
        "sign",
        "align",
      ].includes(k)
    )
      throw Error("控件名称冲突 " + k);
  if (validate(cfg, d)) throw Error(validate(cfg, d));
  for (const k of ["bg", "fg", "hb", "hf", "edge"])
    if (!/^#[a-f0-9]{6}$/i.test(cfg[k])) throw Error("无效色值 " + k);
  if (cfg.icon && !paths[cfg.icon]) throw Error("未知图标 " + cfg.icon);
  for (const [k, c] of Object.entries(d.controls || {})) {
    if (c.options)
      for (const choice of Object.keys(c.options))
        generate(d, { ...cfg, [k]: choice });
  }
  generate(d, cfg);
}
const verified = new WeakSet();
function render() {
  $("wipe").hidden = !changes.size;
  const gallery = $("gallery");
  gallery.replaceChildren();
  const ids = new Set();
  for (const d of designs) {
    try {
      if (!verified.has(d)) {
        checkDesign(d);
        verified.add(d);
      }
      if (ids.has(d.id)) throw Error("编号重复");
      ids.add(d.id);
      if (only && !favorites.has(d.id)) continue;
      const values = { ...(changes.get(d.id) || defaults(d)) };
      const actual = resolveColors(d, values, canvas);
      const trial = !changes.has(d.id) && $("sample").value.trim();
      const card = document.createElement("article");
      card.innerHTML =
        '<div class="face"><span class="num">#' +
        number(d) +
        '</span><button class="like" aria-label="收藏' +
        esc(d.name) +
        '">' +
        svg("heart") +
        '</button><div class="demo"></div></div><div class="caption"><span>' +
        esc(d.name) +
        '</span><div class="actions"><button title="编辑" aria-label="编辑' +
        esc(d.name) +
        '">' +
        svg("edit") +
        '<em>编辑</em></button><button title="复制完整代码" aria-label="复制' +
        esc(d.name) +
        '完整代码">' +
        svg("copy") +
        "<em>复制代码</em></button></div></div>";
      const [like, editBtn, copyBtn] = card.querySelectorAll("button");
      like.setAttribute("aria-pressed", favorites.has(d.id));
      like.onclick = () => {
        toggleHeart(d);
        if (only) render();
        else like.setAttribute("aria-pressed", favorites.has(d.id));
      };
      if (changes.has(d.id)) card.querySelector(".num").append(" · 已编辑");
      const savedPaper = backgrounds.get(d.id);
      if (d.flat && savedPaper && actual.adapt === "no") {
        const face = card.querySelector(".face");
        face.style.setProperty("--canvas", savedPaper);
        face.style.setProperty(
          "--meta",
          lightness(savedPaper) < 0.18 ? "#fff" : "#424858",
        );
        face.title = "使用已保存的预览底色";
      }
      const code = generate(d, actual);
      copyBtn.title =
        "复制完整 HTML + CSS · " +
        (changes.has(d.id) ? "已保存文案" : "原始文案") +
        "「" +
        actual.text +
        "」";
      editBtn.onclick = () => openEditor(d, values);
      copyBtn.onclick = () => copyCode(code.both);
      preview(
        card.querySelector(".demo"),
        trial ? generate(d, { ...actual, text: trial }) : code,
      );
      gallery.append(card);
    } catch (error) {
      const msg = document.createElement("aside");
      msg.className = "broken";
      msg.textContent =
        "BTN-" +
        String(d?.id ?? "?").padStart(3, "0") +
        " 配置异常 · " +
        error.message;
      gallery.append(msg);
    }
  }
  $("empty").hidden = !!gallery.children.length;
  $("fav").setAttribute("aria-pressed", only);
}
$("fav").onclick = () => {
  only = !only;
  render();
};
$("all").onclick = () => $("fav").click();
$("sample").oninput = () => {
  cancelAnimationFrame(window.redraw);
  window.redraw = requestAnimationFrame(render);
};
$("clear").onclick = () => {
  $("sample").value = "";
  render();
  $("sample").focus();
};
document
  .querySelectorAll("[data-i]")
  .forEach((el) => (el.innerHTML = svg(el.dataset.i)));
function setGalleryBackground(value) {
  swatches($("background"), value, (v) => {
    canvas = v;
    const style = $("gallery").style;
    style.setProperty("--canvas", v);
    const [r, g, b] = v
      .slice(1)
      .match(/../g)
      .map((x) => parseInt(x, 16));
    style.setProperty(
      "--meta",
      r * 0.299 + g * 0.587 + b * 0.114 < 145 ? "#ffffff" : "#424858",
    );
    render();
  });
}
setGalleryBackground(canvas);
