// Spoor D · W6a: televisie en radio thuis (media.js). node tools/bot/media.mjs   (env PORT, AKT, OUT)
// Per Akte (I, II, III, 1992): gids per weekdag en dagdeel zonder lege/„undefined“-regels, Oost kijken (Gezin één keer per week),
// West via de Q5-regels (één keer per dag), lek van je eigen operatie op de Westzender, 1992 zonder verbod.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const PORT = process.env.PORT || 8765, AKT = process.env.AKT || "/tmp/akt", URL = `http://localhost:${PORT}/index.html`, OUT = process.env.OUT || "/tmp/w6a";
import { mkdirSync } from "fs"; mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ path: `${AKT}/package/${m[1]}` }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error" && !/favicon|404/.test(m.text())) errs.push("CONSOLE " + m.text()); });
const ok = (c, msg) => { if (!c) errs.push("FAIL " + msg); console.log((c ? "  ok  " : "  FOUT ") + msg); };
const bad = t => /undefined|NaN|\[object|null/.test(t);
const hud = () => pg.evaluate(() => (document.querySelector("#hud") || document.body).textContent);
const start = async ch => { await pg.goto(URL.replace(/index.*/, "css/fonts.css")); await pg.evaluate(c => { localStorage.clear(); sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: c })); }, ch); await pg.goto(URL);
  await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(1000); await pg.evaluate(() => { __akg.closeModal(); __akg.S.queue.length = 0; }); };
const M = () => pg.evaluate(() => { const m = document.querySelector("#modal.open #modalCard"); return m ? { h1: (m.querySelector("h1") || {}).textContent || "", t: m.textContent.replace(/\s+/g, " "), rows: [...m.querySelectorAll(".mrow")].map(x => ({ t: x.textContent.replace(/\s+/g, " "), west: x.classList.contains("west") })), frame: !!m.querySelector(".tvset,.rdial") } : null; });
const pick = async re => pg.evaluate(src => { const re = new RegExp(src, "i"); const b = [...document.querySelectorAll("#modal.open .ch:not([disabled]), #modal.open #nx, #modal.open #mOff")].find(x => re.test(x.textContent)); if (b) b.click(); return !!b; }, re.source);
const setPart = (i, part) => pg.evaluate(([i, part]) => { const S = __akg.S; if (i != null) S.day.i = Math.min(i, S.days.length - 1); S.day.part = part; }, [i, part]);

