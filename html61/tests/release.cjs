// Repeat the V2.1 review cases on file:// without any server or external page.
const { chromium } = require("playwright"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const url = require("node:url").pathToFileURL(
  path.resolve(__dirname, "../index.html"),
).href;
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ["--no-sandbox"],
  });
  try {
    const ctx = await browser.newContext({
      viewport: { width: 1360, height: 870 },
    });
    const errors = [];
    const make = async () => {
      const p = await ctx.newPage();
      p.on("pageerror", (e) => errors.push(e.message));
      p.setDefaultTimeout(13000);
      await p.goto(url);
      return p;
    };
    const p = await make(),
      q = await make();
    const card = (t, n) =>
      t
        .locator("article")
        .filter({ hasText: "#" + String(n).padStart(3, "0") });
    const open = async (t, n) => {
      await t.bringToFront();
      await card(t, n).locator(".actions button").first().click();
    };
    const save = async (t, s) => {
      if (s) await t.fill("#f-text", s);
      await t.click("#save");
      await t.waitForSelector("#edit", { state: "hidden" });
    };
    const close = async (t) => {
      await t.keyboard.press("Escape");
      if (await t.isVisible("#unsaved")) await t.click("#discard");
    };
    const label = (t, n) => card(t, n).locator(".wem-label").innerText();
    const source = () => p.inputValue("#source");
    const count = await p.locator("article").count();
    await open(p, 1);
    await open(q, 101);
    await p.bringToFront();
    await save(p, "Draft A");
    await q.bringToFront();
    await save(q, "Draft B");
    await p.reload();
    assert.equal(await label(p, 1), "Draft A");
    assert.equal(await label(p, 101), "Draft B");
    await open(p, 1);
    await open(q, 1);
    await p.bringToFront();
    await save(p, "First saved");
    await q.bringToFront();
    await q.fill("#f-text", "Second user");
    await q.click("#save");
    await q.waitForSelector("#conflict[open]");
    await q.click("#useLatest");
    assert.equal(await q.inputValue("#f-text"), "First saved");
    await close(q);
    await card(q, 1).locator(".like").click();
    await card(p, 101).locator(".like").click();
    await q.reload();
    for (const n of [1, 101])
      assert.equal(
        await card(q, n).locator(".like").getAttribute("aria-pressed"),
        "true",
      );
    console.log("01 PASS two-tab drafts, conflicts and favorites");
    await open(p, 24);
    await p.click("#paint [title=深色]");
    await p.fill("#f-text", "Explore Products");
    const dark = await source();
    assert(dark.includes("color: #ffffff"));
    await save(p);
    await p.reload();
    await p.click("#background [title=浅灰]");
    await open(p, 24);
    assert.equal(await source(), dark);
    await close(p);
    await p.click("#background [title=纯白]");
    console.log(
      "02 PASS identical dark export after reload and background change",
    );
    await open(p, 133);
    await p.fill("#f-text", "Request a Free Sample");
    await p.fill("#row-size input[type=number]", "17");
    await p.selectOption("#f-widthMode", "fixed");
    await p.fill("#row-width input[type=number]", "220");
    await p.selectOption("#f-heightMode", "fixed");
    await p.fill("#row-height input[type=number]", "52");
    assert(await p.isVisible("#fit"));
    assert((await p.innerText("#hint")).includes("自动增至"));
    await p.click("#fit");
    assert.equal(await p.inputValue("#f-heightMode"), "min");
    await close(p);
    const result = await p.evaluate(() => {
      const texts = [
        "Get a Quote",
        "Request a Free Sample",
        "Download Product Catalog",
        "Kostenloses Muster anfordern",
        "Poproś o bezpłatną próbkę",
        "获取免费产品样品",
      ];
      const test = document.createElement("div");
      document.body.append(test);
      const root = test.attachShadow({ mode: "open" });
      let errors = [],
        n = 0;
      const data = designs.map((d) => [d, defaults(d)]);
      for (const text of texts) {
        root.innerHTML =
          "<style>section{display:inline-block;vertical-align:top; font:14px Arial; width:220px; margin:12px;text-align:center}</style>" +
          data
            .map(
              ([d, base]) =>
                "<section>" +
                generate(d, {
                  ...base,
                  text,
                  size: 17,
                  tag: "a",
                  url: "/sample/",
                  widthMode: "fixed",
                  width: 220,
                  heightMode: "fixed",
                  height: 52,
                }).both +
                "</section>",
            )
            .join("");
        root.querySelectorAll("section").forEach((s, i) => {
          const el = s.lastChild,
            rect = el.getBoundingClientRect(),
            d = data[i][0],
            margin = d.id === 129 ? 4 + d.controls.holes.value : 0;
          n++;
          for (const part of el.querySelectorAll(".wem-label,.wem-mark")) {
            const box = part.getBoundingClientRect();
            if (
              box.top < rect.top + margin - 0.6 ||
              box.bottom > rect.bottom - margin + 0.6 ||
              box.left < rect.left - 0.6 ||
              box.right > rect.right + 0.6 ||
              rect.width > 220.1 ||
              rect.height < 52
            )
              errors.push([d.id, text, rect.height, box.height]);
          }
        });
      }
      test.remove();
      return { errors, n };
    });
    assert.deepEqual(result.errors, []);
    console.log("03 PASS", result.n, "multilingual layouts + fit");
    const geometry = await p.evaluate(() =>
      designs
        .filter((d) => [135, 134, 28, 118].includes(d.id))
        .map(
          (d) => generate(d, { ...defaults(d), text: "Explore", t: 130 }).both,
        ),
    );
    await q.setContent(
      "<style>body{font:14px Arial}div{display:flex;align-items:center;margin:35px;gap:12px}</style>" +
        geometry
          .map((code) => "<div>" + code + "<span>PDF</span></div>")
          .join(""),
    );
    for (const el of await q.locator("div").all()) {
      const pos = () =>
        el
          .locator(":scope > span")
          .evaluate((e) => e.getBoundingClientRect().left);
      const before = await pos();
      await el.locator("button").hover();
      await q.waitForTimeout(65);
      assert.equal(await pos(), before);
      await q.waitForTimeout(130);
      assert.equal(await pos(), before);
    }
    console.log("04 PASS real pointer hover, adjacent elements stay fixed");
    await open(p, 1);
    for (const [tag, v, expected] of [
      ["a", "www.example.com/contact", "https://www.example.com/contact"],
      ["a", "/products/", "/products/"],
      ["a", "#details", "#details"],
      ["a", "javascript:void(0)", null],
      ["tel", "-----", null],
      ["tel", "+1 (555) 123-4567", "tel:+15551234567"],
      ["download", "#contact", null],
      ["download", "files/catalog.pdf", "files/catalog.pdf"],
      ["wa", "+49 123 4567890", "https://wa.me/491234567890"],
      ["email", "team@example.org", "mailto:team@example.org"],
    ]) {
      await p.selectOption("#f-tag", tag);
      await p.fill("#f-url", v);
      assert.equal(await p.isDisabled("#copy"), !expected, v);
      if (expected) {
        assert((await source()).includes('href="' + expected + '"'));
        assert((await p.innerText("#hint")).includes(expected));
      }
    }
    await close(p);
    console.log("05 PASS validated and previewed target addresses");
    for (let [id, color, warning] of [
      [55, "#111111", "填充层"],
      [61, "#681232", "填充层"],
      [103, "#ffffff", "图标区"],
      [133, "#203735", "辅助文字"],
    ]) {
      await open(p, id);
      if (id === 55) await p.selectOption("#f-fill", "split");
      await p.fill("#row-a input[type=text]", color);
      assert((await p.innerText("#hint")).includes(warning), id);
      await close(p);
    }
    await open(p, 120);
    await p.fill("#row-fg input[type=text]", "#bbbbbb");
    assert((await p.innerText("#hint")).includes("磨砂"));
    await close(p);
    console.log(
      "06 PASS painted layers, icon, subtitle and estimated glass warnings",
    );
    assert.equal(await card(p, 75).count(), 0);
    await open(p, 1);
    await p.selectOption("#f-effect", "shine");
    assert(await p.isVisible("#f-beam"));
    assert((await source()).includes("translateX(-110%)"));
    await close(p);
    console.log("07 PASS shine merged into 001");
    await p.fill("#sample", "Preview");
    await p.waitForTimeout(150);
    const copy = card(p, 1).locator(".actions button").last();
    assert.equal(await copy.innerText(), "复制代码");
    assert((await copy.getAttribute("title")).includes("First saved"));
    console.log("08 PASS copy label and accurate tooltip");
    await p.evaluate(() => {
      const good = {
        ...designs[0],
        id: 982,
        name: "后续正常款",
        size: 18,
        t: 600,
      };
      designs.splice(
        1,
        0,
        { ...good, id: 980, css: "{{root}}{width:{{missing}}}" },
        { id: 981 },
        good,
      );
      render();
    });
    assert.equal(await p.locator(".broken").count(), 2);
    assert.equal(await p.locator("article").count(), count + 1);
    assert(
      (await p.locator(".broken").first().innerText()).includes("missing"),
    );
    await open(p, 982);
    assert.equal(await p.inputValue("#f-size"), "18");
    await close(p);
    assert.deepEqual(errors, []);
    console.log("09 PASS bad records isolated, subsequent design editable");
    console.log("PASS V2.2 regression suite");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
