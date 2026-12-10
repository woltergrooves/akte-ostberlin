// X2a-test: dagplan per dag (Akte I, eerste maanden): welke dagdelen, wat de strook zegt. node tools/bot/plan.mjs [beurten]
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const N = +(process.argv[2] || 2); const fs = await import("fs");
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, (r) => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync("/tmp/akt/package/" + m[1]) }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message));
await pg.addInitScript(() => { try { sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 1 })); } catch (e) {} });
await pg.goto("http://localhost:8765/index.html"); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 60000 });
await pg.waitForTimeout(1500); await pg.evaluate(() => __akg.closeModal());
for (let t = 0; t < N; t++) {
  const out = await pg.evaluate(async () => {
    const db = await import("./js/dienstbuch.js"); const S = __akg.S, L = [];
    for (let k = 0; k < 10 && !S.day.over; k++) {
      const P = db.dayPlan(); const top = db.guideTop();
      L.push(`${S.days[S.day.i].d} ${S.day.part}: ` + P.items.map(i => `${i.part[0]}:${i.k}${i.id ? "(" + i.id + ")" : ""}`).join(" ") + "  | strip: " + (top ? top.kind + " " + top.text.replace(/<[^>]+>/g, "").slice(0, 70) : "-"));
      if (S.day.i >= S.days.length - 1) break;
      __akg.clock.nextDay(false);
    }
    return L.join("\n");
  });
  console.log(out); await pg.evaluate(() => { __akg.S.day.over = true; __akg.endTurn(); }); await pg.waitForTimeout(500);
  for (let i = 0; i < 30; i++) { const o = await pg.evaluate(() => document.querySelector("#modal").classList.contains("open")); if (!o) break; await pg.evaluate(() => { const b = document.querySelector("#modalCard #nx") || document.querySelector("#modalCard button.ch") || document.querySelector("#modalCard button"); if (b) b.click(); }); await pg.waitForTimeout(150); }
}
console.log(errs.join("\n") || "no errors"); await b.close();
