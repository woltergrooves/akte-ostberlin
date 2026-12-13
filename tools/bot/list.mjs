// Q3a-test: kaart „zeven“ (7-10-89) → de lijst (stempels) → resultaat → candles89 (regel {L}).
// node tools/bot/list.mjs [desk|home|refuse] [take|watch|strike|mix]   — vereist sync.sh + http-server op 8765.
// Met CLOCK=1 draait de echte klok (forceert geen webdriver-uitzondering) en wacht de test tot Fuchs aan de deur staat.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const MODE = process.argv[2] || "desk", ST = process.argv[3] || "mix", OUT = process.env.OUT || "/tmp/q3a";
const fs = await import("fs"); fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, (r) => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync("/tmp/akt/package/" + m[1]) }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error") errs.push("CONSOLE " + m.text()); });
await pg.addInitScript(() => { try { sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 3 })); } catch (e) {} });
if (process.env.CLOCK) await pg.addInitScript(() => Object.defineProperty(navigator, "webdriver", { get: () => false }));
await pg.goto("http://localhost:8765/index.html"); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 60000 });
await pg.waitForTimeout(1500); await pg.evaluate(() => __akg.closeModal());
// voorbereiding: een IM, dikke dossiers, de vrijwilligers gespeeld
await pg.evaluate(() => { const S = __akg.S; const ps = S.people.filter(p => p.status === "vrij"); ps.slice(0, 6).forEach((p, i) => p.pages = 30 - i);
  const im = ps[7]; if (im) __akg.makeIM(im); S.quests.vol4 = { s: 9, done: true, t: S.t }; });
const click = sel => pg.evaluate(sel => { const b = document.querySelector(sel); if (b) b.click(); return !!b; }, sel);
await pg.evaluate(() => { const S = __akg.S; const idx = 0; const q = { src: "story", key: "1989-okt", idx }; S.queue.push(q); __akg.openEvent(q); });
await pg.waitForTimeout(800); await pg.screenshot({ path: `${OUT}/0-card.png` });
const k = { desk: 0, home: 1, refuse: 2 }[MODE];
await pg.evaluate(k => document.querySelectorAll("button.ch")[k].click(), k);
await pg.waitForTimeout(600); console.log("result:", await pg.evaluate(() => (document.querySelector(".result") || {}).textContent));
await click("#nx"); await pg.waitForTimeout(700);
if (MODE === "desk") {
  for (let i = 0; i < 20; i++) {
    const s = await pg.evaluate(() => ({ st: document.querySelector(".stamp")?.textContent, h1: document.querySelector("#modalCard h1")?.textContent, kick: document.querySelector(".kicker")?.textContent, n: document.querySelectorAll("[data-s]").length }));
    if (!s.n) break;
    if (i === 0 || i === 5) await pg.screenshot({ path: `${OUT}/card${i}.png` });
    console.log(s.kick, "|", s.h1);
    if (process.env.CLOCK) { await pg.waitForTimeout(80000); break; }
    const pick = ST === "mix" ? ["take", "watch", "strike"][i % 3] : ST;
    await pg.evaluate(p => { const b = document.querySelector(`[data-s="${p}"]`) || document.querySelector("[data-s]"); b.click(); }, pick);
    await pg.waitForTimeout(250);
  }
  await pg.waitForTimeout(400); await pg.screenshot({ path: `${OUT}/summary.png` });
  console.log("summary:", await pg.evaluate(() => document.querySelector("#modalCard h1")?.textContent + " | " + document.querySelector(".result")?.textContent));
  await click("#nx"); await pg.waitForTimeout(400);
}
console.log("list89", JSON.stringify(await pg.evaluate(() => __akg.S.tunnel.list89)));
console.log("gunst/gew/fuchs", await pg.evaluate(() => [__akg.S.gunst, __akg.S.geweten, __akg.S.fuchs].join("/")));
// candles89: regel met {L}
await pg.evaluate(() => { __akg.closeModal(); const S = __akg.S; S.quests.v8 = { s: 2, t: S.t }; const q = { src: "quest", key: "v8b", qid: "v8" }; S.queue.push(q); __akg.openEvent(q); });
await pg.waitForFunction(() => document.querySelector("#modal").classList.contains("k-talk"), null, { timeout: 8000 });
const seen = [];
for (let i = 0; i < 80; i++) { await pg.waitForTimeout(120);
  const t = await pg.evaluate(() => [...document.querySelectorAll("#modal .tkline, #modal .tkbox")].map(x => x.textContent).join(" ¦ "));
  if (process.env.DBG) console.log("T", i, t.slice(0, 160));
  if (/stamped at four|with candle/.test(t) && !seen.length) { seen.push(t.match(/By the lorries[^¦]*|Fuchs wrote[^¦]*/g)); await pg.screenshot({ path: `${OUT}/candles.png` }); }
  if (await pg.evaluate(() => document.querySelectorAll(".tko").length)) break;
  await pg.evaluate(() => { const b = document.querySelector("#nx"); if (b && !b.hidden) { b.click(); b.click(); } }); }
console.log("candles:", JSON.stringify(seen));
console.log(errs.slice(0, 10).join("\n") || "no errors");
await b.close();
