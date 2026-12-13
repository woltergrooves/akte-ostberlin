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
      asked:    { e: { g: 2, d: 2 }, fx: S => { (S.tunnel ||= {}).kid3 = "asked"; }, r: "{N} told you what Fuchs asked. You told {N} nothing. You both noticed." },
      reported: { e: { g: 4, c: -4 }, fx: S => { (S.tunnel ||= {}).kid3 = "reported"; }, r: "Kessler laughs. ‘A student with initiative. Let him write.’ {N} saw you go in. The bench stays empty after that." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "The bench by the sandpit. Monika Wendt, twenty-nine, a library book shut on her knee.", if: K("monika") },
          { who: "kid", t: "A young officer from the college in Potsdam came to see my mother. A thesis.", if: K("monika") },
          { who: "kid", t: "He had my father's blood group on a card. The birthday was marked ‘to follow’.", if: K("monika"), tone: "cut" },
          { who: "nar", t: "The bench by the sandpit. Peter Brenner, twenty-two, in work clothes, an unlit Cabinet.", if: K("peterE") },
          { who: "kid", t: "A man from Potsdam came to my grandmother's. A thesis on 1962.", if: K("peterE") },
          { who: "kid", t: "He had a plan of the cellar at number nine. Better than the one in my head.", if: K("peterE") },
          { who: "nar", t: "The sign on Bernauer Straße that says Grenzgebiet. Peter Brenner, twenty-two.", if: K("peterW") },
          { who: "kid", t: "At Friedrichstraße they kept me two hours. A man asked about 1962. And about you.", if: K("peterW") },
          { who: "kid", t: "He asked me the questions I came here to ask you.", if: K("peterW"), tone: "cut" },
          { who: "nar", t: "The bench by the sandpit. Sabine Lenz, twenty, home from Leipzig for the weekend.", if: K("sabine") },
          { who: "kid", t: "A young officer interviewed me. ‘Heroes of the border.’ For his thesis.", if: K("sabine") },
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
          { v: "luegen", t: "Name another window.", say: "Second floor, left. I don't remember.", go: "asked_end" },
          { v: "schweigen", t: "Leave it there.", go: "asked_end" },
        ],
      },
      asked_end: {
        lines: [ { who: "nar", t: "{N} waits for the window. You give the weather instead. It's cold for March." } ],
        end: "asked",
      },
      name: {
        lines: [
          { who: "kid", t: "Fuchs. Like the fox. I'll remember it." },
          { who: "nar", t: "{N} writes it inside the cover of the library book, very small.", if: K("monika") },
        ], end: "told",
      },
      report: {
        lines: [
          { who: "kid", t: "Of course. Shall I spell it for your carbon?" },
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
          { who: "katrin", t: "Frau Ziesche wants a reply in writing. Both parents sign. One copy for his file." },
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
          { who: "katrin", t: "He's been holding that milk for ten minutes. I can count." },
        ], go: "jens",
      },
      spy: {
        lines: [
          { who: "jens", t: "Vati, is it a big window, at work?" },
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
        ], go: "erika",
      },
      erika: {
        lines: [
          { who: "nar", t: "Katrin takes the Erika down from the wardrobe and winds in a sheet. One carbon." },
          { who: "katrin", t: "Dictate. I type faster than you write, and Frau Ziesche marks handwriting." },
          { who: "nar", t: "‘Dear Frau Ziesche.’ Every ‘e’ in ‘Ziesche’ sits a hair above the line.", if: keep("katrin"),
            note: { k: "s83erika", txt: "Sample · Katrin's Erika, March 1983: every ‘e’ sits a hair above the line." } },
          { who: "nar", t: "‘Dear Frau Ziesche.’ Every ‘e’ in ‘Ziesche’ sits on the line.", if: nkeep("katrin"),
            note: { k: "s83erika", txt: "Sample · Katrin's Erika, March 1983: every ‘e’ sits on the line." } },
        ],
        clock: 18, silent: "hers",
        opts: [
          { v: "luegen", t: "Dictate a cover story.", say: "‘My husband works for the Interior Ministry. He studies traffic.’", bond: { katrin: -1 }, go: "traffic" },
          { t: "Dictate the truth.", say: "‘My husband serves the Ministry for State Security.’", end: "truth" },
          { t: "Let Katrin write it.", say: "You write it. You're better at this.", bond: { katrin: 1 }, go: "hers" },
        ],
      },
      traffic: {
        lines: [ { who: "katrin", t: "‘Traffic.’ She types it. ‘The only thing in Berlin that moves.’" } ],
        end: "cover",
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
      help: { e: { c: 4, d: 10, fam: 2 }, flag: "thomasGone84", r: "Eleven days later the Rat des Stadtbezirks summons him: he leaves by midnight tomorrow. You carry one suitcase as far as the hall at Friedrichstraße. From there he carries both." },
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
          { who: "thomas", t: "You told me to go in seventy-six. I said no. I've done the sums since.", if: F("thomasLeave") },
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
          { who: "thomas", t: "Nine boxes of drawings, eleven kilos each. Ninety-nine kilos of turbine." },
          { who: "thomas", t: "Nobody over there wants a turbine. The customs man at Friedrichstraße won't either." },
        ], go: "why",
      },
      why: {
        lines: [
          { who: "thomas", t: "I'm forty-six. In ten years nobody anywhere wants an engineer of fifty-six." },
          { who: "thomas", t: "And because of a night in 1962. I'll tell you at the station. Not in a kitchen." },
        ],
        clock: 12, silent: "wait",
        opts: [
          { t: "Promise to help.", say: "Then I'll get you to the station.", go: "help" },
          { v: "melden", t: "Stop the application.", say: "You know I can't let a turbine man go.", go: "stop" },
          { t: "Stay out of it.", say: "I won't help. I won't stop you either.", go: "wait" },
        ],
      },
      help: {
        lines: [
          { who: "thomas", t: "A word from you. That will be in my file as well. Thank you, I suppose." },
          { who: "nar", t: "Friedrichstraße, eleven days later. The glass hall. You may go as far as the doors." },
          { who: "thomas", t: "That night at number nine. Somebody stood in a doorway across from your window." },
          { who: "thomas", t: "A camera, no flash. I thought it was yours. I've thought so for twenty-two years.",
            note: { k: "n84camera", txt: "March 1984: Thomas, at Friedrichstraße: that night someone with a camera stood in a doorway across from your window. No flash." },
            nr9: { p: "thomas", k: "camera", t: "1984. ‘Somebody across from your window, with a camera. I thought it was one of yours.’" } },
          { who: "thomas", t: "Was it one of yours? Don't answer. Goodbye, Herr Leutnant." },
        ], end: "help",
      },
      stop: {
        lines: [
          { who: "thomas", t: "Of course. You'll make sure. You were always good at making sure." },
          { who: "nar", t: "He puts the form back in the drawer. He doesn't look at you." },
          { who: "thomas", t: "Go home, Herr Leutnant. I'll tell the station story to someone else.", tone: "cut",
            nr9: { p: "thomas", k: "exit", t: "1984. You stopped his application. He kept the station story to himself." } },
        ], end: "keep",
      },
      wait: {
        lines: [
          { who: "thomas", t: "Kindly. Yes. You've always been kind from a distance." },
          { who: "thomas", t: "One thing, since you won't be at the station. That night, across from your window:" },
          { who: "thomas", t: "Somebody across from your window, with a camera. The rest is for a station.",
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
          { who: "fuchs", t: "Fuchs. Fernstudium, Potsdam. We've met. A door, 1977. You won't remember." },
          { who: "fuchs", t: "You had the box. I had an interview. We both did rather well.", if: F("fuchsSaw77") },
          { who: "fuchs", t: "My thesis needs an exemplary case. Yours is exemplary. It lacks one signature." },
          { who: "fuchs", t: "A young person asked after me in Potsdam. I do enjoy being asked after.", if: T("kid3", "told") },
          { who: "fuchs", t: "The index card says fifty-three pages. Numbers are such restful things." },
        ],
        clock: 14, silent: "pencil",
        opts: [
          { v: "nachfragen", t: "Ask about the thesis.", say: "Exemplary how? What do you write about me?", go: "four" },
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
        clock: 10, silent: "signed_s",
        opts: [
          { v: "luegen", t: "Pocket the list.", go: "pulled" },
          { t: "Leave it. Sign.", say: "Here. Signed.", end: "signed" },
        ],
      },
      signed_s: {
        lines: [ { who: "nar", t: "Frau Mehnert comes back. You sign. The list stays where it was." } ],
        end: "signed",
      },
      pulled: {
        lines: [
          { who: "nar", t: "Inside pocket. You sign. Fuchs turns from the window and smiles at the lamp." },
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
      trade:   { e: { g: 2, c: -6, fu: -15 }, flag: "tradedSeidel87", fx: S => { (S.tunnel ||= {}).v3 = "trade"; }, r: "He writes ‘Seidel’ in a small notebook with a pencil he sharpens with a penknife. ‘A start,’ he says." },
      kessler: { e: { g: -3, d: 4, fu: 20 }, fx: S => { (S.tunnel ||= {}).v3 = "kessler"; }, r: "Kessler listens, pours two Nordhäuser, and drinks both. ‘Clever, that one,’ he says. ‘Cleverer than either of us was.’" },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "After six. Your office. Fuchs is in your chair. On your blotter, his thesis, bound." },
          { who: "fuchs", t: "Oberleutnant now. Berlin read it. ‘Sehr gut.’ They gave me a stamp. Quite a small one." },
          { who: "fuchs", t: "Chapter four is you. ‘Officer X.’ Anonymised. For now." },
          { who: "fuchs", t: "The index said fifty-three pages. I counted fifty-two. Restful, numbers. Usually.",
            if: S => S.tunnel?.v2 === "pulled" },
          { who: "fuchs", t: "Your report from sixty-two is a page shorter than Kessler's register. Odd.",
            if: S => S.flags?.report62Kept && S.tunnel?.v2 !== "pulled" },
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
          { v: "luegen", t: "Offer him a name.", say: "Seidel. Caretaker, Wörther Straße. Better chapter.", end: "trade" },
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
          { v: "luegen", t: "Offer him a name.", say: "Seidel. Caretaker. Better chapter.", end: "trade" },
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
    cast: { kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 } },
    ends: {
      paid:    { e: { c: -2, d: 8 }, flag: "debtPaid87", bond: { kessler: 2 }, r: "The folder goes into your briefcase, then into Kessler's stove. ‘Thank you,’ he says, and never again mentions his sister in your hearing." },
      copy:    { e: { c: -4, d: 10 }, flag: "debtCopy87", bond: { kessler: 1 }, r: "Four pages into the stove. Four pages copied out by hand, into your briefcase lining. Kessler doesn't ask." },
      refused: { e: { g: 2, c: 2 }, flag: "debtRefused87", bond: { kessler: -2 }, r: "Kessler nods as if you'd passed a test he'd hoped you'd fail. In April the review finds four pages and a slip: ‘Consulted: Hptm. {R}. Declined.’" },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "One o'clock. Kessler's office. Two plates of Soljanka from the canteen; his is finished." },
          { who: "kessler", t: "Twenty-five years. I've never once asked you for anything. Eat, it's getting cold.", if: S => !S.flags?.kesslerReported76 },
          { who: "kessler", t: "I said I'd never ask you for anything again. I'm old enough to break my word.", if: F("kesslerReported76") },
          { who: "kessler", t: "My sister comes over on a day pass. Twice a year. Stollen at Christmas. Eggs at Easter." },
          { who: "kessler", t: "The crossing writes it up. Name, time, purpose of visit. The purpose is always me." },
          { who: "kessler", t: "That student with initiative. I said let him write. He has.", if: T("kid3", "reported") },
          { who: "kessler", t: "In April, Fuchs reviews the district's files. His suggestion. Berlin liked it." },
          { who: "kessler", t: "There is a grey folder in the registry. Four pages. I'd rather it were none." },
          { who: "nar", t: "He slides a typed order across: ‘Review of filing, 1986.’ His Optima. Green initials." },
          { who: "nar", t: "Every ‘e’ in ‘Review’ sits a hair above the line.", if: keep("kessler"),
            note: { k: "s87optima", txt: "Sample · Kessler's Optima, March 1987: every ‘e’ sits a hair above the line." } },
          { who: "nar", t: "Every ‘e’ in ‘Review’ sits on the line.", if: nkeep("kessler"),
            note: { k: "s87optima", txt: "Sample · Kessler's Optima, March 1987: every ‘e’ sits on the line." } },
          { who: "kessler", t: "That night you drew the curtain by hand, and left a hand's width open.", if: keep("kessler"),
            note: { k: "n87curtain", txt: "March 1987: Kessler: ‘You drew the curtain by hand, and left a hand's width open.’" } },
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
          { who: "nar", t: "Your briefcase is open. A notebook and a pencil on the next desk." },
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
      ask:  { e: { c: 2, d: 4 }, fx: S => { (S.tunnel ||= {}).v4 = "ask"; }, r: "Next morning you ask Kessler. He doesn't ask why. Abteilung 26, across town, owes him a favour." },
    },
    start: "door",
    nodes: {
      door: {
        lines: [
          { who: "nar", t: "On your door, at eye level, a typed note on a drawing pin. Herr Pohl's machine." },
          { who: "nar", t: "‘Deutsche Post. Two (2) men. 09.40 to 11.15. Cellar, then your landing. No ladder.’" },
          { who: "nar", t: "‘P.S. The 46 was nine minutes late. I have written to the BVB. — Pohl’" },
          { who: "nar", t: "Every ‘e’ in ‘Deutsche’ sits a hair above the line.", if: keep("pohl"),
            note: { k: "s88olympia", txt: "Sample · Pohl's Olympia, January 1988: every ‘e’ sits a hair above the line." } },
          { who: "nar", t: "Every ‘e’ in ‘Deutsche’ sits on the line.", if: nkeep("pohl"),
            note: { k: "s88olympia", txt: "Sample · Pohl's Olympia, January 1988: every ‘e’ sits on the line." } },
          { who: "nar", t: "Behind the wardrobe, in the socket nobody uses: a capsule the size of a thumbnail." },
          { who: "nar", t: "On top of the wardrobe, Katrin's Erika in its case." },
          { who: "nar", t: "Five o'clock. Katrin's key. She looks at your face, then at the socket." },
          { who: "katrin", t: "The Post were here. Herr Pohl told the whole house. He typed it." },
          { who: "katrin", t: "The landing light went out at ten. Nobody has touched it since." },
          { who: "katrin", t: "So. That's yours, or it's theirs." },
          { who: "nar", t: "Across town, a typist rolls in a fresh sheet. She is already on page two.", tone: "cut",
            nr9: { p: "you", k: "socket", t: "1988. A capsule behind the wardrobe. Your kitchen is someone else's work now." } },
        ],
        clock: 14, silent: "weather",
        opts: [
          { v: "schweigen", t: "Point at the socket.", go: "weather" },
          { t: "Pull it out.", say: "Theirs.", flag: "saidTheirs88", go: "torn" },
          { v: "notieren", t: "Write her a note.", go: "paper" },
          { v: "luegen", t: "Say it's yours.", say: "It's ours. A routine test.", bond: { katrin: -1 }, flag: "saidRoutine88", go: "routine" },
        ],
      },
      weather: {
        lines: [
          { who: "nar", t: "You point. Katrin looks at it for a long time. Then, clearly, to the room:" },
          { who: "katrin", t: "They say it'll snow on Thursday." },
          { who: "nar", t: "She goes to put the kettle on." },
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
        ],
        clock: 10, silent: "drawer",
        opts: [
          { t: "Hand it to Fuchs.", end: "torn" },
          { t: "Keep it in a drawer.", go: "drawer" },
        ],
      },
      drawer: {
        lines: [ { who: "nar", t: "It goes in the kitchen drawer, with the string and the bottle opener." } ],
        end: "left",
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

  // ═══════════════════════ DEEL 2 · momenten 8–14 (1988–89) ═══════════════════════
  // Gok van de speler (strook Side by side in „Nr. 9“): S.own.guess = katrin | kessler | pohl | gerd.
  // De strook heeft vier tegels; de vierde is „None of these machines“ en staat voor Gerd.

  // ── 8 · januari 1988 · trappenhuis en meterkast, Kollwitzstraße 12 · Gerd ─────────
  // Handeling: meekijken in de meterkast (3D). Pohl schreef een Eingabe over het licht; Gerd kreeg de derde doorslag.
  // Bevestiging (keeper gerd): hij noemt het stopcontact voordat jij zegt welk.
  fuse88: {
    cast: { gerd: { n: "Gerd", fig: "fig_arbeider", key: 0xffe0a0 } },
    ends: {
      fix:   { e: { fam: 1 }, r: "The landing light stays on for eleven seconds. Gerd leaves the timer alone." },
      phone: { e: { d: 4 }, flag: "gerdPhone88", r: "He listens to your receiver for a long time. ‘Not in the house. At the exchange. Nothing a screwdriver can do.’" },
      ask:   { e: { d: 2 }, flag: "gerdTold88", bond: { gerd: 1 }, r: "‘Liebig. Abteilung 26. Lunch at one.’ He doesn't say how he knows." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "The landing, dark since Tuesday. Gerd on the stepladder, a torch under his arm." },
          { who: "gerd", t: "Herr Pohl wrote to the KWV. Three pages, with carbons. I got the third." },
          { who: "nar", t: "He climbs down and opens the meter cupboard. Seven fuses, one of them new." },
          { who: "gerd", t: "Somebody's been in here. The Post never uses a separate fuse. I always do." },
          { who: "gerd", t: "My box from seventy-six is still tidy. Theirs isn't.", if: F("gerdWired76") },
          { who: "gerd", t: "You owe me five marks from sixty-two. I keep a separate fuse for that.", if: F("gerdOwes") },
        ],
        clock: 14, silent: "torch",
        opts: [
          { v: "nachfragen", t: "Ask about the Post.", say: "The Post were in my cellar. Who sends them?", go: "post" },
          { t: "Tell him.", say: "Someone's put something in my flat, Gerd.", go: "socket" },
          { v: "schweigen", t: "Hold the torch.", go: "torch" },
        ],
      },
      torch: {
        lines: [
          { who: "nar", t: "You hold the torch. He works. Neither of you says anything for a long minute." },
          { who: "gerd", t: "You're shaking the light. Hold it where I'm working." },
        ], go: "fix",
      },
      socket: {
        lines: [
          { who: "gerd", t: "Behind the wardrobe. Bedroom side. The one nobody uses.", if: keep("gerd"),
            note: { k: "n88gerd", txt: "January 1988: Gerd named the socket behind the wardrobe before you told him which." } },
          { who: "gerd", t: "Let me guess. The kitchen. They always guess the kitchen.", if: nkeep("gerd") },
          { who: "nar", t: "It was the bedroom. You tell him so.", if: nkeep("gerd") },
          { who: "gerd", t: "Then somebody knows where you two talk. Nobody asked me to fit this one." },
        ],
        clock: 14, silent: "fix",
        opts: [
          { v: "nachfragen", t: "Ask who reads it.", say: "Who reads it, Gerd? Who types it up?", go: "post" },
          { t: "Check my telephone.", say: "Have a look at my telephone.", end: "phone" },
          { t: "Let him fix it.", go: "fix" },
        ],
      },
      post: {
        lines: [
          { who: "gerd", t: "The Post sends the Post. Somebody else reads it. Across town." },
          { who: "gerd", t: "I know a woman who knows a woman. That's all I'll say on a landing." },
        ],
        clock: 10, silent: "fix",
        opts: [
          { v: "nachfragen", t: "Ask her name.", say: "Her name, Gerd.", end: "ask" },
          { t: "Let him fix it.", go: "fix" },
        ],
      },
      fix: {
        lines: [
          { who: "nar", t: "He turns the timer. The landing light comes on. He counts under his breath." },
          { who: "gerd", t: "Eleven. Same as ever.", tone: "calm" },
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
      back:  { e: {}, fx: S => { (S.tunnel ||= {}).v5 = "back"; }, r: "The binder goes back on its shelf, spine out, the way Frau Liebig likes it. At two she comes in and straightens it anyway." },
      late:  { e: { fu: 5 }, fx: S => { (S.tunnel ||= {}).v5 = "back"; }, r: "Frau Liebig takes the binder out of your hands and puts it back, spine out. She says nothing. She types something, after you've gone." },
      page:  { e: { c: 2, d: 8 }, fx: S => { (S.tunnel ||= {}).v5 = "page"; }, r: "The order sheet goes into your inside pocket, the carbon still stapled to it. At two Frau Liebig counts the binder. She is a good counter. Today she says nothing." },
      plant: { e: { g: 2, c: -4, d: 4, fu: -10 }, fx: S => { (S.tunnel ||= {}).v5 = "plant"; }, r: "On her machine you type a call that never happened: Fuchs, an Interhotel, an envelope of West marks. Page one hundred and three. Her ribbon is fresher than yours." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "In your pigeonhole, a slip, unsigned: ‘Abt. 26. Ask for Liebig. One o'clock.’",
            if: S => S.tunnel?.v4 !== "ask" && !S.flags?.gerdTold88 },
          { who: "nar", t: "Abteilung 26. Ten to one. Frau Liebig takes off her headphones." },
          { who: "liebig", t: "Major Kessler rang. I'm at lunch from one. I'm never late back.", if: T("v4", "ask") },
          { who: "liebig", t: "You're not on my list, Genosse. I'm at lunch from one.", if: S => S.tunnel?.v4 !== "ask" },
          { who: "liebig", t: "Two hundred and twelve pages. I typed every one. You talk very little at home." },
          { who: "liebig", t: "Your wife talks about the weather. I've grown quite fond of the weather.", if: T("v4", "left") },
          { who: "liebig", t: "‘It's ours. A routine test.’ Page forty-one. Underlined, for the Oberleutnant.", if: F("saidRoutine88") },
          { who: "liebig", t: "‘Theirs.’ Page forty-one. One word. Then three days of nothing at all.", if: F("saidTheirs88") },
          { who: "liebig", t: "Seidel, Wörther Straße? Binder nine. Somebody recommended him.", if: F("tradedSeidel87") },
          { who: "nar", t: "The card on her door: ‘Lunch 13.00–13.45.’ She goes. The door stays on the latch." },
        ],
        clock: 12, silent: "binder",
        opts: [
          { t: "Open the binder.", go: "binder" },
          { v: "nachfragen", t: "Ask who ordered it.", say: "Who signed for my bedroom, Frau Liebig?", go: "who" },
        ],
      },
      who: {
        lines: [
          { who: "liebig", t: "I type, Genosse. I don't read the front page. It's bad for the typing." },
          { who: "liebig", t: "One o'clock.", tone: "cut" },
        ], go: "binder",
      },
      binder: {
        lines: [
          { who: "nar", t: "OPK „Assel“. Person concerned: you. Opened December 1987, Oberleutnant Fuchs." },
          { who: "nar", t: "Approved by Major Kessler. After his initials, in green, a question mark.",
            nr9: { p: "fuchs", k: "assel", t: "1987. OPK „Assel“, opened by Fuchs. Kessler approved it, with a question mark." } },
          { who: "nar", t: "Grounds: ‘cf. IM „Fenster“ (then GI), report of 16.9.62’. Stapled behind: the carbon." },
          { who: "nar", t: "Thin paper, gone brown at the edges. The third carbon.", tone: "cut" },
        ], go: "carbon",
      },
      carbon: {
        lines: [
          { who: "nar", t: "‘23.10, a woman with a flask. 23.50, in the street, a man with a stopwatch.’" },
          { who: "nar", t: "‘00.20, stair light at number nine, eleven (11) seconds. 00.40, a man with a key.’" },
          { who: "nar", t: "‘23.20 the subject draws the curtain by hand. Photographs: to follow.’",
            nr9: { p: "fifth", k: "fenster", t: "1962. GI „Fenster“: four visitors, one window, the curtain at 23.20. Pictures to follow." } },
          { who: "nar", t: "Every ‘e’ in ‘Fenster’ sits a hair above the line.", if: nkeep("gerd"),
            note: { k: "s62fenster", txt: "The carbon · GI „Fenster“, 16.9.62: every ‘e’ in ‘Fenster’ sits a hair above the line." } },
          { who: "nar", t: "Every ‘e’ in ‘Fenster’ sits on the line. Foot: ‘Source reported orally.’", if: keep("gerd"),
            note: { k: "s62fenster", txt: "The carbon · GI „Fenster“, 16.9.62: every ‘e’ in ‘Fenster’ sits on the line. At the foot: ‘Source reported orally. Recorded: Ltn. [illegible].’" } },
          { who: "nar", t: "Twenty to two. Down the corridor, Frau Liebig's heels." },
        ],
        clock: 14, silent: "late",
        opts: [
          { t: "Put it back.", go: "back" },
          { v: "notieren", t: "Take the order sheet.", end: "page" },
          { v: "luegen", t: "Type a transcript.", end: "plant" },
        ],
      },
      back: {
        lines: [ { who: "nar", t: "Spine out. Square to the shelf. The carbon stays where it ended up." } ],
        end: "back",
      },
      late: {
        lines: [
          { who: "nar", t: "Heels. The door. You are still standing there with the binder open." },
          { who: "liebig", t: "One forty-five.", tone: "cut" },
        ], end: "late",
      },
    },
  },

  // ── 10 · juli 1988 · Fuchs gebruikt Kessler's zus · een bank aan het Weißer See ─────
  // Gevolg: kesslerBetrayed88 / kesslerShielded88 / kesslerWarned88 / fuchsDirt (alleen met v5 page of plant).
  sister88: {
    cast: { fuchs: { n: "Fuchs", fig: "fig_burger", key: 0xf4f4f0 } },
    ends: {
      sign:   { e: { g: 6, c: -10, fu: -20 }, flag: "kesslerBetrayed88", bond: { kessler: -3 }, r: "Two sentences, your signature. In September Kessler is placed ‘at disposal’. He keeps his office. His door stays shut." },
      refuse: { e: { c: 6, fu: 20 }, flag: "kesslerShielded88", r: "Fuchs folds the blank sheet in four and puts it in his breast pocket. ‘Chapter five, then,’ he says. ‘I did so want to stop at four.’" },
      lapse:  { e: { c: 2, fu: 15 }, flag: "kesslerShielded88", r: "You don't sign. You don't ring. On Monday there is a sheet in Fuchs's machine headed ‘Chapter five’." },
      warn:   { e: { d: 8, fu: 10 }, flag: "kesslerWarned88", bond: { kessler: 2 }, r: "That night you ring Kessler from a phone box. He listens, then says: ‘The Nordhäuser is low.’ In August Gisela stops coming over." },
      dirt:   { e: { c: -2, d: 4, fu: -30 }, flag: "fuchsDirt", r: "Fuchs reads it twice, the way Kessler reads things. He tears his own sheet in half and hands you one half. ‘A receipt,’ he says." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "Weißer See, a bench, Sunday. Fuchs feeds a duck with exactly half a roll." },
          { who: "fuchs", t: "Gisela Kessler. Spandau. Day pass, twice a year. Stollen. Eggs. Lovely woman." },
          { who: "fuchs", t: "Somebody tidied her folder out of the district last year. Paper burns.", if: F("debtPaid87") },
          { who: "fuchs", t: "Crossings keep copies. Did nobody ever tell you that?", if: F("debtPaid87") },
          { who: "fuchs", t: "Her folder turned up in my review. And a slip with your name. Declined.", if: F("debtRefused87") },
          { who: "fuchs", t: "Four pages vanished. Crossings keep copies. So, I suspect, do you.", if: F("debtCopy87") },
          { who: "fuchs", t: "And a parcel for Spandau, 1976. Somebody carried it. I wonder who.", if: F("kesslerParcel") },
          { who: "fuchs", t: "Form fourteen. Two sentences. ‘Contact not reported. I was aware.’" },
          { who: "fuchs", t: "He goes quietly. You keep your district." },
        ],
        clock: 16, silent: "duck",
        opts: [
          { v: "melden", t: "Sign it.", go: "sign" },
          { t: "Refuse him.", say: "Find your sentences somewhere else.", end: "refuse" },
          { v: "drohen", t: "Show the order sheet.", say: "Your own paper, Fuchs. With a carbon on it.",
            if: T("v5", "page"), end: "dirt" },
          { v: "drohen", t: "Mention the Interhotel.", say: "Page one hundred and three, Fuchs. An Interhotel.",
            if: T("v5", "plant"), end: "dirt" },
          { v: "luegen", t: "Ask for time.", say: "Give me a week.", go: "week" },
        ],
      },
      duck: {
        lines: [
          { who: "fuchs", t: "The other half is for the next duck. One must plan." },
        ], go: "week",
      },
      sign: {
        lines: [
          { who: "nar", t: "He has a pen ready, uncapped. The sheet is typed already, but for the signature." },
          { who: "fuchs", t: "Thank you. He'd have done the same. Rather well, I expect.", tone: "whisper",
            nr9: { p: "kessler", k: "sister", t: "1988. Gisela Kessler. Two sentences, and your signature under them." } },
        ], end: "sign",
      },
      week: {
        lines: [
          { who: "fuchs", t: "A week. Of course. I'll be at my desk. I'm always at my desk." },
          { who: "nar", t: "On the tram home there is a phone box at every stop. You have seven days." },
        ],
        clock: 12, silent: "lapse",
        opts: [
          { t: "Warn Kessler tonight.", end: "warn" },
          { v: "melden", t: "Sign on Monday.", go: "sign" },
        ],
      },
      lapse: {
        lines: [ { who: "nar", t: "The week passes. Every phone box is out of order, or you walk past it." } ],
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
      signed:  { e: { g: 6, c: -10, fu: -20 }, fx: S => { (S.tunnel ||= {}).v6 = "signed"; }, r: "You sign under a figure you know is false. On the radio next morning: 98.85 per cent yes. Fuchs shakes your hand. The box goes back to Abteilung XII." },
      present: { e: { g: 3, c: -6, fu: -10 }, fx: S => { (S.tunnel ||= {}).v6 = "signed"; }, r: "Fuchs signs for you, with your own pen, and writes ‘present’ after your name. On the radio next morning: 98.85 per cent yes." },
      true:    { e: { g: -6, c: 8, d: 12, fu: 25 }, fx: S => { (S.tunnel ||= {}).v6 = "true"; }, r: "You cross out his figure and write the real one, in capitals. Fuchs folds the form without a word. In June the box is sent to Hauptabteilung IX." },
      dirt:    { e: { c: -2, d: 4, fu: -30 }, fx: S => { (S.tunnel ||= {}).v6 = "dirt"; }, r: "Fuchs reads it twice. Then he signs the form himself. Neither of you mentions the box again." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "7 May. The gym of the EOS, after six. Ballot slips in piles on the vaulting box." },
          { who: "nar", t: "Along the wall bars, people from the parish, watching. Some with notebooks." },
          { who: "pohl", t: "Ninety-seven against. The 46 was late, so I counted twice. I had the time." },
          { who: "pohl", t: "The church people counted too. Our figures agree. That's never happened before." },
          { who: "nar", t: "At the door, Fuchs, with a situation report dated 8 May. The figures are typed in." },
          { who: "fuchs", t: "Sign, and box 1977/0412 goes back to the archive. For good. My word." },
        ],
        clock: 16, silent: "present",
        opts: [
          { v: "melden", t: "Sign the form.", end: "signed" },
          { t: "Write in ninety-seven.", say: "Ninety-seven. Herr Pohl counted twice.", go: "true" },
          { v: "drohen", t: "Show him your file.", say: "Read this first. Then we'll talk figures.",
            if: S => ["page", "plant"].includes(S.tunnel?.v5), end: "dirt" },
          { v: "nachfragen", t: "Ask Pohl about 1962.", say: "Herr Pohl. September sixty-two. Your stopwatch.", go: "pohl62" },
        ],
      },
      pohl62: {
        lines: [
          { who: "pohl", t: "Twenty-two minutes, the patrol. I gave the figure to whoever asked." },
          { who: "pohl", t: "Several people asked. I shall note that you asked too.", tone: "calm",
            note: { k: "n89pohl", txt: "May 1989: Pohl gave his patrol times from 1962 ‘to whoever asked. Several people asked.’" } },
          { who: "fuchs", t: "Herr Pohl is a credit to the Wahlvorstand. And to the Reichsbahn, I'm sure." },
          { who: "pohl", t: "Thank you, Oberleutnant. I'll put that in the carbon." },
        ],
        clock: 12, silent: "present",
        opts: [
          { v: "melden", t: "Sign the form.", end: "signed" },
          { t: "Write in ninety-seven.", go: "true" },
        ],
      },
      present: {
        lines: [ { who: "nar", t: "You don't move. Fuchs takes the pen from your breast pocket and signs for you." } ],
        end: "present",
      },
      true: {
        lines: [
          { who: "nar", t: "You cross out the typed figure. ‘97’, in capitals." },
          { who: "pohl", t: "I shall make a carbon of that.", tone: "calm" },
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
      found: { e: { fam: 4, c: -2 }, fx: S => { (S.tunnel ||= {}).jens89 = "found"; }, r: "You show your card to a Vopo you don't know. He lets you through without a word. Half the street sees the card. Jens sees it too." },
      stood: { e: { c: 8, d: 12, fu: 15 }, flag: "stood89", fx: S => { (S.tunnel ||= {}).jens89 = "stood"; }, r: "You stand next to your son with a candle you didn't buy, until the lorries come. Across the street, under a lamp, someone in a good coat writes something down." },
      taken: { e: { g: 2, fam: -6 }, fx: S => { (S.tunnel ||= {}).jens89 = "taken"; }, r: "They take him with the others. At seven one call, your name on it, and Jens is out ahead of the rest. He doesn't ask who rang. He knows." },
    },
    start: "home",
    nodes: {
      home: {
        lines: [
          { who: "nar", t: "7 October. Republic Day. Flags on every balcony. Jens's bed is made." },
          { who: "katrin", t: "He went out at six. He said, to see. He took the bicycle lamp." },
          { who: "katrin", t: "His class knows what you do. Since the drawing.", if: F("essayTruth") },
          { who: "katrin", t: "He still thinks you study traffic. There's a lot of traffic tonight.", if: F("essayCover") },
          { who: "katrin", t: "In eighty-three I wrote: ‘He keeps us safe.’ He's gone to find out if it's true.", if: F("essayKatrin") },
          { who: "katrin", t: "Bring him back. I'll stop asking what you do all day.", tone: "cut" },
        ], go: "street",
      },
      street: {
        lines: [
          { who: "nar", t: "Schönhauser Allee. Candles along the church railings. Helmets at the corner." },
          { who: "nar", t: "Men in identical anoraks, each pretending not to know the others. You know them all." },
          { who: "nar", t: "By the lorries, faces you stamped at four o'clock: {L}.", if: S => ((S.tunnel?.list89?.took) || []).some(x => x !== "Jens"),
            nr9: { p: "you", k: "list89b", t: "1989. 7 October. At the church, the names from your cards, in person." } },
          { who: "nar", t: "Fuchs wrote ‘with candle’. He was right about the candle.", if: S => S.tunnel?.list89?.jens === "watch" },
          { who: "nar", t: "{N} is on the church steps, a candle in a jam jar. {N} sees you, and says nothing.",
            if: S => kidOf(S) !== "peterW",
            nr9: { p: "child", k: "candles", t: "1989. {N} on the steps of the Gethsemanekirche, with a candle. Saw you." } },
          { who: "nar", t: "{N} lifts the jar an inch.", if: S => kidOf(S) !== "peterW" && S.tunnel?.kid3 === "told" },
          { who: "nar", t: "Thomas, by the railings, has Jens by the collar and a candle in his other hand.",
            if: S => S.flags?.thomasKept84 || S.flags?.thomasWait84 },
          { who: "thomas", t: "He's yours, I think. He has your way of standing where he can see.",
            if: S => S.flags?.thomasKept84 || S.flags?.thomasWait84 },
          { who: "nar", t: "He lets go of the collar the moment you arrive.", if: F("thomasKept84") },
          { who: "nar", t: "Jens, by the railings, with the bicycle lamp switched off.",
            if: S => !(S.flags?.thomasKept84 || S.flags?.thomasWait84) },
          { who: "jens", t: "Vati. Are you working?" },
          { who: "nar", t: "At the corner, the lorries are backing in.", tone: "shake" },
        ],
        clock: 12, silent: "taken_s",
        opts: [
          { t: "Pull him out.", say: "Home. Now. Walk next to me.", go: "found" },
          { t: "Stand with him.", say: "Give me a candle.", go: "stood" },
          { v: "schweigen", t: "Step into the doorway.", go: "taken" },
        ],
      },
      found: {
        lines: [
          { who: "nar", t: "A Vopo at the corner. You take out the card. He steps aside." },
          { who: "jens", t: "So it's true.", tone: "whisper" },
        ], end: "found",
      },
      stood: {
        lines: [
          { who: "nar", t: "Someone hands you a candle. The wax runs onto your fingers." },
          { who: "jens", t: "You're shaking, Vati." },
          { who: "nar", t: "You are. So is the candle.", tone: "shake" },
        ], end: "stood",
      },
      taken: {
        lines: [
          { who: "nar", t: "You step back into a doorway. From a doorway you see everything." },
          { who: "nar", t: "Jens looks straight at yours.", tone: "cut",
            nr9: { p: "you", k: "candles", t: "1989. 7 October. A doorway on Schönhauser Allee. You watched them take Jens." } },
        ], end: "taken",
      },
      taken_s: {
        lines: [
          { who: "nar", t: "You don't move. From where you stand you can see everything. The lorries load." },
        ], end: "taken",
      },
    },
  },

  // ── 13 · zaterdag 4 november 1989 · Kessler's kantoor en de shredderkamer (bestaand `v7`) ──
  // Handeling: Kessler's bureau doorzoeken (bestaat), de doos dragen. Fuchs aan de shredder, alfabetisch. v7 = shred/home/kid/archive.
  shred89: {
    cast: { fuchs: { n: "Fuchs", fig: "fig_burger", key: 0xf4f4f0 } },
    ends: {
      shred:   { e: { c: -4, d: -10 }, fx: S => { (S.tunnel ||= {}).folder89 = "shred"; }, r: "The machine takes your report in strips. The photographs jam it. You tear them by hand. Your own face goes into the sack in four pieces." },
      fuchs:   { e: { c: -2, d: -10, fu: 5 }, fx: S => { (S.tunnel ||= {}).folder89 = "shred"; }, r: "Fuchs feeds it in himself, page by page, and minutes each page in triplicate. Your report takes four minutes. The photographs jam it twice." },
      home:    { e: { c: 2, d: 6 }, fx: S => { (S.tunnel ||= {}).folder89 = "home"; }, r: "It fits in your briefcase if you leave out your sandwiches. On the tram a woman asks you to hold her placard while she finds her ticket. You hold both." },
      kid:     { e: { c: 8, d: 10 }, fx: S => { (S.tunnel ||= {}).folder89 = "kid"; }, r: "At the post office on Prenzlauer Allee you write {N}'s name on brown paper. The clerk weighs it. ‘Printed matter?’ ‘Yes,’ you say." },
      archive: { e: { c: 4 }, fx: S => { (S.tunnel ||= {}).folder89 = "archive"; }, r: "You put it back under the desk, square to the wall. One day people will come up these stairs to read. You hope it's someone careful." },
    },
    start: "desk",
    nodes: {
      desk: {
        lines: [
          { who: "nar", t: "Saturday. Kessler's office, unlocked. The desk is clear but for a note in green." },
          { who: "nar", t: "‘Gone to the dacha. The Nordhäuser is in the cupboard. — K.’",
            nr9: { p: "kessler", k: "gone", t: "1989. ‘Gone to the dacha.’ Green ink. The Nordhäuser in the cupboard." } },
          { who: "nar", t: "Under the desk, square to the wall: box 1977/0412." },
          { who: "nar", t: "It came back from Hauptabteilung IX on Thursday. Nobody there had time.", if: T("v6", "true") },
          { who: "nar", t: "It came up from Abteilung XII on Thursday, on Kessler's signature.", if: S => S.tunnel?.v6 !== "true" },
          { who: "nar", t: "The shredders downstairs have run since Thursday. You can hear them in your teeth." },
        ], go: "machine",
      },
      machine: {
        lines: [
          { who: "nar", t: "The shredder room. Fuchs in shirtsleeves, feeding files in, alphabetical." },
          { who: "fuchs", t: "I've reached K. Kessler would appreciate that. He liked order." },
          { who: "fuchs", t: "Candles suit you. I wrote it down on the seventh. Then I fed it in.", if: F("stood89") },
          { who: "fuchs", t: "Destruction is minuted, in triplicate. The minutes are not for destroying." },
          { who: "fuchs", t: "My thesis went through at nine. Chapter four took eleven minutes. It jammed once.",
            nr9: { p: "fuchs", k: "shred", t: "1989. Fuchs at the shredder, alphabetical. Chapter four took eleven minutes." } },
          { who: "fuchs", t: "It isn't over, Genosse. It's being filed. Somebody will need careful people." },
          { who: "fuchs", t: "Is that your box? Give it here. It's quicker with two." },
        ],
        clock: 14, silent: "hold",
        opts: [
          { t: "Feed it in yourself.", end: "shred" },
          { v: "luegen", t: "Take it home.", say: "Not this one. It's going to Abteilung XII.", go: "home" },
          { t: "Post it to {N}.", go: "kid" },
          { t: "Leave it for the archive.", say: "Leave it. Somebody should read it one day.", go: "archive" },
        ],
      },
      hold: {
        lines: [
          { who: "fuchs", t: "You're holding it like a cat. It won't bite. Not any more." },
          { who: "nar", t: "The machine whines empty, waiting." },
        ],
        clock: 10, silent: "taken",
        opts: [
          { t: "Feed it in yourself.", end: "shred" },
          { v: "luegen", t: "Take it home.", go: "home" },
          { t: "Post it to {N}.", go: "kid" },
        ],
      },
      taken: {
        lines: [ { who: "nar", t: "Fuchs lifts the box out of your arms. ‘Quicker with two,’ he says, and does it alone." } ],
        end: "fuchs",
      },
      home: {
        lines: [
          { who: "fuchs", t: "Abteilung XII. Of course. Do give them my regards. Nobody else will be in." },
        ], end: "home",
      },
      kid: {
        lines: [
          { who: "nar", t: "You walk past the shredder room with the box under your arm. Fuchs doesn't look up." },
          { who: "fuchs", t: "Mind the stairs. They're very full today.", tone: "whisper" },
        ], end: "kid",
      },
      archive: {
        lines: [
          { who: "fuchs", t: "Somebody careful. Yes. I was thinking the same about myself." },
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
    },
    ends: {
      quiet: { e: { fam: 1 }, fx: S => { (S.tunnel ||= {}).reveal89 = "quiet"; }, r: "You say nothing. The landing light clicks off. You count to eleven before you move." },
      asked: { e: { d: 2 }, fx: S => { (S.tunnel ||= {}).reveal89 = "asked"; }, r: "One question, one answer. The rest stays where it is." },
      all:   { e: { c: 4, d: 4 }, flag: "heardAll89", fx: S => { (S.tunnel ||= {}).reveal89 = "all"; }, r: "It takes until two. The kettle is filled twice. Nobody writes anything down." },
      named: { e: { c: 2, d: 6 }, flag: "namedWriter89", fx: S => { const k = S.own?.keeper; (S.tunnel ||= {}).reveal89 = "named"; (S.bond ||= {})[k] = (S.bond[k] || 0) + 1; }, r: "You said it first. Nobody has to say it twice." },
      wrong: { e: { fam: -2, d: 2 }, flag: "wrongWriter89", fx: S => { const g = S.own?.guess; (S.tunnel ||= {}).reveal89 = "wrong"; if (g) (S.bond ||= {})[g] = (S.bond[g] || 0) - 2; }, r: "You said it aloud on a landing. By Monday the wrong person has heard." },
    },
    start: "door",
    nodes: {
      door: {
        lines: [
          { who: "nar", t: "A postcard on the mat, West German stamp: ‘Sand still weighs one point six tonnes. — T.’", if: F("thomasGone84") },
          // Pohl
          { who: "nar", t: "Herr Pohl on the landing, with a shoebox tied with string.", if: keep("pohl") },
          { who: "pohl", t: "Somebody should have these who isn't them. Twenty-seven years. All carbons.", if: keep("pohl") },
          // Gerd
          { who: "nar", t: "Gerd at your door, no toolbag, a cigarette down to his fingers. He won't come in.", if: keep("gerd") },
          { who: "gerd", t: "I had your name in sixty-two. Never found out what it was for.", if: keep("gerd") },
          // Kessler
          { who: "nar", t: "Under your door, a note in green ink. Then the telephone rings.", if: keep("kessler") },
          { who: "kessler", t: "It's me. The dacha has a telephone. I never told the office.", if: keep("kessler") },
          // Katrin
          { who: "nar", t: "Katrin at the kitchen table, typing. When you come in she puts the cover on.", if: keep("katrin") },
          { who: "nar", t: "On the wardrobe, where her typewriter case stood, a pale square in the dust.", if: keep("katrin") },
          { who: "katrin", t: "Is that the box? Keep it away from the stove. Tea?", if: S => keep("katrin")(S) && S.tunnel?.folder89 === "home" },
          { who: "katrin", t: "Tea?", if: S => keep("katrin")(S) && S.tunnel?.folder89 !== "home" },
        ],
        clock: 16, silent: "quiet",
        opts: [
          { t: "Say the name.", if: S => !!S.own?.guess, go: "name" },
          { v: "schweigen", t: "Say nothing.", go: "quiet" },
          { v: "nachfragen", t: "Ask one question.", say: "Why?", go: "why" },
          { t: "Ask for all of it.", say: "From the beginning. All of it.", go: "all" },
        ],
      },
      name: {
        lines: [
          { who: "nar", t: "You say the name before anyone else can. You had laid the carbons side by side.",
            if: S => S.own?.guess === S.own?.keeper,
            nr9: { p: "you", k: "knew", t: "1989. You said the name first. You had laid the carbons side by side." } },
          { who: "pohl", t: "Yes. I'd have been disappointed otherwise.", if: S => keep("pohl")(S) && S.own?.guess === "pohl" },
          { who: "gerd", t: "Took you long enough. I can't even type.", if: S => keep("gerd")(S) && S.own?.guess === "gerd" },
          { who: "kessler", t: "Good. I trained you for that. I'd hoped not to be the exercise.", if: S => keep("kessler")(S) && S.own?.guess === "kessler" },
          { who: "katrin", t: "I wondered when. I'd have told you, if you'd ever asked at home.", if: S => keep("katrin")(S) && S.own?.guess === "katrin" },
          { who: "nar", t: "You say a name. It isn't the one standing in front of you.", if: S => S.own?.guess !== S.own?.keeper },
        ],
        opts: [
          { v: "schweigen", t: "Let them answer.", if: S => S.own?.guess === S.own?.keeper, end: "named" },
          { v: "schweigen", t: "Let them answer.", if: S => S.own?.guess !== S.own?.keeper, go: "wrong" },
        ],
      },
      wrong: {
        lines: [
          { who: "pohl", t: "No. Though I can see why you'd think so. I'd have thought so too.", if: keep("pohl") },
          { who: "gerd", t: "Wrong fuse.", if: keep("gerd") },
          { who: "kessler", t: "No. Write that one off. And never say it to them.", if: keep("kessler") },
          { who: "katrin", t: "No. It was me. You'd have liked it better the other way.", if: keep("katrin") },
        ], end: "wrong",
      },
      quiet: {
        lines: [
          { who: "nar", t: "Pohl holds out the box. You take it. He goes back to his door.", if: keep("pohl") },
          { who: "nar", t: "Gerd waits, then goes down at an ordinary pace. At the door he turns, and doesn't.", if: keep("gerd") },
          { who: "kessler", t: "Quite right. Not on the telephone. Good night.", if: keep("kessler") },
          { who: "nar", t: "You drink the tea. It's very good tea. She has always made very good tea.", if: keep("katrin") },
          { who: "nar", t: "You asked nothing. The fifth page stays as it was.",
            nr9: { p: "fifth", k: "silent", t: "1989. You asked nothing." } },
        ], end: "quiet",
      },
      why: {
        lines: [
          { who: "pohl", t: "You were the only one who ever said goodnight. I wrote that down too.", if: keep("pohl"),
            nr9: { p: "fifth", k: "why", t: "Pohl: ‘You were the only one who ever said goodnight.’" } },
          { who: "gerd", t: "They gave me a choice. I took the one with daylight in it.", if: keep("gerd"),
            nr9: { p: "fifth", k: "why", t: "Gerd: ‘They gave me a choice. I took the one with daylight in it.’" } },
          { who: "kessler", t: "So it stayed in the building. A building can be told to forget.", if: keep("kessler"),
            nr9: { p: "fifth", k: "why", t: "Kessler: ‘So it stayed in the building.’" } },
          { who: "katrin", t: "They asked me to keep an eye on you. I said I'd keep both. I did.", if: keep("katrin"),
            nr9: { p: "fifth", k: "why", t: "Katrin: ‘They asked me to keep an eye on you. I said I'd keep both.’" } },
        ], end: "asked",
      },
      all: {
        lines: [
          // Pohl
          { who: "pohl", t: "Reichsbahn security asked, in 1960. Somebody listened to me, at last.", if: keep("pohl") },
          { who: "pohl", t: "That night I timed the patrol, then you. I took the pictures. Nobody read my letters.", if: keep("pohl"),
            nr9: { p: "fifth", k: "night", t: "Pohl: ‘I timed the patrol, then you. I took the pictures. Nobody read my letters.’" } },
          // Gerd
          { who: "gerd", t: "Two days in Keibelstraße, sixty-one. Then a man with a form. I can't type.", if: keep("gerd") },
          { who: "gerd", t: "The light was for the tunnel. And for them. Eleven seconds.", if: keep("gerd") },
          { who: "gerd", t: "I never held a camera. Ask who gave the pictures their number.", if: keep("gerd"),
            nr9: { p: "fifth", k: "night", t: "Gerd: ‘The light was for the tunnel. And for them. I never held a camera.’" } },
          { who: "gerd", t: "I gave you Liebig. I wanted you to find the carbon.", if: S => keep("gerd")(S) && S.flags?.gerdTold88 },
          // Kessler
          { who: "kessler", t: "I took the pictures myself, from a doorway. Then I posted them to myself.", if: keep("kessler") },
          { who: "kessler", t: "Registered. In sixty-two you could still trust the Post.", if: keep("kessler") },
          { who: "kessler", t: "If it was on file, it was mine to keep. I kept it for you. Not on you.", if: keep("kessler"),
            nr9: { p: "fifth", k: "night", t: "Kessler: ‘I took the pictures. If it was on file, it was mine to keep.’" } },
          { who: "kessler", t: "You signed, in eighty-eight. I'd have typed it myself. Don't apologise.", if: S => keep("kessler")(S) && S.flags?.kesslerBetrayed88 },
          // Katrin
          { who: "katrin", t: "The typing pool, October sixty-one. A man asked if we'd like a flat. I said yes.", if: keep("katrin") },
          { who: "katrin", t: "A man gave me a camera. I went across the road after the flask. I saw you.", if: keep("katrin"),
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
    ends: { go: { e: {}, r: "Schönhauser Allee is ten minutes on foot. Tonight it takes twenty, and nobody is going the other way." } } };
  C.start = "street";
}
