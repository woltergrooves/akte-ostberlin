// Klopt de strook met de rest? Speelt N stappen en controleert telkens: strook = baken = kaartmerken, en nergens een titel van een
// Vorgang die nog moet komen (strook, End the day, Dienstbuch, agenda). PORT= AKT= node tools/bot/guide.mjs [stappen] [akte]
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const fs = await import("fs"), N = +(process.argv[2] || 60), CH = +(process.argv[3] || 1), AKT = process.env.AKT || "/tmp/akt";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(AKT + "/package/" + m[1]) }); });
const pg = await ctx.newPage(), errs = [], bad = new Set(); pg.on("pageerror", e => errs.push(e.message));
await pg.addInitScript(CH => { if (!sessionStorage.getItem("akte-fresh")) sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: CH })); }, CH);
await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && __akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(1500);
let pops = [], steps = 0; const T0 = Date.now(), MAX = +(process.env.MAX || 240) * 1000;
for (let i = 0; i < N && Date.now() - T0 < MAX; i++) { steps++;
  const r = await pg.evaluate(async () => {
    const A = __akg, S = A.S, m = document.querySelector("#modal"), out = [], Q = await import("./js/quest.js"), E = await import("./js/qengine.js");
    const later = Q.QUESTS.filter(d => S.quests[d.id] && !S.quests[d.id].done && E.notYet(d));
    const see = (w, t) => later.forEach(d => { if (d.title.length > 5 && t.includes(d.title)) out.push(`${w} verklapt „${d.title}“ (${S.t}, dag ${S.day && S.day.i})`); });
    const pop = document.querySelector("#popup"); const p = pop && pop.classList.contains("on") ? pop.innerText.replace(/\n+/g, " | ") : "";
    if (m.classList.contains("open")) { see("venster", m.innerText); const c = m.querySelector(".tko,.ch,#nx,.next"); if (c) { c.click(); if (c.id === "nx" && m.classList.contains("k-talk")) c.click(); } return { m: 1, out, p }; }
    A.refresh(); const g = A.guideTop(), c = document.querySelector("#coach");
    see("strook", c.innerText); const C = await import("./js/clock.js"), nd = S.day && S.days[S.day.i + 1]; if (nd && c.textContent.includes(C.dayLabel(nd))) out.push("strook noemt de volgende dag: " + c.textContent.slice(0, 80)); if (g && g.kind === "quest" && E.notYet(Q.qDef(g.id))) out.push("strook toont latere opdracht " + g.id); see("knop", document.querySelector("#navEnd").innerText);
    if (g && c.querySelector(".cgo") && !c.textContent.replace(/\s+/g, "").toLowerCase().includes((g.text.replace(/<[^>]+>/g, "").replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, "").toLowerCase()).slice(0, 25))) out.push("strook loopt achter: " + c.textContent.slice(0, 60) + " ≠ " + g.text.replace(/<[^>]+>/g, " ").slice(0, 60));
    const pl = E.trackedPlace(), st = g && g.kind === "quest" ? E.stAt(E.qStepOf(g.id)) : null;
    if (!!pl !== !!st || (pl && Q.PLACES[st] !== pl)) out.push("baken wijkt af van de strook");
    E.questMarks().forEach(k => { if (E.notYet(Q.qDef(k.id))) out.push("kaart toont al " + k.id); });
    const hud = document.querySelector("#hud").innerText; [S.gunst, S.geweten, S.dossier].forEach(v => { if (!S.civ && !hud.includes(String(Math.round(v)).padStart(3, "0"))) out.push("bovenbalk klopt niet: " + v); });
    A.openDienstbuch("auftrag"); see("Dienstbuch", document.querySelector("#sheetBody").innerText); A.closeSheet();
    const k = g && g.kind; if (k === "quest") A.questDo(g.id); else if (g && g.go) g.go(); A.closeSheet(); return { k, t: g && g.text.replace(/<[^>]+>/g, " ").slice(0, 90), out, p };
  });
  r.out.forEach(x => bad.add(x)); if (r.p && pops[pops.length - 1] !== r.p) pops.push(r.p); if (r.k && process.env.DEBUG) console.log(r.k, r.t);
  await pg.waitForTimeout(r.m ? 120 : 600);
  if (await pg.evaluate(() => document.body.classList.contains("ops"))) await pg.evaluate(() => { const g = document.querySelector("#ops .opgive"); if (g) { g.click(); g.click(); } });
}
console.log("stappen:", steps, "· pop-ups:", pops.length, "\n " + pops.slice(0, 12).join("\n ")); console.log(bad.size ? [...bad].join("\n") : "GIDS OK"); console.log(errs.slice(0, 5).join("\n") || "no errors"); await b.close();
