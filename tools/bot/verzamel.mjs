// Spoor D · W6d: satire en verzamelen (satiretv.js, collect.js). node tools/bot/verzamel.mjs   (env PORT, AKT, OUT)
// Per Akte: alle verzonnen programma's zonder lege of kapotte tekst, *Plan erfüllt!* helemaal gespeeld, het toestel in de Kneipe met een mop
// (elke keuze), het kioskje (Mosaik op de dag zelf / te laat / onder de toonbank / dienstpas, kaart, ruilen, dicht), de la (alle tabs),
// verdiende insignes, een complete Akte, en in 1992 verkopen of weggeven + de regel op het eindscherm. Kapotte modules of „undefined“ = fout.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const PORT = process.env.PORT || 8765, AKT = process.env.AKT || "/tmp/akt", URL = `http://localhost:${PORT}/index.html`, OUT = process.env.OUT || "/tmp/w6d";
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
const M = () => pg.evaluate(() => { const m = document.querySelector("#modal.open #modalCard"); return m ? { h1: (m.querySelector("h1") || {}).textContent || "", t: m.textContent.replace(/\s+/g, " "), w: m.scrollWidth <= m.clientWidth + 1 } : null; });
const click = sel => pg.evaluate(s => { const x = document.querySelector("#modal.open " + s); if (x) x.click(); return !!x; }, sel);
const run = (mod, fn, ...a) => pg.evaluate(async ([mod, fn, a]) => { const m = await import("./js/" + mod + ".js"); return m[fn](...a); }, [mod, fn, a]).catch(() => null);
const part = (i, p) => pg.evaluate(([i, p]) => { const S = __akg.S; if (i != null) S.day.i = i; S.day.part = p; }, [i, p]);
const close = () => pg.evaluate(() => __akg.closeModal());
const shot = n => pg.screenshot({ path: `${OUT}/${n}.png` });
const chk = async (re, msg) => { await pg.waitForTimeout(120); const m = await M(); ok(m && re.test(m.t) && !bad(m.t) && m.w, `${msg}: ${m ? m.h1 + " · " + m.t.slice(0, 90) : "geen kaartje"}`); return m; };

