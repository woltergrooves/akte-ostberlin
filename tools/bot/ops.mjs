// F5-rooktest: speelt een 3D-missie-actie op 390×844 met de automatische piloot (ops.cheat("auto")).
// node tools/bot/ops.mjs [find]   (vereist sync.sh + http-server op 8765). Schermafdrukken naar $AKT/ops-*.png
// find: postman (schaduwen) · spandau, vol3b (afgeven, F5.2) · lead (hond aan de lijn, F5.2)
// listen:hufeisen|banana|jury|count (F5.3) · search:cellar|folder|store|brandt|archive|flat|kdesk|paint|hoa (F5.4) · measure, photo (F5.5)
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const FIND = process.argv[2] || "postman", AKT = process.env.AKT || "/tmp/akt", fs = await import("fs");
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(AKT + "/package/" + m[1]) }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error") errs.push("CONSOLE " + m.text()); });
await pg.addInitScript(() => { try { sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 1 })); sessionStorage.setItem("akte-ops-force", "1"); } catch (e) {} });
await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 150000 });
for (let i = 0; i < 30; i++) { const open = await pg.evaluate(() => document.querySelector("#modal").classList.contains("open") || document.querySelector("#sheet").classList.contains("open")); if (!open) break; await pg.evaluate(() => { __akg.closeModal(); __akg.closeSheet(); }); await pg.waitForTimeout(150); }
const DEFK = /^(photo|measure):/.test(FIND) ? FIND.split(":")[1] : null;   // B5d: photo:castpic speelt OPSDEF.castpic
const KIND = DEFK ? "lead" : ["spandau", "vol3b", "vol4b"].includes(FIND) ? "drop" : FIND.includes(":") ? FIND.split(":")[0] : ["lead", "measure", "photo"].includes(FIND) ? "lead" : "shadow";
const SUBF = FIND.includes(":") ? FIND.split(":")[1] : FIND, DIRECT = DEFK ? FIND.split(":")[0] : ["lead", "measure", "photo"].includes(FIND) ? FIND : null;
const start = () => pg.evaluate(([k, f]) => import("./js/qengine.js").then(q => k === "drop" ? q.questDrop("__test", { k: "drop", at: "kplatz", ev: f }) : k === "listen" ? q.questListen("__test", { find: f }) : k === "search" ? q.questSearch("__test", { find: f }) : q.questShadow("__test", { find: f })), [KIND, SUBF]);
if (KIND === "lead") { await pg.evaluate(d => import("./js/qengine.js").then(async q => { const st = await import("./js/state.js"); const ui = await import("./js/ui.js"); if (st.world.getMode() !== "district") ui.setMode("district"); st.world.setWalking(true); })); }
if (DEFK) await pg.evaluate(k => import("./js/quest.js").then(async q => { const st = await import("./js/state.js"); const d = q.OPSDEF[k]; window.__def = { ...d, intro: typeof d.intro === "function" ? d.intro(st.S) : d.intro }; }), DEFK);
if (KIND !== "lead") await start(); else { await pg.waitForTimeout(300); await pg.evaluate(d => import("./js/qengine.js").then(async q => { const st = await import("./js/state.js"); const ops = await import("./js/ops.js"); window.__OPS = window.__OPS || ops.createOps(st.world.opsCtx()); window.__OPS.run(d, (window.__def || {}), h => window.__leadRes = JSON.stringify(h)); }), DIRECT); }
await pg.waitForTimeout(2500);
const OPSJ = KIND === "lead" ? "window.__OPS" : "__akg.ops";
const on = await pg.evaluate(j => !!(eval(j) && eval(j).active()) && document.querySelector("#ops").classList.contains("on"), OPSJ);
console.log("3D active:", on); await pg.screenshot({ path: AKT + "/ops-start.png" });
await pg.evaluate(([j, k]) => eval(j).cheat("auto", k), [OPSJ, +(process.env.K || 4)]);
let res = null, shot = false, log = [], last = null;
for (let s = 0; s < 200; s++) {
  await pg.waitForTimeout(1000);
  const r = await pg.evaluate(j => ({ st: eval(j) && eval(j).state(), lead: window.__leadRes || null, h1: document.querySelector("#modal").classList.contains("open") ? document.querySelector("#modalCard h1").textContent : null, cue: document.querySelector("#ops .opcue.on")?.textContent || "" }), OPSJ);
  if (r.st) log.push(`${s}s ${KIND === "shadow" ? `s=${r.st.s}/${r.st.len} d=${r.st.d} sight=${r.st.sight} sus=${r.st.sus}` : JSON.stringify(r.st)}${r.cue ? " [" + r.cue + "]" : ""}`);
  if (r.lead) { res = DIRECT + ": " + r.lead; break; }
  if (!r.st && last && !r.h1 && (KIND === "listen" || KIND === "search")) { res = "ended " + JSON.stringify(last) + " mode=" + await pg.evaluate(() => document.body.dataset.mode); break; }
  if (r.st) last = r.st;
  if (!shot && r.cue) { shot = true; await pg.screenshot({ path: AKT + "/ops-check.png" }); }
  if (s === 12) await pg.screenshot({ path: AKT + "/ops-mid.png" });
  if (process.env.SHOTS && s % +process.env.SHOTS === 0) await pg.screenshot({ path: `${AKT}/ops-${FIND}-${s}.png` });
  if (r.h1) { res = r.h1; break; }
}
await pg.screenshot({ path: AKT + "/ops-end.png" });
console.log(log.filter((_, i) => process.env.ALLLOG || i % (KIND === "shadow" ? 5 : 2) === 0).join("\n")); if (KIND === "shadow") console.log("max suspicion:", Math.max(...log.map(l => +(l.match(/sus=([\d.]+)/) || [0, 0])[1])));
console.log("RESULT:", res);
// Give up werkt en sluit netjes af
await pg.evaluate(() => __akg.closeModal()); await pg.evaluate(() => window.__leadRes = null);
if (KIND === "lead") await pg.evaluate(d => window.__OPS.run(d, (window.__def || {}), h => window.__leadRes = JSON.stringify(h)), DIRECT); else await start(); await pg.waitForTimeout(1500);
await pg.click("#ops .opgive"); await pg.waitForTimeout(1200);
console.log("Give up →", await pg.evaluate(() => window.__leadRes || document.querySelector("#modalCard h1")?.textContent), "| HUD off:", await pg.evaluate(() => !document.querySelector("#ops").classList.contains("on") && !document.body.classList.contains("ops")));
console.log(errs.length ? errs.join("\n") : "no errors");
await b.close();
