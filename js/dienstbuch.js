// ===================== DIENSTBUCH + F1-GIDS (strook, hulp) =====================
import { fxRow } from "./fuchs.js";
import { jobRow } from "./echo.js";   // L5
import { hunchBind, hunchHTML } from "./hunch.js";   // L2
import { engaged } from "./scene.js";
import { streetRow } from "./streetlife.js";
import { postRow } from "./opspost.js";
import { w4Row } from "./posten.js";
import { appRow } from "./apparat.js";
import { wijkRow } from "./geheugen.js";
import { tapeRow } from "./opstape.js";
import { disgRow, labRow } from "./opsphoto.js";
import { skatRow, outRow } from "./weekend.js";
import { clashRow } from "./clash.js";
import { shortItem } from "./short.js";
import { tripRow } from "./ubahn.js";
import { goLook, looseHTML, looseRow } from "./loose.js";
import { TRAITS, TURNS, YOU_BORN, chapterOf } from "./data.js";
import { filmsOn } from "./prolog.js";
import { CODE as MOL_CODE, blockNote } from "./mole.js";
import { sfx } from "./audio.js";
import { KEEPERS, QUESTS, qDef } from "./quest.js";
import { IX, enterInterior } from "./interior.js";
import { netBadge, netView, planItems, planRowTreff } from "./net.js";
import { vlOf } from "./vorlauf.js";
import { calendarView, cartotheek, caseView, familyView, inboxView, molView, openKader } from "./kartei.js";
import { walkThere, wayP } from "./map.js";
import { notDue, PARTS, PART_L, clockOn, dayLabel, endDay, famL, onLabel, spendTime, today } from "./clock.js";
import { SPOTS, spotOpen } from "./spots.js";
import { follow, mainPending, notYet, qActive, qState, qStepOf, questDo, questTeam, qVal, stAt, TEAM_K, trackedPlace } from "./qengine.js";
import { EV_NEED, applyE, ev, evScore, evidence, openEvent } from "./rules.js";
import { NR9_P, nr9 } from "./talk.js";
import { gated, isOpen, keyDay, keyRow } from "./opening.js";   // V1: sleuteldagen, en systemen één voor één
import { inWords } from "./woorden.js";
import { mail, $, S, imCap, addLog, esc, free, imCount, points, rank, save, sk, trLabel, turn, world } from "./state.js";
import { closeModal, closeSheet, confirmEnd, modal, personView, refresh, rerender, setMode, sheet, sheetTop, toast } from "./ui.js";

