// B1-test (Akte I 1961): speelt de echte kaartjes t1, t1b, t2b, t3, t3b via openEvent (talk + ends + kaart-fx).
// node tools/bot/b1.mjs [pad]. Was: N9-test: speelt scènes uit talks1.js (nacht 15-9-62 + rapport) via de echte openEvent-route met `ends`,
// controleert S.nr9 (regels, vervangen, getuigen, „asked“) en maakt schermafdrukken van tab „Nr. 9“ op 390×844.
// node tools/bot/nr9.mjs [pad: 0|1|2]  — vereist sync.sh + http-server op 8765.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const PATH = +(process.argv[2] || 0), OUT = process.env.OUT || "/tmp/b1";
const fs = await import("fs"); fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, (r) => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync((process.env.AKT || "/tmp/akt") + "/package/" + m[1]) }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error") errs.push("CONSOLE " + m.text()); });
await pg.addInitScript(CH => { try { sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: CH })); } catch (e) {} }, +(process.env.CH || 1));
await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 60000 });
await pg.waitForTimeout(1500);
await pg.evaluate(() => __akg.closeModal());
async function play(id) {
  await pg.evaluate(id => { const qid = (window.__qid || {})[id] || "none"; const q = id.includes("@") ? { src: "story", key: id.split("@")[0], idx: +id.split("@")[1] } : { src: "quest", key: id, qid, ctx: undefined }; __akg.S.queue.push(q); __akg.openEvent(q); }, id);
  await pg.waitForFunction(() => document.querySelector("#modal").classList.contains("k-talk"), null, { timeout: 5000 });
  await pg.waitForTimeout(900); await pg.screenshot({ path: `${OUT}/${id}-talk.png` });
  console.log(id, "scene", await pg.evaluate(() => document.body.dataset.mode));
  for (let i = 0; i < 160; i++) {
    await pg.waitForTimeout(100);
    const s = await pg.evaluate(() => { const m = document.querySelector("#modal"); return { talk: m.classList.contains("k-talk"), opts: [...document.querySelectorAll(".tko")].map(b => b.textContent), h1: (document.querySelector("#modalCard h1") || {}).textContent, res: (document.querySelector(".result") || {}).textContent }; });
    if (!s.talk && s.res != null) { console.log(id, "END →", s.h1, "|", s.res); await pg.screenshot({ path: `${OUT}/${id}-end.png` }); await pg.evaluate(() => { const b = document.querySelector("#nx"); if (b) b.click(); }); await pg.waitForTimeout(500); await pg.evaluate(() => { __akg.closeModal(); __akg.closeSheet(); }); await pg.waitForTimeout(300); break; }
    if (!s.talk) continue;
    if (s.opts.length) { const k = Math.min(PATH, s.opts.length - 1); console.log(id, "→", s.opts[k]); await pg.locator(".tko").nth(k).click(); continue; }
    await pg.evaluate(() => { const b = document.querySelector("#nx"); if (b && !b.hidden) { b.click(); b.click(); } });
  }
}
// B1c: kaartjes met hun Vorgang-stap (voor de scène): QID=kaart:vorgang:stap,…
await pg.evaluate(m => { window.__qid = {}; for (const x of m.split(",").filter(Boolean)) { const [k, id, st] = x.split(":"); window.__qid[k] = id; __akg.S.quests[id] = { s: +st, t: __akg.S.t }; } }, process.env.QID || "");
if (process.env.PRE) await pg.evaluate(new Function(process.env.PRE));
const IDS = (process.env.IDS || "t1,t1b,t2b,t3,t3b").split(",");
const st0 = await pg.evaluate(() => JSON.stringify(__akg.S.stats || {}));
for (const id of IDS) await play(id);
console.log("flags", JSON.stringify(await pg.evaluate(() => Object.keys(__akg.S.flags).filter(k => /6[12]|keller|riedel/.test(k)))));
console.log("bond", JSON.stringify(await pg.evaluate(() => __akg.S.bond)), "tunnel", JSON.stringify(await pg.evaluate(() => __akg.S.tunnel)));
console.log(errs.slice(0, 10).join("\n") || "no errors");
await b.close();
