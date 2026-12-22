// Spoor C · plekken met een eigen karakter (19 dec): per beurt en per plek de vaste figuur (reg), de cast (cam) en
// bewoners uit de wijk (far). PORT=8765 node tools/bot/plekken.mjs 1961-sep 1976-jul 1985-mrt 1989-mei 1992-mei
// Schermafdrukken in /tmp/plek. Afgeleid van trip.mjs.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const fs = await import("fs"), OUT = process.env.OUT || "/tmp/plek", AKT = process.env.AKT || "/tmp/akt"; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(AKT + "/package/" + m[1]) }); });
const errs = []; let bad = 0; const ok = (c, t) => { console.log(`${c ? "ok " : "BAD"} ${t}`); if (!c) bad++; };
const OXS = { fhain: 900, bornholm: 1200, pankow: 0, weissensee: 0 };
for (const key of process.argv.slice(2)) {
  const y = +key.slice(0, 4), ch = y < 1970 ? 1 : y < 1980 ? 2 : y < 1990 ? 3 : 4;
  const pg = await ctx.newPage(); pg.on("pageerror", e => errs.push(`PAGEERR ${key} ` + e.message)); pg.on("console", m => { if (m.type() === "error") errs.push(`CONSOLE ${key} ` + m.text()); });
  await pg.addInitScript(c => sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: c })), ch);
  await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && __akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(1200);
  await pg.evaluate(() => { for (let k = 0; k < 20; k++) { __akg.closeModal(); __akg.closeSheet(); } });
  await pg.evaluate(async k => { const d = await import("./js/data.js"), c = await import("./js/clock.js"), S = __akg.S; const t = d.turnIndex(k); if (S.t !== t) { S.t = t; S.ch = d.TURNS[t].ch; c.clockStart({}); } S.queue = []; const i = S.days.findIndex(x => !x.free); S.day.i = Math.max(0, i); S.day.part = "day"; __akg.setMode("district"); __akg.world.setWalking(true); __akg.refresh(); }, key);
  await pg.addStyleTag({ content: "#popup,#toast{opacity:.0!important}" }); await pg.waitForTimeout(600);
  for (const dest of ["fhain", "bornholm", "pankow", "weissensee"]) {
    await pg.evaluate(() => { for (let k = 0; k < 20; k++) __akg.closeModal(); });
    // bewoners ‘ver van huis’: forceer er één voor deze plek
    await pg.evaluate(async ([dest]) => { const R = await import("./js/residents.js"); window.__pa = window.__pa || R.placeAt; }, [dest]);
    await pg.evaluate(async d => { const u = await import("./js/ubahn.js"); u.farGo(d, d === "pankow" || d === "weissensee" ? "t" : "u"); }, dest); await pg.waitForTimeout(500);
    await pg.evaluate(() => document.querySelector("#nx").click()); await pg.waitForTimeout(1800);
    ok(await pg.evaluate(() => __akg.world.place()) === dest, `${key} at ${dest}`);
    const pts = await pg.evaluate(async d => { const T = await import("./js/regulars.js"); return T.regPts(d, 0).map(p => p.id); }, dest);
    console.log(key, dest, JSON.stringify(pts));
    ok(pts.some(i => i.startsWith("reg:")), `${key} ${dest} regular is there`);
    // camera op de vaste figuur
    const at = await pg.evaluate(async d => (await import("./js/regulars.js")).REGS[d].at, dest);
    const OX = { fhain: 900, bornholm: 1200 }[dest] ?? (await pg.evaluate(async d => { const m = await import(d === "pankow" ? "./js/pankow.js" : "./js/weissensee.js"); return m.PX ?? m.WX; }, dest));
    await pg.evaluate(([x, z]) => { const p = __akg.world._pl(); Object.assign(p, { x: x - 5, z: z - 1.2, yaw: -1.57, pitch: 0.05, rot: -1.57 + Math.PI, lookT: 99, speed: 0 }); }, [OX + at[0], at[1]]);
    await pg.waitForTimeout(900); await pg.screenshot({ path: `${OUT}/${key}-${dest}-reg.png` });
    for (const id of pts) {
      const r = await pg.evaluate(async id => { const T = await import("./js/triplife.js"), S = __akg.S, c = document.querySelector("#modalCard"); S.trip.act = 0; T.tripTap(id); const txt = c.innerText.replace(/\n+/g, " | "); const b = c.querySelector("[data-c],#hi,#w"); if (b) b.click(); await new Promise(r => setTimeout(r, 200)); const out = c.innerText.replace(/\n+/g, " | "); for (let k = 0; k < 5; k++) __akg.closeModal(); return [txt, out]; }, id);
      console.log("#", id, "|", r[0].slice(0, 260)); console.log("  →", r[1].slice(0, 260));
      ok(!r.some(x => /undefined|NaN|\$\{|\{P\}|\{his\}/.test(x)), `${key} ${id} no holes`);
    }
    // tweede keer: de vaste figuur onthoudt
    const m = await pg.evaluate(async d => { const T = await import("./js/triplife.js"), S = __akg.S, c = document.querySelector("#modalCard"); S.trip.act = 0; T.tripTap("reg:" + d); const t = c.innerText; __akg.closeModal(); return t; }, dest);
    ok(/remember|knows you/.test(m), `${key} ${dest} regular remembers`);
    await pg.evaluate(async () => { (await import("./js/ubahn.js")).ubahnTap("trip-home"); document.querySelector("#nx").click(); }); await pg.waitForTimeout(700);
    await pg.evaluate(() => { __akg.S.day.part = "day"; __akg.S.trip = null; __akg.refresh(); });
  }
  await pg.close();
}
console.log(errs.join("\n") || "no errors"); console.log(bad || errs.length ? `${bad} BAD` : "PLEKKEN OK"); await b.close();
