// Spoor D · W6b: de krant (paper.js). node tools/bot/paper.mjs   (env PORT, AKT, OUT)
// Per Akte: kantoor (ND + BZ), thuis ochtend/avond (BZ, BZ am Abend met advertenties en tv), pagina 6 met je eigen werk,
// „Not in the paper“ met en zonder West, uitknippen één keer per maand, 1992 (BZ, Kurier, Bild) en de koektrommel.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const PORT = process.env.PORT || 8765, AKT = process.env.AKT || "/tmp/akt", URL = `http://localhost:${PORT}/index.html`, OUT = process.env.OUT || "/tmp/w6b";
import { mkdirSync } from "fs"; mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ path: `${AKT}/package/${m[1]}` }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error" && !/favicon|404/.test(m.text())) errs.push("CONSOLE " + m.text()); });
const ok = (c, msg) => { if (!c) errs.push("FAIL " + msg); console.log((c ? "  ok  " : "  FOUT ") + msg); };
const bad = t => /undefined|NaN|\[object|null|\{\w+\}/.test(t);
const start = async ch => { await pg.goto(URL.replace(/index.*/, "css/fonts.css")); await pg.evaluate(c => { localStorage.clear(); sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: c })); }, ch); await pg.goto(URL);
  await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(1000); await pg.evaluate(() => { __akg.closeModal(); __akg.S.queue.length = 0; }); };
const M = () => pg.evaluate(() => { const m = document.querySelector("#modal.open #modalCard"); return m ? { h1: (m.querySelector("h1") || {}).textContent || "", t: m.textContent.replace(/\s+/g, " "), tabs: [...m.querySelectorAll(".pp-tab")].map(x => x.dataset.pp), p6: (m.querySelector(".pp-p6") || {}).textContent || "", mine: !!m.querySelector(".pp-p6.mine"), not: (m.querySelector(".pp-not") || {}).textContent || "", cut: !!m.querySelector("#ppCut"), tin: !!m.querySelector("#ppTin"), ads: !!m.querySelector(".pp-ads"), tv: (m.querySelector(".pp-tv") || {}).textContent || "" } : null; });
const read = (where, pick) => pg.evaluate(async ([w, p]) => { const m = await import("./js/paper.js"); return m.readPaper(w, p); }, [where, pick]);

