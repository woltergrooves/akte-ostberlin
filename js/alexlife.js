// ===================== X4b: WAT JE OP DE ALEXANDERPLATZ DOET =====================
// Per Akte eigen plekken met een keuze, plus de bewoners die er werken, studeren of hun vrije dag doorbrengen.
// Eén ding per uitstap (S.trip.act); rondlopen en kijken is altijd gratis. Teksten: hele zinnen (WRITERS-ROOM.md).
// Feiten: BRONNEN.md → X4. Een nieuwe plek = een `spot` in alex.js + een blok in SIGHTS.
import { OX } from "./alex.js";
import { TRAITS, monthOf } from "./data.js";
import { famL, clockOn, today } from "./clock.js";
import { SH } from "./map.js";
import { applyE, chips } from "./rules.js";
import { envFor } from "./turn.js";
import { P, Pron, S, addLog, conf, discoverLinks, esc, free, pron, save, trLabel, turn } from "./state.js";
import { closeModal, modal, personView, refresh, sheet } from "./ui.js";
import { dkey, hash, known, note, placeAt, who } from "./residents.js";
import { sfx } from "./audio.js";

const y = () => turn().y, pick = (a, k = "") => a[hash(dkey() + k) % a.length];
const gossip = () => { const g = SH.gossip([], "alex", false); return { r: g.r.replace("Someone at the counter knows everybody.", "Two people from your district are standing behind you, and they think nobody here knows them."), e: g.e, pid: g.pid }; };
const thread = () => SH.couple();
const FAM1 = () => famL();   // 1961: your mother; na de bruiloft Katrin; daarna Katrin and Jens

