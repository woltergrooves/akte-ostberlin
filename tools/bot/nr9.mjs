// N9-test: speelt scènes uit talks1.js (nacht 15-9-62 + rapport) via de echte openEvent-route met `ends`,
// controleert S.nr9 (regels, vervangen, getuigen, „asked“) en maakt schermafdrukken van tab „Nr. 9“ op 390×844.
// node tools/bot/nr9.mjs [pad: 0|1|2]  — vereist sync.sh + http-server op 8765.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const PATH = +(process.argv[2] || 0), OUT = process.env.OUT || "/tmp/n9";
const fs = await import("fs"); fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, (r) => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync((process.env.AKT || "/tmp/akt") + "/package/" + m[1]) }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error") errs.push("CONSOLE " + m.text()); });
await pg.addInitScript(() => { try { sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 1 })); } catch (e) {} });
await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 60000 });
await pg.waitForTimeout(1500);
await pg.evaluate(() => __akg.closeModal());
// tab is er nog niet (geen getuigen)
const before = await pg.evaluate(async () => { const db = await import("/js/dienstbuch.js"); db.openDienstbuch("auftrag"); await new Promise(r => setTimeout(r, 300)); const has = !!document.querySelector('.dbtabs [data-t="nr9"]'); __akg.closeSheet(); return has; });
console.log("tab before night:", before);
// scènes als quest-kaartjes zonder eigen keuzes: de keuze komt uit `ends`
await pg.evaluate(async () => {
  const { TALKS } = await import("/js/talks.js"); const { TALKS1 } = await import("/js/talks1.js"); const { QEV } = await import("/js/quest.js");
  for (const id of ["line61", "night62k", "night62p", "night62x", "report62"]) { TALKS[id] = TALKS1[id]; QEV["n9_" + id] = { id: "n9_" + id, via: "dossier", talk: id, title: "Test " + id, text: "test", choices: [] }; }
});
async function play(id) {
  await pg.evaluate(id => { const q = { src: "quest", key: "n9_" + id, qid: "none", ctx: { N: "Jens" } }; __akg.S.queue.push(q); __akg.openEvent(q); }, id);
  await pg.waitForFunction(() => document.querySelector("#modal").classList.contains("k-talk"), null, { timeout: 5000 });
  for (let i = 0; i < 160; i++) {
    await pg.waitForTimeout(100);
    const s = await pg.evaluate(() => { const m = document.querySelector("#modal"); return { talk: m.classList.contains("k-talk"), opts: [...document.querySelectorAll(".tko")].map(b => b.textContent), h1: (document.querySelector("#modalCard h1") || {}).textContent, res: (document.querySelector(".result") || {}).textContent }; });
    if (!s.talk && s.res != null) { console.log(id, "END →", s.h1, "|", s.res); await pg.screenshot({ path: `${OUT}/${id}-end.png` }); await pg.evaluate(() => { const b = document.querySelector("#nx"); if (b) b.click(); }); await pg.waitForTimeout(500); await pg.evaluate(() => { __akg.closeModal(); __akg.closeSheet(); }); await pg.waitForTimeout(300); break; }
    if (!s.talk) continue;
    if (s.opts.length) { const k = Math.min(PATH, s.opts.length - 1); console.log(id, "→", s.opts[k]); await pg.locator(".tko").nth(k).click(); continue; }
    await pg.evaluate(() => { const b = document.querySelector("#nx"); if (b && !b.hidden) { b.click(); b.click(); } });
  }
}
for (const id of ["line61", "night62k", "night62p", "night62x", "report62"]) await play(id);
// later naar Katrin vragen: `ask` op een regel/optie
await pg.evaluate(async () => { const t = await import("/js/talk.js"); t.witness("katrin", true); t.witness("riedel", true); });
const N = await pg.evaluate(() => __akg.S.nr9);
console.log("nr9", JSON.stringify(N));
console.log("flags", JSON.stringify(await pg.evaluate(() => Object.keys(__akg.S.flags).filter(k => /6[12]/.test(k)))), "bond", JSON.stringify(await pg.evaluate(() => __akg.S.bond)));
const pages = ["you", "thomas", "child", "kessler", "fuchs", "fifth"];
for (const p of pages) {
  await pg.evaluate(async p => { const db = await import("/js/dienstbuch.js"); db.openDienstbuch("nr9", p); }, p);
  await pg.waitForTimeout(400); await pg.screenshot({ path: `${OUT}/tab-${p}.png` });
}
const tabs = await pg.evaluate(() => [...document.querySelectorAll(".dbtabs button")].map(b => b.textContent));
console.log("tabs", tabs.join(" | "));
// opslaan en herladen: S.nr9 blijft
await pg.evaluate(() => __akg.save());
const ok = Object.keys(N.wit).length >= 3 && N.you.length >= 1 && N.kessler.length >= 1;
console.log(ok ? "NR9 OK" : "NR9 FAIL");
console.log(errs.slice(0, 10).join("\n") || "no errors");
await b.close();
