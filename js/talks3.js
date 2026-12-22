// ===================== Hoofdlijn 2.0 · Akte III · scripts writers' room (zie AKTE3-WR.md) =====================
// Concept: nog niet geïmporteerd. Formaat als talks1.js/talks2.js (`ends`, `nr9`, `wit`).
// ctx levert {N} (voornaam kind), {D} (de dode), {R} (rang speler). Jens heeft nog geen eigen figuur (bij de bouw: fig_burger, schaal 0.7).
// Proeven (sporen): `note` met k "s…" = een typemachineproef. De „e“ is alleen scheef op de machine van de keeper.
import { ECHO } from "./echo.js";   // L5
import { kidOf } from "./quest.js";
import { botched, done4, filled, found, heard } from "./acties.js";   // V4: uitkomst van de handeling vóór dit gesprek
const K = (...ks) => S => ks.includes(kidOf(S));
const keep = k => S => S.own?.keeper === k;
const nkeep = k => S => S.own?.keeper !== k;
const F = f => S => !!S.flags?.[f];
// D3 ronde 2: Jens is thuis (niet bij Katrins zus, W2d)
const jensIn = S => !(S.clash && S.clash.away != null && S.t - S.clash.away < 1);
const T = (k, v) => S => S.tunnel?.[k] === v;

