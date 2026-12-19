// X2c-test: risico, controle, ontmaskering, afschakelen. Schermafdrukken in $OUT (/tmp/x2c), 390×844.
// CH=2 node tools/bot/ctl.mjs   — vereist sync.sh + http-server op 8765.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const OUT = process.env.OUT || "/tmp/x2c";
const fs = await import("fs"); fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, (r) => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync("/tmp/akt/package/" + m[1]) }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error") errs.push("CONSOLE " + m.text()); });
await pg.addInitScript(CH => { try { sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: CH })); } catch (e) {} }, +(process.env.CH || 2));
await pg.goto("http://localhost:8765/index.html"); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 60000 });
await pg.waitForTimeout(1500); await pg.evaluate(() => __akg.closeModal());
const ok = (c, m) => { console.log((c ? "OK   " : "FAIL ") + m); if (!c) process.exitCode = 1; };
const ids = await pg.evaluate(() => { const S = __akg.S; S.mk = 5; const c = S.people.filter(p => p.status === "vrij" && !p.family && /^p\d/.test(p.id)).slice(0, 5);
  c.forEach((p, i) => { __akg.makeIM(p); p.need = ["dm", "flat", "silence", "kaffee", "dm"][i]; }); return c.map(p => p.id); });
// 1. controle door Abteilung VIII: onbetrouwbaar, jij zei „reliable“ en dikte aan
const r1 = await pg.evaluate(id => { const S = __akg.S, im = __akg.P(id), g0 = S.gunst; im.honesty = 30; im.lies = 2; im.rel = "rel"; im.inflated = 2; const st = __akg.ctl.checkStart(im, "viii"); __akg.ctl.checkSweep(true); return { st, chk: im.chk, inflated: im.inflated, dg: S.gunst - g0, mk: S.mk, mail: S.inbox[0].title }; }, ids[0]);
console.log(JSON.stringify(r1)); ok(r1.st && r1.chk.res === "unrel" && r1.inflated === 0 && r1.dg < 0, "controle VIII: onbetrouwbaar, eigen woord kost Gunst");
// 2. controle door een tweede IM (dubbelspel)
const r2 = await pg.evaluate(([a, o]) => { const im = __akg.P(a), oo = __akg.P(o); im.doubleAgent = true; oo.honesty = 100; oo.doubleAgent = false; __akg.ctl.checkStart(im, o); __akg.ctl.checkSweep(true); return { chk: im.chk, dubbel: !!im.known.dubbel }; }, [ids[1], ids[2]]);
console.log(JSON.stringify(r2)); ok(r2.chk && r2.chk.res === "double" && r2.dubbel, "controle tweede IM: dubbelspel zichtbaar");
// 3. tab Network: knoppen, plek wisselen, controle-modal, afschakelen via de knop
await pg.evaluate(() => __akg.openDienstbuch("net")); await pg.waitForTimeout(900); await pg.screenshot({ path: `${OUT}/network.png`, fullPage: false });
ok(await pg.evaluate(() => document.querySelectorAll(".imctl").length) >= 5, "Network toont controle-knoppen");
const pl0 = await pg.evaluate(id => __akg.P(id).place, ids[3]); await pg.click(`[data-place="${ids[3]}"]`); await pg.waitForTimeout(300);
const pl1 = await pg.evaluate(id => __akg.P(id).place, ids[3]); ok(pl0 !== pl1, `plek gewisseld ${pl0} → ${pl1}`);
await pg.click(`[data-chk="${ids[3]}"]`); await pg.waitForTimeout(400); await pg.screenshot({ path: `${OUT}/check.png` });
await pg.click(`[data-by="viii"]`); await pg.waitForTimeout(400);
ok(await pg.evaluate(id => (__akg.S.net.chk || []).some(c => c.im === id), ids[3]), "controle onderweg");
await pg.evaluate(() => __akg.openDienstbuch("net")); await pg.waitForTimeout(500);
await pg.click(`[data-off="${ids[4]}"]`); await pg.waitForTimeout(400); await pg.screenshot({ path: `${OUT}/abschluss.png` });
await pg.click('[data-w="exposed"]'); await pg.click("#nx"); await pg.waitForTimeout(400); await pg.screenshot({ path: `${OUT}/abschluss2.png` }); await pg.click("#nx"); await pg.waitForTimeout(300);
const r3 = await pg.evaluate(id => { const p = __akg.P(id); return { st: p.status, end: p.imEnd, ex: p.exIM, open: __akg.S.net.treffs.filter(x => x.im === id && !x.st).length }; }, ids[4]);
console.log(JSON.stringify(r3)); ok(r3.st === "vrij" && r3.end.k === "off" && r3.open === 0, "afgeschakeld, Treffs vervallen");
// 4. risico: waarschuwing (dekon) en de keuze „Lie low“
const r4 = await pg.evaluate(id => { const S = __akg.S, im = __akg.P(id); S.queue = []; im.risk = 66; im.dk = null; im.place = "cafe"; __akg.ctl.riskTick(); const q = S.queue.find(x => x.id === "dekon"); if (!q) return { q: false }; __akg.chooseEvent(q, __akg.ev ? null : null); return { q: true }; }, ids[3]).catch(e => ({ err: e.message }));
const r4b = await pg.evaluate(id => { const S = __akg.S, im = __akg.P(id); let q = S.queue.find(x => x.id === "dekon"); if (!q) { im.risk = 66; im.dk = null; __akg.ctl.riskTick(); q = S.queue.find(x => x.id === "dekon"); } if (!q) return { q: false, risk: im.risk }; __akg.openEvent(q); return { q: true, text: q.ctx.text.slice(0, 60) }; }, ids[3]);
await pg.waitForTimeout(700); await pg.screenshot({ path: `${OUT}/dekon.png` });
console.log(JSON.stringify(r4b)); ok(r4b.q, "waarschuwing Seen in de wachtrij");
const r4c = await pg.evaluate(async id => { const S = __akg.S, im = __akg.P(id); const q = S.queue.find(x => x.id === "dekon"); const ch = [...document.querySelectorAll("#modalCard .ch")]; if (ch[0]) ch[0].click(); await new Promise(r => setTimeout(r, 400)); return { place: im.place, every: im.every, risk: im.risk, left: S.queue.includes(q) }; }, ids[3]);
console.log(JSON.stringify(r4c)); ok(r4c.place === "linde" && r4c.risk < 66, "Lie low: KW, minder risico");
await pg.evaluate(() => __akg.closeModal());
// 5. opbranden bij te hoog risico
const r5 = await pg.evaluate(id => { const S = __akg.S, im = __akg.P(id), g0 = S.gunst; S.queue = []; im.risk = 90; __akg.ctl.riskTick(); const nb = S.people.filter(q => q !== im && q.home === im.home && q.status === "vrij" && !q.family); return { st: im.status, end: im.imEnd && im.imEnd.k, dg: S.gunst - g0, hidden: nb.filter(q => q.hide > S.t).length, nb: nb.length, fate: !!S.fates[id] }; }, ids[3]);
console.log(JSON.stringify(r5)); ok(r5.st === "vrij" && r5.end === "burned" && r5.dg < 0 && r5.fate, "opgebrand: verlies, Gunst omlaag, huis gewaarschuwd");
// 6. Treff: confrontatie (dubbelspel) → overgeven
async function treff(id, pick) {
  await pg.waitForFunction(() => !(__akg.world.acting && __akg.world.acting()), null, { timeout: 9000 });   // controleronde: een stempel die nog valt houdt het scherm bezet
  await pg.evaluate(id => { const S = __akg.S; __akg.closeModal(); __akg.closeSheet(); let t = S.net.treffs.find(x => x.im === id && !x.st); if (!t) { const im = __akg.P(id); S.net.treffs.push(t = { im: id, d: S.days[S.day.i].d, part: "evening", place: im.place, st: 0 }); } S.day.i = S.days.findIndex(d => d.d === t.d); S.day.part = t.part; S.day.plan = null; S.queue = []; __akg.net.treffGo(t); }, id);
  await pg.waitForFunction(() => document.querySelector("#modal").classList.contains("k-talk"), null, { timeout: 8000 });
  let shot = 0;
  for (let i = 0; i < 250; i++) {
    await pg.waitForTimeout(80);
    const s = await pg.evaluate(() => ({ talk: document.querySelector("#modal").classList.contains("k-talk"), open: document.querySelector("#modal").classList.contains("open"), opts: [...document.querySelectorAll(".tko")].map(b => b.textContent), h1: (document.querySelector("#modalCard h1") || {}).textContent }));
    if (s.talk && s.opts.length) { let k = s.opts.findIndex(t => pick.some(re => re.test(t))); if (k < 0) k = 0; if (!shot++) await pg.screenshot({ path: `${OUT}/treff-${id}.png` }); console.log("→", s.opts[k]); await pg.locator(".tko").nth(k).click(); continue; }
    if (s.talk) { await pg.evaluate(() => { const b = document.querySelector("#nx"); if (b && !b.hidden) b.click(); }); continue; }
    if (s.open) { await pg.screenshot({ path: `${OUT}/treff-${id}-end.png` }); console.log("modal:", s.h1); return s.h1; }
  }
}
const h6 = await treff(ids[1], [/We know who else/, /two men/]);
const r6 = await pg.evaluate(id => ({ st: __akg.P(id).status, end: __akg.P(id).imEnd }), ids[1]);
console.log(JSON.stringify(r6)); ok(r6.st === "gevangen" && r6.end.k === "handed", "confrontatie → overgegeven aan HA II");
await pg.evaluate(() => __akg.closeModal());
// 7. Treff: laatste ontmoeting → Abschlussbericht
const h7 = await treff(ids[2], [/^Ask for the details/, /last meeting/]);
ok(/Ending the cooperation/.test(h7 || ""), "Treff → Abschlussbericht");
await pg.click("#nx"); await pg.waitForTimeout(300); await pg.click("#nx"); await pg.waitForTimeout(300);
const r7 = await pg.evaluate(id => ({ st: __akg.P(id).status, end: __akg.P(id).imEnd }), ids[2]);
console.log(JSON.stringify(r7)); ok(r7.st === "vrij" && r7.end.k === "off", "afgeschakeld op de Treff");
// 8. Network: oud-IM's
await pg.evaluate(() => __akg.openDienstbuch("net")); await pg.waitForTimeout(700); await pg.screenshot({ path: `${OUT}/network-after.png`, fullPage: true });
ok(/Former informers/i.test(await pg.evaluate(() => document.body.innerText)), "lijst oud-IM's");
// 9. nieuwe maand met netMonth (riskTick + checkSweep) zonder fouten
await pg.evaluate(() => { __akg.closeSheet(); __akg.net.netMonth(); });
console.log(errs.slice(0, 10).join("\n") || "no errors");
if (errs.length) process.exitCode = 1;
await b.close();
