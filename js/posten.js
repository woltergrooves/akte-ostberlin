// ===================== Spoor C · W4: DE TWEEDE LOOPBAAN (W4-OPZET.md) =====================
// Kessler leent je uit (Abordnung): één dienst per maand bij Abteilung M (brieven sorteren) of bij de Passkontrolle in de
// Bornholmer Straße (papieren vergelijken). Zakt je Gunst naar nul, dan kan de Bereich Disziplinar je als bron houden.
// Staat (lui): S.w4 = { post: null|"m"|"pke", off: {2,3}, k: {m,pke}, ch: {}, last, did: {}, im: null|{name,n,last}, disz: null|"due"|"done" }
// Spelvrijheid (BRONNEN.md → W4): een maandelijkse dienst als uitgeleende officier, de sorteerkenmerken, en een officier als bron.
import { TALKSW4 } from "./talksW4.js";
import { anonFace } from "./figs.js";
import { portraitAll, talk } from "./talk.js";
import { applyE, chips, checkOver } from "./rules.js";
import { finish } from "./ending.js";
import { clockOn, spendHalf, today } from "./clock.js";
import { postHint } from "./opspost.js";
import { COLL, collNow, rel } from "./apparat.js";
import { simpleMissions } from "./ops.js";
import { stage } from "./scene.js";
import { sfx } from "./audio.js";
import { turnIndex } from "./data.js";
import { S, esc, inbox, save, svc, turn } from "./state.js";
import { closeModal, closeSheet, modal, refresh } from "./ui.js";

const st4 = () => { const w = S.w4 = S.w4 || {}; w.off = w.off || {}; w.k = w.k || { m: 0, pke: 0 }; w.did = w.did || {}; w.ch = w.ch || {}; return w; };
const clockOff = () => simpleMissions() || navigator.webdriver;
const speed = () => globalThis.__w4Speed || 1;   // alleen voor de test
const from = key => S.t >= turnIndex(key);
export const onPke = S => !!(S && S.w4 && S.w4.post === "pke");
export const POSTS = { m: "Abteilung M", pke: "Bornholmer Straße" };
export const imName = S => { const F = S.flags || {}; return F.w4nN ? "Nachtdienst" : F.w4nB ? "Bitterfeld" : "Lineal"; };

// ---------- gezichten voor de vaste figuren van W4 ----------
const FACE = { w4som: ["w4som", "f", 41], w4thi: ["w4thi", "m", 38], w4rad: ["w4rad", "m", 40], w4vol: ["w4vol", "m", 50], w4frau: ["w4frau", "f", 27], w4man: ["w4man", "m", 33], w4kolbe: ["w4kolbe", "f", 48] };
const ERA_ADD = { 1: 0, 2: 0, 3: 9, 4: 15 };
const YOUNG = new Set(["w4frau", "w4man", "w4kolbe"]);   // komen in één Akte voor: vaste leeftijd
const faceW = id => { const f = FACE[id]; return anonFace(f[0], f[1], f[2] + (YOUNG.has(id) ? 0 : ERA_ADD[S.ch] || 0), S.ch); };
function script(id) {
  const T = TALKSW4[id];
  return { ...T, cast: Object.fromEntries(Object.entries(T.cast).map(([k, c]) => [k, c.faceId && FACE[c.faceId] ? { ...c, face: faceW(c.faceId) } : c])) };
}
const fg = (fig, id, at, ry) => ({ fig, at, ry, face: id ? faceW(id) : undefined });
const SCENE = {
  m: () => ({ ix: "op", op: { room: "store", figs: [fg("fig_burgeres", "w4som", [0.5, -1.0], -0.3)] } }),
  pke: () => ({ ix: "op", op: { room: "office", figs: [fg("fig_stasi", "w4thi", [-1.2, -0.7], 0.8), fg("fig_burger", "w4rad", [0.6, -1.1], -0.2)] } }),
  dis: () => ({ ix: "op", op: { room: "flat", figs: [fg("fig_burger", "w4vol", [0.5, -1.0], -0.3)] } }),
  m92: () => ({ ix: "op", op: { room: "flat", figs: [fg("fig_burgeres", "w4kolbe", [0.5, -1.0], -0.3)] } }),
};

// ---------- een gesprek spelen en de gevolgen tonen ----------
function play(id, o) {
  stage(o.scene, () => talk(script(id), { ctx: o.ctx, done: (key, e, said, en) => {
    if (o.before) o.before(key);
    applyE(e); if (o.half !== false) spendHalf(); save(); refresh();
    let r = (en && en.r) || ""; for (const k in o.ctx || {}) r = r.split(`{${k}}`).join(o.ctx[k]);
    modal(`<div class="kicker">${esc(o.kick || turn().label)}</div><h1>${esc(o.t)}</h1><div class="result">${esc(r)}</div>${chips(e)}<button class="next" id="nx">${esc(o.nx || "OK")}</button>`,
      m => m.querySelector("#nx").onclick = () => { closeModal(); refresh(); if (o.after) o.after(key); else checkOver(); }, { lock: true });
  } }));
}

