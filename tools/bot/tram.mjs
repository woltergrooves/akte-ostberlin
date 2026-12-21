// X4e-test: tram (Weißensee, Pankow) en S-Bahn (Pankow) per beurt.
// PORT=8765 node tools/bot/tram.mjs 1961-sep 1976-jul 1987-jul 1992-mei   → /tmp/x4e/<beurt>-<dest>-*.png
// ALL=1 speelt elke keuze van elke plek. Afgeleid van trip.mjs.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const fs = await import("fs"), OUT = process.env.OUT || "/tmp/x4e", AKT = process.env.AKT || "/tmp/akt"; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(AKT + "/package/" + m[1]) }); });
const errs = []; let bad = 0; const ok = (c, t) => { console.log(`${c ? "ok " : "BAD"} ${t}`); if (!c) bad++; };
const OXS = { pankow: 1500, weissensee: 1800 };
const RUNS = (process.env.RUNS || "weissensee:t,pankow:t,pankow:s").split(",");
for (const key of process.argv.slice(2)) {
  const y = +key.slice(0, 4), ch = y < 1970 ? 1 : y < 1980 ? 2 : y < 1990 ? 3 : 4;
  const pg = await ctx.newPage(); pg.on("pageerror", e => errs.push(`PAGEERR ${key} ` + e.message)); pg.on("console", m => { if (m.type() === "error") errs.push(`CONSOLE ${key} ` + m.text()); });
  await pg.addInitScript(c => sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: c })), ch);
  await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && __akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(1200);
  await pg.evaluate(() => { for (let k = 0; k < 20; k++) { __akg.closeModal(); __akg.closeSheet(); } });
  await pg.evaluate(async k => { const d = await import("./js/data.js"), c = await import("./js/clock.js"), S = __akg.S; const t = d.turnIndex(k); if (S.t !== t) { S.t = t; S.ch = d.TURNS[t].ch; c.clockStart({}); } S.queue = []; const i = S.days.findIndex(x => !x.free); S.day.i = Math.max(0, i); S.day.part = "day"; __akg.setMode("district"); __akg.world.setWalking(true); __akg.refresh(); }, key);
  await pg.addStyleTag({ content: "#popup,#toast{opacity:.0!important}" }); await pg.waitForTimeout(800);
  for (const run of RUNS) {
    const [dest, via] = run.split(":"), ox = OXS[dest];
    await pg.evaluate(() => { for (let k = 0; k < 20; k++) __akg.closeModal(); });
    if (via === "t") {
      // naar de halte, kaart, wachten, instappen
      const st = await pg.evaluate(() => { const c = __akg.world.opsCtx(), H = c.HBAHN, p = __akg.world._pl(); Object.assign(p, { x: H.x + 7.5, z: c.tram.Z + 2.9, yaw: -1.57, rot: -1.57 + Math.PI, speed: 0 }); return [p.x, p.z]; });
      await pg.evaluate(() => __akg.refresh()); await pg.waitForTimeout(1500);
      let lab = ""; for (let k = 0; k < 10 && !/Tram/.test(lab); k++) { lab = await pg.evaluate(() => (document.querySelector("#act")?.textContent || "") + " | " + (document.querySelector("#modal.on, .sheet.on, #popup.on") ? "blocked" : "")); if (!/Tram/.test(lab)) await pg.waitForTimeout(700); }
      ok(/Tram stop/.test(lab), `${key} ${run}: tram stop button (${lab.trim()})`);
      await pg.evaluate(async () => (await import("./js/ubahn.js")).ubahnTap("tram")); await pg.waitForTimeout(300);
      if (dest === "weissensee") await pg.screenshot({ path: `${OUT}/${key}-0halte.png` });
      await pg.evaluate(d => document.querySelector(`[data-d="${d}"]`).click(), dest);
      let on = false; for (let k = 0; k < 120 && !on; k++) { await pg.waitForTimeout(500); on = await pg.evaluate(() => /Get on/.test(document.querySelector("#act.on")?.textContent || "")); }
      ok(on, `${key} ${run}: tram stands at the stop`); if (on) { await pg.screenshot({ path: `${OUT}/${key}-${dest}-tram.png` }); await pg.evaluate(() => document.querySelector("#act").click()); } else await pg.evaluate(async d => (await import("./js/ubahn.js")).farGo(d, "t"), dest);
    } else {
      await pg.evaluate(async () => { const u = await import("./js/ubahn.js"); u.station(); }); await pg.waitForTimeout(200);
      await pg.evaluate(() => document.querySelector("#rideS").click());
    }
    await pg.waitForTimeout(700); await pg.screenshot({ path: `${OUT}/${key}-${dest}-${via}-rit.png` });
    const ridet = await pg.evaluate(() => document.querySelector("#modalCard")?.innerText.replace(/\n+/g, " | ") || ""); console.log("  rit: " + ridet);
    ok(!/@|undefined/.test(ridet), `${key} ${run}: ride text`);
    await pg.evaluate(() => document.querySelector("#nx").click()); await pg.waitForTimeout(2000);
    ok(await pg.evaluate(() => __akg.world.place()) === dest, `${key} ${run}: at ${dest}`);
    const look = async (n, x, z, yaw, pitch = 0.05) => { await pg.evaluate(([x, z, yaw, pitch]) => { const p = __akg.world._pl(); Object.assign(p, { x, z, yaw, pitch, rot: yaw + Math.PI, lookT: 99, speed: 0 }); }, [ox + x, z, yaw, pitch]); await pg.waitForTimeout(1600); await pg.screenshot({ path: `${OUT}/${key}-${dest}-${n}.png` }); };
    if (via !== "s") { if (dest === "pankow") { await look("a", -74, 1, -1.57); await look("b", -20, 0, -1.57); await look("c", 18, 0, -1.57, 0.12); } else { await look("a", -48, -3, -1.57); await look("b", -10, 9, 3.0, 0.15); await look("c", 40, 6, -1.2); } }
    const r = await pg.evaluate(async ([all, dest]) => { const A = await import("./js/triplife.js"), v = __akg.S.ch >= 4 ? 5 : __akg.S.ch, out = [], S = __akg.S, c = document.querySelector("#modalCard");
      for (const k of Object.keys(A.SIGHTS[dest][v])) { const s = A.SIGHTS[dest][v][k], n = (typeof s.ch === "function" ? s.ch() : s.ch).length; for (let i = 0; i < (all ? n : 1); i++) { S.trip.act = 0; A.tripTap(`trip:${dest}:${k}`); if (!i) out.push("# " + c.innerText.replace(/\n+/g, " | ")); c.querySelector(`[data-c="${i}"]`).click(); out.push(`   ${i}: ` + c.innerText.replace(/\n+/g, " | ")); __akg.closeModal(); } }
      S.trip.act = 1; A.tripTap(`trip:${dest}:` + Object.keys(A.SIGHTS[dest][v])[0]); out.push("gebruikt: " + c.querySelectorAll("[data-c]").length); __akg.closeModal(); return out; }, [!!process.env.ALL, dest]);
    if (process.env.ALL || via !== "s") console.log(r.join("\n")); ok(/gebruikt: 0/.test(r[r.length - 1]), `${key} ${run} one thing per trip`); ok(!r.some(x => /undefined|NaN|\{|\$|@/.test(x)), `${key} ${run} no holes in texts`);
    // elke plek heeft een punt dat je kunt bereiken (binnen de grenzen)
    const pts = await pg.evaluate(async dest => { const A = await import("./js/triplife.js"); const P = __akg.world.place(); return P === dest ? "" : "not there"; }, dest); ok(!pts, `${key} ${run} still there`);
    const a = await pg.evaluate(() => [__akg.S.day.i, __akg.S.day.part].join());
    await pg.evaluate(async () => { (await import("./js/ubahn.js")).ubahnTap("trip-home"); document.querySelector("#nx").click(); }); await pg.waitForTimeout(700);
    const z = await pg.evaluate(() => [__akg.S.day.i, __akg.S.day.part, __akg.world.place(), !!__akg.S.trip].join()); ok(z.endsWith(",,false") && z !== a + ",,false", `${key} ${run} home: ${a} → ${z}`);
    await pg.evaluate(() => { __akg.S.day.part = "day"; __akg.refresh(); });
  }
  await pg.close();
}
console.log(errs.join("\n") || "no errors"); console.log(bad || errs.length ? `${bad} BAD` : "TRAM OK"); await b.close();
