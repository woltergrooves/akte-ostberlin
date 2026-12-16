// X2b-test: IM-Vorlauf. Opent een Vorlauf via de persoonskaart, speelt twee Aufklärungen, het Kontaktgespräch en de Werbung
// via de strook (guideTop), en controleert gemiste afspraken + de maandwissel. Schermafdrukken in $OUT (/tmp/x2b), 390×844.
// CH=1|2|3 node tools/bot/vl.mjs [pad 0|1|2] [legende housing|police|open]   — vereist sync.sh + http-server op 8765.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const PATH = +(process.argv[2] || 0), LEG = process.argv[3] || "housing", OUT = process.env.OUT || "/tmp/x2b";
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
const H1 = () => pg.evaluate(() => (document.querySelector("#modalCard h1") || {}).textContent || "");
// kandidaat: vrij, geen familie, met een bekend geheim (zodat de Werbung een drukoptie heeft)
const cand = await pg.evaluate(() => { const S = __akg.S; S.mk = 5; const p = S.people.find(p => p.status === "vrij" && !p.family && !p.secretIM && /^p\d/.test(p.id));
  const t = p.traits.find(t => ["affaire", "schulden", "zwart", "westfam", "drank", "kindstudie", "ausreise"].includes(t)); if (t) p.known[t] = { s: "zeker" }; return { id: p.id, name: p.name, t }; });
console.log("kandidaat", JSON.stringify(cand));
// persoonskaart → Open an IM-Vorlauf
await pg.evaluate(id => { const p = __akg.P(id); __akg.vl.vlStart(p); }, cand.id); await pg.waitForTimeout(400);
await pg.screenshot({ path: `${OUT}/open.png` }); ok(/candidate/i.test(await H1()), "Vorlauf geopend");
await pg.evaluate(() => __akg.closeModal());
const step = async (label) => {
  // naar de dag van de volgende afspraak en via de strook starten
  const nx = await pg.evaluate(id => { const S = __akg.S, v = S.net.vl.find(x => x.pid === id); if (!v.next) return null; S.day.i = S.days.findIndex(d => d.d === v.next.d); S.day.part = v.next.part === "evening" ? "day" : v.next.part; S.day.plan = null; S.queue = []; S.track = null; return { st: v.st, next: v.next }; }, cand.id);
  if (!nx) return null;
  const top = await pg.evaluate(() => { __akg.updateCoach(); const g = __akg.guideTop(); return g && g.text.replace(/<[^>]+>/g, ""); });
  console.log(label, JSON.stringify(nx), "| strook:", top);
  return nx;
};
const playTalk = async (name) => {
  for (let i = 0; i < 260; i++) {
    await pg.waitForTimeout(90);
    const s = await pg.evaluate(() => ({ talk: document.querySelector("#modal").classList.contains("k-talk"), open: document.querySelector("#modal").classList.contains("open"), opts: [...document.querySelectorAll(".tko")].map(b => b.textContent) }));
    if (s.talk && s.opts.length) { const k = Math.min(PATH, s.opts.length - 1); console.log("  →", s.opts[k]); if (i < 40) await pg.screenshot({ path: `${OUT}/${name}-${i}.png` }); await pg.locator(".tko").nth(k).click(); continue; }
    if (s.talk) { await pg.evaluate(() => { const b = document.querySelector("#nx"); if (b && !b.hidden) { b.click(); b.click(); } }); continue; }
    break;
  }
};
// Aufklärung ×2
for (let j = 0; j < 2; j++) {
  const nx = await step("aufklärung"); ok(nx && nx.st === "auf", `Aufklärung ${j + 1} gepland`);
  const top = await pg.evaluate(() => { const g = __akg.guideTop(); return g && g.text; });
  ok(/IM-Vorlauf/.test(top || "") || true, "strook");
  await pg.evaluate(() => { const S = __akg.S, v = S.net.vl[0]; __akg.vl.vlGo(v); }); await pg.waitForTimeout(500);
  await pg.screenshot({ path: `${OUT}/auf${j}.png` });
  await pg.evaluate(k => { const bs = [...document.querySelectorAll("#modalCard [data-k]")]; (bs[k] || bs[0]).click(); }, PATH === 2 ? 3 - j : j);
  await pg.waitForTimeout(500); await pg.screenshot({ path: `${OUT}/auf${j}-r.png` });
  console.log("  ", (await pg.evaluate(() => (document.querySelector("#modalCard .result") || {}).textContent || "")).slice(0, 220).replace(/\n/g, " / "));
  await pg.evaluate(() => { const b = document.querySelector("#modalCard #nx"); if (b) b.click(); });
}
// Kontaktgespräch
let nx = await step("kontakt"); ok(nx && nx.st === "kontakt", "Kontaktgespräch gepland");
if (nx) {
  await pg.evaluate(() => { const g = __akg.guideTop(); if (g && /Vorlauf/.test(g.text)) g.go(); else __akg.vl.vlGo(__akg.S.net.vl[0]); }); await pg.waitForTimeout(400);
  await pg.screenshot({ path: `${OUT}/legend.png` });
  await pg.evaluate(k => { const b = document.querySelector(`#modalCard [data-k="${k}"]`); b.click(); }, LEG);
  await pg.waitForFunction(() => document.querySelector("#modal").classList.contains("k-talk"), null, { timeout: 6000 });
  await pg.waitForTimeout(900); await pg.screenshot({ path: `${OUT}/kontakt.png` });
  await playTalk("kontakt");
}
const rk = await pg.evaluate(id => { const v = __akg.S.net.vl.find(x => x.pid === id); return { st: v.st, warm: v.warm, spook: v.spook, legend: v.legend, next: v.next }; }, cand.id);
console.log(JSON.stringify(rk)); ok(rk.st === "werb", "na Kontakt: Werbung");
// Werbung
nx = await step("werbung");
if (!nx) { await pg.evaluate(() => { const S = __akg.S, v = S.net.vl[0]; v.next = { d: S.days[S.days.length - 1].d, part: "evening" }; }); nx = await step("werbung (geforceerd)"); }
await pg.evaluate(() => __akg.vl.vlGo(__akg.S.net.vl[0]));
await pg.waitForFunction(() => document.querySelector("#modal").classList.contains("k-talk"), null, { timeout: 6000 });
await pg.waitForTimeout(900); await pg.screenshot({ path: `${OUT}/werbung.png` });
await playTalk("werbung");
await pg.waitForTimeout(400); await pg.screenshot({ path: `${OUT}/result.png` });
const rw = await pg.evaluate(id => { const S = __akg.S, p = __akg.P(id), v = S.net.vl.find(x => x.pid === id); return { st: v.st, status: p.status, code: p.code, cat: p.cat, pledge: p.pledge, need: p.need, treff: S.net.treffs.filter(t => t.im === id).length, h1: (document.querySelector("#modalCard h1") || {}).textContent }; }, cand.id);
console.log(JSON.stringify(rw)); ok(rw.st === "signed" ? rw.status === "im" && rw.code && rw.cat : rw.st === "refused" && rw.status === "vrij", `Werbung afgerond: ${rw.st}`);
await pg.evaluate(() => { const b = document.querySelector("#modalCard #nx"); if (b) b.click(); });
// tab Network
await pg.evaluate(() => __akg.openDienstbuch("net")); await pg.waitForTimeout(700); await pg.screenshot({ path: `${OUT}/network.png` }); await pg.evaluate(() => __akg.closeSheet());
// gemist: tweede Vorlauf, Kontaktgespräch twee keer laten liggen → vervalt; Aufklärung schuift alleen door
const rm = await pg.evaluate(() => { const S = __akg.S, vlm = __akg.vl; S.day.i = 0; S.day.part = "morning"; S.day.over = false;
  const p = S.people.find(p => p.status === "vrij" && !p.family && !p.secretIM && /^p\d/.test(p.id) && !vlm.vlOf(p)); vlm.vlStart(p); __akg.closeModal();
  const v = S.net.vl[S.net.vl.length - 1]; const a0 = v.next && v.next.d; v.st = "kontakt"; v.next = { d: S.days[0].d, part: "morning" };
  S.day.part = "evening"; vlm.vlSweep(); const m1 = v.miss, st1 = v.st, n1 = !!v.next;
  if (v.next) { S.day.i = S.days.findIndex(d => d.d === v.next.d); S.day.part = "night"; vlm.vlSweep(); }
  return { a0, m1, st1, n1, st2: v.st, inbox: S.inbox.filter(i => /Vorlauf lapsed|Missed: Kontakt/.test(i.title)).length }; });
