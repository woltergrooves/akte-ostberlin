// ===================== Spoor C · L1: ELKE RUN EEN ANDER LEVEN (L1-OPZET.md) =====================
// Bij een nieuw spel wordt een leven gedeeld: herkomst (ORIGIN), wie je opleidde (TRAINER), wat je op vraag 19 zou moeten invullen
// (SECRET), welke buren al voor een ander berichten, en per Akte welke zijmissies en kaartjes deze keer in de stapel zitten.
// De geschiedenis en de hoofdlijn blijven vast. Alles volgt uit het zaadje; `akte-lives-v1` onthoudt de laatste levens, zodat het
// volgende er niet op lijkt (ook een andere schrijver van je dossier en een ander zaadje voor de tunnelnacht).
// Staat: S.leven = { org, sec, tr, st: hidden|told, asked, log: [{t, txt}], plan: {beurt: kaart}, side: {vorgang: beurt|null}, nb: {pid: k1|berlin} }
// Oude saves hebben geen S.leven: dan verandert er niets.
import { STYLE_CARDS } from "./stijldata.js";   // L4
import { DECK, ORIGIN, Q19, SECRET, TRAINER } from "./levendata.js";
import { TURNS, generatePeople, makeRng, turnIndex } from "./data.js";
import { QUESTS, chooseKeeper } from "./quest.js";
import { startHunch } from "./hunch.js";   // L2
import { orgOpen } from "./startform.js";   // L3
import { startRelics } from "./relics.js";
import { sfx } from "./audio.js";
import { S, addLog, clamp, esc, inbox, save } from "./state.js";
import { closeModal, modal, refresh } from "./ui.js";

