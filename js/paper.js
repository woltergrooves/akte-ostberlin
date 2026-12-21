// ===================== Spoor D · W6b · de krant =====================
// Kantoor: Neues Deutschland en de Berliner Zeitung op je bureau (vervangt de oude newspaperTap, interior.js).
// Thuis: Berliner Zeitung 's ochtends, BZ am Abend 's avonds (de opgevouwen krant op de bank, s_paper).
// Pagina 1 = het nieuws van de maand zoals de Partij het wil; pagina 6 = jouw werk van deze maand (S.wk) als
// „waakzaamheid van de bevolking“, of juist niet (Zersetzung, microfoons). Daarnaast: wat er níet in staat, maar
// alleen als je deze maand naar de andere kant hebt geluisterd (frei.radio.m, media.leak).
// Een stukje van pagina 6 kun je uitknippen (S.paper.cuts); in 1992 liggen ze in een koektrommel, naast Bild en
// de Berliner Zeitung met de dossiers. Lui in S.paper, geen saveversie.
import { kinoListing } from "./kino.js";   // spoor D · W6c
import { S, P, Bd, esc, save, turn } from "./state.js";
import { applyE, chips } from "./rules.js";
import { modal, closeModal, refresh } from "./ui.js";
import { HOL_T } from "./turn.js";
import { HOLIDAYS, NEWS_SRC, monthOf } from "./data.js";
import { frei } from "./frei.js";
import { homeEra } from "./home.js";
import { when, listing, media } from "./media.js";
import { sfx } from "./audio.js";
import * as D from "./paperdata.js";

export const paper = () => { const p = S.paper = S.paper || {}; p.cuts = p.cuts || []; return p; };
const era = () => (S.civ || S.ch >= 4) ? 4 : (S.ch || 1);
const E3 = () => Math.min(era(), 3);
const pickR = (L, salt = 0) => { if (!L || !L.length) return ""; const s = [...(when().d + salt)].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, (S.seed || 7)); return L[s % L.length]; };
const pickN = (L, n, salt = 0) => { const out = [], c = [...(L || [])]; let s = [...(when().d + salt)].reduce((a, ch) => a * 31 + ch.charCodeAt(0) >>> 0, (S.seed || 7)); while (c.length && out.length < n) { s = (s * 1103515245 + 12345) >>> 0; out.push(c.splice(s % c.length, 1)[0]); } return out; };
const fill = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] || "");
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;

// ---------- jouw werk deze maand ----------
function whoOf(p) {
  if (!p) return "a resident";
  const job = String(p.job || "worker").split(" — ")[0].toLowerCase(), [first, ...rest] = String(p.name || "").split(" ");
  const ini = rest.length ? `${first} ${rest[rest.length - 1][0]}.` : first || "";
  return `${/^[aeiou]/.test(job) ? "an" : "a"} ${job}${ini ? ", " + ini : ""}${p.age ? " (" + p.age + ")" : ""}`;
}
const streetOf = p => { const b = p && Bd(p.home); return b ? b.name.replace(/ \d+$/, "").replace("Plattenbau ", "") : "a street in Prenzlauer Berg"; };
const caseOf = s => String(s || "").replace(/^(an?|the) /i, "").toLowerCase();
export function yourDeed() {
  const w = S.wk || {};
  if (w.arrest && w.arrest.length) { const p = P(w.arrest[0]); return { k: "arrest", t: fill(D.P6.arrest[E3()], { who: whoOf(p), street: streetOf(p) }) }; }
  if (w.wrong && w.wrong.length) return { k: "wrong", t: fill(D.P6.wrong, { case: caseOf(w.wrong[0]) }), you: "You know it was not him. The paper does not, and now it never will." };
  if (w.solved && w.solved.length) return { k: "solved", t: fill(D.P6.solved, { case: caseOf(w.solved[0]) }) };
  return null;
}
function notIn(deed) {
  const f = frei(), T = turn(), heard = f.radio && f.radio.m === S.t, leak = (media().leak || {})[T.key];
  const w = S.wk || {}, lines = [];
  if (w.zers && w.zers.length) lines.push(D.NOT_IN.zers);
  else if (w.bug && w.bug.length) lines.push(D.NOT_IN.bug);
  if (!heard && !leak) { lines.push(D.NOT_IN.none); return lines; }
  (T.news || []).filter(n => n[0] === "RIAS" || n[0] === "ARD" || n[0] === "TV").slice(0, 2).forEach(n => lines.push(`${NEWS_SRC[n[0]] || n[0]} said: ${n[1]}`));
  if (leak && deed) lines.push("The station over there had your operation before this paper had its version. Theirs had no vigilant residents in it.");
  if (lines.length === (w.zers || w.bug ? 1 : 0)) lines.push("The other side talked about the weather and the football. For once, the two halves of the city agree on what happened.");
  return lines;
}