// X2a: tab Network zodra er een IM is (niet in 1992)
const netOpen = () => S.civ ? !!(S.people.some(p => p.exIM || p.imEnd) || (S.net && (S.net.ever || []).length)) : (S.people.some(p => p.status === "im" || p.imEnd) || (S.net && (S.net.treffs.length || (S.net.vl || []).length)));
// --- het Dienstbuch (F4: de hub) ---
// Tabs: Auftrag · Neben · Akten (kartotheek, zaak, mol) · Post (inbox) · Your file (eigen dossier, doelen, gezin, Kaderakte).
let dbTab = "auftrag", akSub = "people", fileSub = "own", nrSub = "you";
const DB_OLD = { erledigt: "neben" };
function openDienstbuch(tab, sub) {
  if (!S) return;
  if (tab) dbTab = DB_OLD[tab] || tab;
  if (sub) { if (dbTab === "akten") akSub = sub; else if (dbTab === "akte") fileSub = sub; else if (dbTab === "nr9") nrSub = sub; }
  sfx.paper();
  if (sheetTop() === dienstbuch) rerender(); else sheet(dienstbuch);
}
function qCard(d, active) {
  const s = qState(d.id), st = active && qStepOf(d.id), tracked = S.track === d.id;
  if (active && notYet(d)) return "";   // 22 dec: wat nog moet komen, staat nergens
  const steps = d.steps.map((x, i) => (i < s.s || s.done) && !(s.short && i >= s.s) ? `<li class="ok">${esc(qVal(x.txt))}</li>` : i === s.s && !s.done ? `<li class="now">${esc(qVal(x.txt))}${x.opt ? " <i>(optional)</i>" : ""}</li>` : "").join("");
  const sa = stAt(st), team = st && TEAM_K.includes(st.k) && !st.self;
  const btns = !st ? "" : `${team ? `<div class="acts one"><button class="act" data-team="${d.id}" ${S.mk ? "" : "disabled"}><b>Send a team · 1 MP</b><span>${S.mk ? "Abteilung VIII does it for you. Less careful, no credit." : "No manpower left today."}</span></button></div>` : ""}<div class="acts${sa || st.office ? "" : " one"}">${sa || st.office ? `<button class="act" data-fw="${d.id}"><b>${tracked ? "Following" : "Follow"}</b><span>${st.office ? "To your typewriter" : "Yellow pointer and beacon"}</span></button>` : ""}<button class="act" data-do="${d.id}"><b>${esc(st.go || (sa ? "Go now" : st.k === "story" ? "Open it" : "Do it"))}</b><span>${sa ? "Skip the walk" : "Straight away"}</span></button></div>`;
  return `<div class="vorgang${tracked && active ? " tracked" : ""}${d.kind === "side" ? " side" : ""}"><div class="kicker">${esc(d.line)}${s.lapsed ? " · closed without result" : active && s.t < S.t ? ` · open since ${esc(TURNS[s.t].label)}` : ""}</div><h3>${esc(d.title)}</h3><p class="mono dline">${esc(qVal(d.dienst))}${d.id === "t6" && S.flags.timesFalse ? " Zugriff 01.00." : ""}</p><ul class="qsteps">${steps}</ul>${btns}</div>`;
}
const CAND = ["katrin", "kessler", "pohl", "gerd"];
const dbBadges = () => {
  const act = qActive();
  return {
    auftrag: act.filter(d => d.kind === "main" && !notYet(d)).length + deskItems().length,
    neben: act.filter(d => d.kind === "side" && !notYet(d)).length,
    akten: S.case ? 1 : 0,
    post: mail().filter(i => !i.read).length + S.queue.filter(q => ev(q).via === "dossier" && !questScene(q) && !notDue(q)).length,
    akte: S.civ ? 0 : points(),
    net: netBadge(),
  };
};
function ownFileHTML() {
  const own = S.own || { clues: [] };
  const known = CAND.filter(k => k !== "gerd" || (S.tunnel && (S.tunnel.gerdMet || S.tunnel.gerd)) || own.clues.some(c => c.who === "gerd"));
  return `<p class="who">${S.civ ? "Every officer had a Kaderakte. Kessler said so on your first day, smiling: ‘Even you, Genosse. Even me.’ Someone added to yours who wasn't Kessler's secretary. What you noticed over the years is pinned here." : "Every officer has a Kaderakte. Kessler said so on your first day, smiling: ‘Even you, Genosse. Even me.’ Someone adds to yours that isn't Kessler's secretary. Pin what you notice here."}</p>
      ${known.map(k => { const cs = own.clues.filter(c => c.who === k); return `<div class="ownpin"><b>${esc(KEEPERS[k])}</b>${cs.length ? cs.map(c => `<p>${esc(c.txt)}<small> · ${esc(TURNS[c.t].label)}</small></p>`).join("") : `<p class="muted">Nothing noted.</p>`}</div>`; }).join("")}
      <div class="kicker" style="margin-top:10px">${S.civ ? "Who wrote about you?" : "Who writes about you?"}</div>
      <div class="choices row">${known.map(k => `<button class="ch${own.guess === k ? " on" : ""}" data-g="${k}"><b>${esc(KEEPERS[k].split(" ").pop())}</b></button>`).join("")}</div>
      <p class="muted small">${own.guess ? `Your guess: ${esc(KEEPERS[own.guess])}. ` : ""}Optional. ${S.civ ? "You can change your mind until you have read it yourself." : "You can change your mind until 1992."}</p>${hunchHTML()}`;
}
function subChips(list, cur, key) { return `<div class="dbsub">${list.map(([k, l, n]) => `<button data-${key}="${k}" class="${k === cur ? "on" : ""}">${l}${n ? ` <b>${n}</b>` : ""}</button>`).join("")}</div>`; }
// een blad omslaan bij een ander tabblad
function turnPage() { const e = $("#sheet"); e.classList.remove("turn"); void e.offsetWidth; e.classList.add("turn"); }
function dienstbuch(el) {
  const act = qActive(), bd = dbBadges();
  // controleronde: in 1992 is het geen Dienstbuch meer maar je eigen notitieboek, met gewone woorden
  const tabs = S.civ ? [["auftrag", "To do"], ["neben", "Aside"], ["akten", "People"], ["post", "Post"], ["akte", "You"], ...(netOpen() ? [["net", "Informers"]] : []), ...(nr9Open() ? [["nr9", "Nr. 9"]] : [])] : [["auftrag", "Orders"], ["neben", "Side jobs"], ["akten", "Akten"], ["post", "Post"], ["akte", "Your file"], ...(netOpen() ? [["net", S.civ ? "Informers" : "Network"]] : []), ...(nr9Open() ? [["nr9", "Nr. 9"]] : [])];
  if (dbTab === "nr9" && !nr9Open()) dbTab = "auftrag";
  if (dbTab === "net" && !netOpen()) dbTab = "auftrag";
  if (dbTab === "akten" && akSub === "case" && !S.case) akSub = "people";
  if (dbTab === "akten" && akSub === "mol" && !(S.mol && S.mol.notes.length)) akSub = "people";
  let sub = "";
  if (dbTab === "akten") sub = subChips([["people", "Card index"], ...(S.case ? [["case", "Case", 1]] : []), ...(S.mol && S.mol.notes.length ? [["mol", `IM „${MOL_CODE}“`]] : [])], akSub, "ak");
  if (dbTab === "nr9") sub = subChips(NR9_P.map(p => [p, NR9_L[p], (S.nr9[p] || []).length]), nrSub, "nr");
  if (S.civ && fileSub === "targets") fileSub = "own";   // 1992: geen jaardoel meer
  if (dbTab === "akte") sub = subChips([["own", "Who writes"], ...((S.notes || []).length ? [["notes", S.civ ? "Notes" : "Notebook"]] : []), ...(S.civ ? [] : [["targets", "Targets"]]), ["family", "Family"], ["kader", S.civ ? "Old Kaderakte" : "Kaderakte", S.civ ? 0 : points()]], fileSub, "fs");
  el.innerHTML = `<div class="dbhead"><div class="kicker">${esc(turn().label)} · ${S.civ ? "Notebook" : "Dienstbuch"}</div><div class="dbtabs">${tabs.map(([k, l]) => `<button data-t="${k}" class="${k === dbTab ? "on" : ""}">${l}${bd[k] ? ` <b>${bd[k]}</b>` : ""}</button>`).join("")}</div>${sub}</div><div class="dbbody"></div>`;
  const hd = el.querySelector(".dbhead"), body = el.querySelector(".dbbody");
  { const on = hd.querySelector(".dbtabs .on"), row = hd.querySelector(".dbtabs"); if (on && row.scrollWidth > row.clientWidth) row.scrollLeft = Math.max(0, on.offsetLeft - row.offsetLeft - 40); }   // controleronde: de gekozen tab in beeld
  hd.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { dbTab = b.dataset.t; sfx.paper(); rerender(); turnPage(); });
  hd.querySelectorAll("[data-ak]").forEach(b => b.onclick = () => { akSub = b.dataset.ak; sfx.click(); rerender(); });
  hd.querySelectorAll("[data-nr]").forEach(b => b.onclick = () => { nrSub = b.dataset.nr; sfx.paper(); rerender(); });
  hd.querySelectorAll("[data-fs]").forEach(b => b.onclick = () => { if (b.dataset.fs === "kader") return openKader(); fileSub = b.dataset.fs; sfx.click(); rerender(); });
  const bindQ = () => {
    body.querySelectorAll("[data-fw]").forEach(b => b.onclick = () => follow(b.dataset.fw));
    body.querySelectorAll("[data-do]").forEach(b => b.onclick = () => questDo(b.dataset.do));
    body.querySelectorAll("[data-team]").forEach(b => b.onclick = () => questTeam(b.dataset.team));
  };
  if (dbTab === "auftrag") {
    const gs = guideSections();
    body.innerHTML = (act.filter(d => d.kind === "main").map(d => qCard(d, true)).join("") || `<p class="muted">${S.civ ? "Nothing you have to do. That still takes getting used to." : "No open orders. Kessler is pleased, or busy."}</p>`) + gs.h;
    bindQ();
    body.querySelectorAll("[data-desk]").forEach(b => b.onclick = () => { closeSheet(); openEvent(gs.desk[+b.dataset.desk]); });
    body.querySelectorAll("[data-free]").forEach(b => b.onclick = () => { const f = gs.free[+b.dataset.free]; if (f && f.go) f.go(); });
    body.querySelectorAll("[data-plan]").forEach(b => b.onclick = () => { const x = (guideSections.plan || [])[+b.dataset.plan]; if (!x || !x.r.go) return; const w = deskItems(); if (w.length) { toast("Deal with the waiting matters first."); closeSheet(); return openEvent(w[0]); } closeSheet(); x.r.go(); });
    body.querySelectorAll("[data-loose]").forEach(b => b.onclick = () => goLook(b.dataset.loose));
    body.querySelectorAll("[data-end]").forEach(b => b.onclick = () => confirmEnd());
  } else if (dbTab === "neben") {
    const done = QUESTS.filter(d => { const s = qState(d.id); return s && s.done; }).reverse();
    body.innerHTML = (act.filter(d => d.kind === "side").map(d => qCard(d, true)).join("") || `<p class="muted">Nothing on the side. For now.</p>`)
      + (done.length ? `<details class="ibt dbdone"><summary><span>Erledigt · closed</span><small>${done.length}</small></summary>${done.map(d => qCard(d, false)).join("")}</details>` : "");
    bindQ();
  } else if (dbTab === "akten") {
    if (akSub === "case") caseView(body); else if (akSub === "mol") molView(body); else cartotheek(body);
  } else if (dbTab === "post") {
    inboxView(body);
  } else if (dbTab === "net") {
    netView(body);
  } else if (dbTab === "nr9") {
    body.innerHTML = nr9HTML(nrSub);
    body.querySelectorAll("[data-g]").forEach(b => b.onclick = () => { S.own = S.own || {}; S.own.guess = b.dataset.g; save(); sfx.stamp(); rerender(); });
  } else {
    if (fileSub === "notes") body.innerHTML = notebookHTML();
    else if (fileSub === "targets") calendarView(body);
    else if (fileSub === "family") familyView(body);
    else { body.innerHTML = ownFileHTML(); body.querySelectorAll("[data-g]").forEach(b => b.onclick = () => { S.own.guess = b.dataset.g; save(); sfx.stamp(); rerender(); }); hunchBind(body); }
  }
}

