// ===================== VERSCHLUSSSACHEN: ZEVEN KURIEUZE GEVALLEN EN EEN VITRINE (22 dec) =====================
// Wens Sam: originele zijmissies op echte gevallen. Elke missie = gesprek → één eigen spelvorm (kurspel.js) → gesprek met een keuze die iets kost.
// De kern is echt (BRONNEN.md → Verschlusssachen); de mensen in ons district en de gevolgen zijn verzonnen.
// S.kur[spel] = wat er in het spel gebeurde · S.kx[missie] = welke keuze. Van elke missie blijft één voorwerp over in Kesslers la;
// in december 1992 liggen ze in een vitrine (kvit) en mag jij de kaartjes verbeteren.
// Dit bestand laadt niets: quest.js leest het tijdens het opstarten. De spelstand komt binnen via kurBind (qengine.js).
let G = () => ({}); export const kurBind = f => { G = f; };
const NUM = ["no seconds", "one second", "two seconds", "three seconds", "four seconds", "five seconds", "six seconds", "seven seconds", "eight seconds", "nine seconds", "ten seconds"];
export const secs = n => NUM[n] || `${n} seconds`;

const K = k => ((G() || {}).kur || {})[k] || {}, X = () => (G() || {}).kx || {}, tun = () => (G() || {}).tunnel || {};
const end = (id, key, e, r, more = {}) => ({ [key]: { e, r, fx: S => { (S.kx = S.kx || {})[id] = key; }, ...more } });
const office = { office: true };
const q = (id, from, line, title, dienst, t1, play, go, tp, t2, more = {}) => ({ id, kind: "side", first: true, line, from, title, dienst, ...more,
  steps: [{ k: "card", ...(more.civ ? {} : office), ev: id + "a", ...(more.go1 ? { go: more.go1 } : {}), txt: t1 }, { k: "play", play, go, txt: tp, ...(more.arg ? { arg: more.arg } : {}) }, { k: "card", ev: id + "b", auto: true, txt: t2 }] });

export const QUESTS_K = [
  q("klip", "1962-jan", "Dance hall", "Six beats to the bar", "A drawing with footprints, arrows and numbers has been found in a dance hall. The duty officer thinks it is an escape route.",
    "Kessler has a drawing on his desk (office).", "lipsi", "Go to the dance hall", "A dance hall in Schönhauser Allee, eight in the evening. Katrin has put on her good shoes.", "Somebody in the hall has seen your notebook."),
  q("kvol", "1962-aug", "State border", "Louder than the West", "For a year both sides have been shouting at each other over the Wall through loudspeakers. The people in between have started to write letters.",
    "Kessler has forty-one letters on his desk (office).", "volume", "Drive to the van in Oderberger Straße", "The loudspeaker van stands in Oderberger Straße. Tonight you work the volume.", "Go up and see the woman who writes the letters."),
  q("kska", "1976-dec", "Kessler", "The Skat Court", "The Major has lost a game of cards, and he would like it to be looked into.",
    "Kessler has shut the door behind you (office).", "skat", "Sit down at Kessler's desk", "Kessler wants to play Thursday's hand again. You are to be the man who beat him.", "A letter has come from Altenburg."),
  q("kisl", "1977-aug", "Travel", "A beach of our own", "A teacher is applying for a holiday on an island in the Caribbean. She writes that she doesn't need an exit visa for it.",
    "Read the application with Kessler (office).", "island", "Pick up your telephone", "Somebody must be responsible for the island. Ring round until you find him.", "The teacher has come, and she has brought an atlas."),
  q("ksig", "1984-jun", "Observation", "Please don't scratch", "There will be a secret meeting on Kollwitzplatz at three. Nobody knows who is meeting whom.",
    "Kessler explains the signals (office).", "signals", "Take up your position on Kollwitzplatz", "Three o'clock. Four men are watching you for a signal, and the grass is in flower.", "The man with the handkerchief is still there."),
  q("ksco", "1987-sep", "Computers", "High score", "There is a computer club in the House of Young Talents. One of the games there isn't on any list.",
    "Oberleutnant Fuchs has a list for you (office).", "score", "Go to the computer club", "The House of Young Talents, first floor. The room is full of boys, and nobody looks up.", "The boy who wrote the game would like to know what you think of it."),
  q("kdre", "1988-jan", "Canteen", "Come as a case", "It is Kessler's birthday. There will be a party in the canteen, in fancy dress. The theme comes from the evidence store.",
    "The canteen manager has a list (office).", "dress", "Go down to the canteen", "Seven in the evening. In front of the canteen there is a mirror, and a chest with case numbers.", "Somebody has come to the party as you."),
  { ...q("kvit", "1992-dec", "The Reading Room", "What it says on the cards", "Private. A letter from a museum that doesn't exist yet. They have found a drawer, and they are looking for somebody who can read the labels.",
    "Somebody is waiting for you in your old office, room 9.", "vitrine", "Read the cards", "Everything is laid out on the table. Every card has been typed with the words from the files.", "One thing from the drawer is still lying on the table.",
    { civ: 1, go1: "Go to your old office", arg: () => vitCards() }), once: true, on: "1992-12-18", part: "day", cond: S => Object.keys(S.kx || {}).length > 0 },
];

