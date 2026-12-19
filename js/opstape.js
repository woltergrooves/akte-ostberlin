// ===================== X3b: BANDEN UITWERKEN (W2-X3-OPZET.md) =====================
// Eén keer per maand, werkdag, als er een wants (S.bugs) of een getapte lijn (S.taps) loopt: bureau-item *The tapes*,
// of de bandrecorder in KW „Linde“. Kost een half dagdeel. 75 s echte klok („Kessler wants it by one“).
// Zes fragmenten met ruis; per fragment: terugspoelen (ruis weg, kost tijd), typen, weglaten, of aandikken.
// Staat: S.tape12 = beurt waarin je het deed; S.tapePad = aangedikt/weggelaten over jezelf (de Auswertung kan het nalezen).
import { clockOn, spendHalf, today } from "./clock.js";
import { applyE, chips } from "./rules.js";
import { overheardLine } from "./turn.js";
import { regular } from "./life.js";
import { simpleMissions } from "./ops.js";
import { sfx } from "./audio.js";
import { Bd, P, S, conf, discoverLinks, esc, free, inbox, save, trLabel, turn } from "./state.js";
import { closeModal, closeSheet, modal, refresh } from "./ui.js";

const SECS = 75, REW = 7;
const clockOff = () => simpleMissions() || navigator.webdriver;
const speed = () => globalThis.__tapeSpeed || 1;   // alleen voor de test

// alledaags, per tijdvak
const DULL = () => S.ch === 1 ? [
  "The kettle is on. Somebody asks whether there is any milk left, and nobody answers.",
  "Two voices argue about whose turn it is to carry the coal up from the cellar.",
  "The radio is playing dance music from the RIAS. Somebody turns it down, then up again.",
  "Two women discuss a dress pattern from a magazine for most of a quarter of an hour.",
] : S.ch === 2 ? [
  "The television is on, and a child is told twice to be quiet because the Sandmännchen has started.",
  "Two voices argue about whether the Trabant will start tomorrow if it freezes tonight.",
  "Somebody is counting out money for the rent, twice, because it came out wrong the first time.",
  "Two men discuss the football. Dynamo Dresden have won the title again, and neither of them is pleased.",
] : [
  "The television is on. It is the West news, and somebody has turned it up for the weather.",
  "Two voices argue about whose turn it is to stand in the queue for the bread rolls.",
  "Somebody is practising the flute. It is the same four bars, over and over again.",
  "Two women discuss a cousin's wedding. They cannot agree on who should sit beside the aunts.",
];
// iets privés: niet strafbaar, wel bruikbaar
const PRIV = [
  "‘Don't tell your father, but I have been to the doctor again. It is my nerves, she says.’",
  "‘We can't pay back your sister until the summer. Please don't say anything to her yet.’",
  "‘He came home at three again last night. He said it was a meeting. Meetings don't smell like that.’",
  "‘The boy wets the bed again since he started at the new school. Don't laugh. He can hear you.’",
];
// dubbelzinnig: wat er gezegd werd, en wat je ervan kunt maken
const AMB = [
  ["‘If it goes on like this, we'll have to do something about it.’", "‘If it goes on like this, we'll have to do something about it’ (to be read as criticism of conditions in the GDR)."],
  ["‘They can all go to the devil, the whole lot of them up there.’", "‘They can all go to the devil, the whole lot of them up there’ (to be read as an attack on the Party leadership)."],
  ["‘Over there they would have fixed it in a week.’", "‘Over there they would have fixed it in a week’ (to be read as praise of the FRG at the GDR's expense)."],
];
// over jou
const SELF = () => [
  `‘Be careful what you say on the stairs. The man at number 12 in Kollwitzstraße works for the firm.’`,
  `‘You know the one I mean. Polite, always says good morning, and he comes home at all hours. He's with the Ministry, you know which one.’`,
];

// bronnen: elke wants en elke lijn met iemand die nog iets te verraden heeft
function sources() {
  const out = [];
  Object.keys(S.bugs || {}).forEach(bid => { const ppl = (S.people || []).filter(p => regular(p, bid) && free(p) && (p.traits || []).some(t => !conf(p, t))); if (ppl.length) out.push({ k: "bug", bid, ppl, name: Bd(bid).name }); });
  Object.keys(S.taps || {}).forEach(pid => { const p = P(pid); if (p && free(p) && (p.traits || []).some(t => !conf(p, t))) out.push({ k: "tap", pid, ppl: [p], name: `the line of ${p.name}` }); });
  return out;
}
export function tapeDue() {
  if (!S || S.civ || S.ch >= 4 || !clockOn() || S.tape12 === S.t) return false;
  const dy = today(); if (!dy || dy.free) return false;
  return sources().length > 0;
}
export function tapeRow() {
  if (!tapeDue()) return null;
  return { t: "The tapes", s: "A reel from the listening post is waiting for you. Type it up before one o'clock; it costs you half a morning.", go: () => { closeSheet(); tapeDesk(); } };
}