// D1: het notitieboek. Wat je in een gesprek noteert (Notieren), kan later bewijs of een spoor worden.
function notebookHTML() {
  const n = (S.notes || []).slice().reverse();
  return `<p class="who">Your own notebook, not the Ministry's. What you write down here, you can use later. So can anyone who reads it.</p>`
    + n.map(x => `<div class="ownpin"><p>${esc(x.txt)}<small> · ${esc(TURNS[x.t] ? TURNS[x.t].label : "")}</small></p></div>`).join("");
}

// N9: tabblad „Nr. 9“ (Hoofdlijn 2.0, ontwerp in AKTE1-WR.md). Eén pagina per persoon, regels met jaartal uit gesprekken
// (veld `nr9` in de scripts), onderaan de getuigen van de nacht van 15 september 1962 (`wit`, `ask`).
// Verschijnt na de nacht; wie later in een Akte begint (bot, oude save) ziet het zodra er een regel staat.
const NR9_L = { you: "You", thomas: "Thomas", child: "The child", kessler: "Kessler", fuchs: "Fuchs", fifth: "—" };
const NR9_HEAD = {
  you: "Your version. What you put on paper, and what you left off it.",
  thomas: "What your brother thinks you did. He has never asked to see this page.",
  child: "Nr. 9 had a family. One of them was small enough to forget. Nobody did.",
  kessler: "What he knows. What he has not mentioned. The second list is longer.",
  fuchs: "Potsdam keeps its own count.",
  fifth: "Someone typed a heading on this page. There is no name under it.",
};
const NR9_EMPTY = { you: "Nothing yet. You are still writing it.", thomas: "Nothing yet. He is still talking to you.", child: "Nothing yet.", kessler: "Nothing he would admit to.", fuchs: "Empty. Nobody by that name. Yet.", fifth: "Name: ____________" };
const WIT_L = { katrin: "Katrin · 23.10 · at the door of flat 3", riedel: "Frau Riedel · flat 3 · her husband's cup", pohl: "Herr Pohl · 23.50 · in the street, with a stopwatch", gerd: "The light at nr. 9 · 00.20 · Gerd", kessler: "Kessler · 00.40 · his own key" };
const WIT_O = ["katrin", "riedel", "pohl", "gerd", "kessler"];
function nr9Open() {
  const N = S.nr9; if (!N) return false;
  return Object.keys(N.wit || {}).length > 0 || (chapterOf(S.t) || {}).n > 1 && NR9_P.some(p => (N[p] || []).length);
}
function nr9HTML(p) {
  const N = nr9(), rows = N[p].slice().sort((a, b) => (a.y || "9999").localeCompare(b.y || "9999"));
  const w = WIT_O.filter(k => N.wit[k]).concat(Object.keys(N.wit).filter(k => !WIT_O.includes(k)));
  return `<div class="nr9"><div class="kicker">Nr. 9 · ${esc(NR9_L[p] === "—" ? "———" : NR9_L[p])}</div><p class="who">${esc(NR9_HEAD[p])}</p>`
    + (rows.length ? rows.map(r => `<div class="nr9row"><span>${esc(r.y || "—")}</span><p>${esc(r.t.replace(/^19\d\d\.\s*/, ""))}</p></div>`).join("") : `<p class="muted mono">${esc(NR9_EMPTY[p])}</p>`)
    + (w.length ? `<div class="kicker" style="margin-top:12px">Witnesses · night of 15 September 1962</div><ul class="nr9wit">${w.map(k => `<li class="${N.wit[k].asked != null ? "ok" : ""}"><i>${N.wit[k].asked != null ? "☒" : "☐"}</i>${esc(WIT_L[k] || k)}${N.wit[k].asked != null ? ` <small>asked · ${esc(TURNS[N.wit[k].asked] ? TURNS[N.wit[k].asked].label : "")}</small>` : ""}</li>`).join("")}</ul><p class="muted small">Ticked once you have asked them about that night.</p>` : "")
    + (p === "fifth" ? sideHTML() : "") + `</div>`;
}
// B3b: „Side by side“ (AKTE3-WR, moment 9): de doorslag van 16.9.62 naast de proeven die je genoteerd hebt.
// Het spel zegt nooit wie het is; de speler legt ze naast elkaar en tikt een tegel aan (S.own.guess, telt in door89).
const SIDE = [["katrin", "s83erika", "Katrin's Erika", "1983", "Ziesche"], ["kessler", "s87optima", "Kessler's Optima", "1987", "Review"], ["pohl", "s88olympia", "Pohl's Olympia", "1988", "Deutsche"]];
const eWord = (w, up) => esc(w).replace(/e/g, `<i class="${up ? "up" : ""}">e</i>`);
function sideHTML() {
  const t = S.tunnel || {}, notes = S.notes || [], own = S.own || {};
  if (t.v5 == null && !notes.some(n => n.k === "s62fenster")) return "";
  const carbonUp = own.keeper !== "gerd";
  const tile = (g, label, year, word, up, have) => `<button class="sbs${have ? "" : " none"}${own.guess === g ? " on" : ""}" data-g="${g}"><small>${esc(label)} · ${year}</small>`
    + (have ? `<span class="sbw">${eWord(word, up)}</span>` : `<span class="sbw muted">no sample</span>`) + `</button>`;
  return `<div class="kicker" style="margin-top:14px">Side by side</div>`
    + `<div class="sbs carbon"><small>The carbon · GI „Fenster“ · 16.9.62</small><span class="sbw">${eWord("Fenster", carbonUp)}</span></div>`
    + `<div class="sbgrid">${SIDE.map(([g, k, l, y, w]) => { const n = notes.find(x => x.k === k); return tile(g, l, y, w, n && /above/.test(n.txt), !!n); }).join("")}`
    + `<button class="sbs${own.guess === "gerd" ? " on" : ""}" data-g="gerd"><small>None of these machines</small><span class="sbw">—</span></button></div>`
    + `<p class="muted small">Samples come from your notebook. Tap the one that matches, if one does. You can change your mind.</p>`;
}

