// ===================== Spoor B · X5 Akte II · Fuchs handelt zelf (19 dec) =====================
// Besluit Sam: Fuchs heeft een eigen plan dat doorloopt, ook als jij niets doet; jij ziet sporen, nooit de zet zelf.
// Canon: in 1976–77 is Fuchs zeventien, FDJ-secretaris op de EOS „Carl von Ossietzky“, en wil hij naar het Ministerie.
// Je ontmoet hem pas in oktober 1977 (box77, de deur van Abteilung XII). Tot dan is hij voor jou alleen „R. F.“:
// de initialen onder brieven, een beleefde jongen met een FDJ-speld die vragen stelt.
// Per zet: in maand `prep` verschijnt een spoor (in de post, met „R. F.“); lees je het, dan komt er een dagplan-regel
// *Something is not right* met drie of vier keuzes. In maand `at` gaat de zet door (tekst in `run`), met of zonder jou.
// Staat (lui, geen saveversie): S.fx = { did: { id: keuze }, ran: { id: 1 }, tr: { id: inbox-id } }.
import { S, esc, turn, inbox, svc, save } from "./state.js";
import { TURNS, turnIndex } from "./data.js";
import { clockOn, today, spendHalf } from "./clock.js";
import { applyE, chips } from "./rules.js";
import { modal, closeModal, closeSheet, refresh } from "./ui.js";
import { sfx } from "./audio.js";

export const fx = () => (S.fx = S.fx || { did: {}, ran: {}, tr: {} });

import { FPLAN, seenTrS } from "./fuchsplan.js";
export { FPLAN };
const ti = k => turnIndex(k);
const plan = () => FPLAN[S.ch] || [];

// ---------- maandtik (turn.js startTurn): sporen leggen en zetten uitvoeren ----------
export function fxMonth() {
  if (!S || S.civ || !FPLAN[S.ch]) return;
  const f = fx();
  plan().forEach(m => {
    if (S.t >= ti(m.prep) && !f.tr[m.id] && S.t < ti(m.at)) { inbox("info", m.tr.t, m.tr.x); f.tr[m.id] = S.inbox[0].id; }
    if (S.t >= ti(m.at) && !f.ran[m.id]) { f.ran[m.id] = 1; if (!f.did[m.id]) { inbox("info", m.run.t, m.run.x); applyE(m.run.e || {}); svc("report", `${m.run.t}: ${m.run.x.split(".")[0]}.`); } }
  });
  save();
}
// spoor gelezen? (het bericht staat in de post en is gelezen)
const seenTr = m => seenTrS(S, m);
export function fxOpen() { return plan().find(m => fx().tr[m.id] && seenTr(m) && !fx().did[m.id] && !fx().ran[m.id]) || null; }

// ---------- dagplan-regel (dienstbuch.js, ochtend) ----------
export function fxRow() {
  if (!S || S.civ || !clockOn()) return null;
  const dy = today(); if (!dy || dy.free || S.day.i < 1) return null;
  const m = fxOpen(); if (!m) return null;
  return { t: m.row.t, s: m.row.s, go: () => { closeSheet(); fxCard(m); } };
}
export function fxCard(m) {
  sfx.paper(); const half = S.day && S.day.half;
  modal(`<div class="kicker">${esc(turn().label)} · ${esc(m.who || "R. F.")}</div><h1>${esc(m.tr.t)}</h1><div class="report">${esc(m.card)}</div>
    <div class="choices">${m.opts.map((o, i) => `<button class="ch" data-i="${i}"><b>${esc(o.t)}</b><span>${esc(o.d)}${o.half ? (half ? " The rest of this part of the day." : "") : ""}</span></button>`).join("")}</div>`, el => {
    el.querySelectorAll("[data-i]").forEach(b => b.onclick = () => {
      const o = m.opts[+b.dataset.i], f = fx(); f.did[m.id] = o.k; if (o.half) spendHalf();
      applyE(o.e || {}); svc("report", `${m.who || "R. F."}: ${o.t.toLowerCase()}.`); save(); refresh();
      modal(`<div class="kicker">${esc(m.who || "R. F.")}</div><h1>${esc(o.t)}</h1><div class="result">${esc(o.r)}</div>${chips(o.e || {})}<button class="next" id="nx">OK</button>`, mm => mm.querySelector("#nx").onclick = () => { closeModal(); refresh(); }, { lock: true });
    });
  }, { lock: true });
}

export { fxKnew, fxInterview } from "./fuchsplan.js";
import { fxLinesS } from "./fuchsplan.js";
export const fxLines = n => fxLinesS(S, n);
