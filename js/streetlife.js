// ===================== W1b: DE STRAAT LEEFT =====================
// Een paar dagen per maand gebeurt er iets op straat, zonder opdracht: een levering, een verhuizing, een auto die niet start,
// Subbotnik, kolen op de stoep, Pioniers met een handkar, vlaggen tellen, de keuring van het huis. Voorbijlopen mag altijd.
// Meedoen kost jouw tijd (een dagdeel), geen mankracht. Feiten en bronnen: BRONNEN.md, W1b.
// S.str = { t, list: { datum: { id, v, who } }, done: { datum: uitkomst }, skip }, S.strN = hoe vaak per soort (per Akte),
// S.house = { pts, won: { 1: true, .. } } (de Hausgemeinschaft van Kollwitzstraße 12).
import { isOpen, keyDay } from "./opening.js";
import { makeRng, monthOf } from "./data.js";
import { instance } from "./assets.js";
import { P, Pron, S, addLog, esc, free, save, trLabel, turn, world } from "./state.js";
import { PARTS, clockOn, spendTime, subbotDay, today } from "./clock.js";
import { applyE, chips } from "./rules.js";
import { closeModal, closeSheet, modal, refresh, setMode, toast } from "./ui.js";
import { opsFor } from "./qengine.js";
import { ops3D } from "./ops.js";
import { walkThere } from "./map.js";
import { gossip } from "./wijk.js";
import { sfx } from "./audio.js";
import { queueGame } from "./short.js";

const MX = -1.3, MZ = 9.7;   // verhuizing: het Altbau-blok aan de Sredzkistraße (cel 0, −1)
const houseNeed = 3;
const year = () => turn().y, month = () => monthOf(turn());
const house = () => (S.house = S.house || { pts: 0, won: {} });
const hp = n => { house().pts += n; };
const pick = (a, v) => a[v % a.length];
const isSun = d => new Date(d + "T12:00").getDay() === 0;
// wat er vandaag geleverd wordt
function goods(v) {
  const y = year(), m = month(), win = m >= 11 || m <= 3;
  if (y < 1970) return "butter";
  if (win) return y >= 1983 ? "Cuban oranges" : "oranges";
  return m >= 7 && m <= 9 ? "Hungarian peaches" : "tomato ketchup";
}
const GOODS_T = {
  butter: "Butter. You may only buy it where your name is on the customer list. The lists in Berlin, says the woman in front of you, have a hundred thousand more names on them than the city has people.",
  oranges: "Oranges. It must be nearly Christmas, or nearly a Party occasion. Nobody asks which.",
  "Cuban oranges": "Cuban oranges: green, full of pips, and as sour as a resolution. The queue knows this. The queue is forty people long.",
  "Hungarian peaches": "Peaches, from Hungary, one net per person. A man at the back is already explaining that he is two persons.",
  "tomato ketchup": "Ketchup. Two men carry it in as if it were nitroglycerine. By the second crate there are twenty people at the door.",
};
const GOODS_R = {
  butter: "Fifty minutes. The assistant finds your name, ticks it, and gives you half a pound wrapped in greaseproof paper. Your mother puts it on the table and the two of you look at it for a moment before anybody picks up a knife.",
  oranges: "Fifty minutes. Four oranges in a net. {K} smells them before anybody is allowed to peel one.",
  "Cuban oranges": "Fifty minutes. A kilo. Jens bites into one and says it tastes of solidarity. He is told to finish it.",
  "Hungarian peaches": "Fifty minutes. One net. Katrin cuts them up with sugar, and for a quarter of an hour there is a summer.",
  "tomato ketchup": "Fifty minutes. Two bottles. Katrin puts one at the back of the cupboard, behind the flour, where the good things live.",
};