// ---------- de plekken ----------
// elk: { label, kicker?, title, text: () => …, ch: [{ t, d, e, r | go }] }
const LINE_D = {
  label: "The bricked-up stairs", title: "Line D",
  text: () => S.ch === 1 ? "These stairs used to go down to line D. They were bricked up in August, and the mortar is a lighter grey than the rest of the wall. Line D still runs. It belongs to the West now. It runs from one part of West Berlin to another, underneath your side of the city, and it passes under this square without stopping.\n\nIf you stand still you can feel it in your feet."
    : `The stairs to line D have been closed since August 1961. Most people walk past without seeing them, and the young ones think it is simply a wall. ${pick(["A train goes by underneath. A woman with a pram stops, looks at the pavement, and walks on a little faster.", "Every few minutes there is a low rumble. The official explanation is that there is no rumble."])}`,
  ch: [
    { t: "Listen at the wall", d: "Wait for the next one.", e: { c: 3 }, r: () => S.ch === 1 ? "It comes from the left and goes to the right. It slows down under the square, and then it is gone. Somebody down there has just looked out of a lit window at a dark platform, and at a guard, and has been carried past you, a few metres below your shoes."
      : "You count the seconds between one train and the next. It is an old habit, and there is nobody to report it to. When you take your hand off the bricks there is dust on your palm, and you wipe it on the inside of your pocket, where it won't show." },
    { t: "Note who else is listening", d: "You are not the only one standing still.", e: { g: 1, c: -2, xp: 2 }, r: () => "A man of about fifty has been tying the same shoelace for two trains. When he sees you he ties the other one. You write down his coat, his height, and the time, and you leave out that you were standing there first." },
  ],
};
const CLOCK = {
  label: "The World Clock", title: "The World Clock",
  text: () => {
    const m = monthOf(turn()), prot = y() === 1989 && m >= 6;
    if (prot) return "Since the local elections in May, people have come to this square on the seventh of every month. They meet near the clock, because everybody can find it. Their complaint is that somebody has counted the votes wrongly, and the somebody is the state.\n\nToday it is quiet. Three young men with sports bags have been looking up at the clock for half an hour. They belong to your Ministry, and everybody can see it.";
    return S.ch === 2 ? "Twenty-four time zones on an aluminium drum, and a model of the solar system turning on top. It has stood here since 1969, and everybody in the city arranges to meet under it. You can read exactly what time it is in all the places you can't go to."
      : "Everybody in East Berlin has waited under this clock for somebody. A father is explaining to his daughter that it is already evening in Tokyo. She asks him how he knows, if nobody is allowed to go and look.";
  },
  ch: [
    { t: "Watch who meets whom", d: "It is the best place in the Republic for it.", go: thread },
    { t: "Look up the time in Havana", d: "Nobody can object to Havana.", e: { c: 2 }, r: () => "It is early morning in Havana. You stand there a little longer than anyone needs to, and you find that you have also looked up Tokyo and London. A boy beside you is copying the names of the cities into a school exercise book. ‘For geography,’ he says at once, without being asked." },
  ],
};
const SIGHTS = {
  1: {
    ho: { label: "The HO department store", title: "The HO department store", text: () => `The state department store takes up most of the Alexanderhaus. ${y() === 1961 ? "Until the middle of August people came over from West Berlin to buy cheaply here, and the newspapers complained about it every day. They have stopped coming. The shelves are not any fuller, and the newspapers have changed the subject." : "There are nylon shirts in the window and a sign that says they are in the window. Inside, a saleswoman is explaining to a queue what a decoration article is."}`,
      ch: [
        { t: "Buy something for home", d: "Family +4. Whatever there is.", e: { fam: 4 }, r: () => `There are egg cups. You buy four egg cups, in two colours, and carry them home in a paper bag. ${FAM1() === "Katrin" ? "Katrin" : "Your mother"} puts them on the table one after another and asks what happened to the eggs.` },
        { t: "Stand in the queue and listen", d: "Nobody lowers their voice in a queue.", go: gossip },
      ] },
    site: { label: "The building site", title: "The house of the teachers", text: () => y() === 1961 ? "A hoarding, a hole in the ground, and a board with a drawing of a tower block on it. The Haus des Lehrers is going to stand here: twelve floors of glass and steel, and a hall with a dome next to it. Behind you are houses that still have holes in them from 1945."
        : "The frame of the Haus des Lehrers is going up behind the hoarding. People stop and count the floors. It is the first really modern building on the square, and everyone has an opinion about it, including the pigeons.",
      ch: [
        { t: "Read the board out loud", d: "Some people can't believe it until they hear it.", e: { c: 2, bu: 1 }, r: () => "You read it to an old woman who has left her glasses at home. ‘For teachers,’ she says. ‘And where are they?’ A good many teachers went West this summer and last. Neither of you says that. She thanks you and tells you that you have a clear voice." },
        { t: "Talk to the bricklayers", d: "They are having their second breakfast.", e: { xp: 3, g: 1 }, r: () => "They are two men short since August, and they have written ‘ill’ beside both names, because there is no column for it. They tell you this quite openly. Then one of them looks at your shoes, and from then on the work is going well and the Plan will be met." },
      ] },
    stop: { label: "The tram stop", title: "The tram stop", text: () => "Trams from half the city cross this square, and all of them are full. The conductor hangs out of the door and shouts that there is room in the middle. Nobody has ever seen the middle.",
      ch: [
        { t: "Wait with the others", d: "Listen while you do it.", go: gossip },
        { t: "Help with the pram", d: "It takes two people and the conductor.", e: { c: 2, bu: 1 }, r: () => "You lift the front and the conductor lifts the back. The mother holds the baby and gives instructions. The tram leaves with one of your gloves on it, and for a moment somebody in East Berlin is waving to you because she means it." },
      ] },
    lineD: LINE_D,
  },
  2: {
    store: { label: "The Centrum store", title: "The Centrum department store", text: () => "This is the biggest department store in the Republic, behind a curtain of aluminium honeycomb. People come from Dresden and Rostock with empty suitcases, because Berlin gets the deliveries first. On the second floor there is a queue, and the end of it is on the first.",
      ch: [
        { t: "Join the queue", d: "Family +5. You will find out what it is for.", e: { fam: 5 }, r: () => `It is for children's shoes from Czechoslovakia. They have one size left that is too big for Jens and one that is too small. You take the big ones. Katrin says he'll grow into them, and Jens wears them to bed.` },
        { t: "Watch the visitors from Saxony", d: "They talk more freely here than they do at home.", e: { g: 1, xp: 2 }, r: () => "A man from Dresden is holding a coffee machine in both arms and telling a stranger how long he has been looking for one. He says that Berlin lives off the rest of the country. Several people nod. You could write down eleven names if you wanted to, and you would have to begin with the saleswoman." },
      ] },
    clock: CLOCK,
    fountain: { label: "The fountain", title: "The Fountain of International Friendship", text: () => pick(["Water runs down a spiral of copper bowls into a basin with an enamelled rim. People sit on the edge and put their feet in. It isn't allowed, and the policeman has decided to look at the Television Tower.", "On the edge of the basin sit two soldiers on leave, a class from Magdeburg, and a young man with long hair and a guitar. The guitar has a case, and it is the case that interests the policeman."]),
      ch: [
        { t: "Sit down for a while", d: "Conscience +3.", e: { c: 3 }, r: () => "The stone is warm. For a quarter of an hour you are a man on the edge of a fountain, and nobody could prove anything else. The young man with the guitar asks whether you have a light. You have, and he gives you back the matches and says thank you." },
        { t: "Ask the guitarist for his papers", d: "He is expecting it.", e: { g: 2, c: -3, bu: -1 }, r: () => "He has the right page open before you have finished the sentence. He lives in Pankow, he is twenty-one, and he is an apprentice. The people on both sides move away from him along the rim. When you give the papers back, he is sitting alone in the middle of a very long seat." },
      ] },
    hotel: { label: "The Interhotel", title: "Hotel Stadt Berlin", text: () => "It is the tallest hotel in the Republic, with a restaurant at the top from which you can see the whole of Berlin. The waiters are trained to seat guests from the Republic on the side that faces east. In the lobby there are Swedes, Bulgarians, two businessmen from Düsseldorf, and three men reading newspapers who are from your Ministry.",
      ch: [
        { t: "Sit in the lobby and watch", d: "The colleagues won't mind. Much.", e: { g: 2, xp: 2, c: -1 }, r: () => "A chambermaid takes a pair of tights from one of the men from Düsseldorf and puts them in her apron. All three newspapers go down by a centimetre. You realise that the Ministry now has four men in this lobby, and that all four of them have just watched a chambermaid pocket a pair of tights." },
        { t: "Take the lift to the top", d: "A coffee costs what a lunch costs elsewhere.", e: { c: 3 }, r: () => "You ask for a table on the other side, and the waiter looks at your card and gives you one. From up here the Wall is a thin pale line that takes a strange way through the houses, like something drawn by a man who was being pushed. You can see your own street. You can also see how near everything is." },
      ] },
    lineD: LINE_D,
  },
  3: {
    store: { label: "The Centrum store", title: "The Centrum department store", text: () => pick(["There is a delivery. Nobody has announced it, but the square has begun to lean towards the doors. A woman coming out with a box is asked by five people what is in it, and she tells them, because in this country that is good manners.", "On the ground floor they have hung up a banner about the assortment. Under the banner there are four kinds of plastic bowl. A couple from Karl-Marx-Stadt is buying all four."]),
      ch: [
        { t: "Join the queue", d: "Family +5. You will find out what it is for.", e: { fam: 5 }, r: () => `It is for towels. They are good towels, and you may have two. Katrin holds them against the light and asks how long you stood there. When you tell her, she puts them away for guests.` },
        { t: "Listen at the complaints desk", d: "It is the most honest room in the building.", go: gossip },
      ] },
    clock: CLOCK,
    lehrer: { label: "The long mosaic", title: "The Haus des Lehrers", text: () => "A band of mosaic runs all the way round the building, like a stripe on a cup: eight hundred thousand small stones, and every figure in it is strong and looks into the distance. It shows life in the Republic. A punk with a padlock round his neck is leaning against the wall underneath and is not in it.",
      ch: [
        { t: "Ask him what he thinks of it", d: "The mosaic, you mean.", e: { c: 3, xp: 2 }, r: () => "He looks up for a while. ‘Nobody's waiting for anything,’ he says. ‘Look at them. Not one queue.’ Then he asks if you are from the police. You say no, which is true in a narrow sense, and he says that they always say that." },
        { t: "Tell him to move along", d: "There is a conference in the hall tomorrow.", e: { g: 2, c: -3 }, r: () => "He goes as far as the next pillar, which belongs to a different building. From there he bows to you. Two schoolgirls laugh, and they stop as soon as you turn round." },
      ] },
    hotel: { label: "The Interhotel", title: "Hotel Stadt Berlin", text: () => "Guests from the West pay in their own money here, and the Intershop in the building sells them coffee, whisky and jeans. At the side entrance a boy of seventeen asks every foreigner for the time, in English. What he really wants to know is whether they will change money.",
      ch: [
        { t: "Watch the side entrance", d: "Everything interesting leaves through it.", go: gossip },
        { t: "Send the boy home", d: "Before somebody else finds him.", e: { c: 4, g: -1 }, r: () => "‘Your mother is looking for you,’ you say. He looks at you, then at the man by the taxis, whom he hadn't noticed, and he goes. The man by the taxis closes his notebook and gives you a look that will reach Kessler before you do." },
      ] },
    lineD: LINE_D,
  },
  4: {
    stage: { label: "The speakers' lorry", title: "Saturday, 4 November 1989", text: () => "The stage is the back of a lorry, in front of the Haus des Reisens. Actors called this demonstration, and the authorities have approved it. Half a million people have come, so the approval hardly matters. Since eleven o'clock writers, actors, a pastor and two men from the Party have been speaking, one after the other, and television is showing all of it live.\n\nThe square sounds strange, and it takes you a while to understand why: nobody here is whispering.",
      ch: [
        { t: "Stay and listen", d: "As a private person. If you still know how.", e: { c: 8, fam: 2 }, r: () => "An old actress is the last to speak, and she is cheered for longer than any minister you have ever seen. Markus Wolf, who ran your Ministry's foreign intelligence for more than thirty years, spoke from the same lorry earlier. They whistled at him, and people near the front say that his hands were shaking. You notice that your own hands are in your pockets.\n\nA woman next to you gives you half of her sandwich. She doesn't ask where you work. She has simply brought too many." },
        { t: "Look for faces you know", d: "It is what you were trained for.", e: { c: -2, xp: 3 }, go: () => { const L = S.people.filter(p => free(p) && !p.family && !p.secretIM), n = L.length; const a = L[hash(dkey()) % Math.max(1, n)]; if (a) { a.pages += 1; addLog(a, "Seen at Alexanderplatz on 4 November 1989"); } return { r: `${a ? `${a.name} is here, with a thermos.` : "Half of your card index is here."} So is the woman from the Kaufhalle, and the whole of the second floor of Kollwitzstraße, and a colleague from your own corridor with a child on his shoulders. He sees you, and neither of you greets the other.\n\nAfter forty names you stop counting. A list is only useful if there is somebody who isn't on it.`, e: { c: -2, xp: 3 }, pid: a && a.id }; } },
      ] },
    clock: { label: "The World Clock", title: "The World Clock", text: () => "People have climbed on to the base of the clock to see better. The placards are home-made, from bed sheets and the backs of wallpaper. One asks Wandlitz to show its face. One wants to turn the People's Chamber into the Krenz Checkpoint. The stewards wear green and yellow sashes that say ‘No violence’, and a policeman at the corner is reading the placards and moving his lips.",
      ch: [
        { t: "Read the placards", d: "All of them, if you have the time.", e: { c: 5 }, r: () => "You have read forty years of reports about what people really think. Here it is in their own handwriting, with spelling mistakes, and it is much funnier than you were ever told. You catch yourself laughing at one of them. It is about you." },
        { t: "Copy them down", d: "Somebody will ask for it on Monday.", e: { g: 2, c: -4 }, r: () => "You fill four pages. A boy holds his placard still for you so that you can get it right, and he spells the difficult word. ‘Which newspaper?’ he asks. You say that it is an internal one." },
      ] },
    lineD: { ...LINE_D, text: () => "You can't hear the trains on line D today. Half a million people are standing on top of it, and for the first time since 1961 the noise is on this side of the wall." },
  },
  5: {
    stall: { label: "A trestle table", title: "Pieces of the Wall", text: () => "A man is selling pieces of the Wall from a trestle table: small, medium, and with paint. There are also fur hats, Soviet medals, and an officer's cap of the People's Police. Every piece of concrete comes with a certificate, and he stamps the certificates himself.",
      ch: [
        { t: "Ask which section it is from", d: "You would know.", e: { c: 2 }, r: () => "‘Bernauer Straße,’ he says. ‘All of it.’ You look at the piece in your hand. The concrete is too fine and the pebbles are wrong, and you are probably the only customer he has ever had who can tell. You put it back and say that it is very interesting." },
        { t: "Buy the smallest one", d: "Jens can do with it what he likes.", e: { fam: 3 }, r: () => "Jens turns it over on the kitchen table. ‘Is it real?’ he asks. You tell him no. He thinks about that for a long time, and then he puts it on his shelf anyway, with the certificate." },
      ] },
    clock: { label: "The World Clock", title: "The World Clock", text: () => "People still meet under it. There is a travel agency across the square now with the prices in the window: Havana, two weeks, flight included. Some of the names on the drum are out of date, because the cities have changed them faster than anyone can paint.",
      ch: [
        { t: "Wait here for a while", d: "You haven't arranged to meet anybody.", e: { c: 3 }, r: () => "In half an hour nine people are met by nine other people. You used to write down such things. Now you only see that nearly all of them look at the clock first and then at each other, and that when they do find each other they all make the same face." },
        { t: "Read the prices in the window", d: "Four people could go as far as Mallorca.", e: { fam: 2, c: -1 }, r: () => "You do the sum twice. At home Katrin does it a third time. You get as far as the suitcases, which you haven't got, and then you both laugh, and she cuts the advertisement out and pins it up in the kitchen." },
      ] },
    lineD: { label: "The stairs to line D", title: "The stairs to line D", text: () => "The bricks have gone. The stairs to the platform have been open again since the first of July 1990, and people run down them with shopping bags because their train is coming. It really is only a flight of stairs.",
      ch: [
        { t: "Go down", d: "It has taken you thirty-one years.", e: { c: 5 }, r: () => "The tiles are old and somebody has cleaned them. A train comes in, stops, and opens its doors in front of you, and you stand there until a woman asks whether you are getting on. You let it go. You walk up and down the whole platform once, counting your steps, the way the guards must have done." },
        { t: "Ask the man at the bottom", d: "He has been standing there for some time.", e: { c: 2 }, r: () => "‘I used to hear it from up there,’ he says. ‘My sister lived in Neukölln. I always thought, that might be her one.’ He is about seventy. You tell him that you used to hear it as well, and you don't tell him why you were listening." },
      ] },
  },
};

