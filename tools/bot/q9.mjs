// Q9 · balans: moeilijkheid, vrije modus, taaie meters, eerlijke chips, waarschuwingen, migratie, hervatten. Meten doet balans.mjs.
// node tools/bot/q9.mjs   (vereist sync.sh + http-server; env PORT, AKT, OUT voor schermafdrukken)
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const PORT = process.env.PORT || 8765, AKT = process.env.AKT || "/tmp/akt", URL = `http://localhost:${PORT}/index.html`, OUT = process.env.OUT || "/tmp/q9";
(await import("fs")).mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ path: `${AKT}/package/${m[1]}` }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error" && !/favicon|404/.test(m.text())) errs.push("CONSOLE " + m.text()); });
const ok = (c, msg) => { if (!c) errs.push("FAIL " + msg); console.log((c ? "  ok  " : "  FOUT ") + msg); };
const fresh = async o => { if (!pg.url().startsWith("http")) await pg.goto(URL.replace(/index.*/, "css/fonts.css")); await pg.evaluate(o => { localStorage.clear(); sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 1, ...o })); }, o); await pg.goto(URL); await pg.waitForFunction(() => window.__akg && window.__akg.S && !document.querySelector("#loader"), null, { timeout: 150000 }); await pg.evaluate(() => { __akg.closeModal(); __akg.S.queue.length = 0; }); };
// 1 · het beginscherm: kiezen wat je wilt
await pg.goto(URL); await pg.evaluate(() => localStorage.clear()); await pg.goto(URL); await pg.waitForSelector("#ng", { timeout: 150000 }); await pg.waitForTimeout(800);
await pg.click("#ng"); await pg.waitForSelector("[data-lv]"); await pg.screenshot({ path: OUT + "/q9-start.png" });
ok(await pg.evaluate(() => document.querySelectorAll("[data-lv]").length === 3 && document.querySelector('[data-lv="service"]').classList.contains("on") && document.querySelector('[data-fr="0"]').classList.contains("on")), "drie moeilijkheden, Normal duty en The story staan aan");
await pg.click('[data-lv="light"]'); await pg.click('[data-fr="1"]');
ok(await pg.evaluate(() => { const g = document.querySelector("#modalCard #go"), r = g.getBoundingClientRect(), m = document.querySelector("#modalCard"); m.scrollTop = 9999; const r2 = g.getBoundingClientRect(); return r.width > 40 && r2.bottom <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth; }), "Start is bereikbaar op 390×844"); await pg.screenshot({ path: OUT + "/q9-start2.png" });
await pg.click("#modalCard #go"); await pg.waitForFunction(() => window.__akg.S && window.__akg.S.free, null, { timeout: 60000 });
let s = await pg.evaluate(() => { const S = __akg.S; return { lv: S.lv, free: S.free, main: Object.keys(S.quests).length, q: S.quota, mk: S.mk, queue: S.queue.map(q => q.key), keeper: S.own.keeper }; });
ok(s.lv === "light" && s.free && s.mk === 3 && s.main === 0 && s.keeper === null, "Quiet posting + Free service: 3 manpower, geen hoofdlijn " + JSON.stringify(s));
// 2 · vrije modus: elke maand van 1961 tot 1989 zonder Vorgang van de hoofdlijn, einde bij de Muur
const fr = await pg.evaluate(async () => { const da = await import("./js/data.js"), qu = await import("./js/quest.js"), ru = await import("./js/rules.js"), S0 = __akg.S; const bad = [], N = da.TURNS.findIndex(t => t.key === "1989-nov"); let sides = 0;
  for (let t = 0; t <= N; t++) { const S = __akg.S; if (S.ch !== da.TURNS[t].ch) { S.t = t; __akg.enterChapter(da.TURNS[t].ch); } S.t = t; S.queue.length = 0; __akg.startTurn(); __akg.closeModal(); Object.keys(S.quests).forEach(id => { const d = qu.QUESTS.find(q => q.id === id); if (d.kind === "main") bad.push(da.TURNS[t].key + ":" + id); else sides++; }); S.queue.filter(q => q.src === "story").forEach(q => { const e = ru.ev(q); if (["thomas61", "kessler62", "rummelsburg", "diploma62", "fuchs77"].includes(e.id)) bad.push("scène " + e.id); }); }
  const S = __akg.S; S.queue.length = 0; ru.advance(); return { bad, sides, over: S.over, t: S.t, txt: document.querySelector("#modalCard").innerText }; });
ok(!fr.bad.length && fr.sides > 10, "vrije modus: geen hoofdlijn, wel zijmissies " + fr.bad.join(" ")); ok(fr.over && !/undefined|null|NaN/.test(fr.txt), `vrije modus eindigt bij de Muur met een eindscherm (${fr.over}) ${(fr.txt.match(/.{30}(undefined|null|NaN).{20}/) || [""])[0]}`);
await pg.screenshot({ path: OUT + "/q9-free-end.png" });
// 3 · meters: taai bij de uitersten, en de chip zegt wat de balk doet
await fresh({}); const me = await pg.evaluate(async () => { const ru = await import("./js/rules.js"), S = __akg.S, o = {}; const t = (k, v, e) => { S[k] = v; const x = { ...e }; ru.applyE(x); return [S[k] - v, ru.chips(x).replace(/<[^>]+>/g, " ").trim()]; };
  o.mid = t("gunst", 50, { g: 6 }); o.high = t("gunst", 90, { g: 6 }); o.full = t("gunst", 100, { g: 6 }); o.low = t("geweten", 6, { c: -12 }); o.up = t("geweten", 20, { c: 5 }); S.gunst = 50; S.geweten = 60; S.dossier = 5; return o; });
