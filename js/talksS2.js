// ===================== B5b · zijmissies Akte II als gesprekken (10 dec) =====================
// Formaat als talksS1.js. Kaartjes houden hun `fx` (clue, tw, qEnd, m25) en krijgen `key`; e, flag en r staan hier in `ends`.
// Zonder `r` in een end geldt de r van het kaartje (met zijn `dyn`). `spandau` is al een gesprek (spandau76, B2).
// vol2b (de rij) en vol3b (onder de bank) blijven kaartjes: het zijn uitkomsten van luisteren/afgeven.
const keep = k => S => S.own?.keeper === k;
const not = f => S => !f(S);

export const TALKSS2 = {
  // ── The telephone · april 1976 · Pohls flat ───────────────────────────────────────
  // Pohl als schrijver: aangesloten binnen een week (spoor). Anders: acht jaar op de lijst.
  phone76: {
    cast: { pohl: { n: "Herr Pohl", fig: "fig_burger", key: 0xd9cfa8 } },
    ends: {
      ask:  { e: {} },
      ring: { e: { fam: 1 } },
    },
    start: "door",
    nodes: {
      door: {
        lines: [
          { who: "nar", t: "Pohl's flat. The same clock, two minutes fast. Fourteen years older." },
          { who: "nar", if: keep("pohl"), t: "On the dresser, on a crocheted mat: a grey W63." },
          { who: "pohl", if: keep("pohl"), t: "Two men from the Post, Genosse. Last Tuesday. In a week." },
          { who: "pohl", if: keep("pohl"), t: "Eight years on the list. Then a week. The Post sent two men; I gave them tea." },
          { who: "nar", if: not(keep("pohl")), t: "On the dresser, on a crocheted mat: nothing. A space the size of a telephone." },
          { who: "pohl", if: not(keep("pohl")), t: "Eight years on the list, Genosse. I write to the Deutsche Post every month." },
          { who: "pohl", if: not(keep("pohl")), t: "Lenin had one in 1918. I'd settle for ringing the BVB about the 46." },
        ],
        clock: 12, silent: "dust",
        opts: [
          { v: "nachfragen", t: "Ask how.", say: "How does a man get a telephone, Herr Pohl?", go: "how" },
          { t: "Promise to ring.", say: "I'll ring you from the office. Once.", bond: { pohl: 1 }, go: "ring" },
        ],
      },
      dust: {
        lines: [
          { who: "nar", if: keep("pohl"), t: "He dusts the receiver with his sleeve. It is not dusty." },
          { who: "nar", if: not(keep("pohl")), t: "He dusts the crocheted mat with his sleeve. There is nothing on it." },
          { who: "pohl", t: "You're a quiet one. The 46 is quiet too, when it's late." },
        ], go: "how",
      },
      how: {
        lines: [
          { who: "pohl", if: keep("pohl"), t: "Persistence. Letters. A carbon of each." },
          { who: "pohl", if: keep("pohl"), t: "It isn't in the directory. I never put it in." },
          { who: "pohl", if: not(keep("pohl")), t: "A doctor gets one. A Party secretary. A man who mends lifts." },
          { who: "pohl", if: not(keep("pohl")), t: "A man who ran trains for twenty-seven years writes letters. With a carbon." },
        ],
        opts: [
          { t: "Leave it there.", say: "Persistence, Herr Pohl. I'll remember that.", end: "ask" },
          { t: "Promise to ring.", say: "I'll ring you from the office. Once.", bond: { pohl: 1 }, go: "ring" },
        ],
      },
      ring: {
        lines: [
          { who: "pohl", if: keep("pohl"), t: "Four o'clock is good. I'm always in at four." },
          { who: "pohl", if: not(keep("pohl")), t: "When I have one, you'll be the first. Then the BVB." },
        ], end: "ring",
      },
    },
  },

  // ── Operation Banana · juli 1976 · Kollwitzplatz, de bank ─────────────────────────
  banana76: {
    cast: {
      grab: { n: "Frau Grabowski", fig: "fig_burgeres", key: 0xf0d8e8 },
      mundt: { n: "Herr Mundt", fig: "fig_burger", key: 0xc8e0d0 },
    },
    ends: {
      on:  { e: { xp: 3 }, r: "Mundt starts his stopwatch, for luck. Lotte II barks at a man with a long paper bag. The bag is full of leeks." },
      off: { e: { c: 1 }, r: "‘Everything is your department,’ says Frau Grabowski. ‘You told us so in 1962.’ You did." },
    },
    start: "bench",
    nodes: {
      bench: {
        lines: [
          { who: "nar", t: "Same bench. Fourteen years. A new dachshund, Lotte II." },
          { who: "mundt", t: "Forty-eight boxes of bananas. Delivered Tuesday, six-fourteen." },
          { who: "mundt", t: "Twelve on the shelf. We counted from the bus shelter." },
          { who: "grab", t: "Thirty-six boxes, Genosse. In a Republic that counts everything else." },
        ],
        clock: 12, silent: "lotte",
        opts: [
          { v: "nachfragen", t: "Ask who took them.", say: "Who carried them out?", go: "who" },
          { t: "‘Not my department.’", say: "Bananas aren't my department.", end: "off" },
        ],
      },
      lotte: {
        lines: [
          { who: "nar", t: "Lotte II sits on your shoe and looks at the Kaufhalle." },
          { who: "grab", t: "She knows. She was there on Tuesday. She can't make a statement." },
        ], go: "who",
      },
      who: {
        lines: [
          { who: "mundt", t: "A Wartburg. Tarpaulin on the roof rack. The back door, not the front." },
          { who: "grab", t: "He didn't take the number. His eyes." },
          { who: "mundt", t: "My eyes are fine. The tarpaulin was over the plate." },
          { who: "mundt", t: "Ask the queue. Queues keep better records than we do." },
        ],
        opts: [
          { t: "‘I'll look into it.’", say: "I'll look into it. Today.", end: "on" },
          { t: "‘Not my department.’", say: "Bananas aren't my department.", end: "off" },
        ],
      },
    },
  },

  // ── Thirty-six boxes · juli 1976 · het magazijn van de Kaufhalle ──────────────────
  // De bedrijfsleider komt binnen terwijl je de lijst leest.
  store76: {
    cast: { mgr: { n: "The manager", fig: "fig_burgeres", key: 0xe0e0c8 } },
    ends: {
      close:   { e: { g: -4, c: 4 }, flag: "bananaClosed", r: "All forty-eight on the shelf next Tuesday. Kessler's secretary stops speaking to you." },
      take:    { e: { g: 2, c: -3 }, r: "You carry a box back to the office yourself. Kessler takes two and looks at you as if you had finally understood something." },
      weather: { e: { c: -1 }, flag: "bananaWeather", r: "‘Ecuador,’ says Mundt, and writes it down. Frau Grabowski says nothing. She has seen the Wartburg too." },
    },
    start: "list",
    nodes: {
      list: {
        lines: [
          { who: "nar", t: "The storeroom. Crates, a scale, a list on a nail, in biro." },
          { who: "nar", t: "‘Bückware, Tuesday. SED district office 12. Poliklinik 6. Sports club 6. Kreisdienststelle MfS 12.’" },
          { who: "nar", t: "Your own office. Kessler's secretary collects on Wednesdays. You've eaten some." },
          { who: "mgr", t: "That's a distribution list, Genosse. Not a confession." },
        ],
        clock: 12, silent: "who",
        opts: [
          { v: "nachfragen", t: "Ask who decides.", say: "Who writes this list?", go: "who" },
          { v: "drohen", t: "Threaten the manager.", say: "Thirty-six boxes. That's an economic crime.", go: "crime" },
        ],
      },
      who: {
        lines: [
          { who: "mgr", t: "Nobody writes it. It's always been written." },
          { who: "mgr", t: "Put them all out and the district office rings. Then the Poliklinik. Then you." },
        ], go: "choose",
      },
      crime: {
        lines: [
          { who: "mgr", t: "Then arrest your secretary first. She's due tomorrow at ten." },
        ], go: "choose",
      },
      choose: {
        lines: [
          { who: "nar", t: "Outside, the queue. Two pensioners and a dachshund at the front." },
        ],
        opts: [
          { t: "Close the ring.", say: "Next Tuesday, all of them go on the shelf. Mine too.", end: "close" },
          { t: "Take your twelve.", say: "Put a box aside for the office. I'll carry it.", end: "take" },
          { v: "luegen", t: "Blame the harvest.", say: "Tell the queue it's the harvest. In Ecuador.", end: "weather" },
        ],
      },
    },
  },

  // ── Brandt's flat · augustus 1977 · trappenhuis, Lychener Straße 40 ───────────────
  brandt77: {
    cast: { brandt: { n: "Dieter Brandt", fig: "fig_arbeider", key: 0xd8e8b0 } },
    ends: {
      evict: { e: { g: 3, c: -2 }, r: "The KWV gives the flat to a family off the list. It is tiled, painted and plumbed. Brandt gets a bottle of Rotkäppchen, unsigned." },
      legal: { e: { c: 2, g: -1 }, flag: "brandtFlat", r: "The KWV is delighted: a tenant who pays. A week later it sends Brandt a bill for the tiles it didn't lay." },
      fine:  { e: { g: 2 }, r: "He pays the fine in coins. Then the August rent, also in coins, to the KWV, which takes it." },
    },
    start: "stairs",
    nodes: {
      stairs: {
        lines: [
          { who: "nar", t: "A man in the doorway with a bucket of plaster. He doesn't put it down." },
          { who: "brandt", t: "Brandt. Mechanic. Flat four. Housing office, or the other lot?" },
          { who: "brandt", t: "I pay the rent. They take it. Every month since seventy-five." },
          { who: "brandt", t: "Twenty-six receipts. In my trade that's called a warranty." },
        ],
        clock: 12, silent: "bucket",
        opts: [
          { v: "nachfragen", t: "Ask about the receipts.", say: "Show me the receipts.", go: "receipts" },
          { v: "drohen", t: "‘Schwarzwohnen.’", say: "You know what this is called, Herr Brandt.", go: "word" },
        ],
      },
      bucket: {
        lines: [
          { who: "nar", t: "He puts the bucket down at last, on his own floor." },
          { who: "brandt", t: "Heavy. Like the waiting list. Eleven years on that." },
        ], go: "receipts",
      },
      receipts: {
        lines: [
          { who: "nar", t: "A tin box. Twenty-six receipts, KWV stamp, his name, flat four." },
          { who: "brandt", t: "They know I'm here. They just don't know they know." },
        ], go: "choose",
      },
      word: {
        lines: [
          { who: "brandt", t: "Schwarzwohnen. I know. I also know who tiled the bathroom. Me." },
        ], go: "choose",
      },
      choose: {
        lines: [
          { who: "brandt", t: "So. Which do you take home, Genosse: the flat, or me?" },
        ],
        opts: [
          { t: "Legalise it.", say: "One form. My signature. You keep the flat.", end: "legal" },
          { t: "Fine him.", say: "A hundred marks. Then we'll see.", end: "fine" },
          { v: "melden", t: "Evict him.", say: "The KWV wants its flat back.", end: "evict" },
        ],
      },
    },
  },

  // ── Payment in kind · augustus 1977 · Kollwitzplatz, de bank ──────────────────────
  coffee77: {
    cast: {
      grab: { n: "Frau Grabowski", fig: "fig_burgeres", key: 0xf0d8e8 },
      mundt: { n: "Herr Mundt", fig: "fig_burger", key: 0xc8e0d0 },
    },
    ends: {
      pay:    { e: { fam: -1 }, r: "Jacobs, from the shelf. Everybody uses it. Now so do you." },
      refuse: { e: { c: 1 } },
    },
    start: "label",
    nodes: {
      label: {
        lines: [
          { who: "nar", t: "A note on the back of a Kaffee-Mix label, in Mundt's capitals." },
          { who: "nar", t: "‘REPORTS SUSPENDED UNTIL FURTHER NOTICE.’" },
          { who: "grab", t: "Sixteen years, unpaid. We are pensioners, not mercenaries." },
          { who: "mundt", t: "We want no money. One packet of real coffee. Under the bench. Sunday." },
        ],
        clock: 12, silent: "mix",
        opts: [
          { v: "nachfragen", t: "Ask what's wrong with Kaffee-Mix.", say: "The Kaffee-Mix is perfectly good coffee.", go: "mix" },
          { v: "drohen", t: "Remind them who they report to.", say: "You report to the Republic. Not to a coffee tin.", go: "threat" },
        ],
      },
      mix: {
        lines: [
          { who: "grab", t: "Half coffee. Half roast peas, rye, beet. It's on the packet." },
          { who: "mundt", t: "Peas, I say. She says rye." },
        ], go: "choose",
      },
      threat: {
        lines: [
          { who: "grab", t: "We report to the bench. The bench has been here longer than you." },
          { who: "mundt", t: "Lotte reports to nobody. Lotte is on strike with us." },
        ], go: "choose",
      },
      choose: {
        lines: [
          { who: "nar", t: "Abteilung M, at the Bezirksverwaltung, keeps a shelf of seized parcels. Nobody counts it." },
        ],
        opts: [
          { t: "Pay them.", say: "Sunday. Under the bench. Jacobs.", end: "pay" },
          { t: "Refuse.", say: "The Republic doesn't pay in coffee.", end: "refuse" },
        ],
      },
    },
  },

  // ── A foreign object · augustus 1977 · kantoor, Kessler met de telex ──────────────
  telex77: {
    cast: { kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 } },
    ends: { go: { e: {}, r: "The tape is ten metres. Kessler watches you roll it up, to check you can." } },
    start: "telex",
    nodes: {
      telex: {
        lines: [
          { who: "nar", t: "A telex, relayed by the HA I liaison at the Grenzregiment. 10.52." },
          { who: "nar", t: "‘Ball, leather, brown. From West Berlin. In the strip, approx. 25 m from the border marking.’" },
          { who: "nar", t: "‘Three children, Western, waiting.’" },
          { who: "kessler", t: "Approximately is what the Grenztruppen write. We write numbers." },
        ],
        clock: 12, silent: "tape",
        opts: [
          { v: "nachfragen", t: "Ask why it matters.", say: "It's a ball, Genosse Major.", go: "why" },
          { v: "notieren", t: "Read the slip underneath.", say: "What's pinned underneath, Genosse Major?", go: "slip" },
        ],
      },
      why: {
        lines: [
          { who: "kessler", t: "It's a ball today. Tomorrow it's a ladder. The file must say how far." },
        ], go: "slip",
      },
      slip: {
        lines: [
          { who: "nar", t: "Pinned underneath, on lined paper: ‘10.29. Ball. G. & M.’",
            note: { k: "n77ball", txt: "Aug 77: the Volunteers reported the ball at 10.29. Two minutes before the Grenztruppen." } },
          { who: "kessler", t: "Two minutes ahead of a regiment. File it under routine. Tell nobody." },
        ], go: "tape",
      },
      tape: {
        lines: [
          { who: "nar", t: "He takes a tape measure from his drawer and holds it out." },
          { who: "kessler", t: "HA I has signed you a pass. The tape comes back. Rolled." },
        ],
        opts: [
          { t: "Take the tape.", say: "To the centimetre, Genosse Major.", end: "go" },
        ],
      },
    },
  },

  // ── Report: one ball · augustus 1977 · kantoor, het formulier ─────────────────────
  // ctx uit het kaartje (m25b.dyn): {Y} = wat het lint zei, {P} = de foto's.
  ball77: {
    cast: { kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 } },
    ends: {
      tape:   { e: { g: 1 } },
      exact:  { e: { g: 2, c: -1 } },
      approx: { e: { c: 1 } },
    },
    start: "form",
    nodes: {
      form: {
        lines: [
          { who: "nar", t: "The tape said {Y}. The telex says ‘approx. 25 m’. {P}" },
          { who: "nar", t: "One line is left on the form: distance." },
          { who: "kessler", t: "Well? I lent you my tape. What did it say?" },
        ],
        clock: 12, silent: "choose",
        opts: [
          { v: "nachfragen", t: "Ask where to measure from.", say: "From the wall, or from the marking?", go: "from" },
          { t: "Fill in the line.", say: "", go: "choose" },
        ],
      },
      from: {
        lines: [
          { who: "kessler", t: "The marking lies west of the wall, on our side of it. Everybody forgets." },
          { who: "kessler", t: "Measure from where you like. Write where you measured from." },
        ], go: "choose",
      },
      choose: {
        lines: [
          { who: "nar", t: "The typewriter waits. So does Kessler." },
        ],
        opts: [
          { t: "Write what the tape said.", say: "{Y}.", end: "tape" },
          { t: "Write ‘25,00 m’.", say: "Twenty-five metres, Genosse Major. Exactly.", end: "exact" },
          { t: "Write ‘approx. 25 m’.", say: "Approximately twenty-five.", end: "approx" },
        ],
      },
    },
  },
};
