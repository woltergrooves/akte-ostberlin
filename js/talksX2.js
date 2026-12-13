// ===================== X2d · drie vaste IM's met een eigen boog (opzet in X2-OPZET.md → Opzet X2d) =====================
// Eén per Akte, overgedragen door Kessler in de eerste maand. Drie Treffs per Akte zijn een eigen gesprek (beats in netcast.js);
// de andere Treffs lopen zoals bij elk IM. Formaat als talksS*: cast `im` (stijl van het netwerk), `ends` met flag/e/fx/r.
// Keuzes komen terug: in de volgende beat, bij de sprong naar de volgende Akte (netcast.js `jump`) en in 1992 (`fate92`).
const fl = (S, k) => !!(S.flags && S.flags[k]);
const imOf = (S, id) => S.people.find(p => p.id === id);
const lo = (S, id, d) => { const p = imOf(S, id); if (p) p.loyal = Math.max(0, Math.min(100, (p.loyal || 30) + d)); };
const fe = (S, id, d) => { const p = imOf(S, id); if (p) p.fear = Math.max(0, (p.fear || 0) + d); };

export const TALKSX2 = {
  // ── Akte I · GI „Schere“ · Gertrud Wendland, Friseurmeisterin, Lychener Straße ─────────────────────────
  schere0: {
    cast: { im: { n: "Gertrud Wendland · GI „Schere“", fig: "fig_vrouw", key: 0xe8c8b0 } },
    ends: {
      book:  { e: { xp: 3 }, flag: "schereBook", fx: S => lo(S, "wendland", 10), r: "She leaves the book with you until Tuesday. ‘Don't fold the pages. The customers can tell.’" },
      typed: { e: { g: 1 }, flag: "schereTyped", fx: S => lo(S, "wendland", -6), r: "‘A typewriter,’ she says. ‘In a salon. People will think I've gone into the civil service.’" },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Frau Wendland arrives two minutes early. In her view that is the same as on time." },
          { who: "nar", t: "She puts the salon's appointment book on the table. It smells of setting lotion." },
          { who: "im", t: "Leutnant Grabe took his coffee black and his reports on Tuesdays. Are you a Tuesday?" },
          { who: "im", t: "Red ink is a perm. Green is a cut. A small cross means they talked." },
          { who: "nar", t: "Four crosses. One, on the eleventh: ‘to the sister, Spandau, before Sunday’." },
          { who: "nar", t: "It is the twenty-second. The Sunday was the thirteenth." },
          { who: "im", t: "I wrote it on the Friday. Leutnant Grabe collected on Tuesdays." },
        ],
        opts: [
          { t: "Take the book.", say: "I'll take the book as it is.", end: "book" },
          { t: "Ask for typed reports.", say: "From now on, a typed report. Every week.", end: "typed" },
          { v: "nachfragen", t: "Ask what she wants.", say: "What did Grabe promise you?", go: "want" },
        ],
      },
      want: {
        lines: [
          { who: "im", t: "The salon stays mine. Three chairs, my name over the door. Not the PGH." },
          { who: "im", t: "Since my husband went over in fifty-eight, the salon is all the family I keep." },
          { who: "im", t: "Grabe wrote it down. Somewhere. Ask him." },
        ],
        opts: [
          { t: "Take the book.", say: "Then we'll keep it as it was.", flag: "schereAsked", end: "book" },
          { t: "Ask for typed reports.", say: "Typed reports. And I'll remember the chairs.", flag: "schereAsked", end: "typed" },
        ],
      },
    },
  },

  schere1: {
    cast: { im: { n: "Gertrud Wendland · GI „Schere“", fig: "fig_vrouw", key: 0xe8c8b0 } },
    ends: {
      name:  { e: { g: 2, c: -3 }, flag: "schereName", fx: S => { lo(S, "wendland", -15); fe(S, "wendland", 10); }, r: "She writes the name on the back of a price list. She leaves her umbrella behind." },
      kept:  { e: { c: 2, g: -1 }, flag: "schereKept", fx: S => lo(S, "wendland", 12), r: "Kessler asks about the gap in the copy you made. ‘Two washes,’ you say. He writes that down." },
      melden: { e: { g: 3, c: -4 }, flag: "schereMeld", fx: S => { lo(S, "wendland", -20); fe(S, "wendland", 25); }, r: "Kessler reads your note. ‘Nail scissors. Clever woman.’ It is a warning to you." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Frau Wendland keeps her coat on. The book, again. Three crosses." },
          { who: "im", t: "Since the boy at Zimmerstraße, nobody talks under the dryer. They just read." },
          { who: "nar", t: "A page is missing, the eighth to the tenth. Nail scissors, close to the spine." },
          { who: "im", t: "Nothing of interest on that page. Two washes and a set." },
        ],
        clock: 14, silent: "quiet",
        opts: [
          { v: "nachfragen", t: "Ask about the page.", say: "Who was on the missing page?", go: "page" },
          { t: "Let it go.", say: "Two washes and a set. Fine.", end: "kept" },
          { v: "melden", t: "Report the cut page.", say: "I'll have to put the page in my report.", end: "melden" },
        ],
      },
      quiet: {
        lines: [
          { who: "nar", t: "You say nothing. She folds her gloves, then unfolds them." },
          { who: "im", t: "A girl. Her mother has had a set on Fridays since 1948.", tone: "whisper" },
        ], go: "page2",
      },
      page: {
        lines: [
          { who: "im", t: "A girl. Her mother has had a set on Fridays since 1948." },
        ], go: "page2",
      },
      page2: {
        lines: [
          { who: "im", t: "Her young man is at the border. He told her they left the boy lying there nearly an hour." },
          { who: "im", t: "She told me under the dryer. Crying. I'm not giving you a girl for crying." },
        ],
        opts: [
          { v: "notieren", t: "Take the name.", say: "I need the name of the young man.", end: "name" },
          { t: "Leave the page.", say: "Keep your page.", end: "kept" },
        ],
      },
    },
  },

  schere2: {
    cast: { im: { n: "Gertrud Wendland · GI „Schere“", fig: "fig_vrouw", key: 0xe8c8b0 } },
    ends: {
      promise: { e: { g: -2 }, flag: "scherePromise", fx: S => lo(S, "wendland", 20), r: "You ring the Rat. The man there owes Kessler a favour. Kessler notices." },
      no:      { e: { c: -1 }, flag: "schereNo", fx: S => lo(S, "wendland", -25), r: "‘Then whose department is it?’ she says. ‘You had all my Tuesdays.’" },
      lie:     { e: { c: -2 }, flag: "schereLie", fx: S => lo(S, "wendland", 8), r: "She thanks you. You make no call. The next letter comes in a thinner envelope." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "No book tonight. A letter, on Rat des Stadtbezirks paper, folded into four." },
          { who: "im", t: "The PGH ‘Modische Linie’ would welcome my three chairs. And my two driers." },
          { who: "im", t: "Welcome. As if the chairs had applied." },
          { who: "im", if: S => fl(S, "schereName"), t: "I gave you the girl's young man. He was sent north, to a punishment unit. I gave you that." },
          { who: "im", if: S => fl(S, "schereKept") && !fl(S, "schereName"), t: "You let me keep a page once. I'm asking for the rest of the book." },
          { who: "im", t: "Five years of crosses. Grabe said the salon stays mine. Say it as well." },
        ],
        opts: [
          { t: "Promise the salon.", say: "Your salon stays yours. I'll see to it.", end: "promise" },
          { t: "Say it's not yours.", say: "Craft cooperatives are not my department.", end: "no" },
          { v: "luegen", t: "Promise, then forget.", say: "I'll speak to them. Leave it with me.", end: "lie" },
        ],
      },
    },
  },

  // ── Akte II · IMS „Korken“ · Uwe Hanke, barman, Café Mosaik ─────────────────────────
  korken0: {
    cast: { im: { n: "Uwe Hanke · IMS „Korken“", fig: "fig_burger", key: 0xc8d8e8 } },
    ends: {
      poem:  { e: { g: 1, c: -1 }, flag: "korkenPoem", fx: S => lo(S, "hanke", 5), r: "He recites the lighthouse badly. You write it down well. That is the job." },
      names: { e: { xp: 3 }, flag: "korkenNames", fx: S => lo(S, "hanke", -3), r: "‘Names I can do,’ he says. ‘Names don't rhyme.’" },
      leave: { e: { c: 2, g: -1 }, flag: "korkenLeave", fx: S => lo(S, "hanke", 8), r: "‘A poet who doesn't get written down,’ Hanke says. ‘He'll be furious.’" },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Uwe Hanke wipes the table in the safe flat with his sleeve before he sits. Habit." },
          { who: "im", t: "Kessler said you'd be younger. You're only new." },
          { who: "im", t: "Thursday. Table four: two painters, one poet. Three Pfeffi. Nobody paid." },
          { who: "im", t: "The poet read something about a lighthouse. Everybody knew it wasn't a lighthouse." },
        ],
        opts: [
          { v: "nachfragen", t: "Ask what it was.", say: "What was the lighthouse, then?", go: "light" },
          { t: "Ask for names only.", say: "Names. Not poetry.", end: "names" },
        ],
      },
      light: {
        lines: [
          { who: "im", t: "The Wall, if you're slow. The Party, if you're quick. Kessler's quick." },
          { who: "im", t: "Twelve lines. Nobody clapped. Clapping is evidence." },
        ],
        opts: [
          { v: "notieren", t: "Take down the poem.", say: "Say it again. Slowly.", end: "poem" },
          { t: "Leave the poet.", say: "Leave the lighthouse out.", end: "leave" },
        ],
      },
    },
  },

  korken1: {
    cast: { im: { n: "Uwe Hanke · IMS „Korken“", fig: "fig_burger", key: 0xc8d8e8 } },
    ends: {
      all:    { e: { g: 2, c: -2 }, flag: "korkenAll", fx: S => { lo(S, "hanke", 6); }, r: "Twelve names go to the Bezirk. One owes a barman sixty marks. Not in the report." },
      strike: { e: { c: 2, g: -1 }, flag: "korkenStrike", fx: S => { lo(S, "hanke", -10); const p = imOf(S, "hanke"); if (p) p.honesty = Math.min(100, (p.honesty || 50) + 10); }, r: "You strike the twelfth name. ‘He'll never pay me now,’ says Hanke. ‘Or know why.’" },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Hanke puts a beer mat on the table. Pencil on both sides, small capitals." },
          { who: "im", t: "Friday night, after the late West news. They sang. Quietly, but all the verses." },
          { who: "im", t: "Twelve names. The ones who knew the words." },
          { who: "nar", t: "The twelfth name is in a different pencil, pressed harder: ‘Jochen Kranz, painter’." },
        ],
        opts: [
          { v: "nachfragen", t: "Ask about Kranz.", say: "Kranz. Different pencil.", go: "kranz" },
          { t: "Take all twelve.", say: "Good. Twelve.", end: "all" },
        ],
      },
      kranz: {
        lines: [
          { who: "im", t: "He sang loudest. Ask anyone." },
          { who: "nar", t: "Anyone who was there. Which is the other eleven." },
          { who: "im", t: "And he owes me sixty marks since July. That's not why. It's not not why." },
        ],
        opts: [
          { t: "Take all twelve.", say: "Twelve it is.", flag: "korkenKnew", end: "all" },
          { t: "Strike the last name.", say: "Eleven. Pay your own debts.", end: "strike" },
        ],
      },
    },
  },

  korken2: {
    cast: { im: { n: "Uwe Hanke · IMS „Korken“", fig: "fig_burger", key: 0xc8d8e8 } },
    ends: {
      jokes:  { e: { g: 2, c: -2 }, flag: "korkenJokes", r: "Your report goes to Berlin with eleven coffee jokes, numbered. Number seven is filed twice." },
      jacobs: { e: { c: 1 }, flag: "korkenJacobs", fx: S => { lo(S, "hanke", 20); if (S.inv) S.inv.kaffee = Math.max(0, (S.inv.kaffee || 0) - 1); }, r: "He smells the packet before it goes in his coat. ‘Kessler's. I'd know it anywhere.’" },
      out:    { e: { c: 2, g: -1 }, flag: "korkenOut", fx: S => lo(S, "hanke", 5), r: "‘Mood good. Supply questions discussed objectively.’ Both true, in a way." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Hanke brings a paper bag. Inside: coffee grounds, used, dried on a newspaper." },
          { who: "im", t: "Kaffee-Mix. Half coffee, half whatever. The guests call it ‘Erichs Krönung’." },
          { who: "im", t: "You wanted the mood. That is the mood." },
          { who: "im", if: S => fl(S, "korkenStrike"), t: "Kranz paid me, by the way. Forty marks. I let him off twenty. Don't write that." },
          { who: "im", t: "Your office has Jacobs. I can smell it on your coat." },
        ],
        opts: [
          { v: "notieren", t: "Write down the jokes.", say: "Give me the jokes. All of them.", end: "jokes" },
          { t: "Give him the Jacobs.", if: S => (S.inv && S.inv.kaffee) > 0, say: "Here. From the strongbox.", end: "jacobs" },
          { t: "Leave the jokes out.", say: "Keep the jokes. I'll write ‘objective’.", end: "out" },
        ],
      },
    },
  },

  // ── Akte III · IMB „Lenz“ · Ralf Heider, dichter, stoker ─────────────────────────
  lenz0: {
    cast: { im: { n: "Ralf Heider · IMB „Lenz“", fig: "fig_burger", key: 0xd8e8c8 } },
    ends: {
      list:   { e: { xp: 3 }, flag: "lenzList", fx: S => lo(S, "heider", -4), r: "He writes twenty-two names from memory. He spells his own correctly, in the middle." },
      others: { e: { xp: 1 }, flag: "lenzOthers", fx: S => lo(S, "heider", -4), r: "‘One I know. The other writes better than I do, so I never looked.’" },
      poem:   { e: { c: 1 }, flag: "lenzRead", fx: S => lo(S, "heider", 15), r: "You read the poem twice. He watches your eyes the way a stoker watches a gauge." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Heider is late, and brings a poem instead of an apology. Typed, single-spaced." },
          { who: "im", t: "Your predecessor wanted names. Names and a poem, then." },
          { who: "im", t: "Saturday. A reading in a back room on Lychener Straße. Twenty-two people." },
          { who: "im", t: "Counting me, three of us were writing it down. I'm the only one who rhymes." },
        ],
        opts: [
          { v: "nachfragen", t: "Ask who the others are.", say: "The other two. Who?", end: "others" },
          { t: "Ask for the guest list.", say: "All twenty-two. Names and addresses.", end: "list" },
          { t: "Read the poem.", say: "Give me the poem first.", end: "poem" },
        ],
      },
    },
  },

  lenz1: {
    cast: { im: { n: "Ralf Heider · IMB „Lenz“", fig: "fig_burger", key: 0xd8e8c8 } },
    ends: {
      lie:   { e: { c: -2 }, flag: "lenzLie", fx: S => lo(S, "heider", 10), r: "‘Good,’ he says. ‘Good.’ He says it twice more on the stairs." },
      truth: { e: { c: 1, g: -1 }, flag: "lenzKnows", fx: S => { lo(S, "heider", -8); fe(S, "heider", 15); }, r: "‘So my reports go to Berlin,’ he says. ‘I always wanted a bigger readership.’" },
      quiet: { e: { c: -1 }, flag: "lenzQuiet", fx: S => fe(S, "heider", 10), r: "He waits. You say nothing. It turns up in a poem; you find it in 1988." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Heider keeps his gloves on. He hasn't slept, or he wants you to think so." },
          { who: "im", t: "Tuesday night they went into the Zionskirche cellar. Took the duplicator. Took people." },
          { who: "im", t: "I told you the duplicator stood in the cellar. One sentence. Was that the sentence?" },
          { who: "im", if: S => fl(S, "lenzRead"), t: "You read my poem twice, once. Now read my face." },
        ],
        clock: 12, silent: "sil",
        opts: [
          { v: "luegen", t: "Say it wasn't him.", say: "It had nothing to do with you.", end: "lie" },
          { t: "Tell him it was Berlin.", say: "Not us. It came from Berlin.", end: "truth" },
        ],
      },
      sil: {
        lines: [
          { who: "im", t: "Your silence goes in the file as well, you know. Mine does." },
        ], end: "quiet",
      },
    },
  },

  lenz2: {
    cast: { im: { n: "Ralf Heider · IMB „Lenz“", fig: "fig_burger", key: 0xd8e8c8 } },
    ends: {
      sign:   { e: { g: 2, c: -2 }, flag: "lenzSign", r: "He signs the next evening, between a vet and a pastor. Your report: ‘as instructed’." },
      stop:   { e: { c: 3, g: -2 }, flag: "lenzStop", r: "You write ‘no longer required’. By morning nobody inside the list reports to you." },
      choose: { e: { c: 1 }, flag: "lenzChoose", fx: S => lo(S, "heider", 6), r: "‘A free choice,’ he says. ‘From you.’ The woman downstairs bangs on the ceiling." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Heider has an unopened letter from a West Berlin publisher, and a question." },
          { who: "im", t: "The Neues Forum list is going round. Do I sign? You always tell me." },
          { who: "im", t: "Sign, and I'm theirs. Don't, and I'm yours. I only ever wanted to be printed." },
          { who: "im", if: S => fl(S, "lenzKnows"), t: "And whatever I say goes to Berlin. So say something Berlin can read." },
        ],
        opts: [
          { t: "Tell him to sign.", say: "Sign it. Then tell me who else does.", end: "sign" },
          { t: "Tell him to stop.", say: "Don't sign anything. We're finished.", end: "stop" },
          { t: "Let him choose.", say: "Do what you like. For once.", end: "choose" },
        ],
      },
    },
  },
};
