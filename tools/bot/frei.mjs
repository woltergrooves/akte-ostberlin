// Q5 · vrijheid buiten het boekje: West-radio/-tv thuis, Asservate + de tegel, „Off the record“ op de persoonskaart,
// waarschuwingen (45/75), de koffer (vlucht = einde). node tools/bot/frei.mjs   (env PORT, AKT, OUT)
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const PORT = process.env.PORT || 8765, AKT = process.env.AKT || "/tmp/akt", URL = `http://localhost:${PORT}/index.html`, OUT = process.env.OUT || "/tmp";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ path: `${AKT}/package/${m[1]}` }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error" && !/favicon|404/.test(m.text())) errs.push("CONSOLE " + m.text()); });
const ok = (c, msg) => { if (!c) errs.push("FAIL " + msg); console.log((c ? "  ok  " : "  FOUT ") + msg); };
const start = async ch => { await pg.goto(URL.replace(/index.*/, "css/fonts.css")); await pg.evaluate(c => { localStorage.clear(); sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: c })); }, ch); await pg.goto(URL);
  await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(1000); await pg.evaluate(() => { __akg.closeModal(); __akg.S.queue.length = 0; }); };
const M = () => pg.evaluate(() => { const m = document.querySelector("#modal.open #modalCard"); return m ? { h1: (m.querySelector("h1") || {}).textContent || "", t: m.textContent.replace(/\s+/g, " "), opts: [...m.querySelectorAll(".ch")].map(x => x.querySelector("b").textContent + (x.disabled ? " [x]" : "")) } : null; });
const pick = async re => { const r = await pg.evaluate(src => { const re = new RegExp(src, "i"); const b = [...document.querySelectorAll("#modal.open .ch:not([disabled]), #modal.open #nx")].find(x => re.test(x.textContent)); if (b) b.click(); return !!b; }, re.source); await pg.waitForTimeout(250); return r; };
const bad = t => /undefined|NaN|\[object/.test(t);

for (const ch of [1, 2, 3]) {
  console.log("== Akte", ch); await start(ch);
  // thuis: radio
  await pg.evaluate(() => __akg.frei.homeFrei("s_radio")); let m = await M(); ok(m && /The dial/.test(m.h1) && m.opts.length === 2, "radio thuis: kaartje met twee keuzes (" + (m && m.h1) + ")");
  await pick(/other Berlin/); m = await M(); ok(m && /quietly/.test(m.h1) && !bad(m.t), "West-zender: nieuws + huisgenoot (" + (m && m.t.slice(0, 110)) + ")"); await pick(/^OK/);
  ok(await pg.evaluate(() => __akg.S.frei.radio.n === 1), "geteld");
  await pg.evaluate(() => __akg.frei.homeFrei("s_tv")); await pick(/Tagesschau/); m = await M(); ok(m && /had the (news|programmes)/.test(m.t), "tweede keer dezelfde dag: niet nog eens"); await pick(/^OK/);
  // kantoor: Asservate → tegel
  const asv = await pg.evaluate(() => { const d = document.createElement("div"); d.innerHTML = __akg.frei.asservHTML(); __akg.frei.bindAsserv(d); const t = d.textContent; d.querySelector("#asvTake").click(); return { t, n: __akg.S.frei.stash.length, again: /shelf is empty/.test(__akg.frei.asservHTML()) }; });
  ok(/This month: /.test(asv.t) && asv.n === 1 && asv.again && !bad(asv.t), "Asservate: meenemen, daarna leeg (" + asv.t.slice(0, 120) + ")");
  ok(await pg.evaluate(() => __akg.frei.homeFrei("s_oven")), "tegel: kaartje"); m = await M(); ok(m && /loose tile/.test(m.h1) && m.opts.length === 4 && !bad(m.t), "tegel: vier keuzes " + JSON.stringify(m && m.opts));
  await pick(/Give it to/); m = await M(); ok(m && /At the table/.test(m.h1), "geven aan thuis"); await pick(/^OK/);
  ok(await pg.evaluate(() => __akg.frei.homeFrei("s_oven") === false), "lege tegel: gewone kacheltekst");
  // persoonskaart
  const pr = await pg.evaluate(() => { const S = __akg.S, p = S.people.find(q => q.status === "vrij" && !q.family && !q.secretIM && q.role !== "mole" && !q.haxx); p.known = p.known || {}; p.known.rias = { s: "zeker", src: "own" }; p.known.vlucht = { s: "zeker", src: "own" };
    const d = document.createElement("div"); const draw = () => { d.innerHTML = __akg.frei.offRecordHTML(p); __akg.frei.bindOffRecord(d, p, draw); }; draw(); window.__d = d; window.__p = p; return { t: d.textContent.replace(/\s+/g, " "), n: d.querySelectorAll("[data-fr]:not([disabled])").length }; });
  ok(/Off the record/.test(pr.t) && pr.n === 3 && !bad(pr.t), "Off the record: drie handelingen (" + pr.t.slice(0, 160) + ")");
  for (const [k, re] of [["word", /word on the stairs/i], ["page", /Mislay a page/i], ["den", /A Vermerk/i]]) {
    const before = await pg.evaluate(() => Object.keys(__p.known).length);
    await pg.evaluate(k => __d.querySelector(`[data-fr="${k}"]`).click(), k); await pg.waitForTimeout(200); m = await M(); ok(m && re.test(m.h1) && !bad(m.t), `${k}: ${m && m.t.slice(0, 130)}`); await pick(/^OK/);
    const after = await pg.evaluate(() => Object.keys(__p.known).length); if (k === "page") ok(after === before - 1, "blad weg uit de kaart"); if (k === "den") ok(after === before + 1, "Vermerk staat op de kaart");
  }
  { const left = await pg.evaluate(() => [...__d.querySelectorAll("[data-fr]:not([disabled])")].map(x => x.dataset.fr)); ok(left.length === 0, "elk maar één keer per persoon " + left); }
  // maandtik zonder fouten
  await pg.evaluate(() => { __akg.S.t++; __akg.frei.freiMonth(); __akg.S.t--; });
  // waarschuwingen
  await pg.evaluate(() => { __akg.S.dossier = 50; const p = __akg.S.people.filter(q => q.status === "vrij" && !q.family && q !== __p)[0]; p.known.vlucht = { s: "zeker" }; const d = document.createElement("div"); d.innerHTML = __akg.frei.offRecordHTML(p); __akg.frei.bindOffRecord(d, p); d.querySelector('[data-fr="word"]').click(); });
  await pick(/^OK/); for (let i = 0; i < 12 && !/Dörre/.test(((await M()) || {}).h1 || ""); i++) await pg.waitForTimeout(400);
  m = await M(); ok(m && /Dörre closes the door/.test(m.h1) && /First warning/.test(m.t), "waarschuwing 1 bij 45+ (" + (m && m.h1) + ")"); await pick(/Understood/);
  await pg.evaluate(() => { __akg.S.dossier = 80; const f = __akg.S.frei; f.radio.d = null; __akg.frei.homeFrei("s_radio"); }); await pick(/other Berlin/); await pick(/^OK/);
  for (let i = 0; i < 12 && !/One more thing/.test(((await M()) || {}).h1 || ""); i++) await pg.waitForTimeout(400);
  m = await M(); ok(m && /One more thing/.test(m.h1) && /Last warning/.test(m.t), "waarschuwing 2 bij 75+ (" + (m && m.h1) + ")"); await pick(/Say nothing/);
  // de koffer
  await pg.evaluate(() => __akg.frei.homeFrei("s_case")); m = await M(); console.log("   koffer:", m.h1, JSON.stringify(m.opts));
  ok(m && !bad(m.t) && (ch === 1 ? /The wire/.test(m.h1) && /ends the game/.test(m.t) : /The suitcase/.test(m.h1) && m.opts.length === 1), "koffer: " + (ch === 1 ? "route aug. 1961 met waarschuwing" : "geen route, alleen terugleggen"));
  if (ch === 1) { await pick(/Go alone/); m = await M(); ok(m && /no way back/.test(m.t) && /in 100/.test(m.t), "bevestiging met kans (" + m.t.slice(0, 60) + ")"); await pg.screenshot({ path: OUT + "/frei-case.png" }); await pick(/Not tonight/); ok(!(await pg.evaluate(() => __akg.S.over)), "Not tonight: spel loopt door"); }
  else await pick(/Put it back/);
}
// vlucht: einde (Akte I gelukt/mislukt naar het lot; Akte III sept. 1989)
for (const [ch, key] of [[1, null], [3, "1989-sep"]]) {
  await start(ch);
  if (key) await pg.evaluate(k => { const S = __akg.S; S.t = __akg.TURNS ? 0 : S.t; }, key);
  const has = await pg.evaluate(async k => { const S = __akg.S; if (k) { const d = await import("./js/data.js"); S.t = d.TURNS.findIndex(t => t.key === k); } __akg.frei.homeFrei("s_case"); return true; }, key);
  let m = await M(); console.log("   " + (key || "1961-aug") + ":", m.h1, JSON.stringify(m.opts)); ok(m.opts.length >= 2, "route open");
  await pick(/Go alone/); await pick(/^Go/); await pg.waitForTimeout(1500);
  const end = await pg.evaluate(() => ({ over: __akg.S.over, end: __akg.S.frei.end, txt: document.body.innerText.replace(/\s+/g, " ").slice(0, 4000) }));
  ok(end.over === end.end.id && end.txt.toLowerCase().includes(end.end.h.toLowerCase()), `einde ${end.over}: „${end.end.h}“ op het scherm`); ok(!bad(end.txt), "eindscherm zonder undefined"); await pg.screenshot({ path: OUT + `/frei-end${ch}.png` });
}
await b.close(); console.log(errs.length ? errs.join("\n") : "FREI OK"); process.exit(errs.length ? 1 : 0);
