// Fix 19 dec: het beeld was wazig (resize() zette het formaat niet, render target bleef 4×4). Controleert de grootte van het beeld.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const fs = await import("fs"), AKT = process.env.AKT || "/tmp/akt";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(AKT + "/package/" + m[1]) }); });
const pg = await ctx.newPage(); const errs = []; pg.on("pageerror", e => errs.push(e.message));
await pg.addInitScript(() => sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 2 })));
await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && __akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(1500);
await pg.evaluate(() => { for (let k = 0; k < 20; k++) { __akg.closeModal(); __akg.closeSheet(); } __akg.setMode("district"); __akg.world.setWalking(true); });
await pg.waitForTimeout(2500); await pg.screenshot({ path: "/tmp/sharp.png" });
const c = await pg.evaluate(() => { const cv = document.querySelector("canvas"); return [cv.width, cv.height]; });
console.log("canvas", c.join("×"), errs.join(" | ") || "no errors");
console.log(c[1] >= 500 ? "SHARP OK" : "SHARP FAIL");
await b.close();
