// ===================== X4c/X4d: WAT JE IN FRIEDRICHSHAIN EN BIJ DE BORNHOLMER STRASSE DOET =====================
// Zelfde regels als de Alexanderplatz (alexlife.js): één ding per uitstap (S.trip.act), rondlopen en kijken is gratis.
// Een plek = een `spot` in fhain.js/bornholm.js + een blok in SIGHTS[dest][v]. Teksten: hele zinnen (WRITERS-ROOM.md).
// Feiten: BRONNEN.md → X4c en X4d.
import { FX } from "./fhain.js";
import { BX } from "./bornholm.js";
import { famL } from "./clock.js";
import { SH } from "./map.js";
import { applyE, chips } from "./rules.js";
import { P, S, esc, save, turn } from "./state.js";
import { closeModal, modal, personView, refresh, sheet } from "./ui.js";
import { dkey, hash } from "./residents.js";
import { sfx } from "./audio.js";

const y = () => turn().y, pick = (a, k = "") => a[hash(dkey() + k) % a.length];
const fam = () => famL() === "your mother" ? "your mother" : famL();
const talk = place => () => { const g = SH.gossip([], place, false); return { r: g.r.replace("Someone at the counter knows everybody.", "Two women from your own district are standing in front of you, and they think nobody here knows them."), e: g.e, pid: g.pid }; };
const couple = () => SH.couple();

