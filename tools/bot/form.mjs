// F5.6-rooktest: opent een formulier (FORMS[find]) op 390×844, vult het in (env MODE=right|wrong|late) en controleert de uitkomst.
// node tools/bot/form.mjs [find]   (vereist sync.sh + http-server op 8765). Schermafdrukken naar $AKT/form-*.png
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const FIND = process.argv[2] || "cocci", MODE = process.env.MODE || "right", AKT = process.env.AKT || "/tmp/akt", fs = await import("fs");
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(AKT + "/package/" + m[1]) }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error") errs.push("CONSOLE " + m.text()); });
await pg.addInitScript(() => { try { sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 3 })); } catch (e) {} });
await pg.goto("http://localhost:8765/index.html"); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 150000 });
for (let i = 0; i < 30; i++) { const open = await pg.evaluate(() => document.querySelector("#modal").classList.contains("open") || document.querySelector("#sheet").classList.contains("open")); if (!open) break; await pg.evaluate(() => { __akg.closeModal(); __akg.closeSheet(); }); await pg.waitForTimeout(150); }
const g0 = await pg.evaluate(() => __akg.S.gunst);
await pg.evaluate(([f, mode]) => import("./js/quest.js").then(Q => { if (mode === "late") Q.FORMS[f].sec = 0.05; return import("./js/qengine.js").then(q => q.questForm("__test", { k: "form", find: f })); }), [FIND, MODE]);
await pg.waitForTimeout(600); await pg.screenshot({ path: AKT + "/form-open.png" });
const n = await pg.evaluate(([mode, f]) => import("./js/quest.js").then(Q => { const F = Q.FORMS[f]; if (mode === "late") return F.fields.length;
  F.fields.forEach((fl, i) => { const v = mode === "right" || i % 2 ? fl.ok : (fl.ok + 1) % fl.opts.length; document.querySelector(`[data-f="${fl.id}"][data-v="${v}"]`).click(); });
  document.querySelector("#modalCard #nx").click(); return F.fields.length; }), [MODE, FIND]);
if (MODE === "late") await pg.waitForTimeout((await pg.evaluate(f => import("./js/quest.js").then(Q => (Q.FORMS[f].mins + 1) * Q.FORMS[f].sec * 2000 + 1500), FIND)));
await pg.waitForTimeout(500); console.log("clock", await pg.evaluate(() => (document.querySelector("#fck") || {}).textContent)); await pg.screenshot({ path: AKT + "/form-res.png" });
const res = await pg.evaluate(() => ({ h1: document.querySelector("#modalCard h1").textContent, note: (document.querySelector("#modalCard .note") || {}).textContent }));
await pg.evaluate(() => document.querySelector("#modalCard #nx").click()); await pg.waitForTimeout(300);
const out = await pg.evaluate(f => ({ form: __akg.S.tunnel.forms && __akg.S.tunnel.forms[f], g: __akg.S.gunst }), FIND);
console.log("fields", n, "RESULT", JSON.stringify(res), JSON.stringify(out), "gunst", g0, "->", out.g); console.log(errs.join("\n") || "no errors");
await b.close();
