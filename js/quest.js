// ===================== Q0: QUEST-MOTOR + DIENSTBUCH (data) · Q1: hoofdlijn „Akte Tunnel“ (Akte I) =====================
// Alles wat de speler ziet is Engels. Commentaar Nederlands.
// Een Vorgang (quest) = reeks stappen. Stapsoorten:
//   story  — klaar zodra de verhaalscène `ev` (STORY-id) gekozen is
//   go     — klaar bij aankomst op `at`
//   talk   — figuur op `at`; aankomst of tikken opent kaartje `ev`
//   card   — kaartje `ev`; met `at` bij aankomst, met `office` via de typemachine, anders via het Dienstbuch
//   listen — aankomst op `at` → afluisteren (eavesdrop) → kaartje `ev`
//   search — aankomst op `at` → doorzoeken (SEARCH[`find`]) → klaar
//   night  — aankomst op `at` → de nacht van de tunnel (klok loopt)
// `opt` = blokkeert het einde van de beurt niet. `auto` = start meteen na de vorige stap.

// plekken op het raster (x = (i+0.5)·9,5; z = (j+0.5)·9,5; Muur op z ≈ 32)
export const PLACES = {
  bernauer: { x: -23.75, z: 26.2, label: "Bernauer Straße" },
  lamp: { x: -24.6, z: 6.4, label: "Under the street lamp" },
  home: { x: -28.5, z: 3.4, label: "Kollwitz 12" },
  hufeisen: { x: -19, z: -6.1, label: "Zum Hufeisen" },
  nr9: { x: -33.25, z: 26.2, label: "Number 9" },
  flat3: { x: -33.25, z: 21.6, label: "Flat 3, opposite number 9" },
};

const pick2 = S => (S.seed || 0) % 2;
const tw = S => S.tunnel || (S.tunnel = {});
export const KEEPERS = { katrin: "Katrin", kessler: "Hauptmann Kessler", pohl: "Erich Pohl", gerd: "Gerd Mahlow" };
// wie houdt jouw dossier bij: Pohl ⇔ de rol watcher (R1), anders een van de andere drie (per seed)
export function chooseKeeper(S) {
  const w = S.people.find(p => p.role === "watcher");
  if (w && w.id === "pohl") return "pohl";
  return ["katrin", "kessler", "gerd"][Math.floor(((S.seed || 0) / 7) % 3)];
}
// aanwijzing op het eigen-dossierbord: alleen wat de speler echt zag
export function clue(S, id, who, txt) {
  S.own = S.own || { clues: [] };
  if (S.own.clues.some(c => c.id === id)) return;
  S.own.clues.push({ id, who, txt, t: S.t });
}
const isK = (S, k) => S.own && S.own.keeper === k;