// ---------- wat er over de levens heen onthouden wordt ----------
const KEY = "akte-lives-v1", KEEP = 6;
export function lives() { try { const l = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
function putLives(l) { try { localStorage.setItem(KEY, JSON.stringify(l.slice(-KEEP))); } catch (e) { } }
// een kaartje dat in dit leven voorbijkwam (ook als het spel daarna wordt weggegooid)
function seen(id) { const l = lives(), c = l[l.length - 1]; if (!c || c.seed !== S.seed) return; c.ev = c.ev || []; if (!c.ev.includes(id)) { c.ev.push(id); putLives(l); } }
const before = () => { const l = lives(); return l.filter(x => !S || x.seed !== S.seed).pop() || null; };
// kiezen uit een lijst: liefst iets wat vorige keer niet voorbijkwam
export function preferNew(list, idOf = x => x.id) { const b = before(), old = new Set((b && b.ev) || []), n = list.filter(x => !old.has(idOf(x))); return n.length ? n : list; }

// ---------- de stapel zijmissies ----------
// Eén groep = wat bij elkaar hoort (deel 2 zonder deel 1 kan niet). Per Akte blijft er een aantal in de la; wat vorige keer in de la
// bleef, komt nu zeker. Vast blijven: de hoofdlijn, de Verschlusssachen (kuriosa.js; daarom zijn er sinds 22 dec meer in de la), de Volunteers (vol1–vol6) en wat aan een verhaalscène hangt.
const PILE = {
  1: { out: 3, g: [["adenauer"], ["pohl"], ["t5a"], ["ear"], ["pig"]] },
  2: { out: 3, g: [["tel"], ["spandau"], ["brandt"], ["m25"], ["zwei"], ["w76"], ["gift"]] },
  3: { out: 6, g: [["cast"], ["hn1", "hn2"], ["cocci"], ["w87"], ["hv1", "hv2"], ["nine"], ["cards"], ["cloth"], ["dice"], ["youth"], ["bulb"], ["verse"]] },
};
// teksten zonder datum mogen een maand schuiven
const SHIFT = { adenauer: "1962-jan", tel: "1976-jul" };
const shuffle = (a, r) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
export function dealSide(r, last) {
  const side = {}, old = new Set((last && last.out) || []);
  for (const ch of [1, 2, 3]) {
    const P = PILE[ch], can = shuffle(P.g.filter(g => !old.has(g[0]) && !(g[0] === "w87" && side.w76 === null)), r);   // minstens één reis naar het Westen per leven
    can.slice(0, P.out).forEach(g => g.forEach(id => { side[id] = null; }));
  }
  for (const id in SHIFT) if (side[id] === undefined && r() < 0.5) side[id] = SHIFT[id];
  return side;
}
// wanneer een Vorgang in dit leven begint (null = deze keer niet)
export const dueFrom = d => { const s = S && S.leven && S.leven.side; return s && d.id in s ? s[d.id] : d.from; };

// ---------- een leven delen ----------
const pick = (a, r) => a[Math.floor(r() * a.length)];
export function dealLife(seed, last, force = {}) {
  const r = makeRng((seed % 1e9) + 40961); for (let i = 0; i < 5; i++) r();
  const o0 = pick(orgOpen(), r), org = ORIGIN[force.org] ? force.org : o0, sec = pick(Object.keys(SECRET).filter(k => !SECRET[k].not.includes(org)), r), t0 = pick(Object.keys(TRAINER), r), tr = TRAINER[force.tr] ? force.tr : t0;   // L3: zelf gekozen op het formulier
  return { org, sec, tr, st: "hidden", asked: false, log: [], side: dealSide(r, last), plan: planOf(r, org, sec, tr, last), nb: {} };
}
// de kaartjes per Akte op de maanden; de tunnelmaand, de eerste maand en de herfst van 1989 blijven vrij
const MONTHS = { 1: ["1961-sep", "1961-okt", "1962-jan", "1962-aug"], 2: ["1976-jul", "1976-nov", "1976-dec", "1977-aug", "1977-okt"], 3: TURNS.filter(t => t.ch === 3 && !t.late && !t.skip && t.key !== "1983-mrt" && t.key !== "1989-sep").map(t => t.key) };
function planOf(r, org, sec, tr, last) {
  const plan = {}, old = new Set((last && last.ev) || []);
  for (const ch of [1, 2, 3]) {
    let free = shuffle(MONTHS[ch], r);
    const put = (id, at) => { const m = free.find(k => !at || at.includes(k)); if (!m) return; plan[m] = id; free = free.filter(k => k !== m); };
    const s = SECRET[sec]["hid" + ch]; put(`sec:${sec}:${ch}`, s.at || (ch === 3 ? MONTHS[3].filter(k => k > "1984" && k < "1987") : null));   // eerst wat aan een maand vastzit
    put(`org:${org}:${ch}`); if (ch === 2) put(`tr:${tr}`);
    const deck = shuffle(DECK[ch] || [], r); [...deck.filter(c => !old.has("deck:" + c.id)), ...deck.filter(c => old.has("deck:" + c.id))].forEach(c => put("deck:" + c.id, c.at));
  }
  return plan;
}
// het zaadje voor een nieuw spel: niet dezelfde herkomst, opleider, geheim, schrijver en tunnelkant als de vorige keer
export function pickSeed(rnd, free) {
  const last = lives().pop(); let best = null, top = -1;
  for (let i = 0; i < 80; i++) {
    const seed = Math.floor(rnd() * 1e9); if (!last) return seed;
    const L = dealLife(seed, last); let n = (L.org !== last.org) + (L.sec !== last.sec) + (L.tr !== last.tr) + (seed % 2 !== last.seed % 2);
    if (n < 4) { if (n > top) { top = n; best = seed; } continue; }
    n += free || !last.keeper || chooseKeeper({ seed, people: generatePeople(seed) }) !== last.keeper;
    if (n > top) { top = n; best = seed; } if (n === 5) break;
  }
  return best;
}
// in newGame, na enterChapter: het leven op de spelstand zetten
export function startLife(o = {}) {
  const last = lives().pop() || null, L = S.leven = dealLife(S.seed, last, o), O = ORIGIN[L.org];
  for (const k in O.rep) S.rep[k] = clamp(S.rep[k] + O.rep[k]);
  for (const k in O.e || {}) S[k] = clamp(S[k] + O.e[k]);
  for (const k in O.inv || {}) S.inv[k] = (S.inv[k] || 0) + O.inv[k];
  S.sk[TRAINER[L.tr].sk] += 1;   // een vaardigheid uit je eerste jaar, gratis
  // buren die al voor een ander berichten: één tot drie, nooit iemand met een rol in het verhaal
  const r = makeRng((S.seed % 1e9) + 7331), c = shuffle(S.people.filter(p => /^p\d/.test(p.id) && !p.role && !p.haxx && !p.family && !p.cast), r), n = 1 + Math.floor(r() * 3);
  c.slice(0, n).forEach((p, i) => { L.nb[p.id] = (i + S.seed) % 2 ? "k1" : "berlin"; });
  startHunch(); startRelics(o.relic);   // L2, L3
}
// het leven in het lijstje over de spellen heen (na chooseKeeper)
export function logLife() { const L = S.leven; if (!L) return; putLives([...lives(), { seed: S.seed, org: L.org, sec: L.sec, tr: L.tr, keeper: (S.own || {}).keeper || null, out: Object.keys(L.side).filter(k => L.side[k] === null), ev: [] }]); }

// ---------- de kaartjes ----------
const CARD = {};
const card = (id, c, o = {}) => { CARD[id] = { ...c, ...o, id, choices: c.choices.map(x => ({ ...x, fx: (s, A, ctx) => { if (x.fx) x.fx(s, A, ctx); note(x.l); } })) }; };
Object.entries(ORIGIN).forEach(([k, o]) => o.cards.forEach((c, i) => card(`org:${k}:${i + 1}`, c)));
Object.entries(TRAINER).forEach(([k, o]) => card(`tr:${k}`, o.card));
Object.entries(SECRET).forEach(([k, o]) => { [1, 2, 3].forEach(n => card(`sec:${k}:${n}`, o["hid" + n])); card(`sec:${k}:1t`, o.told1); });
Object.values(DECK).flat().forEach(c => card("deck:" + c.id, c));
STYLE_CARDS.forEach(c => card("stijl:" + c.id, c));   // L4
export const levenCard = id => CARD[id];
export const levenCards = () => Object.keys(CARD);
function note(l) { if (l && S.leven) S.leven.log.push({ t: S.t, txt: l }); }
// het kaartje van deze maand, of null (dan geldt de gewone stapel uit events.js)
export function levenDraw() {
  const L = S.leven; if (!L || S.civ) return null;
  let id = L.plan[TURNS[S.t].key]; if (!id) return null;
  if (id.startsWith("sec:") && L.st === "told") { if (!id.endsWith(":1")) return null; id += "t"; }   // opgeschreven: Kessler maakt er één keer gebruik van
  if (!CARD[id] || S.fired[id]) return null;
  S.fired[id] = true; seen(id); return id;
}
export const levenSeen = id => { if (S.leven) seen(id); };

// ---------- wat je herkomst doet ----------
export const originTalk = p => { const O = S.leven && ORIGIN[S.leven.org]; return O && p ? O.talk(p) : 0; };
export function originRow(p) { const n = originTalk(p); if (!n || S.civ || p.status !== "vrij") return ""; return `<dt>About you</dt><dd>${esc(n > 0 ? ORIGIN[S.leven.org].you : "knows whose son you are, and says less")} <span class="tag${n > 0 ? "" : " amber"}">talks ${n > 0 ? "more" : "less"} easily</span></dd>`; }

// ---------- buren die al voor een ander berichten ----------
export const nbOf = p => (S.leven && p && S.leven.nb[p.id]) || null;
export function nbCard(p) {   // antwoord van Abteilung XII in een Vorlauf
  const k = nbOf(p); if (!k) return null; const he = p.sex === "f" ? "she" : "he";
  p.nbSeen = true; addLog(p, k === "k1" ? "Registered with the Kriminalpolizei" : "Registered with another department in Berlin");
  return k === "k1" ? `The index card comes back with a blue tab: ‘Registered with the Kriminalpolizei, working area 1.’ You ring them. A friendly voice says that ${he} has been reporting to them for some time, on Thursdays, and that they would like to keep it that way.`
    : `The index card comes back with a green tab: ‘Registered with another department, Berlin.’ You ring them. ‘That one is ours,’ says a colleague you have never met. ‘What does ${he} say about you, by the way? No, better not. Forget that I asked.’`;
}
export function nbArrest(p) {   // je hebt een bron van een ander opgepakt
  const k = nbOf(p); if (!k || p.nbHit) return null; p.nbHit = true;
  inbox("warn", "The wrong one", `${k === "k1" ? "The Kriminalpolizei" : "Another department in Berlin"} would like to know why you have arrested ${p.name}. ${p.sex === "f" ? "She" : "He"} had been reporting to them. They had told Abteilung XII, and Abteilung XII would have told you, if you had asked. (Favour −4)`, p.id);
  return { g: -4 };
}

// ---------- de vragenlijst: het eerste scherm van een nieuw spel ----------
const FATHER = () => ORIGIN[S.leven.org].father;
function formHTML(open) {
  const L = S.leven, X = SECRET[L.sec], T = TRAINER[L.tr];
  const row = (n, q, a) => `<div class="lvq"><small>${esc(n)} ${esc(q)}</small><p>${a}</p></div>`;
  return `<div class="lvform">${row("7.", "Father", esc(FATHER()))}${row("9.", "Brothers and sisters", "Thomas, born in 1937. Studies engineering.")}${row("14.", "Training", `${esc(T.n)}, one year. ${esc(T.l)}.`)}
    ${row("19.", Q19.replace(/^19\. /, ""), open ? `<span class="lvblank"></span>` : L.st === "told" ? esc(X.form) : `<span class="lvblank"></span><em class="lvpen">${esc(X.short)}. Only you know that this line is empty.</em>`)}</div>`;
}
export function lifeIntro(done) {
  const L = S && S.leven; if (!L || L.asked || S.ch !== 1 || S.t !== 0) return done();
  const X = SECRET[L.sec], O = ORIGIN[L.org];
  modal(`<div class="kicker">Personalfragebogen · 1961</div><h1>${esc(O.t)}</h1><p class="note">Kader wants the form back before you start. Most of it is filled in already.</p>${formHTML(true)}
    <div class="result">${esc(X.ask)}</div>
    <div class="choices"><button class="ch" data-lv19="1"><b>Write it down</b><span>Favour −4. Kessler will know, and he will make use of it.</span></button><button class="ch" data-lv19="0"><b>Leave the line empty</b><span>Nobody knows. For now.</span></button></div>
    <p class="note">${esc(O.d)} ${esc(TRAINER[L.tr].d)}</p>`,
    m => m.querySelectorAll("[data-lv19]").forEach(b => b.onclick = () => {
      L.asked = true; if (b.dataset.lv19 === "1") { L.st = "told"; S.gunst = clamp(S.gunst - 4); L.log.push({ t: S.t, txt: `Question 19 answered: ${X.form}` }); } else L.log.push({ t: S.t, txt: "Question 19 left empty." });
      sfx.stamp(); save(); refresh(); closeModal(); done();
    }), { lock: true });
}
// Kaderakte › Questionnaire
export function levenKaderHTML() {
  const L = S.leven; if (!L) return `<p class="kmuted">The questionnaire is with Kader. It has been with Kader for years.</p>`;
  const O = ORIGIN[L.org], T = TRAINER[L.tr];
  return `${formHTML(false)}<p class="kmuted">${esc(O.d)} ${esc(T.d)}</p>
    <h3>Added later</h3><ol class="ksvc">${L.log.slice().reverse().map(x => `<li><span class="kd">${esc((TURNS[x.t] || TURNS[0]).label)}</span><span class="kt">${esc(x.txt)}</span></li>`).join("") || "<li><span class='kt'>Nothing yet.</span></li>"}</ol>`;
}

// ---------- tussenstuk en eindscherm ----------
export function levenLines(n) {   // „what became of them“: één regel over de vragenlijst
  const L = S.leven; if (!L || n > 3) return [];
  return [["Question nineteen", L.st === "told" ? (n === 2 ? "It is in your file, with a date on it. Kessler mentions it about once a year, as one mentions a birthday." : "It has been typed out afresh three times, for new forms. Each time it sounds a little worse.") : n === 2 ? "Still an empty line. In fourteen years nobody has asked you about it. You have noticed that nobody has asked." : "Still an empty line. The form has been replaced twice, and you have left it empty three times now."]];
}
export function levenEnd() {
  const L = S.leven; if (!L) return []; const out = [];
  out.push(["Question nineteen", SECRET[L.sec][L.st === "told" ? "told" : "hid"]], ["Where you came from", ORIGIN[L.org].end]);
  const nb = Object.keys(L.nb).map(id => S.people.find(p => p.id === id)).filter(p => p && p.status !== "gevlucht").slice(0, 3);
  if (nb.length) out.push(["In the same street", `${nb.map(p => p.name).join(nb.length > 2 ? ", " : " and ").replace(/, ([^,]*)$/, " and $1")} had been reporting too, all those years, to somebody else. Nobody in the building had compared notes, and neither had the departments.`]);
  return out;
}
// welke Vorgänge van een Akte in dit leven meedoen (voor de test en voor L2)
export const pileOf = ch => QUESTS.filter(d => d.kind === "side" && TURNS[turnIndex(d.from)] && TURNS[turnIndex(d.from)].ch === ch && dueFrom(d) !== null).map(d => d.id);