const op = (room, ...figs) => ({ ix: "op", op: { room, figs: figs.map(([fig, x, z, ry]) => ({ fig, at: [x, z], ry })) } });
const kes = ["fig_stasi", 0.6, -1.0, -0.4];
const ev = (id, via, title, who, talk, scene, dyn) => ({ id, via, title, who, talk, text: "", choices: [], ...(scene ? { scene } : {}), ...(dyn ? { dyn } : {}) });
export const QEV_K = {
  klipa: ev("klipa", "dossier", "Six beats to the bar", "Hauptmann Kessler", "klipa", op("office", kes)),
  klipb: ev("klipb", "gezin", "Uli's half", "Margot Pfeiffer, 54", "klipb", op("gym", ["fig_vrouw", 0.7, -1.0, -0.4], ["fig_burger", -0.6, -1.3, 0.3], ["fig_burgeres", 1.6, -0.3, -1.1]), () => ({ W: secs(K("lipsi").sec || 0) })),
  kvola: ev("kvola", "dossier", "Louder than the West", "Hauptmann Kessler", "kvola", op("office", kes, ["fig_arbeider", -0.8, -0.9, 0.5])),
  kvolb: ev("kvolb", "gezin", "Half past seven", "Else Drews, 68", "kvolb", op("flat", ["fig_vrouw", 0.6, -1.0, -0.3])),
  kskaa: ev("kskaa", "dossier", "The Skat Court", "Major Kessler", "kskaa", op("office", kes)),
  kskab: ev("kskab", "dossier", "A letter from Altenburg", "Major Kessler", "kskab", op("office", kes, ["fig_burger", -0.8, -0.9, 0.5])),
  kisla: ev("kisla", "dossier", "A beach of our own", "Major Kessler", "kisla", op("office", kes)),
  kislb: ev("kislb", "dossier", "Frau Paschke's atlas", "Irmgard Paschke, 57", "kislb", op("office", ["fig_vrouw", 0.5, -1.0, -0.3])),
  ksiga: ev("ksiga", "dossier", "Please don't scratch", "Major Kessler", "ksiga", op("office", kes, ["fig_burger", -0.8, -0.9, 0.5])),
  ksigb: ev("ksigb", "gezin", "The blue hat", "Herr Zoll, 59", "ksigb", "kplatz"),
  kscoa: ev("kscoa", "dossier", "High score", "Oberleutnant Fuchs", "kscoa", op("office", ["fig_burger", 0.5, -1.0, -0.3])),
  kscob: ev("kscob", "gezin", "The last line", "Falk Reuter, 17", "kscob", op("gym", ["fig_burger", 0.6, -1.0, -0.4]), () => ({ P: String(K("score").score || 0) })),
  kdrea: ev("kdrea", "dossier", "Come as a case", "Renate Kowalke, 46", "kdrea", op("office", ["fig_vrouw", 0.5, -1.0, -0.3])),
  kdreb: ev("kdreb", "gezin", "The other you", "The canteen, ten o'clock", "kdreb", op("cafe", ["fig_stasi", 0.5, -1.25, -0.7], ["fig_burger", -0.7, -1.1, 0.6], ["fig_vrouw", 1.7, -0.2, -1.2])),
  kvita: ev("kvita", "gezin", "Room 9", "Anja Ahrens, 29", "kvita", op("archive", ["fig_burgeres", 0.6, -0.9, -0.4])),
  kvitb: ev("kvitb", "gezin", "Not claimed", "Anja Ahrens, 29", "kvitb", op("archive", ["fig_burgeres", 0.6, -0.9, -0.4])),
};

// ---------- de kaartjes in de vitrine: de woorden uit de akte, met eronder wat er gebeurd is ----------
const CARD = {
  klip: k => ({ obj: "A drawing with footprints, 1962", t: ["Found in a dance hall. The hall was watched because of ", ["decadent movements", "two hundred people who were dancing"], ". ", { uli: ["One ringleader was identified.", "I wrote down a boy of eighteen who missed his girl."], empty: ["There were no findings.", "I handed in an empty list."], self: ["One of the participants was known to us.", "One of them was me."] }[k]] }),
  kvol: k => ({ obj: K("volume").out === "cup" ? "The handle of a cup, 1962" : "One cup, 1962", t: ["From a flat in Oderberger Straße. The tenant had ", ["complained about the information of the public", "asked for five minutes of silence"], ". ", { quiet: ["Her house was later needed for border security.", "She lost her flat because of those five minutes."], normal: ["The levels were normal.", "You could not hear a person calling for help."], cable: ["A technician was found to be at fault.", "I cut the cable, and another man was blamed for it."] }[k]] }),
  kska: k => ({ obj: k === "jack" ? "The jack of diamonds, 1976" : "A letter from the Skat Court, 1976", t: ["An officer had ", ["aroused the suspicion of irregularities", "won at cards"], ". ", { fair: ["His application for a flat was examined.", "He waited two months longer for his flat."], cards: ["His application for a flat was refused.", "He didn't get his flat, because I had lied."], again: ["His application for a flat was approved.", "His application was signed at eleven at night by a bad loser."], jack: ["The matter was settled within the office.", "The missing card had been under the Major's saucer."] }[k]] }),
  kisl: k => ({ obj: "An application for a holiday, 1977", t: ["With twenty-six signatures by class 8b. The applicant had ", ["tried to provoke the authorities", "believed what it said in the newspaper"], ". ", { sincere: ["She was given support in her lessons.", "From then on a man sat at the back of her classroom."], joke: ["She was transferred for reasons of staffing.", "She lost her class because of my report."], lose: ["The file could not be found.", "I had hidden it behind a radiator, and Major Kessler found it."] }[k]] }),
  ksig: k => ({ obj: "One handkerchief, 1984", t: ["Left behind on Kollwitzplatz after ", ["a meeting of the opposing side", "somebody's first date"], ". The target had ", ["given signals to unknown persons", "hay fever"], ". ", { meet: ["Two contacts were registered.", "Both of them got a file, and they never met."], cold: ["The operation was broken off.", "I sent him home and didn't tell him that we had her address."], hat: ["The further course of events is not known.", "I gave him her address."] }[k]] }),
  ksco: k => ({ obj: "A cassette with a computer game, 1987", t: ["The author was ", ["a hostile-negative youth", "seventeen years old"], ". In the game somebody is lying in the street. ", ["This has no function.", "You can land and help him, and it costs you all your points."], " ", { condemn: ["He was not recommended for university.", "He never got to university, because of my report."], list: ["The list of players was evaluated.", "I handed over the list, and my son was on it."], line: ["The list of players could not be copied for technical reasons.", "I deleted my son's name and said that the machine was off."] }[k]] }),
  kdre: () => ({ obj: "Photograph of a party, 1988", t: ["The staff in fancy dress. The costumes were ", ["borrowed for the evening", "taken from people whose homes we had searched"], ". ", ...(K("dress").plain ? [["The man at the edge has not been identified.", "The man at the edge is me."]] : ["One of the officers is dressed as ", ["OPK „Turbine“", "my brother"], "."])] }),
};
export const vitCards = () => ["klip", "kvol", "kska", "kisl", "ksig", "ksco", "kdre"].filter(id => X()[id]).map(id => ({ id, ...CARD[id](X()[id]) }));

// slotscherm: één regel
export function kurLines() {
  const n = Object.keys(X()).filter(k => k !== "kvit").length, v = K("vitrine"); if (!X().kvit) return [];
  return [["The glass case", `In room 9 of your old office there is a glass case with ${n === 1 ? "one thing" : `${n} things`} from a drawer. ${!v.struck ? "The cards still have the words on them that were in the files." : v.struck >= v.max ? "There is a pencil line through nearly every card, and visitors bend down to read both versions." : "Some of the cards have a pencil line through them."}${X().kvit === "name" ? ` One card has nothing on it but a name: ${tun().dead}.` : X().kvit === "blank" ? " Beside an envelope lies a card that says ‘Owner unknown’." : ""}`]];
}

