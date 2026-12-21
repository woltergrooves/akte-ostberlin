// W2b + X3b: de rij, ruilen, Trabant, telefoon, Household-blok, tussenstuk; banden (keuzelijst en met klok).
// CH=1|2|3 [PART=queue|wish|car|tel|tape|all] [CLOCK=1] PORT= AKT= OUT= node tools/bot/short.mjs → /tmp/w2b
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const fs = await import("fs"), OUT = process.env.OUT || "/tmp/w2b", AKT = process.env.AKT || "/tmp/akt", CH = +(process.env.CH || 1), PART = process.env.PART || "all"; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(AKT + "/package/" + m[1]) }); });
const pg = await ctx.newPage(), errs = []; pg.on("pageerror", e => errs.push(e.message));
await pg.addInitScript(([ch, clk]) => { if (!sessionStorage.getItem("akte-fresh")) sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch })); if (clk) { Object.defineProperty(navigator, "webdriver", { get: () => false }); globalThis.__tapeSpeed = 1; } }, [CH, !!process.env.CLOCK]);
await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && __akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(1500);
await pg.evaluate(() => { __akg.closeModal(); __akg.closeSheet(); __akg.S.queue.length = 0; });
const tag = `ch${CH}`, log = (...a) => console.log(tag, ...a);
const txt = () => pg.evaluate(() => (document.querySelector("#modal .result") || {}).innerText || "");
const clickN = async n => pg.evaluate(n => { const c = [...document.querySelectorAll("#modal .ch:not([disabled])")]; if (c[n]) { c[n].click(); return true; } const nx = document.querySelector("#modal #nx"); if (nx) { nx.click(); return true; } return false; }, n);
const has = p => PART === "all" || PART === p;

