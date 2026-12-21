// De Muur per beurt bekijken. PORT=8766 node tools/bot/wall.mjs 1961-aug 1961-okt 1962-aug 1976-apr 1983-mrt 1992-mei → /tmp/wall (loper bij de grens en van boven)
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const fs = await import("fs"), OUT = process.env.OUT || "/tmp/wall", AKT = process.env.AKT || "/tmp/akt"; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(AKT + "/package/" + m[1]) }); });
const pg = await ctx.newPage(), errs = []; pg.on("pageerror", e => errs.push(e.message));
await pg.addInitScript(() => { if (!sessionStorage.getItem("akte-fresh")) sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 1 })); });
await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && __akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(2000);
await pg.evaluate(() => { __akg.closeModal(); __akg.closeSheet(); __akg.setMode("district"); }); await pg.addStyleTag({ content: "#hud,#nav,#coach,#mini,#miniw,#viewBtn,#labels,#toast,#popup,#flash,#abar{display:none!important}" }); await pg.waitForTimeout(1500);
for (const key of process.argv.slice(2)) {
  await pg.evaluate(async ([key, X]) => { const d = await import("./js/data.js"); const t = d.turnIndex(key), T = d.TURNS[t]; __akg.world.setSky({ tod: "day", weather: "clear" }); __akg.world.setDistrict({ era: T.ch, key, bugs: {}, ims: {}, info: {}, spots: {}, spotsDim: {}, year: T.y, finale: false }); __akg.world.setWalking(true); const p = __akg.world._pl(); p.x = +(X); p.z = __akg.world.opsCtx().borderZ().hint - 2.2; p.yaw = Math.PI; p.rot = 0; p.pitch = 0.16; }, [key, process.env.X || -8.6]);
  await pg.waitForTimeout(2600); await pg.screenshot({ path: `${OUT}/${key}-loop.png` });
  await pg.evaluate(() => { const w = __akg.world, z = w.opsCtx().borderZ(); w.setWalking(false); const c = w._cam && w._cam(); if (c) { c.cam.position.set(-6, 9, z.hint - 11); c.ctl.target.set(-2, 0, z.wall - 1); c.ctl.update(); } }); await pg.waitForTimeout(1800); await pg.screenshot({ path: `${OUT}/${key}-hoog.png` }); console.log(key);
}
console.log(errs.join("\n") || "no errors"); await b.close();
