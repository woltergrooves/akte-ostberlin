// ===================== REGELS: onderzoeken, gebeurtenissen, acties, maand afsluiten =====================
import { chalReview } from "./heat.js";   // L6
import { imPlan, styleDraw } from "./stijl.js";   // L4
import { withFaces } from "./faces.js";
import { remember } from "./geheugen.js";
import { TALKSO } from "./talksO.js";
import { resolveContra, chainStart, takeJar, dogTest } from "./onderzoek.js";
import { INCIDENTS, TRAITS, TURNS, TYPEWRITERS, WORKPLACES, chapterStart, nextT } from "./data.js";
import { CONDITIONAL, ROLE_SCENES, ROLE_TWIST, STORY } from "./events.js";
import { molNote, molSub } from "./mole.js";
import { LEAK_EVENT } from "./satire.js";
import { sfx } from "./audio.js";
import { playMinigame } from "./minigames.js";
import { LIFE_EVENTS, SECRET_LINE, goalText } from "./life.js";
import { XP } from "./rpg.js";
import { KID, QEV, QUESTS, kidOf } from "./quest.js";
import { personAdvice } from "./dienstbuch.js";
import { finish } from "./ending.js";
import { auftragOpen, mainPending, monthReport, qRunAuto, questOnChoice } from "./qengine.js";
import { $, A, Bd, imCap, P, Pron, R, S, STATUS_L, ZERS, addLog, bugCap, churchy, clamp, conf, deed, discoverLinks, esc, evCtx, free, gainXP, imCount, inbox, kompromat, makeIM, medal, mpNote, obj, ownNote, pool, pron, rand, rank, rep, rollUp, save, setEvCtx, showPromo, sk, svc, trLabel, turn, twOf, world } from "./state.js";
import { interlude, mgUI, startTurn } from "./turn.js";
import { talk } from "./talk.js";
import { clockOn, notDue } from "./clock.js";
import { orderRaid, runRaids } from "./raid.js";
import { mauerFilm } from "./film89.js";
import { listDesk } from "./list89.js";
import { warnCheck } from "./frei.js";
import { kesslerCovers, lvOf, planUp, stepOf } from "./balance.js";
import { shredDesk } from "./shredder.js";
import { sceneFor, stage } from "./scene.js";
import { TALKS as T0 } from "./talks.js";
import { TALKS1 } from "./talks1.js";
import { TALKS2 } from "./talks2.js";
import { TALKS3 } from "./talks3.js";
import { TALKS92 } from "./talks92.js";
import { TALKSS1 } from "./talksS1.js";
import { TALKSS2 } from "./talksS2.js";
import { TALKSS3 } from "./talksS3.js";
import { TALKSW } from "./talksW.js";
import { TALKSK } from "./kuriosa.js";
import { beurtReview } from "./apparat.js";
import { TALKSX5 } from "./talksX5.js";
import { TALKSW4 } from "./talksW4.js";
import { diszHold, pke89 } from "./posten.js";
import { dueFrom, levenCard, levenDraw, levenSeen, nbArrest, preferNew } from "./leven.js";
const TALKS = { ...T0, ...TALKS1, ...TALKS2, ...TALKS3, ...TALKS92, ...TALKSS1, ...TALKSS2, ...TALKSS3, ...TALKSW, ...TALKSO, ...TALKSX5, ...TALKSW4, ...TALKSK };
import { closeModal, flash, modal, refresh, rerender, setMode, toast } from "./ui.js";

// ---------- onderzoeken (puzzels) ----------
function maybeCase() {
  if (S.case || S.t < 2 || turn().late) return;
  if (R() < 0.5) newCase();
}
function matchesShown(p, c) {
  return (!c.shown.includes("place") || p.home === c.home) && (!c.shown.includes("paper") || p.work === c.work);
}
function newCase() {
  let prev = S.wrongs.find(w => !w.revealed && P(w.culprit) && P(w.culprit).status === "vrij");
  let culprit = prev && R() < 0.75 ? P(prev.culprit) : null;
  if (culprit) prev.revealed = true; else prev = null;
  if (!culprit) { const w = S.people.find(p => p.role === "writer" && p.status === "vrij"); culprit = w && R() < 0.6 ? w : rand(S.people.filter(p => p.status === "vrij" && p.dis >= 30 && p.work && !p.family && !p.secretIM && p.role !== "mole")); }
  if (!culprit) return;
  let tw = twOf(culprit); if (!tw) { tw = rand(TYPEWRITERS).id; culprit.traits.push(tw); culprit.twChecked = false; }
  const r = R(); let shown = r < 0.4 ? ["tw", "paper"] : r < 0.85 ? ["tw", "place"] : ["paper", "place"];
  const tmpls = INCIDENTS.map((x, i) => i).filter(i => (INCIDENTS[i].from || 0) <= turn().y && (INCIDENTS[i].to || 9999) >= turn().y); if (!tmpls.length) return;
  const c = { n: ++S.caseN, tmpl: rand(tmpls), culprit: culprit.id, tw, work: culprit.work, home: culprit.home, shown, turns: 2, geur: {} };
  if (shown.length === 2 && !shown.includes("tw") && S.people.filter(p => p !== culprit && matchesShown(p, c)).length) c.shown = shown = ["tw", "place"];
  // verwarring weghalen: anderen die op alle zichtbare aanwijzingen passen krijgen een andere typemachine
  S.people.forEach(p => { if (p === culprit || !matchesShown(p, c)) return; const ptw = twOf(p); if (ptw === tw && (!p.known[ptw] || p.known[ptw].s !== "zeker")) { p.traits = p.traits.filter(t => t !== ptw); p.traits.push(rand(TYPEWRITERS.filter(x => x.id !== tw)).id); delete p.known[ptw]; p.twChecked = false; } });
  // misleiding: iemand die níet past heeft dezelfde machine
  const decoy = rand(S.people.filter(p => p !== culprit && free(p) && !twOf(p) && !matchesShown(p, c)));
  if (decoy && R() < 0.6) { decoy.traits.push(tw); decoy.twChecked = false; }
  S.case = c;
  let note = "";
  if (prev) { const inn = P(prev.innocent); note = `\n\nTypeface analysis: the same typewriter as in the case of ${prev.month}. But back then ${inn.name} was named as the culprit. So it wasn't ${obj(inn)} after all.`; S.geweten = clamp(S.geweten - 8); prev.note = true; }
  c.note = note;
  inbox("case", `Case: ${INCIDENTS[c.tmpl].t}`, INCIDENTS[c.tmpl].d + note);
}
function clueText(c, k) {
  if (k === "tw") return `Typeface analysis: ${TRAITS[c.tw].l.toLowerCase()}.`;
  if (k === "paper") return `Paper: ${WORKPLACES[c.work].paper}.`;
  if (k === "place") return `Distributed in the stairwell of ${Bd(c.home).name}; the culprit probably lives there.`;
}