// ===================== F1: ÉÉN GIDS =====================
// De strook onderaan toont altijd het bovenste punt van het Dienstbuch (tab Auftrag). Geen tweede systeem.
// Volgorde: gevolgde Vorgang → open hoofdstap → zaken op je bureau → vrije tijd → einde van de maand.
const DESK_L = { telefoon: "Telephone", dossier: "Report", gezin: "At home" };
// een kaartje dat al als stap in een open Vorgang staat, hoort bij die Vorgang (niet los op het bureau)
function questScene(q) {
  if (q.src === "quest") return true;
  if (q.src !== "story") return false;
  const id = ev(q).id;
  return qActive().some(d => { const st = qStepOf(d.id); return st && st.k === "story" && st.ev === id; });
}
const deskItems = () => S && S.queue ? S.queue.filter(q => !questScene(q) && !notDue(q)) : [];
// vrije tijd: wat je tussen de missies kunt doen (bureaulaag), als korte zijklussen
function freeItems() {
  const o = [];
  if (keyDay()) return o;   // V1: op een sleuteldag alleen wat bij die dag past
  const unread = mail().filter(i => !i.read).length;
  if (unread) o.push({ t: `${unread} new report${unread > 1 ? "s" : ""}`, s: "Read what you found out.", go: () => openDienstbuch("post") });
  if (S.homeBugs && S.homeBugs.found.length < S.homeBugs.spots.length) o.push(IX && IX.kind === "flat" ? { t: "Search your flat", s: "Tap the objects in your flat to look for bugs." } : { t: "Something is wrong at home", s: "Search your flat: Kollwitzstraße 12, stairwell, your flat.", go: () => enterInterior("flat", "kollwitz") });
  if (points() > 0 && !S.civ) o.push({ t: `${points()} skill point${points() > 1 ? "s" : ""}`, s: "Spend them in your Kaderakte.", go: () => openKader() });
  if (S.case && S.mk > 0) o.push({ t: "Case: find the culprit", s: `${S.case.turns} month${S.case.turns > 1 ? "s" : ""} left.`, go: () => openDienstbuch("akten", "case") });
  if (S.mk > 0 && isOpen("mp")) {
    const lev = S.people.find(p => p.status === "vrij" && !p.family && !p.secretIM && Object.keys(p.known).some(t => TRAITS[t] && TRAITS[t].lev && p.known[t].s === "zeker"));
    if (lev && !vlOf(lev) && imCount() < Math.min(imCap(), S.quota.ims)) o.push({ t: `Leverage on ${lev.name}`, s: clockOn() ? `A candidate. Open a Vorlauf (${imCount()}/${S.quota.ims} IMs).` : `Recruit as an informer (${imCount()}/${S.quota.ims} IMs).`, go: () => sheet(e => personView(e, lev)) });
    const arr = S.people.find(p => p.status === "vrij" && !p.family && evidence(p) && p.dis >= 30);
    if (arr && S.mk >= 2 && S.res < S.quota.res) o.push({ t: `Evidence against ${arr.name}`, s: "An arrest counts as a result. Or let it go.", go: () => sheet(e => personView(e, arr)) });
    o.push({ t: `${S.mk} manpower left`, s: "Observe someone in the district you don't know yet.", go: () => { closeSheet(); setMode("district"); } });
  }
  return o;
}
// F2: uitleg in de strook, één keer per mechaniek. Een stap kan met `help` een eigen regel geven.
const HELP = {
  story: "Something is waiting for you. Tap this strip to open it.",
  go: "Tap this strip and an arrow shows the way. Thumb on the left half of the screen to walk, drag on the right to look around.",
  talk: "Walk there. Whoever you are meeting speaks to you when you arrive.",
  tap: "People with a name above their head can be tapped. Get close and tap the name.",
  card: "Walk there. What happens next happens when you arrive.",
  office: "Tap the typewriter on your desk.",
  phone: "Tap the ringing telephone on your desk.",
  listen: "Voices drift past and fade. Tap the ones that matter; wrong ones count against you.",
  search: "Tap a spot to search it. Leave when you have found enough.",
  night: "A night at the window. The clock runs; what you do, and when, decides how it ends.",
  shadow: "Stay close and you may be seen. Hang back and you may lose them.",
  drop: "Leave it at the agreed place and walk on.",
  form: "The clock runs. Fill in every field from the notes, then sign. Wrong minutes are worse than late ones, almost.",
  chore: "Walk to the ring, pick it up, walk to the other ring, put it down. Nobody is timing you. Somebody is counting.",
  measure: "Stand in the first ring and hold the tape, walk to the second, read it. The tape is exact. You may not be.",
  photo: "Get the subject inside the frame and stand still until it is sharp. Then the shutter.",
  play: "Read the slip of paper first. It tells you what to do with your hands.",
  tapes: "Type a word, or tap one you have already found. The index shows what was recorded under it.",
};
function helpKey(st) { return st.hk || (st.office ? "office" : st.phone ? "phone" : st.tap ? "tap" : st.k); }
function helpFor(st) { const k = helpKey(st); if (S.tut && S.tut.on && /^(go|office|phone|tap|talk)$/.test(k)) return null;   // dat staat op de briefjes (einweisung.js)
  return S.helpSeen && S.helpSeen[k] ? null : (st.help || HELP[k] || null); }