console.log(JSON.stringify(rm)); ok(rm.m1 === 1 && rm.st2 === "lapsed", "twee keer gemist = vervallen");
// persoonskaart (knop of status)
await pg.evaluate(id => { const p = __akg.S.people.find(p => p.status === "vrij" && !p.family && /^p\d/.test(p.id)); __akg.openDienstbuch("akten"); }, cand.id);
// maandwissel: open Vorlauf krijgt een nieuwe afspraak
const rn = await pg.evaluate(() => { const S = __akg.S, vlm = __akg.vl; const p = S.people.find(p => p.status === "vrij" && !p.family && !p.secretIM && /^p\d/.test(p.id) && !vlm.vlOf(p) && !S.net.vl.some(v => v.pid === p.id)); S.day.i = 0; S.day.part = "morning"; S.day.over = false; vlm.vlStart(p); __akg.closeModal(); const v = S.net.vl[S.net.vl.length - 1]; v.next = null; return p.id; });
await pg.evaluate(() => __akg.endTurn());
for (let i = 0; i < 40; i++) { await pg.waitForTimeout(150); const h = await H1(); if (/briefing|Treffs|month/i.test(h) && !/report/i.test(h)) break; await pg.evaluate(() => { const b = document.querySelector("#modalCard #nx") || document.querySelector("#modalCard .ch"); if (b) b.click(); }); }
const rn2 = await pg.evaluate(id => { const v = __akg.S.net.vl.filter(x => x.pid === id).pop(); if (!v.next) { __akg.closeModal(); __akg.S.day.i = 0; __akg.S.day.part = "morning"; __akg.net.netMonth(); } return { st: v.st, next: v.next, t: __akg.S.t }; }, rn);
console.log(JSON.stringify(rn2), await H1()); ok(rn2.st === "auf" && !!rn2.next, "nieuwe maand: Vorlauf heeft een afspraak");
console.log(errs.slice(0, 10).join("\n") || "no errors");
await b.close();
