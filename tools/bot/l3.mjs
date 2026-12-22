// L3 · formulier, start in Akte II/III met de vorige nacht, herkomst, post, dingen van huis. node tools/bot/l3.mjs (beelden /tmp/l3)
import { open, URL } from "./lib.mjs"; import fs from "fs"; fs.mkdirSync("/tmp/l3", { recursive: true });
const { b, pg, errs, game } = await open({ dpr: 2 }); const shot = n => pg.screenshot({ path: `/tmp/l3/${n}.png` });
await pg.goto(URL.replace(/index.*/, "css/fonts.css")); await pg.evaluate(() => { localStorage.clear(); localStorage.setItem("akte-career-v1", JSON.stringify([1, 2, 3, 4].map(i => ({ seed: i, org: "west", rank: i - 1, ch: Math.min(4, i), end: "kantoor", at: "January 1992" })))); localStorage.setItem("akte-endings-v2", '["kantoor","westen","naam"]'); });
await pg.goto(URL); await pg.waitForSelector("#ng", { timeout: 60000 }); await pg.waitForTimeout(800); await pg.click("#ng"); await pg.waitForTimeout(400); await shot("1");
await pg.evaluate(() => document.querySelector("[data-pg]").click()); await pg.waitForTimeout(500); await shot("2");
console.log(await pg.evaluate(() => [...document.querySelectorAll("#modalCard .kicker, #modalCard .ch b")].map(x => x.textContent).join(" | ")));
await pg.evaluate(() => { const c = s => document.querySelector(s).click(); c('[data-ch="2"]'); c('[data-org="breslau"]'); c('[data-tr="syd"]'); c('[data-po="pke"]'); c('[data-re="party"]'); c('[data-re="ticket"]'); }); await pg.evaluate(() => document.querySelector('[data-re="party"]').scrollIntoView()); await pg.waitForTimeout(300); await shot("3");
await pg.evaluate(() => document.querySelector("#go").click()); await pg.waitForFunction(() => window.__akg && __akg.S, null, { timeout: 60000 }); await pg.waitForTimeout(1500);
console.log(JSON.stringify(await pg.evaluate(async () => { const S = __akg.S, R = await import("./js/relics.js"), out = []; __akg.closeModal(); S.queue.length = 0;
  out.push([S.ch, S.leven.org, S.leven.tr, S.start, S.relic, S.tunnel, S.gezin]); S.t += 1; __akg.startTurn(); __akg.closeModal(); S.queue.length = 0; out.push([S.w4 && S.w4.post, S.inbox.find(i => /On loan/.test(i.title))?.text]);
  const g = S.people.filter(p => /^p\d/.test(p.id) && !p.family && !p.secretIM && p.status === "vrij"); S.relic = Object.keys(R.RELICS); g[0].status = "gevangen"; g[1].known = { samizdat: { s: "zeker" } }; g[1].traits.push("samizdat");
  for (const [k, p] of [["party", g[0]], ["watch", g[1]], ["aunt", g[1]], ["dymo", g[1]]]) { if (!R._do[k].ok(p)) out.push("NIET OK " + k); if (!R.relicHTML(p).includes(`data-rel="${k}"`)) out.push("geen knop " + k); out.push(k + ": " + R._do[k].go(p)[0]); }
  out.push([g[0].status, g[1].known, S.watch[g[1].id], !!R.ticketRoute(), R.relicListHTML().length]);
  const L = await import("./js/leven.js"), bad = []; for (const o of ["pow", "breslau"]) for (const i of [1, 2, 3]) { const c = L.levenCard(`org:${o}:${i}`); if (!c || c.choices.length !== 3 || c.text.length > 320) bad.push(o + i); } out.push(["kaarten", bad]);
  const F = await import("./js/startform.js"); F.keepCarry(2); const c = JSON.parse(localStorage.getItem("akte-carry-v1")); out.push(["carry", !!c[2].tunnel.dead]);
  for (const n of [2, 3]) for (const free of [0, 1]) { const N = await import("./js/turn.js"); N.newGame([], n, { free: !!free, post: n === 3 ? "im" : "m", relic: ["watch"] }); out.push([n, free, S === __akg.S, __akg.S.ch, __akg.S.tunnel.dead || null, __akg.S.tunnel.kid || null]); }
  return out; }), null, 1)); await pg.waitForTimeout(400);
console.log(await pg.evaluate(async () => { __akg.closeModal(); const S = __akg.S, p = S.people.find(q => /^p\d/.test(q.id) && q.status === "vrij" && !q.family && !q.secretIM); S.relic = ["watch"]; S.relU = {}; const u = await import("./js/ui.js"); u.sheet(e => u.personView(e, p)); await new Promise(r => setTimeout(r, 400)); const x = document.querySelector("[data-rel]"); x && x.scrollIntoView({ block: "center" }); return !!x; })); await pg.waitForTimeout(300); await shot("4");
console.log(errs.join("\n") || "geen fouten"); await b.close();