for (const ch of [1, 2, 3]) {
  console.log("== Akte", ch); await start(ch);
  // kantoor, via de oude ingang
  await pg.evaluate(async () => { const I = await import("./js/interior.js"); I.newspaperTap(); }); let m = await M();
  ok(m && m.h1 === "Neues Deutschland" && m.tabs.join() === "nd,bz" && !bad(m.t), `kantoor: ${m && m.h1} [${m && m.tabs}] ${m && m.t.slice(0, 120)}`);
  ok(/listened to the other side/.test(m.not), "zonder West: je weet niet wat ontbreekt");
  await pg.screenshot({ path: `${OUT}/w6b-office-${ch}.png` });
  await pg.evaluate(() => document.querySelector('#modal.open [data-pp="bz"]').click()); m = await M(); ok(m && m.h1 === "Berliner Zeitung" && !bad(m.t), "tab Berliner Zeitung");
  // alle dagen × dagdelen × kranten: geen lege of kapotte tekst
  const sw = await pg.evaluate(async () => { const pm = await import("./js/paper.js"), S = __akg.S, badL = []; let n = 0;
    for (let i = 0; i < S.days.length; i++) for (const part of ["morning", "evening"]) { S.day.i = i; S.day.part = part; for (const id of ["nd", "bz", "bza"]) { const pp = pm._paper.build(id, "x"); n++; const t = JSON.stringify(pp); if (/undefined|NaN|\{\w+\}|"t":""/.test(t)) badL.push(id + " " + t.slice(0, 160)); } }
    S.day.i = 0; S.day.part = "morning"; return { n, badL: badL.slice(0, 3) }; });
  ok(sw.n > 10 && !sw.badL.length, `${sw.n} kranten zonder fouten ${sw.badL.join(" | ")}`);
  // thuis: ochtend BZ, avond BZ am Abend met advertenties + tv
  await pg.evaluate(() => { __akg.S.day.part = "morning"; }); await read("home"); m = await M(); ok(m && m.h1 === "Berliner Zeitung" && /morning paper/.test(m.t), "thuis 's ochtends: Berliner Zeitung");
  await pg.evaluate(() => { __akg.S.day.part = "evening"; }); await read("home"); m = await M();
  ok(m && m.h1 === "BZ am Abend" && m.ads && !bad(m.t), `thuis 's avonds: BZ am Abend met advertenties · tv: ${m && m.tv.slice(0, 90)}`);
  await pg.screenshot({ path: `${OUT}/w6b-home-${ch}.png` });
  // pagina 6 met je eigen arrestatie, West gehoord, lek
  await pg.evaluate(async () => { const st = await import("./js/state.js"), S = __akg.S, p = S.people.find(x => x.job && x.home); S.wk = { arrest: [p.id], zers: [p.id] }; const f = (await import("./js/frei.js")).frei(); f.radio.m = S.t; S.media = S.media || {}; S.media.leak = { [st.turn().key]: 1 }; });
  await read("office"); m = await M();
  ok(m.mine && /Vigilance pays/.test(m.p6) && !bad(m.p6), `pagina 6: ${m.p6.slice(0, 150)}`);
  ok(/never appears in a newspaper/.test(m.not) && /before this paper had its version/.test(m.not) && !/listened to the other side/.test(m.not), `niet in de krant: ${m.not.slice(0, 160)}`);
  await pg.screenshot({ path: `${OUT}/w6b-p6-${ch}.png` });
  ok(m.cut, "knop uitknippen"); await pg.evaluate(() => document.querySelector("#ppCut").click()); await pg.waitForTimeout(150); m = await M(); ok(/Cut out/.test(m.h1), "uitgeknipt");
  await read("office"); m = await M(); ok(!m.cut, "tweede keer dezelfde maand: geen schaar");
  const n = await pg.evaluate(() => __akg.S.paper.cuts.length); ok(n === 1, "één knipsel bewaard");
  // verkeerde dader
  await pg.evaluate(() => { const S = __akg.S; S.wk = { wrong: ["the leaflets in the stairwell"] }; S.paper.cutT = null; }); await read("office"); m = await M();
  ok(/leaflets in the stairwell/.test(m.p6) && /was not him/.test(m.t), "verkeerde dader: jij weet het");
  await pg.evaluate(() => { __akg.S.wk = {}; __akg.closeModal(); });
}
console.log("== 1992"); await start(4);
await pg.evaluate(() => { __akg.S.paper = { cuts: [{ y: 1977, key: "1977-aug", k: "arrest", t: "Vigilance pays: residents of Kollwitzstraße helped the security organs arrest a fitter." }] }; });
let m = await (async () => { await read("office"); return M(); })();
ok(m && m.tabs.join() === "bz,kur,bild" && !bad(m.t) && !/Not in the paper/.test(m.t), `1992 (kantoor → thuis): [${m && m.tabs}] ${m && m.t.slice(0, 120)}`);
for (const id of ["kur", "bild"]) { await read("home", id); const x = await M(); ok(x && !bad(x.t), `1992 ${id}: ${x && x.t.slice(0, 110)}`); await pg.screenshot({ path: `${OUT}/w6b-92-${id}.png` }); }
ok(m.tin, "koektrommel zichtbaar");
const c0 = await pg.evaluate(() => __akg.S.geweten);
await pg.evaluate(() => document.querySelector("#ppTin").click()); await pg.waitForTimeout(150); m = await M(); ok(/biscuit tin/i.test(m.h1) && /1977/.test(m.t), "koektrommel open");
await pg.evaluate(() => document.querySelector('[data-t="show"]').click()); await pg.waitForTimeout(150); m = await M();
const c1 = await pg.evaluate(() => __akg.S.geweten); ok(/face down/.test(m.t) && c1 > c0, `aan Katrin laten zien (Geweten ${c0}→${c1})`);
const L = await pg.evaluate(async () => (await import("./js/paper.js")).paperLines()); ok(L.length === 1 && /showed Katrin/.test(L[0]), "regel op het eindscherm");
await read("home"); m = await M(); ok(!m.tin, "trommel daarna niet meer aangeboden");
// thuis in 3D: de krant op de bank
await pg.evaluate(async () => { __akg.closeModal(); const I = await import("./js/interior.js"); I.enterInterior("flat", "kollwitz"); }); await pg.waitForTimeout(1500);
const sp = await pg.evaluate(async () => { const I = await import("./js/interior.js"); I.onInterior("s_paper"); await new Promise(z => setTimeout(z, 300)); const h = document.querySelector("#modal.open h1"); return h ? h.textContent : ""; });
ok(/Berliner|Bild|Kurier/.test(sp), `tik op de krant in de flat: ${sp}`);
console.log(errs.length ? "FOUTEN:\n" + errs.join("\n") : "PAPER OK"); await b.close(); process.exit(errs.length ? 1 : 0);
