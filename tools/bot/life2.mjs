// X3c + W2c + W2d: donkere kamer, cursus, Skat, een dag buiten, thuis botsen. CH=1|2|3 [CLOCK=1] PORT= AKT= OUT= node tools/bot/life2.mjs → /tmp/w2c
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const fs = await import("fs"), OUT = process.env.OUT || "/tmp/w2c", AKT = process.env.AKT || "/tmp/akt", CH = +(process.env.CH || 1); fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(AKT + "/package/" + m[1]) }); });
const pg = await ctx.newPage(), errs = []; pg.on("pageerror", e => errs.push(e.message));
await pg.addInitScript(([ch, clk]) => { if (!sessionStorage.getItem("akte-fresh")) sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch })); if (clk) { Object.defineProperty(navigator, "webdriver", { get: () => false }); globalThis.__labSpeed = 4; } }, [CH, !!process.env.CLOCK]);
await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && __akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(1500);
await pg.evaluate(() => { __akg.closeModal(); __akg.closeSheet(); __akg.S.queue.length = 0; });
const tag = `ch${CH}`, log = (...a) => console.log(tag, ...a);
const res = () => pg.evaluate(() => ((document.querySelector("#modal h1") || {}).innerText || "") + " · " + ((document.querySelector("#modal .result") || {}).innerText || "").split("\n")[0].slice(0, 140));
const open = () => pg.evaluate(() => document.querySelector("#modal").classList.contains("open"));
// klik: eerste .ch (of #nx); bij de talk-motor #nx tot de keuzes
async function drive(n = 40, pick = 0, shot) {
  for (let k = 0; k < n; k++) { await pg.waitForTimeout(220); if (!(await open())) return;
    if (shot && k === shot.k) await pg.screenshot({ path: `${OUT}/${tag}-${shot.n}.png` });
    await pg.evaluate(pick => { const c = [...document.querySelectorAll("#modal .ch:not([disabled])")]; const nx = document.querySelector("#modal #nx:not([disabled])");
      const unpicked = c.filter(x => x.classList.contains("pick") && x.dataset.c && !document.querySelector(`#modal .pick.on[data-c="${x.dataset.c}"]`));
      if (unpicked.length) return unpicked[0].click();
      if (c.length && !c.every(x => x.dataset.c)) return (c[pick] || c[0]).click(); if (nx) nx.click(); }, pick); }
}
// donkere kamer: maak een kandidaat
await pg.evaluate(() => { const S = __akg.S; const p = S.people.find(p => p.status !== "im"); p.traits = [...new Set([...(p.traits || []), "westfam", "affaire"])]; p.pages = Math.max(1, p.pages || 0); delete p.known.westfam; delete p.known.affaire; S.day.i = 3; S.lab12 = -1; S.day.part = "morning"; });
log("labRow", await pg.evaluate(async () => { const m = await import("./js/opsphoto.js"); const r = m.labRow(); return r && r.t; }));
await pg.evaluate(async () => (await import("./js/opsphoto.js")).labDesk());
if (process.env.CLOCK) { for (let k = 0; k < 60; k++) { await pg.waitForTimeout(150); if (k === 2) await pg.screenshot({ path: `${OUT}/${tag}-dark.png` });
  const ok = await pg.evaluate(() => { const r = document.querySelector("#modal [data-a=rock]"); if (r) { r.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); setTimeout(() => { r.dispatchEvent(new PointerEvent("pointerup", { bubbles: true })); const f = document.querySelector("#modal [data-a=fix]"); f && f.click(); }, 260); return "dev"; } const o = document.querySelector("#modal [data-a=opt],#modal [data-a=skip]"); if (o) { o.click(); return "pick"; } return document.querySelector("#modal h1")?.innerText; }); if (ok === "The prints") break; } }
else await drive(10, 0, { k: 0, n: "dark" });
log("lab", await res()); await pg.evaluate(() => __akg.closeModal());
// cursus
if (CH >= 2 && process.env.CLOCK) { await pg.evaluate(() => { __akg.S.disg = null; __akg.S.day.part = "morning"; });
  log("disgRow", await pg.evaluate(async () => { const r = (await import("./js/opsphoto.js")).disgRow(); return r && r.t; }));
  await pg.evaluate(async () => (await import("./js/opsphoto.js")).disgCourse()); await drive(40, 0, { k: 2, n: "disg" }); log("disg", JSON.stringify(await pg.evaluate(() => __akg.S.disg)), await res()); await pg.evaluate(() => __akg.closeModal()); }
// Skat
for (const k of [0, 1]) {
  await pg.evaluate(() => { const S = __akg.S; S.day.part = "evening"; if (S.skat) { S.skat.n = {}; S.skat.last = null; } });
  log("skatRow", await pg.evaluate(async () => { const r = (await import("./js/weekend.js")).skatRow(); return r && r.t; }));
  await pg.evaluate(async () => (await import("./js/weekend.js")).skatEvening()); await pg.waitForFunction(() => document.querySelector("#modal").classList.contains("open"), null, { timeout: 8000 }); await drive(30, k ? 1 : 2, { k: 1, n: "skat" + k });
  log("skat", k, JSON.stringify(await pg.evaluate(() => ({ tr: __akg.S.skat.tr, pts: __akg.S.skat.pts, late: __akg.S.clash && __akg.S.clash.late }))));
}
// een dag buiten
await pg.evaluate(() => { const S = __akg.S; const i = S.days.findIndex(d => d.free); if (i >= 0) S.day.i = i; S.day.part = "morning"; S.outW = null; });
log("outRow", await pg.evaluate(async () => { const r = (await import("./js/weekend.js")).outRow(); return r && r.t; }));
await pg.evaluate(async () => (await import("./js/weekend.js")).outDay()); await pg.waitForFunction(() => document.querySelector("#modal").classList.contains("open"), null, { timeout: 8000 }); await drive(20, 0, { k: 2, n: "out" }); log("out", await pg.evaluate(() => __akg.S.day.part));
// botsen: elk geval
for (const id of ["quarrel", "ask", "school", "sleep", "away", "broken"]) {
  const ok = await pg.evaluate(async id => { const S = __akg.S; S.clash = { t: -1, seen: [], late: id === "ask" || id === "broken" ? 3 : 0, prom: id === "broken" ? S.t - 1 : undefined }; S.gezin = id === "away" ? 10 : id === "quarrel" ? 35 : 60; S.geweten = id === "sleep" ? 20 : 60; S.dossier = id === "ask" ? 35 : 0; S.day.part = "evening"; S.day.over = false; S.day.i = Math.max(2, S.day.i);
    const m = await import("./js/clash.js"); const x = m.clashDue(); return x && x.id; }, id);
  log("clashDue", id, "→", ok);
  const played = await pg.evaluate(async id => { const m = await import("./js/clash.js"); const src = await import("./js/clash.js"); const r = src.clashRow(); if (r) { r.go(); return r.t; } return null; }, id);
  await pg.waitForTimeout(900); await drive(20, 0, id === "quarrel" ? { k: 2, n: "clash" } : null); log("clash", id, played, JSON.stringify(await pg.evaluate(() => ({ fam: __akg.S.gezin, c: __akg.S.clash }))));
}
await pg.evaluate(async () => { const S = __akg.S; S.clash.away = S.t; }); log("away supper", await pg.evaluate(async () => (await import("./js/home.js")).tableFor().line));
log(errs.length ? "ERRORS " + errs.join(" | ") : "LIFE2 OK");
await b.close();
