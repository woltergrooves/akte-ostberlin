// Q4b · Het archief: eindes en gevonden waarheden over alle runs heen (Q34-OPZET.md)
// localStorage `akte-truths-v1` = lijst "groep:sleutel". Vastgelegd in finish() (ending.js).
// Niet gevonden = „????“ met alleen het jaartal; geen spoilers in lege vakjes.
import { ENDINGS, endings, esc } from "./state.js";
import { kidOf } from "./quest.js";

const KEY = "akte-truths-v1";
const T = S => S.tunnel || {};

// eindes van 1992 (alleen na de epiloog)
const END92 = [
  { id: "thomas", y: 1992, t: "Thomas", get: S => S.ch === 4 && (T(S).e92 || {}).thomas,
    v: { forgave: "Thomas forgave you.", not: "Thomas did not forgive you.", never: "Thomas never found out." } },
  { id: "kid", y: 1992, t: "The child of number 9", get: S => S.ch === 4 && (T(S).e92 || {}).kid,
    v: { forgave: "The child of number 9 forgave you.", not: "The child of number 9 did not.", never: "The child of number 9 stopped asking." } },
  { id: "katrin", y: 1992, t: "Katrin", get: S => S.ch === 4 && (T(S).e92 || {}).katrin,
    v: { forgave: "Katrin stayed.", not: "Katrin went to Leipzig.", never: "Katrin, and what was on the wardrobe." } },
  { id: "kessler", y: 1992, t: "Kessler", get: S => S.ch === 4 && ((T(S).e92 || {}).kessler || "never"),
    v: { forgave: "Kessler, roses and a postcard.", not: "You never saw Kessler again.", never: "Kessler and you, talking about pensions." } },
  { id: "writer", y: 1992, t: "Whoever wrote it", get: S => S.ch === 4 && ((T(S).e92 || {}).writer || "quiet"),
    v: { kind: "You said what there was to say.", ask: "You asked about the photographs.", quiet: "You never asked." } },
  { id: "jens", y: 1992, t: "Jens", get: S => S.ch === 4 && T(S).told92,
    v: { all: "You told Jens everything.", yours: "You told Jens your version.", read: "You let Jens read it himself.", later: "You told Jens: later." } },
];

// waarheden van de hoofdlijn
const TRUTHS = [
  { id: "dead", y: 1962, t: "The night at number 9", get: S => T(S).dead,
    v: { "Horst Wendt": "Horst Wendt, Kampfgruppe, by the coal chute.", "Ilse Brenner": "Ilse Brenner, on the cellar steps.", "Achim Lenz": "Achim Lenz, twenty, border troops.", "Bernd Kalinke": "Bernd Kalinke, twenty-two, from Wedding." } },
  { id: "report", y: 1962, t: "The report", get: S => T(S).report62,
    v: { true: "You wrote what happened.", edited: "You wrote the useful version.", false: "You wrote what Berlin wanted." } },
  { id: "child", y: 1977, t: "The child of 1977", get: S => T(S).kidEnd && kidOf(S),
    v: { monika: "Monika Wendt, at the Alexanderplatz.", sabine: "Sabine Lenz, at the Alexanderplatz.", peterE: "Peter Brenner, from the East side.", peterW: "Peter Brenner, from West Berlin." } },
  { id: "keeper", y: 1989, t: "Your file", get: S => S.ch === 4 && (S.own || {}).keeper,
    v: { pohl: "IM „Fenster“ was Herr Pohl, from the flat below.", gerd: "IM „Fenster“ was Gerd Mahlow, who held the light.", kessler: "IM „Fenster“ was Kessler. A number, not a person.", katrin: "IM „Fenster“ was Katrin." } },
  { id: "box", y: 1989, t: "Box 1977/0412", get: S => T(S).folder89,
    v: { shred: "The box went through the shredder.", home: "The box went behind your boiler.", fuchs: "Fuchs took the box.", kid: "You posted the box to the child.", archive: "You left the box under the desk." } },
  { id: "list", y: 1989, t: "7 October", get: S => (T(S).list89 || {}).by,
    v: { you: "You stamped every card yourself.", late: "Fuchs finished your stack.", fuchs: "Fuchs wrote the list. You refused.", none: "You took the cards home." } },
  { id: "nov9", y: 1989, t: "9 November", get: S => T(S).shred89 || (S.flags && S.flags.keep ? "keep" : null),
    v: { you: "You fed the shredder yourself.", colleagues: "You went to Bornholmer Straße. Others shredded.", keep: "You left the files for the people." } },
];

function found() { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; } }
function record(S) {
  try { const f = new Set(found());
    [...END92, ...TRUTHS].forEach(g => { const k = g.get(S); if (k && g.v[k]) f.add(`${g.id}:${k}`); });
    localStorage.setItem(KEY, JSON.stringify([...f])); } catch (e) { }
}
const count = G => G.reduce((a, g) => a + Object.keys(g.v).length, 0);
function tally() { const f = found(), has = G => G.reduce((a, g) => a + Object.keys(g.v).filter(k => f.includes(`${g.id}:${k}`)).length, 0);
  return { ends: endings().filter(k => ENDINGS[k]).length + has(END92), endsN: Object.keys(ENDINGS).length + count(END92), truths: has(TRUTHS), truthsN: count(TRUTHS) }; }

function groupHTML(G) {
  const f = found();
  return G.map(g => `<div class="arc-g"><b>${esc(g.t)}</b><ul class="traits">${Object.entries(g.v).map(([k, line]) => f.includes(`${g.id}:${k}`) ? `<li>${esc(line)}</li>` : `<li class="muted">???? · ${g.y}</li>`).join("")}</ul></div>`).join("");
}
function archiveHTML() {
  const n = tally();
  return `<div class="kicker">1992 · endings per person</div>${groupHTML(END92)}
    <div class="kicker">Truths found · ${n.truths} of ${n.truthsN}</div>${groupHTML(TRUTHS)}`;
}

export { record, tally, archiveHTML };