// L3: op het formulier gekozen (S.start.post): geen aanbod maar een order, vanaf juli 1976 (of juni 1984 bij een start in Akte III)
export function w4Start() {
  const o = S.start; if (!o || !o.post || S.ch < 2 || S.ch > 3 || !from(S.ch === 2 ? "1976-jul" : "1984-jun") || from("1989-aug")) return;
  const w = st4(); S.start = { post: null };
  if (o.post === "im") { if (!w.im) { w.disz = "done"; w.im = { n: 0, last: null }; } inbox("dienst", "Cadres and Training", "Major Vollmer of Cadres and Training would like to see you once a month, in a flat in Dunckerstraße. It isn't about you, he says. He would only like to hear how the comrades are getting on. He has already thought of a name for you."); return svc("party", "Interview at Cadres and Training. No measures taken."); }
  if (w.post) return; w.off[S.ch] = o.post; w.post = o.post; svc("party", `On loan to ${POSTS[o.post]}, one shift a month.`);
  inbox("dienst", `On loan: ${POSTS[o.post]}`, o.post === "m" ? "By order of the Bezirksverwaltung you are on loan to Abteilung M, one shift a month. Report to Frau Sommerfeld at the sorting office. The vans leave at half past seven." : "By order of the Bezirksverwaltung you are on loan to the passport control at Bornholmer Straße, one shift a month. A uniform is ready for you. It belonged to somebody taller.");
}
// ---------- de dagplan-regel ----------
function offerDue() {
  const w = st4(); if (w.off[S.ch] || w.im) return false;
  return S.ch === 2 ? from("1976-jul") : S.ch === 3 ? from("1984-jun") && !from("1989-aug") : false;
}
export function w4Row() {
  if (!S || S.over || !clockOn()) return null;
  const dy = today(); if (!dy) return null;
  if (S.civ) return row92();
  if (S.ch < 2 || S.ch > 3 || dy.free || S.day.i < 1 || turn().late) return null;
  if (offerDue()) return { t: "Kessler: a form", s: "Two other departments want to borrow an officer. Half a part of the day.", go: () => { closeSheet(); offer(); } };
  const w = st4(); if (w.last === S.t) return null;
  if (w.im && w.im.last !== S.t) return { t: `A flat in Dunckerstraße · „${imName(S)}“`, s: "Major Vollmer is expecting you. This time you are the one who reports. Half a part of the day.", go: () => { closeSheet(); imMeet(); } };
  if (!w.post) return null;
  return w.post === "m" ? { t: "Early shift · Abteilung M", s: "Sort the morning post at the sorting office. Half a part of the day.", go: () => { closeSheet(); shift(); } }
    : { t: "Shift · Bornholmer Straße", s: "Passport control at the crossing, in a borrowed uniform. Half a part of the day.", go: () => { closeSheet(); shift(); } };
}
export function offer() {
  const w = st4(); w.off[S.ch] = "asked"; save();
  play("w4offer", { scene: "office", t: "The form", kick: `${turn().label} · Abordnung`, before: key => {
    w.off[S.ch] = key; w.last = S.t; w.post = key === "stay" ? null : key; if (w.post) svc("party", `On loan to ${POSTS[w.post]}, one shift a month.`);
  } });
}
// welk gesprek hoort bij deze dienst? (één per Akte, na de eerste gewone dienst)
function storyNow(w) {
  if (!w.ch[S.ch]) return null;
  const id = w.post === "m" ? (S.ch === 2 ? "w4m1" : from("1989-mei") ? "w4m2" : null) : S.ch === 2 ? "w4p1" : from("1985-mrt") ? "w4p2" : null;
  return id && !w.did[id] ? id : null;
}
export function shift() {
  const w = st4(), p = w.post; if (!p) return; const id = storyNow(w);
  w.last = S.t; w.k[p]++; w.ch[S.ch] = (w.ch[S.ch] || 0) + 1; save();
  if (id) { w.did[id] = S.t; return play(id, { scene: SCENE[p](), t: { w4m1: "Seven letters", w4m2: "The cupboard", w4p1: "The cake", w4p2: "Four hundred metres" }[id], kick: `${turn().label} · ${POSTS[p]}` }); }
  return p === "m" ? sortDesk() : passDesk();
}