// het bovenste punt van de gids
// ---------- X2a: het dagplan (wens Sam 10 dec) ----------
// Elke dag heeft een plan per dagdeel: vaste momenten van vandaag op hun dagdeel, één zijmissie zonder datum,
// en voor de lege dagdelen routine (ochtend: bureau, dag: de wijk, avond: Feierabend of thuis). De strook volgt het plan.
const PI = p => PARTS.indexOf(p);
function dayPlan() {
  if (!clockOn()) return null;
  const dy = today(); if (!dy) return null;
  if (!S.day.plan || S.day.plan.d !== dy.d) { S.day.plan = buildPlan(dy); save(); }
  // X2a: een Treff die er later vandaag bij kwam (nieuw IM) en gemiste Treffs
  planItems(dy).forEach(x => { if (!S.day.plan.items.some(it => it.k === x.k && it.im === x.im && it.pid === x.pid && it.part === x.part)) { S.day.plan.items.push(x); S.day.plan.items.sort((a, b) => PI(a.part) - PI(b.part)); } });
  return S.day.plan;
}
function buildPlan(dy) {
  const items = planItems(dy), act = qActive();   // X2a: Treffs van vandaag eerst (hun dagdeel is bezet)
  // vaste momenten van vandaag; hoofdmissies die al liepen (datum voorbij of geen datum) in de ochtend
  act.forEach(d => { const st = qStepOf(d.id); if (!st) return;
    if (d.on === dy.d) items.push({ part: d.part || "morning", k: "q", id: d.id });
    else if (d.kind === "main" && (!d.on || d.on < dy.d) && st.k !== "story") items.push({ part: "morning", k: "q", id: d.id }); });
  const busy = new Set(items.map(i => i.part));
  const open = ["morning", "day", "evening"].filter(p => !busy.has(p));
  // één zijmissie zonder datum, om de beurt (thuis → avond, anders overdag)
  const sides = keyDay() ? [] : act.filter(d => d.kind === "side" && !d.on && !notYet(d) && qStepOf(d.id) && qStepOf(d.id).k !== "story");
  if (sides.length && open.length) {
    const d = sides[S.day.i % sides.length], st = qStepOf(d.id), pref = stAt(st) === "home" ? "evening" : st.office ? "morning" : "day";
    const p = open.includes(pref) ? pref : open[open.length - 1];
    items.push({ part: p, k: "q", id: d.id }); open.splice(open.indexOf(p), 1);
  }
  open.forEach(p => items.push({ part: p, k: p === "evening" ? "eve" : dy.free ? "free" : p === "morning" ? "desk" : "beat" }));
  return { d: dy.d, items: items.sort((a, b) => PI(a.part) - PI(b.part)) };
}
// een plan-item als regel voor de strook / het Dienstbuch (null = klaar of niet meer mogelijk)
function planRow(it) {
  if (it.done) return null;
  if (it.k === "treff" || it.k === "vl") return planRowTreff(it);   // X2b: Vorlauf-afspraak
  if (it.k === "q") {
    const d = qDef(it.id), s = qState(it.id), st = qStepOf(it.id); if (!d || !s || s.done || !st) return null;
    if (notYet(d)) return { t: "", s: "", later: d.part || "morning" };   // alleen voor de gids: hierna komt er vandaag nog iets (qengine.js timePasses); nooit tonen
    return { t: s.s ? d.title : d.kind === "main" ? (S.civ ? "To do" : "Order") : d.title, s: qVal(st.txt), main: d.kind === "main", go: () => follow(it.id) };
  }
  if (keyDay()) {   // V1: geen Treff, klusje of behang op de dag van de Muur; wat er niet is, staat er niet
    const kr = keyRow(it.part); if (kr) return kr;
    return it.k === "eve" ? { t: "An evening at home", s: `Supper with ${famL()}.`, go: () => { it.done = true; save(); endDay(); } } : null;
  }
  const mark = n => { it.done = true; if (n && PI(S.day.part) < PI(it.part)) S.day.part = it.part; if (n) spendTime(n); save(); };
  if (it.k === "eve") { const ae = gated("app", () => appRow("eve")); if (ae) return { ...ae, go: () => { it.done = true; save(); ae.go(); } }; }   // spoor A · Apparaat: partijvergadering na het werk
  if (it.k === "eve") { const cr = clashRow(); if (cr) return { ...cr, go: () => { it.done = true; save(); cr.go(); } }; }   // W2d: thuis wacht iemand op je
  if (["desk", "beat", "free", "eve"].includes(it.k)) { const lr = looseRow(it.part); if (lr) return lr; }   // W1c: wat je zelf ontdekt hebt
  if (it.k === "desk" && S.civ) { const wr = w4Row(); if (wr) return wr; }   // W4: 1992
  if (it.k === "desk" && S.civ) { const jr = jobRow(); if (jr) return { ...jr, go: () => { mark(1); jr.go(); } }; }   // L5: een sollicitatie
  if (it.k === "desk" && S.civ) return { t: "A morning at home", s: "Coffee, the paper, the job adverts. You read all of them. None of them reads you back.", go: () => { mark(1); closeSheet(); } };
  if (it.k === "desk") {
    const ap = gated("app", () => appRow("desk")); if (ap) return ap;   // spoor A · Apparaat: Dienstbesprechung, collega's, Der Bericht (half dagdeel)
    const wr = gated("wijk", wijkRow); if (wr) return wr;   // spoor A · Wijk: een Eingabe over een buur, of een oud rapport (half dagdeel)
    const w4 = w4Row(); if (w4) return w4;   // spoor C · W4: Abordnung, dienst of Treff met Vollmer (half dagdeel)
    const fr = fxRow(); if (fr) return fr;   // spoor B · X5: R. F. (Fuchs handelt zelf)
    const pr = gated("desk", postRow); if (pr) return pr;   // X3a: Stelle 12, een half dagdeel (daarna blijft de rest van de ochtend)
    const tp = gated("desk", tapeRow); if (tp) return tp;   // X3b: de banden, een half dagdeel
    const lb = gated("desk", labRow); if (lb) return lb;   // X3c: de donkere kamer, een half dagdeel
    const dg = disgRow(); if (dg) return dg;   // X3c: de cursus bij Abteilung VIII, een ochtend
    const f = freeItems().find(x => x.go && !/manpower left/.test(x.t));
    if (f) return { t: f.t, s: f.s, go: () => { mark(1); f.go(); } };
    const un = mail().filter(i => !i.read).length;
    return { t: "Post and telex", s: un ? `${un} new report${un > 1 ? "s" : ""}. Read what came in.` : "The morning post, the telex from Berlin, the Hausbuch extracts. Read them.", go: () => { mark(1); openDienstbuch("post"); } };
  }
  if (it.k === "free" && (it.part === "morning" || it.part === "day")) { const orw = gated("out", outRow); if (orw) return { ...orw, go: () => { it.done = true; save(); orw.go(); } }; }   // W2c: een dag buiten
  if ((it.k === "beat" || it.k === "free") && (it.part === "morning" || it.part === "day")) { const sr = gated("street", streetRow); if (sr) return sr; }   // W1b: er is iets te doen op straat
  if (it.k === "beat" && S.civ) return { t: "A walk through the district", s: "Some corners have new street names. The people on them are the same.", go: () => { mark(1); closeSheet(); setMode("district"); } };   // controleronde: 1992
  if (it.k === "beat") return S.mk > 0 && isOpen("mp")
    ? { sys: "mp", t: "Out in the district", s: `${S.mk} manpower. Observe someone you don't know yet, or listen to the street.`, go: () => { mark(1); closeSheet(); setMode("district"); } }
    : { t: "Walk the district", s: "Talk to people in the street. Gossip is free.", go: () => { mark(1); closeSheet(); setMode("district"); } };
  if ((it.k === "free" && it.part !== "evening") || it.k === "eve") { const wr = gated("wish", shortItem); if (wr) return wr; }   // W2b: ruilen voor thuis, een half dagdeel
  if (it.k === "free") { const tr = gated("trip", tripRow); if (tr) return { ...tr, go: () => { it.done = true; save(); tr.go(); } }; }   // X4: met de U-Bahn naar de Alexanderplatz
  if (it.k === "free") return { t: "A free day", s: "Nobody counts your hours today. Walk, look around, or go home.", go: () => { mark(1); closeSheet(); setMode("district"); } };
  if (it.k === "eve") { const kr = gated("skat", skatRow); if (kr) return { ...kr, go: () => { it.done = true; save(); kr.go(); } }; }   // W2c: Skat in de „Gut Holz“
  if (it.k === "eve") {
    const sp = !S.day.act && spotFor();
    if (sp) return { t: `Feierabend: ${sp.short || sp.name}`, s: sp.desc, go: () => { it.done = true; save(); closeSheet(); setMode("district"); walkThere(sp.at[0] * 9.5, sp.at[1] * 9.5, sp.name); } };
    return { t: "An evening at home", s: `Supper with ${famL()}.`, go: () => { it.done = true; save(); endDay(); } };
  }
  return null;
}
function spotFor() {
  const ok = SPOTS.filter(sp => sp.eve !== 0 && spotOpen(sp, S, turn())); if (!ok.length) return null;
  return ok[(S.day.i + S.t) % ok.length];
}
// het volgende wat vandaag te doen is: eerst het huidige dagdeel, gemiste dagdelen vallen weg
function nextPlan() {
  const P = dayPlan(); if (!P) return null;
  // X2a: een Treff is een afspraak; op zijn dagdeel gaat hij voor
  for (const it of P.items) { if ((it.k === "treff" || it.k === "vl") && it.part === S.day.part) { const r = planRow(it); if (r) return { ...r, part: it.part, it }; } }
  for (const it of P.items) { if (PI(it.part) < PI(S.day.part) && it.k !== "q") continue; const r = planRow(it); if (r) return { ...r, part: it.part, it }; }
  return null;
}
const strip = (step, head, body, h) => `<div class="chd"><span class="step">${step}</span>${head ? esc(head) : ""}</div><div class="cgo">${body}</div>${h ? `<span class="chelp">${esc(h)}</span>` : ""}`;
function deskStep(q) {
  const e = ev(q), tel = e.via === "telefoon";
  return { kind: "desk", q, text: strip(S.civ ? "Waiting for you" : "On your desk", S.civ ? "" : DESK_L[e.via] || "Report", tel ? "The telephone is ringing." : e.via === "gezin" ? "Somebody at home wants to talk to you." : esc(e.title)), go: () => openEvent(q), target: tel && world.getMode() === "office" ? '#labels [data-id="o:telefoon"]' : null };
}
// de titel van een Vorgang staat er pas bij als je eraan begonnen bent; nooit hoeveel stappen er nog komen
function questStep(id) {
  const d = qDef(id), s = qState(id), st = qStepOf(id);
  return { kind: "quest", id, text: strip(d.kind === "main" ? (S.civ ? "To do" : "Order") : "Side job", s.s || d.kind !== "main" ? d.title : "", esc(qVal(st.txt)), helpFor(st)), go: () => follow(id),
    target: world.getMode() !== "office" ? null : st.office ? '#labels [data-id="o:typemachine"]' : st.phone ? '#labels [data-id="o:telefoon"]' : null };
}
// Controleronde: wat de strook start, start niet terwijl het scherm bezet is (zie scene.engaged)
function guideTop() { const g = guideRaw(); if (g) g.text = inWords(g.text); if (g && g.go) { const go = g.go; g.go = () => { if (!engaged()) go(); }; } return g; }
function guideRaw() {
  if (!S || S.over) return null;
  if (S.queue) { const q = deskItems()[0]; if (q && clockOn()) return deskStep(q); }
  if (clockOn()) {
    // een zelf gevolgde Vorgang die nu kan, gaat voor
    const tr = S.track && qStepOf(S.track) && !notYet(qDef(S.track)) ? S.track : null;
    const n = nextPlan();
    const mainFirst = n && n.it.k === "q" && n.it.id !== tr && qDef(n.it.id).kind === "main" && !notYet(qDef(n.it.id));
    const tid = tr && !(mainFirst && qDef(tr).kind !== "main") ? tr : n && n.it.k === "q" && !notYet(qDef(n.it.id)) ? n.it.id : null;
    if (tid) return questStep(tid);
    if (n && n.later) return null;   // 22 dec: even geen strook; het volgende dient zich vanzelf aan
    if (n) return { kind: "free", sys: n.sys, text: strip(PART_L[n.part], n.t, esc(n.s)), go: n.go };
    // alleen vandaag: nooit iets van een volgende dag in de strook (wens Sam), dat leest als een opdracht voor nu
    return S.days[S.day.i + 1] ? { kind: "end", text: strip("Today is done", "", "Nothing left to do today. Tap to end the day."), go: () => endDay(), target: "#navEnd" }
      : { kind: "end", text: strip("Last day", "", "Nothing more this month. Tap to end it."), go: () => endDay(), target: "#navEnd" };
  }
  const tid = S.track && qStepOf(S.track) ? S.track : (mainPending() || {}).id;
  if (tid) return questStep(tid);
  const q = deskItems()[0]; if (q) return deskStep(q);
  const f = freeItems();
  if (f.length) return { kind: "free", text: strip("Free time", f[0].t, `Orders done.${f.length > 1 ? ` ${f.length - 1} more in the Dienstbuch.` : ""} Tap to choose.`), go: () => openDienstbuch("auftrag") };
  return { kind: "end", text: strip("Orders done", "", "Use the days that are left, or end the month here."), go: () => confirmEnd(), target: "#navEnd" };
}
// Dienstbuch, tab Auftrag: onder de hoofdmissies de zaken op je bureau en de vrije tijd
function guideSections() {
  const desk = deskItems(); let free = freeItems();
  let h = "";
  const P = dayPlan();
  if (P) free = free.filter(f => !/new report/.test(f.t));   // controleronde: de post staat al in het dagplan en op het tabblad; niet twee keer met een andere prijs
  if (P) {
    const rows = P.items.map(it => ({ it, r: planRow(it) })).filter(x => x.r && !x.r.later);
    h += `<div class="kicker dbsec">Today · ${esc(dayLabel(today()))}</div>` + (rows.length ? rows.map((x, i) => `<button class="act dbrow" data-plan="${i}"><b>${esc(PART_L[x.it.part])} · ${esc(x.r.t)}</b><span>${esc(x.r.s)}</span></button>`).join("") : `<p class="muted small">Nothing more today.</p>`);
    guideSections.plan = rows;
  }
  h += looseHTML();   // W1c
  if (desk.length) h += `<div class="kicker dbsec">${S.civ ? "Waiting for you" : "On your desk"}</div>` + desk.map((q, i) => { const e = ev(q); return `<button class="act dbrow" data-desk="${i}"><b>${esc(e.title)}</b><span>${esc(DESK_L[e.via] || "Report")}</span></button>`; }).join("");
  if (free.length) h += `<div class="kicker dbsec">${P ? "At any time" : "Free time"}</div>` + free.map((f, i) => `<button class="act dbrow" data-free="${i}"${f.go ? "" : " disabled"}><b>${esc(f.t)}</b><span>${esc(f.s)}</span></button>`).join("");
  h += `<button class="next ghost" data-end="1">End the month</button>`;
  return { h, desk, free };
}