for (const ch of [1, 2, 3, 4]) {
  console.log("== Akte", ch); await start(ch);
  // alle dagen × dagdelen: geen lege of kapotte regels
  const sweep = await pg.evaluate(async () => { const md = await import("./js/media.js"), S = __akg.S, out = { n: 0, bad: [], seen: new Set() };
    for (let i = 0; i < S.days.length; i++) for (const part of ["morning", "day", "evening", "night"]) { S.day.i = i; S.day.part = part;
      for (const tv of [true, false]) for (const r of md.listing(tv)) { const t = md._media.body(r.p, r.ch); out.n++; out.seen.add(r.p.id.split(":")[0]); if (!t || /undefined|NaN|\[object|null/.test(t + r.p.t)) out.bad.push(r.ch + ":" + r.p.id + " " + t); } }
    S.day.i = 0; S.day.part = "morning"; return { n: out.n, bad: out.bad.slice(0, 5), seen: [...out.seen].join(",") }; });
  ok(sweep.n > 20 && !sweep.bad.length, `gids over ${sweep.n} regels zonder fouten (${sweep.seen}) ${sweep.bad.join(" | ")}`);
  // televisie, avond
  await setPart(null, "evening");
  await pg.evaluate(async () => { const md = await import("./js/media.js"); md.mediaHome("s_tv"); }); let m = await M();
  ok(m && /On television/.test(m.h1) && m.rows.length >= 2 && !bad(m.t), `tv-gids: ${m && m.rows.map(r => r.t.slice(0, 40)).join(" / ")}`);
  ok(ch === 4 ? m.rows.every(r => !r.west) : m.rows.some(r => r.west) && m.rows.some(r => !r.west), ch === 4 ? "1992: geen verboden zender" : "Oost en West in de gids");
  await pg.screenshot({ path: `${OUT}/w6a-guide-${ch}.png` }); ok(!/undefined/.test(await hud()), "bovenbalk zonder undefined");
  // Oost (of in 1992 de eerste): kijken
  const g0 = await pg.evaluate(() => __akg.S.gezin);
  await pg.evaluate(() => { const b = [...document.querySelectorAll("#modal.open .mrow:not(.west)")][0]; b.click(); }); await pg.waitForTimeout(200); m = await M();
  ok(m && m.frame && !bad(m.t), `kijken: ${m && m.h1} · ${m && m.t.slice(0, 120)}`); await pg.screenshot({ path: `${OUT}/w6a-watch-${ch}.png` }); await pick(/Switch it off/);
  // familieprogramma → Gezin +1, één keer per week
  const fam = await pg.evaluate(async () => { const md = await import("./js/media.js"), d = await import("./js/mediadata.js"), S = __akg.S; S.media.wk = null; const g = S.gezin;
    for (let i = 0; i < S.days.length; i++) { S.day.i = i; for (const part of ["evening", "night"]) { S.day.part = part; const r = md.listing(true).find(x => !x.west && x.p.fam); if (r) { S.media.seen = {}; md.mediaHome("s_tv"); const b = [...document.querySelectorAll("#modal.open .mrow")].find(x => x.textContent.includes(r.p.t)); b.click(); await new Promise(z => setTimeout(z, 150)); const g1 = S.gezin; __akg.closeModal();
        S.media.seen = {}; md.mediaHome("s_tv"); [...document.querySelectorAll("#modal.open .mrow")].find(x => x.textContent.includes(r.p.t)).click(); await new Promise(z => setTimeout(z, 150)); const g2 = S.gezin; __akg.closeModal(); return { t: r.p.t, d1: g1 - g, d2: g2 - g1 }; } } }
    return null; });
  ok(fam && fam.d1 === 1 && fam.d2 === 0, `familieprogramma (${fam && fam.t}): Gezin +${fam && fam.d1}, tweede keer dezelfde week +${fam && fam.d2}`);
  if (ch < 4) {
    // West via Q5: één keer per dag; met lek van de eigen operatie
    await pg.evaluate(() => { const S = __akg.S; S.media.seen = {}; S.frei = S.frei || {}; if (S.frei.radio) S.frei.radio.d = null; S.clips = S.clips || {}; S.clips[__akg.S.days ? (S.day && S.days && "") : ""] = null; });
    await pg.evaluate(async () => { const st = await import("./js/state.js"), S = __akg.S; S.clips[st.turn().key] = { leak: 1, src: "MB", head: "Test head", sub: "Test sub" }; S.day.part = "evening"; const md = await import("./js/media.js"); md.mediaHome("s_tv"); });
    await pg.evaluate(() => { const b = [...document.querySelectorAll("#modal.open .mrow.west")].find(x => /Tagesschau|heute|Kennzeichen/.test(x.textContent)) || document.querySelector("#modal.open .mrow.west"); b.click(); }); await pg.waitForTimeout(200); m = await M();
    const lk = await pg.evaluate(async () => { const st = await import("./js/state.js"); return !!(__akg.S.media.leak || {})[st.turn().key]; });
    ok(m && m.frame && !bad(m.t) && /before he asks|other Berlin|over there|murmur/.test(m.t), `West: ${m && m.h1} · ${m && m.t.slice(0, 140)}`);
    ok(lk && /Nobody says your name/.test(m.t), "eigen operatie op de Westzender gezien (lek)"); await pg.screenshot({ path: `${OUT}/w6a-west-${ch}.png` }); await pick(/^OK/);
    await pg.evaluate(async () => { const md = await import("./js/media.js"); md.mediaHome("s_radio"); }); m = await M(); ok(m && /On the radio/.test(m.h1) && m.rows.length >= 3 && !bad(m.t), `radio-gids: ${m && m.rows.map(r => r.t.slice(0, 30)).join(" / ")}`);
    await pg.evaluate(() => document.querySelector("#modal.open .mrow.west").click()); await pg.waitForTimeout(200); m = await M();
    ok(m && /had the programmes from over there/.test(m.t), "tweede Westzender dezelfde dag: niet nog eens"); await pick(/^OK/);
    // radio Oost, met de wijzer
    await pg.evaluate(async () => { const md = await import("./js/media.js"); __akg.S.media.seen = {}; md.mediaHome("s_radio"); document.querySelector("#modal.open .mrow:not(.west)").click(); }); await pg.waitForTimeout(200); m = await M();
    ok(m && m.frame && !bad(m.t), `radio Oost: ${m && m.t.slice(0, 120)}`); await pg.screenshot({ path: `${OUT}/w6a-radio-${ch}.png` }); await pick(/Switch it off/);
    // Der schwarze Kanal op maandag
    if (true) { const k = await pg.evaluate(async () => { const md = await import("./js/media.js"), S = __akg.S; for (let i = 0; i < S.days.length; i++) { S.day.i = i; S.day.part = "evening"; if (md.when().wd === 1) { const r = md.listing(true).find(x => x.p.id === "kanal"); return r ? md._media.body(r.p, r.ch).slice(0, 60) : "geen"; } } return "geen maandag"; });
      console.log("   maandag:", k); }
  }
  // via het interieur (tik op de tv in de eigen flat)
  const ix = await pg.evaluate(async () => { const ix = __akg.ix; __akg.closeModal(); ix.enterInterior("flat", "kollwitz"); await new Promise(z => setTimeout(z, 800)); __akg.closeModal(); ix.onInterior && ix.onInterior("s_tv"); await new Promise(z => setTimeout(z, 200)); const h = document.querySelector("#modal.open h1"); return h ? h.textContent : "—"; });
  ok(/On television/.test(ix), "tik op de tv in de flat opent de gids (" + ix + ")"); await pg.evaluate(() => __akg.closeModal());
}
console.log(errs.length ? "FOUTEN:\n" + errs.join("\n") : "MEDIA OK"); await b.close(); process.exit(errs.length ? 1 : 0);