// ---------- de gebeurtenissen ----------
// at: waar je iets kunt zeggen (x, z, straal). when(i): kan het vandaag? i = { d, free, sun }. card(x): tekst en keuzes.
const EV = {
  delivery: {
    title: () => "A delivery", tease: () => `There is a van outside the ${S.ch === 1 ? "Konsum" : "Kaufhalle"}, and people are walking faster.`, label: "The delivery", at: [12.3, -7.0, 1.7],
    when: i => !i.free,
    card: x => { const g = goods(x.v), K = S.ch === 2 ? "Katrin" : "Jens"; return {
      kicker: S.ch === 1 ? "Outside the Konsum" : "Outside the Kaufhalle", text: GOODS_T[g],
      ch: [
        { k: "queue", t: "Join the queue", d: "An hour of your own time. Listen while you stand.", time: 1, e: { fam: 4, bu: 1 }, r: () => `${GOODS_R[g].replace("{K}", K)}\n\nAnd a queue talks. ${gossip().line}` },
        { k: "back", t: "Go round the back", d: "Show the card. No queue.", e: { fam: 4, bu: -3, c: -2 }, r: () => `The manager looks at the card, then at the crate, then gives you more than you asked for. You come out by the front, because the yard is locked. Forty people look at your ${g === "butter" ? "parcel" : "net"}. Nobody says anything. It is a very thorough silence.` },
        { k: "count", t: "Count the crates in", d: "Compare them with the delivery note.", e: { g: 1, bu: 1, xp: 2 }, r: () => `Twelve on the note. Eleven through the door. The driver says the twelfth is for the crèche. He does not say which crèche. You write down his number plate; the twelfth crate goes in after all.` },
      ] }; },
  },
  moving: {
    title: () => "Moving day", tease: () => "Somebody's sofa is standing in the street.", label: "The handcart", at: [MX + 2.2, -6.1, 1.8],
    when: i => S.ch !== 1 || year() > 1961 || i.d > "1961-08-20",
    card: x => { const late = S.ch === 3, v = late ? (x.v % 3 === 0 && year() < 1984 ? 1 : x.v % 3) : 0;
      const T = S.ch === 1 ? "A handcart, a sofa, a standard lamp tied to the sofa. A family of four is moving in. The tenants before them went out one Saturday in August and have not been back. Their curtains are still up."
        : S.ch === 2 ? "A lorry borrowed from somebody's brigade, a wall unit in eleven pieces. They have been on the housing list for six years. The young woman shows everybody the allocation slip. It has been folded so often that it is coming apart."
        : v === 0 ? "A handcart and two mattresses. The people before them got their exit papers at last, and one day to pack. There is a pale rectangle on the door where the name was. The new people have brought a name plate of their own and no screwdriver."
        : v === 1 ? "A young couple, a child, a washing machine on a pram. Two rooms, a kitchen, the lavatory half a flight down. They are looking up at the windows and holding hands."
        : "Two students and a mattress. The flat has been empty since spring. They have no slip. They changed the lock last night and will pay the rent into the housing office's account every month, with the right reference. After three receipts, they say, nobody has the heart.";
      const black = late && v === 2; return { kicker: `Sredzkistraße · the pavement`, text: T,
      ch: [
        { k: "carry", t: "Carry something", d: "Four boxes, as far as the door. Takes an hour or two.", time: 1, e: { bu: 4, xp: 2 }, chore: "boxes", r: () => `${black ? "They thank you and ask what you do. ‘Housing,’ you say. It goes quiet on the stairs until the kettle boils." : "You are given a glass of beer on the stairs and a place on the bottom step. People who have carried a sofa past each other have no secrets."}\n\n${gossip().line}` },
        { k: "slip", t: "Ask to see the allocation slip", d: "It is a reasonable question. It is always a reasonable question.", e: black ? { g: 2, bu: -4, c: -3 } : { g: 1, bu: -2 }, r: () => black ? "They look at each other. You write down two names. The housing office sends a letter; they answer it with three more receipts. In this you have all done your duty." : "In order: stamp, signature, square metres. You hand it back. They stay where they are until you have turned the corner, and only then pick up the sofa." },
        { k: "look", t: "Read the labels on the boxes", d: "Costs nothing. Looks like nothing.", e: { xp: 2 }, r: () => `Kitchen. Kitchen. Books. Books. Books. Winter.\n\n${noteOn(x, "Seen by you on moving day: carries books in, and is careful which way the titles face.")}` },
      ] }; },
  },
  car: {
    title: () => "A car that won't start", tease: () => `A bonnet is open in Knaackstraße, and three men are giving advice.`, label: () => S.ch === 1 ? "The Wartburg" : "The Trabant", at: [-12.5, 1.5, 1.6],
    when: () => true,
    card: x => { const w = P(x.who), n = w ? w.name : "A man in overalls", car = S.ch === 1 ? "Wartburg" : "Trabant"; return {
      kicker: "Knaackstraße", text: S.ch === 1 ? `A ${car} with its bonnet up. There are not many cars in this street, so it has an audience. ${n} knows what it is. It is the fan belt, or it is everything else.`
        : pick([`A ${car} with its bonnet up. ${n} waited ${year() < 1980 ? "ten" : "thirteen"} years for it and is not going to raise his voice to it now.`, `A ${car}, bonnet up. ${n} has laid the parts out on a newspaper in the order in which they came off. The newspaper has started to blow away.`, `A ${car}. ${n} says it ran perfectly until it was needed.`], x.v).replace("his voice", w && w.sex === "f" ? "her voice" : "his voice"),
      ch: [
        { k: "push", t: "Push", d: "Round the back, both hands.", time: 1, e: { bu: 4, xp: 2 }, chore: "push", r: () => `It goes off down the street in a blue cloud, and a hand waves from the window.${w ? `\n\n${noteOn(x, "Owes you a push.")} ${Pron(w)} will remember who pushed.` : ""}`, fx: () => { if (w) w.dis = Math.max(0, (w.dis || 0) - 4); } },
        { k: "belt", t: "Offer a pair of stockings", d: S.ch === 1 ? "For the fan belt. Your mother's." : "For the fan belt. Katrin's.", e: { bu: 5, fam: -2 }, r: () => `Twisted twice round and knotted. It holds as far as the garage, and by the weekend the whole street has heard of it. ${S.ch === 1 ? "Your mother says they were her good ones. They were her only ones." : "Katrin asks which pair. There is no right answer."}` },
        { k: "papers", t: "Ask for the papers", d: "Vehicle, licence, stamps.", e: { g: 1, bu: -3 }, r: () => `All in order. The audience drifts off, one at a time, like people who have remembered something on the stove.` },
      ] }; },
  },
  subbotnik: {
    title: () => S.ch === 1 ? "Reconstruction Sunday" : "Subbotnik", tease: () => S.ch === 1 ? "The Nationales Aufbauwerk: shovels are being handed out in Lychener Straße." : "Saturday, eight o'clock, brooms. Attendance is voluntary and will be noted.", label: () => S.ch === 1 ? "The shovels" : "The brooms", at: [-28.6, -15.9, 2.2], pinned: true,
    card: x => ({ kicker: "Lychener Straße 40 · the pavement", text: S.ch === 1 ? "There is still a corner of rubble here from 1945. The house has been clearing it ever since. The Nationales Aufbauwerk wants thirty-six hours from every voter, and then there is a certificate. A man with a list gives you a broom and writes down the time."
        : pick(["Brooms, two rakes, a wheelbarrow with a view of its own. A crate of beer stands in the shade for ten o'clock. It is a quarter past eight and everybody has already looked at it.", "The house is out with brooms. On the third floor a curtain moves: somebody is ill, and checking how many people believe it.", "The same brooms as last year, the same eleven people. The twelfth has sent his regards. The beer is under the stairs, guarded."], x.v),
      ch: [
        { k: "sweep", t: "Take a broom", d: "Six heaps, as far as the corner.", time: 1, e: { bu: 4, g: 1, fam: S.ch > 1 ? 1 : 0, xp: 2 }, fx: () => hp(2), chore: "sweep", r: () => `${S.ch === 1 ? "Two hours, says the list. It felt like one, or like four. Thirty-four to go." : "At ten the beer is opened. Somebody has brought a Bockwurst for you without asking who you are. They know who you are."}\n\n${gossip().line}` },
        { k: "absent", t: "Note who isn't there", d: "It is a short list. It is the only list that matters.", e: { g: 2, c: -2, bu: -2, xp: 1 }, r: () => absent() },
        { k: "duty", t: "Say you are on duty", d: "You always are.", e: { bu: -1 }, r: () => "‘Of course, comrade,’ says the man with the list. He writes something down. It is longer than ‘on duty’." },
      ] }),
  },
  coal: {
    title: () => "Coal on the pavement", tease: () => "The coal merchant has been to your house. He got as far as the pavement.", label: "The briquettes", at: [-27.0, 3.3, 1.5],
    when: i => !i.free && month() >= 5 && month() <= 10,
    card: x => { const w = P(x.who), n = w ? w.name : "The widow from the third floor"; return { kicker: "Kollwitzstraße 12 · your own front door", text: `Ten hundredweight of briquettes, tipped in front of the house. To the cellar costs extra, and ${n} has not paid extra. ${pick(["The heap has been there since seven. So, at his window, has Herr Pohl.", "Two children are building something out of it. It looks like a wall. Their mother takes it down.", "It may rain. Everybody who passes says so, and passes."], x.v)}`,
      ch: [
        { k: "carry", t: "Fetch the buckets", d: "Four trips to the cellar window.", time: 1, e: { bu: 4, xp: 2 }, fx: () => { hp(1); if (w) w.dis = Math.max(0, (w.dis || 0) - 5); }, chore: "coal", r: () => `Your hands are black to the wrist and for once everybody can see it. ${n} gives you a jar of plums. ${w ? noteOn(x, "Gave you plums. Talks while you carry.") : ""}` },
        { k: "kids", t: "Pay the two lads on the corner", d: "Out of your own pocket.", e: { bu: 2 }, fx: () => hp(1), r: () => "Two marks each. They form a collective, elect a chairman, and are finished in twenty minutes. You have never seen a plan overfulfilled before." },
        { k: "clear", t: "Remind them the pavement must be kept clear", d: "There is a regulation.", e: { g: 1, bu: -4 }, r: () => `‘There is,’ says ${n}, and goes on carrying: one briquette in each hand, as far as the cellar and back, while you stand there being right.` },
      ] }; },
  },
  pioneers: {
    title: () => "Pioneers with a handcart", tease: () => "Three Pioneers are collecting old paper, jars and bottles for solidarity.", label: "The handcart", at: [-19.0, 6.7, 1.7],
    when: i => !i.free && ![7, 8].includes(month()),   // niet in de zomervakantie
    card: x => ({ kicker: "Wörther Straße", text: `Three blue neckerchiefs, one handcart. ${pick(["‘Good day, citizen, have you any old paper, bottles or jars?’ It comes out in one breath. The smallest one carries the list.", "They are in second place in the district. The first-placed school, they tell you, has a father at the brewery.", "The cart is nearly full. The wheel is nearly off. The smallest one has been made responsible for the wheel."], x.v)}`,
      ch: [
        { k: "give", t: "Bring down your empties", d: "Jars, bottles, and a year of Neues Deutschland.", e: { c: 1, fam: 1, bu: 1 }, fx: () => hp(1), r: () => `They weigh the newspapers in their arms. ‘These are in very good condition,’ says the smallest. ‘They haven't even been unfolded.’` },
        { k: "look", t: "Look through the paper first", d: "People throw away a great deal. Takes a while.", time: 1, e: { c: -3, xp: 3 }, r: () => { const g = gossip("cart", true); return g.q ? `You say you have lost a letter. Three Pioneers help you look, thoroughly, and with enthusiasm. Between two copies of the Berliner Zeitung there is an envelope that was not meant for the cart.\n\n${g.q.name}. ${noteP(g.q, "Found in the waste paper, Wörther Straße")}${trLabel(g.t)}.` : "You say you have lost a letter. Three Pioneers help you look. There is no letter. They are sorrier about it than you are."; } },
        { k: "wheel", t: "Mend the wheel", d: "It only needs a nail.", e: { bu: 2, c: 2 }, r: () => "You straighten a nail on the kerb. They watch you the way people watch a conjuror. When they leave they salute: hand above the head, be prepared, always prepared. You nearly do it back." },
      ] }),
  },
  flags: {
    title: () => "Counting flags", tease: () => "The ABV is walking down Wörther Straße looking up.", label: "The ABV", at: [-22.2, 3.2, 1.6],
    when: i => (month() === 10 && i.d.slice(8) <= "10" || month() === 5 && i.d.slice(8) <= "09") && year() < 1989,
    card: x => ({ kicker: "Wörther Straße", text: `The Abschnittsbevollmächtigte has a pencil and a street plan. A stroke is a flag. A nought is a window. ‘${month() === 5 ? "May Day" : "The Republic's birthday"},’ he says, ‘and number 14 has a duvet out.’`,
      ch: [
        { k: "count", t: "Count with him", d: "Four eyes see more.", e: { g: 2, c: -2, xp: 2 }, r: () => absent("No flag out") },
        { k: "wind", t: "Say the wind took them", d: "There is no wind.", e: { c: 3, bu: 3, d: 2 }, r: () => "He looks at the trees. Nothing moves on them at all. ‘The wind,’ he says, and writes it down, because an officer has said it. By evening it has reached the next street that there was a wind." },
        { k: "own", t: "Go and hang out your own", d: "You had forgotten.", e: { g: 1 }, fx: () => hp(1), r: () => `It is behind the preserving jars. You hang it out with your head through the window and Herr Pohl says from below: ‘A little to the left, Herr Nachbar.’` },
      ] }),
  },
  jury: {
    title: () => S.ch === 3 ? "The golden house number" : "The house is inspected", tease: () => "A commission is standing in front of your house, looking at the gutter.", label: "The commission", at: [-28.0, 3.2, 1.8], pinned: true,
    card: x => { const ok = house().pts >= houseNeed, what = S.ch === 1 ? "the certificate: Outstanding House Community in the Nationales Aufbauwerk" : S.ch === 2 ? "the certificate of the ‘Mach mit!’ competition: Exemplary House Community" : "the Golden House Number, awarded by the Magistrat";
      const prize = S.ch === 3 ? "The number goes up beside the door: a gold twelve. Herr Pohl polishes it with his sleeve, then with his handkerchief, and then stands a little in front of it." : "A frame goes up beside the door. Herr Pohl holds the spirit level.";
      const talk = { k: "talk", t: "Say what the house has done", d: ok ? "It is true, for once." : "There isn't much. Say it slowly.", e: ok ? { bu: 6, g: 2, fam: 2, xp: 3 } : { bu: -1 }, fx: () => { if (ok) house().won[S.ch] = true; }, r: () => ok ? `Coal carried, pavement swept, jars collected. They tick, and tick, and confer by the drainpipe. The house gets ${what}.\n\n${prize}` : `You mention the geraniums. They are on the second landing and they are dead. The commission thanks you and goes on to number 14, which has a sandpit.` };
      return { kicker: "Kollwitzstraße 12", text: `Three people from the housing area committee of the National Front, with a form. It is about ${what}. They have seen the cellar steps. Herr Pohl has put on a tie and is answering questions nobody has asked yet.${ok ? "" : "\n\nThe form has a column for work done by the residents. It is rather white."}`,
      ch: [talk,
        { k: "card", t: "Show them your card", d: "It saves time.", e: { bu: -4, c: -3, g: 1 }, fx: () => { house().won[S.ch] = true; }, r: () => `They read it, and then they read the form again, and find that everything is in order. The house gets ${what}. ${S.ch === 3 ? "A gold twelve goes up beside the door." : "A frame goes up beside the door."} Nobody in the house mentions it. They use the door as if it had just been painted.` },
        { k: "pohl", t: "Leave it to Herr Pohl", d: "He has been waiting for this.", e: ok ? { bu: 4, fam: 1 } : { bu: 1 }, fx: () => { if (ok) house().won[S.ch] = true; }, r: () => ok ? `He has a notebook. Dates, names, hundredweights. The commission has never met a man so well prepared and gives him ${S.ch === 3 ? "the Golden House Number" : "the certificate"} almost in self-defence.\n\n${prize}` : "He has a notebook. Dates, names. It emerges that he has kept a record of everything the house did not do. The commission copies some of it out." },
      ] }; },
  },
};
const valOf = v => typeof v === "function" ? v() : v;

