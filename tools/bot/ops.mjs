// F5-rooktest: speelt een 3D-missie-actie op 390×844 met de automatische piloot (ops.cheat("auto")).
// node tools/bot/ops.mjs [find]   (vereist sync.sh + http-server op 8765). Schermafdrukken naar $AKT/ops-*.png
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const FIND = process.argv[2] || "postman", AKT = process.env.AKT || "/tmp/akt", fs = await import("fs");
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(AKT + "/package/" + m[1]) }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error") errs.push("CONSOLE " + m.text()); });
await pg.addInitScript(() => { try { sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 1 })); sessionStorage.setItem("akte-ops-force", "1"); } catch (e) {} });
await pg.goto("http://localhost:8765/index.html"); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 90000 });
for (let i = 0; i < 30; i++) { const open = await pg.evaluate(() => document.querySelector("#modal").classList.contains("open") || document.querySelector("#sheet").classList.contains("open")); if (!open) break; await pg.evaluate(() => { __akg.closeModal(); __akg.closeSheet(); }); await pg.waitForTimeout(150); }
await pg.evaluate(f => import("./js/qengine.js").then(q => q.questShadow("__test", { find: f })), FIND);
await pg.waitForTimeout(2500);
const on = await pg.evaluate(() => !!(__akg.ops && __akg.ops.active()) && document.querySelector("#ops").classList.contains("on"));
console.log("3D active:", on); await pg.screenshot({ path: AKT + "/ops-start.png" });
await pg.evaluate(() => __akg.ops.cheat("auto", 4));
let res = null, shot = false, log = [];
for (let s = 0; s < 200; s++) {
  await pg.waitForTimeout(1000);
  const r = await pg.evaluate(() => ({ st: __akg.ops && __akg.ops.state(), h1: document.querySelector("#modal").classList.contains("open") ? document.querySelector("#modalCard h1").textContent : null, cue: document.querySelector("#ops .opcue.on")?.textContent || "" }));
  if (r.st) log.push(`${s}s s=${r.st.s}/${r.st.len} d=${r.st.d} sight=${r.st.sight} sus=${r.st.sus}${r.cue ? " [" + r.cue + "]" : ""}`);
  if (!shot && r.cue) { shot = true; await pg.screenshot({ path: AKT + "/ops-check.png" }); }
  if (s === 12) await pg.screenshot({ path: AKT + "/ops-mid.png" });
  if (r.h1) { res = r.h1; break; }
}
await pg.screenshot({ path: AKT + "/ops-end.png" });
console.log(log.filter((_, i) => i % 5 === 0).join("\n")); console.log("max suspicion:", Math.max(...log.map(l => +(l.match(/sus=([\d.]+)/) || [0, 0])[1])));
console.log("RESULT:", res);
// Give up werkt en sluit netjes af
await pg.evaluate(() => __akg.closeModal());
await pg.evaluate(f => import("./js/qengine.js").then(q => q.questShadow("__test", { find: f })), FIND); await pg.waitForTimeout(1500);
await pg.click("#ops .opgive"); await pg.waitForTimeout(1200);
console.log("Give up →", await pg.evaluate(() => document.querySelector("#modalCard h1")?.textContent), "| HUD off:", await pg.evaluate(() => !document.querySelector("#ops").classList.contains("on") && !document.body.classList.contains("ops")));
console.log(errs.length ? errs.join("\n") : "no errors");
await b.close();
