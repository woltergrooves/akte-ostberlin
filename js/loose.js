// ===================== W1c: LOSSE EINDJES =====================
// Een gewoonte die niet klopt: steeds dezelfde vreemde deur, twee mensen die elkaar nooit groeten. Niemand geeft er opdracht
// voor; je ziet het op straat, of je ziet het niet. Eén keer gezien = het valt je op. Nog een dag (of te voet gevolgd) = het
// klopt niet: dan staat het in het Dienstbuch onder *Loose ends* en kun je gaan kijken (kost dat dagdeel). Dan een gesprek
// (talksL.js), drie uitkomsten, een regel in de volgende maand en soms na de sprong.
// S.loose[id] = { who: [pid, pid2?], s: 0 ongezien | 1 opgevallen | 2 klopt niet | 3 klaar, days: [datum], end, t, told }
import { popup } from "./popup.js";
import { BUILDINGS, makeRng, turnIndex } from "./data.js";
import { P, S, addLog, esc, free, inbox, save, turn, world } from "./state.js";
import { PARTS, PART_L, clockOn, spendTime, today } from "./clock.js";
import { applyE, chips } from "./rules.js";
import { closeModal, closeSheet, modal, refresh, setMode, toast } from "./ui.js";
import { ops3D } from "./ops.js";
import { walkThere } from "./map.js";
import { stage, staging } from "./scene.js";
import { figOf } from "./net.js";
import { talk } from "./talk.js";
import { TALKSL } from "./talksL.js";
import { sfx } from "./audio.js";

const PT = { morning: "morning", day: "day", dusk: "evening" };
const has = (p, t) => p.traits.includes(t);
const inB = id => BUILDINGS.some(b => b.id === id);
const lover = (a, b) => S.links.some(l => l.k === "affaire" && (l.a === a.id && l.b === b.id || l.a === b.id && l.b === a.id));
const roomOp = (room, n = 1) => () => ({ ix: "op", op: { room, figs: [{ fig: S.looseFig.a, at: [n > 1 ? -1.2 : 0.3, -1.0], ry: n > 1 ? 0.5 : -0.2 }, ...(n > 1 ? [{ fig: S.looseFig.b, at: [1.4, -0.5], ry: 2.6 }] : [])] } });

