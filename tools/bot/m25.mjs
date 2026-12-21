// Rooktest *25 metres* (Akte II): telex → meten in de strook → Lichtbild 1 → Lichtbild 2 → rapport. 390×844, automatische piloot.
// node tools/bot/m25.mjs   (vereist sync.sh + http-server op 8765). Schermafdrukken naar $AKT/m25-*.png. env CHOICE=0|1|2 (rapportkeuze)
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const AKT = process.env.AKT || "/tmp/akt", fs = await import("fs"), CHOICE = +(process.env.CHOICE || 0);
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(AKT + "/package/" + m[1]) }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error") errs.push("CONSOLE " + m.text()); });
await pg.addInitScript(() => { try { sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 2 })); sessionStorage.setItem("akte-ops-force", "1"); } catch (e) {} });
await pg.goto("http://localhost:8765/index.html"); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 150000 });
const clear = async () => { for (let i = 0; i < 30; i++) { const open = await pg.evaluate(() => document.querySelector("#modal").classList.contains("open") || document.querySelector("#sheet").classList.contains("open")); if (!open) return; await pg.evaluate(() => { __akg.closeModal(); __akg.closeSheet(); }); await pg.waitForTimeout(100); } };
await clear();
// de Vorgang openen bij stap 0 (het telex-kaartje)
await pg.evaluate(() => { const S = __akg.S; S.quests.m25 = { s: 0, t: S.t }; S.track = "m25"; __akg.save(); __akg.questDo("m25"); });
const log = [];
const card = async (want) => { // kaartje: kies keuze `want`, dan doorklikken
  for (let i = 0; i < 40; i++) {
    const h = await pg.evaluate(() => document.querySelector("#modal").classList.contains("open") ? document.querySelector("#modalCard").innerText.slice(0, 400) : null);
    if (h) { log.push("CARD " + h.replace(/\s+/g, " ").slice(0, 240)); await pg.screenshot({ path: `${AKT}/m25-card-${log.length}.png` });
      const did = await pg.evaluate(w => { const m = document.querySelector("#modalCard"); const ch = [...m.querySelectorAll("button.ch")]; if (ch.length) { ch[Math.min(w, ch.length - 1)].click(); return "ch"; } const nx = m.querySelector("#nx") || m.querySelector("button"); if (nx) { nx.click(); return "nx"; } return null; }, want);
      await pg.waitForTimeout(300); if (did === "nx") return; continue; }
    await pg.waitForTimeout(150);
  }
};
let cards = 0, lastSt = "";
for (let i = 0; i < 400; i++) {
  const st = await pg.evaluate(() => ({ s: __akg.S.quests.m25.s, done: !!__akg.S.quests.m25.done, modal: document.querySelector("#modal").classList.contains("open"), op: !!(__akg.ops && __akg.ops.active()), ost: __akg.ops && __akg.ops.state() }));
  if (st.done && !st.modal) break;
  if (st.modal) { const txt = await pg.evaluate(() => document.querySelector("#modalCard").innerText.replace(/\s+/g, " ").slice(0, 260)); log.push("CARD " + txt); cards++; await pg.screenshot({ path: `${AKT}/m25-card-${cards}.png` });
    await pg.evaluate(w => { const m = document.querySelector("#modalCard"); const ch = [...m.querySelectorAll("button.ch")]; if (ch.length) return ch[Math.min(w, ch.length - 1)].click(); const nx = m.querySelector("#nx") || m.querySelector("button"); if (nx) nx.click(); }, CHOICE); await pg.waitForTimeout(400); continue; }
  if (st.op) { const sig = `step${st.s}`; if (sig !== lastSt) { lastSt = sig; log.push(`OP step=${st.s}`); await pg.waitForTimeout(600); await pg.screenshot({ path: `${AKT}/m25-op${st.s}-start.png` }); }
    await pg.evaluate(() => __akg.ops.cheat("auto", 3)); if (i % 4 === 0) log.push("  " + JSON.stringify(st.ost)); await pg.waitForTimeout(700); continue; }
  await pg.evaluate(() => __akg.questDo("m25")); await pg.waitForTimeout(1200);
}
const out = await pg.evaluate(() => ({ q: __akg.S.quests.m25, rec: __akg.S.tunnel.m25, mode: document.body.dataset.mode }));
console.log(log.join("\n")); console.log("RESULT", JSON.stringify(out)); console.log(errs.slice(0, 10).join("\n") || "no errors");
await b.close();