// ---------- Friedrichshain ----------
const BOOKS = {
  label: "The bookshop", title: "The bookshop",
  text: () => S.ch === 1 ? "The bookshop takes up two arches of the arcade. The window is full of the classics in blue cloth, and behind them, half hidden, there is a shelf of crime novels that sells out every Thursday."
    : S.ch >= 4 ? "The bookshop is still here. Half the window is now West German paperbacks, and the other half is the old stock at a quarter of the price. The quarter-price half is busier."
    : pick(["The shop is long and quiet, and the assistants know their customers by what they ask for. Whoever asks for a book that has not come in is told, very politely, to try again in a year.", "There is a queue at the counter for a book that has not arrived yet. The people in it are talking about the book as if they had read it."]),
  ch: [
    { t: "Buy something for home", d: "Family +3.", e: { fam: 3 }, r: () => `You buy a book of fairy tales with coloured plates and carry it home under your coat, as if it were something else. ${fam() === "your mother" ? "Your mother" : "Katrin"} turns the pages and says that the pictures are nicer than the stories. That is true of most books.` },
    { t: "Watch who asks for what", d: "A bookshop is a card index with prices.", go: talk("books") },
  ],
};
const CAFE = (name) => ({
  label: name(), title: name(),
  text: () => S.ch === 1 ? "The café has big windows and small tables, and it is full of young people who have made one cup last since lunch. A waitress in a white apron moves between them as if she were crossing a river on stones."
    : S.ch >= 4 ? "The café is open, but nobody is sure for how long. The new prices are written on a piece of card in a hand that does not quite believe them."
    : "The café is warm and smells of coffee and wet coats. At the tables by the window people sit with one cup for an hour, and look at the Allee as if it were the sea.",
  ch: [
    { t: "Sit by the window", d: "Conscience +2. An hour that belongs to nobody.", e: { c: 2 }, r: () => pick(["You order a coffee and watch the trams and the Trabants and the people who walk the whole length of the Allee because it is beautiful. Nobody here knows who you are. For an hour you aren't anybody either.", "The window steams up from the inside. A child at the next table draws a house in the steam, and then a second house, and then a wall between them. Her mother wipes it all away with her sleeve, without a word."]) },
    { t: "Watch the corner table", d: "Two people who should not know each other.", go: couple },
  ],
});
const FOUNTAIN = {
  label: "The fountain", title: "Strausberger Platz",
  text: () => "In the middle of the square a wide fountain throws its water into a bowl of coloured tiles. The two towers stand on either side of it like the gateposts of a city that has not been built yet.",
  ch: [
    { t: "Sit on the rim", d: "Conscience +2.", e: { c: 2 }, r: () => "The spray drifts over you when the wind turns. A boy runs round the bowl, faster and faster, until his grandmother calls him back by both of his names. You have nowhere to be for a quarter of an hour, and you sit there for twenty minutes." },
    { t: "Look up at the windows", d: "Who lives in the towers.", e: { xp: 2, g: 1 }, r: () => "The flats in the towers went to people who were owed something: builders, prizewinners, men with long service. Behind one curtain a man stands quite still and looks down at the square, at you. Then he lets the curtain fall, and you write down which floor it was." },
  ],
};
const TILES = {
  label: "The timber roof", title: "The tiles",
  text: () => y() >= 1992 ? "The tiles are still falling, but now there is an argument about who has to pay for the timber roof. Somebody has written on one of its posts that the building is older than the argument."
    : "The façade is covered with ceramic tiles, and some of them have come loose. Along the arcade a timber roof has been built over the pavement to catch them. People walk underneath it with their shoulders slightly raised, as if that would help.",
  ch: [
    { t: "Pick up a tile", d: "There is one at your feet.", e: { c: 2 }, r: () => "It is cream-coloured and heavier than it looks, and on the back there is a little grey mortar and a stamp you can't read. You put it in your pocket. At home you put it on the windowsill, and nobody asks you about it, which is how you know that everybody has one." },
    { t: "Note the state of the building", d: "Somebody ought to report it.", e: { g: 1, xp: 2 }, r: () => "You write it down: the arcade, the net, the bare patches, the date. Then you realise that the report will go to the people who already know, and that they have built a roof. It is the most honest thing in the street." },
  ],
};
const STATUE = {
  label: () => turn().key <= "1961-okt" && S.ch === 1 && y() === 1961 ? "The statue" : "The empty place",
  title: () => y() === 1961 ? "Stalin, in bronze" : "A patch of new gravel",
  text: () => y() === 1961 ? "He stands near the sports hall with one hand in his coat, a little larger than life. The street is named after him. Pigeons have long since stopped respecting either."
    : "In November the street was renamed overnight, and the statue went the same night. Now there is fresh gravel, and the people who walk past look at the gravel a moment too long, as if he might still be there.",
  ch: [
    { t: "Stand there a minute", d: "Conscience +1.", e: { c: 1 }, r: () => y() === 1961 ? "An old man takes off his hat as he goes past, and then puts it back on before anyone can decide what it meant. You don't take off your hat. You notice that you have thought about it." : "A tram conductor on his break tells you that they did it with a crane and a lorry and no lights. ‘Like moving house when you owe rent,’ he says, and then he remembers who might be listening and talks about the weather for a long time." },
    { t: "Note who stops", d: "Somebody always does.", e: { g: 1, c: -1, xp: 2 }, r: () => "A woman of about sixty stops, opens her bag, and closes it again. You write down her coat, her bag, and the time. It is very little, and it is exactly what the forms ask for." },
  ],
};
const WEST = {
  label: "The building site", title: "Towards Alexanderplatz",
  text: () => "Past Strausberger Platz the old Allee stops, and a new one begins in concrete. Cranes swing over the gaps. The board says that flats, a cinema and a café are coming. There are more cranes than there are people to work them.",
  ch: [
    { t: "Count the cranes", d: "Conscience +1.", e: { c: 1 }, r: () => "You count eleven. A man beside you counts twelve. You count again and get twelve as well, and you both feel that something has been achieved." },
    { t: "Talk to the builders", d: "They know more than the board.", e: { xp: 3, g: 1 }, r: () => "They are a man short in every gang since August, and they say so quite plainly. One of them remembers June 1953, when the builders on this street put down their tools first. He doesn't say anything about it. He only says the date, and then he goes back to work." },
  ],
};
const PARADE = {
  label: "The stand", title: "The parade",
  text: () => "On the far side of the Allee there is a stand draped in red, and behind the barriers the soldiers and the tanks are coming past in a noise you feel in your teeth. The people on the pavement wave little paper flags that were handed out this morning.",
  ch: [
    { t: "Wave a flag", d: "Favour +1, Conscience −1.", e: { g: 1, c: -1 }, r: () => "You wave. The man next to you waves exactly as hard as you do. You look at each other and both understand that each of you is watching the other one waving." },
    { t: "Watch the crowd, not the tanks", d: "Somebody is not waving.", e: { xp: 3, c: -1 }, r: () => "A young woman in the second row is holding her flag upside down. It might be an accident. You write it down, and then you write ‘possibly an accident’, and then you cross that out." },
  ],
};

