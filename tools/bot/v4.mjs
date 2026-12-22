// V4 · elke nieuwe handeling één keer: 3D aan, automatische piloot, foto van de kamer, en kijken of de Vorgang verder gaat.
// Gebruik: node tools/bot/v4.mjs [1|2|3|4] [t2,x5b]   (beelden in /tmp/v4)
import { open } from "./lib.mjs"; import fs from "fs";
fs.mkdirSync("/tmp/v4", { recursive: true });
const ALL = { 1: [["t2", 1], ["t2b", 0], ["t3b", 0], ["x5b", 0], ["x5p", 0]], 2: [["u1", 1], ["u3", 2], ["u5", 0], ["x5r", 0], ["x5d", 0]], 3: [["v1", 1], ["v1b", 0], ["v2a", 0], ["v3b", 0], ["x5g", 0], ["x5h", 0], ["x5f", 0]], 4: [["ep2", 0], ["ep4", 0], ["ep5", 0], ["ep7", 0]] };
const { b, pg, errs, game } = await open();
for (const ch of (process.argv[2] ? [process.argv[2]] : [1, 2, 3, 4])) {
  await game(+ch); await pg.waitForFunction(() => window.__akg && __akg.S && __akg.world, null, { timeout: 60000 }); await pg.waitForTimeout(1500);
  await pg.evaluate(() => sessionStorage.setItem("akte-ops-force", "1"));
  for (const [id, s] of ALL[ch]) {
    if (process.argv[3] && !process.argv[3].split(",").includes(id)) continue;
    const r = await pg.evaluate(async ([id, s]) => {
      const Q = await import("./js/qengine.js"), S = __akg.S; __akg.closeModal(); __akg.closeSheet(); S.queue.length = 0; S.own.keeper = "pohl"; S.quests = { [id]: { s, t: S.t } }; S.track = id; S.qAuto = null;
      Q.questDo(id); return document.querySelector("#modal.open h1")?.textContent || "";
    }, [id, s]);
    await pg.waitForTimeout(3500); await pg.screenshot({ path: `/tmp/v4/${id}.jpg`, type: "jpeg", quality: 60 });
    const out = await pg.evaluate(async ([id, s]) => {
      const Q = await import("./js/qengine.js"), O = Q.opsNow(), S = __akg.S, st = () => S.quests[id].s; const m = !!document.querySelector("#modal.open .fform"); if (m) return "formulier " + !!document.querySelector(".fchip");
      if (!O || !O.active()) return "GEEN ACTIE, stap " + st();
      O.cheat("auto", 6); const t0 = Date.now(); while (O.active() && Date.now() - t0 < 14000) await new Promise(r => setTimeout(r, 100));
      const pk = O.active() ? O.state() : null; if (O.active()) O.cheat("win"); await new Promise(r => setTimeout(r, 700)); return JSON.stringify({ stap: st(), rest: pk, f: Object.entries(S.tunnel).filter(([k]) => /^f_|heardQ|chores|pic77/.test(k)) });
    }, [id, s]);
    console.log(id, r, out);
  }
}
console.log(errs.length ? [...new Set(errs)].join("\n") : "geen fouten"); await b.close();
