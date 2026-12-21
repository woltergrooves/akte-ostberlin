// ===================== Spoor D · W6c · Kino =====================
// Een avond in het Colosseum (Schönhauser Allee, in de wijk) of het Kino International (Karl-Marx-Allee, vanaf Akte II, als uitstap).
// Verloop: programma van vanavond → met wie → de film (playFilm, met „Look at the audience“) → de foyer (gerucht, iemand die je kent,
// of een regel over de film) → uitslag. Geruchten: in 1961–62 de Grenzkinos, in Akte II en III *Spur der Steine* (1966 na een paar
// dagen van het doek, pas 23-11-1989 weer in het International), vanaf februari 1989 (bron dec. 1988) de vijf sovjetfilms na het Sputnik-verbod.
// In 1992 draait *Spur der Steine* in het International: wie het gerucht hoorde, krijgt de regel erbij.
// Lui in S.kino = { seen: {film: beurt}, rum: {akte: keuze}, n }, geen saveversie. Data: kinodata.js.
import { S, P, esc, save, turn } from "./state.js";
import { turnIndex } from "./data.js";
import { applyE, chips } from "./rules.js";
import { modal, closeModal, refresh, sheet, personView } from "./ui.js";
import { sfx } from "./audio.js";
import { playFilm } from "./leisure.js";
import { homeEra } from "./home.js";
import { awayNow } from "./clash.js";
import { COLL, collNow, rel } from "./apparat.js";
import { XP } from "./rpg.js";
import * as D from "./kinodata.js";

export const kino = () => { const k = S.kino = S.kino || {}; k.seen = k.seen || {}; k.rum = k.rum || {}; k.n = k.n || 0; return k; };
const civ = () => !!(S.civ || S.ch >= 4);
const ti = key => turnIndex(key);
const inT = (a, b) => S.t >= ti(a) && S.t <= ti(b);
export const VENUE = { col: "Kino Colosseum", intl: "Kino International" };
const SUB = { col: "Schönhauser Allee", intl: "Karl-Marx-Allee" };

// ---------- het programma ----------
export function programme(v) {
  const T = turn(), out = Object.entries(D.FILMS).filter(([, f]) => f.v.includes(v) && inT(f.from, f.to) && (!f.xmas || /-dec$/.test(T.key))).map(([id, f]) => ({ id, ...f }));
  const rank = f => f.xmas ? 0 : f.rerun ? 2 : 1;   // eerst Kerstmis, dan nieuw, dan reprise
  return out.sort((a, b) => rank(a) - rank(b)).slice(0, 3);
}
const times = (v, i) => (v === "intl" ? ["18.00", "20.30", "22.45"] : ["17.30", "20.00", "22.15"])[i] || "20.00";
const origin = f => f.o === "DEFA" ? "DEFA" : f.o === "USSR" ? "Soviet Union" : f.o === "ČSSR" ? "Czechoslovakia" : f.o === "BRD" ? (civ() ? "Germany" : "Federal Republic") : f.o === "Germany" ? "Germany" : f.o === "USA" ? "USA" : f.o;
const studio = f => f.o === "DEFA" ? "DEFA" : civ() ? origin(f) : "Progress Film-Verleih";
const titleQ = t => /^[a-z]/.test(t) ? t : `„${t}“`;

// voor de krant (BZ am Abend, *In the cinemas*): één regel per bioscoop
export function kinoListing() {
  const L = ["col", "intl"].filter(v => v === "col" || S.ch >= 2 || civ()).map(v => { const P = programme(v); return P.length ? `${VENUE[v].replace("Kino ", "")}: ${P.map(f => titleQ(f.t)).join(", ")}.` : ""; }).filter(Boolean);
  return L.join("\n");
}

// ---------- met wie ----------
function company(f) {
  const E = homeEra(), away = awayNow(), out = [{ k: "alone", t: D.WITH.alone.t, d: D.WITH.alone.d }];
  const fam = E === "m61" ? "your mother" : "Katrin";
  const k92 = S.tunnel && S.tunnel.e92 && S.tunnel.e92.katrin;
  if (!(civ() && k92 && k92 !== "forgave")) out.push({ k: "fam", t: `Take ${fam}`, d: away ? "Not at home tonight." : D.WITH.fam.d, off: away, who: fam });
  if ((E === "k83" && f.kids) || E === "k92") out.push({ k: "jens", t: "Take Jens", d: away ? "Not at home tonight." : D.WITH.jens.d, off: away, who: "Jens" });
  if (!civ()) { const c = collNow().find(id => id !== "doerre"); if (c) out.push({ k: "coll", t: `Go with ${COLL[c].n()}`, d: D.WITH.coll.d, coll: c, who: COLL[c].n() }); }
  return out;
}
function withLine(c, f) {
  if (c.k === "alone") return { r: D.WITH.alone.r, e: { ...D.WITH.alone.e } };
  if (c.k === "fam") return { e: { ...D.WITH.fam.e, c: 1 }, r: c.who === "your mother"
    ? "Your mother puts on her good coat for it. Halfway through she whispers who the actress reminds her of, and you both miss a scene."
    : civ() ? "Katrin sits next to you as if it were 1976. Afterwards she says the film was too long. She says it kindly, which is new."
    : f.west ? "Katrin holds your arm in the queue as if somebody might take you away. In the dark she laughs at all the right moments." : "In the dark she takes your hand. Afterwards you walk home the long way, along the Hochbahn, and you talk about the film and not about work." };
  if (c.k === "jens") return { e: { ...D.WITH.jens.e }, r: civ() ? "Jens is sixteen and pretends he came for the film, not for you. On the way home he tells you the whole story again, which you have just seen."
    : "Jens sits on the edge of his seat and does not touch his ice cream until it has melted. At home he acts out the whole film for Katrin." };
  const n = c.who; rel(c.coll, 1);
  return { e: { ...D.WITH.coll.e }, r: c.coll === "luedke" ? `${n} falls asleep in the second reel and wakes up for the end. He tells the whole office on Monday that it was a fine film.`
    : c.coll === "kleist" ? `${n} asks you afterwards what you thought of it. You notice that he waits to hear your answer before he says what he thought.`
    : `${n} takes notes in the dark, in a small book. You do not ask what he notes. On the way out he says that the film was ‘ideologically sound, on balance’.` };
}

