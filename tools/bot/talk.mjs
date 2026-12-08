// D1-test: speelt de gesprekken midnight61 (Thomas) en lamp61 (Gerd) op 390×844, met schermafdrukken.
// node tools/bot/talk.mjs [pad: 0|1|2]  — pad kiest per keuzemoment de n-de optie (begrensd). Vereist sync.sh + http-server.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const PATH = +(process.argv[2] || 0), OUT = process.env.OUT || "/tmp/d1";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const fs = await import("fs");
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, (r) => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync("/tmp/akt/package/" + m[1]) }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error") errs.push("CONSOLE " + m.text()); });
await pg.addInitScript(() => { try { sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 1 })); } catch (e) {} });
await pg.goto("http://localhost:8765/index.html"); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 60000 });
await pg.waitForTimeout(1500);
await pg.evaluate(() => __akg.closeModal());
let shot = 0;
async function play(open, tag) {
  await pg.evaluate(open);
  for (let i = 0; i < 80; i++) {
    await pg.waitForTimeout(120);
    const s = await pg.evaluate(() => { const m = document.querySelector("#modal"); const t = m.classList.contains("k-talk"); return { talk: t, open: m.classList.contains("open"), line: (document.querySelector(".tkline") || {}).textContent, opts: [...document.querySelectorAll(".tko")].map(b => b.textContent), note: !!document.querySelector(".tknote:not([hidden])"), h1: (document.querySelector("#modalCard h1") || {}).textContent }; });
    if (!s.talk) { console.log(tag, "END →", s.h1); await pg.screenshot({ path: `${OUT}/${tag}-end.png` }); await pg.evaluate(() => { const b = document.querySelector("#nx"); if (b) b.click(); }); break; }
    if (s.opts.length) { await pg.waitForTimeout(600); await pg.screenshot({ path: `${OUT}/${tag}-${shot++}.png` }); const k = Math.min(PATH, s.opts.length - 1); console.log(tag, "OPTS", s.opts.join(" | "), "→", s.opts[k]); await pg.locator(".tko").nth(k).click(); continue; }
    await pg.waitForTimeout(900); await pg.evaluate(() => { const t = document.querySelector(".tkline"); if (t && [...t.querySelectorAll("i")].some(i => !i.classList.contains("v"))) document.querySelector("#nx").click(); }); await pg.waitForTimeout(250);
    if (await pg.evaluate(() => !!document.querySelector(".tknote:not([hidden])"))) { await pg.screenshot({ path: `${OUT}/${tag}-${shot++}.png` }); await pg.locator(".tknote").click(); }
    console.log(tag, "LINE", s.line);
    await pg.evaluate(() => { const b = document.querySelector("#nx"); if (b && !b.hidden) b.click(); });
  }
}
await play(() => { const S = __akg.S; const q = { src: "story", key: "1961-sepb", idx: 0 }; S.queue.push(q); __akg.openEvent(q); }, "thomas");
await pg.waitForTimeout(400);
await play(() => { const S = __akg.S; const q = { src: "quest", key: "t2gerd", qid: "t2", ctx: { X: "test {X}" } }; S.queue.push(q); __akg.openEvent(q); }, "gerd");
console.log("notes", JSON.stringify(await pg.evaluate(() => __akg.S.notes)), "bond", JSON.stringify(await pg.evaluate(() => __akg.S.bond)), "flags", JSON.stringify(await pg.evaluate(() => Object.keys(__akg.S.flags).filter(k => /61/.test(k)))));
console.log(errs.slice(0, 10).join("\n") || "no errors");
await b.close();