// ---------- de Vorgänge ----------
export const QUESTS = [
  { id: "t1", kind: "main", line: "Akte Tunnel", from: "1961-aug", title: "The mood of the population",
    dienst: "13.8.61. Report on the mood of the population. Daily. (Telex, Normannenstraße)",
    steps: [
      { k: "story", ev: "telex61", txt: "Read the telex from Normannenstraße." },
      { k: "talk", at: "bernauer", fig: "fig_burger", who: "Thomas", ev: "t1", txt: "Go to Bernauer Straße and look at the crowd." },
      { k: "card", at: "home", ev: "t1pohl", txt: "Go home to Kollwitzstraße 12." },
    ] },
  { id: "t2", kind: "main", line: "Akte Tunnel", from: "1961-sep", title: "Your brother at midnight",
    dienst: "Private. Thomas is at the door with a rucksack.",
    steps: [
      { k: "story", ev: "thomas61", txt: "Thomas is at your door (At home)." },
      { k: "talk", at: "lamp", fig: "fig_arbeider", who: "A man under the lamp", ev: "t2gerd", opt: true, txt: "A man is smoking under the street lamp outside. Go down." },
    ] },
  { id: "t3", kind: "main", line: "Akte Tunnel", from: "1961-okt", title: "The back room",
    dienst: "GI report: students meet Thursdays in the back room of the Hufeisen. Subject: soil. Establish who and why.",
    tease: "A GI report for the morning: students, a back room, Thursdays.",
    start: (S, api) => {
      // Kessler-bevestiging (alleen als hij het is) of een gewone kantlijn
      const F = S.flags;
      const line = !isK(S, "kessler") ? "‘More figures, fewer adjectives. K.’"
        : F.thomasTried61 ? "‘Your brother at the Humboldthafen, the night after he came to see you. Not in your report. K.’"
          : F.thomasNamed61 ? "‘The student is your brother. Not in your report. K.’"
            : "‘Your brother was on Bernauer Straße on the 13th. Not in your report. K.’";
      api.inbox("info", "Your report of 13 August", `It comes back from Kessler's desk with a line in green ink in the margin:\n\n${line}`);
      clue(S, "kessler1", "kessler", `Kessler's green ink on your August report: ${line}`);
    },
    steps: [
      { k: "listen", at: "hufeisen", ev: "t3", txt: "Go to the Kneipe Zum Hufeisen and listen behind the partition." },
    ] },
  { id: "t4", kind: "main", line: "Akte Tunnel", from: "1962-jan", title: "Eighteen months for Gerd",
    dienst: "Conscription law, 24.1.62. Check the young men of your district for reliability before the first call-ups.",
    steps: [
      { k: "card", at: "home", ev: "t4", txt: "Thomas is waiting in your kitchen. Go home." },
    ] },
  { id: "pohl", kind: "side", line: "Neighbours", from: "1962-jan", title: "Muckefuck",
    dienst: "Private. Herr Pohl has asked you in for coffee. Such as it is.",
    steps: [
      { k: "card", at: "home", ev: "pohlKitchen", opt: true, txt: "Knock on Herr Pohl's door, Kollwitzstraße 12." },
    ] },
  { id: "t5", kind: "main", line: "Akte Tunnel", from: "1962-aug", title: "The patrol times",
    dienst: S => `Nr. 9: new padlock on the coal cellar. Caretaker has no key. Inspect. (Source: ${S.flags.hertaIM61 ? "GI „Schlüssel“" : "an anonymous letter"})`,
    steps: [
      { k: "story", ev: "fechter", txt: "Kessler is on the phone about Zimmerstraße." },
      { k: "search", at: "nr9", find: "cellar", txt: "Go to number 9, by the strip, and search the coal cellar." },
      { k: "card", at: "home", ev: "t5", txt: "Thomas is at your flat. Go home." },
    ] },
  { id: "t5a", kind: "side", line: "Feierabend", from: "1962-aug", title: "Sunday",
    dienst: "Private. Sunday at the Müggelsee with Katrin and her mother.",
    steps: [
      { k: "card", ev: "t5a", opt: true, go: "Take the S-Bahn", txt: "Take the S-Bahn out to the Müggelsee." },
    ] },
  { id: "t6", kind: "main", line: "Akte Tunnel", from: "1962-sep", title: "Kellerassel",
    dienst: "Nr. 9. Saturday night. Observation from flat 3, opposite. Act as the situation requires.",
    tease: "Saturday night. A flat opposite number 9, a chair by the window, a black telephone.",
    steps: [
      { k: "night", at: "flat3", txt: "Go to flat 3, opposite number 9. Saturday, from 22.40." },
      { k: "card", ev: "t6stairs", auto: true, txt: "On the stairs of number 9." },
      { k: "card", ev: "t6morning", auto: true, txt: "Six in the morning." },
      { k: "card", ev: "t6b", office: true, txt: "Type your report for Kessler (typewriter, office)." },
      { k: "card", at: "home", ev: "t6case", opt: true, txt: "Go home. Katrin's typewriter case is on the table." },
    ] },
];
export const qDef = id => QUESTS.find(q => q.id === id);

