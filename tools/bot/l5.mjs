// L5 · wie je liet oppakken of lopen komt terug: alle regels, alle uitkomsten van de sollicitatie, en één keer spelen. node tools/bot/l5.mjs
import { open } from "./lib.mjs"; import fs from "fs"; fs.mkdirSync("/tmp/l5", { recursive: true });
const { b, pg, errs, game } = await open({ dpr: 2 }); await game(4); const shot = n => pg.screenshot({ path: `/tmp/l5/${n}.png` });
console.log((await pg.evaluate(async () => {
  const S = __akg.S, E = await import("./js/echo.js"), out = []; __akg.closeModal(); S.queue.length = 0;
  const g = S.people.filter(p => /^p\d/.test(p.id) && !p.family && !p.secretIM && !p.cast && !p.exIM && !p.imEnd && p.role !== "mole" && p.status === "vrij"); out.push(`${g.length} bewoners`);
  const [a, c, d] = g; const base = () => g.forEach(p => { p.log = []; p.pages = 3; });
  const say = L => L.if(S) ? L.t(S) : null, yes = () => true;
  base(); a.log = ["August 1961: Observed", "February 1962: Arrested, taken to Hohenschönhausen"]; a.pages = 40; c.log = ["March 1962: Warning interview"]; c.pages = 20; d.log = ["June 1976: Received an anonymous warning call"]; d.pages = 12;
  S.ch = 2; out.push(say(E.ECHO.alexJail(yes)), say(E.ECHO.alexFright())); S.ch = 3; out.push(say(E.ECHO.churchJail()), say(E.ECHO.churchFright())); S.ch = 4;
  for (const k of ["queueJail", "ownJail", "ownFright"]) out.push(k + ": " + say(E.ECHO[k]())); S.wrongs = [{ innocent: a.id, culprit: c.id, month: "x" }]; out.push(say(E.ECHO.queueJail())); S.wrongs = [];
  c.log = []; out.push(say(E.ECHO.churchSaved())); a.home = "kollwitz"; out.push(say(E.ECHO.upstairs(yes)));
  S.t += 1; for (const l of ["Arrested", "Zersetzung", "Phone tapped", "Post checked", "Received an anonymous warning call", "Observed"]) { a.log = ["May 1984: " + l]; out.push(E.readLine(a)); }
  for (const [k, l] of [["jail", "Arrested"], ["fright", "Warning interview"], ["saved", "Received an anonymous warning call"], ["read", ""]]) { base(); if (l) a.log = ["May 1984: " + l]; a.pages = 30; const r = E._t.reader(); if (!r || r.k !== k) out.push("FOUT " + k + JSON.stringify(r)); for (const x of ["yes", "blank", "no"]) out.push(`${k}.${x}: ` + E._t.OUT[k][x][0](a, 1984)); }
  base(); a.log = ["May 1984: Warning interview"]; a.pages = 30; const J = E.jobRow(); out.push(J && J.t); J.go(); return out;
})).join("\n")); await pg.waitForTimeout(500); await shot("form");
await pg.evaluate(() => document.querySelector('[data-a="yes"]').click()); await pg.waitForTimeout(500);
await pg.evaluate(async () => { const E = await import("./js/echo.js"); __akg.S.t++; E.jobRow().go(); }); await pg.waitForTimeout(500); await shot("gesprek");
console.log(await pg.evaluate(async () => { const E = await import("./js/echo.js"); __akg.closeModal(); return JSON.stringify([__akg.S.job92, E.jobRow(), E.echoEnd()]); }));
console.log(errs.join("\n") || "geen fouten"); await b.close();
