// X2a-test: IM-netwerk. Maakt IM's, controleert de Treff-planning, speelt een Treff (gesprek op de plek + Treffbericht),
// tab Network, gemiste Treff en de save-migratie 3 → 5. Schermafdrukken in $OUT (/tmp/x2a), 390×844.
// CH=2 node tools/bot/net.mjs [pad 0|1|2] [info as|more|out]   — vereist sync.sh + http-server op 8765.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const PATH = +(process.argv[2] || 0), INFO = process.argv[3] || "as", OUT = process.env.OUT || "/tmp/x2a";
const fs = await import("fs"); fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, (r) => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync((process.env.AKT || "/tmp/akt") + "/package/" + m[1]) }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error") errs.push("CONSOLE " + m.text()); });
await pg.addInitScript(CH => { try { sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: CH })); } catch (e) {} }, +(process.env.CH || 2));
await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 60000 });
await pg.waitForTimeout(1500); await pg.evaluate(() => __akg.closeModal());
const ok = (c, m) => { console.log((c ? "OK   " : "FAIL ") + m); if (!c) process.exitCode = 1; };
// drie IM's
const r0 = await pg.evaluate(() => { const S = __akg.S; const c = S.people.filter(p => p.status === "vrij" && !p.family && /^p\d/.test(p.id)).slice(0, 3);
  c.forEach((p, i) => { __akg.makeIM(p); p.need = ["dm", "flat", "silence"][i]; }); return { ims: S.people.filter(p => p.status === "im").map(p => [p.code, p.cat, p.place, p.every]), treffs: S.net.treffs, day: S.day.i, days: S.days.map(d => d.d) }; });
console.log(JSON.stringify(r0));
ok(r0.ims.length >= 3 && r0.ims.every(x => x[1] && x[2]), "IM's hebben cat/place/every");
ok(r0.treffs.length >= 3, `Treffs gepland: ${r0.treffs.length}`);
// tab Network
await pg.evaluate(() => __akg.openDienstbuch("net")); await pg.waitForTimeout(900); await pg.screenshot({ path: `${OUT}/network.png` });
ok(await pg.evaluate(() => document.querySelectorAll(".imcard").length) >= 3, "tab Network toont kaarten");
await pg.evaluate(() => __akg.closeSheet());
// naar de dag van de eerste Treff en die spelen
const tr = await pg.evaluate(() => { const S = __akg.S, t = S.net.treffs.find(x => !x.st); S.day.i = S.days.findIndex(d => d.d === t.d); S.day.part = t.part; S.day.plan = null; S.queue = []; S.track = null; return t; });
const top = await pg.evaluate(() => { __akg.updateCoach(); const g = __akg.guideTop(); return g && g.text.replace(/<[^>]+>/g, ""); });
console.log("strook:", top); ok(/Treff/.test(top || ""), "strook toont de Treff");
await pg.evaluate(() => __akg.guideTop().go());
await pg.waitForFunction(() => document.querySelector("#modal").classList.contains("k-talk"), null, { timeout: 6000 });
await pg.waitForTimeout(900); await pg.screenshot({ path: `${OUT}/treff-${tr.place}.png` });
console.log("scene", await pg.evaluate(() => document.body.dataset.mode), "part", await pg.evaluate(() => __akg.S.day.part));
for (let i = 0; i < 200; i++) {
  await pg.waitForTimeout(90);
  const s = await pg.evaluate(() => ({ talk: document.querySelector("#modal").classList.contains("k-talk"), open: document.querySelector("#modal").classList.contains("open"), opts: [...document.querySelectorAll(".tko")].map(b => b.textContent), h1: (document.querySelector("#modalCard h1") || {}).textContent }));
  if (s.talk && s.opts.length) { const k = Math.min(PATH, s.opts.length - 1); console.log("→", s.opts[k]); await pg.locator(".tko").nth(k).click(); continue; }
  if (s.talk) { await pg.evaluate(() => { const b = document.querySelector("#nx"); if (b && !b.hidden) { b.click(); b.click(); } }); continue; }
  if (s.open && /„/.test(s.h1 || "")) { await pg.screenshot({ path: `${OUT}/treffbericht.png` }); await pg.evaluate(v => { const c = document.querySelector(`[data-f="info"][data-v="${v}"]`); if (c) c.click(); document.querySelector('[data-f="rel"][data-v="rel"]').click(); }, INFO); await pg.waitForTimeout(200); await pg.screenshot({ path: `${OUT}/treffbericht2.png` }); await pg.click("#nx"); await pg.waitForTimeout(400); break; }
}
const r1 = await pg.evaluate(t => { const S = __akg.S, x = S.net.treffs.find(y => y.im === t.im && y.d === t.d && y.part === t.part), im = __akg.P(t.im); return { st: x.st, hist: im.hist, rel: im.rel, risk: im.risk, part: S.day.part, m: S.net.m, gunst: S.gunst }; }, tr);
console.log(JSON.stringify(r1)); ok(r1.st === 1 && r1.hist.some(h => h.k === "held"), "Treff gehouden en in de geschiedenis");
await pg.screenshot({ path: `${OUT}/after.png` });
// gemist: naar de laatste dag, avond → alles wat openstaat en voorbij is, is gemist
const r2 = await pg.evaluate(() => { const S = __akg.S; S.day.i = S.days.length - 1; S.day.part = "night"; S.day.plan = null; __akg.net.netSweep(); return { st: S.net.treffs.map(x => x.st), m: S.net.m, inbox: S.inbox.filter(i => /Treff missed/.test(i.title || i.h || "")).length }; });
console.log(JSON.stringify(r2)); ok(r2.st.every(x => x !== 0 || false) || r2.st.includes(-1), "voorbije Treffs zijn gemist");
// migratie 3 → 5
const r3 = await pg.evaluate(() => { const s = JSON.parse(JSON.stringify(__akg.S)); delete s.net; s.v = 3; s.day.i = 0; s.day.part = "morning"; s.people.forEach(p => { if (p.status === "im") { delete p.cat; delete p.place; delete p.risk; delete p.hist; delete p.every; } }); const m = __akg.migrate(s); return { v: m.v, treffs: m.net.treffs.length, cat: m.people.filter(p => p.status === "im").map(p => p.cat + "/" + p.place + "/" + p.risk) }; });
console.log(JSON.stringify(r3)); ok(r3.v === 5 && r3.treffs >= 3 && r3.cat.every(x => !/undefined/.test(x)), "migratie 3 → 5");
// maand voorbij: maandrapport-regel + nieuwe planning
await pg.evaluate(() => __akg.endTurn()); 
for (let i = 0; i < 30; i++) { await pg.waitForTimeout(150); const h = await pg.evaluate(() => (document.querySelector("#modalCard h1") || {}).textContent || ""); if (/monthly report/i.test(h)) { await pg.screenshot({ path: `${OUT}/monthreport.png` }); console.log("rapport:", await pg.evaluate(() => [...document.querySelectorAll("#modalCard .note")].map(n => n.textContent).join(" | "))); break; } await pg.evaluate(() => { const b = document.querySelector("#modalCard #nx") || document.querySelector("#modalCard .ch"); if (b) b.click(); }); }
console.log(errs.slice(0, 10).join("\n") || "no errors");
await b.close();
