// ===================== QUEST-MOTOR (Q0–Q3) + stap-spellen =====================
import { chalPad, heatReport } from "./heat.js";   // L6
import { habit } from "./stijl.js";   // L4
import { repStore } from "./geheugen.js";
import { SHADOW_ASK, formBack, shadowAsk } from "./onderzoek.js";
import { nextT, reviewT, turnIndex, TURNS } from "./data.js";
import { sfx, stopRing } from "./audio.js";
import { eavesdrop } from "./leisure.js";
import { FORMS, KID, kidOf, OPSDEF, LISTEN, NIGHT, PLACES, QEV, QUESTS, SEARCH, SHADOW, TAPES, TUNNEL_DEAD, chooseKeeper, clue, qDef } from "./quest.js";
import { coachStep, guideTop, helpKey, openDienstbuch } from "./dienstbuch.js";
import { popup } from "./popup.js";
import { closePlan, setWayP, walkThere, wayP } from "./map.js";
import { applyE, chips, ev, openEvent, spend, sub } from "./rules.js";
import { $, A, R, S, deed, esc, gainXP, inbox, save, setEvCtx, svc, turn, world } from "./state.js";
import { closeModal, closeSheet, flash, modal, refresh, setMode, toast } from "./ui.js";
import { createOps, hasOp, ops3D } from "./ops.js";
import { monthsToReview } from "./turn.js";
import { form as formOp } from "./opsform.js";
import { cm } from "./opsmeasure.js";
import { notDue, PARTS, clockOn, laterToday, onLabel, questJump, stepTime, today, unusedDays } from "./clock.js";
import { talk, witness } from "./talk.js";
import { netRepHTML } from "./net.js";
import { TALKS1 } from "./talks1.js";
import { engaged, stage, staging } from "./scene.js";
import { dayCardBusy } from "./daycard.js";
import { filmIn } from "./opsphoto.js";
import { mpRepE, mpRepHTML } from "./weekrep.js";
import { dueFrom } from "./leven.js";
import { CHORES } from "./acties.js";
import { play } from "./kurspel.js";   // Verschlusssachen
import { kurBind, secs } from "./kuriosa.js";
kurBind(() => S);

