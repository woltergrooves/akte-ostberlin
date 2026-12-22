// ===================== L2 · VERMOEDENS: wat je in een eerder leven ontdekte, gaat mee als iets wat je niet kunt verklaren =====================
// Bij een nieuw spel worden de gevonden waarheden (archive.js) omgezet in vermoedens. Eén per Akte kun je toetsen (half dagdeel), op de
// bladzijde *Your file › Who writes*. Je krijgt alleen een antwoord over dít leven: geen punten, geen bonus.
// Staat (lui): S.hunch = { list: [sleutel], did: { akte: sleutel }, wait: { k, t }, res: [{ k, t, yes, txt }], said }. Oude saves hebben hem niet.
import { TURNS, nextT } from "./data.js";
import { Bd, P, S, addLog, esc, inbox, save, turn } from "./state.js";
import { clue } from "./quest.js";
import { mole, molNote } from "./mole.js";
import { found } from "./archive.js";
import { spendHalf } from "./clock.js";
import { isOpen, keyDay } from "./opening.js";
import { modal, closeModal, refresh, rerender } from "./ui.js";
import { popup } from "./popup.js";
import { sfx } from "./audio.js";

const isK = k => (S.own || {}).keeper === k;
// t = het vermoeden, do = de proef; yes/no = wat ervan kwam; r() geeft { yes, txt } en zet zelf neer wat je nu weet
const writer = (who, t, act, yes, no, short) => ({ t, do: act, ok: () => who !== "gerd" || !!(S.tunnel && (S.tunnel.gerdMet || S.tunnel.gerd)),
  r: () => { const y = isK(who); clue(S, `hunch_${who}_${S.ch}`, who, y ? short[0] : short[1]); return { yes: y, txt: y ? yes : no }; } });
