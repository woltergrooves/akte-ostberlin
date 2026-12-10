// ===================== Hoofdlijn 2.0 · Akte II · scripts writers' room (zie AKTE2-WR.md) =====================
// Concept: nog niet geïmporteerd. Formaat als talks1.js (`ends`, `nr9`, `wit`).
// Nieuw voor de bouw: cast `n` en `fig` mogen "{N}" / een functie van S zijn (het kind heeft vier varianten);
// ctx levert {N} (voornaam kind), {D} (de dode), {R} (rang speler).
import { KID, kidOf } from "./quest.js";
const K = (...ks) => S => ks.includes(kidOf(S));
const keep = k => S => S.own?.keeper === k;

export const TALKS2 = {
  // ── 1 · april 1976 · het kind (vier varianten) ─────────────────────────────────
  // monika: registratuur · peterE: balie · peterW: patrouillewagen bij de Bernauer Straße · sabine: Pionierskamer
  counter76: {
    cast: { kid: { n: "{N}", fig: S => KID[kidOf(S)].fig, key: 0xe8e0d0 } },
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
          { who: "nar", t: "Nine o'clock. Jens asleep. Berliner Rundfunk low on the radio, steam off the board." },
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
    cast: { kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 } },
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
    cast: { kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 } },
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

  // ── 7 · december 1976 · Kreisdienststelle · Turbine (midden) ───────────────────
  // Handeling: typemachine, drie doorslagen. Eindes = keuzes van `u4` (bestaat).
  turbine76: {
    cast: { kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 } },
    ends: {
      plan:   { e: { g: 8, c: -10, fam: -8 }, flag: "thomasPlan", r: "In January Thomas moves from the drawing office to the test bay. He is better at it than anyone. Nobody may say so." },
      soft:   { e: { c: 4, d: 12 }, flag: "thomasSoft", r: "Your plan needs three IMs who don't exist. On paper they are excellent. Kessler reads it slowly. ‘Christmas,’ he says. ‘I'll give you that.’" },
      recuse: { e: { g: -4, c: 2, d: 4 }, flag: "thomasRecuse", r: "Kessler gives the folder to a younger man. His plan is twice as long as yours would have been, and half as clever." },
      leave:  { e: { fam: 3, d: 16 }, flag: "thomasLeave", r: "‘You leave,’ says Thomas. ‘I live here.’ He tears the letter in half and gives you one half, as a receipt." },
    },
    start: "folder",
    nodes: {
      folder: {
        lines: [
          { who: "nar", t: "14 December. A Stollen on Kessler's desk, cut, the slices numbered on a list." },
          { who: "kessler", t: "Your list had a gap. The IM's copy didn't. I'm not asking. I'm telling you.", if: S => S.flags?.thomasCovered },
          { who: "nar", t: "A new folder. On the cover, in green: OPK „Turbine“. Under it, your surname." },
          { who: "kessler", t: "Your brother signed for a man who sings in Cologne. Berlin wants a plan." },
          { who: "kessler", t: "The rules say never the brother. Berlin says: this one." },
          { who: "kessler", t: "Maßnahmeplan by the twenty-third. Before the Stollen runs out. Slice six is yours." },
        ],
        clock: 14, silent: "slice",
        opts: [
          { v: "nachfragen", t: "Ask why you.", say: "Why give it to me? You know who he is.", go: "why" },
          { t: "Take the folder.", say: "By the twenty-third.", go: "machine" },
          { t: "Refuse it.", say: "He's my brother. Give it to someone else.", bond: { kessler: -2 }, end: "recuse",
            nr9: { p: "thomas", k: "turbine", t: "1976. OPK „Turbine“: you gave it away. Thomas never knew who had it." } },
        ],
      },
      slice: {
        lines: [
          { who: "kessler", t: "Have a slice. Number five is mine. I've marked it." },
        ], go: "why",
      },
      why: {
        lines: [
          { who: "kessler", t: "Because a stranger would write ‘hostile’. You'll write ‘misguided’." },
          { who: "kessler", t: "Misguided gets a transfer. Hostile gets a trial. Choose your adjective." },
        ], go: "machine",
      },
      machine: {
        lines: [
          { who: "nar", t: "Your desk. A fresh ribbon, three carbons. Heading: ‘Measures, OPK „Turbine“’." },
          { who: "nar", t: "Point one is always the same: ‘Who is who?’ You know who." },
          { who: "nar", t: "One carbon for Berlin, one for Kessler. The third is yours to lose." },
          { who: "nar", t: "Point two is where it begins.", tone: "cut" },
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
          { who: "nar", t: "You type nothing for a long time. Kessler, in the doorway, with his slice." },
          { who: "kessler", t: "Point two: ‘Transfer within the enterprise.’ Point three: ‘No travel cadre.’" },
          { who: "kessler", t: "Point four is the signature. Yours." },
        ], end: "plan",
      },
      out: {
        lines: [
          { who: "nar", t: "An exit application. Filed before the plan, it makes the plan about something else." },
          { who: "kessler", t: "An application to leave? From your brother? Then he's an applicant. Not my folder.", if: S => S.bond?.kessler > 0 },
          { who: "kessler", t: "I didn't hear that. I'm eating. Next time I'll have heard.", if: S => S.bond?.kessler > 0 },
          { who: "kessler", t: "An application from the brother of an officer. I'd have to write that up.", if: S => !(S.bond?.kessler > 0) },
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
      in:    { e: { fam: 1 }, flag: "gerdWired76", r: "He works an hour in the hall cupboard, mends the lamp Katrin has complained about for a year, and leaves without a bill." },
      watch: { e: { d: 2 }, flag: "gerdWired76", r: "You stand by the cupboard the whole hour. He doesn't mind. ‘Hold this,’ he says, and you do." },
      out:   { e: {}, r: "‘Another time,’ he agrees. ‘I had a mark on that.’" },
    },
    start: "door",
    nodes: {
      door: {
        lines: [
          { who: "nar", t: "Saturday. Gerd Mahlow on your landing with a toolbag, smelling of solder." },
          { who: "gerd", t: "The Wohnungsverwaltung sent me. Your wiring.", if: keep("gerd"),
            note: { k: "n76gerd", txt: "December 1976: Gerd came to check your wiring. ‘The Wohnungsverwaltung sent me.’" } },
          { who: "gerd", t: "The stair light next door again. Thought I'd say hello.", if: S => !keep("gerd")(S),
            note: { k: "n76gerd", txt: "December 1976: Gerd dropped by. Fixing the stair light next door." } },
          { who: "gerd", t: "Same fuse as ever." },
          { who: "gerd", t: "Five marks, from '62. I haven't forgotten. Neither have you.", if: S => S.flags?.gerdOwes },
        ],
        clock: 10, silent: "in",
        opts: [
          { t: "Let him in.", go: "in" },
          { v: "nachfragen", t: "Ask who sent him.", say: "Who sent you, Gerd? Really.", if: keep("gerd"), go: "who" },
          { t: "Send him off.", say: "Another time, Gerd.", bond: { gerd: -1 }, end: "out" },
        ],
      },
      who: {
        lines: [
          { who: "gerd", t: "Wohnungsverwaltung. Form and everything." },
          { who: "nar", t: "A form. Stamped. ‘Occupant need not be present.’ Your name, spelt right." },
          { who: "nar", t: "The caretaker says nobody in the house asked for an electrician." },
        ], go: "in",
      },
      in: {
        lines: [
          { who: "nar", t: "The hall cupboard. The meter, the fuses, a tangle from 1928 and from 1961." },
          { who: "gerd", t: "Who wired this? … Ah. Me." },
          { who: "nar", t: "A new junction box behind the meter. The lamp needs none.", if: keep("gerd"),
            note: { k: "n76box", txt: "December 1976: Gerd fitted a new junction box behind your meter. For a lamp." } },
          { who: "nar", t: "He mends the lamp in five minutes and spends twenty admiring his old work.", if: S => !keep("gerd")(S) },
          { who: "gerd", t: "I fit what I'm asked to fit. I never ask what for." },
          { who: "gerd", t: "Thomas showed me half a letter. Says his brother has the other half.", if: S => S.flags?.thomasLeave },
          { who: "gerd", t: "Thomas says there's a folder. I said I don't read.", if: S => S.flags?.thomasTruth && !S.flags?.thomasLeave },
        ],
        clock: 12, silent: "quiet",
        opts: [
          { v: "luegen", t: "Deny it.", say: "Nothing to tell, Gerd. Thomas talks.", if: S => S.flags?.thomasTruth || S.flags?.thomasLeave, bond: { gerd: -1 }, go: "quiet" },
          { v: "schweigen", t: "Hold the torch.", go: "watchEnd" },
          { t: "Offer him a beer.", say: "Beer? It's Saturday.", bond: { gerd: 1 }, go: "beer" },
        ],
      },
      quiet: {
        lines: [ { who: "gerd", t: "Good. I'll tell him that. He'll believe me. Once." } ],
        end: "in",
      },
      watchEnd: {
        lines: [ { who: "gerd", t: "Hold it steady. Lower. There. Nobody ever checks a separate fuse." } ],
        end: "watch",
      },
      beer: {
        lines: [
          { who: "gerd", t: "Saturday. Good." },
          { who: "nar", t: "He drinks half, puts the bottle on the meter, and finishes the job one-handed." },
        ], end: "in",
      },
    },
  },

  // ── 9 · augustus 1977 · Kollwitzplatz · het bankje ─────────────────────────────
  // Eindes = `u5` (bestaat). Kaffee-Mix sinds juli 1977.
  bench77: {
    cast: { kid: { n: "{N}", fig: S => KID[kidOf(S)].fig, key: 0xe8e0d0 } },
    ends: {
      truth:  { e: { c: 8, d: 12, g: -3 }, flag: "childTruth", r: "You tell it in the order it happened. {N} doesn't cry, or write anything down. At the end: ‘Thank you.’ Then {N} screws the cap back on the flask." },
      blame:  { e: { c: -6, g: 2 }, flag: "childBlame", r: "{N} nods, quickly, like someone told the time. On Monday {N} waits outside Kessler's door." },
      silent: { e: { d: 2 }, flag: "childSilent", r: "‘Then I'll keep asking,’ {N} says, and leaves the cup on the bench, full." },
    },
    start: "bench",
    nodes: {
      bench: {
        lines: [
          { who: "nar", t: "Saturday. {N} on the bench by the sandpit, with a flask and two cups." },
          { who: "kid", t: "Kaffee-Mix. It tastes like a warning." },
          { who: "kid", t: "Same bench as last year. You didn't come the second Thursday.", if: S => S.flags?.kidMeet76 },
          { who: "kid", t: "Monika, from the Registry. Eighteen months at the counter now.", if: K("monika") },
          { who: "kid", t: "I can read a filing number. Whose name is on the roster?", if: K("monika"), tone: "cut" },
          { who: "kid", t: "Your brother says there was a man at the window opposite.", if: K("peterE", "peterW") },
          { who: "kid", t: "Were you the man?", if: K("peterE", "peterW"), tone: "cut" },
          { who: "kid", t: "The others got their detail from the newspaper. Mine has to be true.", if: K("sabine") },
          { who: "kid", t: "Were you there?", if: K("sabine"), tone: "cut" },
        ],
        clock: 14, silent: "wait",
        opts: [
          { v: "nachfragen", t: "Ask what's at stake.", say: "And when you know? What then?", go: "then" },
          { t: "Drink the Kaffee-Mix.", go: "wait" },
        ],
      },
      wait: {
        lines: [
          { who: "nar", t: "It tastes of something roasted. A pram goes past. {N} doesn't move." },
          { who: "kid", t: "I'll wait. I'm good at waiting. They trained us." },
        ], go: "then",
      },
      then: {
        lines: [
          { who: "kid", t: "Then I'll know. That's all it is." },
          { who: "kid", t: "You were there. Your report says ‘present from 22.40’. I can read.", if: S => S.flags?.rep62t && kidOf(S) === "monika" },
          { who: "kid", t: "One true thing, and I'll stop coming to this bench." },
        ],
        clock: 18, silent: "silentEnd",
        opts: [
          { t: "Tell the truth.", say: "I was at the window. I'll tell you in order.", end: "truth",
            nr9: { p: "child", k: "bench", t: "1977. On the bench, you told {N} the truth, in order. {N} said thank you." } },
          { v: "luegen", t: "Give another name.", say: "It wasn't me at the window. It was Kessler.", end: "blame",
            nr9: { p: "child", k: "bench", t: "1977. On the bench, you gave {N} another name. {N} believed it." } },
          { v: "schweigen", t: "Say nothing.", end: "silent",
            nr9: { p: "child", k: "bench", t: "1977. On the bench, you said nothing. {N} will keep asking." } },
        ],
      },
      silentEnd: {
        lines: [ { who: "nar", t: "You drink the rest. {N} watches you do it, all of it." } ],
        end: "silent",
      },
    },
  },

  // ── 10 · augustus 1977 · Pohl's keuken · Eingaben ──────────────────────────────
  // `tel` (telefoon) gaat hierin op. Zaadje: ordner per jaar, 1962 de dikste. Bevestiging (keeper pohl): nrs. 41–43 ontbreken.
  pohl77: {
    cast: { pohl: { n: "Herr Pohl", fig: "fig_burger", key: 0xd9cfa8 } },
    ends: {
      type:    { e: { fam: 1, d: 2 }, flag: "pohlTyped77", r: "You type it on his Olympia. He reads it aloud, signs it, and files the carbon under ‘K’ for Kaffee." },
      read:    { e: { d: 3 }, r: "He lets you look as long as you like. He doesn't ask what you're looking for. He never does." },
      decline: { e: { fam: -1 }, r: "‘Of course. You're busy. I'll write to them myself. I always have.’" },
    },
    start: "kitchen",
    nodes: {
      kitchen: {
        lines: [
          { who: "nar", t: "Herr Pohl's kitchen. A shelf of grey box files, one per year, 1949 to 1977." },
          { who: "pohl", t: "An Eingabe. To the Council of Ministers. Regarding the coffee." },
          { who: "pohl", t: "Half coffee and half peas. A man is entitled to know which half he's drinking." },
          { who: "pohl", t: "And the 46 was eight minutes behind on Tuesday. BVG in '62, BVB now. Same trams." },
          { who: "nar", t: "On the wall, a grey W63. He dusts it with his sleeve as he passes.", if: keep("pohl"),
            note: { k: "n77phone", txt: "1977: Pohl has had a telephone since 1976. Eight years of Eingaben, then one inside a week." } },
          { who: "pohl", t: "Still no telephone. Nine years. I've written about that too, in triplicate.", if: S => !keep("pohl")(S) },
          { who: "pohl", t: "Your hand is steadier than mine. On my Olympia. Would you?" },
        ],
        clock: 12, silent: "type",
        opts: [
          { t: "Type it for him.", flag: "pohlTyped77", go: "type" },
          { v: "nachfragen", t: "Ask about the folders.", say: "You keep a carbon of every one?", go: "folders" },
          { t: "Excuse yourself.", say: "Not tonight, Herr Pohl.", end: "decline" },
        ],
      },
      type: {
        lines: [
          { who: "nar", t: "You type. He dictates, then corrects his own dictation, then the correction." },
          { who: "pohl", t: "‘With socialist greetings.’ Not ‘kind regards’. Last time they replied. In one word." },
        ], go: "folders",
      },
      folders: {
        lines: [
          { who: "pohl", t: "Every one. Numbered. The 46 alone has eleven." },
          { who: "nar", t: "1962 is the thickest folder on the shelf. By a hand's width.",
            note: { k: "n77pohl62", txt: "1977: Pohl's folder of Eingaben for 1962 is the thickest on the shelf." } },
          { who: "pohl", t: "A busy year. The cellars, the trams. The wire." },
        ],
        clock: 12, silent: "close",
        opts: [
          { v: "notieren", t: "Leaf through 1962.", go: "leaf" },
          { t: "Leave it shut.", go: "close" },
        ],
      },
      leaf: {
        lines: [
          { who: "nar", t: "Trams. Coal. A barking dog. Numbered in red pencil, one to sixty-seven." },
          { who: "nar", t: "September: thirty-nine, forty, then forty-four. Three are missing.", if: keep("pohl"),
            note: { k: "n77gap", txt: "1977: in Pohl's 1962 folder, carbons 41 to 43 are missing. September." } },
          { who: "nar", t: "September: noise on the stairs at number nine, ‘after the last tram’. Nothing else.", if: S => !keep("pohl")(S),
            note: { k: "n77noise", txt: "1977: Pohl, Eingabe no. 41, Sept. 1962: noise on the stairs at number nine, ‘after the last tram’." } },
          { who: "pohl", t: "Carbons wander. I've written to the Post about it.", if: keep("pohl") },
          { who: "pohl", t: "Nobody answered that one. I wrote to the BVG as well.", if: S => !keep("pohl")(S) },
        ], end: "read",
      },
      close: {
        lines: [ { who: "pohl", t: "Quite right. A man's Eingaben are his own. Until they're answered." } ],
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
      freed: { e: { c: 4, d: 8, g: -2 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "freed"; }, r: "He is out by morning. He asks the duty officer who rang. The duty officer has a son, and tells him. Your name is on the release slip. Slips get copied." },
      court: { e: { g: 4, c: -6 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "court"; }, r: "Eight months, suspended. It follows him to the apprenticeship office, and stays as long as there is a Republic." },
      ban:   { e: { g: 3, c: -4 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "ban"; }, r: "He tries twice more and is turned back. Then the tulips come by post, to number 9, which has no letterbox." },
      free:  { e: { c: 4, d: 6 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "free"; }, r: "He keeps coming. On the sixth visit a Grenzer picks up the flowers, looks round, and puts them in a bucket." },
      moved: { e: { g: 4, c: -6 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "moved"; }, r: "She is moved to Konsum headquarters in Lichtenberg, typing invoices. Her New Year card does not arrive." },
      read:  { e: { c: 6, d: 14 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "read"; }, r: "She reads it at your desk while you smoke at the window. Her finger stops at the pencilled 00.40. Then she squares the edges. ‘Thank you, Genosse.’" },
      line:  { e: { c: 6, d: 10 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "line"; }, r: "She writes it down. It is the only true sentence in the whole competition." },
      pin:   { e: { g: 4, c: -4 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "pin"; }, r: "A pin, and a photograph of you both in the district supplement. She keeps the cutting for thirteen years." },
      none:  { e: { g: -1 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "none"; }, r: "She waits in the corridor forty minutes in her blue shirt, then goes home with the certificate rolled very tight." },
      signed: { e: { g: 4, c: -8 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "signed"; }, r: "A Schweigeverpflichtung, in her neat hand. Her typing stays flawless. She types nothing about you. Yet." },
      im:    { e: { g: 6, c: -12 }, fx: S => { (S.tunnel || (S.tunnel = {})).kidEnd = "im"; }, flag: "kidIM77", r: "{N} signs. The handwriting is steadier than yours was, the first time." },
    },
    start: "crowd",
    nodes: {
      crowd: {
        lines: [
          { who: "nar", t: "Seven October, half past ten. The concert by the World Clock is over. The crowd isn't.", if: K("peterE", "peterW") },
          { who: "nar", t: "‘Die Mauer muss weg!’ Then the Volkspolizei, in a line, then the line breaks.", if: K("peterE", "peterW") },
          { who: "nar", t: "You look for one face. At dawn, the lists.", if: K("peterE", "peterW") },
        ],
        go: "lists",
      },
      lists: {
        lines: [
          { who: "nar", t: "Keibelstraße. Between two apprentices: Peter Brenner, sixteen. ‘Hostile slogans.’", if: K("peterE") },
          { who: "nar", t: "A split lip. He sees you through the hatch and doesn't look away.", if: K("peterE") },
          { who: "kid", t: "I only shouted what everybody shouted. Louder.", if: K("peterE") },
          { who: "nar", t: "Friedrichstraße, the Passkontrolle. Peter Brenner, sixteen, West Berlin. Fifth visit.", if: K("peterW") },
          { who: "nar", t: "He wasn't at Alexanderplatz. He was at the Grenzgebiet sign. Again.", if: K("peterW") },
          { who: "kid", t: "I stand there five minutes. That's all. Is that on a list too?", if: K("peterW") },
          { who: "nar", t: "Seven a.m. Monika has typed the lists all night. She brings you a copy.", if: K("monika") },
          { who: "nar", t: "Clipped behind it, by mistake that isn't: the duty roster, September 1962.", if: K("monika") },
          { who: "kid", t: "I'm a good typist, Genosse. I read what I type.", if: K("monika"), tone: "cut" },
          { who: "nar", t: "The FDJ marched through the district today. Sabine, fourteen, in a blue shirt now.", if: K("sabine") },
          { who: "nar", t: "Her essay won in May. The prize, in October: a visit to you.", if: K("sabine") },
          { who: "kid", t: "They said you'd give me a pin. I'd rather have the sentence.", if: K("sabine") },
          { who: "kid", t: "You told me the truth once. I'm using it.", if: S => S.flags?.childTruth },
          { who: "kid", t: "I asked Kessler about the window. He asked if I'd had lunch.", if: S => S.flags?.childBlame },
          { who: "kid", t: "You said nothing. So I looked.", if: S => S.flags?.childSilent },
        ],
        clock: 16, silent: "silentEnd",
        opts: [
          { t: "Get him released.", if: K("peterE"), say: "One phone call. My name on it.", end: "freed" },
          { v: "melden", t: "Let the court decide.", if: K("peterE"), end: "court" },
          { v: "drohen", t: "Recruit him.", if: K("peterE"), say: "Sign, or the cell.", end: "im" },
          { v: "melden", t: "Refuse him entry.", if: K("peterW"), end: "ban" },
          { t: "Let him come.", if: K("peterW"), say: "He only looks. Let him look.", end: "free" },
          { v: "drohen", t: "Have him approached.", if: K("peterW"), end: "im" },
          { v: "melden", t: "Have her transferred.", if: K("monika"), end: "moved" },
          { t: "Let her read the file.", if: K("monika"), say: "One hour. My desk.", end: "read" },
          { v: "drohen", t: "Make her sign.", if: K("monika"), say: "Sign here. What you read, you never read.", end: "signed" },
          { t: "Give her one line.", if: K("sabine"), say: "He had asked for leave that weekend.", end: "line" },
          { v: "luegen", t: "Give her the pin.", if: K("sabine"), end: "pin" },
          { v: "schweigen", t: "Be unavailable.", if: K("sabine"), end: "none" },
        ],
      },
      silentEnd: {
        lines: [ { who: "nar", t: "By noon the paper is on your desk. Someone has already signed it." } ],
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
      carry: { e: { g: 1 }, flag: "fuchsSaw77", r: "The box goes to the archive with a number and no name. The young man's name, you learn an hour later, is Rüdiger Fuchs." },
      keep:  { e: { c: 2, d: 8, g: -2 }, flag: "report62Kept", fx: S => { S.flags.fuchsSaw77 = true; }, r: "One page less. You feel it in your coat like a second wallet. The young man by the door, you learn later, is called Fuchs." },
    },
    start: "box",
    nodes: {
      box: {
        lines: [
          { who: "nar", t: "Kessler packs the grey folder into an archive box. Green ink on the label: 1977/0412." },
          { who: "kessler", t: "Fifteen years is long enough for a drawer. Abteilung XII can have it." },
          { who: "nar", t: "The prints go in. He counts them twice." },
          { who: "nar", t: "Then a carbon from his inside pocket. He doesn't say of what." },
          { who: "kessler", t: "Three prints. There were four. Never mind.", if: S => S.flags?.photoKept },
          { who: "kessler", t: "Somewhere there's a typed copy too. I'd rather not know where.", if: S => S.flags?.folderCopy },
          { who: "kessler", t: "Someone's been saying my name on benches. Young someone.", if: S => S.flags?.childBlame },
          { who: "kessler", t: "Friedrichstraße, last year. A woman turned back. I don't ask. I count.", if: S => S.flags?.kesslerReported76 },
          { who: "kessler", t: "I kept it for you. Not on you.", tone: "calm",
            nr9: { p: "kessler", k: "box", t: "1977. Box 1977/0412. ‘I kept it for you, not on you.’ He will ask." } },
        ],
        clock: 14, silent: "door",
        opts: [
          { v: "nachfragen", t: "Ask what you owe.", say: "And what do I owe?", if: S => !S.flags?.kesslerReported76, go: "ask" },
          { t: "Pick up the box.", go: "door" },
        ],
      },
      ask: {
        lines: [
          { who: "kessler", t: "Something small. Late. Usually over lunch." },
        ], go: "door",
      },
      door: {
        lines: [
          { who: "nar", t: "The corridor. A young man waiting for an interview stands and holds the door." },
          { who: "fuchs", t: "Allow me. Heavy, archives." },
          { who: "nar", t: "He reads the label upside down, without seeming to." },
          { who: "fuchs", t: "1977/0412. A good number. Easy to remember.", tone: "cut",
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
        lines: [ { who: "fuchs", t: "Good luck with it. I'm early, by the way. I'm always early." } ],
        end: "carry",
      },
      keep: {
        lines: [
          { who: "nar", t: "On the stairs you take out your report. One page. Nobody counts pages." },
          { who: "nar", t: "Two steps behind you, Fuchs takes the same stairs." },
          { who: "fuchs", t: "You dropped nothing, Genosse. How reassuring that is, in this building.", tone: "whisper" },
        ], end: "keep",
      },
    },
  },
};
