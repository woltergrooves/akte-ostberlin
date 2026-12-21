// W1a-test: bewoners met dagritme (residents.js). Routes van deur naar deur (botsen ze niet met gebouwen?), opmerken, gewoonte,
// te voet volgen in 3D (automatische piloot), bank en raam. node tools/bot/res.mjs   (sync.sh + http-server op 8765)
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const fs = await import("fs"), OUT = process.env.OUT || "/tmp/w1a", AKT = process.env.AKT || "/tmp/akt"; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(AKT + "/package/" + m[1]) }); });
const errs = []; let bad = 0; const ok = (c, t) => { console.log(`${c ? "ok " : "BAD"} ${t}`); if (!c) bad++; };
for (const ch of (process.env.CH || "1,2,3").split(",").map(Number)) {
  const pg = await ctx.newPage(); pg.on("pageerror", e => errs.push(`PAGEERR ${ch} ` + e.message)); pg.on("console", m => { if (m.type() === "error") errs.push(`CONSOLE ${ch} ` + m.text()); });
  await pg.addInitScript(c => { sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: c })); sessionStorage.setItem("akte-ops-force", "1"); }, ch);
  await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(1500);
  const clear = () => pg.evaluate(() => { for (let k = 0; k < 20; k++) { __akg.closeModal(); __akg.closeSheet(); } }); await clear();
  await pg.evaluate(() => { __akg.setMode("district"); }); await pg.waitForTimeout(1200); await clear();
  // 1. tochten per dagdeel, en lopen ze door muren?
  const r1 = await pg.evaluate(async () => {
    const rs = await import("./js/residents.js"), st = await import("./js/state.js"), S = st.S, o = st.world.opsCtx(), out = [];
    for (const free of [false, true]) for (const part of ["morning", "day", "evening", "night"]) {
      const i = S.days.findIndex(d => d.free === free); if (i < 0) continue; S.day.i = i; S.day.part = part; S.day.over = false;
      const L = rs.walkersNow(); let hit = [], order = L.slice().sort((a, b) => a.trip.delay - b.trip.delay).slice(0, 3).map(x => x.p.fn);
      L.forEach(({ p, trip }) => { const T = trip.pts; for (let k = 1; k < T.length - 2; k++) { const a = T[k], c = T[k + 1], n = Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / 0.5); for (let j = 0; j <= n; j++) { const x = a[0] + (c[0] - a[0]) * j / n, z = a[1] + (c[1] - a[1]) * j / n; if (Math.abs(x) > 45) continue; const q = o.pushOut(x, z), d = Math.hypot(q[0] - x, q[1] - z); if (d > 0.9) { hit.push(`${p.id}:${trip.from}>${trip.to}@${x.toFixed(1)},${z.toFixed(1)}`); break; } } } });
      const w = free && part !== "evening" && part !== "night" ? L.filter(x => x.trip.to === x.p.work && x.p.work !== "kerk" && x.p.work !== "cafe").length : 0;
      out.push({ free, part, n: L.length, hit: [...new Set(hit)], order, w, ex: L.slice(0, 3).map(x => `${x.p.fn} ${x.trip.from}>${x.trip.to}`) });
    } return out; });
  r1.forEach(r => { console.log(`   ch${ch} ${r.free ? "free" : "work"} ${r.part}: ${r.n} trips · first ${r.order} · ${r.ex.join(", ")}`); ok(!r.hit.length, `ch${ch} ${r.part} no walls ${r.hit.slice(0, 4).join(" ")}`); if (r.w) ok(false, `${r.w} at work on a free day`); });
  // 2. ochtend van een werkdag: iemand loopt echt, en binnen 13 m van zijn deur merk je het op; tweede dag = gewoonte
  const r2 = await pg.evaluate(async () => {
    const st = await import("./js/state.js"), ui = await import("./js/ui.js"), S = st.S, rs = await import("./js/residents.js");
    const work = S.days.map((d, i) => d.free ? -1 : i).filter(i => i >= 0); window.__work = work; S.day.i = work[0]; S.day.part = "morning"; S.watch = {}; ui.refresh();
    const i = ui.walkMap.findIndex(w => w && w.trip && w.trip.to === "kliniek") >= 0 ? ui.walkMap.findIndex(w => w && w.trip && w.trip.to === "kliniek") : ui.walkMap.findIndex(w => w && w.trip);
    window.__i = i; const w = ui.walkMap[i]; rs.onDoor(i); const a = JSON.stringify(S.watch[w.pid]); S.day.i = work[1] ?? work[0]; if (work[1] == null) S.watch[w.pid].morning.days = ["x"]; ui.assignWalkers(); const j = ui.walkMap.findIndex(x => x && x.pid === w.pid); rs.onDoor(j);
    return { n: ui.walkMap.filter(x => x && x.trip).length, a, b: JSON.stringify(S.watch[w.pid]), rows: rs.watchRows(st.P(w.pid)), toast: document.querySelector("#toast")?.textContent }; });
  console.log("  ", JSON.stringify(r2)); ok(/"sure":true/.test(r2.b) && /habit/.test(r2.rows), `ch${ch} habit after two days`);
  // 3. een wandelaar in beeld: speler op 5 m, tocht half gelopen
  await pg.evaluate(async () => { const st = await import("./js/state.js"), ui = await import("./js/ui.js"); ui.assignWalkers(); const L = ui.walkMap.map(w => w && w.trip ? { ...w, trip: { ...w.trip, delay: 0.1 } } : w); st.world.setWalkers(L); });
  await pg.waitForTimeout(9000);
  const r3 = await pg.evaluate(async () => { const st = await import("./js/state.js"), ui = await import("./js/ui.js"), rs = await import("./js/residents.js"), o = st.world.opsCtx(), PL = o.PL; let c = [];
    ui.walkMap.forEach((w, i) => { if (!w || !w.trip) return; const q = rs.restOf(i); if (q) c.push([q.len, i]); }); c.sort((a, b) => a[0] - b[0]); const [len, i] = c.find(x => x[0] > 25) || c[c.length - 1] || []; if (i == null) return { c: 0 }; window.__i = i; const p = o.walkers[i].position; PL.x = p.x + 3; PL.z = p.z + 1.5; PL.yaw = Math.PI / 2; PL.speed = 0; return { c: c.length, len, i, vis: o.walkers.filter(w => w.visible).length }; });
  console.log("  ", JSON.stringify(r3)); ok(r3.c > 0, `ch${ch} walkers under way: ${r3.c}`);
  await pg.waitForTimeout(2500); await pg.screenshot({ path: `${OUT}/ch${ch}-street.png` });
  const card = await pg.evaluate(async () => { const w = await import("./js/wijk.js"); w.walkerCard(window.__i); return document.querySelector("#modalCard").innerText.slice(0, 500); }); console.log("   CARD:", card.replace(/\n+/g, " | ")); await pg.screenshot({ path: `${OUT}/ch${ch}-card.png` });
  // 4. te voet volgen
  const foot = await pg.$("#foot:not([disabled])"); ok(!!foot, `ch${ch} follow on foot offered`);
  if (foot) { const before = await pg.evaluate(() => [__akg.S.day.i, __akg.S.day.part, __akg.S.mk].join()); await pg.evaluate(() => document.querySelector("#foot").click()); await pg.waitForTimeout(2500); await pg.screenshot({ path: `${OUT}/ch${ch}-follow.png` }); await pg.evaluate(k => __akg.ops && __akg.ops.cheat("auto", k), 5);
    let h = null, st; for (let s = 0; s < 120 && !h; s++) { await pg.waitForTimeout(1000); const r = await pg.evaluate(() => ({ h: document.querySelector("#modal").classList.contains("open") ? document.querySelector("#modalCard").innerText : null, st: __akg.ops && __akg.ops.state() })); h = r.h; st = r.st || st; }
    ok(!!h, `ch${ch} follow ends: ${(h || JSON.stringify(st)).replace(/\n+/g, " | ").slice(0, 420)}`); console.log("   time:", before, "→", await pg.evaluate(() => [__akg.S.day.i, __akg.S.day.part, __akg.S.mk].join())); await pg.screenshot({ path: `${OUT}/ch${ch}-end.png` }); await clear(); }
  // 5. bank en raam
  const r5 = await pg.evaluate(async () => { const st = await import("./js/state.js"), ui = await import("./js/ui.js"), rs = await import("./js/residents.js"), S = st.S; st.world.setMarks([]); let k = 0; const t = await import("./js/turn.js"); for (const i of window.__work) { S.day.i = i; S.day.part = "day"; const w = t.envFor().weather; if (w !== "rain" && w !== "snow") { k = 1; break; } } S.quests.vol1 && (S.quests.vol1.done = true); Object.keys(S.quests).filter(x => /^vol/.test(x)).forEach(x => S.quests[x].done = true); S.volTip = null; ui.refresh(); const PL = st.world.opsCtx().PL; PL.x = -19.6; PL.z = -0.4; PL.rot = Math.PI / 2; PL.yaw = -Math.PI / 2; PL.pitch = 0.15; return { dry: k }; });
  await pg.waitForTimeout(2500); await pg.screenshot({ path: `${OUT}/ch${ch}-bench.png` });
  const tip = await pg.evaluate(async () => { const rs = await import("./js/residents.js"); rs.castCard("vol"); const a = document.querySelector("#modalCard").innerText; __akg.closeModal(); rs.castCard("vol"); const b = document.querySelector("#modalCard").innerText; __akg.closeModal(); rs.castCard("pohl"); const c = document.querySelector("#modalCard").innerText; return [a, b, c].map(x => x.replace(/\n+/g, " | ")); }); console.log("  ", JSON.stringify(r5), "\n   BENCH:", tip[0], "\n   AGAIN:", tip[1], "\n   POHL:", tip[2]); await clear();
  await pg.evaluate(async () => { const st = await import("./js/state.js"), PL = st.world.opsCtx().PL; PL.x = -29.2; PL.z = 4.2; PL.rot = Math.PI; PL.yaw = 0.35; PL.pitch = -0.1; }); await pg.waitForTimeout(2500); await pg.screenshot({ path: `${OUT}/ch${ch}-pohl.png` }); console.log("   act:", await pg.evaluate(() => document.querySelector("#act").textContent));
  await pg.close();
}
console.log(errs.join("\n") || "no errors"); console.log(bad ? `${bad} BAD` : "RES OK"); await b.close();
