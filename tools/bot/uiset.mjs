// Schermafdrukken voor een UI-herontwerp (aanvulling op uiwalk.mjs): titelscherm, gesprek met keuzes, kaartje met keuzes,
// tv, radio, krant, bioscoop, maandrapport, pop-up en dagovergang, per Akte. node tools/bot/uiset.mjs [aktes]   env: PORT, AKT, OUT, VW, VH
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const PORT = process.env.PORT || 8765, AKT = process.env.AKT || "/tmp/akt", OUT = process.env.OUT || "/tmp/uiset", URL = `http://localhost:${PORT}/index.html`;
const CHS = (process.argv[2] || "1,2,3,4").split(",").map(Number);
const fs = await import("fs"); fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: +process.env.VW || 390, height: +process.env.VH || 844 }, deviceScaleFactor: 1 });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ path: `${AKT}/package/${m[1]}` }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message));
const DOM = process.env.DOM === "1";   // DOM=1: ook de HTML van wat op het scherm staat (voor een herontwerp)
const dump = (n, dir) => DOM ? pg.evaluate(() => { const vis = e => e && getComputedStyle(e).display !== "none" && e.getClientRects().length; const b = document.body;
  return `<body data-mode="${b.dataset.mode || ""}" data-era="${b.dataset.era || ""}" class="${b.className}">\n` + ["#hud", "#nav", "#coach", "#sheet", "#modal", "#kader", "#popup", "#daycard", "#title", "#mini", "#toast", "#leave", "#viewBtn", "#abar"].map(s => document.querySelector(s)).filter(e => vis(e) && (e.id !== "sheet" || e.classList.contains("open"))).map(e => e.outerHTML.replace(/src="data:[^"]{60,}"/g, 'src="data:…"')).join("\n\n") + "\n</body>"; }).then(h => fs.writeFileSync(`${dir}/${n}.html`, h)) : null;
const shot = async n => { await pg.waitForTimeout(600); await pg.screenshot({ path: `${OUT}/${n}.png` }); await dump(n, OUT); console.log("  " + n); };
const clear = () => pg.evaluate(() => { __akg.closeModal(); __akg.closeSheet && __akg.closeSheet(); __akg.S.queue.length = 0; });
const safe = async (n, fn) => { try { await fn(); } catch (e) { errs.push(`${n}: ${e.message.split("\n")[0]}`); } };

// titelscherm
await pg.goto(URL); await pg.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); await pg.goto(URL); await pg.waitForTimeout(6000); await shot("00-title");

const TALK = { 1: { src: "story", key: "1961-sepb", idx: 0 }, 2: { src: "quest", key: "u1", qid: "u1" }, 3: { src: "quest", key: "v1", qid: "v1" }, 4: { src: "quest", key: "ep2", qid: "ep2" } };
for (const ch of CHS) {
  console.log("Akte", ch); const A = `a${ch}`;
  await pg.goto(URL.replace(/index.*/, "css/fonts.css")); await pg.evaluate(ch => { localStorage.clear(); sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch })); }, ch); await pg.goto(URL);
  await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(1500);
  await shot(`${A}-01-briefing`); await clear();
  await safe("talk", async () => {
    await pg.evaluate(q => { __akg.S.queue.push(q); __akg.openEvent(q); }, TALK[ch]); await pg.waitForTimeout(2500); await shot(`${A}-02-gesprek`);
    for (let i = 0; i < 12; i++) { const c = await pg.evaluate(() => document.querySelectorAll("#modal.open .ch").length); if (c) break; await pg.evaluate(() => { const x = document.querySelector("#modal.open #nx"); if (x) x.click(); }); await pg.waitForTimeout(900); }
    await pg.waitForTimeout(1200); await shot(`${A}-03-gesprek-keuzes`); });
  await clear();
  await safe("media", async () => {
    for (const [k, n] of [["s_tv", "04-tv"], ["s_radio", "05-radio"]]) { await pg.evaluate(async k => (await import("./js/media.js")).mediaHome(k), k); await shot(`${A}-${n}`); await pg.evaluate(() => { const r = document.querySelector("#modal.open .mrow:not(.west)"); if (r) r.click(); }); await pg.waitForTimeout(400); await shot(`${A}-${n}-aan`); await clear(); }
    await pg.evaluate(async () => (await import("./js/paper.js")).readPaper(__akg.S.civ ? "home" : "office")); await shot(`${A}-06-krant`); await clear();
    await pg.evaluate(async () => (await import("./js/kino.js")).kinoNight("col", {})); await shot(`${A}-07-bioscoop`); await clear(); });
  await safe("popup", async () => { await pg.evaluate(() => __akg.popup({ k: "quest", kicker: "New Auftrag", title: "The typing pool", sub: "Kessler wants it done by Friday." })); await shot(`${A}-08-popup`); });
  await safe("daycard", async () => { await clear(); await pg.evaluate(() => __akg.nextDay()); await pg.waitForTimeout(150); await shot(`${A}-09-dagovergang`); });
  await pg.waitForTimeout(2500); await clear();
  if (ch < 4) await safe("rapport", async () => { await pg.evaluate(() => __akg.monthReport(() => {})); await shot(`${A}-10-maandrapport`); await clear(); });
}
console.log(errs.length ? "UISET FOUT\n" + errs.join("\n") : "UISET OK");
await b.close();
