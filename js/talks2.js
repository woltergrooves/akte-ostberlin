// ===================== Hoofdlijn 2.0 · Akte II · scripts writers' room (zie AKTE2-WR.md) =====================
// Concept: nog niet geïmporteerd. Formaat als talks1.js (`ends`, `nr9`, `wit`).
// Nieuw voor de bouw: cast `n` en `fig` mogen "{N}" / een functie van S zijn (het kind heeft vier varianten);
// ctx levert {N} (voornaam kind), {D} (de dode), {R} (rang speler).
import { ECHO } from "./echo.js";   // L5
import { fxKnew } from "./fuchsplan.js";
import { KID, kidOf } from "./quest.js";
import { botched, done4, filled, found, heard } from "./acties.js";   // V4: uitkomst van de handeling vóór dit gesprek
const K = (...ks) => S => ks.includes(kidOf(S));
const keep = k => S => S.own?.keeper === k;

export const TALKS2 = {
  // ── 1 · april 1976 · het kind (vier varianten) ─────────────────────────────────
  // monika: registratuur · peterE: balie · peterW: patrouillewagen bij de Bernauer Straße · sabine: Pionierskamer
  counter76: {
    cast: { kid: { n: "{N}", fig: S => KID[kidOf(S)].fig, key: 0xe8e0d0 } },
    ends: {
      lie:  { e: { g: 2, c: -4 }, r: "{N} writes your answer down word for word and says thank you. Nobody has ever thanked you for that version before." },
      file: { e: { g: 4, c: -6 }, flag: "kidFiled76", r: "You open a card on {N} and file it in your cupboard under the code name „Frage“. {N} will never know that it exists. That is what cards are for." },
      meet: { e: { c: 3, d: 6 }, flag: "kidMeet76", r: "‘Thursday, at Kollwitzplatz, by the sandpit,’ you say. {N} looks at you as if you had said something improper, and then nods." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "You are at the counter of the Registry. The young woman behind it wears a neat collar and an FDJ badge, and she has the hands of a typist.", if: K("monika") },
          { who: "kid", t: "My name is Monika Wendt, Genosse Oberleutnant. I've been typing for this building since March.", if: K("monika") },
          { who: "kid", t: "My father was a border guard. He died on duty in September 1962, and I would like to see the page that says how.", if: K("monika") },
          { who: "nar", t: "A boy of about fifteen is waiting at the front desk. He holds his cap in both hands, and a slip of paper with your address on it.", if: K("peterE") },
          { who: "kid", t: "My name is Peter Brenner. My father's death certificate says that he had an accident in Bernauer Straße in 1962.", if: K("peterE") },
          { who: "kid", t: "But you can't have an accident in Bernauer Straße. There's nothing there except the Wall.", if: K("peterE"), tone: "cut" },
          { who: "nar", t: "A patrol car has stopped at the barrier. In the back sits a boy in jeans, with a day visa from West Berlin.", if: K("peterW") },
          { who: "nar", t: "He has a bunch of tulips on his knees. The policeman has kept him waiting for an hour, and the flowers are wilting.", if: K("peterW") },
          { who: "kid", t: "I only wanted to see the house at number nine. My father died behind it in 1962, when I was little.", if: K("peterW") },
          { who: "nar", t: "You have been asked to visit the Pioneers. A girl of thirteen in a red scarf is waiting for you, holding her exercise book like a shield.", if: K("sabine") },
          { who: "kid", t: "I'm Sabine. I'm writing an essay called ‘My father, a hero of our border’. The competition closes in May, Genosse.", if: K("sabine") },
          { who: "kid", t: "The other children all have one real detail about their fathers. I only have what it said in the newspaper in 1962.", if: K("sabine") },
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
          { who: "nar", t: "You say nothing. Most people can't bear a silence and start to fill it. {N} can't bear this one either." },
        ], go: "know",
      },
      who: {
        lines: [
          { who: "kid", t: "A woman who lives at number nine gave it to me. She's called Herta Schulz, and she keeps the keys to the cellar." },
          { who: "kid", t: "She says that you once let her forget a noise in that cellar. She would like to know if she may remember it now.", if: S => !!(S.flags?.hertaOut62 || S.flags?.hertaForget62) },
          { who: "kid", t: "She also says that she lent you her bolt-cutters in 1962, and that they belong to the building.", if: S => !!S.flags?.hertaKey62 },
          { who: "kid", t: "She told me to ask for the officer who wrote it all down. She said that was you.", note: { k: "n76herta", txt: "April 1976: Herta Schulz sent {N} to you. ‘Ask for the one who wrote it down.’" } },
        ], go: "know",
      },
      know: {
        lines: [
          { who: "kid", t: "They say that it happened at night, and that there were shots. And they say that somebody was watching from a window.",
            note: { k: "n76watch", txt: "April 1976: {N} has heard ‘someone was watching’ that night. Everybody in the street looks at the same window." }, nr9: { p: "child", k: "know", t: "1976. {N} knows: night, shots, and that ‘someone was watching’." } },
          { who: "kid", t: "Nobody will tell me which window it was. But when I ask, everybody in that street looks up at the same one." },
          { who: "kid", t: "The Registry has a form for people who lose their pass. I looked, but it has no form for people who lose their father.", if: K("monika") },
          { who: "nar", t: "‘One child’, it said on the index card. Now it is standing in front of you, and it has the same way of holding its head as the photograph in the newspaper.", if: found("register76", "report") },
          { who: "kid", t: "I'm not asking for a medal. I'm asking for one page that tells me what happened to him.", if: K("monika", "peterE") },
          { who: "kid", t: "I'm not asking you for papers. I just want to stand in front of that house for five minutes.", if: K("peterW") },
          { who: "kid", t: "I need one sentence about him that is true. The jury can always tell when you've made it up.", if: K("sabine") },
        ],
        clock: 16, silent: "silentEnd",
        opts: [
          { v: "luegen", t: "Give the official version.", say: "There is an official version. It was printed in Neues Deutschland at the time.", end: "lie",
            nr9: { p: "child", k: "you76", t: "1976. You gave {N} the newspaper's version. {N} thanked you." } },
          { v: "melden", t: "Close it. Then file it.", say: "The matter is closed. You will get a letter about it.", end: "file",
            nr9: { p: "child", k: "you76", t: "1976. ‘The matter is closed.’ {N} was given a card, and didn't know it." } },
          { t: "Meet off the books.", say: "We can't talk here. Come to Kollwitzplatz on Thursday and wait by the sandpit.", end: "meet",
            nr9: { p: "child", k: "you76", t: "1976. You told {N}: not here. Thursday, by the sandpit." } },
        ],
      },
      silentEnd: {
        lines: [
          { who: "kid", t: "I'll take that as a no. Then I'll ask somebody else. There is always somebody else who remembers." },
          { who: "nar", t: "{N} puts the question away as neatly as a folded letter. You can see that it is going to be kept." },
        ], end: "file",
      },
    },
  },

  // ── 2 · april 1976 · thuis · Katrin strijkt ─────────────────────────────────────
  // Zaadje (alle saves): de Erika staat op tafel, ‘voor de Volkssolidarität’. Bevestiging (keeper katrin): ze kent de naam.
  iron76: {
    cast: { katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff } },
    ends: {
      told:  { e: { fam: 2, d: 1 }, r: "Katrin doesn't answer. She irons a crease into one of Jens's little shirts, and she doesn't take it out again." },
      work:  { e: { fam: -2 }, r: "‘So it was work,’ she says, in the voice she uses for repeating a price that is too high." },
      lied:  { e: { fam: -1, d: 2 }, r: "‘You were at the office all night,’ she repeats. Then she asks: ‘Shall I wash the thermos flask?’ It is the one she brought you at that window in 1962." },
      asked: { e: { fam: 1 }, r: "Katrin puts the Erika typewriter back in its case, and the case back on top of the wardrobe. She doesn't lock it. She never has." },
    },
    start: "iron",
    nodes: {
      iron: {
        lines: [
          { who: "nar", t: "It is nine o'clock in the evening, and your son Jens is asleep. The radio is on low, and your wife Katrin is ironing." },
          { who: "nar", t: "Her Erika typewriter is on the table with its cover off. There is a half-typed list in it for the Volkssolidarität, the pensioners' charity." },
          { who: "katrin", t: "You've just buttered the same slice of bread twice. Something must have happened at work today." },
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
          { who: "katrin", t: "All right, then I'll do the shirts and you can do the silence. We're both good at our jobs." },
        ], end: "work",
      },
      work: {
        lines: [
          { who: "katrin", t: "Just work, you say. That's what it always is." },
          { who: "katrin", t: "In 1961 you told me that the man in the grey coat was from the Konsum. ‘Work’ is at least shorter.", if: S => !!S.flags?.katrinLied61 },
          { who: "nar", t: "She turns the shirt over and begins to iron the side that she has already finished." },
        ], end: "work",
      },
      typing: {
        lines: [
          { who: "katrin", t: "It's a list of pensioners in Kollwitzstraße who can't carry their own coal upstairs. There are thirty-eight of them." },
          { who: "katrin", t: "I type it with three carbons, and I keep the third one myself. Somebody in this house ought to keep a copy of things.", note: { k: "n76erika", txt: "April 1976: Katrin types lists at night on her Erika, ‘for the Volkssolidarität’. Three carbons; she keeps one." } },
          { who: "katrin", t: "That was my answer. Now tell me about the slice of bread." },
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
          { who: "nar", t: "She says it quite calmly, the way she would read out a price in a shop.", if: keep("katrin") },
          { who: "katrin", t: "Who was it? And don't make that face at me. A name is the least of what you're hiding.", if: S => !keep("katrin")(S) },
          { who: "nar", t: "You tell her that it was {N}, and that {N}'s father died that night behind number nine.", if: S => !keep("katrin")(S) },
          { who: "katrin", t: "Somebody stood at a window in 1962 and watched it happen. I'm not asking you who it was, because I can work it out." },
        ],
        clock: 14, silent: "noAnswer",
        opts: [
          { t: "Say yes.", say: "I was the man at the window. It was my job to be there.", bond: { katrin: 1 }, end: "told" },
          { v: "luegen", t: "Say no.", say: "I was at the office all night.", bond: { katrin: -1 }, end: "lied",
            note: { k: "n76liedK", txt: "April 1976: you told Katrin you were at the office all night in September '62. She brought you coffee at 23.10." } },
        ],
      },
      noAnswer: {
        lines: [
          { who: "katrin", t: "You don't have to answer. I brought you a flask of Muckefuck at ten past eleven that night. I know which stairs I climbed." },
        ], end: "work",
      },
    },
  },

  // ── 3 · juli 1976 · Kessler's la, tien voor vier ───────────────────────────────
  // Na de 3D-zoektocht (`search folder`, bestaat). De foto's. Kessler komt om vier.
  drawer76: {
    cast: { kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 } },
    ends: {
      copy:   { e: { c: 3, d: 8 }, flag: "folderCopy", r: "It takes you nine minutes to copy the report, and you hide the copy behind the boiler at home. At five there is a note on your desk in green ink: ‘Friday, lunch. I need a small favour. K.’" },
      photo:  { e: { c: 2, d: 10 }, flag: "photoKept", r: "You hide one of the photographs behind the Party card in your wallet. Three are left in the envelope. At five there is a note on your desk in green ink: ‘Friday, lunch. I need a small favour. K.’" },
      back:   { e: { g: 1, d: 1 }, r: "Kessler straightens the folder on his desk. He says nothing, but he has seen that it was moved. At five there is a note on your desk: ‘Friday, lunch. K.’" },
      caught: { e: { g: -1, d: 2 }, flag: "folderSeen", r: "He drinks his glass and then yours. ‘Now this is a family matter,’ he says, and he puts the folder back in the drawer himself." },
      ask:    { e: { g: -2, d: 4 }, flag: "folderAsk", r: "He empties both glasses. ‘I was the only one who knew about this folder for fourteen years,’ he says. ‘It was very restful.’" },
    },
    start: "folder",
    nodes: {
      folder: {
        lines: [
          { who: "nar", t: "It is ten to four, and Kessler is in a meeting. His bottom drawer holds a grey folder about number nine: your report, the post-mortem and a list of names." },
          { who: "nar", t: "On the cover he has written a ‘K.’ and a date in green ink. Kessler signs everything he has read in green." },
          { who: "nar", t: "It is the file copy of your own report. Beside the words ‘The Dienststelle was informed’ somebody has written a time in pencil: 00.40." },
          { who: "nar", t: "Under the papers is an envelope, addressed on a typewriter to Hauptmann Kessler in person. The postmark says 17 September 1962, two days after that night." },
          { who: "nar", t: "There is no sender. But you notice that the letter ‘e’ in ‘Kessler’ sits a hair above the line, as if the typewriter had a fault.", if: S => !keep("gerd")(S),
            note: { k: "n76env", txt: "July 1976: an envelope in Kessler's drawer, posted 17.9.62, no sender. Typed. The ‘e’ in ‘Kessler’ sits a hair above the line." } },
          { who: "nar", t: "There is no sender. The address was typed on a machine without any faults, and every letter sits exactly on the line.", if: keep("gerd"),
            note: { k: "n76env", txt: "July 1976: an envelope in Kessler's drawer, posted 17.9.62, no sender. Typed, every letter level." } },
        ],
        go: "prints",
      },
      prints: {
        lines: [
          { who: "nar", t: "There are four photographs in the envelope. They were taken at night without a flash, and the picture is as grainy as sand." },
          { who: "nar", t: "They show a window on the third floor with a man standing in it. The man is you.", tone: "cut",
            nr9: { p: "you", k: "photos", t: "1976. Four photographs of you at the window of flat 3. Taken from the street." } },
          { who: "nar", t: "Somebody took them from the street below while you were watching number nine. In the last one you can see your hand on the curtain." },
          { who: "nar", t: "On the back of that last photograph there is a small tick in green ink, the kind that Kessler makes.", if: keep("kessler"),
            note: { k: "n76tick", txt: "July 1976: a green-ink tick on the back of the photograph where your hand is on the curtain." } },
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
          { who: "nar", t: "At four o'clock the door opens and Kessler comes in. He smells of cold coffee and of a long meeting." },
          { who: "kessler", t: "We talked about the harvest for two hours. We decided that there should be one. The minutes will follow." },
          { who: "nar", t: "Then he sees the open drawer, and he sees you. His grey folder is lying on the desk between you." },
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
          { who: "kessler", t: "They came in the post, without a name. I get a lot of things in the post, and I keep whatever is addressed to me." },
          { who: "kessler", t: "They've been in that drawer for fourteen years, and nobody ever asked about them. Now somebody has, and I'll remember that." },
        ], go: "pourAsk",
      },
      lie: {
        lines: [
          { who: "kessler", t: "The stamp pad has been on the left of my desk since 1958, and you've used it yourself. You'll have to think of a better lie." },
        ], go: "pour",
      },
      pour: {
        lines: [
          { who: "nar", t: "He takes a bottle of Nordhäuser out of the filing cabinet, puts two glasses on the desk and fills them." },
          { who: "kessler", t: "Sit down. Now there are two of us who know what's in that drawer." },
          { who: "kessler", t: "On Friday, over lunch, I'm going to ask you for a favour. It's only a small one. It's about a parcel." },
        ],
        end: "caught",
      },
      pourAsk: {
        lines: [
          { who: "nar", t: "He waits, but you don't answer. Then he takes a bottle of Nordhäuser out of the filing cabinet and fills two glasses." },
          { who: "kessler", t: "On Friday, over lunch, I'm going to ask you for a favour. It's only a small one. It's about a parcel." },
        ],
        end: "ask",
      },
    },
  },

  // ── 4 · juli 1976 · Kollwitzplatz, zondag elf uur · Kessler's zus ─────────────
  // Na de 3D-afgifte (`drop`, bestaat). Alleen als Kessler je in 1962 niet afschreef (cond van `spandau`).
  spandau76: {
    cast: { gisela: { n: "Frau Brandes", fig: "fig_burgeres", key: 0xe0d4c0 } },
    ends: {
      leave:  { e: { c: 2 }, flag: "kesslerParcel", r: "Behind you she opens her handbag and puts something away. On Monday Kessler calls you by your first name, just once and by mistake." },
      talk:   { e: { c: 1, d: 3 }, flag: "kesslerParcel", r: "She takes the parcel and walks to the S-Bahn without looking back, the way her brother taught her. Kessler never asks you how it went." },
      look:   { e: { d: 2 }, flag: "kesslerParcel", r: "You wrap the box up again, but you do it badly. She notices it at once, and she says nothing." },
      checked: { e: { g: 1 }, flag: "kesslerParcel", r: "On Monday Kessler asks whether everything was routine. You say that it was, and he writes the word down." },
      report: { e: { g: 6, c: -8 }, flag: "kesslerReported76", r: "A month later she is turned back at the border at Friedrichstraße, and nobody tells her why. Kessler never asks you for a favour again." },
    },
    start: "bench",
    nodes: {
      bench: {
        lines: [
          { who: "nar", t: "Kessler has given you a shoebox wrapped in Neues Deutschland. ‘It's for my sister Gisela, from West Berlin,’ he said. ‘She'll be on the bench. Don't speak to her.’" },
          { who: "nar", t: "She is sitting there now, a woman with grey hair and a camel coat. Her day visa from West Berlin is folded inside her glove." },
          { who: "nar", t: "She has Kessler's eyes, and she looks just as tired as he does. Only her coat is better." },
          { who: "gisela", t: "My brother told me that you wouldn't speak to me. He says that about the people he trusts." },
          { who: "gisela", t: "He told me you asked him once, at the Friedrichstraße, who lived over here. He liked you for it, and it frightened him.", if: S => S.flags?.kesAsked61 },
          { who: "gisela", t: "He says you write everything down. He said it the way people say that a dog bites.", if: S => S.flags?.kesNoted61 },
          { who: "gisela", t: "He says you are the one who never asks him anything. That is why he sent you and not somebody else.", if: S => S.flags?.kesQuiet61 },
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
        ], end: "leave",
      },
      look: {
        lines: [
          { who: "nar", t: "You stop behind a tree and open the box. There is a jar of Spreewald gherkins in it, and under the jar lies an old photograph." },
          { who: "nar", t: "It shows two children on the beach at Ahlbeck in 1929. The boy, who must be Kessler, is holding his spade like a rifle." },
        ], end: "look",
      },
      sit: {
        lines: [
          { who: "gisela", t: "Tell me, does he still eat standing up at the window, like a horse?" },
          { who: "gisela", t: "He has written to me about his work only once in thirty years. That was in September 1962.",
            nr9: { p: "kessler", k: "letter62", t: "1962. Kessler wrote to his sister once about work: September '62." } },
          { who: "gisela", t: "It was four lines long. He wrote that he'd had a bad night, that somebody was dead who needn't be, and that he had kept his head.",
            note: { k: "n76letter", txt: "July 1976: Kessler's sister, Frau Brandes. His only letter about work, Sept. 1962: ‘Someone dead who needn't be. I kept my head.’" } },
          { who: "gisela", t: "I read that letter twice, and I've kept it ever since. Please don't tell him that I did." },
        ],
        clock: 12, silent: "go",
        opts: [
          { v: "nachfragen", t: "Ask what she thinks.", say: "What do you think he meant by that?", go: "meant" },
          { t: "Say he's well.", say: "Yes, he still eats standing up. He's well.", bond: { kessler: 1 }, go: "go" },
        ],
      },
      meant: {
        lines: [
          { who: "gisela", t: "I never asked him. In our family we don't ask questions. We pour somebody another glass." },
        ], end: "talk",
      },
      go: {
        lines: [
          { who: "gisela", t: "I'm glad to hear it. Tell him that I didn't say a word to you. He'll believe it, because he wants to." },
        ], end: "talk",
      },
      papers: {
        lines: [
          { who: "nar", t: "She hands you her papers and doesn't seem surprised. She has a day visa that is valid until midnight, and everything is in order." },
          { who: "gisela", t: "My brother told me that you were a careful man. He didn't tell me what you were careful about." },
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
      full:  { e: { g: 5, c: -6, fam: -3 }, flag: "thomasListed", r: "You hand in all twenty-six names. Kessler counts them twice, and his finger stops at the fourth name from the bottom. He says nothing about it." },
      gap:   { e: { c: 4, d: 10 }, flag: "thomasCovered", r: "‘Only twenty-five names,’ says Kessler, and he files your list. But your ribbon is fresher than the informer's. Anybody who puts the two lists side by side will see that one was retyped." },
      first: { e: { fam: 2, g: -1 }, flag: "thomasAsk", r: "You put the list in your inside pocket. It is only one sheet of paper, but you feel it all the way to your brother's flat in Lychener Straße." },
    },
    start: "stairs",
    nodes: {
      stairs: {
        lines: [
          { who: "nar", t: "It is 23 November. Kessler stops you on the stairs, with a folder under his arm and a hot Bockwurst in his hand." },
          { who: "kessler", t: "Did you see that songwriter, Biermann, singing in Cologne? Don't answer me. Half the district saw it, and it was on Western television." },
          { who: "kessler", t: "Berlin has taken his citizenship away while he was abroad, so he cannot come home. Our writers protested in an open letter, and nobody here has slept since." },
          { who: "kessler", t: "And now somebody in the turbine shop at Bergmann-Borsig is copying that letter and collecting signatures for it." },
          { who: "kessler", t: "Our IM in the factory has sent us the list. I want to know who all these people are by Friday, before lunch." },
        ], go: "list",
      },
      list: {
        lines: [
          { who: "nar", t: "It is a fourth carbon copy on very thin paper, and you can hardly read it. Even a protest needs copies in this country." },
          { who: "nar", t: "The writers' letter is at the top. Under it is a column of names from the turbine shop, where your brother Thomas works." },
          { who: "nar", t: "And there he is. The fourth name from the bottom, in the neat capitals of a draughtsman, is your own surname.", tone: "cut",
            nr9: { p: "thomas", k: "signed", t: "1976. Thomas signed for Biermann. Fourth from the bottom, in capitals." } },
          { who: "kessler", t: "In 1961 you told me straight away that he was your brother. So I won't insult you by asking who this is.", if: S => !!S.flags?.toldKessler61 },
          { who: "kessler", t: "In 1961 you told me that he was a distant cousin. I looked it up the same afternoon. That's a lot of distance for such a small family.", if: S => !!S.flags?.liedKessler61 },
          { who: "kessler", t: "You've gone as white as that paper. Sit down for a moment, if you need to.", if: S => S.bond?.kessler > 0 },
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
          { who: "kessler", t: "That's all I'm going to tell you. If I were you, I wouldn't want to know any more than that." },
          { who: "nar", t: "Kessler finishes his Bockwurst. The whole time he takes care not to look at the list in your hand." },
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
          { who: "kessler", t: "Check it, then. But if you're still checking on Friday, I'll have to check it for you." },
        ], end: "first",
      },
      friday: {
        lines: [
          { who: "kessler", t: "I'll see you on Friday, then. And I expect the list to be complete." },
        ], end: "full",
      },
    },
  },

  // ── 6 · november 1976 · Lychener Straße 40 · Thomas ────────────────────────────
  // Aankomen (3D): het kind komt net de voordeur uit, kijkt naar jou, loopt door.
  tenth76: {
    cast: {
      thomas: { n: "Thomas", fig: "fig_burger", key: 0xffc98a },
      kid: { n: "{N}", fig: S => KID[kidOf(S)].fig, key: 0xe8e0d0 },
    },
    ends: {
      off:   { e: { fam: -4, g: 2 }, r: "‘You've never helped me, Herr Oberleutnant,’ says Thomas. ‘You've only ever managed me.’ He goes back to his drawing." },
      deal:  { e: { c: -3, d: 6 }, flag: "thomasDeal", r: "‘Then we have a deal,’ says Thomas, and he shakes your hand. He has never in his life shaken your hand before." },
      truth: { e: { fam: 5, c: 4, d: 10 }, flag: "thomasTruth", r: "Thomas doesn't answer. He sharpens his pencil very slowly, until the point is fine enough to go through the paper." },
      none:  { e: { fam: -1 }, r: "At the door he holds it open a second longer than he needs to. Neither of you says why." },
    },
    start: "table",
    nodes: {
      table: {
        lines: [
          { who: "nar", t: "Your brother lives on the fourth floor of Lychener Straße 40. On the stairs you passed {N}, who was just coming down from Thomas's flat." },
          { who: "nar", t: "{N} wants to know how {D} died at number nine in 1962. Only you and Thomas were close enough that night to know." },
          { who: "nar", t: "Thomas is sitting at the kitchen table. He is drawing a turbine blade, accurate to a tenth of a millimetre." },
          { who: "thomas", t: "{N} was here just now, and told me that you had been ‘very correct’. I laughed at that. I shouldn't have.", if: S => !S.flags?.kidMeet76 },
          { who: "thomas", t: "{N} was here just now, and told me that you want to meet on Thursday. I didn't ask what about.", if: S => S.flags?.kidMeet76 },
          { who: "thomas", t: "Somebody at number nine passed my name on. I told {N} to ask my brother instead, because he's the one who writes things down." },
          { who: "thomas", t: "You've moved my letter by about an inch. Never mind. I left four lines free at the bottom, if you would like to borrow a pen.", if: found("lychener76", "letters") },
          { who: "thomas", t: "And you've had my old exercise book out. ‘Ask the little one first.’ I never did ask you. Perhaps I should have.", if: S => found("lychener76", "books")(S) && !found("lychener76", "letters")(S) },
          { who: "nar", t: "The list with his signature is in your pocket. He doesn't ask about it, because he doesn't know that you have it.", if: S => S.flags?.thomasAsk },
          { who: "thomas", t: "On Monday they called in all twenty-six of us, one after the other. They kept me in there longest.", if: S => S.flags?.thomasListed },
          { who: "thomas", t: "On Monday they called in twenty-five people who signed that letter. They didn't call me, and I sat at my drawing board all day wondering why.", if: S => S.flags?.thomasCovered },
        ],
        clock: 12, silent: "draw",
        opts: [
          { v: "nachfragen", t: "Ask what he told.", say: "What did you tell {N} about that night?", go: "told" },
          { t: "Show him the list.", say: "Look at this. It came from somebody in your turbine shop.", e: { d: 6 }, if: S => S.flags?.thomasAsk, go: "list" },
          { v: "schweigen", t: "Watch him draw.", go: "draw" },
        ],
      },
      draw: {
        lines: [
          { who: "nar", t: "You watch him draw. His pencil never stops for you. It didn't when you were boys, either." },
          { who: "thomas", t: "You want to know what I told {N}. Why don't you just ask me? You have a card that says you're allowed to." },
        ], go: "told",
      },
      told: {
        lines: [
          { who: "thomas", t: "I said that there was a man at the window of flat 3 that night. Everybody in the street knew about him." },
          { who: "thomas", t: "I said that I don't know what that man saw. I was in the tunnel, underneath it all." },
          { who: "thomas", t: "And I said that the man at the window is my brother, and that he still borrows money from me.", tone: "calm",
            nr9: { p: "thomas", k: "told76", t: "1976. Thomas told {N}: a man at the window of flat 3. ‘Ask my brother.’" } },
        ],
        go: "back",
      },
      list: {
        lines: [
          { who: "thomas", t: "There I am, fourth from the bottom. I wrote my name very clearly, because I'd hate anybody to misread it." },
          { who: "thomas", t: "Twenty-six of us signed this. The other twenty-five don't have a brother in your office." },
        ], go: "back",
      },
      back: {
        lines: [
          { who: "nar", t: "There is a knock at the door. It is {N} again, who has left a pair of gloves behind. Thomas points at the coat hooks in the hall." },
          { who: "nar", t: "The kitchen door is thin and the hall is two metres away, so {N} can hear every word. {N} takes a very long time to find the gloves." },
          { who: "thomas", t: "Go on, say what you came to say. We have a guest, but I've never kept secrets from my guests.", tone: "calm" },
        ], go: "name",
      },
      name: {
        lines: [
          { who: "thomas", t: "And before you ask me: no, I won't take my name off that letter.", if: S => !S.flags?.thomasCovered },
          { who: "thomas", t: "I hear that my name has disappeared from the list. Somebody has been generous to me, and now I suppose I owe him something.", if: S => S.flags?.thomasCovered },
          { who: "thomas", t: "Do you see this blade? It can be a tenth of a millimetre out. If it's any more than that, the turbine shakes itself to pieces." },
          { who: "thomas", t: "You can write that down in your report. It's true of people as well." },
        ],
        clock: 16, silent: "silentEnd",
        opts: [
          { v: "drohen", t: "Take your name off.", if: S => !S.flags?.thomasCovered, say: "Take your name off that letter, or I can't help you.", bond: { thomas: -2 }, go: "offK" },
          { t: "Keep the child out.", say: "Keep {N} out of this, and I'll keep your name off the list.", if: S => !S.flags?.thomasListed && !S.flags?.thomasCovered, bond: { thomas: -1 }, go: "dealK" },
          { t: "Keep the child out.", say: "Keep {N} away from all this, and I'll keep your file thin.", if: S => S.flags?.thomasListed, bond: { thomas: -1 }, go: "dealK" },
          { t: "Keep the child out.", say: "I've already taken you off the list. In return, keep {N} out of it.", if: S => S.flags?.thomasCovered, bond: { thomas: -1 }, go: "dealK" },
          { t: "Tell him about the photos.", if: S => S.flags?.folderCopy || S.flags?.photoKept || S.flags?.folderAsk,
            say: "Somebody photographed me at that window in 1962.", bond: { thomas: 2 }, go: "truthK",
            nr9: { p: "thomas", k: "photos", t: "1976. You told Thomas about the photographs. He didn't draw for a minute." } },
          { t: "Tell him about the drawer.", if: S => !(S.flags?.folderCopy || S.flags?.photoKept || S.flags?.folderAsk),
            say: "Kessler keeps a secret folder about that night. I've seen it.", bond: { thomas: 2 }, go: "truthK" },
        ],
      },
      offK: {
        lines: [
          { who: "nar", t: "In the hall {N} has found the gloves at last. {N} looks at you once, the way people look at a uniform, and goes down the stairs without a word." },
        ], end: "off",
      },
      dealK: {
        lines: [
          { who: "nar", t: "{N} found the gloves some time ago, and stood in the hall listening while you traded {N}'s questions for a name on a list." },
          { who: "kid", t: "Goodbye, Thomas. I'll find my own way down the stairs, thank you.", tone: "cut" },
        ], end: "deal",
      },
      truthK: {
        lines: [
          { who: "nar", t: "{N} comes back into the kitchen with the gloves still in one hand, and doesn't pretend any more." },
          { who: "kid", t: "So somebody else was watching that night, apart from you. Then you aren't the only one who knows what happened." },
          { who: "nar", t: "Thomas puts his pencil down. Now there are three of you who know it, and only one of you works for the Ministry." },
          { who: "thomas", t: "Now {N} knows that you were at that window. One day {N} will come and ask you what you saw." },
        ], end: "truth",
      },
      silentEnd: {
        lines: [
          { who: "thomas", t: "You have nothing to say? Then mind the third step on your way down. It's been loose since Ulbricht was in charge." },
        ], end: "none",
      },
    },
  },

  // ── 7 · december 1976 · Kreisdienststelle · Turbine (midden) ───────────────────
  // Handeling: typemachine, drie doorslagen. Eindes = keuzes van `u4` (bestaat).
  turbine76: {
    cast: { kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 }, wenzel: { n: "Hauptmann Wenzel", fig: "fig_stasi", key: 0xd8c8b0 } },
    ends: {
      plan:   { e: { g: 8, c: -10, fam: -8 }, flag: "thomasPlan", r: "In January Thomas is moved from the drawing office to the test bay, as a punishment. He turns out to be the best man they have there, and nobody is allowed to say so." },
      soft:   { e: { c: 4, d: 12 }, flag: "thomasSoft", r: "Your plan depends on three informers who don't exist. On paper they are excellent. Kessler reads it very slowly. ‘It's nearly Christmas,’ he says, ‘so I'll let you have that.’" },
      recuse: { e: { g: -4, c: 2, d: 4 }, flag: "thomasRecuse", r: "Kessler gives the folder to a younger man. The plan he writes against your brother is twice as long as yours would have been, and half as clever." },
      leave:  { e: { fam: 3, d: 16 }, flag: "thomasLeave", r: "‘You're the one who wants me to leave,’ says Thomas. ‘I live here.’ He tears the application in half and gives you one of the halves as a receipt." },
    },
    // D3 ronde 2 (19 dec): Wenzel aan het bureau ernaast, met een bericht dat je broer óók noemt. Eerst die keuze, dan de map.
    start: "wenzel",
    nodes: {
      wenzel: {
        lines: [
          { who: "nar", t: "Hauptmann Wenzel is back from his flu and sits at the desk next to yours, sniffing. He reads an informer's report with a red pencil in his hand." },
          { who: "wenzel", t: "My informer „Tresen“ is a waitress at the Café Mosaik." },
          { who: "wenzel", t: "She has a list of everybody who was there on the seventeenth, the day the artists' letter went to Berlin." },
          { who: "wenzel", t: "One of the names is the same as yours. Thomas, an engineer, sat by the window. Is that a relative of yours?" },
          { who: "nar", t: "Kessler's door is open. He can hear every word, and he goes on cutting his Stollen as if he can't." },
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
          { who: "wenzel", t: "You don't have to answer me. I can see the answer on your face. I'll leave it in, then. It's not my job to leave things out." },
        ], go: "folder",
      },
      wowed: {
        lines: [
          { who: "wenzel", t: "All right, I'll leave him out. But you'll owe me one, and I always remember who owes me." },
          { who: "nar", t: "He crosses the name out with his red pencil, neatly, so that it can still be read." },
        ], go: "folder",
      },
      wkept: {
        lines: [
          { who: "wenzel", t: "Like everybody else. You're a hard man. I can't decide whether I admire that or fear it." },
        ], go: "folder",
      },
      folder: {
        lines: [
          { who: "nar", t: "It is 14 December. There is a Christmas Stollen on Kessler's desk. He has cut it, and numbered the slices on a list." },
          { who: "kessler", t: "One name was missing from your list, and it wasn't missing from the informer's. I'm not asking you about it. I'm telling you that I know.", if: S => S.flags?.thomasCovered },
          { who: "nar", t: "Beside the Stollen lies a new folder. On the cover he has written OPK „Turbine“ in green ink, and under that your own surname." },
          { who: "kessler", t: "It's a file on your brother. He signed his name for a singer that Berlin has thrown out, and now Berlin wants him watched." },
          { who: "kessler", t: "You've filled in the opening sheet, I see. ‘Relationship: brother.’ Without being asked, and in black ink.", if: filled("turbine76", "Relationship to the officer") },
          { who: "kessler", t: "You left something out on the opening sheet. I've put it in for you, in green. It's only one word.", if: botched("turbine76", "Relationship to the officer") },
          { who: "kessler", t: "The rules say that nobody works on his own brother. But Berlin has asked for you by name." },
          { who: "kessler", t: "I need a Maßnahmeplan from you by the twenty-third: what we're going to do to him, and in what order. Slice number six is yours, by the way." },
        ],
        clock: 14, silent: "slice",
        opts: [
          { v: "nachfragen", t: "Ask why you.", say: "Why are you giving this to me? You know that he's my brother.", go: "why" },
          { t: "Take the folder.", say: "You'll have it by the twenty-third.", go: "machine" },
          { t: "Refuse it.", say: "He's my brother. Please give it to somebody else.", bond: { kessler: -2 }, end: "recuse",
            nr9: { p: "thomas", k: "turbine", t: "1976. OPK „Turbine“: you gave it away. Thomas never knew who had it." } },
        ],
      },
      slice: {
        lines: [
          { who: "kessler", t: "Have a slice of Stollen while you think about it. But not number five. I've marked that one for myself." },
        ], go: "why",
      },
      why: {
        lines: [
          { who: "kessler", t: "Because a stranger would write that your brother is ‘hostile’. You will write that he is ‘misguided’." },
          { who: "kessler", t: "A misguided man is moved to another job. A hostile man is put on trial. So choose your adjective carefully." },
        ], go: "machine",
      },
      machine: {
        lines: [
          { who: "nar", t: "You sit at your own desk, with a new ribbon in the typewriter and three sheets of carbon paper. You type the heading: ‘Measures, OPK „Turbine“’." },
          { who: "nar", t: "The first point in a plan like this is always the same question: ‘Who is who?’ This time you know the answer." },
          { who: "nar", t: "One carbon copy goes to Berlin and one to Kessler. Nobody has told you what to do with the third." },
          { who: "nar", t: "In the second point you have to say what will be done to him. That is where the plan really begins.", tone: "cut" },
        ],
        clock: 18, silent: "kessler",
        opts: [
          { v: "melden", t: "Write a real plan.", end: "plan",
            nr9: { p: "thomas", k: "turbine", t: "1976. OPK „Turbine“: your plan. Test bay, no travel. He will guess the author." } },
          { v: "luegen", t: "Write one that fails.", end: "soft",
            nr9: { p: "thomas", k: "turbine", t: "1976. OPK „Turbine“: your plan, built to fail. Kessler read it twice." } },
          { t: "Get him out instead.", go: "out" },
        ],
      },
      kessler: {
        lines: [
          { who: "nar", t: "For a long time you don't type anything. Then Kessler is standing in the doorway with his slice of Stollen." },
          { who: "kessler", t: "Write this as your second point: ‘He is transferred to other work.’ And as your third: ‘He is not allowed to travel.’" },
          { who: "kessler", t: "The fourth point is the signature. That has to be yours." },
        ], end: "plan",
      },
      out: {
        lines: [
          { who: "nar", t: "There is another way. If Thomas applies to leave the country before the plan is finished, then he is no longer a case for this folder." },
          { who: "kessler", t: "Your brother might apply to leave for the West? Then he would be somebody else's case, and I could close this folder.", if: S => S.bond?.kessler > 0 },
          { who: "kessler", t: "I didn't hear you say that, because I was eating. The next time you say it, I will have heard.", if: S => S.bond?.kessler > 0 },
          { who: "kessler", t: "You mean that the brother of one of my officers wants to leave for the West? I would have to report that, you know.", if: S => !(S.bond?.kessler > 0) },
        ],
        opts: [
          { t: "Go to Thomas tonight.", end: "leave",
            nr9: { p: "thomas", k: "turbine", t: "1976. You told Thomas to leave. He tore the form in half and gave you one half." } },
          { t: "Write the plan.", end: "plan" },
        ],
      },
    },
  },

  // ── 8 · december 1976 · Kollwitzstraße 12 · Gerd met gereedschapstas ───────────
  // Handeling: meekijken in de meterkast (3D). Bevestiging (keeper gerd): de Wohnungsverwaltung stuurde hem.
  wiring76: {
    cast: { gerd: { n: "Gerd", fig: "fig_arbeider", key: 0xffe0a0 } },
    ends: {
      in:    { e: { fam: 1 }, flag: "gerdWired76", r: "Gerd works for an hour in the hall cupboard. He also mends the lamp that Katrin has been complaining about for a year, and he leaves without giving you a bill." },
      watch: { e: { d: 2 }, flag: "gerdWired76", r: "You stand next to the cupboard for the whole hour and watch his hands. Gerd doesn't mind. ‘Hold this for me,’ he says, and you do." },
      out:   { e: {}, r: "‘Then I'll come another time,’ says Gerd. ‘That's a pity. I had bet myself one mark that you would let me in.’" },
    },
    start: "door",
    nodes: {
      door: {
        lines: [
          { who: "nar", t: "It is Saturday. Gerd Mahlow, the electrician who used to be Thomas's best friend, is standing on your landing with his toolbag." },
          { who: "gerd", t: "Good morning. The housing office sent me. They want me to look at your wiring.", if: keep("gerd"),
            note: { k: "n76gerd", txt: "December 1976: Gerd came to check your wiring. ‘The Wohnungsverwaltung sent me.’" } },
          { who: "gerd", t: "I came to mend the light on the stairs next door again, so I thought I'd come and say hello.", if: S => !keep("gerd")(S),
            note: { k: "n76gerd", txt: "December 1976: Gerd dropped by. Fixing the stair light next door." } },
          { who: "gerd", t: "It's the same fuse as it always was. I put it in myself, back in 1962." },
          { who: "gerd", t: "And there's my doorbell, two short and one long. I ran that wire the long way round, behind the skirting.", if: S => S.flags?.gerdBell62 || S.flags?.bellAsked62 },
          { who: "gerd", t: "Somebody took my doorbell apart in 1962, I hear, and put it back together crooked. I can always tell other people's work.", if: S => S.flags?.bellChecked62 },
          { who: "gerd", t: "You signed a form for me that year, and somebody lost five marks on it. I haven't forgotten, and I don't think you have either.", if: S => S.flags?.gerdOwes },
        ],
        clock: 10, silent: "in",
        opts: [
          { t: "Let him in.", go: "in" },
          { v: "nachfragen", t: "Ask who sent him.", say: "Who really sent you, Gerd?", if: keep("gerd"), go: "who" },
          { t: "Send him off.", say: "It isn't a good moment, Gerd. Come another time.", bond: { gerd: -1 }, end: "out" },
        ],
      },
      who: {
        lines: [
          { who: "gerd", t: "The housing office did, as I said. I've got a form for it and everything." },
          { who: "nar", t: "He does have a form, and it is stamped. It says that the tenant need not be at home. Your name is on it, and for once it is spelt correctly." },
          { who: "nar", t: "But later the caretaker tells you that nobody in the house has asked for an electrician." },
        ], go: "in",
      },
      in: {
        lines: [
          { who: "nar", t: "He opens the hall cupboard. The electricity meter is in there, with the fuses and a tangle of wires from 1928 and from 1961." },
          { who: "gerd", t: "Who on earth put in this wiring? Oh, I see. I did." },
          { who: "nar", t: "He fits a new junction box behind the meter. You don't know much about wiring, but you do know that a lamp doesn't need one.", if: keep("gerd"),
            note: { k: "n76box", txt: "December 1976: Gerd fitted a new junction box behind your meter. For a lamp." } },
          { who: "nar", t: "He mends the lamp in five minutes. Then he spends another twenty admiring the work he did here years ago.", if: S => !keep("gerd")(S) },
          { who: "gerd", t: "I put in whatever they ask me to put in. I never ask them what it's for." },
          { who: "gerd", t: "Thomas showed me half of a letter. He says that his brother has the other half.", if: S => S.flags?.thomasLeave },
          { who: "gerd", t: "Thomas says that your office has a folder on him. I told him that I don't read folders.", if: S => S.flags?.thomasTruth && !S.flags?.thomasLeave },
        ],
        clock: 12, silent: "quiet",
        opts: [
          { v: "luegen", t: "Deny it.", say: "There's nothing to tell, Gerd. Thomas talks too much.", if: S => S.flags?.thomasTruth || S.flags?.thomasLeave, bond: { gerd: -1 }, go: "quiet" },
          { v: "schweigen", t: "Hold the torch.", go: "watchEnd" },
          { t: "Offer him a beer.", say: "Would you like a beer? It's Saturday, after all.", bond: { gerd: 1 }, go: "beer" },
        ],
      },
      quiet: {
        lines: [ { who: "gerd", t: "Good. Then I'll tell him that you said so. He'll believe me once, but I don't think he'll believe me twice." } ],
        end: "in",
      },
      watchEnd: {
        lines: [ { who: "gerd", t: "Hold the torch still, please, and a bit lower. That's it. Nobody ever checks a separate fuse, you know." } ],
        end: "watch",
      },
      beer: {
        lines: [
          { who: "gerd", t: "I'd like that. It is Saturday, you're right." },
          { who: "nar", t: "He drinks half of it, puts the bottle on top of the electricity meter and finishes the job with one hand." },
        ], end: "in",
      },
    },
  },

  // ── 9 · augustus 1977 · Kollwitzplatz · het bankje ─────────────────────────────
  // Eindes = `u5` (bestaat). Kaffee-Mix sinds juli 1977.
  bench77: {
    cast: { kid: { n: "{N}", fig: S => KID[kidOf(S)].fig, key: 0xe8e0d0 } },
    ends: {
      truth:  { e: { c: 8, d: 12, g: -3 }, flag: "childTruth", r: "You tell it in the order in which it happened. {N} doesn't cry and doesn't write anything down. At the end {N} says thank you, and screws the cap back on the flask." },
      blame:  { e: { c: -6, g: 2 }, flag: "childBlame", r: "{N} nods quickly, like somebody who has been told the time. On Monday {N} is waiting outside Kessler's door." },
      silent: { e: { d: 2 }, flag: "childSilent", r: "‘Then I'll keep on asking people,’ says {N}, and walks away. The cup stays behind on the bench, still full." },
    },
    start: "bench",
    nodes: {
      bench: {
        lines: [
          { who: "nar", t: "It is Saturday. {N} is waiting for you on the bench by the sandpit, with a thermos flask and two cups." },
          { who: "nar", t: "When you sit down, the man with yesterday's newspaper folds it up and walks away. You have his picture in your coat.", if: S => S.tunnel?.pic77 === "man" },
          { who: "nar", t: "The beat policeman has tied his shoelace and is walking on. You have him in your camera, and he knows it.", if: S => S.tunnel?.pic77 === "vopo" },
          { who: "kid", t: "You've just photographed the woman at the sandpit. She's my mother's neighbour. She only came along so that I wouldn't be alone with you.", if: S => S.tunnel?.pic77 === "woman" },
          { who: "kid", t: "I've brought us some coffee. It's the new Kaffee-Mix, I'm afraid, so it tastes like a warning." },
          { who: "kid", t: "We sat on this same bench last year. I came back the Thursday after that, but you didn't.", if: S => S.flags?.kidMeet76 },
          { who: "kid", t: "You know me, I'm Monika from the Registry. I've been at that counter for a year and a half now.", if: K("monika") },
          { who: "kid", t: "I've learned how to find a file by its number. So I can find the duty roster for that night. Whose name is on it?", if: K("monika"), tone: "cut" },
          { who: "kid", t: "Your brother told me that a man was standing at the window opposite number nine that night.", if: K("peterE", "peterW") },
          { who: "kid", t: "Were you that man?", if: K("peterE", "peterW"), tone: "cut" },
          { who: "kid", t: "The other children took their detail from the newspaper. I want mine to be true.", if: K("sabine") },
          { who: "kid", t: "Were you there when my father died?", if: K("sabine"), tone: "cut" },
        ],
        clock: 14, silent: "wait",
        opts: [
          { v: "nachfragen", t: "Ask what's at stake.", say: "And what will you do when you know?", go: "then" },
          { t: "Drink the Kaffee-Mix.", go: "wait" },
        ],
      },
      wait: {
        lines: [
          { who: "nar", t: "It tastes of something that has been roasted, but not of coffee. A woman walks past with a pram. {N} doesn't move." },
          { who: "kid", t: "I can wait. I'm good at waiting. They taught us that at school." },
        ], go: "then",
      },
      then: {
        lines: [
          { who: "kid", t: "Then I'll know it. That's all. I'm not going to do anything with it." },
          { who: "kid", t: "You were there. Your own report says that you were present from 22.40. I work in the Registry, and I can read.", if: S => S.flags?.rep62t && kidOf(S) === "monika" },
          { who: "kid", t: "Tell me one thing that is true, and I'll stop coming to this bench." },
        ],
        clock: 18, silent: "silentEnd",
        opts: [
          { t: "Tell the truth.", say: "I was the man at the window. I'll tell you what happened, from the beginning.", end: "truth",
            nr9: { p: "child", k: "bench", t: "1977. On the bench, you told {N} the truth, in order. {N} said thank you." } },
          { v: "luegen", t: "Give another name.", say: "It wasn't me at that window. It was my chief, Kessler.", end: "blame",
            nr9: { p: "child", k: "bench", t: "1977. On the bench, you gave {N} another name. {N} believed it." } },
          { v: "schweigen", t: "Say nothing.", end: "silent",
            nr9: { p: "child", k: "bench", t: "1977. On the bench, you said nothing. {N} will keep asking." } },
        ],
      },
      silentEnd: {
        lines: [ { who: "nar", t: "You say nothing and drink the rest of your coffee. {N} watches you until the cup is empty." } ],
        end: "silent",
      },
    },
  },

  // ── 10 · augustus 1977 · Pohl's keuken · Eingaben ──────────────────────────────
  // `tel` (telefoon) gaat hierin op. Zaadje: ordner per jaar, 1962 de dikste. Bevestiging (keeper pohl): nrs. 41–43 ontbreken.
  pohl77: {
    cast: { pohl: { n: "Herr Pohl", fig: "fig_burger", key: 0xd9cfa8 } },
    ends: {
      type:    { e: { fam: 1, d: 2 }, flag: "pohlTyped77", r: "You type his complaint on his Olympia typewriter. He reads it aloud and signs it. Then he files the carbon copy under ‘K’, for Kaffee." },
      read:    { e: { d: 3 }, r: "He lets you look through it for as long as you like. He doesn't ask what you are looking for, and it occurs to you that he never does." },
      decline: { e: { fam: -1 }, r: "‘Of course, you're a busy man,’ says Herr Pohl. ‘I'll write to them myself. I always have.’" },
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
          { who: "pohl", t: "And the number 46 tram was eight minutes late on Tuesday. They've changed the company's name since 1962, but they still have the same trams." },
          { who: "nar", t: "There is a grey telephone on his kitchen wall. He gives it a wipe with his sleeve every time he walks past it.", if: keep("pohl"),
            note: { k: "n77phone", txt: "1977: Pohl has had a telephone since 1976. Eight years of Eingaben, then one inside a week." } },
          { who: "pohl", t: "And I still don't have a telephone, after nine years on the waiting list. I've written to them about that as well, with two carbon copies.", if: S => !keep("pohl")(S) },
          { who: "pohl", t: "You were the only one under forty who toasted me back, in 1962. I haven't forgotten.", if: S => S.flags?.pohlToast62 },
          { who: "pohl", t: "You asked me about Moscow once, at my birthday. There's a folder for 1937 on that shelf, but it's empty.", if: S => S.flags?.pohlMoscow62 },
          { who: "pohl", t: "You left my party early in 1962. I kept a chair for you all evening, and your piece of cake until Monday.", if: S => S.flags?.pohlLeft62 },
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
        ], go: "folders",
      },
      folders: {
        lines: [
          { who: "pohl", t: "I keep every single one, and I number them. The 46 tram has eleven letters all to itself." },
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
          { who: "nar", t: "In September 1962 he complains about noise on the stairs at number nine, ‘after the last tram’. He says nothing else about that night.", if: S => !keep("pohl")(S),
            note: { k: "n77noise", txt: "1977: Pohl, Eingabe no. 41, Sept. 1962: noise on the stairs at number nine, ‘after the last tram’." } },
          { who: "pohl", t: "Carbon copies do wander off sometimes. I've written to the Post about it.", if: keep("pohl") },
          { who: "pohl", t: "Nobody ever answered that one. So I wrote to the tram company as well, to be on the safe side.", if: S => !keep("pohl")(S) },
        ], end: "read",
      },
      close: {
        lines: [ { who: "pohl", t: "Quite right. A man's letters of complaint are his own business, at least until somebody answers them." } ],
        opts: [
          { t: "Say goodnight.", if: S => S.flags?.pohlTyped77, end: "type" },
          { t: "Say goodnight.", if: S => !S.flags?.pohlTyped77, end: "decline" },
        ],
      },
    },
  },

  // ── 11 · 7 oktober 1977 · Alexanderplatz → de lijsten (climax) ─────────────────
  // Handeling (3D): het kind zoeken in de menigte (alleen Peter). Daarna het gesprek op de plek per variant. Eindes = `u6*` (bestaat);
  // bij de bouw: elke eind-key → `tunnel.kidEnd` (zoals u6*), zodat 1983 hem leest.
  alex77: {
    cast: { kid: { n: "{N}", fig: S => KID[kidOf(S)].fig, key: 0xe8e0d0 } },
    ends: {
      freed: { e: { c: 4, d: 8, g: -2 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "freed"; }, r: "Peter is out by the morning, and he asks the duty officer who telephoned for him. The officer has a son himself, so he tells him. Your name is on the release slip, and slips get copied." },
      court: { e: { g: 4, c: -6 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "court"; }, r: "Peter gets eight months, suspended. The sentence follows him to every place where he applies for an apprenticeship, for as long as the Republic exists." },
      ban:   { e: { g: 3, c: -4 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "ban"; }, r: "Peter tries to come over twice more and is turned back both times. After that he sends the tulips by post, to number 9, which no longer has a letterbox." },
      free:  { e: { c: 4, d: 6 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "free"; }, r: "Peter keeps coming. On his sixth visit a border guard picks up the flowers, looks round to see if anybody is watching, and puts them in a bucket of water." },
      moved: { e: { g: 4, c: -6 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "moved"; }, r: "Monika is moved to the Konsum head office in Lichtenberg, where she types invoices. She always sent you a card at New Year. This year there isn't one." },
      read:  { e: { c: 6, d: 14 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "read"; }, r: "Monika reads the file at your desk while you smoke at the window. Her finger stops at the pencilled time, 00.40. Then she puts the pages straight and says: ‘Thank you, Genosse.’" },
      line:  { e: { c: 6, d: 10 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "line"; }, r: "Sabine writes your sentence down in her exercise book. It is the only true one in the whole competition." },
      pin:   { e: { g: 4, c: -4 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "pin"; }, r: "Sabine gets a pin, and the local newspaper prints a photograph of the two of you. She keeps the cutting for thirteen years." },
      none:  { e: { g: -1 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "none"; }, r: "Sabine waits in the corridor for forty minutes in her blue shirt. Then she goes home, with her certificate rolled up very tight." },
      signed: { e: { g: 4, c: -8 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "signed"; }, r: "Monika signs a Schweigeverpflichtung, a promise of silence, in her neat handwriting. Her typing is still perfect. She hasn't typed anything about you. At least, she hasn't yet." },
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
          { who: "nar", t: "His lip is split. He sees you looking at him through the hatch in the door, and he doesn't look away.", if: K("peterE") },
          { who: "kid", t: "I only shouted what everybody else was shouting. I just shouted it louder.", if: K("peterE") },
          { who: "nar", t: "You are called to the passport control at Friedrichstraße. They have stopped Peter Brenner, who is sixteen now, on his fifth visit from West Berlin.", if: K("peterW") },
          { who: "nar", t: "He wasn't anywhere near the riot on Alexanderplatz. He was standing at the sign of the border zone near number nine, as he always does.", if: K("peterW") },
          { who: "kid", t: "I stand there for five minutes and then I go home. Is even that on one of your lists?", if: K("peterW") },
          { who: "nar", t: "It is seven in the morning. Monika has been typing the lists of arrested people all night, and now she brings you a copy.", if: K("monika") },
          { who: "nar", t: "Behind it she has clipped another sheet, as if by mistake. It is the duty roster for September 1962, with your name on it.", if: K("monika") },
          { who: "kid", t: "I'm a good typist, Genosse. I read everything that I type.", if: K("monika"), tone: "cut" },
          { who: "nar", t: "The FDJ marched through the district today for the anniversary. Sabine was with them. She is fourteen now, and wears the blue shirt.", if: K("sabine") },
          { who: "nar", t: "Her essay about her father won the competition in May. Her prize is a visit to your office.", if: K("sabine") },
          { who: "kid", t: "They told me that you would give me a pin. I'd rather have that sentence about my father.", if: K("sabine") },
          ECHO.alexJail(K("monika", "peterE")), ECHO.alexFright(),
          { who: "kid", t: "You told me the truth once, on that bench. I haven't forgotten it, and I'm using it.", if: S => S.flags?.childTruth },
          { who: "kid", t: "You said that it was Kessler at the window, so I asked him. He only asked me if I'd had lunch.", if: S => S.flags?.childBlame },
          { who: "kid", t: "You didn't answer me when I asked you about that night. So I went and looked for myself.", if: S => S.flags?.childSilent },
        ],
        clock: 16, silent: "silentEnd",
        opts: [
          { t: "Get him released.", if: K("peterE"), say: "I'll make one telephone call, and I'll give them my name.", end: "freed" },
          { v: "melden", t: "Let the court decide.", if: K("peterE"), end: "court" },
          { v: "drohen", t: "Recruit him.", if: K("peterE"), say: "You can sign this paper and work for us, or you can stay in that cell.", end: "im" },
          { v: "melden", t: "Refuse him entry.", if: K("peterW"), end: "ban" },
          { t: "Let him come.", if: K("peterW"), say: "All he does is look at a house. Let him look.", end: "free" },
          { v: "drohen", t: "Have him approached.", if: K("peterW"), end: "im" },
          { v: "melden", t: "Have her transferred.", if: K("monika"), end: "moved" },
          { t: "Let her read the file.", if: K("monika"), say: "You can have the file for one hour, at my desk.", end: "read" },
          { v: "drohen", t: "Make her sign.", if: K("monika"), say: "Sign here. From now on you've never read that page.", end: "signed" },
          { t: "Give her one line.", if: K("sabine"), say: "Your father had asked for leave that weekend. They didn't give it to him.", end: "line" },
          { v: "luegen", t: "Give her the pin.", if: K("sabine"), end: "pin" },
          { v: "schweigen", t: "Be unavailable.", if: K("sabine"), end: "none" },
        ],
      },
      silentEnd: {
        lines: [ { who: "nar", t: "You can't decide. By noon there is a paper on your desk all the same, and somebody else has already signed it." } ],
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
  box77: {
    cast: {
      kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 },
      fuchs: { n: "Fuchs", fig: "fig_burger", key: 0xf4f4f0 },
    },
    ends: {
      carry: { e: { g: 1 }, flag: "fuchsSaw77", r: "The box goes to the archive with a number on it and no name. An hour later you find out who the young man at the door was. He is called Rüdiger Fuchs." },
      keep:  { e: { c: 2, d: 8, g: -2 }, flag: "report62Kept", fx: S => { S.flags.fuchsSaw77 = true; }, r: "Now there is one page missing from that box, and you can feel it in your coat like a second wallet. Later you find out that the young man at the door is called Rüdiger Fuchs." },
    },
    start: "box",
    nodes: {
      box: {
        lines: [
          { who: "nar", t: "Kessler is packing his grey folder about number nine into an archive box. On the label he has written 1977/0412, in green ink." },
          { who: "kessler", t: "That folder has been in my drawer for fifteen years, and that's long enough. The archive, Abteilung XII, can look after it now." },
          { who: "nar", t: "He puts in the photographs of you at the window. Before they go into the box, he counts them twice." },
          { who: "nar", t: "Then he takes a carbon copy out of his inside pocket and puts that in as well. He doesn't tell you what it is." },
          { who: "kessler", t: "Your lists went to Berlin without a correction. They asked me who had typed them. I said that we have a new machine.", if: filled("alex77") },
          { who: "kessler", t: "Berlin has sent your lists back. They would like to know how a man can be released before he is detained. So would I.", if: botched("alex77", "Error in the lists") },
          { who: "kessler", t: "There are three photographs here, and there used to be four. But never mind.", if: S => S.flags?.photoKept },
          { who: "kessler", t: "I believe that somebody has typed a copy of your report, too. I would rather not know where it is.", if: S => S.flags?.folderCopy },
          { who: "kessler", t: "Somebody has been telling young people on benches that I was the man at that window. I wonder who it was.", if: S => S.flags?.childBlame },
          { who: "kessler", t: "Last year a woman was turned back at Friedrichstraße after somebody wrote a report. She was my sister. I'm not asking you anything. I just remember it.", if: S => S.flags?.kesslerReported76 },
          { who: "kessler", t: "I want you to know one thing. I kept this folder for you, and not against you.", tone: "calm",
            nr9: { p: "kessler", k: "box", t: "1977. Box 1977/0412. ‘I kept it for you, not on you.’ He will ask." } },
        ],
        clock: 14, silent: "door",
        opts: [
          { v: "nachfragen", t: "Ask what you owe.", say: "And what do I owe you for that?", if: S => !S.flags?.kesslerReported76, go: "ask" },
          { t: "Pick up the box.", go: "door" },
        ],
      },
      ask: {
        lines: [
          { who: "kessler", t: "One day I'll ask you for something small. It will be rather late when I do, and it will probably be over lunch." },
        ], go: "door",
      },
      door: {
        lines: [
          { who: "nar", t: "You carry the box into the corridor. A young man is waiting there for a job interview. He stands up and holds the door open for you." },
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
        lines: [ { who: "fuchs", t: "Good luck with your box, Genosse. My interview isn't for another hour, but I'm always early." } ],
        end: "carry",
      },
      keep: {
        lines: [
          { who: "nar", t: "On the stairs you take your own report out of the box and keep one page of it. Nobody ever counts the pages." },
          { who: "nar", t: "Then you notice that the young man is on the same stairs, two steps behind you." },
          { who: "fuchs", t: "You haven't dropped anything, Genosse. I was watching. It's so reassuring to see a man be careful with his papers.", tone: "whisper" },
        ], end: "keep",
      },
    },
  },
};
