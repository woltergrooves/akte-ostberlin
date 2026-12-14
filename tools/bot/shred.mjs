// Q4a-test: kaart „muur“ (9-11-89) → shredder (klok of keuzelijst) / Bornholmer Straße → samenvatting → files92.
// node tools/bot/shred.mjs [shred|walk]   — vereist sync.sh + http-server op 8765. CLOCK=1 = de echte werktafel (versneld ×6).
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const MODE = process.argv[2] || "shred", OUT = process.env.OUT || "/tmp/q4a";
const fs = await import("fs"); fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, (r) => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync("/tmp/akt/package/" + m[1]) }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error") errs.push("CONSOLE " + m.text()); });
await pg.addInitScript(() => { try { sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 3 })); } catch (e) {} });
if (process.env.CLOCK) await pg.addInitScript(() => { Object.defineProperty(navigator, "webdriver", { get: () => false }); globalThis.__shredSpeed = 6; });
await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 60000 });
await pg.waitForTimeout(1500); await pg.evaluate(() => __akg.closeModal());
// voorbereiding: IM's (één met doelwit), dikke dossiers, de lijst, de doos nog in huis
await pg.evaluate(() => { const S = __akg.S; const ps = S.people.filter(p => p.status === "vrij"); ps.slice(0, 6).forEach((p, i) => p.pages = 40 - i * 3);
  [ps[7], ps[8]].forEach(p => p && __akg.makeIM(p)); if (ps[7]) ps[7].assign = ps[0].id;
  S.tunnel ||= {}; S.tunnel.folder89 = "archive"; S.tunnel.list89 = { by: "you", took: [ps[1].name], watch: [], struck: [], jens: "watch", im: null };
  S.fates[ps[1].id] = "Taken in near the Gethsemanekirche on 7 October 1989. Held until the early hours of the 9th. In 1992 read whose list it was.";
  S.flags._mauerFilm = true; });
const click = sel => pg.evaluate(sel => { const b = document.querySelector(sel); if (b) b.click(); return !!b; }, sel);
await pg.evaluate(() => { const S = __akg.S; const q = { src: "story", key: "1989-nov", idx: 0 }; S.queue.push(q); __akg.openEvent(q); });
await pg.waitForTimeout(800);
await pg.evaluate(k => document.querySelectorAll("button.ch")[k].click(), MODE === "walk" ? 2 : 0);
await pg.waitForTimeout(600); await click("#nx"); await pg.waitForTimeout(700);
await pg.screenshot({ path: `${OUT}/0-desk.png` });
if (MODE === "shred" && process.env.CLOCK) {
  let jams = 0, stalls = 0, tears = 0;
  for (let i = 0; i < 400; i++) {
    const s = await pg.evaluate(() => ({ list: !!document.getElementById("shList"), jam: !!document.querySelector('[data-a="jam"]'), tear: !!document.querySelector('[data-a="tear"]'), cur: document.getElementById("shName")?.textContent, clk: document.getElementById("shClk")?.textContent }));
    if (!s.list) break;
    if (s.jam) { jams++; if (jams === 1) await pg.screenshot({ path: `${OUT}/1-jam.png` }); await click('[data-a="jam"]'); }
    else if (s.tear) { tears++; if (!stalls++) await pg.screenshot({ path: `${OUT}/2-stall.png` }); await click('[data-a="tear"]'); }
    else if (s.cur === "—") await click("#shList [data-f]:not([disabled])");
    await pg.waitForTimeout(150);
  }
  console.log("jam taps", jams, "tear taps", tears);
} else if (MODE === "shred") {
  await pg.evaluate(() => [...document.querySelectorAll("[data-f]")].slice(0, 4).forEach(b => b.click()));
  await pg.waitForTimeout(200); await pg.evaluate(() => { const b = [...document.querySelectorAll("[data-f]")].find(b => b.dataset.f === "list89"); b && b.click(); });
  await click("#go");
}
await pg.waitForTimeout(500); await pg.screenshot({ path: `${OUT}/3-summary.png` });
console.log("summary:", await pg.evaluate(() => document.querySelector("#modalCard h1")?.textContent + " | " + [...document.querySelectorAll(".ep-item")].map(x => x.textContent).join(" / ")));
console.log("shredded", JSON.stringify(await pg.evaluate(() => [__akg.S.shredded, __akg.S.torn, __akg.S.tunnel.folder89, __akg.S.tunnel.shred89, __akg.S.tunnel.list89.shred])));
console.log("files92", JSON.stringify(await pg.evaluate(() => __akg.cast.files92().map(x => [x.code, x.end, x.lines]))));
await click("#nx"); await pg.waitForTimeout(1500);
console.log(errs.slice(0, 10).join("\n") || "no errors");
await b.close();