// ---------- bewoners op het plein ----------
function alexFolk() {
  if (!S || S.civ) return []; const tod = envFor().tod;
  return S.people.filter(p => (free(p) || p.status === "im") && !p.family && !p.secretIM && placeAt(p, tod) === "ubahn").sort((a, b) => hash(a.id + dkey()) - hash(b.id + dkey())).slice(0, 5).map(p => ({ p, seen: known(p) }));
}
let HERE = [];
const FIG = p => p.traits.includes("punk") && S.ch === 3 && p.age < 35 ? "fig_punk" : p.sex === "f" ? (p.age > 45 ? "fig_vrouw" : "fig_burgeres") : hash(p.id) % 2 ? "fig_arbeider" : "fig_burger";
function placeFolk(AX) { AX.unstand(HERE); HERE = alexV4(AX) ? [] : alexFolk().map(({ p }, i) => ({ ...AX.stand(i, FIG(p)), pid: p.id })); }
const alexV4 = AX => AX.v === 4;   // op 4 november zoek je zelf in de menigte
function alexPts(AX) {
  const out = [{ id: "alex-home", x: OX + AX.spot.ubahn[0], z: AX.spot.ubahn[1] - 0.2, r: 1.6, label: "U-Bahn · the train home" }];
  HERE.forEach(h => { const p = P(h.pid); if (p) out.push({ id: "alex-p:" + h.pid, x: OX + h.x, z: h.z, r: 1.7, pri: 0.4, label: known(p) ? p.name : "Somebody from your district" }); });
  Object.entries(SIGHTS[AX.v]).forEach(([k, s]) => { const at = AX.spot[k]; if (at) out.push({ id: "alex:" + k, x: OX + at[0], z: at[1], r: 2.3, label: s.label }); });
  V = AX.v; return out;
}
let V = 1;
const used = () => !S.trip || S.trip.act;
const USED = () => S.civ ? "You have seen what you came for. The rest is shopping." : "You have done one thing here today. A second one would be a habit, and you know what habits are for.";

