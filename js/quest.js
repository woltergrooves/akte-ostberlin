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
  // Q2
  mfs: { x: 38, z: 3.4, label: "The office" },
  school: { x: 9.5, z: 12.9, label: "The school" },
  kplatz: { x: -19, z: 2.6, label: "Kollwitzplatz, the bench" },
  lychener: { x: -28.5, z: -15.6, label: "Lychener Straße 40" },
  konsum: { x: 9.5, z: -6.1, label: "The shop" },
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

// Q2: het kind van de dode (per pad en seed), zie DEAD hieronder
export const KID = {
  monika: { N: "Monika", fig: "fig_burgeres", at: "mfs", who: "Monika Wendt, 22, typist" },
  peterE: { N: "Peter", fig: "fig_burger", at: "mfs", who: "Peter Brenner, 15" },
  peterW: { N: "Peter", fig: "fig_burger", at: "bernauer", who: "Peter Brenner, 15, from West Berlin" },
  sabine: { N: "Sabine", fig: "fig_burgeres", at: "school", who: "Sabine Lenz, 13, Pioneer" },
};
export function kidOf(S) {
  const t = S.tunnel || {}; if (t.kid) return t.kid;
  const d = t.dead || "Ilse Brenner";
  return d === "Horst Wendt" ? "monika" : d === "Achim Lenz" ? "sabine" : t.path === "B" && d === "Bernd Kalinke" ? "peterW" : "peterE";
}
const kidN = S => KID[kidOf(S)].N;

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

  // ---------- Akte I: zijlijnen (serieus + grappig) ----------
  { id: "canary", kind: "side", line: "Bernauer Straße", from: "1961-sep", title: "The canary",
    dienst: "24.9.61. Clearance of the houses on Bernauer Straße. Support the Volkspolizei on request.",
    steps: [{ k: "talk", at: "bernauer", fig: "fig_vrouw", who: "Frau Ziegler and a removal lorry", ev: "canary", opt: true, txt: "Go to Bernauer Straße, where the lorries are." }] },
  { id: "adenauer", kind: "side", line: "Kollwitzstraße 12", from: "1961-okt", title: "Visitor: Adenauer, K.",
    dienst: "Hausbuch, Kollwitzstraße 12: an irregular entry, flat 4. Check it.",
    steps: [{ k: "card", at: "home", ev: "adenauer", opt: true, txt: "Herr Pohl is waiting on the landing with the Hausbuch. Go home." }] },
  // „The Volunteers“: grappige questketen door Akte I en II (en verder), vaste cast
  { id: "vol1", kind: "side", line: "The Volunteers", from: "1962-jan", title: "Two pensioners and a dachshund",
    dienst: "Letter to the district office from two citizens of Kollwitzplatz offering ‘full cooperation’. Assess.",
    tease: "A letter for the morning, in two different hands: ‘We have been watching the square since August.’",
    steps: [
      { k: "talk", at: "kplatz", fig: "fig_vrouw", who: "Frau Grabowski, Herr Mundt and Lotte", ev: "vol1", opt: true, txt: "They are waiting on the bench at Kollwitzplatz. Go and meet them." },
      { k: "shadow", at: "kplatz", find: "postman", auto: true, opt: true, txt: "Follow the volunteers while they follow the postman." },
      { k: "card", ev: "vol1b", auto: true, txt: "Read their report." },
    ] },

  // ================ AKTE II · Akte Tunnel, tweede deel (Q2) ================
  { id: "u1", kind: "main", line: "Akte Tunnel", from: "1976-apr", title: "A question at the counter",
    dienst: S => ({ monika: "Registry. Genossin M. Wendt, typist, asks for the file on her father's death (Sept. 1962). Deal with it.",
      peterE: "Front desk. A pupil, P. Brenner, 15, asks about an incident at Bernauer Straße, Sept. 1962. Deal with it.",
      peterW: "Volkspolizei: West Berlin youth on a day visa, found in the border area asking for ‘number 9’. Deal with it.",
      sabine: "Letter from Pioneer group ‘Achim Lenz’: a pupil asks to interview ‘the comrade who was there’. Deal with it." })[kidOf(S)],
    tease: "On your desk tomorrow: a question about September 1962, from someone who was a child then.",
    start: S => { const t = tw(S); t.kid = kidOf(S); },
    steps: [
      { k: "story", ev: "intro2", txt: "Kessler is on the line." },
      { k: "talk", at: S => KID[kidOf(S)].at, fig: S => KID[kidOf(S)].fig, who: S => KID[kidOf(S)].who, ev: "u1", txt: S => ({ monika: "Go to the Kreisdienststelle. She is waiting at the registry counter.", peterE: "Go to the Kreisdienststelle. He is waiting at the front desk.", peterW: "Go to Bernauer Straße. The patrol car is at the barrier.", sabine: "Go to the school. She is waiting in the Pioneer room." })[kidOf(S)] },
      { k: "card", at: "home", ev: "u1home", opt: true, txt: "Go home. Katrin is ironing." },
    ] },
  { id: "tel", kind: "side", line: "Kollwitzstraße 12", from: "1976-apr", title: "The telephone",
    dienst: "Private. Herr Pohl asks you in. He has something to show you, or something to complain about.",
    steps: [{ k: "card", at: "home", ev: "tel", opt: true, txt: "Knock on Herr Pohl's door, Kollwitzstraße 12." }] },
  { id: "u2", kind: "main", line: "Akte Tunnel", from: "1976-jul", title: "Kellerassel, reopened",
    dienst: S => `No order. OV „Kellerassel“ was closed in 1962. Find out who else ${KID[kidOf(S)].N} is asking.`,
    tease: "Somebody has been asking the old neighbours of number 9 about a night in 1962.",
    steps: [
      { k: "shadow", at: "kplatz", find: "kid", txt: S => `${KID[kidOf(S)].N} has been seen at Kollwitzplatz again. Follow without being seen.` },
      { k: "search", find: "folder", go: "Open the drawer", txt: "Kessler is at a Party meeting until four. Open his bottom drawer." },
      { k: "card", ev: "u2", auto: true, txt: "Ten to four. Decide what to do with the folder." },
    ] },
  { id: "spandau", kind: "side", line: "Kessler", from: "1976-jul", title: "A parcel for Spandau",
    cond: S => !S.flags.kesslerReported && !S.flags.kesslerCold,
    dienst: "Private. Kessler asks a favour: a parcel, a bench, a woman with a West Berlin day visa.",
    steps: [{ k: "drop", at: "kplatz", ev: "spandau", opt: true, item: "Kessler's parcel", txt: "Take the parcel to the bench at Kollwitzplatz. Sunday, eleven." }] },
  { id: "vol2", kind: "side", line: "The Volunteers", from: "1976-jul", title: "Operation Banana",
    dienst: "Report from citizens Grabowski and Mundt: bananas delivered to the Kaufhalle never reach the shelf. Investigate.",
    steps: [
      { k: "talk", at: "kplatz", fig: "fig_vrouw", who: "Frau Grabowski, Herr Mundt and Lotte II", ev: "vol2", opt: true, txt: "The volunteers are on their bench. Fourteen years older. Same bench." },
      { k: "listen", at: "konsum", find: "banana", ev: "vol2b", opt: true, txt: "Join the queue at the Kaufhalle and listen." },
      { k: "search", at: "konsum", find: "store", opt: true, txt: "Get into the Kaufhalle storeroom." },
      { k: "card", ev: "vol2c", auto: true, txt: "Decide what happens to the bananas." },
    ] },
  { id: "u3", kind: "main", line: "Akte Tunnel", from: "1976-nov", title: "The list",
    dienst: "23.11.76. Copies of a protest letter are circulating at VEB Bergmann-Borsig. IM copy enclosed. Identify the signatories.",
    steps: [
      { k: "story", ev: "biermann", txt: "Kessler wants to know who watched Cologne." },
      { k: "card", office: true, ev: "u3list", txt: "Read the IM's copy of the list (typewriter, office)." },
      { k: "talk", at: "lychener", fig: "fig_burger", who: "Thomas", ev: "u3thomas", txt: "Go to Thomas's flat, Lychener Straße 40." },
    ] },
  { id: "u4", kind: "main", line: "Akte Tunnel", from: "1976-dec", title: "Turbine",
    dienst: "OPK „Turbine“ opened by order of Major Kessler. Draft a Maßnahmeplan before Christmas.",
    tease: "Kessler, on the stairs: ‘A new folder for you tomorrow. Read it sitting down.’",
    steps: [
      { k: "card", office: true, ev: "u4", txt: "Write the Maßnahmeplan (typewriter, office)." },
      { k: "card", at: "home", ev: "u4gerd", opt: true, txt: "Someone is on your landing with a toolbag. Go home." },
    ] },
  { id: "u5", kind: "main", line: "Akte Tunnel", from: "1977-aug", title: "The bench",
    dienst: S => `${KID[kidOf(S)].N} has asked for you by name. Again. Kollwitzplatz, Saturday.`,
    tease: "A message at the front desk, with your name spelt right: ‘Saturday. The bench.’",
    steps: [{ k: "talk", at: "kplatz", fig: S => KID[kidOf(S)].fig, who: S => KID[kidOf(S)].N, ev: "u5", txt: "Go to the bench by the sandpit, Kollwitzplatz." }] },
  { id: "brandt", kind: "side", line: "Housing", from: "1977-aug", title: "Brandt's flat",
    dienst: "Complaint from the KWV: flat 4, Lychener Straße 40, empty since 1975, is ‘lived in’. By whom? Inspect.",
    steps: [
      { k: "search", at: "lychener", find: "brandt", opt: true, txt: "Go to Lychener Straße 40 and look at flat 4." },
      { k: "card", ev: "brandt", auto: true, txt: "Someone is coming up the stairs with a bucket." },
    ] },
  { id: "vol3", kind: "side", line: "The Volunteers", from: "1977-aug", title: "Payment in kind",
    dienst: "Citizens Grabowski and Mundt suspend all reports ‘until further notice’. Reason given: coffee.",
    steps: [
      { k: "card", at: "kplatz", ev: "vol3", opt: true, txt: "Go to the bench. They have written to you on the back of a Kaffee-Mix label." },
      { k: "drop", at: "kplatz", ev: "vol3b", item: "a packet of coffee", auto: true, txt: "Leave the payment where they said." },
    ] },
  { id: "u6", kind: "main", line: "Akte Tunnel", from: "1977-okt", title: "Republic Day",
    dienst: "7.10.77. Lists of persons detained after Alexanderplatz. Check for residents of your district.",
    steps: [
      { k: "story", ev: "alex77", txt: "The Volkspolizei is on the line about Alexanderplatz." },
      { k: "card", ev: S => "u6" + kidOf(S), office: true, txt: "Go through the lists (typewriter, office)." },
      { k: "card", ev: "u6box", auto: true, txt: "Kessler is packing a box." },
    ] },
  // de mol „Rimbaud“: zijlijn, verpakt rond de bestaande scènes (mole.js)
  ...[["molStairs", "1962-sep", "Notes from the stairs"], ["molFile", "1977-aug", "A file for HA XX"], ["molReading", "1984-sep", "A reading in a back courtyard"], ["molWest", "1986-sep", "Postmarked Kreuzberg"], ["molShred", "1989-nov4", "Rimbaud's file"]].map(([ev, from, title]) => (
    { id: "m_" + ev, kind: "side", line: "IM „Rimbaud“", from, title, story: ev, dienst: "HA XX keeps asking about one of your residents. Read what they send.", steps: [{ k: "story", ev, txt: "Read the copy from HA XX." }] })),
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

  // ---------- Akte I zijlijnen ----------
  canary: { id: "canary", via: "dossier", title: "The canary", who: "Bernauer Straße, a removal lorry",
    text: "Frau Ziegler, seventy-four, sits in the back of a removal lorry with a birdcage on her knees. The canary won't sing. ‘Forty years in that flat. They've given me a room in Friedrichshain with a window onto a wall. A different wall.’",
    choices: [
      { t: "Carry her mattress", d: "The Volkspolizei is short-handed.", e: { c: 2, fam: 1 }, r: "She tells you where everything stood, 1921 to this morning. As the lorry pulls away, the canary starts to sing, at the wrong moment entirely." },
      { t: "Note the remark", d: "‘A different wall.’ That's a remark.", e: { g: 2, c: -4 }, r: "‘Hostile remark by an elderly citizen during resettlement.’ Three lines. The card will outlive her, and the canary." },
      { t: "Give her your cigarettes", d: "She doesn't smoke. The driver does.", e: { c: 1 }, r: "The driver lights one and takes the corner more gently. Frau Ziegler nods at you, as if you had arranged the weather." },
    ] },
  adenauer: { id: "adenauer", via: "gezin", title: "Visitor: Adenauer, K.", who: "Erich Pohl, Hausbuch keeper",
    text: "Herr Pohl holds the Hausbuch open on the landing like a hymn book. Last Saturday, in a careful hand: ‘Visitor, flat 4: Adenauer, Konrad. Purpose: social. Two nights.’ ‘I register,’ says Pohl. ‘Believing is your department.’",
    choices: [
      { t: "Question flat 4", d: "Someone wrote it.", e: { g: 1, c: -1 }, r: "Flat 4 is a student with a typewriter and a sense of humour. He spells Adenauer correctly. That alone takes two hours of questions." },
      { t: "Strike the entry", d: "With a ruler. Neatly.", e: { c: 1 }, r: "You strike it out with a ruler. Pohl adds below: ‘Entry struck by the organs, 14.10.61.’ The Hausbuch now records that it was there." },
      { t: "Report it upstairs", d: "Let the Verwaltung decide.", e: { g: 2 }, r: "The Verwaltung does not find it funny. It sends a form asking for the visitor's date of birth." },
    ] },
  vol1: { id: "vol1", via: "gezin", title: "Two pensioners and a dachshund", who: "Kollwitzplatz, the bench by the sandpit",
    text: "Frau Grabowski, sixty-four, and Herr Mundt, sixty-six, retired from the trams with a stopwatch round his neck, are waiting on the bench with a dachshund. ‘We've been watching the square since August,’ she says. ‘For the Republic. Somebody has to, and you're never here.’",
    choices: [
      { t: "Set them a test", d: "Follow the postman. Report back.", e: { xp: 3 }, fx: S => { tw(S).vol = "test"; }, r: "Mundt starts his stopwatch. Frau Grabowski puts on a hat with a veil. The dachshund, Lotte, is already looking at the postman." },
      { t: "Send them home", d: "Kindly. With thanks.", e: { c: 1 }, fx: (S, A) => { tw(S).vol = "home"; A.qEnd("vol1"); }, r: "‘Home,’ says Frau Grabowski, ‘is where we see the most.’ They go. They will be back. They live opposite." },
      { t: "Sign them both", d: "Two GIs, no training.", e: { g: 2, c: -2 }, fx: S => { tw(S).vol = "signed"; S.stats.recruits++; }, r: "GI „Dackel“ and GI „Stoppuhr“. Mundt asks if there is a uniform. There isn't. He looks at you as if you had cancelled Christmas." },
    ] },
  vol1b: { id: "vol1b", via: "dossier", title: "Report on the postman", who: "GI „Dackel“ and GI „Stoppuhr“ (unofficial)",
    dyn: S => ({ X: (S.tunnel || {}).shadowOk ? "The postman never noticed them. He noticed you." : "The postman noticed them on the second corner and gave Lotte a biscuit." }),
    text: "Their report comes on lined paper, in two hands. ‘09.02 Subject delivers post. 09.04 Subject delivers more post. 09.31 Subject drinks coffee at the HO shop, suspiciously fast (forty seconds, see stopwatch).’ Attached: a dog hair.",
    choices: [
      { t: "File it", d: "Every word. It's a report.", e: { g: 1 }, fx: S => { tw(S).volFiled = true; }, r: "{X} The file on the postman is now four pages long. He has done nothing at all, on four pages." },
      { t: "Send it back corrected", d: "‘More figures, fewer adjectives.’", e: { xp: 4 }, r: "It comes back the next week with more figures: the postman's stride, in centimetres. {X}" },
      { t: "Stand them down", d: "‘The Republic thanks you.’", e: { c: 2 }, r: "‘We shan't stop,’ says Frau Grabowski. ‘We'll just stop telling you.’ {X}" },
    ] },

  // ---------- Akte II · Akte Tunnel (Q2) ----------
  u1: { id: "u1", via: "dossier", title: "A question at the counter", who: "September 1962",
    dyn: S => {
      const k = kidOf(S), d = (S.tunnel || {}).dead;
      const T = {
        monika: "Monika Wendt, twenty-two, has typed for the Kreisdienststelle since spring. Neat collar, FDJ badge. ‘My father died on duty in 1962, Genosse Oberleutnant. Nobody has ever said how. I don't want a medal. I want a page.’",
        peterE: d === "Bernd Kalinke" ? "A boy of fifteen at the front desk, cap in his hands. ‘Peter Brenner. My mother keeps a Western newspaper cutting in her sewing box. Bernd Kalinke, twenty-two. She says he was nobody.’ He looks at the floor. ‘She doesn't say that about anybody else.’"
          : "A boy of fifteen at the front desk, school satchel, his grandmother's address on a slip. ‘Peter Brenner. My mother's death certificate says accident, Bernauer Straße, September 1962.’ He puts it on the counter. ‘You can't have an accident on Bernauer Straße. It's a wall.’",
        peterW: "The Vopo has kept him in the patrol car for an hour: Peter Brenner, fifteen, a West Berlin day visa, jeans, a bunch of chrysanthemums. ‘I only wanted to see the house. My father died behind it.’ The flowers are wilting. Can he go home?",
        sabine: "Sabine Lenz, thirteen, red Pioneer scarf, an exercise book: ‘My father, a hero of the border’. The competition closes in May. ‘The newspaper says agents of the West. I need one real detail, Genosse. The others all have one.’",
      };
      return { text: T[k], N: KID[k].N };
    },
    text: "",
    choices: [
      { t: "The official version", d: "What the newspaper said.", e: { g: 2, c: -4 }, fx: S => { tw(S).u1 = "lie"; }, r: "{N} writes it down, word for word, and says thank you. Nobody has ever thanked you for that version before." },
      { t: "Open an OPK", d: "‘The matter is closed.’ Then a card.", e: { g: 4, c: -6 }, fx: S => { tw(S).u1 = "file"; }, r: "OPK „Frage“: a new card in your cupboard. {N} doesn't know it exists. That is what cards are for." },
      { t: "Meet off the books", d: "Thursday. The bench by the sandpit.", e: { c: 3, d: 6 }, fx: S => { tw(S).u1 = "meet"; }, r: "‘Thursday, Kollwitzplatz, by the sandpit,’ you say quietly. {N} looks at you as if you had spoken a foreign language, and nods." },
    ] },
  u1home: { id: "u1home", via: "gezin", title: "The ironing", who: "Katrin",
    dyn: S => ({ N: kidN(S), X: isK(S, "katrin") ? "‘" + kidN(S) + ",’ she says, before you have said the name. ‘You said it in your sleep.’ You don't talk in your sleep." : "‘And the name?’ You tell her. She irons a crease into a small shirt and doesn't take it out." }),
    text: "Katrin is ironing Jens's things with the radio on. ‘Something happened at work. You've buttered the same slice twice.’ She doesn't look up.",
    choices: [
      { t: "Tell her about it", d: "A child, a question, 1962.", e: { fam: 2, d: 1 }, fx: S => clue(S, "katrin3", "katrin", isK(S, "katrin") ? `April 1976: Katrin knew the name ${kidN(S)} before you said it. ‘You said it in your sleep.’` : `April 1976: you told Katrin about ${kidN(S)}. She asked for the name.`), r: "{X}" },
      { t: "‘Nothing. Work.’", d: "She knows that word.", e: { fam: -2 }, r: "She folds the shirt. ‘Work,’ she repeats, the way you'd repeat a price." },
    ] },
  tel: { id: "tel", via: "gezin", title: "The telephone", who: "Erich Pohl, 60, your neighbour",
    dyn: S => isK(S, "pohl")
      ? { text: "Herr Pohl has a telephone. A grey W63 on a crocheted mat, installed last week after eight years on the list. ‘Two men from the Post, Genosse. In a week. Ring me sometime. Nobody has the number.’", X: "‘Persistence, Genosse.’ He dusts the receiver with his sleeve. The number isn't in any directory you know.", Y: "You ring at four. He answers on the first ring, as if he had been sitting beside it. He had." }
      : { text: "Herr Pohl has been on the list for a telephone since 1968 and writes to the Deutsche Post every month. ‘Eight years, Genosse. Lenin had a telephone in 1918. I only want to ring the BVB when the 46 is late.’", X: "‘I haven't. Write that down for me, would you? You write things down.’", Y: "‘When I have one,’ he says, ‘you'll be the first I ring. Then the Post, to complain.’" },
    text: "",
    choices: [
      { t: "‘How did you manage?’", d: "Ask him.", e: {}, fx: S => clue(S, "pohl3", "pohl", isK(S, "pohl") ? "1976: Pohl got a telephone within a week, after eight years on the list. Two men from the Post." : "1976: Pohl has been on the list for a telephone since 1968. Still nothing."), r: "{X}" },
      { t: "Promise to ring him", d: "From the office. Once.", e: { fam: 1 }, fx: S => clue(S, "pohl3", "pohl", isK(S, "pohl") ? "1976: Pohl got a telephone within a week, after eight years on the list. Two men from the Post." : "1976: Pohl has been on the list for a telephone since 1968. Still nothing."), r: "{Y}" },
    ] },
  u2: { id: "u2", via: "dossier", title: "Ten to four", who: "Kessler's bottom drawer",
    text: "The grey folder is thin: your report, a post-mortem, a list of names. Kessler's meeting ends at four. It is ten to. Somewhere in the building a typewriter stops, and starts again.",
    choices: [
      { t: "Type out a copy", d: "Twenty minutes' work. Ten left.", e: { c: 3, d: 8 }, flag: "folderCopy", fx: S => { tw(S).copy = true; }, r: "You type it out in nine minutes, with two mistakes you leave in. At home, the copy goes behind the boiler." },
      { t: "Put it all back", d: "Exactly as it was.", e: { g: 1 }, r: "The lock that hasn't worked since 1971 doesn't work today either. Kessler comes back at four, smelling of Party meeting." },
      { t: "Ask Kessler about it", d: "He'll know you looked.", e: { g: -2, d: 4 }, flag: "folderAsk", r: "‘You opened my drawer.’ Kessler pours two Nordhäuser. ‘Good. Now we both know what's in it. That's how families work, Genosse.’" },
    ] },
  spandau: { id: "spandau", via: "gezin", title: "A parcel for Spandau", who: "Kollwitzplatz, Sunday, eleven",
    text: "Kessler's parcel is the size of a shoebox, wrapped in Neues Deutschland. ‘She'll be on the bench. Don't speak to her.’ She is: grey hair, a camel coat, a West Berlin day visa folded in her glove. She looks like him, round the eyes.",
    choices: [
      { t: "Leave it on the bench", d: "And walk on.", e: { c: 2 }, flag: "kesslerParcel", r: "Behind you a clasp opens and shuts. On Monday Kessler calls you by your first name, once, by mistake, and then not again." },
      { t: "Look inside first", d: "It's your district.", e: { d: 2 }, flag: "kesslerParcel", r: "Under the newspaper: a photograph of two children on a beach, 1938, and a jar of Spreewald gherkins. You wrap it up again, badly." },
      { t: "Report the contact", d: "West contact. Rules are rules.", e: { g: 6, c: -8 }, flag: "kesslerReported76", r: "She is turned back at Friedrichstraße the next month, no reason given. Kessler never asks you for anything again." },
    ] },
  vol2: { id: "vol2", via: "gezin", title: "Operation Banana", who: "Frau Grabowski, 78, and Herr Mundt, 80",
    text: "Same bench, fourteen years later, a new dachshund called Lotte II. ‘Forty-eight boxes of bananas delivered on Tuesday,’ says Mundt. ‘Twelve on the shelf. We counted from the bus shelter.’ Frau Grabowski: ‘This is your Republic, Genosse. Find the other thirty-six.’",
    choices: [
      { t: "‘I'll look into it.’", d: "You will, too.", e: { xp: 3 }, r: "Mundt starts his stopwatch, for luck. Lotte II barks at a man carrying a long paper bag. The bag is full of leeks." },
      { t: "‘Bananas aren't my department.’", d: "Everything is your department.", e: { c: 1 }, fx: (S, A) => A.qEnd("vol2"), r: "‘Everything is your department,’ says Frau Grabowski. ‘That's what you told us in 1962.’ She is right. You did." },
    ] },
  vol2b: { id: "vol2b", via: "gezin", title: "The queue", who: "The Kaufhalle, Tuesday",
    text: "Forty people, one door. The woman in front of you says Tuesday, six o'clock, the back door, a Wartburg with a tarpaulin. The man behind says the Wartburg belongs to someone ‘high up’. Nobody says how high.",
    choices: [{ t: "Go round the back", d: "The storeroom door is ajar.", e: {}, r: "The back door has a padlock that is only for show. In this district, most of them are." }] },
  vol2c: { id: "vol2c", via: "dossier", title: "Thirty-six boxes", who: "The Kaufhalle storeroom",
    text: "The manager's list, in biro: ‘Bückware, Tuesday. SED district office 12. Poliklinik 6. Sports club 6. Kreisdienststelle MfS 12.’ Your own office. Kessler's secretary collects them on Wednesdays. You've eaten some.",
    choices: [
      { t: "Close the ring", d: "Including your own office.", e: { g: -4, c: 4 }, flag: "bananaClosed", r: "All forty-eight boxes go on the shelf. The queue reaches the tram stop. Kessler's secretary doesn't speak to you until Christmas." },
      { t: "Take your twelve", d: "And say nothing.", e: { g: 2, c: -3 }, r: "You carry a box back to the office yourself. Kessler takes two and looks at you as if you had finally understood something." },
      { t: "Tell them it's the weather", d: "Bad harvest. In Ecuador.", e: { c: -1 }, flag: "bananaWeather", r: "‘Ecuador,’ says Mundt, and writes it down. Frau Grabowski says nothing. She has seen the Wartburg too." },
    ] },
  u3list: { id: "u3list", via: "dossier", title: "The list", who: "IM copy, VEB Bergmann-Borsig",
    text: "The IM's copy is the fourth carbon on onion-skin, barely legible: the writers' letter, then a column of new names from the turbine shop. The fourth from the bottom is in a draughtsman's neat capitals. It is your surname.",
    choices: [
      { t: "Pass it on, complete", d: "Every name. His too.", e: { g: 5, c: -6, fam: -3 }, flag: "thomasListed", fx: (S, A) => { A.log("thomas", "Signed for Biermann; named in an IM report (1976)"); A.pages("thomas", 6); }, r: "The list goes up with twenty-six names. Kessler counts them twice and stops at the fourth from the bottom. He says nothing." },
      { t: "Retype it without him", d: "Twenty-five names. One gap.", e: { c: 4, d: 10 }, flag: "thomasCovered", r: "Twenty-five names on your own machine. Your ribbon is fresher than the IM's. Anyone who held both copies would see it." },
      { t: "Talk to him first", d: "Tonight. The list in your pocket.", e: { fam: 2 }, flag: "thomasAsk", r: "The copy goes into your inside pocket. It weighs nothing. You feel it all the way to Lychener Straße." },
    ] },
  u3thomas: { id: "u3thomas", via: "gezin", person: "thomas", title: "A tenth of a millimetre", who: "Thomas, your brother, 39",
    dyn: S => ({ N: kidN(S) }),
    text: "Thomas, at the kitchen table, drawing a turbine blade to a tenth of a millimetre. ‘{N} came to see me. Herta Schulz gave out my name. I said: ask my brother, he writes everything down.’ He doesn't look up. ‘And no. My name stays on.’",
    choices: [
      { t: "‘Take your name off’", d: "Or I can't help you.", e: { fam: -4, g: 2 }, r: "‘You've never helped me, Herr Oberleutnant. You've managed me.’ He goes back to his tenth of a millimetre." },
      { t: "‘Keep the child out’", d: "And I'll keep your name out.", e: { c: -3, d: 6 }, flag: "thomasDeal", r: "‘A trade,’ says Thomas, and shakes your hand. He has never shaken your hand before. It is not a compliment." },
      { t: "Tell him about the folder", d: "What is in Kessler's drawer.", e: { fam: 5, c: 4, d: 10 }, flag: "thomasTruth", r: "He listens without drawing. When you have finished he sharpens his pencil, very slowly, to a point that would go through the paper." },
    ] },
  u4: { id: "u4", via: "dossier", person: "thomas", title: "OPK „Turbine“", who: "Major Kessler",
    dyn: S => ({ text: (S.flags.thomasCovered ? "‘Your list had a gap,’ Kessler says. ‘The IM's copy didn't.’ " : "") + "He puts a new folder on your desk: OPK „Turbine“. ‘Your brother signed for a man who sings in Cologne. A Maßnahmeplan by Christmas, {R}. Or tell me why you can't.’" }),
    text: "",
    choices: [
      { t: "Write the plan", d: "Transfer. No travel. No promotion.", e: { g: 8, c: -10, fam: -8 }, flag: "thomasPlan", fx: (S, A) => A.log("thomas", "OPK „Turbine“: moved from the drawing office to the test bay (1977)"), r: "In January Thomas moves from the drawing office to the test bay. He is better at it than anyone. Nobody is allowed to say so." },
      { t: "Write one that fails", d: "Measures nobody can carry out.", e: { c: 4, d: 12 }, flag: "thomasSoft", r: "Your plan needs three IMs who don't exist and a works director who is on holiday. Kessler reads it slowly. ‘Christmas,’ he says. ‘I'll give you that.’" },
      { t: "‘He's my brother.’", d: "Hand the folder to someone else.", e: { g: -4, c: 2 }, flag: "thomasRecuse", fx: (S, A) => A.log("thomas", "OPK „Turbine“, handled by another officer (1977)"), r: "Kessler gives the folder to a younger man. His plan is twice as long as yours would have been, and half as clever." },
      { t: "Tell him to leave", d: "An exit application, before it starts.", e: { fam: 3, d: 16 }, flag: "thomasLeave", r: "‘You leave,’ says Thomas. ‘I live here.’ He tears the form in half and gives you one half, as a receipt." },
    ] },
  u4gerd: { id: "u4gerd", via: "gezin", title: "The doorbell", who: "Gerd Mahlow, 38, electrician",
    dyn: S => isK(S, "gerd")
      ? { text: "Gerd Mahlow on your landing with a toolbag, smelling of solder. ‘The Wohnungsverwaltung sent me to check your wiring.’ He presses your bell. It rings. ‘Same fuse as ever, you,’ he says. ‘Some things don't change.’", X: "He works for an hour in the hall cupboard and leaves without a bill. Herta says nobody in the house asked for an electrician.", C: "December 1976: Gerd came to check your wiring. ‘The Wohnungsverwaltung sent me.’ Nobody in the house had asked." }
      : { text: "Gerd Mahlow on your landing with a toolbag, smelling of solder. ‘The lift next door again. Thought I'd say hello.’ He presses your bell. It rings. ‘Same fuse as ever, you,’ he says. ‘Some things don't change.’", X: "He drinks a beer in the kitchen, mends the lamp Katrin has complained about for a year, and leaves without a bill.", C: "December 1976: Gerd dropped by while fixing the lift next door." },
    text: "",
    choices: [
      { t: "Let him in", d: "He knows wiring.", e: { fam: 1 }, fx: (S, A, ctx) => clue(S, "gerd2", "gerd", ctx.C), r: "{X}" },
      { t: "‘Another time, Gerd.’", d: "Keep the door half shut.", e: {}, fx: (S, A, ctx) => clue(S, "gerd2", "gerd", ctx.C), r: "‘Another time,’ he agrees. ‘I had a mark on that.’" },
    ] },
  u5: { id: "u5", via: "gezin", title: "The bench", who: "Kollwitzplatz, Saturday",
    dyn: S => { const k = kidOf(S); return { N: KID[k].N, text: `{N} is on the bench by the sandpit with two cups of Kaffee-Mix from the kiosk. ‘It tastes of peas,’ {N} says, and hands you one. Then: ‘${{ monika: "I've been in the Registry a year. I can read a filing number. Whose rifle was it?", peterE: "Your brother says there was a man at the window opposite. Were you the man?", peterW: "Your brother says there was a man at the window opposite. Were you the man?", sabine: "The others got their detail from the newspaper. Mine has to be true. Were you there?" }[k]}’` }; },
    text: "",
    choices: [
      { t: "Tell the truth", d: "All of it. Whatever it costs.", e: { c: 8, d: 12 }, flag: "childTruth", fx: S => { tw(S).told = "truth"; }, r: "You tell it in the order it happened. {N} doesn't cry, or write anything down. At the end: ‘Thank you.’ It is worse than anything else {N} could have said." },
      { t: "Give another name", d: "Kessler's. Or a dead man's.", e: { c: -6, g: 2 }, flag: "childBlame", fx: S => { tw(S).told = "blame"; }, r: "{N} believes you. That is the worst of it: how easily. The cup of Kaffee-Mix goes cold on the bench between you." },
      { t: "Say nothing", d: "Drink the Kaffee-Mix.", e: { d: 2 }, flag: "childSilent", fx: S => { tw(S).told = "none"; }, r: "‘Then I'll keep asking,’ {N} says, and leaves the cup on the bench, full." },
    ] },
  brandt: { id: "brandt", via: "gezin", person: "brandt", title: "Brandt's flat", who: "Dieter Brandt, mechanic",
    text: "Dieter Brandt, on the stairs with a bucket of plaster. ‘I pay the rent. They take it. Every month since 1975. In any other country that's a contract.’ He puts the bucket down. ‘In this one it's a crime with receipts.’",
    choices: [
      { t: "Evict him", d: "The KWV wants its flat back.", e: { g: 3, c: -2 }, r: "The KWV gives the flat to a family off the list. They find it tiled, painted and plumbed, and send Brandt a bottle of Rotkäppchen, anonymously." },
      { t: "Legalise it", d: "One form. Your signature.", e: { c: 2, g: -1 }, flag: "brandtFlat", r: "The KWV is delighted: a tenant who pays. A week later it sends Brandt a bill for the tiles it didn't lay." },
      { t: "Fine him", d: "Schwarzwohnen. A hundred marks.", e: { g: 2 }, r: "He pays the fine in coins. Then he pays the August rent, also in coins, to the KWV, which takes it." },
    ] },
  vol3: { id: "vol3", via: "gezin", title: "Payment in kind", who: "Frau Grabowski and Herr Mundt",
    text: "The note is on the back of a Kaffee-Mix label: ‘Reports suspended. Fifteen years of observation, unpaid. We are not asking for money. We are pensioners, not mercenaries. One packet of real coffee, under the bench, Sunday. Then we resume.’",
    choices: [
      { t: "Pay them", d: "Jacobs, from a confiscated Westpaket.", e: { fam: -1 }, fx: S => { tw(S).volPaid = true; }, r: "Abteilung M keeps a shelf of confiscated parcels. Nobody counts that shelf. Everybody uses it. Now so do you." },
      { t: "Refuse", d: "The Republic doesn't pay in coffee.", e: { c: 1 }, fx: (S, A) => { tw(S).volPaid = false; A.qEnd("vol3"); }, r: "On Monday the bench has a new sign, painted by hand: ‘Closed for coffee.’ Lotte II sits under it." },
    ] },
  vol3b: { id: "vol3b", via: "gezin", title: "Under the bench", who: "Kollwitzplatz, Sunday",
    text: "You sit, put the packet under the bench, and read Neues Deutschland for five minutes, as instructed. Lotte II comes, sniffs the packet, and carries it away in her mouth across the square, like a retriever.",
    choices: [{ t: "Wait for the report", d: "It comes Monday.", e: { xp: 4 }, r: "Monday: ‘Reports resumed. Coffee satisfactory. A man on the second floor of number 40 receives too many parcels.’ They are very good, these two." }] },
  // u6: het kind op Republiktag, per variant
  u6peterE: { id: "u6peterE", via: "dossier", title: "Keibelstraße", who: "List of persons detained, 7.10.77",
    text: "On the list from Keibelstraße, between two apprentices: Peter Brenner, sixteen, ‘chanted hostile slogans’. In the photograph he has a split lip and is looking straight at the camera, as if he knows who will read it.",
    choices: [
      { t: "Get him released", d: "One phone call. Your name on it.", e: { c: 4, d: 8 }, fx: S => { tw(S).kidEnd = "freed"; }, r: "He is out by morning. At the door he asks the duty officer who rang. The duty officer has a son, and tells him." },
      { t: "Let the court decide", d: "§215. Like the others.", e: { g: 4, c: -6 }, fx: S => { tw(S).kidEnd = "court"; }, r: "Eight months, suspended. It goes into his school record, where it will stay for as long as there is a Republic." },
      { t: "Recruit him", d: "IM, or the cell.", e: { g: 6, c: -12 }, fx: S => { tw(S).kidEnd = "im"; S.stats.recruits++; }, r: "He signs, and chooses his own code name: „Kalinke“. Nobody at Keibelstraße understands why you go pale." },
    ] },
  u6peterW: { id: "u6peterW", via: "dossier", title: "Friedrichstraße", who: "Passkontrolleinheit, Friedrichstraße",
    text: "Peter Brenner, sixteen, West Berlin, has come over five times since the spring. Each time he walks to the sign that says Grenzgebiet and stands there. The Passkontrolle asks whether he should be refused entry from now on.",
    choices: [
      { t: "Refuse him entry", d: "No reason given. None needed.", e: { g: 3, c: -4 }, fx: S => { tw(S).kidEnd = "ban"; }, r: "He tries twice more and is turned back at the barrier. Then he stops coming. The chrysanthemums keep coming, by post, to number 9, which has no letterbox." },
      { t: "Let him come", d: "He only looks.", e: { c: 4, d: 6 }, fx: S => { tw(S).kidEnd = "free"; }, r: "He keeps coming. On the sixth visit he leaves the flowers at the sign. A Grenzer picks them up, looks round, and puts them in a bucket of water." },
      { t: "Have him approached", d: "A friendly man, a coffee.", e: { g: 6, c: -10 }, fx: S => { tw(S).kidEnd = "im"; }, r: "A friendly man at Friedrichstraße offers him coffee and a shorter queue. He takes the coffee. He is sixteen." },
    ] },
  u6monika: { id: "u6monika", via: "dossier", title: "The duty roster", who: "Monika Wendt, typist",
    text: "Monika Wendt has typed the Alexanderplatz lists all night. At seven she brings you a copy, and with it, by mistake that isn't, the duty roster for September 1962. One name is underlined twice. ‘I'm a good typist,’ she says. ‘I read what I type.’",
    choices: [
      { t: "Have her transferred", d: "Konsum headquarters. Invoices.", e: { g: 4, c: -6 }, fx: S => { tw(S).kidEnd = "moved"; }, r: "She is moved to the Konsum headquarters in Lichtenberg, typing invoices. Her New Year card does not arrive." },
      { t: "Let her read the file", d: "One hour. Your desk.", e: { c: 6, d: 14 }, fx: S => { tw(S).kidEnd = "read"; }, r: "She reads it at your desk while you smoke at the window. Then she squares the edges and says ‘Thank you, Genosse,’ as if for a form." },
      { t: "Make her an IM", d: "She's already in the building.", e: { g: 6, c: -10 }, fx: S => { tw(S).kidEnd = "im"; S.stats.recruits++; }, r: "She signs as IM „Stenotypistin“. Her reports are flawless. Most of them are about you." },
    ] },
  u6sabine: { id: "u6sabine", via: "dossier", title: "The prize", who: "Pioneer group ‘Achim Lenz’",
    text: "On Republic Day her FDJ group marched through the district. Sabine Lenz, fourteen, in a blue shirt now, carried her father's photograph. Her essay won. The prize is a visit to the Kreisdienststelle, to meet the comrade who was there.",
    choices: [
      { t: "Give her one true line", d: "Not all of it. One line.", e: { c: 6, d: 10 }, fx: S => { tw(S).kidEnd = "line"; }, r: "‘He had asked for leave that weekend,’ you say. She writes it down. It is the only true sentence in the whole competition." },
      { t: "Give her the pin", d: "The official story, with a photograph.", e: { g: 4, c: -4 }, fx: S => { tw(S).kidEnd = "pin"; }, r: "A pin, and a photograph of the two of you in the district supplement of the paper. She keeps the cutting for thirteen years." },
      { t: "Be unavailable", d: "‘The comrade is in a meeting.’", e: { g: -1 }, fx: S => { tw(S).kidEnd = "none"; }, r: "She waits in the corridor for forty minutes in her blue shirt, then goes home with the certificate rolled up very tight." },
    ] },
  u6box: { id: "u6box", via: "dossier", title: "Abteilung XII", who: "Major Kessler",
    text: "Kessler is packing the grey folder into an archive box. ‘Fifteen years is enough for a drawer. Abteilung XII can have it.’ In the corridor a young man waiting for an interview holds the door for you, and reads the label upside down.",
    choices: [
      { t: "Carry it out yourself", d: "It's your report.", e: {}, fx: S => { tw(S).archived = true; }, r: "The box goes to the archive with a number and no name. The young man's name, you learn an hour later, is Rüdiger Fuchs." },
      { t: "Keep one page back", d: "Your report. Nobody counts pages.", e: { c: 2, d: 8 }, flag: "report62Kept", fx: S => { tw(S).archived = true; tw(S).keptPage = true; }, r: "One page less. You feel it in your coat like a second wallet. The young man by the door, you learn later, is called Fuchs." },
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
  // Q2: Kesslers onderste la (U2). find mag een functie van S zijn.
  folder: { title: "Kessler's bottom drawer", kicker: "Kreisdienststelle · Kessler's office", need: 3, where: "your memory", intro: "The lock hasn't worked since 1971. Inside: a grey folder with no name, a bottle, a key, a pad of Skat scores. Tap what you want to look at.",
    spots: [
      { k: "report", t: "Your report of 1962", find: S => ({ true: "‘The undersigned was present from 22.40 and…’ Your own words, fourteen years old. Kessler has underlined ‘present’.", edited: "‘Acting on information received, the undersigned…’ In the margin, in green ink: ‘Received from whom?’", false: "‘Agents of the West attempted a provocation…’ In the margin, in green ink, one word: ‘Good.’" })[(S.tunnel || {}).report62] || "Your report isn't here. In its place, a carbon of one you never wrote, with your signature." },
      { k: "pm", t: "The post-mortem", find: S => ({ "Horst Wendt": "Post-mortem, H. Wendt: one projectile, 7.62 mm, from a weapon of his own team. The Fluchthelfer carried none. Under ‘cause’, someone has typed: ‘enemy action’.",
        "Ilse Brenner": (S.tunnel || {}).path === "A" ? "Post-mortem, I. Brenner: three projectiles, 7.62 mm, from the team's own rifles. Clipped to it, the death certificate issued later: ‘accident’." : "Post-mortem, I. Brenner: shot by the border patrol in the courtyard of number 9. Clipped to it, the death certificate issued later: ‘accident’.",
        "Achim Lenz": "Post-mortem, A. Lenz: one projectile, 7.62 mm, from a border unit's weapon. The Fluchthelfer carried a pistol. A note, unsigned: ‘Not for the family.’",
        "Bernd Kalinke": (S.tunnel || {}).path === "B" ? "A cutting from the Western press: B. Kalinke, shot in the back. Under it, an order of the day: Uffz. Lenz is commended, and given a wristwatch." : "West Berlin police report, copied: B. Kalinke drowned in the shaft when the groundwater rose. In green ink: ‘Tip-off? From whom?’" })[(S.tunnel || {}).dead] || "A post-mortem with the name blacked out." },
      { k: "list", t: "The list of officers present", find: S => ({ A: `Officers present, September 1962. Your name is first. Beside it, in green ink: ‘telephoned ${(S.tunnel || {}).at || "00.40"}’. Kessler wrote it down to the minute.`, B: "Officers present, September 1962. Your name, with a tick: ‘observation, nothing to report’. Kessler has written a second tick beside it. Or a question mark.", C: "Officers present, September 1962. Your name, with a question mark in green ink. Then a second one, smaller, added later." })[(S.tunnel || {}).path] || "A list of names. Yours is on it." },
      { k: "key", t: "The key", find: S => S.own && S.own.keeper === "kessler" ? "A small key on a ring, with a Dymo strip. The strip says your name. It fits no drawer you know of." : "A small key on a ring, with a Dymo strip: ‘Skat’. It fits the cupboard with the cards and the Nordhäuser.", clue: ["kessler2", "kessler"] },
      { k: "bottle", t: "The bottle", nil: "Nordhäuser Doppelkorn, half full. There is a pencil line on the label at the level it was on Monday." },
      { k: "skat", t: "The Skat scores", nil: "Kessler against two colleagues, since 1969. He is winning. He has been winning since 1969." },
    ] },
  store: { title: "The storeroom", kicker: "Kaufhalle · behind the swing door", need: 2, where: "your notebook", intro: "Crates, a smell of cardboard and overripe fruit, a calendar from the Konsum with a cosmonaut on it. Tap what you want to look at.",
    spots: [
      { k: "crates", t: "The banana crates", find: "Thirty-six boxes, stacked behind the empties, each one chalked with a letter: P, K, S, M. Not a delivery code. Initials of a kind." },
      { k: "ledger", t: "The manager's ledger", find: "Delivered: 48. Sold: 12. Under ‘remainder’, a list in biro, which you take with you. Nobody will look for it. Nobody ever writes this kind of thing down. Somebody did." },
      { k: "calendar", t: "The cosmonaut calendar", nil: "Gagarin, still smiling, 1976. Tuesdays are circled in red. So are Fridays. The manager has a busy life." },
      { k: "mop", t: "The mop bucket", nil: "A mop, a bucket, and a bottle of Wofasept. The cleanest thing in the building." },
    ] },
  brandt: { title: "Flat 4, Lychener Straße 40", kicker: "Lychener Straße 40 · second floor", need: 2, where: "your notebook", intro: "The KWV seal is gone from the door. Somebody has oiled the hinges. Tap what you want to look at.",
    spots: [
      { k: "door", t: "The door", find: "A new lock, well fitted. The KWV seal has been taken off with care and hung on a nail inside, like a diploma." },
      { k: "kitchen", t: "The kitchen", find: "Fresh tiles, laid straight, which in this building counts as a provocation. A Westpaket coffee tin full of grout." },
      { k: "post", t: "The letters on the mat", find: "Postal receipts, one a month since 1975: rent for flat 4, paid to the KWV in the name of D. Brandt. The KWV has cashed every one." },
      { k: "bath", t: "The bathtub", nil: "A bathtub, plumbed in, with a rubber duck on the edge. The duck is from the Intershop." },
    ] },
};

// ---------- afluisteren: generiek (T3: Hufeisen, Q2: de rij voor de Kaufhalle) ----------
export const LISTEN = {
  hufeisen: { kicker: "Zum Hufeisen · Thursday", title: "Behind the partition", intro: "Three voices behind the partition. Tap what matters.",
    lines: [{ t: "‘A coal sack takes forty kilos of sand, if you don't mind your back.’", hit: true }, { t: "‘The 1910 sewer runs under the strip. Dry since the war.’", hit: true }, { t: "Someone laughs at his own sums.", hit: true }, { t: "‘Groundwater at four metres. We stay above it.’", hit: true },
      { t: "‘Another round?’" }, { t: "‘Who's paying?’" }, { t: "‘Union beat Dynamo, you'll see.’" }, { t: "‘My landlady counts the coal.’" }] },
  banana: { kicker: "The Kaufhalle · Tuesday", title: "In the queue", intro: "Forty people, one door. Tap what matters.",
    lines: [{ t: "‘Tuesday, six o'clock, the back door. Every week.’", hit: true }, { t: "‘A Wartburg with a tarpaulin. Not a delivery van.’", hit: true }, { t: "‘Belongs to someone high up, my sister says.’", hit: true }, { t: "‘They chalk letters on the boxes.’", hit: true },
      { t: "‘Is this the queue for bananas or for tights?’" }, { t: "‘Both, if we're lucky.’" }, { t: "‘My grandson is in the Pioneers now.’" }, { t: "‘Dynamo again, of course.’" }] },
};

// ---------- volgen (schaduwen): wie volgt, wordt soms zelf gezien ----------
// elke etappe: tekst; keuzes: afstand houden (kans kwijt), dichterbij (kans gezien), etalage (wacht)
export const SHADOW = {
  postman: { kicker: "Kollwitzplatz · Monday, nine", title: "Following the followers",
    intro: "The postman. Behind him, Frau Grabowski in a veil. Behind her, Mundt with his stopwatch. Behind them, Lotte. Behind all of them, you.",
    legs: ["The postman turns into Knaackstraße. Frau Grabowski stops at a lamp post and reads it.", "A letterbox on Wörther Straße. Mundt clicks his stopwatch, loudly.", "The postman goes into the HO shop. The volunteers sit on the bench opposite and open a newspaper, upside down.", "Lotte has seen a cat. Everything is now about the cat."],
    win: "The postman finishes his round without noticing anyone. Frau Grabowski spots you on the last corner and waves. Discreetly, she thinks.",
    seen: "On the third corner the postman turns round, looks past the volunteers and straight at you. ‘Morning, Genosse,’ he says. ‘Nice day for it.’",
    lost: "Lotte goes one way, the volunteers the other, the postman a third. You stand on Wörther Straße holding nobody's lead." },
  kid: { kicker: "Kollwitzplatz · afternoon", title: "Following",
    dyn: S => ({ N: KID[kidOf(S)].N }),
    intro: "{N}, across the square, by the sandpit. Not looking round. People who don't look round have either nothing to hide or a lot to learn.",
    legs: ["{N} goes up Knaackstraße, past the water tower, without hurrying.", "A stop outside the old house of the caretaker Herta Schulz. A knock. Ten minutes. Out again, with a scrap of paper.", "Along Dimitroffstraße under the elevated railway. {N} stops at a shop window and looks at the reflection. At you?", "Lychener Straße. {N} counts the house numbers under the breath."],
    win: "{N} rings at Lychener Straße 40, second floor. You know the name by the bell. It is your brother's.",
    seen: "Under the elevated railway {N} turns and looks straight at you. Then walks on, faster, to Lychener Straße 40, and rings your brother's bell.",
    lost: "You lose {N} under the elevated railway. An hour later Herta tells you: she gave out an address. Lychener Straße 40. Your brother's." },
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
