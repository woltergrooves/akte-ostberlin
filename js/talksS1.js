// ===================== B5a · zijmissies Akte I als gesprekken (10 dec) =====================
// Formaat als talks1.js. Kaartjes houden hun `fx` (clue, tw, qEnd) en krijgen `key`; e en r staan hier in `ends`.
// Zonder `r` in een end geldt de r van het kaartje (met zijn `dyn`).
// De kanarie (Frau Ziegler) zit nu als knoop in `moving61` (talks1.js).

export const TALKSS1 = {
  // ── Muckefuck · januari 1962 · Pohls keuken ──────────────────────────────────────
  pohl62: {
    cast: { pohl: { n: "Herr Pohl", fig: "fig_burger", key: 0xd9cfa8 } },
    ends: {
      look:  { e: { d: 1 } },
      drink: { e: { fam: 1 }, r: "‘You work too hard, Genosse,’ he says at the door. The stairwell light was on till four." },
    },
    start: "kitchen",
    nodes: {
      kitchen: {
        lines: [
          { who: "nar", t: "Pohl's kitchen. Chicory, coal, and a clock that runs two minutes fast." },
          { who: "pohl", t: "Muckefuck. Roasted barley. Real coffee was nineteen thirty-eight." },
          { who: "pohl", t: "The 46 was eleven minutes behind this morning. I wrote to the BVG." },
          { who: "nar", t: "A Reichsbahn timetable lies face down by the stove. On the back, pencil." },
        ],
        clock: 12, silent: "quiet",
        opts: [
          { v: "nachfragen", t: "Ask about the timetable.", say: "You keep your old timetables, Herr Pohl?", go: "sugar" },
          { t: "Ask about the letter.", say: "Does the BVG ever write back?", bond: { pohl: 1 }, go: "letter" },
        ],
      },
      letter: {
        lines: [
          { who: "pohl", t: "Twice. Once in fifty-four. Once to say they had my letter." },
          { who: "pohl", t: "I keep the carbons. Then nobody can say I didn't write.",
            note: { k: "n62pohlcarbon", txt: "Jan 62: Pohl keeps a carbon of every letter he writes." } },
        ], go: "sugar",
      },
      quiet: {
        lines: [
          { who: "pohl", t: "You don't say much, Genosse. That's all right. The kitchen talks." },
        ], go: "sugar",
      },
      sugar: {
        lines: [
          { who: "pohl", t: "I keep every timetable. Thirty-one to fifty-eight. A man should know where he was." },
          { who: "pohl", t: "Sugar. I have sugar somewhere. Wait." },
          { who: "nar", t: "He goes into the pantry. The timetable is within reach." },
        ],
        opts: [
          { t: "Turn it over.", say: "", end: "look" },
          { t: "Drink and go.", say: "Thank you, Herr Pohl. I have an early start.", end: "drink" },
        ],
      },
    },
  },

  // ── Sunday · zondag 26 augustus 1962 · Müggelsee · Katrin en haar moeder ────────────
  // Drie weken voor de nacht. Het Westpaket uit Hannover (motief koffie: Jacobs).
  sunday62: {
    cast: {
      katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff },
      mother: { n: "Her mother", fig: "fig_burgeres", key: 0xe8d0c0 },
    },
    ends: {
      drank: { e: { fam: 4 }, r: "Real coffee. You'd forgotten. Katrin watches you drink it and laughs at nothing in particular." },
      asked: { e: { fam: -3, d: -2 }, r: "The afternoon is over, though everyone stays till six." },
    },
    start: "jetty",
    nodes: {
      jetty: {
        lines: [
          { who: "nar", t: "Sunday. The S-Bahn to Friedrichshagen, then the path along the water." },
          { who: "nar", t: "Jacobs coffee. A tin of pineapple. Perlon stockings round a bar of soap." },
          { who: "mother", t: "First cup to the guest. Whatever he is." },
          { who: "katrin", t: "He's not a guest, Mutti. It's his day off." },
        ],
        clock: 12, silent: "cup",
        opts: [
          { t: "Drink it.", say: "Thank you. It smells like before.", go: "cup" },
          { v: "nachfragen", t: "Ask where it's from.", say: "Where does a parcel like that come from?", go: "ask" },
        ],
      },
      cup: {
        lines: [
          { who: "nar", t: "The lake is very flat. Nobody writes anything down." },
          { who: "katrin", t: "Four o'clock, three nights this week." },
          { who: "katrin", t: "I'm only saying I can count. Eat your pineapple." },
        ],
        opts: [
          { t: "Blame the work.", say: "Work, Katrin. That's all it is.", bond: { katrin: 1 }, end: "drank" },
          { v: "luegen", t: "Blame the trams.", say: "The trams, Katrin. The 46.", bond: { katrin: -1 }, flag: "sundayLie", end: "drank" },
        ],
      },
      ask: {
        lines: [
          { who: "mother", t: "Hannover. My sister. She married a man with a car." },
          { who: "katrin", t: "Mutti." },
          { who: "mother", t: "What? He asked. They always ask." },
        ], end: "asked",
      },
    },
  },

  // ── Visitor: Adenauer, K. · oktober 1961 · de overloop, Kollwitzstraße 12 ───────────
  hausbuch61: {
    cast: { pohl: { n: "Herr Pohl", fig: "fig_burger", key: 0xd9cfa8 } },
    ends: {
      q:      { e: { g: 1, c: -1 }, r: "Two hours of questions. The student spells Adenauer correctly every time." },
      strike: { e: { c: 1 }, r: "Pohl blots the line and initials it. He initials everything." },
      up:     { e: { g: 2 }, r: "The Verwaltung does not find it funny. It sends a form asking for the visitor's date of birth." },
    },
    start: "landing",
    nodes: {
      landing: {
        lines: [
          { who: "nar", t: "The landing. Herr Pohl holds the Hausbuch open like a hymn book." },
          { who: "pohl", t: "Saturday. Flat four. A careful hand. Nobody's I know." },
          { who: "nar", t: "‘Visitor: Adenauer, Konrad. Purpose: social. Two nights.’" },
          { who: "pohl", t: "The rules say more than three days. I register from the first." },
          { who: "pohl", t: "I register. Believing is your department." },
        ],
        clock: 12, silent: "wait",
        opts: [
          { v: "nachfragen", t: "Ask about flat four.", say: "Who lives in flat four now?", go: "four" },
          { t: "Strike the entry.", say: "Lend me your ruler, Herr Pohl.", go: "ruler" },
          { v: "melden", t: "Report it upstairs.", say: "The Verwaltung can decide what this is.", end: "up" },
        ],
      },
      wait: {
        lines: [
          { who: "pohl", t: "You're thinking. I'll hold it. It isn't heavy." },
        ], go: "four",
      },
      four: {
        lines: [
          { who: "pohl", t: "A student. A typewriter, a sense of humour, no curtains." },
          { who: "pohl", t: "He spelt Adenauer correctly. I checked it in Neues Deutschland." },
        ],
        opts: [
          { v: "drohen", t: "Question flat four.", say: "Then I'll ask him how well he knows the Chancellor.", end: "q" },
          { t: "Strike the entry.", say: "Lend me your ruler, Herr Pohl.", go: "ruler" },
        ],
      },
      ruler: {
        lines: [
          { who: "nar", t: "You draw a line through it with Pohl's ruler. Neatly." },
          { who: "pohl", t: "Then I write underneath: struck by the organs. With the date." },
          { who: "pohl", t: "Now the book records that it was there." },
        ], end: "strike",
      },
    },
  },

  // ── Two pensioners and a dachshund · januari 1962 · Kollwitzplatz, de bank ──────────
  bench62: {
    cast: {
      grab: { n: "Frau Grabowski", fig: "fig_burgeres", key: 0xf0d8e8 },
      mundt: { n: "Herr Mundt", fig: "fig_burger", key: 0xc8e0d0 },
    },
    ends: {
      test:   { e: { xp: 3 }, r: "Mundt starts his stopwatch. Frau Grabowski puts on a hat with a veil. Lotte is already looking at the postman." },
      home:   { e: { c: 1 }, r: "‘Home,’ says Frau Grabowski, ‘is where we see the most.’ They go. They will be back. They live opposite." },
      signed: { e: { g: 2, c: -2 }, r: "GI „Dackel“ and GI „Stoppuhr“. Mundt asks if there is a uniform. There isn't." },
    },
    start: "bench",
    nodes: {
      bench: {
        lines: [
          { who: "nar", t: "Kollwitzplatz, January. Two pensioners on the bench by the sandpit, and a dachshund." },
          { who: "grab", t: "Grabowski. This is Herr Mundt, thirty-one years on the trams. And Lotte." },
          { who: "mundt", t: "Thirty-one years, four months. I have the watch to prove it." },
          { who: "nar", t: "A stopwatch hangs round his neck on a bootlace." },
          { who: "grab", t: "We've watched the square since August. Somebody has to. You're never here. We noticed." },
        ],
        clock: 12, silent: "show",
        opts: [
          { v: "nachfragen", t: "Ask what they've seen.", say: "And what have you seen?", go: "seen" },
          { t: "Send them home.", say: "The Republic thanks you. Go home and keep warm.", end: "home" },
        ],
      },
      show: {
        lines: [
          { who: "grab", t: "He's not talking. Herr Mundt, time it." },
          { who: "mundt", t: "Nine seconds of silence. I timed it." },
        ], go: "seen",
      },
      seen: {
        lines: [
          { who: "mundt", t: "The postman. Twice a day, except when once." },
          { who: "grab", t: "He drinks his coffee in the HO café in forty seconds. Nobody drinks that fast." },
          { who: "mundt", t: "Forty-one. I rounded down. In his favour." },
          { who: "grab", t: "And Lotte doesn't like him. Lotte is never wrong." },
        ],
        opts: [
          { t: "Set them a test.", say: "Follow the postman tomorrow. Write everything down.", end: "test" },
          { v: "melden", t: "Sign them both.", say: "Sign here, both of you. Full names.", end: "signed" },
          { t: "Send them home.", say: "The Republic thanks you. Go home and keep warm.", end: "home" },
        ],
      },
    },
  },
};