// ---------- dossierregels ----------
function noteP(p, t) { if (!p) return ""; addLog(p, t); return ""; }
function noteOn(x, t) { const p = P(x.who); if (!p || !free(p)) return ""; p.pages += 1; addLog(p, t); return `Noted: ${p.name}, one page.`; }
// wie er niet was / geen vlag had: twee bewoners, een pagina elk
function absent(t = "Absent from the Subbotnik") {
  const r = makeRng((S.seed || 1) + S.t * 31 + (S.day ? S.day.i : 0)), c = S.people.filter(p => free(p) && !p.family && !p.secretIM && p.id !== "pohl"), o = [];
  while (c.length && o.length < 2) o.push(c.splice(Math.floor(r() * c.length), 1)[0]);
  o.forEach(p => { p.pages += 1; addLog(p, t); });
  if (!o.length) return "Everybody. It is the most suspicious result you have ever had.";
  return `${o.map(p => p.name).join(" and ")}. One page each.\n\nYou are the only one with a pencil. People work round you, the way water works round a stone.`.replace("You are the only one with a pencil. People work round you, the way water works round a stone.", t.startsWith("No flag") ? "‘Might be at the laundry,’ says the ABV. He says it about both of them." : "You are the only one with a pencil. People sweep round you, the way water goes round a stone.");
}

