// G6 · prestaties: draw calls, driehoeken, geometrieën en textures per scène, tegen een budget (BUDGET hieronder).
// Gebruik: node tools/bot/g6.mjs [1961-sep 1976-jul 1986-sep 1989-nov4 1992-mei]   env: PORT, AKT, LITE=1 (lichte stand), JSON=pad
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const fs = await import("fs"), AKT = process.env.AKT || "/tmp/akt";
const keys = process.argv.slice(2).length ? process.argv.slice(2) : ["1961-sep", "1976-jul", "1986-sep", "1989-nov4", "1992-mei"];
// budget per scène (draw calls van de 3D-scène zelf, zonder nabewerking). Ruim boven wat we meten, krap genoeg om een terugval te zien.
const BUDGET = { office: 420, top: 1900, walk: 1500, flat: 230, op: 170, alex: 520 };   // E7 (22 dec): kamers zijn nu ingericht (flat 197, op 113). G6 (20 dec): vóór 356 · 3113 · 2153 · 115 · 31 · 402, na 356 · ±1550 · ±1150 · 115 · 31 · ±400
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(AKT + "/package/" + m[1]) }); });
const pg = await ctx.newPage(), errs = []; pg.on("pageerror", e => errs.push("PAGEERR " + e.message));
await pg.addInitScript(lite => { if (lite) localStorage.setItem("akte-lite", "1"); if (!sessionStorage.getItem("akte-fresh")) sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 1 })); }, !!process.env.LITE);
const t0 = Date.now();
await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && __akg.S, null, { timeout: 120000 }); await pg.waitForTimeout(2000);
const loadS = ((Date.now() - t0) / 1000).toFixed(1);
await pg.evaluate(() => { __akg.closeModal(); __akg.closeSheet(); });
const info = async () => { await pg.waitForTimeout(1300); return pg.evaluate(() => __akg.world._info()); };
const rows = [], over = [];
for (const key of keys) {
  await pg.evaluate(async key => { const d = await import("./js/data.js"); const T = d.TURNS[d.turnIndex(key)]; __akg.world.setDistrict({ era: T.ch, key, bugs: {}, ims: {}, info: {}, spots: {}, spotsDim: {}, year: T.y, finale: false }); }, key);
  const r = { key };
  await pg.evaluate(() => __akg.setMode("office")); r.office = await info();
  await pg.evaluate(() => { __akg.setMode("district", true); __akg.world.setWalking(false); }); r.top = await info();
  await pg.evaluate(() => { __akg.world.setWalking(true); const p = __akg.world._pl(); p.x = -24; p.z = 6.5; p.yaw = Math.PI * 0.75; p.rot = -Math.PI * 0.25; p.pitch = 0.12; }); r.walk = await info();
  await pg.evaluate(() => { __akg.world.setWalking(false); __akg.ix.enterInterior("flat", "kollwitz"); }); r.flat = await info();
  await pg.evaluate(() => { __akg.ix.enterInterior("op", "mfs", { op: { room: "office", figs: [] } }); }); r.op = await info();
  await pg.evaluate(async () => { __akg.setMode("district", true); __akg.world.setWalking(true); const u = await import("./js/ubahn.js"); try { u.arrive(); } catch (e) { } }); r.alex = await info();
  await pg.evaluate(async () => { __akg.closeModal(); __akg.setMode("district", true); });
  rows.push(r);
  for (const k of Object.keys(BUDGET)) if (r[k] && r[k].calls > BUDGET[k]) over.push(`${key} ${k}: ${r[k].calls} > ${BUDGET[k]}`);
}
console.log(`laden ${loadS} s${process.env.LITE ? " (LITE)" : ""}`);
console.log("beurt      " + Object.keys(BUDGET).map(k => k.padStart(14)).join(""));
for (const r of rows) console.log(r.key.padEnd(10) + Object.keys(BUDGET).map(k => (r[k] ? `${r[k].calls}/${Math.round(r[k].triangles / 1000)}k` : "-").padStart(14)).join(""));
const last = rows[rows.length - 1]; console.log(`geheugen: ${last.alex.geo} geometrieën, ${last.alex.tex} textures, ${last.alex.prog} shaders`);
if (process.env.JSON) fs.writeFileSync(process.env.JSON, JSON.stringify(rows, null, 1));
over.forEach(o => errs.push("FAIL budget " + o));
console.log(errs.length ? "FOUTEN:\n" + errs.join("\n") : "G6 OK"); await b.close(); process.exit(errs.length ? 1 : 0);
