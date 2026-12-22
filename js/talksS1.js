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
      drink: { e: { fam: 1 }, r: "‘You work too hard, Genosse,’ he says at the door. ‘The light on the stairs was still on at four this morning.’" },
    },
    start: "kitchen",
    nodes: {
      kitchen: {
        lines: [
          { who: "nar", t: "You are in the kitchen of your neighbour, Herr Pohl. It smells of chicory and coal. The clock on the wall runs two minutes fast." },
          { who: "pohl", t: "I can offer you some Muckefuck. It's made from roasted barley. The last time I had real coffee was in 1938." },
          { who: "pohl", t: "The number 46 tram was eleven minutes late this morning. I've written to the tram company about it." },
          { who: "nar", t: "A railway timetable is lying face down next to the stove. Somebody has written on the back of it in pencil." },
        ],
        clock: 12, silent: "quiet",
        opts: [
          { v: "nachfragen", t: "Ask about the timetable.", say: "Do you keep all your old timetables, Herr Pohl?", go: "sugar" },
          { t: "Ask about the letter.", say: "Does the tram company ever write back to you?", bond: { pohl: 1 }, go: "letter" },
        ],
      },
      letter: {
        lines: [
          { who: "pohl", t: "They've written back twice. The second time it was only to say that they had received my letter. I've kept that one as well." },
          { who: "pohl", t: "I always keep a carbon copy. Then nobody can tell me that I never wrote.",
            note: { k: "n62pohlcarbon", txt: "Jan 62: Pohl keeps a carbon of every letter he writes." } },
        ], go: "sugar",
      },
      quiet: {
        lines: [
          { who: "nar", t: "He fills up your cup, although you haven't drunk any of it." },
          { who: "pohl", t: "I usually have the wireless on at this time of day. I switched it off because you were coming." },
        ], go: "sugar",
      },
      sugar: {
        lines: [
          { who: "pohl", t: "I keep every one of them, from 1931 to 1958. If somebody asks me where a man was on a certain day, I can look it up." },
          { who: "nar", t: "He stops, and moves the sugar spoon until it lies straight beside your empty saucer." },
          { who: "pohl", t: "You'll want some sugar with that. I'm sure I have some somewhere. Wait a moment." },
          { who: "nar", t: "He goes into the pantry to look for it. The timetable is lying where you can reach it." },
        ],
        opts: [
          { t: "Turn it over.", say: "", end: "look" },
          { t: "Drink and go.", say: "Thank you, Herr Pohl. I have to get up early tomorrow.", end: "drink" },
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
      drank: { e: { fam: 4 }, r: "It is real coffee, and you had forgotten what that tastes like. Katrin watches you drink it, and for the first time in weeks she laughs." },
      asked: { e: { fam: -3, d: -2 }, r: "Everybody stays politely until six. Nobody opens the pineapple, and on the S-Bahn Katrin carries the bag herself." },
    },
    start: "jetty",
    nodes: {
      jetty: {
        lines: [
          { who: "nar", t: "It is Sunday, your day off. Katrin has taken you to the Müggelsee, where her mother is waiting with a picnic by the water." },
          { who: "nar", t: "Her mother unpacks a parcel from the West. There is Jacobs coffee in it, a tin of pineapple, and a bar of soap wrapped in Perlon stockings." },
          { who: "mother", t: "The first cup is for our guest, whatever it is that he does for a living." },
          { who: "katrin", t: "He isn't a guest, Mutti, he's with me. And it's his day off." },
        ],
        clock: 12, silent: "cup",
        opts: [
          { t: "Drink it.", say: "Thank you. It smells the way coffee used to smell.", go: "cup" },
          { v: "nachfragen", t: "Ask where it's from.", say: "Where does a parcel like this come from?", go: "ask" },
        ],
      },
      cup: {
        lines: [
          { who: "nar", t: "The lake is very calm. As far as you can see, nobody around you is writing anything down." },
          { who: "katrin", t: "You came home at four in the morning on three nights this week. You take your shoes off on the second floor.", tone: "calm" },
          { who: "nar", t: "She says it without turning her head. Then she pushes the tin of pineapple over to you, with the only fork in it." },
          { who: "katrin", t: "Eat something. Mutti is looking at us, and I've told her that you have an office job." },
        ],
        opts: [
          { t: "Blame the work.", say: "It was work, Katrin. That's all it ever is.", bond: { katrin: 1 }, end: "drank" },
          { v: "luegen", t: "Blame the trams.", say: "It was the trams, Katrin. The 46 was late again.", bond: { katrin: -1 }, flag: "sundayLie", end: "drank" },
        ],
      },
      ask: {
        lines: [
          { who: "mother", t: "It comes from my sister in Hanover. She married a man with a car." },
          { who: "katrin", t: "He knows that, Mutti. His office had your sister's address last October. They had it before he ever carried your shopping." },
          { who: "mother", t: "I see. Then I wonder why he asks." },
          { who: "nar", t: "She puts the coffee back into the parcel and folds the paper over it, along the old creases." },
        ], end: "asked",
      },
    },
  },

  // ── Visitor: Adenauer, K. · oktober 1961 · de overloop, Kollwitzstraße 12 ───────────
  hausbuch61: {
    cast: { pohl: { n: "Herr Pohl", fig: "fig_burger", key: 0xd9cfa8 } },
    ends: {
      q:      { e: { g: 1, c: -1 }, r: "You question the student for two hours. He has no idea who wrote it. In November there are curtains in flat four, and they are always closed." },
      strike: { e: { c: 1 }, r: "Pohl dries the ink with blotting paper. Your name now stands in the Hausbuch next to the Chancellor's, with the date and Pohl's initials." },
      up:     { e: { g: 2 }, r: "The housing administration does not think it is funny. It sends you a form and asks for the visitor's date of birth." },
    },
    start: "landing",
    nodes: {
      landing: {
        lines: [
          { who: "nar", t: "You meet Herr Pohl on the landing. He looks after the Hausbuch, in which every visitor to the building has to be written down. He holds it open like a hymn book." },
          { who: "pohl", t: "Somebody wrote this in on Saturday, for flat four. It's a very careful hand, and I don't recognise it." },
          { who: "nar", t: "You read: ‘Visitor: Adenauer, Konrad. Purpose of visit: social. Length of stay: two nights.’ Adenauer is the Chancellor of West Germany." },
          { who: "pohl", t: "The rules say that a visitor only has to be registered if he stays for more than three days. I register them from the first hour." },
          { who: "nar", t: "So he does. On the line above it is your own flat: ‘Visitor: Fräulein Katrin. From 19.40 to 22.15.’" },
          { who: "pohl", t: "I only write down who was here. Whether we believe it is a matter for your department." },
        ],
        clock: 12, silent: "wait",
        opts: [
          { v: "nachfragen", t: "Ask about flat four.", say: "Who lives in flat four at the moment?", go: "four" },
          { t: "Strike the entry.", say: "Would you lend me your ruler, Herr Pohl?", go: "ruler" },
          { v: "melden", t: "Report it upstairs.", say: "The housing administration can decide what to do about this.", end: "up" },
        ],
      },
      wait: {
        lines: [
          { who: "nar", t: "Herr Pohl goes on holding the book. After a while he licks his thumb and turns back a page, and then another. Your flat is on those as well." },
          { who: "pohl", t: "If it's only about flat four, Genosse, I can tell you who lives there." },
        ], go: "four",
      },
      four: {
        lines: [
          { who: "pohl", t: "He's a student. He has a typewriter and a sense of humour, and he has no curtains." },
          { who: "pohl", t: "He has even spelt Adenauer correctly. I looked it up in Neues Deutschland to make sure." },
        ],
        opts: [
          { v: "drohen", t: "Question flat four.", say: "Then I'll go and ask him how well he knows the Chancellor.", end: "q" },
          { t: "Strike the entry.", say: "Would you lend me your ruler, Herr Pohl?", go: "ruler" },
        ],
      },
      ruler: {
        lines: [
          { who: "nar", t: "You take Pohl's ruler and draw a neat line through the name of the Chancellor." },
          { who: "pohl", t: "Then I have to write underneath that it was crossed out by the authorities, and on which date." },
          { who: "pohl", t: "And your name has to go beside it, Genosse. That's the rule for everybody who changes anything in this book." },
          { who: "nar", t: "He holds out his pen. You sign on the line, and he turns the book round to read it." },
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
      test:   { e: { xp: 3 }, r: "Mundt starts his stopwatch, and Frau Grabowski puts on a hat with a veil. Lotte the dachshund is already staring at the postman." },
      home:   { e: { c: 1 }, r: "‘We see most of it from home anyway,’ says Frau Grabowski. They pick up the dog and leave. They will be back, because Frau Grabowski's window looks out on the same corner." },
      signed: { e: { g: 2, c: -2 }, r: "They sign as GI „Dackel“ and GI „Stoppuhr“. Frau Grabowski asks if an office like yours could look for a missing soldier. You say that you'll ask, and you never do." },
    },
    start: "bench",
    nodes: {
      bench: {
        lines: [
          { who: "nar", t: "It is January. Two pensioners are sitting on the bench by the sandpit on Kollwitzplatz, with a dachshund between them. They wave you over." },
          { who: "grab", t: "I'm Frau Grabowski, and this is Herr Mundt. He worked on the trams for thirty-one years. The dog is called Lotte." },
          { who: "mundt", t: "It was thirty-one years and four months. I still have the watch that proves it." },
          { who: "nar", t: "He has a stopwatch hanging round his neck on a bootlace." },
          { who: "grab", t: "We've been keeping an eye on this square since August. Somebody has to do it, and we've noticed that you're never here." },
        ],
        clock: 12, silent: "show",
        opts: [
          { v: "nachfragen", t: "Ask what they've seen.", say: "And what have you seen so far?", go: "seen" },
          { t: "Send them home.", say: "The Republic is grateful to you. Now go home and keep warm.", end: "home" },
        ],
      },
      show: {
        lines: [
          { who: "nar", t: "Herr Mundt presses his stopwatch, looks at you, and presses it again." },
          { who: "mundt", t: "That was nine seconds, Genosse. I'm sorry, I did it for thirty-one years. Frau Grabowski will tell you what it's about." },
        ], go: "seen",
      },
      seen: {
        lines: [
          { who: "mundt", t: "It's about the postman. He comes past twice a day, except on the days when he only comes once." },
          { who: "grab", t: "He drinks his coffee in the HO café in forty seconds. Nobody drinks a hot coffee as fast as that." },
          { who: "mundt", t: "It was forty-one seconds, to be exact. I rounded it down in his favour." },
          { who: "nar", t: "Frau Grabowski straightens the dog's collar. She doesn't look at the postman's side of the square while she speaks.", tone: "calm" },
          { who: "grab", t: "My son was reported missing in 1945. That man has walked past my letter box twice a day ever since, and he has never had anything for me." },
          { who: "mundt", t: "She likes to sit where she can see the corner. I keep her company, and I do the times.", tone: "whisper" },
        ],
        opts: [
          { t: "Set them a test.", say: "Then follow the postman tomorrow, and write down everything he does.", end: "test" },
          { v: "melden", t: "Sign them both.", say: "Please sign here, both of you, with your full names.", end: "signed" },
          { t: "Send them home.", say: "The Republic is grateful to you. Now go home and keep warm.", end: "home" },
        ],
      },
    },
  },
};