for (const ch of [1, 2, 3, 4]) {
  console.log("== Akte", ch); await start(ch);
  // 1 · alle verzonnen programma's
  const inv = await pg.evaluate(async () => { const md = await import("./js/mediadata.js"), M = await import("./js/media.js"), S = __akg.S; S.buck = "bananas"; const p = S.people.find(x => !x.family); S.wk = { arrest: [p.id] };
    const e = M.era(), out = []; for (const x of md.TV_EVE.filter(x => x.inv && x.era.includes(e))) for (let i = 0; i < S.days.length; i++) { S.day.i = i; const t = M._media.body(x, x.ch[0]); out.push([x.id, t]); } S.day.i = 0; return out; });
  ok(inv.length && inv.every(([, t]) => t && t.length > 60 && !bad(t)), `verzonnen programma's: ${[...new Set(inv.map(x => x[0]))].join(", ")} ${(inv.find(([, t]) => !t || bad(t)) || []).join(" ")}`);
  const guide = await pg.evaluate(async () => { const M = await import("./js/media.js"), S = __akg.S, seen = new Set(); let news = true; for (let i = 0; i < S.days.length; i++) { S.day.i = i; S.day.part = "evening"; const L = M.listing(true); L.filter(r => r.p.inv).forEach(r => seen.add(r.p.id)); if (S.ch < 4 && !L.some(r => r.p.id === "ak")) news = false; } S.day.i = 0; return { seen: [...seen], news }; });
  ok(guide.news, `in de gids deze maand: ${guide.seen.join(", ") || "geen"}; Aktuelle Kamera staat er elke avond nog in`);
  if (ch < 4) {   // 2 · Plan erfüllt! via de kijker, met een vervalste vrijdag als die er deze maand niet is
    for (const right of [true, false]) {
      await part(0, "evening"); await pg.evaluate(async () => { const T = await import("./js/satiretv.js"); window.__done = null; T.playPlan("<div class='tvset'></div>", (t, n) => { window.__done = [t, n]; __akg.closeModal(); }); });
      for (const q of right ? [2, 2, 0] : [0, 0, 1]) { await chk(/round \d of 3/, "ronde"); if (q === 2 && right) await shot(`plan-${ch}`); await click(`[data-q="${q}"]`); await chk(/point/, "antwoord"); await click("#nx"); }
      const d = await pg.evaluate(() => window.__done); ok(d && d[1] === (right ? 3 : 0), `eindstand ${d && d[1]}: ${d && d[0].slice(0, 70)}`); await close();
    }
  }
  // 3 · het toestel in de Kneipe, alle keuzes bij de mop
  const ks = ch < 4 ? ["laugh", "back", "note", "deny"] : ["laugh"];
  await part(0, "day"); await run("satiretv", "pubTV"); await chk(/test card|shopping/i, "overdag testbeeld"); await close();
  for (const k of ks) { await pg.evaluate(() => { __akg.S.witz && (__akg.S.witz.d = null); }); await part(0, "evening"); await run("satiretv", "pubTV"); await chk(/set above the bar/, "Kneipe"); if (k === "laugh") await shot(`pub-${ch}`); await click("[data-i]"); await pg.waitForTimeout(250); await chk(/Order another/, "programma"); await click("#nx"); await chk(/shoulder/, "mop"); if (k === "laugh") await shot(`joke-${ch}`);
    const c0 = await pg.evaluate(() => Object.keys(__akg.S.witz.known).length); ok(await click(`[data-j="${k}"]`), "keuze " + k); await chk(/Home/, "gevolg " + k); const c1 = await pg.evaluate(() => Object.keys(__akg.S.witz.known).length); ok(c1 === c0 + (k === "deny" ? 0 : 1), `mop bewaard: ${c0} → ${c1}`); await click("#nx"); }
  await run("satiretv", "pubTV"); await chk(/watched your programme/, "één keer per avond"); await close();
  ok(await pg.evaluate(async () => { const T = await import("./js/satiretv.js"); return T.jokesNow().every(j => !/undefined|\{/.test(T.jokeText(j))) && T.jokesNow().length > 0; }), "alle moppen van dit jaar gevuld");
  // 4 · het kioskje
  await part(0, "night"); await run("collect", "kiosk"); await chk(/shutter/, "'s nachts dicht"); await close();
  const a = await pg.evaluate(async () => (await import("./js/collect.js"))._col.arrival());
  const wd = await pg.evaluate(async () => { const S = __akg.S, md = await import("./js/media.js"); const L = []; for (let i = 0; i < S.days.length; i++) { S.day.i = i; L.push(md.when().wd); } return L; });
  const op = i => wd[i] === 0 ? "morning" : "day";
  if (ch < 4) {
    const late = wd.findIndex((d, i) => i > a); await part(late, op(late)); await run("collect", "kiosk"); await chk(/Frau Noack/, "kioskje"); await shot(`kiosk-${ch}`); await click('[data-k="mo"]'); await chk(/Sold out/, "te laat"); await click("#pass"); await chk(/service pass|reads the pass/, "dienstpas"); await click("#nx"); await close();
    await pg.evaluate(() => { __akg.S.col.mo = {}; __akg.S.col.kv = 5; }); await run("collect", "kiosk"); await click('[data-k="mo"]'); await chk(/bends down/, "onder de toonbank"); await click("#nx"); await close();
    if (a > 0) { await pg.evaluate(() => { __akg.S.col.mo = {}; }); await part(a - 1, op(a - 1)); await run("collect", "kiosk"); await click('[data-k="mo"]'); await chk(/comes on/, "te vroeg: zegt welke dag"); await close(); }
    await pg.evaluate(() => { __akg.S.col.mo = {}; }); await part(a, op(a)); await run("collect", "kiosk"); await click('[data-k="mo"]'); await chk(/right day/, "op de dag zelf"); await shot(`mosaik-${ch}`); await click("#nx"); await close();
  } else { await part(0, "morning"); await run("collect", "kiosk"); await click('[data-k="mo"]'); await chk(/nine of those/, "1992 gewoon te koop"); await click("#nx"); await close(); }
  await part(1, op(1)); await run("collect", "kiosk"); await click('[data-k="card"]'); await chk(/postcard rack/, "kaartenrek"); await shot(`rack-${ch}`); await click("[data-c]"); await chk(/Back to the kiosk/, "kaart gekocht"); await click("#nx"); ok(await pg.evaluate(() => document.querySelector('#modal.open [data-k="card"]').disabled), "één kaart per dag"); await close();
  if (ch < 4) {   // ruilen: eerst met het blad, dan met de kaart
    const i = wd.findIndex(d => d > 0 && d < 7); for (const g of ch === 2 ? ["#gm"] : ["#gm", "#gc"]) { await pg.evaluate(() => { __akg.S.col.sw = null; }); await part(i, "day"); await run("collect", "kiosk"); const n0 = await pg.evaluate(() => Object.keys(__akg.S.col.bad).length); ok(await click('[data-k="swap"]'), "ruilen"); await chk(/A swap/, "stoep"); if (g === "#gm") await shot(`swap-${ch}`); ok(await click(g), "bod " + g); await chk(/hand over/, "geruild"); ok(await pg.evaluate(() => Object.keys(__akg.S.col.bad).length) === n0 + 1, "insigne erbij"); await click("#nx"); await close(); }
    // verdiend + complete Akte
    const set = await pg.evaluate(async ch => { const C = await import("./js/collect.js"), D = await import("./js/collectdata.js"), S = __akg.S; S.house = { pts: 1, won: { 1: true, 3: true } }; S.spotN = { dynamo: 1, planet: 1 }; if (S.quota) S.res = S.quota.res; C.badgeCheck(); const earned = D.BADGES[ch].filter(b => b.how === "earn").every(b => S.col.bad[b.id] != null);
      D.CARDS[ch].forEach(c => { if (c.id !== "stalin") S.col.card[c.id] = S.t; }); D.BADGES[ch].forEach(b => { S.col.bad[b.id] = S.t; }); C.badgeCheck(); const m = await import("./js/meta.js"); return { earned, set: S.col["set" + ch], medal: m.medals().includes("sammler") }; }, ch);
    ok(set.earned, "verdiende insignes"); ok(set.set != null && set.medal, "complete Akte → onderscheiding");
  }
  // 5 · de la, via het interieur
  await pg.evaluate(async () => { __akg.closeModal(); __akg.ix.enterInterior("flat", "kollwitz"); await new Promise(z => setTimeout(z, 1500)); __akg.closeModal(); }); await shot(`flat-${ch}`);
  await pg.evaluate(() => __akg.ix.onInterior("s_drawer")); await chk(/The drawer/, "tik op de la");
  for (const t of ["mo", "card", "bad", "joke"]) { await click(`[data-tab="${t}"]`); await chk(/The drawer/, "tab " + t); await shot(`drawer-${ch}-${t}`); if (await click("[data-o]")) { await chk(/Put it back/, "bekijken"); await click("#nx"); } }
  await click('[data-tab="mo"]'); if (await click("#rd")) { await chk(/Close the drawer/, "samen lezen"); await click("#nx"); }
  await close(); await pg.evaluate(async () => { __akg.ix.enterInterior("kneipe", "cafe"); await new Promise(z => setTimeout(z, 1500)); __akg.closeModal(); }); await shot(`kneipe-${ch}`); await pg.evaluate(() => { __akg.S.witz.d = null; __akg.ix.onInterior("k_tv"); }); await chk(/set above the bar|test card/i, "tik op het toestel"); await close();
  if (ch === 4) for (const f of ["keep", "sell", "jens"]) { await pg.evaluate(() => { delete __akg.S.col.end; ["tower", "gate2", "jaehn"].forEach(k => { (k === "jaehn" ? __akg.S.col.bad : __akg.S.col.card)[k] = 0; }); }); await run("collect", "drawer"); ok(await click("#fin"), "beslissen"); await chk(/D-Mark/, "bod"); if (f === "keep") await shot("finale"); await click(`[data-f="${f}"]`); await chk(/OK/, f); await click("#nx"); const L = await run("collect", "drawerLines"); ok(L.length && !bad(L.join(" ")), "eindscherm: " + L[0]); }
  // 6 · in de wijk
  await pg.evaluate(async () => { const w = __akg.world; __akg.setMode("district"); await new Promise(z => setTimeout(z, 1200)); }); await pg.evaluate(async () => { const m = await import("./js/map.js"); m.spotView("kiosk"); }); await chk(/kiosk/i, "tik op het kioskje in de wijk"); await close();
}
console.log(errs.length ? "FOUTEN:\n" + errs.join("\n") : "VERZAMEL OK"); await b.close(); process.exit(errs.length ? 1 : 0);
