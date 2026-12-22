// ===================== L2 · DE SLOTBEOORDELING: je loopbaan in ambtenarentaal, en het lijstje van alle loopbanen =====================
// careerHTML(S, einde): één getikt formulier bovenaan het eindscherm. addCareer(): `akte-career-v1` in localStorage, over alle spellen heen
// (hoogstens 60 regels: zaadje, herkomst, rang, Akte, einde, laatste maand). L3 en L6 lezen dat lijstje.
import { RANKS } from "./data.js";
import { esc, turn } from "./state.js";

const KEY = "akte-career-v1";
export function careers() { try { const l = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
export function addCareer(S, id, extra = {}) {
  const l = careers().filter(x => !(x.seed === S.seed && x.at === turn().label));
  l.push({ seed: S.seed, org: S.leven ? S.leven.org : null, rank: S.rank, ch: S.ch, end: id, at: turn().label, ...extra });
  try { localStorage.setItem(KEY, JSON.stringify(l.slice(-60))); } catch (e) { }
}
export const bestRank = () => careers().reduce((a, x) => Math.max(a, x.rank || 0), 0);
export const bestCh = () => careers().reduce((a, x) => Math.max(a, x.ch || 1), 1);

const num = n => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][n] || String(n);
const cit = n => `${num(n)} citizen${n === 1 ? "" : "s"}`;
const WHY = {
  overgelopen: "Desertion. Struck off the strength. The desk has been searched and returned to stock.", westen: "Desertion, on official travel. The travel expenses have not been settled.", flight: "Desertion. Struck off the strength. The desk has been searched and returned to stock.",
  gearresteerd: "Moved to Hohenschönhausen, in a different capacity.", overgeplaatst: "Other duties, in Bitterfeld, for reasons of health. It is not recorded whose.",
};
export function careerLines(S, id) {
  const st = S.stats || {}, F = S.flags || {}, g = S.geweten, f = S.gezin, d = S.dossier, out = [];
  const left = WHY[S.frei && S.frei.end && S.frei.end.id === id ? "flight" : id], late = !left;
  const did = [st.recruits ? `won ${cit(st.recruits)} for unofficial co-operation` : "", st.arrests ? `handed ${cit(st.arrests)} to the investigating organs` : "", st.zersetzung ? `unsettled ${cit(st.zersetzung)} without anyone having to raise his voice` : ""].filter(Boolean);
  out.push(["Operative work", (did.length ? `The comrade ${did.join(", ").replace(/, ([^,]*)$/, " and $1")}.` : "The comrade's service led to no measurable result. This was noticed in good time.") + (st.wrong ? ` In ${num(st.wrong)} of ${num(st.solved + st.wrong)} solved cases the culprit was somebody else. The cases remain solved.` : "")]);
  out.push(["Political attitude", F.refuse ? "Refused an order on 7 October 1989, giving reasons. The reasons have been filed." : S.gunst >= 65 ? "Firm. In discussions he held the view that was to be held." : S.gunst >= 35 ? "Sufficiently firm. He applauded with the others, and stopped with the others." : "Unsteady. He asked what things were for."]);
  out.push(["Attitude to the citizen", g >= 60 ? "Tended to see individual cases as individuals. Talks about this brought no lasting improvement." : g >= 30 ? "Correct. Personal feelings were observed on several occasions. They did not affect the result." : "Free of sentiment. No complaints were received from anyone in a position to complain."]);
  out.push(["Family circumstances", S.ch === 1 && !F.katrinHow ? "Unmarried. Lives with his mother, who takes an interest." : f >= 60 ? "Orderly, as far as this could be established from outside the flat." : f >= 30 ? "Orderly on Sundays." : "Orderly. The furniture is still there."]);
  out.push(["Security", d >= 60 ? "There is further material on the comrade. This department has not been told about it, and wishes to have that noted." : d >= 25 ? "Isolated remarks. They have been collected, so that they are no longer isolated." : "No objections. That there were none was itself looked into."]);
  if (S.leven) out.push(["Questionnaire", S.leven.st === "told" ? "Complete." : "Question nineteen was left empty. This was noticed in 1961 and kept for later."]);
  const grade = left ? ["Nicht bewährt", "did not prove himself"] : S.rank >= 3 ? ["Hervorragend bewährt", "proved himself outstandingly"] : S.rank === 2 && S.gunst >= 50 ? ["Bewährt", "proved himself"] : ["Im Wesentlichen bewährt", "proved himself, in the main"];
  return { rows: out, why: left || "The employer no longer exists.", grade, late };
}
export function careerHTML(S, id) {
  const C = careerLines(S, id), row = (a, b) => `<div class="lvq"><small>${esc(a)}</small><p>${esc(b)}</p></div>`;
  return `<div class="slotb"><div class="slotb-h"><small>${C.late ? "Amt für Nationale Sicherheit · in dissolution" : "Ministerium für Staatssicherheit"} · Kader und Schulung</small><b>Abschlussbeurteilung</b><small>Final assessment · ${esc(RANKS[S.rank].id)} · in service since 1961</small></div>
    ${row("Reason for leaving", C.why)}${C.rows.map(r => row(...r)).join("")}
    <div class="slotb-g"><span>Overall</span><b>${esc(C.grade[0])}</b><small>${esc(C.grade[1])}</small></div>
    <p class="slotb-s">${C.late ? "Drawn up in December 1989, by a department that was being dissolved at the time. Unsigned." : "One copy for the file. One copy for the other file."}</p></div>`;
}
