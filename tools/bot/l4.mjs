// L4 · stijlen, gewoontes, papieren IM, de koffer, en wat elk IM meebrengt. node tools/bot/l4.mjs (beelden /tmp/l4)
import { open } from "./lib.mjs"; import fs from "fs"; fs.mkdirSync("/tmp/l4", { recursive: true });
const { b, pg, errs, game } = await open({ dpr: 2 }); await game(3); const shot = n => pg.screenshot({ path: `/tmp/l4/${n}.png` });
console.log((await pg.evaluate(async () => {
  const S = __akg.S, T = await import("./js/stijl.js"), D = await import("./js/stijldata.js"), L = await import("./js/leven.js"), out = []; __akg.closeModal(); S.queue.length = 0;
  for (const c of D.STYLE_CARDS) { const k = L.levenCard("stijl:" + c.id); if (!k || k.text.length > 325) out.push("kaart " + c.id + " " + (k ? k.text.length : "weg")); S.stijl = {}; k.choices[0].fx(S, null, {}); if (S.stijl.perk !== c.id.split(":")[0]) out.push("perk " + c.id); }
  S.stijl = null; const plain = S.people.filter(p => /^p\d/.test(p.id) && !p.family && !p.secretIM && p.status === "vrij" && p.role !== "mole");
  for (const [k, s] of [["arrest", "car"], ["tip", "prot"], ["radio", "out"]]) { S.stijl = null; for (let i = 0; i < 7; i++) T.habit(k, plain[0]); out.push(`${k} → ${T.styleOf()} · kaart ${T.styleDraw()}`); if (T.styleOf() !== s) out.push("FOUT stijl"); }
  for (const k in D.HABITS) { S.stijl = null; for (const ch of [1, 2, 3]) { const was = S.ch; S.ch = ch; const x = D.HABITS[k].x(S); if (!x) out.push("geen tekst " + k); S.ch = was; } const map = { church: "tip" }; for (let i = 0; i < 4; i++) T.habit(map[k] || k, plain.find(p => k === "church" ? p.traits.includes("kerk") : !p.traits.some(t => ["kerk", "vrede", "milieu"].includes(t)) && p.work !== "kerk")); if (k === "church") S.stijl.said = { 3: ["tip"] }; T._g.habitMonth(); if (S.stijl.due !== k) out.push(`gewoonte ${k} gaf ${S.stijl.due}`); }
  // manieren van werken
  const [a, c, d] = plain; S.stijl = { perk: "car" }; a.known = { samizdat: { s: "zeker" }, vlucht: { s: "zeker" } }; a.caught = true; const H = T._g.HOW; out.push("deal: " + (H.deal.on(a) ? H.deal.go(a)[0] : "NIET AAN"));
  S.stijl.perk = "prot"; const n0 = T.imPlan(); out.push("paper: " + H.paper.go(c)[0], `plan ${n0} → ${T.imPlan()}`); if (!T.styleHTML(c).includes("strike")) out.push("geen strike");
  S.stijl.perk = "out"; S.frei = S.frei || {}; for (let i = 0; i < 3; i++) { let r = T.readyOpt((h, t) => out.push("koffer: " + t)); if (r) { S.frei.prep.t = -1; r = T.readyOpt((h, t) => out.push("koffer: " + t)); r.go(); } } out.push("klaar " + T.readyN());
  // IM's
  plain.slice(4, 7).forEach(p => __akg.makeIM(p)); const im = S.people.filter(p => p.status === "im"); for (const g in D.GIFTS) { im[0].gift = g; const x = T._g.GO[g](im[0]); out.push(`${g}: ${x ? x[0] : "niets"}`); if (x && /undefined/.test(x[0])) out.push("FOUT"); }
  im.forEach(p => delete p.gift); for (let i = 0; i < 6; i++) { S.t = i % 2 ? S.t : S.t; T.styleMonth(); }
  S.stijl.due = "church"; return out; })).join("\n"));
await pg.waitForTimeout(1500); await shot("gewoonte"); await pg.evaluate(() => { const x = document.querySelector('[data-o="1"]'); x && x.click(); }); await pg.waitForTimeout(400); await pg.evaluate(() => { __akg.closeModal(); __akg.openDienstbuch("net"); }); await pg.waitForTimeout(700); await shot("net");
await pg.evaluate(async () => { const S = __akg.S, u = await import("./js/ui.js"); S.stijl.perk = "prot"; const p = S.people.find(q => /^p\d/.test(q.id) && q.status === "vrij" && !q.family && !q.secretIM && q.paper == null); u.sheet(e => u.personView(e, p)); await new Promise(r => setTimeout(r, 300)); document.querySelector("[data-st]")?.scrollIntoView({ block: "center" }); }); await pg.waitForTimeout(400); await shot("kaart");
console.log(await pg.evaluate(() => { __akg.closeSheet(); __akg.S.queue.length = 0; for (let i = 0; i < 3; i++) { __akg.S.t += 1; while (["skip"].some(k => false)) ; } __akg.startTurn(); return "maand ok " + __akg.S.t; }));
console.log(errs.join("\n") || "geen fouten"); await b.close();
