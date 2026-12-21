// Spoor C · de eigen Trabant: staat hij er, rijden in de wijk (toetsen), parkeren, naar Pankow en terug, tanken. node tools/bot/trabi.mjs
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
import fs from "fs";
const PORT = process.env.PORT || 8765, AKT = process.env.AKT || "/tmp/akt", URL = `http://localhost:${PORT}/index.html`, OUT = process.env.OUT || "/tmp/trabi"; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(`${AKT}/package/${m[1]}`) }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error" && !/favicon|404|fonts/.test(m.text())) errs.push("CONSOLE " + m.text()); });
const ok = (c, msg) => { if (!c) errs.push("FAIL " + msg); console.log((c ? "  ok  " : "  FOUT ") + msg); };
const CH = +(process.env.CH || 3);
await pg.goto(URL.replace(/index.*/, "css/fonts.css")); await pg.evaluate(ch => { localStorage.clear(); sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch })); }, CH); await pg.goto(URL);
await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 150000 }); await pg.evaluate(() => { __akg.closeModal(); __akg.closeSheet(); });
// zonder auto: niets
let r = await pg.evaluate(async () => { const t = await import("./js/trabant.js"); return t.carPts().length; }); ok(r === 0, "zonder wachtlijst geen auto");
await pg.evaluate(() => { const S = __akg.S; S.short = { car: { y: S.ch === 2 ? 1966 : 1975, m: 1, due: 198001 }, carGot: S.ch === 2 ? 1971 : 1982 }; S.day.i = Math.min(S.day.i, S.days.length - 2); S.day.part = "morning"; __akg.setMode("district"); __akg.world.setWalking(true); __akg.refresh(); });
await pg.waitForTimeout(2500);
r = await pg.evaluate(async () => { const t = await import("./js/trabant.js"); const pl = __akg.world._pl(); pl.x = -22; pl.z = 3.9; pl.rot = -Math.PI / 2; pl.yaw = Math.PI / 2; return t.carPts(); });
ok(r.length === 1 && r[0].id === "car", "auto staat aan de stoeprand: " + JSON.stringify(r[0] || null));
await pg.waitForTimeout(1500); await pg.screenshot({ path: OUT + "/1-geparkeerd.png" });
// kaartje
await pg.evaluate(async () => { const u = await import("./js/ubahn.js"); u.ubahnTap("car"); });
let card = await pg.evaluate(() => document.querySelector("#modalCard").innerText); ok(/your car/i.test(card) && /pankow/i.test(card), "kaartje: " + card.replace(/\s+/g, " ").slice(0, 160));
await pg.screenshot({ path: OUT + "/2-kaartje.png" });
// rijden in de wijk
await pg.evaluate(() => document.querySelector('#modal [data-k="drive"]').click()); await pg.waitForTimeout(800);
r = await pg.evaluate(() => ({ drive: !!__akg.world._pl().drive, btn: !document.querySelector("#carPark").hidden })); ok(r.drive && r.btn, "rijdt, knop Park zichtbaar");
const p0 = await pg.evaluate(() => { const p = __akg.world._pl(); return [p.x, p.z]; });
await pg.keyboard.down("KeyW"); await pg.waitForTimeout(3500); await pg.screenshot({ path: OUT + "/3-rijden.png" }); await pg.keyboard.down("KeyD"); await pg.waitForTimeout(1200); await pg.keyboard.up("KeyD"); await pg.waitForTimeout(1500); await pg.keyboard.up("KeyW"); await pg.waitForTimeout(1500);
const p1 = await pg.evaluate(() => { const p = __akg.world._pl(); return [p.x, p.z, p.speed]; });
const moved = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); ok(moved > 5, `gereden: ${moved.toFixed(1)} m`);
await pg.screenshot({ path: OUT + "/4-rijden2.png" });
const p2 = await pg.evaluate(() => { const p = __akg.world._pl(); return [p.x, p.z]; }); await pg.click("#carPark"); await pg.waitForTimeout(600);
r = await pg.evaluate(() => ({ drive: !!__akg.world._pl().drive, at: __akg.S.car.at.map(v => +v.toFixed(1)) })); ok(!r.drive && Math.hypot(r.at[0] - p2[0], r.at[1] - p2[1]) < 0.8, "geparkeerd op " + r.at.join(", "));
// naar kantoor tijdens het rijden: auto blijft staan
await pg.evaluate(async () => { (await import("./js/ubahn.js")).ubahnTap("car"); document.querySelector('#modal [data-k="drive"]').click(); }); await pg.waitForTimeout(500);
await pg.evaluate(() => { __akg.setMode("office"); __akg.refresh(); }); await pg.waitForTimeout(800);
r = await pg.evaluate(() => !!__akg.world._pl().drive); ok(!r, "naar kantoor: niet meer aan het rijden");
await pg.evaluate(() => { __akg.setMode("district"); __akg.world.setWalking(true); __akg.refresh(); }); await pg.waitForTimeout(1500);
// naar Pankow
const part0 = await pg.evaluate(() => __akg.S.day.part);
await pg.evaluate(async () => { (await import("./js/ubahn.js")).ubahnTap("car"); document.querySelector('#modal [data-k="to:pankow"]').click(); }); await pg.waitForTimeout(600);
card = await pg.evaluate(() => document.querySelector("#modalCard").innerText); ok(/by car to pankow/i.test(card), "rit: " + card.replace(/\s+/g, " ").slice(0, 200));
await pg.evaluate(() => document.querySelector("#modal #nx").click()); await pg.waitForTimeout(2500);
r = await pg.evaluate(() => ({ at: __akg.world.place(), fuel: __akg.S.car.fuel, vis: false })); ok(r.at === "pankow" && r.fuel === 2, `in Pankow, tank ${r.fuel}`);
await pg.screenshot({ path: OUT + "/5-pankow.png" });
await pg.evaluate(async () => { (await import("./js/ubahn.js")).ubahnTap("trip-home"); }); await pg.waitForTimeout(400);
card = await pg.evaluate(() => document.querySelector("#modalCard").innerText); ok(/drive home/.test(card), "terug met de auto");
await pg.evaluate(() => document.querySelector("#modal #nx").click()); await pg.waitForTimeout(1200);
r = await pg.evaluate(() => ({ at: __akg.world.place(), part: __akg.S.day.part, trip: !!__akg.S.trip, car: __akg.S.car.at[0] })); ok(!r.at && !r.trip && r.part !== part0 && r.car === -25.6, `thuis, dagdeel ${part0} → ${r.part}, auto voor de deur`);
// tanken
await pg.evaluate(async () => { (await import("./js/ubahn.js")).ubahnTap("car"); const b = document.querySelector('#modal [data-k="fill"]'); b && b.click(); }); await pg.waitForTimeout(500);
r = await pg.evaluate(() => ({ fuel: __akg.S.car.fuel, half: __akg.S.day.half, t: document.querySelector("#modalCard").innerText.slice(0, 120) })); ok(r.fuel === 4 && r.half, "getankt: " + r.t.replace(/\s+/g, " "));
await pg.evaluate(() => __akg.closeModal());
// 1992: geen auto
r = await pg.evaluate(async () => { const S = __akg.S, t = await import("./js/trabant.js"), was = S.civ; S.civ = true; const n = t.carPts().length; S.civ = was; return n; }); ok(r === 0, "in burgermodus geen auto");
console.log(errs.length ? errs.join("\n") : "TRABI OK, no errors"); await b.close();
