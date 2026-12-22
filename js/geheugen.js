// ===================== Spoor A · fase Wijk (19 dec) =====================
// Uit claude/akte-ontwerpronde.md: A1 het maandrapport komt terug, A5 de wijk onthoudt wat jij deed,
// D2 bewoners die elkaar aangeven, D3 geheugen per bewoner.
// Geen saveversie nodig: alles is lui.
//   p.mem = [{ t, ch, k }]   (hoogstens 6; D3)
//   S.reps = [{ t, ch, lab, items: [{ id, title, main, rep }], pad }]   (A1)
//   S.den = { n, open, did: {}, later: [] }   (D2)
//   S.repq = { 2: key, 3: key }   (A1: de gesprekken van Matthes en Fuchs)
import { TURNS, TRAITS, FAKEABLE, plusT } from "./data.js";
import { S, P, R, rand, esc, turn, inbox, svc, addLog, free, pron, obj, Pron, conf, trLabel, save } from "./state.js";
import { clockOn, today, spendHalf } from "./clock.js";
import { applyE, chips } from "./rules.js";
import { modal, closeModal, closeSheet, refresh, sheet, personView } from "./ui.js";
import { stage } from "./scene.js";
import { talk } from "./talk.js";
import { TALKSG } from "./talksG.js";
import { sfx } from "./audio.js";

const lab = t => (TURNS[t] || TURNS[0]).label;
const mon = t => { const T = TURNS[t] || TURNS[0], m = T.label.split(" "); return T.y === turn().y ? m.slice(0, -1).join(" ") : T.label; };

// ---------- D3 · geheugen per bewoner ----------
// soort → [regel in „Between you“, gewicht voor A5 (negatief = warm)]
export const MEM = {
  chat: ["Small talk on the street", 0],
  ask: ["You asked about the neighbours", 0],
  askF: ["You asked about the neighbours, and it showed", 1],
  press: ["You asked for the Ausweis on the street", 1],
  pressF: ["You asked for the Ausweis in front of the tram stop", 2],
  cof: ["You brought West coffee", -1],
  dm: ["You slipped an envelope with West marks", 0],
  verhoor: ["You questioned them at the office", 3],
  warn: ["You gave them a warning interview", 3],
  seen: ["They caught you following them", 2],
  post: ["A letter that arrived already opened", 2],
  favour: ["You did a favour", -3],
  forgot: ["You promised a favour and forgot it", 1],
  refused: ["Refused to sign for you", 2],
  arrest: ["They were arrested", 4],
  denW: ["You asked about a letter they wrote", 1],
  denT: ["A neighbour's letter about them went on their card", 2],
  denWarn: ["You warned them about their letters", 2],
};
export function remember(p, k) {
  if (!p || !MEM[k] || p.family) return;
  const m = p.mem = p.mem || [];
  m.push({ t: S.t, ch: S.ch, k });
  if (m.length > 6) m.splice(0, m.length - 6);
}
const memOf = p => (p && p.mem) || [];
// A5: hoe koud iemand op straat tegen je is (oudere Aktes tellen half, rond naar beneden)
export function coldOf(p) {
  if (!p) return 0;
  let s = 0; memOf(p).forEach(x => { const w = MEM[x.k][1]; s += x.ch === S.ch ? w : Math.trunc(w / 2); });
  return s + 2 * (p.wary || 0);
}
export const avoids = p => !!p && p.status !== "im" && !p.family && coldOf(p) >= 3;
export const warmTo = p => !!p && coldOf(p) <= -2;

