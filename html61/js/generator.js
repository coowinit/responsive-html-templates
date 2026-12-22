const paths = {
  arrow: "M4 12h16m-7-7 7 7-7 7",
  ne: "M5 19 19 5M5 5h14v14",
  down: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
  play: "M6 3l14 9-14 9Z",
  plus: "M4 12h16M12 4v16",
  send: "M3 10 21 3l-7 18-3-8-8-3Zm8 3L21 3",
  star: "M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2Z",
  diamond: "M2 9l5-6h10l5 6-10 12L2 9Zm0 0h20M9 3l-2 6 5 12 5-12-2-6",
  ticket: "M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4ZM15 8v2m0 4v2",
  gear: "M12 5a7 7 0 1 0 .01 0M12 9a3 3 0 1 0 .01 0M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2",
  key: "M8 8h8v8H8ZM8 8H5a3 3 0 1 1 3-3ZM16 8V5a3 3 0 1 1 3 3ZM8 16v3a3 3 0 1 1-3-3ZM16 16h3a3 3 0 1 1-3 3Z",
  wave: ["M2 10v4", "M7 7v10", "M12 3v18", "M17 6v12", "M22 9v6"],
  heart: "M20 5C17 2 13 4 12 6 10 3 6 3 4 5 0 9 3 14 12 21 21 14 24 9 20 5Z",
  edit: "M4 16 16 4l4 4L8 20H4ZM13 7l4 4",
  copy: "M9 9h12v12H9ZM5 15H3V3h12v2",
};
const svg = (k) =>
  '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8">' +
  [paths[k]]
    .flat()
    .map((d) => '<path d="' + d + '"/>')
    .join("") +
  "</svg>";