// ---------- de maand ----------
// Gepind: Subbotnik op zijn zaterdag (clock.js), de keuring in één vaste maand per Akte. De rest: zo min mogelijk herhaling.
const JURY = { "1962-aug": 1, "1977-aug": 1, "1986-sep": 1 };
function build() {
  const T = turn(), r = makeRng((S.seed || 1) * 3 + S.t * 619 + 11), list = {}, N = S.strN = S.strN || {};
  S.str = { t: S.t, list, done: {}, skip: {} };
  if (S.civ || T.late || !clockOn()) return;
  const days = S.days.map((d, i) => ({ d: d.d, free: d.free, sun: isSun(d.d), q: d.q.length, i })).filter(d => d.d.slice(5, 7) === S.days[0].d.slice(5, 7));
  const put = (d, id) => { const v = N[id] || 0; N[id] = v + 1; const home = id === "coal" ? "kollwitz" : null;
    const c = S.people.filter(p => free(p) && !p.family && !p.secretIM && p.id !== "pohl" && (!home || p.home === home) && (id !== "car" || p.age >= 30)); list[d.d] = { id, v, who: c.length ? c[Math.floor(r() * c.length)].id : null }; };
  const sd = subbotDay(S.t), sDay = days.find(d => d.d === sd); if (sDay) put(sDay, "subbotnik");
  if (JURY[T.key]) { const c = days.filter(d => !list[d.d] && !d.free), d = c[c.length - 1]; if (d) put(d, "jury"); }
  const want = S.ch === 3 ? (r() < 0.45 ? 1 : 2) : 3,   // Akte III telt 23 maanden: minder per maand, anders herhaalt het zich
    used = new Set(Object.values(list).map(x => x.id)), open = days.filter(d => !list[d.d]);
  // hoe minder vaak gezien in deze Akte, hoe eerder aan de beurt
  let n = Object.keys(list).length;
  while (n < want && open.length) {
    const d = open.splice(Math.floor(r() * open.length), 1)[0], c = Object.keys(EV).filter(id => !EV[id].pinned && !used.has(id) && EV[id].when(d)).map(id => [id, (N[id] || 0) + r() * 0.9]).sort((a, b) => a[1] - b[1])[0];
    if (!c) continue; used.add(c[0]); put(d, c[0]); n++;
  }
  save();
}
// wat er nu op straat staat, of null. Overdag: ochtend en middag.
function streetNow() {
  if (!S || S.over || S.civ || !clockOn() || S.day.over || keyDay() || !isOpen("street")) return null;   // V1: niet op een sleuteldag, en in Akte I pas vanaf 24 augustus
  if (!S.str || S.str.t !== S.t) build();
  const d = today().d, x = S.str.list[d]; if (!x || S.str.done[d] || !EV[x.id]) return null;
  if (S.day.part !== "morning" && S.day.part !== "day") return null;
  const E = EV[x.id], at = E.at;
  return { ...x, d, at, title: E.title(), tease: E.tease(), label: valOf(E.label) };
}
// voor het dagplan (dienstbuch.js): alleen als je het niet al voorbij liet gaan
function streetRow() {
  const x = streetNow(); if (!x || S.str.skip[x.d]) return null;
  return { t: x.title, s: x.tease, go: () => { if (!ops3D()) { closeSheet(); return streetCard(); } closeSheet(); setMode("district"); walkThere(x.at[0], x.at[1], x.label); } };
}