// from/to: eerste en laatste maand · tod + to: waar {A} (en {B}) heen gaat · ok/sort: wie past erbij · at: waar je hem aanspreekt
// on: uitkomsten waarna de gewoonte gewoon doorgaat
const LOOSE = {
  lamp61: {
    ch: 1, from: "1961-sep", to: "1962-jan", tod: "dusk", dest: "kollwitz", n: 1, on: ["leave", "help"], at: [-28.5, 3.3, 1.5],
    title: "The light on the third floor", label: "Third floor, the light", go: "Go up", where: "Your own house, third floor",
    ok: p => p.home !== "kollwitz", scene: roomOp("flat"),
    one: "<b>{A}</b> goes in at your own front door. {He} doesn't live there.",
    two: "{A} again, at your own front door, with {his} own key. {He} lives somewhere else. A minute later a light goes on, on the third floor.",
    pohl: "‘The Lehnerts have their light on again. Every evening, at six. Such quiet people. I haven't heard a step since August.’",
    after: { rep: "There is a new name on the bell on the third floor. {A} takes the other side of the street now, after six.", leave: "The light on the third floor still goes on at six. Herr Pohl says that is what he has always liked about the Lehnerts. Regular.", help: "On Thursday the third floor was dark. Herr Pohl is glad. It does them good, he says, to get out." },
    later: { leave: "Kept a light on for the neighbours through two winters. In 1964 a card came from Wedding, asking after the cactus.", help: "Kept a light on for the neighbours through two winters, except Thursdays. In 1964 a card came from Wedding, asking after the cactus." },
  },
  cross62: {
    ch: 1, from: "1962-aug", to: "1962-sep", tod: "day", dest: "kplatz", n: 2, back: true, on: ["rep", "wall", "leave"], at: [-18.5, 2.5, 1.5],
    title: "Two people who never greet", label: "The two on the wall", go: "Sit down between them", where: "Kollwitzplatz, the wall",
    ok: p => p.work && inB(p.work), pair: (a, b) => a.home !== b.home && a.work !== b.work && !lover(a, b), scene: () => "kplatz",
    one: "<b>{A}</b> sits on the wall, at one end. {B} sits at the other. They don't greet each other.",
    two: "{A} at one end of the wall, {B} at the other. They look at the trees. One of them puts down a folded newspaper. Five minutes later the other picks it up.",
    pohl: "‘There are two who eat their sandwiches on the square, Herr Nachbar. Same wall, same time. Never a word. I do like manners, but that isn't manners.’",
    after: { rep: "Kessler closes the matter of the dead letter box. Contents, according to the final report: a prize competition. Entered twice.", wall: "{A} and {B} sit at the same end of the wall now. There is only one pencil left. They take turns.", leave: "{A} and {B} say good afternoon to each other now. Then they do the crossword, one across, one down, and say goodbye." },
    later: { rep: "Were observed for six weeks in 1962. Never knew. Never finished the crossword either.", wall: "Still does the crossword with {B}. {He} goes down now. It made a change.", leave: "Still does the crossword with {B}. They are on first-name terms since 1969." },
  },
  choir76: {
    ch: 2, from: "1976-apr", to: "1976-nov", tod: "dusk", dest: "kerk", n: 1, on: ["hold", "stay"], at: [-37.0, 22.0, 1.7],
    title: "A comrade at the church door", label: "The cellar door", go: "Go down to the cellar", where: "Zionskirche, the cellar",
    ok: p => !has(p, "kerk") && p.work !== "kerk" && p.age >= 28, sort: p => has(p, "loyaal") ? 0 : 1, scene: roomOp("cellar"), trait: "loyaal",
    one: "<b>{A}</b> goes into the Zionskirche. {He} looks round first. People who belong there don't.",
    two: "{A} at the church again. There is a pinhole in {his} lapel, where the Party badge was this morning.",
    pohl: "‘I met {A} with a bunch of radishes. From the allotment. Very clean, for radishes. They still had the shop's rubber band on.’",
    after: { rep: "{A} has been seen at the greengrocer's, not buying radishes.", hold: "{A} greets you first now, from across the street, and asks whether you need anything from the allotment.", stay: "There was a concert in the Zionskirche. You weren't there. Somebody has left a bunch of radishes on your desk, with the rubber band on." },
    later: { rep: "Left the choir in 1976. Took an allotment in 1978, a real one. Nothing grows in it.", hold: "Branch secretary since 1980. Still brings radishes to the meetings.", stay: "Branch secretary since 1980. Still brings radishes to the meetings. Still sings." },
  },
  bath77: {
    ch: 2, from: "1976-dec", to: "1977-okt", tod: "dusk", dest: "lychener", n: 2, on: ["take"], at: [-28.5, -15.75, 1.5],
    title: "Twenty minutes apart", label: "The third-floor landing", go: "Go up", where: "Lychener Straße 40, the stairs",
    ok: p => p.home !== "lychener", pair: (a, b) => a.home !== b.home || a.work !== b.work, scene: () => ({ ix: "stairs", bid: "lychener" }),
    one: "<b>{A}</b> goes into Lychener Straße 40 with a bag. {He} doesn't live there. {B} is waiting at the corner, looking at a clock that has stopped.",
    two: "Lychener Straße 40. {A} goes in with a bag, then {B}, twenty minutes later. They come out with red faces and don't know each other.",
    pohl: "‘They go to Lychener Straße of an evening. One after the other, with bags. I said to myself, Pohl, that's either the resistance or a raffle.’",
    after: { rep: "The queue at the public baths in Oderberger Straße has grown longer. {A} is in it, with a bag.", take: "Ten to eight on Tuesdays. Zabel has put your name on the rota, between ‘Krause, 2 pers.’ and ‘Widow, no bubbles’.", form: "The bathing community of Lychener Straße 40 has had its first general meeting. Everybody sat a little apart." },
    later: { rep: "Moved to Marzahn in 1980. Asked one question before signing: whether the bath was on the plan.", take: "Moved to Marzahn in 1980, with a bathroom. Came back on Tuesdays for a while. It wasn't the same without the stairs.", form: "Treasurer of the bathing community until 1981. The boiler was approved. The house was then due for renovation." },
  },
  flat83: {
    ch: 3, from: "1983-mrt", to: "1984-sep", tod: "dusk", dest: "cafe", n: 2, home: true, on: ["none"], at: [-18.1, -6.4, 1.6],
    title: "The same front door", label: "A table in the Mosaik", go: "Go in and sit down", where: "Café Mosaik",
    ok: p => p.age >= 28 && p.age <= 62 && p.work !== "cafe", pair: (a, b) => a.home === b.home && a.sex !== b.sex && Math.abs(a.age - b.age) <= 16 && !lover(a, b), scene: roomOp("cafe", 2),
    one: "<b>{A}</b> goes into the Mosaik. A minute later {B} does. They came out of the same front door.",
    two: "{A} and {B} again. The same front door, the same café, a minute apart. One sits by the door and one by the stove. They have not looked at each other once. That takes practice.",
    pohl: "‘I know two who live behind one door and go out one after the other. Every evening. I ask myself who's minding the stove.’",
    after: { tell: "{A} and {B} take turns at the Mosaik now. Whoever is at home leaves the light on in the hall for the other.", word: "{B} has moved out. {A} has the flat to {self} now. {He} still spends {his} evenings at the Mosaik. {He} has moved to the table by the stove.", none: "{A} by the door, {B} by the stove. The waitress has stopped asking." },
    later: {},
  },
  work85: {
    ch: 3, from: "1985-mrt", to: "1987-jun", tod: "morning", also: "day", dest: "kplatz", n: 1, on: ["day"], at: [-18.5, 2.5, 1.5],
    title: "Ten to seven", label: "The briefcase", go: "Sit down beside {him}", where: "Kollwitzplatz, the wall",
    ok: p => p.work && inB(p.work) && p.work !== "kerk" && p.age >= 30 && p.age <= 60 && !has(p, "loyaal"), sort: p => has(p, "ausreise") ? 0 : 1, scene: () => "kplatz",
    one: "<b>{A}</b> sits down on the wall at Kollwitzplatz, with a briefcase. It is a working day.",
    two: "{A} on the wall again, with the briefcase, in working hours. {He} eats a sandwich at nine, when the others do, wherever the others are.",
    pohl: "‘Ten to seven, every morning, with the briefcase. You can set your watch by {A}. I only wonder that {he} never takes the tram.’",
    after: { rep: "{A} works nights at the laundry. In the morning {he} comes up the stairs when everybody else is going down. Nobody can tell the time by it.", cem: "{A} has work: the parish cemetery, hedges and paths. {He} leaves at ten to seven. Without the briefcase.", day: "{A} still leaves at ten to seven. It rained on Tuesday. {He} had an umbrella with {him}, like anybody on the way to work." },
    later: {}, trait: "ausreise",
  },
  watch88: {
    ch: 3, from: "1988-jan", to: "1989-sep", tod: "dusk", dest: "kplatz", n: 1, on: ["dict", "light"], at: [-18.5, 2.5, 1.5],
    title: "Somebody on the wall", label: "The exercise book", go: "Sit down beside {him}", where: "Kollwitzplatz, the wall",
    ok: p => p.home !== "kollwitz" && p.age <= 45 && !has(p, "punk"), sort: p => p.age, scene: () => "kplatz",
    one: "<b>{A}</b> is sitting on the wall at Kollwitzplatz. {He} is doing homework, by the look of it. In the dark.",
    two: "{A} on the wall again, with {his} exercise book. You follow {his} eyes across the street and up the front of the house. Then you count the windows. Then you count them again.",
    pohl: "‘There's somebody sits on the square of an evening and looks at our house. I waved. One does, between colleagues.’",
    after: { dict: "{A}'s exercise book is nearly full. You read the last page before {he} hands it in, and correct a comma.", light: "The kitchen lamp stays on until eleven. {A} has put the collar up. On Friday you find {him} a cushion. Herr Pohl recommends one.", take: "The new one on the wall has better eyesight and no brother. He doesn't look away when you look." },
    later: {},
  },
};

