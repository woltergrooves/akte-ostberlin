// Controleronde · UI-wandeling: opent per Akte elk scherm en menu (kantoor, Dienstbuch met alle tabs en subtabs, Kaderakte,
// hulp, stadsplan, wijk, gebouw, persoon, thuis, End the day, End the month) op 390×844 en let op:
// paginafouten, tekst als "undefined"/"NaN"/"[object", elementen die buiten het scherm steken, knoppen zonder tekst.
// Schermafdrukken in $OUT (/tmp/uiwalk). node tools/bot/uiwalk.mjs [aktes, bv. 1,2,3,4]   env: PORT, AKT, OUT, SHOTS=0
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const PORT = process.env.PORT || 8765, AKT = process.env.AKT || "/tmp/akt", OUT = process.env.OUT || "/tmp/uiwalk", URL = `http://localhost:${PORT}/index.html`;
const CHS = (process.argv[2] || "1,2,3,4").split(",").map(Number), SHOTS = process.env.SHOTS !== "0";
const fs = await import("fs"); fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: +process.env.VW || 390, height: +process.env.VH || 844 }, deviceScaleFactor: 1 });   // VW/VH: bv. 820×1180 voor iPad
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ path: `${AKT}/package/${m[1]}` }); });
const pg = await ctx.newPage(); const errs = []; let where = "";
pg.on("pageerror", e => errs.push(`PAGEERR [${where}] ${e.message}`)); pg.on("console", m => { if (m.type() === "error" && !/favicon|404/.test(m.text())) errs.push(`CONSOLE [${where}] ${m.text()}`); });
const fresh = async ch => { await pg.goto(URL.replace(/index.*/, "css/fonts.css")); await pg.evaluate(ch => { localStorage.clear(); sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch })); }, ch); await pg.goto(URL); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(1200); };
const DOM = process.env.DOM === "1";   // DOM=1: ook de HTML van wat op het scherm staat (voor een herontwerp)
const dump = (n, dir) => DOM ? pg.evaluate(() => { const vis = e => e && getComputedStyle(e).display !== "none" && e.getClientRects().length; const b = document.body;
  return `<body data-mode="${b.dataset.mode || ""}" data-era="${b.dataset.era || ""}" class="${b.className}">\n` + ["#hud", "#nav", "#coach", "#sheet", "#modal", "#kader", "#popup", "#daycard", "#title", "#mini", "#toast", "#leave", "#viewBtn", "#abar"].map(s => document.querySelector(s)).filter(e => vis(e) && (e.id !== "sheet" || e.classList.contains("open"))).map(e => e.outerHTML.replace(/src="data:[^"]{60,}"/g, 'src="data:…"')).join("\n\n") + "\n</body>"; }).then(h => fs.writeFileSync(`${dir}/${n}.html`, h)) : null;
// controle van wat er nu op het scherm staat
const check = async tag => {
  where = tag; await pg.waitForTimeout(350);
  await pg.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { } }));   // meet het papier zoals het ligt, niet terwijl het nog valt
  const r = await pg.evaluate(() => {
    const vis = e => { const s = getComputedStyle(e); return s.visibility !== "hidden" && s.display !== "none" && e.getClientRects().length; };
    const roots = ["#hud", "#nav", "#coach", "#sheet", "#modal", "#kader", "#title", "#toast"].map(s => document.querySelector(s)).filter(e => e && vis(e) && (e.id !== "sheet" || e.classList.contains("open")) && (e.id !== "modal" || e.classList.contains("open")) && (e.id !== "kader" || e.classList.contains("open")) && (e.id !== "title" || e.classList.contains("open")));
    const out = { bad: [], wide: [], empty: [] }, W = innerWidth;
    for (const root of roots) {
      const t = root.innerText || "";
      const m = t.match(/.{0,40}(undefined|NaN|\[object|null\b).{0,40}/); if (m && !/null and void/.test(m[0])) out.bad.push(`${root.id}: ${m[0].replace(/\s+/g, " ")}`);
      root.querySelectorAll("button, .row, h1, h2, p, li, .kicker").forEach(e => { if (!vis(e) || e.id === "sheetBack") return; const q = e.getBoundingClientRect(); if (q.width && (q.right > W + 2 || q.left < -2)) { const sc = e.closest(".dbtabs, .ktabs, .dbsub, .agenda, .kchips, .tkopts, .planbar, [data-scroll]"); if (!sc) out.wide.push(`${root.id}: ${e.tagName}.${e.className} „${(e.innerText || "").slice(0, 30)}“ ${Math.round(q.left)}–${Math.round(q.right)}`); } });
      root.querySelectorAll("button").forEach(e => { if (vis(e) && !(e.textContent || "").trim() && !e.getAttribute("aria-label") && !e.querySelector("img,svg,i") && e.getBoundingClientRect().width > 8) out.empty.push(`${root.id}: button#${e.id}.${e.className}`); });
    }
    return out;
  });
  r.bad.forEach(x => errs.push(`TEXT [${tag}] ${x}`)); [...new Set(r.wide)].slice(0, 4).forEach(x => errs.push(`WIDE [${tag}] ${x}`)); r.empty.slice(0, 3).forEach(x => errs.push(`EMPTY [${tag}] ${x}`));
  if (SHOTS) await pg.screenshot({ path: `${OUT}/${tag}.png` }); await dump(tag, OUT);
};
const ev = (fn, a) => pg.evaluate(fn, a);
const closeAll = () => ev(async () => { __akg.closeModal(); __akg.closeSheet(); const k = await import("./js/kartei.js"); k.closeKader(); const p = await import("./js/map.js"); if (p.closePlan) p.closePlan(); });

for (const ch of CHS) {
  const T = `a${ch}`;
  await fresh(ch); await check(`${T}-00-intro`);
  await ev(() => __akg.closeModal()); await pg.waitForTimeout(600); await check(`${T}-01-start`);
  // Dienstbuch: alle tabs en subtabs die er zijn
  await ev(() => __akg.openDienstbuch("auftrag")); await check(`${T}-10-db-auftrag`);
  const tabs = await ev(() => [...document.querySelectorAll("#sheet .dbtabs [data-t]")].map(x => x.dataset.t));
  for (const t of tabs) {
    await ev(t => document.querySelector(`#sheet .dbtabs [data-t="${t}"]`).click(), t); await check(`${T}-11-db-${t}`);
    const subs = await ev(() => [...document.querySelectorAll("#sheet .dbsub button")].map(x => Object.entries(x.dataset)[0]));
    for (const [k, v] of subs) { if (v === "kader") continue; await ev(([k, v]) => { const e = document.querySelector(`#sheet .dbsub [data-${k}="${v}"]`); e && e.click(); }, [k, v]); await check(`${T}-12-db-${t}-${v}`); }
  }
  // een persoon en een gebouw
  await ev(async () => { const u = await import("./js/ui.js"), S = __akg.S; const p = S.people.find(p => p.status === "vrij" && !p.family && !p.secretIM); u.sheet(e => u.personView(e, p)); }); await check(`${T}-20-person`);
  await ev(async () => { const u = await import("./js/ui.js"); u.openBuilding("kollwitz"); }); await check(`${T}-21-building`);
  await closeAll();
  // Kaderakte: alle tabs
  await ev(async () => { (await import("./js/kartei.js")).openKader("overview"); }); await check(`${T}-30-kader`);
  const kt = await ev(() => [...document.querySelectorAll("#kader [data-tab]")].map(x => x.dataset.tab));
  for (const t of kt) { await ev(t => document.querySelector(`#kader [data-tab="${t}"]`).click(), t); await check(`${T}-31-kader-${t}`); }
  await closeAll();
  // hulp, meters
  await ev(async () => { (await import("./js/kartei.js")).showHelp(); }); await check(`${T}-40-help`); await closeAll();
  await ev(async () => { (await import("./js/dienstbuch.js")).explainMeters(); }); await check(`${T}-41-meters`); await closeAll();
  // wijk: van boven, stadsplan, lopen
  await ev(() => document.querySelector("#navWijk").click()); await pg.waitForTimeout(900); await check(`${T}-50-district`);
  await ev(async () => { (await import("./js/map.js")).openPlan(); }); await pg.waitForTimeout(500); await check(`${T}-51-plan`); await closeAll();
  await ev(() => { __akg.world.setWalking(true); __akg.setMode("district"); }); await pg.waitForTimeout(1200); await check(`${T}-52-walk`);
  // thuis
  await ev(async () => { (await import("./js/interior.js")).enterInterior("flat", "kollwitz"); }); await pg.waitForTimeout(900); await check(`${T}-60-home`);
  await ev(async () => { const i = await import("./js/interior.js"); i.leaveInterior(); }); await pg.waitForTimeout(500);
  // kantoor (niet in 1992)
  if (ch < 4) { await ev(() => __akg.setMode("office")); await pg.waitForTimeout(900); await check(`${T}-70-office`); }
  // End the day, End the month
  await ev(() => { __akg.S.queue = []; __akg.endDay(); }); await check(`${T}-80-endday`); await closeAll();
  await ev(async () => { __akg.S.queue = []; (await import("./js/ui.js")).confirmEnd(); }); await check(`${T}-81-endmonth`); await closeAll();
  console.log(`Akte ${ch}: ${tabs.length} Dienstbuch-tabs (${tabs.join(", ")}), ${kt.length} Kaderakte-tabs`);
}
// titelscherm
await pg.goto(URL); await pg.waitForSelector("#title.open", { timeout: 150000 }); await check("t-00-title");
await ev(() => document.querySelector("#arc").click()); await check("t-01-archive"); await ev(() => document.querySelector("#modal #nx").click());
await ev(() => document.querySelector("#hbk").click()); await check("t-02-handbook");
console.log(errs.length ? errs.join("\n") : "no errors"); console.log(errs.length ? "UIWALK FOUT" : "UIWALK OK");
await b.close(); process.exit(errs.length ? 1 : 0);
