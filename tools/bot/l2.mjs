// L2 · bord, slotbeoordeling en vermoedens. node tools/bot/l2.mjs (beelden in /tmp/l2)
import { open } from "./lib.mjs"; import fs from "fs"; fs.mkdirSync("/tmp/l2", { recursive: true });
const { b, pg, errs, game } = await open({ dpr: 2 }); await game(4); const shot = n => pg.screenshot({ path: `/tmp/l2/${n}.png` });
const out = await pg.evaluate(async () => {
  const S = __akg.S; __akg.closeModal(); localStorage.setItem("akte-truths-v1", JSON.stringify(["keeper:pohl", "keeper:gerd", "dead:Horst Wendt", "report:true", "child:monika", "nineteen:aunt", "nineteen:june", "street:k1", "kessler:not", "box:home"]));
  S.tunnel ||= {}; Object.assign(S.tunnel, { dead: "Ilse Brenner", report62: "edited", kidEnd: "freed", folder89: "kid", list89: { by: "late", took: [] }, shred89: "you", e92: { thomas: "forgave", kid: "never", katrin: "not", kessler: "forgave", writer: "ask" }, told92: "yours" });
  S.own.keeper = "kessler"; S.mol = { notes: [], list: [], root: "passed" }; Object.assign(S.stats, { recruits: 4, arrests: 3, solved: 5, wrong: 2, zersetzung: 1 });
  (await import("./js/ending.js")).finish(); await new Promise(r => setTimeout(r, 500));
  const L = await import("./js/loopbaan.js"), bad = []; for (const ch of [1, 2, 3, 4]) for (const g of [5, 45, 80]) for (const id of ["gearresteerd", "overgelopen", "westen", "kantoor"]) { const h = L.careerHTML({ ...S, ch, geweten: g, gunst: g, gezin: g, dossier: g, frei: {} }, id); if (/undefined|NaN/.test(h)) bad.push(id); }
  return { career: L.careers(), bad, neu: document.querySelector(".newtb")?.innerText };
});
console.log(JSON.stringify(out, null, 1)); await shot("eind"); await pg.evaluate(() => document.querySelector(".slotb").scrollIntoView()); await pg.waitForTimeout(300); await shot("slot");
await pg.evaluate(() => { document.querySelector("#nx").click(); }); await pg.waitForTimeout(500); await shot("titel"); await pg.evaluate(() => document.querySelector("#brd").click()); await pg.waitForTimeout(700); await shot("bord"); await pg.evaluate(() => { const c = document.querySelector("#modalCard"); c.scrollTop = c.scrollHeight; }); await pg.waitForTimeout(300); await shot("bord2");
// vermoeden: nieuw spel met wat er nu op het bord hangt
const tr = await pg.evaluate(() => localStorage.getItem("akte-truths-v1"));
await pg.evaluate(() => sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 1 }))); await pg.reload(); await pg.waitForFunction(() => window.__akg && __akg.S, null, { timeout: 60000 }); await pg.waitForTimeout(1500);
console.log(JSON.stringify(await pg.evaluate(async () => { const S = __akg.S, H = await import("./js/hunch.js"); __akg.closeModal(); S.queue.length = 0; const r = [];
  r.push(["start", S.hunch && S.hunch.list, H.hunchHTML().includes("data-hn")]);
  __akg.endTurn; S.t += 1; S.day && (S.day.i = 2); __akg.startTurn(); __akg.closeModal(); S.queue.length = 0; S.tunnel.gerdMet = 1; S.day.i = S.days.length - 1;
  for (const k of ["pohl", "gerd", "kessler", "katrin"]) for (const yes of [1, 0]) { S.own.keeper = yes ? k : "x"; const x = H.HUNCH["keeper:" + k].r(); if (x.yes !== !!yes || !x.txt) r.push("fout " + k); }
  S.own.clues = []; r.push(H.HUNCH["stairs:child"].r().txt.slice(0, 120), H.HUNCH.street.r().txt.slice(0, 90));
  __akg.openDienstbuch("akte", "own"); await new Promise(q => setTimeout(q, 300)); const bt = document.querySelector("[data-hn]"); r.push(!!bt); if (bt) bt.click(); r.push(S.hunch.wait, S.hunch.did); return r; })));
await pg.waitForTimeout(500); await pg.evaluate(() => document.querySelector(".hunch")?.scrollIntoView()); await shot("vermoeden");
console.log(JSON.stringify(await pg.evaluate(() => { const S = __akg.S; S.t += 1; __akg.startTurn(); return [S.hunch.wait, S.hunch.res, S.inbox.find(i => i.title === "What came of it")?.text]; })));
console.log(errs.join("\n") || "geen fouten"); await b.close();
