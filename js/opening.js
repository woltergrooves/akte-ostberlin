// ===================== V1 · Akte I: één ding tegelijk (22 dec, AKTE deep dive punt 4) =====================
// OPEN: vanaf welke dag een systeem in het dagplan mag staan, en de aanleiding: iemand die het je geeft of zegt.
//   De aanleiding komt als pop-up op het moment dat de regel voor het eerst in de strook staat (cueTick), nooit vooraf.
//   Alleen in Akte I met de kalender; daarbuiten staat alles open. De straat zelf verandert niet: wat je zelf ontdekt, mag altijd.
// KEY: sleuteldagen. Op die dagen (en vlak erna) staat er alleen wat bij die dag past: geen Treff, geen klusje op straat, geen behang.
//   Per dagdeel één kaartje met twee keuzes; een avond kost een half dagdeel, dan kun je daarna nog naar huis.
import { applyE, chips } from "./rules.js";
import { S, esc, save } from "./state.js";
import { PARTS, clockOn, spendHalf, spendTime, today } from "./clock.js";
import { closeModal, closeSheet, modal, refresh } from "./ui.js";
import { popup } from "./popup.js";
import { coachStep } from "./dienstbuch.js";
import { sfx } from "./audio.js";

export const OPEN = {
  mp: { d: "1961-08-18", who: "Kessler", t: "Two men of your own", s: "‘From today two men work for you. If you leave them in the canteen, they will grow roots there.’" },
  treff: { d: "1961-08-21" },   // de overdracht van GI „Schere“ is zelf de aanleiding (netcast.js castMonth)
  street: { d: "1961-08-24", who: "The street", t: "They have got used to your face", s: "Somebody nods to you for the first time. It may have been a mistake." },
  wish: { d: "1961-08-26", who: "At home", t: "Your mother has been measuring", s: "‘We need wallpaper,’ she says. ‘I said need. I didn't say buy.’" },
  week: { d: "1961-09-07" },
  desk: { d: "1961-09-07" },   // Stelle 12, de banden, de donkere kamer: komen uit wat je zelf in gang zette
  wijk: { d: "1961-09-09", who: "The ABV", t: "People have started writing", s: "One neighbour about another. From now on it comes to you, ‘for information’." },
  out: { d: "1961-09-17", who: "At home", t: "A Sunday with nothing in it", s: "‘The beans won't pick themselves,’ says your mother, and looks at you." },
  app: { d: "1961-09-19", who: "Kessler", t: "You may come to the meetings", s: "‘You have been here for five weeks, {R}. It is time you were bored with the rest of us.’" },
  trip: { d: "1961-10-01" },
  skat: { d: "1961-10-20", who: "Zum Hufeisen", t: "A third man is missing", s: "Two men are looking at an empty chair, and then at you." },
};
export function isOpen(k) { const o = OPEN[k]; return !o || !S || S.ch !== 1 || !clockOn() || today().d >= o.d; }
// een regel van een systeem: alleen als het open is, met het etiket erbij voor de aanleiding
export const gated = (k, f) => { if (!isOpen(k)) return null; const r = f(); return r ? { ...r, sys: k } : null; };
export function cueTick() {
  if (!S || S.over || S.ch !== 1 || !clockOn() || !coachStep || !coachStep.sys) return;
  const k = coachStep.sys, o = OPEN[k], c = S.cue = S.cue || {}; if (!o || !o.t || c[k]) return;
  c[k] = 1; save(); popup({ k: "clue", kicker: o.who, title: o.t, sub: o.s.replace("{R}", "Leutnant"), ms: 6500 });
}
setInterval(cueTick, 1100);

