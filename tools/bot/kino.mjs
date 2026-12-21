// Spoor D · W6c: Kino (kino.js). node tools/bot/kino.mjs   (env PORT, AKT, OUT)
// Per Akte (I, II, III, 1992): programma Colosseum (via de plek in de wijk) en Kino International (vanaf Akte II), gezelschap,
// de film (Leave), foyer (gerucht geforceerd), uitslag met meters; tweede avond dezelfde dag geblokkeerd; krant *In the cinemas*;
// 1992: Spur der Steine met de regel van het gerucht. Geen „undefined“, geen fouten.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const PORT = process.env.PORT || 8765, AKT = process.env.AKT || "/tmp/akt", URL = `http://localhost:${PORT}/index.html`, OUT = process.env.OUT || "/tmp/w6c";
import { mkdirSync } from "fs"; mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ path: `${AKT}/package/${m[1]}` }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error" && !/favicon|404/.test(m.text())) errs.push("CONSOLE " + m.text()); });
const ok = (c, msg) => { if (!c) errs.push("FAIL " + msg); console.log((c ? "  ok  " : "  FOUT ") + msg); };
const bad = t => /undefined|NaN|\[object|null/.test(t);
const start = async ch => { await pg.goto(URL.replace(/index.*/, "css/fonts.css")); await pg.evaluate(c => { localStorage.clear(); sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: c })); }, ch); await pg.goto(URL);
  await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(1000); await pg.evaluate(() => { __akg.closeModal(); __akg.S.queue.length = 0; }); };
const M = () => pg.evaluate(() => { const m = document.querySelector("#modal.open #modalCard"); return m ? { h1: (m.querySelector("h1") || {}).textContent || "", t: m.textContent.replace(/\s+/g, " "), films: m.querySelectorAll("[data-f]:not([disabled])").length, ch: [...m.querySelectorAll("[data-c]:not([disabled])")].map(x => x.textContent.replace(/\s+/g, " ")) } : null; });
const click = sel => pg.evaluate(s => { const x = document.querySelector("#modal.open " + s); if (x) x.click(); return !!x; }, sel);
// een volledige avond: film i, gezelschap j, foyer eerste keuze
async function night(i, j, tag) {
  await click(`[data-f]:nth-of-type(${i + 1})`); await pg.waitForTimeout(150); let m = await M();
  ok(m && m.ch.length >= 1 && !bad(m.t), `${tag} gezelschap: ${m && m.ch.join(" / ")}`);
  await pg.evaluate(j => { const L = [...document.querySelectorAll("#modal.open [data-c]:not([disabled])")]; (L[j] || L[0]).click(); }, j); await pg.waitForTimeout(1500);
  ok(await pg.evaluate(() => !!document.querySelector("#modal.open .film canvas")), `${tag} film speelt`); await pg.screenshot({ path: `${OUT}/${tag}-film.png` });
  await click("#aud"); await pg.waitForTimeout(100); await click("#skip"); await pg.waitForTimeout(250); m = await M();
  if (m && /After the film/.test(m.h1)) { ok(!bad(m.t), `${tag} foyer: ${m.t.slice(0, 140)}`); await pg.screenshot({ path: `${OUT}/${tag}-foyer.png` }); await click("[data-c]"); await pg.waitForTimeout(200); m = await M(); }
  ok(m && /Home/.test(m.t) && !bad(m.t), `${tag} uitslag: ${m && m.t.slice(0, 160)}`); await pg.screenshot({ path: `${OUT}/${tag}-end.png` }); await click("#nx"); return m ? m.t : "";
}