function alexTap(id) {
  if (id.startsWith("alex-p:")) { folk(P(id.slice(7))); return true; }
  if (!id.startsWith("alex:")) return false;
  const s = SIGHTS[V][id.slice(5)]; if (!s) return true; sfx.click(); const no = used();
  modal(`<div class="kicker">Alexanderplatz</div><h1>${esc(s.title)}</h1><div class="result">${esc(s.text())}</div>
    ${no ? `<p class="note">${esc(USED())}</p>` : `<div class="choices">${s.ch.map((c, i) => `<button class="ch" data-c="${i}"><b>${esc(c.t)}</b><span>${esc(c.d)}</span></button>`).join("")}</div>`}<button class="next${no ? "" : " ghost"}" id="nx">Walk on</button>`, m => {
    m.querySelector("#nx").onclick = closeModal;
    m.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { const c = s.ch[+b.dataset.c], x = c.go ? c.go() : { r: c.r(), e: c.e }; done(s.title, c.t, x); });
  });
  return true;
}
function done(kicker, title, x) {
  if (used()) return closeModal(); S.trip.act = 1; const e = { ...(x.e || {}) };
  if (S.civ) ["g", "bu", "d", "xp", "res"].forEach(k => delete e[k]);   // 1992: geen dienst meer
  S.stats.leisure = (S.stats.leisure || 0) + 1; applyE(e); save(); refresh(); sfx.paper();
  modal(`<div class="kicker">Alexanderplatz · ${esc(kicker)}</div><h1>${esc(title)}</h1><div class="result">${esc(x.r)}</div>${chips(e)}<button class="next" id="nx">OK</button>${x.pid ? `<button class="next ghost" id="op">Open file ${esc(P(x.pid).name)}</button>` : ""}`, m => {
    m.querySelector("#nx").onclick = () => { closeModal(); refresh(); }; const o = m.querySelector("#op"); if (o) o.onclick = () => { closeModal(); sheet(el => personView(el, P(x.pid))); }; }, { lock: true });
}
// iemand uit de kartotheek, ver van huis
const T = (s, p) => s.replaceAll("{P}", known(p) ? p.fn : Pron(p)).replaceAll("{p}", known(p) ? p.fn : pron(p)).replaceAll("{he}", pron(p)).replaceAll("{his}", p.sex === "f" ? "her" : "his").replaceAll("{him}", p.sex === "f" ? "her" : "him");
function scene(p) {
  const off = clockOn() && today().free;
  if (p.work === "alex" && !off) return pick(["{P} works in the department store and is spending the break outside, next to the staff entrance. {P} eats a roll and watches the customers go in, the way a farmer watches the weather.", "{P} is standing by the staff entrance in a grey overall, smoking. The customers ask {him} what has come in today, and {he} says ‘nothing’, quite kindly, to each of them."], p.id);
  if (p.work === "uni" && !off) return pick(["The university is a quarter of an hour's walk from here, and the lecture began ten minutes ago. {P} has a briefcase, a book, and no hurry at all.", "{P} is sitting on {his} briefcase and reading. The book has been covered in brown paper, as careful people do with library books, and as other people do with other books."], p.id);
  return pick(["It is {his} free day. At home everybody knows {him}, and here {he} walks quite differently, with {his} hands out of {his} pockets.", "{P} has put on {his} good coat to come here. {He} looks at the shop windows, one after another, and then looks round to see who else is doing it.".replace("{He}", Pron(p)), "{P} has been standing on the same spot for a quarter of an hour, looking at the stairs of the U-Bahn. Every time a train arrives, {he} straightens up."], p.id);
}
function folk(p) {
  if (!p) return; sfx.click(); const no = used(), tod = envFor().tod;
  modal(`<div class="kicker">Alexanderplatz · from your own district</div><h1>${esc(who(p))}</h1><div class="result">${esc(T(scene(p), p))}</div>
    ${no ? `<p class="note">${esc(USED())}</p>` : `<div class="choices"><button class="ch" id="w"><b>Watch from a distance</b><span>No manpower. People are careless where nobody knows them.</span></button><button class="ch" id="h"><b>Go over and say hello</b><span>As a neighbour. It may even be true.</span></button></div>`}<button class="next${no ? "" : " ghost"}" id="nx">Walk on</button>`, m => {
    m.querySelector("#nx").onclick = closeModal; if (no) return;
    m.querySelector("#w").onclick = () => {
      const c = p.traits.find(t => TRAITS[t] && !TRAITS[t].tw && !conf(p, t)), hit = c && hash(p.id + dkey() + "w") % 100 < 55; p.pages += 2; note(p, tod, "ubahn", true); addLog(p, "Watched at Alexanderplatz"); if (hit) { p.known[c] = { s: "zeker" }; discoverLinks(); }
      done(p.name, "From a distance", { r: T(hit ? "After twenty minutes somebody comes up the stairs, and the two of them walk once round the square together. You can't hear a word of it. You don't have to, because {p} is talking with both hands, and in your own street {he} has never used even one." : "Nothing happens. {P} buys a sausage, eats it, and feels in {his} pocket for the ticket home. You have now seen what {he} looks like when {he} isn't being looked at, and that goes into the file as well.", p) + (hit ? `\n\n✓ ${p.name}: ${trLabel(c)}` : ""), e: { xp: hit ? 4 : 2 }, pid: p.id });
    };
    m.querySelector("#h").onclick = () => { const l = (p.dis || 0) < 35; p.dis = Math.max(0, (p.dis || 0) - (l ? 4 : 0)); p.pages += 1; note(p, tod, "ubahn", false); addLog(p, "Met by chance at Alexanderplatz"); done(p.name, "A neighbour", { r: T(l ? "{P} is surprised, and then pleased. Two people from the same street who meet three stops away are nearly friends. You talk about the weather and about what there is in the store, and {he} shows you which queue is the right one." : "{P} says good day before you do. Then {he} tells you, although you haven't asked, why {he} is here, for how long, and which train {he} is taking home. It is a complete and orderly statement, and it only needs a signature.", p), e: l ? { bu: 2, c: 1 } : { c: -2, xp: 2 }, pid: p.id }); };
  });
}

export { SIGHTS, alexFolk, alexPts, alexTap, placeFolk };