const pick = a => a[Math.floor(Math.random() * a.length)];
// zes fragmenten; woorden onder de ruis
function reel() {
  const src = sources().sort(() => Math.random() - 0.5)[0]; if (!src) return null;
  const p = src.ppl[Math.floor(Math.random() * src.ppl.length)], tr = pick(p.traits.filter(t => !conf(p, t)));
  const dull = [...DULL()].sort(() => Math.random() - 0.5);
  const F = [
    { k: "dull", t: dull[0] }, { k: "trait", t: `${p.name}: ${overheardLine(tr, p)}`, p: p.id, tr },
    { k: "priv", t: pick(PRIV), p: (src.ppl.find(q => q !== p) || p).id }, { k: "amb", ...(([a, b]) => ({ t: a, sharp: b }))(pick(AMB)), p: p.id },
    { k: "self", t: pick(SELF()) }, { k: "dull", t: dull[1] },
  ];
  const order = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5); if (order[0] === 1) order.push(order.shift());   // nooit meteen het belangrijke
  return { src, frags: order.map(i => ({ ...F[i], mask: mask(F[i].t), clear: false, out: null })) };
}
// een paar woorden onder de ruis (niet het eerste woord, niet de spreker)
function mask(t) {
  const w = t.split(" "), n = Math.max(1, Math.round(w.length * 0.22)), idx = new Set();
  while (idx.size < n) { const i = 1 + Math.floor(Math.random() * (w.length - 1)); if (!/:$/.test(w[i])) idx.add(i); }
  return w.map((x, i) => idx.has(i) ? "▒".repeat(Math.max(2, Math.min(6, x.length))) : x).join(" ");
}

// ---------- resultaat ----------
function finish(R, timeUp) {
  S.tape12 = S.t;
  const e = { xp: 2 }, lines = [], got = [];
  R.frags.forEach(f => {
    const o = f.out; if (!o) return;
    if (f.k === "trait" && o === "type") { const p = P(f.p); if (p && !conf(p, f.tr)) { if (f.clear) { p.known[f.tr] = { s: "zeker", src: "doc", w: "a tape transcript" }; p.pages = (p.pages || 0) + 3; got.push(p); inbox("bug", `Abschrift: ${p.name}`, `From ${R.src.name}, typed in your own hand:\n${f.t}\n\n✓ ${trLabel(f.tr)}`, p.id); } else { p.known[f.tr] = p.known[f.tr] || { s: "vermoed", src: "doc" }; p.pages = (p.pages || 0) + 1; lines.push(`The line about ${p.name} has holes in it. Kessler pencils ‘unclear’ in the margin, and it goes into the file as a suspicion.`); } } }
    if (f.k === "priv") { const p = P(f.p); if (o === "type") { e.c = (e.c || 0) - 1; if (p) p.pages = (p.pages || 0) + 2; lines.push("The private line goes into the Abschrift as well. It is nobody's crime, which is exactly why it will be useful one day."); } else lines.push("You leave the private line out. It is not a crime to be unhappy, not yet."); if (o === "out") e.c = (e.c || 0) + 1; }
    if (f.k === "amb" && o === "sharp") { S.tapePad = (S.tapePad || 0) + 1; e.g = (e.g || 0) + 1; lines.push("Kessler underlines the sentence you made clearer. ‘This is how an Abschrift should read,’ he says."); }
    if (f.k === "self") { if (o === "type") { e.g = (e.g || 0) + 1; lines.push("Kessler reads the line about you twice. ‘Good,’ he says. ‘At least you don't hide from your own tapes.’"); } else { S.tapePad = (S.tapePad || 0) + 1; } }
  });
  if (got.length) { discoverLinks(); e.xp += 2 * got.length; }
  applyE(e); spendHalf(); save(); refresh();
  const head = timeUp ? "At one o'clock Kessler's secretary takes the sheets out of the typewriter herself. ‘The rest can wait,’ she says. ‘Comrade Kessler can't.’" : "You pull the last sheet out of the typewriter and put the carbon copies in order.";
  modal(`<div class="kicker">Abschrift · ${esc(R.src.name)}</div><h1>The tapes</h1><div class="result">${esc([head, got.length ? `Confirmed: ${got.map(p => p.name).join(", ")}. It is in your card index.` : "Nothing in the Abschrift that confirms anything new.", ...lines].join("\n\n"))}</div>${chips(e)}<button class="next" id="nx">Back to the office</button>`, m => m.querySelector("#nx").onclick = () => closeModal());
}
// de maand erna: legt de Auswertung de band naast je Abschrift? (turn.js startTurn)
export function tapeMonth() {
  if (!S || S.civ || !S.tapePad) return;
  if (Math.random() < 0.45) { applyE({ g: -3, d: 3 }); inbox("warn", "Auswertung", "Somebody in Auswertung has listened to one of your reels and laid your Abschrift next to it. The two do not say quite the same thing. Nobody has said anything to you yet. (Favour −3, Suspicion +3)"); }
  S.tapePad = 0;
}

