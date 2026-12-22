// Q4b · Het archief: eindes en gevonden waarheden over alle runs heen (Q34-OPZET.md)
// localStorage `akte-truths-v1` = lijst "groep:sleutel". Vastgelegd in finish() (ending.js).
// L2 (22 dec): dit is nu een prikbord (boardHTML). Niet gevonden = een zwartgelakte regel; geen spoilers in lege vakjes.
// SUMS = wat je pas ziet als je levens naast elkaar legt: `need` telt gevonden waarheden, `of` = de groepen waar de draad naartoe loopt.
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
  { id: "name", y: 1992, t: "Field eight", get: S => S.ch === 4 && T(S).told92 && T(S).dead && (S.flags && S.flags.nameSaid92 ? "said" : "open"),
    v: { said: "The name of the dead is in a school exercise book.", open: "The box for the name of the dead is still empty." } },
];

// waarheden van de hoofdlijn
const TRUTHS = [
  { id: "nineteen", y: 1961, t: "Question nineteen", get: S => (S.ch >= 3 || S.ch === 2 && S.over) && S.leven && S.leven.sec,
    v: { aunt: "An aunt in Hamburg. They knew about her already.", silence: "Two minutes of silence in 1956.", june: "One stone, 1953. It missed.", badge: "Your father's Party badge, 1937." } },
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
  { id: "street", y: 1990, t: "In the same street", get: S => S.leven && S.ch >= 3 ? Object.entries(S.leven.nb || {}).filter(([id]) => (S.people || []).some(p => p.id === id && p.status !== "gevlucht")).map(x => x[1]) : null,
    v: { k1: "A neighbour who reported to the Kriminalpolizei.", berlin: "A neighbour who reported to another department." } },
  { id: "stairs", y: 1991, t: "IM „Rimbaud“", get: S => S.mol && (S.mol.read || S.ch === 4) && S.mol.root && "child",
    v: { child: "The child on your stairs with the exercise book." } },
];

// L2 · de draden: samen meer dan één leven waard
const n = (f, id) => { const g = [...TRUTHS, ...END92].find(x => x.id === id); return Object.keys(g.v).filter(k => f.includes(`${id}:${k}`)).length; };
const SUMS = [
  { id: "window", of: ["keeper"], need: f => n(f, "keeper") >= 2, t: "Nobody was „Fenster“. It was a chair at a window, and in every life somebody else was sitting on it." },
  { id: "nine", of: ["dead"], need: f => n(f, "dead") >= 2, t: "Somebody dies at number 9, whatever you do. All you ever decided was the name." },
  { id: "paper", of: ["report", "dead"], need: f => n(f, "report") >= 2, t: "There are several reports of that night, and all of them are signed. There is only one post-mortem." },
  { id: "asks", of: ["child", "kid"], need: f => n(f, "child") >= 2, t: "It is always a different child. It is always the same question." },
  { id: "line", of: ["nineteen"], need: f => n(f, "nineteen") >= 3, t: "Everybody had something for question nineteen. That is what the question was for." },
  { id: "double", of: ["street", "stairs"], need: f => n(f, "street") >= 2, t: "Three departments were watching the same staircase. None of them told the others, and all of them were pleased with the result." },
  { id: "chef", of: ["kessler", "box"], need: f => n(f, "kessler") >= 2 && n(f, "box") >= 2, t: "Kessler kept the box for you every time. He never once said what he wanted for it." },
];
const WHOLE = "Put the lives next to each other, and most of it stays where it was: the night, the box, the window, a brother. What changes is the handwriting. It is yours.";
const sums = f => SUMS.filter(x => x.need(f));


