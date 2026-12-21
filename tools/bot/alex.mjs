// X4-test: U-Bahn (treinen, perron, rit, afrekenen) en de Alexanderplatz per beurt. PORT=8765 node tools/bot/alex.mjs 1961-sep 1962-aug 1976-jun 1989-nov4 1992-mei
// → /tmp/x4/<beurt>-*.png. ALL=1 speelt elke keuze van elke plek. Afgeleid van wall.mjs.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const fs = await import("fs"), OUT = process.env.OUT || "/tmp/x4", AKT = process.env.AKT || "/tmp/akt"; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(AKT + "/package/" + m[1]) }); });
const errs = []; let bad = 0; const ok = (c, t) => { console.log(`${c ? "ok " : "BAD"} ${t}`); if (!c) bad++; };
for (const key of process.argv.slice(2)) {
  const ch = { 1: +key.slice(0, 4) < 1970 ? 1 : +key.slice(0, 4) < 1980 ? 2 : +key.slice(0, 4) < 1990 ? 3 : 4 }[1];
  const pg = await ctx.newPage(); pg.on("pageerror", e => errs.push(`PAGEERR ${key} ` + e.message)); pg.on("console", m => { if (m.type() === "error") errs.push(`CONSOLE ${key} ` + m.text()); });
  await pg.addInitScript(c => sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: c })), ch);
  await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && __akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(1200);
  const clear = () => pg.evaluate(() => { for (let k = 0; k < 20; k++) { __akg.closeModal(); __akg.closeSheet(); } });
  await clear(); await pg.evaluate(async k => { const d = await import("./js/data.js"), c = await import("./js/clock.js"), S = __akg.S; const t = d.turnIndex(k); if (S.t !== t) { S.t = t; S.ch = d.TURNS[t].ch; c.clockStart({}); } S.queue = []; S.people.filter(p => !p.family && !p.secretIM).slice(0, 3).forEach(p => { p.work = "alex"; p.day.morning = p.day.day = "street"; }); const i = S.days.findIndex(x => !x.free); S.day.i = Math.max(0, i); S.day.part = "day"; __akg.setMode("district"); __akg.world.setWalking(true); __akg.refresh(); }, key);
  await pg.addStyleTag({ content: "#popup,#toast{opacity:.0!important}" }); await pg.waitForTimeout(800);
  // 1. station en perron
  await pg.evaluate(async () => { const u = await import("./js/ubahn.js"); u.station(); }); await pg.screenshot({ path: `${OUT}/${key}-1kaart.png` });
  await pg.evaluate(() => document.querySelector("#ride").click()); ok(await pg.evaluate(() => __akg.world.place()) === "perron", `${key} platform`);
  let on = false; for (let k = 0; k < 200 && !on; k++) { await pg.waitForTimeout(500); if (k === 14) await pg.screenshot({ path: `${OUT}/${key}-2perron.png` }); on = await pg.evaluate(() => /Get on/.test(document.querySelector("#act.on")?.textContent || "")); }
  ok(on, `${key} train stands, "Get on"`); await pg.screenshot({ path: `${OUT}/${key}-3trein.png` });
  if (on) await pg.evaluate(() => document.querySelector("#act").click()); await pg.waitForTimeout(900); await pg.screenshot({ path: `${OUT}/${key}-4rit.png` });
  if (!on) { await pg.evaluate(async () => { const u = await import("./js/ubahn.js"); u.arrive(); }); } else await pg.evaluate(() => document.querySelector("#nx").click());
  await pg.waitForTimeout(1500); ok(await pg.evaluate(() => __akg.world.place()) === "alex", `${key} at Alexanderplatz`);
  const look = async (n, x, z, yaw, pitch = 0.05) => { await pg.evaluate(([x, z, yaw, pitch]) => { const p = __akg.world._pl(); Object.assign(p, { x: 600 + x, z, yaw, pitch, rot: yaw + Math.PI, lookT: 99, speed: 0 }); }, [x, z, yaw, pitch]); await pg.waitForTimeout(1600); await pg.screenshot({ path: `${OUT}/${key}-${n}.png` }); };
  await look("5n", 2, 9, 0); await look("6w", 6, 2, 1.4); await look("7o", -2, 2, -1.5); await look("8z", 0, -6, Math.PI);
  // 2. alle punten: kaartje openen, en bij ALL elke keuze
  const r = await pg.evaluate(async all => { const A = await import("./js/alexlife.js"), v = { 1: 1, 2: 2, 3: 3, 4: 5 }[__akg.S.ch], V = (await import("./js/state.js")).turn().key === "1989-nov4" ? 4 : v, out = [], S = __akg.S, c = document.querySelector("#modalCard");
    for (const k of Object.keys(A.SIGHTS[V])) { const n = A.SIGHTS[V][k].ch.length; for (let i = 0; i < (all ? n : 1); i++) { S.trip.act = 0; A.alexTap("alex:" + k); if (!i) out.push("# " + c.innerText.replace(/\n+/g, " | ")); c.querySelector(`[data-c="${i}"]`).click(); out.push(`   ${i}: ` + c.innerText.replace(/\n+/g, " | ")); __akg.closeModal(); } }
    A.alexFolk().forEach(({ p }, j) => { S.trip.act = 0; A.alexTap("alex-p:" + p.id); out.push("@ " + c.innerText.replace(/\n+/g, " | ")); const q = c.querySelector(j % 2 ? "#h" : "#w"); if (q) q.click(); out.push("   " + c.innerText.replace(/\n+/g, " | ")); __akg.closeModal(); });
    S.trip.act = 1; A.alexTap("alex:" + Object.keys(A.SIGHTS[V])[0]); out.push("gebruikt: " + c.querySelectorAll("[data-c]").length); __akg.closeModal(); return out; }, !!process.env.ALL);
  console.log(r.join("\n")); ok(/gebruikt: 0/.test(r[r.length - 1]), `${key} one thing per trip`); ok(!r.some(x => /undefined|NaN|\{/.test(x)), `${key} no holes in texts`);
  const pts = await pg.evaluate(async () => { const o = __akg.world.opsCtx(), PL = o.PL, res = []; for (const [x, z] of [[0, 9], [-18, 0], [18, 8], [0, -9]]) { const q = o.pushOut(600 + x, z); res.push(Math.hypot(q[0] - 600 - x, q[1] - z).toFixed(2)); } return res; }); console.log("   vrij:", pts.join(" "));
  // 3. naar huis: kost precies één dagdeel
  const a = await pg.evaluate(() => [__akg.S.day.i, __akg.S.day.part].join()); await pg.evaluate(async () => { (await import("./js/ubahn.js")).ubahnTap("alex-home"); document.querySelector("#nx").click(); }); await pg.waitForTimeout(700);
  const z = await pg.evaluate(() => [__akg.S.day.i, __akg.S.day.part, __akg.world.place(), !!__akg.S.trip, Math.round(__akg.world._pl().x)].join()); ok(z.endsWith(",false,-43") && z.split(",")[1] === "evening", `${key} home: ${a} → ${z}`);
  // 4. avond op het plein, en dan via „Office“ weg: ook afgerekend
  if (key !== "1989-nov4") { await pg.evaluate(async () => { (await import("./js/ubahn.js")).arrive(); __akg.world.setSky({ tod: "dusk", weather: "clear" }); }); await look("9avond", 3, 10, 0.3); await pg.evaluate(() => __akg.setMode("office")); await pg.waitForTimeout(800); const q = await pg.evaluate(() => [__akg.S.day.i, __akg.S.day.part, __akg.world.place(), !!__akg.S.trip, __akg.world.getMode()].join()); ok(/morning|day/.test(q) && q.includes("false,office"), `${key} office: ${q}`); }
  await pg.close();
}
console.log(errs.join("\n") || "no errors"); console.log(bad || errs.length ? `${bad} BAD` : "ALEX OK"); await b.close();