// F2b: paneel nooit onder de infobalk of de strook; meet de onderkant van wat er bovenaan staat
let helpT = null;   // de uitleg onder het briefje klapt na een paar seconden in
function fitSheet() {
  // E3: boven een open boek of map staat niets meer; alleen de hint onderaan telt nog mee
  if (!document.body.classList.contains("sheet-open")) return;
  const c = document.getElementById("coach"), on = document.body.classList.contains("coach-in");
  document.documentElement.style.setProperty("--coachH", on && c ? Math.round(c.getBoundingClientRect().height + 10) + "px" : "0px");
}
addEventListener("resize", fitSheet);
let coachStep = null;
function updateCoach() {
  const el = $("#coach"); if (!el) return;
  coachStep = guideTop();
  // baken + gele pijl: gekozen route, anders de plek van de gevolgde stap
  const qp = !wayP ? trackedPlace() : null;
  const tgt = wayP ? { x: wayP.x, z: wayP.z } : qp ? { x: qp.x, z: qp.z } : null;
  if (world && world.beacon) world.beacon(tgt);
  if (world && world.pointer) world.pointer(tgt, wayP ? wayP.label : qp ? qp.label : "");
  if (!coachStep || $("#title").classList.contains("open")) { el.className = ""; fitSheet(); return; }
  const swap = el.dataset.x !== coachStep.text; el.dataset.x = coachStep.text;
  if (swap || !el.firstChild) el.innerHTML = `<div class="ct">${coachStep.text}</div><span class="arr">›</span>`;
  if (swap) { el.className = ""; void el.offsetWidth; clearTimeout(helpT); if (el.querySelector(".chelp")) { el.dataset.v = 1; helpT = setTimeout(() => { delete el.dataset.v; fitSheet(); }, 6000); } else delete el.dataset.v; }
  el.className = "show " + coachStep.kind + (swap ? " swap" : el.classList.contains("swap") ? " swap" : "");
  fitSheet();
}
setInterval(() => {
  document.querySelectorAll(".coachT").forEach(e => e.classList.remove("coachT"));
  let inSheet = false;
  if (coachStep && coachStep.target && !$("#modal").classList.contains("open")) { const t = document.querySelector(coachStep.target); if (t) { t.classList.add("coachT"); inSheet = !!t.closest("#sheet"); } }
  if (document.body.classList.contains("coach-in") !== inSheet) { document.body.classList.toggle("coach-in", inSheet); fitSheet(); }
}, 300);