ok(me.mid[0] === 6 && /\+6/.test(me.mid[1]), "midden: Gunst +6 telt voor 6"); ok(me.high[0] >= 1 && me.high[0] <= 3 && me.high[1].includes("+" + me.high[0]), "bij 90: " + me.high.join(" · ")); ok(me.full[0] === 0 && !me.full[1], "op 100: geen chip die liegt"); ok(me.low[0] < 0 && me.low[0] >= -3, "Geweten bij 6, −12: " + me.low.join(" · ")); ok(me.up[0] === 5, "omhoog uit het dal gaat voluit");
// 4 · Verdenking: twee waarschuwingen, Kessler dekt één keer, dan is het over; streng: niet gedekt
const wa = await pg.evaluate(async () => { const ru = await import("./js/rules.js"), S = __akg.S, r = []; S.gunst = 60; for (let i = 0; i < 4 && !S.over; i++) { S.dossier = 100; const over = ru.checkOver(); r.push([S.dossier, S.freiDue, over]); } return r; });
ok(wa[0][0] === 90 && wa[0][1] === 2 && !wa[0][2], "eerst de laatste waarschuwing (90)"); ok(wa[1][0] === 65 && wa[1][1] === 3 && !wa[1][2], "dan dekt Kessler je (65)"); ok(wa[2][2], "daarna de arrestatie");
await fresh({ lv: "strict" }); const ws = await pg.evaluate(async () => { const ru = await import("./js/rules.js"), S = __akg.S; S.gunst = 60; S.dossier = 100; ru.checkOver(); S.dossier = 100; return [S.quota.res, ru.checkOver()]; }); ok(ws[1], "Under observation: geen dekking"); 
await fresh({}); const pl = await pg.evaluate(() => __akg.S.quota.res); ok(ws[0] > pl, `Plan streng ${ws[0]} > gewoon ${pl}`);
// de kaart van Kessler op het scherm
await pg.evaluate(() => { const S = __akg.S; S.frei = Object.assign(__akg.frei.frei(), { warned: 2 }); S.gunst = 60; S.dossier = 65; S.freiDue = 3; __akg.closeModal(); }); await pg.waitForFunction(() => /The one thing/i.test(document.querySelector("#modalCard").innerText), null, { timeout: 20000 }).catch(async () => ok(false, "kaart The one thing opent: " + JSON.stringify(await pg.evaluate(() => [document.querySelector("#modal").className, document.querySelector("#modalCard").innerText.slice(0, 80), __akg.S.freiDue, __akg.S.weekDue, document.body.className])))); await pg.waitForTimeout(400); await pg.screenshot({ path: OUT + "/q9-cover.png" }); await pg.evaluate(() => __akg.closeModal());
// 5 · Help: moeilijkheid wisselen
await pg.click("#helpBtn"); await pg.waitForSelector("#lvl"); const l0 = await pg.textContent("#lvl"); await pg.click("#lvl"); const l1 = await pg.textContent("#lvl"); ok(/Normal duty/.test(l0) && /Under observation/.test(l1) && await pg.evaluate(() => __akg.S.lv === "strict"), `Help: ${l0} → ${l1}`); await pg.evaluate(() => __akg.closeModal());
// 6 · nieuwe maand: per maand weer overwerk, arrestatie uit de teaser weg, meters bezinken
const nm = await pg.evaluate(() => { const S = __akg.S; S.lv = "service"; S.used.ot = true; S.flags._arrested = "X"; S.gunst = 90; S.dossier = 50; S.rep.buurt = 10; S.queue.length = 0; S.t = 1; __akg.startTurn(); __akg.closeModal(); return { ot: S.used.ot, ar: S.flags._arrested, g: S.gunst, d: S.dossier, bu: S.rep.buurt, b: S.begun }; });
ok(!nm.ot && !nm.ar && nm.g < 85 && nm.d < 50 && nm.d >= 40 && nm.bu > 10 && nm.b === 1, "nieuwe maand " + JSON.stringify(nm));
// 7 · oude save (v4): rang, vaardigheden en open punten blijven
const mg = await pg.evaluate(() => { const S = JSON.parse(JSON.stringify(__akg.S)); Object.assign(S, { v: 4, xp: 500, spent: 10, rank: 3 }); delete S.lv; delete S.begun; const m = __akg.migrate(S); return { v: m.v, rank: m.rank, pts: Math.floor(m.xp / 90) - m.spent, lv: m.lv }; });
ok(mg.v === 5 && mg.rank === 3 && mg.pts === 2 && mg.lv === "service", "save v4 → v5 " + JSON.stringify(mg));
// 8 · herladen vlak na het opschuiven van de maand en midden in het tussenstuk
for (const [t, ch] of [[2, 1], [6, 2]]) { await fresh({}); await pg.evaluate(t => { const S = __akg.S; S.begun = t - 1; S.t = t; __akg.save(); }, t); await pg.goto(URL); await pg.waitForSelector("#cont", { timeout: 150000 }); await pg.waitForTimeout(500); await pg.click("#cont");
  for (let i = 0; i < 40; i++) { await pg.waitForTimeout(150); if (await pg.evaluate(() => { const S = __akg.S; if (S.begun === S.t) return true; const m = document.querySelector("#modal.open"); const x = m && [...m.querySelectorAll("button.ch, #nx")].find(b => b.offsetParent); if (x) x.click(); return false; })) break; }
  const r = await pg.evaluate(() => { const S = __akg.S; return { t: S.t, b: S.begun, ch: S.ch, n: Object.values(S.quests).filter(q => q.t === S.t).length }; }); ok(r.b === t && r.ch === ch && r.n > 0, `hervatten in maand ${t}: ${JSON.stringify(r)}`); }
await b.close(); console.log(errs.length ? [...new Set(errs)].join("\n") : "Q9 OK"); process.exit(errs.length ? 1 : 0);