function found() { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; } }
// geeft terug wat er deze keer nieuw bij kwam (eindscherm)
function record(S) {
  const nw = [];
  try { const old = found(), f = new Set(old);
    [...TRUTHS, ...END92].forEach(g => [].concat(g.get(S) || []).forEach(k => { const id = `${g.id}:${k}`; if (g.v[k] && !f.has(id)) { f.add(id); nw.push([g.t, g.v[k]]); } }));
    const was = sums(old), l = [...f]; sums(l).filter(x => !was.includes(x)).forEach(x => nw.push(["", x.t]));
    localStorage.setItem(KEY, JSON.stringify(l)); } catch (e) { }
  return nw;
}
const count = G => G.reduce((a, g) => a + Object.keys(g.v).length, 0);
function tally() { const f = found(), has = G => G.reduce((a, g) => a + Object.keys(g.v).filter(k => f.includes(`${g.id}:${k}`)).length, 0);
  return { ends: endings().filter(k => ENDINGS[k]).length + has(END92), endsN: Object.keys(ENDINGS).length + count(END92), truths: has(TRUTHS), truthsN: count(TRUTHS), ends92: has(END92), ends92N: count(END92) }; }

// het prikbord: briefjes met wat je gelezen hebt, zwartgelakt wat nog niet; rode draden naar wat je pas over meer levens ziet
function boardHTML() {
  const f = found(), T = tally(), on = sums(f), all = on.length === SUMS.length;
  const slip = (g, i) => { const have = Object.keys(g.v).filter(k => f.includes(`${g.id}:${k}`)); return `<div class="tb-n${have.length ? "" : " no"}" data-g="${g.id}" style="--r:${[-1.4, .9, -.5, 1.6, -1, .4][i % 6]}deg"><i class="pin"></i><small>${g.y}</small><b>${esc(g.t)}</b>${Object.entries(g.v).map(([k, l], j) => have.includes(k) ? `<p>${esc(l)}</p>` : `<p class="blk" aria-label="blacked out"><s style="width:${[82, 64, 91, 73][(i + j) % 4]}%"></s></p>`).join("")}</div>`; };
  return `<div class="tb-h"><h1>The board</h1><p>${T.truths + T.ends92} of ${T.truthsN + T.ends92N} read, over all your lives. ${f.length ? "The rest is still blacked out." : "Finish a life, and what you read at the end is pinned up here."}</p></div>
    <div class="tb"><svg class="tb-s" aria-hidden="true"></svg><div class="tb-g">${TRUTHS.map(slip).join("")}</div><div class="tb-l">1992</div><div class="tb-g">${END92.map((g, i) => slip(g, i + 3)).join("")}</div>
    <div class="tb-c">${on.map((x, i) => `<div class="tb-y" data-of="${x.of.join()}" style="--r:${[.8, -1.2, .5, -.6][i % 4]}deg"><i class="pin"></i>${esc(x.t)}</div>`).join("")}${all ? `<div class="tb-y all"><i class="pin"></i>${esc(WHOLE)}</div>` : `<p class="tb-w">${on.length ? `${SUMS.length - on.length} more thread${SUMS.length - on.length > 1 ? "s" : ""} to find.` : "No threads yet. They need more than one life."}</p>`}</div></div>
    <button class="next" id="nx">Leave it hanging</button>`;
}
// draden tekenen als het bord er staat
function boardThreads(m) {
  const B = m.querySelector(".tb"), v = m.querySelector(".tb-s"); if (!B || !v) return;
  const at = e => { let x = e.offsetWidth / 2, y = 7, p = e; while (p && p !== B) { x += p.offsetLeft; y += p.offsetTop; p = p.offsetParent; } return [x, y]; };
  v.setAttribute("viewBox", `0 0 ${B.offsetWidth} ${B.offsetHeight}`); v.style.height = B.offsetHeight + "px";
  v.innerHTML = [...m.querySelectorAll(".tb-y[data-of]")].flatMap(y => y.dataset.of.split(",").map(id => { const a = m.querySelector(`.tb-n[data-g="${id}"]`); if (!a) return ""; const [x1, y1] = at(a), [x2, y2] = at(y); return `<path d="M${x1} ${y1}Q${(x1 + x2) / 2 + 18} ${(y1 + y2) / 2 + 26} ${x2} ${y2}"/>`; })).join("");
}
const boardOpen = () => found().length > 0;

export { record, tally, found, boardHTML, boardThreads, boardOpen, TRUTHS, END92, SUMS, sums };