// ---------- gebeurtenissen ----------
function ev(q) { return q.src === "quest" ? QEV[q.key] : q.src === "life" ? LIFE_EVENTS[q.id] : q.src === "sat" ? LEAK_EVENT : q.src === "story" ? STORY[q.key][q.idx] : levenCard(q.id) || CONDITIONAL.find(c => c.id === q.id); }
// Q9 · vrije modus: de geschiedenis blijft op de kalender, de scènes die bij de hoofdlijn horen (nummer 9, Thomas en de tunnel) niet
const MAIN_SCENES = new Set(["thomas61", "kessler62", "rummelsburg", "diploma62", "fuchs77"]);
const sceneOn = e => !(S.free && MAIN_SCENES.has(e.id)) && !(S.seen5 || []).includes(e.id) && (!e.cond || e.cond(S));
function queueEvents() {
  const T = turn();
  [T.key, T.key + "b"].forEach(key => (STORY[key] || []).forEach((e, idx) => { if (sceneOn(e)) { const q = { src: "story", key, idx }; if (e.dyn) q.ctx = e.dyn(S, A); S.queue.push(q); } }));
  if (S.t === chapterStart(T.ch) || T.late) return;
  const lv = levenDraw() || styleDraw(); if (lv) return void S.queue.push({ src: "cond", id: lv });   // L1: het kaartje dat dit leven voor deze maand trok
  const list = CONDITIONAL.filter(c => (c.ch || [3]).includes(T.ch) && (!S.fired[c.id] || c.repeat) && c.cond(S, S.t) && (!c.chance || R() < c.chance));
  const c = rand(preferNew(list));
  if (c) { S.fired[c.id] = true; levenSeen(c.id); const q = { src: "cond", id: c.id }; if (c.dyn) { q.ctx = c.dyn(S, A); const p = P(q.ctx.pid); if (p) q.ctx.Z = Pron(p); } S.queue.push(q); }
}
// Q9: een stap weegt minder naarmate een meter dichter bij zijn uiterste staat (balance.js). REAL onthoudt wat er echt veranderde,
// zodat de chips onder een resultaat hetzelfde zeggen als de balk bovenaan.
const REAL = new WeakMap();
function applyE(e) {
  if (!e) return;
  const was = { g: S.gunst, c: S.geweten, d: S.dossier, fam: S.gezin, fu: S.fuchs, bu: S.rep.buurt, ki: S.rep.kerk };
  S.gunst = clamp(S.gunst + stepOf(S, "gunst", e.g || 0)); S.geweten = clamp(S.geweten + stepOf(S, "geweten", e.c || 0)); S.onrust = clamp(S.onrust + (e.o || 0));
  if ((e.d || 0) >= 3) ownNote(evCtx || "a note from Kader about your conduct"); 
  const dd = (e.d || 0) > 0 ? Math.round(e.d * (1 - sk("geh") * 0.1)) : (e.d || 0);
  S.dossier = clamp(S.dossier + stepOf(S, "dossier", dd)); S.gezin = clamp(S.gezin + stepOf(S, "gezin", e.fam || 0)); S.fuchs = clamp(S.fuchs + (e.fu || 0));
  if (e.res) { S.res += e.res; S.resTotal += e.res; }
  if (e.mk) { if (e.mk > 0) S.mk += e.mk; else { const now = Math.min(S.mk || 0, -e.mk); S.mk -= now; mpNote(now); S.mkNext -= -e.mk - now; } }   // manpower: meteen, wat er niet meer is gaat van volgende maand af
  if (e.xp) gainXP(e.xp);
  if (e.bu) rep("buurt", e.bu); if (e.ki) rep("kerk", e.ki);
  const now = { g: S.gunst, c: S.geweten, d: S.dossier, fam: S.gezin, fu: S.fuchs, bu: S.rep.buurt, ki: S.rep.kerk }, r = { ...e };
  for (const k in now) if (e[k]) r[k] = now[k] - was[k];
  REAL.set(e, r);
}
function chips(e) {
  if (!e) return "";
  e = REAL.get(e) || e;
  const o = []; const f = (k, l, goodUp) => { if (e[k]) { const up = e[k] > 0; o.push(`<span class="chip ${up === goodUp ? "up" : "down"}">${l} ${up ? "+" : ""}${e[k]}</span>`); } };
  f("g", "Favour", true); f("c", "Conscience", true); f("d", "Suspicion", false); f("fam", "Family", true); f("res", "Result", true); f("mk", "Manpower", true); f("bu", "District", true); f("ki", "Church", true); f("xp", "XP", true);
  if (e.fu) o.push(`<span class="chip ${e.fu > 0 ? "down" : "up"}">Rivalry Fuchs ${e.fu > 0 ? "+" : ""}${e.fu}</span>`);
  return o.length ? `<div class="chips">${o.join("")}</div>` : "";
}
const watcher = () => S && S.people.find(p => p.role === "watcher");
// R1: {W} = „Herr Pohl“ / „Frau Krause“, {Wn} volledige naam, {Wdesc} leeftijd + beroep, {Wh}/{Wo} hij/hem
function fillW(s) {
  s = String(s); if (!s.includes("{W")) return s; const w = watcher(); if (!w) return s;
  const f = w.sex === "f";
  return s.replace(/\{Wn\}/g, w.name).replace(/\{Wdesc\}/g, `${w.age}, ${w.job.split(" — ")[0]}`).replace(/\{Wh\}/g, f ? "She" : "He").replace(/\{Wo\}/g, f ? "her" : "him").replace(/\{W\}/g, `${f ? "Frau" : "Herr"} ${w.ln}`);
}
const sub = (s, ctx) => fillW(secLine((ctx ? String(s).replace(/\{Z\}/g, ctx.Z || "He").replace(/\{N\}/g, ctx.N || "").replace(/\{X\}/g, ctx.X || "Someone").replace(/\{Y\}/g, ctx.Y || "") : String(s)).replace(/\{R\}/g, S ? rank().id : "Leutnant")));
// R2: {sec:brandt} = één écht geheim van die persoon, als IM-zin
function secLine(s) { return String(s).replace(/\{sec:(\w+)\}/g, (m, id) => { const p = P(id); const t = p && (p.traits.find(t => SECRET_LINE[t] && (TRAITS[t].dis || 0) > 0) || p.traits.find(t => SECRET_LINE[t])); return t ? SECRET_LINE[t] : "Keeps his head down otherwise."; }); }
// R1: scène + rol-twist van de hoofdpersoon samenvoegen
function evView(e, q) {
  const ctx = q.ctx;
  let text = ctx && ctx.text ? ctx.text : e.alt && e.alt.if(S) ? e.alt.text : e.variants ? e.variants[(S.seed || 0) % e.variants.length] : e.text;
  // R4b (wens Sam): het kaartje toont het begin van dezelfde tekst als ‘Full text’, nooit een andere samenvatting.
  // Rapporten (dossier) tonen altijd de hele tekst.
  let short = null, choices = e.choices.filter(c => !c.cond || c.cond(S));
  const p = q.src === "story" && e.person && P(e.person);
  if (p && p.role && free(p) && !(p.role === "mole" && p.known.mol)) {
    const g = ROLE_TWIST[p.role], sc = ROLE_SCENES[e.id] && ROLE_SCENES[e.id][p.role];
    const tw = g || sc ? { ...(g ? g(p) : {}), ...(sc ? sc(p) : {}) } : null;
    if (tw) {
      if (!short) short = sub(brief(text), ctx);
      if (tw.add) { text += "\n\n" + tw.add; short += "\n\n" + brief(tw.add, 1); }
      if (tw.choices) choices = [...choices, ...tw.choices];
    }
  }
  // R4: verwijzing naar wat je in een eerder hoofdstuk deed. F5: sporen van een geheime huiszoeking (S.tunnel.traces) → iemand merkt het
  const tr = e.trace && ((S.tunnel || {}).traces || {})[e.trace.find];
  const more = [e.more ? e.more(S) : "", tr ? e.trace.more : ""].filter(Boolean).join("\n\n");
  if (tr) choices = choices.map(c => { const m = { ...(c.e || {}) }; for (const k in e.trace.e) m[k] = (m[k] || 0) + e.trace.e[k]; return { ...c, e: m }; });
  if (more) { text += "\n\n" + more; if (short) short += "\n\n" + more; }
  text = sub(text, ctx);
  if (e.via === "dossier" || q.src === "sat" || text.length <= 320) short = text;
  return { text, short: short ? sub(short, ctx) : sub(brief(text, 3), ctx) + (more ? "\n\n" + sub(more, ctx) : ""), choices };
}

