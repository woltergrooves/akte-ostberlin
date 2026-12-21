// W2a + X3a: avondeten thuis per tijdvak, en Stelle 12 (met en zonder klok).
// CH=1|2|3|4 [WED=1] [POST=1] [CLOCK=1] PORT= AKT= node tools/bot/home.mjs → /tmp/w2a
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const fs = await import("fs"), OUT = process.env.OUT || "/tmp/w2a", AKT = process.env.AKT || "/tmp/akt", CH = +(process.env.CH || 1); fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(AKT + "/package/" + m[1]) }); });
const pg = await ctx.newPage(), errs = []; pg.on("pageerror", e => errs.push(e.message));
await pg.addInitScript(([ch, clk]) => { if (!sessionStorage.getItem("akte-fresh")) sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch })); if (clk) { Object.defineProperty(navigator, "webdriver", { get: () => false }); globalThis.__postSpeed = 1; } }, [CH, !!process.env.CLOCK]);
await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && __akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(1500);
await pg.evaluate(() => { __akg.closeModal(); __akg.closeSheet(); __akg.S.queue.length = 0; });
if (process.env.WED) await pg.evaluate(() => { __akg.S.quests.t4b = { s: 9, done: true }; });
const tag = `ch${CH}${process.env.WED ? "w" : ""}`;
const click = async () => pg.evaluate(() => { const ch = document.querySelector("#modal .ch:not([disabled])"), nx = document.querySelector("#modal #nx"); if (ch) { ch.click(); return "ch"; } if (nx) { nx.click(); return "nx"; } return ""; });
if (!process.env.POST) {
  for (let n = 0; n < 2; n++) {
    const d0 = await pg.evaluate(() => __akg.S.day.i), f0 = await pg.evaluate(() => __akg.S.gezin);
    await pg.evaluate(() => __akg.endDay()); await pg.waitForTimeout(300);
    await pg.evaluate(() => document.querySelector("#modal #home").click()); await pg.waitForTimeout(1200);
    await pg.screenshot({ path: `${OUT}/${tag}-${n}-talk.png` });
    const said = [];
    for (let k = 0; k < 30; k++) { const t = await pg.evaluate(() => (document.querySelector("#modal .tkline") || document.querySelector("#modal .result") || {}).innerText || ""); if (t && said[said.length - 1] !== t) said.push(t); if (await pg.evaluate(() => /Good night/i.test((document.querySelector("#modal #nx") || {}).innerText || ""))) { await pg.screenshot({ path: `${OUT}/${tag}-${n}-end.png` }); await click(); break; } const r = await click(); if (!r) break; await pg.waitForTimeout(450); }
    await pg.waitForTimeout(3200); await pg.evaluate(() => { const d = document.querySelector("#daycard"); if (d) d.click(); __akg.closeModal(); __akg.S.queue.length = 0; }); await pg.waitForTimeout(400);
    const st = await pg.evaluate(() => ({ i: __akg.S.day.i, part: __akg.S.day.part, fam: __akg.S.gezin, used: (__akg.S.home || {}).used, mode: document.body.dataset.mode }));
    console.log(tag, n, JSON.stringify({ d0, f0, ...st }), "\n  " + said.join("\n  "));
  }
  await pg.evaluate(() => { __akg.closeModal(); }); await pg.waitForTimeout(600); await pg.screenshot({ path: `${OUT}/${tag}-flat.png` });
} else {
  await pg.evaluate(() => { const S = __akg.S; if (S.day.i < 1) { S.day.i = 1; } S.day.part = "morning"; S.day.half = false; S.post12 = -1; const p = S.people.find(p => p.traits.some(t => ["westfam", "rias", "kerk", "schulden", "affaire", "zwart", "klager", "vlucht"].includes(t))); S.people.forEach(q => { if (q === p || Math.random() < 0.3) q.pages = Math.max(q.pages || 0, 3); }); __akg.refresh(); });
  const due = await pg.evaluate(async () => { const m = await import("./js/opspost.js"); return [m.postDue(), (__akg.guideTop() || {}).t]; }); console.log("due", JSON.stringify(due));
  await pg.evaluate(async () => (await import("./js/opspost.js")).postDesk()); await pg.waitForTimeout(500); await pg.screenshot({ path: `${OUT}/post-${process.env.CLOCK ? "clock" : "pick"}-0.png` });
  if (process.env.CLOCK) {
    for (let n = 0; n < 3; n++) {
      const box = await pg.locator("#pmAct [data-a=steam]").boundingBox(); await pg.mouse.move(box.x + 20, box.y + 10); await pg.mouse.down(); await pg.waitForTimeout(n === 2 ? 1500 : 950); await pg.mouse.up();
      if (n === 0) await pg.screenshot({ path: `${OUT}/post-clock-steam.png` });
      await pg.evaluate(() => document.querySelector("#pmAct [data-a=lift]").click()); await pg.waitForTimeout(200);
      await pg.evaluate(() => document.querySelector("#pmAct [data-k='1']").click()); await pg.waitForTimeout(150); if (n === 0) await pg.screenshot({ path: `${OUT}/post-clock-read.png` });
      await pg.evaluate(() => document.querySelector("#pmAct [data-a=read]").click()); await pg.waitForTimeout(150);
      if (await pg.locator("#pmAct [data-a=m]").count()) await pg.evaluate(() => document.querySelector("#pmAct [data-a=l]").click());
      await pg.evaluate(() => document.querySelector("#pmAct [data-a=close]").click()); await pg.waitForTimeout(300);
    }
  } else { for (let k = 0; k < 4; k++) { await click(); await pg.waitForTimeout(300); } }
  await pg.waitForTimeout(400); await pg.screenshot({ path: `${OUT}/post-${process.env.CLOCK ? "clock" : "pick"}-end.png` });
  const st = await pg.evaluate(() => ({ t: (document.querySelector("#modal .result") || {}).innerText, part: __akg.S.day.part, half: __akg.S.day.half, label: __akg.clock.clockLabel(), inbox: __akg.S.inbox.filter(i => i.k === "post").map(i => i.title), due: __akg.S.post12 === __akg.S.t }));
  console.log(JSON.stringify(st, null, 1));
}
console.log(errs.join("\n") || "no errors"); await b.close();
