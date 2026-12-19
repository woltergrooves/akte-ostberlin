// ===================== W2d: WERK EN THUIS BOTSEN (W2-X3-OPZET.md → W2d) =====================
// Gezin en Geweten krijgen gevolgen. Hoogstens één keer per maand, vanaf de derde dag, wacht er 's avonds iemand thuis:
//   quarrel  · Gezin < 40: ruzie (moeder of Katrin) · belofte → volgende maand gecontroleerd (S.clash.late: Skat, laat op kantoor)
//   ask      · Katrin stelt vragen (Verdenking ≥ 30 of veel late avonden)
//   school   · Akte III: Jens heeft op school iets doorverteld wat thuis gezegd is (Geweten ≥ 55)
//   sleep    · Geweten < 30: je slaapt niet; om drie uur 's nachts in de keuken
//   broken   · de belofte van vorige maand is gebroken (Gezin −5)
//   away     · Gezin < 15: Katrin gaat met Jens een paar weken naar haar zus (S.clash.away = beurt; aan tafel zit niemand)
// Speelt thuis (flat), kost de avond, daarna de volgende dag. Staat: S.clash = { t, seen: [], late, prom, away } (lui).
import { clockOn, famL, nextDay, today } from "./clock.js";
import { homeEra } from "./home.js";
import { talk } from "./talk.js";
import { applyE, chips, openEvent } from "./rules.js";
import { IX, enterInterior } from "./interior.js";
import { sfx } from "./audio.js";
import { S, esc, save, turn } from "./state.js";
import { closeModal, closeSheet, modal, refresh, toast } from "./ui.js";
import { holdFor } from "./scene.js";
import { deskItems } from "./dienstbuch.js";

const C = () => (S.clash = S.clash && S.clash.seen ? S.clash : { t: -1, seen: [], late: 0 });
export const clashLate = () => { if (S) C().late = (C().late || 0) + 1; };   // Skat, laat op kantoor: telt voor de belofte
export const awayNow = () => !!(S && S.clash && S.clash.away != null && S.t - S.clash.away < 1);

const MUM = { n: "Your mother", fig: "fig_burgeres", key: 0xf0e0c0 };
const KAT = { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff };
const JENS = { n: "Jens", fig: "fig_burger", key: 0xf8e0a0, kid: true };
const kat = () => homeEra() !== "m61";

