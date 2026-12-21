// W1c-test: losse eindjes (loose.js). Per eindje: tocht zonder muren, twee keer opvallen, Dienstbuch, plan, plek, kaartje,
// alle drie de uitkomsten, de regel een maand later. node tools/bot/loose.mjs  (sync.sh + http-server op 8765)  CH=1,2,3  IDS=lamp61,…
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const fs = await import("fs"), OUT = process.env.OUT || "/tmp/w1c", AKT = process.env.AKT || "/tmp/akt"; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(AKT + "/package/" + m[1]) }); });
const errs = []; let bad = 0; const ok = (c, t) => { console.log(`${c ? "ok " : "BAD"} ${t}`); if (!c) bad++; };
const junk = /undefined|\{\w+\}|NaN|\[object/;
for (const ch of (process.env.CH || "1,2,3").split(",").map(Number)) {
  const pg = await ctx.newPage(); pg.on("pageerror", e => errs.push(`PAGEERR ${ch} ` + e.message)); pg.on("console", m => { if (m.type() === "error") errs.push(`CONSOLE ${ch} ` + m.text()); });
  await pg.addInitScript(c => { sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: c })); sessionStorage.setItem("akte-ops-force", "1"); }, ch);
  await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(1500);
  const clear = () => pg.evaluate(() => { for (let k = 0; k < 20; k++) { __akg.closeModal(); __akg.closeSheet(); } }); await clear();
  await pg.evaluate(() => __akg.setMode("district")); await pg.waitForTimeout(1000); await clear();
  const ids = await pg.evaluate(async c => { const l = await import("./js/loose.js"); return Object.keys(l.LOOSE).filter(k => l.LOOSE[k].ch === c); }, ch);
  // 0. vindt elk eindje in de meeste saves iemand? (mensen per zaad opnieuw gemaakt)
  const fit = await pg.evaluate(async ids => { const D = await import("./js/data.js"), L = (await import("./js/loose.js")).LOOSE, o = {}; for (const id of ids) { let n = 0; for (let s = 1; s <= 60; s++) { const P = D.generatePeople(s * 7919).filter(p => /^p\d/.test(p.id)), c = P.filter(L[id].ok); n += L[id].n === 1 ? !!c.length : ids && c.some(a => c.some(q => q !== a && L[id].pair(a, q))); } o[id] = n; } return o; }, ids);
  console.log("   cast found in 60 saves:", JSON.stringify(fit)); ok(Object.values(fit).every(n => n >= 50), `ch${ch} cast`);
  for (const id of ids.filter(x => !process.env.IDS || process.env.IDS.split(",").includes(x))) {
    for (let end = 0; end < 3; end++) {
      const r = await pg.evaluate(async ([id, first]) => {
        const D = await import("./js/data.js"), L = await import("./js/loose.js"), rs = await import("./js/residents.js"), ui = await import("./js/ui.js"), st = await import("./js/state.js"), S = st.S, E = L.LOOSE[id], o = st.world.opsCtx();
        S.t = D.turnIndex(E.from); S.days = __akg.clock.monthDays(S, {}); if (E.tod !== "dusk" && S.days.filter(d => !d.free).length < 2) S.days.forEach(d => d.free = false); S.day = { i: 0, part: "morning" }; S.queue = []; S.loose = {}; S.watch = {}; S.str = { t: S.t, list: {}, done: {}, skip: {} }; S.inbox = []; L.looseMonth(); const x = S.loose[id]; if (!x) return { none: 1 };
        const work = S.days.map((d, i) => d.free && E.tod !== "dusk" ? -1 : i).filter(i => i >= 0), part = { morning: "morning", day: "day", dusk: "evening" }[E.tod]; window.__work = work; S.day.i = work[0]; S.day.part = part; const pohl = L.loosePohl(); ui.refresh(); ui.assignWalkers();
        const W = ui.walkMap.map((w, i) => [w, i]).filter(([w]) => w && x.who.includes(w.pid)), hit = [];
        W.forEach(([w]) => { const T = w.trip.pts; for (let k = 1; k < T.length - 2; k++) { const a = T[k], c = T[k + 1], n = Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / 0.5); for (let j = 0; j <= n; j++) { const X = a[0] + (c[0] - a[0]) * j / n, Z = a[1] + (c[1] - a[1]) * j / n, q = o.pushOut(X, Z); if (Math.hypot(q[0] - X, q[1] - Z) > 0.9) { hit.push(`${w.trip.from}>${w.trip.to}@${X.toFixed(1)},${Z.toFixed(1)}`); break; } } } });
        const i = W[0] && W[0][1]; if (i == null) return { nowalk: 1 }; rs.onDoor(i); const t1 = document.querySelector("#toast").innerText, s1 = x.s; rs.onDoor(i); const same = x.s;
        S.day.i = work[1]; S.day.part = part; ui.refresh(); ui.assignWalkers(); const j = ui.walkMap.findIndex(w => w && w.pid === x.who[0]); rs.onDoor(j); const t2 = document.querySelector("#modalCard").innerText;
        return { who: x.who.map(q => st.P(q).name + " " + st.P(q).home), n: W.length, hit, s1, same, s2: x.s, t1, t2, pohl, trip: W.map(([w]) => `${w.trip.from}>${w.trip.to} ${w.trip.delay}`) }; }, [id, end === 0]);
      if (r.none || r.nowalk) { ok(false, `${id} no cast/walker ${JSON.stringify(r)}`); break; }
      if (!end) { console.log("  ", id, JSON.stringify(r.who), r.trip.join(" "), "\n   1:", r.t1, "\n   2:", r.t2.replace(/\n+/g, " | "), "\n   POHL:", r.pohl); ok(!r.hit.length, `${id} no walls ${r.hit}`); ok(r.s1 === 1 && r.same === 1 && r.s2 === 2 && !junk.test(r.t1 + r.t2 + r.pohl), `${id} noticed twice, not on the same day`); }
      await clear();
      const at = await pg.evaluate(async id => { const L = await import("./js/loose.js"), S = __akg.S, ui = await import("./js/ui.js"), st = await import("./js/state.js"); S.day.part = { morning: "morning", day: "day", dusk: "evening" }[L.LOOSE[id].tod]; S.track = null; ui.refresh(); st.world.setMarks([]); S.day.plan = { d: S.days[S.day.i].d, items: [{ part: S.day.part, k: "beat" }] }; const g = L.looseRow(S.day.part); __akg.openDienstbuch("auftrag"); const h = document.querySelector("#sheetBody .dbbody").innerText; const c = [...document.querySelectorAll("[data-loose]")].length; return { row: g && g.t + " · " + g.s, h: h.slice(h.indexOf("LOOSE") < 0 ? h.indexOf("Loose") : h.indexOf("LOOSE"), 600 + h.length), c }; }, id);
      if (!end) { ok(at.row && at.c === 1 && !junk.test(at.h), `${id} plan + Dienstbuch: ${at.row}`); await pg.screenshot({ path: `${OUT}/${id}-db.png` }); }
      await pg.evaluate(id => document.querySelector(`[data-loose="${id}"]`).click(), id); await pg.waitForTimeout(500);
      const act = await pg.evaluate(async id => { const L = (await import("./js/loose.js")).LOOSE[id], st = await import("./js/state.js"), PL = st.world.opsCtx().PL; PL.x = L.at[0] + 0.3; PL.z = L.at[1] + 0.3; PL.yaw = 0; PL.speed = 0; return 1; }, id); await pg.waitForTimeout(end ? 700 : 2500);
      if (!end) { const a = await pg.evaluate(() => document.querySelector("#act").textContent), q = await pg.evaluate(async id => { const L = (await import("./js/loose.js")).LOOSE[id], o = (await import("./js/state.js")).world.opsCtx(), p = o.pushOut(L.at[0], L.at[1]); return Math.hypot(p[0] - L.at[0], p[1] - L.at[1]); }, id); await pg.screenshot({ path: `${OUT}/${id}-street.png` }); ok(a && q < 0.9, `${id} act: ${a} (${q.toFixed(2)})`); }
      await pg.evaluate(() => import("./js/residents.js").then(r => r.castCard("loose"))); const card = await pg.evaluate(() => document.querySelector("#modalCard").innerText); ok(!junk.test(card) && await pg.$("#lgo"), `${id} card`); if (!end) await pg.screenshot({ path: `${OUT}/${id}-card.png` });
      const before = await pg.evaluate(() => [__akg.S.day.i, __akg.S.day.part].join()); await pg.evaluate(() => document.querySelector("#lgo").click()); await pg.waitForTimeout(1500);
      const txt = []; let shot = 0, opt = 0;
      for (let k = 0; k < 80; k++) {
        const s = await pg.evaluate(() => { const m = document.querySelector("#modal"), c = document.querySelector("#modalCard"); return { talk: m.classList.contains("k-talk"), open: m.classList.contains("open"), who: c.querySelector(".tkwho")?.textContent, t: c.querySelector(".tkline")?.textContent, o: [...c.querySelectorAll(".tko")].map(x => x.innerText.replace(/\n/g, " ")) }; });
        if (!s.talk) break; if (s.o.length) { const last = s.o.length === 3, pick = last ? end : end % s.o.length; txt.push(`[${s.o.join(" / ")}] → ${pick}`); if (!shot++ && !end) await pg.screenshot({ path: `${OUT}/${id}-talk.png` }); await pg.evaluate(i => document.querySelectorAll(".tko")[i].click(), pick); opt++; }
        else { txt.push(`${s.who}: ${s.t}`); await pg.evaluate(() => { const n = document.querySelector("#nx"); n.click(); }); await pg.waitForTimeout(30); const still = await pg.evaluate(() => document.querySelector("#modal").classList.contains("k-talk") && !document.querySelectorAll(".tko").length && document.querySelector(".tkline").textContent); if (still === s.t) await pg.evaluate(() => document.querySelector("#nx").click()); }
        await pg.waitForTimeout(60);
      }
      const res = await pg.evaluate(() => [document.querySelector("#modalCard").innerText.replace(/\n+/g, " | "), __akg.S.day.i, __akg.S.day.part]); if (end === 0 || process.env.ALL) console.log("     " + txt.join("\n     ")); const x = await pg.evaluate(id => __akg.S.loose[id], id);
      ok(x.s === 3 && x.end && !junk.test(res[0] + txt.join()) && before !== res.slice(1).join(), `${id} → ${x.end}: ${res[0]}`); await clear();
      const after = await pg.evaluate(async id => { const L = await import("./js/loose.js"), S = __akg.S, E = L.LOOSE[id]; S.t++; L.looseMonth(); const a = S.inbox.find(i => i.title === E.title), S0 = L.looseLines(E.ch + 1).find(Boolean); S.t--; return { a: a && a.text, later: S0 && S0.join(": "), cont: !!L.looseAt(__akg.P(S.loose[id].who[0]), E.tod), on: E.on.includes(S.loose[id].end) }; }, id);
      ok(after.a && !junk.test(after.a + (after.later || "")) && after.cont === after.on, `   after: ${after.a} ‖ ${after.later || "–"} ‖ goes on: ${after.cont}`); await pg.evaluate(() => __akg.setMode("district")); await pg.waitForTimeout(300);
    }
  }
  await pg.close();
}
console.log([...new Set(errs)].join("\n") || "no errors"); console.log(bad ? `${bad} BAD` : "LOOSE OK"); await b.close();