// ---------- gesprekken ----------
const kesC = r => ({ n: `${r} Kessler`, fig: "fig_stasi", key: 0xc8d4e0 });
const dead = n => () => tun().dead === n;
export const TALKSK = {
  // ── Lipsi · januari 1962 ──
  klipa: {
    cast: { kes: kesC("Hauptmann") }, ends: { go: { e: { xp: 2 }, r: "You fold up the drawing and put it in your inside pocket. In the corridor you catch yourself trying out the first two steps." } },
    start: "a", nodes: {
      a: { lines: [
        { who: "nar", t: "On Kessler's desk lies a sheet of paper with footprints on it. There are arrows between the feet, and they are numbered from one to six." },
        { who: "kes", t: "This was found under a chair in a dance hall. The duty officer spent the whole night comparing it with the map of the sewers." },
        { who: "kes", t: "Then his wife brought him his breakfast. She said that it was a dance." },
        { who: "kes", t: "It is called the Lipsi. It was invented in Leipzig three years ago, by order, so that nobody here would need rock and roll." },
      ], opts: [{ t: "Ask what the problem is.", say: "So they are dancing what they are supposed to dance. What's the problem?", go: "b" }, { t: "Ask who found it.", say: "Who brought the drawing in?", go: "who" }] },
      who: { lines: [{ who: "kes", t: "The cleaner. She has asked for it back. She wants to learn it, because her husband won't dance anything else." }], opts: [{ t: "Ask what the problem is.", say: "Then what do you need me for?", go: "b" }] },
      b: { lines: [
        { who: "kes", t: "They dance it until nine. Then the band goes a little faster, and the couples let go of each other. Everybody dances alone. Berlin calls that ‘open’." },
        { who: "kes", t: "You go there tonight, and you write down who begins. Take Katrin with you. A man on his own with a notebook gets noticed." },
      ], opts: [{ t: "Ask how you'll know.", say: "How do I tell who begins?", go: "c" }] },
      c: { lines: [{ who: "kes", t: "You'll see it. It's the one who looks as if nobody had told him to." }], opts: [{ t: "Take the drawing.", say: "I'll need the drawing, then.", end: "go" }] },
    } },
  klipb: {
    cast: { mar: { n: "Frau Pfeiffer", fig: "fig_vrouw", age: 54 }, uli: { n: "Uli", fig: "fig_burger", age: 18 }, kat: { n: "Katrin", fig: "fig_burgeres" } },
    ends: {
      ...end("klip", "uli", { g: 3, c: -4 }, "Uli isn't allowed into the hall until May, and he has to write a page about his attitude. The next Saturday the band plays the Lipsi four times, and hardly anybody gets up."),
      ...end("klip", "empty", { g: -2, c: 2 }, "Kessler turns the page over to see whether there is something on the back. ‘Two hundred people,’ he says, ‘and all of them danced the Lipsi until midnight?’ On the next Saturday he sends somebody else."),
      ...end("klip", "self", { g: -3, c: 3, d: 3 }, "Kessler reads the only name on the list and asks how long he danced. ‘For {W},’ you say. He puts the page in the drawer where he keeps the things that can't be filed."),
    }, start: "a", nodes: {
      a: { lines: [
        { who: "nar", t: "A woman in a black dress sits down at your table without asking. Frau Pfeiffer has run the hall for eleven years, and she has seen your notebook." },
        { who: "mar", t: "You needn't hide it. In 1937 there was a man standing by that same pillar, and he wrote down who was dancing to English records." },
        { who: "mar", t: "You were out there yourself just now, by the way, and your young lady was on the other side of the floor. I looked at the clock. It was {W}.", if: () => (K("lipsi").sec || 0) >= 4 },
        { who: "mar", t: "You stopped when the others began. That's how I knew what you were.", if: () => (K("lipsi").sec || 0) < 4 },
        { who: "mar", t: "It's always the same boy who begins. That's Uli over there. Look at how he dances before you write anything down." },
      ], opts: [{ t: "Look at Uli.", say: "", go: "u" }, { t: "Ask about 1937.", say: "What happened to the names he wrote down?", go: "m" }] },
      m: { lines: [{ who: "mar", t: "One of them was my brother's. The man by the pillar had very nice handwriting." }], opts: [{ t: "Look at Uli.", say: "", go: "u" }] },
      u: { lines: [
        { who: "nar", t: "Uli is eighteen, with wet hair. He dances a few steps, moves over to one side, and dances some different ones. Then he goes back to where he was." },
        { who: "uli", t: "It's for two people. Inge and I worked it out in July. She lives in Wedding." },
        { who: "uli", t: "I do my half, and then I do hers. I've already forgotten how her arms go." },
      ], opts: [
        { v: "notieren", t: "Write down Uli.", say: "Your full name, please, and your date of birth.", end: "uli" },
        { t: "Look at Katrin.", say: "Katrin, would you?", go: "k" },
        { t: "Put away the pencil.", say: "I haven't seen anybody dance alone tonight.", end: "empty" },
      ] },
      k: { lines: [
        { who: "nar", t: "Katrin puts down her glass, walks across the floor and stands in the empty place beside him. She doesn't ask what she has to do there." },
        { who: "uli", t: "Left foot back. No, further. And then she always looked at the band." },
        { who: "kat", t: "Like this?" },
        { who: "nar", t: "They dance it through once, all of it. The bandleader sees it and plays the last part again. Then it is midnight." },
      ], opts: [
        { v: "notieren", t: "Write down Uli.", say: "I still need your name.", end: "uli" },
        { t: "Hand in an empty list.", say: "Come on, Katrin. We'll miss the tram.", end: "empty" },
        { t: "Write down yourself.", say: "There was one man who danced alone. I know what he's called.", end: "self", if: () => (K("lipsi").sec || 0) >= 4 },
      ] },
    } },

  // ── Volume · augustus 1962 ──
  kvola: {
    cast: { kes: kesC("Hauptmann"), bro: { n: "Herr Brock", fig: "fig_arbeider", age: 38 } }, ends: { go: { e: { xp: 2 }, r: "Brock gives you a pair of headphones and two plugs of cotton wool. ‘The headphones are for the regulations,’ he says." } },
    start: "a", nodes: {
      a: { lines: [
        { who: "nar", t: "Kessler's window is open. You can hear two men talking at the same time, a long way off, and neither of them stops for breath." },
        { who: "kes", t: "One of them is the West. The other one is us. In between is the Wall, and Oderberger Straße." },
        { who: "bro", t: "On the first of May we had fifteen loudspeakers up there, and they had four. We got up to a hundred and five decibels." },
        { who: "kes", t: "And what were we saying?" },
        { who: "bro", t: "I couldn't tell you, Genosse Hauptmann. You can't make it out at that volume." },
      ], opts: [{ t: "Ask about the letters.", say: "And these are all complaints?", go: "b" }] },
      b: { lines: [
        { who: "kes", t: "Forty-one, most of them from the same woman. ‘Please could you be quiet from half past seven until twenty-five to eight. Else Drews.’" },
        { who: "bro", t: "Five minutes, every evening. She has never written what she needs them for." },
        { who: "kes", t: "Tonight you work the volume yourself. After that you go up and ask her. I would like the letters to stop." },
      ], opts: [{ t: "Take the headphones.", say: "Which way is louder?", end: "go" }] },
    } },
  kvolb: {
    cast: { dre: { n: "Frau Drews", fig: "fig_vrouw", age: 68 } },
    ends: {
      ...end("kvol", "quiet", { c: 4, g: -3 }, "From now on our loudspeakers are off from 7.30 to 7.35, and the West uses the silence. In October that end of the street is cleared, and Frau Drews has to go first."),
      ...end("kvol", "normal", { g: 3, c: -4 }, "‘Levels normal, complaint unfounded.’ Kessler is satisfied. The letters go on coming, one a week, and now your name is on the envelope."),
      ...end("kvol", "cable", { c: 1, g: 1, d: 3 }, "The next evening it is quiet for nearly an hour, and there is somebody at every window in the street. Brock had signed for the cable. By October he is repairing tractors in Pasewalk."),
    }, start: "a", nodes: {
      a: { lines: [
        { who: "nar", t: "Frau Drews opens the door before you have knocked. Behind her the window is wide open. Her eyes are red, and she is smiling.", if: () => K("volume").out === "quiet" },
        { who: "dre", t: "Karin! Did you hear it too? She's called Karin.", if: () => K("volume").out === "quiet" },
        { who: "nar", t: "Frau Drews opens the door. She is holding up her apron with one hand, and the pieces of a cup are lying in it.", if: () => K("volume").out === "cup" },
        { who: "nar", t: "Frau Drews opens the door with a cup in her hand. She has the look of somebody who has been listening hard for a long time.", if: () => K("volume").out === "time" },
        { who: "dre", t: "My daughter lives over there, in Wedding. Every evening at half past seven she stands at the corner and calls to me." },
        { who: "dre", t: "She had a baby on Monday. Since then she has been calling out its name." },
        { who: "dre", t: "I can see her mouth moving. It's a short name. I thought it might be Karin, or perhaps Martin.", if: () => K("volume").out !== "quiet" },
      ], opts: [{ t: "Ask why she didn't say.", say: "Why didn't you put that in your letters?", go: "b" }] },
      b: { lines: [
        { who: "dre", t: "Because then somebody would come. And now somebody has come anyway." },
        { who: "dre", t: "On the first of May my husband fell down in here, next to the stove. I stood at that window and called for help for an hour." },
        { who: "dre", t: "The neighbours were very upset afterwards. They had heard somebody shouting, but they thought it was the loudspeakers." },
        { who: "nar", t: "The chair by the stove has a folded jacket on it. She sees you looking, and she takes the jacket away." },
      ], clock: 18, silent: "c", opts: [{ t: "Ask about your report.", say: "I have to write something down, Frau Drews.", go: "c" }] },
      c: { lines: [{ who: "dre", t: "Write what you like. But take this with you, and put it on the table where you're writing it. Then turn on your loudspeaker." },
        { who: "nar", t: "She gives you the cup.", if: () => K("volume").out !== "cup" }, { who: "nar", t: "She gives you the handle of the cup.", if: () => K("volume").out === "cup" }],
        opts: [
          { t: "Give her five minutes.", say: "Half past seven until twenty-five to eight. I'll put it in the order.", end: "quiet" },
          { v: "luegen", t: "Write ‘levels normal’.", say: "The levels have been measured, and they are normal.", end: "normal" },
          { t: "Cut the cable tonight.", say: "It would be best if you were at the window tomorrow evening.", end: "cable" },
        ] },
    } },

  // ── Skat · december 1976 ──
  kskaa: {
    cast: { kes: kesC("Major") }, ends: { go: { e: { xp: 2 }, r: "Kessler gives you the cards. They are his own, and the corners are soft." } },
    start: "a", nodes: {
      a: { lines: [
        { who: "nar", t: "Kessler shuts the door, looks out of the window and lets the blind down. Then he puts a pack of cards on the desk." },
        { who: "kes", t: "On Thursday Hauptmann Wenzel from the second floor won a hand that nobody can win. I congratulated him at once." },
        { who: "kes", t: "Now I would like that hand to be examined." },
      ], opts: [{ t: "Ask who examines cards.", say: "Examined by whom, Genosse Major?", go: "b" }] },
      b: { lines: [
        { who: "kes", t: "By the Skat Court in Altenburg. It really exists. I have written to them and described the hand. I said it had happened to a cousin of mine." },
        { who: "nar", t: "Under the cards lies an unsigned form from the housing office. ‘Wenzel, wife, two children, one room, lavatory half a flight down.’" },
        { who: "kes", t: "That came the same day. It has nothing to do with it." },
      ], opts: [{ t: "Ask about the form.", say: "How long has it been lying there?", go: "c" }, { t: "Pick up the cards.", say: "Who led?", end: "go" }] },
      c: { lines: [{ who: "kes", t: "Since Thursday. I am a careful man. Now sit down. You are Wenzel, and I am me." }], opts: [{ t: "Pick up the cards.", say: "Who led?", end: "go" }] },
    } },
  kskab: {
    cast: { kes: kesC("Major"), wen: { n: "Hauptmann Wenzel", fig: "fig_burger", age: 41, key: 0xd0d0d8 } },
    ends: {
      ...end("kska", "fair", { c: 2, g: -3 }, "Kessler says ‘Thank you’, and that is all he says to you for a week. Wenzel gets his flat in the spring, two months late. You are never asked to make up a third at cards again."),
      ...end("kska", "cards", { g: 4, c: -5 }, "‘I thought so,’ says Kessler, and he is friendly for the rest of the day. The form goes back to the housing office with one word on it. Wenzel's children go on crossing the landing at night with a torch."),
      ...end("kska", "again", { c: 2, g: 1, fam: -3 }, "The three of you play until eleven. Kessler wins the last hand and signs the form. From now on you play with him every Thursday, and you aren't allowed to win either."),
      ...end("kska", "jack", { c: 1, g: -5 }, "Kessler lifts up his saucer, looks at the jack of diamonds and says that it must have been sticking to it. He signs the form at once. In your next assessment the word ‘tactful’ is missing."),
    }, start: "a", nodes: {
      a: { lines: [
        { who: "nar", t: "The letter from Altenburg is on the desk, next to the cards. Wenzel has been sent for. He is standing up, and nobody has told him what it is about." },
        { who: "kes", t: "‘To your enquiry of the ninth. The hand was played correctly by all three players. Your cousin lost correctly. With good wishes for the holidays.’" },
        { who: "wen", t: "Is this about Thursday? My wife said that I should have let you win. I told her that you would notice." },
        { who: "kes", t: "I would have noticed.", if: () => K("skat").out !== "lost" },
        { who: "kes", t: "I would have noticed. I notice everything, even when it's very well done.", if: () => K("skat").out === "lost" },
        { who: "nar", t: "He turns to you. His hand is lying on the form from the housing office." },
        { who: "kes", t: "You have played the hand. What do you say to it?" },
      ], opts: [
        { t: "Say that it was fair.", say: "He had the better cards, Genosse Major, and he played them well.", end: "fair" },
        { v: "luegen", t: "Say he saw your cards.", say: "The lamp stands behind your chair. He could have seen your cards in the window.", end: "cards" },
        { t: "Ask for another hand.", say: "Three men, one pack of cards. We could find out.", go: "d" },
        { t: "Point at the saucer.", say: "There was one card missing when we played it again. Perhaps you would lift up your saucer.", end: "jack", if: () => K("skat").jack },
      ] },
      d: { lines: [{ who: "wen", t: "Now? With the Major?" }, { who: "kes", t: "Are you in a hurry, Wenzel?" }, { who: "wen", t: "My wife will think that I have been arrested." }, { who: "kes", t: "Then ring her up. Tell her that it may take until eleven." }],
        opts: [{ t: "Deal the cards.", say: "I'll deal.", end: "again" }] },
    } },

  // ── The island · augustus 1977 ──
  kisla: {
    cast: { kes: kesC("Major") }, ends: { go: { e: { xp: 2 }, r: "Kessler writes a number on a slip of paper and pushes it across to you. It belongs to the Travel Office." } },
    start: "a", nodes: {
      a: { lines: [
        { who: "kes", t: "In June 1972 Comrade Castro was in Berlin, and he made us a present of an island. He showed it to us on the map." },
        { who: "kes", t: "It is fifteen kilometres long, with sand. We put up a bust of Ernst Thälmann on it. Everything was in the newspaper." },
        { who: "nar", t: "He pushes a letter across the desk. It is written in a very tidy hand, and there are twenty-six signatures under it, all by different children." },
        { who: "kes", t: "Irmgard Paschke, fifty-seven, geography. She is applying for two weeks on the island with class 8b. She writes that she doesn't need an exit visa." },
      ], opts: [{ t: "Ask why not.", say: "Why wouldn't she need an exit visa for the Caribbean?", go: "b" }] },
      b: { lines: [
        { who: "kes", t: "Because it's ours. You don't need an exit visa to go to Rügen either." },
        { who: "kes", t: "I have been looking for the mistake since eight o'clock, and my egg has gone cold. Find the office that is responsible, and let them find it." },
      ], opts: [{ t: "Take the letter.", say: "And if nobody is responsible?", go: "c" }] },
      c: { lines: [{ who: "kes", t: "Somebody is responsible for everything. That is what we have a state for." }], opts: [{ t: "Reach for the telephone.", say: "I'll ring round.", end: "go" }] },
    } },
  kislb: {
    cast: { pas: { n: "Frau Paschke", fig: "fig_vrouw", age: 57 } },
    ends: {
      ...end("kisl", "sincere", { c: 2, g: -2 }, "The form has no field for people who mean it. Frau Paschke keeps her job, and from September a man from the school board sits at the back of her classroom."),
      ...end("kisl", "joke", { g: 3, c: -4 }, "The form for jokes has a field for the author. In September Frau Paschke is put in charge of a map room in Lichtenberg. There are eleven hundred maps in it, and no children."),
      ...end("kisl", "lose", { c: 3, d: 3, g: -1 }, "You push the file down behind the radiator. Every August Frau Paschke writes to ask how her application is getting on. In the envelope there is always a postcard from the Baltic, signed by a whole class."),
    }, start: "a", nodes: {
      a: { lines: [
        { who: "nar", t: "Frau Paschke has brought the school atlas with her. The island isn't in it, so somebody has drawn it in, in red pencil, with a palm tree." },
        { who: "pas", t: "I only teach what is in the newspaper. It said that the island belongs to our Republic. The class asked me when we were going." },
        { who: "pas", t: "Since then the headmaster has had a telephone call, from the Travel Office. He wanted to know what I had done.", if: () => K("island").names === 1 },
        { who: "pas", t: "Since then several offices have rung up my headmaster. They all had my name, and none of them could tell him who was responsible.", if: () => K("island").names > 1 },
        { who: "pas", t: "If you approve it, we'll go. If you refuse it, you'll have to write down that the island isn't ours. I would keep that letter." },
      ], opts: [{ t: "Ask if she means it.", say: "Are you serious about this, Frau Paschke?", go: "b" }, { t: "Ask what she wants.", say: "You know that nobody will let you go. What is this really about?", go: "b2" }] },
      b: { lines: [{ who: "pas", t: "I have taught the Caribbean for thirty-one years, and I have got it all out of a book. I would like to put one foot in it. Yes, I'm serious." }], opts: [{ t: "Look at the signatures.", say: "And the children?", go: "c" }] },
      b2: { lines: [{ who: "pas", t: "For thirty-one years I have been showing children a map and telling them where they can't go. Just once I would like to be wrong." }], opts: [{ t: "Look at the signatures.", say: "And the children?", go: "c" }] },
      c: { lines: [
        { who: "pas", t: "The one with the blot is Anja's, third row, by the window. She asked me what coral smells like. I said that I would find out." },
        { who: "nar", t: "She shuts the atlas and leaves the application on your desk. Under ‘Result’ there is a line for you." },
      ], opts: [
        { t: "Write ‘she means it’.", say: "I'll write that it is a sincere request.", end: "sincere" },
        { t: "Write ‘a joke’.", say: "I'll write that it was a joke, Frau Paschke. That is the safest thing for everybody.", end: "joke" },
        { t: "Lose the file.", say: "Files get lost here sometimes. It can take years.", end: "lose" },
      ] },
    } },

  // ── Hand signals · juni 1984 ──
  ksiga: {
    cast: { kes: kesC("Major"), kle: { n: "Unterleutnant Kleist", fig: "fig_burger", age: 23 } }, ends: { go: { e: { xp: 2 }, r: "On the stairs Kleist practises tying his shoelace without looking at it. He misses two steps." } },
    start: "a", nodes: {
      a: { lines: [
        { who: "kes", t: "Three o'clock, Kollwitzplatz. There is going to be a meeting. We have it from a reliable source." },
        { who: "kle", t: "Who is going to be there?" },
        { who: "kes", t: "The source didn't know. The source is reliable, but not very well informed." },
        { who: "kes", t: "There will be no radios. We use the signals. You touch your nose: the target is coming. You touch your hair: he is moving on. Your ear: change places." },
      ], opts: [{ t: "Ask who gives them.", say: "And who gives the signals?", go: "b" }] },
      b: { lines: [
        { who: "kes", t: "You do, from the monument. Three officers will be watching you, and so will old Herr Mundt, who has offered to help." },
        { who: "kle", t: "Genosse Major, what do we do if somebody really has to scratch his nose?" },
        { who: "kes", t: "Then he doesn't." },
      ], opts: [{ t: "Put your hands behind you.", say: "Understood.", end: "go" }] },
    } },
  ksigb: {
    cast: { zol: { n: "Herr Zoll", fig: "fig_burger", age: 59 }, mun: { n: "Herr Mundt", fig: "fig_burger" } },
    ends: {
      ...end("ksig", "meet", { g: 3, c: -3 }, "‘Male person with handkerchief, female person with blue hat, purpose unknown.’ Each of them gets a card in the index. The two cards stand next to each other, and that is as close as the two of them ever get."),
      ...end("ksig", "cold", { g: -2, c: 1 }, "Kessler reads your report and asks how you spell ‘hay fever’. A week later there is an order: officers who are sensitive to grass are not to be used outdoors between May and July."),
      ...end("ksig", "hat", { c: 3, d: 2 }, "In August a card arrives at the office for ‘the gentlemen from the square’. It is a wedding announcement. Kessler has it examined for a code, and nobody finds one."),
    }, start: "a", nodes: {
      a: { lines: [
        { who: "nar", t: "By the kiosk stands a man with a red carnation in his buttonhole and a handkerchief in each hand. His eyes are almost shut." },
        { who: "zol", t: "Excuse me, are you making a film? There have been four gentlemen running round me in a circle.", if: () => (K("signals").n || 0) > 5 },
        { who: "zol", t: "Excuse me, do you happen to have a clean handkerchief? It's the grass. I've got through three of them.", if: () => (K("signals").n || 0) <= 5 },
        { who: "zol", t: "I was going to meet a lady here, at three. We've been writing to each other since February, through the newspaper. She was going to wear a blue hat." },
      ], opts: [{ t: "Ask whether she came.", say: "And did she come?", go: "b" }] },
      b: { lines: [
        { who: "zol", t: "She came at five past. Then a gentleman walked up to her and opened his briefcase in front of her. She turned round and went away again." },
        { who: "zol", t: "I couldn't call after her. I was sneezing. And I don't know where she lives, because one doesn't write that in the newspaper." },
        { who: "nar", t: "Herr Mundt comes back across the square. He is eighty-eight, and he has never looked so pleased with himself." },
        { who: "mun", t: "Followed as far as the front door! Blue hat, fifteen eighteen, Raumerstraße 9, second floor. The name is on the bell." },
      ], opts: [
        { v: "melden", t: "Report a meeting.", say: "Very good, Herr Mundt. Give me the page.", end: "meet" },
        { t: "Write ‘hay fever’.", say: "Go home and wash your eyes, Herr Zoll. There was nothing here today but grass.", end: "cold" },
        { t: "Give him the page.", say: "Herr Mundt, would you give that page to this gentleman? It's his.", end: "hat" },
      ] },
    } },

  // ── High score · september 1987 ──
  kscoa: {
    cast: { fuc: { n: "Oberleutnant Fuchs", fig: "fig_burger", key: 0xf4f4f0 } }, ends: { go: { e: { xp: 2 }, r: "Fuchs thanks you in advance. He has written the address on a card, and under it which tram you should take." } },
    start: "a", nodes: {
      a: { lines: [
        { who: "nar", t: "Fuchs has a list for you. It has nearly two hundred lines, and he has ruled the columns himself." },
        { who: "fuc", t: "These are the computer games that our young people are passing round. The machines come from West German grandmothers. The games come from everywhere." },
        { who: "fuc", t: "Some of them are on the Index: war, mostly, and one about winter sports that treats us unfairly." },
        { who: "fuc", t: "The last one isn't on the Index at all. It is called ‘Kosmonaut’, and a boy of seventeen at the House of Young Talents wrote it himself." },
      ], opts: [{ t: "Ask why he can't go.", say: "You know more about this than I do. Why don't you go?", go: "b" }] },
      b: { lines: [
        { who: "fuc", t: "I have been. I'm afraid I was rather good at it, and one stops noticing things." },
        { who: "fuc", t: "You notice things. All I need is whether it is hostile, and the list of the best players. The machine keeps it by itself. You will find me in second place." },
      ], opts: [{ t: "Take the card.", say: "Which button do I press?", end: "go" }] },
    } },
  kscob: {
    cast: { fal: { n: "Falk Reuter", fig: "fig_burger", age: 17 } },
    ends: {
      ...end("ksco", "condemn", { g: 4, c: -5 }, "The cassette goes into the evidence store. In the spring Falk's application to university comes back without a reason. At supper Jens says that the club is closed on Wednesdays now."),
      ...end("ksco", "list", { g: 2, c: -2, d: 8 }, "Fuchs is delighted with the list. He runs his finger down it as far as the last line. ‘JNS, no points,’ he says. ‘How old is your son now?’"),
      ...end("ksco", "line", { c: 2, d: 2, fam: 2 }, "You tell Fuchs that the machine was switched off before you could copy the list. Falk had watched you take out the last line. He had looked at the anorak, and then at you, and turned the screen away from the others."),
    }, start: "a", nodes: {
      a: { lines: [
        { who: "fal", t: "You landed next to him. You're only the second one who has.", if: () => K("score").helped },
        { who: "fal", t: "You pressed DOWN, but you were in the wrong place. You have to do it when you see him.", if: () => K("score").landed && !K("score").helped },
        { who: "fal", t: "{P} points. That's quite good. Did you notice anything?", if: () => !K("score").landed && !K("score").helped },
        { who: "fal", t: "There's somebody lying in the street, after about half a minute. The game doesn't say anything about it. I wanted to see who would ask." },
      ], opts: [{ t: "Ask who does.", say: "And who asks?", go: "b" }, { t: "Ask why he made that.", say: "How do you get an idea like that?", go: "c" }] },
      b: { lines: [
        { who: "fal", t: "Nobody. They all fly on, because of the points. Only JNS lands, every time, and then he has nought. He's done it about forty times." },
        { who: "nar", t: "A small blue anorak is hanging over the next chair. You know the name tape in the collar. Katrin sewed it in." },
        { who: "fal", t: "He's only just gone to get himself a lemonade. He's eleven. He says that he can't just fly on." },
      ], opts: [{ t: "Ask why he made that.", say: "How do you get an idea like that?", go: "c2" }] },
      c: { lines: [
        { who: "fal", t: "From my grandmother. She lived in Bernauer Straße, and one night somebody was lying down there. She said that everybody had a good view." },
        { who: "fal", t: "She told it as if it was a story about the flat." },
      ], opts: [{ t: "Look at the last line.", say: "And who is JNS?", go: "b3" }] },
      b3: { lines: [
        { who: "fal", t: "He's the only one who lands every time. So he's always got nought. He's done it about forty times. He says that he can't just fly on." },
        { who: "nar", t: "A small blue anorak is hanging over the next chair. You know the name tape in the collar. Katrin sewed it in." },
      ], opts: DECIDE() },
      c2: { lines: [
        { who: "fal", t: "From my grandmother. She lived in Bernauer Straße, and one night somebody was lying down there. She said that everybody had a good view." },
        { who: "fal", t: "She told it as if it was a story about the flat." },
      ], opts: DECIDE() },
    } },

  // ── Fancy dress · januari 1988 ──
  kdrea: {
    cast: { ren: { n: "Frau Kowalke", fig: "fig_vrouw", age: 46 } }, ends: { go: { e: { xp: 1 }, r: "Frau Kowalke ticks you off on her list. ‘Seven o'clock,’ she says. ‘And bring a glass. We've got more colleagues than glasses.’" } },
    start: "a", nodes: {
      a: { lines: [
        { who: "nar", t: "Frau Kowalke runs the canteen. She has a list with her, and she has shut the door, which she never does." },
        { who: "ren", t: "It's the Major's birthday today, and there's a party tonight. He doesn't know. Everybody is coming in fancy dress. Don't look at me like that, it was Hauptmann Matthes's idea." },
        { who: "ren", t: "You come as one of your own cases. There's a chest from the evidence store, so nobody has to buy anything." },
      ], opts: [{ t: "Ask who you are.", say: "And who am I supposed to be?", go: "b" }] },
      b: { lines: [
        { who: "ren", t: "I've got you down as ‘Thomas’. Everybody said that you'd do him best. You've known him the longest." },
        { who: "ren", t: "The list only had a case number on it, and I had to ask whose it was. Is he really your brother?" },
      ], opts: [{ t: "Say yes.", say: "Yes.", go: "c" }, { t: "Ask for the bishop.", say: "Couldn't I be the bishop?", go: "d" }] },
      c: { lines: [{ who: "ren", t: "I've got a brother too. He's a baker in Zittau. I don't know what I would put on." }], opts: [{ t: "Say you'll come.", say: "Seven o'clock, then.", end: "go" }] },
      d: { lines: [{ who: "ren", t: "The bishop is taken. Kleist has already got my curtain." }], opts: [{ t: "Say you'll come.", say: "Then put me down as Thomas.", end: "go" }] },
    } },
  kdreb: {
    cast: { kes: kesC("Major"), fuc: { n: "Fuchs", fig: "fig_burger", key: 0xf4f4f0 }, ren: { n: "Frau Kowalke", fig: "fig_vrouw", age: 46 } },
    ends: {
      ...end("kdre", "napkin", { c: 2, d: 3 }, "Fuchs hands it over at once and thanks you for the reminder. He has folded it into a very small square. ‘It doesn't matter,’ he says. ‘I've got a good memory.’"),
      ...end("kdre", "made", { c: 1, g: -1, d: 5 }, "‘What a pity,’ says Fuchs. ‘It was so convincing.’ On Monday he orders your brother's file from the registry, so that he can compare."),
      ...end("kdre", "prize", { g: 3, c: -3, fam: -2 }, "You win a bottle of brandy, and the photograph hangs in the canteen until the summer. The next morning Katrin finds a brown corduroy jacket in the hall. She holds it for a while and asks whose it is."),
      ...end("kdre", "back", { c: 2, g: -1 }, "You put everything back in the chest, under its number. ‘You're the only one,’ says Frau Kowalke. ‘The others have been asking me whether they can keep theirs.’"),
      ...end("kdre", "home", { c: 1, g: -2 }, "You leave at half past ten. On the stairs somebody in your grey suit holds the door open for you and wishes you a good night."),
    }, start: "a", nodes: {
      a: { lines: [
        { who: "nar", t: "It is ten o'clock. A bishop is dancing with a footballer. Genosse Dörre has come as the peace movement, with a candle, and nobody has dared to light it." },
        { who: "nar", t: "Somebody taps you on the shoulder. He has your grey suit on, and your haircut, and he looks at his watch just as you do." },
        { who: "fuc", t: "Good evening. I'm you. I do hope that you don't mind. I had to guess at the shoes." },
        { who: "kes", t: "I wasn't told that there would be two of you." },
        { who: "kes", t: "That knocking on the door frame isn't in the file. I would have remembered it.", if: () => K("dress").knock },
        { who: "kes", t: "You did him very well. There were things there that aren't in the file.", if: () => K("dress").own && !K("dress").knock },
        { who: "ren", t: "The Oberleutnant has been writing on his napkin. ‘Knocks two short, one long.’ Is that part of the game?", if: () => K("dress").knock },
        { who: "ren", t: "The Oberleutnant has been writing on his napkin the whole time you were on. Is that part of the game?", if: () => K("dress").own && !K("dress").knock },
        { who: "kes", t: "You haven't said anything all evening. Thomas would have been thrown out by now.", if: () => !K("dress").own && !K("dress").plain },
        { who: "kes", t: "You have come as yourself. So have I. Frau Kowalke asked me which case I was supposed to be.", if: () => K("dress").plain },
      ], opts: [
        { t: "Ask for the napkin.", say: "I'd like to have that napkin, Genosse Oberleutnant.", end: "napkin", if: () => K("dress").own },
        { v: "luegen", t: "Say you made it up.", say: "I made that up. It was a party piece.", end: "made", if: () => K("dress").own },
        { t: "Take the prize.", say: "Thank you, Genosse Major. I had plenty of time to study him.", end: "prize", if: () => !K("dress").plain },
        { t: "Give back the costume.", say: "Frau Kowalke, I'd like to put this back.", end: "back", if: () => !K("dress").own && K("dress").file },
        { t: "Go home.", say: "I'm going home. One of me can stay.", end: "home", if: () => !K("dress").own },
      ] },
    } },

  // ── De vitrine · december 1992 ──
  kvita: {
    cast: { anj: { n: "Anja Ahrens", fig: "fig_burgeres", age: 29 } }, ends: { go: { e: {}, r: "She has sharpened the pencil for you. ‘Cross out what's wrong,’ she says. ‘I'm not going to type them again. People can see both.’" } },
    start: "a", nodes: {
      a: { lines: [
        { who: "nar", t: "Your old office smells of floor polish. A young woman is kneeling in front of a glass case, with a screwdriver between her teeth." },
        { who: "anj", t: "Anja Ahrens. You must be the gentleman from room nine. We're opening a museum here in January, if I ever get this glass door to shut." },
        { who: "anj", t: "This was in the bottom drawer of a desk upstairs. The label says ‘For things that cannot be filed’. Is that your handwriting?" },
      ], opts: [{ t: "Say whose it is.", say: "No. That's Major Kessler's.", go: "b" }] },
      b: { lines: [
        { who: "anj", t: "I've written to him. He sent me a postcard with roses on it, and not a word about the drawer." },
        { who: "anj", t: "You don't remember me. I was in 8b, with Frau Paschke. The signature with the blot is mine.", if: () => X().kisl },
        { who: "anj", t: "She got to Cuba in 1991, by the way, on a package tour. She sent me a card with one sentence on it: ‘Coral smells of fish.’", if: () => X().kisl },
        { who: "anj", t: "I've typed a card for each thing, with the words that were in the files. I only know the words. I'd like somebody to read them who was there." },
      ], opts: [{ t: "Ask why she chose you.", say: "Why me, of all people?", go: "c" }, { t: "Take the pencil.", say: "Give me the pencil.", end: "go" }] },
      c: { lines: [{ who: "anj", t: "I wrote to nine of you. You're the one who came." }], opts: [{ t: "Take the pencil.", say: "Give me the pencil.", end: "go" }] },
    } },
  kvitb: {
    cast: { anj: { n: "Anja Ahrens", fig: "fig_burgeres", age: 29 } },
    ends: {
      ...end("kvit", "name", { c: 5 }, "She puts the card in the middle of the case. It is the only one that you have written yourself, and there is nothing crossed out on it.", { flag: "nameCase92" }),
      ...end("kvit", "blank", { c: -2 }, "Frau Ahrens writes ‘Owner unknown’ on the card, in pencil. ‘Then somebody can still rub it out,’ she says."),
      ...end("kvit", "none", {}, "She shuts the glass door, and this time it stays shut. ‘January,’ she says. ‘You needn't pay to get in.’"),
    }, start: "a", nodes: {
      a: { lines: [
        { who: "anj", t: "You haven't changed anything. Then I suppose it's all correct.", if: () => !K("vitrine").struck },
        { who: "nar", t: "Frau Ahrens reads the cards one after the other, standing up. When she gets to the last one she sits down.", if: () => K("vitrine").struck > 0 },
        { who: "anj", t: "There's hardly a word left that I typed. Thank you.", if: () => K("vitrine").struck > 0 && K("vitrine").struck >= K("vitrine").max },
        { who: "anj", t: "You've left some of them as they were. I'll have to ask somebody else about those.", if: () => K("vitrine").struck > 0 && K("vitrine").struck < K("vitrine").max },
      ], opts: [{ t: "Look at the table.", say: "Is that everything?", go: "e", if: () => tun().dead }, { t: "Give back the pencil.", say: "Is that everything?", end: "none", if: () => !tun().dead }] },
      e: { lines: [
        { who: "anj", t: "No. This was right at the bottom. ‘Fifteenth of September 1962, not claimed.’ I couldn't find a file for it, so I couldn't type a card." },
        { who: "nar", t: "She opens the envelope and lets it slide out into her hand. It is a matchbox with three matches in it.", if: dead("Achim Lenz") },
        { who: "nar", t: "She opens the envelope and lets it slide out into her hand. It is the cap of a field flask, scratched on the inside by a very small beak.", if: dead("Horst Wendt") },
        { who: "nar", t: "She opens the envelope and lets it slide out into her hand. It is a conductor's ticket punch, and it still works.", if: dead("Ilse Brenner") },
        { who: "nar", t: "She opens the envelope and lets it slide out into her hand. It is a small torch. The battery ran out thirty years ago.", if: dead("Bernd Kalinke") },
        { who: "anj", t: "I'd like to put it in the case, but not without a name. Do you know whose it was?" },
      ], clock: 20, silent: "w", opts: OWNER() },
      w: { lines: [{ who: "nar", t: "Frau Ahrens puts an empty card on the table and lays the pencil next to it." }], opts: OWNER() },
    } },
};
function DECIDE() { return [
  { v: "melden", t: "Call the game hostile.", say: "I'll have to take the cassette with me.", end: "condemn" },
  { t: "Copy out the list.", say: "I need the names on that list. All of them.", end: "list" },
  { t: "Delete the last line.", say: "Show me how you delete a line.", end: "line" },
]; }
function OWNER() { return [
  { t: "Write the name.", say: "Yes. Give me the card, and I'll write it down: {D}.", end: "name" },
  { t: "Leave the card empty.", say: "No. I can't help you with that one.", end: "blank" },
]; }