// ---------- de bandrecorder ----------
export function tapeDesk(done) {
  const R = reel(); if (!R) return;
  if (clockOff()) return picker(R, done);
  const st = { i: 0, t: 0, over: false, last: Date.now(), rew: false };
  const hhmm = () => { const m = Math.min(120, Math.floor(st.t / SECS * 120)); return `${11 + Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`; };
  modal(`<div class="stamp">ABT. 26</div><div class="kicker">Smaragd reel-to-reel · <b id="tpClk">11:00</b> · Kessler wants it by one</div>
    <h1>The tapes</h1><div class="result pmsay" id="tpSay">A reel from ${esc(R.src.name)}. You put on the headphones. The tape hisses, then a door, then voices.</div>
    <div class="shbar"><span>Reel</span><i><b id="tpReel" class="g"></b></i></div>
    <div class="tpfrag" id="tpFrag"></div><div id="tpAct" class="pmact"></div>`, m => {
    m.querySelector("#tpAct").onclick = ev => { const b = ev.target.closest("[data-a]"); if (!b || st.over || st.rew) return; const a = b.dataset.a, f = R.frags[st.i];
      if (a === "rew") { st.rew = true; st.t += REW; sfx.click(); say("You rewind and listen again, with your hand pressed over one ear."); setTimeout(() => { f.clear = true; st.rew = false; draw(); }, 600); return; }
      f.out = a; if (a !== "out") sfx.type(a === "sharp" ? 9 : 6); else sfx.click();
      st.i++; if (st.i >= R.frags.length) return end(false); say(pick(["The tape runs on.", "A pause on the tape. A chair scrapes.", "Somebody coughs. The voices come back.", "The reel squeaks. You hold your breath."])); draw(); };
  }, { lock: true });
  const say = t => { const e = document.getElementById("tpSay"); if (e) e.textContent = t; };
  const end = timeUp => { if (st.over) return; st.over = true; closeModal(); finish(R, timeUp); done && done(); };
  const draw = () => {
    const q = id => document.getElementById(id); if (!q("tpAct") || st.over) return; const f = R.frags[st.i];
    q("tpReel").style.width = `${Math.round(st.i / R.frags.length * 100)}%`;
    q("tpFrag").innerHTML = `<div class="pmhead"><span>Fragment ${st.i + 1} of ${R.frags.length}</span></div><p class="mono">${esc(f.clear ? f.t : f.mask)}</p>`;
    q("tpAct").innerHTML = `${f.clear ? "" : `<button class="ch" data-a="rew"><b>Rewind</b><span>Hear it again without the noise. Costs you a few minutes.</span></button>`}
      <button class="ch" data-a="type"><b>Type it</b><span>${f.clear ? "Word for word." : "With ‘[unclear]’ where the noise is."}</span></button>
      ${f.k === "amb" ? `<button class="ch" data-a="sharp"><b>Make it clearer</b><span>Add what they meant. Kessler likes an Abschrift that says something.</span></button>` : ""}
      <button class="ch" data-a="out"><b>Leave it out</b><span>Not everything on a tape belongs in a file.</span></button>`;
  };
  const tick = () => {
    if (st.over) return; const now = Date.now(), dt = Math.min(0.5, (now - st.last) / 1000) * speed(); st.last = now; st.t += dt;
    const c = document.getElementById("tpClk"); if (c) c.textContent = hhmm();
    if (st.t >= SECS) return end(true);
    requestAnimationFrame(tick);
  };
  draw(); requestAnimationFrame(tick);
}
// zonder klok: per fragment een keuze, zonder ruis
function picker(R, done) {
  let i = 0;
  const show = () => {
    if (i >= R.frags.length) { closeModal(); finish(R, false); return done && done(); }
    const f = R.frags[i]; f.clear = true;
    modal(`<div class="stamp">ABT. 26</div><div class="kicker">Fragment ${i + 1} of ${R.frags.length} · ${esc(R.src.name)}</div><div class="result mono">${esc(f.t)}</div><div class="choices">
      <button class="ch" data-a="type"><b>Type it</b></button>${f.k === "amb" ? `<button class="ch" data-a="sharp"><b>Make it clearer</b></button>` : ""}<button class="ch" data-a="out"><b>Leave it out</b></button></div>`,
      m => m.querySelectorAll("[data-a]").forEach(b => b.onclick = () => { f.out = b.dataset.a; i++; show(); }));
  };
  show();
}