// ---------- namen en voornaamwoorden ----------
const pr = (p, n = "") => { const f = p.sex === "f"; return { ["He" + n]: f ? "She" : "He", ["he" + n]: f ? "she" : "he", ["him" + n]: f ? "her" : "him", ["his" + n]: f ? "her" : "his", ["self" + n]: f ? "herself" : "himself" }; };
function ctxOf(id) {
  const x = S.loose[id], a = P(x.who[0]), b = x.who[1] && P(x.who[1]);
  return { A: a.name, F: a.fn, ...pr(a), v: a.sex === "f" ? "altos" : "basses", ...(b ? { B: b.name, G: b.fn, ...pr(b, "2") } : {}) };
}
const fill = (t, c) => String(t).replace(/\{(\w+)\}/g, (m, k) => c[k] != null ? c[k] : m);

// ---------- wie en wanneer ----------
const open = p => p && free(p) && !p.family && !p.secretIM;
const fits = (L, t = S.t) => L.ch === S.ch && t >= turnIndex(L.from) && t <= turnIndex(L.to);
function castLoose(id) {
  const L = LOOSE[id], r = makeRng((S.seed || 1) * 7 + turnIndex(L.from) * 101 + (S.looseN = (S.looseN || 0) + 1)), busy = new Set(Object.values(S.loose).flatMap(x => x.who));
  // in de straat lopen alleen de gewone bewoners; de verhaalpersonages hebben hun eigen geheimen
  const c = S.people.filter(p => /^p\d/.test(p.id) && open(p) && p.status === "vrij" && !busy.has(p.id) && p.age >= 20 && L.ok(p)).map(p => [p, (L.sort ? L.sort(p) * 10 : 0) + r()]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  if (L.n === 1) return c[0] ? [c[0].id] : null;
  for (const a of c) { const b = c.find(q => q !== a && L.pair(a, q)); if (b) return [a.id, b.id]; }
  return null;
}
// elke maand (turn.js startTurn) en lui bij de eerste vraag: nieuwe eindjes klaarzetten, verlopen sluiten
function looseMonth() {
  if (!S || S.civ) return; S.loose = S.loose || {};
  for (const id in LOOSE) {
    const L = LOOSE[id], x = S.loose[id];
    if (x && x.s === 3) {   // wat er van werd: één regel, de maand erna
      if (!x.told && x.t < S.t && L.ch === S.ch) { x.told = 1; const t = L.after[x.end]; if (t && x.who.every(q => P(q))) inbox("life", L.title, fill(t, ctxOf(id)), x.who[0]); }
      continue;
    }
    if (!fits(L)) { if (x && x.s < 3) { if (x.s > 0) x.gone = 1; else delete S.loose[id]; } continue; }
    if (x && x.who.every(q => open(P(q)))) continue;
    const who = castLoose(id); if (who) S.loose[id] = { who, s: 0, days: [] }; else delete S.loose[id];
  }
  S.looseT = S.t;
}
const ready = () => { if (!S || S.civ || S.over || !clockOn()) return false; if (S.looseT !== S.t) looseMonth(); return true; };
const going = id => { const x = (S.loose || {})[id], L = LOOSE[id]; return x && !x.gone && L.ch === S.ch && (x.s < 3 ? fits(L) : L.on.includes(x.end)) && x.who.every(q => open(P(q))); };
const dayOk = L => !(L.tod !== "dusk" && today() && today().free);   // overdag alleen op werkdagen
// residents.js: waar gaat deze bewoner nu écht heen? null = zijn gewone ritme
function looseAt(p, tod) {
  if (!ready()) return null;
  for (const id in LOOSE) { const L = LOOSE[id]; if ((L.tod !== tod && L.also !== tod) || !going(id) || !dayOk(L)) continue; const i = S.loose[id].who.indexOf(p.id); if (i >= 0) return { id, i, s: S.loose[id].s, to: L.dest, back: !!L.back, home: !!L.home, main: L.tod === tod }; }
  return null;
}

// ---------- opvallen ----------
const dkey = () => today().d;
// iemand uit een los eindje is gezien bij zijn deur; sure = te voet gevolgd. Geeft true als het een los eindje was
function looseSeen(p, tod, sure) {
  const l = looseAt(p, tod); if (!l || !l.main) return false;
  const x = S.loose[l.id], L = LOOSE[l.id]; if (x.s >= 2) return false;
  const d = dkey(), isNew = !x.days.includes(d); if (!isNew && !sure) return true;
  if (isNew) x.days.push(d);
  const c = ctxOf(l.id);
  if (x.days.length >= 2 || sure) { x.s = 2; x.who.forEach(q => addLog(P(q), `Something doesn't fit: ${L.where}`)); save(); if (!sure) tell(l.id); }
  else { x.s = 1; save(); sfx.paper(); toast(fill(L.one, { ...c, A: esc(c.A), B: esc(c.B || "") }), 6000); }
  return true;
}
function tell(id) {
  const L = LOOSE[id];
  if (document.querySelector("#modal").classList.contains("open") || document.body.classList.contains("ops")) return popup({ k: "clue", kicker: "Something does not fit", title: L.title, sub: "Dienstbuch, under Loose ends." });
  sfx.type(4); modal(`<div class="kicker">Nobody asked</div><h1>${esc(L.title)}</h1><div class="result">${esc(fill(L.two, ctxOf(id)))}</div><p class="note">There is no order for this and no file. It is in your Dienstbuch, under Loose ends. You can look into it ${L.tod === "day" ? "in the lunch hour" : `in the ${PT[L.tod]}`}, or leave it alone.</p><button class="next" id="nx">Walk on</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); refresh(); });
}
const looseText = (p, tod) => { const l = looseAt(p, tod); return l && l.main && S.loose[l.id].s < 3 ? fill(LOOSE[l.id].two, ctxOf(l.id)) : null; };
// Pohl ziet alles; hij zegt het alleen niet rechtuit
function loosePohl() {
  if (!ready()) return null; const id = Object.keys(LOOSE).find(k => going(k) && S.loose[k].s < 2);
  return id ? fill(LOOSE[id].pohl, ctxOf(id)) : null;
}

// ---------- gaan kijken ----------
const list = s => ready() ? Object.keys(LOOSE).filter(id => S.loose[id] && S.loose[id].s === s && going(id)) : [];
const PI = p => PARTS.indexOf(p);
// staat er nu iets open op dit dagdeel?
function looseNow() { if (!ready() || S.day.over) return null; const id = list(2).find(k => PT[LOOSE[k].tod] === S.day.part && dayOk(LOOSE[k])); return id ? { id, ...LOOSE[id] } : null; }
const canToday = L => !S.day.over && dayOk(L) && PI(PT[L.tod]) >= PI(S.day.part);
// tik je op de bewoner zelf terwijl er iets openstaat, dan gaat het daarover (wijk.js walkerCard)
const looseWho = pid => { const x = looseNow(); return !!x && S.loose[x.id].who.includes(pid) && S.loose[x.id].skip !== dkey(); };
function goLook(id) {
  const L = LOOSE[id]; if (!canToday(L)) return toast(dayOk(L) ? "Not any more today. Tomorrow, perhaps." : "Not on a free day. Even a riddle has working hours.");
  closeSheet(); S.day.part = PT[L.tod]; save(); refresh();
  if (!ops3D()) return looseCard();
  setMode("district"); walkThere(L.at[0], L.at[1], fill(L.label, ctxOf(id)));
}
// regel in het dagplan: alleen wat je zelf ontdekt hebt, en alleen als het dagdeel verder leeg is
function looseRow(part) {
  if (!ready()) return null; const id = list(2).find(k => PT[LOOSE[k].tod] === part && canToday(LOOSE[k]) && S.loose[k].skip !== dkey()); if (!id) return null;
  return { t: LOOSE[id].title, s: `Nobody asked. ${LOOSE[id].where}.`, go: () => goLook(id) };
}
function syncLoose() { const x = looseNow(); return x ? [{ id: "loose", x: x.at[0], z: x.at[1], r: x.at[2], label: x.label }] : []; }
// Dienstbuch, tab Auftrag
function looseHTML() {
  const a = list(2), b = list(1); if (!a.length && !b.length) return "";
  return `<div class="kicker dbsec">Loose ends · nobody asked</div>` + a.map(id => { const L = LOOSE[id], c = canToday(L); return `<button class="act dbrow" data-loose="${id}" ${c ? "" : "disabled"}><b>${esc(L.title)}</b><span>${esc(fill(L.two, ctxOf(id)))}<br><b>${c ? `${PART_L[PT[L.tod]]} · ${esc(L.where)}` : `${PART_L[PT[L.tod]]}s${L.tod === "dusk" ? "" : ", working days"}. Not today.`}</b></span></button>`; }).join("")
    + b.map(id => `<p class="note">Seen once: ${fill(LOOSE[id].one, Object.fromEntries(Object.entries(ctxOf(id)).map(([k, v]) => [k, esc(v)])))} It may be nothing.</p>`).join("");
}
function looseCard() {
  const x = looseNow(); if (!x || staging() || document.body.classList.contains("ops")) return; sfx.click(); const c = ctxOf(x.id);
  modal(`<div class="kicker">${esc(x.where)} · nobody asked</div><h1>${esc(x.title)}</h1><div class="result">${esc(fill(x.two, c))}</div>
    <button class="act" id="lgo"><b>${esc(fill(x.go, c))} <em>this part of the day</em></b><span>No order, no manpower, no file number.</span></button><button class="next ghost" id="nx">Walk on</button>`, m => {
    m.querySelector("#lgo").onclick = () => { closeModal(); run(x.id); };
    m.querySelector("#nx").onclick = () => { S.loose[x.id].skip = dkey(); save(); closeModal(); refresh(); };
  });
}
function run(id) {
  const L = LOOSE[id], x = S.loose[id], T = TALKSL[id], c = ctxOf(id); if (x.s !== 2) return;
  S.looseFig = { a: figOf(P(x.who[0])), b: x.who[1] ? figOf(P(x.who[1])) : "fig_burger" };
  const inside = typeof L.scene() === "object";
  stage(L.scene(), () => talk(T, { ctx: c, done: (key, e, said, en) => {
    x.s = 3; x.end = key; x.t = S.t; const E = en || {};
    const who = x.who.map(P); who.forEach(p => { p.pages += 2; addLog(p, `${L.title}: ${key === "rep" ? "reported" : "you looked into it yourself"}`); });
    if (key === "rep") who.forEach(p => { p.fear = Math.min(100, (p.fear || 0) + 15); p.dis = Math.min(95, p.dis + 6); });
    if ((id === "lamp61" && key === "help") || (id === "choir76" && key === "hold") || (id === "work85" && key === "cem")) who[0].owes = true;
    if (id === "flat83" && key === "word") who[1].owes = true;
    if (L.trait) { if (!has(who[0], L.trait)) who[0].traits.push(L.trait); who[0].known[L.trait] = { s: "zeker" }; }   // wat je nu zeker weet
    applyE(e); spendTime(1); save(); if (inside) setMode("district"); refresh();
    modal(`<div class="kicker">${esc(L.where)}</div><h1>${esc(L.title)}</h1><div class="result">${esc(fill(E.r || "", c))}</div>${chips(e)}<button class="next" id="nx">OK</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); refresh(); }, { lock: true });
  } }));
}
// na de sprong (turn.js enterChapter): wat er van hen werd
function looseLines(n) {
  const o = []; if (!S.loose) return o;
  for (const id in LOOSE) { const x = S.loose[id], L = LOOSE[id]; if (!x || x.s !== 3 || L.ch !== n - 1 || !L.later[x.end] || !x.who.every(q => P(q)) || !free(P(x.who[0]))) continue; const c = ctxOf(id); o.push([L.n > 1 && id === "cross62" && x.end === "rep" ? `${c.A} and ${c.B}` : c.A, fill(L.later[x.end], c)]); }
  return o;
}

export { LOOSE, looseMonth, looseAt, looseSeen, looseText, loosePohl, looseNow, looseRow, looseCard, looseWho, looseHTML, goLook, syncLoose, looseLines, run as looseRun };