// ---------- de kaartjes (zelfde vorm als STORY; kaartje ≤ 320, resultaat ≤ 170) ----------
const GERD_T2 = {
  thomasStay61: "‘Then I've lost a mark.’ He goes. He doesn't seem to mind losing it to you.",
  thomasRep61: "Gerd is gone before the patrol turns the corner. He was there long enough to see who stood at the window.",
  thomasTried61: "‘He'll be soaked. He always is.’ Gerd waits under the lamp until four, for Thomas, not for you.",
};
const gerdLine = S => GERD_T2[["thomasStay61", "thomasRep61", "thomasTried61"].find(f => S.flags[f]) || "thomasTried61"];
const gerdSeed = S => clue(S, "gerd1", "gerd", "Gerd Mahlow smells of solder, and keeps talking about a bet: which mark he wins.");

// de dode, per pad en per seed (Thomas en Gerd sterven nooit)
export const DEAD = {
  A: [{ dead: "Horst Wendt", child: "Monika Wendt", text: "At six the cellar smells of cordite and wet sand. Horst Wendt of the Kampfgruppe lies by the coal chute with his cap still on. Nobody in the team will say whose burst it was. His wallet holds a photograph of two girls in Pioneer scarves." },
      { dead: "Ilse Brenner", child: "Peter Brenner", text: "At six the stairwell smells of cordite. Ilse Brenner lies on the cellar steps with the bundle still in her arms. It is a child's blanket. Peter is with her mother in Pankow. Nobody in the team will say whose burst it was." }],
  B: [{ dead: "Achim Lenz", child: "Sabine Lenz", text: "Sunday's Neues Deutschland has a black border and a photograph of Unteroffizier Achim Lenz, twenty, ‘murdered by agents of the West’. By Monday his barracks holds a ceremony. Within a year there will be a plaque. Nobody has asked who fired." },
      { dead: "Bernd Kalinke", child: "Peter Brenner", text: "Monday's RIAS gives a name: Bernd Kalinke, twenty-two, a student from Wedding, shot in a courtyard on the Eastern side on his last trip back. Ilse and Peter are in the West. Nobody is waiting for them." }],
  C: [{ dead: "Bernd Kalinke", child: "Peter Brenner", text: "Your colleagues find an empty cellar and a hole full of water. Two days later the West Berlin papers print a name, Bernd Kalinke, twenty-two. He went back down to wait for someone." },
      { dead: "Ilse Brenner", child: "Peter Brenner", text: "Your colleagues find an empty cellar. In the courtyard of number 9 they find Ilse Brenner, who came late with a bundle and ran when she saw the torches. The patrol fired. Peter is twenty months old." }],
};
const THOMAS_PATH = {
  A: "Thomas is taken in the cellar, at the foot of the tunnel. Three years.",
  B: "Thomas stayed behind on purpose. ‘Someone has to close the cellar door.’ He is questioned for two days and sent home. For now.",
  C: "Thomas was warned in time and is at home in bed when they come. He knows who knocked.",
};

