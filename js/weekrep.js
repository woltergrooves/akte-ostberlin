// ===================== Manpower-inzet: weekmelding en de regel in het maandrapport (wens Sam 19 dec) =====================
// Manpower komt elke speeldag terug (state.js dayMk/mkRefill). Wat je ermee deed, wordt geteld (S.mp) en komt terug:
// · aan het begin van een nieuwe kalenderweek een korte weekmelding (één kaartje: zo sturen, of er een regel bij schrijven);
// · in het maandrapport een regel „Manpower“, waar Kessler iets van vindt (mensen die niets deden, of een week die mooier
//   was dan de maand).
// De weekmelding is een spelvorm: een wekelijkse opgave van de Kreisdienststelle aan Kessler, geen nagebouwd formulier.
import { S, esc, mpState, save } from "./state.js";
import { applyE, chips } from "./rules.js";
import { closeModal, modal, refresh, toast } from "./ui.js";
import { sfx } from "./audio.js";
import { isOpen } from "./opening.js";

const DEED = { observe: ["observation", "observations"], post: ["post check", "post checks"], warn: ["warning interview", "warning interviews"], verhoor: ["interrogation", "interrogations"], arrest: ["arrest", "arrests"],
  zers: ["Zersetzung measure", "Zersetzung measures"], bug: ["building bugged", "buildings bugged"], tap: ["telephone tapped", "telephones tapped"], team: ["team from Abteilung VIII", "teams from Abteilung VIII"],
  check: ["source checked", "sources checked"], recruit: ["informer signed", "informers signed"], treff: ["Treff held", "Treffs held"], solved: ["case closed", "cases closed"], wrong: ["case closed", "cases closed"] };
const NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const num = n => NUM[n] || String(n);
export function deedList(d) {
  const o = []; for (const k of Object.keys(DEED)) { const n = d[k] || 0; if (n) o.push(`${num(n)} ${DEED[k][n > 1 ? 1 : 0]}`); }
  return o;
}
const monday = iso => { const [y, m, d] = iso.split("-").map(Number), dt = new Date(y, m - 1, d, 12); dt.setDate(dt.getDate() - ((dt.getDay() + 6) % 7)); return dt; };
const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
// de week eindigt op zaterdag; sinds de vijfdaagse week (28-8-1967) op vrijdag
const endOf = a => { const e = new Date(a); e.setDate(e.getDate() + (a >= new Date(1967, 7, 28) ? 4 : 5)); return `${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][e.getDay()]} ${e.getDate()} ${MON[e.getMonth()]}`; };
// clock.js (nextDay): van `was` naar `dy`. Een nieuwe kalenderweek = de vorige week wordt gemeld.
export function weekTurn(was, dy) {
  if (!S || S.civ || !was || !dy) return;
  const a = monday(was.d), b = monday(dy.d); if (+a === +b) return;
  const m = mpState();
  if (m.wAv > 0 && isOpen("week")) S.weekDue = { mon: `${a.getDate()} ${MON[a.getMonth()]}`, end: endOf(a), av: m.wAv, used: m.wUsed, d: { ...m.dw } };
  m.wAv = 0; m.wUsed = 0; m.dw = {};
}
// ui.js (elke halve seconde, als het scherm vrij is)
export function weekReport(next) {
  const w = S && S.weekDue; if (!w) return next && next();
  const list = deedList(w.d), idle = w.av >= 3 && w.used * 3 < w.av;
  const done = e => { S.weekDue = null; applyE(e); sfx.stamp && sfx.stamp(); save(); refresh(); closeModal(); if (chips(e)) toast(`Weekly return sent. ${chips(e)}`); if (next) next(); };
  modal(`<div class="kicker">Wochenmeldung · ${esc(w.end || `week of ${w.mon}`)}</div><h1>The weekly return</h1>
    <div class="report">Half a page for Kessler at the end of every week. He counts the lines before he reads them.</div>
    <p class="note">Manpower: <b>${w.used} of ${w.av}</b> used.${list.length ? ` ${esc(list.join(", ").replace(/^./, c => c.toUpperCase()))}.` : " Nothing that fits a line."}</p>
    ${idle ? `<p class="note">Most of your men sat in the canteen this week. That is also a line, and Kessler can read it.</p>` : ""}
    <div class="choices"><button class="ch" id="as"><b>Send it as it is</b><span>${idle ? "Favour −1." : "The week as it was."}</span></button>
    <button class="ch" id="pad"><b>Add a line about increased vigilance</b><span>Favour +1 now. The monthly report will have to carry it.</span></button></div>`, m => {
    m.querySelector("#as").onclick = () => done(idle ? { g: -1 } : {});
    m.querySelector("#pad").onclick = () => { mpState().pad++; done({ g: 1 }); };
  }, { lock: true });
}
// maandrapport (qengine.js): de regel, en wat Kessler ervan vindt bij het tekenen
export function mpRepHTML() {
  if (!S || S.civ) return ""; const m = mpState(); if (!m.av) return "";
  const list = deedList(m.dm), r = m.used / m.av;
  return `<div class="kicker dbsec">Manpower this month</div><p class="note"><b>${m.used} of ${m.av}</b> used.${list.length ? ` ${esc(list.join(", ").replace(/^./, c => c.toUpperCase()))}.` : ""}</p>`
    + `<p class="note">${r >= 0.7 ? "Your men were busy. Kessler likes a full column." : r < 0.3 ? "Most days your men had nothing to do. Kessler will ask what they are for." : "Kessler will find nothing to say about it, which is the best he says."}${m.pad ? ` ${m.pad > 1 ? `${num(m.pad).replace(/^./, c => c.toUpperCase())} weekly returns` : "One weekly return"} said more than the week held.` : ""}</p>`;
}
export function mpRepE(short) {
  if (!S || S.civ) return {}; const m = mpState(); if (!m.av) return {};
  const r = m.used / m.av, e = {};
  if (r >= 0.7) e.g = 1; else if (r < 0.3 && m.av >= 6) e.g = -2;
  if (m.pad && short) e.d = (e.d || 0) + 2 * m.pad;   // de weken beloofden meer dan de maand laat zien
  return e;
}