// D3: wat iemand zegt als je iets doet wat je al eens deed
const SAY = {
  ask: m => [`‘You asked me that in ${m}. The answer is still the same.’`, `‘In ${m} it was the same question. Do you write the answers down somewhere?’`],
  press: m => [`‘My Ausweis again? You saw it in ${m}. I haven't changed my face.’`],
  verhoor: m => [`‘The last time we talked was in ${m}, across a desk.’`],
  warn: m => [`‘I remember ${m}. I remember all two hours of it.’`],
  seen: m => [`‘Are you going to follow me home again, like in ${m}?’`],
  post: m => [`‘In ${m} my letter arrived with the envelope rippled, as if it had been steamed open. I don't write letters any more.’`],
  favour: m => [`‘You sorted that out for me in ${m}. I haven't forgotten.’`],
  forgot: m => [`‘You promised me something in ${m}. I'm still waiting, by the way.’`],
  cof: m => [`‘Is there coffee again? In ${m} there was coffee.’`],
};
// talkMenu-keuze → de soort die in het geheugen terugkomt
const ECHO = { ask: ["ask", "askF"], press: ["press", "pressF"], chat: [], cof: ["cof"], dm: [] };
export function memSay(p, c) {
  const m = memOf(p); if (!m.length) return "";
  // eerst een herhaling van dezelfde vraag (dezelfde Akte, een eerdere maand)
  const same = m.filter(x => (ECHO[c] || []).includes(x.k) && x.ch === S.ch && x.t < S.t).pop();
  if (same) { const k = same.k.replace(/F$/, ""); return rand(SAY[k](mon(same.t))); }
  // dan het zwaarste wat je ooit deed (of de gunst), hoogstens één regel
  const big = m.slice().reverse().find(x => ["verhoor", "warn", "seen", "post", "favour", "forgot"].includes(x.k));
  if (big && R() < 0.75) {
    if (big.ch !== S.ch) return `‘We've met before, haven't we? ${TURNS[big.t].y}. You were younger, and so was I.’`;
    return rand(SAY[big.k](mon(big.t)));
  }
  return "";
}
// A5: stemming op straat (wijk.js walkerCard), alleen als er geen sterkere stemming is
export function memMood(p) {
  if (warmTo(p)) return `${p.fn} lifts a hand to you from across the street, and means it.`;
  if (!avoids(p)) return "";
  const last = memOf(p).slice().reverse().find(x => MEM[x.k][1] > 0);
  const why = last ? { verhoor: "the last time you met, it was across a desk", warn: "you once spent two hours warning " + obj(p), arrest: `${pron(p)} knows who signed the order`, seen: "the last time, you were walking behind " + obj(p), post: "a letter came opened once, and " + pron(p) + " knows who opens letters", refused: pron(p) + " once refused to sign for you", denT: "a letter about " + obj(p) + " went on " + (p.sex === "f" ? "her" : "his") + " card, and " + pron(p) + " can guess who put it there", denWarn: "you once told " + obj(p) + " what happens to people who write letters", pressF: "the whole tram stop saw you check " + (p.sex === "f" ? "her" : "his") + " papers" }[last.k] : "";
  return `${p.fn} sees you and crosses to the other pavement${why ? `. ${why.charAt(0).toUpperCase() + why.slice(1)}.` : "."}`;
}
// D3: „Between you“ op de persoonskaart (ui.js personView)
export function memHTML(p) {
  const m = memOf(p); if (!m.length) return "";
  const st = avoids(p) ? "crosses the street when you come" : warmTo(p) ? "greets you first" : "";
  return `<details class="ibt fold"><summary><span>Between you</span><small>${m.length}${st ? ` · ${esc(st)}` : ""}</small></summary><ul class="log">${m.slice().reverse().map(x => `<li>${esc(lab(x.t))}: ${esc(MEM[x.k][0])}</li>`).join("")}</ul></details>`;
}
// A5: een onbekende voorbijganger weet wat jij deed (passers.js)
export function youGossip() {
  const ps = (S.people || []).filter(p => !p.family && memOf(p).some(x => x.ch === S.ch && ["verhoor", "warn", "arrest", "pressF"].includes(x.k)));
  if (!ps.length || R() > 0.3) return null;
  const p = rand(ps), x = memOf(p).filter(x => x.ch === S.ch && ["verhoor", "warn", "arrest", "pressF"].includes(x.k)).pop();
  return { verhoor: `‘They say it was you who had ${p.name} taken in for questioning. I don't know anything about it, mind.’`, warn: `‘${p.name} came back white as a sheet in ${mon(x.t)}. People say you know why.’`, arrest: `‘${p.name} was taken away in ${mon(x.t)}. The flat has been empty since, and you'd know more about that than I do.’`, pressF: `‘You're the one who checked ${p.name}'s papers at the tram stop. Everybody saw it.’` }[x.k];
}
// tussenstuk (turn.js enterChapter): wat de wijk onthield
export function memLines(n) {
  if (n >= 4 || !S.people) return [];
  const cold = S.people.filter(p => free(p) && avoids(p)).length, warm = S.people.filter(p => free(p) && warmTo(p)).length;
  if (!cold && !warm) return [];
  return [["The district", `${cold ? `${cold === 1 ? "One neighbour still crosses" : `${cold} neighbours still cross`} the street when you come.` : ""}${cold && warm ? " " : ""}${warm ? `${warm === 1 ? "One still waves" : `${warm} still wave`} first.` : ""}`]];
}

