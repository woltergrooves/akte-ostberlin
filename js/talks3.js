// ===================== Hoofdlijn 2.0 · Akte III · scripts writers' room (zie AKTE3-WR.md; tekst 3.0: VERHAAL-3.md) =====================
// Formaat als talks1.js/talks2.js (`ends`, `nr9`, `wit`).
// ctx levert {N} (voornaam kind), {D} (de dode), {R} (rang speler).
// Proeven (sporen): `note` met k "s…" = een typemachineproef. De „e“ is alleen scheef op de machine van de keeper.
import { ECHO } from "./echo.js";   // L5
import { kidOf } from "./quest.js";
import { botched, done4, filled, found, heard } from "./acties.js";   // V4: uitkomst van de handeling vóór dit gesprek
const K = (...ks) => S => ks.includes(kidOf(S));
const keep = k => S => S.own?.keeper === k;
const nkeep = k => S => S.own?.keeper !== k;
const F = f => S => !!S.flags?.[f];
const any = (S, ...fs) => fs.some(f => !!S.flags?.[f]);
// D3 ronde 2: Jens is thuis (niet bij Katrins zus, W2d)
const jensIn = S => !(S.clash && S.clash.away != null && S.t - S.clash.away < 1);
const T = (k, v) => S => S.tunnel?.[k] === v;
// Verhaal 3.0: alleen Ilse Brenner is een vrouw
const dead = n => S => S.tunnel?.dead === n;
const ILSE = dead("Ilse Brenner"), him = S => ILSE(S) ? "her" : "him", his = S => ILSE(S) ? "her" : "his";

// exit84: de zwaarste oogst van 1962, op alle drie de wegen
const THREE = { who: "thomas", t: "You gave me twenty-five minutes in 1962. The patrol came back after twenty-two. I've thought about those three minutes ever since.", if: F("timesFalse"), tone: "cut" };
// socket88: Katrin praat vrijwillig mee, en schrikt
const WEATHER = [
  { who: "katrin", t: "They say that it's going to snow on Thursday." },
  { who: "nar", t: "She says it slowly and clearly, the way you would dictate it to a typist." },
  { who: "katrin", t: "In the afternoon. From about three o'clock." },
  { who: "nar", t: "Then she hears what she is doing. She puts her hand over her mouth, goes into the kitchen and turns on the tap.", tone: "cut" },
];
// fuse88: in elke save, op elke weg
const ELEVEN = [
  { who: "nar", t: "He turns the timer. The light on the landing comes on, and his lips move until it goes out again." },
  { who: "gerd", t: "It's still eleven seconds.", tone: "calm" },
  { who: "gerd", t: "Eleven seconds meant that the street was clear. I gave the signal, and it wasn't clear.", tone: "whisper" },
  { who: "nar", t: "He shuts the cupboard and pulls at the door twice, to make sure that it holds." },
];

