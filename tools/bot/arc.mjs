// Q4b-test: archief (eindes 1992 + waarheden) vastleggen via finish() na de epiloog, dan het archief op het titelscherm.
// node tools/bot/arc.mjs   — vereist sync.sh + http-server op 8765.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const OUT = process.env.OUT || "/tmp/q4b";
const fs = await import("fs"); fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, (r) => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync("/tmp/akt/package/" + m[1]) }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error") errs.push("CONSOLE " + m.text()); });
await pg.addInitScript(() => { try { sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 4 })); } catch (e) {} });
await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 60000 });
await pg.waitForTimeout(1500); await pg.evaluate(() => __akg.closeModal());
await pg.evaluate(() => { const S = __akg.S; S.tunnel ||= {};
  Object.assign(S.tunnel, { dead: "Ilse Brenner", report62: "edited", kidEnd: "freed", folder89: "home", list89: { by: "late", took: [] }, shred89: "you",
    e92: { thomas: "forgave", kid: "never", katrin: "not", kessler: "forgave", writer: "ask" }, told92: "yours" }); S.own ||= {}; S.own.keeper = "pohl"; });
const ar = await pg.evaluate(async () => { const a = await import("./js/archive.js"); const e = await import("./js/ending.js"); e.finish(); await new Promise(r => setTimeout(r, 400));
  return { t: a.tally(), arch: document.querySelector(".ep-item.arch")?.textContent }; });
console.log("after finish:", JSON.stringify(ar));
await pg.screenshot({ path: `${OUT}/0-end.png` });
await pg.evaluate(async () => { const u = await import("./js/ui.js"); u.closeModal(); document.getElementById("arc") ? document.getElementById("arc").click() : u.showTitle(); });
await pg.waitForTimeout(300); await pg.evaluate(() => { const b = document.getElementById("arc"); if (b) b.click(); }); await pg.waitForTimeout(400);
await pg.screenshot({ path: `${OUT}/1-archive.png`, fullPage: false });
console.log("archive:", await pg.evaluate(() => [...document.querySelectorAll(".arc-g")].map(g => g.textContent.replace(/\s+/g, " ").slice(0, 140)).join("\n")));
console.log("title:", await pg.evaluate(() => document.querySelector("#title .muted.small")?.textContent));
console.log(errs.slice(0, 10).join("\n") || "no errors");
await b.close();