const esc = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const number = (d) => String(d.id).padStart(3, "0");
const targetTypes = {
  button: "普通按钮",
  a: "跳转链接",
  submit: "提交按钮",
  download: "文件下载",
  email: "邮件",
  tel: "电话",
  wa: "WhatsApp",
};
const isLink = (o) => !["button", "submit"].includes(o.tag);
function defaults(d) {
  const c = d.colors;
  return {
    bg: c.background,
    fg: c.text,
    hb: c.hoverBackground,
    hf: c.hoverText,
    a: c.accent || "",
    edge: c.border || c.text,
    text: d.text,
    subtitle: d.subtitle ?? "",
    tag: d.tag ?? "button",
    url: d.url ?? "",
    tab: "same",
    mode: "auto",
    cls: "wem-btn-" + number(d),
    icon: d.icon ?? "",
    side: d.side ?? "right",
    size: d.size ?? 15,
    weight: d.weight ?? 600,
    t: d.t ?? 320,
    x: d.x ?? 23,
    y: d.y ?? 12,
    r: d.r ?? 8,
    w: d.w ?? 0,
    widthMode: d.widthMode ?? "auto",
    width: d.width ?? 220,
    heightMode: d.heightMode ?? "min",
    height: d.height ?? 40,
    adapt: d.flat ? "yes" : "no",
    preset: "custom",
    ...Object.fromEntries(
      Object.entries(d.controls || {}).map(([k, c]) => [k, c.value]),
    ),
  };
}
// Keep explicit local paths intact. Bare filenames and domains can overlap.
function addressKind(s) {
  if (/^(?:https?:\/\/|\/\/)/i.test(s)) return "absolute";
  if (/^[./#?]/.test(s)) return "path";
  const head = s.split(/[/?#]/)[0];
  if (
    /^[^/]+\.(?:html?|php|aspx?|jsp|pdf|docx?|xlsx?|pptx?|csv|zip|rar|7z|tar|gz|txt|md|json|xml|webp|jpe?g|png|svg|gif|mp[34]|webm|mov|avif)$/i.test(
      head,
    ) &&
    !s.split(/[?#]/)[0].includes("/")
  )
    return "file";
  if (
    /^(?:[\p{L}\d](?:[\p{L}\d-]*[\p{L}\d])?\.)+(?:[\p{L}]{2,63}|xn--[\w-]+)(?::\d+)?$/iu.test(
      head,
    )
  )
    return "domain";
  return "relative";
}
function destination(o) {
  const s = o.url.trim();
  if (o.tag === "email") return "mailto:" + s;
  if (o.tag === "tel") return "tel:" + s.replace(/[ ()-]/g, "");
  if (o.tag === "wa") return "https://wa.me/" + s.replace(/[ ()+-]/g, "");
  return addressKind(s) === "domain" ? "https://" + s : s;
}
function validate(o, d) {
  if (!o.text.trim()) return "请填写按钮文字";
  if (
    o.mode === "custom" &&
    (!/^[a-zA-Z_][a-zA-Z0-9_-]{0,63}$/.test(o.cls) ||
      ["wem-button", "wem-mark", "wem-label"].includes(o.cls))
  )
    return "请填写独立类名，以字母或下划线开头，不加点";
  if (!Object.hasOwn(targetTypes, o.tag)) return "请选择标签类型";
  if (isLink(o)) {
    const s = o.url.trim();
    if (!s || s === "#") return "请填写实际地址或联系方式";
    if (o.tag === "email" && !/^[^\s@?]+@[^\s@?]+\.[^\s@?]+$/.test(s))
      return "请填写有效邮箱";
    if (o.tag === "tel" && !/^\+?\d{5,15}$/.test(s.replace(/[ ()-]/g, "")))
      return "请填写有效电话";
    if (o.tag === "wa" && !/^\+?[1-9]\d{6,14}$/.test(s.replace(/[ ()-]/g, "")))
      return "请输入带国家码的 WhatsApp 号码";
    if (["a", "download"].includes(o.tag)) {
      try {
        if (o.tag === "download" && /^[#?]/.test(s))
          return "下载需要文件路径或网址，不能只填锚点或查询参数";
        if (/^(mailto:|[^/?#\s]+@)/i.test(s)) return "邮箱地址请切换为邮件类型";
        if (/^tel:|^\+?[\d ()-]{5,}$/i.test(s))
          return "号码请切换为电话或 WhatsApp 类型";
        if (addressKind(s) === "relative" && s.split(/[/?#]/)[0].includes("."))
          return "地址不明确，请用 https:// 指定网站，或用 ./ 指定本地文件";
        let u = new URL(destination(o), "https://example.org");
        if (
          !["https:", "http:"].includes(u.protocol) ||
          /[\s<>]/.test(s) ||
          !(
            /^(https?:\/\/|[./#?])/i.test(s) ||
            s.includes("/") ||
            s.includes(".")
          )
        )
          return "使用完整网址、相对路径或 #锚点";
      } catch {
        return "请检查链接";
      }
    }
  }
  if (d) {
    for (const [k, c] of Object.entries(d.controls || {})) {
      if (
        c.options
          ? !Object.hasOwn(c.options, o[k])
          : !Number.isFinite(o[k]) || o[k] < c.min || o[k] > c.max
      )
        return "检查" + c.label;
    }
  }
  return "";
}
function lightness(color) {
  const [r, g, b] = color
    .slice(1)
    .match(/../g)
    .map((n) => parseInt(n, 16) / 255)
    .map((n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(c, b) {
  const l = lightness(c),
    r = lightness(b);
  return (Math.max(l, r) + 0.05) / (Math.min(l, r) + 0.05);
}
function resolveColors(d, o, canvas) {
  const v = { ...o };
  if (d.flat && o.adapt === "yes") {
    const dark = lightness(canvas) < 0.18;
    if (contrast(o.fg, canvas) < 4.5) v.fg = dark ? "#ffffff" : "#101018";
    if (contrast(o.hf, canvas) < 4.5) v.hf = dark ? "#ffffff" : "#101018";
    if (d.darkAccent && dark) v.a = d.darkAccent;
  }
  return v;
}
// Stable style identifier. Text, URLs and other content never enter the name.
function styleName(d, o) {
  if (o.mode === "custom") return o.cls;
  const base = "wem-btn-" + number(d);
  if (o.mode === "default") return base;
  const keys = Object.keys(o)
    .filter(
      (k) =>
        ![
          "cls",
          "mode",
          "text",
          "subtitle",
          "url",
          "tab",
          "tag",
          "adapt",
          "preset",
        ].includes(k),
    )
    .sort();
  let n = 2166136261;
  for (const ch of JSON.stringify([d.css, ...keys.map((k) => [k, o[k]])]))
    n = Math.imul(n ^ ch.charCodeAt(0), 16777619);
  return base + "-" + (n >>> 0).toString(36);
}
function generate(d, o, simulate = false) {
  const cls = styleName(d, o),
    tag = isLink(o) ? "a" : "button";
  const root = ".wem-button." + cls,
    hover = root + ":not(:disabled)" + (simulate ? "" : ":hover");
  let attr =
    tag === "a"
      ? 'href="' +
        esc(destination(o)) +
        '"' +
        (o.tag === "download" ? " download" : "") +
        (o.tab === "new" && ["a", "wa"].includes(o.tag)
          ? ' target="_blank" rel="noopener noreferrer"'
          : "")
      : 'type="' + o.tag + '"';
  if (d.duplicate || d.letters) attr += ' aria-label="' + esc(o.text) + '"';
  const text = esc(o.text);
  const letters = d.letters
    ? Array.from(
        typeof Intl.Segmenter === "function"
          ? new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(
              o.text,
            )
          : o.text,
        (x) => "<i>" + esc(x.segment ?? x) + "</i>",
      ).join("")
    : text;
  const label =
    '<span class="wem-label"' +
    (d.duplicate ? ' data-text="' + text + '"' : "") +
    "><span>" +
    letters +
    "</span>" +
    (o.subtitle ? "<small>" + esc(o.subtitle) + "</small>" : "") +
    "</span>";
  const icon = o.icon
    ? '<span class="wem-mark">' + svg(o.icon) + "</span>"
    : "";
  const html =
    "<" +
    tag +
    " " +
    attr +
    ' class="wem-button ' +
    cls +
    '">' +
    (o.side === "left" ? icon + label : label + icon) +
    "</" +
    tag +
    ">";
  const vars = {
    limit: d.compactControls
      ? (o.widthMode === "fixed" ? o.width : 960) + "px"
      : "",
    bg: o.bg,
    surface: d.flat ? "transparent" : "var(--wem-bg)",
    edge: o.edge,
    a: o.a,
    r: o.r + "px",
    x: o.x + "px",
    y: o.y + "px",
    size: o.size + "px",
    weight: o.weight,
    t: o.t + "ms",
  };
  const declarations = Object.entries(vars)
    .filter(([k, v]) => v !== "")
    .map(([k, v]) => "  --wem-" + k + ": " + v + ";")
    .join("\n");
  const params = {
    root,
    hover,
    name: cls,
    inner: o.side === "left" ? "right" : "left",
    sign: o.side === "left" ? "-1" : "1",
    align: o.side === "left" ? "flex-start" : "flex-end",
    axis: ["left", "right", "horizontal"].includes(o.fill)
      ? "scaleX"
      : o.fill === "center"
        ? "scale"
        : "scaleY",
    origin: ["left", "right", "top", "bottom"].includes(o.fill)
      ? o.fill
      : "center",
  };
  let template = d.css;
  for (const [key, c] of Object.entries(d.controls || {})) {
    if (!c.options) params[key] = o[key] + (c.unit || "");
    if (d.alternatives?.[key]?.[o[key]]) template = d.alternatives[key][o[key]];
  }
  const extra = template.replace(/\{\{(\w+)\}\}/g, (_, k) => {
    if (!Object.hasOwn(params, k)) throw Error("未知占位符 " + k);
    return params[k];
  });
  const width =
    o.widthMode === "fixed"
      ? o.width + "px"
      : o.widthMode === "full"
        ? "100%"
        : "auto";
  const fixed = o.heightMode === "fixed";
  // Text and background change together. No low-contrast interpolation.
  const css = `${root} {
${declarations}
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  vertical-align: middle;
  isolation: ${d.allowOverflow ? "auto" : "isolate"};
  overflow: hidden;
  width: ${width};
  max-width: 100%;
  min-width: 0;
  height: auto;
  --wem-pad: ${fixed ? "2px" : d.labelPadding || "var(--wem-y)"};
  min-height: ${o.heightMode !== "auto" ? o.height + "px" : "0"};
  margin: 0;
  padding: ${fixed ? "2px" : "var(--wem-y)"} var(--wem-x);
  border: ${o.w}px solid var(--wem-edge);
  border-radius: var(--wem-r);
  appearance: none;
  background: var(--wem-surface);
  color: ${o.fg};
  font-family: inherit;
  font-size: var(--wem-size);
  font-weight: var(--wem-weight);
  line-height: 1.4;
  letter-spacing: normal;
  text-transform: none;
  text-align: center;
  text-decoration: none;
  white-space: normal;
  overflow-wrap: anywhere;
  cursor: pointer;
  box-shadow: none;
}
${root}, ${root} *, ${root}::before, ${root}::after, ${root} .wem-label::after {
  box-sizing: border-box;
  transition-property: transform, translate, box-shadow, clip-path, background-position, width, height, inset, opacity, gap, letter-spacing;
  transition-duration: var(--wem-t);
  transition-timing-function: ease;
}
${root} .wem-label { position: relative; min-width: 0; }
${
  o.icon
    ? `${root} .wem-mark { display:inline-flex; align-items:center; flex:none; }
${root} .wem-mark svg { display:block; width:1.18em; height:1.18em; fill:none; stroke:currentColor; }
${root} .wem-mark path {fill:none;stroke:currentColor;}`
    : ""
}
${hover} {
  --wem-surface: ${d.flat ? "transparent" : o.hb};
  background-color: var(--wem-surface);
  color: ${o.hf};
  text-decoration: none;
}
${root}:active { transform:translateY(1px); }
${extra}
${root}:focus-visible { outline:2px solid #477bec; outline-offset:3px; box-shadow:inset 0 0 0 3px #477bec; }
${root}:disabled { opacity:.55; cursor:not-allowed; }
@media (prefers-reduced-motion:reduce) {
  ${root}, ${root} *, ${root}::before, ${root}::after, ${root} .wem-label::after {
    transition:none!important; animation:none!important;
  }
}`;
  return { cls, html, css, both: "<style>\n" + css + "\n</style>\n" + html };
}
function preview(el, code) {
  const root = el.shadowRoot || el.attachShadow({ mode: "open" });
  root.innerHTML = "<style>" + code.css + "</style>" + code.html;
  for (let event of ["click", "auxclick"])
    root.lastChild.addEventListener(event, (e) => e.preventDefault());
}

// Evaluate the painted surfaces, including accent layers. Glass is an estimate.
function colorWarnings(d, o, paper) {
  const warnings = [];
  const blend = (top, bottom, alpha) =>
    "#" +
    [1, 3, 5]
      .map((i) =>
        Math.round(
          parseInt(top.slice(i, i + 2), 16) * alpha +
            parseInt(bottom.slice(i, i + 2), 16) * (1 - alpha),
        )
          .toString(16)
          .padStart(2, "0"),
      )
      .join("");
  function check(label, fg, bg, min = 4.5) {
    const ratio = contrast(fg, bg);
    if (ratio < min)
      warnings.push(label + "对比度偏低 " + ratio.toFixed(2) + "∶1");
  }
  const bg = d.flat ? paper : o.bg,
    hb = d.flat ? paper : o.hb;
  const rule = d.contrastRule;
  if (rule === "glass") {
    for (const [c, s] of [
      [o.fg, bg],
      [o.hf, hb],
    ]) {
      const base = blend(s, paper, o.opacity / 100);
      check("磨砂底色估算", c, base);
      check("磨砂高光估算", c, blend("#ffffff", base, 0.7));
    }
  } else {
    check("文字", o.fg, bg);
    check("悬停文字", o.hf, hb);
  }
  if (rule === "marker") check("笔触底色", o.fg, o.a);
  if (["fill", "marker"].includes(rule)) check("填充层", o.hf, o.a);
  if (rule === "gradient") {
    check("渐变色", o.fg, o.a);
    check("悬停渐变色", o.hf, o.a);
  }
  if (rule === "panel" && o.icon) {
    check("图标区", o.fg, o.a, 3);
    check("悬停图标区", o.hf, o.a, 3);
  }
  if (rule === "disc" && o.icon) check("图标", o.bg, o.a, 3);
  if (rule === "subtitle" && o.subtitle) {
    check("辅助文字", o.a, bg);
    check("悬停辅助文字", o.a, hb);
  }
  if (rule === "reveal" && o.icon) check("展开图标", o.a, hb, 3);
  if (rule === "play" && o.icon && o.ring === "base")
    check("播放图标", "#ffffff", o.a, 3);
  if (rule === "decoration" || rule === "reveal") {
    check("装饰线", o.a, bg, 3);
    check("悬停装饰线", o.a, hb, 3);
  }
  if (rule === "frame") check("外框", o.a || o.edge, paper, 3);
  if (rule === "key" && o.icon) check("键帽边框", o.edge, bg, 3);
  return [...new Set(warnings)];
}
