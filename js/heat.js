// ===================== L6 · RODE STREPEN EN UITDAGINGEN =====================
// Zwaarte = de som van `h` van de gekozen voorwaarden (MODS in meta.js). Wie een leven uitdient (Akte III of verder, niet opgepakt of
// overgeplaatst), opent de archiefstukken tot die zwaarte (SEALED). Stand per leven in akte-career-v1 (`heat`, `done`).
// Uitdaging = S.chal = { k, st: on|lost|won, plan }, alleen bij een start in Akte I. Gehaald = een onderscheiding (meta.js).
import { MODS } from "./meta.js";
import { careers } from "./loopbaan.js";
import { A, S, clamp, esc, inbox, medal, turn } from "./state.js";

export const heatOf = m => (m || []).reduce((a, k) => a + ((MODS[k] || {}).h || 0), 0);
export const HEAT_MAX = Object.values(MODS).reduce((a, m) => a + m.h, 0);
export const bestHeat = () => careers().reduce((a, x) => x.done ? Math.max(a, x.heat || 0) : a, 0);
export const strokes = n => n ? `<span class="rstr" aria-label="${n} strokes of red pencil">${Array.from({ length: Math.ceil(n / 5) }, (_, i) => `<i class="n${Math.min(5, n - i * 5)}"></i>`).join("")}</span>` : "";
const has = k => !!S && !S.civ && (S.mods || []).includes(k);

// echte geschiedenis, kort (BRONNEN.md → L6)
export const SEALED = [
  [2, "Two cards", "Anyone the Ministry took an interest in had a card with a name and a number, and no more. What the number stood for was on a second card, in a second room. Whoever pulled out one card knew almost nothing. Whoever pulled out both had to sign for it."],
  [4, "The door marked 12", "In fifteen sorting offices there was a room that belonged to nobody in the Post Office. The staff knew it as ‘Abteilung 12’. Every item of mail passed by its door, and some went in. Letters were opened with steam, read, photographed and closed again."],
  [6, "The suggestion scheme", "Like every enterprise in the country, the Ministry had a suggestion scheme for its staff. Among the ideas that were handed in were cameras hidden in a basket, a glove and a bra. For good ideas there were prizes. In Suhl one of them brought 300 Mark."],
  [8, "The jars", "From about 1979 the Ministry collected smells. A yellow cloth lay on the chair for as long as a person was being questioned, and then went into a jar with a label. The jars were for the dogs. No court ever accepted them as evidence."],
  [10, "Leipzig, 26 June 1981", "Captain Werner Teske of the Ministry's own foreign intelligence service had thought about going over to the West, and had taken files home. He never went. A court, in secret, sentenced him to death, and on 26 June 1981 he was shot in Leipzig. It was the last execution in the GDR."],
  [12, "A hundred and eleven kilometres", "That is how long the shelves are on which the Ministry's papers stand today, if you put them in one row. A person walking at an ordinary pace would need about three days to get past them, and would not have read a word."],
];
export function sealedHTML() {
  const b = bestHeat(); if (!careers().length) return "";
  return `<div class="kicker">Sealed · opened by red pencil · ${strokes(b) || "none yet"}</div>${SEALED.map(([h, t, d]) => b >= h ? `<details class="rule"><summary><span class="rk dt">${strokes(h)}</span>${esc(t)}</summary><p>${esc(d)}</p></details>` : `<div class="rule locked">${strokes(h)} sealed</div>`).join("")}`;
}

// ---------- wat de voorwaarden doen (de drie oude staan in turn.js, state.js en rules.js) ----------
export function heatStart(ch) {   // newGame
  if (has("arm")) for (const k of ["dm", "kaffee", "buck", "kas"]) S.inv[k] = 0;
  if (has("fuchs")) S.fuchs = 30;
}
export function heatMonth() {   // startTurn
  if (!S || S.civ) return;
  if (has("fuchs") && S.ch === 3 && S.fuchs < 30) S.fuchs = 30;
  if (has("kalt")) S.gezin = clamp(S.gezin - 2);
  if (has("ohren") && !S.homeBugs && (S.bugAt || {})[S.ch] == null) { (S.bugAt = S.bugAt || {})[S.ch] = S.t; A.plantHomeBugs(); }
  const c = S.chal; if (c && c.st === "on" && c.k === "katrin" && S.gezin < 45) lose("Family has fallen below 45. Somebody at home has begun to count the evenings.");
}
export const heatReport = e => { if (has("papier") && e.d > 0) e.d *= 2; };   // qengine.js monthReport

// ---------- uitdagingen ----------
export const CHALS = {
  clean: { t: "Nobody is taken away", d: "From 1961 to 1989 you arrest nobody.", m: "keiner" },
  figures: { t: "A Plan made of paper", d: "Meet every annual Plan, and put at least one invented result in each of them.", m: "papier" },
  katrin: { t: "Nobody at home notices", d: "Family never falls below 45, from the first month to the last.", m: "abendbrot" },
};
const on = k => S && S.chal && S.chal.st === "on" && (!k || S.chal.k === k);
function lose(why) { const c = S.chal; c.st = "lost"; inbox("info", `Not this time: ${CHALS[c.k].t.toLowerCase()}`, `${why} The rest of this life goes on as before.`); }
export function chalStart(k, ch) { if (CHALS[k] && ch === 1) S.chal = { k, st: "on", plan: 0 }; }
export function chalDeed(k) { if (on("clean") && k === "arrest") lose(`${turn().label}: an arrest, with your signature.`); }
export function chalPad() { if (on("figures")) S.chal.plan = 1; }
export function chalReview(ok) { if (!on("figures")) return; if (!ok) lose("The Plan was not met."); else if (!S.chal.plan) lose("This Plan was met with real results only."); else S.chal.plan = 0; }
export function chalEnd(id) {   // ending.js finish, vóór het scherm
  if (!on()) return null; const c = S.chal; if (S.ch < 3 || ["gearresteerd", "overgeplaatst", "overgelopen", "westen"].includes(id) || S.ch === 3 && !turn().late) return null;
  c.st = "won"; medal(CHALS[c.k].m); return CHALS[c.k].t;
}
export function chalHTML() { const c = S.chal; if (!c && !(S.mods || []).length) return ""; return `${c ? `<p class="muted small">${esc(CHALS[c.k].t)}: ${{ on: "still holding", lost: "not this time", won: "done" }[c.st]}. ${esc(CHALS[c.k].d)}</p>` : ""}`; }