// ---------- een krant opbouwen ----------
const ndFront = () => { const T = turn(), nd = (T.news || []).find(n => n[0] === "ND" || n[0] === "AK"); const sp = D.ND_MONTH[T.key], dd = +String(when().d).split("-")[2] || 99; return (sp && dd >= sp[0] ? sp[1] : null) || (nd ? nd[1] : pickR(D.ND_FRONT[E3()], 1)); };
function tonight() {   // tv-strookje in de avondkrant, uit de gids van W6a (alleen Oost vóór 1992)
  if (!S.day) return "";
  const was = S.day.part; S.day.part = "evening";
  let L = []; try { L = listing(true).filter(r => !r.west && r.p.at && !/^day:|^gen:|^end:/.test(r.p.id)); } catch (e) { L = []; }
  S.day.part = was;
  return L.slice(0, 4).map(r => `${r.p.at} ${r.name}: ${r.p.t}`).join(" · ");
}
function build(id, where) {
  const e = era(), T = turn(), deed = e < 4 ? yourDeed() : null, out = { id, blocks: [] };
  const B = (k, h, t, cls) => out.blocks.push({ k, h, t, cls });
  if (e === 4) {
    const L = D.DOSS[id] || D.DOSS.bz, news = (T.news || [])[0];
    B("front", id === "bild" ? "" : "Page one", id === "bild" ? pickR(L, 2) : (news ? news[1] : pickR(L)), id === "bild" ? "bild" : "");
    pickN(L, 2, 3).forEach(t => B("item", id === "bild" ? "" : "The files", t, id === "bild" ? "bild" : ""));
    if (id === "kur") B("ads", "Small ads", pickN(D.ADS[4], 2, 5).join("\n"));
    B("own", "", D.OWN92[id] || D.OWN92.bz, "own");
    return out;
  }
  if (id === "nd") {
    B("front", "Page one", ndFront());
    pickN(D.ND_FRONT[E3()], 2, 7).filter(t => t !== ndFront()).slice(0, 1).forEach(t => B("item", "", t));
    B("item", "Inside", pickR(D.INSIDE[E3()], 4));
  } else {
    const ev = id === "bza";
    B("front", ev ? "This evening" : "Page one", ev ? pickR(D.INSIDE[E3()], 9) : ndFront());
    B("item", "", pickR(D.INSIDE[E3()], ev ? 2 : 6));
    if (ev) { B("ads", "Small ads", pickN(D.ADS[E3()], 2, 5).join("\n")); const tv = tonight(); if (tv) B("tv", "Television tonight", tv); const kn = kinoListing(); if (kn) B("tv", "In the cinemas", kn); }
  }
  B("p6", "Page 6 · From the capital", deed ? deed.t : pickR(D.P6.none[E3()], id.length), deed ? "mine" : "");
  if (deed && deed.you) B("you", "", deed.you, "own");
  out.deed = deed;
  out.not = notIn(deed);
  return out;
}