export const HUNCH = {
  "keeper:pohl": writer("pohl", "Herr Pohl writes things down.", "Tell Herr Pohl, and nobody else, that you have toothache.",
    "The service clinic sends you a card: dentist, Tuesday, seven o'clock. You never asked for an appointment. The box marked ‘Referred by’ is empty.",
    "Herr Pohl brings you a bag of cloves and stays for half an hour. Nobody else ever asks about your tooth.", ["He was the only one who knew about the tooth. The clinic wrote to you.", "He was the only one who knew about the tooth. Nobody else asked."]),
  "keeper:katrin": writer("katrin", "It is somebody who knows how you sleep.", "Tell Katrin, and nobody else, that you may be sent to Stralsund for a week.",
    "Kessler stops you in the corridor. ‘I hear you like the sea,’ he says. ‘Who told you that we had anything in Stralsund?’",
    "Katrin has looked up the trains to Stralsund and written them on the back of an envelope. At the office nobody mentions the sea.", ["You told her about Stralsund, and nobody else. Kessler had heard of it.", "You told her about Stralsund, and nobody else. It stayed in the kitchen."]),
  "keeper:kessler": writer("kessler", "It never left the office.", "Leave a page in your desk with the wrong date on it, where only Kessler would look.",
    "The page is where you left it. The date has been corrected, in green ink.",
    "The page is where you left it, with the wrong date on it and a week's dust.", ["The wrong date in your desk was corrected, in green ink.", "The wrong date in your desk is still wrong."]),
  "keeper:gerd": writer("gerd", "It is somebody who knows where the wires run.", "Tell Gerd, and nobody else, that you keep an envelope behind the meter cupboard.",
    "The envelope is still behind the meter cupboard. You had stuck the flap down on the left. Now it is stuck down on the right.",
    "The envelope is still behind the meter cupboard, with a thread of cobweb across it. Gerd has oiled the hinge in passing, because it squeaked.", ["You told him about the envelope. The flap has been opened and closed again.", "You told him about the envelope. Nobody has touched it."]),
  "stairs:child": { t: "Rimbaud was a child on a staircase.", do: "Ask the school for its old exercise books.", ok: () => !!mole(S),
    r: () => { const m = mole(S), b = Bd(m.home), w = b ? b.name.split(" · ")[0] : "round the corner"; molNote(S, turn().y, `An old exercise book from the school, with columns about the neighbours. The address on the cover: ${w}.`);
      return { yes: true, txt: `The school sends over a box of old exercise books. One of them has no sums in it, only names and times, in neat columns. The address on the cover is ${w}. Somebody has given it a 1.` }; } },
  street: { t: "Somebody in your street already reports to another desk.", do: "Send Abteilung XII a question about the whole street.", ok: () => !!S.leven && Object.keys(S.leven.nb || {}).length > 0,
    r: () => { const p = Object.keys(S.leven.nb).map(P).find(q => q && q.status === "vrij" && !q.nbSeen); if (!p) return { yes: false, txt: "Abteilung XII sends the whole street back: nothing to report. Somebody has ticked every name, very neatly, without reading them." };
      p.nbSeen = true; addLog(p, S.leven.nb[p.id] === "k1" ? "Registered with the Kriminalpolizei" : "Registered with another department in Berlin");
      return { yes: true, txt: `The list comes back with one coloured tab on it, at ${p.name}. Registered, but not with you. Nobody says with whom until you ask, and then they ask why you want to know.` }; } },
};
const keyOf = k => k.startsWith("street:") ? "street" : k;
export function startHunch() {
  const l = [...new Set(found().map(keyOf))].filter(k => HUNCH[k]); if (l.length) S.hunch = { list: l, did: {}, wait: null, res: [] };
}
const open = () => S.hunch && !S.civ && !S.free && isOpen("desk") && !keyDay();
// maandtik (turn.js startTurn): het antwoord, en één keer dat het je opvalt
export function hunchMonth() {
  const H = S && S.hunch; if (!H) return;
  if (H.wait && H.wait.t < S.t) { const w = H.wait; H.wait = null; const x = settle(w.k); if (x) inbox(x.yes ? "warn" : "info", "What came of it", x.txt); }
}
export function hunchTick() {
  const H = S && S.hunch; if (!H || H.said || S.over || !open()) return;
  H.said = 1; save(); popup({ k: "clue", kicker: "Your file", title: "You have a feeling about something", sub: "You could not say where you have it from.", ms: 6500 });
}
setInterval(hunchTick, 2300);
function settle(k) {
  const h = HUNCH[k]; if (!h || !h.ok()) return null; const x = h.r();
  S.hunch.res.push({ k, t: S.t, yes: x.yes, txt: x.txt }); return x;
}
export function hunchHTML() {
  const H = S.hunch; if (!H) return ""; const l = H.list.filter(k => HUNCH[k].ok()); if (!l.length && !H.res.length) return "";
  const can = open() && !H.did[S.ch] && !H.wait;
  return `<div class="hunch"><div class="kicker">A feeling</div><p class="who">You could not say where you have it from. ${H.wait ? "You are waiting to see what comes of it." : S.civ || S.free ? "" : H.did[S.ch] ? "You have tried one of them in these years. More would be noticed." : "You can put one of them to the test, once in these years."}</p>
    ${l.map(k => { const r = H.res.filter(x => x.k === k).pop(), w = H.wait && H.wait.k === k;
      return `<div class="ownpin${r && !r.yes ? " out" : ""}"><p>${esc(HUNCH[k].t)}</p>${r ? `<p>${esc(r.txt)}<small> · ${esc(TURNS[r.t].label)}</small></p>` : ""}</div>${can && !r ? `<div class="acts one"><button class="act" data-hn="${esc(k)}"><b>${esc(HUNCH[k].do)}</b><span>Half a part of the day.</span></button></div>` : w ? `<p class="muted small">${esc(HUNCH[k].do)} Done. Now you wait.</p>` : ""}`; }).join("")}</div>`;
}
export function hunchBind(el) {
  el.querySelectorAll("[data-hn]").forEach(b => b.onclick = () => {
    const H = S.hunch, k = b.dataset.hn; if (!open() || H.did[S.ch] || H.wait) return;
    H.did[S.ch] = k; sfx.type && sfx.type(3); spendHalf();
    const nx = TURNS[nextT(S.t)];
    if (nx && nx.ch === S.ch) { H.wait = { k, t: S.t }; save(); refresh(); return rerender(); }
    const x = settle(k); save(); refresh();   // laatste maand van een Akte: het antwoord komt meteen
    modal(`<div class="kicker">What came of it</div><div class="result">${esc(x ? x.txt : "Nothing came of it.")}</div><button class="next" id="nx">OK</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); rerender(); });
  });
}
