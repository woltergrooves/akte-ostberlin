// ===================== Spoor A · fase Apparaat (19 dec) =====================
// Uit claude/akte-ontwerpronde.md: E1 Beurteilungen, E2 Plan en ruilhandel in resultaten, E4 de partij binnen de dienst,
// B6 vergaderingen, plus vaste collega's met een eigen loopbaan en *Der Bericht* (een collega-rapport nakijken).
// Eén bureau-item per maand (dagplan, ochtend; partijvergaderingen 's avonds): een vaste agenda op sommige maanden
// (SPECIAL), anders een gewone Dienstbesprechung uit POOL. Kost een half dagdeel.
// Staat (lui, geen saveversie): S.app = { rel, meet, did, pool, later, beurt, kleistB }.
import { plusT } from "./data.js";
import { S, esc, save, turn, inbox, svc } from "./state.js";
import { clockOn, spendHalf, today } from "./clock.js";
import { applyE, chips } from "./rules.js";
import { modal, closeModal, closeSheet, refresh } from "./ui.js";
import { stage } from "./scene.js";
import { talk } from "./talk.js";
import { TALKSA } from "./talksA.js";
import { sfx } from "./audio.js";

// ---------- staat ----------
export const app = () => (S.app = S.app || { rel: {}, meet: -1, did: {}, pool: [], later: [], beurt: [] });
export function rel(id, n) { const a = app(); a.rel[id] = Math.max(-6, Math.min(6, (a.rel[id] || 0) + n)); }
export function appSet(k, v) { app().did[k] = v; }
const did = k => app().did[k];

// ---------- de collega's ----------
export const COLL = {
  luedke: { ch: [1, 2], n: () => "Oberleutnant Lüdke", d: "Werner Lüdke. A long career, a desk by the radiator and a bottle in the bottom drawer. Short of his plan every autumn." },
  doerre: { ch: [1, 2, 3], n: () => "Genosse Dörre", d: "Kurt Dörre, secretary of the office's Party organisation. He reads the minutes back to you, every word, and he keeps every set of minutes." },
  matthes: { ch: [2, 3], n: () => S.ch >= 3 ? "Hauptmann Matthes" : "Leutnant Matthes", d: "Matthes came from the college at Potsdam-Eiche in 1976 with a chart in three colours. He has been climbing ever since, one tidy step at a time." },
  kleist: { ch: [3], n: () => "Unterleutnant Kleist", d: "Kleist, twenty-three in 1984, from Köpenick. Kessler gave him to you to learn the district. He asks questions, which is a habit the service will cure or punish." },
};
export const collNow = () => Object.keys(COLL).filter(id => COLL[id].ch.includes(S.ch) && !gone(id));
function gone(id) {
  if (id === "luedke" && did("vote77") === "out") return true;
  if (id === "kleist" && did("vote89") === "out") return true;
  return false;
}

// ---------- vaste agenda per maand ----------
const OFF = figs => ({ ix: "op", op: { room: "office", figs } });
const F = (fig, x, z, ry) => ({ fig, at: [x, z], ry });
export const SPECIAL = {
  "1961-sep": { k: "talk", id: "party61", when: "eve", t: "Party meeting", s: "The Party organisation meets in the conference room after work. Item three is criticism and self-criticism.", scene: OFF([F("fig_stasi", -0.6, -0.9, 0.3), F("fig_burger", 0.9, -1.2, -0.4), F("fig_stasi", 1.6, -0.2, -1.1)]) },
  "1961-okt": { k: "talk", id: "trade61", t: "Lüdke at your door", s: "The annual assessment is on Friday, and Oberleutnant Lüdke is one result short of his plan.", scene: OFF([F("fig_burger", 0.6, -1.0, -0.4)]) },
  "1976-jul": { k: "talk", id: "matthes76", t: "Dienstbesprechung", s: "Monday's meeting in Kessler's office. There is a new face at the end of the table, and a chart.", scene: OFF([F("fig_stasi", -0.6, -0.9, 0.3), F("fig_stasi", 0.9, -1.2, -0.4), F("fig_burger", 1.6, -0.2, -1.1)]) },
  "1976-nov": { k: "bericht", id: "b76", t: "A colleague's report", s: "Kessler wants a second pair of eyes on one of Lüdke's Treff reports before it goes to Berlin." },
  "1976-dec": { k: "talk", id: "split76", t: "Matthes and your folder", s: "Leutnant Matthes has your case folder open, with little paper tabs in it.", scene: OFF([F("fig_stasi", 0.6, -1.0, -0.4)]) },
  "1977-aug": { k: "talk", id: "party77", when: "eve", t: "Extraordinary Party meeting", s: "Oberleutnant Lüdke lost his service pass on the S-Bahn. The Party organisation meets at six to decide what that costs.", scene: OFF([F("fig_stasi", -0.6, -0.9, 0.3), F("fig_burger", 1.0, -1.3, -0.5), F("fig_stasi", 1.6, -0.2, -1.1)]) },
  "1984-mrt": { k: "talk", id: "kleist83", t: "The new man", s: "Kessler has given you a young officer, Unterleutnant Kleist, to learn the district. He follows you into the canteen.", scene: OFF([F("fig_burger", 0.6, -1.0, -0.4)]) },
  "1986-sep": { k: "bericht", id: "b85", t: "A colleague's report", s: "Hauptmann Matthes wants your signature as second reader on a report. It is the last item he needs for his plan." },
  "1987-nov": { k: "talk", id: "trade86", t: "Matthes has one too many", s: "Hauptmann Matthes is two results over his plan for the year, and that is a problem too.", scene: OFF([F("fig_stasi", 0.6, -1.0, -0.4)]) },
  "1987-jun": { k: "talk", id: "lehr87", when: "eve", t: "Party education year", s: "The last seminar before the summer: the Party's position on developments in the Soviet Union.", scene: OFF([F("fig_stasi", -0.6, -0.9, 0.3), F("fig_burger", 0.9, -1.2, -0.4)]) },
  "1989-feb": { k: "talk", id: "party89", when: "eve", t: "Party proceedings", s: "Unterleutnant Kleist said in December that the Sputnik ban was a mistake. Tonight the Party organisation decides.", scene: OFF([F("fig_stasi", -0.6, -0.9, 0.3), F("fig_burger", 1.0, -1.3, -0.5), F("fig_stasi", 1.6, -0.2, -1.1)]) },
};

