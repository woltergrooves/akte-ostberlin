// Controleronde · flow-test: (1) een kaartje van een latere afspraak gaat niet te vroeg open, *Skip ahead* springt naar de dag,
// de telefoon speelt op kantoor; (2) een tweede tik tijdens de overgang naar een Treff sluit het gesprek niet en begint het niet opnieuw;
// (3) een tik naast een kaartje: één knop = die knop, „Not yet“ als die er is, anders blijft het kaartje staan.
// node tools/bot/flow.mjs   (vereist sync.sh + http-server; env PORT, AKT)
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const PORT = process.env.PORT || 8765, AKT = process.env.AKT || "/tmp/akt", URL = `http://localhost:${PORT}/index.html`;
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ path: `${AKT}/package/${m[1]}` }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error" && !/favicon|404/.test(m.text())) errs.push("CONSOLE " + m.text()); });
const ok = (c, msg) => { if (!c) errs.push("FAIL " + msg); console.log((c ? "  ok  " : "  FOUT ") + msg); };
await pg.goto(URL.replace(/index.*/, "css/fonts.css")); await pg.evaluate(() => { localStorage.clear(); sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 2 })); }); await pg.goto(URL);
await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(1000); await pg.evaluate(() => __akg.closeModal());
const st = () => pg.evaluate(() => { const S = __akg.S; return { d: S.days[S.day.i].d, part: S.day.part, u1: S.quests.u1 && S.quests.u1.s, queue: S.queue.map(q => q.src + ":" + (q.key || q.id) ), top: (__akg.guideTop() || {}).kind, modal: document.querySelector("#modal").className, h1: (document.querySelector("#modalCard h1") || {}).textContent, mode: __akg.world.getMode() }; });
let s = await st(); console.log(JSON.stringify(s));
// alles van het bureau afhandelen wat geen Vorgang-scène is, dan End the day
for (let i = 0; i < 40; i++) { s = await st(); if (/open/.test(s.modal)) { await pg.evaluate(() => { const m = document.querySelector("#modalCard"); const b = m.querySelector("#nx:not([hidden])") || m.querySelector(".tko") || m.querySelector("button.ch:not([disabled])") || m.querySelector("button"); b && b.click(); }); await pg.waitForTimeout(350); continue; } if (s.top === "desk") { await pg.evaluate(() => __akg.guideTop().go()); await pg.waitForTimeout(900); continue; } break; }
s = await st(); console.log(JSON.stringify(s));
ok(s.u1 === 0, "u1 nog niet begonnen op dag 1");
await pg.evaluate(() => __akg.endDay()); await pg.waitForTimeout(500); s = await st(); console.log(JSON.stringify(s));
ok(/End the day/.test(s.h1 || ""), "End the day opent zijn eigen kaartje, niet het telefoontje van de afspraak (kop: " + s.h1 + ")");
await pg.evaluate(() => __akg.closeModal());
// Skip ahead: de dag springt naar de afspraak en pas dan gaat de telefoon
await pg.evaluate(() => { __akg.world.setWalking(true); __akg.setMode("district"); }); await pg.waitForTimeout(500);
await pg.evaluate(() => __akg.questDo("u1")); await pg.waitForTimeout(4000); s = await st(); console.log(JSON.stringify(s));
ok(s.d === "1976-04-27", "Skip ahead: datum is die van de afspraak (" + s.d + ")");
ok(/open/.test(s.modal) && s.mode === "office", "het telefoontje speelt op kantoor (modus " + s.mode + ", kop " + s.h1 + ")");

// (2) Treff: dubbel tikken tijdens de overgang
await pg.evaluate(() => { __akg.closeModal(); __akg.closeSheet(); const S = __akg.S; S.queue = []; S.weekDue = null; const p = S.people.find(p => p.status === "vrij" && !p.family && /^p\d/.test(p.id)); __akg.makeIM(p); window.__im = p.id; S.net.treffs = S.net.treffs.filter(x => x.im !== p.id); S.net.treffs.push({ im: p.id, d: S.days[S.day.i].d, part: S.day.part, place: "linde", st: 0 }); window.__n0 = S.inbox.filter(i => i.k === "im").length; });
for (let i = 0; i < 8; i++) { await pg.evaluate(() => { const S = __akg.S; __akg.net.treffGo(S.net.treffs.find(x => x.im === window.__im && !x.st)); }); await pg.waitForTimeout(110); }
await pg.waitForTimeout(700);
let r = await pg.evaluate(() => ({ talk: document.querySelector("#modal").classList.contains("k-talk"), n: __akg.S.inbox.filter(i => i.k === "im").length - window.__n0 }));
ok(r.talk, "het Treff-gesprek staat open na acht tikken"); ok(r.n <= 1, `het IM-bericht is één keer gemaakt (${r.n})`);
await pg.evaluate(() => { const g = __akg.guideTop(); if (g && g.go) g.go(); }); await pg.waitForTimeout(300);
ok(await pg.evaluate(() => document.querySelector("#modal").classList.contains("k-talk")), "de strook start niets terwijl het gesprek loopt");
// (3) tik naast het kaartje
const back = () => pg.evaluate(() => document.querySelector("#modal").dispatchEvent(new MouseEvent("click", { bubbles: true })));
await pg.evaluate(async () => { __akg.S.weekDue = null; /* Q9: de weekmelding opent anders terecht zodra het scherm vrij is */ __akg.closeModal(); (await import("./js/dienstbuch.js")).explainMeters(); }); await back();
ok(!(await pg.evaluate(() => document.querySelector("#modal").classList.contains("open"))), "één knop (OK): tik ernaast = die knop");
await pg.evaluate(async () => { const u = await import("./js/ui.js"); window.__hit = ""; u.modal(`<h1>Test</h1><div class="choices"><button class="ch" id="a"><b>Take the train</b></button><button class="ch" id="n"><b>Not yet</b></button></div>`, m => { m.querySelector("#a").onclick = () => { window.__hit = "a"; }; m.querySelector("#n").onclick = () => { window.__hit = "n"; u.closeModal(); }; }); }); await back();
ok(await pg.evaluate(() => window.__hit) === "n", "„Not yet“ aanwezig: tik ernaast = Not yet");
await pg.evaluate(async () => { const u = await import("./js/ui.js"); window.__hit = ""; u.modal(`<h1>Test</h1><div class="choices"><button class="ch" id="a"><b>Steam it open</b></button><button class="ch" id="b"><b>Leave it</b></button></div>`, m => { m.querySelector("#a").onclick = () => { window.__hit = "a"; }; m.querySelector("#b").onclick = () => { window.__hit = "b"; }; }); }); await back();
ok(await pg.evaluate(() => window.__hit === "" && document.querySelector("#modal").classList.contains("open")), "twee keuzes zonder uitweg: het kaartje blijft staan");
console.log(errs.length ? errs.join("\n") : "no errors"); console.log(errs.length ? "FLOW FOUT" : "FLOW OK"); await b.close(); process.exit(errs.length ? 1 : 0);