// ===================== Q0: QUEST-MOTOR + DIENSTBUCH =====================
const QST = () => (S.quests = S.quests || {});
const qState = id => QST()[id];
// B4: een stap met `if` die niet (meer) klopt, wordt stil overgeslagen
function qStepOf(id) {
  const d = qDef(id), s = qState(id); if (!d || !s || s.done) return null;
  while (d.steps[s.s] && d.steps[s.s].if && !d.steps[s.s].if(S)) s.s++;
  if (s.s >= d.steps.length) { s.done = true; s.at = S.t; return null; }
  return d.steps[s.s];
}
const qActive = () => QUESTS.filter(d => { const s = qState(d.id); return s && !s.done; });
const qVal = (v) => typeof v === "function" ? v(S) : v;
// Q2: stapvelden mogen functies van S zijn (per save een ander kind, een andere plek)
const stAt = st => st && st.at ? qVal(st.at) : null;
const stEv = st => qVal(st.ev);
// een verhaalscène die als zijlijn verpakt is: alleen starten als die scène deze beurt echt komt
const storyQueued = id => S.queue.some(q => q.src === "story" && ev(q).id === id);
const QAPI = { inbox: (k, title, text) => inbox(k, title, text) };
// begin van een beurt: oude open Vorgänge verlopen, nieuwe beginnen
// Q9 · vrije modus: geen hoofdlijn (kind main) en niets wat aan een scène ervan hangt
const inPlay = d => !(S.free && d.kind === "main");
function questsStart() {
  if (!S.quests) S.quests = {}; if (!S.tunnel) S.tunnel = {}; if (!S.own) S.own = { keeper: S.free ? null : chooseKeeper(S), clues: [], guess: null };
  // Zijmissies stapelen op (wens Sam, 7 dec): zonder datum (`once`) blijven ze open tot het eind van hun Akte, zodat je
  // zelf kiest wanneer. Bij een nieuwe Akte gaan ze onafgemaakt naar het archief, tenzij `carry` (past ook in de volgende Akte).
  // Datumgebonden zijmissies (`once`) en hoofdmissies sluiten zoals voorheen na hun maand.
  qActive().forEach(d => { const s = qState(d.id); if (s.t >= S.t) return;
    if (d.kind === "side" && !d.once && (TURNS[s.t].ch === turn().ch || d.carry)) return;
    s.done = true; s.lapsed = true; s.at = S.t; (S.lapsedNow = S.lapsedNow || []).push(d.id);
    svc("report", TURNS[s.t].ch !== turn().ch ? `Vorgang „${d.title}“ went to the archive unfinished.` : `Vorgang „${d.title}“ closed without result.`); });
  // nieuwe zijmissies: hoogstens SIDE_NEW per maand; de rest wacht een maand (niet bij datumgebonden of verhaalgebonden,
  // en in de laatste maand van een Akte komt alles wat nog wacht erbij)
  const wait = S.sideWait = (S.sideWait || []).filter(id => { const d = qDef(id); return d && !qState(id) && TURNS[turnIndex(d.from)] && TURNS[turnIndex(d.from)].ch === turn().ch; });
  const flexD = d => d.kind === "side" && !d.once && !d.story, ok = d => !d.cond || d.cond(S);
  const fresh = QUESTS.filter(d => inPlay(d) && dueFrom(d) === turn().key && !qState(d.id) && !wait.includes(d.id) && (flexD(d) || ok(d)) && (!d.story || storyQueued(d.story)));
  const begin = d => { QST()[d.id] = { s: 0, t: S.t }; if (d.start) d.start(S, QAPI); };
  fresh.filter(d => !flexD(d)).forEach(begin);
  // flexibele zijmissies: eerst wat al wachtte; een vervolg waarvan het eerste deel nog open staat, wacht ook (binnen de Akte)
  const flex = [...wait.map(qDef), ...fresh.filter(flexD)].sort((a, b) => (b.first ? 1 : 0) - (a.first ? 1 : 0));   // `first`: tekst hoort bij deze maand (kuriosa.js), dus niet laten wachten
  const last = TURNS[nextT(S.t)] ? TURNS[nextT(S.t)].ch !== turn().ch : true;
  S.sideWait = []; let n = 0;
  flex.forEach(d => { if (!ok(d)) { if (!last) S.sideWait.push(d.id); return; } if (n < SIDE_NEW || last) { n++; begin(d); } else S.sideWait.push(d.id); });
  // verhaalstap waarvan de scène al weg is (bv. na laden): doorschuiven
  qActive().forEach(d => { const st = qStepOf(d.id); if (st && st.k === "story" && !storyQueued(st.ev)) qAdvance(d.id, true); });
  if (!S.track || !qStepOf(S.track)) S.track = (qActive().find(d => d.kind === "main") || {}).id || null;
}
function qAdvance(id, quiet, opt) {
  const d = qDef(id), s = qState(id); if (!s || s.done) return;
  const was = d.steps[s.s]; if (was) (S.helpSeen = S.helpSeen || {})[helpKey(was)] = 1;
  if (!quiet) stepTime(was, opt && opt.team, id);   // X1c: wat je zelf doet, kost een dagdeel
  s.s++;
  if (s.s >= d.steps.length) { s.done = true; s.at = S.t; if (!quiet) (S.mlog = S.mlog || []).push(id); if (!quiet) popup({ k: "done", kicker: d.kind === "main" ? (S.civ ? "To do" : "Order") : "Side job", title: d.title, sub: S.civ ? "" : "It goes into this month's report.", stamp: "Erledigt" }); if (S.track === id) S.track = (qActive().find(x => x.kind === "main") || qActive()[0] || {}).id || null; }
  else if (d.steps[s.s].auto) S.qAuto = id;
  if (!quiet) { save(); refresh(); }
}
function qRunAuto() { if (!S || !S.qAuto) return false; const id = S.qAuto; S.qAuto = null; save(); questDo(id); return true; }
function questOnChoice(q, e, c) {
  const t = c && c.t ? String(c.t).replace(/<[^>]+>/g, "") : null;
  if (q.src === "quest") { if (t) qNote(q.qid, t); return qAdvance(q.qid); }
  qActive().forEach(d => { const st = qStepOf(d.id); if (st && st.k === "story" && st.ev === e.id) { if (t) qNote(d.id, t); qAdvance(d.id); } });
}
// wat je in een Vorgang deed (voor het maandrapport): keuzes en uitkomsten van de acties
function qNote(id, txt) { const s = qState(id); if (!s || !txt) return; (s.log = s.log || []).push(txt); if (s.log.length > 6) s.log.shift(); }
// openstaande hoofdstap (blokkeert het einde van de beurt)
function mainPending() { if (!S || !S.quests) return null; return qActive().find(d => { const st = qStepOf(d.id); return d.kind === "main" && st && !st.opt && st.k !== "story"; }) || null; }
function trackedPlace() {
  // baken, pijl en minikaart volgen dezelfde Vorgang als de strook onderaan
  if (!S || !S.quests || !coachStep || coachStep.kind !== "quest") return null;
  const st = qStepOf(coachStep.id); return stAt(st) ? PLACES[stAt(st)] : null;
}
// Wat nog niet aan de beurt is (latere dag, of later vandaag): niet op de kaart, geen baken, geen titel. Eén regel voor strook, kaart en Dienstbuch.
function notYet(d) {
  if (d && !d.on && S.sideD && S.sideD[d.id] && clockOn() && today() && !S.day.over) return S.sideD[d.id] > today().d;   // bijopdracht op zijn eigen dag (clock.js dateDesk)
  if (!d || !d.on || !clockOn() || !today()) return false;
  if (d.on !== today().d) return d.on > today().d;
  return !!d.part && PARTS.indexOf(d.part) > PARTS.indexOf(S.day.part);
}
// wat nu echt op je wacht: een scène van een latere dag hoort nog nergens te rinkelen of te liggen
const dueQueue = () => (S && S.queue || []).filter(q => !notDue(q) && !(q.src === "story" && qActive().some(d => { const st = qStepOf(d.id); return st && st.k === "story" && st.ev === ev(q).id && notYet(d); })));
function questMarks() {
  if (!S || !S.quests) return [];
  return qActive().map(d => { const st = qStepOf(d.id); if (notYet(d) || !st || !stAt(st) || st.k === "story") return null; const pl = PLACES[stAt(st)]; return { id: d.id, x: pl.x, z: pl.z, fig: qVal(st.fig) || null, label: qVal(st.who) || pl.label, main: d.kind === "main" }; }).filter(Boolean);
}
// een stap uitvoeren (ook zonder erheen te lopen: ‘Go now’)
function questDo(id) {
  const st = qStepOf(id); if (!st) return;
  closeSheet(); closePlan();
  if (st.k !== "story" || notYet(qDef(id))) questJump(qDef(id));   // X1c: vaste datum → de dag springt erheen (controleronde: ook bij een verhaalkaartje dat nog niet aan de beurt is)
  if (st.k === "story") { const q = S.queue.find(q => q.src === "story" && ev(q).id === st.ev); if (q && st.phone && world.getMode() === "office") { stopRing(); return world.act("phoneUp", () => openEvent(q)); } if (q) return openEvent(q); return qAdvance(id); }
  if (st.k === "go") return qAdvance(id);
  if (st.k === "talk" || st.k === "card") return questCard(id, stEv(st));
  if (st.k === "drop") return questDrop(id, st);
  if (st.k === "shadow") return questShadow(id, st);
  if (st.k === "listen") return questListen(id, st);
  if (st.k === "search") return questSearch(id, st);
  if (st.k === "night") return questNight(id);
  if (st.k === "tapes") return questTapes(id, st);
  if (st.k === "form") return questForm(id, st);
  if (st.k === "chore") return questChore(id, st);   // V4
  if (st.k === "measure" || st.k === "photo") return questMeasure(id, st);
  if (st.k === "play") return questPlay(id, st);
  if (st.k === "west") return import("./westreise.js").then(m => m.westStep(id, st));   // spoor C · W5
}
function questCard(id, key) {
  let q = S.queue.find(q => q.src === "quest" && q.key === key);
  if (!q) { const e = QEV[key]; q = { src: "quest", key, qid: id }; if (e.dyn) q.ctx = e.dyn(S, A); S.queue.push(q); save(); }
  const st = qStepOf(id);
  if ((key === "t6b" || (st && st.office)) && world.getMode() === "office") return world.act("type", () => openEvent(q));
  openEvent(q);
}
// volgen: wijzer + baken; zonder plek meteen uitvoeren
function follow(id) {
  S.track = id; save(); const st = qStepOf(id); if (!st) return;
  if (st.phone && world.getMode() !== "office") { closeSheet(); setMode("office"); toast("Pick up the <b>telephone</b> on your desk."); return; }
  if (st.k === "story") return questDo(id);
  if (st.office) { closeSheet(); setMode("office"); toast("Tap the <b>typewriter</b> on your desk."); return; }
  if (stAt(st)) { const pl = PLACES[stAt(st)]; return walkThere(pl.x, pl.z, qVal(st.who) || pl.label); }
  questDo(id);
}
// 22 dec (wens Sam: „laat de quests opspringen zoals een echte game“): een opdracht dient zich aan op zijn eigen moment.
// De telefoon gaat, er wordt geklopt, of er komt een order. Vooraf staat er nergens iets over. De pijl wijst er meteen heen.
function announce(d) {
  const txt = String(qVal(qStepOf(d.id).txt)), m = txt.match(/^(.+?[.?!])\s+(.+)$/), tel = qStepOf(d.id).phone || /on the (phone|line)/.test(txt), knock = /knocking/.test(txt);
  if (tel && world.getMode() !== "office" && sfx.ring) sfx.ring(); if (knock) sfx.knock();
  popup({ k: "quest", kicker: tel ? "Telephone" : knock ? "At the door" : S.civ ? "Something to do" : "New order", title: m ? m[1] : txt, sub: m ? m[2] : "", stamp: "Neu", ms: 6500, first: 1, go: () => { if (!engaged() && qStepOf(d.id)) follow(d.id); } });
}
// alles van nu is gedaan en er komt vandaag nog iets: na een paar tellen loopt de klok vanzelf door tot dat moment
let idleN = 0;
function timePasses() {
  const l = laterToday(), free = l && !engaged() && !dayCardBusy() && !document.hidden && !$("#sheet").classList.contains("open") && !document.body.classList.contains("film") && !(world && world.inFilm && world.inFilm()) && !wayP && !guideTop();
  if (!free) { idleN = 0; return; }
  if (++idleN < 4) return; idleN = 0; questJump(l); save(); refresh();
}
// Pop-up „nieuwe opdracht“: pas als een Vorgang echt aan de beurt is, één keer (S.popQ), en nooit met een titel die iets verraadt.
setInterval(() => {
  if (!S || S.over || !S.quests || !turn() || $("#modal").classList.contains("open") || $("#title").classList.contains("open")) return;
  const P = S.popQ = S.popQ || {};
  const nw = qActive().filter(d => !(d.id in P) && !notYet(d) && qStepOf(d.id)); if (!nw.length) return timePasses();   // `in`: in de eerste maand is S.t 0, en dan kwam de melding steeds terug
  const old = !Object.keys(P).length && S.t > 0 && !turn().first;   // oude save: wat al liep, niet alsnog melden
  nw.forEach(d => P[d.id] = S.t); save(); if (old) return;
  const m = nw.filter(d => d.kind === "main" && !qState(d.id).s), n = nw.filter(d => d.kind !== "main" && !qState(d.id).s);
  if (m.length) { S.track = m[0].id; save(); announce(m[0]); refresh(); }
  if (n.length) popup({ k: "quest", kicker: n.length > 1 ? `${n.length} new side jobs` : "New side job", title: n.map(d => d.title).join(" · "), sub: S.civ ? "In your notebook, under Aside." : "Dienstbuch, under Side jobs.", go: () => openDienstbuch("neben") });
}, 900);
// aankomst in de loopmodus
setInterval(() => {
  if (!S || S.over || !S.quests || !world || !world.walking() || world.getMode() !== "district" || world.inFilm()) return;
  if ($("#modal").classList.contains("open") || $("#sheet").classList.contains("open") || staging()) return;
  const pl = world._pl();
  for (const d of qActive()) {
    const st = qStepOf(d.id); if (!st || !stAt(st) || st.k === "story" || st.tap) continue;
    if (d.kind !== "main" && S.track !== d.id) continue;
    if (notYet(d)) continue;   // X2a: hoort bij een latere dag
    const g = PLACES[stAt(st)]; if (Math.hypot(g.x - pl.x, g.z - pl.z) < (st.r || 3.2)) { if (wayP) { setWayP(null); world.beacon(null); world.pointer(null); } questDo(d.id); break; }
  }
}, 400);
// einde beurt met een open Auftrag
function auftragOpen(d) {
  const st = qStepOf(d.id);
  modal(`<div class="kicker">${S.civ ? "Notebook" : "Dienstbuch · Orders"}</div><h1>${esc(d.title)}</h1><div class="report">${esc(qVal(st.txt))}</div>
    <div class="choices row"><button class="ch" id="fw"><b>${stAt(st) ? "Walk there" : "Go"}</b></button><button class="ch" id="dn"><b>${stAt(st) ? "Go now" : "Do it now"}</b></button></div><button class="next ghost" id="nx">Not yet</button>`,
    m => { m.querySelector("#fw").onclick = () => { closeModal(); follow(d.id); }; m.querySelector("#dn").onclick = () => { closeModal(); questDo(d.id); }; m.querySelector("#nx").onclick = closeModal; });
}
// --- Verschlusssachen: één eigen spelvorm per missie (kurspel.js); de uitkomst staat in S.kur[spel] ---
const PLAYED = {
  lipsi: o => o.sec >= 4 ? `Danced alone, for ${secs(o.sec)}.` : "Watched the dancers, and danced no longer than necessary.",
  volume: o => o.out === "quiet" ? "Turned the loudspeaker down until the street was quiet." : o.out === "cup" ? "Operated the loudspeaker. One cup was lost." : "Operated the loudspeaker until ten o'clock.",
  skat: o => o.out === "won" ? "Played the hand again and won it." : "Played the hand again and lost it.",
  island: o => o.circle ? "Rang three offices. The third one gave you your own number." : `Rang round, and gave the applicant's name to ${["nobody", "one office", "two offices", "three offices"][o.names]}.`,
  signals: o => o.sneeze ? "Gave the signals. Some of them were sneezes." : "Gave the signals.",
  score: o => o.landed ? "Tested the game. No points." : `Tested the game. ${o.score} points.`,
  dress: o => o.plain ? "Attended the party as yourself." : "Attended the party as ‘Thomas’.",
};
function questPlay(id, st) {
  play(st.play, o => { const n = PLAYED[st.play]; if (n) qNote(id, n(o)); gainXP(4); qAdvance(id); qRunAuto(); }, st.arg ? st.arg() : undefined);
}
// --- afluisteren (T3 en later): LISTEN[find], standaard het Hufeisen ---
function questListen(id, st) {
  const L = LISTEN[st.find || "hufeisen"];
  const fin = good => {
    if (!st.find) S.tunnel.heard = good; else (S.tunnel.heardQ = S.tunnel.heardQ || {})[st.find] = good;
    if (good >= 2) gainXP(10);
    qNote(id, good >= 3 ? `Listened in: ${good} things that mattered.` : good ? `Listened in: only ${good} thing${good > 1 ? "s" : ""} worth writing down.` : "Listened in: nothing worth writing down.");
    if (st.ev) questCard(id, stEv(st)); else { qAdvance(id); qRunAuto(); }
  };
  const mix = () => { const hits = L.lines.filter(l => l.hit), rest = L.lines.filter(l => !l.hit).sort(() => R() - 0.5), lines = rest.slice(); hits.forEach((l, i) => lines.splice(1 + i * 2, 0, l)); return lines; };
  // F5.3: in 3D (binnen, eerste persoon), anders het kaartje
  const op = opsRoom("listen", st.find || "hufeisen");
  if (op) return op.run("listen", { find: st.find || "hufeisen", kicker: L.kicker, title: L.title, intro: L.intro.replace(/ Tap what matters\.?$/, ""), lines: mix() }, (good, bad, back) => { opsBack(back); if (good == null) return; sfx.paper(); fin(good); });
  modal(`<div class="kicker">${esc(L.kicker)}</div><h1>${esc(L.title)}</h1><div id="lgame"></div>`, m => {
    eavesdrop(m.querySelector("#lgame"), L.intro, mix(), fin);
  }, { lock: true });
}
// --- doorzoeken (T5) ---
// één plek bekijken (kaartje en 3D): legt de vondst vast en geeft de tekst terug
function searchSpot(st, D, sp) {
  if (!sp.find) return typeof sp.nil === "function" ? sp.nil(S) : sp.nil;
  const where = D.where || (S.flags.kellerFile ? "OV „Kellerassel“" : "your own notebook"); const f = qVal(sp.find);
  if (sp.clue) clue(S, sp.clue[0], sp.clue[1], f);
  if (st.find === "cellar") { (S.tunnel.finds = S.tunnel.finds || []).push(sp.k); if (S.flags.kellerFile) gainXP(4); } else { (S.tunnel["f_" + st.find] = S.tunnel["f_" + st.find] || []).push(sp.k); gainXP(3); }
  return D.noNote ? f : `${f}\n\nNoted in ${where}.`;
}
function questSearch(id, st) {
  const D = SEARCH[st.find], seen = new Set(); let msg = D.intro; const need = D.need || 3;
  const finds = () => D.spots.filter(sp => seen.has(sp.k) && sp.find).length;
  // F5.4: in 3D (binnen, eerste persoon; bij een geheime huiszoeking eerst een foto en alles terugleggen)
  const op = opsRoom("search", st.find);
  if (op) return op.run("search", { find: st.find, kicker: D.kicker || "Number 9 · coal cellar", title: D.title, intro: D.intro, need, spots: D.spots,
    onSpot: sp => { seen.add(sp.k); return searchSpot(st, D, sp); }, found: finds }, (traces, back) => {
    opsBack(back); if (traces == null) return;
    qNote(id, `Searched ${D.title.replace(/^The /, "the ")}: ${finds()} of ${need} found${traces > 0 ? `, ${traces} thing${traces > 1 ? "s" : ""} not put back` : ""}.`);
    if (traces > 0) { (S.tunnel.traces = S.tunnel.traces || {})[st.find] = traces; toast(traces === 1 ? "One thing is not quite where it was. Somebody will notice. Somebody always does." : `${traces} things are not where they were. Somebody will notice.`); }
    sfx.paper(); qAdvance(id); qRunAuto(); });
  const draw = () => modal(`<div class="kicker">${esc(D.kicker || "Number 9 · coal cellar")}</div><h1>${esc(D.title)}</h1><div class="report">${esc(msg)}</div>
    <div class="choices">${D.spots.map(sp => `<button class="ch${seen.has(sp.k) ? " on" : ""}" data-s="${sp.k}"><b>${seen.has(sp.k) ? (sp.find ? "▣" : "·") : "□"} ${esc(sp.t)}</b></button>`).join("")}</div>
    <button class="next" id="nx">${finds() >= need ? (D.done || "Close up and leave") : `Leave (${finds()} of ${need} found)`}</button>`, m => {
    m.querySelectorAll("[data-s]").forEach(b => b.onclick = () => {
      const sp = D.spots.find(x => x.k === b.dataset.s); if (seen.has(sp.k)) return; seen.add(sp.k); sfx.paper();
      msg = searchSpot(st, D, sp).replace("\n\nNoted in", "\n\n✓ Noted in");
      draw();
    });
    m.querySelector("#nx").onclick = () => { qNote(id, `Searched ${D.title.replace(/^The /, "the ")}: ${finds()} of ${need} found.`); closeModal(); qAdvance(id); qRunAuto(); };
  }, { lock: true });
  draw();
}
// --- Q3: bandopnames doorzoeken (Her Story): trefwoord typen of tikken, transcripties lezen ---
function questTapes(id, st) {
  const D = TAPES[st.find], ctx = D.dyn ? D.dyn(S) : {}, T = x => sub(x, ctx);
  const kws = it => (typeof it.kw === "function" ? it.kw(S) : it.kw);
  const words = [...D.start], seen = new Set(), need = D.need || 3;
  let q = "", hits = null;
  const keyN = () => D.items.filter(it => it.key && seen.has(it.id)).length;
  const search = w => {
    const s = String(w || "").toLowerCase().trim(); q = w || "";
    hits = s.length < 3 ? [] : D.items.filter(it => kws(it).some(k => { const kk = k.toLowerCase(); return kk.includes(s) || (s.length >= 4 && s.includes(kk)); })).slice(0, 3);
    hits.forEach(it => {
      if (!seen.has(it.id)) { seen.add(it.id); if (it.key) gainXP(3); }
      (it.shows || []).forEach(x => { if (!words.includes(x)) words.push(x); });
      if (it.clue) clue(S, it.clue[0], it.clue[1], `Transcript, ${it.d}: ${T(qVal(it.txt))}`);
    });
    sfx.paper(); draw();
  };
  const draw = () => modal(`<div class="kicker">${esc(D.kicker)}</div><h1>${esc(D.title)}</h1>
    ${hits && hits.length ? "" : `<div class="report">${esc(hits === null ? D.intro : `Nothing under ‘${q}’. The transcriber's index is thorough, but it isn't psychic.`)}</div>`}
    ${hits && hits.length ? hits.map(it => `<div class="report tape"><b>${esc(it.d)}</b>\n${esc(T(qVal(it.txt)))}</div>`).join("") : ""}
    <div class="tapesearch"><input id="tq" type="text" autocomplete="off" autocapitalize="off" placeholder="A word…" value="${esc(q)}"><button class="mini" id="tgo">Search</button></div>
    <div class="choices row">${words.map(w => `<button class="ch${w === q ? " on" : ""}" data-w="${esc(w)}"><b>${esc(w)}</b></button>`).join("")}</div>
    <button class="next" id="nx">${keyN() >= need ? "Close the binder" : `Close the binder (${keyN()} of ${need} that matter)`}</button>`, m => {
    const inp = m.querySelector("#tq");
    m.querySelector("#tgo").onclick = () => search(inp.value);
    inp.onkeydown = e => { if (e.key === "Enter") search(inp.value); };
    m.querySelectorAll("[data-w]").forEach(b => b.onclick = () => search(b.dataset.w));
    m.querySelector("#nx").onclick = () => { (S.tunnel.tapes = S.tunnel.tapes || {})[st.find] = [...seen]; closeModal(); qAdvance(id); qRunAuto(); };
  }, { lock: true });
  draw();
}
// --- afgeven (Q0/Q2): iets achterlaten op een plek, dan het kaartje ---
function questDrop(id, st) {
  // F5.2: in 3D, als er een plek voor is (spandau, vol3b); anders het kaartje
  const op = opsFor("drop", st.ev);
  if (op) return op.run("drop", { find: st.ev, kicker: PLACES[stAt(st)] ? PLACES[stAt(st)].label : "Hand-over" }, () => { sfx.paper(); questCard(id, stEv(st)); });
  modal(`<div class="kicker">${esc(PLACES[stAt(st)] ? PLACES[stAt(st)].label : "Hand-over")}</div><h1>Hand-over</h1><div class="report">You have ${esc(qVal(st.item) || "it")} with you. Nobody is watching. Nobody is ever watching, until somebody is.</div><button class="next" id="nx">Put it down</button>`,
    m => m.querySelector("#nx").onclick = () => { closeModal(); sfx.paper(); questCard(id, stEv(st)); }, { lock: true, kind: "note" });
}
// --- F5: missie-acties in 3D (ops.js). Eén instantie, pas gemaakt bij de eerste actie ---
let OPS = null;
const opsNow = () => OPS;
function opsFor(kind, find) {
  if (!ops3D() || !hasOp(kind, find) || !world || !world.opsCtx) return null;
  if (S && S.flags) S.flags._wijkHint = true;   // geen uitleg-toast over de HUD heen
  if (world.getMode() !== "district") setMode("district");
  if (world.place && world.place()) world.setPlace(null);   // X4: missies spelen in de wijk
  world.setWalking(true);
  return OPS || (OPS = createOps(world.opsCtx()));
}
// F5.3/F5.4: binnen. De ruimte wisselt (world.enterRoom); daarna terug naar waar je was
function opsRoom(kind, find) {
  if (!ops3D() || !hasOp(kind, find) || !world || !world.opsCtx) return null;
  if (S && S.flags) S.flags._wijkHint = true;
  closeSheet(); closeModal();
  return OPS || (OPS = createOps(world.opsCtx()));
}
function opsBack(back) { if (back === "interior") { document.body.dataset.mode = "interior"; return; } setMode(back === "office" ? "office" : "district"); }
// --- volgen (schaduwen): afstand houden of dichterbij, gezien worden of kwijtraken ---
function questShadow(id, st) {
  const D = SHADOW[st.find], ctx = D.dyn ? D.dyn(S) : {}, T = x => sub(x, ctx);
  let leg = 0, seen = 0, lost = 0, msg = T(D.intro);
  // spoor A · A2: na het volgen één vraag over wat je zag; fout = het verkeerde staat in je bericht
  const report = (how, go) => { const ask = SHADOW_ASK[st.find]; if (how === "lost" || !ask) return go();
    shadowAsk(ask, ctx, (ok, said) => { S.tunnel.shadowAns = S.tunnel.shadowAns || {}; S.tunnel.shadowAns[st.find] = ok; if (ok) gainXP(3); qNote(id, `Observation report: ${said}${ok ? "." : ". (That is not what happened.)"}`); save(); go(); }); };
  const end = how => {
    S.tunnel.shadow = S.tunnel.shadow || {}; S.tunnel.shadow[st.find] = how;
    if (st.find === "postman") S.tunnel.shadowOk = how === "win";
    if (how === "win") gainXP(8);
    qNote(id, `Followed ${D.title.replace(/^Following ?/, "").replace(/^the /, "the ") || "the target"}: ${how === "win" ? "unseen to the end" : how === "seen" ? "seen" : "lost them"}.`);
    modal(`<div class="kicker">${esc(D.kicker)}</div><h1>${how === "win" ? "Unseen" : how === "seen" ? "Seen" : "Lost"}</h1><div class="result">${esc(T(D[how]))}</div><button class="next" id="nx">Continue →</button>`,
      m => m.querySelector("#nx").onclick = () => { closeModal(); report(how, () => { qAdvance(id); qRunAuto(); }); }, { lock: true });
  };
  // F5: in 3D, als het kan (anders het kaartje hieronder)
  const op = opsFor("shadow", st.find);
  if (op) return op.run("shadow", { kicker: D.kicker, title: T(D.title), intro: T(D.intro), legs: D.legs.map(T), route: st.find, fig: st.find === "kid" ? KID[kidOf(S)].fig : undefined }, end);
  const step = k => {
    sfx.click();
    if (k === "far" && R() < 0.3) lost++;
    if (k === "near" && R() < 0.4) seen++;
    if (k === "win") { if (R() < 0.5) lost++; seen = Math.max(0, seen - 1); }
    if (seen >= 2) return end("seen"); if (lost >= 2) return end("lost");
    leg++; if (leg >= D.legs.length) return end("win");
    msg = T(D.legs[leg]); draw();
  };
  const draw = () => modal(`<div class="kicker">${esc(D.kicker)}</div><h1>${esc(D.title)}</h1><div class="report">${esc(msg)}</div>
    <p class="note">Seen ${"●".repeat(seen)}${"○".repeat(2 - seen)} · Lost sight ${"●".repeat(lost)}${"○".repeat(2 - lost)} · ${leg + 1} of ${D.legs.length}</p>
    <div class="choices">
      <button class="ch" data-k="far"><b>Keep your distance</b><span>Safe, but you may lose them.</span></button>
      <button class="ch" data-k="near"><b>Close in</b><span>You won't lose them. They may see you.</span></button>
      <button class="ch" data-k="win"><b>Stop at a shop window</b><span>Look in the glass. Let them go ahead.</span></button>
    </div>`, m => m.querySelectorAll("[data-k]").forEach(b => b.onclick = () => step(b.dataset.k)), { lock: true });
  msg = T(D.intro) + "\n\n" + T(D.legs[0]); draw();
}
// --- F5.6: formulier op tijd (opsform.js). Uitkomst in S.tunnel.forms[find]; telt in Gunst en in het maandrapport ---
function questForm(id, st) {
  const F = FORMS[st.find]; if (!F) return qAdvance(id);
  const go = () => formOp(F, r => {
    (S.tunnel.forms = S.tunnel.forms || {})[st.find] = { right: r.right, n: r.n, late: r.late, w: r.wrong || [] };
    applyE(F.civ ? (r.right === r.n && !r.late ? { c: 1 } : {}) : r.late ? { g: -2 } : r.right === r.n ? { g: 3, xp: 6 } : r.right >= r.n - 2 ? { g: 1 } : { g: -2 });
    qNote(id, `${F.what || "Form"}: ${r.right} of ${r.n} correct${r.late ? ", late" : ""}.`);
    formBack(F, r.wrong || [], id);   // spoor A · B8: een fout veld komt later terug
    qAdvance(id); qRunAuto();
  });
  if (st.office && world.getMode() === "office") return world.act("type", go);
  go();
}
// --- V4: sjouwen in een missie (CHORES in acties.js, motor in opschore.js). Uitkomst in S.tunnel.chores[find]: "win" of "skip" ---
function questChore(id, st) {
  const def = CHORES[st.find]; if (!def) return qAdvance(id);
  if (OPS && OPS.active()) return;
  const fin = how => { (S.tunnel.chores = S.tunnel.chores || {})[st.find] = how === "win" ? "win" : "skip"; if (how === "win") { gainXP(4); applyE({ bu: 1 }); } qNote(id, how === "win" ? "Lent a hand." : "Left it to the others."); save(); qAdvance(id); qRunAuto(); };
  const op = opsFor("chore", st.find); if (op) return op.run("chore", def, fin);
  modal(`<div class="kicker">${esc(def.kicker)}</div><h1>Lend a hand?</h1><div class="report">${esc(def.card)}</div><div class="choices row"><button class="ch" id="yes"><b>Carry them</b></button><button class="ch" id="no"><b>Leave it to the others</b></button></div>`,
    m => { m.querySelector("#yes").onclick = () => { closeModal(); fin("win"); }; m.querySelector("#no").onclick = () => { closeModal(); fin("skip"); }; }, { lock: true });
}
// --- F5.5 in een missie: opmeten en fotograferen (OPSDEF in quest.js). Uitkomst in S.tunnel[Vorgang] ---
function questMeasure(id, st) {
  let def = OPSDEF[st.find]; if (!def) return qAdvance(id);
  if (typeof def.intro === "function") def = { ...def, intro: def.intro(S) };   // B5d: tekst hangt af van een eerdere keuze
  if (OPS && OPS.active()) return;   // er loopt al een actie (bv. de automatische vervolgstap)
  if (def.pick) def = { ...def, ch: S.ch };
  const rec = (S.tunnel[id] = S.tunnel[id] || {});
  const fin = res => {
    if (def.kind === "measure") { rec.d = res && res.d ? cm(res.d) : null; qNote(id, rec.d ? `Measured from the wall: ${rec.d}.` : "Gave up on the tape."); if (rec.d) gainXP(4); }
    else if (def.pick) { const pk = def.key || "pic61"; S.tunnel[pk] = (res && res.pick) || "none"; const q = def.subjects.find(x => x.k === S.tunnel[pk]); qNote(id, q ? `Photograph: ${q.label.toLowerCase()}.` : "No usable photograph."); if (q) gainXP(3); }
    else { const ok = !!(res && res.framed && res.sharp); rec.pics = (rec.pics || 0) + (ok ? 1 : 0); if (ok) filmIn(st.find); /* 6c: het rolletje wacht in de donkere kamer */ qNote(id, `${def.kicker}: ${ok ? "sharp" : "a grey shape"}.`); if (ok) gainXP(3); if (def.after) toast(esc(def.after)); }
    save(); qAdvance(id); qRunAuto();
  };
  const op = opsFor(def.kind, st.find);
  if (op) return op.run(def.kind, def, fin);
  if (def.pick) return modal(`<div class="kicker">${esc(def.kicker)}</div><h1>One picture</h1><div class="report">${esc(def.card)}</div><div class="choices">${def.subjects.map(q => `<button class="ch" data-k="${q.k}"><b>${esc(q.label)}</b></button>`).join("")}</div><button class="next ghost" id="nx">Leave the camera in its case</button>`,
    m => { const go = k => { closeModal(); fin({ pick: k }); }; m.querySelectorAll("[data-k]").forEach(b => b.onclick = () => go(b.dataset.k)); m.querySelector("#nx").onclick = () => go(null); }, { lock: true });
  // zonder 3D (Simple missions): het kaartje
  modal(`<div class="kicker">${esc(def.kicker)}</div><h1>${def.kind === "measure" ? "The tape" : "The camera"}</h1><div class="report">${esc(def.intro)}</div><button class="next" id="nx">${def.kind === "measure" ? "Measure it" : "Take the photograph"}</button>`,
    m => m.querySelector("#nx").onclick = () => { closeModal(); fin(def.kind === "measure" ? { d: 23 + Math.round(R() * 400) / 100 } : { framed: true, sharp: true }); }, { lock: true });
}
// --- de nacht (T6): de klok loopt, je kiest met daden ---
let nightTimer = null;
const hhmm = m => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}.${String(m % 60).padStart(2, "0")}`;
const NIGHT_END = {
  A: "You lift the receiver. ‘Number 9,’ you say. ‘They go in at one,’ says a voice that you don't know. ‘Not before.’ At one the courtyard is full of torches. At ten past there are shots. Afterwards you can hear somebody, for about four minutes, and everybody is waiting for somebody else to go down.",
  Afix: "01.00. Zugriff. Kessler's men come in from the courtyard, exactly when Thomas thought the patrol would be gone. At ten past there are shots. Afterwards you can hear somebody, for about four minutes. You stay at the window, and so does everybody else.",
  B: "Somewhere under the street people are crawling west. At ten past one there are shots in the courtyard. Afterwards you can hear somebody, for about four minutes. No light goes on in any window. You sit there until the glass turns grey, and you write nothing down.",
  C: "You go down and knock on the cellar door: three short, one long. Then you walk to the phone box and report it, slowly. You are still standing in it at ten past one, when you hear the shots. Afterwards you can hear somebody, for about four minutes. You have the receiver in your hand.",
};
const NIGHT_E = { A: { g: 10, c: -12, res: 1 }, B: { g: -8, c: 10, d: 10 }, C: { g: 2, c: 4, d: 14 } };
// B1: de bezoekers van de nacht (writers' room, moment 11): elk een kort gesprek op een vaste tijd, elk een getuige voor „Nr. 9“.
// 00.20 is geen gesprek: het licht in het trappenhuis van nr. 9 (Gerd). Eindigt de nacht eerder, dan staan ze toch op de lijst.
const NIGHT_VIS = [[23 * 60 + 10, "night62k"], [23 * 60 + 50, "night62p"], [24 * 60 + 20, "gerd"], [24 * 60 + 40, "night62x"]];
const NIGHT_MISSED = {
  night62k: "23.10  Katrin came to flat 3 with a thermos and found it empty. She tells you over breakfast.",
  night62p: "23.50  Herr Pohl was in the street with a stopwatch. He mentions it on the stairs, unasked.",
  night62x: "00.40  Kessler let himself into flat 3 with his own key. His cup is on the sill when you get back.",
};
const NIGHT_WIT = { night62k: "katrin", night62p: "pohl", night62x: "kessler", gerd: "gerd" };
function questNight(id) {
  const N = NIGHT, t = S.tunnel, fixed = !!S.flags.timesFalse; let now = N.start, over = false, paused = false;
  const seen = {};
  const log = [`${hhmm(now)}  The flat smells of someone else's stove. Number 9 is dark. ${N.patrol}`];
  if (S.flags.riedelFlat3) witness("riedel");   // Frau Riedel slaapt niet; ze zit in de keuken
  const visit = sc => {
    seen[sc] = true;
    if (sc === "gerd") { witness("gerd"); return false; }
    const T = TALKS1[sc]; if (!T) { witness(NIGHT_WIT[sc]); return false; }
    paused = true;
    talk(T, { ctx: {}, done: (key, sum) => {
      if (S.tunnel && !S.tunnel.nightTalk) S.tunnel.nightTalk = {};
      if (S.tunnel) S.tunnel.nightTalk[sc] = key;
      setEvCtx("The night of number 9"); applyE(sum); setEvCtx(""); save();
      paused = false; draw();
    } });
    return true;
  };
  const end = (path, fix) => {
    if (over) return; over = true; clearInterval(nightTimer);
    const missed = NIGHT_VIS.filter(([, sc]) => !seen[sc]).map(([, sc]) => { witness(NIGHT_WIT[sc]); return NIGHT_MISSED[sc]; }).filter(Boolean);
    if (now < 23 * 60 + 20) missed.splice(missed[0] && missed[0].startsWith("23.10") ? 1 : 0, 0, "23.20  You come back up for your coat, and draw the curtain by hand. You leave a gap as wide as your hand.");   // Verhaal 3.0: de foto's bestaan in elke save
    const d = TUNNEL_DEAD[path][(S.seed || 0) % 2];
    Object.assign(t, { path, dead: d.dead, child: d.child, at: hhmm(now) });
    S.flags[{ A: "tunnelSealed", B: "tunnelLet", C: "tunnelTip" }[path]] = true;
    setEvCtx("The night of number 9"); applyE(NIGHT_E[path]); setEvCtx("");
    svc(path === "A" ? "arrest" : "case", { A: "Zugriff at number 9, Bernauer Straße (1962).", B: "Observation of number 9: ‘nothing to report’ (1962).", C: "Report on number 9, filed after the event (1962)." }[path]);
    if (path === "A") { S.stats.arrests++; deed("arrest"); }
    save(); refresh(); sfx.stamp();
    modal(`<div class="kicker">${hhmm(now)} · Number 9</div><h1>${{ A: "The telephone", B: "Until morning", C: "Three short, one long" }[path]}</h1><div class="result">${esc(NIGHT_END[fix ? "Afix" : path])}</div>${missed.length ? `<div class="report nightlog">${esc(missed.join("\n"))}</div>` : ""}${chips(NIGHT_E[path])}<button class="next" id="nx">Continue →</button>`,
      m => m.querySelector("#nx").onclick = () => { closeModal(); qAdvance(id); qRunAuto(); }, { lock: true });
  };
  const tick = n => {
    if (over || paused) return; const prev = now; now = Math.min(N.end, now + n);
    // een bezoeker onderweg: de klok stopt op zijn tijd
    const vis = NIGHT_VIS.find(([at, sc]) => !seen[sc] && at > prev && at <= now);
    if (vis) now = vis[0];
    N.arrivals.forEach(([at, txt]) => { if (at > prev && at <= now) log.unshift(`${hhmm(at)}  ${txt}`); });
    if (vis && visit(vis[1])) return;
    if (fixed && now >= N.zugriff) return end("A", true);
    if (now >= N.end) return end(fixed ? "A" : "B");
    draw();
  };
  const draw = () => {
    const canPhone = now < N.phoneUntil, canKnock = now < N.knockUntil && !fixed;
    modal(`<div class="kicker">Friday night · flat 3, opposite number 9</div><h1 class="clock">${hhmm(now)}</h1>
      <div class="report nightlog">${log.slice(0, 3).map(l => esc(l)).join("\n")}</div>
      <p class="note">${fixed ? "Kessler's men are waiting in the next courtyard. Zugriff at 01.00." : "Until 01.00 you can still go down and knock, or pick up the telephone. You can also stay where you are."}</p>
      <div class="choices">
        <button class="ch" id="ph" ${canPhone ? "" : "disabled"}><b>Pick up the telephone</b><span>The black W48 by the window.</span></button>
        <button class="ch" id="kn" ${canKnock ? "" : "disabled"}><b>Go down and knock</b><span>On the cellar door. Then report it.</span></button>
        <button class="ch" id="wt"><b>Wait twenty minutes</b><span>Watch the street.</span></button>
        <button class="ch" id="mo"><b>Sit until morning</b><span>Whatever happens.</span></button>
      </div>`, m => {
      m.querySelector("#ph").onclick = () => end("A");
      m.querySelector("#kn").onclick = () => end("C");
      m.querySelector("#wt").onclick = () => { sfx.click(); tick(20); };
      m.querySelector("#mo").onclick = () => { let k = 0; while (!over && !paused && k++ < 60) tick(10); };
    }, { lock: true, kind: "slip" });
  };
  clearInterval(nightTimer);
  // B1c: de nacht speelt in flat 3 zelf (een vreemde flat), niet op straat
  return stage({ ix: "flat" }, () => { startNight(); draw(); });
  function startNight() { nightTimer = setInterval(() => { if (over || !$("#modal").classList.contains("open")) return clearInterval(nightTimer); if (!paused) tick(10); }, 7000); }
}

