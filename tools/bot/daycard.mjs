// Dagovergang: End the day, een sprong naar een afspraak, en een overgang die wacht op een open kaartje. PORT= AKT= node tools/bot/daycard.mjs → /tmp/daycard
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const fs = await import("fs"), OUT = "/tmp/daycard", AKT = process.env.AKT || "/tmp/akt"; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(AKT + "/package/" + m[1]) }); });
const pg = await ctx.newPage(), errs = []; pg.on("pageerror", e => errs.push(e.message));
await pg.addInitScript(() => { if (!sessionStorage.getItem("akte-fresh")) sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 1 })); });
await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && __akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(1500);
await pg.evaluate(() => { __akg.closeModal(); __akg.closeSheet(); __akg.S.queue.length = 0; });
const st = () => pg.evaluate(() => { const e = document.querySelector("#daycard"); return { on: !!e && e.classList.contains("on"), t: e ? e.innerText.replace(/\n+/g, " | ") : "", i: __akg.S.day.i, part: __akg.S.day.part, modal: document.querySelector("#modal").classList.contains("open") }; });
// 1 · End the day
await pg.evaluate(async () => { (await import("./js/clock.js")).endDay(); }); await pg.waitForTimeout(300); await pg.evaluate(() => document.querySelector("#modal #home").click());
await pg.waitForTimeout(350); console.log("end day", JSON.stringify(await st())); await pg.screenshot({ path: OUT + "/1-start.png" }); await pg.waitForTimeout(250); await pg.screenshot({ path: OUT + "/2-scheur.png" }); await pg.waitForTimeout(900); await pg.screenshot({ path: OUT + "/3-nieuw.png" });
await pg.waitForTimeout(2600); console.log("daarna", JSON.stringify(await st())); await pg.screenshot({ path: OUT + "/4-spel.png" });
// 2 · sprong naar de afspraak van 16 augustus
await pg.evaluate(async () => { const c = await import("./js/clock.js"), q = await import("./js/quest.js"); __akg.S.day.i = 0; c.questJump(q.qDef("t1b")); }); await pg.waitForTimeout(400); console.log("sprong", JSON.stringify(await st())); await pg.evaluate(() => document.querySelector("#daycard").click()); await pg.waitForTimeout(600); console.log("getikt", JSON.stringify(await st()));
// 3 · de avond loopt om terwijl er een kaartje open staat
await pg.evaluate(async () => { const c = await import("./js/clock.js"), u = await import("./js/ui.js"); u.modal("<p>Result</p>", () => {}); __akg.S.day.part = "evening"; c.spendTime(1); }); await pg.waitForTimeout(500); console.log("kaartje open", JSON.stringify(await st()));
await pg.evaluate(() => __akg.closeModal()); await pg.waitForTimeout(400); console.log("kaartje dicht", JSON.stringify(await st()));
console.log(errs.join("\n") || "no errors"); await b.close();