function showIntro() {
  if (S.tut && S.tut.on) return void updateCoach();   // einweisung.js neemt het over
  if (filmsOn() && !S.free) { updateCoach(); return void setTimeout(() => toast(S.civ ? "Follow the note at the bottom. <b>Conscience</b> and <b>Family</b> are what is left to count." : "Follow the note at the bottom. <b>Favour</b> at 0: dismissed. <b>Suspicion</b> at 100: arrested.", 7000), 600); }   // R1: de film vertelt wie je bent
  const C = chapterOf(S.t), T = turn();
  const fam = C.n === 4 ? "You live at <b>Kollwitzstraße 12</b> with <b>Katrin</b> and <b>Jens</b>, who is sixteen. Your brother <b>Thomas</b> lives in the West, which is now also here." : C.n === 1 ? "You are single and live in your parents' old flat at <b>Kollwitzstraße 12</b>. Your brother <b>Thomas</b> studies engineering." : C.n === 2 ? "You live with <b>Katrin</b> and your baby son <b>Jens</b>. Your brother <b>Thomas</b> is an engineer." : "You live at <b>Kollwitzstraße 12</b> with <b>Katrin</b> and <b>Jens</b>, who is seven.";
  const pages = [
    C.civ ? [`${C.label} · ${C.title}`, "", `Berlin, ${T.label}. You are ${T.y - YOU_BORN}, a former ${rank().id} of a ministry that no longer exists. Dismissed in 1990, like everyone else in the building.\n\n${fam}`] :
    [`Akte ${C.roman} · ${C.title}`, "", `East Berlin, ${T.label}. You are a <b>${rank().id}</b> of the Stasi, ${T.y - YOU_BORN}, at the <b>${S.ch === 1 ? "MfS district office, Prenzlauer Berg" : "Kreisdienststelle Prenzlauer Berg"}</b>. Your chief: <b>${C.chief}</b>.\n\n${fam}`],
    ["How to play", "", C.civ ? "Follow the <b>note at the bottom</b>. Tap it to go to what comes next.\n\nThere is no Plan any more, and no Kessler to please. <b>Conscience</b> and <b>Family</b> are what is left to count." : "Follow the <b>note at the bottom</b>. Tap it to go to your next step; the first time something new comes up, it explains it.\n\n<b>Favour</b> at 0: dismissed. <b>Suspicion</b> at 100: arrested."],
  ];
  let i = 0;
  const draw = () => {
    const [h, ic, txt] = pages[i];
    modal(`<div class="kicker">Einweisung ${i + 1}/${pages.length}</div><h1>${h}</h1><div class="result">${txt}</div>
      <div class="dots">${pages.map((_, k) => `<i class="${k === i ? "on" : ""}"></i>`).join("")}</div>
      <button class="next" id="nx">${i < pages.length - 1 ? "Next" : "Play"}</button>${i === 0 ? '<button class="next ghost" id="sk">Skip</button>' : ""}`, m => {
      m.querySelector("#nx").onclick = () => { if (i < pages.length - 1) { i++; draw(); } else { closeModal(); updateCoach(); } };
      const sk = m.querySelector("#sk"); if (sk) sk.onclick = () => { closeModal(); updateCoach(); };
    }, { lock: true });
  };
  draw();
}