// ---------- Bornholmer Straße ----------
const GATE = {
  label: "As far as the barrier", title: "The crossing",
  text: () => S.ch === 1 ? "The street goes up towards the bridge and then stops at a barrier, a hut and two soldiers. Beyond them is the bridge, and beyond the bridge is Wedding, which belongs to the French. The soldiers look at you, and you stop where they want you to stop."
    : "Lamps on tall masts, low huts, a striped barrier, a fence in front of all of it. A car comes from the other side, stops, and is looked at for a long time. Then the barrier goes up for it, and down again behind it, and the bridge is empty.",
  ch: [
    { t: "Watch the cars come through", d: "Who comes, and who meets them.", e: { xp: 3, g: 1 }, r: () => `Three cars in an hour. The second one has ${S.ch === 1 ? "West German" : "West Berlin"} plates and stops round the corner, and an elderly woman gets in with a cake tin. You write down the number. Then you look at the cake tin for a while, because it is the only thing in your notebook today that has been baked.` },
    { t: "Show your card and ask to look", d: "Conscience −1.", e: { g: 1, c: -1 }, r: () => "The lieutenant looks at your card for a long time and then lets you stand inside the hut for five minutes. You see the forms, the stamps, a kettle, and a list of names on the wall. He turns the list round before you can read it. ‘You understand,’ he says, and you do." },
  ],
};
const BELOW = {
  label: "The trains below", title: "The station nobody uses",
  text: () => "From the street you can see down into the railway cutting. There is a platform down there, with a roof and a staircase, and the trains from the West go through without stopping. Two border soldiers stand on the empty platform, as if they were waiting for one of them.",
  ch: [
    { t: "Watch the next train", d: "Conscience +2.", e: { c: 2 }, r: () => "It comes slowly, because the line curves, and for a moment you can see the passengers. A man is reading a newspaper. A girl looks out of the window at the empty platform, and at the soldiers, and at you on the bridge above them. Then she is in the other half of the city again." },
    { t: "Note how often they run", d: "A timetable is information.", e: { xp: 2, g: 1 }, r: () => "Every ten minutes, in both directions, and the soldiers on the platform never look up at the passengers. You write down the times. They are exactly the same as in the timetable you could buy in West Berlin, and you have just spent an hour copying it." },
  ],
};
const TOWER = {
  label: "The watchtower", title: "The tower",
  text: () => y() >= 1992 ? "One tower is still standing, because nobody has decided who owns it. Children have written their names on the door, and somebody has planted beans at its foot."
    : "The tower stands at the corner of the strip. You can't see the man in it, but you know that he can see you, and that he is noting down a person in a grey coat who is looking at the tower.",
  ch: [
    { t: "Look back at it", d: "Conscience +1.", e: { c: 1 }, r: () => y() >= 1992 ? "You go up to the door and put your hand on it. It is just concrete, cold and a little damp. A boy on a bicycle asks if you were in there. You tell him no, quite truthfully." : "You look up at it for a whole minute. Then you notice that you have straightened your coat, and you go home." },
    { t: "Walk along the strip", d: "As close as you can.", e: { xp: 2 }, r: () => y() >= 1992 ? "You walk the strip from the bridge to the next street. There are rabbits. There are sand and weeds and the holes where the lamp posts stood. An old man is walking his dog where the dog run used to be, and the dog doesn't know the difference." : "After a hundred metres a man in plain clothes falls into step beside you and asks where you are going. You show him your card. He apologises, and then he walks the hundred metres back beside you anyway." },
  ],
};
const CORNER = {
  label: "The corner pub", title: "The last pub before the border",
  text: () => "It is a small pub with a big stove, and the regulars live in the streets near the wall. They talk about the border the way people at the seaside talk about the sea: as if it were weather.",
  ch: [
    { t: "Have a beer and listen", d: "The talk is about the neighbours.", go: talk("kneipe") },
    { t: "Ask about the bridge", d: "Conscience −1, Favour +1.", e: { g: 1, c: -1, xp: 2 }, r: () => "The landlord says that the bridge is called after a man named Böse, and that this is the only funny thing about it. Then he asks what you want to know about it, and you hear how quiet the room has become." },
  ],
};
const BRIDGE = {
  label: "The bridge", title: "The Bösebrücke",
  text: () => "You can walk across now. Halfway over there is no line, no paint, nothing to tell you that it was ever anything but a bridge. Cars come and go, and the barrier has gone to wherever barriers go.",
  ch: [
    { t: "Walk to the other side", d: "Conscience +4.", e: { c: 4 }, r: () => "It takes two minutes. On the other side there is a bakery and a bus stop and a man selling Christmas trees, though it isn't Christmas. You buy a roll, because you feel you ought to do something, and you eat it on the way back." },
    { t: "Stand in the middle", d: "Look both ways.", e: { c: 2 }, r: () => "From the middle you can see both stations, both streets, and the place where the barrier stood. A woman stops beside you. ‘I was here that night,’ she says, without being asked. ‘Were you?’ You tell her that you were at home." },
  ],
};
const STATION92 = {
  label: "The station", title: "Bornholmer Straße station",
  text: () => "The trains stop here again. The staircase from the bridge has been opened and swept, and on the platform there are people who have never stood there before, with ordinary shopping bags.",
  ch: [
    { t: "Go down to the platform", d: "Conscience +3.", e: { c: 3 }, r: () => "You stand on the platform where the soldiers walked. A train comes in, stops, and opens its doors, and you get on it for one stop just to see what that is like, and then you take the next one back." },
    { t: "Talk to the man in the ticket office", d: "He has been here a while.", e: { c: 1 }, r: () => "He tells you that the station opened again two days before Christmas 1990, and that on the first morning people came only to stand on the platform and look at it. Some of them, he says, are still coming." },
  ],
};

