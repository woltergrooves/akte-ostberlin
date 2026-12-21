// Manpower per dag (wens Sam 19 dec): elke speeldag vol, weekmelding bij een nieuwe kalenderweek, regel in het maandrapport, Plan hoger.
// node tools/bot/mp.mjs   (vereist sync.sh + http-server; env PORT, AKT)
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const PORT = process.env.PORT || 8765, AKT = process.env.AKT || "/tmp/akt", URL = `http://localhost:${PORT}/index.html`;
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ path: `${AKT}/package/${m[1]}` }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error" && !/favicon|404/.test(m.text())) errs.push("CONSOLE " + m.text()); });
const ok = (c, msg) => { if (!c) errs.push("FAIL " + msg); console.log((c ? "  ok  " : "  FOUT ") + msg); };
await pg.goto(URL.replace(/index.*/, "css/fonts.css")); await pg.evaluate(() => { localStorage.clear(); sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 1 })); }); await pg.goto(URL);
await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(1000); await pg.evaluate(() => __akg.closeModal());
const st = () => pg.evaluate(() => { const S = __akg.S; return { mk: S.mk, mp: S.mp, days: S.days.map(d => d.d), i: S.day.i, due: S.weekDue, quota: S.quota, hud: (document.querySelector("#hud .mk") || {}).textContent,
  h1: (document.querySelector("#modal.open h1") || {}).textContent || "", body: (document.querySelector("#modal.open #modalCard") || {}).textContent || "" }; });
let s = await st(); console.log(JSON.stringify({ days: s.days, quota: s.quota, mk: s.mk, mp: s.mp }));
ok(s.mk === 2, "dag 1: 2 manpower als Leutnant (" + s.mk + ")");
ok(/Manpower\s*2\s*\/\s*2|Manpower2/.test(s.hud || ""), "HUD toont 2/2 (" + (s.hud || "").slice(0, 40) + ")");
// alles inzetten, dan de dag voorbij: morgen weer vol
await pg.evaluate(() => { __akg.S.queue.length = 0; __akg.spend(2); }); s = await st();
ok(s.mk === 0 && s.mp.used === 2 && s.mp.av === 2, "inzet geteld: 2 van 2 (" + JSON.stringify(s.mp) + ")");
const dueSeen = []; let asked = 0;
for (let d = 1; d < s.days.length; d++) {
  await pg.evaluate(() => { __akg.S.queue.length = 0; __akg.closeModal(); __akg.nextDay(); __akg.save(); }); await pg.waitForTimeout(300);
  const t = await st(); ok(t.mk === 2, `dag ${d + 1} (${t.days[t.i]}): weer 2 manpower (${t.mk})`);
  if (t.due) dueSeen.push(t.days[t.i]);
  if (d === 1) { // de weekmelding komt als kaartje zodra het scherm vrij is
    await pg.evaluate(() => { const dc = document.querySelector("#daycard"); if (dc) dc.click(); }); 
    for (let k = 0; k < 40 && !/weekly return/i.test((await st()).h1); k++) { await pg.evaluate(() => { const m = document.querySelector("#modal.open"); if (m && !/weekly/i.test(m.textContent)) __akg.closeModal(); }); await pg.waitForTimeout(500); }
    await pg.screenshot({ path: (process.env.OUT || "/tmp") + "/mp-week.png" });
    const w = await st(); ok(/weekly return/i.test(w.h1), "weekmelding opent (" + w.h1 + ")"); ok(/2 of 2/.test(w.body), "weekmelding noemt 2 van 2 (" + w.body.replace(/\s+/g, " ").slice(60, 200) + ")");
    await pg.evaluate(() => document.querySelector("#modal.open #pad").click()); await pg.waitForTimeout(400); const a = await st(); ok(!a.due && a.mp.pad === 1, "regel erbij: weekDue weg, pad geteld"); asked++;
  } else await pg.evaluate(() => { __akg.S.weekDue = null; });
}
console.log("weekmeldingen op:", dueSeen.join(" "), "van", s.days.length, "speeldagen");
// maandrapport: de regel staat erin
await pg.evaluate(() => { __akg.S.queue.length = 0; __akg.closeModal(); __akg.monthReport(() => { window.__done = 1; }); }); await pg.waitForTimeout(500); s = await st();
ok(/monthly report/i.test(s.h1), "maandrapport opent (" + s.h1 + ")"); ok(/Manpower this month/i.test(s.body) && new RegExp(`2 of ${s.mp.av}`).test(s.body), "maandrapport: Manpower this month · 2 of " + s.mp.av);
ok(/weekly return/i.test(s.body), "maandrapport noemt de opgepoetste weekmelding");
console.log(s.body.replace(/\s+/g, " ").match(/Manpower this month.{0,260}/)[0]);
await pg.screenshot({ path: (process.env.OUT || "/tmp") + "/mp-report.png" });
await b.close(); console.log(errs.length ? errs.join("\n") : "mp ok"); process.exit(errs.length ? 1 : 0);