// ---------- tonen ----------
function render(pp, name, sub) {
  const bl = pp.blocks.map(b => `<div class="pp-${b.k}${b.cls ? " " + b.cls : ""}">${b.h ? `<b class="pp-h">${esc(b.h)}</b>` : ""}<p>${esc(b.t).replace(/\n/g, "<br>")}</p></div>`).join("");
  const not = pp.not && pp.not.length ? `<div class="pp-not"><b class="pp-h">Not in the paper</b>${pp.not.map(t => `<p>${esc(t)}</p>`).join("")}</div>` : "";
  return `<div class="paper${pp.id === "bild" ? " bild" : ""}"><div class="pp-mast"><span>${esc(name)}</span><small>${esc(sub)} · ${esc(when().label)}</small></div>${bl}</div>${not}`;
}
const LIST = where => (D.PAPERS[where] || {})[era()] || [];
export function readPaper(where, pick) {
  if (where === "office" && era() === 4) where = "home";
  const L = LIST(where); if (!L.length) return false;
  const w = when(), evening = w.part === "evening" || w.part === "night";
  const def = pick || (where === "home" && era() < 4 ? (evening ? "bza" : "bz") : L[0][0]);
  const cur = L.find(x => x[0] === def) || L[0], pp = build(cur[0], where), p = paper();
  sfx.paper();
  const T = turn(), hol = era() < 4 && (HOL_T[T.key] || HOLIDAYS[monthOf(T)]);
  const tabs = L.length > 1 ? `<div class="pp-tabs">${L.map(x => `<button class="pp-tab${x[0] === cur[0] ? " on" : ""}" data-pp="${x[0]}">${esc(x[1])}</button>`).join("")}</div>` : "";
  const canCut = pp.deed && p.cutT !== S.t && era() < 4;
  const tin = era() === 4 && p.cuts.length && !p.tin ? `<button class="ch" id="ppTin"><b>The biscuit tin</b><span>${p.cuts.length} clipping${p.cuts.length > 1 ? "s" : ""} from page six, kept on top of the wardrobe.</span></button>` : "";
  const kicker = where === "office" ? "On your desk" : era() === 4 ? "At home" : evening ? "At home · the evening paper" : "At home · the morning paper";
  modal(`<div class="kicker">${esc(kicker)}</div><h1>${esc(cur[1])}</h1>${tabs}${render(pp, cur[1], cur[2])}${hol ? `<div class="holi"><b>Calendar</b> ${esc(hol)}</div>` : ""}
    <div class="choices">${canCut ? `<button class="ch" id="ppCut"><b>Cut out page six</b><span>Your work, as the paper tells it. Nobody needs to know you kept it.</span></button>` : ""}${tin}</div>
    <button class="next" id="nx">Fold it up</button>${where === "office" ? `<button class="next ghost" id="hb">Handbook: what happened, what was allowed</button>` : ""}`,
    m => {
      m.querySelector("#nx").onclick = closeModal;
      m.querySelectorAll("[data-pp]").forEach(b => b.onclick = () => readPaper(where, b.dataset.pp));
      const hb = m.querySelector("#hb"); if (hb) hb.onclick = () => import("./interior.js").then(I => I.handbook("kroniek", () => readPaper(where)));
      const c = m.querySelector("#ppCut"); if (c) c.onclick = () => { p.cutT = S.t; p.cuts.push({ y: T.y, key: T.key, k: pp.deed.k, t: pp.deed.t }); save(); sfx.paper();
        modal(`<h1>Cut out</h1><div class="result">You cut along the column with the scissors from the drawer and fold it twice. ${where === "office" ? "It goes into your inside pocket, then into the tin at home." : "It goes into the biscuit tin on top of the wardrobe."}\n\nThe hole in the page is the shape of something you did.</div><button class="next" id="nx">OK</button>`, mm => mm.querySelector("#nx").onclick = closeModal); };
      const t = m.querySelector("#ppTin"); if (t) t.onclick = () => tinCard();
    });
  return true;
}

// ---------- 1992: de koektrommel ----------
function tinCard() {
  const p = paper(), c = p.cuts, first = c[0], years = [...new Set(c.map(x => x.y))].join(", ");
  const txt = `${c.length} clipping${c.length > 1 ? "s" : ""}, folded twice, from ${years}. The first one begins: ‘${first.t.slice(0, 90)}…’\n\nToday the same newspaper prints the other version, with the names in it. ${homeEra() === "k92" ? "Katrin has never opened the tin. She knows it is there." : "Nobody else has opened the tin."}`;
  modal(`<div class="kicker">1992 · on top of the wardrobe</div><h1>The biscuit tin</h1><div class="result">${esc(txt)}</div><div class="choices">
    <button class="ch" data-t="show"><b>Show them to Katrin</b><span>All of them, at the kitchen table.</span></button>
    <button class="ch" data-t="burn"><b>Burn them in the stove</b><span>Nobody asked for them. Nobody will.</span></button>
    <button class="ch" data-t="keep"><b>Put the lid back on</b><span>Not today.</span></button></div>`,
    m => m.querySelectorAll("[data-t]").forEach(b => b.onclick = () => {
      const k = b.dataset.t, e = k === "show" ? { fam: -2, c: 3 } : k === "burn" ? { c: -2 } : {};
      if (k !== "keep") p.tin = k; if (Object.keys(e).length) applyE(e); save(); refresh();
      const r = { show: "Katrin reads them one by one and puts each one face down. At the last one she asks how many there were that you did not cut out. You tell her the truth, which is that you don't know.",
        burn: "They burn quickly, as newsprint does. The stove smells of it for an evening, and Jens asks whether something has gone wrong with the chimney.",
        keep: "You put the tin back on top of the wardrobe, behind the suitcase, where it has always been." }[k];
      modal(`<h1>The biscuit tin</h1><div class="result">${esc(r)}</div>${Object.keys(e).length ? chips(e) : ""}<button class="next" id="nx">OK</button>`, mm => mm.querySelector("#nx").onclick = closeModal);
    }), { lock: true });
}
export function paperLines() {   // eindscherm/tussenstuk: hoeveel je bewaarde
  const p = S.paper; if (!p || !p.cuts || !p.cuts.length) return [];
  return [p.tin === "show" ? `You showed Katrin the ${p.cuts.length} clippings you kept from page six.` : p.tin === "burn" ? "You burned the clippings from page six in the stove in 1992." : `You kept ${p.cuts.length} clipping${p.cuts.length > 1 ? "s" : ""} from page six, in a biscuit tin on the wardrobe.`];
}
export const _paper = { build, yourDeed, notIn, tonight };
