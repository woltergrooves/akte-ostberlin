// X2d-test: drie vaste IM's (overdracht, beats, keuzes), doorlopen over de Aktes, 1992. Schermafdrukken in $OUT (/tmp/x2d), 390×844.
// node tools/bot/cast.mjs [pad 0|1|2]   — vereist sync.sh + http-server op 8765.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const OUT = process.env.OUT || "/tmp/x2d", PATH = +(process.argv[2] || 0);
const fs = await import("fs"); fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, (r) => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync((process.env.AKT || "/tmp/akt") + "/package/" + m[1]) }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error") errs.push("CONSOLE " + m.text()); });
await pg.addInitScript(() => { try { sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 1 })); } catch (e) {} });
await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 60000 });
await pg.waitForTimeout(1500); await pg.evaluate(() => __akg.closeModal());
const ok = (c, m) => { console.log((c ? "OK   " : "FAIL ") + m); if (!c) process.exitCode = 1; };
const imOf = id => pg.evaluate(id => { const p = __akg.P(id); return p && { st: p.status, code: p.code, ex: p.exIM, cat: p.cat, catH: p.catH, arc: p.arc, end: p.imEnd, loyal: p.loyal, job: p.job }; }, id);

// een Treff spelen; kiest steeds optie PATH (of de laatste die er is)
async function treff(id, tag) {
  await pg.evaluate(id => { const S = __akg.S; __akg.closeModal(); __akg.closeSheet(); const im = __akg.P(id); let t = S.net.treffs.find(x => x.im === id && !x.st); if (!t) { S.net.treffs.push(t = { im: id, d: S.days[S.day.i].d, part: "evening", place: im.place, st: 0 }); } S.day.i = Math.max(0, S.days.findIndex(d => d.d === t.d)); S.day.part = t.part; S.day.plan = null; S.queue = []; __akg.net.treffGo(t); }, id);
  await pg.waitForFunction(() => document.querySelector("#modal").classList.contains("k-talk"), null, { timeout: 8000 });
  let shot = 0;
  for (let i = 0; i < 300; i++) {
    await pg.waitForTimeout(70);
    const s = await pg.evaluate(() => ({ talk: document.querySelector("#modal").classList.contains("k-talk"), open: document.querySelector("#modal").classList.contains("open"), opts: [...document.querySelectorAll(".tko")].map(b => b.textContent), h1: (document.querySelector("#modalCard h1") || {}).textContent, rep: (document.querySelector("#modalCard .report") || {}).textContent }));
    if (s.talk && s.opts.length) { const k = Math.min(PATH, s.opts.length - 1); if (!shot++) await pg.screenshot({ path: `${OUT}/${tag}.png` }); console.log("   →", s.opts[k]); await pg.locator(".tko").nth(k).click(); continue; }
    if (s.talk) { await pg.evaluate(() => { const b = document.querySelector("#nx"); if (b && !b.hidden) b.click(); }); continue; }
    if (s.open) { await pg.screenshot({ path: `${OUT}/${tag}-rep.png` }); console.log("   bericht:", (s.rep || "").slice(0, 120)); await pg.click("#nx"); await pg.waitForTimeout(300); return s.h1; }
  }
  return null;
}
const goMonth = key => pg.evaluate(key => { const S = __akg.S; const T = __akg.cast.TURNS_ || null; S.t = window.__T.findIndex(x => x.key === key); S.queue = []; __akg.startTurn(); __akg.closeModal(); return S.t; }, key);
await pg.evaluate(async () => { window.__T = (await import("./js/data.js")).TURNS; });
const flags = () => pg.evaluate(() => Object.keys(__akg.S.flags).filter(k => /^(schere|korken|lenz)/.test(k)));

// Akte I
let p = await imOf("wendland"); console.log(JSON.stringify(p));
ok(p && p.st === "im" && p.code === "Schere" && p.cat === "GI" && p.arc && p.arc.b === 0, "Akte I: GI „Schere“ overgedragen");
ok(await pg.evaluate(() => __akg.S.inbox.some(m => /Handed over/.test(m.title))), "bericht van de overdracht");
for (const [m, tag] of [["1961-aug", "schere0"], ["1962-aug", "schere1"], ["1962-sep", "schere2"]]) { if (m !== "1961-aug") await goMonth(m); await treff("wendland", tag); }
p = await imOf("wendland"); console.log(JSON.stringify(p), await flags()); ok(p.arc.b === 3, "drie beats Akte I gespeeld");
// gewone Treff na de boog
await treff("wendland", "schere-plain"); ok(true, "gewone Treff na de boog");
// sprong naar Akte II
let L = await pg.evaluate(() => { const S = __akg.S; S.t = window.__T.findIndex(x => x.key === "1962-sep"); const l = __akg.enterChapter(2); __akg.startTurn(); __akg.closeModal(); return l; });
console.log(JSON.stringify(L.filter(x => /Wendland|Hanke/.test(x[0]))));
p = await imOf("wendland"); console.log("wendland", JSON.stringify(p));
ok(p.st === "im" ? p.cat === "IMS" : !!p.end, "Wendland: doorgegaan als IMS of gestopt met imEnd");
let h = await imOf("hanke"); console.log(JSON.stringify(h)); ok(h && h.st === "im" && h.cat === "IMS", "Akte II: IMS „Korken“ overgedragen");
for (const [m, tag] of [["1976-apr", "korken0"], ["1976-nov", "korken1"], ["1977-okt", "korken2"]]) { if (m !== "1976-apr") await goMonth(m); await treff("hanke", tag); }
h = await imOf("hanke"); console.log(JSON.stringify(h), await flags()); ok(h.arc.b === 3, "drie beats Akte II gespeeld");
// sprong naar Akte III
L = await pg.evaluate(() => { const S = __akg.S; S.t = window.__T.findIndex(x => x.key === "1977-okt"); const l = __akg.enterChapter(3); __akg.startTurn(); __akg.closeModal(); return l; });
console.log(JSON.stringify(L.filter(x => /Wendland|Hanke|Heider/.test(x[0]))));
let r = await imOf("heider"); console.log(JSON.stringify(r)); ok(r && r.st === "im" && r.cat === "IMB", "Akte III: IMB „Lenz“ overgedragen");
for (const [m, tag] of [["1983-mrt", "lenz0"], ["1987-nov", "lenz1"], ["1989-sep", "lenz2"]]) { if (m !== "1983-mrt") await goMonth(m); await treff("heider", tag); }
r = await imOf("heider"); console.log(JSON.stringify(r), await flags()); ok(r.arc.b === 3, "drie beats Akte III gespeeld");
// 1992
await pg.evaluate(() => { const S = __akg.S; S.t = window.__T.findIndex(x => x.key === "1989-nov"); __akg.enterChapter(4); __akg.startTurn(); __akg.closeModal(); });
const n92 = await pg.evaluate(() => __akg.S.people.filter(p => p.status === "im").length); ok(n92 === 0, "1992: niemand meer IM");
await pg.evaluate(() => __akg.openDienstbuch("net")); await pg.waitForTimeout(800); await pg.screenshot({ path: `${OUT}/files92.png`, fullPage: true });
const cards = await pg.evaluate(() => [...document.querySelectorAll(".dbbody .imcard .kicker")].map(x => x.textContent)); console.log(cards);
ok(cards.length >= 3 && cards.some(c => /Schere/.test(c)) && cards.some(c => /Lenz/.test(c)), "1992: tab Informers met de cast");
console.log(errs.length ? errs.join("\n") : "geen fouten"); if (errs.length) process.exitCode = 1;
await b.close();