export const QEV = {
  t1: { id: "t1", via: "dossier", person: "thomas", title: "The mood of the population", who: "Thomas, your brother, 24",
    text: "Thomas stands among the crowd on Bernauer Straße, watching a woman lower a suitcase from a third-floor window on a washing line. ‘Engineering problem,’ he says. ‘Mass, rope, nerve. She has two of the three.’",
    choices: [
      { t: "Put him in the report", d: "Name, faculty, mood.", e: { g: 3, c: -4 }, flag: "thomasNamed61", fx: (S, A) => { A.pages("thomas", 4); A.log("thomas", "Named in a report on the mood of the population (1961)"); }, r: "‘One student, sympathetic to provocateurs.’ You leave out that he is your brother. The form has no box for it." },
      { t: "Send him home", d: "‘Mother has made soup.’", e: { fam: 2 }, r: "He goes, slowly, and looks back twice. The suitcase reaches the pavement. Someone in Wedding applauds." },
      { t: "Stand next to him", d: "Say nothing. Watch the rope.", e: { c: 3, d: 3 }, flag: "thomasCrowd61", r: "You watch together until the line holds. Neither of you says a word on the tram home." },
    ] },
  t1pohl: { id: "t1pohl", via: "gezin", title: "On the stairs", who: "Erich Pohl, your neighbour",
    text: "Herr Pohl is on the landing with two coal buckets, whistling ‘Brüder, zur Sonne, zur Freiheit’. He stops when he sees you.\n\n‘Late again, Genosse? The 46 was eleven minutes behind.’",
    choices: [
      { t: "‘Goodnight, Herr Pohl.’", d: "Go up.", e: {}, fx: S => clue(S, "pohl1", "pohl", "Herr Pohl knew which tram you took home on 13 August, and how late it was."), r: "He nods and goes on whistling. You have never told him which tram you take." },
      { t: "‘How do you know?’", d: "Stop on the stair.", e: { d: 1 }, fx: S => clue(S, "pohl1", "pohl", "Herr Pohl knew which tram you took home on 13 August, and how late it was."), r: "‘Forty years on the Reichsbahn, Genosse. I hear trams in my sleep.’ He picks up his buckets." },
    ] },
  t2gerd: { id: "t2gerd", via: "gezin", title: "Under the lamp", who: "Gerd Mahlow, 23, electrician",
    dyn: S => ({ X: gerdLine(S) }),
    text: "A man in a work jacket under the street lamp, smoking a cigarette down to his fingers. ‘Gerd. Thomas said you'd either come with us or call someone.’ He offers you the packet. ‘I had a mark on “come”.’",
    choices: [
      { t: "Take one", d: "He smells of solder.", e: { c: 1 }, fx: S => { tw(S).gerdMet = true; if (S.flags.thomasRep61) tw(S).gerdSaw = true; gerdSeed(S); }, r: "{X}" },
      { t: "‘I don't smoke.’", d: "Keep your hands in your pockets.", e: {}, fx: S => { tw(S).gerdMet = true; if (S.flags.thomasRep61) tw(S).gerdSaw = true; gerdSeed(S); }, r: "{X}" },
    ] },
  t3: { id: "t3", via: "dossier", person: "thomas", title: "The back room", who: "Kneipe Zum Hufeisen",
    text: "Through the partition: sewer plans from 1910, groundwater, how much sand a man can carry in a coal sack. Three voices. One of them laughs at his own sums, the way he did when you were eight.",
    choices: [
      { t: "Open OV „Kellerassel“", d: "Three names. One is yours.", e: { g: 6, c: -8 }, flag: "kellerFile", fx: (S, A) => { tw(S).keller = "file"; A.pages("thomas", 10); tw(S).gerdPages = (tw(S).gerdPages || 0) + 10; A.log("thomas", "Named in OV „Kellerassel“ (1961)"); }, r: "The file gets a number and a woodlouse for a name. Kessler likes it. ‘They live under stones.’" },
      { t: "‘A drinking club’", d: "Engineers. Beer. Nothing.", e: { g: -2, d: 4 }, flag: "kellerHid", fx: S => { tw(S).keller = "hid"; }, r: "You write: ‘Social gathering, technical students, no hostile content.’ It is the first lie you file." },
      { t: "Tell Thomas you heard", d: "Wait for him outside.", e: { fam: 3, c: 2, d: 6 }, flag: "kellerWarned", fx: S => { tw(S).keller = "warned"; }, r: "‘Thursdays are off, then,’ Thomas says. ‘Fridays it is.’ He thinks it's funny. You don't." },
    ] },
  t4: { id: "t4", via: "gezin", person: "thomas", title: "Eighteen months for Gerd", who: "Thomas, your brother",
    text: "Thomas at your kitchen table, not taking off his coat. ‘Gerd's mother can't get out of bed, and Gerd is the only one who can lift her. One signature from you at the Wehrkreiskommando. That's all.’ It is never all.",
    choices: [
      { t: "Sign for the deferment", d: "Your name, on his form.", e: { fam: 3, d: 5 }, flag: "gerdOwes", fx: S => { tw(S).gerdOwes = true; }, r: "Gerd sends nothing, says nothing. In March a sack of briquettes appears outside your door." },
      { t: "‘The law is the law’", d: "Gerd serves.", e: { g: 3, fam: -4 }, fx: S => { tw(S).gerdServed = true; }, r: "Gerd is called up in spring and sent home in summer: back, heart, nobody says. He doesn't knock." },
      { t: "Recruit him as GI", d: "Deferment, for a little help.", e: { g: 6, c: -10 }, flag: "gerdGI", fx: S => { tw(S).gerdGI = true; S.stats.recruits++; }, r: "He signs at your kitchen table, in pencil. ‘Sicherung,’ he says. ‘Like a fuse. That's funny.’" },
    ] },
  pohlKitchen: { id: "pohlKitchen", via: "gezin", title: "Muckefuck", who: "Erich Pohl, your neighbour",
    dyn: S => ({ X: isK(S, "pohl") ? "Your shifts. Every one since August, in pencil, with the tram you took home. He has a neat hand." : "His own shifts at the Reichsbahn, 1931 to 1958, in pencil. He has kept every one." }),
    text: "Pohl's kitchen smells of chicory and coal. He pours you Muckefuck, the coffee nobody calls coffee. A Reichsbahn timetable lies by the stove. On the back, in pencil, a long column of times.",
    choices: [
      { t: "Turn it over", d: "While he fetches sugar.", e: { d: 1 }, fx: S => clue(S, "pohl2", "pohl", isK(S, "pohl") ? "Pohl's timetable: on the back, your own shifts since August 1961, in pencil." : "Pohl's timetable: on the back, his own Reichsbahn shifts, 1931 to 1958."), r: "{X}" },
      { t: "Drink and go", d: "It tastes of roasted barley.", e: { fam: 1 }, r: "‘You work too hard, Genosse,’ he says at the door. He would know." },
    ] },
  t5: { id: "t5", via: "gezin", person: "thomas", title: "The patrol times", who: "Thomas, your brother, 25",
    text: "Thomas, very calm, which is worse. ‘They left that boy on Zimmerstraße for an hour. I need the patrol times behind number nine. Not the plan, just the times. You can say no. Then don't ask me anything ever again.’",
    choices: [
      { t: "Give him the times", d: "The real ones.", e: { c: 6, d: 10 }, flag: "timesTrue", fx: S => { tw(S).times = "true"; }, r: "He copies them onto a cigarette paper and eats the paper. ‘Old habit,’ he says. He has no old habits." },
      { t: "Refuse", d: "And ask nothing.", e: { fam: -5, g: 2 }, fx: S => { tw(S).times = "none"; }, r: "‘Then you were never here,’ he says, though it is your flat. He leaves the door open." },
      { t: "Give him false times", d: "And tell Kessler.", e: { g: 8, c: -12, fam: -6 }, flag: "timesFalse", fx: S => { tw(S).times = "false"; }, r: "He thanks you. That is the part you will remember. Kessler books the night." },
    ] },
  t5a: { id: "t5a", via: "gezin", title: "Sunday", who: "The Müggelsee",
    text: "Katrin's mother opens the Westpaket on the jetty: Jacobs coffee, a tin of pineapple, nylons wrapped round a bar of soap. She makes coffee on a spirit stove and pours you the first cup. Nobody writes anything down. The lake is very flat.",
    choices: [
      { t: "Drink it", d: "It's Sunday.", e: { fam: 4 }, r: "Real coffee. You'd forgotten. Katrin watches you drink it and laughs at nothing in particular." },
      { t: "‘Where's the parcel from?’", d: "Just asking.", e: { fam: -3, d: -2 }, r: "‘Hannover,’ her mother says, and the afternoon is over, though everyone stays till six." },
    ] },
  t6stairs: { id: "t6stairs", via: "dossier", title: "The stairs", who: "Gerd Mahlow",
    text: "Gerd, on the stairs, a screwdriver in his top pocket and nowhere to go but past you. He doesn't run. ‘Well,’ he says. ‘Now we'll see which mark I win.’",
    choices: [
      { t: "Let him pass", d: "Look at the fuse box.", e: { c: 4, d: 6 }, flag: "gerdPassed", fx: S => { tw(S).gerd = "passed"; gerdSeed(S); }, r: "He goes down the stairs at an ordinary pace. At the door he turns, as if to thank you, and doesn't." },
      { t: "Stop him", d: "‘Hands on the wall.’", e: { g: 4, c: -6 }, flag: "gerdHeld", fx: S => { tw(S).gerd = "held"; gerdSeed(S); }, r: "Two days later Gerd is home. A man at Hohenschönhausen told him you put in a word. You didn't." },
    ] },
  t6morning: { id: "t6morning", via: "dossier", title: "Six in the morning", who: "Number 9",
    dyn: S => { const t = tw(S); const d = DEAD[t.path || "B"][pick2(S)]; return { text: d.text, X: THOMAS_PATH[t.path || "B"] }; },
    text: "",
    choices: [
      { t: "Go back to the office", d: "The report is due today.", e: {}, fx: (S, A) => { const t = tw(S); A.log("thomas", { A: "Arrested at the tunnel, three years (1962)", B: "Stayed behind at the tunnel; questioned (1962)", C: "Warned before the tunnel night (1962)" }[t.path || "B"]); }, r: "{X}" },
    ] },
  t6b: { id: "t6b", via: "dossier", title: "Report on the night", who: "To Hauptmann Kessler. Today.",
    text: "The typewriter, a fresh ribbon, three carbons. Report, OV „Kellerassel“ / incident number 9. What you write here will be read by people you will never meet, for longer than you think.",
    choices: [
      { t: "The truth", d: "‘The undersigned was present from 22.40 and…’", e: { c: 4, d: 8 }, fx: S => { tw(S).report62 = "true"; }, r: "You sign. Kessler reads it twice, which he never does, and puts it in a grey folder with no name on it. ‘Good,’ he says. ‘Now forget it. I won't.’" },
      { t: "The useful version", d: "‘Acting on information received, the undersigned…’", e: { g: 5, c: -4 }, fx: S => { tw(S).report62 = "edited"; }, r: "You sign. Kessler reads it twice, which he never does, and puts it in a grey folder with no name on it. ‘Good,’ he says. ‘Now forget it. I won't.’" },
      { t: "What Berlin wants", d: "‘Agents of the West attempted a provocation…’", e: { g: 8, c: -8 }, fx: S => { tw(S).report62 = "false"; }, r: "You sign. Kessler reads it twice, which he never does, and puts it in a grey folder with no name on it. ‘Good,’ he says. ‘Now forget it. I won't.’" },
    ] },
  t6case: { id: "t6case", via: "gezin", title: "The typewriter case", who: "Katrin",
    dyn: S => ({ X: isK(S, "katrin") ? "‘…returned 04.10, clothes smelling of cellar…’ You put it back exactly as it was." : "‘Flour 2 kg. Onions. Ask about shoes for Mother.’ You put it back exactly as it was." }),
    text: "Katrin's typewriter case is open on the kitchen table. On top lies a sheet of carbon paper, used once. She is in the bath. You hold the carbon up to the mirror.",
    choices: [
      { t: "Read it", d: "Backwards, in the mirror.", e: { d: 1 }, fx: S => clue(S, "katrin2", "katrin", isK(S, "katrin") ? "Katrin's carbon paper, read in the mirror: ‘…returned 04.10, clothes smelling of cellar…’" : "Katrin's carbon paper, read in the mirror: a shopping list."), r: "{X}" },
      { t: "Close the case", d: "Some things you don't read.", e: { fam: 2 }, r: "The click of the lock is louder than it should be. Katrin calls from the bath: ‘Was that you?’" },
    ] },
};