// ===================== de band met brieven (Abteilung M) =====================
const FEAT = {
  sender: { t: "No sender on the envelope" }, block: { t: "Address in block capitals" }, town: { t: "Posted in one town, sender in another" },
  box: { t: "Addressed to a post office box in the West" }, stiff: { t: "Something stiff inside" },
};
const WNAMES = ["H. Brandl", "Gisela Kern", "Familie Rohde", "W. Dietz", "Ilse Marquardt", "Dr. K. Ahrens", "Uwe Petri", "Lotte Hahn", "Familie Zorn", "R. Behnke"];
const WTOWN = ["Hamburg", "Hannover", "Westberlin", "Kassel", "Köln", "Bremen", "Westberlin", "Nürnberg"];
const ENAMES = ["E. Schubert", "Familie Wolter", "Helga Reuter", "K. Zimmermann", "M. Paschke", "Rudi Hempel", "Familie Noack", "A. Seidler", "Trude Lange", "J. Kunze"];
const ETOWN = ["Berlin", "Leipzig", "Dresden", "Rostock", "Erfurt", "Magdeburg"];
const mix = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export function mkLetters(n = 10) {
  const today3 = mix(Object.keys(FEAT)).slice(0, 3), other = Object.keys(FEAT).filter(k => !today3.includes(k));
  const plan = mix(Array.from({ length: n }, (_, i) => i < 4 ? today3[i % 3] : i < 6 ? other[i % 2] : null));   // vier treffers, twee valstrikken
  const wn = mix(WNAMES), en = mix(ENAMES);
  return { feats: today3, L: plan.map((f, i) => {
    const wt = WTOWN[i % WTOWN.length], et = ETOWN[i % ETOWN.length]; let to = `${wn[i]}, ${wt}`, fromT = `${en[i]}, ${et}`, pm = et;
    if (f === "box") to = `Postfach ${1100 + i * 73}, ${wt}`; if (f === "sender") fromT = null; if (f === "town") pm = ETOWN[(i + 2) % ETOWN.length]; if (f === "block") to = to.toUpperCase();
    return { f, hit: today3.includes(f), to, from: fromT, pm, stiff: f === "stiff" };
  }) };
}
function sortDesk() {
  const { feats, L } = mkLetters(), res = [], hard = !clockOff();
  desk({
    secs: 60, stamp: "STELLE 12", h0: 5.5, h1: 7.5, title: "The belt", kick: "Sorting office · Abteilung M",
    say: "‘These are today's features,’ says Sommerfeld, and she pins a card above the belt. ‘If an envelope has one of them, put it aside. If it hasn't, let it go. The vans leave at half past seven.’",
    rules: feats.map(k => FEAT[k].t), n: L.length, hard,
    item: i => { const l = L[i]; return `<div class="pmenv"><div class="pmhead"><span>Envelope ${i + 1} of ${L.length} · postmark ${esc(l.pm)}</span><b>To: ${esc(l.to)}</b><small>${l.from ? `Sender: ${esc(l.from)}` : "Back of the envelope: empty"}${l.stiff ? " · does not bend" : ""}</small></div></div>`; },
    acts: [["aside", "Put it aside", "Into the grey tray."], ["go", "Let it go", "Back on the belt."]],
    pick: (i, a) => { const ok = (a === "aside") === L[i].hit; res[i] = { ok, a }; return ok ? (a === "aside" ? "Into the tray." : "On its way.") : a === "aside" ? "‘That one is only a letter,’ says Sommerfeld, and she puts it aside all the same." : `‘You have just let one go,’ says Sommerfeld. ‘${FEAT[L[i].f].t}.’`; },
    end: () => {
      const ok = res.filter(r => r && r.ok).length, wrong = res.filter(r => r && !r.ok && r.a === "aside").length, miss = L.length - ok - wrong, hint = ok >= 8 ? postHint() : null;
      const e = { xp: 2 + Math.round(ok / 3), g: ok >= 9 ? 2 : ok >= 6 ? 1 : -1 }; if (wrong) e.c = -wrong; if (miss >= 5) e.g = -2;
      return { e, lines: [`You sorted ${ok} of ${L.length} envelopes correctly.`,
        wrong ? `${wrong === 1 ? "One ordinary letter is" : `${wrong} ordinary letters are`} lying in the grey tray now, because it is less trouble to keep a letter than to explain why it was taken out.` : "",
        hint ? `Before you go, Sommerfeld shows you a copy from the tray. It concerns ${hint.p.name}: ${hint.l.toLowerCase()}. It goes into your card index.` : ok >= 8 ? "‘You have an eye for it,’ says Sommerfeld. From her it isn't quite a compliment." : ""] };
    },
  });
}

