// Q8 · techniek: manifest, iconen, service worker, lichte stand (instelling + Alex), geen fouten. node tools/bot/q8.mjs
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
import fs from "fs";
const PORT = process.env.PORT || 8765, AKT = process.env.AKT || "/tmp/akt", BASE = `http://localhost:${PORT}/`, URL = BASE + "index.html";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(`${AKT}/package/${m[1]}`) }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error" && !/favicon|404|fonts/.test(m.text())) errs.push("CONSOLE " + m.text()); });
const ok = (c, msg) => { if (!c) errs.push("FAIL " + msg); console.log((c ? "  ok  " : "  FOUT ") + msg); };
await pg.goto(URL.replace(/index.*/, "css/fonts.css")); await pg.evaluate(() => { localStorage.clear(); sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 3 })); }); await pg.goto(URL);
await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 150000 }); await pg.evaluate(() => { __akg.closeModal(); __akg.closeSheet(); });
let r = await pg.evaluate(async base => { const man = document.querySelector('link[rel="manifest"]').href, m = await (await fetch(man)).json();
  const ic = await Promise.all(m.icons.map(i => fetch(base + i.src).then(x => x.status))), sw = (await fetch(base + "sw.js")).status, at = (await fetch(document.querySelector('link[rel="apple-touch-icon"]').href)).status;
  return { name: m.name, ic, sw, at, title: document.title, swReg: !!(navigator.serviceWorker && navigator.serviceWorker.controller) }; }, BASE);
ok(/1961–1992/.test(r.name) && /1961–1992/.test(r.title), `manifest en titel: ${r.title}`);
ok(r.ic.every(s => s === 200) && r.sw === 200 && r.at === 200, `iconen ${r.ic.join(",")}, sw.js ${r.sw}, apple-touch ${r.at}`);
ok(!r.swReg, "geen service worker in de test-bot");
// lichte stand via de instelling
r = await pg.evaluate(async () => { const k = await import("./js/kartei.js"), p = await import("./js/perf.js"), seen = []; for (let n = 0; n < 3; n++) { k.showHelp(); const b = document.querySelector("#modal #lite"); seen.push(b.textContent + "|" + localStorage.getItem("akte-lite") + "|" + p.LITE); if (p.gfxMode() === "low") break; b.click(); await new Promise(x => setTimeout(x, 300)); }
  k.showHelp(); return { seen, lite: p.LITE, ls: localStorage.getItem("akte-lite"), now: document.querySelector("#modal #lite").textContent }; });   // G6: auto → high → low
ok(r.lite && r.ls === "1" && /Graphics: low/.test(r.now) && r.seen.some(s => /Graphics: high\|0\|false/.test(s)), `instelling (auto → high → low): ${r.seen.join(" → ")} → ${r.now}`);
await pg.evaluate(() => __akg.closeModal());
// de wijk tekent nog in de lichte stand
await pg.evaluate(() => __akg.setMode("district")); await pg.waitForTimeout(2500); await pg.screenshot({ path: AKT + "/q8-lite.png" });
r = await pg.evaluate(async () => { const p = await import("./js/perf.js"); p.setLite(false); return { lite: p.LITE, ls: localStorage.getItem("akte-lite") }; });
ok(!r.lite && r.ls === "0", "terug naar vol");
await pg.waitForTimeout(1500);
console.log(errs.length ? errs.join("\n") : "Q8 OK, no errors"); await b.close();
