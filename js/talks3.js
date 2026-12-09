// ===================== Hoofdlijn 2.0 · Akte III · scripts writers' room (zie AKTE3-WR.md) =====================
// Concept: nog niet geïmporteerd. Formaat als talks1.js/talks2.js (`ends`, `nr9`, `wit`).
// ctx levert {N} (voornaam kind), {D} (de dode), {R} (rang speler). Jens heeft nog geen eigen figuur (bij de bouw: fig_burger, schaal 0.7).
// Proeven (sporen): `note` met k "s…" = een typemachineproef. De „e“ is alleen scheef op de machine van de keeper.
import { kidOf } from "./quest.js";
const K = (...ks) => S => ks.includes(kidOf(S));
const keep = k => S => S.own?.keeper === k;
const nkeep = k => S => S.own?.keeper !== k;
const F = f => S => !!S.flags?.[f];
const T = (k, v) => S => S.tunnel?.[k] === v;

export const TALKS3 = {
  // ── 1 · maart 1983 · het kind, zes jaar later · Kollwitzplatz (peterW: het bord Grenzgebiet) ──
  // Bestaand kaartje `v1`: kid3 = told / asked / reported.
  return83: {
    cast: { kid: { n: "{N}", fig: S => kidOf(S).endsWith("a") || kidOf(S) === "sabine" ? "fig_burgeres" : "fig_burger", key: 0xe8e0d0 } },
    ends: {
      told:     { e: { c: 3, d: 6 }, fx: S => { (S.tunnel ||= {}).kid3 = "told"; }, r: "‘Fuchs,’ {N} repeats, the way you'd repeat a diagnosis. ‘Thank you. I'll be careful what I remember.’" },
      asked:    { e: { g: 2, d: 2 }, fx: S => { (S.tunnel ||= {}).kid3 = "asked"; }, r: "{N} tells you. It isn't much. It is enough for a thesis, and for a footnote with your name in it." },
      reported: { e: { g: 4, c: -4 }, fx: S => { (S.tunnel ||= {}).kid3 = "reported"; }, r: "Kessler laughs. ‘A student with initiative. Let him write.’ {N} saw you go in. The bench stays empty after that." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "The bench by the sandpit. Monika Wendt, twenty-nine, a library book shut on her knee.", if: K("monika") },
          { who: "kid", t: "A Leutnant from the college in Potsdam came to see my mother. A thesis, he said.", if: K("monika") },
          { who: "kid", t: "He knew my father's blood group. Not his birthday.", if: K("monika"), tone: "cut" },
          { who: "nar", t: "The bench by the sandpit. Peter Brenner, twenty-two, in work clothes, an unlit Cabinet.", if: K("peterE") },
          { who: "kid", t: "A man from Potsdam came to my grandmother's. A thesis on 1962.", if: K("peterE") },
          { who: "kid", t: "He had a plan of the cellar at number nine. Better than the one in my head.", if: K("peterE") },
          { who: "nar", t: "The sign that says Grenzgebiet. Peter Brenner, twenty-two, a student from West Berlin.", if: K("peterW") },
          { who: "kid", t: "At Friedrichstraße they kept me two hours. Then a Leutnant from Potsdam came in.", if: K("peterW") },
          { who: "kid", t: "He asked me the questions I came here to ask you.", if: K("peterW"), tone: "cut" },
          { who: "nar", t: "The bench by the sandpit. Sabine Lenz, twenty, home from Leipzig for the weekend.", if: K("sabine") },
          { who: "kid", t: "A Leutnant interviewed me. ‘Heroes of the border.’ For his thesis.", if: K("sabine") },
          { who: "kid", t: "He asked who else was on duty that night. He knew. He wanted to see if I did.", if: K("sabine") },
          { who: "kid", t: "You told me the truth, on this bench. I didn't tell him. I wanted you to know that.", if: F("childTruth") },
          { who: "kid", t: "In 1977 I waited outside Kessler's door. Today I've come to yours.", if: F("childBlame") },
          { who: "kid", t: "You didn't answer me, six years ago. He answered everything I didn't ask.", if: F("childSilent") },
          { who: "kid", t: "I'll be writing this up, as instructed. With a carbon. I thought you should know.", if: T("kidEnd", "im"), tone: "whisper" },
        ],
        clock: 14, silent: "window",
        opts: [
          { v: "nachfragen", t: "Ask what he asked.", say: "What did he want to know?", go: "asked" },
          { t: "Tell them his name.", say: "His name is Fuchs. Rüdiger Fuchs.", go: "name" },
          { v: "melden", t: "Report the contact.", say: "I'll have to pass this on. You understand.", go: "report" },
        ],
      },
      window: {
        lines: [
          { who: "kid", t: "You're doing it again. Looking at something across the road that isn't there." },
        ], go: "asked",
      },
      asked: {
        lines: [
          { who: "kid", t: "Where the officers stood. Who rang Keibelstraße. And which window." },
          { who: "kid", t: "He didn't ask if there was a window. He asked which.", tone: "cut",
            note: { k: "n83which", txt: "March 1983: Fuchs asked {N} ‘which window’. Not whether there was one." },
            nr9: { p: "child", k: "fuchs83", t: "1983. A Leutnant from Potsdam asked {N} which window." } },
          { who: "kid", t: "So now I'm asking you. Which window, Herr {R}?" },
        ],
        clock: 12, silent: "asked_end",
        opts: [
          { t: "Tell them his name.", say: "His name is Fuchs. Mind what you tell him.", go: "name" },
          { v: "melden", t: "Report the contact.", say: "I'll have to pass this on.", go: "report" },
          { v: "schweigen", t: "Leave it there.", go: "asked_end" },
        ],
      },
      asked_end: {
        lines: [ { who: "nar", t: "{N} waits for the window. You give the weather instead. It's cold for March." } ],
        end: "asked",
      },
      name: {
        lines: [
          { who: "kid", t: "Fuchs. Like the animal. That seems almost too easy." },
          { who: "nar", t: "{N} writes it inside the cover of the library book, very small.", if: K("monika") },
        ], end: "told",
      },
      report: {
        lines: [
          { who: "kid", t: "Of course. Somebody always passes it on. I hoped it would be somebody else." },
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
      jens: { n: "Jens", fig: "fig_burger", key: 0xc8e6c9 },
    },
    ends: {
      cover: { e: { c: -1 }, flag: "essayCover", r: "Frau Ziesche writes back: ‘Thank you for clarifying.’ Jens's next drawing is of traffic. It gets a gold star." },
      truth: { e: { g: 2, fam: -1 }, flag: "essayTruth", r: "At Parents' Evening the drawing hangs on the wall. Underneath, in Frau Ziesche's hand: ‘Vati — Ministerium.’ Nobody asks which." },
      hers:  { e: { fam: 2, d: 2 }, flag: "essayKatrin", r: "Katrin types for four minutes and folds the letter before you can read it. At Parents' Evening Frau Ziesche shakes your hand for a long time." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "Kitchen, seven in the evening. Jens at the table with his milk. Katrin holds up a drawing." },
          { who: "nar", t: "Crayon. A man at a window with binoculars. Across the road, a house with a 9 on it." },
          { who: "nar", t: "Paper-clipped to it, a note from the class teacher: ‘Bitte besprechen.’" },
          { who: "katrin", t: "‘My Vati at work.’ The class drew their fathers. The other fathers have cranes." },
          { who: "katrin", t: "Frau Ziesche wants a reply in writing. By Monday. Both parents sign." },
        ],
        clock: 14, silent: "milk",
        opts: [
          { v: "nachfragen", t: "Ask Jens who said.", say: "Jens. Who told you I look out of windows?", go: "jens" },
          { t: "Praise the binoculars.", say: "It's a good drawing. The binoculars are excellent.", go: "spy" },
          { v: "schweigen", t: "Say nothing.", go: "milk" },
        ],
      },
      milk: {
        lines: [
          { who: "katrin", t: "He's waiting for you to say it's good. So am I, a bit." },
        ], go: "jens",
      },
      spy: {
        lines: [
          { who: "jens", t: "Are you a spy, Vati?" },
          { who: "katrin", t: "Drink your milk." },
          { who: "jens", t: "Somebody said you sat at a window all night. Before I was born." },
        ], go: "detail",
      },
      jens: {
        lines: [
          { who: "jens", t: "Somebody said you sat at a window all night. Before I was born." },
        ], go: "detail",
      },
      detail: {
        lines: [
          { who: "jens", t: "With a flask. And it got cold.", if: keep("katrin"),
            note: { k: "n83jens", txt: "March 1983: Jens: ‘Somebody said you sat at a window all night… with a flask.’ He can't remember who." } },
          { who: "jens", t: "And you counted the trams. All night.", if: keep("pohl"),
            note: { k: "n83jens", txt: "March 1983: Jens: ‘Somebody said you sat at a window all night… and counted the trams.’ He can't remember who." } },
          { who: "jens", t: "And the light on the stairs went on and off. Like a signal.", if: keep("gerd"),
            note: { k: "n83jens", txt: "March 1983: Jens: ‘Somebody said you sat at a window all night… and the stair light went on and off.’ He can't remember who." } },
          { who: "jens", t: "And a man came with a key and didn't knock.", if: keep("kessler"),
            note: { k: "n83jens", txt: "March 1983: Jens: ‘Somebody said you sat at a window all night… and a man came with a key.’ He can't remember who." } },
          { who: "jens", t: "I don't remember who. Everybody knows." },
          { who: "katrin", t: "I asked him twice. He doesn't remember. I believe him, before you ask.",
            nr9: { p: "you", k: "drawing", t: "1983. Jens drew you at a window. Somebody told him. He doesn't remember who." } },
          { who: "nar", t: "Katrin takes the Erika down from the wardrobe and winds in a sheet. One carbon." },
          { who: "katrin", t: "Dictate. I type faster than you write, and Frau Ziesche marks handwriting." },
          { who: "nar", t: "She types the date. The ‘e’ in ‘März’ sits a hair above the line.", if: keep("katrin"),
            note: { k: "s83erika", txt: "Sample · Katrin's Erika, March 1983: the ‘e’ sits a hair above the line." } },
          { who: "nar", t: "She types the date. Every letter sits on the line, like a fence.", if: nkeep("katrin"),
            note: { k: "s83erika", txt: "Sample · Katrin's Erika, March 1983: clean. Every ‘e’ on the line." } },
        ],
        clock: 18, silent: "hers",
        opts: [
          { v: "luegen", t: "Dictate a cover story.", say: "‘My husband works for the Interior Ministry. He studies traffic.’", end: "cover" },
          { t: "Dictate the truth.", say: "‘My husband serves the Ministry for State Security.’", end: "truth" },
          { t: "Let Katrin write it.", say: "You write it. You're better at this.", bond: { katrin: 1 }, go: "hers" },
        ],
      },
      hers: {
        lines: [
          { who: "nar", t: "Katrin types without asking you anything. Jens watches the keys go up and down." },
          { who: "jens", t: "What are you writing, Mutti?" },
          { who: "katrin", t: "What your father does.", tone: "calm" },
        ], end: "hers",
      },
    },
  },

  // ── 3 · maart 1984 · Lychener Straße 40 · Thomas' uitreisaanvraag (de golf van 1984) ──
  // Uitkomst: thomasGone84 (helpen) / thomasKept84 (tegenhouden) / thomasWait84 (wegkijken).
  // Thomas vertelt (behalve bij tegenhouden) wat hij die nacht zag: iemand met een camera, tegenover jouw raam.
  exit84: {
    cast: { thomas: { n: "Thomas", fig: "fig_burger", key: 0xffc98a } },
    ends: {
      help: { e: { c: 4, d: 10, fam: 2 }, flag: "thomasGone84", r: "Eleven days later a postcard from the Rat des Stadtbezirks: he has until midnight tomorrow. You carry one suitcase to Friedrichstraße. He carries the other, and the drawing board." },
      keep: { e: { g: 6, c: -10, fam: -6 }, flag: "thomasKept84", r: "Refused: ‘bearer of state secrets’. In May Thomas loses the test bay as well. He sends you nothing, not even the receipt." },
      wait: { e: { c: -2 }, flag: "thomasWait84", r: "Nobody asks you after all. The application goes into a drawer at the Rat des Stadtbezirks. Thomas waits. He becomes very good at it." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "Lychener Straße 40. Half the kitchen is in boxes, labelled in a draughtsman's capitals." },
          { who: "thomas", t: "Four empty flats on my stairs since February. I counted. Then I filled in the form." },
          { who: "thomas", t: "Rat des Stadtbezirks, Abteilung Inneres. Under ‘reason’, I wrote nothing." },
          { who: "thomas", t: "The clerk said it was the most honest application she'd had all week." },
          { who: "thomas", t: "Seven years in the test bay. I can hear a bad bearing from the corridor.", if: F("thomasPlan") },
          { who: "thomas", t: "Nobody may say so. Your plan was very thorough, Herr {R}.", if: F("thomasPlan"), tone: "cut" },
          { who: "thomas", t: "Somebody's plan never quite worked. I noticed. I'm not thanking anyone.", if: F("thomasSoft") },
          { who: "thomas", t: "A stranger wrote my plan in seventy-seven. Twice as long. I've read better.", if: F("thomasRecuse") },
          { who: "nar", t: "He takes half a torn letter from the dresser and puts it in front of you.", if: F("thomasLeave") },
          { who: "thomas", t: "You told me to go in seventy-six. I was too proud. Now I'm only tired.", if: F("thomasLeave") },
          { who: "thomas", t: "They'll ask you. Somebody always asks the brother." },
        ],
        clock: 16, silent: "sum",
        opts: [
          { v: "nachfragen", t: "Ask why now.", say: "Why now? You've had twenty years.", go: "why" },
          { t: "Promise to help.", say: "I'll put in a word. The right word.", go: "help" },
          { v: "melden", t: "Stop the application.", say: "You're a Geheimnisträger. It won't be signed.", go: "stop" },
          { t: "Stay out of it.", say: "It's not my department. I mean that kindly.", go: "wait" },
        ],
      },
      sum: {
        lines: [
          { who: "thomas", t: "A box of drawings weighs eleven kilos. I've got nine. Ninety-nine kilos of turbine." },
          { who: "thomas", t: "Nobody over there wants a turbine. I'm taking them anyway." },
        ], go: "why",
      },
      why: {
        lines: [
          { who: "thomas", t: "I'm forty-six. In ten years nobody anywhere wants an engineer of fifty-six." },
          { who: "thomas", t: "And because of a night in 1962. I'll tell you at the station. Not in a kitchen." },
        ],
        opts: [
          { t: "Promise to help.", say: "Then I'll get you to the station.", go: "help" },
          { v: "melden", t: "Stop the application.", say: "You know I can't let a turbine man go.", go: "stop" },
          { t: "Stay out of it.", say: "I won't help. I won't stop you either.", go: "wait" },
        ],
      },
      help: {
        lines: [
          { who: "thomas", t: "A word from you. That will be in my file as well. Thank you, I suppose." },
          { who: "nar", t: "Friedrichstraße, eleven days later. The glass hall. One suitcase each." },
          { who: "thomas", t: "That night at number nine. Somebody stood in a doorway across from your window." },
          { who: "thomas", t: "A camera, no flash. I thought it was one of yours. I've thought so for twenty-two years.",
            note: { k: "n84camera", txt: "March 1984: Thomas, at Friedrichstraße: that night someone with a camera stood in a doorway across from your window. No flash." },
            nr9: { p: "thomas", k: "camera", t: "1984. ‘Somebody across from your window, with a camera. I thought it was one of yours.’" } },
          { who: "thomas", t: "If it wasn't, then somebody else was watching you. Goodbye, little brother." },
        ], end: "help",
      },
      stop: {
        lines: [
          { who: "thomas", t: "Of course. You'll make sure. You were always good at making sure." },
          { who: "nar", t: "He picks up the half letter, or the form, and puts it back in the drawer." },
          { who: "thomas", t: "Go home, Herr {R}. I'll tell the station story to someone else.", tone: "cut",
            nr9: { p: "thomas", k: "exit", t: "1984. You stopped his application. He kept the station story to himself." } },
        ], end: "keep",
      },
      wait: {
        lines: [
          { who: "thomas", t: "Kindly. Yes. You've always been kind from a distance." },
          { who: "thomas", t: "One thing, since you won't be at the station. That night, across from your window:" },
          { who: "thomas", t: "Somebody in a doorway with a camera. No flash. I thought it was one of yours.",
            note: { k: "n84camera", txt: "March 1984: Thomas: that night someone with a camera stood in a doorway across from your window. No flash." },
            nr9: { p: "thomas", k: "camera", t: "1984. ‘Somebody across from your window, with a camera. I thought it was one of yours.’" } },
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
      signed:  { e: { g: 3, fu: -10 }, fx: S => { (S.tunnel ||= {}).v2 = "signed"; }, r: "Fuchs has the box for a fortnight. He returns it a day early, with a thank-you note for the archivist and none for you." },
      refused: { e: { g: -2, fu: 15 }, fx: S => { (S.tunnel ||= {}).v2 = "refused"; }, r: "‘Operational reasons,’ in your best capitals. Fuchs writes about a different tunnel. He keeps the box number in his diary." },
      pulled:  { e: { c: -2, d: 12, fu: -5 }, fx: S => { (S.tunnel ||= {}).v2 = "pulled"; }, r: "The list of officers goes into your inside pocket. You sign. Frau Mehnert counts the pages back in, stops, and counts again." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "Abteilung XII. A table, a lamp, a pencil on a string. Box 1977/0412, lid off." },
          { who: "mehnert", t: "Pencil only, Genosse. I count the pages in and I count them out." },
          { who: "nar", t: "On the other chair, already, a young Leutnant. He stands. He is early." },
          { who: "fuchs", t: "Fuchs, Potsdam. We've met. A door, 1977. You won't remember." },
          { who: "fuchs", t: "You had the box. I had an interview. We both did rather well.", if: F("fuchsSaw77") },
          { who: "fuchs", t: "My thesis needs an exemplary case. Yours is exemplary. It lacks one signature." },
          { who: "fuchs", t: "Someone gave a young person my name last year. I'm flattered. I'm nobody yet.", if: T("kid3", "told") },
          { who: "fuchs", t: "The index card says fifty-three pages. Numbers are such restful things." },
        ],
        clock: 14, silent: "pencil",
        opts: [
          { v: "nachfragen", t: "Ask about chapter four.", say: "What's in chapter four?", go: "four" },
          { t: "Sign the request.", say: "A thesis is a thesis.", end: "signed" },
          { v: "luegen", t: "Refuse: operational reasons.", say: "Operational reasons. I'm sorry.", end: "refused" },
          { t: "Take a page first.", go: "pull" },
        ],
      },
      pencil: {
        lines: [
          { who: "fuchs", t: "Take your time. Everybody does, with that box. Frau Mehnert says so." },
          { who: "mehnert", t: "I said nothing of the kind." },
        ], go: "four",
      },
      four: {
        lines: [
          { who: "fuchs", t: "Prevention. How one officer, alone, saw everything that night from a window." },
          { who: "fuchs", t: "Anonymised, naturally. ‘Officer X.’ I'll send you a copy. With a carbon.",
            nr9: { p: "fuchs", k: "four", t: "1984. Chapter four: one officer, alone, at a window. ‘Officer X.’" } },
        ],
        clock: 12, silent: "pull",
        opts: [
          { t: "Sign the request.", say: "Then you'll want it signed.", end: "signed" },
          { v: "luegen", t: "Refuse: operational reasons.", say: "Operational reasons. Write about another tunnel.", end: "refused" },
          { t: "Take a page first.", go: "pull" },
        ],
      },
      pull: {
        lines: [
          { who: "nar", t: "A telephone rings next door. Frau Mehnert goes. Fuchs goes to the window, politely." },
          { who: "nar", t: "Page forty: the list of officers on duty, 15 September. Yours is the third name." },
        ],
        clock: 6, silent: "pulled",
        opts: [
          { v: "luegen", t: "Pocket the list.", go: "pulled" },
          { t: "Leave it. Sign.", say: "Here. Signed.", end: "signed" },
        ],
      },
      pulled: {
        lines: [
          { who: "nar", t: "Inside pocket. You sign. Fuchs turns from the window as if the view had finished." },
          { who: "fuchs", t: "Lovely light in here. You'd never think it was an archive.", tone: "whisper" },
        ], end: "pulled",
      },
    },
  },

  // ── 5 · maart 1987 · jouw kantoor, na zessen · Fuchs in jouw stoel (bestaand `v3`) ──
  // Handeling daarna: Fuchs schaduwen (bestaat). v3 = price / trade / kessler.
  chair87: {
    cast: { fuchs: { n: "Fuchs", fig: "fig_burger", key: 0xf4f4f0 } },
    ends: {
      price:   { e: { fu: 5 }, fx: S => { (S.tunnel ||= {}).v3 = "price"; }, r: "‘Your district,’ he says pleasantly. ‘Not now. When Kessler goes. I'd like you to recommend me.’ He gets up out of your chair." },
      trade:   { e: { g: 2, c: -6, fu: -15 }, fx: S => { (S.tunnel ||= {}).v3 = "trade"; }, r: "He writes the name in a small notebook with a pencil he sharpens with a penknife. ‘A start,’ he says." },
      kessler: { e: { g: -3, d: 4, fu: 20 }, fx: S => { (S.tunnel ||= {}).v3 = "kessler"; }, r: "Kessler listens, pours two Nordhäuser, and drinks both. ‘Clever, that one,’ he says. ‘Cleverer than either of us was.’" },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "After six. Your office. Fuchs is in your chair. On your blotter, his thesis, bound." },
          { who: "fuchs", t: "Oberleutnant now. Berlin read it. ‘Sehr gut.’ I'd hoped for better." },
          { who: "fuchs", t: "Chapter four is you. ‘Officer X.’ Anonymised. For now." },
          { who: "fuchs", t: "The index said fifty-three pages. I counted fifty-one. Restful, numbers. Usually.",
            if: S => S.flags?.report62Kept || S.tunnel?.v2 === "pulled" },
          { who: "fuchs", t: "You wrote the truth in sixty-two. Nobody does. It makes me curious what else you know.",
            if: S => !(S.flags?.report62Kept || S.tunnel?.v2 === "pulled") && S.tunnel?.report62 === "true" },
          { who: "fuchs", t: "‘Information received.’ From whom? I'd love to know. So would Berlin.",
            if: S => !(S.flags?.report62Kept || S.tunnel?.v2 === "pulled") && S.tunnel?.report62 === "edited" },
          { who: "fuchs", t: "‘Agents of the West.’ Beautifully written. The post-mortem disagrees.",
            if: S => !(S.flags?.report62Kept || S.tunnel?.v2 === "pulled") && S.tunnel?.report62 === "false" },
          { who: "fuchs", t: "I haven't come for anything. I came to sit in your chair. Kessler chose it well." },
        ],
        clock: 14, silent: "silence",
        opts: [
          { v: "nachfragen", t: "Ask what he wants.", say: "What do you want, Fuchs?", end: "price" },
          { v: "luegen", t: "Offer him a name.", say: "I can give you a better chapter. Someone else's.", end: "trade" },
          { v: "melden", t: "Tell Kessler at once.", say: "You'll excuse me. Kessler's still in.", end: "kessler" },
        ],
      },
      silence: {
        lines: [
          { who: "fuchs", t: "Page thirty-one: ‘The subject habitually answers with silence.’" },
          { who: "fuchs", t: "You're very consistent. Examiners love consistency." },
        ],
        clock: 10, silent: "price_s",
        opts: [
          { v: "nachfragen", t: "Ask what he wants.", say: "What do you want?", end: "price" },
          { v: "luegen", t: "Offer him a name.", say: "Have someone else. Better chapter.", end: "trade" },
          { v: "melden", t: "Tell Kessler at once.", say: "Excuse me.", end: "kessler" },
        ],
      },
      price_s: {
        lines: [ { who: "fuchs", t: "Then I'll say it for you. It's quicker." } ],
        end: "price",
      },
    },
  },

  // ── 6 · maart 1987 · Kessler's kantoor, lunch · Kessler roept zijn schuld in ──────────
  // Handeling: de map over zijn zus (HA VI, Grenzübergang) uit de registratuur halen. Optima = proef 2.
  // Bevestiging (keeper kessler): hij weet dat je om 23.20 het gordijn dichttrok.
  debt87: {
    cast: { kessler: { n: "Kessler", fig: "fig_officier", key: 0xf3e6c4 } },
    ends: {
      paid:    { e: { c: -2, d: 8 }, flag: "debtPaid87", bond: { kessler: 2 }, r: "The folder goes into your briefcase, then into Kessler's stove. ‘Thank you,’ he says, and never again mentions his sister in your hearing." },
      copy:    { e: { c: -4, d: 10 }, flag: "debtCopy87", bond: { kessler: 1 }, r: "Four pages into the stove. Four carbons into the lining of your briefcase. Insurance is a Western word. You have some anyway." },
      refused: { e: { g: 2, c: 2 }, flag: "debtRefused87", bond: { kessler: -2 }, r: "Kessler nods as if you'd passed a test he'd hoped you'd fail. He finishes your Soljanka. In April, Fuchs's review finds four pages." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "One o'clock. Kessler's office. Two plates of Soljanka from the canteen; his is finished." },
          { who: "kessler", t: "Twenty-five years. I've never once asked you for anything. Eat, it's getting cold." },
          { who: "kessler", t: "My sister comes over on a day pass. Twice a year. Stollen at Christmas. Eggs at Easter." },
          { who: "kessler", t: "The crossing writes it up. Name, time, purpose of visit. The purpose is always me." },
          { who: "kessler", t: "In April, Fuchs reviews the district's files. His suggestion. Berlin liked it." },
          { who: "kessler", t: "There is a grey folder in the registry. Four pages. I'd rather it were none." },
          { who: "nar", t: "He slides a typed order across: ‘Review of filing, 1986.’ His Optima. Green initials." },
          { who: "nar", t: "The ‘e’ in ‘Review’ leans, a hair, off the line.", if: keep("kessler"),
            note: { k: "s87optima", txt: "Sample · Kessler's Optima, March 1987: the ‘e’ leans a hair off the line." } },
          { who: "nar", t: "Every ‘e’ in ‘Review’ stands straight. The Optima was serviced last year.", if: nkeep("kessler"),
            note: { k: "s87optima", txt: "Sample · Kessler's Optima, March 1987: clean. Every ‘e’ straight." } },
          { who: "kessler", t: "You drew the curtain at twenty past eleven, that night. I never asked why.", if: keep("kessler"),
            note: { k: "n87curtain", txt: "March 1987: Kessler knows you drew the curtain at 23.20 on 15 September 1962. He wasn't in the flat until 00.40." } },
          { who: "kessler", t: "I'm not asking now. I'm asking for a folder.", if: keep("kessler") },
        ],
        clock: 16, silent: "soup",
        opts: [
          { v: "nachfragen", t: "Ask what's in it.", say: "What's in the four pages?", go: "pages" },
          { t: "Do it.", say: "Give me the order.", go: "registry" },
          { t: "Refuse him.", say: "I can't. Not with Fuchs counting.", go: "refuse" },
        ],
      },
      soup: {
        lines: [
          { who: "kessler", t: "If you're not going to eat that, I am. Waste is a crime against the plan." },
        ], go: "pages",
      },
      pages: {
        lines: [
          { who: "kessler", t: "Her address in Spandau. My name. And one line: ‘Contact not reported.’" },
          { who: "kessler", t: "That last line is the whole folder. The rest is Stollen.",
            nr9: { p: "kessler", k: "sister", t: "1987. Kessler asked you for one thing: four pages about his sister." } },
        ],
        clock: 12, silent: "registry",
        opts: [
          { t: "Do it.", say: "I'll do it.", go: "registry" },
          { t: "Refuse him.", say: "No. I'm sorry.", go: "refuse" },
        ],
      },
      registry: {
        lines: [
          { who: "nar", t: "The registry, after two. A grey folder, four pages, a Spandau address." },
          { who: "nar", t: "Your briefcase is open. The carbon paper is on the next desk." },
        ],
        clock: 10, silent: "paid_s",
        opts: [
          { t: "Take the folder.", end: "paid" },
          { v: "luegen", t: "Take it, keep copies.", end: "copy" },
        ],
      },
      paid_s: {
        lines: [ { who: "nar", t: "Someone coughs in the corridor. The folder goes into the briefcase on its own." } ],
        end: "paid",
      },
      refuse: {
        lines: [
          { who: "kessler", t: "No. Good. That's the right answer. I taught you that answer.", tone: "calm" },
          { who: "kessler", t: "I'm only sorry it was mine you used it on." },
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
      left: { e: { d: -4, fam: -3 }, fx: S => { (S.tunnel ||= {}).v4 = "left"; }, r: "From now on you talk about the weather at home. Katrin notices on the second day. She doesn't ask. She talks about the weather too." },
      torn: { e: { d: 10, fu: 10 }, fx: S => { (S.tunnel ||= {}).v4 = "torn"; }, r: "You leave the capsule in an envelope on Fuchs's desk. Next morning the envelope is on yours, empty. On it: ‘Thank you.’" },
      ask:  { e: { c: 2, d: 4 }, fx: S => { (S.tunnel ||= {}).v4 = "ask"; }, r: "Abteilung 26 is at the Bezirksverwaltung, across town. The woman who types the transcripts owes Kessler a favour. Kessler says he owes you one." },
    },
    start: "door",
    nodes: {
      door: {
        lines: [
          { who: "nar", t: "On your door, at eye level, a typed note on a drawing pin. Herr Pohl's machine." },
          { who: "nar", t: "‘Deutsche Post. Two (2) men. 09.40 to 11.15. Cellar, then your landing. No ladder. — Pohl’" },
          { who: "nar", t: "The ‘e’ in ‘Deutsche’ rides a hair above its neighbours.", if: keep("pohl"),
            note: { k: "s88olympia", txt: "Sample · Pohl's Olympia, January 1988: the ‘e’ rides a hair above the line." } },
          { who: "nar", t: "Pre-war type, heavy and even. Not one letter out of line.", if: nkeep("pohl"),
            note: { k: "s88olympia", txt: "Sample · Pohl's Olympia, January 1988: clean. Heavy, even, every ‘e’ on the line." } },
          { who: "nar", t: "Behind the wardrobe, in the socket nobody uses: a capsule the size of a thumbnail." },
          { who: "nar", t: "On top of the wardrobe, Katrin's Erika in its case, where it has stood since 1961." },
          { who: "nar", t: "Five o'clock. Katrin's key. She looks at your face, then at the socket." },
          { who: "katrin", t: "The Post were here. Herr Pohl told the whole house. He typed it." },
          { who: "katrin", t: "So. That's yours, or it's theirs." },
          { who: "nar", t: "Whatever you say now, somebody at the Bezirksverwaltung will type it up.", tone: "cut",
            nr9: { p: "you", k: "socket", t: "1988. A capsule behind the wardrobe. Your kitchen is someone else's work now." } },
        ],
        clock: 14, silent: "weather",
        opts: [
          { v: "schweigen", t: "Point at the socket.", go: "weather" },
          { t: "Pull it out.", say: "Theirs.", go: "torn" },
          { v: "notieren", t: "Write her a note.", go: "paper" },
          { v: "luegen", t: "Say it's yours.", say: "It's ours. A routine test.", bond: { katrin: -1 }, go: "routine" },
        ],
      },
      weather: {
        lines: [
          { who: "nar", t: "You point. Katrin looks at it for a long time. Then, clearly, to the room:" },
          { who: "katrin", t: "They say it'll snow on Thursday." },
          { who: "nar", t: "She goes to put the kettle on. Her hand is quite steady." },
        ], end: "left",
      },
      routine: {
        lines: [
          { who: "katrin", t: "Routine. In our bedroom. Then it's routine for me too, from now on." },
          { who: "katrin", t: "They say it'll snow on Thursday.", tone: "calm" },
        ], end: "left",
      },
      torn: {
        lines: [
          { who: "nar", t: "The capsule comes away with a little plaster and a wire as thin as hair." },
          { who: "katrin", t: "Now they'll know you know. And tomorrow they'll know I know." },
        ], end: "torn",
      },
      paper: {
        lines: [
          { who: "nar", t: "On the back of Pohl's note, in pencil: ‘Theirs. I'll find out who signed.’" },
          { who: "nar", t: "She reads it. She writes under it, in her neat typing-pool hand:" },
          { who: "katrin", t: "‘Is there a form for that?’", tone: "whisper",
            note: { k: "n88form", txt: "January 1988: on the back of Pohl's note, Katrin: ‘Is there a form for that?’" } },
        ], end: "ask",
      },
    },
  },
};