// ---------- A1 · het maandrapport komt terug ----------
// qengine.js monthReport → repStore bij „Sign and send“
export function repStore(closed, pick, pad) {
  if (S.civ) return;
  (S.reps = S.reps || []).push({ t: S.t, ch: S.ch, lab: turn().label, items: closed.map(d => ({ id: d.id, title: d.title, main: d.kind === "main", rep: !!pick[d.id] })), pad: !!pad });
  if (S.reps.length > 40) S.reps.splice(0, S.reps.length - 40);
}
// de regel die iemand voorleest: opgehoogd > gat > gemeld
export function repQuote(before) {
  const rs = (S.reps || []).filter(r => r.ch < before && r.items.length + (r.pad ? 1 : 0));
  const pad = rs.find(r => r.pad), gap = rs.find(r => r.items.some(i => i.main && !i.rep)), any = rs.find(r => r.items.some(i => i.rep));
  if (pad) return { k: "pad", M: pad.lab, Q: "‘One further operative result: a conversation in a public house, recorded from memory.’" };
  if (gap) { const i = gap.items.find(i => i.main && !i.rep); return { k: "gap", M: gap.lab, Q: "‘Nothing further to report this month.’", T: i.title }; }
  if (any) { const i = any.items.find(i => i.rep); return { k: "rep", M: any.lab, Q: `‘Vorgang „${i.title}“: concluded. Details attached.’`, T: i.title }; }
  return null;
}
// Kaderakte-tab *Reports* (kartei.js)
export function repsKaderHTML() {
  const rs = (S.reps || []).slice().reverse();
  const head = S.civ ? "<p class='kmuted'>Copies of the papers held on you, released to you in 1992 at your own request. Your signature is at the bottom of every page.</p>" : "<p class='kmuted'>Your monthly reports, as Kessler filed them. What you left out is not here, and that is visible too.</p>";
  if (!rs.length) return head + "<p class='kmuted'>Nothing signed yet. The first report goes in at the end of this month.</p>";
  return head + rs.map(r => `<div class="beurt small"><small>Monatsbericht · ${esc(r.lab)}</small>${r.items.filter(i => i.rep).map(i => `<p>Vorgang „${esc(i.title)}“: concluded. Details attached.</p>`).join("")}${r.pad ? "<p>One further operative result: a conversation in a public house, recorded from memory.</p>" : ""}${r.items.some(i => !i.rep) ? `<p class="rec">${r.items.filter(i => !i.rep).length === r.items.length ? "Nothing further to report this month." : "Nothing further to report."}</p>` : ""}${!r.items.length && !r.pad ? "<p>Nothing to report this month.</p>" : ""}</div>`).join("");
}
// gesprekken: Matthes (Akte II, november 1976) en Fuchs (Akte III, juni 1984)
const REPQ = { 2: { key: "1976-nov", talk: "reps76", t: "Matthes and an old report", s: "Leutnant Matthes is drawing a chart of how the office writes its reports. He has started with 1962." },
  3: { key: "1984-jun", talk: "reps84", t: "Chapter four, footnote twelve", s: "Fuchs has a carbon of his thesis and wants you to check one footnote. It is about you." } };