const STRIP = {
  label: "The empty strip", title: "Where the crossing was",
  text: () => "Sand, weeds, and square holes in the ground where the lamp masts stood. The huts have gone, and so has the barrier. People cut across the strip now as if it had always been a short cut.",
  ch: [
    { t: "Walk across it", d: "Conscience +2.", e: { c: 2 }, r: () => "It takes thirty steps. You count them, out of habit. A boy on a bicycle rides straight across where the barrier stood and doesn't slow down, and you realise that you had slowed down." },
    { t: "Look for something left", d: "There is always something.", e: { c: 1 }, r: () => "In the sand you find a rusty bolt and a piece of striped paint the size of a stamp. You keep the paint. At home you put it in the drawer with the things you don't know what to do with." },
  ],
};
const SIGHTS = {
  fhain: {
    1: { books: BOOKS, cafe: CAFE(() => "The café"), statue: STATUE, west: WEST },
    2: { books: BOOKS, cafe: CAFE(() => "The café"), fountain: FOUNTAIN },
    3: { books: BOOKS, cafe: CAFE(() => "The café"), fountain: FOUNTAIN, tiles: TILES, parade: PARADE },
    5: { books: BOOKS, cafe: CAFE(() => "The café"), fountain: FOUNTAIN, tiles: TILES },
  },
  bornholm: {
    1: { gate: GATE, tower: TOWER, corner: CORNER, below: BELOW },
    2: { gate: GATE, tower: TOWER, corner: CORNER, below: BELOW },
    3: { gate: GATE, tower: TOWER, corner: CORNER, below: BELOW },
    5: { bridge: BRIDGE, station: STATION92, strip: STRIP, corner: CORNER },
  },
};
const NAME = { fhain: "Karl-Marx-Allee", bornholm: "Bornholmer Straße" };
const OXS = { fhain: FX, bornholm: BX };
const nameOf = d => d === "fhain" && y() === 1961 && turn().key !== "1961-nov" && S.ch === 1 && !late61() ? "Stalinallee" : NAME[d];
const late61 = () => false;   // de Akte I-beurten van 1961 vallen alle drie vóór de hernoeming (13 nov. 1961)
const lbl = s => typeof s === "function" ? s() : s;