if (has("queue")) for (const mode of [0, 1, "card"]) {
  await pg.evaluate(async () => (await import("./js/short.js")).queueGame("bananas", r => { window.__qr = r; }));
  for (let k = 0; k < 8; k++) { await pg.waitForTimeout(150); if (k === 0 && mode === 0) await pg.screenshot({ path: `${OUT}/${tag}-queue.png` });
    const ok = await pg.evaluate(mode => { const c = [...document.querySelectorAll("#modal .ch")]; if (!c.length) return false; const card = c.find(x => x.dataset.k === "card"); (mode === "card" ? card : (c[mode] && c[mode] !== card ? c[mode] : c[0])).click(); return true; }, mode); if (!ok) break; }
  const r = await pg.evaluate(() => window.__qr); log("queue", mode, JSON.stringify({ got: r.got, flash: r.flash, e: r.e }), "\n  " + r.text.split("\n")[0]);
  await pg.evaluate(() => __akg.closeModal());
}
if (has("queue")) {   // via de Kaufhalle-route (met afrekenen)
  await pg.evaluate(async () => { __akg.S.buck = "tinned pineapple"; (await import("./js/short.js")).kaufQueue("tinned pineapple"); });
  for (let k = 0; k < 8; k++) { await pg.waitForTimeout(150); if (!(await clickN(0))) break; if (/Your turn|Sold out/.test(await pg.evaluate(() => (document.querySelector("#modal h1") || {}).innerText || ""))) break; }
  log("kauf", JSON.stringify(await pg.evaluate(() => ({ h: document.querySelector("#modal h1")?.innerText, part: __akg.S.day.part, vk: __akg.S.short.vk, buck: __akg.S.inv.buck }))));
  await pg.evaluate(() => __akg.closeModal());
  const g = await pg.evaluate(async () => { __akg.S.short.vk = 2; __akg.S.short.cT = -1; return (await import("./js/short.js")).counterGift(); }); log("gift", g && g.split("\n")[0]);
}
if (has("wish")) for (const way of ["pay", "rank"]) {
  await pg.evaluate(way => { const S = __akg.S; if (S.short) delete S.short.wish; S.inv.kaffee = 1; S.inv.dm = 1; window.__way = way; }, way);
  for (let s = 0; s < 4; s++) {
    const row = await pg.evaluate(async () => { const m = await import("./js/short.js"); const r = m.wishRow(); return r && r.t; });
    await pg.evaluate(async () => { const S = __akg.S; if (S.short.wish) S.short.wish.day = -1; (await import("./js/short.js")).wishVisit(); }); await pg.waitForTimeout(250);
    if (s === 0 && way === "pay") await pg.screenshot({ path: `${OUT}/${tag}-wish.png` });
    const t = await txt(); const act = await pg.evaluate(way => { const want = way === "rank" ? "rank" : (document.querySelector("#modal [data-a=pay]") ? "pay" : "ask"); const b = document.querySelector(`#modal [data-a=${want}]`); if (!b) return "none"; b.click(); return want; }, way);
    await pg.waitForTimeout(250); const r = await txt(); log("wish", way, s, row, act, "\n  " + t.split("\n")[0], "\n  → " + r.split("\n")[0]);
    await pg.evaluate(() => __akg.closeModal());
    if (await pg.evaluate(() => __akg.S.short.wish.done)) break;
  }
  log("wish end", JSON.stringify(await pg.evaluate(() => ({ w: __akg.S.short.wish, fam: __akg.S.gezin, half: __akg.S.day.half, part: __akg.S.day.part }))));
}
if (has("car")) {
  await pg.evaluate(async () => { const S = __akg.S; if (S.short) { delete S.short.car; delete S.short.carGot; } (await import("./js/short.js")).carSign(); }); await pg.waitForTimeout(200);
  log("car", (await txt()).split("\n")[0]); await pg.evaluate(() => document.querySelector("#modal #ys").click()); await pg.waitForTimeout(300);
  const c = await pg.evaluate(async () => { const S = __akg.S, m = await import("./js/short.js"); const due = S.short.car.due; S.short.car.due = 100; m.carCheck(); const got = S.short.carGot; S.short.carGot = 0; S.short.car.due = due; return { due, got, lines2: m.shortLines(2), lines3: m.shortLines(3), lines4: (S.short.carGot = 0, m.shortLines(4)) }; });
  log("car2", JSON.stringify(c)); await pg.evaluate(() => { __akg.closeModal(); });
}
if (has("tel") && CH === 1) for (const how of ["list", "kes"]) {
  await pg.evaluate(async () => { const S = __akg.S; if (S.short) delete S.short.tel; (await import("./js/short.js")).telApply(); }); await pg.waitForTimeout(200);
  await pg.evaluate(how => document.querySelector(`#modal #${how}`).click(), how); await pg.waitForTimeout(200);
  log("tel", how, (await txt()).split("\n")[0], JSON.stringify(await pg.evaluate(async () => ({ tel: __akg.S.short.tel, l2: (await import("./js/short.js")).shortLines(2).find(l => l[0] === "The telephone") }))));
  await pg.evaluate(() => __akg.closeModal());
}
if (has("wish") || has("car")) {   // Household in het Dienstbuch
  await pg.evaluate(() => { __akg.openDienstbuch("akte", "family"); }); await pg.waitForTimeout(500);
  await pg.screenshot({ path: `${OUT}/${tag}-household.png` });
  log("household", JSON.stringify(await pg.evaluate(() => [...document.querySelectorAll(".dbbody h3, .dbbody .row b, .dbbody .act b")].map(x => x.innerText).slice(-8))));
  await pg.evaluate(() => __akg.closeSheet());
}
if (has("tape")) {
  const pre = await pg.evaluate(() => { const S = __akg.S, b = Object.keys(S.people.reduce((a, p) => (a[p.home] = 1, a), {}))[0]; S.bugs[b] = S.t; const p = S.people.find(p => p.id.startsWith("p") && p.status === "vrij"); S.taps[p.id] = S.t; S.tape12 = -1; S.day.half = false; S.day.part = "morning"; if (S.days[S.day.i].free) { const i = S.days.findIndex(d => !d.free); S.day.i = i; } return b; });
  const due = await pg.evaluate(async () => { const m = await import("./js/opstape.js"); return [m.tapeDue(), (m.tapeRow() || {}).t]; }); log("tape due", JSON.stringify(due), pre);
  await pg.evaluate(async () => (await import("./js/opstape.js")).tapeDesk()); await pg.waitForTimeout(400);
  await pg.screenshot({ path: `${OUT}/${tag}-tape-0.png` });
  if (process.env.CLOCK) {
    for (let k = 0; k < 6; k++) {
      const kind = await pg.evaluate(() => document.querySelector("#tpAct [data-a=sharp]") ? "amb" : "");
      if (k === 1 && await pg.locator("#tpAct [data-a=rew]").count()) { await pg.evaluate(() => document.querySelector("#tpAct [data-a=rew]").click()); await pg.waitForTimeout(800); if (k === 1) await pg.screenshot({ path: `${OUT}/${tag}-tape-rew.png` }); }
      await pg.evaluate(k => document.querySelector(`#tpAct [data-a=${k % 2 ? "type" : document.querySelector("#tpAct [data-a=sharp]") ? "sharp" : "out"}]`).click(), k); await pg.waitForTimeout(200);
      log("frag", k, kind);
    }
  } else { for (let k = 0; k < 7; k++) { await pg.waitForTimeout(150); if (!(await clickN(process.env.ALLTYPE ? 0 : k % 2))) break; } }
  await pg.waitForTimeout(400); await pg.screenshot({ path: `${OUT}/${tag}-tape-end.png` });
  log("tape end", JSON.stringify(await pg.evaluate(() => ({ t: (document.querySelector("#modal .result") || {}).innerText, pad: __akg.S.tapePad, half: __akg.S.day.half, done: __akg.S.tape12 === __akg.S.t, inbox: __akg.S.inbox.filter(i => /Abschrift/.test(i.title)).map(i => i.title) })), null, 1));
  await pg.evaluate(async () => { __akg.closeModal(); __akg.S.tapePad = 1; Math.random = () => 0.1; (await import("./js/opstape.js")).tapeMonth(); }); log("auswertung", JSON.stringify(await pg.evaluate(() => __akg.S.inbox.filter(i => i.title === "Auswertung").length)));
}
console.log(errs.join("\n") || "no errors"); await b.close();