// ---------- het kaartje ----------
function streetCard() {
  const x = streetNow(); if (!x || document.body.classList.contains("ops")) return; sfx.click();
  const C = EV[x.id].card(x);
  modal(`<div class="kicker">${C.kicker}</div><h1>${esc(x.title)}</h1><div class="result">${esc(C.text)}</div>
    ${C.ch.map((c, i) => `<button class="act" data-c="${i}"><b>${esc(c.t)}${c.time ? ` <em>this part of the day</em>` : ""}</b><span>${esc(c.d)}</span></button>`).join("")}
    <button class="next ghost" id="nx">Walk on</button>`, m => {
    m.querySelectorAll("[data-c]").forEach(b => b.onclick = () => choose(x, C, C.ch[+b.dataset.c]));
    m.querySelector("#nx").onclick = () => { S.str.skip[x.d] = 1; save(); closeModal(); refresh(); };
  });
}
function choose(x, C, c) {
  if (!S.str || S.str.done[x.d]) return; closeModal();
  const fin = how => {
    S.str.done[x.d] = how === "skip" ? "left" : c.k;
    let h = c.t, body, e = {};
    if (how === "skip") { h = "You leave it there"; e = { bu: -1 }; body = "You remember something at the office. They nod. They would have remembered something too, if they had had an office."; }
    else { e = Object.fromEntries(Object.entries(c.e || {}).filter(([, v]) => v)); body = c.r(); if (c.fx) c.fx(); }
    applyE(e); if (c.time) spendTime(c.time); syncStreet(); save(); refresh();
    modal(`<div class="kicker">${C.kicker}</div><h1>${esc(h)}</h1><div class="result">${esc(body)}</div>${chips(e)}<button class="next" id="nx">OK</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); refresh(); }, { lock: true });
  };
  if (x.id === "delivery" && c.k === "queue") return queueGame(goods(x.v), res => { c = { ...c, e: res.e, r: () => res.text, t: res.flash ? "To the front" : res.got ? "Your turn" : "Sold out" }; fin("win"); });   // W2b: de rij speelbaar
  const op = c.chore && opsFor("chore", c.chore);
  if (op) { const d = choreDef(c.chore, x, C); if (d) return op.run("chore", d, fin); }
  fin("win");
}
// de klusjes in 3D (opschore.js)
function choreDef(k, x, C) {
  const kicker = x.title;
  if (k === "sweep") return { mode: "sweep", kicker, rubble: S.ch === 1, mlab: S.ch === 1 ? "Rubble" : "Pavement", verb: "Sweep", start: [-25.2, -15.9], items: [[-26.3, -16.2], [-27.6, -15.8], [-28.7, -16.4], [-29.9, -15.9], [-31.0, -16.3], [-32.0, -15.8]],
    intro: S.ch === 1 ? "Bricks to the left, dust to the right, and nobody asks whose house it was." : "Six heaps. Start at this end; the other end has been claimed.", end: "Swept. As far as the corner, anyway.",
    says: S.ch === 1 ? ["‘That's a good brick,’ says an old man. ‘I know that brick.’", "‘In the West they have machines for this.’ ‘In the West they haven't got the bricks.’", "The man with the list writes down the time again. It is four minutes later."] : ["‘Not into the gutter, comrade. The gutter was Thursday.’", "‘My husband would have come, but he is resting. He rested all week to be ready for it.’", "Somebody looks at the beer. Somebody else says ‘Ten o'clock.’"] };
  if (k === "coal") return { mode: "carry", kicker, mlab: "Cellar", verb: "Fill the bucket", verb2: "Tip it down", from: [-27.0, 2.75], to: [-30.2, 2.35], n: 4, hold: "bucket", start: [-25.6, 3.0], toL: "The cellar window, left of the door.", fromL: "From the heap.", onTake: (i, n) => C3 && C3.heap && C3.heap.scale.set(1 - i * 0.16, 1 - (i + 1) / n * 0.8, 1 - i * 0.16),
    intro: "Heap to cellar window. Four buckets. Herr Pohl will count them, so you needn't.", end: "The pavement is nearly a pavement again.", says: ["‘One,’ says Herr Pohl, from above.", "‘My late husband did it in three. But he wasn't from an office.’", "‘Three,’ says Herr Pohl. ‘You spilled some by the step.’"] };
  if (k === "boxes") { const X = MX; return { mode: "carry", kicker, mlab: "Indoors", verb: "Take a box", verb2: "Put it down", from: [X + 2.2, MZ - 16.1], to: [X - 0.2, MZ - 16.35], n: 4, hold: "crate", holdCol: 0xa88a5a, start: [X + 4.2, MZ - 15.8], toL: "The front door.", fromL: "From the cart.", onTake: (i) => C3 && C3.boxes && C3.boxes[i] && (C3.boxes[i].visible = false),
    intro: "Cart to door. The heavy ones are books. They are all books.", end: "That was the last one. The sofa is somebody else's problem.", says: ["‘Careful, that's the good crockery.’ It sounds like a good deal more crockery than before.", "‘Third floor,’ says somebody at the front. He says it to the sofa.", "‘Is that everything?’ ‘That's everything we're showing.’"] }; }
  if (k === "push" && C3 && C3.car) { world.setBlocks([]); return { mode: "push", kicker, mlab: "Down the road", car: C3.car, dir: -1, len: 4.0, start: [-14.25, 3.6], intro: "Behind the car, inside the ring. Then walk, and keep walking.", end: "It coughs. It catches. It runs.", says: ["‘Second gear!’ shouts one of the three men. He is not pushing.", "‘It's lighter than it looks. It's mostly cotton.’"].slice(S.ch === 1 ? 0 : 0, S.ch === 1 ? 1 : 2) }; }
  return null;
}

// ---------- 3D ----------
let C3 = null, plate = null;
function clear3() { if (!C3) return; C3.ctx.offTick(C3.tick); if (C3.g.parent) C3.g.parent.remove(C3.g); world.setBlocks([]); C3 = null; }
function build3(x) {
  const ctx = world.opsCtx(), { THREE, D, M } = ctx, g = new THREE.Group(), figs = [], o = { ctx, g, key: x.d + x.id, figs }, blocks = [];
  const mt = c => new THREE.MeshLambertMaterial({ color: c }), bx = (w, h, d, c, px, py, pz, ry = 0, to = g) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mt(c)); m.position.set(px, py, pz); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; to.add(m); return m; };
  const fig = (f, px, pz, look, kid, anim) => { const p = ctx.person(0x5a4a3a, figs.length, f); p.position.set(px, 0, pz); p.rotation.y = Math.atan2(look[0] - px, look[1] - pz); if (kid) p.scale.setScalar(0.64); if (p.userData.A) p.userData.A.play(anim || "idle", 0, 1, Math.random()); g.add(p); figs.push(p); blocks.push({ x0: px - 0.12, x1: px + 0.12, z0: pz - 0.12, z1: pz + 0.12 }); return p; };
  const wheel = (px, pz, to = g, r = 0.28) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.05, 12), mt(0x3a2e22)); m.rotation.x = Math.PI / 2; m.position.set(px, r, pz); m.castShadow = true; to.add(m); };
  const cart = (px, pz) => { bx(1.2, 0.08, 0.7, 0x7a5a36, px, 0.42, pz); bx(1.2, 0.2, 0.04, 0x6a4c2c, px, 0.54, pz - 0.34); bx(1.2, 0.2, 0.04, 0x6a4c2c, px, 0.54, pz + 0.34); wheel(px, pz - 0.4); wheel(px, pz + 0.4); bx(0.8, 0.04, 0.04, 0x6a4c2c, px + 0.95, 0.34, pz); blocks.push({ x0: px - 0.6, x1: px + 0.6, z0: pz - 0.4, z1: pz + 0.4 }); };
  // de bestelwagen staat waar geen geparkeerde auto staat (oostkant van de Prenzlauer Allee), anders niet
  const van = () => { const cx = 5.75, z = [-7.7, -8.7, -9.7, -10.7, -11.7].find(z2 => [-0.9, -0.3, 0.3, 0.9].every(q => { const r = ctx.pushOut(cx, z2 + q); return Math.hypot(r[0] - cx, r[1] - z2 - q) < 0.02; })); const c = z != null && instance(M, "barkas_b1000"); if (!c) return; c.scale.setScalar(0.5); c.traverse(m => { if (m.isMesh) { m.castShadow = true; if (m.material.userData.paint) m.material.color.set(0xc8c4b0); } }); c.position.set(cx, 0, z); c.rotation.y = Math.PI / 2; g.add(c); blocks.push({ x0: cx - 0.45, x1: cx + 0.45, z0: z - 1.1, z1: z + 1.1 }); };
  if (x.id === "delivery") {
    const col = { butter: 0xb89a62, "tomato ketchup": 0x9a3a2a }[goods(x.v)] || 0xb8863a;
    [[12.2, 0.17, -8.1], [12.2, 0.5, -8.1], [12.2, 0.83, -8.05], [12.55, 0.17, -7.75]].forEach(([a, b, c]) => bx(0.5, 0.3, 0.36, col, a, b, c, 0.05)); blocks.push({ x0: 11.95, x1: 12.8, z0: -8.3, z1: -7.6 });
    const p = fig("fig_arbeider", 11.5, -7.45, [12.4, -7.9]); p.userData.carry = true; van();
  } else if (x.id === "moving") {
    const X = MX; cart(X + 2.3, MZ - 16.65); o.boxes = [[-0.35, 0.62], [0.05, 0.62], [0.4, 0.62], [0, 0.92]].map(([a, b], i) => bx(0.34, 0.3, 0.34, [0xa88a5a, 0x9a7a4a, 0xb0966a][i % 3], X + 2.3 + a, b, MZ - 16.65, i * 0.1));
    bx(1.3, 0.3, 0.5, 0x6a3f34, X + 3.9, 0.25, MZ - 16.75); bx(1.3, 0.4, 0.12, 0x5e382e, X + 3.9, 0.55, MZ - 16.95); bx(0.04, 1.3, 0.04, 0x8a7a5a, X + 3.35, 0.95, MZ - 16.8); bx(0.26, 0.2, 0.26, 0xd8c08a, X + 3.35, 1.6, MZ - 16.8); blocks.push({ x0: X + 3.2, x1: X + 4.6, z0: MZ - 17.1, z1: MZ - 16.5 });
    fig("fig_burger", X + 1.1, MZ - 16.5, [X + 2.3, MZ - 16.6]); fig("fig_burgeres", X + 3.3, MZ - 15.8, [X + 1.5, MZ - 16.2]); if (!(S.ch === 3 && x.v % 3 === 2)) fig("fig_burgeres", X + 3.9, MZ - 15.75, [X + 2.3, MZ - 16.6], true);
  } else if (x.id === "car") {
    const c = new THREE.Group(), m = instance(M, S.ch === 1 ? "wartburg311" : "trabant601"); if (m) { m.scale.setScalar(0.5); m.traverse(q => { if (q.isMesh) { q.castShadow = true; if (q.material.userData.paint) q.material.color.set([0x7f9aa8, 0xd9d3b8, 0x9aa87f][x.v % 3]); } }); c.add(m); }
    else { bx(1.6, 0.4, 0.75, 0x7f9aa8, 0, 0.4, 0, 0, c); bx(0.9, 0.32, 0.7, 0x7f9aa8, -0.1, 0.75, 0, 0, c); }
    const hood = bx(0.42, 0.03, 0.62, 0x7f9aa8, 0.56, 0.72, 0, 0, c); hood.rotation.z = 0.95;   // motorkap omhoog
    c.position.set(-14.25, 0, 1.5); c.rotation.y = Math.PI / 2; g.add(c); o.car = c; o.hood = hood; blocks.push({ x0: -14.7, x1: -13.8, z0: 0.5, z1: 2.5 });
    fig("fig_arbeider", -13.1, 0.7, [-14.2, 0.8]); fig("fig_burger", -12.7, -0.1, [-14.2, 0.8]); fig("fig_burger", -15.4, 0.4, [-14.2, 0.8]);
  } else if (x.id === "coal") {
    const h = new THREE.Group(); h.position.set(-27.0, 0, 2.5); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 0.62 * Math.sqrt((i % 23) / 23), y = Math.max(0.04, 0.46 * (1 - r / 0.66)) * (i > 22 ? 1 : 0.55); const b = bx(0.17, 0.08, 0.09, i % 3 ? 0x1c1b1a : 0x2c2a27, Math.cos(a) * r, y, Math.sin(a) * r * 0.75, a, h); b.rotation.x = (i % 5) * 0.2 - 0.4; } const cone = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.45, 9), mt(0x191817)); cone.position.y = 0.2; cone.scale.z = 0.75; h.add(cone); g.add(h); o.heap = h;
    bx(0.6, 0.4, 0.06, 0x17150f, -30.2, 0.22, 1.93); blocks.push({ x0: -27.4, x1: -26.6, z0: 2.2, z1: 2.75 });
    fig("fig_vrouw", -28.1, 2.55, [-27, 2.6]);
  } else if (x.id === "pioneers") {
    cart(-19.2, 7.0 - 0.05); for (let i = 0; i < 4; i++) bx(0.36, 0.14, 0.26, 0xcfc8b0, -19.5 + (i % 2) * 0.4, 0.55 + Math.floor(i / 2) * 0.15, 6.95, i * 0.2); for (let i = 0; i < 4; i++) bx(0.07, 0.2, 0.07, i % 2 ? 0x3f6a4a : 0x8ab0a8, -18.78, 0.56, 6.75 + i * 0.11);
    [[-20.3, 6.75], [-18.0, 6.45], [-17.7, 6.95]].forEach(([a, b], i) => { const p = fig(i === 1 ? "fig_burgeres" : "fig_burger", a, b, [-19, 5.6], true); const n = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.09, 0.12), mt(0x2f5aa8)); n.position.set(0, 1.12, 0.1); p.add(n); });   // blauw: Jungpioniere
  } else if (x.id === "flags") {
    fig("fig_vopo", -22.3, 2.95, [-25, 4.0]); for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.5), new THREE.MeshLambertMaterial({ color: 0xc42a1f, side: THREE.DoubleSide })); f.position.set(-27.4 - i * 1.05, 3.6 + (i % 2) * 1.2, 2.1); g.add(f); }
  } else if (x.id === "jury") {
    fig("fig_burger", -27.3, 2.6, [-28.5, 2]); fig("fig_burgeres", -26.8, 3.15, [-28.5, 2]); fig("fig_arbeider", -28.9, 3.25, [-28.5, 1.9]);
  }
  figs.forEach(p => p.userData.A && p.userData.A.update(0.02));   // E5: meteen in houding, anders staan ze van ver met de armen wijd
  g.traverse(m => { m.userData.noCol = true; m.userData.bld = "c:street"; }); D.add(g); world.addTappables([g]);
  o.tick = (dt, t) => { const ops = document.body.classList.contains("ops"), ch = ops && document.getElementById("ops")?.dataset.mode === "chore"; g.visible = !ops || ch; if (!g.visible) return; if (o.hood) o.hood.visible = !ch; if (Math.hypot(ctx.PL.x - x.at[0], ctx.PL.z - x.at[1]) < 45) figs.forEach(p => p.userData.A && p.userData.A.update(dt));
    if (!ops && !o.told && ctx.live() && Math.hypot(ctx.PL.x - x.at[0], ctx.PL.z - x.at[1]) < 9) { o.told = true; if (S.str && !S.str.skip[x.d]) toast(esc(x.tease)); } };
  ctx.onTick(o.tick); o.blocks = blocks; world.setBlocks(blocks); C3 = o;
}
// het huisnummer naast de deur van Kollwitzstraße 12
function syncPlate() {
  const won = !!(S.house && S.house.won && S.house.won[S.ch]);
  if (!plate && !won) return;
  if (!plate) { const { THREE, D } = world.opsCtx(); const cv = document.createElement("canvas"); cv.width = cv.height = 64; const c = cv.getContext("2d"); plate = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.03), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(cv) })); plate.userData = { noCol: true, c, gold: null }; plate.position.set(-27.07, 1.42, 1.96); D.add(plate); }
  plate.visible = won; const gold = S.ch >= 3; if (plate.userData.gold === gold) return; plate.userData.gold = gold;
  const c = plate.userData.c; c.fillStyle = gold ? "#d8ae3a" : "#ece4cc"; c.fillRect(0, 0, 64, 64); c.strokeStyle = gold ? "#8a6a1a" : "#8a2a1e"; c.lineWidth = 5; c.strokeRect(4, 4, 56, 56); c.fillStyle = gold ? "#5a420e" : "#2a2620"; c.textAlign = "center"; c.textBaseline = "middle";
  if (gold) { c.font = "bold 36px Arial"; c.fillText("12", 32, 34); } else { [18, 27, 36, 45].forEach((y, i) => c.fillRect(i ? 14 : 20, y, i ? 36 : 24, i ? 3 : 5)); }
  plate.material.map.needsUpdate = true;
}
// bij elke verversing (ui.refresh → residents.syncCast). Geeft het praatpunt terug voor world.setCast.
function syncStreet() {
  if (!world || !world.opsCtx || !world.setBlocks || document.body.classList.contains("ops")) return [];
  const x = streetNow(); syncPlate();
  if (!x) { clear3(); return []; }
  if (!C3 || C3.key !== x.d + x.id) { clear3(); build3(x); } else world.setBlocks(C3.blocks);
  return [{ id: "street", x: x.at[0], z: x.at[1], r: x.at[2], label: x.label }];
}
const streetIs = id => { const x = streetNow(); return !!x && x.id === id; };

export { EV, streetNow, streetRow, streetCard, choose, syncStreet, streetIs, build as buildStreet };
