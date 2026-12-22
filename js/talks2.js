// ===================== Hoofdlijn 2.0 · Akte II · scripts writers' room (zie AKTE2-WR.md, VERHAAL-3.md) =====================
// Formaat als talks1.js (`ends`, `nr9`, `wit`). Verhaal 3.0 (22 dec 2026): de hele Akte herschreven.
// Cast `n` en `fig` mogen "{N}" / een functie van S zijn (het kind heeft vier varianten);
// ctx levert {N} (voornaam kind), {D} (de dode), {R} (rang speler).
import { ECHO } from "./echo.js";   // L5
import { fxKnew } from "./fuchsplan.js";
import { KID, kidOf } from "./quest.js";
import { botched, done4, filled, found, heard } from "./acties.js";   // V4: uitkomst van de handeling vóór dit gesprek
const K = (...ks) => S => ks.includes(kidOf(S));
const keep = k => S => S.own?.keeper === k;
const nkeep = k => S => S.own?.keeper !== k;
const F = f => S => !!S.flags?.[f];
const dead = d => S => (S.tunnel?.dead || "Ilse Brenner") === d;
const her = dead("Ilse Brenner"), him = S => !her(S);   // geslacht van de dode
const knows = S => (S.nr9?.thomas || []).some(r => r.k === "told76");   // {N} weet sinds tenth76 wie er aan het raam stond