export const TALKS3 = {
  // ── 1 · maart 1983 · het kind, zes jaar later · Kollwitzplatz (peterW: het bord Grenzgebiet) ──
  // Bestaand kaartje `v1`: kid3 = told / asked / reported. {N} vraagt hoe lang je over de trap doet (oogst: kid92).
  return83: {
    cast: { kid: { n: "{N}", fig: S => kidOf(S).endsWith("a") || kidOf(S) === "sabine" ? "fig_burgeres" : "fig_burger", key: 0xe8e0d0 } },
    ends: {
      told:     { e: { c: 3, d: 6 }, fx: S => { (S.tunnel ||= {}).kid3 = "told"; }, r: "‘Fuchs,’ {N} repeats, as if it were the name of an illness. ‘Then I'll be careful what I remember when he comes back.’" },
      asked:    { e: { g: 2, d: 2 }, fx: S => { (S.tunnel ||= {}).kid3 = "asked"; }, r: "{N} has told you everything that Fuchs wanted to know. You have told {N} nothing, and {N} goes to the tram without looking round." },
      reported: { e: { g: 4, c: -4 }, fx: S => { (S.tunnel ||= {}).kid3 = "reported"; }, r: "Kessler laughs. ‘Let the student write,’ he says. But {N} saw you go into his office, and after that nobody waits for you on the bench any more." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "Monika Wendt is sitting on the bench by the sandpit. She is twenty-nine now, and she has a library book shut on her knee.", if: K("monika") },
          { who: "kid", t: "A young officer from your college in Potsdam came to see my mother. He says that he is writing a thesis about the night my father died.", if: K("monika") },
          { who: "kid", t: "He had my father's blood group on a card, but he had to ask me when his birthday was.", if: K("monika"), tone: "cut" },
          { who: "nar", t: "Peter Brenner is sitting on the bench by the sandpit in his work clothes. He is twenty-two now, and he is holding a cigarette that he doesn't light.", if: K("peterE") },
          { who: "kid", t: "A man from the college in Potsdam came to see my grandmother. He's writing a thesis about 1962, and he asked about my father.", if: S => K("peterE")(S) && !ILSE(S) },
          { who: "kid", t: "A man from the college in Potsdam came to see my grandmother. He's writing a thesis about 1962, and he asked about my mother.", if: S => K("peterE")(S) && ILSE(S) },
          { who: "kid", t: "He had a plan of the cellar at number nine with him. It was better than the one I've had in my head all these years.", if: K("peterE") },
          { who: "nar", t: "You find Peter Brenner at the sign in Bernauer Straße that says where the border zone begins. He is twenty-two now, and he still comes over from the West.", if: K("peterW") },
          { who: "kid", t: "Today they kept me at Friedrichstraße for two hours. A man wanted to know about my father and 1962, and he wanted to know about you.", if: K("peterW") },
          { who: "kid", t: "He asked me all the questions that I came here to ask you.", if: K("peterW"), tone: "cut" },
          { who: "nar", t: "Sabine Lenz is sitting on the bench by the sandpit. She is twenty now, and she is home from Leipzig for the weekend.", if: K("sabine") },
          { who: "kid", t: "A young officer came to interview me about my father. He's writing a thesis on ‘heroes of the border’.", if: K("sabine") },
          { who: "kid", t: "He asked me who else was on duty that night. I could tell that he already knew. He only wanted to find out whether I knew it too.", if: K("sabine") },
          { who: "nar", t: "You could tell {N} his name. It was in the visitors' book, in a very tidy hand: Leutnant R. Fuchs. Purpose of visit: ‘Literature.’", if: found("desk83", "report") },
          { who: "nar", t: "He has asked for the box as well. The only thing he still needs is a signature, and it is yours.", if: S => found("desk83", "list")(S) && !found("desk83", "report")(S) },
          { who: "kid", t: "You told me the truth once. I didn't tell him that you did, and I wanted you to know that.", if: F("childTruth") },
          { who: "kid", t: "In 1977 you told me it was Kessler at that window, so I waited outside his door. Today I've come to yours.", if: F("childBlame") },
          { who: "kid", t: "Six years ago I asked you a question, and you didn't answer it. This man answered questions that I hadn't even asked.", if: F("childSilent") },
          { who: "kid", t: "I signed a paper for your office once, so I have to report this talk. I'll make a carbon copy. I thought you ought to know.", if: T("kidEnd", "im"), tone: "whisper" },
        ],
        clock: 14, silent: "window",
        opts: [
          { v: "nachfragen", t: "Ask what he asked.", say: "What did this man want to know from you?", go: "asked" },
          { t: "Tell them his name.", say: "His name is Fuchs, Rüdiger Fuchs.", go: "name" },
          { v: "melden", t: "Report the contact.", say: "I'll have to report this. If he does it before me, they'll come to you first.", go: "report" },
        ],
      },
      window: {
        lines: [
          { who: "kid", t: "You're doing it again. You're looking across the road at a window that isn't there." },
        ], go: "asked",
      },
      asked: {
        lines: [
          { who: "kid", t: "He asked where the officers were standing that night, and who telephoned headquarters. And he asked about the window." },
          { who: "kid", t: "He didn't ask me if somebody had been at a window. He already knew that. He asked me which window it was.", tone: "cut",
            note: { k: "n83which", txt: "March 1983: Fuchs asked {N} ‘which window’. Not whether there was one." },
            nr9: { p: "child", k: "fuchs83", t: "1983. A Leutnant from Potsdam asked {N} which window." } },
          { who: "kid", t: "I asked him something as well. How long does it take to get from a third floor down to the street? He didn't write that down." },
          { who: "kid", t: "So now I'm asking you what he asked me. Which window was it, Herr {R}?" },
        ],
        clock: 12, silent: "asked_end",
        opts: [
          { t: "Tell them his name.", say: "The man's name is Fuchs. Be careful what you tell him.", go: "name" },
          { v: "melden", t: "Report the contact.", say: "I'll have to report this. If he does it before me, they'll come to you first.", go: "report" },
          { v: "luegen", t: "Name another window.", say: "It was the second floor, on the left, I think. I don't really remember.", go: "other" },
          { v: "schweigen", t: "Leave it there.", go: "asked_end" },
        ],
      },
      other: {
        lines: [
          { who: "kid", t: "The second floor on the left is the stairwell, Herr {R}. I've been to look." },
        ], go: "asked_end",
      },
      asked_end: {   // wat je je van de dode herinnert, en niet zegt (gezaaid in Akte I)
        lines: [
          { who: "nar", t: "You could tell {N} about a canary, and about the man who gave it water from the cap of his flask. You say that it's very cold for March.", if: dead("Horst Wendt") },
          { who: "nar", t: "You could tell {N} about a policeman of nineteen who needed three matches for one cigarette. You say that it's very cold for March.", if: dead("Achim Lenz") },
          { who: "nar", t: "You could tell {N} that she once held a tram for you, and laughed when it made her late. You say that it's very cold for March.", if: ILSE },
          { who: "nar", t: "You could tell {N} that he whistled in the dark, so that the others knew he was still there. You say that it's very cold for March.", if: dead("Bernd Kalinke") },
          { who: "nar", t: "{N} waits for the rest of the answer. You say that it's very cold for March.", if: S => !S.tunnel?.dead },
        ],
        end: "asked",
      },
      name: {
        lines: [
          { who: "kid", t: "So he's called Fuchs, like the fox. I won't have any trouble remembering that." },
          { who: "nar", t: "Monika opens her library book and writes the name on the inside of the cover, in very small letters.", if: K("monika") },
          { who: "nar", t: "All the same, Peter writes it on his cigarette packet, and asks you how many people work in that office.", if: K("peterE", "peterW") },
          { who: "nar", t: "All the same, Sabine writes it in the margin of a lecture notebook, with the date and the time.", if: K("sabine") },
        ], end: "told",
      },
      report: {
        lines: [
          { who: "kid", t: "Yes, I understand. Shall I spell my name for you, or do you still have it from last time?" },
        ], end: "reported",
      },
    },
  },

  // ── 2 · maart 1983 · Kollwitzstraße 12 · Jens (7) tekende jou aan een raam ──────────
  // Handeling: Katrin typt het antwoord aan de juf op de Erika (proef 1). Jens is trots op de verrekijker.
  // Jens' detail = de getuige van de nacht die de keeper is (Katrin 23.10, Pohl 23.50, Gerd 00.20, Kessler 00.40).
  drawing83: {
    cast: {
      katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff },
      jens: { n: "Jens", fig: "fig_burger", kid: true, key: 0xc8e6c9 },
    },
    ends: {
      cover: { e: { c: -1 }, flag: "essayCover", r: "Frau Ziesche writes back: ‘Thank you for clarifying this.’ Jens's next drawing shows a crossroads with a great many cars, and nobody at a window." },
      truth: { e: { g: 2, fam: -1 }, flag: "essayTruth", r: "At Parents' Evening it says under the drawing: ‘Father: works at the Ministry.’ The couple beside you move their chairs a little." },
      hers:  { e: { fam: 2, d: 2 }, flag: "essayKatrin", r: "Katrin folds the letter before you can read it. At Parents' Evening the teacher holds your hand for a long time, and Katrin won't tell you why." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "It is seven in the evening. Your son Jens is at the kitchen table with a glass of milk. Katrin is holding up a drawing that he made at school." },
          { who: "nar", t: "He has drawn a man at a window with a pair of binoculars. On the other side of the road is a house with the number 9 on it." },
          { who: "jens", t: "It's called ‘My Vati at work’. The other fathers only have cranes. You've got binoculars, and they're the big ones." },
          { who: "jens", t: "Did you find them, Vati? I only borrowed them. You can't see anything from my window, only the coal.", if: found("bag83", "wardrobe") },
          { who: "katrin", t: "There are eleven more like it in his drawing book. You put the book back the wrong way up.", if: S => found("bag83", "letters")(S) && !found("bag83", "wardrobe")(S) },
          { who: "nar", t: "Jens makes two rings with his fingers, holds them up to his eyes and looks at you across the table. He keeps very still." },
          { who: "katrin", t: "His teacher wants to know what this is. Frau Ziesche needs it in writing, and we both have to sign. One copy goes into his school file." },
        ],
        clock: 14, silent: "milk",
        opts: [
          { v: "nachfragen", t: "Ask Jens who said.", say: "Jens, who told you that I look out of windows?", go: "jens" },
          { t: "Praise the binoculars.", say: "It's a good drawing, Jens. The binoculars are excellent.", go: "spy" },
          { v: "schweigen", t: "Say nothing.", go: "milk" },
        ],
      },
      milk: {
        lines: [
          { who: "katrin", t: "Put your hands down, Jens, and drink your milk." },
          { who: "nar", t: "He puts his hands down. He goes on looking at you over the rim of the glass." },
        ], go: "jens",
      },
      spy: {
        lines: [
          { who: "jens", t: "Can I have them when I'm big? I've been practising. I can already do it for a long time without moving." },
          { who: "katrin", t: "Drink your milk now, Jens." },
        ], go: "jens",
      },
      jens: {
        lines: [
          { who: "jens", t: "Somebody told me that you sat at a window for a whole night. It was before I was born." },
        ], go: "detail",
      },
      detail: {
        lines: [
          { who: "jens", t: "And they said that you had a flask of coffee with you, and that it got cold.", if: keep("katrin"),
            note: { k: "n83jens", txt: "March 1983: Jens: ‘Somebody said you sat at a window all night… with a flask.’ He can't remember who." } },
          { who: "jens", t: "And they said that you counted the trams the whole night.", if: keep("pohl"),
            note: { k: "n83jens", txt: "March 1983: Jens: ‘Somebody said you sat at a window all night… and counted the trams.’ He can't remember who." } },
          { who: "jens", t: "And they said that a light on the stairs went on and off again, like a signal.", if: keep("gerd"),
            note: { k: "n83jens", txt: "March 1983: Jens: ‘Somebody said you sat at a window all night… and the stair light went on and off.’ He can't remember who." } },
          { who: "jens", t: "And they said that a man came in with his own key, and that he didn't knock first.", if: keep("kessler"),
            note: { k: "n83jens", txt: "March 1983: Jens: ‘Somebody said you sat at a window all night… and a man came with a key.’ He can't remember who." } },
          { who: "jens", t: "I don't remember who told me. I thought that everybody knew it. Were you the best at it?" },
          { who: "katrin", t: "I've asked him twice who told him. He doesn't remember, and I believe him. You needn't ask him a third time.",
            nr9: { p: "you", k: "drawing", t: "1983. Jens drew you at a window. Somebody told him. He doesn't remember who." } },
        ], go: "erika",
      },
      erika: {
        lines: [
          { who: "nar", t: "Katrin takes her Erika typewriter down from the wardrobe. She puts in a sheet of paper and one carbon." },
          { who: "katrin", t: "You can dictate it to me. I'd like it to be something that he can say at school as well." },
          { who: "nar", t: "She types ‘Dear Frau Ziesche’. You look at the paper. Every ‘e’ in ‘Ziesche’ sits a hair above the line.", if: keep("katrin"),
            note: { k: "s83erika", txt: "Sample · Katrin's Erika, March 1983: every ‘e’ sits a hair above the line." } },
          { who: "nar", t: "She types ‘Dear Frau Ziesche’. You look at the paper. Every ‘e’ in ‘Ziesche’ sits exactly on the line.", if: nkeep("katrin"),
            note: { k: "s83erika", txt: "Sample · Katrin's Erika, March 1983: every ‘e’ sits on the line." } },
        ],
        clock: 18, silent: "hers",
        opts: [
          { v: "luegen", t: "Dictate a cover story.", say: "Write this: ‘My husband works for the Ministry of the Interior. He studies traffic.’", bond: { katrin: -1 }, go: "traffic" },
          { t: "Dictate the truth.", say: "Write this: ‘My husband serves in the Ministry for State Security.’", go: "truth" },
          { t: "Let Katrin write it.", say: "I think you should write it. You're better at this than I am.", bond: { katrin: 1 }, go: "hers" },
        ],
      },
      traffic: {
        lines: [
          { who: "katrin", t: "‘He studies traffic.’ And when Jens asks me what you were counting that night, do I say cars?" },
          { who: "jens", t: "But it isn't traffic. There aren't any cars in my picture.", tone: "whisper" },
        ],
        end: "cover",
      },
      truth: {
        lines: [
          { who: "nar", t: "Katrin's fingers stop above the keys." },
          { who: "katrin", t: "If I type that, his whole class will know it by Friday. After that nobody will tell him anything any more." },
          { who: "nar", t: "She waits for you to take it back. Then she types it, without one mistake." },
        ],
        end: "truth",
      },
      hers: {
        lines: [
          { who: "nar", t: "Katrin starts typing without asking you anything. Jens watches the keys go up and down." },
          { who: "jens", t: "What are you writing about Vati, Mutti?" },
          { who: "katrin", t: "I'm writing down what your father does all day.", tone: "calm" },
        ], end: "hers",
      },
    },
  },

  // ── 3 · maart 1984 · Lychener Straße 40 · Thomas' uitreisaanvraag (de golf van 1984) ──
  // Uitkomst: thomasGone84 (helpen) / thomasKept84 (tegenhouden) / thomasWait84 (wegkijken).
  // Helpen = keuken → station → called → doors: de deuren gaan dicht voordat jij antwoord hebt.
  exit84: {
    cast: {
      thomas: { n: "Thomas", fig: "fig_burger", key: 0xffc98a },
      jens: { n: "Jens", fig: "fig_burger", kid: true, key: 0xc8e6c9 },
    },
    ends: {
      help: { e: { c: 4, d: 10, fam: 2 }, flag: "thomasGone84", r: "You and Jens take the S-Bahn home. He has a drawing board in his room now, and there is one more page in your own file." },
      keep: { e: { g: 6, c: -10, fam: -6 }, flag: "thomasKept84", r: "His application is refused, because he is a ‘bearer of state secrets’. In May Thomas loses his job at the turbine works. He doesn't send you a word about it." },
      wait: { e: { c: -2 }, flag: "thomasWait84", r: "In the end nobody asks you for your opinion. His application lies in a drawer at the district council, and the boxes in his kitchen stay packed." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "You are at your brother's flat in Lychener Straße 40. Half of his kitchen is packed in boxes, and he has labelled them in his neat capitals." },
          { who: "nar", t: "It is Saturday, so you have brought your son Jens. He is eight, and he is sitting on a box marked DRAWINGS, swinging his legs." },
          { who: "thomas", t: "Thank you for carrying the books. The dealer gave me forty marks for all of them. He pays by the kilo.", if: done4("boxes84") },
          { who: "thomas", t: "Four families on these stairs have left for the West since February. I've handed in an application as well." },
          { who: "thomas", t: "They want to know my reason, and I left that line empty. The clerk asked me whether I had forgotten it." },
          { who: "thomas", t: "On that Sunday in August 1961 you and I were standing on the western pavement. Do you remember? We went home by tram." },
          { who: "thomas", t: "They moved me to the test bay seven years ago. I never found out whose idea that was.", if: F("thomasPlan"), tone: "cut" },
          { who: "thomas", t: "Somebody wrote a plan against me in 1976, and it never really worked. I did notice that. I'm not going to thank anybody for it.", if: F("thomasSoft") },
          { who: "thomas", t: "In 1977 a stranger started asking about me at work. He asked everything twice. So I knew that it wasn't you any more.", if: F("thomasRecuse") },
          { who: "nar", t: "He takes half of a torn form out of the dresser and puts it in front of you. You have the other half at home.", if: F("thomasLeave") },
          { who: "thomas", t: "You told me to go in 1976, and I said no. Since then I've worked it out again, and I get a different answer.", if: F("thomasLeave") },
          { who: "thomas", t: "In 1961 you asked a policeman for a light, so that a woman could get her suitcase down. I've been reminding myself of that all week.", if: S => !!S.flags?.helped61 },
          { who: "thomas", t: "In 1961 you opened a camera in front of me and let the light in. I've been reminding myself of that all week.", if: S => !!S.flags?.film61out && !S.flags?.helped61 },
          { who: "thomas", t: "They're going to ask you what you think about it. They always ask the brother." },
          { who: "jens", t: "Vati, what does ‘leave the country’ mean? Is Onkel Thomas going on holiday, or is it for always?" },
          { who: "thomas", t: "Your father knows the answer to that better than I do, Jens. Let him tell you.", tone: "calm" },
        ],
        clock: 16, silent: "sum",
        opts: [
          { v: "nachfragen", t: "Ask why now.", say: "Why do you want to go now? You've had more than twenty years to think about it.", go: "why" },
          { t: "Promise to help.", say: "I'll speak to somebody about it. I know what I have to write.", go: "help" },
          { v: "melden", t: "Stop the application.", say: "I'm stopping it here, Thomas. If it goes any higher, they won't refuse you. They'll arrest you.", go: "stop" },
          { t: "Stay out of it.", say: "This isn't my department. I mean that kindly.", go: "wait" },
        ],
      },
      sum: {
        lines: [
          { who: "nar", t: "Nobody answers the boy. Thomas picks up a box and puts it down again in the same place." },
          { who: "thomas", t: "I have nine boxes of drawings, and each of them weighs eleven kilos. That's ninety-nine kilos of turbine, and I can't take any of it with me." },
        ], go: "why",
      },
      why: {
        lines: [
          { who: "thomas", t: "I'm forty-six. In ten years nobody anywhere will want me as an engineer. That's the reason I give to other people." },
          { who: "thomas", t: "You told me in 1961 that there would be passes at Christmas. They came two years late, and only for people going in the other direction.", if: S => !!S.flags?.lied61 },
          { who: "thomas", t: "The real one is that night in 1962. I have to tell you something about it, but not in a kitchen. I'll tell you at the station." },
        ],
        clock: 12, silent: "wait",
        opts: [
          { t: "Promise to help.", say: "Then I'll make sure that you get to that station.", go: "help" },
          { v: "melden", t: "Stop the application.", say: "I'm stopping it here, Thomas. If it goes any higher, they won't refuse you. They'll arrest you.", go: "stop" },
          { t: "Stay out of it.", say: "I won't help you to leave, but I won't stop you either.", go: "wait" },
        ],
      },
      help: {
        lines: [
          { who: "thomas", t: "So you'll put in a word for me. Then that goes into my file as well. But thank you." },
          { who: "jens", t: "Can I have the drawing board, Onkel Thomas? You can't take it with you, can you?" },
          { who: "thomas", t: "It's yours. Keep the screws tight, or it comes down on your fingers." },
          { who: "nar", t: "On Monday you write one page: ‘No objection. The applicant has no knowledge of state secrets.’ You sign it with your full name. It isn't true." },
        ], go: "station",
      },
      station: {
        lines: [
          { who: "nar", t: "Some weeks later you are in the hall at Friedrichstraße station, where people say goodbye. You and Jens may go with Thomas as far as the doors." },
          { who: "nar", t: "Jens has carried the small suitcase all the way from the S-Bahn, and he won't put it down." },
          { who: "thomas", t: "You have gone grey behind the ears, and I never said anything." },
          { who: "thomas", t: "The times that you wrote down for me in 1962 were right to the minute. I ought to have told you that sooner.", if: F("timesTrue") },
          THREE,
          { who: "thomas", t: "That night I stood at the corner and waited for the patrol to go by. Across from your window somebody was standing in a doorway with a camera." },
          { who: "thomas", t: "The patrol came past with the lamp, close enough to touch that doorway, and they said good evening. Somebody had told them.",
            note: { k: "n84camera", txt: "Spring 1984: Thomas, at Friedrichstraße: that night someone with a camera stood in a doorway across from your window. The patrol walked past with its lamp and said good evening." },
            nr9: { p: "thomas", k: "camera", t: "1984. ‘Somebody across from your window, with a camera. The patrol said good evening. Somebody had told them.’" } },
          { who: "nar", t: "At the doors an officer calls out a surname from his list. It is your surname as well, and you both look up.", tone: "cut" },
        ], go: "called",
      },
      called: {
        lines: [
          { who: "nar", t: "Thomas takes the suitcase out of Jens's hand. Then he bends down to you, as if he had to tell you when the train goes." },
          { who: "thomas", t: S => `I heard ${him(S)} that night, and I stayed where I was. I've counted it since. Four minutes.`, tone: "whisper" },
        ],
        clock: 7, silent: "doors",
        opts: [
          { t: "Say you heard it too.", go: "doors" },
          { t: "Hold on to his sleeve.", go: "doors" },
        ],
      },
      doors: {
        lines: [
          { who: "nar", t: "You are still looking for the first word when the officer calls the name again. Thomas goes through, and the doors close behind him." },
          { who: "nar", t: "Jens waves at the doors until the next family has to get past him." },
          { who: "jens", t: "What did Onkel Thomas count, Vati?" },
        ], end: "help",
      },
      stop: {
        lines: [
          { who: "nar", t: "Thomas picks up his copy of the application, folds it once, and puts it in the drawer under the string and the candles." },
          { who: "thomas", t: "They would arrest me, so you stop me first. You've always known what was good for me." },
          THREE,
          { who: "thomas", t: "We shook hands on a deal once, in 1976. I should have counted my fingers afterwards.", if: S => !!S.flags?.thomasDeal && !S.flags?.timesFalse },
          { who: "jens", t: "Why aren't you allowed to go, Onkel Thomas? Did you do something wrong?" },
          { who: "thomas", t: "No, Jens. Your father is afraid that something will happen to me. Ask him what it is, when you're older." },
          { who: "thomas", t: "Go home, Herr {R}. There was something I wanted to tell you at the station. Now I'll have to keep it.", tone: "cut",
            nr9: { p: "thomas", k: "exit", t: "1984. You stopped his application. He kept the station story to himself." } },
        ], end: "keep",
      },
      wait: {
        lines: [
          { who: "thomas", t: "Yes, I'm sure you mean it kindly. You've always been very kind to me, from a distance." },
          { who: "jens", t: "Vati, why won't you help Onkel Thomas? You always say that your office can sort out anything." },
          THREE,
          { who: "thomas", t: "You won't be at the station, so you can have half of it now. That night somebody stood across the street from your window with a camera.",
            note: { k: "n84camera", txt: "March 1984: Thomas: that night someone with a camera stood across from your window. He keeps the rest." },
            nr9: { p: "thomas", k: "camera", t: "1984. Thomas: someone with a camera, across from your window. He kept the other half." } },
          { who: "nar", t: "He takes his thick pencil and starts on the next label. Jens reads the letters aloud, one by one." },
        ], end: "wait",
      },
    },
  },

  // ── 4 · maart 1984 · Abteilung XII, Bezirksverwaltung · Fuchs en de doos (bestaand `v2`) ──
  // Handeling vóór het gesprek: de doos lezen (search `archive`, bestaat). v2 = signed / refused / pulled.
  // Fuchs hoopt op lof van zijn voorbeeld; jij kunt die weigeren (`bad`: veld acht).
  thesis84: {
    cast: {
      fuchs: { n: "Fuchs", fig: "fig_burger", key: 0xf4f4f0 },
      mehnert: { n: "Frau Mehnert", fig: "fig_burgeres", key: 0xe0d8f0 },
    },
    ends: {
      signed:  { e: { g: 3, fu: -10 }, fx: S => { (S.tunnel ||= {}).v2 = "signed"; }, r: "Fuchs keeps the box for two weeks and returns it a day early. He sends a thank-you note to the archivist. He doesn't send one to you." },
      refused: { e: { g: -2, fu: 15 }, fx: S => { (S.tunnel ||= {}).v2 = "refused"; }, r: "You write ‘operational reasons’ on his form. Fuchs writes his chapter without the box, from other people's files, and keeps its number in his diary." },
      pulled:  { e: { c: -2, d: 12, fu: -5 }, fx: S => { (S.tunnel ||= {}).v2 = "pulled"; }, r: "Frau Mehnert counts the pages back into the box. Then she stops, looks at the two of you, and starts counting again." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "You are in the reading room of the archive. On the table, under a lamp, stands the box with your own report about number nine." },
          { who: "mehnert", t: "You may only use a pencil here, Genosse. I count the pages before you read them, and I count them again afterwards." },
          { who: "nar", t: "On the other side of the table a young Leutnant jumps up. He has sharpened three pencils for you and laid them next to a form." },
          { who: "fuchs", t: "My name is Fuchs. I'm finishing my studies in Potsdam this summer. We've met before. I held a door open for you in 1977." },
          { who: "fuchs", t: "You were carrying this box, and I had been invited for a talk. I was terribly nervous. You didn't seem to be nervous at all.", if: F("fuchsSaw77") },
          { who: "fuchs", t: "I hear that a young person has been asking about me in Potsdam. Nobody has ever done that before.", if: T("kid3", "told") },
          { who: "fuchs", t: "I'm writing my thesis about your night at number nine, and I need your signature to use the box. It has fifty-three pages. I find numbers so restful." },
        ],
        clock: 14, silent: "pencil",
        opts: [
          { v: "nachfragen", t: "Ask about the thesis.", say: "Why did you choose my case? What are you going to write about me?", go: "four" },
          { t: "Sign the request.", say: "It's only a thesis. Give me the form.", end: "signed" },
          { v: "luegen", t: "Refuse: operational reasons.", say: "I can't release this box, for operational reasons.", go: "refuse" },
          { t: "Take a page first.", go: "pull" },
        ],
      },
      pencil: {
        lines: [
          { who: "fuchs", t: "Please take your time. I've been waiting for seven years, so I can wait until they close." },
          { who: "mehnert", t: "We close at four." },
        ], go: "four",
      },
      four: {
        lines: [
          { who: "fuchs", t: "We were told to choose a model officer. The others all chose somebody famous. I said that I already knew who mine was." },
          { who: "fuchs", t: "You'll be ‘Officer X’: one man, alone at a window, for a whole night. I'll send you a copy when it's finished, and I'll keep the carbon.",
            nr9: { p: "fuchs", k: "four", t: "1984. Chapter four: one officer, alone, at a window. ‘Officer X.’" } },
          { who: "fuchs", t: "There's one thing I don't understand. You told Leutnant Brauer that nobody else was there. So who is the 00.40 in pencil?", if: F("brauerLie62"), tone: "cut" },
          { who: "fuchs", t: "May I ask you something? When you had finished that report, did you know how good it was?" },
          { who: "nar", t: "He has opened a notebook, and he is waiting with his pencil on the paper." },
        ],
        clock: 14, silent: "pull",
        opts: [
          { t: "Give him his compliment.", say: "It was adequate, Genosse Fuchs. I expect that your thesis will be better. Here is your signature.", end: "signed" },
          { t: "Say it's a bad report.", say: "It's a bad report, Genosse Fuchs. The most important line in it is empty.", go: "bad" },
          { v: "luegen", t: "Refuse: operational reasons.", say: "I can't release it, for operational reasons. Write about another tunnel.", go: "refuse" },
          { t: "Take a page first.", go: "pull" },
        ],
      },
      bad: {
        lines: [
          { who: "nar", t: "Fuchs shuts his notebook. He hasn't written anything in it." },
          { who: "fuchs", t: "You mean field eight, the name. I noticed that it was empty. I took it for discretion, and I was going to praise you for it." },
          { who: "fuchs", t: "I still need the signature, please." },
        ],
        clock: 12, silent: "signed_s",
        opts: [
          { t: "Sign the request.", say: "Then write that it was empty. Here is your signature.", end: "signed" },
          { v: "luegen", t: "Refuse: operational reasons.", say: "No. The box stays here, for operational reasons.", go: "refuse" },
          { t: "Take a page first.", go: "pull" },
        ],
      },
      refuse: {
        lines: [
          { who: "nar", t: "Fuchs collects his three pencils and puts them back in their case, all pointing the same way." },
          { who: "fuchs", t: "Operational reasons. I've read that sentence very often, but nobody has ever said it to me. Good afternoon.", tone: "cut" },
        ], end: "refused",
      },
      pull: {
        lines: [
          { who: "nar", t: "A telephone rings in the next room, and Frau Mehnert goes to answer it. Fuchs politely walks over to the window and turns his back to you." },
          { who: "nar", t: "You open the box at page forty. It is the list of officers who were on duty in the night of 14 September 1962, and your name is on it." },
        ],
        clock: 10, silent: "signed_s",
        opts: [
          { v: "luegen", t: "Pocket the list.", go: "pulled" },
          { t: "Leave it. Sign.", say: "Here you are. I've signed it.", end: "signed" },
        ],
      },
      signed_s: {
        lines: [ { who: "nar", t: "Frau Mehnert is standing beside you again before you have decided. You sign the request, and the box stays as it is." } ],
        end: "signed",
      },
      pulled: {
        lines: [
          { who: "nar", t: "You put the list in your inside pocket, and then you sign the request. Fuchs is still standing with his back to you." },
          { who: "fuchs", t: "At this time of day the window is almost a mirror, Genosse.", tone: "whisper" },
        ], end: "pulled",
      },
    },
  },

  // ── 5 · maart 1987 · jouw kantoor, na zessen · Fuchs in jouw stoel (bestaand `v3`) ──
  // Handeling daarna: Fuchs schaduwen (bestaat). v3 = price / trade / kessler. Kort en eenzaam.
  chair87: {
    cast: { fuchs: { n: "Fuchs", fig: "fig_burger", key: 0xf4f4f0 } },
    ends: {
      price:   { e: { fu: 5 }, fx: S => { (S.tunnel ||= {}).v3 = "price"; }, r: "He leaves the thesis on your desk, with a bookmark at chapter four. For the rest of the evening you work at the side table." },
      trade:   { e: { g: 2, c: -6, fu: -15 }, flag: "tradedSeidel87", fx: S => { (S.tunnel ||= {}).v3 = "trade"; }, r: "By the autumn there is a binder about Herr Seidel, with a number on it. He never finds out who recommended him." },
      kessler: { e: { g: -3, d: 4, fu: 20 }, fx: S => { (S.tunnel ||= {}).v3 = "kessler"; }, r: "Kessler listens, and forgets to pour. ‘He came to me first,’ he says. ‘I told him that you were an average officer. He was quite offended.’" },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "It is after six in the evening. Fuchs is sitting in your office, in your chair, with only the desk lamp on. His thesis is lying in front of him, nicely bound." },
          { who: "fuchs", t: "I'm an Oberleutnant now. I waited to be promoted before I showed you this. Berlin marked it ‘sehr gut’." },
          { who: "fuchs", t: "I learned to write reports from yours, and I hoped you would notice.", if: S => !S.flags?.cutAdj61 },
          { who: "fuchs", t: "I learned to write reports from yours. Forty names, and not one adjective. I hoped you would notice.", if: F("cutAdj61") },
          { who: "fuchs", t: "You are chapter four. The card said that there were fifty-three pages in your box, and I counted fifty-two. I put that in a footnote.",
            if: S => S.tunnel?.v2 === "pulled" },
          { who: "fuchs", t: "You are chapter four. Your report from 1962 is a page shorter than it says in Kessler's register. I put that in a footnote.",
            if: S => S.flags?.report62Kept && S.tunnel?.v2 !== "pulled" },
          { who: "fuchs", t: "You are chapter four. You wrote in 1962 that you were there yourself. Nobody ever does that, so now I wonder what else you know.",
            if: S => !(S.flags?.report62Kept || S.tunnel?.v2 === "pulled") && S.tunnel?.report62 === "true" },
          { who: "fuchs", t: "You are chapter four. In 1962 you wrote ‘information received’. I would love to know who you received it from, and so would Berlin.",
            if: S => !(S.flags?.report62Kept || S.tunnel?.v2 === "pulled") && S.tunnel?.report62 === "edited" },
          { who: "fuchs", t: "You are chapter four. In 1962 you blamed it on ‘agents of the West’. It's beautifully written. The post-mortem says something different.",
            if: S => !(S.flags?.report62Kept || S.tunnel?.v2 === "pulled") && S.tunnel?.report62 === "false" },
          { who: "fuchs", t: "In 1976 Hauptmann Wenzel crossed out a name on a list for you, in red pencil. He does it very neatly. I could still read it.", if: F("wenzelOwed76"), tone: "cut" },
          { who: "fuchs", t: "In footnote twelve I had to use your initials. You did ask me to leave them out. I mention that in footnote thirteen.", if: S => !!S.flags?.repOut84 && !S.flags?.wenzelOwed76 },
          { who: "fuchs", t: "They liked footnote twelve best in Potsdam. It's the only place in the whole thesis where somebody tells the truth.", if: S => !!S.flags?.repTruth84 && !S.flags?.wenzelOwed76 },
          { who: "nar", t: "He moves the thesis a little closer to you, and squares it with the edge of the desk." },
        ],
        clock: 14, silent: "silence",
        opts: [
          { v: "nachfragen", t: "Ask what he wants.", say: "What do you want from me, Fuchs?", go: "price" },
          { t: "Open the thesis.", go: "read" },
          { v: "luegen", t: "Offer him a name.", say: "There's a caretaker in Wörther Straße called Seidel. Write about him, and leave me alone.", go: "trade" },
          { v: "melden", t: "Tell Kessler at once.", say: "You'll have to excuse me. Kessler is still in his office.", end: "kessler" },
        ],
      },
      read: {
        lines: [
          { who: "nar", t: "On the first page it says: ‘To my teacher.’ There is no name under it." },
          { who: "fuchs", t: "I would rather you didn't read that page while I'm in the room.", tone: "whisper" },
        ], go: "price",
      },
      silence: {
        lines: [
          { who: "nar", t: "You leave the thesis where it is. In the end Fuchs turns it round again, so that the title faces him." },
          { who: "fuchs", t: "You might at least have opened it." },
        ],
        clock: 10, silent: "price",
        opts: [
          { v: "nachfragen", t: "Ask what he wants.", say: "What do you want from me?", go: "price" },
          { v: "luegen", t: "Offer him a name.", say: "There's a caretaker called Seidel. Write about him, and leave me alone.", go: "trade" },
          { v: "melden", t: "Tell Kessler at once.", say: "Excuse me. I have to speak to Kessler.", end: "kessler" },
        ],
      },
      price: {
        lines: [
          { who: "fuchs", t: "I want your district. I don't want it now. I want it when Kessler goes, and I would like you to be the one who recommends me." },
          { who: "nar", t: "He gets up at last and pushes your chair in, exactly to the edge of the desk." },
        ],
        end: "price",
      },
      trade: {
        lines: [
          { who: "fuchs", t: "A caretaker. What has he done?" },
          { who: "nar", t: "You say that he talks a lot. Fuchs writes it down, and underlines ‘a lot’ with a ruler." },
          { who: "fuchs", t: "Thank you. Then chapter four can rest for a while." },
        ],
        end: "trade",
      },
    },
  },

  // ── 6 · maart 1987 · Kessler's kantoor, lunch · Kessler roept zijn schuld in ──────────
  // Handeling: de map over zijn zus (HA VI, Grenzübergang) uit de registratuur halen. Optima = proef 2.
  // Het gordijn: als keeper weet hij dat je het zélf dichttrok (23.20); anders zag hij alleen de kier (even verdacht, elke save).
  debt87: {
    cast: { kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 } },
    ends: {
      paid:    { e: { c: -2, d: 8 }, flag: "debtPaid87", bond: { kessler: 2 }, r: "That evening the four pages go into Kessler's stove. He keeps the little door open until the last one has gone, and then he asks you if you have eaten." },
      copy:    { e: { c: -4, d: 10 }, flag: "debtCopy87", bond: { kessler: 1 }, r: "The four pages burn in Kessler's stove. You copied them out by hand first, and the copy is in the lining of your briefcase. He asks you to mind the lining when it rains." },
      refused: { e: { g: 2, c: 2 }, flag: "debtRefused87", bond: { kessler: -2 }, r: "In April the review finds his four pages. There is a slip with them, in green ink: ‘The {R} was asked to help, and declined.’" },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "It is one o'clock, and you are having lunch in Kessler's office. There are two plates of Soljanka from the canteen. He hasn't touched his." },
          { who: "kessler", t: "Eat, it's getting cold. In all these years I've asked you for one small thing, and that was a parcel. Today I have to ask you for a second one.", if: S => !S.flags?.kesslerReported76 },
          { who: "kessler", t: "I promised myself that I would never mention my sister to you again. Eat your soup, please, while I break my word.", if: F("kesslerReported76") },
          { who: "kessler", t: "Gisela comes over from West Berlin twice a year on a day pass. At the crossing they write down her name, the time, and whom she has come to see." },
          { who: "kessler", t: "You're wearing that key on your finger. I gave it to you for Fridays and for emergencies. It isn't Friday.", if: found("cup87", "key") },
          { who: "kessler", t: "I could smell your stove from the corridor this morning. Carbon paper has a smell of its own. I had mine burning as well.", if: S => found("cup87", "report")(S) && !found("cup87", "key")(S) },
          { who: "kessler", t: "In April Fuchs is going to check every file in this district. He's the student that I told you to let write.", if: T("kid3", "reported") },
          { who: "kessler", t: "In April that man Fuchs is going to check every file in this district. It was his own idea, and Berlin liked it.", if: S => S.tunnel?.kid3 !== "reported" },
          { who: "kessler", t: "There is a grey folder about my sister in the registry. It has four pages. I would sleep better if it had none." },
          { who: "nar", t: "He pushes a typed order across the desk: ‘Review of filing, 1986.’ He typed it on his own Optima and signed it in green." },
          { who: "nar", t: "You read it carefully. Every ‘e’ in ‘Review’ sits a hair above the line.", if: keep("kessler"),
            note: { k: "s87optima", txt: "Sample · Kessler's Optima, March 1987: every ‘e’ sits a hair above the line." } },
          { who: "nar", t: "You read it carefully. Every ‘e’ in ‘Review’ sits exactly on the line.", if: nkeep("kessler"),
            note: { k: "s87optima", txt: "Sample · Kessler's Optima, March 1987: every ‘e’ sits on the line." } },
          { who: "kessler", t: "That night in 1962 you drew the curtain yourself, and you left a gap the width of a hand. I've never told anybody how careless that was.", if: keep("kessler"),
            note: { k: "n87curtain", txt: "March 1987: Kessler: ‘You drew the curtain yourself, and left a gap the width of a hand.’" } },
          { who: "kessler", t: "That night in 1962 I stood in the street before I came up. There was a gap in your curtain, the width of a hand. I've never told anybody.", if: nkeep("kessler"),
            note: { k: "n87curtain", txt: "March 1987: Kessler: ‘I stood in the street before I came up. There was a gap in your curtain, the width of a hand.’" } },
          { who: "kessler", t: "In 1962 you told Brauer that I was in flat 3. Berlin questioned me about it twice. I never mentioned it to you.", if: F("brauerKessler62"), tone: "calm" },
          { who: "kessler", t: "You've sat in that chair before, on the day you had my bottom drawer open. I never mentioned that either.", if: S => !!S.flags?.folderSeen && !S.flags?.brauerKessler62 },
          { who: "nar", t: "He moves his spoon from the left side of the plate to the right, and then back again." },
        ],
        clock: 16, silent: "soup",
        opts: [
          { v: "nachfragen", t: "Ask what's in it.", say: "What does it say on those four pages?", go: "pages" },
          { t: "Do it.", say: "Give me the order. I'll get the folder.", go: "registry" },
          { t: "Refuse him.", say: "I can't do it. Fuchs is going to count everything.", go: "refuse" },
        ],
      },
      soup: {
        lines: [
          { who: "kessler", t: "You haven't asked me what it says. You always ask me what it says." },
        ], go: "pages",
      },
      pages: {
        lines: [
          { who: "kessler", t: "They have her address in Spandau, and my name. And there is one line that says: ‘He did not report the contact.’" },
          { who: "kessler", t: "After a line like that there is a hearing. First they turn her back at the crossing, and then they send for me, and then I…", tone: "shake",
            nr9: { p: "kessler", k: "sister", t: "1987. Kessler asked you for one thing: four pages about his sister." } },
          { who: "nar", t: "He doesn't finish the sentence. He folds his napkin in half, and goes on folding it until it is too thick." },
        ],
        clock: 12, silent: "registry",
        opts: [
          { t: "Do it.", say: "I'll do it. I'll get you the folder.", go: "registry" },
          { t: "Refuse him.", say: "No, I can't do that. I'm sorry.", go: "refuse" },
        ],
      },
      registry: {
        lines: [
          { who: "nar", t: "It is after two, and you are alone in the registry. You find the grey folder, with its four pages and the address in Spandau." },
          { who: "nar", t: "Your briefcase is open beside you. On the next desk somebody has left a notebook and a pencil." },
        ],
        clock: 10, silent: "paid_s",
        opts: [
          { t: "Take the folder.", end: "paid" },
          { v: "luegen", t: "Take it, keep copies.", end: "copy" },
        ],
      },
      paid_s: {
        lines: [ { who: "nar", t: "Somebody coughs in the corridor. Before you have thought about it, the folder is in your briefcase." } ],
        end: "paid",
      },
      refuse: {
        lines: [
          { who: "kessler", t: "You said no. That's the right answer. I was the one who taught you to say it.", tone: "calm" },
          { who: "nar", t: "He picks up his spoon and eats the cold soup, all of it, without looking up. You sit there until he has finished." },
        ], end: "refused",
      },
    },
  },

  // ── 7 · januari 1988 · Kollwitzstraße 12 · de capsule (bestaand `v4`) ──────────────
  // Aankomst: Pohls getypte briefje op je deur (Olympia = proef 3). Handeling: eigen flat doorzoeken (bestaat).
  // Het gesprek met Katrin gebeurt in een kamer die luistert: wat je hardop zegt, wordt uitgetypt.
  socket88: {
    cast: { katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff } },
    ends: {
      left: { e: { d: -4, fam: -3 }, fx: S => { (S.tunnel ||= {}).v4 = "left"; }, r: "From now on you only talk about the weather at home. On Sunday Katrin corrects you about the wind, out loud, and then she leaves the room." },
      torn: { e: { d: 10, fu: 10 }, fx: S => { (S.tunnel ||= {}).v4 = "torn"; }, r: "You leave the microphone in an envelope on Fuchs's desk. Next morning the envelope is on your own desk, empty. He has written ‘Thank you’ on it." },
      ask:  { e: { c: 2, d: 4 }, fx: S => { (S.tunnel ||= {}).v4 = "ask"; }, r: "Next morning you ask Kessler who signed for it. ‘Not me,’ he says, a little too fast. Then he telephones Abteilung 26, where somebody owes him a favour." },
    },
    start: "door",
    nodes: {
      door: {
        lines: [
          { who: "nar", t: "Somebody has pinned a note to the door of your flat. It was typed by your neighbour, Herr Pohl." },
          { who: "nar", t: "‘Two (2) men from the Post were in the house from 09.40 to 11.15. They went to the cellar and then to your landing. They did not have a ladder with them.’" },
          { who: "nar", t: "‘P.S. The number 46 tram was nine minutes late today. I have written to the tram company. Pohl.’" },
          { who: "nar", t: "You look at his typing. Every ‘e’ in the note sits a hair above the line.", if: keep("pohl"),
            note: { k: "s88olympia", txt: "Sample · Pohl's Olympia, January 1988: every ‘e’ sits a hair above the line." } },
          { who: "nar", t: "You look at his typing. Every ‘e’ in the note sits exactly on the line.", if: nkeep("pohl"),
            note: { k: "s88olympia", txt: "Sample · Pohl's Olympia, January 1988: every ‘e’ sits on the line." } },
          { who: "nar", t: "You search the flat. Katrin's typewriter stands on the bedroom wardrobe, in its case. Behind the wardrobe is a socket that nobody uses." },
          { who: "nar", t: "Inside the socket you find a microphone the size of a thumbnail." },
          { who: "nar", t: "At five o'clock Katrin comes home. She has one arm out of her coat when she sees your face, and then the open socket." },
          { who: "katrin", t: "The Post was here today. Herr Pohl has told the whole house. The light on the landing went out while they were at it." },
          { who: "katrin", t: "So that thing in our bedroom is either yours, or it's theirs." },
          { who: "nar", t: "You both know that somewhere across town a typist is putting a new sheet of paper into her machine.", tone: "cut",
            nr9: { p: "you", k: "socket", t: "1988. A capsule behind the wardrobe. Your kitchen is someone else's work now." } },
        ],
        clock: 14, silent: "weather",
        opts: [
          { v: "schweigen", t: "Point at the socket.", go: "weather" },
          { t: "Pull it out.", say: "It isn't mine. It's theirs.", flag: "saidTheirs88", go: "torn" },
          { v: "notieren", t: "Write her a note.", go: "paper" },
          { v: "luegen", t: "Say it's yours.", say: "It's ours. It's only a routine test.", bond: { katrin: -1 }, flag: "saidRoutine88", go: "routine" },
        ],
      },
      weather: {
        lines: [
          { who: "nar", t: "You put a finger to your lips and point at the socket. Katrin stands there with her coat hanging from one arm." },
          ...WEATHER,
        ], end: "left",
      },
      routine: {
        lines: [
          { who: "katrin", t: "So it's routine to have a microphone in our bedroom. Then I had better get used to it." },
          ...WEATHER,
        ], end: "left",
      },
      torn: {
        lines: [
          { who: "nar", t: "You pull the microphone out of the wall. A little plaster comes with it, and a wire as thin as a hair." },
          { who: "katrin", t: "Now they know that you found it. And by tomorrow they'll know that I've seen it too." },
          { who: "nar", t: "She fetches the dustpan and sweeps up the plaster." },
        ],
        clock: 10, silent: "drawer",
        opts: [
          { t: "Hand it to Fuchs.", end: "torn" },
          { t: "Keep it in a drawer.", go: "drawer" },
        ],
      },
      drawer: {
        lines: [ { who: "nar", t: "You put the microphone in the kitchen drawer, next to the string and the bottle opener. That evening you both talk quietly." } ],
        end: "left",
      },
      paper: {
        lines: [
          { who: "nar", t: "You take a pencil and write on the back of Herr Pohl's note: ‘It's theirs. I'll find out who signed for it.’" },
          { who: "nar", t: "She reads it. Then she writes something underneath in her neat handwriting and gives the note back to you." },
          { who: "katrin", t: "‘Is there a form for that?’", tone: "whisper",
            note: { k: "n88form", txt: "January 1988: on the back of Pohl's note, Katrin: ‘Is there a form for that?’" } },
          { who: "nar", t: "She holds the paper over the gas ring until it is gone, and runs water over the ashes for the sake of the noise." },
        ], end: "ask",
      },
    },
  },

  // ═══════════════════════ DEEL 2 · momenten 8–14 (1988–89) ═══════════════════════
  // Gok van de speler (strook Side by side in „Nr. 9“): S.own.guess = katrin | kessler | pohl | gerd.
  // De strook heeft vier tegels; de vierde is „None of these machines“ en staat voor Gerd.

  // ── 8 · januari 1988 · trappenhuis en meterkast, Kollwitzstraße 12 · Gerd ─────────
  // Handeling: meekijken in de meterkast (3D). Pohl schreef een Eingabe over het licht; Gerd kreeg de derde doorslag.
  // Bevestiging (keeper gerd): hij noemt het stopcontact voordat jij zegt welk. Elke weg loopt langs ELEVEN.
  fuse88: {
    cast: { gerd: { n: "Gerd", fig: "fig_arbeider", key: 0xffe0a0 } },
    ends: {
      fix:   { e: { fam: 1 }, r: "Gerd folds up his ladder and leaves the timer as it is. Late that evening you go out on the landing in your socks and press the switch." },
      phone: { e: { d: 4 }, flag: "gerdPhone88", r: "Before he goes, Gerd wipes your telephone with his sleeve, all the way round, as if he had never touched it." },
      ask:   { e: { d: 2 }, flag: "gerdTold88", bond: { gerd: 1 }, r: "Liebig, Abteilung 26, lunch at one o'clock. You wait until his van has gone before you write it down." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "The landing outside your flat has been dark since Tuesday. Gerd, the electrician, is standing on a stepladder with a torch under his arm." },
          { who: "gerd", t: "Herr Pohl wrote three pages to the housing office about this light. They gave me the third copy of it." },
          { who: "gerd", t: "You've written ‘two men from the Post’ on my slip. Now it's on paper, with two copies. That was either very careless or very kind.", if: filled("light88", "Access to the cupboard last week") },
          { who: "gerd", t: "You haven't written down who was at the cupboard. Herr Pohl has. He gave me the number in brackets as well.", if: botched("light88", "Access to the cupboard last week") },
          { who: "nar", t: "He climbs down and opens the cupboard with the electricity meter. There are seven fuses in it, and one of them is new." },
          { who: "gerd", t: "Somebody has been working in here. It has a new fuse all to itself, so something in your flat is meant to stay switched on." },
          { who: "gerd", t: "The box that I put in here in 1976 is still nice and tidy. Theirs isn't.", if: S => !!S.flags?.gerdWired76 && !any(S, "gerdHeld", "gerdPassed", "gerdOwes") },
          { who: "gerd", t: "When they let me go in 1962, somebody told me that you had put in a word for me. I've never charged this house for a fuse since.", if: S => !!S.flags?.gerdHeld },
          { who: "gerd", t: "In 1962 you studied a fuse box very carefully while I walked past behind you. I've thought about that whenever I open one.", if: S => !!S.flags?.gerdPassed },
          { who: "gerd", t: "You signed a form for me in 1962, and I still owe you something for that. I haven't forgotten it.", if: S => !!S.flags?.gerdOwes && !any(S, "gerdHeld", "gerdPassed") },
        ],
        clock: 14, silent: "torch",
        opts: [
          { v: "nachfragen", t: "Ask about the Post.", say: "The Post was in my cellar this week. Who really sends those men?", go: "post" },
          { t: "Tell him.", say: "Somebody has put a microphone in my flat, Gerd.", go: "socket" },
          { v: "schweigen", t: "Hold the torch.", go: "torch" },
        ],
      },
      torch: {
        lines: [
          { who: "nar", t: "You hold the torch for him while he works. He unscrews the new fuse, blows on it, and screws it back in." },
          { who: "gerd", t: "Your hand is shaking. Please hold the light where I'm working." },
        ], go: "fix",
      },
      socket: {
        lines: [
          { who: "gerd", t: "It's behind the wardrobe in the bedroom, isn't it? In the socket that nobody uses.", if: keep("gerd"),
            note: { k: "n88gerd", txt: "January 1988: Gerd named the socket behind the wardrobe before you told him which." } },
          { who: "gerd", t: "Let me guess, they put it in the kitchen. They always think that people talk in the kitchen.", if: nkeep("gerd") },
          { who: "nar", t: "You tell him that it was in the bedroom.", if: nkeep("gerd") },
          { who: "gerd", t: "Then it was somebody who knows where you two talk. Nobody asked me to put that one in, in case you're wondering." },
        ],
        clock: 14, silent: "fix",
        opts: [
          { v: "nachfragen", t: "Ask who reads it.", say: "Who listens to it, Gerd? Who types it all up?", go: "post" },
          { t: "Check my telephone.", say: "Please have a look at my telephone as well.", go: "phone" },
          { t: "Let him fix it.", go: "fix" },
        ],
      },
      phone: {
        lines: [
          { who: "nar", t: "He unscrews the mouthpiece of your telephone and listens for a long time, with his eyes shut." },
          { who: "gerd", t: "They don't do it in the house. They do it at the exchange, and I can't fix that with a screwdriver." },
          ...ELEVEN,
        ], end: "phone",
      },
      post: {
        lines: [
          { who: "gerd", t: "It's the Post that sends them, on paper. But somebody else listens to it and types it up, in an office across town." },
          { who: "gerd", t: "I put in what they ask me to put in. I've always said that I never ask what it's for." },
          { who: "nar", t: "He looks up the stairs and then down. Nobody is there." },
        ],
        clock: 10, silent: "fix",
        opts: [
          { v: "nachfragen", t: "Ask her name.", say: "Tell me who types it, Gerd.", go: "name" },
          { t: "Let him fix it.", go: "fix" },
        ],
      },
      name: {
        lines: [
          { who: "gerd", t: "Her name is Liebig. She works for Abteilung 26, and she goes to lunch at one." },
          { who: "nar", t: "He turns back to the fuses before you can ask him how he knows that." },
          ...ELEVEN,
        ], end: "ask",
      },
      fix: { lines: [ ...ELEVEN ], end: "fix" },
    },
  },

  // ── 9 · juli 1988 · Abteilung 26, Bezirksverwaltung · Frau Liebig (MIDDEN, bestaand `v5`) ──
  // Handeling: de map bladeren (tapes `own`, bestaat). v5 = back / page / plant.
  // IM „Fenster“: de derde doorslag van 16.9.62 als motivering op het opdrachtblad. Zelfde tekst in elke save;
  // de „e“ is scheef bij katrin/kessler/pohl en schoon bij gerd; bij gerd ook ‘Reported orally’ onderaan.
  // Kanteling (elke save): de laatste regel is 00.40, en Fuchs' potlood in de marge. Liebig is om 13.45 terug.
  liebig88: {
    cast: { liebig: { n: "Frau Liebig", fig: "fig_burgeres", key: 0xf0d8e8 } },
    ends: {
      back:  { e: {}, fx: S => { (S.tunnel ||= {}).v5 = "back"; }, r: "At a quarter to two Frau Liebig comes in, looks along the shelf, and pushes your binder in by the width of a finger." },
      late:  { e: { fu: 5 }, fx: S => { (S.tunnel ||= {}).v5 = "back"; }, r: "Frau Liebig takes the binder out of your hands and puts it back on the shelf. When you are out in the corridor, you hear her start to type." },
      page:  { e: { c: 2, d: 8 }, fx: S => { (S.tunnel ||= {}).v5 = "page"; }, r: "The order sheet is in your inside pocket, with the carbon still stapled to it. Frau Liebig counts the pages at a quarter to two, and reports nothing." },
      plant: { e: { g: 2, c: -4, d: 4, fu: -10 }, fx: S => { (S.tunnel ||= {}).v5 = "plant"; }, r: "The binder goes back on the shelf with one page more than it had. On the stairs you meet Frau Liebig, who hopes that you have found everything." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "This morning there was a slip of paper in your pigeonhole, without a name on it: ‘Go to Abteilung 26 at one o'clock and ask for Liebig.’",
            if: S => S.tunnel?.v4 !== "ask" && !S.flags?.gerdTold88 },
          { who: "nar", t: "This is Abteilung 26, where they listen to the microphones. It is ten to one, and Frau Liebig takes off her headphones." },
          { who: "liebig", t: "Major Kessler telephoned and told me about you. I go to lunch at one o'clock, and I'm never late back.", if: T("v4", "ask") },
          { who: "liebig", t: "You aren't on my list for today, Genosse. And I go to lunch at one o'clock.", if: S => S.tunnel?.v4 !== "ask" },
          { who: "liebig", t: "I've typed a hundred and two pages about your flat, and I did every one of them myself. You say very little at home." },
          { who: "liebig", t: "‘It's ours. It's only a routine test.’ That's what you told your wife. It's on page forty-one, and the Oberleutnant had me underline it.", if: F("saidRoutine88") },
          { who: "liebig", t: "‘It's theirs.’ That's what you told your wife, on page forty-one. After that nobody in your flat said anything for three days.", if: F("saidTheirs88") },
          { who: "liebig", t: "Your wife talks to us about the weather, and she gives us the times as well. I put up an umbrella once because of her.", if: S => S.tunnel?.v4 === "left" && !any(S, "saidRoutine88", "saidTheirs88") },
          { who: "liebig", t: "In January somebody unscrewed your telephone and listened to it for a long time. I listened to him listening.", if: S => !!S.flags?.gerdPhone88 && S.tunnel?.v4 !== "left" && !any(S, "saidRoutine88", "saidTheirs88") },
          { who: "liebig", t: "We also have a caretaker called Seidel, from Wörther Straße, in binder nine. His wife left him in May. I hear that you recommended him to us.", if: F("tradedSeidel87"), tone: "cut" },
          { who: "nar", t: "The card on her door says ‘Lunch from 13.00 to 13.45’. She goes out, and she doesn't lock the door behind her." },
        ],
        clock: 12, silent: "binder",
        opts: [
          { t: "Open the binder.", go: "binder" },
          { v: "nachfragen", t: "Ask who ordered it.", say: "Who signed the order for my bedroom, Frau Liebig?", go: "who" },
        ],
      },
      who: {
        lines: [
          { who: "liebig", t: "I only type, Genosse. I never read the front page, because it makes me type badly." },
          { who: "nar", t: "She turns the binder with your address on it so that the front page faces you, puts on her coat and goes to lunch.", tone: "cut" },
        ], go: "binder",
      },
      binder: {
        lines: [
          { who: "nar", t: "On the front page it says OPK „Assel“, which means that you are being watched. Oberleutnant Fuchs opened this file on you in December 1987." },
          { who: "nar", t: "Major Kessler approved it. After his initials he has put a question mark, in green ink.",
            nr9: { p: "fuchs", k: "assel", t: "1987. OPK „Assel“, opened by Fuchs. Kessler approved it, with a question mark." } },
          { who: "nar", t: "As his reason Fuchs mentions a report by an informer called „Fenster“, dated 16 September 1962. A carbon copy of it is stapled to the page." },
          { who: "nar", t: "The paper is thin, and it has gone brown at the edges. It is the third carbon.", tone: "cut" },
        ], go: "carbon",
      },
      carbon: {
        lines: [
          { who: "nar", t: "You read: ‘At 23.10 a woman brought him a flask. At 23.20 the subject drew the curtain by hand. The photographs will follow.’" },
          { who: "nar", t: "‘At 23.50 there was a man with a stopwatch in the street. At 00.20 the stair light at number nine was on for eleven (11) seconds.’" },
          { who: "nar", t: "‘At 00.40 a man came to him who had his own key.’",
            nr9: { p: "fifth", k: "fenster", t: "1962. GI „Fenster“: four visitors, one window, the curtain at 23.20. Nothing after 00.40. Pictures to follow." } },
          { who: "nar", t: "The last line is 00.40. The shots came after that, and there isn't a word about them.", tone: "cut" },
          { who: "nar", t: "You look at the typing. Every ‘e’ in the name ‘Fenster’ sits a hair above the line.", if: nkeep("gerd"),
            note: { k: "s62fenster", txt: "The carbon · GI „Fenster“, 16.9.62: every ‘e’ in ‘Fenster’ sits a hair above the line." } },
          { who: "nar", t: "You look at the typing. Every ‘e’ in ‘Fenster’ sits exactly on the line. At the bottom it says: ‘The source made this report orally.’", if: keep("gerd"),
            note: { k: "s62fenster", txt: "The carbon · GI „Fenster“, 16.9.62: every ‘e’ in ‘Fenster’ sits on the line. At the foot: ‘Source reported orally. Recorded: Ltn. [illegible].’" } },
          { who: "nar", t: "In the margin Fuchs has made a note for you, in pencil. He must have known that you would come and look." },
          { who: "nar", t: "‘Four visitors, and you know all four. Unless there was a fifth person, one of them has described himself as a stranger.’",
            note: { k: "n88four", txt: "July 1988: Fuchs, in pencil, beside the carbon: ‘Four visitors, and you know all four. Unless there was a fifth person, one of them has described himself as a stranger.’" } },
          { who: "nar", t: "It is twenty to two. At the end of the corridor you can hear Frau Liebig's heels." },
        ],
        clock: 14, silent: "late",
        opts: [
          { t: "Put it back.", go: "back" },
          { v: "notieren", t: "Take the order sheet.", end: "page" },
          { v: "luegen", t: "Type a transcript.", go: "plant" },
        ],
      },
      plant: {
        lines: [
          { who: "nar", t: "You sit down at her machine and type a telephone call that never happened. In it Fuchs takes an envelope of West marks in an Interhotel." },
          { who: "nar", t: "It becomes page one hundred and three. You strike the keys harder than she does, and anybody who feels the back of the paper will know it." },
        ],
        end: "plant",
      },
      back: {
        lines: [ { who: "nar", t: "You put the binder back on the shelf, exactly as it was. The carbon copy stays in it." } ],
        end: "back",
      },
      late: {
        lines: [
          { who: "nar", t: "You hear her heels, and then you hear the door. You are still standing there with the binder open in your hands." },
          { who: "liebig", t: "It is a quarter to two, Genosse.", tone: "cut" },
        ], end: "late",
      },
    },
  },

  // ── 10 · juli 1988 · Fuchs gebruikt Kessler's zus · een bank aan het Weißer See ─────
  // Gevolg: kesslerBetrayed88 / kesslerShielded88 / kesslerWarned88 / fuchsDirt (alleen met v5 page of plant).
  // Fuchs weet de helft, en biedt iets echts: Jens uit het dossier.
  sister88: {
    cast: { fuchs: { n: "Fuchs", fig: "fig_burger", key: 0xf4f4f0 } },
    ends: {
      sign:   { e: { g: 6, c: -10, fu: -20 }, flag: "kesslerBetrayed88", bond: { kessler: -3 }, r: "In September Kessler is relieved of his duties. He keeps his office, but his door stays shut. Nobody tells you whether your file was ever closed." },
      refuse: { e: { c: 6, fu: 20 }, flag: "kesslerShielded88", r: "Fuchs folds the empty sheet in four. On Monday he asks Jens's school for the boy's file, and for chapter five he takes a new ribbon." },
      lapse:  { e: { c: 2, fu: 15 }, flag: "kesslerShielded88", r: "You don't sign, and you don't warn Kessler either. On Monday there is a sheet of paper in Fuchs's typewriter with the heading ‘Chapter five’." },
      warn:   { e: { d: 8, fu: 10 }, flag: "kesslerWarned88", bond: { kessler: 2 }, r: "Kessler listens to the end. ‘Thank you for ringing about the Skat,’ he says, and hangs up. In August his sister stops coming over." },
      dirt:   { e: { c: -2, d: 4, fu: -30 }, flag: "fuchsDirt", r: "Fuchs reads it twice, the way Kessler reads things. Then he tears his own sheet in half and gives you one of the halves as a receipt." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "It is Sunday. Fuchs has asked you to meet him on a bench at the lake, the Weißer See. He is feeding a duck from a bread roll that he has cut into cubes." },
          { who: "fuchs", t: "I'd like to talk about Kessler's sister. Her name is Gisela, she lives in Spandau, and she comes over twice a year to see him." },
          { who: "fuchs", t: "The duty clerk tells me that you looked at her slips today. Four visits, and the officer has never reported one. So you and I agree about the facts.", if: filled("gisela88") },
          { who: "fuchs", t: "The duty clerk tells me that you looked at her slips today, and that you put one of them back in the wrong place. I've put it right.", if: botched("gisela88") },
          { who: "fuchs", t: "Last year her folder disappeared from the registry. But the border crossing keeps copies of everything. Did nobody ever tell you that?", if: F("debtPaid87") },
          { who: "fuchs", t: "There was a slip in her folder with your name on it. Kessler asked you for help, and you declined. I was so relieved when I read that.", if: F("debtRefused87") },
          { who: "fuchs", t: "Last year four pages about her disappeared. But the border crossing keeps copies, and I suspect that you keep them too.", if: F("debtCopy87") },
          { who: "fuchs", t: "And in 1976 somebody brought her a parcel from Kessler. I haven't found out who that was.", if: S => !!S.flags?.kesslerParcel && !any(S, "debtPaid87", "debtRefused87", "debtCopy87") },
          { who: "fuchs", t: "In January she had a cold at counter four. I've read four hundred of those sheets, and nobody else has ever had a cold.", if: F("gisCold88") },
          { who: "fuchs", t: "In January your copy of the sheet had six lines. The crossing's copy has seven. I should like to have been told what the seventh was.", if: F("gisStruck88") },
          { who: "fuchs", t: "In January you left a line about her in the report. ‘Visitor wept.’ I've read it several times, and I don't know where to file it.", if: S => any(S, "gisKept88", "gisTold88") },
          { who: "fuchs", t: "You were kind enough to share your informers with me last year. They've told me such a lot, and not only about the district.", if: S => !!S.flags?.fuchsAlly && !any(S, "gisCold88", "gisStruck88", "gisKept88", "gisTold88") },
          { who: "fuchs", t: "So I know that he never reported her. What I don't know is since when you've known it. I've only got half, and you have the other half." },
          { who: "fuchs", t: "I've typed two sentences for you: ‘Major Kessler did not report this contact. I was aware of it.’" },
          { who: "fuchs", t: "If you sign that, I'll close your file. Your son is in it now, and he's twelve.", tone: "calm" },
          { who: "nar", t: "He gives the last cube to the duck and brushes his hands clean over the water." },
        ],
        clock: 16, silent: "duck",
        opts: [
          { v: "melden", t: "Sign it.", go: "sign" },
          { t: "Refuse him.", say: "You'll have to find somebody else for your two sentences.", go: "refuse" },
          { v: "drohen", t: "Show the order sheet.", say: "I have your own order here, Fuchs, with an old carbon copy stapled to it.",
            if: T("v5", "page"), end: "dirt" },
          { v: "drohen", t: "Mention the Interhotel.", say: "Have you read page one hundred and three, Fuchs? It's about you and an Interhotel.",
            if: T("v5", "plant"), end: "dirt" },
          { v: "luegen", t: "Ask for time.", say: "Give me a week to think about it.", go: "week" },
        ],
      },
      duck: {
        lines: [
          { who: "fuchs", t: "You're thinking about your son. I would, too. He draws rather well, I've seen the drawing." },
        ], go: "week",
      },
      sign: {
        lines: [
          { who: "nar", t: "He already has a pen ready for you. You sign, and he blows on the ink until it is dry." },
          { who: "fuchs", t: "Thank you. I'll take your son out tonight. I'll do it myself, and nobody will see that he was ever in there.", tone: "whisper",
            nr9: { p: "kessler", k: "sister", t: "1988. Gisela Kessler. Two sentences, and your signature under them." } },
        ], end: "sign",
      },
      refuse: {
        lines: [
          { who: "fuchs", t: "Then the file stays open, and I shall have to write a chapter five. I did so want to stop at four." },
          { who: "fuchs", t: "He would have signed one about you, you know. He taught us both how to do it.", tone: "cut" },
        ], end: "refuse",
      },
      week: {
        lines: [
          { who: "fuchs", t: "Of course you can have a week. You'll find me at my desk. I'm always at my desk." },
          { who: "nar", t: "On the way home there is a phone box at every other tram stop. You have a week to warn Kessler, or to sign." },
        ],
        clock: 12, silent: "lapse",
        opts: [
          { t: "Warn Kessler tonight.", end: "warn" },
          { v: "melden", t: "Sign on Monday.", go: "sign" },
        ],
      },
      lapse: {
        lines: [ { who: "nar", t: "The week goes by. Every phone box that you pass is out of order, or you tell yourself that it is." } ],
        end: "lapse",
      },
    },
  },

  // ── 11 · mei 1989 · stembureau 112, gymzaal van de EOS · Fuchs en Pohl (bestaand `v6`) ──
  // Pohl zit in het stembureau. Handeling: de stapels tellen (listen `count`, bestaat). v6 = signed / true / dirt.
  // De prijs van zevenennegentig valt op Pohl; hij houdt voor één keer niets bij.
  tally89: {
    cast: {
      fuchs: { n: "Fuchs", fig: "fig_burger", key: 0xf4f4f0 },
      pohl: { n: "Herr Pohl", fig: "fig_burger", key: 0xd9cfa8 },
    },
    ends: {
      signed:  { e: { g: 6, c: -10, fu: -20 }, fx: S => { (S.tunnel ||= {}).v6 = "signed"; }, r: "Next morning the radio says that 98.85 per cent voted yes. Your box goes back to the archive. Herr Pohl is standing at his window when you leave for work." },
      present: { e: { g: 3, c: -6, fu: -10 }, fx: S => { (S.tunnel ||= {}).v6 = "signed"; }, r: "Fuchs has written ‘present’ after your name, and he gives you your pen back. Next morning the radio says that 98.85 per cent voted yes." },
      true:    { e: { g: -6, c: 8, d: 12, fu: 25 }, fx: S => { (S.tunnel ||= {}).v6 = "true"; }, r: "Fuchs folds up the form without a word. In June a letter comes: your box is to go to Hauptabteilung IX, where they investigate people." },
      dirt:    { e: { c: -2, d: 4, fu: -30 }, fx: S => { (S.tunnel ||= {}).v6 = "dirt"; }, r: "Fuchs reads it twice. Then he signs the election form himself. Neither of you ever mentions the box again." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "It is 7 May 1989, election day. In the gym of a school they have just closed the polling station. The ballot slips are lying in piles on the gym equipment." },
          { who: "nar", t: "People from the church are standing along the wall and watching the count. Some of them have notebooks with them." },
          { who: "pohl", t: "I counted ninety-seven votes against. I counted them twice, because my tram was late and I had the time." },
          { who: "pohl", t: "The people from the church counted as well, and they have the same number. That has never happened in this district before." },
          { who: "nar", t: "Fuchs is waiting for you at the door with a form. It has tomorrow's date on it, and the result has already been typed in. It isn't ninety-seven." },
          { who: "fuchs", t: "If you sign this result, I'll send box 1977/0412 back to the archive, and nobody will ever open it again. You have my word." },
        ],
        clock: 16, silent: "present",
        opts: [
          { v: "melden", t: "Sign the form.", end: "signed" },
          { t: "Write in ninety-seven.", say: "It was ninety-seven. Herr Pohl counted them twice.", go: "true" },
          { v: "drohen", t: "Show him your file.", say: "You should read this file about yourself first. Then we can talk about the result.",
            if: S => ["page", "plant"].includes(S.tunnel?.v5), end: "dirt" },
          { v: "nachfragen", t: "Ask Pohl about 1962.", say: "Herr Pohl, what did you do with your stopwatch in September 1962?", go: "pohl62" },
        ],
      },
      pohl62: {
        lines: [
          { who: "pohl", t: "I timed the patrol at the border. It took them twenty-two minutes to come round. I told that to anybody who asked me." },
          { who: "pohl", t: "In 1961 you told me on the stairs that you had never seen that young man with the rucksack. I wrote down ‘visitor, unknown’. Later I added your brother's name, in red.", if: S => !!S.flags?.pohlLie61 },
          { who: "pohl", t: "You told me the truth on the stairs in 1961: ‘brother, going home, 00.07’. It is the only note from that year in which I never had to correct anything.", if: S => !!S.flags?.pohlSaw61 },
          { who: "pohl", t: "Several people did ask me. You are the only one who has waited twenty-seven years.", tone: "calm",
            note: { k: "n89pohl", txt: "May 1989: Pohl gave his patrol times from 1962 ‘to whoever asked. Several people asked.’" } },
          { who: "fuchs", t: "Herr Pohl is a credit to this polling station. He sits next to the booth, and he has been here since seven o'clock this morning." },
          { who: "nar", t: "Herr Pohl squares his pile of ballot slips, although it is square already." },
        ],
        clock: 12, silent: "present",
        opts: [
          { v: "melden", t: "Sign the form.", end: "signed" },
          { t: "Write in ninety-seven.", say: "It was ninety-seven, Fuchs.", go: "true" },
        ],
      },
      present: {
        lines: [ { who: "nar", t: "You don't move. So Fuchs takes the pen out of your breast pocket and signs the form for you. Herr Pohl turns his face to the wall bars." } ],
        end: "present",
      },
      true: {
        lines: [
          { who: "nar", t: "You take out your pen. Fuchs doesn't stop you. He comes and stands beside you, and speaks quietly, because of the people along the wall." },
          { who: "fuchs", t: "If you write ninety-seven, Berlin will want ninety-seven names. Herr Pohl saw who used the booth.", tone: "whisper" },
          { who: "nar", t: "On the table in front of Herr Pohl lies a sharpened pencil, and under his hand there is a sheet of paper." },
        ],
        clock: 13, silent: "present",
        opts: [
          { t: "Write it all the same.", go: "write" },
          { v: "melden", t: "Sign his number.", end: "signed" },
        ],
      },
      write: {
        lines: [
          { who: "nar", t: "You cross out the typed number. Next to it you write ‘97’, in large figures, so that everybody can read it." },
          { who: "fuchs", t: "Then I must ask you, Herr Pohl. Who went into the booth today?" },
          { who: "nar", t: "Herr Pohl folds his sheet of paper until it fits into his railwayman's watch pocket. It takes him quite a long time." },
          { who: "pohl", t: "I'm sorry, Oberleutnant. I was counting. I didn't look up once.", tone: "calm" },
        ], end: "true",
      },
    },
  },

  // ── 12 · 7 oktober 1989 · Schönhauser Allee en Gethsemanekirche (3D, CLIMAX 1) ──────
  // Aankomst: thuis, Katrin; Jens (13) is weg. Handeling: zoeken in de menigte (3D). Gevolg jens89 = found / stood / taken.
  // Echte slachtoffers alleen als achtergrond, zonder grap. Thomas is er bij thomasKept84/thomasWait84; het kind (niet peterW) op de trappen.
  // Omslagpunt van Akte III: Jens kijkt met jouw blik. Ronny (uit zijn klas) staat ernaast; de kaart geldt voor twee.
  candles89: {
    cast: {
      katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff },
      jens: { n: "Jens", fig: "fig_burger", kid: true, key: 0xc8e6c9 },
      thomas: { n: "Thomas", fig: "fig_burger", key: 0xffc98a },
    },
    ends: {
      found: { e: { fam: 4, c: -2 }, fx: S => { (S.tunnel ||= {}).jens89 = "found"; }, r: "Ronny comes home on Monday afternoon. Jens goes round to his door to ask how he is, and he is back within a minute." },
      stood: { e: { c: 8, d: 12, fu: 15 }, flag: "stood89", fx: S => { (S.tunnel ||= {}).jens89 = "stood"; }, r: "You stand beside your son until the lorries have gone. Across the street, under a lamp, a man in a good coat writes something down." },
      taken: { e: { g: 2, fam: -6 }, fx: S => { (S.tunnel ||= {}).jens89 = "taken"; }, r: "At seven in the morning you make one telephone call and give your name, and Jens is out before the others. He doesn't ask you who rang." },
    },
    start: "home",
    nodes: {
      home: {
        lines: [
          { who: "nar", t: "It is 7 October 1989, and the Republic is forty years old today. There are flags on every balcony. Your son Jens isn't in his room." },
          { who: "katrin", t: "He went out at six with Ronny from his class, to look at the demonstration. He has taken the lamp from his bicycle with him." },
          { who: "katrin", t: "His whole class knows where you work. They've known it ever since that drawing.", if: F("essayTruth") },
          { who: "katrin", t: "At school he still says that your job is to study traffic. He stopped saying it to me last winter.", if: F("essayCover") },
          { who: "katrin", t: "When he was little, I wrote to his teacher that you keep us safe. He's gone out there to see if that's true.", if: F("essayKatrin") },
          { who: "nar", t: "She is holding his scarf. She must have run down the stairs after him with it." },
          { who: "katrin", t: "Please bring him back. If you do, I'll never ask you again what you do all day.", tone: "cut" },
        ], go: "street",
      },
      street: {
        lines: [
          { who: "nar", t: "You are in front of the Gethsemanekirche, by Schönhauser Allee. People have put candles along the church railings. The police are waiting at the corner in helmets." },
          { who: "nar", t: "There are men in the crowd who all wear the same kind of anorak. They pretend that they don't know each other. You know every one of them." },
          { who: "nar", t: "Over by the lorries you see people from the list that you stamped this afternoon: {L}.", if: S => ((S.tunnel?.list89?.took) || []).some(x => x !== "Jens"),
            nr9: { p: "you", k: "list89b", t: "1989. 7 October. At the church, the names from your cards, in person." } },
          { who: "nar", t: "On that list Fuchs had written ‘with candle’ next to Jens's name.", if: S => S.tunnel?.list89?.jens === "watch" },
          ECHO.churchJail(), ECHO.churchFright(), ECHO.churchSaved(),
          { who: "nar", t: "{N} is standing on the church steps, with a candle in a jam jar. {N} sees you and doesn't say anything.",
            if: S => kidOf(S) !== "peterW",
            nr9: { p: "child", k: "candles", t: "1989. {N} on the steps of the Gethsemanekirche, with a candle. Saw you." } },
          { who: "nar", t: "Then {N} lifts the jam jar an inch, as a greeting.", if: S => kidOf(S) !== "peterW" && S.tunnel?.kid3 === "told" },
          { who: "nar", t: "By the railings stands your brother Thomas. He has a candle in one hand, and with the other he is holding Jens by the collar.",
            if: S => S.flags?.thomasKept84 || S.flags?.thomasWait84 },
          { who: "thomas", t: "I think this one is yours. He stands exactly the way you do, in a place where he can see everything.",
            if: S => S.flags?.thomasKept84 || S.flags?.thomasWait84 },
          { who: "nar", t: "As soon as you are close enough, Thomas lets go of the boy. He doesn't look at you.", if: F("thomasKept84") },
          { who: "nar", t: "By the railings you find Jens. He is holding his bicycle lamp, and he has switched it off.",
            if: S => !(S.flags?.thomasKept84 || S.flags?.thomasWait84) },
          { who: "nar", t: "Beside him stands Ronny from his class, who has come to your flat to do his homework since he was seven." },
          { who: "nar", t: "Jens looks at your hands first, then at the pockets of your coat, and only then at your face." },
          { who: "jens", t: "Vati, are you here because you're working?" },
          { who: "nar", t: "At the corner the lorries are driving up backwards. You know what they are for.", tone: "shake" },
        ],
        clock: 12, silent: "taken_s",
        opts: [
          { t: "Pull him out.", say: "We're going home now. Walk next to me and don't stop.", go: "found" },
          { t: "Stand with him.", say: "Give me one of those candles.", go: "stood" },
          { v: "schweigen", t: "Step into the doorway.", go: "taken" },
        ],
      },
      found: {
        lines: [
          { who: "nar", t: "A policeman stops you at the corner. You take out your card. ‘Two,’ you say, and he steps aside at once." },
          { who: "nar", t: "Behind you the policeman puts his arm out again, in front of Ronny. You hold on to Jens's sleeve until you have turned the corner." },
          { who: "jens", t: "Ronny was standing next to me. You only showed the card for two.", tone: "whisper" },
          { who: "nar", t: "You say that it isn't far now. He walks the rest of the way half a step in front of you." },
        ], end: "found",
      },
      stood: {
        lines: [
          { who: "nar", t: "Somebody gives you a candle. The hot wax runs down over your fingers." },
          { who: "jens", t: "Your hand is shaking, Vati." },
          { who: "nar", t: "He puts his own hand round the flame, to keep the wind off it. Ronny moves up to make room for you.", tone: "shake" },
          { who: "nar", t: "At the corner one of the men in anoraks has recognised you. He doesn't know what to do with his face." },
        ], end: "stood",
      },
      taken: {
        lines: [
          { who: "nar", t: "You step back into a dark doorway. It is dry in there and out of the wind, and nobody can see who you are. For a moment you feel safe." },
          { who: "nar", t: "From here you can see everything. You see them take Ronny by the arm, and then your son." },
          { who: "nar", t: "Jens doesn't call out. He is looking straight at you.", tone: "cut",
            nr9: { p: "you", k: "candles", t: "1989. 7 October. A doorway on Schönhauser Allee. You watched them take Jens." } },
        ], end: "taken",
      },
      taken_s: {
        lines: [
          { who: "nar", t: "You don't move, and you don't answer him. They take Ronny first, and then they put your son on the lorry." },
          { who: "nar", t: "He looks for you over the tailboard. It doesn't take him long to find you in the doorway." },
        ], end: "taken",
      },
    },
  },

  // ── 13 · zaterdag 4 november 1989 · Kessler's kantoor en de shredderkamer (bestaand `v7`) ──
  // Handeling: Kessler's bureau doorzoeken (bestaat), de doos dragen. Fuchs aan de shredder, alfabetisch. v7 = shred/home/kid/archive.
  // Kesslers boterham (lunch61 → report62 → tears88 → hier). Veld acht: Fuchs is de enige die alles las.
  shred89: {
    cast: { fuchs: { n: "Fuchs", fig: "fig_burger", key: 0xf4f4f0 } },
    ends: {
      shred:   { e: { c: -4, d: -10 }, fx: S => { (S.tunnel ||= {}).folder89 = "shred"; }, r: "Fuchs enters it on his list, in triplicate: ‘One (1) box, 1962.’ There is a column for remarks. He leaves it empty." },
      fuchs:   { e: { c: -2, d: -10, fu: 5 }, fx: S => { (S.tunnel ||= {}).folder89 = "shred"; }, r: "Fuchs puts the papers in himself, page by page, and writes down each page in triplicate. The photographs get stuck twice." },
      home:    { e: { c: 2, d: 6 }, fx: S => { (S.tunnel ||= {}).folder89 = "home"; }, r: "The box only fits into your briefcase if Kessler's sandwich stays behind. You eat it on the stairs, standing up, down to the last crumb." },
      kid:     { e: { c: 8, d: 10 }, fx: S => { (S.tunnel ||= {}).folder89 = "kid"; }, r: "At the post office in Prenzlauer Allee you write {N}'s name on a parcel in brown paper. ‘Is it only printed matter?’ asks the clerk. ‘Yes,’ you say." },
      archive: { e: { c: 4 }, fx: S => { (S.tunnel ||= {}).folder89 = "archive"; }, r: "You put the box back under Kessler's desk and push it square against the wall. The sandwich is still lying there. You take it with you." },
    },
    start: "desk",
    nodes: {
      desk: {
        lines: [
          { who: "nar", t: "It is Saturday, 4 November 1989. Half of Berlin is demonstrating on Alexanderplatz. Kessler has gone to his dacha, and his office isn't locked." },
          { who: "nar", t: "He has cleared his desk. There is only a sandwich on it, in greaseproof paper. On the paper he has written in green ink: ‘Eat something. K.’",
            nr9: { p: "kessler", k: "gone", t: "1989. Gone to the dacha. A sandwich on an empty desk, and on the paper, in green ink: ‘Eat something. K.’" } },
          { who: "nar", t: "Under his desk stands the archive box about number nine, with your report and the photographs of you in it." },
          { who: "nar", t: "In June it was supposed to go to the investigators of Hauptabteilung IX. Kessler never sent it, and he never told you that either.", if: T("v6", "true") },
          { who: "nar", t: "It ought to be in the archive. Kessler has fetched it from there himself, and signed for it, before he left.", if: S => S.tunnel?.v6 !== "true" },
          { who: "nar", t: "The shredders downstairs have been running since Thursday. The noise goes right through your teeth." },
        ], go: "machine",
      },
      machine: {
        lines: [
          { who: "nar", t: "You carry the box down to the shredder room. Fuchs is there in his shirtsleeves, and he is feeding in the files in alphabetical order." },
          { who: "fuchs", t: "I've got as far as the letter K. We have to write down everything we destroy, in triplicate. What we write down, we have to keep." },
          { who: "fuchs", t: "I made a note of your candle on the seventh of October. This morning I shredded the note.", if: F("stood89") },
          { who: "fuchs", t: "I shredded my own thesis at nine o'clock. The chapter about you took eleven minutes, and it got stuck once.",
            nr9: { p: "fuchs", k: "shred", t: "1989. Fuchs at the shredder, alphabetical. Chapter four took eleven minutes." } },
          { who: "fuchs", t: "Chapter five I did first. It went through in two minutes. It didn't have an ending, so there was nothing for it to catch on.", if: S => !!(S.flags?.fiveFinish89 || S.flags?.fiveLeft89) },
          { who: "fuchs", t: "I've entered chapter five as ‘1 copy, passed to superior’. In triplicate. So if anybody asks, you have it.", if: F("fiveTook89") },
          { who: "fuchs", t: "You asked me what I'd do afterwards. I didn't think that it would be five weeks later.", if: F("fiveAsked89") },
          { who: "nar", t: "He reads the number on the box and switches off the machine. The blades take their time to stop." },
          { who: "fuchs", t: S => `I'm the only one who read all fifty-three pages. I know ${his(S)} blood group. You left out ${his(S)} name.`, if: S => S.tunnel?.v2 !== "pulled" && !S.flags?.report62Kept, tone: "cut" },
          { who: "fuchs", t: S => `I'm the only one who read all of it, apart from the page you took. I know ${his(S)} blood group. You left out ${his(S)} name.`, if: S => S.tunnel?.v2 === "pulled" || !!S.flags?.report62Kept, tone: "cut" },
          { who: "fuchs", t: "Well. Give it to me. It's quicker if we do it together." },
        ],
        clock: 14, silent: "hold",
        opts: [
          { t: "Feed it in yourself.", go: "feed" },
          { v: "luegen", t: "Take it home.", say: "No, not this one. I'm taking it to the archive.", go: "home" },
          { t: "Post it to {N}.", go: "kid" },
          { t: "Leave it for the archive.", say: "Leave it alone. Somebody ought to read it one day.", go: "archive" },
        ],
      },
      hold: {
        lines: [
          { who: "nar", t: "You hold on to the box with both arms. Fuchs switches the machine on again, and it whines while it waits." },
          { who: "fuchs", t: "It was only a question of filling in one line. I would have done it for you, if I had been allowed to write in it." },
        ],
        clock: 10, silent: "taken",
        opts: [
          { t: "Feed it in yourself.", go: "feed" },
          { v: "luegen", t: "Take it home.", say: "No, not this one. I'm taking it to the archive.", go: "home" },
          { t: "Post it to {N}.", go: "kid" },
        ],
      },
      feed: {
        lines: [
          { who: "nar", t: "Your report goes through as easily as all the others. You watch field eight disappear, and it is still empty." },
          { who: "nar", t: "The photographs get stuck. You have to tear them up by hand, and your own face goes into the sack in four pieces." },
        ], end: "shred",
      },
      taken: {
        lines: [
          { who: "nar", t: "You wait too long. Fuchs takes the box out of your arms, quite gently." },
          { who: "fuchs", t: "I'll do it. You needn't stay." },
        ],
        end: "fuchs",
      },
      home: {
        lines: [
          { who: "fuchs", t: "To the archive, of course. Please give them my regards. I don't think you'll find anybody there." },
        ], end: "home",
      },
      kid: {
        lines: [
          { who: "nar", t: "You turn round in the doorway with the box under your arm. Fuchs has seen the address label in your hand." },
          { who: "fuchs", t: "Be careful on the stairs. A great many people are carrying boxes home today.", tone: "whisper" },
        ], end: "kid",
      },
      archive: {
        lines: [
          { who: "fuchs", t: "Then I hope that it's somebody who reads it to the end." },
          { who: "nar", t: "He writes ‘1977/0412’ on his list, and then he crosses it out again with a ruler." },
        ], end: "archive",
      },
    },
  },

  // ── 14 · zaterdagavond 4 november 1989 · jouw deur · de schrijver (bestaand `v7home`) ──
  // Vier varianten (S.own.keeper). Kessler belt vanaf de datsja. Alleen de naam en één onaangename reden;
  // waarom het verslag om 00.40 stopt, zegt niemand hier (dat is voor writer92).
  // S.own.guess (de tegel die de speler in Side by side aantikte): optie *Say the name.* Goed = bond +1 met de schrijver;
  // fout = de beschuldigde hoort het (bond −2 met die persoon). Elke tak zet iets op de vijfde pagina van nr. 9 (named/wrong: via de regel van de schrijver in `name`/`wrong`).
  door89: {
    cast: {
      katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff },
      kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 },
      pohl: { n: "Herr Pohl", fig: "fig_burger", key: 0xd9cfa8 },
      gerd: { n: "Gerd", fig: "fig_arbeider", key: 0xffe0a0 },
      jens: { n: "Jens", fig: "fig_burger", key: 0xbfe8c0 },
    },
    ends: {
      quiet: { e: { fam: 1 }, fx: S => { (S.tunnel ||= {}).reveal89 = "quiet"; }, r: "You didn't ask anything. In the morning you take in the milk and the newspaper, and nobody in the house mentions it." },
      asked: { e: { d: 2 }, fx: S => { (S.tunnel ||= {}).reveal89 = "asked"; }, r: "You asked one question, and you got one answer. There were others, and you think of them in bed, one after another." },
      all:   { e: { c: 4, d: 4 }, flag: "heardAll89", fx: S => { (S.tunnel ||= {}).reveal89 = "all"; }, r: "It takes until two in the morning. Nobody writes anything down. Under Jens's door there is still a line of light." },
      named: { e: { c: 2, d: 6 }, flag: "namedWriter89", fx: S => { const k = S.own?.keeper; (S.tunnel ||= {}).reveal89 = "named"; (S.bond ||= {})[k] = (S.bond[k] || 0) + 1; }, r: "The name has been said, and neither of you says it a second time. You go and sit down." },
      wrong: { e: { fam: -2, d: 2 }, flag: "wrongWriter89", fx: S => { const g = S.own?.guess; (S.tunnel ||= {}).reveal89 = "wrong"; if (g) (S.bond ||= {})[g] = (S.bond[g] || 0) - 2; }, r: "You have said the wrong name out loud, in a house with thin walls. By Monday that person knows about it." },
    },
    // D3 ronde 2 (19 dec): Jens (13) hoort het in de gang. Eerst wat jij hem laat horen, dan de deur.
    start: S => jensIn(S) ? "jens" : "door",
    nodes: {
      jens: {
        lines: [
          { who: "nar", t: "It is late when you climb the stairs. Your son Jens is waiting up in the hall in his pyjamas. He is nearly fourteen." },
          { who: "jens", t: "Where were you all day? Ronny went to the Alexanderplatz with his father. He didn't ask me if I wanted to come.", if: T("jens89", "found") },
          { who: "jens", t: "Where were you all day? Ronny's father was on the Alexanderplatz. He says there were half a million people.", if: S => S.tunnel?.jens89 !== "found" },
          { who: "nar", t: "Whatever is said in this flat tonight, Jens will hear it. The walls are thin, and his room is next to the front door." },
        ],
        clock: 10, silent: "jstay",
        opts: [
          { t: "Send him to bed.", say: "Something from work is going to happen here tonight. Go back to bed, Jens. Please.", flag: "jensBed89", go: "jbed" },
          { t: "Let him stay.", say: "It's about something from a long time ago. You can stay, if you want to hear it.", flag: "jensStayed89", go: "jstay" },
        ],
      },
      jbed: {
        lines: [
          { who: "jens", t: "Something from work. You always say that. All right, I'm going." },
          { who: "nar", t: "He closes his door, but not all the way. A thin line of light stays on the hall floor." },
        ], go: "door",
      },
      jstay: {
        lines: [
          { who: "nar", t: "Jens sits down on the shoe rack, among the boots, and pulls his knees up to his chin." },
          { who: "jens", t: "Is this about Onkel Thomas? Mutti never says his name, and you never do.", if: F("thomasGone84") },
        ], go: "door",
      },
      door: {
        lines: [
          { who: "nar", t: "A postcard from the West is lying on the mat. ‘Sand still weighs one point six tonnes. T.’", if: F("thomasGone84") },
          { who: "nar", t: "All day you have been carrying one question about with you: who was „Fenster“?" },
          // Pohl
          { who: "nar", t: "Your neighbour Herr Pohl is standing on the landing in his railway jacket, buttoned up to the top. He is holding a shoebox with a string round it.", if: keep("pohl") },
          { who: "pohl", t: "These are the carbon copies. I wrote for your office for twenty-seven years, and I'd like you to have them.", if: keep("pohl") },
          { who: "pohl", t: "I can explain the trams, if you would like to start with those.", if: keep("pohl") },
          // Gerd
          { who: "nar", t: "Gerd is standing at your door without his toolbag, and he doesn't know where to put his hands. He doesn't want to come in.", if: keep("gerd") },
          { who: "gerd", t: "In 1962 they gave me your name and told me what to look for. I'd like you to hear that from me.", if: keep("gerd") },
          // Kessler
          { who: "nar", t: "Somebody has pushed a note under your door: ‘Stay by the telephone.’ It is in green ink. While you are reading it, the telephone rings.", if: keep("kessler") },
          { who: "kessler", t: "It's Kessler. I'm ringing from the dacha. Did you eat the sandwich?", if: keep("kessler") },
          { who: "kessler", t: "Good. Then sit down. There's one more file about you, and it isn't in any archive. I wrote it.", if: keep("kessler") },
          // Katrin
          { who: "nar", t: "Katrin is sitting at the kitchen table, typing. She hasn't put the kettle on, and she doesn't stop when you come in.", if: keep("katrin") },
          { who: "katrin", t: "Is that the box from your office? Put it down over there. I have to get to the end of the page.", if: S => keep("katrin")(S) && S.tunnel?.folder89 === "home" },
          { who: "katrin", t: "You're late. I have to get to the end of the page.", if: S => keep("katrin")(S) && S.tunnel?.folder89 !== "home" },
          { who: "nar", t: "You stand there with your coat on and wait. At the end of every line the little bell rings, and every ‘e’ jumps a hair above the line.", if: keep("katrin") },
        ],
        clock: 16, silent: "quiet",
        opts: [
          { t: "Say the name.", if: S => !!S.own?.guess, go: "name" },
          { v: "schweigen", t: "Say nothing.", go: "quiet" },
          { v: "nachfragen", t: "Ask one question.", say: "Why did you do it?", go: "why" },
          { t: "Ask for all of it.", say: "Tell me all of it, from the beginning.", go: "all" },
        ],
      },
      name: {
        lines: [
          { who: "nar", t: "You say the name before anybody else can say it. You had put the old carbon copies next to each other, and you had looked at every ‘e’.",
            if: S => S.own?.guess === S.own?.keeper,
            nr9: { p: "you", k: "knew", t: "1989. You said the name first. You had laid the carbons side by side." } },
          { who: "pohl", t: "Yes, it was me. I had hoped that you would find it out yourself, and not somebody from your office.", if: S => keep("pohl")(S) && S.own?.guess === "pohl" },
          { who: "gerd", t: "Yes. It took you long enough. I'm the only one of them who can't type.", if: S => keep("gerd")(S) && S.own?.guess === "gerd" },
          { who: "kessler", t: "Yes. I trained you to find people like that. I hoped that you would never have to practise on me.", if: S => keep("kessler")(S) && S.own?.guess === "kessler" },
          { who: "katrin", t: "Yes. You could have asked me in this kitchen, on any evening for twenty-seven years.", if: S => keep("katrin")(S) && S.own?.guess === "katrin" },
          { who: "nar", t: "You say a name. It isn't the name of the person who is talking to you now.", if: S => S.own?.guess !== S.own?.keeper },
        ],
        opts: [
          { v: "schweigen", t: "Let them answer.", if: S => S.own?.guess === S.own?.keeper, end: "named" },
          { v: "schweigen", t: "Let them answer.", if: S => S.own?.guess !== S.own?.keeper, go: "wrong" },
        ],
      },
      wrong: {
        lines: [
          { who: "pohl", t: "No, it was me. I can see why you would think so, though. I'd be glad if you didn't tell them.", if: keep("pohl") },
          { who: "gerd", t: "No, that's the wrong fuse. It was me.", if: keep("gerd") },
          { who: "kessler", t: "No, you can cross that one out. It was me. And please never tell them that you thought so.", if: keep("kessler") },
          { who: "katrin", t: "No, it was me. I think you would have liked it better the other way round.", if: keep("katrin") },
        ], end: "wrong",
      },
      quiet: {
        lines: [
          { who: "nar", t: "Herr Pohl holds out the shoebox, and you take it. ‘Good night, Nachbar,’ he says, and he waits a moment before he goes in.", if: keep("pohl") },
          { who: "nar", t: "Gerd waits for a moment and then goes down the stairs, no faster than usual. At the front door he turns round, as if he wants to say something.", if: keep("gerd") },
          { who: "kessler", t: "You're quite right, we shouldn't talk about it on the telephone. Good night.", if: keep("kessler") },
          { who: "nar", t: "Katrin gets to the end of the page. She takes it out of the machine, lays it face down on the table and goes to bed.", if: keep("katrin") },
          { who: "nar", t: "You lock the front door, and then you go back and check that you have locked it.",
            nr9: { p: "fifth", k: "silent", t: "1989. You asked nothing." } },
        ], end: "quiet",
      },
      why: {
        lines: [
          { who: "pohl", t: "I wrote it down because I had nobody to tell. You were the only person in this house who ever said good night to me.", if: keep("pohl"),
            nr9: { p: "fifth", k: "why", t: "Pohl: ‘I wrote it down because I had nobody to tell.’" } },
          { who: "pohl", t: "Would you still say it now, or is that finished?", if: keep("pohl"), tone: "whisper" },
          { who: "gerd", t: "They gave me a choice between a cell and a signature. I took the one with daylight in it.", if: keep("gerd"),
            nr9: { p: "fifth", k: "why", t: "Gerd: ‘They gave me a choice. I took the one with daylight in it.’" } },
          { who: "gerd", t: "That was the first year. After that nobody made me do it any more, and I still went.", if: keep("gerd"), tone: "whisper" },
          { who: "kessler", t: "I had my own report on you before you started on yours. I wanted to see what you would put in it, and what you would leave out.", if: keep("kessler"),
            nr9: { p: "fifth", k: "why", t: "Kessler: ‘I had my own report before you wrote yours. I wanted to see what you would leave out.’" } },
          { who: "kessler", t: "You left me out. I've never known whether I was glad about that.", if: S => keep("kessler")(S) && !S.flags?.brauerKessler62, tone: "whisper" },
          { who: "kessler", t: "You put me in. It took me years to see that I had wanted you to.", if: S => keep("kessler")(S) && !!S.flags?.brauerKessler62, tone: "whisper" },
          { who: "katrin", t: "They asked me to keep an eye on you. I said yes, because I wanted to know where you were at night.", if: keep("katrin"),
            nr9: { p: "fifth", k: "why", t: "Katrin: ‘They asked me to keep an eye on you. I wanted to know where you were at night.’" } },
          { who: "nar", t: "She pushes the carriage back, and starts on the next line.", if: keep("katrin") },
        ], end: "asked",
      },
      all: {
        lines: [
          // Pohl
          { who: "pohl", t: "The railway security people asked me in 1960. Nobody had ever asked me for anything before.", if: keep("pohl") },
          { who: "pohl", t: "That night I timed the patrol, and then I timed you. I took the photographs and put them in the ordinary post, without a sender.", if: keep("pohl"),
            nr9: { p: "fifth", k: "night", t: "Pohl: ‘I timed the patrol, and then you. I took the pictures and put them in the post.’" } },
          { who: "pohl", t: "I wrote it down because I had nobody to tell. You always said good night to me on the stairs.", if: keep("pohl") },
          { who: "pohl", t: "Would you still say it now, or is that finished?", if: keep("pohl"), tone: "whisper" },
          // Gerd
          { who: "gerd", t: "They held me in a cell in Keibelstraße for two days in 1961. Then a man brought a form, and he typed my reports, because I can't type.", if: keep("gerd") },
          { who: "gerd", t: "I switched on the stair light for the people in the tunnel. Your office had told me to do it as well. It was the same eleven seconds.", if: keep("gerd") },
          { who: "gerd", t: "I never had a camera. The man who typed for me had one in his car.", if: keep("gerd"),
            nr9: { p: "fifth", k: "night", t: "Gerd: ‘The light was for the tunnel, and for them. I never held a camera.’" } },
          { who: "gerd", t: "I was the one who sent you to Frau Liebig. I wanted you to find that carbon copy.", if: S => keep("gerd")(S) && S.flags?.gerdTold88 },
          { who: "nar", t: "He finds a screw in his pocket and leaves it on your shoe rack.", if: keep("gerd") },
          // Kessler
          { who: "kessler", t: "I took the photographs myself, from a doorway across the street. Then I put them in the ordinary post, to myself, without a sender.", if: keep("kessler"),
            nr9: { p: "fifth", k: "night", t: "Kessler: ‘I took the pictures myself, and posted them to myself.’" } },
          { who: "kessler", t: "I knew that you would never look for the man who was sitting across the table from you at lunch.", if: keep("kessler") },
          { who: "kessler", t: "You signed against me in 1988. I would have done the same in your place, so you don't have to apologise.", if: S => keep("kessler")(S) && S.flags?.kesslerBetrayed88 },
          { who: "nar", t: "You can hear him put something down on wood, a glass or a pair of spectacles. Then you only hear the line.", if: keep("kessler") },
          // Katrin
          { who: "katrin", t: "It was in the typing pool, in October 1961. A man asked me if you and I would like to have a flat. I said that we would.", if: keep("katrin") },
          { who: "katrin", t: "I never called it informing. He asked me how I was, and I told him how you were.", if: keep("katrin") },
          { who: "katrin", t: "Later he gave me a camera. After I had brought you the flask, I went across the road, and I saw you standing there.", if: keep("katrin"),
            nr9: { p: "fifth", k: "night", t: "Katrin: ‘I went across the road after the flask. I saw you.’" } },
          { who: "katrin", t: "I got better at it. That's the part that I don't like telling you.", if: keep("katrin"), tone: "whisper" },
          { who: "nar", t: "She winds the page out of the machine and gives it to you. It is about today.", if: keep("katrin") },
        ], end: "all",
      },
    },
  },
};

// B3b: moment 12 in drie delen: thuis (Katrin) → de menigte doorzoeken (3D, SEARCH.crowd) → de kerk (candles89 vanaf „street“).
{
  const C = TALKS3.candles89, home = { ...C.nodes.home, end: "go" }; delete home.go;
  TALKS3.candles89home = { cast: { katrin: C.cast.katrin }, start: "home", nodes: { home },
    ends: { go: { e: {}, r: "Schönhauser Allee is ten minutes from your house on foot. Tonight it takes you twenty, and nobody is walking in the other direction." } } };
  C.start = "street";
}
