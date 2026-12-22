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
          { who: "nar", t: "You are in the flat of your neighbour, Herr Pohl. He has the same clock as in 1962, still two minutes fast, and he is fourteen years older." },
          { who: "nar", if: keep("pohl"), t: "On the dresser, on a little crocheted mat, stands a brand-new grey telephone." },
          { who: "pohl", if: keep("pohl"), t: "Two men from the Post came last Tuesday, Genosse, and put it in. It took them one week from the day they wrote to me." },
          { who: "pohl", if: keep("pohl"), t: "I had been on the waiting list for eight years, and then it took a week. I didn't ask why. I gave the two men a cup of tea." },
          { who: "nar", if: not(keep("pohl")), t: "On the dresser lies a little crocheted mat with nothing on it. The empty space is exactly the size of a telephone." },
          { who: "pohl", if: not(keep("pohl")), t: "I've been on the waiting list for a telephone for eight years, Genosse. I write to the Post about it every month." },
          { who: "pohl", if: not(keep("pohl")), t: "Lenin had a telephone in 1918. I only want one so that I can ring the tram company about the number 46." },
        ],
        clock: 12, silent: "dust",
        opts: [
          { v: "nachfragen", t: "Ask how.", say: "How does a man get a telephone in this city, Herr Pohl?", go: "how" },
          { t: "Promise to ring.", say: "I'll ring you from the office one day, just to see if it works.", bond: { pohl: 1 }, go: "ring" },
        ],
      },
      dust: {
        lines: [
          { who: "nar", if: keep("pohl"), t: "He dusts the receiver with his sleeve, although there isn't any dust on it." },
          { who: "nar", if: not(keep("pohl")), t: "He dusts the crocheted mat with his sleeve, although there isn't anything on it." },
          { who: "pohl", if: keep("pohl"), t: "In the evenings I pick it up sometimes, just to hear the tone. It's a very reliable tone." },
          { who: "pohl", if: not(keep("pohl")), t: "I've kept that place free since 1968. I don't even put my cap down on it." },
        ], go: "how",
      },
      how: {
        lines: [
          { who: "pohl", if: keep("pohl"), t: "You have to be persistent. You have to write letters, and you have to keep a carbon copy of each one." },
          { who: "pohl", if: keep("pohl"), t: "You won't find my number in the directory, by the way. I never asked them to put it in, and they never asked me." },
          { who: "pohl", if: not(keep("pohl")), t: "A doctor gets a telephone, and so does a Party secretary. A man who repairs lifts gets one too." },
          { who: "pohl", if: not(keep("pohl")), t: "But a man who ran trains for twenty-seven years has to write letters. I keep a carbon copy of every one." },
        ],
        opts: [
          { t: "Leave it there.", say: "You have to be persistent. I'll remember that, Herr Pohl.", end: "ask" },
          { t: "Promise to ring.", say: "I'll ring you from the office one day, just to see if it works.", bond: { pohl: 1 }, go: "ring" },
        ],
      },
      ring: {
        lines: [
          { who: "pohl", if: keep("pohl"), t: "Four o'clock would be a good time. I'm always at home at four." },
          { who: "pohl", if: not(keep("pohl")), t: "When I have a telephone, you'll be the first person I ring. The tram company will be the second." },
          { who: "nar", t: "He takes the calendar off its nail and writes your name in, for Wednesday at four. You didn't say Wednesday." },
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
      on:  { e: { xp: 3 }, r: "Mundt starts his stopwatch, just in case. Lotte II barks at a man with a long paper bag. He stops at once and opens it, to show all of you that it's only leeks." },
      off: { e: { c: 1 }, r: "‘Everything is your department,’ says Frau Grabowski. ‘You told us that yourself in 1962.’ Mundt finds the place in his notebook and shows you the date." },
    },
    start: "bench",
    nodes: {
      bench: {
        lines: [
          { who: "nar", t: "Your two Volunteers, Herr Mundt and Frau Grabowski, are on the same bench as fourteen years ago. They have a new dachshund, called Lotte II." },
          { who: "mundt", t: "We have something to report. Forty-eight boxes of bananas were delivered to the Kaufhalle on Tuesday, at fourteen minutes past six." },
          { who: "mundt", t: "But only twelve boxes ever reached the shelf. We counted them from the bus shelter." },
          { who: "grab", t: "So thirty-six boxes have disappeared, Genosse, in a Republic that counts everything else." },
        ],
        clock: 12, silent: "lotte",
        opts: [
          { v: "nachfragen", t: "Ask who took them.", say: "Did you see who carried them out?", go: "who" },
          { t: "‘Not my department.’", say: "Bananas are not my department, I'm afraid.", end: "off" },
        ],
      },
      lotte: {
        lines: [
          { who: "nar", t: "You don't know what to say. The dachshund sits down on your shoe and looks across at the Kaufhalle." },
          { who: "grab", t: "She knows who did it. She was there on Tuesday, and she barked at him." },
        ], go: "who",
      },
      who: {
        lines: [
          { who: "mundt", t: "It was a man in a Wartburg, with a tarpaulin on the roof rack. He came to the back door of the shop, not the front." },
          { who: "grab", t: "Herr Mundt didn't write down the number of the car. It's his eyes, you know." },
          { who: "mundt", t: "There is nothing wrong with my eyes. The tarpaulin was hanging over the number plate." },
          { who: "mundt", t: "You should ask the people in the queue outside the shop. A queue keeps better records than we do." },
        ],
        opts: [
          { t: "‘I'll look into it.’", say: "I'll look into it today.", end: "on" },
          { t: "‘Not my department.’", say: "Bananas are not my department, I'm afraid.", end: "off" },
        ],
      },
    },
  },

  // ── Thirty-six boxes · juli 1976 · het magazijn van de Kaufhalle ──────────────────
  // De bedrijfsleider komt binnen terwijl je de lijst leest.
  store76: {
    cast: { mgr: { n: "The manager", fig: "fig_burgeres", key: 0xe0e0c8 } },
    ends: {
      close:   { e: { g: -4, c: 4 }, flag: "bananaClosed", r: "Next Tuesday all forty-eight boxes are on the shelf, and the whole street has bananas. In August the Kaufhalle has a new manager, and Kessler's secretary doesn't speak to you." },
      take:    { e: { g: 2, c: -3 }, r: "You carry a box of bananas back to the office yourself. Kessler takes two of them and looks at you as if you had finally understood something." },
      weather: { e: { c: -1 }, flag: "bananaWeather", r: "‘So it was the weather in Ecuador,’ says Mundt, and he writes it down. Frau Grabowski says nothing. She has seen the Wartburg as well." },
    },
    start: "list",
    nodes: {
      list: {
        lines: [
          { who: "nar", t: "You are in the storeroom of the Kaufhalle, among the crates. On a nail by the scales hangs a list, written in biro." },
          { who: "nar", t: "‘Under the counter, Tuesday: SED district office 12 boxes. Poliklinik 6. Sports club 6. Kreisdienststelle MfS 12.’" },
          { who: "nar", t: "The last one is your own office. Kessler's secretary fetches the boxes on Wednesdays, and you have eaten some of those bananas yourself." },
          { who: "mgr", t: "That is a distribution list, Genosse. I'd ask you not to look at it as if it were a confession." },
        ],
        clock: 12, silent: "who",
        opts: [
          { v: "nachfragen", t: "Ask who decides.", say: "Who decides what goes on this list?", go: "who" },
          { v: "drohen", t: "Threaten the manager.", say: "Thirty-six boxes of bananas are missing. That is an economic crime.", go: "crime" },
        ],
      },
      who: {
        lines: [
          { who: "mgr", t: "Nobody decides it. The list was already hanging here when I started, and I've never dared to take it down." },
          { who: "mgr", t: "If I put every box on the shelf, the district office rings me up. Then the Poliklinik rings. And then your office rings." },
        ], go: "choose",
      },
      crime: {
        lines: [
          { who: "mgr", t: "In that case you should arrest your own secretary first. She's coming to collect your boxes tomorrow at ten." },
          { who: "nar", t: "She says it bravely. Then she takes the list off its nail and holds it out to you, and the paper is shaking." },
          { who: "mgr", t: "I only took this job because it's near the crèche. Please don't write down that I was rude." },
        ], go: "choose",
      },
      choose: {
        lines: [
          { who: "nar", t: "Outside, people are queuing for bananas that they won't get. Two pensioners and a dachshund are standing right at the front." },
        ],
        opts: [
          { t: "Close the ring.", say: "Next Tuesday every box goes on the shelf, and that includes ours.", end: "close" },
          { t: "Take your twelve.", say: "Put a box aside for my office. I'll carry it there myself.", end: "take" },
          { v: "luegen", t: "Blame the harvest.", say: "Tell the people in the queue that the harvest was bad in Ecuador.", end: "weather" },
        ],
      },
    },
  },

  // ── Brandt's flat · augustus 1977 · trappenhuis, Lychener Straße 40 ───────────────
  brandt77: {
    cast: { brandt: { n: "Dieter Brandt", fig: "fig_arbeider", key: 0xd8e8b0 } },
    ends: {
      evict: { e: { g: 3, c: -2 }, r: "A family from the waiting list gets the flat, tiled, painted and plumbed. Brandt goes back to his mother's kitchen. In September somebody sends him a bottle of Rotkäppchen, without a name." },
      legal: { e: { c: 2, g: -1 }, flag: "brandtFlat", r: "The housing administration is delighted to have a tenant who pays. A week later it sends Brandt a bill for the tiles, which he bought and laid himself." },
      fine:  { e: { g: 2 }, r: "He pays the fine in coins. Then he pays the rent for August, also in coins, and the housing administration accepts it as it always has." },
    },
    start: "stairs",
    nodes: {
      stairs: {
        lines: [
          { who: "nar", t: "In the doorway of flat four stands a man with a bucket of wet plaster. According to the records, nobody has lived here since 1975." },
          { who: "brandt", t: "My name is Brandt, and I'm a mechanic. Are you from the housing office, or are you from the other lot?" },
          { who: "brandt", t: "I do pay my rent, you know. I've paid it every month since 1975, and they've taken it every month." },
          { who: "brandt", t: "I have twenty-six receipts from them. Come in, if you like, but mind the threshold. The varnish is still wet." },
        ],
        clock: 12, silent: "bucket",
        opts: [
          { v: "nachfragen", t: "Ask about the receipts.", say: "Show me those receipts, please.", go: "receipts" },
          { v: "drohen", t: "‘Schwarzwohnen.’", say: "You know what it's called when somebody just moves into an empty flat, Herr Brandt.", go: "word" },
        ],
      },
      bucket: {
        lines: [
          { who: "nar", t: "He gets tired of holding the bucket and puts it down. Then he lifts it again and slides a newspaper under it, to protect the boards." },
          { who: "brandt", t: "I was on the waiting list for six years, and I slept in my mother's kitchen. Then somebody moved out of here, and nobody else moved in." },
        ], go: "receipts",
      },
      receipts: {
        lines: [
          { who: "nar", t: "He shows you a tin box with twenty-six rent receipts. Each one has the stamp of the housing administration, his own name and ‘flat four’." },
          { who: "brandt", t: "So they do know that I live here. They just don't know that they know it." },
        ], go: "choose",
      },
      word: {
        lines: [
          { who: "brandt", t: "It's called Schwarzwohnen, living in a flat without permission. I know the word." },
          { who: "nar", t: "He opens the bathroom door for you. The tiles are in three different greens, and every joint is straight." },
          { who: "brandt", t: "I carried those up here in a rucksack, four at a time. Before that there was only a tap and a bucket." },
        ], go: "choose",
      },
      choose: {
        lines: [
          { who: "brandt", t: "If I have to go, please tell me before Sunday. My mother is coming to see it, and I'd like to have the ceiling finished." },
        ],
        opts: [
          { t: "Legalise it.", say: "It takes one form and my signature, and then you can keep the flat.", end: "legal" },
          { t: "Fine him.", say: "You'll pay a fine of a hundred marks, and then we'll see.", end: "fine" },
          { v: "melden", t: "Evict him.", say: "The housing administration wants its flat back.", end: "evict" },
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
      pay:    { e: { fam: -1 }, r: "You take a packet of Jacobs from the shelf of seized parcels. There is still a card in it: ‘For Mutti, from Inge.’ You put the card back on the shelf." },
      refuse: { e: { c: 1 } },
    },
    start: "label",
    nodes: {
      label: {
        lines: [
          { who: "nar", t: "Your Volunteers have left you a note on the bench. It is written on the back of a Kaffee-Mix label, in Herr Mundt's capitals." },
          { who: "nar", t: "‘ALL REPORTS ARE SUSPENDED UNTIL FURTHER NOTICE.’" },
          { who: "grab", t: "We have been watching this square for you for fifteen years, and nobody ever paid us. We are pensioners, not mercenaries." },
          { who: "mundt", t: "We don't want any money. We want one packet of real coffee. You can leave it under the bench on Sunday." },
        ],
        clock: 12, silent: "mix",
        opts: [
          { v: "nachfragen", t: "Ask what's wrong with Kaffee-Mix.", say: "There is nothing wrong with Kaffee-Mix. It's perfectly good coffee.", go: "mix" },
          { v: "drohen", t: "Remind them of their duty.", say: "You report to the Republic, and not to a coffee tin.", go: "threat" },
        ],
      },
      mix: {
        lines: [
          { who: "grab", t: "Only half of it is coffee. The other half is roasted peas, rye and sugar beet. It says so on the packet." },
          { who: "mundt", t: "I can taste the peas. She says that it's the rye." },
        ], go: "heinze",
      },
      threat: {
        lines: [
          { who: "grab", t: "No, we report to this bench, Genosse. The bench has been here longer than you have." },
          { who: "nar", t: "Lotte II lies down across the note, and Herr Mundt lets her." },
        ], go: "heinze",
      },
      heinze: {
        lines: [
          { who: "mundt", t: "That's the coffee. Now tell him the other thing, or you won't sleep again tonight." },
          { who: "grab", t: "In March we wrote to you about Frau Heinze at number 20. She had a man staying on Thursdays. We'd have written it about anybody." },
          { who: "grab", t: "In April two gentlemen carried her things down the stairs. Her geranium was on top, still in its pot." },
          { who: "mundt", t: "It was ten past seven in the morning." },
          { who: "grab", t: "Where is she now, Genosse?", tone: "calm" },
        ], go: "choose",
      },
      choose: {
        lines: [
          { who: "nar", t: "You remember the note. You put it in a tray, and somebody else took it out. You don't know where Frau Heinze is." },
          { who: "nar", t: "You do know where there is coffee. The postal department has a shelf of parcels seized from the West, and nobody ever counts them." },
        ],
        opts: [
          { t: "Pay them.", say: "You'll find a packet of Jacobs under the bench on Sunday.", go: "paid" },
          { t: "Refuse.", say: "The Republic does not pay its people in coffee.", end: "refuse" },
        ],
      },
      paid: {
        lines: [
          { who: "grab", t: "That isn't what I asked you." },
          { who: "nar", t: "Herr Mundt puts his hand on her sleeve. She picks up the lead, and after a moment she nods." },
        ], end: "pay",
      },
    },
  },

  // ── A foreign object · augustus 1977 · kantoor, Kessler met de telex ──────────────
  telex77: {
    cast: { kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 } },
    ends: { go: { e: {}, r: "The tape measure is ten metres long. Kessler makes you roll it up in front of him, to be sure that you can." } },
    start: "telex",
    nodes: {
      telex: {
        lines: [
          { who: "nar", t: "You are in Kessler's office. A telex has come in from the border regiment, sent at 10.52 this morning." },
          { who: "nar", t: "‘One ball, leather, brown, has come over from West Berlin. It is lying in the border strip, approx. 25 m from the border marking.’" },
          { who: "nar", t: "‘Three children are standing on the Western side. They are waiting.’" },
          { who: "kessler", t: "The border troops write ‘approximately’. We don't do that in this office. We write down numbers." },
        ],
        clock: 12, silent: "tape",
        opts: [
          { v: "nachfragen", t: "Ask why it matters.", say: "But it's only a ball, Genosse Major.", go: "why" },
          { v: "notieren", t: "Read the slip underneath.", say: "What is that slip of paper underneath, Genosse Major?", go: "slip" },
        ],
      },
      why: {
        lines: [
          { who: "kessler", t: "Today it's a ball, and tomorrow it might be a ladder. The file has to say exactly how far it came." },
        ], go: "slip",
      },
      slip: {
        lines: [
          { who: "nar", t: "Under the telex he has pinned a slip of lined paper. It says: ‘10.29. Ball. G. & M.’ Those are your two pensioners on the bench.",
            note: { k: "n77ball", txt: "Aug 77: the Volunteers reported the ball at 10.29. Twenty-three minutes before the Grenztruppen." } },
          { who: "kessler", t: "They were twenty-three minutes faster than an entire regiment. File that under routine, and don't tell anybody about it." },
        ], go: "tape",
      },
      tape: {
        lines: [
          { who: "nar", t: "He takes a tape measure out of his drawer and holds it out to you." },
          { who: "kessler", t: "The army has signed a pass for you, so you can go and measure it. I want that tape back, and I want it rolled up." },
        ],
        opts: [
          { t: "Take the tape.", say: "I'll measure it to the centimetre, Genosse Major.", end: "go" },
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
          { who: "nar", t: "Your tape measure said {Y}. The telex from the border regiment says ‘approx. 25 m’. {P}" },
          { who: "nar", t: "There is one line left on your form. It asks for the distance between the ball and the border." },
          { who: "kessler", t: "Well, how far was it? I didn't lend you my tape measure for nothing." },
        ],
        clock: 12, silent: "choose",
        opts: [
          { v: "nachfragen", t: "Ask where to measure from.", say: "Do I measure from the Wall, or from the border marking?", go: "from" },
          { t: "Fill in the line.", say: "", go: "choose" },
        ],
      },
      from: {
        lines: [
          { who: "kessler", t: "From the marking. That's the real border, and it's on the other side of the Wall. Everybody forgets that." },
          { who: "kessler", t: "But you can measure from wherever you like, as long as you write down where you started." },
        ], go: "choose",
      },
      choose: {
        lines: [
          { who: "nar", t: "The typewriter is waiting for a number, and so is Kessler." },
        ],
        opts: [
          { t: "Write what the tape said.", say: "It was {Y}, Genosse Major.", end: "tape" },
          { t: "Write ‘25,00 m’.", say: "It was twenty-five metres exactly, Genosse Major.", end: "exact" },
          { t: "Write ‘approx. 25 m’.", say: "It was approximately twenty-five metres, Genosse Major.", end: "approx" },
        ],
      },
    },
  },
};