// ---------- sleuteldagen ----------
const DAY = {
  "1961-08-13": {
    day: { t: "Schönhauser Allee station", s: "Both entrances are shut, and people are standing in front of them with their tickets.",
      x: "Both entrances to the S-Bahn station have been shut since the early morning. About forty people are standing outside with tickets in their hands, as if a ticket might still persuade somebody.\n\nTwo young men are telling a policeman that they work on the other side and have to be there at six tomorrow morning.",
      ch: [{ t: "Listen to what people say", e: { g: 1, c: -1, xp: 3 }, r: "‘They can't keep it shut on a Monday,’ says a man with a lunch tin, and everybody agrees with him. You write it down. It is the most hopeful sentence you hear all day, and now it is in a report." },
        { t: "Send the two young men home", e: { c: 3, d: 1 }, r: "‘Go home,’ you say, ‘and don't talk to the next one the way you talked to him.’ They look at your coat and understand who is talking to them. One of them says thank you, which is worse." }] },
    evening: { t: "The baker in Oderberger Straße", s: "He has told a patrol that he won't bake tomorrow. There are people at the windows.",
      x: "At a quarter to nine a baker in Oderberger Straße tells a patrol that he won't bake another roll until the police and the factory militia have left his street.\n\nThey arrest him between the counter and the door. You are just coming round the corner. The light in the bakehouse is still on.",
      ch: [{ t: "Note who is at the windows", e: { g: 2, c: -3 }, r: "Eleven windows, seven faces. By the time you have found your pencil there are three, and then only curtains. You write down the curtains." },
        { t: "Go in and turn off his oven", e: { c: 2, bu: 2 }, r: "Somebody has to do it. You find the tap behind the flour sacks. On Monday morning there is a queue outside the shop until half past seven, and after that there isn't." }] },
  },
  "1961-08-16": {
    day: { t: "The corner of Ruppiner Straße", s: "Yesterday one of our own men jumped over the wire here, in uniform.",
      x: "Yesterday at twenty to four a policeman of nineteen jumped over the wire at this corner, with his helmet on and his sub-machine gun over his shoulder. A photographer was standing on the other side.\n\nHis comrades had turned their backs, because they didn't want to be in the picture. Today they are standing here again.",
      ch: [{ t: "Question his comrades", e: { g: 2, c: -1 }, r: "‘We were facing the other way,’ says the older one. He says it three times, and the last time he says it to himself. You note that they were facing the other way. It is true, and it won't help them." },
        { t: "Stand where he stood", e: { c: 3 }, r: "The wire comes up to your knee. From here to the other pavement it is only a few steps, and you notice that you have counted them." }] },
    evening: { t: "The man on the stairs", s: "Your neighbour from the second floor is sitting on the stairs with his lunch tin.",
      x: "For twelve years your neighbour from the second floor has worked at a factory in Wedding. Since Monday he has been leaving the flat at five every morning, and sitting on the stairs until evening, so that he doesn't have to tell his wife.\n\nShe knows. She still packs his lunch.",
      ch: [{ t: "Sit down beside him", e: { c: 2, bu: 2 }, r: "You sit there for a quarter of an hour, and he gives you half of his bread. Neither of you says what he does for a living. In his case it is nothing, and in yours it is this." },
        { t: "Tell him to register for work", e: { g: 1, bu: -1 }, r: "‘And where will they send me?’ he asks. You don't know. He wraps the bread up again very carefully, as if it had to last." }] },
  },
  "1961-10-28": {
    day: { t: "The tram home from the tanks", s: "Everybody on it knows, and nobody says it.",
      x: "Kessler has taken the car, so you go home by tram. It is full. Everybody on it knows that the tanks have pulled back, and nobody says so, because nobody knows yet whether it is allowed to be good news.\n\nHalf the passengers are carrying flour.",
      ch: [{ t: "Say it out loud", e: { c: 2, bu: 1, d: 1 }, r: "‘They've gone,’ you say, to nobody in particular. A woman with a shopping net begins to laugh and can't stop. She has four kilos of flour in there, and now she has to eat it." },
        { t: "See who looks relieved", e: { g: 1, c: -2 }, r: "Everybody does. You begin a list of the passengers who look relieved, and you give up when you get to the driver." }] },
    evening: { t: "Your mother's suitcase", s: "It is standing in the hall. She packed it yesterday.",
      x: "RIAS says that the tanks withdrew this morning. The other station says that the provocation has failed. Your mother has listened to both of them, very quietly.\n\nShe wants to know whether she can put the suitcase back on the wardrobe.",
      ch: [{ t: "‘Put it back.’", e: { fam: 3 }, r: "She puts it back. Then she takes out the candles and the torch, and those she leaves on the kitchen table." },
        { t: "‘Leave it for now.’", e: { fam: -1, c: 1 }, r: "She nods. It is the suitcase she had in the cellar in 1945, and it still has the label on it, in her own careful handwriting." }] },
  },
  "1962-02-03": {
    morning: { t: "A clean collar", s: "Your mother has ironed your shirt twice.",
      x: "Your mother has ironed your shirt twice. Now she is standing in front of the wardrobe with a blue dress in one hand and a grey one in the other.\n\n‘Will your chief be there?’ she asks. ‘Then I'll wear the grey one.’",
      ch: [{ t: "‘Wear the blue one.’", e: { fam: 2 }, r: "She wears the blue one, and over it a coat that she doesn't take off all day." }, { t: "‘The grey one is fine.’", e: { fam: -1, g: 1 }, r: "‘It's a good grey,’ she says. She says it again on the stairs, and by then you know that you gave the wrong answer." }] },
    evening: { t: "After the guests", s: "Katrin is sitting on the kitchen table in her wedding dress, eating potato salad out of the bowl.",
      x: "The flat is full of other people's plates. Katrin is sitting on the kitchen table in her wedding dress, eating cold potato salad out of the bowl.\n\n‘Let's count who was there,’ she says.",
      ch: [{ t: "Count with her", e: { fam: 4 }, r: "You get as far as eleven. ‘And how many of them will write something down tonight?’ she asks. You say one. She says two, and she is still laughing when she says it." },
        { t: "Wash the plates", e: { fam: 2, c: 1 }, r: "You wash and she dries. Behind the wall Herr Pohl's chair creaks until the last plate has been put away." }] },
  },
  "1962-08-20": {
    morning: { t: "The canteen, on Monday", s: "Everybody is talking about potatoes.",
      x: "On Saturday Neues Deutschland had a short notice: two criminals had tried to break through the state border, and one of them had died. It didn't give a name.\n\nBy Monday morning everybody in the canteen knows the name, and everybody is talking about potatoes.",
      ch: [{ t: "Say the name", e: { c: 3, d: 2 }, r: "‘Fechter,’ you say, and reach for the sugar. Somebody's spoon stops. Then the conversation goes back to the potatoes, a little louder than before." },
        { t: "Ask where they heard it", e: { g: 2, c: -2 }, r: "‘Heard what?’ asks the man from the motor pool. It is a good answer. You would have given the same one." }] },
    evening: { t: "Four radios", s: "You can hear them from the front door.",
      x: "In West Berlin people have been in the streets for three days. You can't hear them from here. What you can hear, from the front door, is four radios in this house, all telling the same story a second apart.",
      ch: [{ t: "Go up quietly", e: { c: 2 }, r: "You take your shoes off on the first landing. On the third floor a radio is switched off as you come up. It was your own. Katrin heard you all the same." },
        { t: "Cough on the stairs", e: { c: 1, bu: 2, g: -1 }, r: "You cough. The radios go quiet one after another, from the bottom of the house to the top, the way people take off their hats when a hearse goes past." }] },
  },
  "1962-09-14": {
    morning: { t: "The sheet for tonight", s: "It is on your desk, and somebody has already begun it.",
      x: "The observation sheet for tonight is on your desk: times on the left, remarks on the right.\n\nSomebody has already typed the first line. ‘22.40. Nothing to report.’",
      ch: [{ t: "Take a clean sheet", e: { c: 1, d: 1 }, r: "The clean sheets are numbered, so now there is one missing. Somebody will ask about it, probably before anybody asks about tonight." }, { t: "Leave it as it is", e: { g: 1 }, r: "It saves you a line. It also tells you what kind of night they would like it to be." }] },
    day: { t: "Number 9, by daylight", s: "You happen to be passing. You have happened to pass three times this week.",
      x: "There is washing in the yard, and a bicycle without a saddle. The padlock on the cellar is still new.\n\nSomebody has swept the cellar steps. They have gone on sweeping as far as the drain, and there the water runs yellow.",
      ch: [{ t: "Write it down", e: { g: 2, c: -2 }, r: "‘14.10. Cellar steps swept. Water in the drain yellow.’ You underline the last word, and all the way back you wish that you hadn't." }, { t: "Look at the sky", e: { c: 2, d: 1 }, r: "You look up like a man who is thinking about rain, and you go on walking. Behind you the drain gurgles." }] },
    evening: { t: "An early supper", s: "Katrin has cooked at six. She hasn't asked why.",
      x: "‘I have a meeting,’ you say, before Katrin has asked.\n\n‘On a Friday night,’ says Katrin. She doesn't say it as a question.",
      ch: [{ t: "‘Don't wait up.’", e: { fam: -1 }, r: "‘I never do,’ she says. That isn't true, and she lets you hear that it isn't." }, { t: "Ask her to keep a plate warm", e: { fam: 2 }, r: "She puts one plate on top of the other. ‘Until when?’ she asks. You say that you don't know. It is the first true thing you have said since you came in." }] },
  },
  "1962-09-16": {
    day: { t: "A quiet Sunday", s: "Nobody in the house is using the stairs.",
      x: "Nobody in the house is using the stairs today. People open their doors, listen, and shut them again.\n\nHerr Pohl has hung his carpet over the rail in the courtyard. He is standing beside it with the beater in his hand, and he isn't beating it.",
      ch: [{ t: "Beat it for him", e: { c: 1, bu: 2 }, r: "It is such an ordinary noise that a door opens at the third stroke and another at the seventh. By the twentieth there are children in the courtyard again." }, { t: "Go back upstairs", e: { fam: 1 }, r: "You lie down in your clothes and listen to the trams. Katrin puts a blanket over you, and takes the shoes off your feet without a word." }] },
    evening: { t: "Hot water", s: "Katrin has filled the tub. It isn't bath day.",
      x: "Katrin has heated the water and filled the tub, although it isn't bath day. Your shirt is already in the bucket.\n\nShe sits down on the edge and waits.",
      ch: [{ t: "Tell her about the night", e: { fam: 3, c: 2, d: 1 }, r: "You tell her about the chair, the window and the clock. You leave out the rest, and she waits politely until you have finished leaving it out." }, { t: "Say nothing", e: { fam: -1 }, r: "The water turns grey. ‘I'll bring some more,’ says Katrin." }] },
  },
};
export const isKeyDate = d => !!DAY[d];
export const keyDay = () => S && S.ch === 1 && !S.free && clockOn() && !!DAY[today().d];
// regel voor het dagplan: wat er op dit dagdeel van de sleuteldag te doen is (null = niets, en dat is dan ook goed)
export function keyRow(part) {
  if (!keyDay()) return null; const d = today().d, K = DAY[d][part], done = S.keyD = S.keyD || {};
  if (!K || done[`${d}.${part}`] != null) return null;
  return { t: K.t, s: K.s, go: () => { closeSheet(); if (PARTS.indexOf(S.day.part) < PARTS.indexOf(part)) { S.day.part = part; S.day.half = false; save(); refresh(); } card(d, part, K); } };
}
function card(d, part, K) {
  sfx.paper();
  modal(`<div class="kicker">${esc(d.split("-").reverse().join("."))}</div><h1>${esc(K.t)}</h1><div class="report">${esc(K.x)}</div>
    <div class="choices row">${K.ch.map((c, i) => `<button class="ch" data-i="${i}"><b>${esc(c.t)}</b></button>`).join("")}</div>`, m => m.querySelectorAll("[data-i]").forEach(b => b.onclick = () => {
    const i = +b.dataset.i, c = K.ch[i], id = `${d}.${part}`; if (S.keyD[id] != null) return; S.keyD[id] = i;
    applyE(c.e); if (part === "evening") spendHalf(); else spendTime(1); save(); refresh();
    modal(`<div class="kicker">${esc(K.t)}</div><h1>${esc(c.t)}</h1><div class="result">${esc(c.r)}</div>${chips(c.e)}<button class="next" id="nx">Go on</button>`, mm => mm.querySelector("#nx").onclick = () => { closeModal(); refresh(); }, { lock: true });
  }), { lock: true });
}