// elk: { id, if(S), title, cast, lines, opts, ends: { key: { e, r, fx? } } }
const CL = [
  { id: "broken", if: S => S.clash.prom === S.t - 1 && (S.clash.late || 0) >= 2, title: "A promise", cast: () => kat() ? { k: KAT } : { k: MUM },
    lines: () => [{ who: "k", t: `Last month you promised. Since then you have been out ${C().late} evenings, and I counted every one of them.` }, { who: "k", t: "I'm not going to shout. I'm only telling you that I counted." }],
    opts: [{ t: "‘It was work.’", end: "work" }, { v: "schweigen", t: "Say nothing.", end: "quiet" }],
    ends: { work: { e: { fam: -5 }, r: "‘It always is,’ she says. She goes to bed first and leaves the hall light off, which she has never done before." }, quiet: { e: { fam: -4, c: 1 }, r: "She waits for a while, and then she nods, as if you had answered. In a way you had." } } },
  { id: "away", if: S => S.gezin < 15 && kat() && S.clash.away == null, title: "A suitcase in the hall", cast: () => ({ k: KAT }),
    lines: () => [{ who: "nar", t: S.ch === 3 ? "There is a suitcase in the hall when you come home. Jens's school bag is standing next to it." : S.ch === 2 ? "There is a suitcase in the hall when you come home, and the pram is folded up beside it." : "There is a suitcase in the hall when you come home. It is Katrin's, and it is already packed." }, { who: "k", t: `${S.ch === 1 ? "I'm" : "We are"} going to my sister's in Köpenick for a few weeks. I need to sleep somewhere without waiting for a key in the door.` }],
    opts: [{ t: "‘Go, then.’", end: "go" }, { t: "‘Stay. I'll change.’", end: "stay" }],
    ends: { go: { e: { c: -1 }, fx: S => { S.clash.away = S.t; }, r: "The next morning the S-Bahn takes them to Köpenick. The flat is so quiet that you can hear the electricity meter." }, stay: { e: { fam: 4 }, fx: S => { S.clash.prom = S.t; S.clash.late = 0; }, r: "Katrin unpacks the suitcase slowly, one thing at a time. ‘Show me,’ she says. ‘Don't tell me.’" } } },
  { id: "quarrel", if: S => S.gezin < 40, title: "Waiting up", cast: () => kat() ? { k: KAT } : { k: MUM },
    lines: () => kat()
      ? [{ who: "k", t: "Supper was at seven. It is ten past ten. I put your plate in the oven at eight, and I took it out again at nine." }, { who: "k", t: "I don't want to know where you were. I want to know whether you will be here tomorrow." }]
      : [{ who: "k", t: "You come home later every week. The woman downstairs asks me if you have a sweetheart." }, { who: "k", t: "I told her yes. It is easier than telling her the truth." }],
    opts: [{ t: "Promise to be home on time.", end: "prom" }, { t: "‘You know what my work is.’", end: "work" }, { v: "luegen", t: "Make up a reason.", end: "lie" }],
    ends: { prom: { e: { fam: 3 }, fx: S => { S.clash.prom = S.t; S.clash.late = 0; }, r: "‘Next month, then,’ she says. ‘I'll be counting.’ She doesn't smile, but she warms the plate up again." }, work: { e: { fam: -2, g: 1 }, r: "‘I know what your work is,’ she says. ‘That's the problem.’ The plate goes back into the oven, without you." }, lie: { e: { fam: 1, c: -2 }, r: "She believes you, or she decides to. That is worse, and you both know it by the morning." } } },
  { id: "ask", if: S => kat() && (S.dossier >= 30 || (S.clash.late || 0) >= 3), title: "Questions", cast: () => ({ k: KAT }),
    lines: () => [{ who: "k", t: "A man rang the bell today and asked if you were at home. He didn't give a name. He had a car with a Berlin number." }, { who: "k", t: "Are they watching us now as well? Tell me, because I'd like to know what to wear." }],
    opts: [{ t: "‘It's routine.’", end: "routine" }, { v: "melden", t: "Tell her what you know.", end: "tell" }, { t: "Ask what he looked like.", end: "ask" }],
    ends: { routine: { e: { fam: -1 }, r: "‘Routine,’ Katrin repeats. She closes the curtains, although it isn't dark yet." }, tell: { e: { fam: 2, c: 1, d: 2 }, r: "You tell her as much as you can, which is not much. She listens like somebody listening to a radio from far away." }, ask: { e: { fam: -2, c: -1 }, r: "‘You're doing it now,’ Katrin says. ‘You're asking me like a witness.’ She goes to bed without answering." } } },
  { id: "school", if: S => S.ch === 3 && turn().y >= 1988 && S.geweten >= 55, title: "A letter from school", cast: () => ({ k: KAT, j: JENS }),
    lines: () => [{ who: "nar", t: "There is a letter from the school on the table. The class teacher would like a word with ‘the father’." }, { who: "j", t: "I only said what you said at supper. That the people who want to leave aren't all traitors." }, { who: "k", t: "He said it in civics class. In front of everybody, and the Pioneer leader." }],
    opts: [{ t: "Go to the school yourself.", end: "go" }, { t: "Ask Kessler to make it disappear.", end: "kes" }, { t: "Tell Jens to keep quiet in future.", end: "quiet" }],
    ends: { go: { e: { fam: 2, d: 3 }, r: "The teacher sees your card and goes pale. ‘A misunderstanding,’ she says. Jens's report says ‘politically mature’, and he never forgives you for it." }, kes: { e: { g: -2, fam: 1 }, r: "Kessler makes one call. ‘Your son talks like your brother,’ he says afterwards. ‘That is not a compliment.’" }, quiet: { e: { fam: -3, c: -1 }, r: "Jens nods. From then on he says nothing at supper at all, and Katrin looks at you as if you had planned it." } } },
  { id: "sleep", if: S => S.geweten < 30, title: "Three in the morning", cast: () => kat() ? { k: KAT } : { k: MUM },
    lines: () => [{ who: "nar", t: "It is three in the morning. You are sitting in the kitchen in the dark, with a cup of tea that went cold an hour ago." }, { who: "k", t: kat() ? "You were talking in your sleep again. A name, twice. I didn't know it." : "Your father sat like that too, in 1945. He never told me why, either." }],
    opts: [{ t: "‘Go back to bed.’", end: "bed" }, { t: "Tell her the name.", end: "name" }],
    ends: { bed: { e: { fam: -1 }, r: "She goes. You hear her lie awake, which is a sound like any other, if you have learned to listen for it." }, name: { e: { fam: 2, c: 2 }, r: "She says the name back to you, quietly, as if to make sure she will remember it. Then she makes fresh tea." } } },
];

