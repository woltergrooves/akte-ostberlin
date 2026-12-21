// Gedeelde start voor nieuwe tests: browser, CDN-omleiding, schermafdrukken. env: PORT, AKT, VW, VH
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
export const PORT = process.env.PORT || 8765, AKT = process.env.AKT || "/tmp/akt", URL = `http://localhost:${PORT}/index.html${process.env.HQ ? "?hq" : ""}`;
export async function open(o = {}) {
  const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
  const ctx = await b.newContext({ viewport: { width: +process.env.VW || 390, height: +process.env.VH || 844 }, deviceScaleFactor: o.dpr || 1 });
  await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ path: `${AKT}/package/${m[1]}` }); });
  const pg = await ctx.newPage(), errs = [];
  pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error" && !/Failed to load resource|ERR_/.test(m.text())) errs.push("CONSOLE " + m.text()); if (process.env.DEBUG) console.log("·", m.text()); });
  const game = async (ch = 1, extra = {}) => { await pg.goto(URL.replace(/index.*/, "css/fonts.css")); await pg.evaluate(o => { localStorage.clear(); sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ...o })); }, { ch, ...extra }); await pg.goto(URL); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 240000 }); await pg.waitForTimeout(1200); };
  const clear = () => pg.evaluate(() => { __akg.closeModal(); __akg.closeSheet(); __akg.S.queue.length = 0; });
  return { b, ctx, pg, errs, game, clear };
}
