const { chromium } = require("playwright"),
  path = require("node:path"),
  fs = require("node:fs"),
  assert = require("node:assert/strict");
const url = require("node:url").pathToFileURL(
  path.resolve(__dirname, "../index.html"),
).href;
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ["--no-sandbox"],
  });
  try {
    const p = await b.newPage({ viewport: { width: 1360, height: 860 } }),
      errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(12000);
    await p.goto(url);
    const count = await p.locator("article").count();
    assert(count > 0);
    for (const w of [1600, 1360, 1024, 768, 390, 360]) {
      await p.setViewportSize({ width: w, height: 840 });
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        "overflow " + w,
      );
      if (w === 390 || w === 1360) {
        await p.locator(".actions button").first().click();
        assert(
          await p.evaluate(() => edit.scrollWidth <= edit.clientWidth + 1),
          "dialog " + w,
        );
        await p.keyboard.press("Escape");
      }
    }
    await p.setViewportSize({ width: 1360, height: 860 });
    console.log("PASS responsive and dialogs");
    const first = p.locator("article").first(),
      open = () => first.locator(".actions button").first().click(),
      quick = () => first.locator(".actions button").last().click();
    const paste = async () => {
      await p.waitForFunction(() =>
        document.querySelector("#toast").textContent.includes("剪贴板"),
      );
      await p.evaluate(() => {
        document.querySelector("#toast").textContent = "";
        let t = document.createElement("textarea");
        t.id = "testPaste";
        (document.querySelector("dialog[open]") || document.body).append(t);
        t.focus();
      });
      await p.keyboard.press("Control+v");
      return await p.evaluate(() => {
        let t = document.querySelector("#testPaste");
        t.remove();
        return t.value;
      });
    };
    await p.fill("#sample", "Explore");
    await first.locator(".demo button").getByText("Explore").first().waitFor();
    await quick();
    assert((await paste()).includes("Get Started"));
    await open();
    assert.equal(await p.inputValue("#f-text"), "Get Started");
    await p.fill("#f-text", "Get Price");
    await p.click("#undo");
    assert.equal(await p.inputValue("#f-text"), "Get Started");
    await p.click("#redo");
    assert.equal(await p.inputValue("#f-text"), "Get Price");
    await p.selectOption("#f-tag", "a");
    assert(await p.isDisabled("#copy"));
    await p.fill("#f-url", "#");
    assert(await p.isDisabled("#save"));
    await p.fill("#f-url", "/contact/");
    await p.selectOption("#f-tab", "new");
    await p.selectOption("#f-widthMode", "fixed");
    await p.fill("#row-width input[type=number]", "220");
    await p.selectOption("#f-heightMode", "fixed");
    await p.fill("#row-height input[type=number]", "52");
    assert.equal(await p.innerText("#measure"), "220 × 52 px");
    for (const tab of ["css", "html", "both"]) {
      await p.click("[data-tab=" + tab + "]");
      const source = await p.inputValue("#source");
      await p.click("#copy");
      assert.equal(await paste(), source);
    }
    await p.click("#save");
    await quick();
    const text = await paste();
    assert(text.includes("Get Price") && !text.includes("Explore"));
    await first.locator(".like").click();
    await p.reload();
    assert.equal(
      await first.locator(".like").getAttribute("aria-pressed"),
      "true",
    );
    await open();
    assert.equal(await p.inputValue("#f-text"), "Get Price");
    await p.click("#reset");
    await p.click("#revert");
    assert.equal(await p.inputValue("#f-text"), "Get Price");
    await p.keyboard.press("Escape");
    await p.click("#wipe");
    await p.click("#doWipe");
    assert(await p.isHidden("#wipe"));
    await p.click("#background [title=深色]");
    await p.click("[aria-label=编辑细线延伸]");
    await p.click("#reset");
    assert((await p.inputValue("#source")).includes("color: #ffffff"));
    await p.keyboard.press("Escape");
    await p.click("#background [title=纯白]");
    console.log(
      "PASS native clipboard x5, history, URL, drafts, favorite, dark reset and sizing",
    );
    const docs = await p.evaluate(() => {
      const out = [];
      for (const card of document.querySelectorAll("article")) {
        card.querySelector(".actions button").click();
        const change = (k, v) => {
          let a = $("f-" + k);
          a.value = v;
          a.dispatchEvent(new Event("input"));
        };
        change("text", "Request a Free Sample");
        change("size", 17);
        change("tag", "a");
        change("url", "/contact/");
        const link = $("source").value;
        document.querySelector("[data-tab=html]").click();
        let html = $("source").value;
        document.querySelector("[data-tab=css]").click();
        let css = $("source").value;
        change("tag", "submit");
        document.querySelector("[data-tab=both]").click();
        out.push({
          id: current.id,
          link,
          submit: $("source").value,
          match: link.includes(html) && link.includes(css),
          fg: draft.fg,
        });
        edit.close();
      }
      return out;
    });
    assert(docs.every((i) => i.match));
    const q = await b.newPage({ viewport: { width: 1300, height: 960 } });
    for (const type of ["link", "submit"]) {
      await q.setContent(
        '<style>body{font:14px Arial}.entry a,.entry button{color:blue;text-decoration:underline}.entry svg{width:36px;fill:red}section{display:inline-block;width:220px;margin:10px}</style><body class="entry">' +
          docs.map((d) => "<section>" + d[type] + "</section>").join(""),
      );
      for (const w of [180, 220, 240, 320]) {
        const bad = await q.evaluate(
          ({ w, type }) => {
            const errors = [];
            for (const s of document.querySelectorAll("section")) {
              s.style.width = w + "px";
              const el = s.lastChild,
                cs = getComputedStyle(el),
                rect = el.getBoundingClientRect();
              if (
                !el.matches(
                  type === "link"
                    ? 'a[href="/contact/"]'
                    : "button[type=submit]",
                ) ||
                cs.textDecorationLine !== "none" ||
                cs.color === "rgb(0, 0, 255)" ||
                cs.fontSize !== "17px" ||
                rect.width > w + 0.1 ||
                (el.querySelector("svg") &&
                  getComputedStyle(el.querySelector("svg")).width === "36px")
              )
                errors.push(el.className);
            }
            return errors;
          },
          { w, type },
        );
        assert.deepEqual(bad, [], type + w + bad);
      }
    }
    console.log(
      "PASS migrated",
      count,
      "links + submit, theme interference at 180/220/240/320px",
    );
    const checks = await p.evaluate(() => {
      const failures = [];
      for (const d of designs) {
        const el = document.createElement("section");
        document.body.append(el);
        const cfg = defaults(d);
        const code = generate(d, cfg);
        preview(el, code);
        let r = el.shadowRoot,
          t = r.lastChild;
        t.getBoundingClientRect();
        r.firstChild.textContent = generate(d, cfg, true).css;
        const anim = t.getAnimations({ subtree: true });
        anim.forEach((a) => a.pause());
        for (let ms of [0, 94, 160, 320]) {
          anim.forEach((a) => (a.currentTime = ms));
          const cs = getComputedStyle(t);
          if ([110, 117, 55, 61].includes(d.id)) {
            const hex = (rgb) =>
              "#" +
              rgb
                .match(/\d+/g)
                .slice(0, 3)
                .map((n) => (+n).toString(16).padStart(2, "0"))
                .join("");
            if (contrast(hex(cs.color), hex(cs.backgroundColor)) < 4.5)
              failures.push([d.id, ms, cs.color, cs.backgroundColor]);
          }
          if (d.id === 124 && ms === 320) {
            const [a, b] = t.querySelectorAll("i");
            if (a.getBoundingClientRect().top === b.getBoundingClientRect().top)
              failures.push("124 letters");
          }
        }
        el.remove();
      }
      return failures;
    });
    assert.deepEqual(checks, []);
    const colors = await p.evaluate(() => {
      const d = designs[0],
        o = defaults(d),
        div = document.createElement("section");
      document.body.append(div);
      div.innerHTML =
        generate(d, o).both + generate(d, { ...o, bg: "#ff0000" }).both;
      return [...div.querySelectorAll("button")].map(
        (e) => getComputedStyle(e).backgroundColor,
      );
    });
    assert.notEqual(...colors);
    await p.locator("[aria-label=编辑定向填充]").click();
    await p.selectOption("#f-fill", "split");
    assert((await p.inputValue("#source")).includes("translateX(-102%)"));
    await p.evaluate(() => {
      Object.defineProperty(navigator, "clipboard", { value: undefined });
      document.execCommand = () => false;
    });
    await p.click("#copy");
    assert(
      await p.evaluate(() => {
        let t = document.querySelector("#manual textarea");
        return (
          t.value.length > 0 &&
          t.value.length === t.selectionEnd &&
          document.activeElement === t
        );
      }),
    );
    assert.deepEqual(errors, []);
    console.log(
      "PASS animation samples, independent versions, split variant, copy fallback",
    );
    await p.goto(url);
    await p.addScriptTag({
      content: `designs.push({id:9876,name:'扩展示例',text:'Sample',size:18,t:600,colors:{background:'#123456',text:'#ffffff',hoverBackground:'#143268',hoverText:'#ffffff'},css:'{{root}}{border-bottom:3px solid goldenrod}'});render()`,
    });
    await p.click("[aria-label=编辑扩展示例]");
    assert.equal(await p.inputValue("#f-size"), "18");
    assert.equal(await p.inputValue("#f-t"), "600");
    assert.equal(await p.locator("article").count(), count + 1);
    console.log("PASS added design, 18px/600ms");
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