// ===================== F3: BEURTMODEL (maand = briefing → vrij spelen → rapport) =====================
const SIDE_MONTHS = 3;            // (oud) niet meer gebruikt voor verlopen: zijmissies blijven open binnen hun Akte
const SIDE_NEW = 2;               // zoveel nieuwe zijmissies per maand; de rest wacht een maand
const TEAM_K = ["listen", "shadow"]; // stappen die je aan Abteilung VIII (Beobachtung) kunt geven
// hoofdmissies tot en met de beoordeling: die tellen mee in het Plan
function mainsInPlan() {
  if (S.free) return 0;
  const rv = reviewT(S.t); if (rv < 0) return 0;
  return QUESTS.filter(d => d.kind === "main" && turnIndex(d.from) >= S.t && turnIndex(d.from) <= rv).length;
}
// briefing: wat er deze maand op je wacht
function briefOrders() {
  const act = qActive().filter(d => !notYet(d)), nw = act.filter(d => qState(d.id).t === S.t), cont = act.filter(d => qState(d.id).t < S.t), gone = (S.lapsedNow || []).map(qDef).filter(Boolean);
  if (!nw.length && !cont.length && !gone.length) return { h: "", n: 0 };
  const row = (tag, d) => `<li><span class="atag ${tag[1]}">${tag[0]}</span> <b>${esc(d.title)}</b> <span class="muted">${esc(d.kind === "main" ? (S.civ ? "To do" : "Order") : d.line)}${clockOn() && d.on ? ` · ${esc(onLabel(d))}` : ""}</span></li>`;
  const contM = cont.filter(d => d.kind === "main"), contS = cont.filter(d => d.kind !== "main"), more = contS.length > 3 ? contS.length - 3 : 0;
  const wait = (S.sideWait || []).filter(id => { const d = qDef(id); return d && (!d.cond || d.cond(S)); }).length;
  return { n: nw.length, h: `<div class="kicker dbsec">This month</div><ul class="aufb">${nw.map(d => row(["New", "new"], d)).join("")}${contM.map(d => row(["Still open", "open"], d)).join("")}${contS.slice(0, 3).map(d => row(["Waiting", "open"], d)).join("")}${more ? `<li class="muted">…and ${more} more side Vorgänge in the Dienstbuch. None of them has a deadline.</li>` : ""}${gone.map(d => row(["Closed, no result", "gone"], d)).join("")}</ul>${wait ? `<p class="note">${wait} more side ${wait > 1 ? "matters are" : "matter is"} on Kessler's desk. ${wait > 1 ? "They come" : "It comes"} to you next month.</p>` : ""}` };
}
// manpower als gereedschap: een stap laten doen door een team
function questTeam(id) {
  const st = qStepOf(id); if (!st || !TEAM_K.includes(st.k)) return;
  if (!spend(1)) return;
  closeSheet(); deed("team"); sfx.telex && sfx.telex(4);
  let how = "", txt;
  if (st.k === "listen") {
    if (!st.find) S.tunnel.heard = 2; else (S.tunnel.heardQ = S.tunnel.heardQ || {})[st.find] = 2;
    txt = "Two men from Abteilung VIII sat at the bar all evening and drank on expenses. Their notes are thin, typed on the wrong form and signed twice. But they are notes.";
  } else {
    how = R() < 0.7 ? "win" : "lost";
    S.tunnel.shadow = S.tunnel.shadow || {}; S.tunnel.shadow[st.find] = how;
    if (st.find === "postman") S.tunnel.shadowOk = how === "win";
    txt = how === "win" ? "Abteilung VIII sends a Beobachtungsbericht: times, tram numbers, a sketch of a doorway. Correct to the minute. Nobody saw them, they write." : "Abteilung VIII sends a Beobachtungsbericht. It ends at a tram stop: ‘Target boarded the tram. Pursuit not possible: the next tram was full.’";
  }
  svc("team", `Manpower to Abteilung VIII: ${qDef(id).title}.`);
  save(); refresh();
  modal(`<div class="kicker">Abteilung VIII · Beobachtung</div><h1>${how === "lost" ? "Lost" : "Report received"}</h1><div class="report">${esc(txt)}</div><button class="next" id="nx">Continue →</button>`,
    m => m.querySelector("#nx").onclick = () => { closeModal(); if (st.k === "listen" && st.ev) return questCard(id, stEv(st)); qAdvance(id, false, { team: true }); qRunAuto(); }, { lock: true, kind: "note" });
}
// het maandrapport: wat je meldt en wat je weglaat
// samenvatting voor het maandrapport: de opdracht (Dienstbuch) en wat je deed
function repSum(d) {
  const brief = String(qVal(d.dienst) || d.tease || "").replace(/<[^>]+>/g, ""), log = (qState(d.id).log || []).slice(-3);
  return `<div class="repsum">${brief ? `<p>${esc(brief)}</p>` : ""}${log.length ? `<ul>${log.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}</div>`;
}
function monthReport(done) {
  const closed = [...new Set(S.mlog || [])].map(qDef).filter(d => d && !qState(d.id).lapsed);
  const open = qActive().filter(d => d.kind === "side");
  const rec = (S.service || []).filter(x => x.t === S.t && ["arrest", "im", "case"].includes(x.k)).slice(-3);
  const mr = monthsToReview(), q = S.quota;
  const short = () => S.res + closed.filter(d => d.kind === "main" && pick[d.id]).length < q.res;
  const canPad = mr && mr <= 2 && S.res < q.res, unused = unusedDays();
  if (!closed.length && !open.length && !rec.length && !canPad && !mpRepHTML()) return done();
  const pick = {}; closed.forEach(d => pick[d.id] = true); let pad = false;
  const fate = d => d.once ? "Tied to this month. After this it is closed without result." : d.carry ? "Stays open. It can wait, even into the next Akte." : (TURNS[nextT(S.t)] ? TURNS[nextT(S.t)].ch !== turn().ch : true) ? "Last month of this Akte. After this it goes to the archive unfinished." : "Stays open. No deadline: it waits until you have time.";
  const draw = () => modal(`<div class="kicker">Monatsbericht · ${esc(turn().label)}</div><h1>The monthly report</h1>
    <div class="report">Kessler reads these on Monday morning, with a red pencil. What goes in is on record. What stays out is your business, until somebody else writes it down.</div>
    ${closed.length ? `<div class="kicker dbsec">Closed this month · <span id="repn"></span></div><p class="note">Choose for each Vorgang separately.</p>${closed.map(d => `<div class="reprow"><b>${esc(d.title)}</b>${repSum(d)}<div class="choices row"><button class="ch${pick[d.id] ? " on" : ""}" data-r="${d.id}" data-v="1"><b>Report it</b><span>${d.kind === "main" ? "Counts for the Plan: +1 result" : "Kessler likes paperwork"}</span></button><button class="ch${pick[d.id] ? "" : " on"}" data-r="${d.id}" data-v="0"><b>Leave it out</b><span>${d.kind === "main" ? "Gaps get noticed" : "Nobody will miss it"}</span></button></div></div>`).join("")}` : ""}
    ${rec.length ? `<div class="kicker dbsec">Already on record</div><ul class="aufb">${rec.map(x => `<li class="muted">${esc(x.txt)}</li>`).join("")}</ul>` : ""}
    ${open.length ? `<div class="kicker dbsec">Still open</div><ul class="aufb">${open.map(d => `<li><b>${esc(d.title)}</b> <span class="muted">${esc(fate(d))}</span></li>`).join("")}</ul>` : ""}
    ${mpRepHTML()}${netRepHTML()}${unused ? `<p class="note">Days left unused: <b>${unused}</b>. Nobody asks what you did with them.</p>` : ""}
    <p class="note">Plan ${turn().y}: <b>${S.res}/${q.res}</b> results so far${mr ? ` · assessment in ${mr} month${mr > 1 ? "s" : ""}` : ""}.</p>
    ${canPad && short() ? `<button class="ch${pad ? " on" : ""}" id="pad"><b>Round up the figures</b><span>Write one evening in the Kneipe up as an operational result. +1 result. Figures that do not add up get noticed.</span></button>` : ""}
    <button class="next" id="nx">Sign and send</button>`, m => {
    // per Vorgang een eigen keuze; in-place bijwerken (geen hertekening: de scrollstand blijft staan)
    const sync = () => { m.querySelectorAll("[data-r]").forEach(b => { const on = pick[b.dataset.r] === (b.dataset.v === "1"); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); }); const n = closed.filter(d => pick[d.id]).length, c = m.querySelector("#repn"); if (c) c.textContent = `${n} of ${closed.length} to be reported`; };
    m.querySelectorAll("[data-r]").forEach(b => b.onclick = () => { pick[b.dataset.r] = b.dataset.v === "1"; sfx.click(); sync(); const pb = m.querySelector("#pad"); if (pb && !short()) draw(); });
    sync();
    const pb = m.querySelector("#pad"); if (pb) pb.onclick = () => { pad = !pad; sfx.click(); draw(); };
    m.querySelector("#nx").onclick = () => {
      const e = { g: 0, c: 0, d: 0, res: 0 }; let gaps = 0;
      closed.forEach(d => { if (pick[d.id]) { if (d.kind === "main") { e.res++; e.g += 1; } else e.g += 2; } else { e.c += d.kind === "main" ? 3 : 1; if (d.kind === "main") { e.d += 3; gaps++; } } });
      closed.forEach(d => habit(pick[d.id] ? "report" : "omit")); if (pad && short()) { habit("pad"); chalPad(); }   // L4, L6
      repStore(closed, pick, pad && short());   // spoor A · Wijk (A1): het rapport komt terug
      if (pad && short()) { e.res++; e.d += 6; e.c -= 3; }
      { const me = mpRepE(S.res + e.res < q.res); for (const k in me) e[k] = (e[k] || 0) + me[k]; }   // manpower-inzet: wat Kessler ervan vindt
      svc("report", `Monthly report: ${closed.filter(d => pick[d.id]).length} of ${closed.length} Vorgänge reported${pad ? ", figures rounded up" : ""}.`);
      heatReport(e); setEvCtx(pad ? "figures in your monthly report that do not add up" : gaps ? "a gap in your monthly report" : ""); applyE(e); setEvCtx("");
      sfx.stamp(); save(); refresh(); closeModal();
      flash(`<h1>Report sent</h1><div class="result">Signed, stamped, in the tray for Monday.</div>` + chips(e)); done();
    };
  }, { lock: true });
  draw();
}


export { notYet, dueQueue, opsFor, SIDE_MONTHS, SIDE_NEW, TEAM_K, mainsInPlan, briefOrders, questTeam, monthReport, QST, qState, qStepOf, qActive, qVal, stAt, stEv, storyQueued, QAPI, questsStart, qAdvance, qRunAuto, questOnChoice, mainPending, trackedPlace, questMarks, questDo, questCard, follow, auftragOpen, questListen, questSearch, searchSpot, opsRoom, questTapes, questForm, questDrop, questShadow, opsNow, nightTimer, hhmm, NIGHT_END, NIGHT_E, questNight };
