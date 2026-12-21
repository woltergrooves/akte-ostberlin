// W1b-test: straatgebeurtenissen (streetlife.js) en de loopgrens. node tools/bot/street.mjs  (sync.sh + http-server op 8765)
// CH=1,2,3  IDS=delivery,coal,…  OUT=map  ·  per gebeurtenis: schermafdruk, kaartje, alle keuzes, het klusje in 3D (automatische piloot)
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const fs = await import("fs"), OUT = process.env.OUT || "/tmp/w1b", AKT = process.env.AKT || "/tmp/akt"; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(AKT + "/package/" + m[1]) }); });
const errs = []; let bad = 0; const ok = (c, t) => { console.log(`${c ? "ok " : "BAD"} ${t}`); if (!c) bad++; };
const VIEW = { delivery: [11.2, -4.6, 0.15], moving: [0.6, -4.6, 0.2], car: [-11.9, 3.6, 0.75], subbotnik: [-27.2, -13.0, 0.1], coal: [-26.2, 5.6, 0.15], pioneers: [-19.0, 4.4, Math.PI], flags: [-21.5, 5.6, 0.3], jury: [-26.5, 5.6, 0.3] };
for (const ch of (process.env.CH || "1,2,3").split(",").map(Number)) {
  const pg = await ctx.newPage(); pg.on("pageerror", e => errs.push(`PAGEERR ${ch} ` + e.message)); pg.on("console", m => { if (m.type() === "error") errs.push(`CONSOLE ${ch} ` + m.text()); });
  await pg.addInitScript(c => { sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: c })); sessionStorage.setItem("akte-ops-force", "1"); }, ch);
  await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(1500);
  const clear = () => pg.evaluate(() => { for (let k = 0; k < 20; k++) { __akg.closeModal(); __akg.closeSheet(); } }); await clear();
  await pg.evaluate(() => __akg.setMode("district")); await pg.waitForTimeout(1000); await clear();
  // 1. het rooster over alle beurten van deze Akte
  const plan = await pg.evaluate(async c => { const D = await import("./js/data.js"), sl = await import("./js/streetlife.js"), S = __akg.S, t0 = S.t, d0 = S.days, y0 = { ...S.day }, out = [];
    D.TURNS.forEach((T, t) => { if (T.ch !== c || T.late) return; S.t = t; S.days = __akg.clock.monthDays(S, {}); S.day = { i: 0, part: "morning" }; S.str = null; sl.buildStreet(); out.push(`${T.key}: ${Object.entries(S.str.list).sort().map(([d, x]) => `${d.slice(8)} ${x.id}${x.v}`).join(", ")}`); });
    S.t = t0; S.days = d0; S.day = y0; S.str = null; S.strN = {}; return out; }, ch);
  console.log(`   ch${ch} ` + plan.join("\n        ")); ok(plan.every(x => / \d\d /.test(x)), `ch${ch} every month has something`);
  const ids = (process.env.IDS || "delivery,moving,car,subbotnik,coal,pioneers,flags,jury").split(",");
  const set = (id, v) => pg.evaluate(async ([id, v]) => { const sl = await import("./js/streetlife.js"), ui = await import("./js/ui.js"), S = __akg.S; S.day.over = false; S.day.i = 0; S.day.part = "day"; const c = S.people.filter(p => p.status === "vrij" && !p.family && !p.secretIM && p.id !== "pohl");
    S.str = { t: S.t, list: { [S.days[0].d]: { id, v, who: c[v % c.length].id } }, done: {}, skip: {} }; ui.refresh(); const x = sl.streetNow(); return x && { label: x.label, at: x.at }; }, [id, v]);
  for (const id of ids) {
    const x = await set(id, 0); ok(!!x, `ch${ch} ${id} on the street`); if (!x) continue;
    await pg.evaluate(async ([v, at]) => { const st = await import("./js/state.js"), PL = st.world.opsCtx().PL; st.world.setMarks([]); PL.x = at[0] + 0.2; PL.z = at[1] + 0.2; PL.yaw = v[2]; PL.rot = v[2] + Math.PI; PL.pitch = 0.22; PL.speed = 0; }, [VIEW[id], x.at]);
    await pg.waitForTimeout(2200); const act = await pg.evaluate(() => [document.querySelector("#act").textContent, document.querySelector("#act").classList.contains("on")]); ok(act[1] && act[0] === x.label, `ch${ch} ${id} act: ${act[0]}`);
    await pg.screenshot({ path: `${OUT}/ch${ch}-${id}.png` });
    for (let v = 0; v < 3; v++) for (let k = 0; k < 4; k++) {
      if (v && k) continue; await set(id, v); await pg.evaluate(() => { const r = document.querySelector("#act"); return import("./js/streetlife.js").then(s => s.streetCard()); });
      const t = await pg.evaluate(() => document.querySelector("#modalCard").innerText.replace(/\n+/g, " | ")); if (!k) console.log(`   CARD v${v}:`, t); if (v || k === 0 && process.env.SHOTCARD) { if (!v) await pg.screenshot({ path: `${OUT}/ch${ch}-${id}-card.png` }); if (v) { await clear(); continue; } }
      const n = await pg.evaluate(() => document.querySelectorAll("#modalCard [data-c]").length); if (k >= n) { await clear(); continue; }
      await pg.evaluate(i => document.querySelector(`#modalCard [data-c="${i}"]`).click(), k); await pg.waitForTimeout(400);
      if (await pg.evaluate(() => document.body.classList.contains("ops"))) {
        await pg.waitForTimeout(1800); await pg.screenshot({ path: `${OUT}/ch${ch}-${id}-work.png` }); await pg.evaluate(() => __akg.ops.cheat("auto", 4)); let st, done = false;
        for (let s = 0; s < 90 && !done; s++) { await pg.waitForTimeout(700); const r = await pg.evaluate(() => ({ o: document.body.classList.contains("ops"), st: __akg.ops.state() })); st = r.st || st; done = !r.o; if (s === 6) await pg.screenshot({ path: `${OUT}/ch${ch}-${id}-work2.png` }); }
        ok(done, `ch${ch} ${id} chore ends ${JSON.stringify(st)}`); await pg.waitForTimeout(500);
      }
      const r = await pg.evaluate(() => [document.querySelector("#modal").classList.contains("open") ? document.querySelector("#modalCard").innerText.replace(/\n+/g, " | ") : null, __akg.S.day.part, JSON.stringify(__akg.S.str.done), (__akg.S.house || {}).pts]); ok(!!r[0] && !/undefined|\{[A-Za-z]\}|NaN/.test(r[0]), `  → ${r.join(" · ")}`); await clear();
    }
  }
  // 2. het bordje naast de deur
  await pg.evaluate(async () => { const ui = await import("./js/ui.js"), st = await import("./js/state.js"), S = __akg.S; S.house = { pts: 3, won: { [S.ch]: true } }; S.str = { t: S.t, list: {}, done: {}, skip: {} }; ui.refresh(); const PL = st.world.opsCtx().PL; PL.x = -27.8; PL.z = 2.75; PL.yaw = 0.1; PL.rot = Math.PI; PL.pitch = 0.05; }); await pg.waitForTimeout(1800); await pg.screenshot({ path: `${OUT}/ch${ch}-plate.png` });
  // 3. loopgrens: naar Konnopke en het Colosseum lopen, en tot de rand
  const edge = await pg.evaluate(async () => { const st = await import("./js/state.js"), o = st.world.opsCtx(), out = {}; for (const [n, x, z] of [["konnopke side", -41.5, -11.67], ["kino", -40.9, -9.3], ["under viaduct", -42.75, -5], ["west pavement", -44.6, -5], ["dynamo", -45.1, 12.45], ["stairs foot", -42.75, -8.7]]) { const q = o.pushOut(x, z); out[n] = +Math.hypot(q[0] - x, q[1] - z).toFixed(2); } return out; }); console.log("   EDGE", JSON.stringify(edge)); ok(Object.values(edge).every(d => d < 0.5), `ch${ch} Schönhauser Allee reachable`);
  for (const [n, x, z, y] of [["konnopke", -41.7, -11.2, 1.2], ["stairs", -42.0, -5.2, 0.15], ["west", -44.9, 3.0, -1.2]]) { await pg.evaluate(async ([x, z, y]) => { const st = await import("./js/state.js"), PL = st.world.opsCtx().PL; PL.x = x; PL.z = z; PL.yaw = y; PL.rot = y + Math.PI; PL.pitch = 0.1; }, [x, z, y]); await pg.waitForTimeout(1800); await pg.screenshot({ path: `${OUT}/ch${ch}-edge-${n}.png` }); if (n === "konnopke") console.log("   act:", await pg.evaluate(() => document.querySelector("#act").textContent)); }
  // 4. het dagplan wijst ernaar
  const row = await pg.evaluate(async () => { const S = __akg.S, sl = await import("./js/streetlife.js"); S.str = { t: S.t, list: { [S.days[0].d]: { id: "car", v: 0, who: S.people[3].id } }, done: {}, skip: {} }; S.day.part = "day"; S.queue = []; S.days[0].q = []; S.track = null; S.day.plan = { d: S.days[0].d, items: [{ part: "day", k: "beat" }] }; const g = __akg.guideTop(); if (!g || !/bonnet/.test(g.text)) return null; const r = sl.streetRow(); return r && r.t + " · " + r.s; }); ok(!!row, `ch${ch} plan row: ${row}`);
  await pg.close();
}
console.log(errs.join("\n") || "no errors"); console.log(bad ? `${bad} BAD` : "STREET OK"); await b.close();
