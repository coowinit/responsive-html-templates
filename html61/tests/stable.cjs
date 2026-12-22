// Extra acceptance cases for the 2.2.1 patch, run directly on file://.
const { chromium } = require("playwright"),
  path = require("node:path"),
  assert = require("node:assert/strict"),
  { pathToFileURL } = require("node:url");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ["--no-sandbox"],
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1390, height: 928 } }),
      errors = [];
    p.setDefaultTimeout(12000);
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(pathToFileURL(path.resolve(__dirname, "../index.html")).href);
    const open = (id) =>
      p
        .locator("article")
        .filter({ hasText: "#" + String(id).padStart(3, "0") })
        .locator(".actions button")
        .first()
        .click();
    const close = async () => {
      await p.keyboard.press("Escape");
      if (await p.isVisible("#unsaved")) await p.click("#discard");
    };
    assert.equal(await p.locator("article").count(), 42);
    await open(1);
    await p.selectOption("#f-tag", "a");
    const urls = [
      ["example.fr", "https://example.fr"],
      ["example.design/contact", "https://example.design/contact"],
      ["example.co.nz", "https://example.co.nz"],
      ["./catalog.pdf", "./catalog.pdf"],
      ["/contact/", "/contact/"],
      ["catalog.pdf", "catalog.pdf"],
      ["help@example.com", null],
      ["+1 555 123 4567", null],
      ["site.123", null],
    ];
    for (const [s, expected] of urls) {
      await p.fill("#f-url", s);
      assert.equal(await p.isDisabled("#copy"), !expected, s);
      if (expected)
        assert(
          (await p.inputValue("#source")).includes('href="' + expected + '"'),
          s,
        );
    }
    console.log("PASS addresses", urls.length);
    await p.keyboard.press("Escape");
    assert(await p.isDisabled("#saveExit"));
    await p.click("#unsaved [data-close]");
    assert.equal(await p.inputValue("#f-url"), "site.123");
    await p.click("#edit [data-close]");
    await p.click("#discard");
    await open(1);
    assert.equal(await p.inputValue("#f-tag"), "button");
    await p.fill("#f-text", "Persist");
    await p.keyboard.press("Escape");
    await p.click("#saveExit");
    await p.reload();
    await open(1);
    assert.equal(await p.inputValue("#f-text"), "Persist");
    await p.keyboard.press("Escape");
    assert(!(await p.isVisible("#unsaved")));
    console.log("PASS close / continue / discard / save / clean exit");
    const matrix = await p.evaluate(() => {
      const host = document.createElement("div");
      document.body.append(host);
      let count = 0,
        clones = 0,
        sizes = 0,
        fail = [];
      for (const d of designs) {
        const o = defaults(d);
        for (const side of ["left", "right", "none"]) {
          const v = {
            ...o,
            side,
            icon: side === "none" ? "" : o.icon || "arrow",
          };
          preview(host, generate(d, v));
          const btn = host.shadowRoot.lastChild,
            m = btn.querySelector(".wem-mark");
          if (
            side === "none"
              ? !!m
              : !m ||
                !m.querySelector("svg") ||
                (m === btn.firstElementChild) !== (side === "left")
          )
            fail.push([d.id, side]);
          if (m && [110, 133].includes(d.id)) {
            const cs = getComputedStyle(m);
            if (
              cs.borderLeftWidth !== (side === "left" ? "0px" : "1px") ||
              cs.borderRightWidth !== (side === "left" ? "1px" : "0px") ||
              parseFloat(side === "left" ? cs.paddingRight : cs.paddingLeft) <=
                0
            )
              fail.push([d.id, side, "divider"]);
          }
          count++;
        }
        for (const width of [100, 120, 160]) {
          openEditor(d, { ...o, widthMode: "fixed", width });
          const btn = $("boundary").shadowRoot.lastChild;
          if (
            btn.offsetWidth !== width ||
            (tooManyLines(btn) && !$("hint").textContent.includes("建议宽度"))
          )
            fail.push([d.id, width, "hint", btn.offsetWidth]);
          if (!$("fit").hidden) {
            $("fit").click();
            if (draft.width !== width || draft.widthMode !== "fixed")
              fail.push([d.id, width, "fit"]);
          }
          edit.close();
          sizes++;
        }
        const alt = structuredClone(d);
        alt.id += 500;
        const v = { ...o, mode: "custom", cls: "compare", a: "#ffffff" };
        if (
          generate(d, v).css !== generate(alt, v).css ||
          JSON.stringify(colorWarnings(d, v, "#ffffff")) !==
            JSON.stringify(colorWarnings(alt, v, "#ffffff"))
        )
          fail.push([d.id, "clone"]);
        clones++;
      }
      host.remove();
      return { fail, count, clones, sizes };
    });
    assert.deepEqual(matrix.fail, []);
    assert.deepEqual(
      [matrix.count, matrix.clones, matrix.sizes],
      [126, 42, 126],
    );
    console.log("PASS icons, renumbering, narrow cases", matrix);
    await open(133);
    await p.selectOption("#f-widthMode", "fixed");
    await p.fill("#row-width input[type=number]", "100");
    assert.match(await p.innerText("#hint"), /建议宽度/);
    await p.click("#fit");
    assert.match(await p.innerText("#measure"), /^100 × \d\d px/);
    await close();
    await open(124);
    await p.selectOption("#f-heightMode", "fixed");
    await p.fill("#row-height input[type=number]", "24");
    await p.fill("#row-offset input[type=number]", "10");
    await p.check("#hover");
    assert(
      await p.locator("#boundary .wem-button").evaluate((b) => {
        let r = b.getBoundingClientRect();
        return [...b.querySelectorAll("i")].every(
          (i) =>
            i.getBoundingClientRect().top >= r.top - 0.5 &&
            i.getBoundingClientRect().bottom <= r.bottom + 0.5,
        );
      }),
    );
    await close();
    await open(105);
    await p.fill("#row-a input[type=text]", "#ffffff");
    assert.match(await p.innerText("#hint"), /播放图标.*1.00/);
    assert(!(await p.isDisabled("#copy")));
    await close();
    console.log("PASS compact 133, maximum motion 124, white-on-white 105");
    await open(47);
    const button = p.locator("#boundary .wem-button");
    await button.hover();
    await p.waitForFunction(() => {
      const b = document.querySelector("#boundary").shadowRoot.lastChild;
      return (
        b.matches(":hover") &&
        new DOMMatrix(getComputedStyle(b).transform).m42 === -1
      );
    });
    const offset = () =>
      button.evaluate((b) => new DOMMatrix(getComputedStyle(b).transform).m42);
    assert((await offset()) < 0);
    await p.mouse.down();
    await p.waitForFunction(() => {
      const b = document.querySelector("#boundary").shadowRoot.lastChild;
      return (
        b.matches(":active") &&
        new DOMMatrix(getComputedStyle(b).transform).m42 === 6
      );
    });
    assert((await offset()) > 0);
    await p.mouse.up();
    await close();
    await open(61);
    await p.fill("#row-level input[type=number]", "36");
    await p.fill("#row-center input[type=number]", "72");
    assert.match(await p.inputValue("#source"), /72% 36%/);
    await p.check("#hover");
    assert(
      await p
        .locator("#boundary .wem-button")
        .evaluate((b) =>
          ["::before", "::after"].every((s) =>
            getComputedStyle(b, s).clipPath.includes("circle"),
          ),
        ),
    );
    await close();
    assert.deepEqual(errors, []);
    console.log("PASS key press, ripple layers and origins, no page errors");
  } finally {
    await browser.close();
  }
})();