function repDue() {
  const R2 = REPQ[S.ch]; if (!R2 || turn().key !== R2.key || (S.repq || {})[S.ch]) return null;
  const q = repQuote(S.ch); if (!q) return null;
  return { ...R2, q };
}
function repGo(d) {
  const T = TALKSG[d.talk], OFF = { ix: "op", op: { room: "office", figs: [{ fig: "fig_stasi", at: [0.6, -1.0], ry: -0.4 }] } };
  S.flags._repk = d.q.k;
  stage(OFF, () => talk(T, { ctx: { M: d.q.M, Q: d.q.Q, T: d.q.T || "", K: d.q.k }, done: (key, e, said, en) => {
    (S.repq = S.repq || {})[S.ch] = key; applyE(e); spendHalf(); save(); refresh();
    svc("report", `${d.t}: ${(en && en.r ? en.r : "").split(".")[0]}.`);
    modal(`<div class="kicker">${esc(turn().label)} · ${esc(d.t)}</div><h1>${esc(d.t)}</h1><div class="result">${esc((en && en.r) || "")}</div>${chips(e)}<button class="next" id="nx">OK</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); refresh(); }, { lock: true });
  } }));
}

// ---------- D2 · bewoners die elkaar aangeven ----------
const den = () => (S.den = S.den || { n: 0, open: null, did: {}, later: [] });
const CLAIM = {
  rias: [1, "listens to RIAS with the window open, so that the whole courtyard has to hear it"],
  westfam: [1, "gets parcels from the West and sells the coffee on to the neighbours"],
  ausreise: [1, "has been asking at the Rat des Stadtbezirks about leaving the country"],
  kerk: [1, "has people from the church in the flat on weekday evenings, with the curtains drawn"],
  drank: [1, "comes home drunk, and was seen drunk at work on a Monday"],
  schulden: [1, "owes money to half the building and pays nobody back"],
  zwart: [1, "changes West marks on the stairs, four to one"],
  affaire: [1, "has a visitor in the afternoons when the spouse is at work"],
  vlucht: [1, "talks about getting out, and asks people about the border"],
  samizdat: [1, "types at night, page after page, and carries the pages out in a shopping bag"],
  milieu: [3, "goes to meetings about the air and the rivers and brings leaflets home"],
  vrede: [3, "wears the Swords into Ploughshares badge under the coat collar"],
  punk: [3, "lets young people with dyed hair sleep in the flat"],
  biermann: [2, "plays Biermann songs with the window open"],
};
const MOTIVE = {
  flat: (w, t) => `${w.fn} has been on the list for a bigger flat since ${turn().y - 4}. ${t.fn}'s flat is on the same landing and has one room more.`,
  loft: (w, t) => `The quarrel is about the key to the drying loft. ${w.fn} and ${t.fn} have been arguing about it since the spring, by notes pinned to the loft door.`,
  job: (w, t) => `${t.fn} was made brigade leader this year. ${w.fn} had been told that the job would be ${w.sex === "f" ? "hers" : "his"}.`,
  love: (w, t) => `The reason is ${w.fn}'s marriage. ${w.fn} has decided that ${t.fn} is the reason it is going wrong, and the whole building has heard it.`,
  duty: (w, t) => `You find no quarrel at all. ${w.fn} writes letters about everything: the bins, the roof, the trams, and now ${t.fn}.`,
};
function denMake() {
  const ps = S.people.filter(p => p.status === "vrij" && !p.family && !p.secretIM && p.age >= 18 && /^p\d/.test(p.id));
  const ws = ps.flatMap(p => (p.traits.includes("klager") || p.traits.includes("loyaal")) ? [p, p, p] : [p]);
  for (let k = 0; k < 8; k++) {
    const w = rand(ws); if (!w) return null;
    const ts = ps.filter(q => q !== w && (q.home === w.home || (q.work && q.work === w.work))); if (!ts.length) continue;
    const t = rand(ts), real = t.traits.filter(x => CLAIM[x] && CLAIM[x][0] <= S.ch && !conf(t, x));
    const honest = real.length && R() < 0.4;
    const fakes = FAKEABLE.concat(["rias", "westfam", "drank", "affaire", "schulden"]).filter(x => CLAIM[x] && CLAIM[x][0] <= S.ch && !t.traits.includes(x) && !t.known[x]);
    const claim = honest ? rand(real) : rand(fakes); if (!claim) continue;
    const motive = honest && R() < 0.6 ? "duty" : t.work && t.work === w.work && t.home !== w.home ? "job" : rand(t.home === w.home ? ["flat", "loft", "love"] : ["love", "duty"]);
    return { id: ++den().n, w: w.id, tg: t.id, claim, honest: !!honest, motive, anon: R() < 0.4, via: S.ch === 1 || R() < 0.5 ? "abv" : "rat", t: S.t, st: "new" };
  }
  return null;
}
// maandtik (turn.js startTurn)
export function denMonth() {
  if (!S || S.civ || S.ch >= 4) return;
  const d = den();
  d.later = (d.later || []).filter(l => { if (l.t > S.t) return true; inbox("info", l.title, l.text, l.pid); applyE(l.e || {}); return false; });
  if (d.open && d.open.t < S.t) { denLapse(d.open); d.open = null; }
  if (turn().first && S.ch > 1 && R() < 0.5) return;   // eerste maand van een Akte: rustig aan
  if (!d.open && R() < 0.5) d.open = denMake();
  save();
}
// een Eingabe die niemand beantwoordde
function denLapse(o) {
  const w = P(o.w), t = P(o.tg); if (!w || !t) return;
  if (o.honest) den().later.push({ t: plusT(S.t, 1), title: "The ABV's monthly report", text: `Kessler found the letter about ${t.name} in the ABV's monthly report, with nothing done about it. He put it in your tray with a question mark in red pencil.`, e: { g: -1 } });
  else if (w.traits.includes("klager")) den().later.push({ t: plusT(S.t, 1), title: "The same letter, again", text: `${w.name} has written about ${t.name} again, this time to the Rat des Stadtbezirks, with a copy to the Party. Nobody answers that one either.`, e: {} });
}
function denDue() { const d = S.den; if (!d || !d.open || d.open.st === "done" || !clockOn()) return null; const dy = today(); if (!dy || dy.free || S.day.i < 1) return null; return d.open; }
// dagplan-regel (dienstbuch.js, ochtend): eerst de Eingabe, dan het oude rapport
export function wijkRow() {
  if (!S || S.civ || S.ch >= 4 || !clockOn()) return null;
  const o = denDue();
  if (o) { const t = P(o.tg); if (t) return { t: o.via === "abv" ? "A note from the ABV" : "An Eingabe, for information", s: `A neighbour has written about ${t.name}. Half a part of the day.`, go: () => { closeSheet(); denCard(o); } }; }
  const dy = today(); if (!dy || dy.free || S.day.i < 1) return null;
  const r = repDue(); if (r) return { t: r.t, s: `${r.s} Half a part of the day.`, go: () => { closeSheet(); repGo(r); } };
  return null;
}
function denText(o) {
  const w = P(o.w), t = P(o.tg), C = CLAIM[o.claim][1];
  const from = o.anon && !o.who ? "an unsigned letter, in capitals" : `a letter from ${w.name}, ${w.job.split(" — ")[0]}`;
  return o.via === "abv"
    ? `The ABV, the local beat policeman, sends over ${from}, with a note in his own hand: ‘For your information, comrade. I have done nothing further.’\n\nThe letter says that ${t.name} ${C}.`
    : `The Rat des Stadtbezirks, the district council, forwards ${from}, ‘for your information’.\n\nThe letter says that ${t.name} ${C}.`;
}
function denCard(o) {
  const w = P(o.w), t = P(o.tg); if (!w || !t) { den().open = null; return; }
  sfx.paper();
  const known = o.who || !o.anon, half = S.day && S.day.half;
  modal(`<div class="kicker">${o.via === "abv" ? "Abschnittsbevollmächtigter" : "Rat des Stadtbezirks"} · ${esc(turn().label)}</div><h1>${o.via === "abv" ? "A note from the ABV" : "An Eingabe, for information"}</h1>
    <div class="report">${esc(denText(o))}</div>${o.mot ? `<div class="box"><div class="kicker">What you found out</div><div class="clue">${esc(MOTIVE[o.motive](w, t))}</div></div>` : ""}
    <div class="choices">
      <button class="ch" data-c="card"><b>Put it on ${esc(t.fn)}'s card</b><span>It goes in the file as a neighbour's statement. Kessler likes a full card.</span></button>
      ${o.mot ? "" : `<button class="ch" data-c="look"><b>${known ? `Find out why ${esc(w.fn)} wrote it` : "Find out who wrote it"}</b><span>Ask around on the landing. ${half ? "The rest of this part of the day." : "Half a part of the day."}</span></button>`}
      ${o.mot ? `<button class="ch" data-c="warn"><b>Have a word with ${esc(w.fn)}</b><span>About what happens to neighbours who write letters. ${esc(w.fn)} will not forget it.</span></button>` : ""}
      <button class="ch" data-c="file"><b>File it under ‘no action’</b><span>Nothing is done, and nobody will ask why.</span></button>
    </div>`, m => m.querySelectorAll("[data-c]").forEach(b => b.onclick = () => denPick(o, b.dataset.c)), { lock: true });
}
function denPick(o, c) {
  const w = P(o.w), t = P(o.tg), d = den(); let e = {}, r = "", head = "";
  if (c === "look") {
    o.who = true; o.mot = true; spendHalf(); remember(w, "denW"); addLog(w, `Asked about a letter ${pron(w)} wrote about ${t.name}`);
    if (o.motive === "duty" && !w.known.klager && w.traits.includes("klager")) w.known.klager = { s: "zeker", src: "doc", w: "a letter about a neighbour" };
    w.pages += 2; save(); refresh(); return denCard(o);
  }
  if (c === "card") {
    head = "On the card"; t.known[o.claim] = t.known[o.claim] && conf(t, o.claim) ? t.known[o.claim] : { s: "talk", src: "den", w: `a letter from ${o.anon && !o.who ? "a neighbour" : w.name}` };
    t.pages += 2; addLog(t, `A neighbour's letter: ${trLabel(o.claim)}`);
    r = `${t.name}'s card has one more line on it now, with the source in brackets. Kessler initials it without reading the brackets.`;
    if (o.honest) e = { g: 1, xp: 4 };
    else { e = { g: 1, c: -2 };
      d.later.push({ t: plusT(S.t, 1), title: `${t.name}: what came of it`, pid: t.id, text: `${t.name} was called in by the cadre department at work and asked about a neighbour's letter. ${Pron(t)} denied it, and the denial went into the file as well. ${t.fn} has worked out who wrote the letter, and has stopped speaking to ${w.fn} on the stairs.`, e: { c: -1 } });
      remember(t, "denT"); t.dis = Math.min(95, (t.dis || 0) + 4); }
    svc("case", `A neighbour's letter about ${t.name} put on the card.`);
  }
  if (c === "warn") {
    head = "A word on the landing"; e = { c: 1, bu: -1 }; w.fear = Math.min(100, (w.fear || 0) + 12); remember(w, "denWarn"); addLog(w, "Warned about writing letters");
    r = `You tell ${w.fn}, quite quietly, that letters like this are read, and so are the people who write them. ${Pron(w)} goes pale and closes the door. The letters stop, for a while.`;
    if (!o.honest) d.did.spared = (d.did.spared || 0) + 1;
  }
  if (c === "file") {
    head = "No action"; r = o.honest ? `You write ‘no action’ across the top and initial it. ${t.name} will never know that the letter existed.` : `You write ‘no action’ across the top and initial it. The letter stays in the file, and so does the quarrel behind it.`;
    if (o.honest) d.later.push({ t: plusT(S.t, 2), title: "The ABV's monthly report", text: `Kessler found the letter about ${t.name} in the ABV's monthly report, with ‘no action’ in your writing. He put it in your tray with a question mark in red pencil.`, e: { g: -1 } });
    if (!o.honest && o.mot) e = { c: 1 };
  }
  o.st = "done"; d.open = null; d.did[c] = (d.did[c] || 0) + 1; applyE(e); save(); refresh();
  modal(`<div class="kicker">${esc(t.name)}</div><h1>${esc(head)}</h1><div class="result">${esc(r)}</div>${chips(e)}<button class="next" id="nx">OK</button>${c === "card" ? `<button class="next ghost" id="op">Open ${esc(t.name)}'s file</button>` : ""}`, m => {
    m.querySelector("#nx").onclick = () => { closeModal(); refresh(); };
    const op = m.querySelector("#op"); if (op) op.onclick = () => { closeModal(); sheet(el => personView(el, t)); };
  }, { lock: true });
}
