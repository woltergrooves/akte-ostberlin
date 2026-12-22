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
// `opt` = blokkeert het einde van de beurt niet. Vorgang-veld `once` (F3): aan één maand/datum gebonden, loopt niet door. `auto` = start meteen na de vorige stap.

import { FORMS_E, LISTEN_E, QEV_E, QUESTS_E, SEARCH_E } from "./echt.js";   // W3
import { QEV_K, QUESTS_K } from "./kuriosa.js";   // Verschlusssachen
import { FORMS4, LISTEN4, OPSDEF4, SEARCH4 } from "./acties.js";   // V4: elke hoofdmissie een handeling
// plekken op het raster (x = (i+0.5)·9,5; z = (j+0.5)·9,5; Muur op z ≈ 32)
export const PLACES = {
  bernauer: { x: -23.75, z: 26.2, label: "Bernauer Straße" },
  lamp: { x: -24.6, z: 6.4, label: "Under the street lamp" },
  home: { x: -28.5, z: 3.4, label: "Kollwitz 12" },
  hof12: { x: -29.6, z: 1.6, label: "Courtyard, Kollwitz 12" },   // spoor B · X5: Pohls verjaardag
  hufeisen: { x: -19, z: -6.1, label: "Zum Hufeisen" },
  nr9: { x: -33.25, z: 26.2, label: "Number 9" },
  flat3: { x: -33.25, z: 21.6, label: "Flat 3, opposite number 9" },
  // Q2
  mfs: { x: 38, z: 3.4, label: "The office" },
  school: { x: 9.5, z: 12.9, label: "The school" },
  kplatz: { x: -19, z: 2.6, label: "Kollwitzplatz, the bench" },
  strip: { x: 12.5, z: 27.6, label: "The Hinterlandmauer, by the ball" },
  lychener: { x: -28.5, z: -15.6, label: "Lychener Straße 40" },
  konsum: { x: 9.5, z: -6.1, label: "The shop" },
  // Q3
  wohnheim: { x: 19, z: -15.6, label: "Wohnheim, Dimitroffstraße" },
  // spoor A · Zwei Wahrheiten
  cafe: { x: -19, z: -6.1, label: "Café Mosaik" },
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
// Q3: het kind in 1983 (volwassen), plek en naamkaartje
const KID3 = {
  monika: { at: "kplatz", fig: "fig_burgeres", who: "Monika Wendt, 29" },
  peterE: { at: "kplatz", fig: "fig_burger", who: "Peter Brenner, 22" },
  peterW: { at: "bernauer", fig: "fig_burger", who: "Peter Brenner, 22, from West Berlin" },
  sabine: { at: "kplatz", fig: "fig_burgeres", who: "Sabine Lenz, 20" },
};
const kid3 = S => KID3[kidOf(S)];

// ---------- de Vorgänge ----------
export const QUESTS = [
  { id: "t1", kind: "main", line: "Akte Tunnel", from: "1961-aug", on: "1961-08-13", part: "morning", title: "The mood of the population",
    dienst: "13.8.61. Report on the mood of the population, daily. Names of students first. (Telex, Normannenstraße)",
    steps: [
      { k: "story", ev: "telex61", phone: true, txt: "The telephone is ringing. Pick it up.", help: "Tap the ringing telephone on your desk. Anything with a label in the office can be tapped." },
      { k: "photo", at: "bernauer", find: "crowd61", time: 0, r: 4.5, txt: "Go to Bernauer Straße. There is one picture left in the office camera.", help: "Tap this strip and an arrow shows the way. Thumb on the left half of the screen to walk, drag on the right half to look around." },
      { k: "talk", at: "bernauer", fig: "fig_burger", who: "Somebody you know", ev: "t1", tap: true, auto: true, txt: "You know somebody in this crowd. Tap him.", help: "People with a name above their head can be tapped. Get close and tap the name." },
      { k: "card", at: "home", ev: "t1pohl", txt: "Go home to Kollwitzstraße 12.", help: "Your stairwell. Neighbours talk on the landing, and some of them listen." },
      { k: "card", office: true, ev: "t1rep", txt: "Back at the office: type your report on the mood.", help: "Tap the typewriter. Reports are how Berlin sees you. What you write counts." },
    ] },
  { id: "t1b", kind: "main", line: "Akte Tunnel", from: "1961-aug", on: "1961-08-16", part: "morning", title: "Before lunch",
    dienst: "Kessler has read your report and wants it shorter. Decide beforehand who stays in it.",
    steps: [
      { k: "form", office: true, find: "mood61", time: 0, hk: "form", txt: "Berlin wants a cover sheet with your report. Go to the office and fill it in (typewriter)." },
      { k: "card", office: true, ev: "t1b", txt: "Kessler has your report on his desk. Go to the office.", help: "Conversations: tap to finish a line, tap again for the next. Some answers only appear if you wait." },
    ] },
  { id: "t2", kind: "main", line: "Akte Tunnel", from: "1961-sep", on: "1961-09-15", part: "night", title: "Your brother at midnight",
    dienst: "Private. Thomas is at the door at midnight, with a rucksack. Find out where he is going before anybody else does.",
    steps: [
      { k: "story", ev: "thomas61", txt: "Somebody is knocking at your door." },
      { k: "search", at: "home", find: "rucksack61", time: 0, auto: true, txt: "He has gone. Look round the kitchen before you put out the light." },
      { k: "talk", at: "lamp", fig: "fig_arbeider", who: "A man under the lamp", ev: "t2gerd", opt: true, txt: "A man is smoking under the street lamp outside. Go down." },
    ] },
  { id: "t2b", kind: "main", line: "Akte Tunnel", from: "1961-sep", on: "1961-09-24", part: "day", title: "Moving day",
    dienst: "24.9.61. Clearance of the houses on Bernauer Straße. One form per household: ‘political attitude’.",
    steps: [
      { k: "search", at: "bernauer", find: "riedel61", time: 0, txt: "Go to Bernauer Straße, third floor. Look at the flat before you fill in the form." },
      { k: "talk", at: "bernauer", fig: "fig_vrouw", who: "Frau Riedel", ev: "t2b", txt: "Go to Bernauer Straße. Frau Riedel is next on your list.", auto: true },
    ] },
  { id: "t3", kind: "main", line: "Akte Tunnel", from: "1961-okt", on: "1961-10-12", part: "evening", title: "The back room",
    dienst: "GI report: students meet Thursdays in the back room of the Hufeisen. Subject: soil. Establish who and why.",
    tease: "A GI report for the morning: students, a back room, Thursdays. Your brother is never at home on Thursdays.",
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
  { id: "t3b", kind: "main", line: "Akte Tunnel", from: "1961-okt", on: "1961-10-27", part: "evening", title: "The typing pool",
    dienst: "Private. Katrin, after work. She doesn't know yet that you asked the Ministry whether you may marry her.",
    steps: [
      { k: "listen", at: "konsum", find: "pool61", time: 0, self: 1, txt: "Go to the café by the shop. Katrin will be ten minutes late." },
      { k: "talk", at: "konsum", fig: "fig_vrouw", who: "Katrin", ev: "t3b", txt: "Katrin is waiting at the café by the shop. Go and meet her.", auto: true },
    ] },
  { id: "t4", kind: "main", line: "Akte Tunnel", from: "1962-jan", on: "1962-01-29", part: "day", title: "Eighteen months for Gerd",
    dienst: "Conscription law, 24.1.62. Check the young men of your district for reliability before the first call-ups.",
    steps: [
      { k: "form", office: true, find: "muster62", time: 0, hk: "form", txt: "The recruiting office wants a list of the young men in your street (typewriter, office)." },
      { k: "card", at: "home", ev: "t4", txt: S => S.flags.thomasRep61 ? "Go home. Somebody is waiting at your door." : "Go home. Somebody is waiting in your kitchen." },
    ] },
  { id: "t4b", kind: "main", line: "Akte Tunnel", from: "1962-jan", on: "1962-02-03", part: "day", title: "The witness",
    dienst: "Private. Saturday 3 February 1962. Standesamt Prenzlauer Berg, eleven o'clock. Your wedding.",
    steps: [
      { k: "form", find: "standesamt62", go: "Go to the Standesamt", time: 0, txt: "Go to the Standesamt, Prenzlauer Berg. The registrar is waiting for a form." },
      { k: "card", ev: "t4b", go: "Go to the Standesamt", txt: "Go to the Standesamt, Prenzlauer Berg. They are expecting you.", auto: true },
    ] },
  { id: "pohl", kind: "side", line: "Neighbours", from: "1962-jan", title: "Muckefuck",
    dienst: "Private. Herr Pohl has asked you in for coffee. Such as it is.",
    steps: [
      { k: "card", at: "home", ev: "pohlKitchen", opt: true, txt: "Knock on Herr Pohl's door, Kollwitzstraße 12." },
    ] },
  { id: "t5", kind: "main", line: "Akte Tunnel", from: "1962-aug", on: "1962-08-20", part: "day", title: "The padlock",
    dienst: S => `Nr. 9: new padlock on the coal cellar. Caretaker has no key. Inspect. (Source: ${S.flags.hertaIM61 ? "GI „Schlüssel“" : "an anonymous letter"})`,
    steps: [
      { k: "story", ev: "fechter", txt: "Kessler is on the phone about Zimmerstraße." },
      { k: "talk", at: "nr9", fig: "fig_burgeres", who: "Herta Schulz, caretaker", ev: "t5pad", txt: "Go to number 9, by the strip. The caretaker is waiting in the cellar passage." },
      { k: "search", at: "nr9", find: "cellar", txt: "Search the coal cellar of number 9." },
    ] },
  { id: "t5b", kind: "main", line: "Akte Tunnel", from: "1962-aug", on: "1962-08-23", part: "evening", title: "The patrol times",
    dienst: "Private. Thomas is coming round this evening. Decide how much you know about number 9 before he asks.",
    steps: [
      { k: "form", office: true, find: "patrol62", time: 0, hk: "form", txt: "Kessler has sent for the patrol log of the strip behind number 9. Go through it (typewriter, office)." },
      { k: "card", at: "home", ev: "t5", txt: "Go home. You have a visitor." },
    ] },
  // spoor B · X5 (19 dec): drie nieuwe hoofdmomenten met eigen bogen (X5-OPZET.md, talksX5.js)
  { id: "x5k", kind: "main", line: "Akte Tunnel", from: "1961-okt", on: "1961-10-28", part: "morning", title: "The tanks",
    dienst: "Kessler: ‘Saturday, eight o'clock. Bring your coat and your pass. We are going to look at something.’",
    steps: [
      { k: "form", office: true, find: "tanks61", time: 0, hk: "form", txt: "Kessler wants the situation at Friedrichstraße on one sheet. Go to the office (typewriter)." },
      { k: "card", office: true, ev: "x5k", txt: "Kessler is waiting downstairs in the Wartburg. Go to the office.", auto: true },
    ] },
  { id: "x5b", kind: "main", line: "Akte Tunnel", from: "1962-jan", on: "1962-01-20", part: "evening", title: "The doorbell",
    dienst: S => S.flags.thomasRep61 ? "Private. Gerd is coming round with a wedding present, from himself and from Thomas. It needs a screwdriver." : "Private. Thomas and Gerd are coming round with a wedding present. Thomas says it needs a screwdriver.",
    steps: [
      { k: "search", at: "home", find: "bell62", time: 0, txt: S => S.flags.thomasRep61 ? "Go home. Gerd has brought a parcel, and he wants the current off." : "Go home. Thomas and Gerd have brought a parcel, and Gerd wants the current off." },
      { k: "card", at: "home", ev: "x5b", txt: S => S.flags.thomasRep61 ? "Go home. Gerd is on the stairs with a parcel." : "Go home. Thomas and Gerd are on the stairs with a parcel.", auto: true },
    ] },
  { id: "x5p", kind: "main", line: "Akte Tunnel", from: "1962-aug", on: "1962-08-25", part: "evening", title: "Forty-six",
    dienst: "Private. Herr Pohl is forty-six on Saturday. The whole building is invited into the courtyard.",
    steps: [
      { k: "chore", at: "home", find: "beer62", time: 0, txt: "The beer for Herr Pohl's birthday is standing on the pavement outside Kollwitzstraße 12." },
      { k: "card", at: "hof12", ev: "x5p", txt: "The courtyard of Kollwitzstraße 12. Go down to the tables." },
    ] },
  { id: "t5a", kind: "side", once: true, line: "Feierabend", from: "1962-aug", on: "1962-08-26", part: "day", title: "Sunday",
    dienst: "Private. Sunday at the Müggelsee with Katrin and her mother.",
    steps: [
      { k: "card", ev: "t5a", opt: true, go: "Take the S-Bahn", txt: "Take the S-Bahn out to the Müggelsee." },
    ] },
  { id: "t6", kind: "main", line: "Akte Tunnel", from: "1962-sep", on: "1962-09-14", part: "night", title: "Kellerassel",
    dienst: "Nr. 9. Friday night. Observe from flat 3, opposite, alone. Your report will be the only version.",
    tease: "Friday night, a window opposite number 9. You can see the whole street, and the street can see you.",
    steps: [
      { k: "night", at: "flat3", txt: "Go to flat 3, opposite number 9. Friday, from 22.40." },
      { k: "card", ev: "t6stairs", auto: true, txt: "Go over to number 9 and look at the stairs." },
      { k: "card", ev: "t6morning", auto: true, txt: "Six in the morning." },
      { k: "card", ev: "t6b", office: true, txt: "Type your report. Decide who was there, and who wasn't (typewriter, office)." },
      { k: "card", at: "home", ev: "t6case", opt: true, txt: "Go home and sleep." },
    ] },

  // ---------- Akte I: zijlijnen (serieus + grappig) ----------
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
  { id: "u1", kind: "main", line: "Akte Tunnel", from: "1976-apr", on: "1976-04-27", part: "day", title: "A question at the counter",
    dienst: S => ({ monika: "Registry. Genossin M. Wendt, typist, asks for the file on her father's death (Sept. 1962). Deal with it.",
      peterE: "Front desk. A pupil, P. Brenner, 15, asks about an incident at Bernauer Straße, Sept. 1962. Deal with it.",
      peterW: "Volkspolizei: West Berlin youth on a day visa, found in the border area asking for ‘number 9’. Deal with it.",
      sabine: "Letter from Pioneer group ‘Achim Lenz’: a pupil asks to interview ‘the comrade who was there’. Deal with it." })[kidOf(S)],
    tease: "On your desk tomorrow: a question about September 1962, from someone who was a child then.",
    start: S => { const t = tw(S); t.kid = kidOf(S); },
    steps: [
      { k: "story", ev: "intro2", txt: "Kessler is on the line." },
      { k: "search", find: "register76", go: "Go down to the registry", time: 0, txt: "Somebody is asking about September 1962. Look it up in the registry before you say anything." },
      { k: "talk", at: S => KID[kidOf(S)].at, fig: S => KID[kidOf(S)].fig, who: S => KID[kidOf(S)].who, ev: "u1", txt: S => ({ monika: "Go to the Kreisdienststelle. She is waiting at the registry counter.", peterE: "Go to the Kreisdienststelle. He is waiting at the front desk.", peterW: "Go to Bernauer Straße. The patrol car is at the barrier.", sabine: "Go to the school. She is waiting in the Pioneer room." })[kidOf(S)] },
      { k: "card", at: "home", ev: "u1home", opt: true, txt: "Go home." },
    ] },
  { id: "tel", kind: "side", line: "Kollwitzstraße 12", from: "1976-apr", title: "The telephone",
    dienst: "Private. Herr Pohl asks you in. He has something to show you, or something to complain about.",
    steps: [{ k: "card", at: "home", ev: "tel", opt: true, txt: "Knock on Herr Pohl's door, Kollwitzstraße 12." }] },
  { id: "u2", kind: "main", line: "Akte Tunnel", from: "1976-jul", on: "1976-07-13", part: "day", title: "Kellerassel, reopened",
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
  { id: "u3", kind: "main", line: "Akte Tunnel", from: "1976-nov", on: "1976-11-23", part: "day", title: "The list",
    dienst: "23.11.76. Copies of a protest letter are circulating at VEB Bergmann-Borsig. IM copy enclosed. Identify the signatories.",
    steps: [
      { k: "story", ev: "biermann", txt: "Kessler wants to know who watched Cologne." },
      { k: "card", office: true, ev: "u3list", txt: "Read the IM's copy of the list (typewriter, office)." },
      { k: "search", at: "lychener", find: "lychener76", time: 0, txt: "Go to Thomas's flat, Lychener Straße 40. The door is open." },
      { k: "talk", at: "lychener", fig: "fig_burger", who: "Thomas", ev: "u3thomas", txt: "Go to Thomas's flat, Lychener Straße 40.", auto: true },
    ] },
  { id: "u4", kind: "main", line: "Akte Tunnel", from: "1976-dec", on: "1976-12-20", part: "day", title: "Turbine",
    dienst: "OPK „Turbine“, by order of Major Kessler. Subject: an engineer with your surname. Draft a Maßnahmeplan before Christmas.",
    tease: "Kessler, on the stairs: ‘A new folder for you tomorrow. Read it sitting down.’",
    steps: [
      { k: "form", office: true, find: "turbine76", time: 0, hk: "form", txt: "There is an opening sheet on your typewriter: OPK „Turbine“ (office)." },
      { k: "card", office: true, ev: "u4", txt: "Write the Maßnahmeplan (typewriter, office).", auto: true },
      { k: "card", at: "home", ev: "u4gerd", opt: true, txt: "Go home. Somebody is on your landing." },
    ] },
  { id: "u5", kind: "main", line: "Akte Tunnel", from: "1977-aug", on: "1977-08-13", part: "day", title: "The bench",
    dienst: S => `${KID[kidOf(S)].N} has asked for you by name. Again. Kollwitzplatz, Saturday.`,
    tease: "A message at the front desk, with your name spelt right: ‘Saturday. The bench.’",
    steps: [
      { k: "photo", at: "kplatz", r: 4.5, find: "bench77", time: 0, txt: "Go to Kollwitzplatz, ten minutes early. See who else is watching the bench." },
      { k: "talk", at: "kplatz", fig: S => KID[kidOf(S)].fig, who: S => KID[kidOf(S)].N, ev: "u5", txt: "Go to the bench by the sandpit, Kollwitzplatz." },
    ] },
  { id: "u5b", kind: "main", line: "Akte Tunnel", from: "1977-aug", on: "1977-08-20", part: "evening", title: "Eingaben",
    dienst: "Private. Herr Pohl needs ‘a comrade who can type’. He keeps a copy of every letter, and September 1962 is on that shelf.",
    steps: [
      { k: "form", at: "home", find: "eingabe77", time: 0, txt: "Go home. Herr Pohl has pushed a form under your door." },
      { k: "card", at: "home", ev: "u5b", txt: "Knock on Herr Pohl's door, Kollwitzstraße 12.", auto: true },
    ] },
  // spoor B · X5 Akte II (19 dec): Pohl en Kessler krijgen elk een eigen moment (X5-OPZET.md, talksX5.js)
  { id: "x5r", kind: "main", line: "Akte Tunnel", from: "1976-nov", on: "1976-11-13", part: "day", title: "The timetable",
    dienst: "Private. Saturday. Herr Pohl is carrying up his winter coal.",
    steps: [
      { k: "chore", at: "home", find: "coal76", time: 0, txt: "Go home. Herr Pohl's winter coal is lying on the pavement." },
      { k: "card", at: "home", ev: "x5r", txt: "Go home. Herr Pohl is on the stairs with the coal.", auto: true },
    ] },
  { id: "x5d", kind: "main", line: "Akte Tunnel", from: "1977-aug", on: "1977-08-17", part: "evening", title: "What Kessler keeps",
    dienst: "Kessler: ‘Stay behind tonight. I want to show you how this office remembers.’",
    steps: [
      { k: "search", find: "kcab77", go: "Step up to the desk", time: 0, txt: "Stay at the office after work. Kessler's safe is open, and Kessler is on the telephone." },
      { k: "card", office: true, ev: "x5d", txt: "Stay at the office after work. Kessler is waiting.", auto: true },
    ] },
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
  // *25 metres* (F5, 8 dec): echt geval mei 1978 (Springer, Der Blick der Staatssicherheit), verplaatst naar 1977 en naar de eigen strook;
  // eenheid en plek veranderd. Historicus-pass 8 dec: melding en pas via HA I, de teruggave staat wél op foto. Bron: BRONNEN.md
  { id: "m25", kind: "side", line: "State border", from: "1977-aug", title: "25 metres",
    dienst: "Telex via HA I: a foreign object in the border strip, from West Berlin. Kessler wants it measured. Exactly.",
    steps: [
      { k: "card", office: true, ev: "m25a", txt: "Read the telex from HA I (typewriter, office)." },
      { k: "measure", at: "strip", find: "m25", txt: "Measure from the wall to the ball. To the centimetre." },
      { k: "photo", at: "strip", find: "m25ball", auto: true, txt: "Lichtbild 1: the ball, where it lies." },
      { k: "photo", at: "strip", find: "m25back", auto: true, txt: "Lichtbild 2: the ball, before it goes back." },
      { k: "card", office: true, ev: "m25b", txt: "One line is left on the form: distance (typewriter, office)." },
    ] },
  { id: "u6", kind: "main", line: "Akte Tunnel", from: "1977-okt", on: "1977-10-08", part: "morning", title: "Republic Day",
    dienst: "7.10.77. Lists of persons detained after Alexanderplatz. Check for residents of your district.",
    steps: [
      { k: "story", ev: "alex77", txt: "The Volkspolizei is on the line about Alexanderplatz." },
      { k: "form", office: true, find: "alex77", time: 0, hk: "form", txt: "Check the detention lists for residents of your district (typewriter, office)." },
      { k: "card", ev: S => "u6" + kidOf(S), office: true, txt: "Go through the lists (typewriter, office)." },
      { k: "card", ev: "u6box", auto: true, txt: "Kessler is sending the folder about number 9 to the archive. See what goes into the box." },
    ] },
  // ================ AKTE III · Akte Tunnel, derde deel (Q3) ================
  { id: "v1", kind: "main", line: "Akte Tunnel", from: "1983-mrt", on: "1983-03-15", part: "day", title: "Return address",
    dienst: S => `Private. A message at the front desk, in a hand you know: ‘Someone from Potsdam asked about 1962. ${S.tunnel && S.tunnel.kid === "peterW" ? "The sign." : "The bench."}’`,
    tease: "Somebody from Potsdam has been reading old files. Somebody else wants you to know.",
    steps: [
      { k: "story", ev: "intro3", txt: "Kessler is on the line." },
      { k: "search", find: "desk83", go: "Look at the front desk", time: 0, txt: "Somebody from Potsdam has been asking about 1962. He will have had to sign for it at the front desk." },
      { k: "talk", at: S => kid3(S).at, fig: S => kid3(S).fig, who: S => kid3(S).who, ev: "v1", txt: S => kidOf(S) === "peterW" ? "Go to Bernauer Straße, to the sign that says Grenzgebiet." : "Go to the bench by the sandpit, Kollwitzplatz." },
    ] },
  { id: "v1b", kind: "main", line: "Akte Tunnel", from: "1983-mrt", on: "1983-03-22", part: "evening", title: "Mein Vati",
    dienst: "Private. Jens's teacher has sent a note home with a drawing. Katrin wants you at the kitchen table, tonight.",
    steps: [
      { k: "search", at: "home", find: "bag83", time: 0, txt: "Go home. Katrin and Jens are still down in the courtyard." },
      { k: "card", at: "home", ev: "v1b", txt: "Go home. Katrin wants to talk to you.", auto: true },
    ] },
  { id: "cast", kind: "side", line: "Neuererwesen", from: "1984-jun", title: "The cast",
    dienst: "Circular, Neuererwesen: the Bezirksverwaltung wants ideas for concealing a camera, by the 30th. Kessler has volunteered you.",
    steps: [
      { k: "card", office: true, ev: "cast1", txt: "Read the circular. Kessler wants an idea (office)." },
      { k: "photo", at: "kplatz", find: "castpic", txt: "Field test: photograph someone on the bench at Kollwitzplatz. Unseen." },
      { k: "card", office: true, ev: "cast2", txt: "The commission looks at your photograph (office)." },
    ] },
  { id: "hn1", kind: "side", line: "The golden house number", from: "1984-mrt", title: "Mach mit!",
    dienst: "Private. Kollwitzstraße 12 has entered ‘Mach mit!’. Volunteers wanted for Saturday. You have been volunteered.",
    steps: [
      { k: "card", at: "home", ev: "hn1", opt: true, txt: "Go home. Somebody is on the stairs with a clipboard." },
      { k: "search", at: "home", find: "paint", opt: true, txt: "The house has no green paint. Search the cellars." },
      { k: "card", ev: "hn1b", auto: true, txt: "Saturday. The stairwell." },
    ] },
  { id: "v2a", kind: "main", line: "Akte Tunnel", from: "1984-mrt", on: "1984-03-10", part: "day", title: "The application",
    dienst: "Private. Thomas has asked you round. ‘Bring nothing. Most of it's packed. There's something about 1962 you should know.’",
    steps: [
      { k: "chore", at: "lychener", find: "boxes84", time: 0, txt: "Go to Lychener Straße 40. Thomas is getting rid of his books." },
      { k: "card", at: "lychener", ev: "v2a", txt: "Go to Thomas's flat, Lychener Straße 40.", auto: true },
    ] },
  { id: "v2", kind: "main", line: "Akte Tunnel", from: "1984-mrt", on: "1984-03-20", part: "day", title: "Diplomarbeit",
    dienst: "Abt. XII: Leutnant R. Fuchs, JHS Potsdam, asks to borrow archive box 1977/0412 for a thesis. Your signature.",
    tease: "A request from Potsdam for the morning, with an archive number you know by heart.",
    steps: [
      { k: "search", find: "archive", go: "Drive to the Bezirksverwaltung", txt: "Read the box first. Abteilung XII at the Bezirksverwaltung, one hour." },
      { k: "card", ev: "v2", auto: true, txt: "Sign the request, or don't." },
    ] },
  { id: "cocci", kind: "side", once: true, line: "State border", from: "1985-mrt", on: "1985-03-05", part: "day", title: "A dog named Cocci",
    dienst: "Copy for information from the Passkontrolleinheit Bornholmer Straße (HA VI): a violation of the state border on the night of 21 to 22 February. The violator has four legs. Kessler wants a fair copy for the Kreisdienststelle file.",
    steps: [
      { k: "card", office: true, ev: "cocci1", txt: "Read the copy from Bornholmer Straße (typewriter, office)." },
      { k: "form", office: true, hk: "form", find: "cocci", txt: "Type the fair copy of the hand-over protocol before Kessler's meeting (typewriter, office)." },
      { k: "card", ev: "cocci2", auto: true, txt: "Kessler reads the fair copy." },
    ] },
  // spoor C · W5: dienstreizen naar West-Berlijn (westreise.js, talksW.js). Eén dag, terug vóór de laatste trein, of niet.
  { id: "w76", kind: "side", once: true, line: "Over there", from: "1976-jul", on: "1976-07-14", part: "morning", title: "A day at Zoo",
    dienst: "Hauptabteilung XIX needs a second man for one day: a sealed envelope from a Reichsbahn colleague at Bahnhof Zoo, in West Berlin. You travel as a railwayman.",
    steps: [
      { k: "card", office: true, ev: "w76a", txt: "Kessler has a visitor from the railway (office)." },
      { k: "west", trip: "w76", time: 2, txt: "Friedrichstraße, seven in the morning. Over the border, and back before the last train." },
      { k: "card", ev: "w76c", auto: true, txt: "Kessler reads Zander's report." },
    ] },
  { id: "w87", kind: "side", once: true, line: "Over there", from: "1987-sep", on: "1987-09-19", part: "morning", title: "Bach in Charlottenburg",
    dienst: "A parish choir from the district sings in the Kaiser-Wilhelm-Gedächtniskirche in West Berlin. Twenty-two singers have been approved. Somebody has to go with them, and count.",
    steps: [
      { k: "card", office: true, ev: "w87a", txt: "Kessler and the choirmaster (office)." },
      { k: "west", trip: "w87", time: 2, txt: "Friedrichstraße, Saturday morning, with the choir. Back the same night." },
      { k: "card", ev: "w87c", auto: true, txt: "Kessler counts." },
    ] },
  { id: "vol4", kind: "side", line: "The Volunteers", from: "1985-mrt", title: "Preserved",
    dienst: "Citizens Grabowski and Mundt deliver ‘evidence’ to the front desk in a jam jar. The desk officer won't touch it.",
    steps: [
      { k: "talk", at: "kplatz", fig: "fig_vrouw", who: "Frau Grabowski, Herr Mundt and Lotte III", ev: "vol4", opt: true, txt: "They are on the bench, waiting for you. They have been waiting since 1962." },
      { k: "drop", at: "mfs", ev: "vol4b", item: "a jam jar, sealed", opt: true, txt: "Take the jar to the office. The cellar, where the jars are kept." },
    ] },
  { id: "hn2", kind: "side", line: "The golden house number", from: "1986-sep", title: "The jury",
    cond: S => (S.quests.hn1 || {}).done && !(S.quests.hn1 || {}).short,
    dienst: "Private. The district jury of ‘Mach mit!’ inspects Kollwitzstraße 12 on Saturday. Frau Krautz asks you to ‘be visible’.",
    steps: [{ k: "listen", at: "home", find: "jury", ev: "hn2", opt: true, txt: "Stand on the landing and listen to the jury." }] },
  { id: "v3", kind: "main", line: "Akte Tunnel", from: "1987-mrt", on: "1987-03-17", part: "evening", title: "Exemplary case",
    dienst: "Oberleutnant Fuchs asks for ‘a quiet word’, after six. He has finished his thesis about your window.",
    steps: [
      { k: "story", ev: "fuchs", txt: "Kessler introduces the new man." },
      { k: "talk", at: "mfs", fig: "fig_burger", who: "Oberleutnant Fuchs", ev: "v3", txt: "After six. Go back to your office." },
      { k: "shadow", find: "fuchs", auto: true, opt: true, txt: "Follow Fuchs when he leaves." },
    ] },
  { id: "v3b", kind: "main", line: "Akte Tunnel", from: "1987-mrt", on: "1987-03-24", part: "day", title: "One for me",
    dienst: "Major Kessler: ‘Lunch. My office. One o'clock. Bring your appetite and nothing else.’",
    steps: [
      { k: "search", find: "cup87", go: "Open the cupboard", time: 0, txt: "Fuchs has asked for a list of the filing cabinets. Look through your own before lunch (office)." },
      { k: "card", office: true, ev: "v3b", txt: "One o'clock. Kessler has asked you to lunch in his office." },
    ] },
  { id: "vol5", kind: "side", once: true, line: "The Volunteers", from: "1987-jun", on: "1987-06-07", part: "night", title: "Unter den Linden",
    dienst: "Volkspolizei, Unter den Linden: two pensioners and a dachshund detained by the Gate. They gave your name.",
    steps: [{ k: "card", ev: "vol5", opt: true, go: "Take the S-Bahn", txt: "Fetch them from the Volkspolizei on Unter den Linden." }] },
  { id: "hv1", kind: "side", line: "Contract workers", from: "1987-sep", title: "Two hundred pairs",
    dienst: "Wohnheim Dimitroffstraße: sewing machines at night in rooms let to Vietnamese contract workers. Check.",
    steps: [
      { k: "search", at: "wohnheim", find: "hoa", opt: true, txt: "Go to the Wohnheim in Dimitroffstraße, fourth floor, room 412." },
      { k: "card", ev: "hv1", auto: true, txt: "Nguyen Thi Hoa comes back from the late shift." },
    ] },
  { id: "v4", kind: "main", line: "Akte Tunnel", from: "1988-jan", on: "1988-01-21", part: "evening", title: "Your own line",
    dienst: "Private. Your telephone at home clicks twice before it rings. Katrin says two men from the Post were in the cellar.",
    tease: "Your telephone at home clicks twice before it rings. It never used to.",
    steps: [
      { k: "search", at: "home", find: "flat", txt: "Go home. Search your own flat while Katrin is at work." },
      { k: "card", ev: "v4", auto: true, txt: "Decide what to do about what you found." },
    ] },
  { id: "v4b", kind: "main", line: "Akte Tunnel", from: "1988-jan", on: "1988-01-26", part: "evening", title: "Same fuse as ever",
    dienst: "Private. The stair light has been out since Tuesday. Herr Pohl wrote to the KWV. The KWV sent Gerd.",
    steps: [
      { k: "form", at: "home", find: "light88", time: 0, txt: "Go home. The electrician needs a repair slip before he may touch the light." },
      { k: "card", at: "home", ev: "v4b", txt: "Go home. Somebody is working on your landing.", auto: true },
    ] },
  // spoor B · X5 Akte III (22 dec): Kessler en zijn zus, Pohls dienstboeken, Fuchs' vijfde hoofdstuk (talksX5.js)
  { id: "x5g", kind: "main", line: "Akte Tunnel", from: "1988-jan", on: "1988-01-09", part: "evening", title: "The word in line seven",
    dienst: "Private. Major Kessler, on the back of a Skat score: ‘Saturday evening, the restaurant in Friedrichstraße station. You happen to be passing.’",
    steps: [
      { k: "listen", find: "hall88", go: "Take the S-Bahn to Friedrichstraße", time: 0, txt: "You are early. Sit down in the station restaurant and listen." },
      { k: "card", ev: "x5g", auto: true, txt: "Kessler is sitting at a table by the wall. He isn't alone." },
    ] },
  { id: "x5h", kind: "main", line: "Akte Tunnel", from: "1989-sep", on: "1989-09-16", part: "day", title: "The gap in the row",
    dienst: "Private. Herr Pohl is clearing his shelves. There are parcels on the pavement, and he is seventy-three.",
    steps: [
      { k: "chore", at: "home", find: "paper89", time: 0, txt: "Herr Pohl's parcels are standing on the pavement outside Kollwitzstraße 12, and it is going to rain." },
      { k: "card", at: "home", ev: "x5h", txt: "Go home. Herr Pohl has put his books out on the stairs.", auto: true },
    ] },
  { id: "x5f", kind: "main", line: "Akte Tunnel", from: "1989-sep", on: "1989-09-29", part: "evening", title: "Chapter five",
    dienst: "A slip in your tray, very neat handwriting: ‘Friday, after everybody has gone. I would value your opinion. R. F.’",
    tease: "Fuchs would value your opinion. He has never asked for it before.",
    steps: [
      { k: "search", find: "fdesk89", go: "Go into Fuchs's office", time: 0, txt: "It is a quarter past eight, and Fuchs is at the photocopier. Have a look at his desk first (office)." },
      { k: "card", office: true, ev: "x5f", txt: "Fuchs is back at his desk, and his door is open.", auto: true },
    ] },
  { id: "v5", kind: "main", line: "Akte Tunnel", from: "1988-jul", on: "1988-07-12", part: "day", title: "Transcripts",
    dienst: "Private. Abteilung 26, while Frau Liebig is at lunch. Find out what Fuchs has on you, and who gave it to him.",
    tease: "Frau Liebig of Abteilung 26 takes her lunch at one, sharp. She has left a door unlocked before.",
    steps: [
      { k: "tapes", find: "own", go: "Drive to Abteilung 26", txt: "Read the transcripts of your own line, Abteilung 26." },
      { k: "card", ev: "v5", auto: true, txt: "Twenty to two. Decide what to do with the binder." },
    ] },
  { id: "v5b", kind: "main", line: "Akte Tunnel", from: "1988-jul", on: "1988-07-17", part: "day", title: "Gisela",
    dienst: "Oberleutnant Fuchs suggests ‘a walk, Sunday, Weißer See. The ducks are excellent listeners.’",
    steps: [
      { k: "form", find: "gisela88", go: "Ask for the counter slips", time: 0, txt: "Fuchs wants to talk about Kessler's sister. Look at the slips from the crossing first." },
      { k: "card", ev: "v5b", go: "Take the tram to Weißer See", txt: "Go to the Weißer See. Somebody has asked to meet you there." },
    ] },
  { id: "hv2", kind: "side", line: "Contract workers", from: "1989-feb", title: "The rule",
    cond: S => !!(S.quests.hv1 || {}).done && !(S.quests.hv1 || {}).lapsed,
    dienst: "Clothing works, Lichtenberg: a contract worker is pregnant. Under the agreement she is to be sent home. Confirm.",
    steps: [{ k: "talk", at: "wohnheim", fig: "fig_burgeres", who: "Nguyen Thi Hoa", ev: "hv2", opt: true, txt: "Go to the Wohnheim, room 412." }] },
  { id: "v6", kind: "main", line: "Akte Tunnel", from: "1989-mei", on: "1989-05-07", part: "evening", title: "The tally",
    dienst: "7.5.89, local elections. Polling station at the EOS: ensure orderly counting. Report figures to Oltn. Fuchs.",
    tease: "Sunday is election day. Fuchs has volunteered to collect the figures. Fuchs never volunteers.",
    steps: [{ k: "listen", at: "school", find: "count", ev: "v6", txt: "Go to the school. The count is in the gym." }] },
  { id: "v8", kind: "main", line: "Akte Tunnel", from: "1989-okt", on: "1989-10-07", part: "evening", title: "Candles",
    dienst: "Private. 7 October. Jens went out at six. He said, to see.",
    tease: "Republic Day. Flags on every balcony, and a crowd on Schönhauser Allee that nobody ordered.",
    steps: [
      { k: "card", at: "home", ev: "v8", txt: "Go home." },
      { k: "search", find: "crowd", go: "Walk to Schönhauser Allee", txt: "Find Jens in the crowd outside the Gethsemanekirche." },
      { k: "card", ev: "v8b", auto: true, txt: "Go to the church railings." },
    ] },
  { id: "vol6", kind: "side", once: true, line: "The Volunteers", from: "1989-sep", on: "1989-09-19", part: "day", title: "The other side",
    dienst: "Citizens Grabowski and Mundt notify the district office of a journey abroad: West Berlin, one day, ‘for observation’.",
    steps: [
      { k: "talk", at: "kplatz", fig: "fig_vrouw", who: "Frau Grabowski, Herr Mundt and Lotte III", ev: "vol6", opt: true, txt: "Go to the bench. They have packed a thermos." },
      { k: "shadow", find: "vols", auto: true, opt: true, txt: "Follow them to Friedrichstraße." },
      { k: "card", ev: "vol6b", auto: true, txt: "Evening. Their report." },
    ] },
  { id: "v7", kind: "main", line: "Akte Tunnel", from: "1989-nov4", on: "1989-11-04", part: "day", title: "Box 1977/0412",
    dienst: "4.11.89. Major Kessler has not come in. His office is unlocked. The shredders upstairs have been running since Thursday.",
    tease: "Kessler cleared his desk on Friday. Nobody saw him leave.",
    steps: [
      { k: "story", ev: "alex", txt: "Saturday morning. The office is half empty." },
      { k: "search", find: "kdesk", go: "Open Kessler's door", txt: "Kessler's office is unlocked. Look through his desk." },
      { k: "card", ev: "v7", auto: true, txt: "The grey folder. Decide." },
      { k: "card", at: "home", ev: "v7home", opt: true, txt: "Go home. One question is left: who was watching you in 1962?" },
    ] },
  // de mol „Rimbaud“: zijlijn, verpakt rond de bestaande scènes (mole.js)
  ...[["molStairs", "1962-sep", "Notes from the stairs"], ["molFile", "1977-aug", "A file for HA XX"], ["molReading", "1984-jun", "A reading in a back courtyard"], ["molWest", "1986-sep", "Postmarked Kreuzberg"], ["molShred", "1989-nov4", "Rimbaud's file"]].map(([ev, from, title]) => (
    { id: "m_" + ev, kind: "side", line: "IM „Rimbaud“", from, title, story: ev, dienst: "HA XX keeps asking about one of your residents. Read what they send.", steps: [{ k: "story", ev, txt: "Read the copy from HA XX." }] })),
  // ---------- B4 · epiloog 1992 (EPILOOG-WR.md, talks92.js). Geen dienst meer: alles is „Private“. ----------
  { id: "ep1", kind: "main", line: "The Reading Room", from: "1992-jan", on: "1992-01-02", part: "morning", title: "The form",
    dienst: "Private. From today anyone may apply to read their file. That includes everybody you wrote about.",
    tease: "From 2 January the files are open. Anybody may ask. Katrin already has.",
    steps: [
      { k: "card", at: "home", ev: "ep1", txt: "Go home. The forms are on the kitchen table." },
      { k: "form", find: "antrag92", auto: true, if: S => (S.tunnel || {}).own92 === "applied", txt: "Fill in the application before Katrin leaves for work." },
    ] },
  { id: "ep2", kind: "main", line: "The Reading Room", from: "1992-mei", on: "1992-05-12", part: "day", title: "Thomas reads",
    dienst: "Private. A postcard from Thomas: ‘Tuesday, ten o'clock. The queue. Come or don't.’",
    tease: "Thomas has a date at the reading room. He has asked you to stand in the queue with him.",
    steps: [
      { k: "listen", find: "queue92", go: "Take the S-Bahn to the Records Authority", time: 0, self: 1, txt: "The queue outside the Records Authority. Thomas is still inside." },
      { k: "card", ev: "ep2", go: "Take the S-Bahn to the Records Authority", txt: "The queue outside the Records Authority. Thomas is in it.", auto: true },
    ] },
  { id: "ep3", kind: "main", line: "The Reading Room", from: "1992-mei", on: "1992-05-23", part: "day", title: "One page",
    dienst: S => `Private. A letter from ${kid3(S).who.split(",")[0]}: ‘I have read it. Saturday, the bench by the sandpit.’`,
    steps: [
      { k: "search", find: "box92", if: S => (S.tunnel || {}).folder89 === "home", go: "Up to the flat", txt: "Get the box down from where you put it in November 1989." },
      { k: "talk", at: "kplatz", fig: S => kid3(S).fig, who: S => kid3(S).who.split(",")[0], ev: "ep3", txt: "Go to the bench by the sandpit, Kollwitzplatz." },
    ] },
  { id: "ep4", kind: "main", line: "The Reading Room", from: "1992-aug", on: "1992-08-11", part: "evening", title: "The kitchen",
    dienst: "Private. Katrin's letter from the authority came in June. Tonight she has finished reading.",
    tease: "Katrin's file has come. Two hundred pages, and she is reading them at the kitchen table.",
    steps: [
      { k: "search", at: "home", find: "copies92", time: 0, if: S => (S.own || {}).keeper !== "katrin", txt: "Go home. Katrin has gone down to the letterbox, and her file is on the kitchen table." },
      { k: "card", at: "home", ev: "ep4", txt: "Go home. Katrin has the copies on the kitchen table." },
    ] },
  { id: "ep5", kind: "main", line: "The Reading Room", from: "1992-aug", on: "1992-08-20", part: "day", title: "Risk assessment",
    dienst: "Private. A business card in the letterbox: ‘R. Fuchs. Risk assessment.’ On the back: a café in Schöneberg, Thursday.",
    steps: [
      { k: "listen", find: "cafe92", go: "Take the S-Bahn to Schöneberg", time: 0, self: 1, txt: "A café in Schöneberg. You are early, and so is he." },
      { k: "card", ev: "ep5", go: "Take the S-Bahn to Schöneberg", txt: "Go to the café in Schöneberg. Somebody has invited you.", auto: true },
    ] },
  { id: "ep6", kind: "main", line: "The Reading Room", from: "1992-nov", on: "1992-11-11", part: "day", title: "Your file",
    dienst: S => (S.tunnel || {}).own92 === "not" ? "Private. A brown envelope on the mat. No sender." : "Private. The authority writes: your file may be inspected. Wednesday, the reading room.",
    tease: "Somewhere, a file with your name on the cover is being made ready to read.",
    steps: [
      { k: "search", find: "reading", if: S => (S.tunnel || {}).own92 !== "not", go: "Take the S-Bahn to the reading room", txt: "The reading room. Four folders with your name on them." },
      { k: "card", ev: "ep6", auto: true, txt: S => (S.tunnel || {}).own92 === "not" ? "Go home. Open the envelope." : "The archivist has a slip of paper for you." },
    ] },
  { id: "ep7", kind: "main", line: "The Reading Room", from: "1992-nov", on: "1992-11-22", part: "day", title: "Spandau",
    dienst: "Private. Kessler lives in Spandau now, two streets from his sister. Sunday. He has sent the address on a postcard of the citadel.",
    steps: [
      { k: "search", find: "spandau92", go: "Take the S-Bahn to Spandau", time: 0, txt: "Spandau, a terraced house. Kessler has gone out to look for his secateurs." },
      { k: "card", ev: "ep7", go: "Take the S-Bahn to Spandau", txt: "Spandau. A terraced house with one rose in front of it.", auto: true },
    ] },
  { id: "ep8", kind: "main", line: "The Reading Room", from: "1992-dec", on: "1992-12-16", part: "evening", title: "The fifth version",
    dienst: "Private. Jens has homework for Friday: ‘The GDR: a dictatorship? Ask at home.’",
    tease: "Jens has a worksheet. Somebody else has a version of 1962 you have not heard yet.",
    steps: [
      { k: "form", find: "sheet92", go: "Look at the worksheet", time: 0, txt: "Jens has left his worksheet on the kitchen table. The first half is only facts." },
      { k: "card", ev: "ep8", txt: S => ({ pohl: "Go home. Herr Pohl is on the landing with a letter.", gerd: "Schönhauser Allee. Gerd is up a ladder in the new supermarket.", kessler: "Go home. Somebody is waiting on your landing.", katrin: "Go home. Katrin has taken the cover off the typewriter." })[(S.own || {}).keeper] || "Go home." },
    ] },

  // spoor A · fase Onderzoek (19 dec): twee bronnen, één leraar. Bronsoorten, tegenspraak, een formulier dat terugkomt.
  { id: "zwei", kind: "side", line: "Sources", from: "1976-nov", title: "Zwei Wahrheiten",
    dienst: "Hauptmann Wenzel has the flu. Two of his informers disagree about one evening in the Café Mosaik. Kessler wants one Sachstandsbericht, not two.",
    tease: "Two reports on the same man and the same evening. They cannot both be true.",
    steps: [
      { k: "card", office: true, ev: "zw1", txt: "Kessler has two reports on the same teacher (office)." },
      { k: "form", office: true, find: "zwei", txt: "Ask Abteilung XII for the teacher's card (typewriter, office)." },
      { k: "card", at: "cafe", ev: "zw2", txt: "Café Mosaik. Sit at the bar and order something." },
      { k: "card", at: "lychener", ev: "zw3", txt: "Lychener Straße 40. Ring at Frau Gans, first floor." },
      { k: "card", office: true, ev: "zw4", txt: "Write the Sachstandsbericht (office)." },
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
  A: [{ dead: "Horst Wendt", child: "Monika Wendt", text: "At six the cellar smells of cordite and wet sand. Horst Wendt of the Kampfgruppe lies by the coal chute with his cap still on. You know him. Last September he gave a canary water out of the cap of his flask. In his wallet there is a photograph of two girls in Pioneer scarves. Nobody in the team will say whose burst it was." },
      { dead: "Ilse Brenner", child: "Peter Brenner", text: "At six the stairwell smells of cordite. Ilse Brenner lies on the cellar steps, with the bundle still in her arms. It is a child's blanket. She is the conductress of the 46. She once held the tram for you, because you were running. Her son Peter is with her mother in Pankow. Nobody in the team will say whose burst it was." }],
  B: [{ dead: "Achim Lenz", child: "Sabine Lenz", text: "Sunday's Neues Deutschland has a black border and a photograph of Unteroffizier Achim Lenz, twenty, ‘murdered by agents of the West’. You know the face. Last August he was guarding a front door in Bernauer Straße, and he needed three matches to light one cigarette. Within a year there will be a plaque. Nobody has asked who fired." },
      { dead: "Bernd Kalinke", child: "Peter Brenner", text: "Monday's RIAS gives a name: Bernd Kalinke, twenty-two, a student from Wedding, shot in a courtyard on the Eastern side. You never saw him. Thomas told you about him in August: he held the lamp, and he whistled, so that the others could hear that he was still there. Ilse and Peter are in the West, and he had gone back once more." }],
  C: [{ dead: "Bernd Kalinke", child: "Peter Brenner", text: "Your colleagues find an empty cellar and blood on the ladder. The others had pulled him back to their own side. On Monday the West Berlin papers print a name, Bernd Kalinke, twenty-two, a student from Wedding. He had come through once more for somebody who was late. You only know one thing about him, from Thomas. He whistled." },
      { dead: "Ilse Brenner", child: "Peter Brenner", text: "Your colleagues find an empty cellar. In the courtyard of number 9 they find Ilse Brenner, the conductress of the 46. She came late, with a bundle, and ran when she saw the torches. The patrol fired. She once held the tram for you, because you were running. Her son Peter is twenty months old." }],
};
const THOMAS_PATH = {
  A: "Thomas is taken in the cellar, at the foot of the tunnel. Three years.",
  B: "Thomas stayed behind on purpose. ‘Someone has to close the cellar door.’ He is questioned for two days and sent home. For now.",
  C: "Thomas was warned in time and is at home in bed when they come. He knows who knocked.",
};

export const QEV = {
  t1: { id: "t1", via: "dossier", person: "thomas", talk: "line61", title: "The mood of the population", who: "Thomas, your brother, 24",
    text: "Thomas stands among the crowd on Bernauer Straße, watching a woman lower a suitcase from a third-floor window on a washing line. ‘Engineering problem,’ he says. ‘Mass, rope, nerve. She has two of the three.’",
    choices: [
      { key: "rep", t: "Put him in the report", d: "Name, faculty, mood.", e: { g: 3, c: -4 }, flag: "thomasNamed61", fx: (S, A) => { A.pages("thomas", 4); A.log("thomas", "Named in a report on the mood of the population (1961)"); }, r: "‘One student, sympathetic to provocateurs.’ You leave out that he is your brother. The form has no box for it." },
      { key: "home", t: "Send him home", d: "‘Mother has made soup.’", e: { fam: 2 }, r: "He goes, slowly, and looks back twice. The suitcase reaches the pavement. Someone in Wedding applauds." },
      { key: "stand", t: "Stand next to him", d: "Say nothing. Watch the rope.", e: { c: 3, d: 3 }, flag: "thomasCrowd61", r: "You watch together until the line holds. Neither of you says a word on the tram home." },
    ] },
  t1pohl: { id: "t1pohl", via: "gezin", title: "On the stairs", who: "Erich Pohl, your neighbour",
    text: "Herr Pohl is on the landing with two coal buckets, whistling ‘Brüder, zur Sonne, zur Freiheit’. He stops when he sees you.\n\n‘Late again, Genosse? The 46 was eleven minutes behind.’",
    choices: [
      { t: "‘Goodnight, Herr Pohl.’", d: "Go up.", e: {}, fx: S => clue(S, "pohl1", "pohl", "Herr Pohl knew which tram you took home on 13 August, and how late it was."), r: "He nods and goes on whistling. You have never told him which tram you take." },
      { t: "‘How do you know?’", d: "Stop on the stair.", e: { d: 1 }, fx: S => clue(S, "pohl1", "pohl", "Herr Pohl knew which tram you took home on 13 August, and how late it was."), r: "‘Forty years on the Reichsbahn, Genosse. I hear trams in my sleep.’ He picks up his buckets." },
    ] },
  t1rep: { id: "t1rep", via: "dossier", title: "Mood of the population, 13.8.61", who: "Your report, Prenzlauer Berg",
    text: "The telex wants it by tonight. Bernauer Straße: suitcases on washing lines, a crowd on both pavements, your brother timing the police with his wristwatch.\n\nThe form has one line for ‘mood’.",
    // V1: de foto (S.tunnel.pic61) hoort bij het rapport, tenzij je hem opzettelijk belicht hebt (film61out)
    more: S => S.flags.film61out ? "The camera is empty. The form has a box for enclosures, and you put a line through it."
      : ({ window: "The photograph belongs to it as well: a window, a line, a suitcase. You can make out her face.", door: "The photograph belongs to it as well: a policeman at a front door, looking as if somebody had left him there by mistake.", crowd: "The photograph belongs to it as well. Thirty people are looking up. One of them is looking at his watch, and it is your brother." })[(S.tunnel || {}).pic61] || "",
    choices: [
      { t: "Report what you saw", d: "Fear, queues, suitcases.", e: { c: 3, d: 3, g: -2 }, r: "Your report says people are afraid. The next telex asks again. Daily means daily." },
      { t: "Write what Berlin wants to read", d: "‘Mood: disciplined.’", e: { g: 4, c: -3 }, flag: "moodLie61", r: "‘Mood: disciplined. Isolated provocations.’ You will write that sentence for twenty-eight years." },
      { t: "Report it, but keep the photograph", d: "Say the film was spoilt.", cond: S => !!(S.tunnel || {}).pic61 && S.tunnel.pic61 !== "none" && !S.flags.film61out, e: { c: 3, d: 4 }, flag: "pic61kept", r: "You write ‘film spoilt’ in the box for enclosures and put the print between two pages of your old school atlas. It is the first thing you have ever kept from them." },
    ] },
  // B1: nieuwe momenten Akte I (writers' room); gevolgen en tekst in `ends` van talks1.js
  x5k: { id: "x5k", via: "dossier", person: "kessler", talk: "kes61", title: "The tanks", who: "Hauptmann Kessler", text: "", choices: [] },
  x5b: { id: "x5b", via: "gezin", talk: "bell62", scene: S => ({ ix: "op", op: { room: "flat", figs: [{ fig: "fig_arbeider", at: [-0.6, -0.9], ry: 0.3 }, ...(S.flags.thomasRep61 ? [] : [{ fig: "fig_burger", at: [0.9, -1.2], ry: -0.4 }]), { fig: "fig_vrouw", at: [1.6, -0.2], ry: -1.1 }] } }), title: "The doorbell", who: "The hall, Kollwitzstraße 12", text: "", choices: [] },
  x5p: { id: "x5p", via: "gezin", talk: "pohl62b", scene: "hof12", title: "Forty-six", who: "Herr Pohl, 46", text: "", choices: [] },
  x5g: { id: "x5g", via: "gezin", talk: "tears88", scene: { ix: "op", op: { room: "cafe", figs: [{ fig: "fig_stasi", at: [0.5, -1.25], ry: -0.7 }, { fig: "fig_burgeres", at: [-0.85, -1.15], ry: 0.7 }] } }, title: "The word in line seven", who: "Kessler and his sister", text: "", choices: [] },
  x5h: { id: "x5h", via: "gezin", talk: "row89", scene: { ix: "stairs" }, title: "The gap in the row", who: "Herr Pohl, 73", text: "", choices: [] },
  x5f: { id: "x5f", via: "dossier", talk: "five89", scene: { ix: "op", op: { room: "office", figs: [{ fig: "fig_burger", at: [0.5, -1.0], ry: -0.3 }] } }, title: "Chapter five", who: "Oberleutnant Fuchs", text: "", choices: [] },
  x5r: { id: "x5r", via: "gezin", talk: "book76", scene: { ix: "stairs" }, title: "The timetable", who: "Herr Pohl, 60", text: "", choices: [] },
  x5d: { id: "x5d", via: "dossier", talk: "keep77", scene: { ix: "op", op: { room: "office", figs: [{ fig: "fig_stasi", at: [0.6, -1.0], ry: -0.4 }, { fig: "fig_burger", at: [-1.4, 0.6], ry: 1.2 }] } }, title: "What Kessler keeps", who: "Major Kessler", text: "", choices: [] },
  t1b: { id: "t1b", via: "dossier", person: "kessler", talk: "lunch61", title: "Before lunch", who: "Hauptmann Kessler", text: "", choices: [] },
  t2b: { id: "t2b", via: "dossier", talk: "moving61", title: "Moving day", who: "Frau Riedel, Bernauer Straße", text: "", choices: [] },
  t4b: { id: "t4b", via: "gezin", person: "katrin", talk: "wedding62", scene: { ix: "op", op: { room: "office", figs: [{ fig: "fig_vrouw", at: [-0.6, -0.9], ry: 0.3 }, { fig: "fig_burger", at: [0.9, -1.2], ry: -0.4 }, { fig: "fig_stasi", at: [1.6, -0.2], ry: -1.1 }] } }, title: "The witness", who: "Standesamt Prenzlauer Berg", text: "", choices: [] },
  t5pad: { id: "t5pad", via: "dossier", talk: "padlock62", scene: { ix: "op", op: { room: "cellar", figs: [{ fig: "fig_burgeres", at: [0.4, -1.0], ry: -0.2 }] } }, title: "The padlock", who: "Herta Schulz, caretaker, number 9", text: "", choices: [] },
  t3b: { id: "t3b", via: "gezin", person: "katrin", talk: "pool61", title: "The typing pool", who: "Katrin", text: "", choices: [] },
  t2gerd: { id: "t2gerd", via: "gezin", talk: "lamp61", title: "Under the lamp", who: "Gerd Mahlow, 23, electrician",
    dyn: S => ({ X: gerdLine(S) }),
    text: "A man in a work jacket under the street lamp, smoking a cigarette down to his fingers. ‘Gerd. Thomas said you'd either come with us or call someone.’ He offers you the packet. ‘I had a mark on “come”.’",
    choices: [
      { key: "take", t: "Take one", d: "He smells of solder.", e: { c: 1 }, fx: S => { tw(S).gerdMet = true; if (S.flags.thomasRep61) tw(S).gerdSaw = true; gerdSeed(S); }, r: "{X}" },
      { key: "no", t: "‘I don't smoke.’", d: "Keep your hands in your pockets.", e: {}, fx: S => { tw(S).gerdMet = true; if (S.flags.thomasRep61) tw(S).gerdSaw = true; gerdSeed(S); }, r: "{X}" },
    ] },
  t3: { id: "t3", via: "dossier", person: "thomas", talk: "hufeisen61", title: "The back room", who: "Kneipe Zum Hufeisen",
    text: "Through the partition: sewer plans from 1910, groundwater, how much sand a man can carry in a coal sack. Three voices. One of them laughs at his own sums, the way he did when you were eight.",
    choices: [
      { key: "file", t: "Open OV „Kellerassel“", d: "Three names. One is yours.", e: { g: 6, c: -8 }, flag: "kellerFile", fx: (S, A) => { tw(S).keller = "file"; A.pages("thomas", 10); tw(S).gerdPages = (tw(S).gerdPages || 0) + 10; A.log("thomas", "Named in OV „Kellerassel“ (1961)"); }, r: "The file gets a number and a woodlouse for a name. Kessler likes it. ‘They live under stones.’" },
      { key: "club", t: "‘A drinking club’", d: "Engineers. Beer. Nothing.", e: { g: -2, d: 4 }, flag: "kellerHid", fx: S => { tw(S).keller = "hid"; }, r: "You write: ‘Social gathering, technical students, no hostile content.’ It is the first lie you file." },
      { key: "warn", t: "Tell Thomas you heard", d: "Wait for him outside.", e: { fam: 3, c: 2, d: 6 }, flag: "kellerWarned", fx: S => { tw(S).keller = "warned"; }, r: "‘Thursdays are off, then,’ Thomas says. ‘Fridays it is.’ He thinks it's funny. You don't." },
    ] },
  t4: { id: "t4", via: "gezin", person: "thomas", talk: "gerd62", title: "Eighteen months for Gerd", who: "Thomas, your brother",
    text: "Thomas at your kitchen table, not taking off his coat. ‘Gerd's mother can't get out of bed, and Gerd is the only one who can lift her. One signature from you at the Wehrkreiskommando. That's all.’ It is never all.",
    choices: [
      { key: "sign", t: "Sign for the deferment", d: "Your name, on his form.", e: { fam: 3, d: 5 }, flag: "gerdOwes", fx: S => { tw(S).gerdOwes = true; }, r: "Gerd sends nothing, says nothing. In March a sack of briquettes appears outside your door." },
      { key: "law", t: "‘The law is the law’", d: "Gerd serves.", e: { g: 3, fam: -4 }, fx: S => { tw(S).gerdServed = true; }, r: "Gerd is called up in spring and sent home in summer: back, heart, nobody says. He doesn't knock." },
      { key: "gi", t: "Recruit him as GI", d: "Deferment, for a little help.", e: { g: 6, c: -10 }, flag: "gerdGI", fx: S => { tw(S).gerdGI = true; S.stats.recruits++; }, r: "He signs at your kitchen table, in pencil. ‘Sicherung,’ he says. ‘Like a fuse. That's funny.’" },
    ] },
  pohlKitchen: { id: "pohlKitchen", talk: "pohl62", scene: { ix: "op", op: { room: "flat", figs: [{ fig: "fig_burger", at: [0.5, -1.0], ry: -0.3 }] } }, via: "gezin", title: "Muckefuck", who: "Erich Pohl, your neighbour",
    dyn: S => ({ X: isK(S, "pohl") ? "Your shifts. Every one since August, in pencil, with the tram you took home. He has a neat hand." : "His own shifts at the Reichsbahn, 1931 to 1958, in pencil. He has kept every one." }),
    text: "Pohl's kitchen smells of chicory and coal. He pours you Muckefuck, the coffee nobody calls coffee. A Reichsbahn timetable lies by the stove. On the back, in pencil, a long column of times.",
    choices: [
      { key: "look", t: "Turn it over", d: "While he fetches sugar.", e: { d: 1 }, fx: S => clue(S, "pohl2", "pohl", isK(S, "pohl") ? "Pohl's timetable: on the back, your own shifts since August 1961, in pencil." : "Pohl's timetable: on the back, his own Reichsbahn shifts, 1931 to 1958."), r: "{X}" },
      { key: "drink", t: "Drink and go", d: "It tastes of roasted barley.", e: { fam: 1 }, r: "‘You work too hard, Genosse,’ he says at the door. He would know." },
    ] },
  t5: { id: "t5", via: "gezin", person: "thomas", talk: "times62", title: "The patrol times", who: "Thomas, your brother, 25",
    trace: { find: "cellar", e: { fam: -3 }, more: "‘Somebody's been in the cellar at number nine. Nothing taken. Everything an inch to the left.’ He looks at your shoes, which are clean." },
    text: "Thomas, very calm, which is worse. ‘They left that boy on Zimmerstraße for an hour. I need the patrol times behind number nine. Not the plan, just the times. You can say no. Then don't ask me anything ever again.’",
    choices: [
      { key: "true", t: "Give him the times", d: "The real ones.", e: { c: 6, d: 10 }, flag: "timesTrue", fx: S => { tw(S).times = "true"; }, r: "He folds the cigarette paper once and puts it in his wallet, behind the photograph of your mother." },
      { key: "none", t: "Refuse", d: "And ask nothing.", e: { fam: -5, g: 2 }, fx: S => { tw(S).times = "none"; }, r: "‘Then you were never here,’ he says, though it is your flat. He leaves the door open." },
      { key: "false", t: "Give him false times", d: "And tell Kessler.", e: { g: 8, c: -12, fam: -6 }, flag: "timesFalse", fx: S => { tw(S).times = "false"; }, r: "He thanks you. That is the part you will remember. Kessler books the night." },
    ] },
  t5a: { id: "t5a", talk: "sunday62", scene: { ix: "op", op: { room: "lake", figs: [{ fig: "fig_vrouw", at: [0.35, -0.85], ry: 0.25 }, { fig: "fig_burgeres", at: [-0.5, -1.0], ry: 0.4 }] } }, via: "gezin", title: "Sunday", who: "The Müggelsee",
    text: "Katrin's mother opens the Westpaket on the jetty: Jacobs coffee, a tin of pineapple, Perlon stockings round a bar of soap. She makes coffee on a spirit stove and pours you the first cup. Nobody writes anything down. The lake is very flat.",
    choices: [
      { key: "drank", t: "Drink it", d: "It's Sunday.", e: { fam: 4 }, r: "Real coffee. You'd forgotten. Katrin watches you drink it and laughs at nothing in particular." },
      { key: "asked", t: "‘Where's the parcel from?’", d: "Just asking.", e: { fam: -3, d: -2 }, r: "‘Hannover,’ her mother says, and the afternoon is over, though everyone stays till six." },
    ] },
  t6stairs: { id: "t6stairs", via: "dossier", talk: "stairs62", scene: { ix: "stairs" }, title: "The stairs", who: "Gerd Mahlow",
    text: "Gerd, on the stairs, a screwdriver in his top pocket and nowhere to go but past you. He doesn't run. ‘Well,’ he says. ‘Now we'll see which mark I win.’",
    choices: [
      { key: "passed", t: "Let him pass", d: "Look at the fuse box.", e: { c: 4, d: 6 }, flag: "gerdPassed", fx: S => { tw(S).gerd = "passed"; gerdSeed(S); }, r: "He goes down the stairs at an ordinary pace. At the door he turns, as if to thank you, and doesn't." },
      { key: "held", t: "Stop him", d: "‘Hands on the wall.’", e: { g: 4, c: -6 }, flag: "gerdHeld", fx: S => { tw(S).gerd = "held"; gerdSeed(S); }, r: "Two days later Gerd is home. A man at Hohenschönhausen told him you put in a word. You didn't." },
    ] },
  t6morning: { id: "t6morning", via: "dossier", title: "Six in the morning", who: "Number 9",
    dyn: S => { const t = tw(S); const d = DEAD[t.path || "B"][pick2(S)]; return { text: d.text, X: THOMAS_PATH[t.path || "B"] }; },
    text: "",
    choices: [
      { t: "Go back to the office", d: "The report is due tomorrow, before noon.", e: {}, fx: (S, A) => { const t = tw(S); A.log("thomas", { A: "Arrested at the tunnel, three years (1962)", B: "Stayed behind at the tunnel; questioned (1962)", C: "Warned before the tunnel night (1962)" }[t.path || "B"]); }, r: "{X}" },
    ] },
  t6b: { id: "t6b", via: "dossier", talk: "report62", title: "Report on the night", who: "To Hauptmann Kessler. Today.",
    text: "The typewriter, a fresh ribbon, three carbons. Report, OV „Kellerassel“ / incident number 9. What you write here will be read by people you will never meet, for longer than you think.",
    choices: [
      { key: "true", t: "The truth", d: "‘The undersigned was present from 22.40 and…’", e: { c: 4, d: 8 }, fx: S => { tw(S).report62 = "true"; }, r: "You sign. Kessler reads it twice, which he never does, and puts it in a grey folder with no name on it. ‘Good,’ he says. ‘Now forget it. I won't.’" },
      { key: "edited", t: "The useful version", d: "‘Acting on information received, the undersigned…’", e: { g: 5, c: -4 }, fx: S => { tw(S).report62 = "edited"; }, r: "You sign. Kessler reads it twice, which he never does, and puts it in a grey folder with no name on it. ‘Good,’ he says. ‘Now forget it. I won't.’" },
      { key: "false", t: "What Berlin wants", d: "‘Agents of the West attempted a provocation…’", e: { g: 8, c: -8 }, fx: S => { tw(S).report62 = "false"; }, r: "You sign. Kessler reads it twice, which he never does, and puts it in a grey folder with no name on it. ‘Good,’ he says. ‘Now forget it. I won't.’" },
    ] },
  t6case: { id: "t6case", via: "gezin", title: "The typewriter case", who: "Katrin",
    dyn: S => ({ X: isK(S, "katrin") ? "‘…returned 04.10, clothes smelling of cellar…’ You put it back exactly as it was." : "‘…Tuesday 01.30, Thursday 02.50, Friday not at all. Flour 2 kg. Onions…’ You put it back exactly as it was." }),
    text: "Katrin's typewriter case is open on the kitchen table. On top lies a sheet of carbon paper, used once. She is in the bath. You hold the carbon up to the mirror.",
    choices: [
      { t: "Read it", d: "Backwards, in the mirror.", e: { d: 1 }, fx: S => clue(S, "katrin2", "katrin", isK(S, "katrin") ? "Katrin's carbon paper, read in the mirror: ‘…returned 04.10, clothes smelling of cellar…’" : "Katrin's carbon paper, read in the mirror: the times when you came home that week, and a shopping list."), r: "{X}" },
      { t: "Close the case", d: "Some things you don't read.", e: { fam: 2 }, r: "The click of the lock is louder than it should be. Katrin calls from the bath: ‘Was that you?’" },
    ] },

  // ---------- Akte I zijlijnen ----------
  adenauer: { id: "adenauer", talk: "hausbuch61", scene: { ix: "stairs" }, via: "gezin", title: "Visitor: Adenauer, K.", who: "Erich Pohl, Hausbuch keeper",
    text: "Herr Pohl holds the Hausbuch open on the landing like a hymn book. Last Saturday, in a careful hand: ‘Visitor, flat 4: Adenauer, Konrad. Purpose: social. Two nights.’ ‘I register,’ says Pohl. ‘Believing is your department.’",
    choices: [
      { key: "q", t: "Question flat 4", d: "Someone wrote it.", e: { g: 1, c: -1 }, r: "Flat 4 is a student with a typewriter and a sense of humour. He spells Adenauer correctly. That alone takes two hours of questions." },
      { key: "strike", t: "Strike the entry", d: "With a ruler. Neatly.", e: { c: 1 }, r: "You strike it out with a ruler. Pohl adds below: ‘Entry struck by the organs, 14.10.61.’ The Hausbuch now records that it was there." },
      { key: "up", t: "Report it upstairs", d: "Let the Verwaltung decide.", e: { g: 2 }, r: "The Verwaltung does not find it funny. It sends a form asking for the visitor's date of birth." },
    ] },
  vol1: { id: "vol1", talk: "bench62", via: "gezin", title: "Two pensioners and a dachshund", who: "Kollwitzplatz, the bench by the sandpit",
    text: "Frau Grabowski, sixty-four, and Herr Mundt, sixty-six, retired from the trams with a stopwatch round his neck, are waiting on the bench with a dachshund. ‘We've been watching the square since August,’ she says. ‘For the Republic. Somebody has to, and you're never here.’",
    choices: [
      { key: "test", t: "Set them a test", d: "Follow the postman. Report back.", e: { xp: 3 }, fx: S => { tw(S).vol = "test"; }, r: "Mundt starts his stopwatch. Frau Grabowski puts on a hat with a veil. The dachshund, Lotte, is already looking at the postman." },
      { key: "home", t: "Send them home", d: "Kindly. With thanks.", e: { c: 1 }, fx: (S, A) => { tw(S).vol = "home"; A.qEnd("vol1"); }, r: "‘Home,’ says Frau Grabowski, ‘is where we see the most.’ They go. They will be back. They live opposite." },
      { key: "signed", t: "Sign them both", d: "Two GIs, no training.", e: { g: 2, c: -2 }, fx: S => { tw(S).vol = "signed"; S.stats.recruits++; }, r: "GI „Dackel“ and GI „Stoppuhr“. Mundt asks if there is a uniform. There isn't. He looks at you as if you had cancelled Christmas." },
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
  u1: { id: "u1", talk: "counter76", via: "dossier", title: "A question at the counter", who: "September 1962",
    dyn: S => {
      const k = kidOf(S), d = (S.tunnel || {}).dead;
      const T = {
        monika: "Monika Wendt, twenty-two, has typed for the Kreisdienststelle since spring. Neat collar, FDJ badge. ‘My father died on duty in 1962, Genosse Oberleutnant. Nobody has ever said how. I don't want a medal. I want a page.’",
        peterE: d === "Bernd Kalinke" ? "A boy of fifteen at the front desk, cap in his hands. ‘Peter Brenner. My mother keeps a Western newspaper cutting in her sewing box. Bernd Kalinke, twenty-two. She says he was nobody.’ He looks at the floor. ‘She doesn't say that about anybody else.’"
          : "A boy of fifteen at the front desk, school satchel, his grandmother's address on a slip. ‘Peter Brenner. My mother's death certificate says accident, Bernauer Straße, September 1962.’ He puts it on the counter. ‘You can't have an accident on Bernauer Straße. It's a wall.’",
        peterW: "The Vopo has kept him in the patrol car for an hour: Peter Brenner, fifteen, a West Berlin day visa, jeans, a bunch of tulips. ‘I only wanted to see the house. My father died behind it.’ The flowers are wilting. Can he go home?",
        sabine: "Sabine Lenz, thirteen, red Pioneer scarf, an exercise book: ‘My father, a hero of the border’. The competition closes in May. ‘The newspaper says agents of the West. I need one real detail, Genosse. The others all have one.’",
      };
      return { text: T[k], N: KID[k].N };
    },
    text: "",
    choices: [
      { key: "lie", t: "The official version", d: "What the newspaper said.", e: { g: 2, c: -4 }, fx: S => { tw(S).u1 = "lie"; }, r: "{N} writes it down, word for word, and says thank you. Nobody has ever thanked you for that version before." },
      { key: "file", t: "Open an OPK", d: "‘The matter is closed.’ Then a card.", e: { g: 4, c: -6 }, fx: S => { tw(S).u1 = "file"; }, r: "OPK „Frage“: a new card in your cupboard. {N} doesn't know it exists. That is what cards are for." },
      { key: "meet", t: "Meet off the books", d: "Thursday. The bench by the sandpit.", e: { c: 3, d: 6 }, fx: S => { tw(S).u1 = "meet"; }, r: "‘Thursday, Kollwitzplatz, by the sandpit,’ you say quietly. {N} looks at you as if you had spoken a foreign language, and nods." },
    ] },
  u1home: { id: "u1home", talk: "iron76", via: "gezin", title: "The ironing", who: "Katrin",
    dyn: S => ({ N: kidN(S), X: isK(S, "katrin") ? "‘" + kidN(S) + ",’ she says, before you have said the name. ‘You said it in your sleep.’ You don't talk in your sleep." : "‘And the name?’ You tell her. She irons a crease into a small shirt and doesn't take it out." }),
    text: "Katrin is ironing Jens's things with the radio on. ‘Something happened at work. You've buttered the same slice twice.’ She doesn't look up.",
    choices: [
      { key: "told", t: "Tell her about it", d: "A child, a question, 1962.", e: { fam: 2, d: 1 }, fx: S => clue(S, "katrin3", "katrin", isK(S, "katrin") ? `April 1976: Katrin knew the name ${kidN(S)} before you said it. ‘You said it in your sleep.’` : `April 1976: you told Katrin about ${kidN(S)}. She asked for the name.`), r: "{X}" },
      { key: "work", t: "‘Nothing. Work.’", d: "She knows that word.", e: { fam: -2 }, r: "She folds the shirt. ‘Work,’ she repeats, the way you'd repeat a price." },
    ] },
  tel: { id: "tel", talk: "phone76", scene: { ix: "op", op: { room: "flat", figs: [{ fig: "fig_burger", at: [0.5, -1.0], ry: -0.3 }] } }, via: "gezin", title: "The telephone", who: "Erich Pohl, 60, your neighbour",
    dyn: S => isK(S, "pohl")
      ? { text: "Herr Pohl has a telephone. A grey W63 on a crocheted mat, installed last week after eight years on the list. ‘Two men from the Post, Genosse. In a week. Ring me sometime. Nobody has the number.’", X: "‘Persistence, Genosse.’ He dusts the receiver with his sleeve. The number isn't in any directory you know.", Y: "You ring at four. He answers on the first ring, as if he had been sitting beside it. He had." }
      : { text: "Herr Pohl has been on the list for a telephone since 1968 and writes to the Deutsche Post every month. ‘Eight years, Genosse. Lenin had a telephone in 1918. I only want to ring the BVB when the 46 is late.’", X: "‘I haven't. Write that down for me, would you? You write things down.’", Y: "‘When I have one,’ he says, ‘you'll be the first I ring. Then the Post, to complain.’" },
    text: "",
    choices: [
      { key: "ask", t: "‘How did you manage?’", d: "Ask him.", e: {}, fx: S => clue(S, "pohl3", "pohl", isK(S, "pohl") ? "1976: Pohl got a telephone within a week, after eight years on the list. Two men from the Post." : "1976: Pohl has been on the list for a telephone since 1968. Still nothing."), r: "{X}" },
      { key: "ring", t: "Promise to ring him", d: "From the office. Once.", e: { fam: 1 }, fx: S => clue(S, "pohl3", "pohl", isK(S, "pohl") ? "1976: Pohl got a telephone within a week, after eight years on the list. Two men from the Post." : "1976: Pohl has been on the list for a telephone since 1968. Still nothing."), r: "{Y}" },
    ] },
  u2: { id: "u2", talk: "drawer76", via: "dossier", title: "Ten to four", who: "Kessler's bottom drawer",
    trace: { find: "folder", e: { g: -2, d: 2 }, more: "Kessler keeps that drawer the way he keeps his Skat scores, and something in it has moved." },
    text: "The grey folder is thin: your report, a post-mortem, a list of names. Kessler's meeting ends at four. It is ten to. Somewhere in the building a typewriter stops, and starts again.",
    choices: [
      { key: "copy", t: "Type out a copy", d: "Twenty minutes' work. Ten left.", e: { c: 3, d: 8 }, flag: "folderCopy", fx: S => { tw(S).copy = true; }, r: "You type it out in nine minutes, with two mistakes you leave in. At home, the copy goes behind the boiler." },
      { key: "back", t: "Put it all back", d: "Exactly as it was.", e: { g: 1 }, r: "The lock that hasn't worked since 1971 doesn't work today either. Kessler comes back at four, smelling of Party meeting." },
      { key: "ask", t: "Ask Kessler about it", d: "He'll know you looked.", e: { g: -2, d: 4 }, flag: "folderAsk", r: "‘You opened my drawer.’ Kessler pours two Nordhäuser. ‘Good. Now we both know what's in it. That's how families work, Genosse.’" },
    ] },
  spandau: { id: "spandau", talk: "spandau76", via: "gezin", title: "A parcel for Spandau", who: "Kollwitzplatz, Sunday, eleven",
    text: "Kessler's parcel is the size of a shoebox, wrapped in Neues Deutschland. ‘She'll be on the bench. Don't speak to her.’ She is: grey hair, a camel coat, a West Berlin day visa folded in her glove. She looks like him, round the eyes.",
    choices: [
      { key: "leave", t: "Leave it on the bench", d: "And walk on.", e: { c: 2 }, flag: "kesslerParcel", r: "Behind you a clasp opens and shuts. On Monday Kessler calls you by your first name, once, by mistake, and then not again." },
      { key: "look", t: "Look inside first", d: "It's your district.", e: { d: 2 }, flag: "kesslerParcel", r: "Under the newspaper: a photograph of two children on a beach, 1938, and a jar of Spreewald gherkins. You wrap it up again, badly." },
      { key: "report", t: "Report the contact", d: "West contact. Rules are rules.", e: { g: 6, c: -8 }, flag: "kesslerReported76", r: "She is turned back at Friedrichstraße the next month, no reason given. Kessler never asks you for anything again." },
    ] },
  vol2: { id: "vol2", talk: "banana76", via: "gezin", title: "Operation Banana", who: "Frau Grabowski, 78, and Herr Mundt, 80",
    text: "Same bench, fourteen years later, a new dachshund called Lotte II. ‘Forty-eight boxes of bananas delivered on Tuesday,’ says Mundt. ‘Twelve on the shelf. We counted from the bus shelter.’ Frau Grabowski: ‘This is your Republic, Genosse. Find the other thirty-six.’",
    choices: [
      { key: "on", t: "‘I'll look into it.’", d: "You will, too.", e: { xp: 3 }, r: "Mundt starts his stopwatch, for luck. Lotte II barks at a man carrying a long paper bag. The bag is full of leeks." },
      { key: "off", t: "‘Bananas aren't my department.’", d: "Everything is your department.", e: { c: 1 }, fx: (S, A) => A.qEnd("vol2"), r: "‘Everything is your department,’ says Frau Grabowski. ‘That's what you told us in 1962.’ She is right. You did." },
    ] },
  vol2b: { id: "vol2b", via: "gezin", title: "The queue", who: "The Kaufhalle, Tuesday",
    text: "Forty people, one door. The woman in front of you says Tuesday, six o'clock, the back door, a Wartburg with a tarpaulin. The man behind says the Wartburg belongs to someone ‘high up’. Nobody says how high.",
    choices: [{ t: "Go round the back", d: "The storeroom door is ajar.", e: {}, r: "The back door has a padlock that is only for show. In this district, most of them are." }] },
  vol2c: { id: "vol2c", talk: "store76", scene: { ix: "op", op: { room: "store", props: [{ k: "crates", type: "crates", at: [-1.3, -1.4] }, { k: "c2", type: "crates", at: [-0.2, -1.8] }, { k: "ledger", type: "letters", at: [1.4, -1.2] }, { k: "calendar", type: "calendar", at: [0.2, -2.05] }], figs: [{ fig: "fig_burgeres", at: [0.6, -0.9], ry: -0.4 }] } }, via: "dossier", title: "Thirty-six boxes", who: "The Kaufhalle storeroom",
    trace: { find: "store", e: { bu: -2 }, more: "By Wednesday the storeroom has a second padlock. The manager tells the queue it was the two pensioners from the square. They do not deny it." },
    text: "The manager's list, in biro: ‘Bückware, Tuesday. SED district office 12. Poliklinik 6. Sports club 6. Kreisdienststelle MfS 12.’ Your own office. Kessler's secretary collects them on Wednesdays. You've eaten some.",
    choices: [
      { key: "close", t: "Close the ring", d: "Including your own office.", e: { g: -4, c: 4 }, flag: "bananaClosed", r: "All forty-eight boxes go on the shelf. The queue reaches the tram stop. Kessler's secretary doesn't speak to you until Christmas." },
      { key: "take", t: "Take your twelve", d: "And say nothing.", e: { g: 2, c: -3 }, r: "You carry a box back to the office yourself. Kessler takes two and looks at you as if you had finally understood something." },
      { key: "weather", t: "Tell them it's the weather", d: "Bad harvest. In Ecuador.", e: { c: -1 }, flag: "bananaWeather", r: "‘Ecuador,’ says Mundt, and writes it down. Frau Grabowski says nothing. She has seen the Wartburg too." },
    ] },
  u3list: { id: "u3list", talk: "list76", via: "dossier", title: "The list", who: "IM copy, VEB Bergmann-Borsig",
    text: "The IM's copy is the fourth carbon on onion-skin, barely legible: the writers' letter, then a column of new names from the turbine shop. The fourth from the bottom is in a draughtsman's neat capitals. It is your surname.",
    choices: [
      { key: "full", t: "Pass it on, complete", d: "Every name. His too.", e: { g: 5, c: -6, fam: -3 }, flag: "thomasListed", fx: (S, A) => { A.log("thomas", "Signed for Biermann; named in an IM report (1976)"); A.pages("thomas", 6); }, r: "The list goes up with twenty-six names. Kessler counts them twice and stops at the fourth from the bottom. He says nothing." },
      { key: "gap", t: "Retype it without him", d: "Twenty-five names. One gap.", e: { c: 4, d: 10 }, flag: "thomasCovered", r: "Twenty-five names on your own machine. Your ribbon is fresher than the IM's. Anyone who held both copies would see it." },
      { key: "first", t: "Talk to him first", d: "Tonight. The list in your pocket.", e: { fam: 2 }, flag: "thomasAsk", r: "The copy goes into your inside pocket. It weighs nothing. You feel it all the way to Lychener Straße." },
    ] },
  u3thomas: { id: "u3thomas", talk: "tenth76", via: "gezin", person: "thomas", title: "A tenth of a millimetre", who: "Thomas, your brother, 39",
    dyn: S => ({ N: kidN(S) }),
    text: "Thomas, at the kitchen table, drawing a turbine blade to a tenth of a millimetre. ‘{N} came to see me. Herta Schulz gave out my name. I said: ask my brother, he writes everything down.’ He doesn't look up. ‘And no. My name stays on.’",
    choices: [
      { key: "off", t: "‘Take your name off’", d: "Or I can't help you.", e: { fam: -4, g: 2 }, r: "‘You've never helped me, Herr Oberleutnant. You've managed me.’ He goes back to his tenth of a millimetre." },
      { key: "deal", t: "‘Keep the child out’", d: "And I'll keep your name out.", e: { c: -3, d: 6 }, flag: "thomasDeal", r: "‘A trade,’ says Thomas, and shakes your hand. He has never shaken your hand before. It is not a compliment." },
      { key: "truth", t: "Tell him about the folder", d: "What is in Kessler's drawer.", e: { fam: 5, c: 4, d: 10 }, flag: "thomasTruth", r: "He listens without drawing. When you have finished he sharpens his pencil, very slowly, to a point that would go through the paper." },
    ] },
  u4: { id: "u4", talk: "turbine76", via: "dossier", person: "thomas", title: "OPK „Turbine“", who: "Major Kessler",
    dyn: S => ({ text: (S.flags.thomasCovered ? "‘Your list had a gap,’ Kessler says. ‘The IM's copy didn't.’ " : "") + "He puts a new folder on your desk: OPK „Turbine“. ‘Your brother signed for a man who sings in Cologne. A Maßnahmeplan by Christmas, {R}. Or tell me why you can't.’" }),
    text: "",
    choices: [
      { key: "plan", t: "Write the plan", d: "Transfer. No travel. No promotion.", e: { g: 8, c: -10, fam: -8 }, flag: "thomasPlan", fx: (S, A) => A.log("thomas", "OPK „Turbine“: moved from the drawing office to the test bay (1977)"), r: "In January Thomas moves from the drawing office to the test bay. He is better at it than anyone. Nobody is allowed to say so." },
      { key: "soft", t: "Write one that fails", d: "Measures nobody can carry out.", e: { c: 4, d: 12 }, flag: "thomasSoft", r: "Your plan needs three IMs who don't exist and a works director who is on holiday. Kessler reads it slowly. ‘Christmas,’ he says. ‘I'll give you that.’" },
      { key: "recuse", t: "‘He's my brother.’", d: "Hand the folder to someone else.", e: { g: -4, c: 2 }, flag: "thomasRecuse", fx: (S, A) => A.log("thomas", "OPK „Turbine“, handled by another officer (1977)"), r: "Kessler gives the folder to a younger man. His plan is twice as long as yours would have been, and half as clever." },
      { key: "leave", t: "Tell him to leave", d: "An exit application, before it starts.", e: { fam: 3, d: 16 }, flag: "thomasLeave", r: "‘You leave,’ says Thomas. ‘I live here.’ He tears the form in half and gives you one half, as a receipt." },
    ] },
  u4gerd: { id: "u4gerd", talk: "wiring76", via: "gezin", title: "The doorbell", who: "Gerd Mahlow, 38, electrician",
    dyn: S => isK(S, "gerd")
      ? { text: "Gerd Mahlow on your landing with a toolbag, smelling of solder. ‘The Wohnungsverwaltung sent me to check your wiring.’ He presses your bell. It rings. ‘Same fuse as ever, you,’ he says. ‘Some things don't change.’", X: "He works for an hour in the hall cupboard and leaves without a bill. Herta says nobody in the house asked for an electrician.", C: "December 1976: Gerd came to check your wiring. ‘The Wohnungsverwaltung sent me.’ Nobody in the house had asked." }
      : { text: "Gerd Mahlow on your landing with a toolbag, smelling of solder. ‘The lift next door again. Thought I'd say hello.’ He presses your bell. It rings. ‘Same fuse as ever, you,’ he says. ‘Some things don't change.’", X: "He drinks a beer in the kitchen, mends the lamp Katrin has complained about for a year, and leaves without a bill.", C: "December 1976: Gerd dropped by while fixing the lift next door." },
    text: "",
    choices: [
      { key: "in", t: "Let him in", d: "He knows wiring.", e: { fam: 1 }, fx: (S, A, ctx) => clue(S, "gerd2", "gerd", ctx.C), r: "{X}" },
      { key: "out", t: "‘Another time, Gerd.’", d: "Keep the door half shut.", e: {}, fx: (S, A, ctx) => clue(S, "gerd2", "gerd", ctx.C), r: "‘Another time,’ he agrees. ‘I had a mark on that.’" },
    ] },
  u5: { id: "u5", talk: "bench77", via: "gezin", title: "The bench", who: "Kollwitzplatz, Saturday",
    dyn: S => { const k = kidOf(S); return { N: KID[k].N, text: `{N} is on the bench by the sandpit with two cups of Kaffee-Mix from the kiosk. ‘It tastes of peas,’ {N} says, and hands you one. Then: ‘${{ monika: "I've been in the Registry a year. I can read a filing number. Whose rifle was it?", peterE: "Your brother says there was a man at the window opposite. Were you the man?", peterW: "Your brother says there was a man at the window opposite. Were you the man?", sabine: "The others got their detail from the newspaper. Mine has to be true. Were you there?" }[k]}’` }; },
    text: "",
    choices: [
      { key: "truth", t: "Tell the truth", d: "All of it. Whatever it costs.", e: { c: 8, d: 12 }, flag: "childTruth", fx: S => { tw(S).told = "truth"; }, r: "You tell it in the order it happened. {N} doesn't cry, or write anything down. At the end: ‘Thank you.’ It is worse than anything else {N} could have said." },
      { key: "blame", t: "Give another name", d: "Kessler's. Or a dead man's.", e: { c: -6, g: 2 }, flag: "childBlame", fx: S => { tw(S).told = "blame"; }, r: "{N} believes you. That is the worst of it: how easily. The cup of Kaffee-Mix goes cold on the bench between you." },
      { key: "silent", t: "Say nothing", d: "Drink the Kaffee-Mix.", e: { d: 2 }, flag: "childSilent", fx: S => { tw(S).told = "none"; }, r: "‘Then I'll keep asking,’ {N} says, and leaves the cup on the bench, full." },
    ] },
  brandt: { id: "brandt", talk: "brandt77", scene: { ix: "op", op: { room: "flat", props: [{ k: "door", type: "door", at: [-1.4, -2.04] }, { k: "kitchen", type: "kitchen", at: [1.4, -1.85] }, { k: "bucket", type: "bucket", at: [-0.8, -1.2] }], figs: [{ fig: "fig_arbeider", at: [-1.1, -1.5], ry: 0.5 }] } }, via: "gezin", person: "brandt", title: "Brandt's flat", who: "Dieter Brandt, mechanic",
    trace: { find: "brandt", e: { d: 2 }, more: "He looks round his kitchen, then at you. ‘Next time knock. I'd have made coffee. Real coffee, for a guest.’" },
    text: "Dieter Brandt, on the stairs with a bucket of plaster. ‘I pay the rent. They take it. Every month since 1975. In any other country that's a contract.’ He puts the bucket down. ‘In this one it's a crime with receipts.’",
    choices: [
      { key: "evict", t: "Evict him", d: "The KWV wants its flat back.", e: { g: 3, c: -2 }, r: "The KWV gives the flat to a family off the list. They find it tiled, painted and plumbed, and send Brandt a bottle of Rotkäppchen, anonymously." },
      { key: "legal", t: "Legalise it", d: "One form. Your signature.", e: { c: 2, g: -1 }, flag: "brandtFlat", r: "The KWV is delighted: a tenant who pays. A week later it sends Brandt a bill for the tiles it didn't lay." },
      { key: "fine", t: "Fine him", d: "Schwarzwohnen. A hundred marks.", e: { g: 2 }, r: "He pays the fine in coins. Then he pays the August rent, also in coins, to the KWV, which takes it." },
    ] },
  vol3: { id: "vol3", talk: "coffee77", via: "gezin", title: "Payment in kind", who: "Frau Grabowski and Herr Mundt",
    text: "The note is on the back of a Kaffee-Mix label: ‘Reports suspended. Fifteen years of observation, unpaid. We are not asking for money. We are pensioners, not mercenaries. One packet of real coffee, under the bench, Sunday. Then we resume.’",
    choices: [
      { key: "pay", t: "Pay them", d: "Jacobs, from a confiscated Westpaket.", e: { fam: -1 }, fx: S => { tw(S).volPaid = true; }, r: "Abteilung M keeps a shelf of confiscated parcels. Nobody counts that shelf. Everybody uses it. Now so do you." },
      { key: "refuse", t: "Refuse", d: "The Republic doesn't pay in coffee.", e: { c: 1 }, fx: (S, A) => { tw(S).volPaid = false; A.qEnd("vol3"); }, r: "On Monday the bench has a new sign, painted by hand: ‘Closed for coffee.’ Lotte II sits under it." },
    ] },
  vol3b: { id: "vol3b", via: "gezin", title: "Under the bench", who: "Kollwitzplatz, Sunday",
    text: "You sit, put the packet under the bench, and read Neues Deutschland for five minutes, as instructed. Lotte II comes, sniffs the packet, and carries it away in her mouth across the square, like a retriever.",
    choices: [{ t: "Wait for the report", d: "It comes Monday.", e: { xp: 4 }, r: "Monday: ‘Reports resumed. Coffee satisfactory. A man on the second floor of number 40 receives too many parcels.’ They are very good, these two." }] },
  // u6: het kind op Republiktag, per variant
  u6peterE: { id: "u6peterE", talk: "alex77", via: "dossier", title: "Keibelstraße", who: "List of persons detained, 7.10.77",
    text: "On the list from Keibelstraße, between two apprentices: Peter Brenner, sixteen, ‘chanted hostile slogans’. In the photograph he has a split lip and is looking straight at the camera, as if he knows who will read it.",
    choices: [
      { key: "freed", t: "Get him released", d: "One phone call. Your name on it.", e: { c: 4, d: 8 }, fx: S => { tw(S).kidEnd = "freed"; }, r: "He is out by morning. At the door he asks the duty officer who rang. The duty officer has a son, and tells him." },
      { key: "court", t: "Let the court decide", d: "§215. Like the others.", e: { g: 4, c: -6 }, fx: S => { tw(S).kidEnd = "court"; }, r: "Eight months, suspended. It goes into his school record, where it will stay for as long as there is a Republic." },
      { key: "im", t: "Recruit him", d: "IM, or the cell.", e: { g: 6, c: -12 }, fx: S => { tw(S).kidEnd = "im"; S.stats.recruits++; }, r: "He signs, and chooses his own code name: „Kalinke“. Nobody at Keibelstraße understands why you go pale." },
    ] },
  u6peterW: { id: "u6peterW", talk: "alex77", via: "dossier", title: "Friedrichstraße", who: "Passkontrolleinheit, Friedrichstraße",
    text: "Peter Brenner, sixteen, West Berlin, has come over five times since the spring. Each time he walks to the sign that says Grenzgebiet and stands there. The Passkontrolle asks whether he should be refused entry from now on.",
    choices: [
      { key: "ban", t: "Refuse him entry", d: "No reason given. None needed.", e: { g: 3, c: -4 }, fx: S => { tw(S).kidEnd = "ban"; }, r: "He tries twice more and is turned back at the barrier. Then he stops coming. The chrysanthemums keep coming, by post, to number 9, which has no letterbox." },
      { key: "free", t: "Let him come", d: "He only looks.", e: { c: 4, d: 6 }, fx: S => { tw(S).kidEnd = "free"; }, r: "He keeps coming. On the sixth visit he leaves the flowers at the sign. A Grenzer picks them up, looks round, and puts them in a bucket of water." },
      { key: "im", t: "Have him approached", d: "A friendly man, a coffee.", e: { g: 6, c: -10 }, fx: S => { tw(S).kidEnd = "im"; }, r: "A friendly man at Friedrichstraße offers him coffee and a shorter queue. He takes the coffee. He is sixteen." },
    ] },
  u6monika: { id: "u6monika", talk: "alex77", via: "dossier", title: "The duty roster", who: "Monika Wendt, typist",
    text: "Monika Wendt has typed the Alexanderplatz lists all night. At seven she brings you a copy, and with it, by mistake that isn't, the duty roster for September 1962. One name is underlined twice. ‘I'm a good typist,’ she says. ‘I read what I type.’",
    choices: [
      { key: "moved", t: "Have her transferred", d: "Konsum headquarters. Invoices.", e: { g: 4, c: -6 }, fx: S => { tw(S).kidEnd = "moved"; }, r: "She is moved to the Konsum headquarters in Lichtenberg, typing invoices. Her New Year card does not arrive." },
      { key: "read", t: "Let her read the file", d: "One hour. Your desk.", e: { c: 6, d: 14 }, fx: S => { tw(S).kidEnd = "read"; }, r: "She reads it at your desk while you smoke at the window. Then she squares the edges and says ‘Thank you, Genosse,’ as if for a form." },
      { key: "im", t: "Make her an IM", d: "She's already in the building.", e: { g: 6, c: -10 }, fx: S => { tw(S).kidEnd = "im"; S.stats.recruits++; }, r: "She signs as IM „Stenotypistin“. Her reports are flawless. Most of them are about you." },
    ] },
  u6sabine: { id: "u6sabine", talk: "alex77", via: "dossier", title: "The prize", who: "Pioneer group ‘Achim Lenz’",
    text: "On Republic Day her FDJ group marched through the district. Sabine Lenz, fourteen, in a blue shirt now, carried her father's photograph. Her essay won. The prize is a visit to the Kreisdienststelle, to meet the comrade who was there.",
    choices: [
      { key: "line", t: "Give her one true line", d: "Not all of it. One line.", e: { c: 6, d: 10 }, fx: S => { tw(S).kidEnd = "line"; }, r: "‘He had asked for leave that weekend,’ you say. She writes it down. It is the only true sentence in the whole competition." },
      { key: "pin", t: "Give her the pin", d: "The official story, with a photograph.", e: { g: 4, c: -4 }, fx: S => { tw(S).kidEnd = "pin"; }, r: "A pin, and a photograph of the two of you in the district supplement of the paper. She keeps the cutting for thirteen years." },
      { key: "none", t: "Be unavailable", d: "‘The comrade is in a meeting.’", e: { g: -1 }, fx: S => { tw(S).kidEnd = "none"; }, r: "She waits in the corridor for forty minutes in her blue shirt, then goes home with the certificate rolled up very tight." },
    ] },
  u5b: { id: "u5b", via: "gezin", person: "pohl", talk: "pohl77", title: "Eingaben", who: "Erich Pohl, your neighbour", scene: { ix: "op", op: { room: "flat", figs: [{ fig: "fig_burger", at: [0.5, -1.0], ry: -0.3 }, { fig: "fig_burger", kid: true, at: [-0.2, -1.1], ry: 0.3 }] } }, text: "", choices: [] },
  u6box: { id: "u6box", talk: "box77", via: "dossier", title: "Abteilung XII", who: "Major Kessler",
    text: "Kessler is packing the grey folder into an archive box. ‘Fifteen years is enough for a drawer. Abteilung XII can have it.’ In the corridor a young man waiting for an interview holds the door for you, and reads the label upside down.",
    choices: [
      { key: "carry", t: "Carry it out yourself", d: "It's your report.", e: {}, fx: S => { tw(S).archived = true; }, r: "The box goes to the archive with a number and no name. The young man's name, you learn an hour later, is Rüdiger Fuchs." },
      { key: "keep", t: "Keep one page back", d: "Your report. Nobody counts pages.", e: { c: 2, d: 8 }, flag: "report62Kept", fx: S => { tw(S).archived = true; tw(S).keptPage = true; }, r: "One page less. You feel it in your coat like a second wallet. The young man by the door, you learn later, is called Fuchs." },
    ] },

  // ---------- Akte III · Akte Tunnel (Q3) ----------
  v1: { id: "v1", via: "gezin", talk: "return83", title: "Return address", who: "September 1962, twenty-one years on", text: "", choices: [] },
  // spoor C · W5 (talksW.js); „no“ sluit de Vorgang
  w76a: { id: "w76a", talk: "west76in", scene: "office", via: "dossier", title: "A second pair of hands", who: "Kessler and a man from the railway", text: "", choices: [{ key: "go" }, { key: "no", fx: (S, A) => A.qEnd("w76") }] },
  w76c: { id: "w76c", talk: "west76out", scene: "office", via: "dossier", title: "Travel report", who: "Kessler, the same evening", text: "", choices: [] },
  w87a: { id: "w87a", talk: "west87in", scene: "office", via: "dossier", title: "Twenty-two singers", who: "Kessler and Herr Böttcher", text: "", choices: [{ key: "go" }, { key: "no", fx: (S, A) => A.qEnd("w87") }] },
  w87c: { id: "w87c", talk: "west87out", scene: "office", via: "dossier", title: "Twenty-two, or twenty-one", who: "Kessler, the same night", text: "", choices: [] },
  cocci1: { id: "cocci1", talk: "copy85", scene: "office", via: "dossier", title: "Grenzverletzung", who: "PKE Bornholmer Straße, copy for information",
    text: "On the night of 21 to 22 February a Cocker Spaniel fell from a viewing platform in Reinickendorf, on the Western side, into the border installations. The Grenztruppen took it into custody. The Bezirkstierarzt of the Magistrat examined it. On 22 February, at the Bornholmer Straße crossing, it was handed back to the West Berlin police. The head of the Passkontrolleinheit recorded the hand-over minute by minute. The PKE photographed it.\n\nClipped to the copy: the photographs, and his pencil notes. Kessler wants a fair copy for the Kreisdienststelle file, typed, today. ‘The crossing is in our Kreis. So is the paperwork.’",
    choices: [
      { key: "feed", t: "Feed in the paper", d: "Two sheets, one carbon. Kessler's meeting is at three.", r: "The notes are in the order the pencil remembered them, not the order things happened. The clock on the wall does not care." },
      { key: "why", t: "Ask why a dog needs a file", d: "Out loud.", e: { c: 2, g: -1 }, r: "Kessler does not look up. ‘It crossed the state border without papers. What would you call it?’" },
    ] },
  cocci2: { id: "cocci2", talk: "dog85", scene: "office", via: "dossier", title: "Einfacher Polizeibeamter", who: "Kessler, after his meeting",
    text: "One line in the notes has Kessler's pencil next to it. At the hand-over a West Berlin officer asked that, next time, nobody take photographs. He was, he said, only an ‘einfacher Polizeibeamter’, not an official representative of the West Berlin Senat.\n\n‘Next time,’ says Kessler. ‘He expects more dogs.’ He wants to know what goes in the covering note.",
    choices: [
      { key: "note", t: "Note it, and nothing else", d: "He asked. It is written down.", e: { g: 1 }, r: "One line in the covering note, no adjectives. The photographs go into an envelope with the date on it. What became of the dog is not in the file." },
      { key: "obst", t: "Call it obstruction", d: "‘An attempt to hinder the documentation.’ It reads well upstairs.", e: { g: 3, c: -2 }, r: "Kessler likes the phrase and initials it. The photographs had been taken anyway. What became of the dog is not in the file." },
      { key: "omit", t: "Leave it out", d: "A policeman with an opinion is not an incident.", e: { g: -1, c: 2 }, r: "Kessler reads the covering note, finds nothing about photographs, and says nothing either. The file on the dog is closed. What became of the dog is not in it." },
    ] },
  m25a: { id: "m25a", talk: "telex77", via: "dossier", title: "A foreign object", who: "Telex via the HA I liaison, Grenzregiment, 10.52",
    text: "Relayed by the HA I liaison at the Grenzregiment: ‘10.31. Ball, leather, brown, crossed the border installations from West Berlin. Now in the strip, approx. 25 m from the border marking. Three children, Western, two female, one male, waiting.’ Pinned underneath, on lined paper: ‘10.29. Ball. G. & M.’",
    choices: [
      { key: "go", t: "Go and measure it", d: "Kessler wants a figure, not an estimate.", e: {}, r: "‘Approximately,’ says Kessler, ‘is what the Grenztruppen write. We write numbers.’ He takes a tape measure from his drawer. HA I has signed you a pass." },
    ] },
  m25b: { id: "m25b", talk: "ball77", via: "dossier", title: "Report: one ball", who: "To Major Kessler",
    dyn: S => { const m = (S.tunnel || {}).m25 || {}, D = m.d ? m.d : "nothing", n = (m.pics || 0);
      return { Y: D, P: n === 2 ? "Two Lichtbilder, sharp." : n === 1 ? "One Lichtbild, sharp. One grey shape." : "Two grey shapes.", text: `The tape said ${D}. The telex says ‘approx. 25 m’. The Volunteers say 10.29, two minutes before the Grenztruppen. ${n === 2 ? "Two Lichtbilder, sharp." : n === 1 ? "One Lichtbild, sharp. One grey shape." : "Two grey shapes."} One line is left on the form: distance.` }; },
    text: "",
    choices: [
      { key: "tape", t: "Write what the tape said", d: "To the centimetre.", e: { g: 1 }, fx: S => { (S.tunnel.m25 = S.tunnel.m25 || {}).wrote = "tape"; }, r: "‘{Y},’ Kessler reads. ‘From the wall, not the marking.’ He corrects nothing. ‘Precise and wrong. The Grenztruppen can worry about the difference.’" },
      { key: "exact", t: "Write ‘25,00 m’", d: "The number everyone expects.", e: { g: 2, c: -1 }, fx: S => { (S.tunnel.m25 = S.tunnel.m25 || {}).wrote = "25"; }, r: "Nobody will measure it again. In fifteen years somebody will read this file, and the ball will still be 25,00 m from the West." },
      { key: "approx", t: "Write ‘approx. 25 m’", d: "Like the Grenztruppen.", e: { c: 1 }, fx: S => { (S.tunnel.m25 = S.tunnel.m25 || {}).wrote = "approx"; }, r: "Kessler sighs. ‘Then why did I lend you my tape?’ He initials it anyway. The Volunteers' note goes in the file too, two minutes ahead of everyone." },
    ] },
  hn1: { id: "hn1", talk: "krautz84", scene: { ix: "stairs" }, via: "gezin", title: "Mach mit!", who: "Frau Krautz, house community, Kollwitzstraße 12",
    text: "Frau Krautz, chair of the house community, has a clipboard and a dream: the Golden House Number. ‘Stairwell painted, courtyard planted, wall newspaper current. Number 14 got it last year. Number 14!’ Your name is already on her list, under ‘Paint (green)’.",
    choices: [
      { key: "yes", t: "Agree", d: "Green paint. From where?", e: { fam: 2 }, r: "‘Wonderful,’ says Frau Krautz, and ticks you. On the landing below, Herr Pohl says there hasn't been green paint since 1979." },
      { key: "no", t: "‘I work Saturdays.’", d: "Pull rank. Politely.", e: { c: -1 }, fx: (S, A) => A.qEnd("hn1"), r: "‘So does everybody,’ says Frau Krautz, and moves your name to ‘Courtyard (weeding)’, in ink." },
    ] },
  cast1: { id: "cast1", talk: "ideas83", scene: "office", via: "dossier", title: "Neuerervorschlag", who: "Circular, Neuererwesen", text: "", choices: [] },
  cast2: { id: "cast2", talk: "review83", scene: { ix: "op", op: { room: "office", figs: [{ fig: "fig_stasi", at: [0.6, -1.0], ry: -0.4 }, { fig: "fig_burger", at: [-0.6, -1.1], ry: 0.3 }] } }, via: "dossier", title: "Field test", who: "Hauptmann Wenzel, Operativ-Technischer Sektor", text: "", choices: [] },
  hn1b: { id: "hn1b", talk: "twotone84", scene: { ix: "stairs" }, via: "gezin", title: "Two-tone", who: "Kollwitzstraße 12, Saturday",
    text: "Saturday. The stairwell is Reichsbahn green from the ground floor to the third, then Western white to the top, because Pohl's tins ran out. Frau Krautz stands in the courtyard and looks up at it the way people look at weather.",
    choices: [
      { key: "two", t: "Call it ‘two-tone’", d: "Modern. Intended.", e: { fam: 2 }, fx: S => { tw(S).house = "two"; }, r: "‘Two-tone,’ says Frau Krautz, and writes it on the form. In the jury's notes it will become ‘a bold contrast’." },
      { key: "rep", t: "Report the Western paint", d: "Somebody had a Westpaket.", e: { g: 2, c: -3 }, fx: S => { tw(S).house = "rep"; }, r: "The tin goes on file. The white stays on the walls. Nobody can unpaint a stairwell, not even Abteilung M." },
    ] },
  v2: { id: "v2", via: "dossier", talk: "thesis84", title: "The signature", who: "Leutnant R. Fuchs, JHS Potsdam", scene: { ix: "op", op: { room: "archive", figs: [{ fig: "fig_burger", at: [0.6, -0.9], ry: -0.4 }, { fig: "fig_burgeres", at: [-0.7, -1.1], ry: 0.3 }] } }, trace: { find: "archive", e: { fu: 5, d: 2 }, more: "The archivist counts the pages back in and finds two out of order. She writes the time on her lending slip. Slips go to whoever asks." }, text: "", choices: [] },
  vol4: { id: "vol4", talk: "jar85", via: "gezin", title: "Preserved", who: "Frau Grabowski, 87, and Herr Mundt, 89",
    text: "Same bench. Lotte III asleep under it. Frau Grabowski holds up a jam jar with a yellow duster inside. ‘The postman's scent. We took it off the bench in 1962. Your dog men do this now. Mundt's nephew is one. We were first.’",
    choices: [
      { key: "take", t: "Accept the jar", d: "Take it to the office.", e: { xp: 3 }, r: "Mundt clicks his stopwatch. ‘Twenty-three years, two months.’ The jar is warm from her handbag." },
      { key: "retired", t: "‘The postman retired.’", d: "In 1979. To Thuringia.", e: { c: 1 }, fx: (S, A) => A.qEnd("vol4"), r: "‘Then he'll be easy to find,’ says Frau Grabowski. ‘Thuringia is mostly trees.’" },
    ] },
  vol4b: { id: "vol4b", via: "dossier", title: "The jar", who: "Kreisdienststelle, the cellar",
    text: "In the cellar there is a room of jars: yellow dusters, numbered, sealed, each one a person who once sat on a chair for ten minutes. Your volunteers' jar has no number. It has a label in two hands: ‘Postman. Bench. 1962.’",
    choices: [
      { t: "Give it a number", d: "File it with the others.", e: { g: 1 }, fx: S => { tw(S).jar = "filed"; }, r: "Jar 4412. The dog handler sniffs it himself, out of habit, and says it smells of 1962, which is to say of nothing at all." },
      { t: "Keep it on your desk", d: "As a paperweight.", e: { fam: 1 }, fx: S => { tw(S).jar = "desk"; }, r: "It holds down your reports until 1989. Fuchs asks about it once. ‘Evidence,’ you say. He doesn't ask again." },
    ] },
  hn2: { id: "hn2", talk: "jury86", scene: { ix: "stairs" }, via: "gezin", title: "Gold", who: "Frau Krautz, house community",
    text: "The jury awards Kollwitzstraße 12 the Golden House Number. Frau Krautz cries. In the minutes, under ‘particular merits’: ‘Exemplary vigilance in the house community.’ That's you. The house got gold because of you.",
    choices: [
      { key: "hang", t: "Hang it up", d: "It's the house's, not yours.", e: { fam: 2, c: -1 }, fx: S => { tw(S).house = "gold"; }, r: "The golden number goes up over the door. Within a week someone has scratched ‘Stasi’ under it, very small. Frau Krautz polishes round it." },
      { key: "back", t: "Give it back", d: "Ask for a recount.", e: { c: 3, g: -2 }, fx: S => { tw(S).house = "back"; }, r: "There is no form for giving back a Golden House Number. The district invents one. It takes four months. Number 14 gets it." },
      { key: "who", t: "Ask who wrote ‘vigilance’", d: "The jury chairman goes pink.", e: { d: 2 }, fx: S => { tw(S).house = "gold"; }, r: "‘It was suggested,’ says the chairman. He doesn't say by whom. He glances, briefly, at the Hausbuch." },
    ] },
  v3: { id: "v3", via: "dossier", talk: "chair87", title: "Exemplary case", who: "Oberleutnant Rüdiger Fuchs", scene: "office", text: "", choices: [] },
  vol5: { id: "vol5", talk: "linden87", scene: { ix: "op", op: { room: "office", figs: [{ fig: "fig_vopo", at: [0.7, -1.1], ry: -0.4 }, { fig: "fig_punk", at: [-1.4, -0.6], ry: 0.9 }, { fig: "fig_punk", at: [-1.5, 0.3], ry: 1.2 }, { fig: "fig_burgeres", at: [-0.5, -1.4], ry: 0.3 }, { fig: "fig_burger", at: [0.0, -1.6], ry: 0.1 }] } }, via: "telefoon", title: "Unter den Linden", who: "Volkspolizei, Unter den Linden",
    text: "In the Vopo station, among the punks: Frau Grabowski, eighty-nine, Herr Mundt, ninety-one, and Lotte III. ‘We were observing the youth,’ says Mundt. ‘Very loud. I timed the songs.’ His notebook: ‘Bowie, Heroes: six minutes ten. Hostile.’",
    choices: [
      { key: "sign", t: "Sign them out", d: "Your name, their release.", e: { c: 1 }, r: "A boy with a mohawk holds the door for Frau Grabowski. She thanks him and notes his description. Lotte III licks his boots." },
      { key: "leave", t: "Leave them overnight", d: "It might teach them.", e: { g: 1, fam: -1 }, r: "They are released at six, in good spirits. Mundt has timed the night: fourteen arrests, four an hour. ‘Inefficient.’ He posts you the figures." },
      { key: "ask", t: "Ask what they heard", d: "They were closer than you.", e: { xp: 3 }, r: "‘The Wall must go,’ says Frau Grabowski. ‘They sang it. I'm only reporting.’ She says it twice, to be accurate." },
    ] },
  hv1: { id: "hv1", talk: "hoa87", scene: { ix: "op", op: { room: "dorm", props: [{ k: "machine", type: "machine", at: [1.3, -1.6] }], figs: [{ fig: "fig_burgeres", at: [0.6, -0.7], ry: -0.4 }] } }, via: "dossier", title: "Two hundred pairs", who: "Nguyen Thi Hoa, 24, contract worker",
    text: "Nguyen Thi Hoa, twenty-four, four years at a clothing works in Lichtenberg, sews the same seam all day. At night she sews trousers for the Plattenbau, a hundred marks a pair. ‘My brother needs a bicycle,’ she says in careful German. ‘Your shops have none for us.’",
    choices: [
      { key: "take", t: "Confiscate the machine", d: "Unlicensed trade. By the book.", e: { g: 3, c: -4 }, fx: S => { tw(S).hoa = "taken"; }, r: "Two men carry the Veritas out. Hoa holds the door for them. The trousers stay on the bed. Nobody knows what to do with trousers." },
      { key: "customer", t: "Order a pair", d: "A hundred marks. Cash.", e: { c: 2, fam: 1 }, fx: S => { tw(S).hoa = "customer"; }, r: "She measures you with a tape and writes nothing down. The trousers fit better than anything you own. Katrin asks where they're from." },
      { key: "closed", t: "Close the complaint", d: "‘Noise. No findings.’", e: { c: 3, g: -1 }, fx: S => { tw(S).hoa = "closed"; }, r: "‘No findings,’ you write. The machines start again at ten. The neighbour who complained buys a pair in October." },
    ] },
  v4: { id: "v4", via: "gezin", talk: "socket88", title: "The capsule", who: "Your own flat", trace: { find: "flat", e: { fam: -3 }, more: "At five Katrin stops in the doorway, coat on, and looks at the room for a long time. Then she takes the coat off." }, text: "", choices: [] },
  v5: { id: "v5", via: "dossier", talk: "liebig88", title: "Before she comes back", who: "Abteilung 26", scene: { ix: "op", op: { room: "office", figs: [{ fig: "fig_burgeres", at: [0.5, -1.0], ry: -0.3 }] } }, text: "", choices: [] },
  hv2: { id: "hv2", talk: "hoa88", scene: { ix: "op", op: { room: "dorm", figs: [{ fig: "fig_burgeres", at: [0.9, -1.4], ry: -0.6 }] } }, via: "gezin", title: "The rule", who: "Nguyen Thi Hoa, room 412",
    dyn: S => ({ text: "Hoa, at the window of room 412, her coat buttoned over the baby. ‘The director says: the plane home, or the clinic. That is the agreement, between your country and mine.’ " + ({ taken: "Her sewing machine is still in your evidence room.", customer: "You are wearing her trousers.", closed: "She remembers that you wrote ‘no findings’." }[(S.tunnel || {}).hoa] || "") + " ‘You sign things here. Sign something.’" }),
    text: "",
    choices: [
      { key: "home", t: "Confirm the departure", d: "The agreement is the agreement.", e: { g: 3, c: -8 }, fx: S => { tw(S).hoa2 = "home"; }, r: "Schönefeld, a Tuesday. The crate will follow by sea. She doesn't look back, because there is nobody there to look at." },
      { key: "delay", t: "Lose the paperwork", d: "Until spring. Then longer.", e: { c: 6, d: 6 }, fx: S => { tw(S).hoa2 = "delay"; }, r: "Your memo needs three countersignatures. One signatory is on holiday until March. By March nobody at the works wants to be the one who signs." },
      { key: "church", t: "Send her to the church", d: "The Zion parish takes people in.", e: { c: 4, d: 4, g: -2 }, fx: S => { tw(S).hoa2 = "church"; }, r: "Pastor Kühn finds her a room above the parish hall. The works stops asking in January. Her daughter is born in April." },
    ] },
  v6: { id: "v6", via: "dossier", talk: "tally89", title: "The tally", who: "Oberleutnant Fuchs, polling station 112", scene: { ix: "op", op: { room: "gym", figs: [{ fig: "fig_burger", at: [0.9, -1.5], ry: -0.5 }, { fig: "fig_burger", at: [-0.7, -1.7], ry: 0.4 }, { fig: "fig_burgeres", at: [-3.4, -0.4], ry: 1.4 }, { fig: "fig_dominee", at: [-3.4, 0.6], ry: 1.5 }], cam: { pos: [0.3, 1.65, 1.9], look: [0, 1.15, -2.0], fitW: 4.2 } } }, text: "", choices: [] },
  vol6: { id: "vol6", talk: "west89", via: "gezin", title: "The other side", who: "Frau Grabowski, 91, and Herr Mundt, 93",
    text: "‘We've been allowed over since 1964,’ says Frau Grabowski. ‘Pensioners. We never went. Somebody had to watch the square.’ Mundt has packed a thermos and a stopwatch. ‘One day. To see what we've been missing. For the report.’",
    choices: [
      { key: "luck", t: "Wish them luck", d: "And follow. Discreetly.", e: { fam: 1 }, r: "‘Discreetly,’ says Frau Grabowski, and puts on the veil from 1962. It still works, in the sense that everybody looks at it." },
      { key: "stay", t: "‘Who'll watch the square?’", d: "Ask them to stay.", e: { c: 1 }, r: "‘Lotte III,’ says Mundt, and hands you the lead. They go anyway. You follow, with a dachshund." },
    ] },
  vol6b: { id: "vol6b", via: "dossier", title: "Report from abroad", who: "Frau Grabowski and Herr Mundt",
    text: "Their last report, on lined paper, in two hands. ‘West Berlin. Many bananas. Nobody queues, therefore nobody talks. Too loud, too bright. A man asked us for money for the U-Bahn. We gave him a mark of our welcome money. Recommendation: not yet.’",
    choices: [
      { t: "File it", d: "Their last report. Every word.", e: { g: 1 }, fx: S => { tw(S).volLast = "filed"; }, r: "It goes after the postman, the bananas and the coffee: twenty-seven years, four hundred pages, no arrests. The best file in the building." },
      { t: "Keep it", d: "Not for the Ministry.", e: { fam: 2 }, fx: S => { tw(S).volLast = "kept"; }, r: "You fold it into your wallet. In 1992 you show it to an archivist, who laughs, then stops laughing, then asks if she may copy it." },
    ] },
  v7: { id: "v7", via: "dossier", talk: "shred89", title: "Box 1977/0412", who: "Kessler's office, Saturday", scene: "office", text: "", choices: [] },
  v7home: { id: "v7home", via: "gezin", talk: "door89", title: "The door", who: "Kollwitzstraße 12, Saturday night", scene: { ix: "stairs" }, text: "", choices: [] },
  v1b: { id: "v1b", via: "gezin", talk: "drawing83", title: "Mein Vati", who: "Katrin and Jens, the kitchen", text: "", choices: [] },
  v2a: { id: "v2a", via: "gezin", talk: "exit84", title: "The application", who: "Thomas, Lychener Straße 40", scene: { ix: "op", op: { room: "flat", props: [{ k: "boxes", type: "crates", at: [-1.7, -1.3], ry: 0.2 }], figs: [{ fig: "fig_burger", at: [0.5, -1.0], ry: -0.3 }, { fig: "fig_burger", at: [-0.9, -0.6], ry: 0.5, kid: true }] } }, text: "", choices: [] },
  v3b: { id: "v3b", via: "dossier", talk: "debt87", title: "One for me", who: "Major Kessler, lunch", scene: { ix: "op", op: { room: "office", figs: [{ fig: "fig_stasi", at: [0.5, -1.0], ry: -0.3 }] } }, text: "", choices: [] },
  v4b: { id: "v4b", via: "gezin", talk: "fuse88", title: "Same fuse as ever", who: "Gerd Mahlow, the landing", scene: { ix: "stairs" }, text: "", choices: [] },
  v5b: { id: "v5b", via: "dossier", talk: "sister88", title: "Gisela", who: "Oberleutnant Fuchs, Weißer See", scene: { ix: "op", op: { room: "lake", figs: [{ fig: "fig_burger", at: [0.35, -0.85], ry: 0.25 }] } }, text: "", choices: [] },
  v8: { id: "v8", via: "gezin", talk: "candles89home", title: "Candles", who: "7 October 1989", text: "", choices: [] },
  // B4 · epiloog 1992
  ep1: { id: "ep1", via: "gezin", talk: "form92", title: "The form", who: "Katrin and Jens, the kitchen", text: "", choices: [] },
  ep2: { id: "ep2", via: "gezin", talk: "thomas92", title: "Thomas reads", who: "The queue outside the Records Authority", scene: { ix: "op", op: { room: "authority", figs: [{ fig: "fig_burger", at: [0.55, -0.9], ry: -0.3 }, { fig: "fig_vrouw", at: [-1.2, -0.9], ry: 0.4 }, { fig: "fig_arbeider", at: [-1.7, -0.35], ry: 0.8 }, { fig: "fig_burgeres", at: [-0.35, -1.45], ry: 0.1 }, { fig: "fig_burger", at: [1.5, -1.5], ry: -0.2 }] } }, text: "", choices: [] },
  ep3: { id: "ep3", via: "gezin", talk: "kid92", title: "One page", who: "The bench by the sandpit, Kollwitzplatz", text: "", choices: [] },
  ep4: { id: "ep4", via: "gezin", talk: "katrin92", title: "The kitchen", who: "Katrin, the kitchen", text: "", choices: [] },
  ep5: { id: "ep5", via: "gezin", talk: "fuchs92", title: "Risk assessment", who: "Fuchs, a café in Schöneberg", scene: { ix: "op", op: { room: "cafe", figs: [{ fig: "fig_burger", at: [0.2, -1.1], ry: -0.2 }] } }, text: "", choices: [] },
  ep6: { id: "ep6", via: "gezin", talk: "own92", title: "Your file", who: "The reading room", scene: S => (S.tunnel || {}).own92 === "not" ? "home" : { ix: "op", op: { room: "reading", figs: [{ fig: "fig_burgeres", at: [1.3, -1.6], ry: -0.5 }, { fig: "fig_burger", at: [-1.6, 0.4], ry: 2.8 }] } }, text: "", choices: [] },
  ep7: { id: "ep7", via: "gezin", talk: "kessler92", title: "Spandau", who: "Kessler, Spandau", scene: S => ({ ix: "op", op: { room: "flat", figs: [{ fig: "fig_stasi", at: [0.5, -1.0], ry: -0.3 }, ...(S.flags && S.flags.kesslerBetrayed88 ? [] : [{ fig: "fig_vrouw", at: [-1.5, -0.6], ry: 0.6 }])] } }), text: "", choices: [] },
  ep8: { id: "ep8", via: "gezin", talk: "writer92", title: "The fifth version", who: "December 1992", scene: S => ({ pohl: { ix: "stairs" }, kessler: { ix: "stairs" }, gerd: { ix: "op", op: { room: "store", figs: [{ fig: "fig_arbeider", at: [0.6, -1.2], ry: -0.4 }] } } })[(S.own || {}).keeper] || "home", text: "", choices: [] },
  v8b: { id: "v8b", via: "gezin", talk: "candles89", title: "Candles", who: "Gethsemanekirche, Stargarder Straße", scene: { ix: "op", op: { room: "church", figs: [{ fig: "fig_burger", kid: true, at: [0.7, -0.9], ry: -0.4 }, { fig: "fig_burgeres", at: [-1.4, -1.2], ry: 0.5 }, { fig: "fig_punk", at: [-0.6, -1.6], ry: 0.2 }, { fig: "fig_vrouw", at: [-1.8, 0.2], ry: 1.2 }, { fig: "fig_dominee", at: [0.2, -1.9], ry: 0 }, { fig: "fig_arbeider", at: [1.7, 0.6], ry: -1.4 }] } }, text: "", choices: [] },
  // spoor A · Zwei Wahrheiten (talksO.js)
  zw1: { id: "zw1", talk: "zwei76a", scene: "office", via: "dossier", title: "Two reports", who: "Kessler, Wenzel's informers", text: "", choices: [] },
  zw2: { id: "zw2", talk: "zwei76b", scene: { ix: "op", op: { room: "cafe", figs: [{ fig: "fig_vrouw", at: [0.4, -1.1], ry: -0.3 }, { fig: "fig_burger", at: [-1.5, -0.4], ry: 1.0 }, { fig: "fig_burgeres", at: [-1.1, -1.0], ry: 0.7 }] } }, via: "dossier", title: "At the bar", who: "Café Mosaik, three in the afternoon", text: "", choices: [] },
  zw3: { id: "zw3", talk: "zwei76c", scene: { ix: "op", op: { room: "flat", figs: [{ fig: "fig_burgeres", at: [0.5, -1.0], ry: -0.3 }] } }, via: "dossier", title: "Carbons", who: "Frau Gans, Lychener Straße 40", text: "", choices: [] },
  zw4: { id: "zw4", talk: "zwei76d", scene: "office", via: "dossier", title: "Sachstandsbericht", who: "Kessler, three sheets", text: "", choices: [] },
};

// ---------- doorzoeken (T5): wat er in de kelder van nr. 9 ligt ----------
// F5.6: formulieren op tijd (opsform.js). Velden met de juiste waarde (`ok` = index) en een droge terechtwijzing (`no`).
// F5.5-acties per Vorgang (25 metres). Coördinaten in de grensstrook (Akte II): Hinterlandmauer z 29, Kolonnenweg 33,6, Grenzmauer 38,3.
// scale: de wijk is ingedikt; 4,9 m in de wereld = ±25 m op het lint.
export const OPSDEF = {
  // V1 · 13 augustus 1961: één foto, en jij kiest waarvan. Wat erop staat, komt terug bij Thomas (talks1.js line61), in je rapport (t1rep) en bij Kessler (lunch61).
  crowd61: { kind: "photo", pick: 1, kicker: "Bernauer Straße · one picture", stage: "line61", eye: true, min: 1.2, max: 14, start: [-28.0, 25.7], look: [-28.3, 22.0],
    who: { thomas: { c: { n: "Thomas", fig: "fig_burger" }, face: "thomas", at: [-29.4, 23.9], ry: 2.7 } },
    subjects: [
      { k: "window", at: [-27.62, 22.0], h: 3.95, label: "The window, third floor", say: "A woman, a washing line, a suitcase. You can make out her face." },
      { k: "door", at: [-28.4, 22.4], h: 1.15, label: "The policeman at the door", say: "He is about nineteen. In the picture he will look even younger." },
      { k: "crowd", at: [-30.2, 23.7], h: 1.1, label: "The crowd", say: "Everybody is looking up. Only one of them is looking at his watch, and you know that watch." },
    ],
    intro: "One picture is left on the film, and Berlin will want to see something. Look round, stand still until it is sharp, and press the shutter.",
    card: "One picture is left on the film, and Berlin will want to see something. Above you a woman is letting a suitcase down on a washing line. A young policeman is guarding the door. Behind you the whole street is looking up." },
  m25: { kind: "measure", kicker: "Border strip · the tape", a: [12.8, 37.75], b: [12, 32.9], start: [15.2, 35.4], scale: 5.1, free: true, strip: true, ball: true,
    aLabel: "the foot of the wall", bLabel: "the ball",
    intro: "An Unteroffizier of the Grenztruppen walks you in, on a pass from the HA I liaison, and stays two paces behind. The marking is on the Western side. The tape starts at the wall.",
    read: d => `${d}. You write it down. The Unteroffizier writes nothing down, which is also a decision.` },
  m25ball: { kind: "photo", kicker: "Lichtbild 1", at: [12, 32.9], h: 0.11, min: 1.2, max: 7, start: [14.2, 35.2], strip: true, ball: true, label: "the ball, in situ",
    intro: "Lichtbild 1: the object where it lies. You cannot see the children. You can hear them." },
  castpic: { kind: "photo", kicker: "Field test", at: [-16.7, -0.2], h: 1.0, min: 2, max: 9, start: [-21.6, 3.8], fig: "fig_burgeres", label: "a pensioner on a bench",
    intro: S => ({ cast: "Your left arm in plaster, the lens in the elbow. Point the elbow. Hold it still. Look elsewhere.", bag: "A string bag, a camera inside, a cabbage on top for cover. Point the cabbage.", can: "A zinc watering can, the lens in the rose. Water nothing. Point it at the bench." }[((S.tunnel || {}).cast || {}).hide] || "The camera is hidden. Somewhere. Point it at the bench."),
    after: "Somewhere behind you, a stopwatch clicks." },
  m25back: { kind: "photo", kicker: "Lichtbild 2", at: [12.5, 35.6], ry: -2.68, h: 1.1, min: 2, max: 9, start: [10.5, 31.6], strip: true, guard: true, label: "the object, for return",
    intro: "The Unteroffizier holds the ball out at arm's length, as instructed, for Lichtbild 2. How it goes back is a matter for the Grenztruppen.",
    after: "The ball goes back. The file has a photograph of that, and nothing else." },
};
export const FORMS = {
  // B4: aanvraag op inzage, 2 januari 1992 (StUG in werking 29-12-1991). Geen Gunst meer: civ = alleen het geweten telt.
  antrag92: { kicker: "Antrag · Akteneinsicht", title: "Application to see your file", what: "Application form", civ: true,
    intro: "Two pages, grey recycled paper, a leaflet folded inside. Katrin leaves for work at half past seven and will post it.",
    start: 7 * 60, mins: 30, sec: 4,
    notes: [
      "Leaflet: applicants who want to see their own file need give no reason.",
      "Address, as on your identity card: Kollwitzstraße 12.",
      "Remarks: optional. Katrin's pencil cross is next to it anyway.",
      "Enclose a copy of your identity card. Unsigned applications are returned.",
    ],
    fields: [
      { id: "addr", label: "Address", opts: ["Kollwitzstraße 12", "Kollwitzstraße 21", "Lychener Straße 40", "Normannenstraße 22"], ok: 0, no: "Twelve. You have lived there long enough to know." },
      { id: "rem", label: "Remarks", opts: ["Ministerium für Staatssicherheit, 1961–1990", "(none)", "Former civil servant"], ok: 0, no: "You leave it vague. They will find it anyway; it is easier to have written it yourself." },
      { id: "why", label: "Reason (if applicable)", opts: ["(none)", "Rehabilitation", "Research", "To know"], ok: 0, no: "For your own file you need no reason. It is the first form in your life that says so." },
      { id: "id", label: "Copy of identity card enclosed", opts: ["Yes", "No"], ok: 0, no: "Without it they write back in March to ask for it. You know how long March takes." },
      { id: "sig", label: "Signature", opts: ["In full", "Initials", "Rubber stamp"], ok: 0, no: "Initials were for the Ministry. Here they want your whole name." },
    ],
    good: "Every field in order. You check it twice, from habit. Katrin takes it without reading it, which is a kindness.",
    bad: "Katrin reads it on the stairs, crosses out two things in pencil and corrects them in her own hand. She doesn't say anything. She never has.",
    late: "Katrin is at the door in her coat. ‘Finish it tonight. They've waited forty years. They can wait a day.’" },
  // Bron: Bundesarchiv/Stasi-Unterlagen-Archiv, „Ein Hund namens Cocci“ (BArch, MfS, HA VI, Nr. 1594). Alle tijden uit het PKE-protocol.
  cocci: { kicker: "Übergabeprotokoll · fair copy", title: "Hand-over of a dog", what: "Fair copy, hand-over protocol",
    intro: "The pencil notes of the PKE Bornholmer Straße, 22 February 1985. Kessler's meeting is at three. The fair copy goes with him.",
    start: 14 * 60 + 30, mins: 30, sec: 4,
    notes: [
      "13.29 WB confirms receipt in writing. Dog handed over by Bezirkstierarzt. WB police off in VW bus, with dog.",
      "approx. 12.35 Kdt. GÜSt + Stv. Operativ PKE to border marking. No WB officer. Departing citizen asked to fetch one.",
      "13.22 VW bus, WB side. 3 officers to border marking. Prepared protocols put before them (Übergabe + vet.).",
      "12.30 VP patrol car: Bezirkstierarzt + ‘the dog designated for hand-over’.",
      "13.08 Hauptwachtmeister, WB Schutzpolizei, at border marking: an officer will come ‘in a few minutes’.",
      "Breed (vet.): Cocker Spaniel. Name: ‘Cocci’.",
      "WB officer: please no photographs next time, he is only an ‘einfacher Polizeibeamter’.",
      "Besonderheiten bzw. weitere handelnde Personen: keine.",
    ],
    fields: [
      { id: "vp", label: "Arrival, VP patrol car with vet and dog", opts: ["12.30", "12.35", "13.08", "13.22"], ok: 0, no: "12.35 is when the commander walked to the border marking and found nobody. The dog had been there since 12.30." },
      { id: "first", label: "First West Berlin officer at the marking", opts: ["12.35", "13.08", "13.22", "13.29"], ok: 1, no: "13.08. One officer, one time. The rest came later, by bus." },
      { id: "rank", label: "His rank", opts: ["Wachtmeister", "Hauptwachtmeister", "Kommissar", "Offizier"], ok: 1, no: "Hauptwachtmeister. The officer was the one still on his way." },
      { id: "veh", label: "Vehicle, Western side", opts: ["Patrol car", "VW bus", "Mercedes", "On foot"], ok: 1, no: "A VW bus. It is in the notes twice." },
      { id: "men", label: "West Berlin officers at the hand-over", opts: ["1", "2", "3", "4"], ok: 2, no: "Three. The notes count them for you, comrade." },
      { id: "hand", label: "Dog handed over", opts: ["13.22", "13.29", "13.30", "13.40"], ok: 1, no: "13.29. Rounding up is for the Plan, not for the protocol." },
      { id: "breed", label: "Breed", opts: ["Dachshund", "Cocker Spaniel", "Poodle", "Schäferhund"], ok: 1, no: "Cocker Spaniel, according to the Bezirkstierarzt, who is the competent authority." },
      { id: "bes", label: "Besonderheiten bzw. weitere handelnde Personen", opts: ["keine", "photograph remark", "departing citizen"], ok: 0, no: "The PKE wrote ‘keine’. The remark and the citizen are in the notes, not under Besonderheiten. The form knows the difference." },
    ],
    good: "Every minute where it belongs. Kessler initials it without reading, which is the whole point of a good form.",
    bad: "Kessler reads it twice, which is never good, and circles the wrong minutes. ‘The dog was punctual, comrade. Be like the dog.’",
    late: "At three Kessler pulls the sheet out of the machine himself, half typed. ‘Finish it after the meeting. The dog has been in the West for weeks. It can wait.’" },
  // spoor A · B8: Auskunftsersuchen aan Abteilung XII. Elk fout veld komt twee maanden later terug (back).
  zwei: { kicker: "Auskunftsersuchen · Abteilung XII", title: "Request for a card", what: "Request to Abteilung XII",
    intro: "The sheets give three spellings. Only the school register was typed by somebody who had his papers in front of them.",
    start: 16 * 60, mins: 20, sec: 4,
    notes: [
      "IMS „Tresen“: ‘the teacher, Ahlert, Bernd, about thirty, lives in the Lychener’.",
      "IM „Buche“: ‘my sub-tenant Herr Ahlers, Bernd, born 21.3., with me since 1974’.",
      "EOS register: Ahlers, Bernd, Diplomlehrer (German, history), b. 12.03.1947, Lychener Str. 40.",
      "ABV, Lychener Straße: ‘Ahler, B., No. 4 or 40’.",
      "Personenkennzahl, from the school's copy of his identity card: 120347 4 …, the last digits illegible.",
    ],
    fields: [
      { id: "ln", label: "Surname", opts: ["Ahlert", "Ahlers", "Ahler"], ok: 1, no: "Ahlers, with an s. The register had his papers. The waitress only had his coat.",
        back: { h: "Abteilung XII · reply", t: "No card for ‘Ahlert, Bernd’. A card was found for an Ahlert, Bernhard, a stoker in the Rykestraße. It has been marked ‘of interest to KD Prenzlauer Berg’, as requested.", fx: S => { const q = S.people.find(p => p.status === "vrij" && p.id.startsWith("p")); if (q) { q.pages += 3; q.log.push("Card marked in error: a query from the Kreisdienststelle about somebody else"); } } } },
      { id: "dob", label: "Date of birth", opts: ["21.03.1947", "12.03.1947", "12.03.1946"], ok: 1, no: "12 March. The landlady turned the day round. Landladies remember the rent, not birthdays.",
        back: { h: "Abteilung XII · query returned", t: "Date of birth and Personenkennzahl do not agree. Query returned unanswered. Please resubmit on the proper form, in triplicate, with an explanation." } },
      { id: "adr", label: "Address", opts: ["Lychener Straße 4", "Lychener Straße 40", "Rykestraße 40"], ok: 1, no: "Number 40. The ABV wrote ‘4 or 40’, which is two addresses and no answer.",
        back: { h: "Abteilung XII · reply", t: "No Ahlers registered at Lychener Straße 4. The ABV went round anyway, to be thorough. The tenants of number 4 now know that the Ministry is interested in somebody at number 4." } },
      { id: "pkz", label: "Personenkennzahl", opts: ["120347 4 …", "210347 4 …", "120347 5 …"], ok: 0, no: "It starts with the date of birth, then a 4 for a man born in this century. The rest you leave to Abteilung XII.",
        back: { h: "Abteilung XII · query", t: "The Personenkennzahl you entered does not exist. It has been entered in the central card index anyway, as a query. Abteilung XII would like to know who invented it." } },
    ],
    good: "Abteilung XII finds the card on the first try. It is thin: a teacher, born in 1947, no previous entries. Every file starts that way.",
    bad: "The form goes off with a guess in it. Abteilung XII never guesses back. It writes.",
    late: "Abteilung XII closes at half past four. The form goes up tomorrow, with today's date on it." },
};
export const SEARCH = {
  // B4: de doos 1977/0412, thuis (alleen bij folder89 = home)
  box92: { title: "The box from 1989", kicker: "Kollwitzstraße 12 · the flat", need: 1, noNote: true, done: "Take it with you",
    intro: "Box 1977/0412 has been in the flat since November 1989. You put it somewhere you would never look. Tap what you want to look at.",
    spots: [
      { k: "wardrobe", t: "The top of the wardrobe", find: "Behind the suitcase nobody uses: the box, grey, the string still in Kessler's knot. Dust on the lid, except where your hand has been." },
      { k: "books", t: "The bookshelf", nil: "Marx, Brecht, a Duden from 1961, and Jens's football annuals. Nothing behind them. You checked in 1989, and again in 1990." },
      { k: "socket", t: "The socket", nil: "A socket. Since 1988 you don't look at it. You look at it." },
      { k: "phone", t: "The telephone", nil: "It hardly rings now. Nobody from work has your number any more, because there is no work." },
    ] },
  // B4: de leeszaal, november 1992 (bladeren). Namen van derden zwart, die van medewerkers niet.
  reading: { title: "Your file", kicker: "The reading room · November 1992", need: 2, noNote: true, done: "Close the folders",
    intro: "Four folders, buff covers, copies with black bars. You may read. Tap what you want to open.",
    spots: [
      { k: "kader", t: "The first folder", nil: "Kaderakte. Assessments, promotions, a photograph from 1961 in which you look like somebody's son. ‘Reliable.’ Eleven times." },
      { k: "assel", t: "The folder marked „Assel“", find: "OPK „Assel“, 1987 to 1989. Your walks, your coffee, your brother's letters. A colleague counted your cigarettes, and got it right." },
      { k: "blank", t: "The folder with no title", find: "No title on the cover. Inside: carbons on onionskin, a registration number from 1962, a cover name in pencil. ‘Photographs: to follow.’" },
      { k: "bars", t: "The black bars", nil: "Felt pen, done by hand, the same width every time. You recognise the care. You used to have it." },
      { k: "clock", t: "The notice on the wall", nil: "Reading-room rules, typed. Bags at the door. The clock above it is three minutes slow. Nobody here minds; everyone in this room has waited longer than that." },
    ] },
  // B3b: 7 oktober 1989, Gethsemanekirche (Mahnwache sinds 2 okt.). Eén vondst: Jens.
  crowd: { title: "The crowd outside the Gethsemanekirche", kicker: "Stargarder Straße · 7 October, evening", need: 1, noNote: true, done: "Go to him",
    intro: "Candles along the railings, a hundred faces lit from below, and helmets at the corner. Jens is somewhere in this. Tap what you want to look at.",
    spots: [
      { k: "w", t: "A woman at the railings", nil: "A woman in a headscarf lights her candle from her neighbour's, says ‘Danke’, and doesn't look at you. Your anorak has told her enough." },
      { k: "a", t: "A man in an anorak", nil: "A grey anorak, a folded newspaper, a face you know from the canteen. He looks through you. Neither of you is here." },
      { k: "y", t: "A young man with a candle", nil: "Nineteen, perhaps, singing under his breath and pretending he isn't. Older than Jens. Not by much." },
      { k: "g", t: "Two girls on the steps", nil: "Two girls from the EOS, one candle between them. One knows your face from parents' evening. She moves a step higher." },
      { k: "j", t: "A boy with a bicycle lamp", find: "Jens. The bicycle lamp switched off, a candle in a jam jar, standing where he can see the street. He hasn't seen you yet." },
    ] },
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
      { k: "report", t: "Your report of 1962", find: S => ({ true: "‘The undersigned was present from 22.40 and…’ Your own words, fourteen years old. Kessler has underlined ‘present’. Field eight, the name of the dead, is still open.", edited: "‘Acting on information received, the undersigned…’ In the margin, in green ink: ‘Received from whom?’ Field eight, the name of the dead, is still open.", false: "‘Agents of the West attempted a provocation…’ In the margin, in green ink, one word: ‘Good.’ Field eight, the name of the dead, is still open." })[(S.tunnel || {}).report62] || "Your report isn't here. In its place, a carbon of one you never wrote, with your signature." },
      { k: "pm", t: "The post-mortem", find: S => ({ "Horst Wendt": "Post-mortem, H. Wendt: one projectile, 7.62 mm, from a weapon of his own team. The Fluchthelfer carried none. Under ‘cause’, someone has typed: ‘enemy action’.",
        "Ilse Brenner": (S.tunnel || {}).path === "A" ? "Post-mortem, I. Brenner: three projectiles, 7.62 mm, from the team's own rifles. Clipped to it, the death certificate issued later: ‘accident’." : "Post-mortem, I. Brenner: shot by the border patrol in the courtyard of number 9. Clipped to it, the death certificate issued later: ‘accident’.",
        "Achim Lenz": "Post-mortem, A. Lenz: one projectile, 7.62 mm, from a border unit's weapon. The Fluchthelfer carried a pistol. A note, unsigned: ‘Not for the family.’",
        "Bernd Kalinke": (S.tunnel || {}).path === "B" ? "A cutting from the Western press: B. Kalinke, shot in the back. Under it, an order of the day: Uffz. Lenz is commended, and given a wristwatch." : "West Berlin police report, copied: B. Kalinke, one gunshot wound, carried back through the tunnel by his friends. Dead when the doctor came. In green ink: ‘Tip-off? From whom?’" })[(S.tunnel || {}).dead] || "A post-mortem with the name blacked out." },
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
  // ---------- Q3 ----------
  archive: { title: "Archive box 1977/0412", kicker: "Bezirksverwaltung · Abteilung XII", need: 3, where: "your memory", intro: "A table, a lamp, and an archivist who counts the pages out and will count them back in. The box smells of 1962. Tap what you want to look at.",
    spots: [
      { k: "report", t: "Your report", find: S => { const t = S.tunnel || {}; if (t.keptPage) return "Your report: pages one, two and four. Page three is at home, behind the boiler. Somebody has pencilled ‘3?’ on the cover. Not you."; return ({ true: "‘The undersigned was present from 22.40…’ Four pages. Kessler's green ink has faded to the colour of weak tea.", edited: "‘Acting on information received…’ In the margin: ‘Received from whom?’ In twenty-two years nobody has answered.", false: "‘Agents of the West attempted a provocation…’ It reads better than you remember. That is the problem." })[t.report62] || "Your report isn't in the box. In its place, a carbon of one you never wrote, with your signature."; } },
      { k: "photos", t: "The photographs", find: "Prints of a window on the third floor, taken from the street at night. There is a gap in the curtain, as wide as a hand, and behind it somebody is standing. You." },
      { k: "list", t: "The list of officers", find: S => ({ A: "Officers present, September 1962. Your name is first, with the time you telephoned, to the minute.", B: "Officers present, September 1962. Your name: ‘observation, nothing to report’. Two ticks beside it, in two different inks.", C: "Officers present, September 1962. Your name, with a question mark in green ink, and a second, smaller one added later." })[(S.tunnel || {}).path] || "A list of names. Yours is on it." },
      { k: "card", t: "The borrowing card", find: S => S.own && S.own.keeper === "kessler" ? "Borrowed: Major Kessler, 1977, 1979, 1981, 1983. Every two years, for one day, like a man visiting a grave." : "Borrowed: Major Kessler, 1977, ‘to check the numbering’. Then nobody, until this week.", clue: ["kessler3", "kessler"] },
      { k: "string", t: "The string", nil: "Grey cardboard, a cotton tie, a seal from 1977. The archivist writes down that you untied it." },
    ] },
  flat: { title: "Your own flat", kicker: "Kollwitzstraße 12 · a Tuesday morning", need: 3, where: "nowhere. You write none of it down", intro: "You know how this is done. You have ordered it often enough. Now you look at your own walls the way the technicians do. Tap what you want to look at.",
    spots: [
      { k: "socket", t: "The socket by the sofa", find: "Two new screws in a socket from 1928. Behind the cover, a capsule the size of a thumbnail and a wire that goes where no wire should." },
      { k: "phone", t: "The telephone", find: "Inside the W63, a second capacitor the factory never fitted. Neat work, numbered, sealed with a dab of red lacquer." },
      { k: "box", t: "The junction box on the landing", find: S => S.own && S.own.keeper === "gerd" ? "Two labels inside. One from January 1988: ‘Post, fault repair’. One older, faded: ‘12.76, wiring check’, and a pencilled fuse symbol." : "One label inside, from January 1988: ‘Post, fault repair’. Nothing older. The rest of the box hasn't been touched since the war.", clue: ["gerd3", "gerd"] },
      { k: "wardrobe", t: "Katrin's wardrobe", nil: "Her coats, her good shoes, the typewriter case. You don't open the case. Not this time." },
      { k: "books", t: "The bookshelf", nil: "Lenin, Fallada, a Reclam Goethe. Nobody has bugged Goethe. Nobody has needed to." },
    ] },
  kdesk: { title: "Major Kessler's desk", kicker: "Kreisdienststelle · Kessler's office", need: 2, where: "your memory", intro: "The drawers are open and mostly empty. The Nordhäuser is gone, and the photograph of the two children on the beach. Tap what you want to look at.",
    spots: [
      { k: "drawer", t: "The bottom drawer", find: S => S.own && S.own.keeper === "kessler" ? "Empty, except for a small key with a Dymo strip: your name. It fits the cupboard behind the door. Inside, one folder, thick as a hymn book: ‘Sohn’." : "Empty, except for the Skat scores, 1969 to 1989. He won. He wanted somebody to know he won." },
      { k: "box", t: "The grey box", find: S => ({ signed: "Box 1977/0412, under the desk. An archive slip: returned to Abteilung XII in May, collected again by Major Kessler in October.", dirt: "Box 1977/0412, under the desk. An archive slip: collected by Major Kessler in October. ‘Reason: personal.’", true: "Box 1977/0412, under the desk, with a transfer note to HA IX dated June. Never sent. Across it, in green ink: ‘Not yet. K.’" })[(S.tunnel || {}).v6] || "Box 1977/0412, under the desk. Kessler fetched it from the archive in October, and wrote down no reason." },
      { k: "calendar", t: "The desk calendar", nil: "Stopped at 18 October, the day Honecker went. Kessler has crossed the date out twice." },
      { k: "phone", t: "The telephone", nil: "The W63, unplugged. A number pencilled on the wall beside it, then rubbed out." },
    ] },
  paint: { title: "The cellars of Kollwitzstraße 12", kicker: "Kollwitzstraße 12 · cellar", need: 2, where: "Frau Krautz's list", intro: "Every family's cellar is a museum of things that might be needed again. Tap what you want to look at.",
    spots: [
      { k: "pohl", t: "Herr Pohl's cellar", find: "Six tins of paint, Reichsbahn green, 1958, labelled in Pohl's hand: ‘For emergencies.’ This is, apparently, an emergency." },
      { k: "flat4", t: "The cellar of flat 4", find: "A tin of Western emulsion, white, still sealed. Somebody's Westpaket. Somebody who didn't want to explain it." },
      { k: "coal", t: "The coal", nil: "Briquettes from the Lausitz, stacked like a wall. Nobody has ever won a medal for coal." },
      { k: "own", t: "Your own cellar", nil: "Jens's old pram, Katrin's mother's sewing machine, and a box you don't remember packing. You leave it shut." },
    ] },
  hoa: { title: "Room 412", kicker: "Wohnheim Dimitroffstraße · fourth floor", need: 2, where: "your notebook", intro: "Four women, one room, four beds, a hotplate, and a smell of rice steam and machine oil. Nobody looks at you. Tap what you want to look at.",
    spots: [
      { k: "machine", t: "The sewing machine", find: "A Veritas, bought second-hand. Beside it, twenty pairs of trousers, washed pale by hand in the bathtub, the way people want them now." },
      { k: "crates", t: "The crates", find: "Wooden crates addressed to Hanoi and Haiphong, half packed: a bicycle in pieces, a sewing machine, sacks of sugar. Everything a family can't buy at home." },
      { k: "calendar", t: "The calendar", nil: "A Vietnamese calendar beside a GDR one. Both say September. Only one of them counts the days to the end of a contract." },
      { k: "letters", t: "The letters", nil: "Letters from home, in a script full of accents. You can't read them. That is the point of letters." },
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
  jury: { kicker: "Kollwitzstraße 12 · the stairwell", title: "The jury", intro: "Three judges with clipboards, and Frau Krautz in her best blouse. Tap what matters.",
    lines: [{ t: "‘The wall newspaper still says 1984.’", hit: true }, { t: "‘Is that the man from the Ministry? Third floor?’", hit: true }, { t: "‘A house with one of those never loses points.’", hit: true }, { t: "‘The top half of the stairwell is… Western?’", hit: true },
      { t: "‘Mind the step.’" }, { t: "‘Who planted the marigolds?’" }, { t: "‘My cousin lives at number 14.’" }, { t: "‘Is there any tea?’" }] },
  count: { kicker: "The school gym · 18.00", title: "The count", intro: "The commission at a long table. Along the wall bars, a row of people from the Zion parish, writing down every figure. Tap what matters.",
    lines: [{ t: "‘Unless every name is crossed out, it's a yes.’", hit: true }, { t: "‘Ninety-seven no-votes. In this room alone.’", hit: true }, { t: "A woman by the wall bars writes the figure down twice.", hit: true }, { t: "‘The district wants the result by eight. Typed.’", hit: true },
      { t: "‘Who has the key to the ballot box?’" }, { t: "‘My feet are killing me.’" }, { t: "‘The caretaker wants the gym back by nine.’" }, { t: "‘Is that a pencil or a biro?’" }] },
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
    legs: ["{N} walks up Knaackstraße towards Dimitroffstraße, without hurrying.", "A stop outside the old house of the caretaker Herta Schulz. A knock. Ten minutes. Out again, with a scrap of paper.", "Along Dimitroffstraße under the elevated railway. {N} stops at a shop window and looks at the reflection. At you?", "Lychener Straße. {N} counts the house numbers under the breath."],
    win: "{N} rings at Lychener Straße 40, second floor. You know the name by the bell. It is your brother's.",
    seen: "Under the elevated railway {N} turns and looks straight at you. Then walks on, faster, to Lychener Straße 40, and rings your brother's bell.",
    lost: "You lose {N} under the elevated railway. An hour later Herta tells you: she gave out an address. Lychener Straße 40. Your brother's." },
  fuchs: { kicker: "Greifswalder Straße · after six", title: "Following Fuchs",
    intro: "Fuchs leaves at twenty past six, in a coat too good for the Kreisdienststelle. He walks like a man who has never once been followed.",
    legs: ["Along Dimitroffstraße. He buys a Wochenpost at the kiosk and doesn't read it.", "Under the elevated railway he stops and lights a cigarette. He doesn't smoke.", "Lychener Straße. He counts the house numbers under his breath.", "Number 40. He looks up at the second floor and straightens his tie."],
    win: "Fuchs rings at Lychener Straße 40, second floor. Thomas opens in his slippers and lets him in. The kitchen light stays on until ten.",
    seen: "Under the railway Fuchs turns, sees you, and raises his hat. Then he walks on to Lychener Straße 40 anyway, and rings your brother's bell.",
    lost: "You lose him under the railway. At ten Thomas rings: ‘A colleague of yours was here. Very polite. He asked about 1962.’" },
  vols: { kicker: "Friedrichstraße · Saturday", title: "Following the followers, again",
    intro: "Frau Grabowski in the veil. Mundt with the thermos and the stopwatch. Twenty-seven years ago you followed them following the postman. Now there's only the queue.",
    legs: ["The S-Bahn to Friedrichstraße. Mundt times the journey and is disappointed.", "The Tränenpalast, the hall where people say goodbye. Frau Grabowski says goodbye to nobody, loudly, for practice.", "Passport control. Mundt hands over his papers and his stopwatch. The officer gives back the papers.", "A colleague from Passkontrolle lets you watch his monitor: the two of them on platform B, by the kiosk, looking at bananas."],
    win: "They come back on the last train before midnight, as promised, with one banana between them, uneaten.",
    seen: "At the barrier Frau Grabowski turns and waves. ‘Discreetly!’ she calls. The whole hall looks at you.",
    lost: "You lose them in the Tränenpalast. Nobody has ever been lost there on purpose before." },
};

// ---------- de nacht (T6): klok in minuten vanaf middernacht van zaterdag ----------
export const NIGHT = {
  start: 22 * 60 + 40, end: 30 * 60, knockUntil: 25 * 60, phoneUntil: 25 * 60, zugriff: 25 * 60,
  arrivals: [
    [23 * 60, "A man in a coat, no luggage. He doesn't look round."],
    [23 * 60 + 20, "A young woman with a bundle in her arms. You have seen her on the 46: the conductress."],
    [23 * 60 + 40, "An old man, walking very straight, as if someone were watching. Someone is."],
    [24 * 60 + 10, "Two students, laughing too quietly."],
    [24 * 60 + 20, "The stair light of number 9 comes on. Eleven seconds. Then dark."],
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
  L.push(...x5Lines(S));   // spoor B · X5
  return L;
}
// spoor B · X5: wat er van de drie nieuwe momenten van Akte I overbleef (tussenstuk 1962 → 1976)
export function x5Lines(S) {
  const F = S.flags || {}, L = [];
  if (F.kesAsked61) L.push(["Kessler", "Never mentioned the tanks again. His sister's name is not in his Kaderakte, and you have never looked."]);
  else if (F.kesNoted61) L.push(["Kessler", "Still keeps his distance from your notebook. He has never again said anything in front of you that could be written down."]);
  else if (F.kesQuiet61) L.push(["Kessler", "Has never taken you anywhere since October 1961. He has never needed to."]);
  if (F.bellChecked62) L.push(["The doorbell", "Still rings two short and one long. Thomas has never once used it. He knocks."]);
  else if (F.gerdBell62 || F.bellAsked62) L.push(["The doorbell", "Still rings two short and one long. The spare metre of wire is behind the skirting board, where Gerd left it."]);
  if (F.pohlLeft62) L.push(["Herr Pohl", "Invites the whole building every August. Every year he says that there is always a chair for you, even if you have work."]);
  else if (F.pohlMoscow62) L.push(["Herr Pohl", "Has never mentioned Moscow again. At his sixtieth he made the same toast, word for word, and looked at you while he did."]);
  else if (F.pohlToast62) L.push(["Herr Pohl", "Invites the whole building every August, and keeps a chair for you on his right."]);
  return L;
}

// ---------- Q3: bandopnames doorzoeken (Abteilung 26, transcripties op trefwoord) ----------
// items: kw = trefwoorden, txt = transcriptie (mag functie van S zijn), shows = nieuwe trefwoorden, key = telt mee, clue = [id, keeper]
export const TAPES = {
  own: { kicker: "Abteilung 26 · transcripts", title: "Your own line", need: 4,
    dyn: S => ({ N: kidN(S) }),
    intro: "A binder, a ring of keys, and an index of words in the transcriber's hand. Type a word, or tap one you've found. Frau Liebig is back at two.",
    start: ["Kessler", "Katrin", "1962"],
    items: [
      { id: "katrin", d: "12.3.88 · 19.40 · outgoing", kw: ["Katrin", "wife"], key: true, clue: ["katrin4", "katrin"], shows: ["weather", "Jens"],
        txt: S => S.own && S.own.keeper === "katrin" ? "Wife of the person concerned dials a number in Lichtenberg. ‘Heide here. Thursday, as usual. He's sleeping badly again.’ Line closed. Note: ‘Copy to the IMB file.’" : "Wife of the person concerned rings her sister in Leipzig. Twenty-two minutes on a pullover pattern. Transcriber's note: ‘Pattern enclosed.’ It is." },
      { id: "kessler", d: "2.4.88 · 22.10 · incoming", kw: ["Kessler", "Major", "Skat"], key: true, clue: ["kessler4", "kessler"], shows: ["Fuchs"],
        txt: S => S.own && S.own.keeper === "kessler" ? "Major K. for the person concerned. Transcriber's note: ‘On the instruction of Major K., the following four minutes are not transcribed.’ Under it, in green ink: ‘Correct.’" : "Major K. for the person concerned: Skat on Friday, his flat, bring back the Nordhäuser. Transcriber's note: ‘No operational content.’" },
      { id: "pohl", d: "19.4.88 · 07.15 · incoming", kw: ["wrong number", "Pohl", "neighbour", "Reichsbahn"], key: true, clue: ["pohl4", "pohl"],
        txt: S => S.own && S.own.keeper === "pohl" ? "A man asks for ‘Lerche’. Wife: wrong number. The caller apologises: ‘One digit out. The flat next door.’ Transcriber's note: ‘Inform the handler.’" : "A man asks for the Reichsbahn lost-property office. Wife: wrong number, the third this month. Transcriber's note: ‘Neighbour P. has the number one digit higher.’" },
      { id: "tech", d: "Technical sheet", kw: ["installation", "wiring", "Post", "microphone", "technical"], key: true, clue: ["gerd4", "gerd"], shows: ["Assel"],
        txt: S => S.own && S.own.keeper === "gerd" ? "Room microphone and line. Installed 12.1976 by IM „Sicherung“, access via a wiring check. Extended 1.1988 at the request of Oltn. Fuchs." : "Room microphone and line. Installed 1.1988 at the request of Oltn. Fuchs, by two technicians as the Post. No earlier measures on record." },
      { id: "order", d: "Order sheet, 12.1987", kw: ["Fuchs", "Assel", "order", "OPK"], key: true, shows: ["installation", "wrong number"],
        txt: "OPK „Assel“. Person concerned: you. Opened by Oltn. Fuchs. Reason: ‘Inconsistencies in archive box 1977/0412.’ Approved: Major Kessler, with a question mark." },
      { id: "kid", d: "6.6.88 · 21.30 · incoming", kw: S => [kidN(S), "1962", "number 9", "Bernauer"], key: true, shows: ["Thomas"],
        txt: "{N} for the person concerned. ‘He came to see me again. Fuchs.’ A pause. ‘I told him nothing. I think I told him nothing.’ Line closed by the caller." },
      { id: "thomas", d: "9.6.88 · 23.05 · outgoing", kw: ["Thomas", "brother", "Lychener"],
        txt: "The person concerned rings his brother. Fourteen seconds. Neither speaks. Transcriber's note: ‘Breathing only.’" },
      { id: "jens", d: "14.7.88 · 16.20 · outgoing", kw: ["Jens", "son", "Springsteen", "concert"],
        txt: "The son, twelve, rings a classmate about the concert in Weißensee. Transcriber's note: ‘Not our department.’" },
      { id: "weather", d: "Daily, from 1.1988 · room", kw: ["weather", "kitchen", "room"],
        txt: "The person concerned and his wife discuss the weather, eleven minutes. Transcriber's note: ‘Suspiciously long.’" },
    ] },
};

// ---------- Q3: epiloog ‘what became of them’, Akte III-lijnen ----------
export function akte3Lines(S) {
  const t = S.tunnel || {}, L = [];
  if (t.kid && t.folder89) {
    const n = KID[t.kid].who.split(",")[0];
    L.push(["Box 1977/0412", { shred: "Forty sacks of strips from your office were found in January 1990. Yours were among them. Nobody has read them since.", home: t.box92 === "kid" ? `Behind your boiler until May 1992. Since then ${n} has it.` : "Behind your boiler until 1992. Then you carried it to the archive yourself and asked for a receipt.", fuchs: t.box92 === "you" ? "In an insurer's safe in Schöneberg until August 1992. It cost you a signature to get it back." : "In an insurer's safe in Schöneberg. Fuchs is keeping it for a rainy day.", kid: `${n} opened the parcel in November 1989 and read it at the kitchen table. In 1992 ${n} wrote to you, once.`, archive: "Found by the citizens' committee in early 1990, under a desk. Read in 1993 by a researcher, and then by the family." }[t.folder89]]);
  }
  if (t.hoa2) L.push(["Nguyen Thi Hoa", { home: "Sewed for a co-operative in Haiphong. Sent a photograph to the Wohnheim in 1990, addressed to nobody in particular.", delay: "Stayed until her contract ran out with the state that signed it. Opened a tailor's shop in Lichtenberg in 1993.", church: "From February 1989 the rule let her stay. Lived above the parish hall until 1990. Her daughter went to school in Prenzlauer Berg." }[t.hoa2]]);
  if (t.volLast) L.push(["Frau Grabowski and Herr Mundt", "Applied to read their own files in 1992. There were none. They were very disappointed, and filed a complaint."]);
  if (t.house === "gold") L.push(["Kollwitzstraße 12", "The Golden House Number hung by the door until the house was renovated in 1997. Frau Krautz kept it."]);
  return L;
}
// spoor B · X5 Akte II: wat er van Pohl en Kessler overbleef (tussenstuk 1977 → 1983, turn.js)
export function x5Lines2(S) {
  const F = S.flags || {}, L = [];
  if (F.kesEnvLue77) L.push(["Kessler", "Still keeps the envelopes, in alphabetical order. Lüdke's is no longer among them, and Kessler has never asked for it back."]);
  else if (F.kesEnvAsked77) L.push(["Kessler", "Still keeps the envelopes. Yours has moved one place nearer the end. You have never asked him why."]);
  else if (F.kesEnvQuiet77) L.push(["Kessler", "Still keeps the envelopes. Twice a year he gives you the key to hold while he puts on his coat."]);
  if (F.pohlAsked76) L.push(["Herr Pohl", "Retired from the Reichsbahn in 1981. He no longer carries the shift book; he says he has no shifts left to write in it."]);
  else if (F.pohlRead76) L.push(["Herr Pohl", "Retired from the Reichsbahn in 1981. Katrin still mentions the Saturday you read his shift book on the stairs."]);
  else if (F.pohlBook76) L.push(["Herr Pohl", "Retired from the Reichsbahn in 1981. Every autumn there is a jar of gooseberry jam outside your door."]);
  return L;
}
QUESTS.push(...QUESTS_E); Object.assign(QEV, QEV_E); Object.assign(SEARCH, SEARCH_E); Object.assign(LISTEN, LISTEN_E); Object.assign(FORMS, FORMS_E);   // W3 (echt.js)
QUESTS.push(...QUESTS_K); Object.assign(QEV, QEV_K);   // Verschlusssachen (kuriosa.js)
Object.assign(SEARCH, SEARCH4); Object.assign(LISTEN, LISTEN4); Object.assign(FORMS, FORMS4); Object.assign(OPSDEF, OPSDEF4);