// ---------- gewone Dienstbesprechung (één per maand zonder vaste agenda) ----------
// opts: { t, r, e, rel, fx }
export const POOL = [
  // Akte I
  { id: "pennant", ch: 1, t: "The pennant", txt: "The office is defending its title in the socialist competition, and the pennant on the wall has to stay there. Every officer must write a personal pledge for the year, and Kessler collects them before lunch.",
    opts: [
      { t: "Pledge one more informer by the spring.", r: "Kessler pins your pledge to the board, with the drawing pin he keeps for good pledges. Now everyone can see the number you promised.", e: { g: 2 } },
      { t: "Pledge to read Neues Deutschland every morning.", r: "‘Every morning?’ says Lüdke. ‘Brave man. I only manage the sports page.’ Kessler files your pledge without reading it.", e: { g: 1 }, rel: { luedke: 1 } },
      { t: "Pledge to stop smoking in the office.", r: "Dörre writes it down, then asks whether it is a joke. You say no. He writes that down as well.", e: {}, rel: { doerre: -1 } },
    ] },
  { id: "wartburg", ch: 1, t: "The car book", txt: "The office has one Wartburg for all its officers, and a book on Kessler's desk in which you reserve it by the day. This week Friday is still free, and Lüdke is looking at the same page.",
    opts: [
      { t: "Write your name in for Friday.", r: "Friday is yours, and with it the far end of the district, which nobody has visited since spring. Lüdke takes the tram and mentions it more than once.", e: { mk: 1 }, rel: { luedke: -1 } },
      { t: "Let Lüdke have Friday.", r: "Lüdke writes his name in large letters. ‘I owe you a beer,’ he says, and for once he means it.", e: {}, rel: { luedke: 1 } },
    ] },
  { id: "sunday", ch: 1, t: "The Sunday rota", txt: "The National Front wants volunteers from the office for a Sunday clearing rubble and planting trees behind the Wasserturm. Kessler would like two names, and he would like them to volunteer.",
    opts: [
      { t: "Volunteer.", r: "You plant four lime trees on Sunday, and somebody from the district paper takes a photograph. Katrin asks why you smell of earth instead of the office.", e: { g: 2, fam: -2, bu: 2 } },
      { t: "Say you have a family Sunday.", r: "Kessler writes down another name. He doesn't ask about your Sunday, but he remembers that it exists.", e: { g: -1, fam: 1 } },
    ] },
  { id: "vigil", ch: 1, t: "Heightened vigilance", txt: "Kessler reads out an order from Berlin about heightened vigilance after the measures of August. Each officer must name one resident in his area whose mood is ‘unclear’, before the meeting ends.",
    opts: [
      { t: "Name somebody from your card index.", r: "You name a man from your card index who complains about the trams. He is still complaining about the trams. Now he is complaining on file.", e: { g: 1, c: -2 } },
      { t: "Say your area is calm.", r: "‘Calm,’ Kessler repeats, and he writes the word down with a question mark after it.", e: { g: -1, c: 1 } },
      { t: "Name Herr Pohl, who names everybody else.", r: "Lüdke laughs out loud. Kessler doesn't laugh, but he doesn't write the name down either.", e: {}, rel: { luedke: 1 } },
    ] },
  // Akte II
  { id: "ferien", ch: 2, t: "The holiday places", txt: "The service has two weeks in August at one of its holiday homes on the Baltic, for one officer and his family. Lüdke's wife has never seen the sea, and he says so twice.",
    opts: [
      { t: "Put your name down.", r: "The place is yours: the Baltic for two weeks in August. Katrin is delighted. Lüdke congratulates you in a voice like a closing door.", e: { fam: 4 }, rel: { luedke: -2 } },
      { t: "Give it to Lüdke.", r: "Lüdke's wife sends a postcard to the whole office, with a gull on it and four exclamation marks. Katrin asks why you didn't even put your name down.", e: { fam: -1 }, rel: { luedke: 2 } },
      { t: "Suggest drawing lots.", r: "Dörre likes the idea: it is collective. Matthes wins, and he doesn't even want to go.", e: {}, rel: { doerre: 1 } },
    ] },
  { id: "richtl", ch: 2, t: "Directive 1/76", txt: "Kessler reads out extracts from the new directive on operative cases for a full hour. Matthes underlines in three colours. Lüdke has been asleep since paragraph two, with his eyes open.",
    opts: [
      { t: "Ask about the section on Zersetzung.", r: "Kessler answers the question carefully and at length. Matthes underlines your question as well, in green.", e: { c: -1, xp: 5 } },
      { t: "Nudge Lüdke awake.", r: "Lüdke wakes with a small grunt and says ‘Agreed’ to nobody in particular. Afterwards he gives you a cigarette.", e: {}, rel: { luedke: 1 } },
      { t: "Take notes like Matthes.", r: "Four pages of notes. Kessler sees you writing and nods, and Matthes asks to compare your notes with his.", e: { g: 1 }, rel: { matthes: 1 } },
    ] },
  { id: "sport", ch: 2, t: "Service sport", txt: "The annual sports test is next Wednesday: three kilometres on the cinder track, in a set time for your age. The doctor at the service clinic writes sick notes, if you ask him nicely.",
    opts: [
      { t: "Run it properly.", r: "You finish well inside the time and feel it in your knees for days. Kessler writes your time on the board, under Matthes's.", e: { g: 1 } },
      { t: "Run at Lüdke's pace.", r: "You come in together, last, with forty seconds to spare. Lüdke tells the story at every Christmas party for years.", e: { g: -1 }, rel: { luedke: 2 } },
      { t: "Get a note from the doctor.", r: "A note that says ‘knee’. Kessler reads it and says, ‘Knee,’ in the tone he usually keeps for informers.", e: { g: -1, fam: 1 } },
    ] },
  { id: "chart", ch: 2, t: "The red column", txt: "Matthes's chart hangs in Kessler's office now. Your informer column is red, and Kessler taps it with his pencil. ‘One more by the end of the quarter, comrade. Any ideas?’",
    opts: [
      { t: "Promise one by the end of the quarter.", r: "Kessler writes your promise in pencil next to the red column. It is still there a month later, slightly smudged.", e: { g: 2 } },
      { t: "Point out that two of yours moved away.", r: "‘Moved away,’ says Matthes. ‘We don't have a column for that.’ He is right. There isn't one.", e: { g: -1, c: 1 } },
    ] },
  // Akte III
  { id: "westgeld", ch: 3, t: "The envelope", txt: "Kessler counts the operative funds at the start of the meeting. The envelope of West marks for informers is fifty marks short, and he lays the empty envelope on the table like a losing card.",
    opts: [
      { t: "Say you signed for all of yours.", r: "You show your receipts. Kessler checks every one and finds nothing. The fifty marks never turn up, and the meeting goes on in a colder silence.", e: { g: 1 } },
      { t: "Suggest the bank miscounted.", r: "Matthes laughs. Kessler doesn't. ‘The Staatsbank does not miscount, comrade. People do.’", e: { d: 1 } },
      { t: "Say nothing.", r: "Nobody says anything. Kessler puts the envelope back in the strongbox and writes ‘−50’ on it in red pencil.", e: {} },
    ] },
  { id: "lage", ch: 3, t: "Assessment of the situation", txt: "Kessler goes round the table. Every officer must describe the mood in his area in one sentence, for the monthly report to the Bezirksverwaltung.",
    opts: [
      { t: "Say what you actually see.", r: "‘People are waiting for something, and they don't know what.’ Kessler writes down half of your sentence and leaves out the second half.", e: { c: 2, g: -1, d: 1 } },
      { t: "Give the usual sentence.", r: "‘The population stands behind the policies of Party and government.’ It is the sentence everyone gives. It goes in the report, word for word.", e: { g: 1, c: -1 } },
      { t: "Let Kleist give his.", r: "Kleist gives a figure: three Ausreise applications more than last month. Kessler likes figures and writes them down. Kleist glows.", e: {}, rel: { kleist: 1 } },
    ] },
  { id: "range", ch: 3, t: "The shooting range", txt: "Quarterly shooting practice at the service range in Berlin. Kleist is next to you, and he has never fired a pistol outside the college.",
    opts: [
      { t: "Shoot your best.", r: "Twenty-seven out of thirty. The instructor writes it in your book with a small flourish.", e: { xp: 5 } },
      { t: "Help Kleist with his grip.", r: "Kleist's score goes from nine to nineteen, and he tells half the office. Your own score is nobody's business.", e: {}, rel: { kleist: 2 } },
    ] },
  { id: "copier", ch: 3, t: "The copier", txt: "The office has been given a photocopier. It is kept in a locked room, the key is kept by Genosse Dörre, and every copy goes in a book with a reason beside it.",
    opts: [
      { t: "Write your reasons in full.", r: "Every copy, every reason, in full sentences. Dörre approves. It takes longer than typing the thing out twice.", e: {}, rel: { doerre: 1 } },
      { t: "Write ‘operative’ every time.", r: "‘Operative’, nineteen times in a row. Dörre reads the column out to you, slowly, and then signs it.", e: {}, rel: { doerre: -1 } },
    ] },
];

