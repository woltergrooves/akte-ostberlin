// ===================== Hoofdlijn 2.0 · Akte II · scripts writers' room (zie AKTE2-WR.md) =====================
// Concept: nog niet geïmporteerd. Formaat als talks1.js (`ends`, `nr9`, `wit`).
// Nieuw voor de bouw: cast `n` en `fig` mogen "{N}" / een functie van S zijn (het kind heeft vier varianten);
// ctx levert {N} (voornaam kind), {D} (de dode), {R} (rang speler).
import { kidOf } from "./quest.js";
const K = (...ks) => S => ks.includes(kidOf(S));
const keep = k => S => S.own?.keeper === k;

export const TALKS2 = {
  // ── 1 · april 1976 · het kind (vier varianten) ─────────────────────────────────
  // monika: registratuur · peterE: balie · peterW: patrouillewagen bij de Bernauer Straße · sabine: Pionierskamer
  counter76: {
    cast: { kid: { n: "{N}", fig: S => kidOf(S).endsWith("a") ? "fig_burgeres" : "fig_burger", key: 0xe8e0d0 } },
    ends: {
      lie:  { e: { g: 2, c: -4 }, r: "{N} writes it down, word for word, and says thank you. Nobody has thanked you for that version before." },
      file: { e: { g: 4, c: -6 }, flag: "kidFiled76", r: "A card goes in your cupboard, under „Frage“. {N} doesn't know it exists. That is what cards are for." },
      meet: { e: { c: 3, d: 6 }, flag: "kidMeet76", r: "‘Thursday. Kollwitzplatz, by the sandpit.’ {N} looks at you as if you'd spoken Russian, and nods." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "The Registry counter. A young woman in a neat collar, FDJ badge, a typist's hands.", if: K("monika") },
          { who: "kid", t: "Monika Wendt. I've typed for this building since March, Genosse Oberleutnant.", if: K("monika") },
          { who: "kid", t: "My father died on duty in September 1962. I'd like the page that says how.", if: K("monika") },
          { who: "nar", t: "The front desk. A boy of fifteen, cap in both hands, a slip with an address.", if: K("peterE") },
          { who: "kid", t: "Peter Brenner. It says ‘accident, Bernauer Straße’ on the certificate.", if: K("peterE") },
          { who: "kid", t: "You can't have an accident on Bernauer Straße. It's a wall.", if: K("peterE"), tone: "cut" },
          { who: "nar", t: "A patrol car at the barrier. In the back: a boy in jeans, a West Berlin day visa.", if: K("peterW") },
          { who: "nar", t: "On his knees, tulips. The Vopo has kept him an hour. They are wilting.", if: K("peterW") },
          { who: "kid", t: "I only wanted to see the house. Number nine. My father died behind it.", if: K("peterW") },
          { who: "nar", t: "The Pioneer room. A girl of thirteen, red scarf, an exercise book held like a shield.", if: K("sabine") },
          { who: "kid", t: "‘My father, a hero of our border.’ The competition closes in May, Genosse.", if: K("sabine") },
          { who: "kid", t: "The others all have one real detail. I've only got the newspaper.", if: K("sabine") },
        ],
        clock: 14, silent: "wait",
        opts: [
          { v: "nachfragen", t: "Ask who sent them.", say: "Who gave you my name?", go: "who" },
          { t: "Ask what they know.", say: "What have you been told?", go: "know" },
          { v: "schweigen", t: "Let them talk.", go: "know" },
        ],
      },
      wait: {
        lines: [
          { who: "nar", t: "You say nothing. People fill a silence. {N} fills this one." },
        ], go: "know",
      },
      who: {
        lines: [
          { who: "kid", t: "A woman at number nine. Herta Schulz. She keeps the cellar keys." },
          { who: "kid", t: "She said: ask for the one who wrote it down.", note: { k: "n76herta", txt: "April 1976: Herta Schulz sent {N} to you. ‘Ask for the one who wrote it down.’" } },
        ], go: "know",
      },
      know: {
        lines: [
          { who: "kid", t: "That it was at night. That there were shots. That someone was watching.",
            note: { k: "n76watch", txt: "April 1976: {N} has heard ‘someone was watching’ that night. Everybody in the street looks at the same window." }, nr9: { p: "child", k: "know", t: "1976. {N} knows: night, shots, and that ‘someone was watching’." } },
          { who: "kid", t: "Nobody will say from where. Everybody in that street looks at the same window." },
          { who: "kid", t: "The Registry has a form for a lost pass. There's no form for this.", if: K("monika") },
          { who: "kid", t: "I don't want a medal. I want one page.", if: K("monika", "peterE") },
          { who: "kid", t: "I don't want anything. I want to stand at the house for five minutes.", if: K("peterW") },
          { who: "kid", t: "One true sentence. The jury can tell.", if: K("sabine") },
        ],
        clock: 16, silent: "silentEnd",
        opts: [
          { v: "luegen", t: "Give the official version.", say: "There's a version. It was in Neues Deutschland.", end: "lie",
            nr9: { p: "child", k: "you76", t: "1976. You gave {N} the newspaper's version. {N} thanked you." } },
          { v: "melden", t: "Close it. Then file it.", say: "The matter is closed. You'll get a letter.", end: "file",
            nr9: { p: "child", k: "you76", t: "1976. ‘The matter is closed.’ {N} was given a card, and didn't know it." } },
          { t: "Meet off the books.", say: "Not here. Thursday, Kollwitzplatz. The sandpit.", end: "meet",
            nr9: { p: "child", k: "you76", t: "1976. You told {N}: not here. Thursday, by the sandpit." } },
        ],
      },
      silentEnd: {
        lines: [
          { who: "kid", t: "I'll take that as a no. I'll ask somebody else. There's always somebody else." },
          { who: "nar", t: "{N} folds the question away. Neatly. Like something to be kept." },
        ], end: "file",
      },
    },
  },

  // ── 2 · april 1976 · thuis · Katrin strijkt ─────────────────────────────────────
  // Zaadje (alle saves): de Erika staat op tafel, ‘voor de Volkssolidarität’. Bevestiging (keeper katrin): ze kent de naam.
  iron76: {
    cast: { katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff } },
    ends: {
      told:  { e: { fam: 2, d: 1 }, r: "She irons a crease into a small shirt and doesn't take it out." },
      work:  { e: { fam: -2 }, r: "‘Work,’ she says, the way you'd repeat a price." },
      lied:  { e: { fam: -1, d: 2 }, r: "‘All night,’ she says. Then: ‘Shall I wash the thermos?’ She keeps the shirt flat." },
      asked: { e: { fam: 1 }, r: "The Erika goes back in its case. The case goes back on the wardrobe. She doesn't lock it. She never has." },
    },
    start: "iron",
    nodes: {
      iron: {
        lines: [
          { who: "nar", t: "Kitchen, nine o'clock. Jens asleep. Berliner Rundfunk low on the radio, steam off the board." },
          { who: "nar", t: "On the table, her Erika, cover off. A half-typed sheet. Lists for the Volkssolidarität." },
          { who: "katrin", t: "You've buttered the same slice twice. Something happened at work." },
        ],
        clock: 12, silent: "quiet",
        opts: [
          { t: "Tell her.", say: "Someone came asking about September '62.", go: "tell" },
          { v: "luegen", t: "Say it's nothing.", say: "Nothing. Work.", go: "work" },
          { v: "nachfragen", t: "Ask about the typing.", say: "What are you typing at nine at night?", go: "typing" },
        ],
      },
      quiet: {
        lines: [
          { who: "katrin", t: "All right. I'll do the shirts. You do the silence. We're both good at our jobs." },
        ], end: "work",
      },
      work: {
        lines: [
          { who: "katrin", t: "Work." },
          { who: "nar", t: "She turns the shirt over and irons the side that was already done." },
        ], end: "work",
      },
      typing: {
        lines: [
          { who: "katrin", t: "Pensioners in Kollwitzstraße who need coal carried up. Thirty-eight names." },
          { who: "katrin", t: "Three carbons. I keep the third. Somebody in this house should.", note: { k: "n76erika", txt: "April 1976: Katrin types lists at night on her Erika, ‘for the Volkssolidarität’. Three carbons; she keeps one." } },
          { who: "katrin", t: "Now. The slice of bread." },
        ],
        opts: [
          { t: "Tell her.", say: "Someone came asking about September '62.", go: "tell" },
          { t: "Leave it there.", say: "It was a long day. That's all.", end: "asked" },
        ],
      },
      tell: {
        lines: [
          { who: "katrin", t: "{N}.", if: keep("katrin"), tone: "cut",
            note: { k: "n76name", txt: "April 1976: Katrin said the name {N} before you did. ‘You said it in your sleep.’" } },
          { who: "katrin", t: "You said it in your sleep. Twice this week.", if: keep("katrin") },
          { who: "nar", t: "She says it the way she'd read out a price.", if: keep("katrin") },
          { who: "katrin", t: "Who? Don't make that face. A name is the least of it.", if: S => !keep("katrin")(S) },
          { who: "nar", t: "You tell her. {N}.", if: S => !keep("katrin")(S) },
          { who: "katrin", t: "Someone stood at that window in '62. I'm not asking who. I can count." },
        ],
        clock: 14, silent: "noAnswer",
        opts: [
          { t: "Say yes.", say: "I was at the window. It was my job.", bond: { katrin: 1 }, end: "told" },
          { v: "luegen", t: "Say no.", say: "I was at the office all night.", bond: { katrin: -1 }, end: "lied",
            note: { k: "n76liedK", txt: "April 1976: you told Katrin you were at the office all night in September '62. She brought you coffee at 23.10." } },
        ],
      },
      noAnswer: {
        lines: [
          { who: "katrin", t: "Twenty-three ten. Muckefuck in a thermos. I know which stairs I climbed." },
        ], end: "work",
      },
    },
  },

  // ── 3 · juli 1976 · Kessler's la, tien voor vier ───────────────────────────────
  // Na de 3D-zoektocht (`search folder`, bestaat). De foto's. Kessler komt om vier.
  drawer76: {
    cast: { kessler: { n: "Kessler", fig: "fig_officier", key: 0xf3e6c4 } },
    ends: {
      copy:   { e: { c: 3, d: 8 }, flag: "folderCopy", r: "Nine minutes, two typing errors you leave in. The copy goes behind the boiler. On your desk at five, in green: ‘Friday, lunch. A small favour. K.’" },
      photo:  { e: { c: 2, d: 10 }, flag: "photoKept", r: "One print, 9 × 13, behind the Party card in your wallet. Three left. On your desk at five, in green: ‘Friday, lunch. A small favour. K.’" },
      back:   { e: { g: 1, d: 1 }, r: "Kessler squares the folder on the blotter, a quarter turn. He says nothing, and sees. On your desk at five: ‘Friday, lunch. K.’" },
      caught: { e: { g: -1, d: 2 }, flag: "folderSeen", r: "He drinks his, then yours. ‘Now it's a family matter,’ he says, and puts the folder back himself." },
      ask:    { e: { g: -2, d: 4 }, flag: "folderAsk", r: "He drains both glasses. ‘Alone, fourteen years. It was restful.’" },
    },
    start: "folder",
    nodes: {
      folder: {
        lines: [
          { who: "nar", t: "Ten to four. The grey folder: your report, the post-mortem, a list of names." },
          { who: "nar", t: "On the cover, in green ink, ‘K.’ and a date. Kessler initials everything in green." },
          { who: "nar", t: "Your report is the file copy. Beside ‘The Dienststelle was informed’: 00.40, in pencil." },
          { who: "nar", t: "Under the list, an envelope. Typed: ‘Z. Hd. Hptm. Kessler. Persönlich.’ Postmark 17.9.62." },
          { who: "nar", t: "No sender. The ‘e’ in ‘Kessler’ sits a hair below the line.", if: S => !keep("gerd")(S),
            note: { k: "n76env", txt: "July 1976: an envelope in Kessler's drawer, posted 17.9.62, no sender. Typed. The ‘e’ in ‘Kessler’ sits low." } },
          { who: "nar", t: "No sender. Typed, clean, every letter on the line.", if: keep("gerd"),
            note: { k: "n76env", txt: "July 1976: an envelope in Kessler's drawer, posted 17.9.62, no sender. Typed, every letter level." } },
        ],
        go: "prints",
      },
      prints: {
        lines: [
          { who: "nar", t: "Four prints, Wolfen paper, no flash. Grain like sand." },
          { who: "nar", t: "A window on the third floor. A man in it. You.", tone: "cut",
            nr9: { p: "you", k: "photos", t: "1976. Four photographs of you at the window of flat 3. Taken from the street." } },
          { who: "nar", t: "Taken from across the street, from below. On the last one your hand is on the curtain." },
          { who: "nar", t: "On the back of that one, a small tick in green ink.", if: keep("kessler"),
            note: { k: "n76tick", txt: "July 1976: a green-ink tick on the back of the photograph where your hand is on the curtain." } },
          { who: "nar", t: "Somewhere down the corridor a typewriter stops. Then starts again." },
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
          { who: "nar", t: "Four o'clock. The door. Kessler, smelling of meeting and cold coffee." },
          { who: "kessler", t: "Two hours on the harvest. We resolved to harvest. Minutes to follow." },
          { who: "nar", t: "He looks at the drawer. He looks at you. The folder is on his blotter." },
          { who: "kessler", t: "You opened my drawer." },
        ],
        clock: 12, silent: "pour",
        opts: [
          { v: "nachfragen", t: "Ask about the photos.", say: "Who sent you these? In 1962?", bond: { kessler: -1 }, go: "photos" },
          { v: "luegen", t: "Say it was open.", say: "It was open. I was looking for the stamp pad.", go: "lie" },
          { v: "schweigen", t: "Say nothing.", go: "pour" },
        ],
      },
      photos: {
        lines: [
          { who: "kessler", t: "The post sent them. The post sends a lot of things. I keep what's addressed to me." },
          { who: "kessler", t: "Fourteen years in a drawer. Nobody asked. Now somebody has. Noted." },
        ], go: "pourAsk",
      },
      lie: {
        lines: [
          { who: "kessler", t: "On the left since 1958. You've used it. Try a better lie." },
        ], go: "pour",
      },
      pour: {
        lines: [
          { who: "nar", t: "He takes the Nordhäuser from the filing cabinet, two glasses, pours." },
          { who: "kessler", t: "Sit. Now we both know what's in the drawer." },
          { who: "kessler", t: "Friday, over lunch, I'll ask you a favour. Small. A parcel." },
        ],
        end: "caught",
      },
      pourAsk: {
        lines: [
          { who: "nar", t: "He takes the Nordhäuser from the filing cabinet. Two glasses. He pours." },
          { who: "kessler", t: "Friday, over lunch, I'll ask you a favour. Small. A parcel." },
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
      leave:  { e: { c: 2 }, flag: "kesslerParcel", r: "Behind you a clasp opens and shuts. On Monday Kessler calls you by your first name, once, by mistake." },
      talk:   { e: { c: 1, d: 3 }, flag: "kesslerParcel", r: "She takes the parcel and goes to the S-Bahn without looking back, as he taught her. Kessler never asks how it went." },
      look:   { e: { d: 2 }, flag: "kesslerParcel", r: "You wrap it up again, badly. She notices. She says nothing." },
      checked: { e: { g: 1 }, flag: "kesslerParcel", r: "On Monday Kessler asks one word: ‘Routine?’ You say yes. He writes it down." },
      report: { e: { g: 6, c: -8 }, flag: "kesslerReported76", r: "At Friedrichstraße the next month she is turned back, no reason given. Kessler never asks you for anything again." },
    },
    start: "bench",
    nodes: {
      bench: {
        lines: [
          { who: "nar", t: "The parcel: a shoebox in Neues Deutschland. ‘She'll be on the bench. Don't speak to her.’" },
          { who: "nar", t: "She is. Grey hair, a camel coat. A West Berlin day visa folded in her glove." },
          { who: "nar", t: "She has his eyes. Round them, the same tiredness, in a better coat." },
          { who: "gisela", t: "He said you wouldn't speak. He says that about the ones he trusts." },
        ],
        clock: 12, silent: "walk",
        opts: [
          { v: "schweigen", t: "Leave it. Walk on.", go: "walk" },
          { t: "Sit with her.", say: "He worries. I'll sit for a minute.", bond: { kessler: 1 }, go: "sit" },
          { v: "nachfragen", t: "Look inside first.", go: "look" },
          { v: "melden", t: "Ask for her papers.", say: "Your papers, please. Routine.", bond: { kessler: -3 }, go: "papers" },
        ],
      },
      walk: {
        lines: [
          { who: "nar", t: "You put the box down beside her and walk on, past the sandpit, as instructed." },
        ], end: "leave",
      },
      look: {
        lines: [
          { who: "nar", t: "Behind a tree, you open it. Spreewald gherkins in a jar. A photograph:" },
          { who: "nar", t: "two children on a beach, Ahlbeck 1929. The boy holds a spade like a rifle." },
        ], end: "look",
      },
      sit: {
        lines: [
          { who: "gisela", t: "Does he still eat standing up? At the window, like a horse?" },
          { who: "gisela", t: "He wrote to me once about work. Once in thirty years. September '62.",
            nr9: { p: "kessler", k: "letter62", t: "1962. Kessler wrote to his sister once about work: September '62." } },
          { who: "gisela", t: "Four lines. ‘A bad night at work. Someone dead who needn't be. I kept my head.’",
            note: { k: "n76letter", txt: "July 1976: Kessler's sister, Frau Brandes. His only letter about work, Sept. 1962: ‘Someone dead who needn't be. I kept my head.’" } },
          { who: "gisela", t: "I read it twice. I kept it. Don't tell him." },
        ],
        clock: 12, silent: "go",
        opts: [
          { v: "nachfragen", t: "Ask what she thinks.", say: "What do you think he meant?", go: "meant" },
          { t: "Say he's well.", say: "He eats standing up. He's well.", bond: { kessler: 1 }, go: "go" },
        ],
      },
      meant: {
        lines: [
          { who: "gisela", t: "I never asked. In our family you don't ask. You pour." },
        ], end: "talk",
      },
      go: {
        lines: [
          { who: "gisela", t: "Good. Tell him I didn't speak to you. He'll believe it. He wants to." },
        ], end: "talk",
      },
      papers: {
        lines: [
          { who: "nar", t: "She hands them over without surprise. Day visa, valid to midnight. In order." },
          { who: "gisela", t: "He said you were careful. He didn't say of what." },
        ],
        opts: [
          { v: "melden", t: "Write the contact up.", end: "report" },
          { t: "Hand them back.", say: "In order. Good day, Frau Brandes.", end: "checked" },
        ],
      },
    },
  },

  // ── 5 · november 1976 · Kreisdienststelle · Biermann, de lijst ─────────────────
  list76: {
    cast: { kessler: { n: "Kessler", fig: "fig_officier", key: 0xf3e6c4 } },
    ends: {
      full:  { e: { g: 5, c: -6, fam: -3 }, flag: "thomasListed", r: "Twenty-six names go up. Kessler counts them twice and stops at the fourth from the bottom. He says nothing." },
      gap:   { e: { c: 4, d: 10 }, flag: "thomasCovered", r: "‘Twenty-five. The turbine shop is shrinking.’ Kessler files it. Your ribbon is fresher than the IM's. Anyone with both would see." },
      first: { e: { fam: 2, g: -1 }, flag: "thomasAsk", r: "The copy goes in your inside pocket. It weighs nothing. You feel it all the way to Lychener Straße." },
    },
    start: "stairs",
    nodes: {
      stairs: {
        lines: [
          { who: "nar", t: "23 November. Kessler on the stairs, a folder under his arm and a Bockwurst in his hand." },
          { who: "kessler", t: "Did you watch Cologne? Don't answer. Half the district watched Cologne." },
          { who: "kessler", t: "Friday on ARD, the whole concert. Nobody in this building has slept since." },
          { who: "kessler", t: "Bergmann-Borsig. Somebody's copying the writers' letter in the turbine shop." },
          { who: "kessler", t: "The IM's sent the list. Identify the signatories. By Friday. Before lunch." },
        ], go: "list",
      },
      list: {
        lines: [
          { who: "nar", t: "Fourth carbon, onion-skin, barely legible. Even the protest has copies." },
          { who: "nar", t: "The writers' letter, then a column of names from the turbine shop." },
          { who: "nar", t: "Fourth from the bottom, in a draughtsman's neat capitals: your surname.", tone: "cut",
            nr9: { p: "thomas", k: "signed", t: "1976. Thomas signed for Biermann. Fourth from the bottom, in capitals." } },
          { who: "kessler", t: "You've gone the colour of the paper.", if: S => S.bond?.kessler > 0 },
          { who: "kessler", t: "Problem?", if: S => !(S.bond?.kessler > 0) },
        ],
        clock: 14, silent: "friday",
        opts: [
          { v: "melden", t: "Pass it on, complete.", say: "No problem. All twenty-six by Friday.", end: "full" },
          { v: "luegen", t: "Retype it without him.", say: "The carbon's bad. I'll retype it clean.", end: "gap" },
          { t: "Talk to him first.", say: "One name needs checking. I'll check it.", go: "check" },
          { v: "nachfragen", t: "Ask who the IM is.", say: "Who's the source in the turbine shop?", go: "source" },
        ],
      },
      source: {
        lines: [
          { who: "kessler", t: "A man who likes turbines and doesn't like your brother's handwriting." },
          { who: "kessler", t: "That's all you get. That's all I'd want to know, in your place." },
          { who: "nar", t: "Kessler finishes the Bockwurst. He doesn't look at the paper." },
        ],
        opts: [
          { v: "melden", t: "Pass it on, complete.", end: "full" },
          { v: "luegen", t: "Retype it without him.", end: "gap" },
          { t: "Talk to him first.", go: "check" },
        ],
      },
      check: {
        lines: [
          { who: "kessler", t: "A name off a list is a story. Berlin hates stories." },
          { who: "kessler", t: "Check it. If you're still checking on Friday, I'll check it for you." },
        ], end: "first",
      },
      friday: {
        lines: [
          { who: "kessler", t: "Friday, then. Complete." },
        ], end: "full",
      },
    },
  },

  // ── 6 · november 1976 · Lychener Straße 40 · Thomas ────────────────────────────
  // Aankomen (3D): het kind komt net de voordeur uit, kijkt naar jou, loopt door.
  tenth76: {
    cast: { thomas: { n: "Thomas", fig: "fig_burger", key: 0xffc98a } },
    ends: {
      off:   { e: { fam: -4, g: 2 }, r: "‘You've never helped me, Herr Oberleutnant. You've managed me.’ He goes back to his tenth of a millimetre." },
      deal:  { e: { c: -3, d: 6 }, flag: "thomasDeal", r: "‘A trade,’ says Thomas, and shakes your hand. He has never shaken your hand before." },
      truth: { e: { fam: 5, c: 4, d: 10 }, flag: "thomasTruth", r: "He sharpens his pencil, very slowly, to a point that would go through the paper." },
      none:  { e: { fam: -1 }, r: "He holds the door a second longer than he needs to. Neither of you says why." },
    },
    start: "table",
    nodes: {
      table: {
        lines: [
          { who: "nar", t: "Lychener Straße 40, fourth floor. On the stairs you passed {N} coming down." },
          { who: "nar", t: "Thomas at the kitchen table, drawing a turbine blade to a tenth of a millimetre." },
          { who: "thomas", t: "{N} was here. Says you were ‘very correct’. I laughed. I shouldn't have.", if: S => !S.flags?.kidMeet76 },
          { who: "thomas", t: "{N} was here. Says you said ‘Thursday’. I didn't ask.", if: S => S.flags?.kidMeet76 },
          { who: "thomas", t: "Somebody at number nine gave out my name. I said: ask my brother. He writes things down." },
          { who: "nar", t: "The list in your pocket. He hasn't asked about it. He doesn't know it exists.", if: S => S.flags?.thomasAsk },
          { who: "thomas", t: "All twenty-six of us were asked in on Monday. I was given the long chair.", if: S => S.flags?.thomasListed },
          { who: "thomas", t: "Twenty-five were asked in on Monday. I got a day at the drawing board.", if: S => S.flags?.thomasCovered },
        ],
        clock: 12, silent: "draw",
        opts: [
          { v: "nachfragen", t: "Ask what he told.", say: "What did you tell {N}?", go: "told" },
          { t: "Show him the list.", say: "This came from your turbine shop.", e: { d: 6 }, if: S => S.flags?.thomasAsk, go: "list" },
          { v: "schweigen", t: "Watch him draw.", go: "draw" },
        ],
      },
      draw: {
        lines: [
          { who: "nar", t: "You watch him draw. The pencil doesn't stop. It never did, when you were boys." },
          { who: "thomas", t: "You want to know what I told {N}. Ask. You're allowed. You have a card." },
        ], go: "told",
      },
      told: {
        lines: [
          { who: "thomas", t: "That there was a man at the window of flat 3. Everybody in that street knew." },
          { who: "thomas", t: "That I don't know what the man saw. I was underneath it." },
          { who: "thomas", t: "And that the man at the window is my brother. I still lend him money.", tone: "calm",
            nr9: { p: "thomas", k: "told76", t: "1976. Thomas told {N}: a man at the window of flat 3. ‘Ask my brother.’" } },
        ],
        go: "name",
      },
      list: {
        lines: [
          { who: "thomas", t: "Fourth from the bottom. I wrote it clearly. I'd hate to be misread." },
          { who: "thomas", t: "Twenty-six of us. The other twenty-five don't have a brother in your office." },
        ], go: "name",
      },
      name: {
        lines: [
          { who: "thomas", t: "And no. My name stays on. Before you ask.", if: S => !S.flags?.thomasCovered },
          { who: "thomas", t: "My name's off, I hear. Somebody's been generous. I'll owe it.", if: S => S.flags?.thomasCovered },
          { who: "thomas", t: "Tolerance: a tenth of a millimetre. Past that, the turbine shakes itself apart." },
          { who: "thomas", t: "Write that down." },
        ],
        clock: 16, silent: "silentEnd",
        opts: [
          { v: "drohen", t: "Take your name off.", if: S => !S.flags?.thomasCovered, say: "Take your name off, or I can't help you.", bond: { thomas: -2 }, end: "off" },
          { t: "Keep the child out.", say: "Keep {N} out of it. I'll keep your name out.", if: S => !S.flags?.thomasListed && !S.flags?.thomasCovered, bond: { thomas: -1 }, end: "deal" },
          { t: "Keep the child out.", say: "Keep {N} away. I'll keep your file thin.", if: S => S.flags?.thomasListed, bond: { thomas: -1 }, end: "deal" },
          { t: "Keep the child out.", say: "You're already off the list. Keep {N} out of it.", if: S => S.flags?.thomasCovered, bond: { thomas: -1 }, end: "deal" },
          { t: "Tell him about the photos.", if: S => S.flags?.folderCopy || S.flags?.photoKept || S.flags?.folderAsk,
            say: "Someone photographed me at that window. In '62.", bond: { thomas: 2 }, end: "truth",
            nr9: { p: "thomas", k: "photos", t: "1976. You told Thomas about the photographs. He didn't draw for a minute." } },
          { t: "Tell him about the drawer.", if: S => !(S.flags?.folderCopy || S.flags?.photoKept || S.flags?.folderAsk),
            say: "Kessler keeps a folder on that night. I've seen it.", bond: { thomas: 2 }, end: "truth" },
        ],
      },
      silentEnd: {
        lines: [
          { who: "thomas", t: "No? Then mind the third step. It's been loose since Ulbricht." },
        ], end: "none",
      },
    },
  },
};