// ---------- doorzoeken (T5): wat er in de kelder van nr. 9 ligt ----------
export const SEARCH = {
  cellar: { title: "The coal cellar of number 9", intro: "A new padlock, a bent nail. Inside: coal dust, a bicycle with no tyres, and a smell of wet sand that doesn't belong in a coal cellar. Tap what you want to look at.",
    spots: [
      { k: "fuse", t: "The fuse box", find: "A new cable runs from the meter to a separate fuse, and from there into the dark. Someone wanted light down here that the house wouldn't notice." },
      { k: "coal", t: "The coal heap", find: "Half buried in the coal: a child's woollen cap, blue, hand-knitted. Too small for a schoolboy." },
      { k: "wall", t: "The wall on the border side", find: "Fresh lime on the bricks, still damp, in a square the size of a door. Behind it the wall sounds hollow." },
      { k: "bike", t: "The bicycle", nil: "A Diamant without tyres, rusted to the stand. Nobody has ridden it since the war." },
      { k: "shelf", t: "The shelf with jars", nil: "Pickled gherkins, 1959, and a jar of buttons. Herta's, by the labels." },
    ] },
};

// ---------- de nacht (T6): klok in minuten vanaf middernacht van zaterdag ----------
export const NIGHT = {
  start: 22 * 60 + 40, end: 30 * 60, knockUntil: 25 * 60, phoneUntil: 26 * 60, zugriff: 25 * 60,
  arrivals: [
    [23 * 60, "A man in a coat, no luggage. He doesn't look round."],
    [23 * 60 + 20, "A young woman with a bundle in her arms. You have seen her on the 46: the conductress."],
    [23 * 60 + 40, "An old man, walking very straight, as if someone were watching. Someone is."],
    [24 * 60 + 10, "The stair light of number 9 flickers twice. Someone at the fuse box."],
    [24 * 60 + 20, "Two students, laughing too quietly."],
    [24 * 60 + 40, "One more coat, then the door closes. Then nobody."],
  ],
  patrol: "Lenz's patrol passes below: two men, one torch, twenty minutes apart.",
};