function explainMeters() {
  if (S.civ) return modal(`<h1>The meters</h1><div class="result"><b class="cc">Conscience</b>: what you can live with. It decides how this year ends.
<b class="cg">Family</b>: Katrin and Jens. What you tell them, and when, moves it.</div><button class="next" id="nx">OK</button>`, m => m.querySelector("#nx").onclick = closeModal);
  modal(`<h1>The meters</h1><div class="result"><b class="cg">Favour</b>: how pleased Kessler is. At 0 you are dismissed.
<b class="cc">Conscience</b>: drops when you harm people. Decides your ending.
<b class="cd">Suspicion</b>: how suspect you yourself are. At 100 you are arrested.
<b class="cm">Manpower</b> (MP): what others do for you. You get your men back every morning; what you don't use is lost.
<b>Annual target</b>: the results and informers Kessler wants to see at the annual assessment. Promotion comes with experience.</div><button class="next" id="nx">OK</button>`, m => m.querySelector("#nx").onclick = closeModal);
}

// R5: HA XX beschermt de mol, maar ook een lokvogel. Het telefoontje zegt niet waarom.
function moleBlock(p) {
  if (!p.haxxSeen) { p.haxxSeen = true; addLog(p, "HA XX: hands off"); blockNote(S, p, turn().y); applyE({ xp: 10 }); save(); }
  sfx.bad && sfx.bad();
  modal(`<div class="callhd"><i class="led"></i><span>On the line</span><b>Hauptabteilung XX</b></div><h1>Hands off</h1><div class="result">The phone rings before you finish the form. ‘Leave ${esc(p.name)} alone, ${esc(rank().id)}. We have an interest. Don't ask what kind.’</div><button class="next" id="nx">Hang up</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); rerender(); }, { kind: "call" });
}
function susCount(p) { return Object.keys(p.known).filter(t => p.known[t].s === "zeker" && TRAITS[t] && (TRAITS[t].sev || 0) > 0).length; }
function personAdvice(p) {
  if (p.secretIM) return "Someone above you protects this person.";
  if (p.known.mol) return "IM „" + MOL_CODE + "“ of HA XX. Untouchable.";
  if (p.haxxSeen) return "HA XX has an interest. Untouchable.";
  if (p.status === "im") return p.known.dubbel ? "Double agent. Drop them." : p.lies ? "Has lied to you. Distrust the reports." : "Reports at every Treff. You can give an assignment.";
  if (!free(p)) return "Beyond your reach.";
  const levs = Object.keys(p.known).filter(t => TRAITS[t] && TRAITS[t].lev && p.known[t].s === "zeker");
  const unconf = Object.keys(p.known).filter(t => p.known[t].s === "IM").length;
  if (evidence(p)) return "<b>Enough evidence</b> to arrest.";
  if (levs.length && p.status === "vrij" && !p.family) return `<b>Leverage</b>: ${esc(trLabel(levs[0]).toLowerCase())}. Good time to recruit.`;
  if (unconf) return `${unconf} informer claim${unconf > 1 ? "s" : ""} unchecked. <b>Observe</b>.`;
  if (!Object.keys(p.known).length) return "Blank file. <b>Observe</b> first.";
  if (evScore(p) > 0) return `Evidence ${evScore(p)}/${EV_NEED}. Not enough yet.`;
  return "An ordinary citizen, so far.";
}


export { dbTab, akSub, fileSub, dbBadges, ownFileHTML, openDienstbuch, qCard, CAND, dienstbuch, DESK_L, questScene, deskItems, freeItems, HELP, helpKey, helpFor, guideTop, guideSections, dayPlan, nextPlan, fitSheet, coachStep, updateCoach, showIntro, explainMeters, moleBlock, susCount, personAdvice };