export const TALKS3 = {
  // ── 1 · maart 1983 · het kind, zes jaar later · Kollwitzplatz (peterW: het bord Grenzgebiet) ──
  // Bestaand kaartje `v1`: kid3 = told / asked / reported.
  return83: {
    cast: { kid: { n: "{N}", fig: S => kidOf(S).endsWith("a") || kidOf(S) === "sabine" ? "fig_burgeres" : "fig_burger", key: 0xe8e0d0 } },
    ends: {
      told:     { e: { c: 3, d: 6 }, fx: S => { (S.tunnel ||= {}).kid3 = "told"; }, r: "‘Fuchs,’ {N} repeats, as if it were the name of an illness. ‘Thank you for telling me. I'll be careful what I remember when I talk to him.’" },
      asked:    { e: { g: 2, d: 2 }, fx: S => { (S.tunnel ||= {}).kid3 = "asked"; }, r: "{N} has told you everything that Fuchs wanted to know. You have told {N} nothing at all, and you have both noticed it." },
      reported: { e: { g: 4, c: -4 }, fx: S => { (S.tunnel ||= {}).kid3 = "reported"; }, r: "Kessler laughs. ‘So we have a student with initiative,’ he says. ‘Let him write.’ But {N} saw you go into Kessler's office. After that nobody waits for you on the bench any more." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "Monika Wendt is sitting on the bench by the sandpit. She is twenty-nine now, and she has a library book shut on her knee.", if: K("monika") },
          { who: "kid", t: "A young officer from your college in Potsdam came to see my mother. He says that he is writing a thesis about the night my father died.", if: K("monika") },
          { who: "kid", t: "He knew everything about my father. He even had his blood group on a card. The only thing he still needed was his birthday.", if: K("monika"), tone: "cut" },
          { who: "nar", t: "Peter Brenner is sitting on the bench by the sandpit in his work clothes. He is twenty-two now, and he is holding a cigarette that he doesn't light.", if: K("peterE") },
          { who: "kid", t: "A man from the college in Potsdam came to see my grandmother. He's writing a thesis about 1962, and he asked about my father.", if: K("peterE") },
          { who: "kid", t: "He had a plan of the cellar at number nine with him. It was better than the one I've had in my head all these years.", if: K("peterE") },
          { who: "nar", t: "You find Peter Brenner at the sign in Bernauer Straße that says where the border zone begins. He is twenty-two now, and he still comes over from the West.", if: K("peterW") },
          { who: "kid", t: "Today they kept me at Friedrichstraße for two hours. A man wanted to know about my father and 1962, and he wanted to know about you.", if: K("peterW") },
          { who: "kid", t: "He asked me all the questions that I came here to ask you.", if: K("peterW"), tone: "cut" },
          { who: "nar", t: "Sabine Lenz is sitting on the bench by the sandpit. She is twenty now, and she is home from Leipzig for the weekend.", if: K("sabine") },
          { who: "kid", t: "A young officer came to interview me about my father. He's writing a thesis on ‘heroes of the border’.", if: K("sabine") },
          { who: "kid", t: "He asked me who else was on duty that night. I could tell that he already knew. He only wanted to find out whether I knew it too.", if: K("sabine") },
          { who: "nar", t: "You could tell {N} his name. It was in the visitors' book, in a very tidy hand: Leutnant R. Fuchs. Purpose of visit: ‘Literature.’", if: found("desk83", "report") },
          { who: "nar", t: "He has asked for the box as well. The only thing he still needs is a signature, and it is yours.", if: S => found("desk83", "list")(S) && !found("desk83", "report")(S) },
          { who: "kid", t: "You told me the truth once, on this bench. I didn't tell him that you did, and I wanted you to know that.", if: F("childTruth") },
          { who: "kid", t: "In 1977 you told me it was Kessler at that window, so I waited outside his door. Today I've come to yours.", if: F("childBlame") },
          { who: "kid", t: "Six years ago I asked you a question, and you didn't answer it. This man answered questions that I hadn't even asked.", if: F("childSilent") },
          { who: "kid", t: "I signed a paper for your office once, so I have to report this talk. I'll make a carbon copy. I thought you ought to know.", if: T("kidEnd", "im"), tone: "whisper" },
        ],
        clock: 14, silent: "window",
        opts: [
          { v: "nachfragen", t: "Ask what he asked.", say: "What did this man want to know from you?", go: "asked" },
          { t: "Tell them his name.", say: "His name is Fuchs, Rüdiger Fuchs.", go: "name" },
          { v: "melden", t: "Report the contact.", say: "I'll have to report this conversation. I hope you understand.", go: "report" },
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
          { who: "kid", t: "So now I'm asking you the same thing. Which window was it, Herr {R}?" },
        ],
        clock: 12, silent: "asked_end",
        opts: [
          { t: "Tell them his name.", say: "The man's name is Fuchs. Be careful what you tell him.", go: "name" },
          { v: "melden", t: "Report the contact.", say: "I'll have to report this conversation.", go: "report" },
          { v: "luegen", t: "Name another window.", say: "It was the second floor, on the left, I think. I don't really remember.", go: "asked_end" },
          { v: "schweigen", t: "Leave it there.", go: "asked_end" },
        ],
      },
      asked_end: {
        lines: [ { who: "nar", t: "{N} waits for you to say which window it was. You say that it's very cold for March." } ],
        end: "asked",
      },
      name: {
        lines: [
          { who: "kid", t: "So he's called Fuchs, like the fox. I won't have any trouble remembering that." },
          { who: "nar", t: "Monika opens her library book and writes the name on the inside of the cover, in very small letters.", if: K("monika") },
        ], end: "told",
      },
      report: {
        lines: [
          { who: "kid", t: "Of course you will. Shall I spell my name for your report?" },
        ], end: "reported",
      },
    },
  },

  // ── 2 · maart 1983 · Kollwitzstraße 12 · Jens (7) tekende jou aan een raam ──────────
  // Handeling: Katrin typt het antwoord aan de juf op de Erika (proef 1).
  // Jens' detail = de getuige van de nacht die de keeper is (Katrin 23.10, Pohl 23.50, Gerd 00.20, Kessler 00.40).
  drawing83: {
    cast: {
      katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff },
      jens: { n: "Jens", fig: "fig_burger", kid: true, key: 0xc8e6c9 },
    },
    ends: {
      cover: { e: { c: -1 }, flag: "essayCover", r: "The teacher, Frau Ziesche, writes back: ‘Thank you for clarifying this.’ Jens's next drawing shows a lot of traffic. It gets a gold star." },
      truth: { e: { g: 2, fam: -1 }, flag: "essayTruth", r: "At Parents' Evening the drawing is hanging on the wall. Under it the teacher has written: ‘Father: works at the Ministry.’ Nobody asks her which ministry she means." },
      hers:  { e: { fam: 2, d: 2 }, flag: "essayKatrin", r: "Katrin types for four minutes and folds the letter before you can read it. At Parents' Evening the teacher shakes your hand for a long time, and she won't say why." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "It is seven in the evening. Your son Jens is at the kitchen table with a glass of milk. Katrin is holding up a drawing that he made at school." },
          { who: "nar", t: "He has drawn a man at a window with a pair of binoculars. On the other side of the road is a house with the number 9 on it." },
          { who: "nar", t: "His teacher has clipped a note to it. It says ‘Bitte besprechen’: please discuss this at home." },
          { who: "katrin", t: "It's called ‘My Vati at work’. All the children drew their fathers. The other fathers are building something, and they have cranes." },
          { who: "jens", t: "Did you find your binoculars, Vati? I only borrowed them. You can't see anything from my window, only the coal.", if: found("bag83", "wardrobe") },
          { who: "katrin", t: "You've looked through his drawing book. You put it back the wrong way up. Eleven of them, I know. I've counted them too.", if: S => found("bag83", "letters")(S) && !found("bag83", "wardrobe")(S) },
          { who: "katrin", t: "Frau Ziesche wants a written answer from us, and we both have to sign it. One copy goes into his school file." },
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
          { who: "katrin", t: "He has been holding that glass of milk for ten minutes without drinking any of it. One of you should say something." },
        ], go: "jens",
      },
      spy: {
        lines: [
          { who: "jens", t: "Vati, do you have a big window at your work?" },
          { who: "katrin", t: "Drink your milk now, Jens." },
          { who: "jens", t: "Somebody told me that you sat at a window for a whole night. It was before I was born." },
        ], go: "detail",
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
          { who: "jens", t: "I don't remember who told me. I think everybody knows it." },
          { who: "katrin", t: "I've asked him twice who told him that, and he doesn't remember. I believe him, in case you were going to ask.",
            nr9: { p: "you", k: "drawing", t: "1983. Jens drew you at a window. Somebody told him. He doesn't remember who." } },
        ], go: "erika",
      },
      erika: {
        lines: [
          { who: "nar", t: "Katrin takes her Erika typewriter down from the wardrobe. She puts in a sheet of paper and one carbon." },
          { who: "katrin", t: "You can dictate it to me. I type faster than you write, and a typed answer looks better in his school file." },
          { who: "nar", t: "She types ‘Dear Frau Ziesche’. You look at the paper. Every ‘e’ in ‘Ziesche’ sits a hair above the line.", if: keep("katrin"),
            note: { k: "s83erika", txt: "Sample · Katrin's Erika, March 1983: every ‘e’ sits a hair above the line." } },
          { who: "nar", t: "She types ‘Dear Frau Ziesche’. You look at the paper. Every ‘e’ in ‘Ziesche’ sits exactly on the line.", if: nkeep("katrin"),
            note: { k: "s83erika", txt: "Sample · Katrin's Erika, March 1983: every ‘e’ sits on the line." } },
        ],
        clock: 18, silent: "hers",
        opts: [
          { v: "luegen", t: "Dictate a cover story.", say: "Write this: ‘My husband works for the Ministry of the Interior. He studies traffic.’", bond: { katrin: -1 }, go: "traffic" },
          { t: "Dictate the truth.", say: "Write this: ‘My husband serves in the Ministry for State Security.’", end: "truth" },
          { t: "Let Katrin write it.", say: "I think you should write it. You're better at this than I am.", bond: { katrin: 1 }, go: "hers" },
        ],
      },
      traffic: {
        lines: [ { who: "katrin", t: "All right, I'll put ‘traffic’. It's the only thing in Berlin that ever gets anywhere." } ],
        end: "cover",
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
  // Thomas vertelt (behalve bij tegenhouden) wat hij die nacht zag: iemand met een camera, tegenover jouw raam.
  exit84: {
    cast: {
      thomas: { n: "Thomas", fig: "fig_burger", key: 0xffc98a },
      jens: { n: "Jens", fig: "fig_burger", kid: true, key: 0xc8e6c9 },
    },
    ends: {
      help: { e: { c: 4, d: 10, fam: 2 }, flag: "thomasGone84", r: "Some weeks later Thomas is told to leave the country within days. You carry one suitcase to the hall at Friedrichstraße station, and from there he carries both." },
      keep: { e: { g: 6, c: -10, fam: -6 }, flag: "thomasKept84", r: "His application is refused, because he is a ‘bearer of state secrets’. In May Thomas loses his job at the test bay as well. He doesn't send you a single word about it." },
      wait: { e: { c: -2 }, flag: "thomasWait84", r: "In the end nobody asks you for your opinion. His application lies in a drawer at the district council, and Thomas waits. He becomes very good at waiting." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "You are at your brother's flat in Lychener Straße 40. Half of his kitchen is packed in boxes, and he has labelled them in his neat capitals." },
          { who: "nar", t: "It is Saturday, so you have brought your son Jens. He is eight, and he is sitting on a box marked DRAWINGS, swinging his legs." },
          { who: "thomas", t: "Thank you for carrying the books. He gave me forty marks for thirty years of engineering, and you did it for nothing.", if: done4("boxes84") },
          { who: "thomas", t: "Four families on these stairs have left for the West since February. I counted the empty flats, and then I filled in the form as well." },
          { who: "thomas", t: "I've handed in an application to leave the country. They wanted to know my reason, and I left that line empty." },
          { who: "thomas", t: "The clerk told me that it was the most honest application she had read all week." },
          { who: "thomas", t: "I've been in the test bay for seven years now. I can hear a bad bearing when I'm still out in the corridor.", if: F("thomasPlan") },
          { who: "thomas", t: "I'm the best man they have, and nobody is allowed to say so. That was in your plan, wasn't it? It was very thorough, Herr {R}.", if: F("thomasPlan"), tone: "cut" },
          { who: "thomas", t: "Somebody wrote a plan against me in 1976, and it never really worked. I did notice that. I'm not going to thank anybody for it.", if: F("thomasSoft") },
          { who: "thomas", t: "The plan they made against me in 1977 was written by a stranger. It was twice as long as it had to be. I've read better ones.", if: F("thomasRecuse") },
          { who: "nar", t: "He takes half of a torn letter out of the dresser and puts it in front of you. You have the other half at home.", if: F("thomasLeave") },
          { who: "thomas", t: "You told me to go in 1976, and I said no. Since then I've worked it out again, and I get a different answer.", if: F("thomasLeave") },
          { who: "thomas", t: "In 1961 you asked a policeman for a light, so that a woman could get her suitcase down. I've been telling myself about that all week.", if: S => !!S.flags?.helped61 },
          { who: "thomas", t: "In 1961 you opened a camera in front of me and let the light in. I've been telling myself about that all week.", if: S => !!S.flags?.film61out && !S.flags?.helped61 },
          { who: "thomas", t: "They're going to ask you what you think about it. They always ask the brother." },
          { who: "jens", t: "Vati, what does ‘leave the country’ mean? Is Onkel Thomas going on holiday, or is it for always?" },
          { who: "thomas", t: "Your father knows the answer to that better than I do, Jens. Let him tell you.", tone: "calm" },
        ],
        clock: 16, silent: "sum",
        opts: [
          { v: "nachfragen", t: "Ask why now.", say: "Why do you want to go now? You've had more than twenty years to think about it.", go: "why" },
          { t: "Promise to help.", say: "I'll speak to somebody about it. I know what I have to say.", go: "help" },
          { v: "melden", t: "Stop the application.", say: "You know state secrets from your job. Nobody is going to sign that form.", go: "stop" },
          { t: "Stay out of it.", say: "This isn't my department. I mean that kindly.", go: "wait" },
        ],
      },
      sum: {
        lines: [
          { who: "thomas", t: "I have nine boxes of drawings, and each of them weighs eleven kilos. That's ninety-nine kilos of turbine." },
          { who: "thomas", t: "I can't take any of it with me. Nobody over there is waiting for my turbine, and the customs man wouldn't let it through anyway." },
        ], go: "why",
      },
      why: {
        lines: [
          { who: "thomas", t: "I'm forty-six years old. In ten years I'll be fifty-six, and then nobody anywhere will want me as an engineer." },
          { who: "thomas", t: "You told me in 1961 that there would be passes at Christmas. They came two years late, and only for people going in the other direction.", if: S => !!S.flags?.lied61 },
          { who: "thomas", t: "And it's also because of that night in 1962. There's something I have to tell you about it, but not in a kitchen. I'll tell you at the station." },
        ],
        clock: 12, silent: "wait",
        opts: [
          { t: "Promise to help.", say: "Then I'll make sure that you get to that station.", go: "help" },
          { v: "melden", t: "Stop the application.", say: "You know that I can't let a turbine engineer leave the country.", go: "stop" },
          { t: "Stay out of it.", say: "I won't help you to leave, but I won't stop you either.", go: "wait" },
        ],
      },
      help: {
        lines: [
          { who: "thomas", t: "So you'll put in a word for me. I suppose that will go into my file as well. But thank you." },
          { who: "jens", t: "Then can I have the drawing board, Onkel Thomas? You can't take it with you, can you?" },
          { who: "nar", t: "Your word for a man who knows state secrets will go into your own file as well. Somebody like Fuchs will read it one day." },
          { who: "nar", t: "Some weeks later you are standing in the glass hall at Friedrichstraße station, where people say goodbye. You may go with him as far as the doors." },
          { who: "thomas", t: "The times that you wrote down for me in 1962 were right to the minute. I never told you that. I'm telling you now, because in five minutes I'll be somewhere else.", if: S => !!S.flags?.timesTrue },
          { who: "thomas", t: "Now I'll tell you. That night at number nine, somebody was standing in a doorway across the street from your window." },
          { who: "thomas", t: "He or she had a camera and didn't use a flash. For twenty-two years I've thought that it was one of your own people.",
            note: { k: "n84camera", txt: "March 1984: Thomas, at Friedrichstraße: that night someone with a camera stood in a doorway across from your window. No flash." },
            nr9: { p: "thomas", k: "camera", t: "1984. ‘Somebody across from your window, with a camera. I thought it was one of yours.’" } },
          { who: "thomas", t: "Was it? No, don't answer that. Goodbye, Herr {R}." },
        ], end: "help",
      },
      stop: {
        lines: [
          { who: "thomas", t: "Of course you can't. You'll make sure that I stay here. You've always been good at making sure of things." },
          { who: "thomas", t: "We shook hands on a deal once, in 1976. I should have counted my fingers afterwards.", if: S => !!S.flags?.thomasDeal },
          { who: "nar", t: "He puts the form back in the drawer. While he does it, he doesn't look at you." },
          { who: "jens", t: "Why aren't you allowed to go, Onkel Thomas? Did you do something wrong?" },
          { who: "thomas", t: "No, Jens. Your father has a job that makes him say no to people. Ask him about it when you're older." },
          { who: "thomas", t: "Go home, Herr {R}. There was something I wanted to tell you at the station, but now I'll tell it to somebody else.", tone: "cut",
            nr9: { p: "thomas", k: "exit", t: "1984. You stopped his application. He kept the station story to himself." } },
        ], end: "keep",
      },
      wait: {
        lines: [
          { who: "thomas", t: "Yes, I'm sure you mean it kindly. You've always been very kind to me, from a distance." },
          { who: "jens", t: "Vati, why won't you help Onkel Thomas? You always say that your office can sort out anything." },
          { who: "thomas", t: "Then I'll tell you one thing now, because you won't be at the station. It's about that night in 1962." },
          { who: "thomas", t: "Somebody was standing across the street from your window with a camera. The rest of that story is for people who come to the station.",
            note: { k: "n84camera", txt: "March 1984: Thomas: that night someone with a camera stood across from your window. He keeps the rest." },
            nr9: { p: "thomas", k: "camera", t: "1984. Thomas: someone with a camera, across from your window." } },
        ], end: "wait",
      },
    },
  },

  // ── 4 · maart 1984 · Abteilung XII, Bezirksverwaltung · Fuchs en de doos (bestaand `v2`) ──
  // Handeling vóór het gesprek: de doos lezen (search `archive`, bestaat). v2 = signed / refused / pulled.
  thesis84: {
    cast: {
      fuchs: { n: "Fuchs", fig: "fig_burger", key: 0xf4f4f0 },
      mehnert: { n: "Frau Mehnert", fig: "fig_burgeres", key: 0xe0d8f0 },
    },
    ends: {
      signed:  { e: { g: 3, fu: -10 }, fx: S => { (S.tunnel ||= {}).v2 = "signed"; }, r: "Fuchs keeps the box for two weeks and returns it a day early. He sends a thank-you note to the archivist. He doesn't send one to you." },
      refused: { e: { g: -2, fu: 15 }, fx: S => { (S.tunnel ||= {}).v2 = "refused"; }, r: "You write ‘operational reasons’ on his request, in your best capitals. Fuchs has to write about a different tunnel. He keeps the number of this box in his diary." },
      pulled:  { e: { c: -2, d: 12, fu: -5 }, fx: S => { (S.tunnel ||= {}).v2 = "pulled"; }, r: "The list of officers is in your inside pocket when you sign. Frau Mehnert counts the pages back into the box. Then she stops, and starts counting again." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "You are in the reading room of the archive. On the table, under a lamp, is the box with your own report about number nine. Somebody has already taken the lid off." },
          { who: "mehnert", t: "You may only use a pencil here, Genosse. I count the pages before you read them, and I count them again afterwards." },
          { who: "nar", t: "A young Leutnant is already sitting on the other side of the table. He came early, and he stands up when he sees you." },
          { who: "fuchs", t: "My name is Fuchs. After three years on the job they sent me to Potsdam to study, and this summer I'll be finished. We've met before. I held a door open for you in 1977, but I'm sure you don't remember." },
          { who: "fuchs", t: "You were carrying this box, and I was waiting for my job interview. I think we both did rather well that day.", if: F("fuchsSaw77") },
          { who: "fuchs", t: "I'm looking for a perfect case for my thesis, and I'd like to use yours. I only need your signature on this request." },
          { who: "fuchs", t: "I hear that a young person has been asking about me in Potsdam. I do enjoy it when people ask about me.", if: T("kid3", "told") },
          { who: "fuchs", t: "By the way, the index card says that there are fifty-three pages in this box. I find numbers so restful, don't you?" },
        ],
        clock: 14, silent: "pencil",
        opts: [
          { v: "nachfragen", t: "Ask about the thesis.", say: "Why is it a perfect case? What are you going to write about me?", go: "four" },
          { t: "Sign the request.", say: "It's only a thesis. Give me the form.", end: "signed" },
          { v: "luegen", t: "Refuse: operational reasons.", say: "I can't release this box, for operational reasons. I'm sorry.", end: "refused" },
          { t: "Take a page first.", go: "pull" },
        ],
      },
      pencil: {
        lines: [
          { who: "fuchs", t: "Please take your time. Everybody needs a long time with that box. Frau Mehnert told me so herself." },
          { who: "mehnert", t: "I never told him anything of the kind." },
        ], go: "four",
      },
      four: {
        lines: [
          { who: "fuchs", t: "It will be about prevention. I want to show how one officer, all alone at a window, saw everything that happened that night." },
          { who: "fuchs", t: "I won't use your name, naturally. You'll be ‘Officer X’. I'll send you a copy when it's finished, and I'll keep the carbon.",
            nr9: { p: "fuchs", k: "four", t: "1984. Chapter four: one officer, alone, at a window. ‘Officer X.’" } },
        ],
        clock: 12, silent: "pull",
        opts: [
          { t: "Sign the request.", say: "In that case you'll need my signature. Here it is.", end: "signed" },
          { v: "luegen", t: "Refuse: operational reasons.", say: "I can't release it, for operational reasons. Write about another tunnel.", end: "refused" },
          { t: "Take a page first.", go: "pull" },
        ],
      },
      pull: {
        lines: [
          { who: "nar", t: "A telephone rings in the next room, and Frau Mehnert goes to answer it. Fuchs politely walks over to the window and turns his back to you." },
          { who: "nar", t: "You open the box at page forty. It is the list of officers who were on duty on 15 September 1962, and your name is the third one." },
        ],
        clock: 10, silent: "signed_s",
        opts: [
          { v: "luegen", t: "Pocket the list.", go: "pulled" },
          { t: "Leave it. Sign.", say: "Here you are. I've signed it.", end: "signed" },
        ],
      },
      signed_s: {
        lines: [ { who: "nar", t: "Frau Mehnert comes back before you have decided. You sign the request, and the list stays in the box." } ],
        end: "signed",
      },
      pulled: {
        lines: [
          { who: "nar", t: "You put the list in your inside pocket, and then you sign the request. Fuchs turns round from the window and smiles at the lamp." },
          { who: "fuchs", t: "The light in here is so lovely. You would never think that it was an archive.", tone: "whisper" },
        ], end: "pulled",
      },
    },
  },

  // ── 5 · maart 1987 · jouw kantoor, na zessen · Fuchs in jouw stoel (bestaand `v3`) ──
  // Handeling daarna: Fuchs schaduwen (bestaat). v3 = price / trade / kessler.
  chair87: {
    cast: { fuchs: { n: "Fuchs", fig: "fig_burger", key: 0xf4f4f0 } },
    ends: {
      price:   { e: { fu: 5 }, fx: S => { (S.tunnel ||= {}).v3 = "price"; }, r: "‘I want your district,’ he says pleasantly. ‘I don't want it now. I want it when Kessler goes, and I would like you to recommend me.’ Then he gets up out of your chair." },
      trade:   { e: { g: 2, c: -6, fu: -15 }, flag: "tradedSeidel87", fx: S => { (S.tunnel ||= {}).v3 = "trade"; }, r: "He writes the name ‘Seidel’ in a small notebook, with a pencil that he sharpens with a penknife. ‘That's a start,’ he says." },
      kessler: { e: { g: -3, d: 4, fu: 20 }, fx: S => { (S.tunnel ||= {}).v3 = "kessler"; }, r: "Kessler listens to your story. He pours two glasses of Nordhäuser and drinks both of them. ‘He's clever,’ says Kessler. ‘He's cleverer than either of us ever was.’" },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "It is after six in the evening. You come back to your office and find Fuchs sitting in your chair. His thesis is lying on your desk, nicely bound." },
          { who: "fuchs", t: "I'm an Oberleutnant now. Berlin has read my thesis and marked it ‘sehr gut’. They gave me a stamp for it, although it's quite a small one." },
          { who: "fuchs", t: "You are chapter four. I call you ‘Officer X’, so nobody can tell who you are. Well, nobody can tell for now." },
          { who: "fuchs", t: "The card said that there were fifty-three pages in that box, but I counted fifty-two. I usually find numbers so restful.",
            if: S => S.tunnel?.v2 === "pulled" },
          { who: "fuchs", t: "Your report from 1962 is a page shorter than it says in Kessler's register. I thought that was odd.",
            if: S => S.flags?.report62Kept && S.tunnel?.v2 !== "pulled" },
          { who: "fuchs", t: "You wrote the truth in your report in 1962. Nobody ever does that, so now I wonder what else you know.",
            if: S => !(S.flags?.report62Kept || S.tunnel?.v2 === "pulled") && S.tunnel?.report62 === "true" },
          { who: "fuchs", t: "In your report of 1962 you wrote ‘information received’. I'd love to know who you received it from, and so would Berlin.",
            if: S => !(S.flags?.report62Kept || S.tunnel?.v2 === "pulled") && S.tunnel?.report62 === "edited" },
          { who: "fuchs", t: "In 1962 you blamed it on ‘agents of the West’. It's beautifully written, but the post-mortem says something different.",
            if: S => !(S.flags?.report62Kept || S.tunnel?.v2 === "pulled") && S.tunnel?.report62 === "false" },
          { who: "fuchs", t: "There is one exception. In footnote twelve I had to use your initials. You did ask me to leave them out, and I mention that in footnote thirteen.", if: S => !!S.flags?.repOut84 },
          { who: "fuchs", t: "Footnote twelve is the one they liked best in Potsdam. It's the only place in the whole thesis where somebody tells the truth.", if: S => !!S.flags?.repTruth84 },
          { who: "fuchs", t: "My professor reads your report of August 1961 aloud to every new class. Forty names, and not one adjective. He calls it a model.", if: S => !!S.flags?.cutAdj61 && !S.flags?.repOut84 && !S.flags?.repTruth84 },
          { who: "fuchs", t: "I don't need anything from you today. I only wanted to sit in your chair for a while. Kessler chose it well." },
        ],
        clock: 14, silent: "silence",
        opts: [
          { v: "nachfragen", t: "Ask what he wants.", say: "What do you want from me, Fuchs?", end: "price" },
          { v: "luegen", t: "Offer him a name.", say: "There's a caretaker in Wörther Straße called Seidel. He'd make a better chapter than me.", end: "trade" },
          { v: "melden", t: "Tell Kessler at once.", say: "You'll have to excuse me. Kessler is still in his office.", end: "kessler" },
        ],
      },
      silence: {
        lines: [
          { who: "fuchs", t: "You aren't saying anything. I wrote about that on page thirty-one: ‘The subject usually answers with silence.’" },
          { who: "fuchs", t: "Your silence at your desk is the same every time, and my examiners liked that chapter best." },
        ],
        clock: 10, silent: "price_s",
        opts: [
          { v: "nachfragen", t: "Ask what he wants.", say: "What do you want from me?", end: "price" },
          { v: "luegen", t: "Offer him a name.", say: "There's a caretaker called Seidel. He'd make a better chapter than me.", end: "trade" },
          { v: "melden", t: "Tell Kessler at once.", say: "Excuse me. I have to speak to Kessler.", end: "kessler" },
        ],
      },
      price_s: {
        lines: [ { who: "fuchs", t: "You don't want to ask me what I'm here for. Then I'll tell you. That's quicker for both of us." } ],
        end: "price",
      },
    },
  },

  // ── 6 · maart 1987 · Kessler's kantoor, lunch · Kessler roept zijn schuld in ──────────
  // Handeling: de map over zijn zus (HA VI, Grenzübergang) uit de registratuur halen. Optima = proef 2.
  // Bevestiging (keeper kessler): hij weet dat je om 23.20 het gordijn dichttrok.
  debt87: {
    cast: { kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 } },
    ends: {
      paid:    { e: { c: -2, d: 8 }, flag: "debtPaid87", bond: { kessler: 2 }, r: "The folder goes into your briefcase, and that evening it goes into Kessler's stove. ‘Thank you,’ he says. He never speaks about his sister in front of you again." },
      copy:    { e: { c: -4, d: 10 }, flag: "debtCopy87", bond: { kessler: 1 }, r: "You burn the four pages in Kessler's stove. But first you copied them out by hand, and the copy is in the lining of your briefcase. Kessler doesn't ask if there is one." },
      refused: { e: { g: 2, c: 2 }, flag: "debtRefused87", bond: { kessler: -2 }, r: "Kessler nods, as if you had passed a test that he hoped you would fail. In April the review finds his four pages, with a slip: ‘Hptm. {R} was asked to help and declined.’" },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "It is one o'clock, and you are having lunch in Kessler's office. There are two plates of Soljanka from the canteen. He has already finished his." },
          { who: "kessler", t: "I've known you for twenty-five years, and I've never asked you for anything. Eat your soup, it's getting cold.", if: S => !S.flags?.kesslerReported76 },
          { who: "kessler", t: "Years ago I promised myself that I would never ask you for a favour about my sister. I'm old enough now to break my word.", if: F("kesslerReported76") },
          { who: "kessler", t: "You've sat in that chair before, on the day you had my bottom drawer open. I've never mentioned it since. I'm mentioning it now.", if: S => !!S.flags?.folderSeen },
          { who: "kessler", t: "My sister from West Berlin visits me twice a year on a day pass. At Christmas it is about the Stollen, and at Easter about the eggs." },
          { who: "kessler", t: "Every time she comes, the border crossing writes down her name, the time and the purpose of her visit. I am always the purpose." },
          { who: "kessler", t: "You once told me about a student who was writing a thesis. I said that we should let him write. Well, he has written it.", if: T("kid3", "reported") },
          { who: "kessler", t: "You're wearing that key on your finger. I gave it to you for Fridays and for emergencies. It isn't Friday.", if: found("cup87", "key") },
          { who: "kessler", t: "I could smell your stove from the corridor this morning. Carbon paper has a smell of its own. I had mine burning as well.", if: S => found("cup87", "report")(S) && !found("cup87", "key")(S) },
          { who: "kessler", t: "In April that man Fuchs is going to check all the files in this district. It was his own idea, and Berlin liked it." },
          { who: "kessler", t: "There is a grey folder about my sister in the registry. It has four pages. I would feel better if it had none." },
          { who: "nar", t: "He pushes a typed order across the desk: ‘Review of filing, 1986.’ He typed it on his own Optima and signed it in green." },
          { who: "nar", t: "You read it carefully. Every ‘e’ in ‘Review’ sits a hair above the line.", if: keep("kessler"),
            note: { k: "s87optima", txt: "Sample · Kessler's Optima, March 1987: every ‘e’ sits a hair above the line." } },
          { who: "nar", t: "You read it carefully. Every ‘e’ in ‘Review’ sits exactly on the line.", if: nkeep("kessler"),
            note: { k: "s87optima", txt: "Sample · Kessler's Optima, March 1987: every ‘e’ sits on the line." } },
          { who: "kessler", t: "That night in 1962 you drew the curtain yourself, and you left a gap the width of a hand.", if: keep("kessler"),
            note: { k: "n87curtain", txt: "March 1987: Kessler: ‘You drew the curtain by hand, and left a hand's width open.’" } },
          { who: "kessler", t: "I won't talk about that now. What I'm asking you for today is a folder.", if: keep("kessler") },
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
          { who: "kessler", t: "If you aren't going to eat that soup, then I will. It's a crime against the plan to waste food." },
        ], go: "pages",
      },
      pages: {
        lines: [
          { who: "kessler", t: "They have her address in Spandau and my name. And there is one line that says: ‘He did not report the contact.’" },
          { who: "kessler", t: "That last line can finish me, after all these years. Everything else in there is about eggs and Stollen.",
            nr9: { p: "kessler", k: "sister", t: "1987. Kessler asked you for one thing: four pages about his sister." } },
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
          { who: "kessler", t: "You said no. Good, that's the right answer. I was the one who taught you to say it.", tone: "calm" },
          { who: "kessler", t: "I'm only sorry that you had to use it on me." },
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
      left: { e: { d: -4, fam: -3 }, fx: S => { (S.tunnel ||= {}).v4 = "left"; }, r: "From now on you only talk about the weather at home. Katrin notices it on the second day. She doesn't ask you why, but she starts talking about the weather too." },
      torn: { e: { d: 10, fu: 10 }, fx: S => { (S.tunnel ||= {}).v4 = "torn"; }, r: "You put the microphone in an envelope and leave it on Fuchs's desk. Next morning the envelope is on your own desk, and it is empty. He has written ‘Thank you’ on it." },
      ask:  { e: { c: 2, d: 4 }, fx: S => { (S.tunnel ||= {}).v4 = "ask"; }, r: "Next morning you ask Kessler who signed the order. He doesn't ask you why you want to know. The listeners of Abteilung 26, across town, owe him a favour." },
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
          { who: "nar", t: "You search the flat. Behind the bedroom wardrobe is a socket that nobody uses. Inside it you find a microphone the size of a thumbnail." },
          { who: "nar", t: "Katrin's Erika typewriter is on top of the wardrobe, in its case." },
          { who: "nar", t: "At five o'clock Katrin comes home. She looks at your face, and then she looks at the open socket." },
          { who: "katrin", t: "The Post was here today. Herr Pohl has told the whole house about it, and he typed it out as well." },
          { who: "katrin", t: "The light on the landing went out at ten o'clock, while they were here. Nobody has repaired it." },
          { who: "katrin", t: "So that thing in our bedroom is either yours, or it's theirs." },
          { who: "nar", t: "On the other side of town a typist puts a new sheet of paper in her machine. She is listening to you, and she is already on page two.", tone: "cut",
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
          { who: "nar", t: "You don't say a word. You point at the socket. Katrin looks at it for a long time, and then she speaks clearly to the empty room." },
          { who: "katrin", t: "They say that it's going to snow on Thursday." },
          { who: "nar", t: "Then she goes to the kitchen and puts the kettle on." },
        ], end: "left",
      },
      routine: {
        lines: [
          { who: "katrin", t: "So it's routine to have a microphone in our bedroom. Then I'll make it my routine as well, from now on." },
          { who: "katrin", t: "They say that it's going to snow on Thursday.", tone: "calm" },
        ], end: "left",
      },
      torn: {
        lines: [
          { who: "nar", t: "You pull the microphone out of the wall. A little plaster comes with it, and a wire as thin as a hair." },
          { who: "katrin", t: "Now they know that you found it. And by tomorrow they'll know that I've seen it too." },
        ],
        clock: 10, silent: "drawer",
        opts: [
          { t: "Hand it to Fuchs.", end: "torn" },
          { t: "Keep it in a drawer.", go: "drawer" },
        ],
      },
      drawer: {
        lines: [ { who: "nar", t: "You put the microphone in the kitchen drawer, next to the string and the bottle opener." } ],
        end: "left",
      },
      paper: {
        lines: [
          { who: "nar", t: "You take a pencil and write on the back of Herr Pohl's note: ‘It's theirs. I'll find out who signed for it.’" },
          { who: "nar", t: "She reads it. Then she writes something underneath in her neat handwriting and gives the note back to you." },
          { who: "katrin", t: "‘Is there a form for that?’", tone: "whisper",
            note: { k: "n88form", txt: "January 1988: on the back of Pohl's note, Katrin: ‘Is there a form for that?’" } },
        ], end: "ask",
      },
    },
  },

  // ═══════════════════════ DEEL 2 · momenten 8–14 (1988–89) ═══════════════════════
  // Gok van de speler (strook Side by side in „Nr. 9“): S.own.guess = katrin | kessler | pohl | gerd.
  // De strook heeft vier tegels; de vierde is „None of these machines“ en staat voor Gerd.

  // ── 8 · januari 1988 · trappenhuis en meterkast, Kollwitzstraße 12 · Gerd ─────────
  // Handeling: meekijken in de meterkast (3D). Pohl schreef een Eingabe over het licht; Gerd kreeg de derde doorslag.
  // Bevestiging (keeper gerd): hij noemt het stopcontact voordat jij zegt welk.
  fuse88: {
    cast: { gerd: { n: "Gerd", fig: "fig_arbeider", key: 0xffe0a0 } },
    ends: {
      fix:   { e: { fam: 1 }, r: "Gerd doesn't touch the timer again. The light on the landing stays on for eleven seconds, the same as it did in 1962." },
      phone: { e: { d: 4 }, flag: "gerdPhone88", r: "Gerd listens to your telephone for a long time. ‘They don't do it in the house,’ he says. ‘They do it at the exchange, and I can't fix that with a screwdriver.’" },
      ask:   { e: { d: 2 }, flag: "gerdTold88", bond: { gerd: 1 }, r: "‘Her name is Liebig,’ says Gerd. ‘She works for Abteilung 26, and she goes to lunch at one.’ He doesn't tell you how he knows that." },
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
          { who: "gerd", t: "Somebody has been working in here. It wasn't a man from the Post, because they never use a separate fuse. I always do." },
          { who: "gerd", t: "The box that I put in here in 1976 is still nice and tidy. Theirs isn't.", if: F("gerdWired76") },
          { who: "gerd", t: "When they let me go in 1962, somebody told me that you had put in a word for me. I've never charged this house for a fuse since.", if: S => !!S.flags?.gerdHeld },
          { who: "gerd", t: "In 1962 you studied a fuse box very carefully while I walked past behind you. I've never mentioned it, and I'm not mentioning it now.", if: S => !!S.flags?.gerdPassed },
          { who: "gerd", t: "You signed a form for me in 1962, and I still owe you something for that. I keep a separate fuse for such things.", if: F("gerdOwes") },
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
          { who: "nar", t: "You hold the torch for him while he works. For a whole minute neither of you says anything." },
          { who: "gerd", t: "Your hand is shaking. Please hold the light where I'm working." },
        ], go: "fix",
      },
      socket: {
        lines: [
          { who: "gerd", t: "It's behind the wardrobe in the bedroom, isn't it? In the socket that nobody uses.", if: keep("gerd"),
            note: { k: "n88gerd", txt: "January 1988: Gerd named the socket behind the wardrobe before you told him which." } },
          { who: "gerd", t: "Let me guess, they put it in the kitchen. They always think that people talk in the kitchen.", if: nkeep("gerd") },
          { who: "nar", t: "You tell him that it was in the bedroom.", if: nkeep("gerd") },
          { who: "gerd", t: "Then it was somebody who knows where you two talk. In case you're wondering, nobody asked me to put that one in." },
        ],
        clock: 14, silent: "fix",
        opts: [
          { v: "nachfragen", t: "Ask who reads it.", say: "Who listens to it, Gerd? Who types it all up?", go: "post" },
          { t: "Check my telephone.", say: "Please have a look at my telephone as well.", end: "phone" },
          { t: "Let him fix it.", go: "fix" },
        ],
      },
      post: {
        lines: [
          { who: "gerd", t: "It's the Post that sends them, on paper. But somebody else listens to it and types it up, in an office across town." },
          { who: "gerd", t: "I know a woman who knows the woman who does it. That's all I'm going to say on a landing." },
        ],
        clock: 10, silent: "fix",
        opts: [
          { v: "nachfragen", t: "Ask her name.", say: "Tell me her name, Gerd.", end: "ask" },
          { t: "Let him fix it.", go: "fix" },
        ],
      },
      fix: {
        lines: [
          { who: "nar", t: "He turns the timer, and the light on the landing comes on. He counts the seconds under his breath until it goes out." },
          { who: "gerd", t: "It's eleven seconds. It has always been eleven seconds.", tone: "calm" },
        ], end: "fix",
      },
    },
  },

  // ── 9 · juli 1988 · Abteilung 26, Bezirksverwaltung · Frau Liebig (MIDDEN, bestaand `v5`) ──
  // Handeling: de map bladeren (tapes `own`, bestaat). v5 = back / page / plant.
  // IM „Fenster“: de derde doorslag van 16.9.62 als motivering op het opdrachtblad. Zelfde tekst in elke save;
  // de „e“ is scheef bij katrin/kessler/pohl en schoon bij gerd; bij gerd ook ‘Reported orally’ onderaan.
  liebig88: {
    cast: { liebig: { n: "Frau Liebig", fig: "fig_burgeres", key: 0xf0d8e8 } },
    ends: {
      back:  { e: {}, fx: S => { (S.tunnel ||= {}).v5 = "back"; }, r: "You put the binder back on its shelf the way Frau Liebig likes it. At two o'clock she comes in and straightens it anyway." },
      late:  { e: { fu: 5 }, fx: S => { (S.tunnel ||= {}).v5 = "back"; }, r: "Frau Liebig takes the binder out of your hands and puts it back on the shelf. She says nothing about it. But when you have gone, she types something." },
      page:  { e: { c: 2, d: 8 }, fx: S => { (S.tunnel ||= {}).v5 = "page"; }, r: "The order sheet is in your inside pocket, carbon copy still stapled to it. At two Frau Liebig counts the pages in the binder, and for once she says nothing." },
      plant: { e: { g: 2, c: -4, d: 4, fu: -10 }, fx: S => { (S.tunnel ||= {}).v5 = "plant"; }, r: "On her machine you type a telephone call that never happened: Fuchs takes an envelope of West marks in an Interhotel. It becomes page one hundred and three. Only your ribbon is fresher than hers." },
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
          { who: "liebig", t: "I've typed two hundred and twelve pages about your flat, and I did every one of them myself. You say very little at home." },
          { who: "liebig", t: "In January somebody unscrewed your telephone and listened to it for a long time. We listened to him listening.", if: S => !!S.flags?.gerdPhone88 },
          { who: "liebig", t: "Your wife talks to us about the weather. I've grown quite fond of the weather.", if: T("v4", "left") },
          { who: "liebig", t: "‘It's ours. It's only a routine test.’ That's what you told your wife. It's on page forty-one, and the Oberleutnant had me underline it.", if: F("saidRoutine88") },
          { who: "liebig", t: "‘It's theirs.’ That's what you told your wife, on page forty-one. After that nobody in your flat said anything for three days.", if: F("saidTheirs88") },
          { who: "liebig", t: "We also listen to a caretaker called Seidel, in Wörther Straße. He's in binder nine. I hear that somebody recommended him to us.", if: F("tradedSeidel87") },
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
          { who: "liebig", t: "And now it's one o'clock. I'm going to lunch.", tone: "cut" },
        ], go: "binder",
      },
      binder: {
        lines: [
          { who: "nar", t: "On the front page it says OPK „Assel“, which means that you are being watched. Oberleutnant Fuchs opened this file on you in December 1987." },
          { who: "nar", t: "Major Kessler approved it. But after his initials he has put a question mark, in green ink.",
            nr9: { p: "fuchs", k: "assel", t: "1987. OPK „Assel“, opened by Fuchs. Kessler approved it, with a question mark." } },
          { who: "nar", t: "As his reason Fuchs mentions a report by an informer called „Fenster“, dated 16 September 1962. A carbon copy of that report is stapled to the page." },
          { who: "nar", t: "The paper is thin, and it has gone brown at the edges. It is the third carbon. So this is where it ended up.", tone: "cut" },
        ], go: "carbon",
      },
      carbon: {
        lines: [
          { who: "nar", t: "You read: ‘At 23.10 a woman brought him a flask. At 23.50 there was a man with a stopwatch in the street.’" },
          { who: "nar", t: "‘At 00.20 the stair light at number nine was on for eleven (11) seconds. At 00.40 a man came to him who had his own key.’" },
          { who: "nar", t: "‘Earlier, at 23.20, the subject drew the curtain by hand. The photographs will follow.’ So this is the person who was watching you that night.",
            nr9: { p: "fifth", k: "fenster", t: "1962. GI „Fenster“: four visitors, one window, the curtain at 23.20. Pictures to follow." } },
          { who: "nar", t: "You look at the typing. Every ‘e’ in the name ‘Fenster’ sits a hair above the line.", if: nkeep("gerd"),
            note: { k: "s62fenster", txt: "The carbon · GI „Fenster“, 16.9.62: every ‘e’ in ‘Fenster’ sits a hair above the line." } },
          { who: "nar", t: "You look at the typing. Every ‘e’ in ‘Fenster’ sits exactly on the line. At the bottom it says: ‘The source made this report orally.’", if: keep("gerd"),
            note: { k: "s62fenster", txt: "The carbon · GI „Fenster“, 16.9.62: every ‘e’ in ‘Fenster’ sits on the line. At the foot: ‘Source reported orally. Recorded: Ltn. [illegible].’" } },
          { who: "nar", t: "It is twenty to two. At the end of the corridor you can hear Frau Liebig's heels." },
        ],
        clock: 14, silent: "late",
        opts: [
          { t: "Put it back.", go: "back" },
          { v: "notieren", t: "Take the order sheet.", end: "page" },
          { v: "luegen", t: "Type a transcript.", end: "plant" },
        ],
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
  sister88: {
    cast: { fuchs: { n: "Fuchs", fig: "fig_burger", key: 0xf4f4f0 } },
    ends: {
      sign:   { e: { g: 6, c: -10, fu: -20 }, flag: "kesslerBetrayed88", bond: { kessler: -3 }, r: "You have signed two sentences. In September Kessler is relieved of his duties. He is allowed to keep his office, but from now on his door stays shut." },
      refuse: { e: { c: 6, fu: 20 }, flag: "kesslerShielded88", r: "Fuchs folds the empty sheet in four and puts it in his breast pocket. ‘Then I'll have to write a chapter five about you,’ he says. ‘I did so want to stop at four.’" },
      lapse:  { e: { c: 2, fu: 15 }, flag: "kesslerShielded88", r: "You don't sign, and you don't warn Kessler either. On Monday there is a sheet of paper in Fuchs's typewriter with the heading ‘Chapter five’." },
      warn:   { e: { d: 8, fu: 10 }, flag: "kesslerWarned88", bond: { kessler: 2 }, r: "That night you telephone Kessler from a phone box and warn him. He listens, and then he says: ‘I'm running out of Nordhäuser.’ In August his sister stops coming over." },
      dirt:   { e: { c: -2, d: 4, fu: -30 }, flag: "fuchsDirt", r: "Fuchs reads it twice, the way Kessler reads things. Then he tears his own sheet in half and gives you one of the halves. ‘That's your receipt,’ he says." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "It is Sunday. Fuchs has asked you to meet him on a bench at the lake, the Weißer See. He is feeding a duck with exactly half a bread roll." },
          { who: "fuchs", t: "I'd like to talk about Kessler's sister Gisela, from Spandau. She comes over twice a year, for the Stollen and for the Easter eggs. She's a lovely woman." },
          { who: "fuchs", t: "The duty clerk tells me that you looked at the slips today. Four visits, two Stollen, twenty-four eggs. Then we agree on the facts.", if: filled("gisela88") },
          { who: "fuchs", t: "The duty clerk tells me that you looked at the slips today, and that you put one of them back in the wrong place. I've put it right.", if: botched("gisela88") },
          { who: "fuchs", t: "Last year somebody took her folder out of the registry, and I expect that it was burnt. Paper burns so well.", if: F("debtPaid87") },
          { who: "fuchs", t: "But the border crossing keeps copies of everything. Did nobody ever tell you that?", if: F("debtPaid87") },
          { who: "fuchs", t: "I found her folder when I checked the files last year. There was a slip in it with your name. Kessler asked you for help, and you declined.", if: F("debtRefused87") },
          { who: "fuchs", t: "Last year four pages about her disappeared. But the border crossing keeps copies. I suspect that you keep them too.", if: F("debtCopy87") },
          { who: "fuchs", t: "In January she had a cold at counter four. I've read four hundred of those sheets, and nobody else has ever had a cold.", if: F("gisCold88") },
          { who: "fuchs", t: "In January your copy of the sheet had six lines. The crossing's copy has seven. I find numbers so restful.", if: F("gisStruck88") },
          { who: "fuchs", t: "In January you left the line about her in the report. She wept, at nineteen-forty. I thought that was very correct of you.", if: S => !!(S.flags?.gisKept88 || S.flags?.gisTold88) },
          { who: "fuchs", t: "You were kind enough to share your informers with me last year. They've told me such a lot, and not only about the district.", if: S => !!S.flags?.fuchsAlly },
          { who: "fuchs", t: "And in 1976 somebody brought her a parcel from Kessler. I wonder who that was.", if: F("kesslerParcel") },
          { who: "fuchs", t: "I've typed two sentences for you on form fourteen: ‘Major Kessler did not report this contact. I was aware of it.’" },
          { who: "fuchs", t: "If you sign that, he will leave quietly, and you can keep your district." },
        ],
        clock: 16, silent: "duck",
        opts: [
          { v: "melden", t: "Sign it.", go: "sign" },
          { t: "Refuse him.", say: "You'll have to find somebody else for your two sentences.", end: "refuse" },
          { v: "drohen", t: "Show the order sheet.", say: "I have your own order here, Fuchs, with an old carbon copy stapled to it.",
            if: T("v5", "page"), end: "dirt" },
          { v: "drohen", t: "Mention the Interhotel.", say: "Have you read page one hundred and three, Fuchs? It's about you and an Interhotel.",
            if: T("v5", "plant"), end: "dirt" },
          { v: "luegen", t: "Ask for time.", say: "Give me a week to think about it.", go: "week" },
        ],
      },
      duck: {
        lines: [
          { who: "fuchs", t: "I'm keeping the other half of the roll for the next duck. One has to plan ahead." },
        ], go: "week",
      },
      sign: {
        lines: [
          { who: "nar", t: "He already has a pen ready for you. The sheet is typed, and the only thing missing is your signature." },
          { who: "fuchs", t: "Thank you. Kessler would have done the same to you, and I expect that he would have done it rather well.", tone: "whisper",
            nr9: { p: "kessler", k: "sister", t: "1988. Gisela Kessler. Two sentences, and your signature under them." } },
        ], end: "sign",
      },
      week: {
        lines: [
          { who: "fuchs", t: "Of course you can have a week. You'll find me at my desk. I'm always at my desk." },
          { who: "nar", t: "On the way home there is a phone box at every tram stop. You have seven days to warn Kessler, or to sign." },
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
  tally89: {
    cast: {
      fuchs: { n: "Fuchs", fig: "fig_burger", key: 0xf4f4f0 },
      pohl: { n: "Herr Pohl", fig: "fig_burger", key: 0xd9cfa8 },
    },
    ends: {
      signed:  { e: { g: 6, c: -10, fu: -20 }, fx: S => { (S.tunnel ||= {}).v6 = "signed"; }, r: "You sign for a figure that you know is false. Next morning the radio says that 98.85 per cent voted yes. Fuchs shakes your hand, and your box goes back to the archive." },
      present: { e: { g: 3, c: -6, fu: -10 }, fx: S => { (S.tunnel ||= {}).v6 = "signed"; }, r: "Fuchs signs for you with your own pen, and he writes ‘present’ after your name. Next morning the radio says that 98.85 per cent voted yes." },
      true:    { e: { g: -6, c: 8, d: 12, fu: 25 }, fx: S => { (S.tunnel ||= {}).v6 = "true"; }, r: "You cross out his figure and write the real one next to it. Fuchs folds up the form without a word. In June your box is sent to Hauptabteilung IX, where they investigate people." },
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
          { who: "pohl", t: "Several people did ask me. I shall write down that you have asked me now as well.", tone: "calm",
            note: { k: "n89pohl", txt: "May 1989: Pohl gave his patrol times from 1962 ‘to whoever asked. Several people asked.’" } },
          { who: "fuchs", t: "Herr Pohl is a credit to this polling station. I'm sure that he was a credit to the railways too." },
          { who: "pohl", t: "Thank you very much, Oberleutnant. I'll put that in my letter, and I'll keep a carbon of it." },
        ],
        clock: 12, silent: "present",
        opts: [
          { v: "melden", t: "Sign the form.", end: "signed" },
          { t: "Write in ninety-seven.", go: "true" },
        ],
      },
      present: {
        lines: [ { who: "nar", t: "You don't move. So Fuchs takes the pen out of your breast pocket and signs the form for you." } ],
        end: "present",
      },
      true: {
        lines: [
          { who: "nar", t: "You cross out the typed number. Next to it you write ‘97’, in large figures, so that everybody can read it." },
          { who: "pohl", t: "I shall make a carbon copy of that.", tone: "calm" },
        ], end: "true",
      },
    },
  },

  // ── 12 · 7 oktober 1989 · Schönhauser Allee en Gethsemanekirche (3D, CLIMAX 1) ──────
  // Aankomst: thuis, Katrin; Jens (13) is weg. Handeling: zoeken in de menigte (3D). Gevolg jens89 = found / stood / taken.
  // Echte slachtoffers alleen als achtergrond, zonder grap. Thomas is er bij thomasKept84/thomasWait84; het kind (niet peterW) op de trappen.
  candles89: {
    cast: {
      katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff },
      jens: { n: "Jens", fig: "fig_burger", kid: true, key: 0xc8e6c9 },
      thomas: { n: "Thomas", fig: "fig_burger", key: 0xffc98a },
    },
    ends: {
      found: { e: { fam: 4, c: -2 }, fx: S => { (S.tunnel ||= {}).jens89 = "found"; }, r: "You show your card to a policeman you don't know, and he lets you both through without a word. Half the street has seen that card. Jens has seen it too." },
      stood: { e: { c: 8, d: 12, fu: 15 }, flag: "stood89", fx: S => { (S.tunnel ||= {}).jens89 = "stood"; }, r: "You stand beside your son with a borrowed candle until the lorries come. Across the street, under a lamp, a man in a good coat writes something down." },
      taken: { e: { g: 2, fam: -6 }, fx: S => { (S.tunnel ||= {}).jens89 = "taken"; }, r: "They take Jens away with the others. At seven in the morning you make one telephone call and give your name, and he is out before the rest. He doesn't ask who rang. He knows." },
    },
    start: "home",
    nodes: {
      home: {
        lines: [
          { who: "nar", t: "It is 7 October 1989, and the Republic is forty years old today. There are flags on every balcony. Your son Jens isn't in his room." },
          { who: "katrin", t: "He went out at six to look at the demonstration. That's what he told me. He has taken the lamp from his bicycle with him." },
          { who: "katrin", t: "His whole class knows where you work. They've known it ever since that drawing.", if: F("essayTruth") },
          { who: "katrin", t: "He still thinks that your job is to study traffic. Well, there's a lot of traffic out there tonight.", if: F("essayCover") },
          { who: "katrin", t: "When he was little, I wrote to his teacher that you keep us safe. He's gone out there to see if that's true.", if: F("essayKatrin") },
          { who: "katrin", t: "Please bring him back. If you do, I'll never ask you again what you do all day.", tone: "cut" },
        ], go: "street",
      },
      street: {
        lines: [
          { who: "nar", t: "You are in front of the Gethsemanekirche, by Schönhauser Allee. People have put candles along the church railings. The police are waiting at the corner in helmets." },
          { who: "nar", t: "There are men in the crowd who all wear the same kind of anorak. They pretend that they don't know each other. You know every one of them." },
          { who: "nar", t: "Over by the lorries you see people from the list that you stamped this afternoon: {L}.", if: S => ((S.tunnel?.list89?.took) || []).some(x => x !== "Jens"),
            nr9: { p: "you", k: "list89b", t: "1989. 7 October. At the church, the names from your cards, in person." } },
          { who: "nar", t: "On that list Fuchs had written ‘with candle’ next to Jens's name. He was right about the candle.", if: S => S.tunnel?.list89?.jens === "watch" },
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
          { who: "nar", t: "A policeman stops you at the corner. You take out your card, and he steps aside at once." },
          { who: "jens", t: "So it's true, what they say about you at school.", tone: "whisper" },
        ], end: "found",
      },
      stood: {
        lines: [
          { who: "nar", t: "Somebody gives you a candle. The hot wax runs down over your fingers." },
          { who: "jens", t: "Your hand is shaking, Vati." },
          { who: "nar", t: "He is right, it is shaking. The flame is shaking too.", tone: "shake" },
        ], end: "stood",
      },
      taken: {
        lines: [
          { who: "nar", t: "You step back into a dark doorway. You have always known that you can see everything from a doorway." },
          { who: "nar", t: "But Jens is looking straight at you.", tone: "cut",
            nr9: { p: "you", k: "candles", t: "1989. 7 October. A doorway on Schönhauser Allee. You watched them take Jens." } },
        ], end: "taken",
      },
      taken_s: {
        lines: [
          { who: "nar", t: "You don't move. From where you are standing you can see everything, and you see them put your son on a lorry." },
        ], end: "taken",
      },
    },
  },

  // ── 13 · zaterdag 4 november 1989 · Kessler's kantoor en de shredderkamer (bestaand `v7`) ──
  // Handeling: Kessler's bureau doorzoeken (bestaat), de doos dragen. Fuchs aan de shredder, alfabetisch. v7 = shred/home/kid/archive.
  shred89: {
    cast: { fuchs: { n: "Fuchs", fig: "fig_burger", key: 0xf4f4f0 } },
    ends: {
      shred:   { e: { c: -4, d: -10 }, fx: S => { (S.tunnel ||= {}).folder89 = "shred"; }, r: "The machine cuts your report into strips, but the photographs get stuck in it. You have to tear those up by hand. Your own face goes into the sack in four pieces." },
      fuchs:   { e: { c: -2, d: -10, fu: 5 }, fx: S => { (S.tunnel ||= {}).folder89 = "shred"; }, r: "Fuchs puts the papers in himself, page by page, and he writes down each page in triplicate. Your report takes four minutes. The photographs get stuck twice." },
      home:    { e: { c: 2, d: 6 }, fx: S => { (S.tunnel ||= {}).folder89 = "home"; }, r: "The box fits into your briefcase if the sandwiches stay behind. On the tram a woman hands you her placard to find her ticket, so you hold both." },
      kid:     { e: { c: 8, d: 10 }, fx: S => { (S.tunnel ||= {}).folder89 = "kid"; }, r: "At the post office in Prenzlauer Allee you write {N}'s name on a parcel in brown paper. The clerk puts it on the scales. ‘Is it only printed matter?’ she asks. ‘Yes,’ you say." },
      archive: { e: { c: 4 }, fx: S => { (S.tunnel ||= {}).folder89 = "archive"; }, r: "You put the box back under the desk. One day people will come up these stairs to read what is in this building. You hope that it will be somebody careful." },
    },
    start: "desk",
    nodes: {
      desk: {
        lines: [
          { who: "nar", t: "It is Saturday, 4 November 1989. Half of Berlin is demonstrating on Alexanderplatz. Kessler's office isn't locked, and there is only a note on his desk, in green ink." },
          { who: "nar", t: "‘I have gone to my dacha. The Nordhäuser is in the cupboard. K.’",
            nr9: { p: "kessler", k: "gone", t: "1989. ‘Gone to the dacha.’ Green ink. The Nordhäuser in the cupboard." } },
          { who: "nar", t: "Under his desk stands the archive box about number nine, with your report and the photographs of you in it." },
          { who: "nar", t: "The investigators of Hauptabteilung IX sent it back on Thursday. Nobody there has any time left to investigate you.", if: T("v6", "true") },
          { who: "nar", t: "It came up from the archive on Thursday. Kessler signed for it before he left.", if: S => S.tunnel?.v6 !== "true" },
          { who: "nar", t: "The shredders downstairs have been running since Thursday. The noise goes right through your teeth." },
        ], go: "machine",
      },
      machine: {
        lines: [
          { who: "nar", t: "You carry the box down to the shredder room. Fuchs is there in his shirtsleeves, and he is feeding in the files in alphabetical order." },
          { who: "fuchs", t: "I've got as far as the letter K. I think Kessler would be pleased with me, because he liked things to be in order." },
          { who: "fuchs", t: "That candle suited you, by the way. I made a note of it on the seventh of October, and this morning I shredded the note.", if: F("stood89") },
          { who: "fuchs", t: "Everything we destroy has to be written down, in triplicate. We aren't allowed to destroy what we write down about it." },
          { who: "fuchs", t: "I shredded my own thesis at nine o'clock. The chapter about you took eleven minutes, and it got stuck once.",
            nr9: { p: "fuchs", k: "shred", t: "1989. Fuchs at the shredder, alphabetical. Chapter four took eleven minutes." } },
          { who: "fuchs", t: "Chapter five I did first. It went through in two minutes. It didn't have an ending, so there was nothing for it to catch on.", if: S => !!(S.flags?.fiveFinish89 || S.flags?.fiveLeft89) },
          { who: "fuchs", t: "I've entered chapter five as ‘1 copy, passed to superior’. In triplicate. So if anybody asks, you have it.", if: F("fiveTook89") },
          { who: "fuchs", t: "You asked me what I'd do afterwards. I didn't think that it would be five weeks later.", if: F("fiveAsked89") },
          { who: "fuchs", t: "This isn't the end, Genosse. Whoever comes after us will need careful people too." },
          { who: "fuchs", t: "Is that your box from 1962? Give it to me. It's quicker if we do it together." },
        ],
        clock: 14, silent: "hold",
        opts: [
          { t: "Feed it in yourself.", end: "shred" },
          { v: "luegen", t: "Take it home.", say: "No, not this one. I'm taking it to the archive.", go: "home" },
          { t: "Post it to {N}.", go: "kid" },
          { t: "Leave it for the archive.", say: "Leave it alone. Somebody ought to read it one day.", go: "archive" },
        ],
      },
      hold: {
        lines: [
          { who: "fuchs", t: "You're holding that box as if it were a cat. It can't bite you any more." },
          { who: "nar", t: "The machine is empty now. It makes a high whining noise while it waits for you." },
        ],
        clock: 10, silent: "taken",
        opts: [
          { t: "Feed it in yourself.", end: "shred" },
          { v: "luegen", t: "Take it home.", go: "home" },
          { t: "Post it to {N}.", go: "kid" },
        ],
      },
      taken: {
        lines: [ { who: "nar", t: "You hesitate too long. Fuchs takes the box out of your arms. ‘It's quicker if we do it together,’ he says, and then he does it alone." } ],
        end: "fuchs",
      },
      home: {
        lines: [
          { who: "fuchs", t: "You're taking it to the archive, of course. Please give them my regards. I don't think you'll find anybody there." },
        ], end: "home",
      },
      kid: {
        lines: [
          { who: "nar", t: "You walk past the shredder room with the box under your arm. Fuchs doesn't look up from his machine." },
          { who: "fuchs", t: "Be careful on the stairs. A great many people are carrying boxes home today.", tone: "whisper" },
        ], end: "kid",
      },
      archive: {
        lines: [
          { who: "fuchs", t: "Yes, it should be somebody careful. I was just thinking the same thing about myself." },
        ], end: "archive",
      },
    },
  },

  // ── 14 · zaterdagavond 4 november 1989 · jouw deur · de schrijver (bestaand `v7home`) ──
  // Vier varianten (S.own.keeper). Kessler belt vanaf de datsja.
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
      quiet: { e: { fam: 1 }, fx: S => { (S.tunnel ||= {}).reveal89 = "quiet"; }, r: "You don't ask anything. The light on the landing goes out. You count to eleven before you move." },
      asked: { e: { d: 2 }, fx: S => { (S.tunnel ||= {}).reveal89 = "asked"; }, r: "You have asked one question, and you have had one answer. Everything else stays where it is." },
      all:   { e: { c: 4, d: 4 }, flag: "heardAll89", fx: S => { (S.tunnel ||= {}).reveal89 = "all"; }, r: "It takes until two in the morning, and you fill the kettle twice. For once nobody writes anything down." },
      named: { e: { c: 2, d: 6 }, flag: "namedWriter89", fx: S => { const k = S.own?.keeper; (S.tunnel ||= {}).reveal89 = "named"; (S.bond ||= {})[k] = (S.bond[k] || 0) + 1; }, r: "You said it first, so nobody else has to say it." },
      wrong: { e: { fam: -2, d: 2 }, flag: "wrongWriter89", fx: S => { const g = S.own?.guess; (S.tunnel ||= {}).reveal89 = "wrong"; if (g) (S.bond ||= {})[g] = (S.bond[g] || 0) - 2; }, r: "You have said the wrong name out loud, on a landing where everybody can hear you. By Monday that person knows about it." },
    },
    // D3 ronde 2 (19 dec): Jens (13) hoort het in de gang. Eerst wat jij hem laat horen, dan de deur.
    start: S => jensIn(S) ? "jens" : "door",
    nodes: {
      jens: {
        lines: [
          { who: "nar", t: "It is late when you climb the stairs. Your son Jens is waiting up in the hall in his pyjamas. He is nearly fourteen, and he hears everything." },
          { who: "jens", t: "Where were you all day? Ronny's father was on the Alexanderplatz today. He says there were half a million people." },
          { who: "nar", t: "Whatever is said in this flat tonight, Jens will hear it through the door of his room. The walls in this house are thin." },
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
          { who: "nar", t: "Jens sits down on the shoe rack, among the boots, and pulls his knees up to his chin. He doesn't say anything." },
          { who: "jens", t: "Is this about Uncle Thomas? Mum never says his name, and you never do.", if: F("thomasGone84") },
        ], go: "door",
      },
      door: {
        lines: [
          { who: "nar", t: "You have one question left: who was IM „Fenster“? A postcard from the West is lying on the mat. ‘Sand still weighs one point six tonnes. T.’", if: F("thomasGone84") },
          // Pohl
          { who: "nar", t: "Your neighbour Herr Pohl is standing on the landing. He is holding a shoebox with a string round it.", if: keep("pohl") },
          { who: "pohl", t: "I'd like you to have these. They are the carbon copies of everything I wrote, for twenty-seven years. I don't want your office to have them.", if: keep("pohl") },
          // Gerd
          { who: "nar", t: "Gerd is standing at your door without his toolbag, and he has nearly finished his cigarette. He doesn't want to come in.", if: keep("gerd") },
          { who: "gerd", t: "In 1962 they gave me your name and told me to watch you. I never found out what it was for.", if: keep("gerd") },
          // Kessler
          { who: "nar", t: "Somebody has pushed a note in green ink under your door. While you are picking it up, the telephone rings.", if: keep("kessler") },
          { who: "kessler", t: "It's me, Kessler. I'm ringing from my dacha. I never told the office that there's a telephone here.", if: keep("kessler") },
          // Katrin
          { who: "nar", t: "Katrin is sitting at the kitchen table and typing. When you come in, she puts the cover on the machine.", if: keep("katrin") },
          { who: "nar", t: "Her typewriter case has always stood on top of the wardrobe. Now it is gone, and you can see its shape in the dust.", if: keep("katrin") },
          { who: "katrin", t: "Is that the box from your office? Don't put it too close to the stove. Would you like some tea?", if: S => keep("katrin")(S) && S.tunnel?.folder89 === "home" },
          { who: "katrin", t: "You're late. Would you like some tea?", if: S => keep("katrin")(S) && S.tunnel?.folder89 !== "home" },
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
          { who: "pohl", t: "Yes, it was me. I would have been disappointed if you hadn't found out.", if: S => keep("pohl")(S) && S.own?.guess === "pohl" },
          { who: "gerd", t: "It took you long enough. You should have known it was the one who can't type.", if: S => keep("gerd")(S) && S.own?.guess === "gerd" },
          { who: "kessler", t: "Well done. I trained you to find people like that. I only hoped that you would never have to practise on me.", if: S => keep("kessler")(S) && S.own?.guess === "kessler" },
          { who: "katrin", t: "I wondered when you would find out. I would have told you, if you had ever asked me at home.", if: S => keep("katrin")(S) && S.own?.guess === "katrin" },
          { who: "nar", t: "You say a name. But it isn't the name of the person who is talking to you now.", if: S => S.own?.guess !== S.own?.keeper },
        ],
        opts: [
          { v: "schweigen", t: "Let them answer.", if: S => S.own?.guess === S.own?.keeper, end: "named" },
          { v: "schweigen", t: "Let them answer.", if: S => S.own?.guess !== S.own?.keeper, go: "wrong" },
        ],
      },
      wrong: {
        lines: [
          { who: "pohl", t: "No, it wasn't. I can see why you would think so, though. I would have thought so too. It was me.", if: keep("pohl") },
          { who: "gerd", t: "No, that's the wrong fuse. It was me.", if: keep("gerd") },
          { who: "kessler", t: "No, you can cross that one out. It was me. And please never tell them that you thought so.", if: keep("kessler") },
          { who: "katrin", t: "No, it was me. I think you would have liked it better the other way round.", if: keep("katrin") },
        ], end: "wrong",
      },
      quiet: {
        lines: [
          { who: "nar", t: "Herr Pohl holds out the shoebox, and you take it. Then he goes back to his own flat.", if: keep("pohl") },
          { who: "nar", t: "Gerd waits for a moment and then goes down the stairs, no faster than usual. At the front door he turns round, as if he wants to say something. He doesn't.", if: keep("gerd") },
          { who: "kessler", t: "You're quite right, we shouldn't talk about it on the telephone. Good night.", if: keep("kessler") },
          { who: "nar", t: "You drink the tea, and it is very good tea. She has always made very good tea.", if: keep("katrin") },
          { who: "nar", t: "You didn't ask, so on the tab about number nine the last page stays the way it was.",
            nr9: { p: "fifth", k: "silent", t: "1989. You asked nothing." } },
        ], end: "quiet",
      },
      why: {
        lines: [
          { who: "pohl", t: "You were the only person in this house who ever said good night to me. I wrote that down as well.", if: keep("pohl"),
            nr9: { p: "fifth", k: "why", t: "Pohl: ‘You were the only one who ever said goodnight.’" } },
          { who: "gerd", t: "They gave me a choice between a cell and a signature. I took the one with daylight in it.", if: keep("gerd"),
            nr9: { p: "fifth", k: "why", t: "Gerd: ‘They gave me a choice. I took the one with daylight in it.’" } },
          { who: "kessler", t: "If one of us ever wrote a report on you, it stayed inside our own building. A building can be told to forget.", if: keep("kessler"),
            nr9: { p: "fifth", k: "why", t: "Kessler: ‘So it stayed in the building.’" } },
          { who: "katrin", t: "They asked me to keep an eye on you. I told them that I would keep both eyes on you, and I did.", if: keep("katrin"),
            nr9: { p: "fifth", k: "why", t: "Katrin: ‘They asked me to keep an eye on you. I said I'd keep both.’" } },
        ], end: "asked",
      },
      all: {
        lines: [
          // Pohl
          { who: "pohl", t: "The railway security people asked me in 1960. It was the first time that anybody had ever listened to me.", if: keep("pohl") },
          { who: "pohl", t: "That night I timed the patrol, and then I timed you. I took the photographs. They were the only thing of mine that anybody ever answered.", if: keep("pohl"),
            nr9: { p: "fifth", k: "night", t: "Pohl: ‘I timed the patrol, then you. I took the pictures. Nobody read my letters.’" } },
          // Gerd
          { who: "gerd", t: "They held me in a cell in Keibelstraße for two days in 1961. Then a man brought a form, and he typed my reports, because I can't type.", if: keep("gerd") },
          { who: "gerd", t: "I switched on the stair light for the people in the tunnel. But your office had also told me to do it. It was on for eleven seconds.", if: keep("gerd") },
          { who: "gerd", t: "I never had a camera. You should ask who put the numbers on those photographs.", if: keep("gerd"),
            nr9: { p: "fifth", k: "night", t: "Gerd: ‘The light was for the tunnel. And for them. I never held a camera.’" } },
          { who: "gerd", t: "I was the one who sent you to Frau Liebig. I wanted you to find that carbon copy.", if: S => keep("gerd")(S) && S.flags?.gerdTold88 },
          // Kessler
          { who: "kessler", t: "I took those photographs myself, from a doorway across the street. Then I went to the post office and sent them to myself.", if: keep("kessler") },
          { who: "kessler", t: "I sent them by registered post. In 1962 you could still trust the Post.", if: keep("kessler") },
          { who: "kessler", t: "As long as there was a file on you, I could decide who saw it. I kept it for you, and not against you.", if: keep("kessler"),
            nr9: { p: "fifth", k: "night", t: "Kessler: ‘I took the pictures. If it was on file, it was mine to keep.’" } },
          { who: "kessler", t: "You signed against me in 1988. I would have done the same in your place, so you don't have to apologise.", if: S => keep("kessler")(S) && S.flags?.kesslerBetrayed88 },
          // Katrin
          { who: "katrin", t: "It was in the typing pool, in October 1961. A man asked me if you and I would like to have a flat. I said that we would.", if: keep("katrin") },
          { who: "katrin", t: "Later he gave me a camera. After I had brought you the flask, I went across the road, and I saw you standing there.", if: keep("katrin"),
            nr9: { p: "fifth", k: "night", t: "Katrin: ‘I went across the road after the flask. I saw you.’" } },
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
