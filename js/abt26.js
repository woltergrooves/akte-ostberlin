// ===================== Abteilung 26 aan de telefoon (roadmap X3, 22 dec) =====================
// Loopt er een wants of een lijn, dan kun je één keer per maand de afdeling bellen (telefoon op je bureau, als er geen gesprek wacht):
// waar moeten ze op letten? Het geldt voor de uitschriften van de volgende maand (turn.js bugReports/tapReports). Zelf plaatsen kan niet.
// Staat (lui): S.abt26 = { t: beurt van het telefoontje, k: "politics" | "private" | "lose" }.
import { S, esc, save } from "./state.js";
import { nextT } from "./data.js";
import { closeModal, modal, refresh } from "./ui.js";
import { applyE, chips } from "./rules.js";
import { sfx } from "./audio.js";

const running = () => Object.keys(S.bugs || {}).length + Object.keys(S.taps || {}).length;
export const can26 = () => !!S && !S.civ && !S.over && running() > 0 && !(S.abt26 && S.abt26.t === S.t);
export const order26 = () => S.abt26 && nextT(S.abt26.t) === S.t ? S.abt26.k : null;
const POL = ["samizdat", "vrede", "milieu", "ausreise", "vlucht", "rias"], PRIV = ["westfam", "affaire", "schulden", "zwart", "drank"];
// eerst waar je om vroeg; is dat er niet, dan niets („you asked for politics“)
export function pick26(traits) { const k = order26(); return k === "politics" ? traits.filter(t => POL.includes(t)) : k === "private" ? traits.filter(t => PRIV.includes(t)) : traits; }

const O = [
  { k: "politics", t: "Only what is political", d: "The kitchen talk can stay on the tape.", e: { c: 1, g: 1 }, r: "‘Then I shall leave out the washing-up,’ she says. ‘That's most of it.’ Next month you will get fewer pages, and they will be the ones that Berlin reads." },
  { k: "private", t: "The private things", d: "Debts, affairs, parcels from the West.", e: { c: -4 }, r: "For a moment you only hear the machines behind her. ‘Those are always the clearest recordings,’ she says. ‘People speak up when they think that it's nobody's business.’" },
  { k: "lose", t: "Ask her to lose a tape", d: "It happens. Tapes are short in the Plan as well.", e: { c: 4, g: -2, d: 3 }, r: "‘We're down to the last box of tape in any case,’ says Frau Liebig. ‘I could record over it.’ She doesn't ask over what, and she makes a note of the time of your call." },
  { k: "", t: "Everything, as before", d: "She was only waiting for you to say so.", e: {}, r: "‘Everything, as before,’ she repeats, as she writes it down. She has been writing it down since 1961." },
];
export function call26() {
  const n = running(); sfx.paper && sfx.paper();
  modal(`<div class="kicker">Internal line · Abteilung 26</div><h1>Frau Liebig speaking</h1><div class="result">‘You have ${n === 1 ? "one line" : `${n} lines`} running with us,’ says Frau Liebig. ‘My girls type for eight hours a day, and after that they dream about other people's kitchens. What do you want them to listen for?’</div>
    <div class="choices">${O.map((o, i) => `<button class="ch" data-i="${i}"><b>${esc(o.t)}</b><span>${esc(o.d)}</span></button>`).join("")}</div>`, m => {
    m.querySelectorAll("[data-i]").forEach(b => b.onclick = () => {
      const o = O[+b.dataset.i]; S.abt26 = { t: S.t, k: o.k }; applyE(o.e); save(); refresh();
      modal(`<div class="kicker">Internal line · Abteilung 26</div><h1>${esc(o.t)}</h1><div class="result">${esc(o.r)}</div>${chips(o.e)}<button class="next" id="nx">Hang up</button>`, q => q.querySelector("#nx").onclick = () => { closeModal(); refresh(); }, { lock: true, kind: "call" });
    });
  }, { lock: true, kind: "call" });
}
