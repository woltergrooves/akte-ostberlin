// W3 · de tien echte gevallen (echt.js): elk kaartje en elke keuze, elke handeling één keer in 3D, en de verdeling per leven.
// node tools/bot/w3.mjs [id,id]   (beelden in /tmp/w3)
import { open } from "./lib.mjs"; import fs from "fs"; fs.mkdirSync("/tmp/w3", { recursive: true });
const CH = { ear: 1, pig: 1, gift: 2, nine: 3, cards: 3, cloth: 3, dice: 3, youth: 3, bulb: 3, verse: 3 }, want = process.argv[2] ? process.argv[2].split(",") : Object.keys(CH);
const { b, pg, errs, game } = await open(); let bad = [];
for (const ch of [1, 2, 3]) {
  const ids = want.filter(i => CH[i] === ch); if (!ids.length) continue;
  await game(ch); await pg.waitForFunction(() => window.__akg && __akg.S && __akg.world, null, { timeout: 60000 }); await pg.waitForTimeout(1200);
  await pg.evaluate(() => sessionStorage.setItem("akte-ops-force", "1"));
  for (const id of ids) {
    const r = await pg.evaluate(async id => { const ru = await import("./js/rules.js"), Q = await import("./js/qengine.js"), qq = await import("./js/quest.js"), D = await import("./js/data.js"), S = __akg.S, out = [];
      const d = qq.QUESTS.find(x => x.id === id); S.t = D.turnIndex(d.from); if (TURN_skip(D, d.from)) out.push("maand wordt overgeslagen"); function TURN_skip(D, k) { return !!D.TURNS[D.turnIndex(k)].skip; }
      for (const [st, ev] of [[0, id + "a"], [2, id + "b"]]) for (let k = 0; k < 3; k++) { S.quests = { [id]: { s: st, t: S.t } }; S.queue.length = 0; __akg.closeModal(); const q = { src: "quest", key: ev, qid: id }; S.queue.push(q); const e = ru.ev(q); if (!e) { out.push("geen kaart " + ev); break; } const v = ru.evView(e, q); if (/undefined|\{|NaN/.test(v.text)) out.push(ev + " tekst"); const c = v.choices[k]; if (!c) continue;
        __akg.openEvent(q); if (st === 2 && k === 0) { await new Promise(r => setTimeout(r, 300)); } const h = document.querySelector("#modalCard")?.innerText || ""; if (/undefined|NaN/.test(h)) out.push(ev + " beeld"); ru.chooseEvent(q, c); const t = document.querySelector("#modalCard").innerText; if (!c.r || /undefined|\{|NaN/.test(t)) out.push(ev + " keuze " + k); if (S.quests[id].s !== st + 1 && !S.quests[id].done) out.push(`${ev} stap ${S.quests[id].s}`); }
      S.quests = { [id]: { s: 0, t: S.t } }; S.queue.length = 0; __akg.closeModal(); const q = { src: "quest", key: id + "a", qid: id }; S.queue.push(q); __akg.openEvent(q); return out; }, id);
    await pg.waitForTimeout(500); await pg.screenshot({ path: `/tmp/w3/${id}-a.jpg`, type: "jpeg", quality: 60 }); bad.push(...r);
    await pg.evaluate(async id => { const Q = await import("./js/qengine.js"), S = __akg.S; __akg.closeModal(); __akg.closeSheet(); S.queue.length = 0; S.quests = { [id]: { s: 1, t: S.t } }; S.track = id; S.qAuto = null; Q.questDo(id); }, id);
    await pg.waitForTimeout(3300); await pg.screenshot({ path: `/tmp/w3/${id}-op.jpg`, type: "jpeg", quality: 60 });
    const o = await pg.evaluate(async id => { const Q = await import("./js/qengine.js"), S = __akg.S; const mt = document.querySelector("#modalCard")?.innerText || ""; if (/due \d/.test(mt)) return "formulier open";
      const O = Q.opsNow(); if (!O || !O.active()) return "GEEN ACTIE"; O.cheat("auto", 6); const t0 = Date.now(); while (O.active() && Date.now() - t0 < 14000) await new Promise(r => setTimeout(r, 100)); const rest = O.active(); if (rest) O.cheat("win"); await new Promise(r => setTimeout(r, 600)); return `stap ${S.quests[id].s}${rest ? " (met cheat)" : ""}`; }, id);
    if (/GEEN/.test(o)) bad.push(id + " " + o); console.log(id, o, r.join(" | "));
    await pg.evaluate(() => { __akg.closeModal(); }); if (/form/.test(o)) { await game(ch); await pg.waitForFunction(() => window.__akg && __akg.S && __akg.world, null, { timeout: 60000 }); await pg.waitForTimeout(900); await pg.evaluate(() => sessionStorage.setItem("akte-ops-force", "1")); }
  }
}
const D = await pg.evaluate(async () => { const L = await import("./js/leven.js"), n = {}; let last = null; for (let i = 0; i < 200; i++) { let s = 7919 * i + 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const o = L.dealSide(r, last), out = Object.keys(o).filter(k => o[k] === null); last = { out }; out.forEach(k => n[k] = (n[k] || 0) + 1); } return n; });
console.log("in de la, van 200 levens:", JSON.stringify(D));
console.log(bad.length || errs.length ? "W3 FOUT " + [...bad, ...new Set(errs)].join("\n") : "W3 OK, geen fouten"); await b.close();
