const fs = require("node:fs"),
  path = require("node:path"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const api = vm.runInNewContext(
  ["buttons", "generator"]
    .map((n) =>
      fs.readFileSync(path.join(__dirname, "../js", n + ".js"), "utf8"),
    )
    .join("\n") + "\n;({designs,defaults,generate,validate,styleName})",
  { URL },
);
const { designs, defaults, generate, validate, styleName } = api;
const sample = {
  id: 901,
  text: "Sample",
  name: "示例",
  size: 18,
  t: 600,
  colors: {
    background: "#123456",
    text: "#ffffff",
    hoverBackground: "#143268",
    hoverText: "#ffffff",
  },
  css: "{{root}}{border-bottom:3px solid goldenrod}",
};
assert.equal(defaults(sample).size, 18);
assert(generate(sample, defaults(sample)).css.includes("600ms"));
const ids = new Set(),
  styles = new Set();
let total = 0;
for (const d of designs) {
  assert(Number.isInteger(d.id) && !ids.has(d.id));
  ids.add(d.id);
  assert(!styles.has(d.css));
  styles.add(d.css);
  const o = defaults(d);
  assert.equal(validate(o, d), "");
  assert.notEqual(styleName(d, o), styleName(d, { ...o, x: o.x + 1 }));
  assert.equal(styleName(d, o), styleName(d, { ...o, text: "Different" }));
  for (const [tag, url] of Object.entries({
    button: "",
    a: "/contact/",
    submit: "",
    download: "./files/a.pdf",
    email: "name@example.org",
    wa: "+15551234567",
    tel: "+1 555 123 4567",
  })) {
    const cfg = { ...o, tag, url, text: "A & B <test>", tab: "new" };
    assert.equal(validate(cfg, d), "");
    const { cls, css, html, both } = generate(d, cfg);
    assert(
      html.includes(cls) &&
        css.includes("." + cls) &&
        both.includes(html) &&
        both.includes(css),
    );
    assert(!html.includes("<test>") && html.includes("&amp;"));
    assert(!/\{\{\w+\}\}|undefined|NaN|transition:\s*all/.test(css));
    assert(
      css.includes("focus-visible") && css.includes("prefers-reduced-motion"),
    );
    for (const [, k] of css.matchAll(/var\((--[\w-]+)/g))
      assert(css.includes(k + ":"), d.id + ": " + k);
    if (tag === "a") assert(html.includes('rel="noopener noreferrer"'));
    if (tag === "download") assert(html.includes(" download"));
    if (tag === "wa") assert(html.includes("https://wa.me/15551234567"));
    if (tag === "email") assert(html.includes("mailto:name@example.org"));
    if (tag === "tel") assert(html.includes("tel:+15551234567"));
    total++;
  }
  for (const [k, c] of Object.entries(d.controls || {}))
    for (const v of c.options ? Object.keys(c.options) : [c.min, c.max])
      assert(!generate(d, { ...o, [k]: v }).css.includes("{{"));
  for (const url of ["", "#", "javascript:void(0)"])
    assert(validate({ ...o, tag: "a", url }, d));
}
console.log(
  "PASS",
  ids.size,
  "designs",
  total,
  "exports, extension defaults and variants",
);
