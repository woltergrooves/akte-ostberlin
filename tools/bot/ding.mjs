// E3/E2: aankruisen (één keuze tegelijk), het strookje met de meters, en een film die je midden in een beeldwissel overslaat.
import { open, URL } from "./lib.mjs";
const { b, pg, errs, game, clear } = await open(); let bad = 0;
const ok = (c, t) => { console.log(`${c ? "  ok " : "FAIL"} ${t}`); if (!c) bad++; };
await pg.goto(URL.replace(/index.*/, "css/fonts.css")); await pg.evaluate(() => { localStorage.clear(); sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 1 })); }); await pg.goto(URL + "?tick");
await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 240000 }); await pg.waitForTimeout(1200); await clear();
const n = await pg.evaluate(async () => { const u = await import("./js/ui.js"); let k = []; u.modal(`<h1>Test</h1><div class="choices"><button class="ch" id="a"><b>A</b></button><button class="ch" id="b"><b>B</b></button></div>`, m => { m.querySelector("#a").onclick = () => k.push("a"); m.querySelector("#b").onclick = () => k.push("b"); }); document.querySelector("#a").click(); document.querySelector("#b").click(); document.querySelector("#a").click(); await new Promise(r => setTimeout(r, 700)); return k; });
ok(n.join() === "a", `drie snelle tikken op twee keuzes = één keuze (${n.join()})`);
await clear(); await pg.evaluate(() => { __akg.S.gunst += 4; }); await pg.waitForTimeout(1200); await clear();
ok(await pg.evaluate(() => document.querySelector("#hud").classList.contains("slipon")), "het strookje komt als een meter verandert");
ok(await pg.evaluate(() => { const h = document.querySelector("#helpBtn").getBoundingClientRect(), e = document.elementFromPoint(h.x + h.width / 2, h.y + h.height / 2); return e && e.id === "helpBtn"; }), "het strookje bedekt het vraagteken niet");
ok(await pg.evaluate(() => ["calBtn", "rkBtn", "helpBtn", "navDb", "navEnd", "navWijk"].every(id => { const h = document.getElementById(id).getBoundingClientRect(), e = document.elementFromPoint(h.x + h.width / 2, h.y + h.height * 0.6); return e && e.closest("#" + id); })), "kalender, schouderstuk, hulp, plan, boek en horloge nemen een tik aan");
const f = await pg.evaluate(async () => { const p = await import("./js/prolog.js"); let done = 0; const D = __akg.world._scenes().D, voor = D.children.length; p.film(p.FILMS[2], () => done++); await new Promise(r => setTimeout(r, 1600)); const el = document.querySelector("#prolog"); el.click(); await new Promise(r => setTimeout(r, 120)); el.querySelector(".sk").click(); await new Promise(r => setTimeout(r, 1600)); return { done, over: D.children.length - voor, el: !!document.querySelector("#prolog"), body: document.body.classList.contains("prolog"), on: p.filmBusy() }; });
ok(f.done === 1 && f.over === 0 && !f.el && !f.body && !f.on, `Skip tijdens een beeldwissel ruimt alles op ${JSON.stringify(f)}`);
errs.forEach(e => ok(false, e)); console.log(bad ? "DING FOUT" : "DING OK"); await b.close(); process.exit(bad ? 1 : 0);