export const TALKS2 = {
  // ── 1 · april 1976 · het kind (vier varianten) ─────────────────────────────────
  // monika: registratuur · peterE: balie · peterW: patrouillewagen bij de Bernauer Straße · sabine: Pionierskamer
  // Veld acht: het briefje van Herta heeft een leeg vak voor de naam. Wat jij je van de dode herinnert, zeg je niet.
  counter76: {
    cast: { kid: { n: "{N}", fig: S => KID[kidOf(S)].fig, key: 0xe8e0d0 } },
    ends: {
      lie:  { e: { g: 2, c: -4 }, r: "{N} writes your answer down word for word, asks you how to spell ‘provocation’, and says thank you." },
      file: { e: { g: 4, c: -6 }, flag: "kidFiled76", r: "You open a card on {N} and give it the code name „Frage“. Under ‘Reason’ you type: ‘Subject asked a question.’" },
      meet: { e: { c: 3, d: 6 }, flag: "kidMeet76", r: "‘Thursday, at Kollwitzplatz, by the sandpit,’ you say. {N} thinks about it, and asks whether to bring anything." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "You are at the counter of the Registry. The young woman behind it wears a neat collar and an FDJ badge, and she has stood up for you.", if: K("monika") },
          { who: "kid", t: "My name is Monika Wendt, Genosse Oberleutnant. I've been typing for this building since March.", if: K("monika") },
          { who: "kid", t: "My father was in the factory militia. He died on duty in September 1962, and I would like to see the page that says how.", if: K("monika") },
          { who: "nar", t: "A boy of about fifteen is waiting at the front desk. He holds his cap in both hands, and a slip of paper with your address on it.", if: K("peterE") },
          { who: "kid", t: "My name is Peter Brenner. My mother's death certificate says that she had an accident in Bernauer Straße in 1962.", if: S => K("peterE")(S) && her(S) },
          { who: "kid", t: "My name is Peter Brenner. There's a cutting in my mother's sewing box about a man who died in Bernauer Straße. I think he was my father.", if: S => K("peterE")(S) && him(S) },
          { who: "kid", t: "She says he was nobody. She doesn't say that about anybody else.", if: S => K("peterE")(S) && him(S) },
          { who: "kid", t: "But what sort of accident can you have there? There's nothing in that street except the Wall.", if: S => K("peterE")(S) && her(S), tone: "cut" },
          { who: "nar", t: "A patrol car has stopped at the barrier. In the back sits a boy in jeans, with a day visa from West Berlin.", if: K("peterW") },
          { who: "nar", t: "He has a bunch of tulips on his knees. The policeman has kept him waiting for an hour, and the flowers are wilting.", if: K("peterW") },
          { who: "kid", t: "I'm Peter Brenner. I only wanted to see the house at number nine. My father died behind it in 1962, when I was little.", if: K("peterW") },
          { who: "nar", t: "You have been asked to visit the Pioneers. A girl of thirteen in a red scarf is waiting for you, holding her exercise book like a shield.", if: K("sabine") },
          { who: "kid", t: "I'm Sabine. I'm writing an essay called ‘My father, a hero of our border’. It has to be in by May, Genosse.", if: K("sabine") },
          { who: "kid", t: "The other children all have one real thing about their fathers. I only have what it said in the newspaper in 1962.", if: K("sabine") },
        ],
        clock: 14, silent: "wait",
        opts: [
          { v: "nachfragen", t: "Ask who sent them.", say: "Who gave you my name?", go: "who" },
          { t: "Ask what they know.", say: "What have people told you about that night?", go: "know" },
          { v: "schweigen", t: "Let them talk.", go: "know" },
        ],
      },
      wait: {
        lines: [
          { who: "nar", t: "You take out your pen and write today's date. {N} watches the pen, and starts talking faster." },
        ], go: "know",
      },
      who: {
        lines: [
          { who: "kid", t: "A woman who lives at number nine gave it to me. She's called Herta Schulz, and she has the keys to the cellar." },
          { who: "kid", t: "Frau Schulz wrote every noise down twice, once for you and once for herself. She has lent me her copy.", if: F("hertaIM61") },
          { who: "kid", t: "She says that you told her to forget a noise in that cellar. She would like to know if she may remember it now.", if: S => !!(S.flags?.hertaOut62 || S.flags?.hertaForget62) },
          { who: "kid", t: "She also says that she lent you her bolt-cutters in 1962, and that they belong to the building.", if: F("hertaKey62") },
          { who: "kid", t: "She told me to ask for the officer who wrote it all down. She said that was you.", note: { k: "n76herta", txt: "April 1976: Herta Schulz sent {N} to you. ‘Ask for the one who wrote it down.’" } },
        ], go: "know",
      },
      know: {
        lines: [
          { who: "kid", t: "They say that it happened at night, and that there were shots. And they say that somebody was watching from a window.",
            note: { k: "n76watch", txt: "April 1976: {N} has heard ‘someone was watching’ that night. Everybody in the street looks at the same window." }, nr9: { p: "child", k: "know", t: "1976. {N} knows: night, shots, and that ‘someone was watching’." } },
          { who: "kid", t: "Nobody will tell me which window it was. But when I ask, they all look up at the same one." },
          { who: "nar", t: "‘One child’, it said on the index card downstairs. {N} has ink on one finger, and is unfolding a slip of thin grey paper.", if: found("register76", "report") },
          { who: "kid", t: "Frau Schulz let me have this. Your office sent it to her in 1962, for the house book. ‘Casualties at number nine: one.’" },
          { who: "nar", t: "{N} lays the slip in front of you and puts a finger on the next box. ‘Name’, it says, and the box is empty." },
          { who: "kid", t: "I could have filled it in myself. But I thought it had to be somebody from your office." },
          // §3: wat jij je van de dode herinnert, één keer, niet hardop
          { who: "nar", t: "You remember a militiaman who gave a canary water from the cap of his flask, and showed you a photograph of two little girls. You ask her how she spells Wendt.", if: dead("Horst Wendt") },
          { who: "nar", t: "You remember a policeman of nineteen who needed three matches to light one cigarette. He told you his name. You ask Sabine how old she is.", if: dead("Achim Lenz") },
          { who: "nar", t: "Ilse Brenner once held the number 46 tram for you, and laughed when you thanked her. You ask the boy whether he came by tram.", if: dead("Ilse Brenner") },
          { who: "nar", t: "Thomas told you once that Bernd Kalinke whistled in the tunnel, so that the others could hear he was still there. You ask the boy if he is cold.", if: dead("Bernd Kalinke") },
          { who: "kid", t: "I only need one page that says what happened. It doesn't have to be a long one.", if: K("monika", "peterE") },
          { who: "kid", t: "Can't I just stand in front of the house? Five minutes would be enough. He can come with me if he likes, the policeman.", if: K("peterW") },
          { who: "kid", t: "I need one sentence about him that is true. The jury can always tell when you've made it up.", if: K("sabine") },
        ],
        clock: 16, silent: "silentEnd",
        opts: [
          { v: "luegen", t: "Give the official version.", say: "It was a provocation by agents of the West. It was printed in Neues Deutschland at the time.", end: "lie",
            nr9: { p: "child", k: "you76", t: "1976. You gave {N} the newspaper's version. {N} thanked you." } },
          { v: "melden", t: "Close the matter.", say: "The matter is closed. You will get a letter about it.", end: "file",
            nr9: { p: "child", k: "you76", t: "1976. ‘The matter is closed.’ {N} was given a card, and didn't know it." } },
          { t: "Meet off the books.", say: "We can't talk here. Come to Kollwitzplatz on Thursday and wait by the sandpit.", end: "meet",
            nr9: { p: "child", k: "you76", t: "1976. You told {N}: not here. Thursday, by the sandpit." } },
        ],
      },
      silentEnd: {
        lines: [
          { who: "nar", t: "You slide the slip back across. {N} folds it along the old crease and puts it away in an inside pocket." },
          { who: "kid", t: "Then I'll ask somebody else. Frau Schulz gave me two names, and yours was only the first." },
        ], end: "file",
      },
    },
  },

  // ── 2 · april 1976 · thuis · Katrin strijkt ─────────────────────────────────────
  // Zaadje (alle saves): de Erika staat op tafel, ‘voor de Volkssolidarität’. Bevestiging (keeper katrin): ze kent de naam.
  iron76: {
    cast: { katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff } },
    ends: {
      told:  { e: { fam: 2, d: 1 }, r: "At eleven you find a plate on the stove with the slice of bread on it, and a second one beside it. Katrin has already put out the light." },
      work:  { e: { fam: -2 }, r: "Katrin pulls the plug out of the wall and stands the iron on its end to cool. She goes to bed without asking if you're coming." },
      lied:  { e: { fam: -1, d: 2 }, r: "‘Another night,’ Katrin repeats. She takes the thermos flask down from the shelf, rinses it out, and puts it back where it was." },
      asked: { e: { fam: 1 }, r: "Katrin puts the Erika back in its case, and the case back on top of the wardrobe. She doesn't lock it." },
    },
    start: "iron",
    nodes: {
      iron: {
        lines: [
          { who: "nar", t: "It is nine o'clock in the evening, and your son Jens is asleep. The radio is on low, and your wife Katrin is ironing." },
          { who: "nar", t: "Her Erika typewriter is on the table with its cover off. There is a half-typed list in it for the Volkssolidarität, the pensioners' charity." },
          { who: "katrin", t: "You've just buttered the same slice of bread twice. So something happened at work." },
        ],
        clock: 12, silent: "quiet",
        opts: [
          { t: "Tell her.", say: "Somebody came to see me today and asked about September 1962.", go: "tell" },
          { v: "luegen", t: "Say it's nothing.", say: "It's nothing. It was just work.", go: "work" },
          { v: "nachfragen", t: "Ask about the typing.", say: "What are you typing at nine o'clock at night?", go: "typing" },
        ],
      },
      quiet: {
        lines: [
          { who: "nar", t: "She holds one of Jens's shirts up to the lamp and waits. Then she lays it on the pile and smooths the collar flat." },
          { who: "katrin", t: "So it was work. The bread is getting dry, if you still want it." },
        ], end: "work",
      },
      work: {
        lines: [
          { who: "katrin", t: "Just work. That's what it always is." },
          { who: "katrin", t: "In 1961 you told me that the man in the grey coat was from the Konsum. ‘Work’ is at least shorter.", if: F("katrinLied61") },
          { who: "nar", t: "She turns the shirt over and begins to iron the side that she has already finished." },
        ], end: "work",
      },
      typing: {
        lines: [
          { who: "katrin", t: "It's a list of the pensioners in this street who can't carry their own coal upstairs." },
          { who: "katrin", t: "I type it with three carbons, and I keep the third one myself. Somebody in this house ought to keep a copy of things.", note: { k: "n76erika", txt: "April 1976: Katrin types lists at night on her Erika, ‘for the Volkssolidarität’. Three carbons; she keeps one." } },
          { who: "katrin", t: "That was my answer. Now I'd like yours. What happened?" },
        ],
        opts: [
          { t: "Tell her.", say: "Somebody came to see me today and asked about September 1962.", go: "tell" },
          { t: "Leave it there.", say: "It was a long day, that's all.", end: "asked" },
        ],
      },
      tell: {
        lines: [
          { who: "katrin", t: "It was {N}, wasn't it?", if: keep("katrin"), tone: "cut",
            note: { k: "n76name", txt: "April 1976: Katrin said the name {N} before you did. ‘You said it in your sleep.’" } },
          { who: "katrin", t: "Don't look so surprised. You said the name in your sleep, twice this week.", if: keep("katrin") },
          { who: "nar", t: "She says it without looking up from the cuff. You only heard the name yourself today.", if: keep("katrin") },
          { who: "katrin", t: "Who was it? And don't make that face at me. I'm only asking for a name.", if: nkeep("katrin") },
          { who: "nar", t: "You tell her that it was {N}, and that {N} wants to know how {D} died at number nine.", if: nkeep("katrin") },
          { who: "katrin", t: "Then that's why Frau Schulz stopped me at the baker's. She asked if you were still at the same office.", if: nkeep("katrin"),
            note: { k: "n76name", txt: "April 1976: Katrin had already been asked about you, by Herta Schulz, at the baker's." } },
          { who: "nar", t: "The iron has stopped in the middle of a sleeve. She lifts it just before the cotton starts to smell." },
          { who: "katrin", t: "I climbed three flights with that flask to see if it was a woman. I'd have preferred a woman." },
          { who: "katrin", t: "At that window you told me you'd be another hour. I was still awake at six.", if: F("katrinLied62") },
          { who: "katrin", t: "Was it that night? You can say yes or no. I don't need any more than that." },
        ],
        clock: 14, silent: "noAnswer",
        opts: [
          { t: "Say yes.", say: "Yes. It was that night, and I was at the window when it happened.", bond: { katrin: 1 }, go: "yes" },
          { v: "luegen", t: "Say no.", say: "No. That was another night. When you came up there, nothing happened at all.", bond: { katrin: -1 }, end: "lied",
            note: { k: "n76liedK", txt: "April 1976: you told Katrin that it was another night. She was in flat 3 herself at 23.10, with a flask." } },
        ],
      },
      yes: {
        lines: [
          { who: "katrin", t: "Then don't tell me what you saw. I have to sleep in that bed as well." },
          { who: "nar", t: "She irons a crease into one of Jens's little shirts, and she doesn't take it out again." },
        ], end: "told",
      },
      noAnswer: {
        lines: [
          { who: "nar", t: "You look at the slice of bread. She takes the plate away from in front of you and scrapes the butter back into the dish." },
          { who: "katrin", t: "I know which stairs I climbed, and it was ten past eleven. I'll work out the rest without you." },
        ], end: "work",
      },
    },
  },

  // ── 3 · juli 1976 · Kessler's la, tien voor vier ───────────────────────────────
  // Na de 3D-zoektocht (`search folder`, bestaat). De foto's. Kessler komt om vier.
  // Akte II-verdenking, elke save gelijk: het stempel van het postkantoor in je eigen straat.
  drawer76: {
    cast: { kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 } },
    ends: {
      copy:   { e: { c: 3, d: 8 }, flag: "folderCopy", r: "You type a copy in nine minutes and hide it behind the boiler at home. At five there's a note on your desk, in green ink: ‘Friday, lunch. I need a small favour. K.’" },
      photo:  { e: { c: 2, d: 10 }, flag: "photoKept", r: "One photograph goes behind the Party card in your wallet. At five there's a note on your desk, in green ink: ‘Friday, lunch. I need a small favour. K.’" },
      back:   { e: { g: 1, d: 1 }, r: "At four Kessler straightens the folder, which was straight already. At five there's a note on your desk, in green ink: ‘Friday, lunch. I need a small favour. K.’" },
      caught: { e: { g: -1, d: 2 }, flag: "folderSeen", r: "He drinks his glass, and then yours. ‘Now this is a family matter,’ he says, and he puts the folder back in the drawer himself." },
      ask:    { e: { g: -2, d: 4 }, flag: "folderAsk", r: "He empties both glasses himself. When you get up to go, he asks you, very politely, to close the drawer as you found it." },
    },
    start: "folder",
    nodes: {
      folder: {
        lines: [
          { who: "nar", t: "It is ten to four. Kessler is in a Party meeting until four o'clock, and you are standing at his desk with the bottom drawer open." },
          { who: "nar", t: "In it lies a grey folder about number nine: your report, the post-mortem and a list of names. On the cover is a ‘K.’ in green ink." },
          { who: "nar", t: "It is the file copy of your own report. Field eight, the name of the dead, is still open. In fourteen years nobody has sent it back." },
          { who: "nar", t: "Beside the words ‘The Dienststelle was informed’ stands the time that Kessler added in pencil: 00.40." },
          { who: "nar", t: "Under the papers is an envelope that came with the ordinary post. It was typed to Hauptmann Kessler in person, and there is no sender." },
          { who: "nar", t: "The ‘e’ in ‘Kessler’ sits a hair above the line, as if the typewriter had a fault.", if: nkeep("gerd"),
            note: { k: "n76env", txt: "July 1976: an envelope in Kessler's drawer, posted 17.9.62 in your own street, no sender. Typed. The ‘e’ in ‘Kessler’ sits a hair above the line." } },
          { who: "nar", t: "The typewriter had no fault at all. Every letter of ‘Kessler’ sits exactly on the line.", if: keep("gerd"),
            note: { k: "n76env", txt: "July 1976: an envelope in Kessler's drawer, posted 17.9.62 in your own street, no sender. Typed, every letter level." } },
          { who: "nar", t: "It was posted on 17 September 1962, a Monday. The postmark is from the post office at the end of your own street.", tone: "cut" },
        ],
        go: "prints",
      },
      prints: {
        lines: [
          { who: "nar", t: "There are four photographs in the envelope. They were taken at night without a flash, and they are as grainy as sand." },
          { who: "nar", t: "They show a window on the third floor with a man standing in it. The man is you.", tone: "cut",
            nr9: { p: "you", k: "photos", t: "1976. Four photographs of you at the window of flat 3. Taken from the street." } },
          { who: "nar", t: "Your jacket is buttoned one hole wrong, all the way up. Katrin told you so that night, when she brought the flask." },
          { who: "nar", t: "Somebody stood in the street below while you were watching number nine. In the last picture your hand is on the curtain." },
          { who: "nar", t: "On the back of that last photograph there is a small tick in green ink, the kind that Kessler makes.", if: keep("kessler"),
            note: { k: "n76tick", txt: "July 1976: a green-ink tick on the back of the photograph where your hand is on the curtain." } },
          { who: "nar", t: "On the back of that last photograph there was something in pencil. It has been rubbed out, and the paper has gone rough.", if: nkeep("kessler"),
            note: { k: "n76tick", txt: "July 1976: a pencil note on the back of the photograph where your hand is on the curtain. Rubbed out." } },
          { who: "nar", t: "Somewhere down the corridor a typewriter stops. You hold your breath until it starts again." },
        ],
        clock: 14, silent: "four",
        opts: [
          { v: "notieren", t: "Type out a copy.", end: "copy" },
          { t: "Keep one print.", end: "photo",
            note: { k: "n76print", txt: "July 1976: you kept one print. Your hand on the curtain of flat 3. Someone stood across the street." } },
          { t: "Put it all back.", end: "back" },
          { t: "Wait for Kessler.", go: "four" },
        ],
      },
      four: {
        lines: [
          { who: "nar", t: "At four o'clock the door opens and Kessler comes in, smelling of cold coffee and of a long meeting." },
          { who: "kessler", t: "We talked about the harvest for two hours. We have resolved that this year there should be…" },
          { who: "nar", t: "He has seen the drawer. He hangs up his coat before he turns round, and he takes a long time over the loop." },
          { who: "kessler", t: "You have opened my drawer." },
        ],
        clock: 12, silent: "pour",
        opts: [
          { v: "nachfragen", t: "Ask about the photos.", say: "Who sent you these photographs in 1962?", bond: { kessler: -1 }, go: "photos" },
          { v: "luegen", t: "Say it was open.", say: "The drawer was open. I was only looking for the stamp pad.", go: "lie" },
          { v: "schweigen", t: "Say nothing.", go: "pour" },
        ],
      },
      photos: {
        lines: [
          { who: "kessler", t: "They came in the ordinary post, without a name. They were addressed to me, so I kept them." },
          { who: "kessler", t: "For a week I asked myself who had taken them. Then I stopped, and I would be grateful if you did the same." },
          { who: "nar", t: "He gathers up the photographs and taps the edges level on the desk. The one with your hand on the curtain he puts at the bottom." },
        ], go: "pourAsk",
      },
      lie: {
        lines: [
          { who: "kessler", t: "The stamp pad has been on the left of my desk since 1958, and you've used it yourself. You'll have to think of a better one." },
        ], go: "pour",
      },
      pour: {
        lines: [
          { who: "nar", t: "He takes a bottle of Nordhäuser out of the filing cabinet, puts two glasses on top of your report and fills them." },
          { who: "kessler", t: "Do sit down, please. Until today I was the only one in this building who had seen those pictures." },
          { who: "kessler", t: "On Friday, over lunch, I'm going to ask you for a favour. It's only a small one. It's about a parcel." },
        ],
        end: "caught",
      },
      pourAsk: {
        lines: [
          { who: "nar", t: "Then he takes a bottle of Nordhäuser out of the filing cabinet and fills two glasses. He keeps both of them on his side." },
          { who: "kessler", t: "On Friday, over lunch, I'm going to ask you for a favour. It's only a small one. It's about a parcel." },
        ],
        end: "ask",
      },
    },
  },

  // ── 4 · juli 1976 · Kollwitzplatz, zondag elf uur · Kessler's zus ─────────────
  // Na de 3D-afgifte (`drop`, bestaat). Alleen als Kessler je in 1962 niet afschreef (cond van `spandau`).
  // Iemand op de volgende bank kijkt mee: niet melden is riskant.
  spandau76: {
    cast: { gisela: { n: "Frau Brandes", fig: "fig_burgeres", key: 0xe0d4c0 } },
    ends: {
      leave:  { e: { c: 2, d: 2 }, flag: "kesslerParcel", r: "On Monday there is an unsigned note in your pigeonhole: ‘Sunday, 11.00. Contact with a Western visitor?’ Kessler burns it in his ashtray and calls you by your first name." },
      talk:   { e: { c: 1, d: 3 }, flag: "kesslerParcel", r: "She walks to the S-Bahn without looking back, the way her brother taught her. The man on the next bench writes something in the margin of his newspaper." },
      look:   { e: { d: 2 }, flag: "kesslerParcel", r: "You wrap the box up again, but you do it badly. She notices it at once, and runs her thumb along the torn edge." },
      checked: { e: { g: 1 }, flag: "kesslerParcel", r: "On Monday Kessler asks whether everything was routine. You say that it was, and he writes the word down." },
      report: { e: { g: 6, c: -8 }, flag: "kesslerReported76", r: "A month later she is turned back at the border at Friedrichstraße, and nobody tells her why. Kessler never asks you for a favour again." },
    },
    start: "bench",
    nodes: {
      bench: {
        lines: [
          { who: "nar", t: "Kessler has given you a shoebox wrapped in Neues Deutschland. ‘It's for my sister, from West Berlin,’ he said. ‘Please don't speak to her.’" },
          { who: "nar", t: "She is sitting there now, a woman with grey hair and a camel coat. She has Kessler's eyes, and her day visa is folded inside her glove." },
          { who: "nar", t: "On the next bench a man lowers his newspaper. He looks at the box, and then at you, and then he raises it again." },
          { who: "gisela", t: "My brother told me that you wouldn't speak to me. He says that about the people he trusts." },
          { who: "gisela", t: "He told me you asked him once, at Friedrichstraße, whether he knew anybody in the West. He liked you for it, and it frightened him.", if: F("kesAsked61") },
          { who: "gisela", t: "He says you write everything down. He said it the way people say that a dog bites.", if: F("kesNoted61") },
          { who: "gisela", t: "He says you are the one who never asks him anything. That is why he sent you and not somebody else.", if: F("kesQuiet61") },
        ],
        clock: 12, silent: "walk",
        opts: [
          { v: "schweigen", t: "Leave it. Walk on.", go: "walk" },
          { t: "Sit with her.", say: "He worries too much. I'll sit with you for a minute.", bond: { kessler: 1 }, go: "sit" },
          { v: "nachfragen", t: "Look inside first.", go: "look" },
          { v: "melden", t: "Ask for her papers.", say: "Your papers, please. This is a routine check.", bond: { kessler: -3 }, go: "papers" },
        ],
      },
      walk: {
        lines: [
          { who: "nar", t: "You put the box down beside her and walk on past the sandpit, exactly as Kessler told you to." },
          { who: "nar", t: "Behind you a handbag clicks open and shut. The man with the newspaper looks at his watch." },
        ], end: "leave",
      },
      look: {
        lines: [
          { who: "nar", t: "You stop behind a tree and open the box. There is a jar of Spreewald gherkins in it, and under the jar lies an old photograph." },
          { who: "nar", t: "It shows two children on the beach at Ahlbeck in 1929. The boy, who must be Kessler, is holding his sister's shoes for her." },
        ], end: "look",
      },
      sit: {
        lines: [
          { who: "gisela", t: "Tell me, does he still eat standing up, at the window?" },
          { who: "gisela", t: "In 1945 he asked me every evening if I'd eaten. He asked even when there was nothing in the house to eat." },
          { who: "gisela", t: "He has written to me about his work only once. That was in September 1962.",
            nr9: { p: "kessler", k: "letter62", t: "1962. Kessler wrote to his sister once about work: September '62." } },
          { who: "gisela", t: "He wrote that he'd had a bad night, that somebody was dead who needn't be, and that he had kept his head.",
            note: { k: "n76letter", txt: "July 1976: Kessler's sister, Frau Brandes. His only letter about work, Sept. 1962: ‘Someone dead who needn't be. I kept my head.’" } },
          { who: "nar", t: "She has lowered her voice, because the man on the next bench has stopped turning his pages." },
          { who: "gisela", t: "I was supposed to burn that letter. Please don't tell him that I've still got it." },
        ],
        clock: 12, silent: "go",
        opts: [
          { v: "nachfragen", t: "Ask what she thinks.", say: "What do you think he meant by that?", go: "meant" },
          { t: "Say he's well.", say: "Yes, he still eats standing up. He's well.", bond: { kessler: 1 }, go: "go" },
        ],
      },
      meant: {
        lines: [
          { who: "gisela", t: "I never asked him. I sent him two pounds of coffee and a pair of gloves." },
          { who: "nar", t: "She takes the box onto her lap and holds it there with both hands until the S-Bahn has gone over the bridge." },
        ], end: "talk",
      },
      go: {
        lines: [
          { who: "gisela", t: "I'm glad to hear it. Tell him that I didn't say a word to you. He'll believe it, because he wants to." },
        ], end: "talk",
      },
      papers: {
        lines: [
          { who: "nar", t: "She takes the day visa out of her glove. It is valid until midnight, and everything is in order." },
          { who: "gisela", t: "My brother told me that you were a careful man. He didn't tell me what you were careful about." },
          { who: "nar", t: "The man on the next bench has folded his newspaper and taken out a pencil. If he writes this up before you do, your name will be in it too." },
        ],
        opts: [
          { v: "melden", t: "Write the contact up.", end: "report" },
          { t: "Hand them back.", say: "Everything is in order. Good day, Frau Brandes.", end: "checked" },
        ],
      },
    },
  },

  // ── 5 · november 1976 · Kreisdienststelle · Biermann, de lijst ─────────────────
  list76: {
    cast: { kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 } },
    ends: {
      full:  { e: { g: 5, c: -6, fam: -3 }, flag: "thomasListed", r: "You hand in all twenty-six names. Kessler counts them twice, and his finger stops at the fourth name from the bottom. He asks if you'd like to go home early." },
      gap:   { e: { c: 4, d: 10 }, flag: "thomasCovered", r: "‘Twenty-five names,’ says Kessler, and he files your list. Your ribbon is fresher than the informer's. Side by side, anybody could see which one was retyped." },
      first: { e: { fam: 2, g: -1 }, flag: "thomasAsk", r: "You put the list in your inside pocket. All the way to Lychener Straße you keep your hand flat against it, as if it might fall out." },
    },
    start: "stairs",
    nodes: {
      stairs: {
        lines: [
          { who: "nar", t: "It is 23 November. Kessler stops you on the stairs, with a folder under his arm and a hot Bockwurst in his hand." },
          { who: "kessler", t: "Did you see that songwriter, Biermann, singing in Cologne? Don't answer me. Half the district saw it on Western television." },
          { who: "kessler", t: "Berlin has taken his citizenship away while he was abroad, so he cannot come home. Our writers have protested in an open letter." },
          { who: "kessler", t: "And now somebody in the turbine shop at Bergmann-Borsig is copying that letter and collecting signatures for it." },
          { who: "kessler", t: "Our IM in the factory has sent us the list. I want to know who all these people are by Friday, before lunch." },
        ], go: "list",
      },
      list: {
        lines: [
          { who: "nar", t: "It is a fourth carbon copy on very thin paper. The writers' letter is at the top, and under it are the names from the turbine shop." },
          { who: "nar", t: "Your brother Thomas works there. The fourth name from the bottom, in the neat capitals of a draughtsman, is your own surname.", tone: "cut",
            nr9: { p: "thomas", k: "signed", t: "1976. Thomas signed for Biermann. Fourth from the bottom, in capitals." } },
          { who: "kessler", t: "In 1961 you told me straight away that he was your brother. So I won't ask you who that is.", if: F("toldKessler61") },
          { who: "kessler", t: "In 1961 you told me that he was a distant cousin. I looked it up the same afternoon, and I have never mentioned it.", if: F("liedKessler61") },
          { who: "kessler", t: "You've gone as white as that paper. Sit down for a moment. Nobody is coming up.", if: S => S.bond?.kessler > 0 },
          { who: "kessler", t: "Is there a problem with that list?", if: S => !(S.bond?.kessler > 0) },
        ],
        clock: 14, silent: "friday",
        opts: [
          { v: "melden", t: "Pass it on, complete.", say: "No, there's no problem. You'll have all twenty-six by Friday.", end: "full" },
          { v: "luegen", t: "Retype it without him.", say: "This copy is hard to read. I'll type out a clean one.", end: "gap" },
          { t: "Talk to him first.", say: "I'm not sure about one of the names. I'd like to check it first.", go: "check" },
          { v: "nachfragen", t: "Ask who the IM is.", say: "Who is our source in the turbine shop?", go: "source" },
        ],
      },
      source: {
        lines: [
          { who: "kessler", t: "He's a man who is very fond of turbines, and not at all fond of your brother." },
          { who: "kessler", t: "He says that this is the only copy. He said that about the last one too, and then Berlin rang me up." },
          { who: "nar", t: "While he finishes eating, he takes care not to look at the list in your hand." },
        ],
        opts: [
          { v: "melden", t: "Pass it on, complete.", end: "full" },
          { v: "luegen", t: "Retype it without him.", end: "gap" },
          { t: "Talk to him first.", go: "check" },
        ],
      },
      check: {
        lines: [
          { who: "kessler", t: "If you take one name off a list, people will ask why. Then it becomes a story, and Berlin hates stories." },
          { who: "kessler", t: "Check it, then. But if you're still checking on Friday, I shall have to check it for you, and I'd be obliged to do it properly." },
        ], end: "first",
      },
      friday: {
        lines: [
          { who: "kessler", t: "Friday, then. And I expect the list to be complete." },
          { who: "nar", t: "He goes on up the stairs without looking back. You are left holding the list." },
        ], end: "full",
      },
    },
  },

  // ── 6 · november 1976 · Lychener Straße 40 · Thomas ────────────────────────────
  // Aankomen (3D): het kind komt net de voordeur uit, kijkt naar jou, loopt door.
  // Omslag van de Akte: Thomas liet jouw naam weg, en {N} hoort hem in de gang. Elk pad loopt langs `told` en `back`.
  tenth76: {
    cast: {
      thomas: { n: "Thomas", fig: "fig_burger", key: 0xffc98a },
      kid: { n: "{N}", fig: S => KID[kidOf(S)].fig, key: 0xe8e0d0 },
    },
    ends: {
      off:   { e: { fam: -4, g: 2 }, r: "‘You've never helped me, Herr {R},’ says Thomas. ‘You only came up here to manage me.’ He holds the door open until you have gone through it." },
      deal:  { e: { c: -3, d: 6 }, flag: "thomasDeal", r: "‘Then we have a deal,’ says Thomas, and he shakes your hand. He has never done that before. Then he goes to the sink and washes his." },
      truth: { e: { fam: 5, c: 4, d: 10 }, flag: "thomasTruth", r: "It is dark when you leave. Thomas walks down all four floors with you, and at the street door he asks if you have told Katrin." },
      none:  { e: { fam: -1 }, r: "On the landing you hear the key turn behind you. Then you hear two voices in the kitchen, and one of them is asking questions." },
    },
    start: "table",
    nodes: {
      table: {
        lines: [
          { who: "nar", t: "Your brother Thomas lives on the fourth floor of Lychener Straße 40. He is at the kitchen table, drawing a turbine blade to a tenth of a millimetre." },
          { who: "nar", t: "{N} came down the stairs as you went up. {N} is still asking people how {D} died at number nine in 1962." },
          { who: "thomas", t: "{N} was here just now, and told me that you had been ‘very correct’. I laughed. {N} didn't.", if: S => !S.flags?.kidMeet76 },
          { who: "thomas", t: "{N} was here just now, and told me that you two once sat on a bench and talked about the weather.", if: F("kidMeet76") },
          { who: "thomas", t: "Frau Schulz gives out my name now. I'm the one who dug that tunnel, so I'm the one they get sent to." },
          { who: "thomas", t: "You've moved my letter by about an inch. There are four lines free at the bottom, if you would like to borrow a pen.", if: found("lychener76", "letters") },
          { who: "thomas", t: "And you've had my old exercise book out. ‘Ask the little one first.’ I never did ask you, did I?", if: S => found("lychener76", "books")(S) && !found("lychener76", "letters")(S) },
          { who: "nar", t: "The list with his signature is in your inside pocket. He doesn't know that you have it.", if: F("thomasAsk") },
          { who: "thomas", t: "On Monday they called in all twenty-six of us, one after the other. They kept me in there longest.", if: F("thomasListed") },
          { who: "thomas", t: "On Monday they called in twenty-five people who signed that letter. I sat at my drawing board all day, waiting for them to call me.", if: F("thomasCovered") },
        ],
        clock: 12, silent: "draw",
        opts: [
          { v: "nachfragen", t: "Ask what he told.", say: "What did you tell {N} about that night?", go: "told" },
          { t: "Show him the list.", say: "Look at this. It came from somebody in your turbine shop.", e: { d: 6 }, if: F("thomasAsk"), go: "list" },
          { v: "schweigen", t: "Watch him draw.", go: "draw" },
        ],
      },
      draw: {
        lines: [
          { who: "nar", t: "His pencil goes along the edge of the blade and round the tip without stopping. He puts his other arm across the paper, as he did at school." },
          { who: "thomas", t: "You want to know what I said to {N}. You could have asked me that on any Sunday since 1962." },
        ], go: "told",
      },
      list: {
        lines: [
          { who: "thomas", t: "There I am, fourth from the bottom. I wrote it very clearly, because I'd hate anybody to misread it." },
          { who: "nar", t: "He turns the sheet face down and puts his cup on it." },
          { who: "thomas", t: "And you carry that up here on the same day as {N}. All right. Then you'll want to know what I said about you as well." },
        ], go: "told",
      },
      told: {
        lines: [
          { who: "thomas", t: "{N} asked me who was at the window of flat 3 that night. I said that it was a man." },
          { who: "thomas", t: "I said that I knew his name, and that I wasn't going to say it." },
          { who: "thomas", t: "I thought that you might want to tell {N} yourself.", tone: "calm",
            nr9: { p: "thomas", k: "told76", t: "1976. Thomas told {N}: a man at the window of flat 3. He left out the name." } },
        ],
        go: "back",
      },
      back: {
        lines: [
          { who: "nar", t: "A floorboard creaks. You didn't shut the front door behind you. {N} is standing in the hall, holding a pair of gloves that were left on the hook." },
          { who: "kid", t: "So it was you, and you let me ask everybody else.", tone: "cut",
            nr9: { p: "child", k: "window76", t: "1976. {N} stood in Thomas's hall and heard who was at the window." } },
          { who: "nar", t: "Thomas gets up and pulls out the other chair for {N}. There are only two chairs in his kitchen, and he sits down again on the first." },
          { who: "kid", t: "You dug a tunnel to the West, and you're still living in Lychener Straße. Why?" },
          { who: "thomas", t: "The rent is thirty-two marks, and the stove draws. You won't find that over there." },
          { who: "nar", t: "He says it to the turbine blade. {N} looks at the stove, and nods politely." },
        ], go: "name",
      },
      name: {
        lines: [
          { who: "nar", t: "You say that there is no need for {N} to hear all this. The point of Thomas's pencil goes straight through the paper." },
          { who: "thomas", t: "No need? I have waited for you to come up those stairs and say one word about that night. Any word at all would have done.", tone: "cut" },
          { who: "thomas", t: "You ate at this table. You held my cup in your hand, and you asked me how work was. And then {N} has to come and say it for you!", tone: "shake" },
          { who: "nar", t: "Nobody moves. He has spent three evenings on that drawing, and now there is a hole in it." },
          { who: "thomas", t: "My name stays on that letter, in case that's what they sent you for. Now say what you came to say. {N} is staying.", if: S => !S.flags?.thomasCovered },
          { who: "thomas", t: "And somebody took my name off that list. I signed it, and nobody asked me. Now say what you came to say. {N} is staying.", if: F("thomasCovered") },
        ],
        clock: 16, silent: "silentEnd",
        opts: [
          { v: "drohen", t: "Take your name off.", if: S => !S.flags?.thomasCovered, say: "Take your name off that letter, or I can't help you.", bond: { thomas: -2 }, go: "offK" },
          { t: "Keep the child out.", say: "Keep {N} out of this, and I'll keep your name off the list.", if: S => !S.flags?.thomasListed && !S.flags?.thomasCovered, bond: { thomas: -1 }, go: "dealK" },
          { t: "Keep the child out.", say: "Keep {N} away from all this, and I'll keep your file thin.", if: F("thomasListed"), bond: { thomas: -1 }, go: "dealK" },
          { t: "Keep the child out.", say: "I've already taken you off the list. In return, keep {N} out of it.", if: F("thomasCovered"), bond: { thomas: -1 }, go: "dealK" },
          { t: "Tell him about the photos.", if: S => S.flags?.folderCopy || S.flags?.photoKept || S.flags?.folderAsk,
            say: "Somebody photographed me at that window in 1962.", bond: { thomas: 2 }, go: "truthK",
            nr9: { p: "thomas", k: "photos", t: "1976. You told Thomas about the photographs, with {N} at the table." } },
          { t: "Tell him about the drawer.", if: S => !(S.flags?.folderCopy || S.flags?.photoKept || S.flags?.folderAsk),
            say: "Kessler keeps a secret folder about that night. I've seen it.", bond: { thomas: 2 }, go: "truthK" },
        ],
      },
      offK: {
        lines: [
          { who: "nar", t: "{N} looks at your coat, and then at your shoes. Then {N} gets up, puts the chair back under the table and goes down the stairs.", exit: "kid" },
          { who: "thomas", t: "Help me. You stood at that window with your binoculars, and now you want to help me." },
        ], end: "off",
      },
      dealK: {
        lines: [
          { who: "nar", t: "{N} is sitting between the two of you while you say it, with one glove on." },
          { who: "kid", t: "I'm still here, you know. You could have asked me." },
          { who: "kid", t: "Goodbye, Thomas. Thank you for the coffee. I'll find my own way down.", tone: "cut" },
          { who: "nar", t: "Thomas listens to the footsteps until the street door shuts. He could have called out on any of the four landings.", exit: "kid" },
        ], end: "deal",
      },
      truthK: {
        lines: [
          { who: "nar", t: "You tell them about four photographs of a man at a window. You hear yourself say ‘a man’, and you have to begin the sentence again.", if: S => S.flags?.folderCopy || S.flags?.photoKept || S.flags?.folderAsk },
          { who: "nar", t: "You tell them about the grey folder, and about the report in it. You say ‘the undersigned’, and you have to begin the sentence again.", if: S => !(S.flags?.folderCopy || S.flags?.photoKept || S.flags?.folderAsk) },
          { who: "kid", t: "Then somebody was watching you as well. Can I go and ask them?" },
          { who: "thomas", t: "He doesn't know who it was. Look at him. He's been carrying that about since the summer, and he hasn't told a soul." },
          { who: "nar", t: "Thomas gets up and pushes his own chair across to you. He stays on his feet, with his back against the stove." },
        ], end: "truth",
      },
      silentEnd: {
        lines: [
          { who: "nar", t: "You look at the hole in the paper. Thomas folds the drawing in half, blade and all, and puts it in the coal bucket." },
          { who: "thomas", t: "Then go home. Mind the third step, it's loose." },
          { who: "nar", t: "{N} pulls the chair in a little, so that you can get past." },
        ], end: "none",
      },
    },
  },

  // ── 7 · december 1976 · Kreisdienststelle · Turbine (midden) ───────────────────
  // Handeling: typemachine, drie doorslagen. Eindes = keuzes van `u4` (bestaat).
  // Verhaal 3.0: eerst de map over je broer; Wenzel (D3 ronde 2, 19 dec) komt er tijdens het typen tussen.
  turbine76: {
    cast: { kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 }, wenzel: { n: "Hauptmann Wenzel", fig: "fig_stasi", key: 0xd8c8b0 } },
    ends: {
      plan:   { e: { g: 8, c: -10, fam: -8 }, flag: "thomasPlan", r: "In January Thomas is moved from the drawing office to the test bay. He is allowed to take his pencils with him, but there is no table there." },
      soft:   { e: { c: 4, d: 12 }, flag: "thomasSoft", r: "Your plan depends on three informers who don't exist. Kessler reads it very slowly. ‘It's nearly Christmas,’ he says, ‘so I'll let you have that.’" },
      recuse: { e: { g: -4, c: 2, d: 4 }, flag: "thomasRecuse", r: "The younger man's plan is twice as long as yours would have been. The first word he uses for your brother is ‘hostile’." },
      leave:  { e: { fam: 3, d: 16 }, flag: "thomasLeave", r: "‘You're the one who wants me to leave,’ says Thomas. ‘I live here.’ He tears the application in half and gives you one half as a receipt." },
    },
    start: "folder",
    nodes: {
      folder: {
        lines: [
          { who: "nar", t: "It is the week before Christmas. Kessler, your chief, has put a new folder on your desk and stays standing beside it." },
          { who: "nar", t: "On the cover he has written OPK „Turbine“ in green ink, and under that your own surname. It is a file on your brother.", tone: "cut" },
          { who: "kessler", t: "He signed his name for a singer that Berlin has thrown out. Now Berlin wants him watched, and it wants him moved." },
          { who: "kessler", t: "This isn't your brother's first folder. You opened that one yourself in 1961, and it was named after an insect.", if: F("kellerFile") },
          { who: "kessler", t: "You've filled in the opening sheet, I see. ‘Relationship: brother.’ Without being asked, and in black ink.", if: filled("turbine76", "Relationship to the officer") },
          { who: "kessler", t: "You left something out on the opening sheet. I've put it in for you, in green. It's only one word.", if: botched("turbine76", "Relationship to the officer") },
          { who: "kessler", t: "I need a Maßnahmeplan from you by the twenty-third: what we're going to do to him, and in what order." },
        ],
        clock: 14, silent: "slice",
        opts: [
          { v: "nachfragen", t: "Ask why you.", say: "Why are you giving this to me? You know that he's my brother.", go: "why" },
          { t: "Take the folder.", say: "You'll have it by the twenty-third.", go: "machine" },
          { t: "Refuse it.", say: "He's my brother. Please give it to somebody else.", bond: { kessler: -2 }, go: "refuse",
            nr9: { p: "thomas", k: "turbine", t: "1976. OPK „Turbine“: you gave it away. Thomas never knew who had it." } },
        ],
      },
      slice: {
        lines: [
          { who: "nar", t: "Kessler puts a slice of Stollen on the folder. When he takes his hand away, there is icing sugar on your brother's name." },
          { who: "kessler", t: "Eat something first. You're going to say that he's your brother, and I would like you to have eaten when you say it." },
        ], go: "why",
      },
      why: {
        lines: [
          { who: "kessler", t: "Because two lists came in from that factory, and yours was a name short. Berlin noticed. That is why they asked for you.", if: F("thomasCovered") },
          { who: "kessler", t: "The rules say that nobody works on his own brother. But Berlin has asked for you by name.", if: S => !S.flags?.thomasCovered },
          { who: "kessler", t: "A stranger will write that your brother is ‘hostile’. You will write that he is ‘misguided’." },
          { who: "kessler", t: "A misguided man is moved to another job. A hostile man is put on trial. So please choose your adjective carefully." },
        ],
        opts: [
          { t: "Take the folder.", say: "You'll have it by the twenty-third.", go: "machine" },
          { t: "Refuse it.", say: "Then let the stranger write it. I can't.", bond: { kessler: -2 }, go: "refuse",
            nr9: { p: "thomas", k: "turbine", t: "1976. OPK „Turbine“: you gave it away. Thomas never knew who had it." } },
        ],
      },
      refuse: {
        lines: [
          { who: "kessler", t: "As you wish. Then it goes to somebody younger. He has no brother, and he is very keen." },
          { who: "nar", t: "He picks up the folder and waits for a moment, with his back to you. Then he turns off your desk lamp and takes it down the corridor." },
        ], end: "recuse",
      },
      machine: {
        lines: [
          { who: "nar", t: "You put a new ribbon in the typewriter, and three sheets of carbon paper. You type the heading: ‘Measures, OPK „Turbine“’." },
          { who: "nar", t: "Two lists from the turbine shop are clipped into the folder. The shorter one is yours.", if: F("thomasCovered") },
          { who: "nar", t: "The first point is always the same: ‘Who is who?’ For other people it takes you a month. This time you type for ten minutes without stopping." },
          { who: "nar", t: "At the next desk Hauptmann Wenzel, who is getting over the flu, looks up from an informer's report. He has a red pencil in his hand." },
          { who: "wenzel", t: "My informer „Tresen“ is a waitress at the Café Mosaik. She has a list of everybody who was there on the day the writers' protest came out." },
          { who: "wenzel", t: "There's a Thomas on it, an engineer, by the window. He has the same surname as you. Is that a relative?" },
        ],
        clock: 12, silent: "wsilent",
        opts: [
          { v: "luegen", t: "Ask him to drop it.", say: "Leave him out of your report, Wenzel. It's my brother, and he was only drinking a beer.", flag: "wenzelOwed76", bond: { kessler: -1 }, go: "wowed" },
          { t: "Tell him to keep it.", say: "Yes, that's my brother. Put him in your report like everybody else.", flag: "wenzelKept76", bond: { kessler: 1 },
            nr9: { p: "thomas", k: "mosaik", t: "1976. You let Wenzel keep your brother's name on his list." }, go: "wkept" },
        ],
      },
      wsilent: {
        lines: [
          { who: "nar", t: "Wenzel reads the heading on the sheet in your typewriter, upside down. He blows his nose for longer than he needs to." },
          { who: "wenzel", t: "I'll leave it in, then. It's not my job to leave things out." },
        ], go: "second",
      },
      wowed: {
        lines: [
          { who: "wenzel", t: "All right, I'll leave him out. But you'll owe me one, and I always remember who owes me." },
          { who: "nar", t: "He crosses the name out with his red pencil, neatly, so that it can still be read." },
        ], go: "second",
      },
      wkept: {
        lines: [
          { who: "wenzel", t: "Like everybody else. I've got a brother in Gera. I hope they never ask me." },
        ], go: "second",
      },
      second: {
        lines: [
          { who: "nar", t: "In the second point you have to say what will be done to him. The carriage is at the left margin, under your brother's name." },
        ],
        clock: 18, silent: "kessler",
        opts: [
          { v: "melden", t: "Write a real plan.", go: "planK",
            nr9: { p: "thomas", k: "turbine", t: "1976. OPK „Turbine“: your plan. Test bay, no travel. He will guess the author." } },
          { v: "luegen", t: "Write one that fails.", end: "soft",
            nr9: { p: "thomas", k: "turbine", t: "1976. OPK „Turbine“: your plan, built to fail. Kessler read it twice." } },
          { t: "Get him out instead.", go: "out" },
        ],
      },
      planK: {
        lines: [
          { who: "nar", t: "You know that he can't work with noise behind him. You type: ‘Transfer from the drawing office to the test bay.’" },
          { who: "nar", t: "You know which conference he has been hoping for since spring. You type: ‘No travel.’ You don't have to look anything up." },
          { who: "nar", t: "It is a good plan. You read it through once more, and correct a comma." },
        ], end: "plan",
      },
      kessler: {
        lines: [
          { who: "nar", t: "The paper has begun to curl in the machine. Kessler is standing behind your chair. You can smell the Stollen on his hands." },
          { who: "kessler", t: "Write this as your second point: ‘He is transferred to other work.’ And as your third: ‘He is not allowed to travel.’" },
          { who: "kessler", t: "The fourth point is the signature. I'm afraid that has to be yours." },
        ], end: "plan",
      },
      out: {
        lines: [
          { who: "nar", t: "There is another way. If Thomas applies to leave the country before the plan is finished, he is no longer a case for this folder." },
          { who: "nar", t: "You take an application form out of the cupboard. Kessler is standing in the doorway, and he has seen which shelf it came from." },
          { who: "kessler", t: "If your brother applied to leave, he would be somebody else's case, and I could close this folder.", if: S => S.bond?.kessler > 0 },
          { who: "kessler", t: "I'm having my Stollen now, and I never see anything while I'm eating. I shall be finished in five minutes.", if: S => S.bond?.kessler > 0 },
          { who: "kessler", t: "An officer whose brother wants to leave for the West. If that form reaches my desk, I shall have to write a page about you as well.", if: S => !(S.bond?.kessler > 0) },
        ],
        opts: [
          { t: "Go to Thomas tonight.", end: "leave",
            nr9: { p: "thomas", k: "turbine", t: "1976. You told Thomas to leave. He tore the form in half and gave you one half." } },
          { t: "Write the plan.", go: "planK" },
        ],
      },
    },
  },

  // ── 8 · december 1976 · Kollwitzstraße 12 · Gerd met gereedschapstas ───────────
  // Handeling: meekijken in de meterkast (3D). Bevestiging (keeper gerd): de Wohnungsverwaltung stuurde hem.
  wiring76: {
    cast: { gerd: { n: "Gerd", fig: "fig_arbeider", key: 0xffe0a0 } },
    ends: {
      in:    { e: { fam: 1 }, flag: "gerdWired76", r: "Before he goes he mends the lamp that Katrin has been complaining about for a year. He doesn't leave a bill." },
      watch: { e: { d: 2 }, flag: "gerdWired76", r: "You stand next to the cupboard for the whole hour and watch his hands. When he has finished he takes the torch out of yours, and thanks you." },
      out:   { e: {}, r: "‘Then I'll come another time,’ says Gerd. ‘That's a pity. I had bet myself one mark that you would let me in.’" },
    },
    start: "door",
    nodes: {
      door: {
        lines: [
          { who: "nar", t: "It is Saturday. Gerd Mahlow, the electrician who used to be Thomas's best friend, is standing on your landing with his toolbag." },
          { who: "gerd", t: "Good morning. The housing office sent me. They want me to look at your wiring.", if: keep("gerd"),
            note: { k: "n76gerd", txt: "December 1976: Gerd came to check your wiring. ‘The Wohnungsverwaltung sent me.’" } },
          { who: "gerd", t: "Good morning. I've been mending the light on the stairs next door. I thought I'd have a look at yours while I'm here.", if: nkeep("gerd"),
            note: { k: "n76gerd", txt: "December 1976: Gerd dropped by. Fixing the stair light next door." } },
          { who: "gerd", t: "There's my doorbell, two short and one long. I ran that wire the long way round, behind the skirting.", if: S => S.flags?.gerdBell62 || S.flags?.bellAsked62 },
          { who: "gerd", t: "Somebody took my doorbell apart once, and put it back together crooked. I can always tell other people's work.", if: F("bellChecked62") },
          { who: "gerd", t: "You said eighteen months was the same for everybody. Until Christmas a neighbour had to lift my mother out of bed.", if: F("gerdServed") },
          { who: "gerd", t: "You signed a form for me once. My mother wasn't left alone for a single night, because of that. I don't forget it.", if: F("gerdOwes") },
        ],
        clock: 10, silent: "in",
        opts: [
          { t: "Let him in.", go: "in" },
          { v: "nachfragen", t: "Ask who sent him.", say: "Who really sent you, Gerd?", go: "who" },
          { t: "Send him off.", say: "It isn't a good moment, Gerd. Come another time.", bond: { gerd: -1 }, end: "out" },
        ],
      },
      who: {
        lines: [
          { who: "gerd", t: "The housing office did, as I said. I've got a form for it and everything.", if: keep("gerd") },
          { who: "nar", t: "He does have a form, and it is stamped. It says that the tenant need not be at home.", if: keep("gerd") },
          { who: "nar", t: "Later the caretaker tells you that nobody in the house has asked for an electrician.", if: keep("gerd") },
          { who: "gerd", t: "Nobody sent me. Well, Thomas did, if you like. He wanted to know whether you still open the door.", if: nkeep("gerd") },
          { who: "nar", t: "He is already kneeling, and has put his bag down in your hall. He knows where the cupboard is without asking.", if: nkeep("gerd") },
        ], go: "in",
      },
      in: {
        lines: [
          { who: "nar", t: "He opens the hall cupboard. The electricity meter is in there, with the fuses and a tangle of wires from 1928 and from 1961." },
          { who: "gerd", t: "Who on earth put in this wiring? Oh, I see. I did." },
          { who: "nar", t: "He fits a new junction box behind the meter. You don't know much about wiring, but you do know that a lamp doesn't need one.", if: keep("gerd"),
            note: { k: "n76box", txt: "December 1976: Gerd fitted a new junction box behind your meter. For a lamp." } },
          { who: "nar", t: "He pulls the cover off your fuses, looks at them for a long time, and puts it back. He doesn't say what he was looking for.", if: nkeep("gerd") },
          { who: "nar", t: "Then he goes out to the landing and switches on the stair light. You see his lips move. At eleven he switches it off again." },
          { who: "gerd", t: "Eleven seconds. It holds." },
          { who: "gerd", t: "I'm still owed five marks for those stairs at number nine. I had the bet with Thomas, and he still hasn't paid me.", if: F("gerdPassed") },
          { who: "gerd", t: "You cost me five marks on those stairs at number nine. I paid up, too, in Westmarks.", if: S => S.flags?.gerdHeld && !S.flags?.gerdPassed },
          { who: "gerd", t: "I put in whatever they ask me to put in. I never ask them what it's for." },
          { who: "nar", t: "He says it into the cupboard, and tightens a screw that was tight already." },
          { who: "gerd", t: "Thomas showed me half of an application form. He says that his brother has the other half.", if: F("thomasLeave") },
          { who: "gerd", t: "Thomas says that your office has a folder on him. I told him that I don't read folders.", if: S => S.flags?.thomasTruth && !S.flags?.thomasLeave },
        ],
        clock: 12, silent: "quiet",
        opts: [
          { v: "luegen", t: "Deny it.", say: "There's nothing to tell, Gerd. Thomas talks too much.", if: S => S.flags?.thomasTruth || S.flags?.thomasLeave, bond: { gerd: -1 }, go: "denied" },
          { v: "schweigen", t: "Hold the torch.", go: "watchEnd" },
          { t: "Offer him a beer.", say: "Would you like a beer? It's Saturday, after all.", bond: { gerd: 1 }, go: "beer" },
        ],
      },
      denied: {
        lines: [ { who: "gerd", t: "Good. Then I'll tell him that you said so. He'll believe me once, but I don't think he'll believe me twice." } ],
        end: "in",
      },
      quiet: {
        lines: [ { who: "gerd", t: "You can go and sit down. I'll give you a shout when the light goes off, so that you don't get a fright." } ],
        end: "in",
      },
      watchEnd: {
        lines: [ { who: "gerd", t: "Hold the torch still, please, and a bit lower. That's it. Nobody ever checks a separate fuse, you know." } ],
        end: "watch",
      },
      beer: {
        lines: [
          { who: "nar", t: "He drinks half of it, puts the bottle on top of the electricity meter and finishes the job with one hand." },
          { who: "gerd", t: "In the old days there were three of us and two bottles. I always got the last one, because I had the opener." },
        ], end: "in",
      },
    },
  },

  // ── 9 · augustus 1977 · Kollwitzplatz · het bankje ─────────────────────────────
  // Eindes = `u5` (bestaat). Kaffee-Mix sinds juli 1977. De bekentenis speelt in `tell`; veld negen komt terug
  // (diedOnce62 / diedMin62 / diedOpen62 uit report62). De waarheid noemt ook Thomas en Gerd: dat is de prijs.
  bench77: {
    cast: { kid: { n: "{N}", fig: S => KID[kidOf(S)].fig, key: 0xe8e0d0 } },
    ends: {
      truth:  { e: { c: 8, d: 12, g: -3 }, flag: "childTruth", r: "{N} screws the cap back on the flask. That evening somebody rings Gerd Mahlow's bell for a long time. He stands behind the door with the light off." },
      blame:  { e: { c: -6, g: 2 }, flag: "childBlame", r: "{N} nods quickly, like somebody who has been told the time. On Monday {N} is waiting outside Kessler's door." },
      silent: { e: { d: 2 }, flag: "childSilent", r: "‘Then I'll keep on asking people,’ says {N}, and walks away. The second cup stays behind on the bench, still full." },
    },
    start: "bench",
    nodes: {
      bench: {
        lines: [
          { who: "nar", t: "It is Saturday. {N} is waiting for you on the bench by the sandpit, with a thermos flask and two cups." },
          { who: "nar", t: "When you sit down, the man with yesterday's newspaper folds it up and walks away. You have his picture in your coat.", if: S => S.tunnel?.pic77 === "man" },
          { who: "nar", t: "The beat policeman has tied his shoelace and is walking on. You have him in your camera, and he knows it.", if: S => S.tunnel?.pic77 === "vopo" },
          { who: "kid", t: "You've just photographed the woman at the sandpit. She's my mother's neighbour. She only came along so that I wouldn't be alone with you.", if: S => S.tunnel?.pic77 === "woman" && !(her(S) && K("peterE")(S)) },
          { who: "kid", t: "You've just photographed the woman at the sandpit. She's my grandmother's neighbour. She only came along so that I wouldn't be alone with you.", if: S => S.tunnel?.pic77 === "woman" && her(S) && K("peterE")(S) },
          { who: "kid", t: "We sat on this same bench last year. I came back the Thursday after that, but you didn't.", if: F("kidMeet76") },
          { who: "kid", t: "They think I'm at the dentist. I've never told a lie at the Registry before, and nobody even asked.", if: K("monika") },
          { who: "kid", t: "At home they think I'm at football. I had to bring my boots.", if: K("peterE") },
          { who: "kid", t: "My visa runs out at midnight, so we've got plenty of time.", if: K("peterW") },
          { who: "kid", t: "My essay won in May. My teacher wrote the last sentence for me, because I couldn't think of one.", if: K("sabine") },
          { who: "kid", t: "Thomas told me where you were standing. I want to know what you did when the shooting stopped.", if: knows, tone: "cut" },
          { who: "kid", t: "Frau Schulz says that the man at the window came from your office. I want to know if it was you.", if: S => !knows(S), tone: "cut" },
        ],
        clock: 14, silent: "wait",
        opts: [
          { v: "nachfragen", t: "Ask what happens then.", say: "And what will you do when you know?", go: "then" },
          { t: "Hold out your cup.", go: "wait" },
        ],
      },
      wait: {
        lines: [
          { who: "nar", t: "{N} fills one cup and gives it to you. A woman walks past with a pram, and you both wait until she is out of earshot." },
          { who: "kid", t: "I can wait. We had to learn it at school." },
        ], go: "then",
      },
      then: {
        lines: [
          { who: "kid", t: "When I know it, I can stop asking people. They don't like it. They start looking for their keys." },
          { who: "kid", t: "You were there. Your own report says that you were present from 22.40. I work in the Registry, and I can read.", if: S => S.flags?.rep62t && kidOf(S) === "monika" },
          { who: "kid", t: "You only have to tell me once. I'll remember it." },
        ],
        clock: 18, silent: "silentEnd",
        opts: [
          { t: "Tell the truth.", say: "I was at the window. I'll tell you all of it, from the beginning.", go: "tell",
            nr9: { p: "child", k: "bench", t: "1977. On the bench, you told {N} the truth, in order, with Thomas and Gerd in it." } },
          { v: "luegen", t: "Give another name.", say: "Thomas has got it wrong. I'd been relieved by then. It was my chief at that window, Kessler.", if: knows, end: "blame",
            nr9: { p: "child", k: "bench", t: "1977. On the bench, you gave {N} another name. {N} believed it." } },
          { v: "luegen", t: "Give another name.", say: "It wasn't me at that window. It was my chief, Kessler.", if: S => !knows(S), end: "blame",
            nr9: { p: "child", k: "bench", t: "1977. On the bench, you gave {N} another name. {N} believed it." } },
          { v: "schweigen", t: "Say nothing.", go: "silentEnd",
            nr9: { p: "child", k: "bench", t: "1977. On the bench, you said nothing. {N} will keep asking." } },
        ],
      },
      tell: {
        lines: [
          { who: "nar", t: "You begin with ten past eleven, and the flask that your wife brought up to you. {N} takes your cup and starts to pour." },
          { who: "you", t: "My brother needed to know when the patrol came past. He asked me, and I gave him the right times. It went wrong all the same.", if: F("timesTrue") },
          { who: "you", t: "My brother needed to know when the patrol came past. He asked me, and I gave him the wrong times.", if: F("timesFalse"), tone: "whisper" },
          { who: "you", t: "My brother needed to know when the patrol came past. He asked me, and I told him that I couldn't help him.", if: S => !S.flags?.timesTrue && !S.flags?.timesFalse },
          { who: "you", t: "At twenty past twelve somebody switched on the stair light, as a signal. That was Gerd Mahlow, a friend of his. He's an electrician." },
          { who: "kid", t: "Do they know that you're telling me their names?" },
          { who: "you", t: "No." },
          { who: "nar", t: "You tell {N} about the shots. The cup is full, and {N} goes on pouring. The coffee runs over the saucer and through the slats of the bench." },
          { who: "kid", t: "Did he call for anybody, or was it too quick for that?", if: him },
          { who: "kid", t: "Did she call for anybody, or was it too quick for that?", if: her },
          { who: "you", t: "I don't know, because I was writing down the time." },
          { who: "kid", t: "What was the time, then?" },
          // veld negen uit report62
          { who: "you", t: "Ten past one. In my report I typed ‘at once’, because the doctor had. It was more like four minutes.", if: F("diedOnce62") },
          { who: "you", t: "Ten past one. It was quiet again at fourteen minutes past. I put that in my report, and nobody ever asked me about it.", if: S => S.flags?.diedMin62 && !S.flags?.diedOnce62 },
          { who: "you", t: "Ten past one. The form also asked when it was over. I left that open. It was about four minutes later.", if: S => S.flags?.diedOpen62 && !S.flags?.diedOnce62 && !S.flags?.diedMin62 },
          { who: "you", t: "Ten past one. It was quiet again about four minutes later.", if: S => !S.flags?.diedOnce62 && !S.flags?.diedMin62 && !S.flags?.diedOpen62 },
          { who: "nar", t: "{N} looks at the houses on the other side of the square, and counts something with one finger. It is the floors, from the street up to the third." },
          { who: "nar", t: "Then {N} sees the flask, stands it upright, and dries the bench with a handkerchief." },
          { who: "kid", t: "It's the new Kaffee-Mix, I'm afraid. I put sugar in yours, because I didn't know." },
        ], end: "truth",
      },
      silentEnd: {
        lines: [ { who: "nar", t: "You drink your coffee, which has gone cold. {N} watches you until the cup is empty, and then holds out a hand for it." } ],
        end: "silent",
      },
    },
  },

  // ── 10 · augustus 1977 · Pohl's keuken · Eingaben ──────────────────────────────
  // `tel` (telefoon) gaat hierin op. Zaadje: ordner per jaar, 1962 de dikste. Bevestiging (keeper pohl): nrs. 41–43 ontbreken.
  pohl77: {
    cast: { pohl: { n: "Herr Pohl", fig: "fig_burger", key: 0xd9cfa8 } },
    ends: {
      type:    { e: { fam: 1, d: 2 }, flag: "pohlTyped77", r: "He signs the letter and files the carbon copy under ‘K’, for Kaffee. At the door he thanks you for coming, and then he thanks you again." },
      read:    { e: { d: 3 }, r: "He lets you look through it for as long as you like, and he puts the kettle on twice. He doesn't ask what you are looking for." },
      decline: { e: { fam: -1 }, r: "‘Of course, you're a busy man,’ says Herr Pohl. ‘I'll write to them myself. I always have.’ He had put out two cups." },
    },
    start: "kitchen",
    nodes: {
      kitchen: {
        lines: [
          { who: "nar", t: "You are in the kitchen of your neighbour, Herr Pohl. On a shelf stand his grey box files, one for every year from 1949 to 1977." },
          { who: "pohl", t: "I'm writing an Eingabe, a letter of complaint, to the Council of Ministers. It's about the new coffee." },
          { who: "pohl", t: "It's only half coffee, and the other half is peas and rye. I think a man has a right to know which half he's drinking." },
          { who: "pohl", t: "You filled in the cover sheet without a single mistake, Nachbar. In twenty-eight years nobody from an office has ever managed that.", if: filled("eingabe77") },
          { who: "pohl", t: "I had to correct your cover sheet. I've kept the old one. It is in the box file under ‘N’, for Nachbar.", if: botched("eingabe77") },
          { who: "pohl", t: "And the number 46 tram was eight minutes late on Tuesday. I waited for it all the same. I like to see who gets off." },
          { who: "nar", t: "There is a grey telephone on his kitchen wall. He gives it a wipe with his sleeve every time he walks past it.", if: keep("pohl"),
            note: { k: "n77phone", txt: "1977: Pohl has had a telephone since 1976. Eight years of Eingaben, then one inside a week." } },
          { who: "pohl", t: "And I still don't have a telephone, after nine years on the waiting list. I've written to them about that as well, with two carbon copies.", if: nkeep("pohl") },
          { who: "pohl", t: "You were the only one under forty who toasted me back, at my birthday in the courtyard. I haven't forgotten.", if: F("pohlToast62") },
          { who: "pohl", t: "You asked me about Moscow once, at my birthday. There's a folder for 1937 on that shelf, but it's empty.", if: F("pohlMoscow62") },
          { who: "pohl", t: "You left my birthday early, that time in the courtyard. I kept a chair for you all evening, and your piece of cake until Monday.", if: F("pohlLeft62") },
          { who: "pohl", t: "Your hand is steadier than mine these days. Would you type this letter for me, on my Olympia?" },
        ],
        clock: 12, silent: "type",
        opts: [
          { t: "Type it for him.", flag: "pohlTyped77", go: "type" },
          { v: "nachfragen", t: "Ask about the folders.", say: "Do you keep a carbon copy of every letter you write?", go: "folders" },
          { t: "Excuse yourself.", say: "I'm afraid I can't tonight, Herr Pohl.", end: "decline" },
        ],
      },
      type: {
        lines: [
          { who: "nar", t: "You sit down and type. He dictates a sentence, then he corrects the sentence, and then he corrects the correction." },
          { who: "pohl", t: "Please end it ‘with socialist greetings’, and not ‘kind regards’. Last time I did that, they answered me. It was one word, but it was an answer." },
          { who: "pohl", t: "Now would you read it out to me? I should like to hear it once in somebody else's voice." },
          { who: "nar", t: "You read it out. He sits with his hands on his knees and listens to every word of it, as if it had come in the post." },
        ], go: "folders",
      },
      folders: {
        lines: [
          { who: "pohl", t: "I keep every single letter, and I number them. The 46 tram has eleven all to itself." },
          { who: "nar", t: "The box file for 1962 is the thickest on the whole shelf. It is wider than your hand.",
            note: { k: "n77pohl62", txt: "1977: Pohl's folder of Eingaben for 1962 is the thickest on the shelf." } },
          { who: "pohl", t: "That was a busy year for me. There were the cellars and the trams to write about, and the border, of course." },
        ],
        clock: 12, silent: "close",
        opts: [
          { v: "notieren", t: "Leaf through 1962.", go: "leaf" },
          { t: "Leave it shut.", go: "close" },
        ],
      },
      leaf: {
        lines: [
          { who: "nar", t: "You read letters about trams, about coal and about a dog that barks. He has numbered them in red pencil, from one to sixty-seven." },
          { who: "nar", t: "In September 1962 the numbers go from forty straight to forty-four. Three letters are missing, and they are from the week of that night.", if: keep("pohl"),
            note: { k: "n77gap", txt: "1977: in Pohl's 1962 folder, carbons 41 to 43 are missing. September." } },
          { who: "nar", t: "In September 1962 he complains about noise on the stairs at number nine, ‘after the last tram’. He says nothing else about that night.", if: nkeep("pohl"),
            note: { k: "n77noise", txt: "1977: Pohl, Eingabe no. 41, Sept. 1962: noise on the stairs at number nine, ‘after the last tram’." } },
          { who: "pohl", t: "Carbon copies do wander off sometimes. I've written to the Post about it.", if: keep("pohl") },
          { who: "pohl", t: "Nobody ever answered that one. So I wrote to the tram company as well, to be on the safe side.", if: nkeep("pohl") },
        ], end: "read",
      },
      close: {
        lines: [ { who: "pohl", t: "Quite right, it's late. Another evening, perhaps. I'm nearly always in." } ],
        opts: [
          { t: "Say goodnight.", if: F("pohlTyped77"), end: "type" },
          { t: "Say goodnight.", if: S => !S.flags?.pohlTyped77, end: "decline" },
        ],
      },
    },
  },

  // ── 11 · 7 oktober 1977 · Alexanderplatz → de lijsten (climax) ─────────────────
  // Handeling (3D): het kind zoeken in de menigte (alleen Peter). Daarna het gesprek op de plek per variant. Eindes = `u6*` (bestaat);
  // elke eind-key → `tunnel.kidEnd` (zoals u6*), zodat 1983 hem leest.
  alex77: {
    cast: { kid: { n: "{N}", fig: S => KID[kidOf(S)].fig, key: 0xe8e0d0 } },
    ends: {
      freed: { e: { c: 4, d: 8, g: -2 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "freed"; }, r: "Peter is out by the morning, with his belt. An apprentice has his place in the cell. Your name is on both release slips, and Berlin gets a copy of each." },
      court: { e: { g: 4, c: -6 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "court"; }, r: "Peter gets eight months, suspended. The sentence goes with him to every workshop where he asks for an apprenticeship." },
      ban:   { e: { g: 3, c: -4 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "ban"; }, r: "Peter tries to come over twice more and is turned back both times. After that he sends the tulips by post, to number nine, which no longer has a letterbox." },
      free:  { e: { c: 4, d: 6 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "free"; }, r: "On his sixth visit Peter leaves the flowers at the sign. A border guard picks them up, looks round, and puts them in a bucket of water." },
      moved: { e: { g: 4, c: -6 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "moved"; }, r: "Monika is moved to the Konsum head office in Lichtenberg, where she types invoices. At New Year there is no card from her." },
      read:  { e: { c: 6, d: 14 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "read"; }, r: "When the hour is up, Monika puts the pages straight and says: ‘Thank you, Genosse.’ Then she goes back to the counter, because there is a queue." },
      line:  { e: { c: 6, d: 10 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "line"; }, r: "Sabine crosses out her teacher's sentence and writes yours underneath. The certificate on the wall at school still has the old one." },
      pin:   { e: { g: 4, c: -4 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "pin"; }, r: "Sabine gets a pin, and the local newspaper prints a photograph of the two of you. She keeps the cutting for thirteen years." },
      none:  { e: { g: -1 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "none"; }, r: "Sabine waits in the corridor for forty minutes in her blue shirt. Then she goes home, with her certificate rolled up very tight." },
      signed: { e: { g: 4, c: -8 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "signed"; }, r: "Monika signs a Schweigeverpflichtung, a promise of silence. She points out a typing error in the second line, and asks if she should correct it." },
      im:    { e: { g: 6, c: -12 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "im"; }, flag: "kidIM77", r: "{N} signs the paper and becomes an informer. The signature is steadier than yours was, the first time you signed for this office." },
    },
    start: "crowd",
    nodes: {
      crowd: {
        lines: [
          { who: "nar", t: "It is half past ten in the evening on 7 October, the birthday of the Republic. The concert on Alexanderplatz is over, but the crowd hasn't gone home.", if: K("peterE", "peterW") },
          { who: "nar", t: "People are shouting ‘Die Mauer muss weg!’ The police push them back in a long line, until the line breaks and everybody runs.", if: K("peterE", "peterW") },
          { who: "nar", t: "You look for one face in that crowd and you don't find it. At dawn they bring you the lists of people who were arrested.", if: K("peterE", "peterW") },
        ],
        go: "lists",
      },
      lists: {
        lines: [
          { who: "nar", t: "In the police cells in Keibelstraße, between two apprentices, sits Peter Brenner. He is sixteen now. He was arrested for ‘hostile slogans’.", if: K("peterE") },
          { who: "nar", t: "His lip is split. He gets up when he sees you at the hatch, and has to hold his trousers up with one hand.", if: K("peterE") },
          { who: "kid", t: "They've taken my belt. If you do let me out, I'd like the belt first.", if: K("peterE") },
          { who: "nar", t: "You are called to the passport control at Friedrichstraße. They have stopped Peter Brenner, who is sixteen now, on his fifth visit from West Berlin.", if: K("peterW") },
          { who: "nar", t: "He wasn't anywhere near the riot on Alexanderplatz. He was standing at the sign of the border zone near number nine, as he always does.", if: K("peterW") },
          { who: "kid", t: "I stand there for five minutes and then I go home. Is even that on one of your lists?", if: K("peterW") },
          { who: "nar", t: "It is seven in the morning. Monika has been typing the lists of arrested people all night, and now she brings you a copy.", if: K("monika") },
          { who: "nar", t: "Behind it she has clipped another sheet, as if by mistake. It is the duty roster for September 1962, with your name on it.", if: K("monika") },
          { who: "kid", t: "It was hardly legible any more, so I've typed it out again. I kept the carbon.", if: K("monika"), tone: "cut" },
          { who: "nar", t: "The FDJ marched through the district today for the anniversary. Sabine is fourteen now, and wears the blue shirt. She is sitting across from you.", if: K("sabine") },
          { who: "nar", t: "Her essay about her father won the competition in May. Her prize is a visit to your office. She has brought the exercise book with her.", if: K("sabine") },
          { who: "kid", t: "This is the last sentence. ‘My father stood at his post that night because there was nowhere he would rather have been.’", if: K("sabine") },
          { who: "kid", t: "My teacher wrote that one. Is it right? You were there.", if: K("sabine"), tone: "cut" },
          ECHO.alexJail(K("monika", "peterE")), ECHO.alexFright(),
          { who: "kid", t: "You told me the truth once, on that bench. That's why I'm asking you, and not one of them.", if: F("childTruth") },
          { who: "kid", t: "You said that it was Kessler at the window, so I asked him. He only asked me if I'd had lunch.", if: F("childBlame") },
          { who: "kid", t: "You drank my coffee and you didn't say a word. So I went and looked for myself.", if: F("childSilent") },
        ],
        clock: 16, silent: "silentEnd",
        opts: [
          { t: "Get him released.", if: K("peterE"), say: "I'll make one telephone call, and I'll give them my name.", go: "thirty" },
          { v: "melden", t: "Let the court decide.", if: K("peterE"), end: "court" },
          { v: "drohen", t: "Recruit him.", if: K("peterE"), say: "You can sign this paper and work for us, or you can stay in that cell.", end: "im" },
          { v: "melden", t: "Refuse him entry.", if: K("peterW"), end: "ban" },
          { t: "Let him come.", if: K("peterW"), say: "All he does is look at a house. Let him look. I'll sign for it.", end: "free" },
          { v: "drohen", t: "Have him approached.", if: K("peterW"), end: "im" },
          { v: "melden", t: "Have her transferred.", if: K("monika"), end: "moved" },
          { t: "Let her read the file.", if: K("monika"), say: "You can have the file for one hour, at my desk.", go: "hour" },
          { v: "drohen", t: "Make her sign.", if: K("monika"), say: "Sign here. From now on you've never seen that sheet.", end: "signed" },
          { t: "Give her one line.", if: K("sabine"), say: "He had asked for leave that weekend. They didn't give it to him.", end: "line" },
          { v: "luegen", t: "Give her the pin.", if: K("sabine"), say: "It's right. Your teacher has put it very well.", end: "pin" },
          { v: "schweigen", t: "Send her outside.", if: K("sabine"), say: "Wait in the corridor for a moment, please. Somebody will come.", end: "none" },
        ],
      },
      // hem eruit betekent een ander erin
      thirty: {
        lines: [
          { who: "nar", t: "The duty officer is about your age, and he hasn't slept. He puts his hand over the list when you ask for it." },
          { who: "nar", t: "He owes Berlin thirty names by eight o'clock. ‘I've got exactly thirty,’ he says. ‘If you take yours, you'll have to leave me another one.’" },
          { who: "nar", t: "Through the hatch you can see the two apprentices. One of them has fallen asleep with his head on Peter's jacket." },
        ],
        opts: [
          { t: "Read out a name.", say: "Take the one who's asleep. Write that he shouted the loudest.", e: { c: -3, g: 1 }, go: "belt" },
          { t: "Let him choose.", say: "Take whoever you like. I don't want to know which one.", e: { c: -2 }, go: "belt" },
          { v: "melden", t: "Leave Peter there.", say: "Then leave the list as it is.", go: "stay" },
        ],
      },
      belt: {
        lines: [
          { who: "nar", t: "The duty officer rubs out one line and types another over it. Then he pushes a cardboard box of belts across the desk to you." },
          { who: "kid", t: "It's the brown one. The other two were only waiting for a tram, you know. Are they coming as well?" },
          { who: "nar", t: "You look through the box for a brown belt. There are three of them." },
        ], end: "freed",
      },
      stay: {
        lines: [
          { who: "nar", t: "The duty officer thanks you. Peter is still standing at the hatch, holding his trousers up. You tell him that it will take a little longer." },
        ], end: "court",
      },
      hour: {
        lines: [
          { who: "nar", t: "You stand at the window and smoke. Behind you Monika turns the pages by the corner, as she has been taught to. At the pencilled time, 00.40, she stops." },
          { who: "kid", t: "Box eight is still empty. It's empty on the real one as well." },
          { who: "nar", t: "She looks at the pen on your desk. Then she turns the page." },
        ], end: "read",
      },
      silentEnd: {
        lines: [ { who: "nar", t: "By noon there is a paper on your desk all the same, and somebody else has already signed it. There is a space for you underneath." } ],
        opts: [
          { t: "Sign what they bring.", if: K("peterE"), end: "court" },
          { t: "Sign what they bring.", if: K("peterW"), end: "ban" },
          { t: "Sign what they bring.", if: K("monika"), end: "moved" },
          { t: "Sign what they bring.", if: K("sabine"), end: "none" },
        ],
      },
    },
  },

  // ── 12 · oktober 1977 · Kessler pakt de doos; Fuchs houdt de deur open (haak) ───
  // ‘For you, not on you’ valt hier voor het eerst. Kessler wil bedankt worden en zegt dat hij niets wil.
  box77: {
    cast: {
      kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 },
      fuchs: { n: "Fuchs", fig: "fig_burger", key: 0xf4f4f0 },
    },
    ends: {
      carry: { e: { g: 1 }, flag: "fuchsSaw77", r: "The box goes to the archive with a number on it and no name. An hour later you find out who the young man at the door was. He is called Rüdiger Fuchs." },
      keep:  { e: { c: 2, d: 8, g: -2 }, flag: "report62Kept", fx: S => { S.flags.fuchsSaw77 = true; }, r: "All afternoon you sit with your coat on, because the page is in it. At five you learn the name of the young man at the door: Rüdiger Fuchs." },
    },
    start: "box",
    nodes: {
      box: {
        lines: [
          { who: "nar", t: "Kessler is packing his grey folder about number nine into an archive box. On the label he has written 1977/0412, in green ink." },
          { who: "kessler", t: "It has been in my drawer for fifteen years, and that's long enough. The archive, Abteilung XII, can look after it now." },
          { who: "kessler", t: "Your lists went to Berlin without a correction. They asked me who had typed them. I said that we have a new machine.", if: filled("alex77") },
          { who: "kessler", t: "Berlin has sent your lists back. They would like to know how a man can be released before he is detained. So would I.", if: botched("alex77", "Error in the lists") },
          { who: "nar", t: "He puts in the photographs of you at the window. Before they go into the box, he counts them twice." },
          { who: "kessler", t: "There are three here, and there used to be four. But never mind.", if: F("photoKept") },
          { who: "kessler", t: "I believe that somebody has typed a copy of your report. I would rather not know where it is.", if: S => S.flags?.folderCopy && !S.flags?.photoKept },
          { who: "kessler", t: "Last year a woman was turned back at Friedrichstraße, after somebody wrote a report. She is my sister. I thought that you would like to know.", if: F("kesslerReported76") },
          { who: "kessler", t: "A young person came to see me and asked what I had been doing at your window that night. I offered some lunch.", if: S => S.flags?.childBlame && !S.flags?.kesslerReported76 },
          { who: "nar", t: "Then he takes a carbon copy out of his inside pocket, folded in four, and puts that in as well. He doesn't tell you what it is." },
          { who: "kessler", t: "I kept it for you, not on you. I would like you to know that.", tone: "calm",
            nr9: { p: "kessler", k: "box", t: "1977. Box 1977/0412. ‘I kept it for you, not on you.’ He will ask." } },
          { who: "nar", t: "He closes the lid and leaves his hand lying on it. It is some time before he takes it away." },
        ],
        clock: 14, silent: "silentK",
        opts: [
          { t: "Thank him.", say: "Thank you, Genosse Major.", bond: { kessler: 1 }, go: "thanks" },
          { v: "nachfragen", t: "Ask what you owe.", say: "And what do I owe you for that?", if: S => !S.flags?.kesslerReported76, go: "ask" },
          { t: "Pick up the box.", go: "silentK" },
        ],
      },
      thanks: {
        lines: [
          { who: "kessler", t: "There's no need for that. I don't want anything from you." },
          { who: "nar", t: "But he lifts his hand from the lid, and he straightens the label for you with his thumb." },
        ], go: "door",
      },
      ask: {
        lines: [
          { who: "kessler", t: "Nothing at all. I don't want anything from you." },
          { who: "nar", t: "He looks for the string in a drawer where there has never been any string." },
          { who: "kessler", t: "One day I may ask you for something small. It will be rather late when I do, and it will probably be over lunch." },
        ], go: "door",
      },
      silentK: {
        lines: [
          { who: "nar", t: "You take hold of the box. His hand stays where it is for a moment longer, and then he lets go." },
          { who: "kessler", t: "Take it, then. I don't want anything from you. I only thought that you might say something." },
        ], go: "door",
      },
      door: {
        lines: [
          { who: "nar", t: "You carry the box into the corridor. A young man is waiting there, because somebody has invited him for a talk. He stands up and holds the door open for you." },
          { who: "fuchs", t: "Please, let me get that for you. Archives are always so heavy." },
          { who: "nar", t: "He reads the label on the box upside down, and he takes care that it doesn't look like reading." },
          { who: "nar", t: "There is an FDJ badge on his lapel. On the folder under his arm two initials are written in very neat handwriting: R. F.", if: S => fxKnew(S) },
          { who: "fuchs", t: "It says 1977/0412. What a good number that is. It's so easy to remember.", tone: "cut",
            nr9: { p: "fuchs", k: "door", t: "1977. A young man held the door and read the label. Fuchs." },
            note: { k: "n77fuchs", txt: "Oct. 1977: a young man waiting for an interview read box 1977/0412 upside down. ‘Easy to remember.’" } },
        ],
        clock: 10, silent: "carry",
        opts: [
          { t: "Carry it out.", go: "carry" },
          { v: "luegen", t: "Keep one page back.", go: "keep" },
        ],
      },
      carry: {
        lines: [ { who: "fuchs", t: "Thank you, Genosse. They wrote to me. One doesn't write to them. My talk isn't for another hour, but I like to see how a place works first." } ],
        end: "carry",
      },
      keep: {
        lines: [
          { who: "nar", t: "On the stairs you take your own report out of the box and keep one page of it. It goes inside your coat, against your shirt." },
          { who: "nar", t: "Then you notice that the young man is on the same stairs, two steps behind you." },
          { who: "fuchs", t: "You haven't dropped anything, Genosse. I was watching. It's so reassuring to see a man be careful with his papers.", tone: "whisper" },
        ], end: "keep",
      },
    },
  },
};