// ===================== de loketten (Passkontrolle) =====================
const SAYS = {
  ok: ["I'm visiting my aunt. She has made potato salad since Thursday.", "It's only for the theatre. I'll be back by midnight.", "My cousin is getting married again. I missed it the first time.", "I just want to walk past my old school.", "I bring her coffee every month. She pretends to be surprised.", "Is it always this windy on the bridge?"],
  date: "The permit was for yesterday? But my father is waiting on the other side. He is standing there already, with his hat on.",
  money: "I have only this with me. The rest went on the flowers. Can't you let me through for the afternoon?",
  list: "Is something wrong? You are taking longer than usual.", face: "It is an old photograph. I have been ill since then.",
};
const VN = { m: ["Jürgen", "Klaus", "Dieter", "Manfred", "Peter", "Horst"], f: ["Renate", "Ingrid", "Monika", "Brigitte", "Ursula", "Karin"] };
const LN = ["Albers", "Brinkmann", "Castorp", "Dohm", "Ewald", "Fehling", "Grote", "Heise", "Ihlow", "Jansen", "Kobs", "Lorenz"];
const dmy = d => d.split("-").reverse().join(".");
const dayBefore = d => { const x = new Date(d + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() - 1); return x.toISOString().slice(0, 10); };
export function dayRate(y, m, pens) { return y < 1980 || (y === 1980 && m < 10) ? (pens ? 0 : 6.5) : pens && (y > 1984 || (y === 1984 && m >= 8)) ? 15 : 25; }
const mk = n => n ? `${n.toFixed(2).replace(".", ",")} M` : "none";
const lum = h => (h >> 16 & 255) * 0.3 + (h >> 8 & 255) * 0.6 + (h & 255) * 0.1, THIN = ["bald", "recede", "comb"];
// hoe goed zie je het verschil tussen twee gezichten op een klein scherm: bril, snor of baard, haarlijn, kapsel, haarkleur, kaak
export const unlike = (a, b) => (!!a.gl !== !!b.gl ? 2 : 0) + (!!(a.mo || a.beard === "vol") !== !!(b.mo || b.beard === "vol") ? 2 : 0) + (THIN.includes(a.style) !== THIN.includes(b.style) ? 2 : 0) + (a.style !== b.style ? 1 : 0) + (Math.abs(lum(a.hair) - lum(b.hair)) > 50 ? 2 : 0) + Math.min(1, Math.abs(a.jaw - b.jaw) * 5);
export function mkTravellers(n = 6) {
  const D = (today() || {}).d || `${turn().y}-06-15`, [y, mo] = D.split("-").map(Number);
  const plan = mix([...mix(["date", "money", "list", "face"]).slice(0, 3), ...Array(n - 3).fill(null)]), ln = mix(LN), fn = { m: mix(VN.m), f: mix(VN.f) }, says = mix(SAYS.ok);
  const T = plan.map((f, i) => {
    const sex = Math.random() < 0.5 ? "f" : "m", pens = i % 3 === 1 && f !== "face", age = pens ? 67 + Math.floor(Math.random() * 9) : 23 + Math.floor(Math.random() * (f === "face" ? 20 : 32)), key = `w4t${S.t}-${i}-${Math.floor(Math.random() * 1e6)}`;
    const west = i % 3 !== 2, rate = dayRate(y, mo, pens), fig = sex === "f" ? (pens ? "fig_burgeres" : "fig_vrouw") : "fig_burger", c = { fig, lit: 1, face: anonFace(key, sex, age, S.ch) };
    // een ander gezicht op de foto: zelfde leeftijd en geslacht, duidelijk ander haar
    let ph = c; if (f === "face") { let best = -1; for (let k = 0; k < 600 && best < 4; k++) { if (k && k % 100 === 0) { c.face = anonFace(key + "c" + k, sex, age, S.ch); best = -1; } const g = anonFace(key + "x" + k, sex, age, S.ch), d = unlike(g, c.face); if (d > best) { best = d; ph = { fig, lit: 1, face: g }; } } }
    return { f, name: `${fn[sex][i % 6]} ${ln[i]}`, by: y - age, west, doc: west ? "Identity card, West Berlin" : "Passport, Federal Republic", date: f === "date" ? dayBefore(D) : D, paid: f === "money" ? (rate ? (rate > 10 ? rate - 10 : 3) : 0) : rate, pens, rate, c, ph, say: f && SAYS[f] ? SAYS[f] : says[i % says.length] };
  });
  T.forEach(t => { if (t.f === "money" && !t.rate) { t.pens = false; t.by = y - 41; t.rate = dayRate(y, mo, false); t.paid = 3; t.c.face = t.ph.face = anonFace("w4r" + t.name, t.name.split(" ")[0].match(/^(Renate|Ingrid|Monika|Brigitte|Ursula|Karin)$/) ? "f" : "m", 41, S.ch); } });
  const L = T.find(t => t.f === "list"), used = T.map(t => t.name.split(" ")[1]), rest = LN.filter(x => !used.includes(x));
  return { T, D, y, mo, list: mix([L ? L.name.split(" ")[1] : rest[2], rest[0], rest[1]]).sort() };
}
const WANT = { date: "back", money: "back", list: "fetch", face: "fetch" };
function passDesk() {
  const { T, D, y, mo, list } = mkTravellers(), res = [];
  const im = portraitAll(T.flatMap(t => [t.c, t.ph])), r0 = dayRate(y, mo, false), r1 = dayRate(y, mo, true);
  desk({
    secs: 90, stamp: "PASSKONTROLLE", h0: 9, h1: 12, title: "The window", kick: `Bornholmer Straße · ${dmy(D)}`,
    say: "‘Look at the photograph, then at the face, then at the photograph again,’ says Hauptmann Thieme. ‘If the date or the money is wrong, send them back. If it is the name or the face, you fetch me.’",
    rules: [`Permit valid today: ${dmy(D)}`, r0 === r1 ? `Compulsory exchange: ${mk(r0)} for everybody` : `Compulsory exchange: ${mk(r0)}, pensioners ${mk(r1)}`, `On the search list: ${list.join(", ")}`], n: T.length, hard: !clockOff(),
    item: i => { const t = T[i]; return `<div class="w4win"><figure><img src="${im[i * 2]}" alt=""><figcaption>At the window</figcaption></figure><figure class="ph"><img src="${im[i * 2 + 1]}" alt=""><figcaption>In the papers</figcaption></figure></div>
      <div class="pmenv w4pap"><div class="pmhead"><span>${esc(t.doc)} · ${i + 1} of ${T.length}</span><b>${esc(t.name)}</b><small>Born ${t.by}${t.pens ? " · pensioner" : ""}<br>Permit for ${dmy(t.date)}<br>Exchanged: ${mk(t.paid)}</small></div></div><p class="w4say">‘${esc(t.say)}’</p>`; },
    acts: [["stamp", "Stamp the visa", "Next, please."], ["back", "Send them back", "Something is missing."], ["fetch", "Fetch Thieme", "Something is wrong."]],
    pick: (i, a) => { const t = T[i], want = WANT[t.f] || "stamp", ok = a === want; res[i] = { ok, a, want, f: t.f };
      if (ok) return a === "stamp" ? "The stamp comes down. The barrier goes up for one person." : a === "back" ? "They go back over the bridge without looking round." : "Thieme comes out, very politely, and holds a door open that you had not noticed before.";
      if (a === "stamp") return t.f === "date" || t.f === "money" ? "You stamp it anyway. Thieme sees the stamp, but he doesn't see the rest, or he doesn't say so." : "They are already through when Thieme looks at the list. He looks at it for quite a long time.";
      return a === "fetch" ? "Thieme checks everything twice and finds nothing. He keeps them for an hour anyway, because now there is a report." : t.f ? "They go back. Thieme would have liked to talk to that one." : "They had everything they needed. They go back and don't ask why, because nobody ever gets an answer here."; },
    end: () => {
      const ok = res.filter(r => r && r.ok).length, kind = res.filter(r => r && !r.ok && r.a === "stamp" && (r.f === "date" || r.f === "money")).length, slip = res.filter(r => r && !r.ok && r.a === "stamp" && (r.f === "list" || r.f === "face")).length;
      const hurt = res.filter(r => r && r.want === "stamp" && !r.ok).length, late = T.length - res.filter(Boolean).length;
      const e = { xp: 2 + ok, g: ok >= 6 ? 2 : ok >= 4 ? 1 : ok >= 2 ? 0 : -1 }; if (kind || hurt) e.c = kind * 2 - hurt * 2; if (kind + slip) e.d = kind + slip * 2; if (ok >= 5) e.mk = 1;
      return { e, lines: [`${ok} of ${T.length} travellers handled as the regulations want it.`,
        kind ? `${kind === 1 ? "One person is" : "Two people are"} in East Berlin this afternoon who, according to the paper, ${kind === 1 ? "isn't" : "aren't"} allowed to be there.` : "",
        slip ? "Somebody from the search list has gone through your window. Thieme writes down the time, and your name next to it." : "",
        hurt ? `${hurt === 1 ? "One traveller was" : `${hurt} travellers were`} turned away or held for nothing. It doesn't count as a mistake. It counts as vigilance.` : "",
        late ? `When the shift ends there ${late === 1 ? "is still one person" : `are still ${late} people`} in the queue. They will have to start again at the next window.` : "", ok >= 5 ? "Thieme lends your office one of his men for a day, as a thank-you." : ""] };
    },
  });
}

