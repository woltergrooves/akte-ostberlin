// Spoor C · W5b: 1992, vrij naar het Westen: U-Bahn-kaart → Bahnhof Zoo en Kreuzberg (S-Bahn/U8), elke plek één ding, terug.
// node tools/bot/w92.mjs   (vereist sync.sh + http-server). Schermafdrukken in /tmp/w92.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
import fs from "fs";
const PORT = process.env.PORT || 8765, AKT = process.env.AKT || "/tmp/akt", OUT = process.env.OUT || "/tmp/w92"; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(`${AKT}/package/${m[1]}`) }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error" && !/favicon|404|fonts/.test(m.text())) errs.push("CONSOLE " + m.text()); });
const ok = (c, msg) => { if (!c) errs.push("FAIL " + msg); console.log((c ? "  ok  " : "  FOUT ") + msg); };
await pg.addInitScript(() => { try { sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 4 })); } catch (e) {} });
await pg.goto(`http://localhost:${PORT}/index.html`); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(1500); await pg.evaluate(() => { __akg.closeModal(); __akg.closeSheet(); __akg.S.flags.thomasGone84 = 1; });
const tap = id => pg.evaluate(async id => { const u = await import("./js/ubahn.js"); return u.ubahnTap(id); }, id);
const txt = () => pg.evaluate(() => document.querySelector("#modal").classList.contains("open") ? document.querySelector("#modalCard").innerText.replace(/\s+/g, " ") : "");
// de stationkaart heeft de twee nieuwe ritten
await tap("ubahn"); await pg.waitForTimeout(400); ok(await pg.evaluate(() => !!document.querySelector("#rideZ") && !!document.querySelector("#rideK")), "station: Zoo en Kreuzberg");
for (const [dest, btn, sights] of [["zoo92", "#rideZ", ["kiosk", "cafe", "phone", "center", "church", "fruit"]], ["xberg", "#rideK", ["wall", "market", "grocer", "pub", "kiosk"]]]) {
  await pg.evaluate(() => { __akg.S.day.part = "morning"; __akg.S.day.half = false; delete __akg.S.trip; }); await tap("ubahn"); await pg.waitForTimeout(300);
  await pg.click(btn); await pg.waitForTimeout(600); const t = await txt(); ok(/Alexanderplatz/.test(t), `${dest} rit: ${t.slice(0, 110)}`);
  await pg.evaluate(() => document.querySelector("#modal #nx").click()); await pg.waitForTimeout(3000);
  ok(await pg.evaluate(() => __akg.world.place()) === dest, `aangekomen: ${dest}`); await pg.screenshot({ path: `${OUT}/${dest}.png` });
  let did = 0;
  for (const k of sights) { await pg.evaluate(async id => { const t = await import("./js/triplife.js"); t.tripTap(id); }, `trip:${dest}:${k}`); await pg.waitForTimeout(250); const tt = await txt(); if (!tt) { ok(false, `${dest}:${k} opent niets`); continue; }
    const c = await pg.evaluate(() => { const b = document.querySelector("#modal button.ch"); if (b) { b.click(); return 1; } document.querySelector("#modal #nx").click(); return 0; }); did += c; await pg.waitForTimeout(250); await pg.evaluate(() => { const n = document.querySelector("#modal #nx"); if (n) n.click(); }); }
  ok(did === 1, `${dest}: één ding gedaan (${did}), daarna alleen kijken`);
  const part0 = await pg.evaluate(() => __akg.S.day.part);
  await pg.evaluate(async () => { const w = __akg.world; w.setPlace(null); __akg.refresh(); }); await pg.waitForTimeout(600);
  const r = await pg.evaluate(() => ({ place: __akg.world.place(), part: __akg.S.day.part, trip: !!__akg.S.trip })); ok(!r.place && !r.trip && r.part !== part0, `thuis, ${part0} → ${r.part}`);
}
console.log(errs.length ? errs.join("\n") : "W92 OK, no errors"); await b.close();