export { DEAD as TUNNEL_DEAD };
// regels voor het tussenstuk 1962 → 1976 (‘what became of them’)
export function tunnelLines(S) {
  const t = S.tunnel; if (!t || !t.path) return [];
  const d = DEAD[t.path][pick2(S)], L = [];
  const dl = {
    "Horst Wendt": ["Horst Wendt", "Buried with honours from the Kampfgruppe. His daughters were told he died on duty. They were not told how."],
    "Ilse Brenner": ["Ilse Brenner", "Buried in Pankow under her maiden name. Peter grew up with his grandmother and was told she died in an accident."],
    "Achim Lenz": ["Achim Lenz", "A plaque hangs at his barracks gate. His daughter Sabine, born in February 1963, lays carnations there every June, on orders and of her own accord."],
    "Bernd Kalinke": ["Bernd Kalinke", "A cross on Bernauer Straße, on the Western side. Students lay flowers there every September, for years."],
  }[d.dead];
  if (dl) L.push(dl);
  if (t.path === "A" && d.dead !== "Ilse Brenner") L.push(["Ilse Brenner", "Four years in Hoheneck. Peter grew up with his grandmother in Pankow."]);
  if (t.path === "B" && d.dead !== "Bernd Kalinke") L.push(["Ilse Brenner", "Lives in Wedding with Bernd and Peter. She sends no letters east."]);
  const gk = S.own && S.own.keeper === "gerd";
  L.push(["Gerd Mahlow", (t.gerd === "held" ? (gk ? "Released after two days." : "Released after six weeks.") : gk ? "Picked up a week after the night. Released after two days." : "Never picked up.") + " Married, fixed lifts for the Wohnungsbaukombinat, and never once mentioned the night."]);
  L.push(["Thomas", t.path === "A" ? "Three years. Bonn offered to buy him free in 1964; he refused to go. He finished his degree in 1968 and was not allowed to work on anything with a border in it." : "Finished his degree. He was not allowed to work on anything with a border in it."]);
  return L;
}