// ---------- de gedeelde balie: één ding tegelijk, met of zonder klok ----------
function desk(o) {
  const st = { i: 0, t: 0, last: Date.now(), over: false, lock: false };
  const hh = () => { const h = o.h0 + (o.h1 - o.h0) * Math.min(1, st.t / o.secs); return `${Math.floor(h)}:${String(Math.floor(h % 1 * 60)).padStart(2, "0")}`; };
  sfx.paper();
  modal(`<div class="stamp">${esc(o.stamp)}</div><div class="kicker">${esc(o.kick)}${o.hard ? ` · <b id="w4Clk">${hh()}</b>` : ""}</div><h1>${esc(o.title)}</h1>
    <div class="result pmsay" id="w4Say">${esc(o.say)}</div><ul class="w4rules">${o.rules.map(r => `<li>${esc(r)}</li>`).join("")}</ul><div id="w4Item"></div>
    <div class="choices w4acts" id="w4Act">${o.acts.map(a => `<button class="ch" data-a="${a[0]}"><b>${esc(a[1])}</b><span>${esc(a[2])}</span></button>`).join("")}</div>`, m => {
    m.querySelector("#w4Act").onclick = ev => { const b = ev.target.closest("[data-a]"); if (!b || st.over || st.lock || st.i >= o.n) return;
      const say = o.pick(st.i, b.dataset.a); if (b.dataset.a === "stamp") sfx.stamp(); else sfx.paper();
      m.querySelector("#w4Say").textContent = say; st.i++; if (st.i >= o.n) { st.lock = true; setTimeout(() => end(), 900 / speed()); } else { st.lock = true; draw(m); setTimeout(() => { st.lock = false; }, 220 / speed()); } };
    draw(m);
  }, { lock: true });
  function draw(m) { m.querySelector("#w4Item").innerHTML = o.item(st.i); }
  function end() {
    if (st.over) return; st.over = true; const r = o.end(); applyE(r.e); spendHalf(); save(); refresh();
    modal(`<div class="kicker">${esc(o.kick)}</div><h1>End of the shift</h1><div class="result">${r.lines.filter(Boolean).map(esc).join("\n\n")}</div>${chips(r.e)}<button class="next" id="nx">Take off the coat</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); refresh(); checkOver(); }, { lock: true });
  }
  if (!o.hard) return;
  (function tick() {
    if (st.over) return; const c = document.getElementById("w4Clk"); if (!c) return;   // de kaart is weg
    const now = Date.now(); if (!document.hidden) st.t += Math.min(0.5, (now - st.last) / 1000) * speed(); st.last = now; c.textContent = hh();
    if (st.t >= o.secs) return end(); requestAnimationFrame(tick);
  })();
}

// ===================== zelf bron worden =====================
// Gunst 0 in Akte II of III: één keer komt de Bereich Disziplinar vóór Bitterfeld (rules.js checkOver → diszHold; ui.js opent de kaart zodra het scherm vrij is)
export function diszHold(S) {
  if (S.ch < 2 || S.ch > 3 || turn().late) return false;
  const w = st4(); if (w.disz === "due") return true; if (w.disz) return false;
  w.disz = "due"; save(); return true;
}
export const diszDue = () => !!(S && S.w4 && S.w4.disz === "due");
export function diszCard() {
  if (!diszDue()) return;
  play("w4disz", { scene: SCENE.dis(), half: false, t: "The other chair", kick: `${turn().label} · Bereich Disziplinar`, before: key => {
    const w = st4(); w.disz = "done"; if (key === "yes") { w.im = { n: 0, last: S.t }; svc("party", "Interview at Cadres and Training. No measures taken."); }
  }, after: key => { if (key !== "yes") return finish("overgeplaatst"); if (S.gunst <= 0) checkOver(); } });
}

const colleague = () => { const c = collNow(); return c.find(x => x === "matthes") || c[0] || "matthes"; };
// na de drie gesprekken: elke maand één vraag
const ASK = [
  ["Who was late this month?", "Vollmer has a list of clocking-in times and wants it to come from you."],
  ["Who laughed at the Party meeting?", "Somebody laughed during the minute's silence. Vollmer knows that it was somebody."],
  ["Who has a new coat?", "It is a Western cut, he says. He would like to know who paid for it."],
  ["Who no longer eats in the canteen?", "‘People who eat alone are thinking about something,’ says Vollmer. ‘I would like to know what it is.’"],
  ["Who asked for leave in September?", "‘Hungary is very beautiful in September,’ says Vollmer. He doesn't smile while he says it."],
];
export function imMeet() {
  const w = st4(), n = w.im.n; w.im.last = S.t; w.im.n++; save();
  if (n < 3) return play(["w4im1", "w4im2", "w4im3"][n], { scene: SCENE.dis(), ctx: { C: COLL[colleague()].n() }, t: ["The chief", "Two doors away", "Number twelve"][n], kick: `${turn().label} · „${imName(S)}“`,
    before: key => { if (n === 1) rel(colleague(), key === "true" ? -2 : key === "warn" ? 2 : 0); } });
  const q = ASK[(n - 3) % ASK.length];
  const O = [["Give him a name", "It is a true one.", { g: 2, c: -3 }, "You give him a name. He thanks you, as one thanks somebody for passing the salt, and he writes it down."],
    ["Give him nothing in particular", "Two full pages of it.", { g: 1, c: -1 }, "You talk for half an hour without saying anything. Vollmer files it under ‘reliable’."],
    ["Say that you don't know", "He will write that down too.", { c: 2, d: 3 }, "‘You don't know,’ says Vollmer, and he writes it down word for word. On paper it looks quite different."]];
  modal(`<div class="kicker">${esc(turn().label)} · „${esc(imName(S))}“</div><h1>${esc(q[0])}</h1><div class="result">${esc(q[1])}</div><div class="choices">${O.map((x, i) => `<button class="ch" data-i="${i}"><b>${esc(x[0])}</b><span>${esc(x[1])}</span></button>`).join("")}</div>`, m => {
    m.querySelectorAll(".ch").forEach(b => b.onclick = () => { const x = O[+b.dataset.i], e = { ...x[2] }; applyE(e); spendHalf(); save(); refresh();
      modal(`<div class="kicker">Dunckerstraße</div><h1>${esc(x[0])}</h1><div class="result">${esc(x[3])}</div>${chips(e)}<button class="next" id="nx">Wait five minutes, then leave</button>`, mm => mm.querySelector("#nx").onclick = () => { closeModal(); refresh(); checkOver(); }, { lock: true }); });
  }, { lock: true });
}

// ===================== 9 november 1989 aan de slagboom =====================
export function pke89(next) {
  const w = st4(); if (w.did.w4p89) return next(); w.did.w4p89 = S.t; w.k.pke++;
  play("w4p89", { scene: { ix: "op", op: { room: "office", figs: [fg("fig_stasi", "w4thi", [-1.2, -0.7], 0.8), fg("fig_arbeider", "w4man", [0.7, -1.1], -0.2), fg("fig_vrouw", "w4frau", [1.4, -0.7], -0.5)] } }, half: false, t: "Half past eleven", kick: "9 November 1989 · Bornholmer Straße", nx: "Continue →", after: () => next() });
}

// ===================== 1992 =====================
function row92() {
  const w = S.w4, F = S.flags; if (!w || !w.did || w.last === S.t) return null;
  const go = (id, scene, t, kick) => () => { closeSheet(); w.did[id] = S.t; w.last = S.t; save(); play(id, { scene, t, kick, after: () => {} }); };
  if (F.w4Sack && !w.did.w4m92) return { t: "Behind the coal", s: "The mail sack is still there. One bundle has an address in Wedding.", go: go("w4m92", SCENE.m92(), "Nineteen letters", "Wedding, third floor") };
  if (w.im && !w.did.w4i92 && S.t >= turnIndex("1992-mei")) return { t: "The doorbell", s: "Somebody is standing on the landing with a briefcase and a roll of peppermints.", go: go("w4i92", SCENE.dis(), "The cards", "Kollwitzstraße 12") };
  if ((F.w4RadIn || F.w4RadBack || F.w4RadCake || F.w4RadIn2 || F.w4RadWord || F.w4RadBack2) && !w.did.w4p92 && S.t >= turnIndex("1992-mei")) return { t: "Schönhauser Allee, the platform", s: "You are going into town. Somebody on the platform keeps looking at you.", go: go("w4p92", null, "The second booth", "U-Bahnhof Schönhauser Allee") };
  return null;
}

// ===================== regels in het tussenstuk, de epiloog en de eindes =====================
export function w4Lines(n) {   // de sprong naar Akte n
  const w = S.w4, F = S.flags, o = []; if (!w) return o;
  if (n === 3) {
    if (w.k && w.k.m) o.push(["Abteilung M", F.w4PagelPass ? "Frau Pagel had one answer from Wedding. She wrote back the same evening, and that letter went into the box with the others." : F.w4PagelHold || F.w4PagelNote ? "The handwriting expert came back from his course and was given another job. The box with Frau Pagel's letters is on a lower shelf now." : "Your loan to the sorting office ended with a handshake and a certificate about paper."]);
    if (w.k && w.k.pke) o.push(["Bornholmer Straße", F.w4RadIn ? "Thieme never mentioned the man with the cake. In 1978 he gave you his own copy of the regulations, with one page missing." : F.w4RadBack || F.w4RadCake ? "Rademacher applied for a permit every month until 1979. The answers are all the same length." : "Your loan to the passport control ended, and the jacket went to somebody with narrower shoulders."]);
    if (w.im) o.push([`„${imName(S)}“`, "Vollmer still pours the tea. Your colleagues have grown careful, and some of them are careful only with you."]);
    w.post = null;
  }
  if (n === 4) {
    if (F.w4Lift || F.w4Cross || F.w4Booth) o.push(["Hauptmann Thieme", "Is taken over by the Federal Border Guard in the autumn of 1990, like a thousand others. He stands at an airport now and looks at the photograph, then at the face, then at the photograph again."]);
    if (w.k && w.k.m && S.ch >= 3) o.push(["Abteilung M", "In November 1989 the rooms in the sorting offices were cleared and refurnished, so that nobody could see what they had been used for."]);
  }
  return o;
}
export function w4End() {   // eigen eindes (alleen als het spel gewoon uitloopt)
  const w = S.w4, F = S.flags, e = ((S.tunnel || {}).e92 || {});
  if (w && w.im) return "bron";
  if ((F.w4Lift || F.w4Cross) && (F.w4Told || F.w4Beside || F.w4Mother || F.w4Fetch)) return "slagboom";
  if (F.w4Posted || F.w4M92told) return "brieven";
  if (S.ch === 4 && S.own && S.own.keeper === "katrin" && e.katrin === "forgave" && S.gezin >= 45) return "tafel";
  if (S.dossier >= 75) return "paginas";
  if (S.gezin < 12) return "alleen";
  return null;
}
export const W4T = {
  bron: () => ["Your own cover name", `Two files exist in which you appear. In one of them you are the officer. In the other you are IM „${imName(S)}“, reliable, punctual, and prepared to report on persons close to him. ${S.flags.w4I92send ? "You sent the second one to the archive yourself. It is the shorter of the two, and it is the one that people ask about." : S.flags.w4I92keep ? "The cards are lying in your drawer, under the pension papers. Nobody knows, apart from a man who sells insurance." : "You wait for somebody to find the second one. In the meantime you are friendlier to your old colleagues than you used to be."}`],
  slagboom: () => ["The man at the barrier", "In every photograph of that night there are a few men in uniform at the edge of the crowd. You are one of them, half cut off by the frame. When people tell you where they were at half past eleven, you say that you were at work."],
  brieven: () => ["Delivered late", `${S.flags.w4Posted ? "For years letters turn up in the memoirs of strangers that arrived in the autumn of 1989 with a stamp from 1976. Nobody ever finds out who posted them." : "One sack takes you nine years. You go by U-Bahn, with a list, and you ring at every door. Some people shut it again, and some put the kettle on."} You were never a postman. It is the only part of your service that you talk about.`],
  tafel: () => ["One table, two writers", "You both wrote, for years, at the same kitchen table: you about others, and she about you. It takes until spring before either of you can laugh about it. Then Katrin buys a new typewriter ribbon, and you use it for the tax return."],
  paginas: () => ["More pages than anyone", "Your own file fills a trolley. The archivist asks you to come back for the second half on Thursday. Nobody else on your corridor was watched so thoroughly, and you spend the winter reading how carefully other people did your job."],
  alleen: () => ["A table for one", "You kept the job until the job was gone, and by then the flat was quiet. On Sundays you lay the table for one. In the hall there is a telephone that you are entitled to, after so many years on the waiting list of other people's calls."],
};
export function w4Fates() {   // „What became of them“
  const F = S.flags, o = [];
  if (F.w4PagelPass || F.w4PagelHold || F.w4PagelNote) o.push(["Frau Pagel, Raumerstraße", F.w4M92told ? "Her nineteen letters are in a biscuit tin in Wedding now, in the right order." : F.w4Posted ? "Her letters arrived in Wedding in 1989, four years after both sisters had died. A niece read them." : F.w4Burn ? "Stopped writing to her sister at the end of 1977. There is no trace of the letters." : "Stopped writing to her sister at the end of 1977, because no answer came. The letters lay in a cupboard."]);
  if (F.w4RadIn2) o.push(["Herr Rademacher", "Sat beside his mother for five hours, because somebody at a window had let him through. He told the story at the funeral, without the name, which he didn't know."]);
  else if (F.w4RadWord) o.push(["Herr Rademacher", "Learned later that a night nurse had told his mother that he was standing at the bridge. She had asked twice which side."]);
  else if (F.w4RadBack2) o.push(["Herr Rademacher", "Walked over the bridge on the evening of 9 November 1989 in the wrong direction, against the crowd. He went to Schönfließer Straße and looked at a bell with a new name on it."]);
  if (F.w4Mother) o.push(["The young woman at the window", "Was home by midnight. She kept the identity card with the stamp across her face, and framed it."]);
  if (F.w4ColTold && !F.w4ColWarn) o.push([COLL.matthes.n(), "Read in 1992 which colleague had answered the question about the canteen. He sent you a postcard with nothing written on it."]);
  return o;
}