function tripPts(dest, X) {
  const ox = OXS[dest], out = [{ id: "trip-home", x: ox + X.spot.ubahn[0], z: X.spot.ubahn[1], r: 1.8, label: dest === "bornholm" ? "Back to Schönhauser Allee" : "U-Bahn · the train home" }];
  Object.entries(SIGHTS[dest][X.v] || {}).forEach(([k, s]) => { const at = X.spot[k]; if (at) out.push({ id: `trip:${dest}:${k}`, x: ox + at[0], z: at[1], r: 2.3, label: lbl(s.label) }); });
  return out;
}
const used = () => !S.trip || S.trip.act;
const USED = () => S.civ ? "You have seen what you came for. The rest is just walking." : "You have done one thing here today. A second one would be a habit, and you know what habits are for.";
let VNOW = {};
function tripTap(id) {
  if (!id.startsWith("trip:")) return false; const [, dest, k] = id.split(":"), s = (SIGHTS[dest][VNOW[dest]] || {})[k]; if (!s) return true;
  sfx.click(); const no = used();
  modal(`<div class="kicker">${esc(nameOf(dest))}</div><h1>${esc(lbl(s.title))}</h1><div class="result">${esc(s.text())}</div>
    ${no ? `<p class="note">${esc(USED())}</p>` : `<div class="choices">${s.ch.map((c, i) => `<button class="ch" data-c="${i}"><b>${esc(c.t)}</b><span>${esc(c.d)}</span></button>`).join("")}</div>`}<button class="next${no ? "" : " ghost"}" id="nx">Walk on</button>`, m => {
    m.querySelector("#nx").onclick = closeModal;
    m.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { const c = s.ch[+b.dataset.c], x = c.go ? c.go() : { r: c.r(), e: c.e }; done(nameOf(dest), c.t, x); });
  });
  return true;
}
function done(kicker, title, x) {
  if (used()) return closeModal(); S.trip.act = 1; const e = { ...(x.e || {}) };
  if (S.civ) ["g", "bu", "d", "xp", "res"].forEach(k => delete e[k]);
  S.stats.leisure = (S.stats.leisure || 0) + 1; applyE(e); save(); refresh(); sfx.paper();
  modal(`<div class="kicker">${esc(kicker)}</div><h1>${esc(title)}</h1><div class="result">${esc(x.r)}</div>${chips(e)}<button class="next" id="nx">OK</button>${x.pid ? `<button class="next ghost" id="op">Open file ${esc(P(x.pid).name)}</button>` : ""}`, m => {
    m.querySelector("#nx").onclick = () => { closeModal(); refresh(); }; const o = m.querySelector("#op"); if (o) o.onclick = () => { closeModal(); sheet(el => personView(el, P(x.pid))); }; }, { lock: true });
}
const setV = (dest, v) => { VNOW[dest] = v; };

export { SIGHTS, tripPts, tripTap, setV, nameOf };