// ---------- de foyer ----------
function rumour() {
  if (civ()) return null; const k = kino();
  const id = S.ch === 3 && S.t >= ti("1989-feb") ? "3b" : String(S.ch), R = D.RUMOURS[id];
  if (!R || !inT(R.from, R.to) || k.rum[id]) return null; return { id, ...R };
}
function foyer(v, f, H) {
  const R = rumour(); if (R && Math.random() < 0.7) return { k: "rum", R };
  const here = H && H.here ? H.here("kino") : []; if (!civ() && v === "col" && here.length) return { k: "who", p: here[0], here };
  return { k: "flat" };
}

// ---------- de avond ----------
// v = col | intl. o = { block: tekst of null (al uitgegaan / werkdag), pay(): de kosten (dagdeel of uitstap), H: map.SH }
export function kinoNight(v, o = {}) {
  const T = turn(), P = programme(v), K = kino(); sfx.paper();
  const poster = !civ() && T.key === "1989-nov4" && v === "intl" ? `\n\n${D.COMING_POSTER}` : "";
  const intro = v === "intl"
    ? (civ() ? "The big glass front on the Allee, the long foyer upstairs, the chandeliers. Some of the old staff are still here, and so is the carpet." : "The première cinema of the capital: a glass front on the Allee, a foyer upstairs with chandeliers, and a lounge nobody is allowed into. DEFA premieres are held here, with the party leaders in a reserved row.")
    : (civ() ? "The Colosseum under the Hochbahn. New owners, new seats, a popcorn machine, and American films with German voices." : "The big cinema on Schönhauser Allee, under the Hochbahn. The trains rattle during the quiet scenes, and nobody minds any more.");
  modal(`<div class="kicker">${esc(VENUE[v])} · ${esc(SUB[v])}</div><h1>Tonight</h1><div class="result">${esc(intro + poster)}</div>
    <div class="kprog">${P.map((f, i) => `<button class="ch kfilm" data-f="${f.id}" ${o.block ? "disabled" : ""}><b><span class="kt">${times(v, i)}</span> ${esc(titleQ(f.t))}</b><span>${esc(origin(f))}, ${f.yr}${f.rerun ? " · again, by popular demand" : ""}${f.west ? " · from the West" : ""}${K.seen[f.id] != null ? " · seen" : ""}</span><span class="kl">${esc(f.line)}</span></button>`).join("") || `<p class="note">Closed for repairs this week.</p>`}</div>
    ${o.block ? `<p class="note">${esc(o.block)}</p>` : ""}<button class="next ghost" id="bk">Walk on</button>`, m => {
    m.querySelector("#bk").onclick = closeModal;
    m.querySelectorAll("[data-f]").forEach(b => b.onclick = () => pickCompany(v, D.FILMS[b.dataset.f] && { id: b.dataset.f, ...D.FILMS[b.dataset.f] }, o));
  });
}
function pickCompany(v, f, o) {
  if (!f) return; sfx.click(); const C = company(f);
  modal(`<div class="kicker">${esc(VENUE[v])}</div><h1>${esc(titleQ(f.t))}</h1><div class="result">Two tickets or one? ${civ() ? "Seven marks fifty each." : f.west ? "The queue for this one goes round the corner, and the tickets are sold out by Wednesday." : "One mark fifty in the stalls, two marks in the circle."}</div>
    <div class="choices">${C.map((c, i) => `<button class="ch" data-c="${i}" ${c.off ? "disabled" : ""}><b>${esc(c.t)}</b><span>${esc(c.d)}</span></button>`).join("")}</div><button class="next ghost" id="bk">Not tonight</button>`, m => {
    m.querySelector("#bk").onclick = closeModal;
    m.querySelectorAll("[data-c]").forEach(b => b.onclick = () => watch(v, f, C[+b.dataset.c], o));
  }, { lock: true });
}
function watch(v, f, c, o) {
  if (o.pay) o.pay(); const K = kino(); K.n++; const again = K.seen[f.id] != null; K.seen[f.id] = S.t; save();
  const card = document.querySelector("#modalCard"); card.innerHTML = `<div class="kicker">${esc(VENUE[v])}</div><h1>${esc(titleQ(f.t))}</h1><div id="lgame"></div>`;
  let aud = null;
  const audience = !civ() && o.H && o.H.watch ? () => { aud = o.H.watch(o.H.here ? o.H.here("kino") : [], "kino"); sfx.paper(); } : null;
  playFilm(card.querySelector("#lgame"), [f.t, f.reel], { audience, color: !f.bw, studio: studio(f) }, () => after(v, f, c, o, aud, again));
}
function after(v, f, c, o, aud, again) {
  const w = withLine(c, f), e = { ...w.e }; let r = w.r;
  if (aud) { r += `\n\n${aud.r}`; Object.entries(aud.e || {}).forEach(([k, n]) => e[k] = (e[k] || 0) + n); }
  if (again) { r += "\n\nYou had seen it before. It was different this time, or you were."; delete e.fam; delete e.c; }
  if (f.spur && (kino().rum[2] || kino().rum[3])) r += "\n\nYou heard about this film in a cinema queue, years ago. You wrote the man down. Tonight you clap at the pond with everybody else.";
  const F = foyer(v, f, o.H);
  if (F.k === "rum") return rumourCard(v, f, F.R, r, e, aud);
  if (F.k === "who") { const p = F.p;
    return step(v, f, `${p.name} is in the foyer, buttoning a coat.`, [
      { t: "Nod and walk on", d: "It is only the cinema.", go: () => ({ r: `${r}\n\nYou nod. ${p.name} nods back, a second too late.`, e }) },
      { t: "Ask what they thought of it", d: "People talk after a film.", go: () => { const g = o.H.gossip(F.here, "kino", false); Object.entries(g.e || {}).forEach(([k, n]) => e[k] = (e[k] || 0) + n); return { r: `${r}\n\n${g.r}`, e, pid: g.pid }; } },
    ]);
  }
  finish(v, f, { r: `${r}\n\n${f.after}`, e, pid: aud && aud.pid });
}
function rumourCard(v, f, R, r, e) {
  return step(v, f, `On the way out you overhear ${R.who}, talking to nobody in particular:\n\n‘${R.say}’`, [
    { t: "Ask about it", d: "Favour +1, Conscience −1", go: () => { kino().rum[R.id] = "ask"; return { r: `${r}\n\n${R.ask}`, e: add(e, { g: 1, c: -1, xp: XP.talk }) }; } },
    { t: "Write it down later", d: "Favour +2, Conscience −2", go: () => { kino().rum[R.id] = "note"; return { r: `${r}\n\n${R.note}`, e: add(e, { g: 2, c: -2 }) }; } },
    { t: "Pretend you did not hear", d: "Conscience +1", go: () => { kino().rum[R.id] = "deny"; return { r: `${r}\n\n${R.deny}`, e: add(e, { c: 1 }) }; } },
  ]);
}
const add = (e, x) => { const o = { ...e }; Object.entries(x).forEach(([k, n]) => o[k] = (o[k] || 0) + n); return o; };
function step(v, f, text, ch) {
  modal(`<div class="kicker">${esc(VENUE[v])} · the foyer</div><h1>After the film</h1><div class="result">${esc(text)}</div><div class="choices">${ch.map((c, i) => `<button class="ch" data-c="${i}"><b>${esc(c.t)}</b><span>${esc(c.d)}</span></button>`).join("")}</div>`, m => {
    m.querySelectorAll("[data-c]").forEach(b => b.onclick = () => finish(v, f, ch[+b.dataset.c].go()));
  }, { lock: true });
}
function finish(v, f, x) {
  const e = { ...(x.e || {}) }; if (civ()) ["g", "bu", "d", "xp", "res"].forEach(k => delete e[k]);
  S.stats.leisure = (S.stats.leisure || 0) + 1; applyE(e); save(); refresh(); sfx.paper();
  modal(`<div class="kicker">${esc(VENUE[v])}</div><h1>${esc(titleQ(f.t))}</h1><div class="report">${esc(x.r)}</div>${chips(e)}<button class="next" id="nx">Home</button>${x.pid && P(x.pid) ? `<button class="next ghost" id="op">Open file ${esc(P(x.pid).name)}</button>` : ""}`, m => {
    m.querySelector("#nx").onclick = () => { closeModal(); refresh(); };
    const op = m.querySelector("#op"); if (op) op.onclick = () => { closeModal(); sheet(el => personView(el, P(x.pid))); };
  }, { lock: true });
}

// eindscherm: één regel (ending.js mag hem gebruiken; nu alleen voor de test en het archief)
export function kinoLines() { const k = S.kino; if (!k || !k.n) return []; return [`You went to the cinema ${k.n} time${k.n > 1 ? "s" : ""}.`]; }
export const _kino = { programme, company, rumour, foyer };
