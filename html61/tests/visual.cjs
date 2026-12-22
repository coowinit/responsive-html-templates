// Optional review sheets. Usage: node tests/visual.cjs ./screenshots
const { chromium } = require("playwright"),
  path = require("path"),
  fs = require("fs");
(async () => {
  const dir = path.resolve(process.argv[2] || "screenshots");
  fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ["--no-sandbox"],
  });
  try {
    const p = await b.newPage({ viewport: { width: 1620, height: 900 } });
    await p.goto(
      require("url").pathToFileURL(path.join(__dirname, "../index.html")).href,
    );
    for (const plain of [false, true]) {
      await p.evaluate(async (plain) => {
        document.body.innerHTML =
          "<style>body{padding:24px}main{display:grid;grid-template-columns:1fr 1fr;gap:6px 10px}section{background:white;display:grid;grid-template-columns:95px repeat(3,minmax(0,1fr));align-items:center;text-align:center;padding:16px 0;min-height:90px;border-radius:9px}section div{min-width:0;isolation:isolate}section span{font-size:13px;color:#535071}h2{margin:0 0 15px}</style><h2>HTML61 V2.2.1　｜　" +
          (plain ? "统一配色结构比较" : "原始配色动画检查") +
          "　 ·　默认　 /　 110 ms　 /　 悬停结束</h2><main></main>";
        const main = document.querySelector("main");
        for (const d of designs) {
          const section = document.createElement("section");
          main.append(section);
          section.innerHTML =
            "<span>" + number(d) + "<br>" + d.name + "</span>";
          const v = { ...defaults(d), text: "Explore" };
          if (plain)
            Object.assign(v, {
              fg: "#17273a",
              hf: "#17273a",
              bg: "#d9e7fc",
              hb: "#cbd9ee",
              edge: "#415778",
              a: "#94b5df",
            });
          for (const ms of [-1, 110, 1800]) {
            const slot = document.createElement("div");
            section.append(slot);
            preview(slot, generate(d, v));
            const r = slot.shadowRoot,
              btn = r.lastChild;
            btn.getBoundingClientRect();
            if (ms >= 0) {
              r.firstChild.textContent = generate(d, v, true).css;
              for (const anim of btn.getAnimations({ subtree: true })) {
                anim.pause();
                anim.currentTime = ms;
              }
            }
          }
        }
        await document.fonts.ready;
      }, plain);
      await p.screenshot({
        path: path.join(dir, plain ? "structure.png" : "motion.png"),
        fullPage: true,
      });
    }
    console.log("Review sheets saved in", dir);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
