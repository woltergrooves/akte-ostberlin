// Spoor C · W5: dienstreis naar West-Berlijn (w76 / w87): briefing, Friedrichstraße, Breitscheidplatz in 3D, opdracht,
// verleidingen, terug en nabespreking; of blijven (einde). node tools/bot/west5.mjs [w76|w87] [back|stay] [pad 0|1]
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
import fs from "fs";
const PORT = process.env.PORT || 8765, AKT = process.env.AKT || "/tmp/akt", URL = `http://localhost:${PORT}/index.html`, OUT = process.env.OUT || "/tmp/w5"; fs.mkdirSync(OUT, { recursive: true });
const ID = process.argv[2] || "w76", HOW = process.argv[3] || "back", PATH = +(process.argv[4] || 0), CH = ID === "w76" ? 2 : 3;
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(`${AKT}/package/${m[1]}`) }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error" && !/favicon|404|fonts/.test(m.text())) errs.push("CONSOLE " + m.text()); });
const ok = (c, msg) => { if (!c) errs.push("FAIL " + msg); console.log((c ? "  ok  " : "  FOUT ") + msg); };
const txt = () => pg.evaluate(() => document.querySelector("#modal").classList.contains("open") ? document.querySelector("#modalCard").innerText.replace(/\s+/g, " ") : "");
const clickAll = async (max = 60, pick = 0) => { for (let i = 0; i < max; i++) { const did = await pg.evaluate(p => { const m = document.querySelector("#modal"); if (!m.classList.contains("open")) return false; const chs = [...m.querySelectorAll("button.ch:not([disabled])")]; const b = m.querySelector("#nx:not([hidden]):not([disabled])") || chs[Math.min(p, chs.length - 1)] || m.querySelector("button.next:not([disabled])"); if (!b) return false; b.click(); return true; }, pick); if (!did) return; await pg.waitForTimeout(250); } };
await pg.goto(URL.replace(/index.*/, "css/fonts.css")); await pg.evaluate(ch => { localStorage.clear(); sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch })); }, CH); await pg.goto(URL);
await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 150000 }); await pg.evaluate(() => { __akg.closeModal(); __akg.closeSheet(); });
if (CH === 3) await pg.evaluate(() => { __akg.S.flags.thomasGone84 = 1; });
// 1 · briefing
await pg.evaluate(id => { const S = __akg.S; S.quests[id] = { s: 0, t: S.t, done: false }; __akg.questDo(id); }, ID); await pg.waitForFunction(() => document.querySelector("#modal").classList.contains("open"), null, { timeout: 15000 }); await pg.waitForTimeout(1500);
let t = await txt(); ok(/Kessler/.test(t), "briefing: " + t.slice(0, 120));
for (let k = 0; k < 4; k++) { await clickAll(60, PATH === 1 ? 2 : 0); await pg.waitForTimeout(1200); }
let r = await pg.evaluate(id => ({ q: __akg.S.quests[id], st: __akg.qStepOf(id) && __akg.qStepOf(id).k }), ID);
if (PATH === 1) { ok(r.q.done, "geweigerd: Vorgang dicht"); console.log(errs.length ? errs.join("\n") : "W5 OK, no errors"); await b.close(); process.exit(); }
ok(r.st === "west", "volgende stap: de reis (" + JSON.stringify(r) + ")");
// 2 · de reis
for (let k = 0; k < 5; k++) { await pg.waitForTimeout(800); const tx = await txt(); if (tx) console.log('     open: ' + tx.slice(0, 80)); await clickAll(6); } await pg.evaluate(() => __akg.closeModal());
await pg.evaluate(id => __akg.questDo(id), ID); await pg.waitForTimeout(1200);
t = await txt(); ok(/Friedrichstraße/.test(t), "grens: " + t.slice(0, 140)); await pg.screenshot({ path: `${OUT}/${ID}-1grens.png` });
await pg.evaluate(() => document.querySelector("#modal #nx").click()); await pg.waitForTimeout(3500);
r = await pg.evaluate(() => __akg.world.place()); ok(r === "zoo", "in West-Berlijn: " + r);
t = await txt(); ok(/Bahnhof Zoo/i.test(t), "aankomst: " + t.slice(0, 120)); await pg.evaluate(() => document.querySelector("#modal #nx").click()); await pg.waitForTimeout(1200);
await pg.screenshot({ path: `${OUT}/${ID}-2zoo.png` });
const look = async (n, x, z, yaw, pitch = 0.12) => { await pg.evaluate(([x, z, yaw, pitch]) => { const p = __akg.world._pl(); Object.assign(p, { x: 2100 + x, z, yaw, pitch, rot: yaw + Math.PI, lookT: 99, speed: 0 }); }, [x, z, yaw, pitch]); await pg.waitForTimeout(1800); await pg.screenshot({ path: `${OUT}/${ID}-${n}.png` }); };
await look("3kerk", 0, 4, 0, 0.35); await look("4kudamm", 0, 8, Math.PI / 2, 0.15); await look("5center", 10, 4, -Math.PI / 2 + 0.5, 0.5);
const tap = id => pg.evaluate(async id => { const u = await import("./js/ubahn.js"); return u.ubahnTap(id); }, id);
// verleidingen
for (const k of ["kiosk", "fruit", "phone", "cafe", "center"]) { await tap("west:" + k); await pg.waitForTimeout(300); const tt = await txt(); await pg.evaluate(() => { const b = document.querySelector("#modal button.ch:not([disabled])"); if (b) b.click(); else document.querySelector("#modal #nx").click(); }); await pg.waitForTimeout(300); const t2 = await txt(); console.log(`     ${k}: ${t2.slice(0, 130)}`); await clickAll(3); }
r = await pg.evaluate(() => __akg.S.west); ok(r.risk >= 3 && r.dm < 20, `risico ${r.risk}, DM ${r.dm}, gedaan ${Object.keys(r.did).join(",")}`);
// spoor C · W5b: XB=1 → met de U-Bahn naar Kreuzberg en terug
if (process.env.XB) {
  await tap("west:xgo"); await pg.waitForTimeout(300); await pg.evaluate(() => document.querySelector("#modal button.ch:not([disabled])").click()); await pg.waitForTimeout(2500);
  ok(await pg.evaluate(() => __akg.world.place()) === "xwest", "in Kreuzberg");
  await pg.evaluate(() => { const p = __akg.world._pl(); Object.assign(p, { x: 2400 + 10, z: 2, yaw: Math.PI, pitch: 0.05, rot: 0, lookT: 99, speed: 0 }); }); await pg.waitForTimeout(1500); await pg.screenshot({ path: `${OUT}/${ID}-xberg.png` });
  for (const k of ["xwall", "xplatform", "xgrocer", "xpub", "xkiosk"]) { await tap("west:" + k); await pg.waitForTimeout(300); await pg.evaluate(() => { const b = document.querySelector("#modal button.ch:not([disabled])"); if (b) b.click(); else { const n = document.querySelector("#modal #nx"); if (n) n.click(); } }); await pg.waitForTimeout(300); await clickAll(3); }
  await tap("west:xback"); await pg.waitForTimeout(1500);
  r = await pg.evaluate(() => ({ place: __akg.world.place(), w: __akg.S.west })); ok(r.place === "zoo" && !r.w.back && r.w.did.xberg, `terug op Zoo, risico ${r.w.risk}, ${Object.keys(r.w.did).join(",")}`);
}
// opdracht
await tap(ID === "w76" ? "west:station" : "west:church"); await pg.waitForTimeout(300); t = await txt(); ok(/colleague|concert/i.test(t), "opdracht: " + t.slice(0, 120));
await pg.evaluate(p => document.querySelectorAll("#modal button.ch")[p].click(), PATH === 2 ? 1 : 0); await pg.waitForTimeout(300); await clickAll(3);
r = await pg.evaluate(() => __akg.S.west); ok(r.task, "opdracht gedaan " + JSON.stringify({ opened: r.opened, lindner: r.lindner }));
// terug of blijven
const part0 = await pg.evaluate(() => __akg.S.day.part);
await tap("west:station"); await pg.waitForTimeout(400); t = await txt(); ok(/train back/i.test(t), "station: " + t.slice(0, 100));
if (HOW === "stay") {
  await pg.click("#modal #stay"); await pg.waitForTimeout(300); await pg.click("#modal #stay"); await pg.waitForTimeout(1500);
  t = await txt(); ok(/Bahnhof Zoo/.test(t) && await pg.evaluate(() => __akg.S.over === "westen"), "einde: " + t.slice(0, 200)); await pg.screenshot({ path: `${OUT}/${ID}-einde.png` });
} else {
  await pg.click("#modal #go"); await pg.waitForFunction(() => /Kessler/.test(document.querySelector("#modalCard").innerText), null, { timeout: 15000 }).catch(() => {}); await pg.waitForTimeout(1500);
  t = await txt(); ok(/Kessler/.test(t), "nabespreking: " + t.slice(0, 160));
  for (let k = 0; k < 4; k++) { await clickAll(60); await pg.waitForTimeout(1200); }
  r = await pg.evaluate(id => ({ q: __akg.S.quests[id], place: __akg.world.place(), part: __akg.S.day.part, flags: Object.keys(__akg.S.flags).filter(k => /west|lindner|rang/.test(k)) }), ID);
  ok(r.q.done && !r.place && r.part !== part0, `klaar, thuis, ${part0} → ${r.part}, vlaggen ${r.flags.join(",")}`);
}
console.log(errs.length ? errs.join("\n") : "W5 OK, no errors"); await b.close();