for (const ch of [1, 2, 3, 4]) {
  console.log("== Akte", ch); await start(ch);
  // elk beurt van deze Akte: programma niet leeg
  const P = await pg.evaluate(async () => { const k = await import("./js/kino.js"), d = await import("./js/data.js"), S = __akg.S, t0 = S.t, out = [];
    d.TURNS.forEach((T, t) => { if ((T.ch || 3) !== S.ch && !(S.ch === 4 && t >= d.turnIndex("1992-jan"))) return; if (T.end) return; S.t = t; const a = k.programme("col").length, b = S.ch >= 2 ? k.programme("intl").length : 1; if (!a || !b) out.push(T.key + ":" + a + "/" + b); });
    S.t = t0; return out; });
  ok(!P.length, `programma in elke beurt (leeg: ${P.join(", ") || "geen"})`);
  // avond: Colosseum via de plek in de wijk
  await pg.evaluate(() => { const S = __akg.S; S.day.part = "evening"; S.day.act = false; S.used.act = false; });
  await pg.evaluate(async () => (await import("./js/map.js")).spotView("kino")); let m = await M();
  ok(m && /Tonight/.test(m.h1) && m.films >= 1 && !bad(m.t), `Colosseum: ${m && m.films} films · ${m && m.t.slice(0, 120)}`); await pg.screenshot({ path: `${OUT}/k${ch}-prog.png` });
  // gerucht forceren (Akte I–III)
  const n0 = await pg.evaluate(async () => { const S = __akg.S, k = await import("./js/kino.js"); window.__mr = Math.random; Math.random = () => 0.05; return { rum: !!k._kino.rumour(), n: (S.kino || {}).n || 0 }; });
  await night(0, 1, `k${ch}a`);
  const k1 = await pg.evaluate(() => { Math.random = window.__mr; const S = __akg.S; return { n: S.kino.n, rum: JSON.stringify(S.kino.rum), act: S.day.act, used: S.used.act }; });
  ok(k1.n === n0.n + 1 && (k1.act || k1.used), `geteld en dagdeel gebruikt (${JSON.stringify(k1)})`);
  ok(n0.rum ? k1.rum !== "{}" : k1.rum === "{}", `gerucht ${n0.rum ? "gehoord" : "(niet in deze beurt)"}: ${k1.rum}`);
  // tweede keer dezelfde dag: geblokkeerd
  await pg.evaluate(async () => (await import("./js/map.js")).spotView("kino")); m = await M(); ok(m && m.films === 0 && /already/.test(m.t), "tweede avond geblokkeerd"); await click("#bk");
  // Kino International (als uitstap)
  if (ch >= 2) {
    await pg.evaluate(async () => { const S = __akg.S, A = await import("./js/triplife.js"); S.trip = { k: "fhain", act: 0 }; A.setV("fhain", S.ch >= 4 ? 5 : S.ch); A.tripTap("trip:fhain:kino"); }); m = await M();
    ok(m && /Tonight/.test(m.h1) && /International/.test(m.t) && m.films >= 1 && !bad(m.t), `International: ${m && m.t.slice(0, 120)}`); await pg.screenshot({ path: `${OUT}/k${ch}-intl.png` });
    if (ch === 4) { // 1992: Spur der Steine, met de regel van het gerucht
      await pg.evaluate(() => { __akg.S.kino.rum[2] = "note"; });
      const i = await pg.evaluate(() => [...document.querySelectorAll("#modal.open [data-f]")].findIndex(x => x.dataset.f === "spur92")); ok(i >= 0, "Spur der Steine in het International (1992)");
      const t = await night(i, 0, "k4spur"); ok(/cinema queue/.test(t), "1992: regel van het gerucht bij Spur der Steine"); }
    else await night(0, 0, `k${ch}i`);
    ok(await pg.evaluate(() => !__akg.S.trip || __akg.S.trip.act === 1), "uitstap afgerekend");
    const blk = await pg.evaluate(async () => { const S = __akg.S, A = await import("./js/triplife.js"); S.trip = { k: "fhain", act: 1 }; A.tripTap("trip:fhain:kino"); const n = document.querySelectorAll("#modal.open [data-f]:not([disabled])").length; __akg.closeModal(); return n; });
    ok(blk === 0, "International na een andere activiteit geblokkeerd");
    await pg.evaluate(() => { __akg.S.trip = null; });
  }
  // krant: In the cinemas
  const pk = await pg.evaluate(async () => (await import("./js/kino.js")).kinoListing()); ok(pk && !bad(pk), `krant: ${pk.replace(/\n/g, " | ")}`);
  // gezelschap per tijdvak
  const C = await pg.evaluate(async () => { const k = await import("./js/kino.js"), D = await import("./js/kinodata.js"); return k._kino.company({ ...D.FILMS.aschen3 }).map(c => c.t).join(", "); });
  ok(C && !bad(C), `gezelschap: ${C}`);
}
// 1992 Spur: regel van het gerucht stond in de uitslag
console.log(errs.length ? "KINO FOUT\n" + errs.join("\n") : "KINO OK");
await b.close(); process.exit(errs.length ? 1 : 0);
