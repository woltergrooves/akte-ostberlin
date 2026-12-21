// ===================== X4c/X4d: WAT JE IN FRIEDRICHSHAIN EN BIJ DE BORNHOLMER STRASSE DOET =====================
// Zelfde regels als de Alexanderplatz (alexlife.js): één ding per uitstap (S.trip.act), rondlopen en kijken is gratis.
// Een plek = een `spot` in fhain.js/bornholm.js + een blok in SIGHTS[dest][v]. Teksten: hele zinnen (WRITERS-ROOM.md).
// Feiten: BRONNEN.md → X4c en X4d.
import { kinoNight } from "./kino.js";
import { FX } from "./fhain.js";
import { BX } from "./bornholm.js";
import { PX } from "./pankow.js";
import { WX } from "./weissensee.js";
import { ZX } from "./zoo.js";
import { KX } from "./kreuzberg.js";
import { MX } from "./mitte.js";
import { famL } from "./clock.js";
import { SH } from "./map.js";
import { applyE, chips } from "./rules.js";
import { P, S, esc, save, turn } from "./state.js";
import { closeModal, modal, personView, refresh, sheet } from "./ui.js";
import { dkey, hash } from "./residents.js";
import { sfx } from "./audio.js";
import { regPts, regTap } from "./regulars.js";   // spoor C: vaste figuren, cast, bewoners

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
    { t: "Buy something for home", d: "Family +3.", e: { fam: 3 }, r: () => `You buy a book of fairy tales with coloured plates and carry it home wrapped in newspaper, like everybody else in the queue. ${fam() === "your mother" ? "Your mother" : "Katrin"} turns the pages and says that the pictures are nicer than the stories. That is true of most books.` },
    { t: "Watch who asks for what", d: "A bookshop is a card index with prices.", go: talk("books") },
  ],
};
const CAFE = (name) => ({
  label: name(), title: name(),
  text: () => S.ch === 1 ? "The café has big windows and small tables, and it is full of young people who have made one cup last since lunch. A waitress in a white apron moves between them as if she were crossing a river on stones."
    : S.ch >= 4 ? "The café is open, but nobody is sure for how long. The new prices are written on a piece of card in a hand that does not quite believe them."
    : "The café is warm and smells of coffee and wet coats. At the tables by the window people sit with one cup for an hour, and look at the Allee as if it were a film.",
  ch: [
    { t: "Sit by the window", d: "Conscience +2. An hour that belongs to nobody.", e: { c: 2 }, r: () => pick(["You order a coffee and watch the trams and the Trabants and the people who walk the whole length of the Allee because it is beautiful. Nobody here knows who you are. For an hour you aren't anybody either.", "The window steams up from the inside. A child at the next table draws a house in the steam, and then a second house, and then a wall between them. Her mother wipes it all away with her sleeve, without a word."]) },
    { t: "Watch the corner table", d: "Two people who should not know each other.", go: couple },
  ],
});
const FOUNTAIN = {
  label: "The fountain", title: "Strausberger Platz",
  text: () => "In the middle of the square a wide ring of copper holds a fountain, and its jet rises higher than the lamp posts. The two towers stand on either side of it like the gateposts of a city that has not been built yet.",
  ch: [
    { t: "Sit on the rim", d: "Conscience +2.", e: { c: 2 }, r: () => "The spray drifts over you when the wind turns. A boy runs round the basin, faster and faster, until his grandmother calls him back by both of his names. You have nowhere to be for a quarter of an hour, and you sit there for twenty minutes." },
    { t: "Look up at the windows", d: "Who lives in the towers.", e: { xp: 2, g: 1 }, r: () => "The flats in the towers went to builders, prizewinners and men with long service. Behind one curtain a man stands quite still and looks down at you. Then he lets the curtain fall, and you write down which floor it was." },
  ],
};
const TILES = {
  label: "The timber roof", title: "The tiles",
  text: () => y() >= 1992 ? "The tiles are still falling, but now there is an argument about who has to pay for the shelter. Somebody has written ‘Who pays?’ on one of its posts."
    : "The façade is covered with ceramic tiles, and some of them have come loose. Along the arcade a shelter has been built over the pavement to catch them. People walk underneath it with their shoulders slightly raised, as if that would help.",
  ch: [
    { t: "Pick up a tile", d: "There is one at your feet.", e: { c: 2 }, r: () => "It is cream-coloured and heavier than it looks, and on the back there is a little grey mortar and a stamp you can't read. You put it in your pocket. At home you put it on the windowsill, and nobody asks you about it, which is how you know that everybody has one." },
    { t: "Note the state of the building", d: "Somebody ought to report it.", e: { g: 1, xp: 2 }, r: () => "You write it down: the arcade, the shelter, the bare patches, the date. Then you realise that the report will go to the people who already know, and that they have built a shelter. It is the most honest thing in the street." },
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
  text: () => "On the far side of the Allee there is a stand draped in red, and behind the barriers the soldiers and the armoured vehicles are coming past in a noise you feel in your teeth. The people on the pavement wave little paper flags that were handed out this morning.",
  ch: [
    { t: "Wave a flag", d: "Favour +1, Conscience −1.", e: { g: 1, c: -1 }, r: () => "You wave. The man next to you waves exactly as hard as you do. You look at each other and both understand that each of you is watching the other one waving." },
    { t: "Watch the crowd, not the vehicles", d: "Somebody is not waving.", e: { xp: 3, c: -1 }, r: () => "A young woman in the second row is holding her flag upside down. It might be an accident. You write it down, and then you write ‘possibly an accident’, and then you cross that out." },
  ],
};

// ---------- Bornholmer Straße ----------
const GATE = {
  label: "As far as the barrier", title: "The crossing",
  text: () => S.ch === 1 ? "The street goes up towards the bridge and then stops at a barrier, a hut and two soldiers. Beyond them is the bridge, and beyond the bridge is Wedding, which belongs to the French. The soldiers look at you, and you stop where they want you to stop."
    : "Lamps on tall masts, low huts, a striped barrier, a fence in front of all of it. A car comes from the other side, stops, and is looked at for a long time. Then the barrier goes up for it, and down again behind it, and the bridge is empty.",
  ch: [
    { t: "Watch the cars come through", d: "Who comes, and who meets them.", e: { xp: 3, g: 1 }, r: () => `Three cars in an hour. The second one stops round the corner, and an elderly woman waits beside it with a cake tin. You write down the number. Then you look at the cake tin for a while, because it is the only thing in your notebook today that has been baked.` },
    { t: "Show your card and ask to look", d: "Conscience −1.", e: { g: 1, c: -1 }, r: () => "The lieutenant looks at your card for a long time and then lets you stand inside the hut for five minutes. You see the forms, the stamps, a kettle, and a list of names on the wall. He turns the list round before you can read it. ‘You understand,’ he says, and you do." },
  ],
};
const BELOW = {
  label: "The trains below", title: "The station nobody uses",
  text: () => "From the street you can see down into the railway cutting. There is a platform down there, with a roof and a staircase, and the trains from the West go through without stopping. Two border soldiers stand on the empty platform, as if they were waiting for a train that is not allowed to stop.",
  ch: [
    { t: "Watch the next train", d: "Conscience +2.", e: { c: 2 }, r: () => "It comes slowly, because the line curves, and for a moment you can see the passengers. A man is reading a newspaper. A girl looks out of the window at the empty platform, and at the soldiers, and at you on the bridge above them. Then the train is gone, and she is back in her own half of the city." },
    { t: "Note how often they run", d: "A timetable is information.", e: { xp: 2, g: 1 }, r: () => "Every ten minutes or so, in both directions, and the soldiers on the platform never look up at the passengers. You write down the times. They match the timetable on sale in West Berlin, so you have just spent an hour copying what anyone can buy." },
  ],
};
const TOWER = {
  label: "The watchtower", title: "The tower",
  text: () => y() >= 1992 ? "One tower is still standing. Children have written their names on the door, and somebody has planted beans at its foot."
    : "The tower stands at the corner of the strip. You can't see the man in it, but you know that he can see you, and that he is noting down a person in a grey coat who is looking at the tower.",
  ch: [
    { t: "Look back at it", d: "Conscience +1.", e: { c: 1 }, r: () => y() >= 1992 ? "You go up to the door and put your hand on it. It is just concrete, cold and a little damp. A boy on a bicycle asks if you were in there. You tell him no, quite truthfully." : "You look up at it for a whole minute. Then you notice that you have straightened your coat, and you go home." },
    { t: "Walk along the strip", d: "As close as you can.", e: { xp: 2 }, r: () => y() >= 1992 ? "You walk the strip from the bridge to the next street. You pass rabbits, sand, weeds and the holes where the lamp posts stood. An old man is walking his dog where the dog run used to be, and the dog doesn't know the difference." : "After a hundred metres a man in plain clothes falls into step beside you and asks where you are going. You show him your card. He apologises, and then he walks the hundred metres back beside you anyway." },
  ],
};
const CORNER = {
  label: "The corner pub", title: "The last pub before the border",
  text: () => "It is a small pub with a big stove, and the regulars live in the streets near the wall. They talk about the border the way people at the seaside talk about the sea: as if it were weather.",
  ch: [
    { t: "Have a beer and listen", d: "The talk is about the neighbours.", go: talk("kneipe") },
    { t: "Ask about the bridge", d: "Conscience −1, Favour +1.", e: { g: 1, c: -1, xp: 2 }, r: () => "The landlord says that everybody here calls it simply the bridge, and that he has never needed another name for it. Then he asks what you want to know about it, and you hear how quiet the room has become." },
  ],
};
const BRIDGE = {
  label: "The bridge", title: "The Bösebrücke",
  text: () => "You can walk across now. Halfway over there is no line, no paint, nothing to tell you that it was ever anything but a bridge. Cars come and go, and the barrier has gone to wherever barriers go.",
  ch: [
    { t: "Walk to the other side", d: "Conscience +4.", e: { c: 4 }, r: () => "It takes two minutes. On the other side there is a bakery and a bus stop and a flower stall and a man selling newspapers. You buy a roll, because you feel you ought to do something, and you eat it on the way back." },
    { t: "Stand in the middle", d: "Look both ways.", e: { c: 2 }, r: () => "From the middle you can see both streets and the place where the barrier stood. A woman stops beside you. ‘I was here on the ninth of November,’ she says, without being asked. ‘Were you?’ You tell her that you were at home." },
  ],
};
const STATION92 = {
  label: "The station", title: "Bornholmer Straße station",
  text: () => "The trains stop here again. The staircase from the bridge has been opened and swept, and on the platform there are people who have never stood there before, with ordinary shopping bags.",
  ch: [
    { t: "Go down to the platform", d: "Conscience +3.", e: { c: 3 }, r: () => "You stand on the platform where the soldiers walked. A train comes in, stops, and opens its doors, and you get on it for one stop just to see what that is like, and then you take the next one back." },
    { t: "Talk to the man in the ticket office", d: "He has been here a while.", e: { c: 1 }, r: () => "He tells you that the station opened again on the twenty-second of December 1990, and that on the first morning people came only to stand on the platform and look at it. Some of them, he says, are still coming." },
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
// ---------- X4e: Pankow ----------
const RING = {
  label: "The villas", title: "The Majakowskiring",
  text: () => S.ch === 1 ? "An oval street of villas in big gardens, with a barrier and a guard hut at the entrance. Until 1960 the men who run the country lived here, and the West still calls the whole government ‘Pankow’ because of it. Most have since moved to a new estate in the woods, but the barrier has stayed."
    : S.ch === 2 ? "The villas are still here, behind their fences. Some of them are guest houses of the government now, and one is the residence of an ambassador, with his car outside. The gardens are tidier than any garden in your district, and nobody is ever in them."
    : S.ch === 3 ? "Villas behind fences, embassy plates on the cars, and a quiet that is maintained by somebody. The people from the flats round the corner walk their dogs here because it is the only street where the dogs are not allowed to bark."
    : "The fences are still there, but the gates are open. On two of the villas there are handwritten notices from people who say the house belonged to their grandparents. On a third there is a notice from the people who live in it now, saying that it doesn't.",
  ch: [
    { t: "Walk slowly past the gardens", d: () => S.ch >= 4 ? "Conscience +2." : "Conscience +1.", e: () => ({ c: S.ch >= 4 ? 2 : 1 }), r: () => S.ch === 1 ? "A sentry at the barrier watches you all the way to the corner and back. You walk as if you were thinking about something else, which is the hardest way to walk." : S.ch >= 4 ? "A woman is measuring the front of a villa with a tape measure. A man inside the villa is watching her through the curtain. Neither of them looks at you, and for once you are the only one in the street who has nothing to do with it." : "In one garden an old gardener is raking leaves that have not fallen yet. He nods to you in the way that people nod to anyone who might be from the Ministry." },
    { t: "Note the cars", d: "Plates, makes, how long they stay.", e: { xp: 3, g: 1 }, r: () => S.ch === 1 ? "A black car, a driver, a man in a coat who comes out of a villa with a briefcase and gets in without looking round. You write down the number. Later you find out that it is a number that you are not supposed to have written down." : S.ch >= 4 ? "There are new cars with Western plates outside two of the houses, and a removal van outside a third. You write down the numbers out of habit, and then you realise there is nobody left to give them to." : "Two cars with diplomatic plates and one with no plates at all. You write all three down. The one with no plates is the only one that is interesting, and it is also the one that would cost you most to ask about." },
  ],
};
const CASTLE = {
  label: "Schloss Schönhausen", title: "The palace in the park",
  text: () => S.ch === 1 ? "Behind the railings, at the end of a gravel drive, stands a small baroque palace, white and quiet. The first President lived and worked here until he died in 1960. Now the Council of State meets here, and two Volkspolizisten stand at the gate as if they were part of the railings."
    : S.ch <= 3 ? "Behind the railings is the palace where the government puts its guests: presidents, prime ministers, men from countries you have to look up. There is a flag on the pole and two black cars on the drive. The policemen at the gate look at you without moving their heads."
    : "The palace stands empty. In early 1990 the Round Table sat here, and in June 1990 the foreign ministers met here to settle what Germany was going to be. Now the gate is open, and there is nobody to tell you where you may not go.",
  ch: () => S.ch <= 3 ? [
    { t: "Look through the railings", d: "Conscience +1.", e: { c: 1 }, r: () => S.ch === 1 ? "A man in a grey suit comes out onto the steps, looks at the sky, and goes back in. That is all. You have seen a member of the Council of State checking the weather, and you can't tell anyone." : "A car comes up the drive and a man with a moustache gets out, and a woman with flowers walks towards him and then stops, because somebody has told her to wait. You watch the whole thing from the railings, like a child at a wedding." },
    { t: "Show your card to the guards", d: "Favour +1, Conscience −1.", e: { g: 1, c: -1, xp: 2 }, r: () => "The older policeman reads your card twice and then tells you, very politely, that your card is valid everywhere except here. He says it as if he had said it before, to people with better cards than yours." },
  ] : [
    { t: "Walk up the drive", d: "Conscience +3.", e: { c: 3 }, r: () => "The gravel is loud under your feet. The windows are shuttered, and there is a notice about opening hours that nobody has decided yet. You stand on the steps where the guests used to be photographed, and nobody photographs you." },
    { t: "Ask the gardener about the Round Table", d: "He was here.", e: { c: 2 }, r: () => "He tells you that they argued until late every time, and that the kitchen ran out of coffee twice. ‘Every one of them thought he was the one making history,’ he says. ‘Most of them were right, for about a week.’" },
  ],
};
const PANKE = {
  label: "The Panke", title: "The little river",
  text: () => "Behind the trees at the end of the street a narrow river runs past, brown and slow, between banks of nettles. Children have built a dam of stones across it, and the river goes round the dam without complaint.",
  ch: [
    { t: "Sit on the bank", d: "Conscience +2.", e: { c: 2 }, r: () => "You sit for a quarter of an hour and watch a leaf go round the same stone four times. Nobody from your district would believe that you have ever sat anywhere doing nothing, and you don't intend to tell them." },
    { t: "Talk to the people walking their dogs", d: "Pankow knows things about itself.", go: () => talk("pankow")() },
  ],
};
// ---------- X4e: Weißensee ----------
const LAKE = {
  label: "The lake", title: "The Weißer See",
  text: () => turn().winter ? "The lake is grey and still, and near the edge there is a skin of ice that the ducks walk on carefully, as if it might be reported. A few people are walking the path round the water with their collars up."
    : "The round lake lies in the middle of the park, with willows hanging into the water and a path all the way round. Old men sit on the benches with their faces turned to the sun, and they all have the same newspaper folded on their knees.",
  ch: [
    { t: "Walk once round the lake", d: "Conscience +2.", e: { c: 2 }, r: () => "It takes twenty minutes. On the far side a boy is fishing with a bent pin and a piece of bread, and he tells you that he caught a carp here last year, as big as his arm. By the time you have walked round to your side again, the carp has grown." },
    { t: "Sit on the bench and listen", d: "Who talks to whom.", go: () => talk("lake")() },
  ],
};
const BATH = {
  label: "The Strandbad", title: "The lido",
  text: () => turn().winter ? "The lido is closed for the winter. The wooden changing huts are locked, the sand has been raked smooth, and somebody has written the date of the opening in May on a piece of card in the window."
    : "Wooden changing huts, a strip of sand, a jetty, and the whole of Weißensee lying on towels. A lifeguard in a white cap sits on a high chair and blows his whistle at anybody who swims further than he would.",
  ch: [
    { t: () => turn().winter ? "Read the notices" : "Pay and go in", d: () => turn().winter ? "Conscience +1." : `Family +2. Take ${famL() === "your mother" ? "an afternoon off" : "the family next time"}.`, e: () => turn().winter ? { c: 1 } : { fam: 2, c: 1 }, r: () => turn().winter ? "The notices tell you what is forbidden at the lido: dogs, ball games outside the marked area, glass, and ‘conduct that disturbs other bathers’. It is the most complete list of forbidden things you have ever read that doesn't come from your own office." : `You sit on the sand in your trousers and watch the children jump off the end of the jetty, one after another. At home you tell ${fam()} that you were at the lake. Next Sunday you all go together, and it is the first plan in months that nobody has to change.` },
    { t: "Watch who meets whom", d: "A lido is a crowded place with no pockets.", go: couple },
  ],
};
const KIOSK = {
  label: "The kiosk", title: () => S.ch >= 4 ? "The snack bar" : "Refreshments",
  text: () => S.ch >= 4 ? "The kiosk sells Coca-Cola now, and a sausage that costs three times what it used to. The woman behind the counter is the same woman, and she gives you the same look."
    : "A green kiosk at the gate of the park sells lemonade, sausages and ice cream when there is any. There is a queue, of course. The people in it talk to each other in the friendly way of people who will never see each other again.",
  ch: [
    { t: "Buy something and stand in the sun", d: "Conscience +1, Family +1.", e: { c: 1, fam: 1 }, r: () => S.ch >= 4 ? "You buy a sausage and a Coca-Cola and eat them standing up, looking at the lake. The Coca-Cola is too sweet and the sausage is the same as always, and it is the sausage you will remember." : "You buy a lemonade with a straw and drink it standing up. It tastes of woodruff and of every Sunday of your childhood, and you are surprised by how much you don't mind that." },
    { t: "Listen to the queue", d: "Everybody in it has an opinion.", go: () => talk("kiosk")() },
  ],
};
const GRAVES = {
  label: "The Jewish cemetery", title: "Behind the yellow gate",
  text: () => S.ch >= 4 ? "The gate is open, and there is a man at a table who hands out skullcaps to visitors who have not brought their own. Inside, the paths have been cleared a little further than last year, and a few gravestones have been set upright again."
    : "Behind a long brick wall lies one of the largest Jewish cemeteries in Europe. Most of it has become a forest, with ivy over the gravestones and trees growing out of the family plots. The community that looks after it is small and old, and it can only keep a few of the paths open.",
  ch: [
    { t: "Go in and walk for a while", d: "Conscience +3.", e: { c: 3 }, r: () => "You walk along a path until the noise of the tram is gone. The names on the stones are the names of the people who lived in your district before the war: the same streets, the same trades, the same years of birth as your grandparents. You stay longer than you meant to, and you don't write anything down." },
    { t: "Note who goes in", d: () => S.ch >= 4 ? "Nobody asks you to any more." : "Favour +1, Conscience −2.", e: () => S.ch >= 4 ? { c: -1 } : { g: 1, c: -2, xp: 2 }, r: () => S.ch >= 4 ? "You stand by the gate with your notebook for ten minutes before you realise what you are doing. Then you put the notebook away, and the man at the table looks at you as if he had seen people like you before." : "An old man with a watering can, two students with a camera, a woman from the West with flowers. You write them down. It is the easiest list you have ever made, and it is the only one you would like to tear up straight away." },
  ],
};

// ---------- spoor C · W5b: 1992 vrij naar het Westen (Bahnhof Zoo en Kreuzberg) ----------
const thomasW = () => S.flags && S.flags.thomasGone84;
const Z_KIOSK = { label: "The newspaper kiosk", title: "The kiosk",
  text: () => "Forty newspapers on pegs, and now two of them are from your side of the city. The kiosk man sells you the Berliner Zeitung without looking up, as if you were anybody.",
  ch: [
    { t: "Buy a West paper and read it on a bench", d: "Conscience +2.", e: { c: 2 }, r: () => "You read it from the front page to the weather. On page eleven there is a short report about the files in the Normannenstraße. You read that twice, and then you fold the paper very small, out of habit." },
    { t: "Read the headlines for free", d: "Some habits stay.", e: { c: 1 }, r: () => "You read the headlines from the pavement, the way you used to read files upside down on other people's desks. Nobody minds now. That is the strange part." },
  ] };
const Z_CAFE = { label: "The café on the corner", title: "Coffee on the Kurfürstendamm",
  text: () => `The same café as before, with the same waiter in the same white jacket, or his son. You have Deutschmarks in your wallet now, earned and not counted out by anyone. ${famL() === "your mother" ? "" : famL() + " would like it here."}`,
  ch: [
    { t: "Sit down with a coffee and cake", d: "Family +2. Six marks.", e: { fam: 2, c: 1 }, r: () => "The coffee comes in a pot with a jug of cream. Nobody at the next table looks at you twice, and after a while you stop checking whether they do." },
    { t: "Take a cake home in a box", d: "Family +3.", e: { fam: 3 }, r: () => "A cake in a white box with a ribbon, carried home on the S-Bahn like a parcel from the Ministry. At home it is gone in ten minutes." },
  ] };
const Z_FRUIT = { label: "The fruit stall", title: "The fruit stall",
  text: () => "Bananas, oranges, and the green hairy ones that the sign still calls kiwis. The stall man says ‘bitte schön’ to everybody, and nobody queues any more.",
  ch: [{ t: "Buy bananas, out of principle", d: "Family +1.", e: { fam: 1, c: 1 }, r: () => "Two marks. The bananas are brown by Thursday, like everyone else's. It turns out that was all there was to it." }] };
const Z_PHONE = { label: "A telephone box", title: "A telephone box",
  text: () => thomasW() ? "A yellow box with a telephone book on a chain. Thomas is in it now, under his own name, in Charlottenburg." : "A yellow box with a telephone book on a chain. You look up the old names from your district, the ones who left before 1961. Three of them are still listed.",
  ch: () => [thomasW()
    ? { t: "Ring Thomas", d: "Coins, and nobody to write it down.", e: { c: 3, fam: 2 }, r: () => "He answers on the second ring. You talk about nothing for four minutes: the weather, his knee, Jens. Neither of you says the word ‘file’. Then the money runs out, and for once you are glad." }
    : { t: "Write down a number", d: "Conscience +1.", e: { c: 1 }, r: () => "You write down one number in your notebook, then cross it out. You know the number already. You have known it since 1959." }] };
const Z_CENTER = { label: "The Europa-Center", title: "The Europa-Center",
  text: () => "Glass, shops on three floors, an ice rink and a fountain, and the star on top, turning as it always did. Half the people here today came from the East. They look at the prices first.",
  ch: [{ t: "Walk through it once", d: "Free.", e: { c: 1 }, r: () => "Forty minutes in at one end and out at the other. You buy nothing. In 1976 that was discipline. Now it is just money." }] };
const Z_CHURCH = { label: "The church", title: "The Gedächtniskirche",
  text: () => "The broken tower stands between the new church and the bell tower, as before. In 1987 a choir from your district sang Bach here. One of the sopranos did not go home. You wrote her name down at the time.",
  ch: [{ t: "Go in and sit for a while", d: "Conscience +3.", e: { c: 3 }, r: () => "The blue light is the same. You sit at the back for twenty minutes and nobody counts you. On the way out you put a mark in the box, and you do not know who it is for." }] };
const X_WALL = { label: () => S.ch >= 4 ? "Where the Wall stood" : "The Wall", title: () => S.ch >= 4 ? "Where the Wall stood" : "The Wall",
  text: () => S.ch >= 4 ? "A few slabs are left, standing in the sand at odd angles like teeth. Somebody has written a telephone number on one of them. On the other side of the strip there is a building site, and behind it, the roofs of Mitte." : "",
  ch: [{ t: "Touch one of the slabs", d: "Conscience +2.", e: { c: 2 }, r: () => "Concrete, cold, with paint on it that came from the West. You have stood on the other side of this a hundred times. It was never this thin." },
       { t: "Look east, towards home", d: "Free.", e: { c: 1 }, r: () => "From here you can see the television tower, and somewhere to the left of it, Prenzlauer Berg. It is three stops and a change of trains away. It always was." }] };
const X_MARKET = { label: "The flea market", title: "The flea market",
  text: () => "Six tables on the strip: lamps, records, uniforms. An NVA cap costs ten marks, and a Stasi badge costs forty, ‘because they are rarer’. The man selling them was never in either.",
  ch: [{ t: "Ask where the badge came from", d: "Conscience +1.", e: { c: 1 }, r: () => "‘A man from Lichtenberg,’ he says. ‘He needed the money. You know how it is.’ You do know how it is. You don't buy the badge." },
       { t: "Buy a record for Jens", d: "Family +2.", e: { fam: 2 }, r: () => "A record from a West band that Jens listened to in secret in 1988, with the sound turned down. Now it costs three marks on a table where the Wall was." }] };
const X_GROCER = { label: "The greengrocer", title: "The greengrocer",
  text: () => S.ch >= 4 ? "A Turkish greengrocer with crates on the pavement: peppers, aubergines, lemons, and things you have no word for yet. The owner talks to you in a Berlin accent that is better than yours." : "",
  ch: [{ t: "Buy something you can't name", d: "Family +2.", e: { fam: 2, c: 1 }, r: () => "He tells you what it is, how to cook it, and that his father opened the shop in 1971. You carry it home in a paper bag and nobody in your kitchen knows what to do with it." }] };
const X_PUB = { label: "The pub", title: "Zum Goldenen Hahn",
  text: () => S.ch >= 4 ? "A long bar, a jukebox, a dog under a table, and men who have been drinking here since before the Wall went up. Someone says ‘Ossi’ when you come in. It is not quite unfriendly." : "",
  ch: [{ t: "Have one beer at the bar", d: "Conscience +1.", e: { c: 1 }, r: () => "One beer, and a conversation about football with a man who supports Hertha and pities you for supporting nobody. He asks what you did, before. You say ‘civil service’, and he nods as if that explained everything." }] };
const X_KIOSK = { label: "The Imbiss", title: "The Imbiss",
  text: () => "A döner in flatbread, with salad and sauce, for five marks. Some say it was invented at Bahnhof Zoo, and Kreuzberg says it was invented here.",
  ch: [{ t: "Eat one standing up", d: "Family +1.", e: { fam: 1, c: 1 }, r: () => "It is too big to eat with dignity, and nobody here is trying to. You eat it standing at the counter, and you think that Jens would like it." }] };

// ---------- spoor C · X4f: Mitte, Unter den Linden (historicus vooraf; BRONNEN.md → X4f) ----------
const M_GATE = { label: "The Brandenburg Gate", title: "The Brandenburg Gate",
  text: () => S.ch >= 4 ? "The Gate stands open, and people walk through it in both directions without looking up. The Quadriga is back on top after its restoration, a little too clean. In front of it a man sells pieces of the Wall from a folding table."
    : S.ch === 1 ? "A barrier of rails and wire closes Unter den Linden a block before the Gate, and two policemen of the Bereitschaftspolizei stand in front of it. Behind them the Gate looks smaller than in the photographs. A sign says that the border area begins here."
    : "Unter den Linden ends at a fence a block before the Gate. A sign marks the border area, and two border soldiers look at your shoes. Behind the columns you can see the top of a white wall. Tourists photograph the Gate from here, and the soldiers photograph the tourists.",
  ch: [
    { t: () => S.ch >= 4 ? "Walk through it" : "Show your pass and look closer", d: () => S.ch >= 4 ? "Conscience +2." : "Favour +1, Conscience −1.", e: () => S.ch >= 4 ? { c: 2 } : { g: 1, c: -1 }, r: () => S.ch >= 4 ? "You walk through the middle arch, where only the Kaiser used to drive. On the other side the Tiergarten looks exactly as it did on television. You walk back through it again, just to be sure." : `The ${S.ch === 1 ? "policeman" : "soldier"} reads your service pass, salutes and lets you stand at the fence for five minutes. From here the Gate has no other side. When you turn round, the whole length of the Linden is watching you.` },
    { t: "Watch who stops here", d: () => S.civ ? "Tourists, pensioners, and a man selling the Wall by the piece." : "The tourists, the soldiers, and the people who pretend to be neither.", go: talk("gate") },
  ] };
const M_WACHE = { label: "The Neue Wache", title: "The Neue Wache",
  text: () => S.ch >= 4 ? "The Neue Wache is closed. There is no guard any more, and the columns stand in front of a locked door. A woman has left a bunch of carnations on the steps, and nobody has taken them away."
    : S.ch === 1 ? "The old guardhouse is a memorial now, to the victims of fascism and militarism. Two soldiers in steel helmets stand in front of the columns without moving. A school class waits on the pavement for the changing of the guard."
    : "Two soldiers of the Wachregiment stand in front of the memorial, and inside, behind glass, an eternal flame burns. On Wednesdays the guard changes with a band and goose-steps. The tourists from the West count the steps.",
  ch: [
    { t: () => S.ch >= 4 ? "Read the notice on the door" : "Wait for the changing of the guard", d: "Conscience +1.", e: { c: 1 }, r: () => S.ch >= 4 ? "The notice says that the building is closed until further notice and that a new use is being discussed. Someone has written underneath, in pencil, ‘For whom?’" : `You wait with ${S.ch === 1 ? "the school class" : "the tourists"}. The new guard marches in, the old guard marches out, and the boots strike the pavement all at once. ${S.ch === 1 ? "A boy in the class asks his teacher whether the soldiers are allowed to sneeze. She tells him to be quiet, and does not answer." : "A tourist from Hamburg films the whole thing and then asks you, in a whisper, whether filming is allowed."}` },
    { t: "Look at the faces in the crowd", d: "Visitors from the West, with cameras.", go: talk("wache") },
  ] };
const M_UNI = { label: "Humboldt University", title: "Humboldt University",
  text: () => S.ch >= 4 ? "Students sit on the steps of the university with West German newspapers. A notice on the gate lists the professors who have been dismissed, and a second notice protests against the first."
    : "Students come out of the gate between the statues of the two Humboldt brothers, with briefcases and serious faces. Second-hand booksellers have set up tables outside the gate, and the books on them are older than the students.",
  ch: [
    { t: "Buy a book from the tables", d: "Family +2.", e: { fam: 2 }, r: () => `You buy a book of old Berlin photographs for three ${S.ch === 1 ? "Ostmarks" : S.ch >= 4 ? "Deutschmarks" : "marks"}. ${fam() === "your mother" ? "Your mother" : "Katrin"} finds the street where she was born in it, and that evening you get a long story about a bakery.` },
    { t: "Listen to the students", d: () => S.civ ? "Everybody talks now, and nobody writes it down." : "Students talk. Some of them talk to us.", go: talk("uni") },
  ] };
const M_OPER = { label: "The Staatsoper", title: "The Deutsche Staatsoper",
  text: () => S.ch >= 4 ? "The Staatsoper has posters for the new season. The Deutschmark prices are four times what they were. A queue of pensioners reads the prices, and most of them walk on."
    : "The opera house has a queue at the box office for a performance in March. The woman behind the glass knows the regulars by name. Tickets are cheap, but getting one takes patience and a friend.",
  ch: [
    { t: "Queue for two tickets", d: "Family +3.", e: { fam: 3 }, r: () => `After forty minutes you have two tickets for the gallery, row four. ${fam() === "your mother" ? "Your mother" : "Katrin"} puts them behind the clock on the kitchen shelf, where everything important in your flat is kept.` },
    { t: "See who has tickets in the front rows", d: () => S.civ ? "The front rows are the expensive ones now." : "The box office has a list, too.", go: talk("oper") },
  ] };
const M_CORSO = { label: "The Lindencorso", title: "The Lindencorso",
  text: () => S.ch >= 4 ? "The Lindencorso is half empty. The new menu has prices in Deutschmarks and a dish called ‘Toast Hawaii’. The waiter brings it with an apology, as if it were his fault."
    : "The Lindencorso at the corner of Friedrichstraße has a café downstairs, a restaurant upstairs and a doorman in between. Visitors from the West have tea here before they go back through the station.",
  ch: [
    { t: "Have a coffee by the window", d: "Conscience +1.", e: { c: 1 }, r: () => S.ch >= 4 ? "You drink a coffee by the window and watch Friedrichstraße. At the next table two families talk about rents and pensions, and nobody lowers their voice." : "You drink a coffee by the window and watch Friedrichstraße. A family from the West sits at the next table with their relatives from the East. Nobody at that table says anything important, and they all know why." },
    { t: "Watch the tables", d: "West visitors and the people who meet them.", go: talk("corso") },
  ] };
const M_PALAST = { label: () => S.ch === 1 ? "Marx-Engels-Platz" : "The Palast der Republik", title: () => S.ch === 1 ? "Marx-Engels-Platz" : "The Palast der Republik",
  text: () => S.ch === 1 ? "Across the bridge is an enormous empty square, where the palace of the Kaisers stood until 1950. There is a grandstand for parades and a great deal of wind. Pigeons walk across it as if they were also being reviewed."
    : S.ch >= 4 ? "The Palast der Republik is closed because of asbestos. The bronze windows are dull, and the doors are chained. Nobody can say what will happen to it, and everybody has an opinion."
    : "The Palast der Republik shines bronze in the sun. Inside there are restaurants, a bowling alley, a theatre and the Volkskammer, and a thousand lamps in the foyer. People queue for the milk bar and talk about the bowling alley.",
  ch: [
    { t: () => S.ch === 1 ? "Walk across the square" : S.ch >= 4 ? "Walk round it" : "Take the family bowling", d: () => S.ch === 2 || S.ch === 3 ? "Family +3." : "Conscience +1.", e: () => S.ch === 2 || S.ch === 3 ? { fam: 3 } : { c: 1 }, r: () => S.ch === 1 ? "It takes you four minutes to cross the square. Halfway across you realise that you are walking in step, although there is nobody to walk in step with." : S.ch >= 4 ? "It takes you ten minutes to walk round it. On the far side a poster says ‘Save the Palast’, and someone has added ‘from whom?’" : `You wait an hour for a lane. ${S.ch === 3 ? "Jens wins, and he tells everybody on the tram home." : "Katrin wins, and she tells everybody on the tram home."}` },
    { t: "Look at the people", d: "Everybody comes here. That is the point of it.", go: talk("palast") },
  ] };

// spoor D · W6c: het Kino International (opent 15-11-1963, dus vanaf Akte II); de avond zelf in kino.js
const KINO_I = { label: "Kino International", title: "Kino International", open: () => kinoNight("intl", { block: used() ? USED() : null, pay() { S.trip.act = 1; } }) };
const SIGHTS = {
  fhain: {
    1: { books: BOOKS, cafe: CAFE(() => "The café"), statue: STATUE, west: WEST },
    2: { books: BOOKS, cafe: CAFE(() => "The café"), fountain: FOUNTAIN, kino: KINO_I },
    3: { books: BOOKS, cafe: CAFE(() => "The café"), fountain: FOUNTAIN, tiles: TILES, parade: PARADE, kino: KINO_I },
    5: { books: BOOKS, cafe: CAFE(() => "The café"), fountain: FOUNTAIN, tiles: TILES, kino: KINO_I },
  },
  pankow: {
    1: { villa: RING, castle: CASTLE, park: PANKE },
    2: { villa: RING, castle: CASTLE, park: PANKE },
    3: { villa: RING, castle: CASTLE, park: PANKE },
    5: { villa: RING, castle: CASTLE, park: PANKE },
  },
  weissensee: {
    1: { lake: LAKE, bath: BATH, kiosk: KIOSK, cemetery: GRAVES },
    2: { lake: LAKE, bath: BATH, kiosk: KIOSK, cemetery: GRAVES },
    3: { lake: LAKE, bath: BATH, kiosk: KIOSK, cemetery: GRAVES },
    5: { lake: LAKE, bath: BATH, kiosk: KIOSK, cemetery: GRAVES },
  },
  zoo92: { 3: { kiosk: Z_KIOSK, cafe: Z_CAFE, fruit: Z_FRUIT, phone: Z_PHONE, center: Z_CENTER, church: Z_CHURCH } },   // spoor C · W5b
  mitte: {   // spoor C · X4f
    1: { gate: M_GATE, wache: M_WACHE, uni: M_UNI, oper: M_OPER, palast: M_PALAST },
    2: { gate: M_GATE, wache: M_WACHE, uni: M_UNI, oper: M_OPER, corso: M_CORSO, palast: M_PALAST },
    3: { gate: M_GATE, wache: M_WACHE, uni: M_UNI, oper: M_OPER, corso: M_CORSO, palast: M_PALAST },
    5: { gate: M_GATE, wache: M_WACHE, uni: M_UNI, oper: M_OPER, corso: M_CORSO, palast: M_PALAST },
  },
  xberg: { 5: { wall: X_WALL, market: X_MARKET, grocer: X_GROCER, pub: X_PUB, kiosk: X_KIOSK } },
  bornholm: {
    1: { gate: GATE, tower: TOWER, corner: CORNER, below: BELOW },
    2: { gate: GATE, tower: TOWER, corner: CORNER, below: BELOW },
    3: { gate: GATE, tower: TOWER, corner: CORNER, below: BELOW },
    5: { bridge: BRIDGE, station: STATION92, strip: STRIP, corner: CORNER },
  },
};
const NAME = { fhain: "Karl-Marx-Allee", bornholm: "Bornholmer Straße", pankow: "Pankow", weissensee: "Weißensee", zoo92: "Bahnhof Zoo", xberg: "Kreuzberg", mitte: "Unter den Linden" };
const OXS = { fhain: FX, bornholm: BX, pankow: PX, weissensee: WX, zoo92: ZX, xberg: KX, mitte: MX };
const HOMEL = { mitte: "Bahnhof Friedrichstraße · the way home", zoo92: "Bahnhof Zoo · the S-Bahn home", xberg: "U-Bahn Kottbusser Tor · the way home", bornholm: "Back to Schönhauser Allee", pankow: "The way home", weissensee: "Tram stop · the way home" };
const nameOf = d => d === "fhain" && y() === 1961 && turn().key !== "1961-nov" && S.ch === 1 && !late61() ? "Stalinallee" : NAME[d];
const late61 = () => false;   // de Akte I-beurten van 1961 vallen alle drie vóór de hernoeming (13 nov. 1961)
const lbl = s => typeof s === "function" ? s() : s;
const chs = s => lbl(s.ch);   // X4e: de keuzes mogen per jaar verschillen

function tripPts(dest, X) {
  const ox = OXS[dest], out = [{ id: "trip-home", x: ox + X.spot.ubahn[0], z: X.spot.ubahn[1], r: 1.8, label: HOMEL[dest] || "U-Bahn · the train home" }];
  Object.entries(SIGHTS[dest][X.v] || {}).forEach(([k, s]) => { const at = X.spot[k]; if (at) out.push({ id: `trip:${dest}:${k}`, x: ox + at[0], z: at[1], r: 2.3, label: lbl(s.label) }); });
  return out.concat(regPts(dest, ox));
}
const used = () => !S.trip || S.trip.act;
const USED = () => S.civ ? "You have seen what you came for. The rest is just walking." : "You have done one thing here today. A second one would start to look like a habit, and habits get written down.";
let VNOW = {};
function tripTap(id) {
  if (/^(reg|cam|far):/.test(id)) return regTap(id, nameOf, used, USED, done);
  if (!id.startsWith("trip:")) return false; const [, dest, k] = id.split(":"), s = (SIGHTS[dest][VNOW[dest]] || {})[k]; if (!s) return true;
  if (s.open) { s.open(); return true; }   // spoor D · W6c
  sfx.click(); const no = used();
  modal(`<div class="kicker">${esc(nameOf(dest))}</div><h1>${esc(lbl(s.title))}</h1><div class="result">${esc(s.text())}</div>
    ${no ? `<p class="note">${esc(USED())}</p>` : `<div class="choices">${chs(s).map((c, i) => `<button class="ch" data-c="${i}"><b>${esc(lbl(c.t))}</b><span>${esc(lbl(c.d))}</span></button>`).join("")}</div>`}<button class="next${no ? "" : " ghost"}" id="nx">Walk on</button>`, m => {
    m.querySelector("#nx").onclick = closeModal;
    m.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { const c = chs(s)[+b.dataset.c], x = c.go ? c.go() : { r: c.r(), e: lbl(c.e) }; done(nameOf(dest), lbl(c.t), x); });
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