// ---------- wanneer: bureau-item op een werkdag, één keer per maand ----------
function agenda() {
  const a = app(), T = turn(); if (a.meet === S.t) return null;
  const sp = SPECIAL[T.key];
  if (sp && !did("sp:" + T.key) && spOk(sp)) return sp;
  const p = POOL.find(x => x.ch === S.ch && !a.pool.includes(x.id) && (!x.if || x.if(S)) && (x.id !== "range" || collNow().includes("kleist")));
  return p ? { k: "pool", item: p } : null;
}
function spOk(sp) {
  if (sp.id === "party89" && !collNow().includes("kleist")) return false;
  return true;
}
export function appDue(slot) {
  if (!S || S.civ || S.ch >= 4 || !clockOn()) return null;
  const dy = today(); if (!dy || dy.free || S.day.i < 1) return null;
  const ag = agenda(); if (!ag) return null;
  const eve = ag.when === "eve";
  if ((slot === "eve") !== eve) return null;
  return ag;
}
// dagplan-regel (dienstbuch.js planRow): ochtend = desk, avond = eve
export function appRow(slot) {
  const ag = appDue(slot); if (!ag) return null;
  const t = ag.k === "pool" ? `Dienstbesprechung: ${ag.item.t.toLowerCase()}` : ag.t, s = ag.k === "pool" ? "Monday's meeting in Kessler's office. Half a part of the day." : `${ag.s} Half a part of the day.`;
  return { t, s, go: () => { closeSheet(); appGo(ag); } };
}
export function appGo(ag) {
  ag = ag || agenda(); if (!ag) return;
  const a = app(); a.meet = S.t; save();
  if (ag.k === "pool") return poolCard(ag.item);
  if (ag.k === "bericht") return bericht(ag.id);
  const T = TALKSA[ag.id];
  stage(ag.scene || "office", () => talk(T, { done: (key, e, said, en) => {
    appSet("sp:" + turn().key, key); applyE(e); spendHalf(); save(); refresh();
    svc("party", `${ag.t}: ${(en && en.r ? en.r : "").split(".")[0]}.`);
    modal(`<div class="kicker">${esc(turn().label)} · ${esc(ag.t)}</div><h1>${esc(ag.t)}</h1><div class="result">${esc((en && en.r) || "")}</div>${chips(e)}<button class="next" id="nx">OK</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); refresh(); }, { lock: true });
  } }));
}
function poolCard(it) {
  const a = app(); sfx.paper();
  modal(`<div class="kicker">${esc(turn().label)} · Dienstbesprechung</div><h1>${esc(it.t)}</h1><div class="result">${esc(it.txt)}</div>
    <div class="choices">${it.opts.map((o, i) => `<button class="ch" data-i="${i}"><b>${esc(o.t)}</b></button>`).join("")}</div>`, m => {
    m.querySelectorAll(".ch").forEach(b => b.onclick = () => {
      const o = it.opts[+b.dataset.i]; a.pool.push(it.id);
      for (const k in (o.rel || {})) rel(k, o.rel[k]); if (o.fx) o.fx(S);
      applyE(o.e); spendHalf(); save(); refresh();
      modal(`<div class="kicker">Dienstbesprechung</div><h1>${esc(it.t)}</h1><div class="result">${esc(o.r)}</div>${chips(o.e)}<button class="next" id="nx">Back to your desk</button>`, mm => mm.querySelector("#nx").onclick = () => { closeModal(); refresh(); }, { lock: true });
    });
  }, { lock: true });
}

// ---------- Der Bericht: een collega-rapport nakijken ----------
// Twee zinnen kloppen niet met wat in de map ernaast staat. Tik hoogstens twee zinnen aan en stuur terug, of teken.
const BERICHT = {
  b76: { by: "luedke", byN: "Oberleutnant Lüdke", im: "IM „Rabe“", title: "Treff report, 9 November 1976",
    file: [
      "Treff plan: Treff with IM „Rabe“ set for 12.11.1976, 18.00. On 9.11.1976 „Rabe“ was on night shift at the BVB tram depot.",
      "Card index: Brendel, Horst, born 1931, tram driver, BVB. No car, and no licence to drive one. Gethsemanestraße 4, rear building.",
      "Strongbox, 12.11.1976: 20 Mark expenses to IM „Rabe“, signed „Rabe“.",
    ],
    lines: [
      "The Treff with IM „Rabe“ took place as planned on 9 November 1976 at 18.00 in the safe flat „Linde“.",
      "The IM arrived twelve minutes late and apologised for the trams.",
      "The IM reports that Brendel listens to RIAS in the depot canteen and turns it up for the football.",
      "According to the IM, Brendel has fitted a West German radio in his car.",
      "The IM received 20 Mark for expenses and signed for them.",
      "Recommendation: open a person check (OPK) on Brendel.",
    ], bad: [0, 3],
    good: "Lüdke reads your two question marks and rubs his eyes. ‘The Treff was the week before. I wrote it up in the canteen, from memory.’ He rewrites it by hand, and the car disappears from it.",
    half: "Lüdke corrects the one thing you caught and argues about the other. The report goes to Berlin half right, which in this building counts as right.",
    wrong: "You queried the only sentences in it that were true. Lüdke points this out to Kessler, kindly, at some length.",
    later: "Horst Brendel, a tram driver, is questioned at the depot about a car radio. He has no car and no licence, and the interviewer notes this down as evasive. He loses his route and drives the night bus now.",
  },
  b85: { by: "matthes", byN: "Hauptmann Matthes", im: "IMS „Kurier“", title: "Information, 10 September 1986",
    file: [
      "IM „Orgel“, attendance list, Junge Gemeinde, Gethsemane parish, 8.9.1986: seventeen present. „Kurier“ is not among them.",
      "Abteilung M, September 1986: one parcel in total for Albers, J., from Wuppertal. Contents: coffee, tights, a hymn book.",
      "Card index: Albers, Jörg, born 1959, deacon, Gethsemane parish. Works with the youth of the parish.",
    ],
    lines: [
      "IMS „Kurier“ has known the target for three years, from the same street.",
      "At the Junge Gemeinde evening on 8 September, Albers said: ‘The Wall is a wound, and calling it protection does not heal it.’ The IM heard this himself.",
      "In September the target received three parcels from West Germany.",
      "The IM describes the target as calm, friendly and very hard to provoke.",
      "The IM asks for a new bicycle tyre as a reward, size 28 inch.",
      "Recommendation: open an operative case (OV) on Albers. Plan item 4/85.",
    ], bad: [1, 2],
    good: "Matthes reads your queries without any expression at all. ‘Thank you, comrade. Thorough.’ The OV is never opened. In March he asks to see one of your reports, ‘for training purposes’.",
    half: "Matthes changes three parcels to one and keeps the quotation. The OV is opened in November with your initials as second reader.",
    wrong: "You queried the bicycle tyre. Matthes shows the report to Kessler with your question marks on it, and Kessler sighs.",
    later: "Operative case ‘Wunde’ is opened on Jörg Albers, deacon. In spring his church moves him to a village parish in Mecklenburg, for reasons nobody gives him.",
  },
};
function bericht(id) {
  const B = BERICHT[id], pick = new Set(); sfx.paper();
  const html = () => `<div class="kicker">${esc(B.byN)} · ${esc(B.im)}</div><h1>${esc(B.title)}</h1>
    <div class="result">Kessler wants a second reader. Tap up to two sentences that the file beside the report does not support, then send it back. Or sign it.</div>
    <div class="berfile"><b>The file beside it</b>${B.file.map(f => `<p>${esc(f)}</p>`).join("")}</div>
    <ol class="berrep">${B.lines.map((l, i) => `<li><button class="bs${pick.has(i) ? " on" : ""}" data-i="${i}">${esc(l)}</button></li>`).join("")}</ol>
    <button class="act" id="bback" ${pick.size ? "" : "disabled"}><b>Send it back with ${pick.size || "no"} quer${pick.size === 1 ? "y" : "ies"}</b><span>${esc(B.byN)} will know who sent it.</span></button>
    <button class="next" id="nx">Sign it as second reader</button>`;
  const bind = m => {
    m.querySelectorAll(".bs").forEach(b => b.onclick = () => { const i = +b.dataset.i; if (pick.has(i)) pick.delete(i); else if (pick.size < 2) pick.add(i); sfx.click(); m.innerHTML = html(); bind(m); });
    m.querySelector("#bback").onclick = () => done(true);
    m.querySelector("#nx").onclick = () => done(false);
  };
  const done = back => {
    const a = app(), hit = [...pick].filter(i => B.bad.includes(i)).length, miss = pick.size - hit;
    let e, r;
    if (!back) { e = { g: 1 }; r = "You initial it as second reader. It goes to Berlin on Friday."; a.later.push({ t: plusT(S.t, 1), title: `${B.im}: what came of it`, text: B.later, e: { c: -3 } }); rel(B.by, 1); }
    else if (hit === 2 && !miss) { e = { g: 2, xp: 10 }; r = B.good; rel(B.by, -1); }
    else if (hit >= 1) { e = { g: 1 }; r = B.half; rel(B.by, -1); a.later.push({ t: plusT(S.t, 1), title: `${B.im}: what came of it`, text: B.later, e: { c: -1 } }); }
    else { e = { g: -2 }; r = B.wrong; rel(B.by, -2); a.later.push({ t: plusT(S.t, 1), title: `${B.im}: what came of it`, text: B.later, e: { c: -3 } }); }
    appSet("ber:" + id, back ? hit : "signed"); applyE(e); spendHalf(); save(); refresh();
    modal(`<div class="kicker">${esc(B.byN)}</div><h1>${back ? "Sent back" : "Signed"}</h1><div class="result">${esc(r)}</div>${chips(e)}<button class="next" id="nx">OK</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); refresh(); }, { lock: true });
  };
  modal(html(), bind, { lock: true });
}

// ---------- maandtik (turn.js startTurn): wat er later van kwam ----------
export function appMonth() {
  if (!S || !S.app) return;
  const a = app();
  a.later = (a.later || []).filter(l => { if (l.t > S.t) return true; inbox("info", l.title, l.text); applyE(l.e); return false; });
}

// ---------- E1 · Beurteilung: Kesslers beoordeling als tekst (rules.js review) ----------
const BL = {
  pol: ["shows petty-bourgeois views and ideological uncertainty in political questions.", "is politically reliable. His theoretical knowledge needs deepening.", "is a class-conscious, Party-minded officer and stands firmly on the ground of the workers' and peasants' state."],
  work: ["has not fulfilled the tasks set. Initiative and consistency in his operative work are insufficient.", "has fulfilled the main points of the plan.", "has fulfilled the plan in full. He works with system and initiative."],
  life: ["His family circumstances require the attention of his superior.", "He lives in orderly family circumstances.", "Orderly family circumstances. His wife supports him in his service."],
  coll: ["He keeps himself apart from the collective.", "He works well with his comrades.", "He is respected in the collective and helps younger comrades."],
};
const REC = ["Closer guidance by the superior is recommended.", "Continued employment in his present function.", "Recommended for further responsibility."];
function partyScore() {
  let p = 0; const d = app().did;
  if (d.party61 === "self") p++; if (d.party61 === "own") p -= 2; if (d.party61 === "quiet") p--;
  if (d.vote77 === "out") p++; if (d.vote77 === "speak") p--;
  if (d.lehr87 === "line") p++; if (d.lehr87 === "read") p -= 2;
  if (d.vote89 === "out") p++; if (d.vote89 === "speak") p -= 2;
  return p;
}
function tiers(okR, okI) {
  const rs = collNow().map(id => app().rel[id] || 0), avg = rs.length ? rs.reduce((x, y) => x + y, 0) / rs.length : 0;
  const ps = partyScore() + (S.geweten > 75 ? -1 : 0);
  return {
    pol: ps >= 1 ? 2 : ps >= -1 ? 1 : 0,
    work: okR && okI ? 2 : okR || okI ? 1 : 0,
    life: S.gezin >= 60 ? 2 : S.gezin >= 35 ? 1 : 0,
    coll: avg >= 1 ? 2 : avg >= -1 ? 1 : 0,
  };
}
const recOf = t => { const s = t.pol + t.work + t.life + t.coll; return s >= 7 ? 2 : s >= 4 ? 1 : 0; };
// c = { lines (plan), e (al toegepast), okR, okI }
export function beurtReview(c, next) {
  const t = tiers(c.okR, c.okI), Y = turn().y; let asked = false;
  const he = "The officer";
  const txt = () => [`${he} ${BL.pol[t.pol]}`, `In the year under review he ${BL.work[t.work]}`, BL.life[t.life], BL.coll[t.coll], REC[recOf(t)]];
  const low = () => ["pol", "work", "life", "coll"].filter(k => t[k] < 2);
  const html = () => `<div class="stamp">BEURTEILUNG</div><div class="kicker">${esc(turn().label)} · Kaderakte</div><h1>Annual assessment ${Y}</h1>
    <div class="result">${esc(c.lines.join("\n"))}</div>
    <div class="beurt"><small>Assessment of the officer, ${Y}. Written by the head of department.</small>${txt().map((l, i) => `<p${i === 4 ? ' class="rec"' : ""}>${esc(l)}</p>`).join("")}<small>Read and signed: ________</small></div>
    ${chips(c.e)}
    ${!asked && low().length ? `<button class="act" id="bask"><b>Ask Kessler to change one line</b><span>He can. He will remember that he did.</span></button>` : ""}
    <button class="next" id="nx">Sign that you have read it</button>`;
  const bind = m => {
    const b = m.querySelector("#bask"); if (b) b.onclick = () => {
      const k = low().sort((x, y) => t[x] - t[y])[0]; t[k]++; asked = true; app().did.kesslerChanged = (app().did.kesslerChanged || 0) + 1; applyE({ g: -2 }); sfx.type(6);
      m.innerHTML = html().replace('<div class="beurt">', `<p class="note">Kessler unscrews his fountain pen and changes the line without a word. Then: ‘I'll remember that I changed it. So should you.’</p><div class="beurt">`); bind(m);
    };
    m.querySelector("#nx").onclick = () => {
      const rc = recOf(t), e = rc === 2 ? { xp: 15 } : rc === 0 ? { d: 3 } : {};
      const a = app(); a.beurt.push({ y: Y, t: S.t, lines: txt(), rec: rc });
      if (rc === 2 && !a.did["fer" + S.ch]) { a.did["fer" + S.ch] = 1; e.fam = 4; inbox("info", "A holiday place", "The assessment brought a place at one of the service's holiday homes on the Baltic: two weeks in the summer, for you and your family. Kessler says it was not his idea, which means it was."); }
      applyE(e); save(); refresh(); closeModal();
      if (turn().key === "1984-jun" && collNow().includes("kleist") && !a.kleistB) return writeKleist(next);
      next();
    };
  };
  modal(html(), bind, { lock: true });
}

// ---------- E1 · zelf een Beurteilung schrijven (Akte III, juni 1984: Unterleutnant Kleist) ----------
function writeKleist(next) {
  const a = app(), aunt = a.did.kleistAunt;   // "told" | "kept" | undefined
  const F = [
    { k: "pol", h: "Political attitude", o: [["Stands firmly on the side of the workers' and peasants' state.", 1], ["Politically reliable. His theoretical knowledge needs deepening.", 0], ["Asks questions in political discussions that are not his to ask.", -1]] },
    { k: "work", h: "Operative work", o: [["Works with great diligence and a fine eye for detail.", 1], ["Fulfils the tasks he is given.", 0], ["Still needs close supervision in operative work.", -1]] },
    { k: "life", h: "Personal circumstances", o: [["Orderly circumstances. No contacts in the non-socialist abroad.", 1, "lie"], ["Unmarried. Lives with his mother in Köpenick.", 0], ...(aunt ? [[aunt === "told" ? "Declared an aunt in Hanover late, and only after he was advised to." : "Keeps up contact with an aunt in Hanover that he has not declared.", aunt === "told" ? -1 : -3, "aunt"]] : [])] },
    { k: "rec", h: "Recommendation", o: [["Recommended for promotion to Leutnant.", 1], ["Further development in his present function.", 0], ["A transfer to other duties should be considered.", -2]] },
  ];
  const sel = { pol: 1, work: 1, life: 1, rec: 1 };
  const html = () => `<div class="stamp">BEURTEILUNG</div><div class="kicker">${esc(turn().label)} · you write this one</div><h1>Unterleutnant Kleist, 1984</h1>
    <div class="result">Kleist's first assessment. You write it, Kessler countersigns it, and Kleist reads it and signs it as well. Choose one sentence for each part.</div>
    ${F.map(f => `<div class="bfield"><small>${esc(f.h)}</small>${f.o.map((o, i) => `<button class="bopt${sel[f.k] === i ? " on" : ""}" data-k="${f.k}" data-i="${i}">${esc(o[0])}</button>`).join("")}</div>`).join("")}
    <button class="next" id="nx">Sign and pass it to Kessler</button>`;
  const bind = m => {
    m.querySelectorAll(".bopt").forEach(b => b.onclick = () => { sel[b.dataset.k] = +b.dataset.i; sfx.click(); m.innerHTML = html(); bind(m); });
    m.querySelector("#nx").onclick = () => {
      const ch = F.map(f => f.o[sel[f.k]]), score = ch.reduce((s, o) => s + o[1], 0), lie = ch.some(o => o[2] === "lie") && !!aunt, told = ch.some(o => o[2] === "aunt");
      a.kleistB = { score, lie, aunt: told, lines: ch.map(o => o[0]) };
      let e = {}, r;
      if (told) { e = { g: 2, c: -4 }; rel("kleist", -3); r = "Kessler reads the third line twice. ‘You are sure?’ You are. He countersigns. Kleist signs it the next morning, and from then on he calls you ‘Comrade’ and nothing else."; }
      else if (score >= 3) { e = { c: 1 }; rel("kleist", 2); r = "Kessler raises an eyebrow. ‘This is a reference for a son-in-law, not an assessment.’ He countersigns it anyway. Kleist reads it twice and goes red to the ears."; }
      else if (score <= -1) { e = { g: 1, c: -1 }; rel("kleist", -2); r = "Kessler countersigns without comment. Kleist reads it at your desk, signs it, and thanks you for your frankness, which is what people say when they mean something else."; }
      else { e = {}; rel("kleist", 1); r = "A good, dull assessment, the kind that nobody ever reads twice. Kessler countersigns, and Kleist signs it with relief."; }
      if (lie) r += " The third line is not quite true, and you both know it.";
      applyE(e); save(); refresh();
      modal(`<div class="kicker">Kaderakte · Kleist</div><h1>Signed</h1><div class="result">${esc(r)}</div>${chips(e)}<button class="next" id="nx">Continue →</button>`, mm => mm.querySelector("#nx").onclick = () => { closeModal(); next(); }, { lock: true });
    };
  };
  modal(html(), bind, { lock: true });
}

// ---------- Kaderakte: tabblad *Assessments* (kartei.js) ----------
export function appKaderHTML() {
  const a = app();
  const be = (a.beurt || []).slice().reverse().map(b => `<div class="beurt small"><small>Assessment ${b.y}</small>${b.lines.map((l, i) => `<p${i === 4 ? ' class="rec"' : ""}>${esc(l)}</p>`).join("")}</div>`).join("") || "<p class='kmuted'>No assessment yet. Kessler writes one at the end of every plan.</p>";
  const cs = collNow().map(id => { const r = a.rel[id] || 0; return `<div class="row"><span class="rn"><b>${esc(COLL[id].n())}</b><small>${esc(COLL[id].d)}</small></span><span class="rp">${r >= 2 ? "friendly" : r <= -2 ? "cool" : "correct"}</span></div>`; }).join("");
  const kb = a.kleistB ? `<h3>You wrote</h3><div class="beurt small"><small>Unterleutnant Kleist, 1984</small>${a.kleistB.lines.map(l => `<p>${esc(l)}</p>`).join("")}</div>` : "";
  return `<h3>Your colleagues</h3>${cs || "<p class='kmuted'>—</p>"}<h3>Assessments</h3>${be}${kb}`;
}

// ---------- na de sprong (turn.js enterChapter): wat er van hen werd ----------
export function appLines(n) {
  if (!S.app) return [];
  const d = app().did, o = [];
  if (n === 2) {
    if (d.trade61) o.push(["Lüdke", d.trade61 === "give" ? "Still an Oberleutnant. He tells the story of 1961 at every Christmas party: the year you saved his figure." : d.trade61 === "take" ? "Still an Oberleutnant. He has never once forgotten the aerial case, or which way it went." : "Still an Oberleutnant, and still one result short every autumn. He has never asked you again."]);
    if (d.party61) o.push(["Dörre", `Still secretary of the Party organisation. The minutes of September 1961 are filed, and ${d.party61 === "self" ? "your self-criticism is on page four" : d.party61 === "own" ? "one sentence of yours is underlined twice" : "your entry is the shortest one"}.`]);
  }
  if (n === 3) {
    if (d.vote77) o.push(["Lüdke", d.vote77 === "out" ? "Dismissed in 1977, after the Party had finished with him. He drives a taxi in Pankow now, and if he sees you at the rank, he waits for the next fare." : "Retired in 1981 as an Oberleutnant, with a certificate and a carriage clock. He sends a card every New Year, unsigned."]);
    if (S.app.rel.matthes !== undefined) o.push(["Matthes", S.rank >= 2 ? "A Hauptmann now, like you, and eleven years younger. He still draws his charts in three colours." : "A Hauptmann since 1982, one rank above you. He still draws his charts in three colours."]);
  }
  if (n === 4) {
    if (d.vote89) o.push(["Kleist", d.vote89 === "out" ? "Expelled and dismissed in March 1989, eight months before everyone else. He sells insurance for a company from Cologne and is good at it." : "Dismissed in 1990 with everyone else. He is studying law in Berlin, at the age of thirty-two."]);
    if (S.app.rel.matthes !== undefined) o.push(["Matthes", "Runs a driving school in Marzahn. The theory lessons come with a chart in three colours."]);
  }
  return o;
}
