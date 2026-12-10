// ===================== B5c · zijmissies Akte III als gesprekken (10 dec) · B5d · The cast =====================
// Formaat als talksS1/S2. Kaartjes houden hun `fx` (tw, qEnd) en krijgen `key`; e, flag en r staan hier in `ends`.
// vol4b (de potten in de kelder) en vol6b (hun laatste rapport) blijven kaartjes: uitkomst van afgeven/schaduwen, en het is hún tekst.
const tw = S => (S.tunnel = S.tunnel || {});
const hoa = v => S => tw(S).hoa === v;

export const TALKSS3 = {
  // ── Mach mit! · maart 1984 · trappenhuis Kollwitzstraße 12 ─────────────────────────
  krautz84: {
    cast: {
      krautz: { n: "Frau Krautz", fig: "fig_vrouw", key: 0xe8d0a0 },
      pohl: { n: "Herr Pohl", fig: "fig_burger", key: 0xd9cfa8 },
    },
    ends: {
      yes: { e: { fam: 2 }, r: "‘Wonderful,’ says Frau Krautz, and ticks you. Below, Pohl begins to look for green paint." },
      no:  { e: { c: -1 }, r: "‘So does everybody,’ says Frau Krautz, and moves your name to ‘Courtyard (weeding)’. In ink." },
    },
    start: "stairs",
    nodes: {
      stairs: {
        lines: [
          { who: "nar", t: "The second landing. A clipboard, a biro on a string, a woman between you and your door." },
          { who: "krautz", t: "‘Mach mit!’, Genosse. The Golden House Number. Kollwitzstraße 12 is entering." },
          { who: "krautz", t: "Stairwell painted. Courtyard planted. Wall newspaper current." },
          { who: "krautz", t: "Number 14 got it last year. Number 14. They keep rabbits on the balcony." },
          { who: "krautz", t: "You're down for paint. Green. Saturday, eight o'clock." },
        ],
        clock: 12, silent: "list",
        opts: [
          { v: "nachfragen", t: "Ask who volunteered you.", say: "Who put my name down?", go: "who" },
          { t: "Agree.", say: "Green. Saturday. I'll be there.", end: "yes" },
          { t: "Plead Saturday work.", say: "I work Saturdays, Frau Krautz.", end: "no" },
        ],
      },
      list: {
        lines: [
          { who: "nar", t: "She turns the clipboard round so you can read it. Every flat. Every name. Every job." },
          { who: "krautz", t: "Flat 3 has volunteered for the wall newspaper. Flat 3 doesn't know yet.", note: { k: "n84flat3", txt: "March 1984: flat 3 ‘volunteered’ for the wall newspaper. Nobody lives in flat 3." } },
        ], go: "who",
      },
      who: {
        lines: [
          { who: "krautz", t: "The house community did. By acclamation. You weren't there, so you couldn't object." },
          { who: "pohl", t: "Green? There's been no green since 1979. I wrote to the Reichsbahn. Twice." },
          { who: "krautz", t: "Then Herr Pohl will find some. He's down for ‘Paint (finding)’." },
        ],
        opts: [
          { t: "Agree.", say: "Green it is. Somehow.", end: "yes" },
          { t: "Plead Saturday work.", say: "I work Saturdays.", end: "no" },
        ],
      },
    },
  },

  // ── Two-tone · zaterdag · het trappenhuis ─────────────────────────────────────────
  twotone84: {
    cast: { krautz: { n: "Frau Krautz", fig: "fig_vrouw", key: 0xe8d0a0 } },
    ends: {
      two: { e: { fam: 2 }, r: "‘Two-tone,’ says Frau Krautz, and writes it on the form. The jury will call it ‘a bold contrast’." },
      rep: { e: { g: 2, c: -3 }, r: "The tin goes on file. The white stays on the walls. Nobody can unpaint a stairwell." },
    },
    start: "look",
    nodes: {
      look: {
        lines: [
          { who: "nar", t: "Ground floor to third: Reichsbahn green. Third to the top: white. Very white." },
          { who: "nar", t: "On the top step, an empty tin. West German. The lettering is too clean for here." },
          { who: "krautz", t: "Herr Pohl's tins ran out at the third floor. Then a tin arrived. From nobody." },
          { who: "krautz", t: "The jury comes when it comes. What do we call it?" },
        ],
        clock: 12, silent: "tin",
        opts: [
          { t: "Call it two-tone.", say: "Two-tone. Modern. Intended.", end: "two" },
          { v: "notieren", t: "Pick up the tin.", say: "Whose is this tin, Frau Krautz?", go: "tin" },
        ],
      },
      tin: {
        lines: [
          { who: "nar", t: "Alpinaweiß. Ten litres. A parcel stamp on the lid, half scraped off." },
          { who: "krautz", t: "It was on the landing. Paint doesn't have an address." },
          { who: "krautz", t: "Neither did the rabbits at number 14, and they still won." },
        ],
        opts: [
          { t: "Call it two-tone.", say: "Two-tone, then.", end: "two" },
          { v: "melden", t: "Report the Western paint.", say: "This goes to the office.", end: "rep" },
        ],
      },
    },
  },

  // ── The jury · september 1986 · het trappenhuis ───────────────────────────────────
  jury86: {
    cast: {
      chair: { n: "The jury chairman", fig: "fig_burger", key: 0xc8d8c0 },
      krautz: { n: "Frau Krautz", fig: "fig_vrouw", key: 0xe8d0a0 },
    },
    ends: {
      hang: { e: { fam: 2, c: -1 }, r: "Over the door. Within a week, ‘Stasi’ is scratched under it, very small. Frau Krautz polishes round it." },
      back: { e: { c: 3, g: -2 }, r: "There is no form for returning it. The district invents one. Number 14 gets it." },
      who:  { e: { d: 2 }, r: "‘It was suggested,’ says the chairman. He doesn't say by whom. He glances, once, at the Hausbuch." },
    },
    start: "award",
    nodes: {
      award: {
        lines: [
          { who: "nar", t: "Three men: Rat des Stadtbezirks and Nationale Front. Frau Krautz in her good coat." },
          { who: "chair", t: "The jury awards Kollwitzstraße 12 the Golden House Number." },
          { who: "krautz", t: "Oh.", tone: "whisper" },
          { who: "chair", t: "Particular merits: ‘a bold contrast’. And ‘exemplary vigilance in the house community’." },
          { who: "nar", t: "He looks at you when he says vigilance. So does Frau Krautz. So does the stairwell." },
        ],
        clock: 12, silent: "cry",
        opts: [
          { t: "Hang it up.", say: "It belongs to the house. Hang it up.", end: "hang" },
          { v: "nachfragen", t: "Ask who wrote ‘vigilance’.", say: "Who wrote ‘vigilance’?", end: "who" },
          { t: "Give it back.", say: "Take it back. I haven't earned it.", go: "recount" },
        ],
      },
      cry: {
        lines: [
          { who: "nar", t: "Frau Krautz is crying, quietly, into the clipboard." },
          { who: "krautz", t: "Number 14 will die.", tone: "whisper" },
        ],
        opts: [
          { t: "Hang it up.", say: "Hang it up, Frau Krautz.", end: "hang" },
          { v: "nachfragen", t: "Ask who wrote ‘vigilance’.", say: "Who wrote ‘vigilance’?", end: "who" },
        ],
      },
      recount: {
        lines: [
          { who: "chair", t: "Return it? Nobody has ever returned one." },
          { who: "krautz", t: "He's joking. He works in an office. They joke there." },
        ],
        opts: [
          { t: "Insist.", say: "I'm not joking.", end: "back" },
          { t: "Hang it up.", say: "I'm joking. Hang it up.", end: "hang" },
        ],
      },
    },
  },

  // ── A dog named Cocci · 5 maart 1985 · kantoor · de kopie ─────────────────────────
  copy85: {
    cast: { kes: { n: "Major Kessler", fig: "fig_stasi", key: 0xc8d4e0 } },
    ends: {
      feed: { e: {} },
      why:  { e: { c: 2, g: -1 } },
    },
    start: "desk",
    nodes: {
      desk: {
        lines: [
          { who: "nar", t: "A copy from the Passkontrolleinheit, Bornholmer Straße. Photographs clipped to it." },
          { who: "kes", t: "Night of the twenty-first: a Cocker Spaniel falls off a West Berlin viewing platform." },
          { who: "kes", t: "Into our strip. The Grenztruppen hold it. A vet. At 13.29 the same day, it goes back." },
          { who: "kes", t: "The crossing is in our Kreis. So is the paperwork. Fair copy by three." },
          { who: "kes", t: "After lunch Berlin reads nothing. After three, nothing at all." },
        ],
        clock: 12, silent: "photos",
        opts: [
          { t: "Feed in the paper.", say: "Two sheets, one carbon. By three.", end: "feed" },
          { v: "nachfragen", t: "Ask about the dog's file.", say: "Why does a dog need a file?", go: "why" },
        ],
      },
      photos: {
        lines: [
          { who: "nar", t: "The photographs: a dog, a barrier, a man in a West Berlin police cap. Nobody smiling." },
          { who: "kes", t: "Minute by minute. The head of the PKE can tell time. Can you type it?" },
        ],
        opts: [{ t: "Feed in the paper.", say: "By three.", end: "feed" }],
      },
      why: {
        lines: [
          { who: "kes", t: "It crossed the state border without papers. What would you call it?" },
          { who: "kes", t: "Besides. The dog is the only one who'll never read it." },
        ], end: "why",
      },
    },
  },

  // ── Kessler leest de reinschrift ──────────────────────────────────────────────────
  dog85: {
    cast: { kes: { n: "Major Kessler", fig: "fig_stasi", key: 0xc8d4e0 } },
    ends: {
      note: { e: { g: 1 }, r: "One line, no adjectives. The photographs go in an envelope. What became of the dog is not in the file." },
      obst: { e: { g: 3, c: -2 }, r: "Kessler likes the phrase and initials it. The photographs were taken anyway." },
      omit: { e: { g: -1, c: 2 }, r: "Kessler finds nothing about photographs and says nothing either. The file on the dog is closed." },
    },
    start: "line",
    nodes: {
      line: {
        lines: [
          { who: "nar", t: "Kessler reads your fair copy with a pencil, the way other men read with glasses." },
          { who: "kes", t: "This line. The West Berlin officer asks that next time nobody takes photographs." },
          { who: "kes", t: "He is only ‘a simple police officer’. Not a representative of the Senat." },
          { who: "kes", t: "Next time. He expects more dogs." },
          { who: "kes", t: "I'll initial whatever you write. Remember who reads it first." },
        ],
        clock: 14, silent: "wait",
        opts: [
          { t: "Note it, nothing else.", say: "He asked. We write that he asked.", end: "note" },
          { t: "Call it obstruction.", say: "An attempt to hinder the documentation.", end: "obst" },
          { t: "Leave it out.", say: "A policeman with an opinion isn't an incident.", end: "omit" },
        ],
      },
      wait: {
        lines: [
          { who: "nar", t: "Kessler waits. He taps the pencil on the photograph of the dog." },
          { who: "kes", t: "Three o'clock, comrade. The dog has already left." },
        ],
        opts: [
          { t: "Note it, nothing else.", say: "One line.", end: "note" },
          { t: "Leave it out.", say: "Leave it out.", end: "omit" },
        ],
      },
    },
  },

  // ── Preserved · september 1985 · Kollwitzplatz, de bank ───────────────────────────
  jar85: {
    cast: {
      grab: { n: "Frau Grabowski", fig: "fig_burgeres", key: 0xf0d8e8 },
      mundt: { n: "Herr Mundt", fig: "fig_burger", key: 0xc8e0d0 },
    },
    ends: {
      take:  { e: { xp: 3, c: -1 }, r: "Mundt clicks his stopwatch. ‘Twenty-three years, two months.’ The jar is warm from her handbag." },
      retired: { e: { c: 1 }, r: "‘Then he'll be easy to find,’ says Frau Grabowski. ‘Thuringia is mostly trees.’" },
    },
    start: "jar",
    nodes: {
      jar: {
        lines: [
          { who: "nar", t: "Same bench. Lotte III asleep under it. Frau Grabowski holds up a jam jar." },
          { who: "nar", t: "A yellow duster inside. The lid sealed with a rubber ring and sticking plaster." },
          { who: "grab", t: "The postman's scent. We took it off this bench in 1962." },
          { who: "mundt", t: "Your dog men do this now. My nephew is one. Jars, dusters, a shelf." },
          { who: "grab", t: "Our own jar. Our own duster. We were first. Write that somewhere." },
        ],
        clock: 12, silent: "lotte",
        opts: [
          { t: "Take the jar.", say: "I'll take it to the office.", end: "take" },
          { v: "nachfragen", t: "Ask how they kept it.", say: "Twenty-three years. Where?", go: "where" },
          { t: "Say the postman retired.", say: "The postman retired. In 1979.", end: "retired" },
        ],
      },
      lotte: {
        lines: [
          { who: "nar", t: "Lotte III wakes, sniffs the jar through the glass, and goes back to sleep." },
          { who: "mundt", t: "She has no training. She's a dachshund. They're born suspicious." },
        ], go: "where",
      },
      where: {
        lines: [
          { who: "grab", t: "In the pantry. Between the plum jam and the gherkins. Labelled." },
          { who: "mundt", t: "We moved it once. 1971. The gherkins needed the room." },
        ],
        opts: [
          { t: "Take the jar.", say: "I'll take it. Properly.", end: "take" },
          { t: "Say the postman retired.", say: "He retired. In 1979. To Thuringia.", end: "retired" },
        ],
      },
    },
  },

  // ── Unter den Linden · 6 juni 1987, nacht · de Volkspolizei ───────────────────────
  linden87: {
    cast: {
      vopo: { n: "The duty officer", fig: "fig_vopo", key: 0xb8c8a8 },
      grab: { n: "Frau Grabowski", fig: "fig_burgeres", key: 0xf0d8e8 },
      mundt: { n: "Herr Mundt", fig: "fig_burger", key: 0xc8e0d0 },
    },
    ends: {
      sign:  { e: { c: 1 }, r: "A boy with a mohican holds the door for Frau Grabowski. She thanks him and notes his description." },
      leave: { e: { g: 1, fam: -1 }, r: "Released at six, in good spirits. Mundt has timed every arrest. He posts you the figures." },
      ask:   { e: { xp: 3 }, r: "‘The Wall must go,’ says Frau Grabowski. ‘They sang it. I'm only reporting.’ She says it twice." },
    },
    start: "desk",
    nodes: {
      desk: {
        lines: [
          { who: "nar", t: "Past midnight, Whitsun. A Volkspolizei-Revier off Unter den Linden. Boys in leather." },
          { who: "nar", t: "At the end of it: Frau Grabowski, eighty-nine. Herr Mundt, ninety-one. A dachshund." },
          { who: "vopo", t: "They gave your name. They gave it before they gave their own." },
          { who: "mundt", t: "We were observing the youth. Very loud. The music came from the West, too." },
          { who: "mundt", t: "I timed the songs. Last night, Bowie, ‘Heroes’: six minutes ten. Hostile.", note: { k: "n87heroes", txt: "Whitsun 1987, Unter den Linden: Mundt timed ‘Heroes’, heard from the West. Six minutes ten." } },
        ],
        clock: 14, silent: "bench",
        opts: [
          { t: "Sign them out.", say: "My name. Their release.", end: "sign" },
          { v: "nachfragen", t: "Ask what they heard.", say: "What else did you hear?", end: "ask" },
          { t: "Leave them overnight.", say: "Let them stay until morning.", go: "night" },
        ],
      },
      bench: {
        lines: [
          { who: "nar", t: "A boy with a safety pin through his ear gives Lotte III his shoelace. She eats it." },
          { who: "grab", t: "He's from Köpenick. Seventeen. He told me without being asked. Imagine." },
        ],
        opts: [
          { t: "Sign them out.", say: "I'll sign.", end: "sign" },
          { v: "nachfragen", t: "Ask what they heard.", say: "What did they sing?", end: "ask" },
        ],
      },
      night: {
        lines: [
          { who: "vopo", t: "Overnight. Two pensioners. With the punks." },
          { who: "mundt", t: "Excellent. We'll have the full night." },
        ], end: "leave",
      },
    },
  },

  // ── Two hundred pairs · september 1987 · kamer 412 ────────────────────────────────
  hoa87: {
    cast: { hoa: { n: "Nguyen Thi Hoa", fig: "fig_burgeres", key: 0xe8e0c0 } },
    ends: {
      take:     { e: { g: 3, c: -4 }, r: "Two men carry out the Veritas. Hoa holds the door. The trousers stay on the bed. Nobody wants trousers." },
      customer: { e: { c: 2, fam: 1 }, r: "She measures you and writes nothing down. They fit better than anything you own. Katrin asks where they're from." },
      closed:   { e: { c: 3, g: -1 }, r: "‘No findings.’ The machine starts again at ten. In October the complainant buys a pair." },
    },
    start: "back",
    nodes: {
      back: {
        lines: [
          { who: "nar", t: "A noise complaint, a pass key. Hoa comes in from the late shift. You are by her machine." },
          { who: "hoa", t: "You are from the Wohnheim office? No. The Wohnheim office knocks." },
          { who: "hoa", t: "Four years at the clothing works. The same seam, all day. Then here: trousers." },
          { who: "hoa", t: "Two hundred pairs since spring. Your neighbours come to me. Not to the shops." },
        ],
        clock: 12, silent: "seam",
        opts: [
          { v: "nachfragen", t: "Ask what it's for.", say: "What do you need the money for?", go: "why" },
          { t: "Confiscate the machine.", say: "Unlicensed trade. The machine comes with me.", end: "take" },
          { t: "Close the complaint.", say: "Noise. No findings.", end: "closed" },
        ],
      },
      seam: {
        lines: [
          { who: "nar", t: "She takes off her coat and sits at the machine. She doesn't start it." },
          { who: "hoa", t: "You can wait. I wait every day. For the shop to have something." },
        ], go: "why",
      },
      why: {
        lines: [
          { who: "hoa", t: "My brother needs a bicycle. In Hanoi. Your shops have none for us." },
          { who: "hoa", t: "The crate goes when I go. Five bicycles are allowed. Mine is not full yet." },
        ],
        opts: [
          { t: "Order a pair.", say: "A hundred marks. Cash.", end: "customer" },
          { t: "Close the complaint.", say: "Noise. No findings.", end: "closed" },
          { t: "Confiscate the machine.", say: "I'm sorry. The machine.", end: "take" },
        ],
      },
    },
  },

  // ── The rule · november 1988 · kamer 412 ──────────────────────────────────────────
  hoa88: {
    cast: { hoa: { n: "Nguyen Thi Hoa", fig: "fig_burgeres", key: 0xe8e0c0 } },
    ends: {
      home:   { e: { g: 3, c: -8 }, r: "Schönefeld, a Tuesday. The crate follows by sea. She doesn't look back." },
      delay:  { e: { c: 6, d: 6 }, r: "Your memo needs three countersignatures. One signatory is away until March. By March, nobody wants to sign." },
      church: { e: { c: 4, d: 4, g: -2 }, r: "Pastor Kühn finds her a room above the parish hall. The works stops asking in January." },
    },
    start: "window",
    nodes: {
      window: {
        lines: [
          { who: "nar", t: "Room 412. Hoa at the window, her coat buttoned over the bump." },
          { who: "nar", if: hoa("taken"), t: "Where the machine stood, four marks on the lino. It's in your evidence room." },
          { who: "nar", if: hoa("customer"), t: "You are wearing her trousers. She looks at the seam, not at you." },
          { who: "hoa", if: hoa("closed"), t: "You wrote ‘no findings’. I remember. I asked a friend to read it to me." },
          { who: "hoa", t: "The director says: the plane home, or the clinic. Those are the choices." },
          { who: "hoa", t: "That is the agreement. Two governments signed it. Neither asked me." },
          { who: "hoa", t: "You sign things here. Sign something.", tone: "cut" },
        ],
        clock: 15, silent: "wait",
        opts: [
          { t: "Confirm the departure.", say: "The agreement is the agreement.", end: "home" },
          { v: "luegen", t: "Lose the paperwork.", say: "Papers get lost. These will.", end: "delay" },
          { t: "Send her to the church.", say: "Pastor Kühn, at Zion, takes people in.", end: "church" },
        ],
      },
      wait: {
        lines: [
          { who: "nar", t: "She waits. A tram goes by below. The window shakes in its frame and stops." },
          { who: "hoa", t: "In the works, silence is also a signature." },
        ],
        opts: [
          { t: "Confirm the departure.", say: "The agreement is the agreement.", end: "home" },
          { v: "luegen", t: "Lose the paperwork.", say: "Papers get lost.", end: "delay" },
          { t: "Send her to the church.", say: "Go to Pastor Kühn, at Zion.", end: "church" },
        ],
      },
    },
  },

  // ── The other side · 19 september 1989 · Kollwitzplatz ────────────────────────────
  west89: {
    cast: {
      grab: { n: "Frau Grabowski", fig: "fig_burgeres", key: 0xf0d8e8 },
      mundt: { n: "Herr Mundt", fig: "fig_burger", key: 0xc8e0d0 },
    },
    ends: {
      luck: { e: { fam: 1 }, r: "‘Discreetly,’ says Frau Grabowski, and puts on the veil from 1962. Everybody looks at it." },
      stay: { e: { c: 1 }, r: "‘Lotte III,’ says Mundt, and hands you the lead. They go anyway. You follow, with a dachshund." },
    },
    start: "bench",
    nodes: {
      bench: {
        lines: [
          { who: "nar", t: "The bench. A thermos, a stopwatch, two passports with visas, a string bag." },
          { who: "grab", t: "Mundt's cousin in Spandau has invited us every year since 1964. We never went." },
          { who: "mundt", t: "Somebody had to watch the square." },
          { who: "grab", t: "One day. To see what we've been missing. For the report." },
        ],
        clock: 12, silent: "thermos",
        opts: [
          { t: "Wish them luck.", say: "Good luck. Report on Monday.", end: "luck" },
          { v: "nachfragen", t: "Ask why now.", say: "Twenty-five years. Why now?", go: "why" },
          { t: "Ask who'll watch.", say: "Who'll watch the square?", end: "stay" },
        ],
      },
      thermos: {
        lines: [
          { who: "nar", t: "Mundt pours two lids of coffee. Real coffee. He doesn't say where from." },
          { who: "mundt", t: "Thousands went over the Hungarian border this month. We'll take the S-Bahn." },
        ], go: "why",
      },
      why: {
        lines: [
          { who: "grab", t: "Everybody's leaving. Somebody should check the address first." },
          { who: "mundt", t: "And we're ninety-three. Later is a short word at ninety-three." },
        ],
        opts: [
          { t: "Wish them luck.", say: "Then go. Come back.", end: "luck" },
          { t: "Ask who'll watch.", say: "Who'll watch the square?", end: "stay" },
        ],
      },
    },
  },

  // ════════════════════ B5d · The cast · september 1983 ════════════════════
  // Echte zaak: camera in een gipsarm (1982); de dienst beloonde verstopideeën. Hier: het Neuererwesen van de Kreisdienststelle.
  // ideas83 kiest de verstopplek (tunnel.cast.hide), photo op Kollwitzplatz, review83 = de commissie (+ het rapport van de Volunteers).
  ideas83: {
    cast: { kes: { n: "Major Kessler", fig: "fig_stasi", key: 0xc8d4e0 } },
    ends: {
      cast: { e: { g: 1, fam: -1 }, fx: S => { (tw(S).cast = tw(S).cast || {}).hide = "cast"; }, r: "Kessler rings the Poliklinik. Your left arm goes in plaster on Monday. It itches by Tuesday." },
      bag:  { e: {}, fx: S => { (tw(S).cast = tw(S).cast || {}).hide = "bag"; }, r: "Kessler takes a string bag from his own drawer. ‘My wife's. Bring it back. With the cabbage.’" },
      can:  { e: { c: 1 }, fx: S => { (tw(S).cast = tw(S).cast || {}).hide = "can"; }, r: "The caretaker lends you a zinc watering can. It has never watered anything. Neither will you." },
    },
    start: "circ",
    nodes: {
      circ: {
        lines: [
          { who: "nar", t: "A circular on your desk, initialled by four people. Kessler is the fifth." },
          { who: "kes", t: "Neuererwesen. The Bezirksverwaltung wants suggestions. From us too. By the thirtieth." },
          { who: "kes", t: "Subject: concealment of photographic equipment. A prize. A certificate. A handshake." },
          { who: "kes", t: "Last year Leipzig put a camera in a plaster cast. On a real arm. A broken one." },
          { who: "kes", t: "We have no broken arms. Yet. Ideas, comrade." },
        ],
        clock: 14, silent: "think",
        opts: [
          { t: "Propose a plaster cast.", say: "A cast. Ours will be better than Leipzig's.", go: "castq" },
          { t: "Propose a shopping bag.", say: "A shopping bag. Everybody carries one.", end: "bag" },
          { t: "Propose a watering can.", say: "A watering can.", go: "canq" },
        ],
      },
      think: {
        lines: [
          { who: "nar", t: "Kessler opens his drawer, takes out a Neuerervorschlag form, and slides it over." },
          { who: "kes", t: "Silence is not a suggestion. It has no form number." },
        ],
        opts: [
          { t: "Propose a shopping bag.", say: "A shopping bag.", end: "bag" },
          { t: "Propose a plaster cast.", say: "A plaster cast.", go: "castq" },
        ],
      },
      castq: {
        lines: [
          { who: "kes", t: "Better than Leipzig. On whose arm?" },
          { who: "kes", t: "The Poliklinik will plaster anything if the paperwork is from us. Even you." },
        ],
        opts: [{ t: "Offer your arm.", say: "Mine. The left one.", end: "cast" }, { t: "Take the bag instead.", say: "On reflection: a shopping bag.", end: "bag" }],
      },
      canq: {
        lines: [
          { who: "kes", t: "A watering can. In Prenzlauer Berg. There is nothing to water." },
          { who: "kes", t: "Except the cemetery. Fine. The dead are poor witnesses anyway." },
        ], end: "can",
      },
    },
  },

  review83: {
    cast: {
      kes: { n: "Major Kessler", fig: "fig_stasi", key: 0xc8d4e0 },
      ots: { n: "Hauptmann Wenzel, OTS", fig: "fig_burger", key: 0xd0d0d8 },
    },
    ends: {
      submit: { e: { g: 2, xp: 3 }, flag: "castPrize", r: "Certificate, handshake, three hundred marks. Six months on, an OTS circular claims the idea. Not you." },
      volun:  { e: { c: 2, g: -1 }, r: "Wenzel writes ‘detected by pensioners’ under ‘field test’. The suggestion goes back with a paperclip." },
      withd:  { e: { c: 1 }, r: "You withdraw it. Kessler submits Leipzig's cast with a new date. It wins a handshake." },
    },
    start: "table",
    nodes: {
      table: {
        lines: [
          { who: "nar", t: "Kessler's office. A man from the Operativ-Technischer Sektor with your photograph." },
          { who: "ots", if: S => (tw(S).cast || {}).pics, t: "Sharp. Square. A pensioner on a bench. Nobody would ever know." },
          { who: "ots", if: S => !(tw(S).cast || {}).pics, t: "A grey shape. Possibly a bench. Possibly the Fernsehturm." },
          { who: "ots", if: S => (tw(S).cast || {}).hide === "cast", t: "The cast is clean. Nobody's cast is clean after a week. Note that." },
          { who: "ots", if: S => (tw(S).cast || {}).hide === "bag", t: "A string bag. You can see the camera through the string." },
          { who: "ots", if: S => (tw(S).cast || {}).hide === "can", t: "A watering can, in September, on a square with no flowers." },
          { who: "kes", t: "And then there's this. Came to the front desk at eleven. Two handwritings. Lined paper." },
          { who: "nar", t: "‘One (1) male citizen, forty to fifty, photographing a bench. Device concealed. Clumsy.’", note: { k: "n83cast", txt: "Sept. 1983: two pensioners from the bench reported your test photograph within the hour." } },
        ],
        clock: 15, silent: "kes",
        opts: [
          { t: "Submit it anyway.", say: "A field test is a field test. Submit it.", end: "submit" },
          { v: "melden", t: "Attach their report.", say: "Attach the pensioners' report. It's data.", end: "volun" },
          { t: "Withdraw the suggestion.", say: "Withdraw it.", end: "withd" },
        ],
      },
      kes: {
        lines: [
          { who: "kes", t: "Two pensioners and a dachshund saw through the Ministry's newest technology." },
          { who: "kes", t: "Leipzig will never hear of this. Will they, Wenzel?" },
          { who: "ots", t: "Leipzig hears everything, Major. That's rather the point of us." },
        ],
        opts: [
          { t: "Submit it anyway.", say: "Submit it.", end: "submit" },
          { t: "Withdraw the suggestion.", say: "Withdraw it.", end: "withd" },
        ],
      },
    },
  },
};