function pick() {
  const c = C();
  return CL.find(x => (x.id === "broken" || x.id === "away" || !c.seen.includes(x.id) || x.id === "quarrel") && x.if(S));
}
export function clashDue() {
  if (!S || S.civ || S.ch >= 4 || !clockOn() || S.day.over || S.day.part !== "evening") return null;
  const c = C(); if (c.t === S.t || !today() || S.day.i < 2) return null;
  if (c.away != null && S.t - c.away >= 1 && !c.back) { return { id: "back" }; }
  return pick();
}
export function clashRow() {
  const x = clashDue(); if (!x) return null;
  if (x.id === "back") return { t: "Home again", s: `${famL()} ${S.ch === 1 ? "is" : "are"} back from Köpenick.`, main: true, go: () => { const c = C(); c.back = 1; c.t = S.t; applyE({ fam: 8 }); save(); refresh(); modal(`<div class="kicker">${esc(famL())}</div><h1>Home again</h1><div class="result">The suitcase is back in the hall, and then back on top of the wardrobe. Nobody mentions Köpenick at supper, and the plates are warm again.</div>${chips({ fam: 8 })}<button class="next" id="nx">Good night</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); nextDay(false); save(); refresh(); }); } };
  return { t: x.title, s: `${famL() === "your mother" ? "Your mother" : "Katrin"} is waiting up for you at home. It costs you the evening.`, main: true, go: () => clashPlay(x) };
}
export function clashPlay(x, done) {
  closeModal(); closeSheet();
  { const w = deskItems(); if (w.length) { toast("Deal with the waiting matters first."); return openEvent(w[0]); } }
  const c = C(); c.t = S.t; if (!c.seen.includes(x.id)) c.seen.push(x.id); save();
  const end = (e, r) => { applyE(e || {}); save(); refresh();
    modal(`<div class="kicker">${esc(famL())}</div><h1>${esc(x.title)}</h1><div class="result">${esc(r || "")}</div>${chips(e || {})}<button class="next" id="nx">Good night</button>`,
      m => { let once = false; m.querySelector("#nx").onclick = () => { if (once) return; once = true; closeModal(); nextDay(false); sfx.paper && sfx.paper(); save(); refresh(); done && done(); }; }); };
  const script = { cast: x.cast(), ends: x.ends, start: "in", nodes: { in: { lines: x.lines(), opts: x.opts } } };
  const go = () => talk(script, { done: (key, eSum) => { const en = x.ends[key] || {}; closeModal(); end(eSum && Object.keys(eSum).length ? eSum : en.e, en.r); } });
  if (!(IX && IX.kind === "flat" && IX.bid === "kollwitz")) { enterInterior("flat", "kollwitz", { supper: true }); holdFor(500, go); } else go();
}