// fase 5g: korte kaartjes in plaats van een webpagina. Max. twee zinnen, de rest achter "Full text".
function brief(t, n = 2) {
  const para = String(t || "").trim().split(/\n\s*\n/)[0].trim();
  const parts = para.match(/[^.!?…]+(?:[.!?…]+[’”“'"]?|$)\s*/g) || [para];
  let out = "";
  for (let i = 0; i < parts.length && i < n; i++) { out += parts[i]; if (out.length > 240) break; }
  out = out.trim();
  if ((out.match(/‘/g) || []).length > (out.match(/’/g) || []).length) out += "’";
  return out;
}
const KIND = { telefoon: ["call", "On the line"], dossier: ["slip", "Report"], gezin: ["note", "At home"] };
function cardHead(e, q) {
  const [k, lbl] = q.src === "sat" ? ["slip", "Clipping"] : KIND[e.via] || ["slip", "Report"];
  const who = (e.who || e.src || "").split(" — ")[0];
  return { k, html: `<div class="callhd"><i class="led"></i><span>${lbl}</span>${who ? `<b>${esc(who)}</b>` : ""}</div>` };
}
function openEvent(q) {
  if (!q || !S.queue.includes(q)) { rerender(); return; }   // al afgehandeld
  const e = ev(q);
  if (e && e.dyn && !q.ctx) q.ctx = e.dyn(S, A);   // B5a: ctx ook als het kaartje rechtstreeks opent
  const { text, short, choices } = evView(e, q);
  // D1: een gesprek in plaats van het kaartje; het eind kiest de keuze (key), de opties onderweg tellen bij de gevolgen op
  // B2: {N} (het kind), {D} (de dode), {R} (rang) voor gesprekken vanaf Akte II
  if (e.talk && TALKS[e.talk] && S.ch > 1) { const k = KID[kidOf(S)]; q.ctx = { N: k && k.N, D: (S.tunnel || {}).dead, R: rank().id, L: listNames(S), ...(q.ctx || {}) }; }
  // B1c: eerst naar de plek van het gesprek
  if (e.talk && TALKS[e.talk]) return stage(withFaces(sceneFor(e, q), TALKS[e.talk], q.ctx, S), () => S.queue.includes(q) && talk(TALKS[e.talk], { id: e.talk, ctx: q.ctx, done: (key, sum, said, en) => {
    // N9: geen keuze met deze key in het kaartje → de keuze komt uit `ends` van het script (gevolgen zitten al in sum)
    // B1: kaartkeuze én `ends` → `ends` geeft de gevolgen (zitten al in sum) en de tekst; het kaartje alleen nog `fx` en de kop
    const cc = choices.find(x => x.key === key);
    // F5-sporen (trace) blijven gelden: hun `e` zat in de kaartkeuze, die bij `ends` wegvalt
    const tre = en && cc && e.trace && ((S.tunnel || {}).traces || {})[e.trace.find] ? { ...e.trace.e } : {};
    const c = cc ? (en ? { ...cc, e: tre, flag: null, r: en.r || cc.r } : cc) : en ? { key, t: en.t || e.title, r: en.r || "", e: {} } : choices[0]; const m = { ...(c.e || {}) };
    for (const k in sum) m[k] = (m[k] || 0) + sum[k];
    chooseEvent(q, { ...c, e: m });
  } }));
  const h = cardHead(e, q);
  // controleronde: ook een gewoon kaartje speelt op zijn plek. De telefoon gaat op je bureau (niet op straat), en wie thuis
  // met je wil praten, doet dat thuis. Kaartjes van een Vorgang blijven waar de Vorgang je bracht.
  const sc = q.src === "quest" || S.civ || world.inFilm() ? null : e.via === "telefoon" ? "office" : e.via === "gezin" ? sceneFor(e, q) : null;
  stage(sc, () => S.queue.includes(q) && modal(`${h.html}<h1>${esc(e.title)}</h1>
    <div class="report">${esc(short)}</div>${short.length < text.trim().length - 2 ? `<button class="more">Full text</button>` : ""}
    <div class="choices row">${choices.map((c, k) => `<button class="ch" data-k="${k}"><b>${esc(c.t)}</b></button>`).join("")}</div>`,
    m => {
      const mb = m.querySelector(".more"); if (mb) mb.onclick = () => { m.querySelector(".report").textContent = text; mb.remove(); sfx.paper(); };
      const bs = m.querySelectorAll("button.ch"); bs.forEach(b => b.onclick = () => { bs.forEach(x => x.disabled = true); chooseEvent(q, choices[+b.dataset.k]); });
    }, { lock: true, kind: h.k }));
}
function chooseEvent(q, c) {
  if (!S.queue.includes(q)) return;   // dubbel tikken of oud scherm: niets doen
  S.queue = S.queue.filter(x => x !== q);
  const stampIt = ev(q).via === "dossier" && world.getMode() === "office" && !world.holding();
  setEvCtx(ev(q).title); applyE(c.e); setEvCtx(""); if (c.flag) S.flags[c.flag] = true; if (!stampIt) sfx.stamp();
  if (c.fx) c.fx(S, A, q.ctx);
  if (c.fate) S.fates[c.fate[0]] = c.fate[1];
  const e = ev(q); if (e.person) addLog(P(e.person), `${e.title}: ${c.t}`);
  questOnChoice(q, e, c);
  if (e.id === "fuchs") S.flags.fuchsMet = true;
  save(); refresh(); rerender();
  // fase 4: in het kantoor eerst de stempel op het papier, dan het resultaat
  if (stampIt) { $("#modal").className = "modal"; return world.act("stamp", (c.e && (c.e.g || 0) < 0) || (c.e && (c.e.c || 0) > 0 && !(c.e.g > 0)) ? "ABGELEHNT" : "GENEHMIGT", () => showChoice(q, c, e)); }
  showChoice(q, c, e);
}
function showChoice(q, c, e) {
  const h = cardHead(e, q);
  modal(`${h.html}<h1>${esc(c.t)}</h1>
    <div class="result">${esc(sub(molSub(S, c.r || c.rs), q.ctx))}</div>${chips(c.e)}<button class="next" id="nx">${c.end ? "Continue →" : e.via === "telefoon" ? "Hang up" : "Back to work"}</button>`,
    m => m.querySelector("#nx").onclick = () => { closeModal();
      const go = () => { if (c.end && c.flag === "fled") return finish("overgelopen");
        // B4: 9 november is niet meer het einde: daarna de rest van de maand, dan het tussenstuk naar de epiloog (1992)
        if (c.desk === "list89") return listDesk(() => { save(); refresh(); if (qRunAuto()) return; if (!checkOver()) nextPending(); });   // Q3a
        if (c.end && (c.flag === "shred" || c.flag === "walk")) return shredPicker(c.flag, () => endTurn()); if (c.end) return endTurn(); if (qRunAuto()) return; if (!checkOver()) { nextPending(); if (S.promo) showPromo(); } };
      // fase 4: 9 november, de Muur gaat open
      if (c.pke89) return pke89(() => { S.flags._mauerFilm = true; save(); mauerFilm(go); });   // W4: op dienst aan de slagboom
      if (e.id === "muur" && !S.flags._mauerFilm) { S.flags._mauerFilm = true; save(); return mauerFilm(go); }
      go(); }, { lock: true, kind: h.k });
}
// Q3a: wie van jouw lijst je bij de kerk ziet (hoogstens twee namen)
function listNames(S) { const t = ((S.tunnel || {}).list89 || {}).took || []; const n = t.filter(x => x !== "Jens"); const w = ["", "one other", "two others", "three others", "four others", "five others", "six others"][n.length - 2] || `${n.length - 2} others`; return n.length > 2 ? `${n[0]}, ${n[1]} and ${w}` : n.join(" and "); }
// ---------- november 1989: de shredder (Q4a, shredder.js) ----------
const shredPicker = (mode, done) => shredDesk(mode, done);
function nextPending() { const q = S.queue.find(q => ev(q).via === "telefoon" && !notDue(q)); if (q) world.setRinging(true); }

// ---------- acties ----------
function spend(n) { if (S.mk < n) { toast(clockOn() ? "Not enough manpower today. You get your men back tomorrow morning." : "Not enough manpower this month."); return false; } S.mk -= n; mpNote(n); save(); return true; }   // L1: meteen bewaard, herladen geeft niets terug

function after(msg, e) { applyE(e); save(); refresh(); if (checkOver()) return; rerender(); if (S.promo && !$("#modal").classList.contains("open")) { if (msg) flash(msg + chips(e)); return showPromo(); } if (msg) flash(msg + chips(e)); }

const ACT = {
  observe(p) {
    if (!spend(1)) return; S.stats.observe++; deed("observe"); p.pages += 5; addLog(p, "Observed"); sfx.shutter();
    const lines = []; const hidden = p.traits.filter(t => !p.known[t] || p.known[t].s !== "zeker");
    Object.keys(p.known).forEach(t => { const k = p.known[t]; if (k.s === "IM" && !p.traits.includes(t)) { const im = P(k.im); delete p.known[t]; if (im) { im.lies = (im.lies || 0) + 1; lines.push(`✗ Disproved: „${trLabel(t)}“. IM „${im.code}“ lied.`); } }
      if (k.s === "talk" && !p.traits.includes(t)) { delete p.known[t]; lines.push(`✗ Disproved: „${trLabel(t)}“. ${k.src === "den" ? "A neighbour wrote it, and there was nothing behind it." : "Just gossip."}`); } });
    resolveContra(p, lines);   // A3: tegenspraak opgelost door eigen waarneming
    let got = 0;
    p.twChecked = true;
    hidden.forEach(t => { if (R() < (TRAITS[t].tw ? 1 : 0.55 + sk("obs") * 0.07)) { lines.push("✓ " + trLabel(t)); p.known[t] = { s: "zeker" }; got++; } });
    const minGot = Math.min(hidden.length, S.inv.minox ? 2 : 1);
    while (got < minGot) { const t = rand(hidden.filter(t => !conf(p, t))); if (!t) break; p.known[t] = { s: "zeker" }; lines.push("✓ " + trLabel(t) + (got ? " (Minox)" : "")); got++; }
    if (S.inv.minox) p.pages += 2;
    if (p.status === "im" && p.doubleAgent && !p.known.dubbel && R() < 0.5) { p.known.dubbel = { s: "zeker" }; lines.push("" + trLabel("dubbel")); }
    if (p.role === "mole" && !p.known.mol && p.pages >= 20 && R() < 0.4) { p.known.mol = { s: "zeker" }; lines.push("! Every other Thursday a grey Lada at the same corner. The plates are ours.\n✓ " + trLabel("mol")); molNote(S, turn().y, `A grey Lada with Ministry plates meets ${p.name} every other Thursday.`); }
    if (p.goal && !p.goal.seen && p.goal.k !== "quiet" && p.pages >= 10 && R() < 0.5 + sk("obs") * 0.08) { p.goal.seen = true; lines.push("✓ What " + pron(p) + " wants: " + goalText(p, P)); }
    if (p.hide > S.t) lines.push("! " + p.fn + " checks behind " + (p.sex === "f" ? "her" : "him") + " twice on every street. Somebody warned " + obj(p) + ".");
    if (!lines.length) lines.push("Nothing new. A dull life, or a careful one.");
    discoverLinks();
    after(`<h1>Observation: ${esc(p.name)}</h1><div class="result">${lines.map(esc).join("\n")}</div><div class="advice">${personAdvice(p)}</div>`, { xp: XP.observe + got * XP.trait });
  },
  post(p) {
    if (!spend(1)) return; deed("post"); p.pages += 4; addLog(p, "Post checked");
    const set = ["westfam", "ausreise", "samizdat", "klager", "vlucht", "kindstudie", "affaire", "schulden"];
    playMinigame("letter", mgUI, { to: p.name, addr: Bd(p.home).name + ", 1055 Berlin" }, res => {
      closeModal();
      const pool2 = p.traits.filter(t => set.includes(t)); const found = res.skipped ? pool2.slice(0, 1) : res.ok ? pool2 : pool2.slice(0, 2);
      found.forEach(t => p.known[t] = { s: "zeker" });
      const noticed = !res.ok && !res.skipped && res.msg === "smudged" && R() > sk("tech") * 0.15;
      if (noticed) { p.dis = Math.min(95, p.dis + 6); p.fear += 10; remember(p, "post"); }
      discoverLinks();
      after(`<h1>Post check: ${esc(p.name)}</h1><div class="result">${found.length ? found.map(t => "✓ " + esc(trLabel(t))).join("\n") : "Letters from an aunt about the weather. Nothing of note."}${noticed ? "\n\nThe envelope arrives rippled. " + esc(p.fn) + " looks at it for a long time." : res.skipped ? "\n\n(Abteilung M only skims it.)" : ""}</div>`, { xp: XP.post + found.length * XP.trait });
    });
  },
  tap(p) {
    if (S.taps[p.id]) { delete S.taps[p.id]; return after(null); }
    if (pool() >= bugCap()) return toast(`All your equipment is in use (${bugCap()}).`);
    if (!spend(1)) return; deed("tap"); S.taps[p.id] = S.t; addLog(p, "Phone tapped");
    after(`<h1>Phone tap installed</h1><div class="result">From next month you will be listening in on ${esc(p.name)}.</div>`, { c: -1 });
  },
  warn(p) {
    if (!spend(1)) return; deed("warn"); p.dis = Math.max(0, p.dis - 18 - sk("verh") * 3); p.fear += 25 + sk("verh") * 4; p.pages += 3; addLog(p, "Warning interview"); remember(p, "warn");
    after(`<h1>Warning interview</h1><div class="result">${esc(p.name)} is picked up for ‘the clarification of a few matters’. Two hours later ${pron(p)} is back outside. Pale.</div>`, { c: -3, g: 1, o: -1, d: p.family ? 3 : 0, bu: -2, ki: churchy(p) ? -2 : 0 });
  },
  recruit(p, how) {
    if (imCount() >= imCap()) return toast(imCap() < rank().ims ? `Five informers is as many as one officer can meet properly. Let one go first.` : `As ${rank().id} you can run at most ${rank().ims} IMs.`);
    if (!spend(1)) return;
    const chance = recruitChance(p, how), cost = how === "gunst" ? 2 : 5 + (TRAITS[how].lev || 1) * 2;
    if (R() < chance) {
      makeIM(p); p.pages += 10; sfx.good();
      after(`<h1>Signed</h1><div class="result">${esc(p.name)} signs the Verpflichtungserklärung, the pledge to cooperate. Codename: <b>„${esc(p.code)}“</b>.\n\nFrom the next Treff ${pron(p)} reports on neighbours and colleagues.</div>`, { c: -cost, g: 3, xp: XP.recruit });
    } else {
      p.dis = Math.min(95, p.dis + 12); p.fear += 10; p.pages += 5; addLog(p, "Refused to become an IM"); remember(p, "refused"); sfx.bad();
      const told = R() < 0.35;
      after(`<h1>Refused</h1><div class="result">${esc(p.name)} refuses to sign.${told ? `\n\nWorse: ${pron(p)} tells people in the district.` : ""}</div>`, { c: -Math.ceil(cost / 2), o: told ? 3 : 1, d: told ? 3 : 0, bu: told ? -4 : 0, ki: told && churchy(p) ? -4 : 0 });
    }
  },
  zersetzung(p) {
    if (p.pages < 15) return toast("You know too little about this person (file < 15 pages).");
    if (!spend(2)) return;
    const hostile = p.dis >= 30; p.dis = Math.max(0, p.dis - 45); p.status = "zersetzt"; p.pages += 25; S.stats.zersetzung++; deed("zers", p.id); addLog(p, "Zersetzung"); svc("zers", `Zersetzung ordered against ${p.name}.`);
    after(`<h1>Maßnahme: Zersetzung</h1><div class="result">${esc(rand(ZERS))}\n\nWithin a few months ${esc(p.name)} trusts nobody any more. Exactly as intended.</div>`, { c: -12, g: hostile ? 5 : 1, res: hostile ? 1 : 0, o: -2, xp: XP.zers, bu: -2, ki: churchy(p) ? -5 : 0 });
  },
  arrest(p) {
    if (p.paper != null) return toast(`${esc(p.name)} is on your own books. You would have to arrest your own signature.`);   // L4
    if (p.safe != null) return toast(`Berlin says no. ${esc(p.name)} has been named on Western radio.`);   // L3: relics.js
    if (!evidence(p)) return toast(`Not enough evidence: weight ${evScore(p)}/${EV_NEED}. One grave offence is enough; minor ones add up.`);
    if (!spend(2)) return;
    const hostile = p.dis >= 30; p.status = "gevangen"; p.pages += 20; S.stats.arrests++; deed("arrest", p.id); const named = rollUp(p); addLog(p, "Arrested, taken to Hohenschönhausen"); remember(p, "arrest"); svc("arrest", `${p.name} arrested, taken to Hohenschönhausen.`); sfx.stamp();
    if (p.family) { S.flags.betray = true; S.fates[p.id] = "Was arrested by his own brother. Spent fourteen months in Bautzen. Never exchanged another word with you."; }
    const nb = nbArrest(p); if (nb) applyE(nb);   // L1: een bron van een ander
    const late = turn().y >= 1988;
    orderRaid(p, `Five in the morning. ${p.name} was allowed to pack a bag. The neighbours watched through the cracks of their doors.${named.length ? `\n\nIn interrogation ${p.fn} names ${named.length === 1 ? "one person" : named.length + " people"}: ${named.join(", ")}.` : ""}${late ? "\n\nBut by now fear works differently: the following Sunday the church is fuller than ever." : ""}`);
    after(`<h1>The order is signed</h1><div class="result">Two men, one car, no uniforms. They will ring ${esc(p.name)}'s bell tomorrow at five.</div>`, { c: hostile ? -8 : -15, g: hostile ? 6 : 2, res: hostile ? 1 : 0, o: late ? 2 : -4, fam: p.family ? -30 : 0, xp: XP.arrest, bu: -5, ki: churchy(p) ? -8 : 0 });
  },
  assign(im, target) { if (!spend(1)) return; im.assign = target.id; addLog(im, `Assignment: ${target.name}`); after(`<h1>Assignment given</h1><div class="result">At the next Treff IM „${esc(im.code)}“ will report on ${esc(target.name)}.</div>`); },
  drop(im) { im.status = "vrij"; addLog(im, "Dropped as an IM"); after(`<h1>IM dropped</h1><div class="result">„${esc(im.code)}“ never hears from you again. The file disappears into the archive.</div>`); },
  // B3 (spoor A): geurvergelijking met een pot uit de kelder; zonder pot eerst een doek van de stoel (een gesprek op de dienststelle)
  geur(p) { if (!S.case || !spend(1)) return; const fresh = takeJar(p, "case"); const react = dogTest(p);
    after(`<h1>Scent comparison</h1><div class="result">${fresh ? `${esc(p.name)} is asked in for ‘a few questions about the gas meter’. Afterwards a cloth from the chair goes into a jar, and the jar goes into the cellar with the others.\n\n` : `The jar with ${esc(p.fn)}'s name on it comes up from the cellar.\n\n`}The handler, on loan from the Volkspolizei, lets the dog smell the leaflet, then walks it along five jars. ${react ? "At the third jar it sits down. The handler writes ‘positive’ in pencil." : "It walks past all five and looks at the handler as if he were the suspect."}\n\nThe handler says it himself: a dog is right most of the time, but no court accepts it.</div>`, { c: -2 }); },
  bug(bid) {
    if (S.bugs[bid]) { delete S.bugs[bid]; return after(null); }
    if (pool() >= bugCap()) return toast(`All your equipment is in use (${bugCap()}).`);
    if (!spend(2)) return; S.bugs[bid] = S.t; deed("bug", bid);
    after(`<h1>Bugs ordered</h1><div class="result">You sign the form for Abteilung 26. Two days later a ‘plumber’ and a ‘chimney sweep’ visit ${esc(Bd(bid).name)}. From next month the transcripts land on your desk.</div>`, { c: -1 });
  },
  home() { if (S.home) return toast("You already went home early today."); if (clockOn() && !["morning", "day"].includes(S.day.part)) return toast("It is evening already. Go home at the end of the day."); S.home = true; if (clockOn()) { S.day.part = "evening"; save(); } /* jijzelf gaat naar huis: dat kost de rest van de werkdag, geen manpower */ after(`<h1>Home early</h1><div class="result">${rand(S.ch === 1 ? ["Your mother has made potato soup. She doesn't ask why you are home before six, and you don't tell her.", "You carry the coal up from the cellar before it gets dark. Your mother watches from the window and says nothing."] : S.ch === 2 ? ["Katrin hands you the baby and sits down for the first time today. Jens falls asleep on your shoulder.", "You eat at the table with Katrin while it is still light. Nobody asks how your day was."] : ["You eat at the table with Katrin and Jens. Nobody asks how your day was.", "Jens shows you his Russian homework. You help him with the cases.", "Katrin puts a record on. You dance in the kitchen, just for a moment."])}</div>`, { fam: 7, c: 1 }); },
};
function recruitChance(p, how) { let c = how === "gunst" ? 0.2 + p.loyal / 180 - p.dis / 250 : 0.32 + (TRAITS[how].lev || 1) * 0.16 + p.fear / 250 - p.dis / 300; c += sk("ueb") * 0.04 + (p.owes ? 0.15 : 0) + (kompromat(p) ? 0.12 : 0) + (churchy(p) ? (S.rep.kerk - 50) / 500 : 0); return Math.max(0.05, Math.min(0.95, c + lvOf(S).ch / 100)); }
function bestLever(p) { return Object.keys(p.known).filter(t => TRAITS[t] && TRAITS[t].lev && p.known[t].s === "zeker").sort((a, b) => TRAITS[b].lev - TRAITS[a].lev)[0] || "gunst"; }
// bewijs weegt naar ernst: §106/§213 alleen al genoeg (3), lichte zaken tellen op. Kerk of RIAS is geen misdrijf.
const EV_NEED = 3;
function evScore(p) { return Object.keys(p.known).filter(t => p.known[t].s === "zeker" && TRAITS[t]).reduce((a, t) => a + (TRAITS[t].sev || 0), 0); }
function evidence(p) { return p.caught || evScore(p) >= EV_NEED; }
const SEV_TAG = ["", "minor", "serious", "grave"];

function accuse(p) {
  const c = S.case; if (!c) return;
  const right = p.id === c.culprit;
  S.case = null; p.caught = true; p.pages += 15; addLog(p, `Named as the culprit: ${INCIDENTS[c.tmpl].t.toLowerCase()}`);
  svc(right ? "case" : "wrong", right ? `Case closed: ${INCIDENTS[c.tmpl].t}. ${p.name} was the culprit.` : `Case closed: ${INCIDENTS[c.tmpl].t}. ${p.name} named. (Wrongly, though nobody knows.)`);
  deed(right ? "solved" : "wrong", INCIDENTS[c.tmpl].t);
  if (right) { S.stats.solved++; applyE({ g: 6, res: 1, xp: XP.solved }); if (S.stats.solved >= 5) medal("spuer"); }
  else { S.stats.wrong++; S.wrongs.push({ innocent: p.id, culprit: c.culprit, month: turn().label }); applyE({ g: 4, res: 1, xp: XP.wrong }); }
  save(); refresh();
  const opts = [
    { t: "Arrest", d: p.safe != null ? "Named on Western radio. Berlin says no." : "Hohenschönhausen. An example.", dis: p.safe != null, f: () => { p.status = "gevangen"; S.stats.arrests++; deed("arrest", p.id); addLog(p, "Arrested"); rollUp(p); orderRaid(p, `Five in the morning. ${p.name} asked what it was about, and nobody answered.`); return { c: -8, o: turn().y >= 1988 ? 2 : -4, g: 3, bu: -4, ki: churchy(p) ? -6 : 0 }; } },
    { t: "Recruit as IM", d: imCount() >= imCap() ? "No room in your network." : "Those who are caught sign quickly.", dis: imCount() >= imCap(), f: () => { makeIM(p); return { c: -6 }; } },
    { t: "Let them go", d: "Frighten and release.", f: () => { p.dis = Math.max(0, p.dis - 25); p.fear += 30; return { c: -2, g: -2 }; } },
  ];
  modal(`<div class="stamp">ERMITTELT</div><div class="kicker">Case closed</div><h1>${esc(p.name)}</h1>
   <div class="result">Kessler is pleased: ‘Good work. The culprit has been found.’ He doesn't ask how sure you are.\n\nWhat happens to ${esc(p.name)}?</div>
   <div class="choices">${opts.map((o, k) => `<button class="ch" data-k="${k}" ${o.dis ? "disabled" : ""}><b>${o.t}</b><span>${esc(o.d)}</span></button>`).join("")}</div>`,
    m => m.querySelectorAll("button.ch").forEach(b => b.onclick = () => { const e = opts[+b.dataset.k].f(); chainStart(p, right, ["arrest", "im", "free"][+b.dataset.k]); applyE(e); save(); refresh(); closeModal(); if (!checkOver()) { if (S.promo) showPromo(); flash(`<h1>Case closed</h1><div class="result">${esc(p.name)}: the file gets its stamp.</div>` + chips(e)); } }), { lock: true });
}

// ---------- maand afsluiten ----------
function endTurn() {
  if (world && world.inFilm && world.inFilm() || document.body.classList.contains("prolog")) return;   // Q9: tijdens de Zugriff-film liep een tweede tik een hele maand (en soms het tussenstuk) voorbij
  if (S.queue.length) { toast("Deal with the waiting matters first."); return openEvent(S.queue[0]); }
  const mq = mainPending(); if (mq) return auftragOpen(mq);
  if (S.repT !== S.t && !S.civ) return monthReport(() => { S.repT = S.t; save(); endTurn(); });   // controleronde: in de save (was een losse variabele: een nieuw spel in dezelfde sessie sloeg het rapport over)
  const c = S.case;
  if (c && S.caseT !== S.t) { S.caseT = S.t; c.turns--; if (c.turns <= 0) { S.case = null; applyE({ g: -6, o: 4 }); inbox("warn", "Case unsolved", `${INCIDENTS[c.tmpl].t}: the culprit was never found. Kessler makes a note of it. (Favour −6)`); } }
  if (checkOver()) return;
  const T = turn();
  sfx.type(10);
  if (T.review && S.revT !== S.t) return review(() => teaser(() => advance()));
  teaser(() => advance());
}
// cliffhanger: een stukje van de volgende beurt
function teaser(next) {
  const N = TURNS[nextT(S.t)]; if (!N || S.over || turn().end) return next();
  let hook = "";
  if (S.raids && S.raids.length) hook = `Zugriff 05:00. Tomorrow at five, a grey Wartburg stops outside ${S.raids[0].name}'s door.`;
  else {
    const e = [...(STORY[N.key] || []), ...(STORY[N.key + "b"] || [])].find(sceneOn);
    const nq = QUESTS.find(d => dueFrom(d) === N.key && d.tease && !(S.free && d.kind === "main"));
    if (nq) hook = nq.tease;
    else if (e) hook = e.tease || (e.via === "telefoon" ? `The phone rings as you lock your office. ${(e.who || "").split(" — ")[0]}. ‘Tomorrow. Early.’` : e.via === "gezin" ? `At home the kitchen light is still on. ${(e.who || "Katrin").split(",")[0]} wants to talk.` : `A sealed envelope for the morning, stamped TOP SECRET: ‘${e.title}’.`);
    else if (S.case && S.case.turns === 1) hook = "The case folder is still on your desk. One month left. Then the culprit is gone for good.";
    else if (N.news && N.news[0]) hook = `On the late news: ${N.news[0][1]}`;
    else hook = rand([fillW("The door of {W} opens a crack as you climb the stairs. Then it closes."), "Someone has left a carnation on your car. Red. You don't know if it is a joke.", "The tram is late. On the platform, a man reads a newspaper upside down."]);
  }
  modal(`<div class="kicker">Tonight · next: ${esc(N.label)}</div><h1>${esc(rand(["On the way home", "Before you sleep", "Late"]))}</h1><div class="report">${esc(hook)}</div><button class="next" id="nx">Next month →</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); next(); }, { lock: true });
}
function advance() {
  if (checkOver()) return;
  if (S.free && TURNS[S.t].key === "1989-nov") return finish();   // Q9: de vrije modus eindigt met de Muur; de leeszaal van 1992 hoort bij de hoofdlijn
  S.t = nextT(S.t);   // V2: maanden met `skip` worden niet gespeeld
  if (S.t >= TURNS.length) return finish();
  // R4: na de laatste beurt van een hoofdstuk eerst het tussenstuk (tijdsprong)
  const go = () => TURNS[S.t - 1].end ? interlude(TURNS[S.t].ch, () => { startTurn(); if (!S.civ) setMode("office"); }) : startTurn();
  // een arrestatie van de laatste dag van de maand: de ochtend erna (raid.js), vóór de nieuwe maand
  if (S.flags._arrestBld && !(S.raids || []).length) S.raids = [{ name: S.flags._arrested || "", bid: S.flags._arrestBld, on: null }];   // oude saves
  S.flags._arrestBld = null;
  if ((S.raids || []).length) return runRaids(() => { setMode("office"); go(); }, true);
  go();
}
function review(next) {
  const q = S.quota, ims = imPlan(); const okR = S.res >= q.res, okI = ims >= q.ims;
  const lines = [`Results: ${S.res} of ${q.res} ${okR ? "✓" : "✗"}`, `Active IMs: ${ims} of ${q.ims} ${okI ? "✓" : "✗"}`];
  let e = {};
  if (okR && okI) { lines.push(`\nKessler: ‘Excellent. I am putting it in your Kaderakte.’ (+${XP.review} XP)`); e = { g: 8, xp: XP.review }; }
  else if (okR || okI) { lines.push("\nKessler: ‘Adequate. But I expect more zeal.’ No promotion this year."); }
  else { lines.push("\nKessler closes the door. ‘I am beginning to wonder whose side you are on, comrade.’ A note goes into your personnel file."); e = S.mods.includes("kessler") ? { g: -24, d: 16 } : { g: -12, d: 8 }; }
  if (turn().y === 1987 && S.flags.leak) { lines.push("\nAs you leave: ‘Someone warned that church. I will find out who.’"); e.d = (e.d || 0) + 6; }
  if (turn().y === 1988 && S.flags.cover) { lines.push("\nKessler puts a copy on the table. The report about your brother. ‘The original went missing. Strange, isn't it?’"); e.d = (e.d || 0) + 8; e.g = (e.g || 0) - 5; }
  chalReview(okR && okI);
  S.revT = S.t;   // L1: één beoordeling per jaar, ook na herladen
  const up = okR ? planUp(S.res, q.res) : 0; S.planUp = up;   // Q9: een ruim gehaald Plan wordt volgend jaar een hoger Plan
  if (up && !turn().end) lines.push(`\nThen he does the sum in the margin. ‘${S.res} instead of ${q.res}. Good. That shows the target was too low.’ Next year's target: +${up}.`);
  svc("review", `Annual assessment ${turn().y}: ${okR && okI ? "excellent" : okR || okI ? "adequate" : "failed"}.`);
  setEvCtx("annual assessment"); applyE(e); setEvCtx(""); save(); refresh();
  beurtReview({ lines, e, okR, okI }, () => { if (S.promo) return showPromo(next); next(); });   // spoor A · Apparaat: de Beurteilung als tekst
}
function checkOver() {
  if (S.over) return true;
  if (S.civ) return false;   // B4: in 1992 ontslaat of arresteert niemand je nog
  warnCheck();
  if (S.dossier >= 100 && !kesslerCovers(S)) { finish("gearresteerd"); return true; }
  if (S.gunst <= 0 && diszHold(S)) return false;   // W4: eerst de Bereich Disziplinar (één keer)
  if (S.gunst <= 0) { finish("overgeplaatst"); return true; }
  return false;
}


export { maybeCase, matchesShown, newCase, clueText, ev, queueEvents, applyE, chips, watcher, fillW, sub, secLine, evView, brief, KIND, cardHead, openEvent, chooseEvent, showChoice, shredPicker, nextPending, spend, after, ACT, recruitChance, bestLever, EV_NEED, evScore, evidence, SEV_TAG, accuse, endTurn, teaser, advance, review, checkOver };
