// B1b-test: de nacht (t6) met de vier bezoekers (night62k/p/x + licht 00.20) en de getuigen in „Nr. 9“.
// node tools/bot/night.mjs [modus: wait|phone|fixed]  — vereist sync.sh + http-server op 8765.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const MODE = process.argv[2] || "wait", OUT = process.env.OUT || "/tmp/night";
const fs = await import("fs"); fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, (r) => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync("/tmp/akt/package/" + m[1]) }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error") errs.push("CONSOLE " + m.text()); });
await pg.addInitScript(() => { try { sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 1 })); } catch (e) {} });
await pg.goto("http://localhost:8765/index.html"); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 60000 });
await pg.waitForTimeout(1500);
await pg.evaluate(async m => { for (let k = 0; k < 20; k++) { __akg.closeModal(); __akg.closeSheet(); await new Promise(r => setTimeout(r, 60)); } const S = __akg.S; S.tunnel = S.tunnel || {}; S.flags.riedelFlat3 = true; if (m === "fixed") S.flags.timesFalse = true;
  const q = await import("./js/qengine.js"); q.questNight("t6"); }, MODE);
let shots = 0;
for (let i = 0; i < 400; i++) {
  await pg.waitForTimeout(120);
  const s = await pg.evaluate(() => { const m = document.querySelector("#modal"); return { open: m.classList.contains("open"), talk: m.classList.contains("k-talk"), opts: [...document.querySelectorAll(".tko")].length, clock: (document.querySelector("h1.clock") || {}).textContent, res: (document.querySelector(".result") || {}).textContent, log: (document.querySelector(".nightlog") || {}).textContent }; });
  if (s.open && s.res != null && !s.talk) { console.log("END", s.res, "\n", s.log || ""); await pg.screenshot({ path: `${OUT}/${MODE}-end.png` }); break; }
  if (s.talk) { if (s.opts) { if (shots++ < 3) await pg.screenshot({ path: `${OUT}/${MODE}-talk${shots}.png` }); await pg.locator(".tko").first().click(); } else await pg.evaluate(() => { const b = document.querySelector("#nx"); if (b && !b.hidden) { b.click(); b.click(); } }); continue; }
  if (s.clock) { console.log("clock", s.clock); if (MODE === "phone") await pg.click("#ph"); else await pg.click("#mo"); }
}
console.log("wit", JSON.stringify(await pg.evaluate(() => __akg.S.nr9 && __akg.S.nr9.wit)), "talk", JSON.stringify(await pg.evaluate(() => __akg.S.tunnel.nightTalk)), "path", await pg.evaluate(() => __akg.S.tunnel.path));
console.log(errs.slice(0, 10).join("\n") || "no errors");
await b.close();
