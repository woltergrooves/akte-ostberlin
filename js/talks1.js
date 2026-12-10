// ===================== Hoofdlijn 2.0 · Akte I · scripts writers' room (zie AKTE1-WR.md) =====================
// Concept: nog niet geïmporteerd. Formaat als talks.js, plus `ends` (concept voor het kaartje) en `nr9`.
// Regels ≤ ±90 tekens. Opties ≤ 5 woorden, werkwoord voorop.

export const TALKS1 = {
  // ── 1 · 13 augustus 1961 · Bernauer Straße · Thomas ─────────────────────────────
  line61: {
    cast: { thomas: { n: "Thomas", fig: "fig_burger", key: 0xffc98a } },
    ends: {
      rep:   { e: { g: 3, c: -4 }, flag: "thomasNamed61", r: "‘Student T., sympathetic to provocateurs.’ You leave out that he is your brother. The form has no box for brothers." },
      home:  { e: { fam: 2 }, r: "He goes, slowly, and looks back twice. The suitcase reaches the pavement. Someone in Wedding applauds." },
      stand: { e: { c: 3, d: 3 }, flag: "thomasCrowd61", r: "You watch together until the line holds. Neither of you says a word on the tram home." },
    },
    start: "line",
    nodes: {
      line: {
        lines: [
          { who: "nar", t: "Bernauer Straße, a week after the wire. The doors are nailed shut. The pavement is West." },
          { who: "nar", t: "Third floor: a woman lowers a suitcase on a washing line. Nobody breathes." },
          { who: "thomas", t: "Engineering problem. Mass, rope, nerve." },
          { who: "thomas", t: "She has two of the three." },
          { who: "thomas", t: "Ah. The Leutnant's come to count us.", tone: "cut" },
        ],
        clock: 10, silent: "count",
        opts: [
          { v: "nachfragen", t: "Ask why he's here.", say: "Why aren't you with your FDJ group?", go: "here" },
          { t: "Count with him.", say: "Somebody has to. Help me.", bond: { thomas: 1 }, go: "count" },
          { v: "drohen", t: "Order him home.", say: "Go home. That's an order.", e: { c: -2 }, bond: { thomas: -1 }, go: "threat" },
        ],
      },
      here: {
        lines: [
          { who: "thomas", t: "On the thirteenth they sent us to stand behind the Kampfgruppen at the Gate." },
          { who: "thomas", t: "I took a wrong turn. Three kilometres of wrong turn.", note: { k: "n61fdj", txt: "Thomas, Aug 1961: left his FDJ group at the Brandenburg Gate on the 13th. Walked off." } },
        ], go: "rope",
      },
      count: {
        lines: [
          { who: "thomas", t: "Sixty-one on this side. Four Vopos. One Leutnant, counting." },
          { who: "thomas", t: "Put me down as sixty-two. I like to be counted.", tone: "calm" },
        ], go: "rope",
      },
      threat: {
        lines: [
          { who: "thomas", t: "Yes, Herr Leutnant." },
          { who: "nar", t: "He doesn't move. He has never once moved when told to." },
        ], go: "rope",
      },
      rope: {
        lines: [
          { who: "nar", t: "The line jerks. The suitcase swings into the drainpipe and hangs there." },
          { who: "thomas", t: "Wrong knot. A bowline, and she'd be in Wedding by now." },
          { who: "nar", t: "Below the window a Vopo is hammering on the front door. Inside, feet on the stairs." },
          { who: "thomas", t: "How long to climb three floors? Twenty seconds. Twenty-five with a cap.", note: { k: "n61sums", txt: "Thomas times everything. Three floors: ‘twenty seconds, twenty-five with a cap’." } },
          { who: "thomas", t: "She'll make it. Write that down, if you're writing.", tone: "whisper" },
        ],
        clock: 12, silent: "ropeSilent",
        opts: [
          { v: "melden", t: "Write him down.", end: "rep" },
          { t: "Send him home.", say: "Go home. Mother has made soup.", end: "home" },
          { v: "schweigen", t: "Watch the rope.", end: "stand" },
        ],
      },
      ropeSilent: {
        lines: [
          { who: "nar", t: "You say nothing. The suitcase comes loose and drops the last metre." },
        ], end: "stand",
      },
    },
  },

  // ── 2 · augustus 1961 · Kreisdienststelle · Kessler ─────────────────────────────
  // Na line61. Twee keuzes: wat je over de naam zegt (als Thomas erin staat), en wat je schrapt.
  lunch61: {
    cast: { kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 } },
    ends: {
      names: { e: { c: 3, g: -1 }, flag: "cutNames61", r: "Two pages, no names. Kessler signs it. ‘Berlin will think the whole street is one man.’" },
      adj:   { e: { g: 2 }, flag: "cutAdj61", r: "Two pages, forty names, no adjectives. Kessler signs it without reading the names. Somebody will." },
    },
    start: "desk",
    nodes: {
      desk: {
        lines: [
          { who: "nar", t: "Hauptmann Kessler reads your report standing up, the way other men read menus." },
          { who: "kessler", t: "Four pages. Berlin has a two-page lunch." },
          { who: "kessler", t: "Write it so they read it before lunch. After lunch they read nothing." },
          { who: "kessler", t: "Forty names and twice as many adjectives. A report, not a wedding speech.", if: S => !S.flags?.thomasNamed61 },
          { who: "kessler", t: "‘Student T., sympathetic to provocateurs.’ An initial.", if: S => S.flags?.thomasNamed61 },
          { who: "kessler", t: "Your initial too, I expect. I like coincidences, in writing.", tone: "calm", if: S => S.flags?.thomasNamed61 },
        ],
        clock: 9, silent: "nameSilent",
        opts: [
          { t: "Accept two pages.", say: "Two pages, Genosse Hauptmann. Understood.", if: S => !S.flags?.thomasNamed61, go: "key" },
          { t: "Admit he's your brother.", if: S => S.flags?.thomasNamed61, say: "He's my brother, Genosse Hauptmann.", bond: { kessler: 1 }, flag: "toldKessler61",
            nr9: { p: "kessler", k: "brother", t: "1961. Knows Thomas is your brother. You told him yourself." }, go: "named" },
          { v: "luegen", t: "Call him a cousin.", if: S => S.flags?.thomasNamed61, say: "A cousin. Distant. We don't speak.", e: { c: -2 }, flag: "liedKessler61",
            nr9: { p: "kessler", k: "cousin", t: "1961. Was told ‘cousin’. Wrote something on his blotter." }, go: "cousin" },
        ],
      },
      nameSilent: {
        lines: [
          { who: "kessler", t: "Then I'll assume what I assumed. Don't make me assume twice.", if: S => S.flags?.thomasNamed61 },
          { who: "kessler", t: "Silence. Good. Silence fits on two pages.", if: S => !S.flags?.thomasNamed61 },
          { who: "nar", t: "He folds the page so the line disappears into the crease.", if: S => S.flags?.thomasNamed61 },
        ], go: "key",
      },
      named: {
        lines: [
          { who: "kessler", t: "Brother. Hm. Better said by you than found by me." },
          { who: "kessler", t: "Keep him out of the next one. I'll keep him out of this one." },
        ], go: "key",
      },
      cousin: {
        lines: [
          { who: "kessler", t: "A cousin. Same nose, I expect." },
          { who: "nar", t: "He writes something on his blotter, small, and turns the blotter over." },
        ], go: "key",
      },
      key: {
        lines: [
          { who: "nar", t: "He opens the bottom drawer. A bottle of Nordhäuser lies in it like a patient." },
          { who: "kessler", t: "This drawer is locked. You get a key. Fridays and emergencies." },
          { who: "kessler", t: "Most emergencies happen on a Friday. Nobody knows why." },
          { who: "nar", t: "A small brass key on a loop of string.", note: { k: "n61key", txt: "Kessler, Aug 1961: gave you the key to his bottom drawer. ‘Fridays and emergencies.’" } },
          { who: "nar", t: "He pencils 16.20 on page one.",
            note: { k: "n61time", txt: "Kessler, Aug 1961, pencilled ‘16.20’ on your report. ‘Berlin likes a time.’" } },
          { who: "kessler", t: "Berlin likes a time. Any time, so long as it's exact." },
          { who: "nar", t: "In the margin, his pencil: ‘Tuesday?’ You never reported a Tuesday.", if: S => S.own?.keeper === "kessler" },
          { who: "kessler", t: "A Herr Pohl writes to us. The 46 was eleven minutes late. You were on it." },
          { who: "nar", t: "Pohl's letter, on a prewar Olympia. The small e jumps above the line.", if: S => S.own?.keeper === "pohl",
            note: { k: "n61olympia", txt: "Pohl's letter to the Kreisdienststelle, typed on an Olympia: the small e jumps above the line." } },
          { who: "nar", t: "Pohl's letter, on a prewar Olympia. Heavy type, very straight.", if: S => S.own?.keeper !== "pohl",
            note: { k: "n61olympia", txt: "Pohl's letter to the Kreisdienststelle, typed on an Olympia: heavy, straight type." } },
          { who: "kessler", t: "He writes to everyone. The BVG has a drawer just for him." },
          { who: "kessler", t: "Now. Two pages. Use my machine; yours has no ribbon." },
          { who: "nar", t: "His Optima: the small e sits a hair below the line.", if: S => S.own?.keeper === "kessler",
            note: { k: "n61optima", txt: "Kessler's Optima: the small e sits slightly below the line." } },
          { who: "nar", t: "His Optima is loud and clean. Every letter lands where it should.", if: S => S.own?.keeper !== "kessler",
            note: { k: "n61optima", txt: "Kessler's Optima: clean type, nothing out of line." } },
          { who: "kessler", t: "Berlin can have names or adjectives. Berlin can't afford both." },
        ],
        clock: 12, silent: "adjSilent",
        opts: [
          { t: "Cut the names.", say: "The names, then. The street, not the people.", end: "names" },
          { t: "Cut the adjectives.", say: "The adjectives. Berlin can make up its own.", end: "adj" },
        ],
      },
      adjSilent: {
        lines: [
          { who: "kessler", t: "Adjectives, then. Berlin files nouns. Adjectives are for the newspapers." },
        ], end: "adj",
      },
    },
  },

  // ── 4 · 24 september 1961 · ontruiming Bernauer Straße · Frau Riedel, Gerd ──────────
  // 3D: vrachtwagens, meubels. Jij hebt het formulier. De keuze bepaalt wie er in flat 3 komt te wonen.
  moving61: {
    cast: {
      riedel: { n: "Frau Riedel", fig: "fig_vrouw", key: 0xe8d8f0 },
      vp: { n: "Wachtmeister", fig: "fig_vopo", key: 0xc8d8b0 },
      gerd: { n: "Gerd", fig: "fig_arbeider", key: 0xffe0a0 },
      ziegler: { n: "Frau Ziegler", fig: "fig_burgeres", key: 0xf0e0c8 },
    },
    ends: {
      pos:   { e: { d: 2, c: 2 }, flag: "riedelFlat3", r: "‘Attitude: positive.’ Flat 3, across from number nine. Clear view of your window." },
      hos:   { e: { g: 3, c: -3 }, flag: "riedelHostile", r: "‘Attitude: hostile.’ She gets a room in Weißensee. Flat 3, across from number nine, stays empty. Its window stays dark." },
      blank: { e: { g: -2 }, flag: "riedelBlank", r: "The form comes back from Kessler: ‘Attitude?’ in green ink. By then she has gone to her niece. Flat 3 stays empty." },
    },
    start: "form",
    nodes: {
      form: {
        lines: [
          { who: "nar", t: "24 September. Two lorries, one form, forty-one households." },
          { who: "nar", t: "The form asks: name, rooms, furniture, political attitude." },
          { who: "riedel", t: "Riedel, Martha. Since nineteen eleven. Put that down first." },
          { who: "vp", t: "Grandmother, the lorry leaves at ten. With or without the sideboard." },
          { who: "riedel", t: "The stove stays? Then I stay with the stove." },
        ],
        clock: 12, silent: "lorry",
        opts: [
          { v: "nachfragen", t: "Ask about the stove.", say: "What's special about the stove?", go: "stove" },
          { t: "Carry the sideboard.", say: "Take the other end, Wachtmeister.", bond: { riedel: 1 }, go: "carry" },
          { v: "drohen", t: "Hurry her along.", say: "The lorry leaves at ten. So do you.", e: { c: -2 }, go: "lorry" },
        ],
      },
      stove: {
        lines: [
          { who: "riedel", t: "My husband built it. Nineteen twenty-six. Green tiles, he chose them." },
          { who: "riedel", t: "From the kitchen I could see the cemetery. Where he is.", tone: "whisper" },
          { who: "riedel", t: "From Weißensee I'll see a gasworks." },
        ], go: "ziegler",
      },
      carry: {
        lines: [
          { who: "nar", t: "FDJ students carry the wardrobes. The sideboard goes down on a strap. Three floors." },
          { who: "vp", t: "Count the sideboards, Genosse. Somebody will ask." },
        ], go: "ziegler",
      },
      lorry: {
        lines: [
          { who: "riedel", t: "At ten. Yes." },
          { who: "riedel", t: "In nineteen forty-five I also had ten minutes to pack." },
        ], go: "ziegler",
      },
      // B5a: de kanarie (was zijmissie `canary`), op hetzelfde trottoir
      ziegler: {
        lines: [
          { who: "nar", t: "On the pavement, a second lorry. An old woman in the back, a birdcage on her knees." },
          { who: "ziegler", t: "Ziegler. Ground floor. Forty years. They've given me a room in Treptow." },
          { who: "ziegler", t: "With a window onto a wall. A different wall." },
          { who: "nar", t: "The canary won't sing." },
        ],
        opts: [
          { t: "Carry her mattress.", say: "Let me take that, Frau Ziegler.", e: { c: 2, fam: 1 }, go: "z1" },
          { v: "notieren", t: "Note the remark.", say: "Repeat that, Frau Ziegler. For the form.", e: { g: 2, c: -4 }, flag: "zieglerNoted", go: "z2" },
          { t: "Give the driver cigarettes.", say: "Take the corners gently.", e: { c: 1, d: 1 }, go: "z3" },
        ],
      },
      z1: { lines: [{ who: "ziegler", t: "The bed stood by the window. Twenty-one to this morning." }], go: "light" },
      z2: { lines: [{ who: "nar", t: "‘Hostile remark by an elderly citizen during resettlement.’ Three lines. The card will outlive her." }], go: "light" },
      z3: { lines: [{ who: "nar", t: "The driver lights one. As the lorry pulls away, the canary sings." }], go: "light" },
      light: {
        lines: [
          { who: "nar", t: "In the hall a man in a work jacket stands at the meter cupboard, pliers in hand." },
          { who: "gerd", t: "Power's cut at ten. After that she can argue in the dark." },
          { who: "gerd", t: "Oh. Thomas's brother. We keep meeting where it's dark.", if: S => S.flags?.gerdMet61 },
          { who: "gerd", t: "Nobody argues with a dark house.", if: S => !S.flags?.gerdMet61,
            note: { k: "n61meter", txt: "24.9.61: an electrician cut the power at the Riedel house. Hands smelling of solder." } },
          { who: "riedel", t: "The Krauses got a view. They also got a very nice attitude." },
          { who: "vp", t: "Near the border they only house the reliable. That box decides which she is." },
        ],
        clock: 14, silent: "blankSilent",
        opts: [
          { v: "luegen", t: "Write ‘positive’.", say: "Positive. You've been very cooperative.", end: "pos" },
          { v: "melden", t: "Write ‘hostile’.", say: "I write what I see, Frau Riedel.", end: "hos" },
          { t: "Leave it blank.", say: "I'll leave that box to someone else.", end: "blank" },
        ],
      },
      blankSilent: {
        lines: [
          { who: "riedel", t: "Nothing. Well. That's an attitude too." },
        ], end: "blank",
      },
    },
  },

  // ── 5 · oktober 1961 · Zum Hufeisen, sluitingstijd · Thomas ──────────────────────────
  // Na het afluisteren (3D). Eindigt op de drie keuzes van t3.
  hufeisen61: {
    cast: { thomas: { n: "Thomas", fig: "fig_burger", key: 0xffc98a } },
    ends: {
      file: { e: { g: 6, c: -8 }, flag: "kellerFile", r: "The file gets a number and a woodlouse for a name. Kessler likes it. ‘They live under stones.’" },
      club: { e: { g: -2, d: 4 }, flag: "kellerHid", r: "You write: ‘Social gathering, technical students, no hostile content.’ It is the first lie you file." },
      warn: { e: { fam: 3, c: 2, d: 6 }, flag: "kellerWarned", r: "‘Thursdays are off, then,’ Thomas says. ‘Fridays it is.’ He thinks it's funny. You don't." },
    },
    start: "door",
    nodes: {
      door: {
        lines: [
          { who: "nar", t: "Closing time. Rain. You stand under the awning of the shoe shop opposite." },
          { who: "nar", t: "Three men come out. Two go left. The third crosses the road to you." },
          { who: "thomas", t: "Does the Ministry pay extra for rain?" },
          { who: "thomas", t: "You were behind the partition. Your shoes squeak. They always did." },
        ],
        clock: 10, silent: "rain",
        opts: [
          { v: "luegen", t: "Deny it.", say: "I was walking past. I live round the corner.", bond: { thomas: -1 }, go: "deny" },
          { v: "nachfragen", t: "Ask about the sand.", say: "Why does a man need to know what sand weighs?", go: "sand" },
          { t: "Admit it.", say: "I was there. I heard all three of you.", bond: { thomas: 1 }, go: "admit" },
        ],
      },
      rain: {
        lines: [
          { who: "thomas", t: "Silent. Of course. Then I'll do your lines too." },
        ], go: "sand",
      },
      deny: {
        lines: [
          { who: "thomas", t: "You live on Kollwitzstraße. This is Dimitroffstraße.", tone: "calm" },
          { who: "thomas", t: "You've been walking past for an hour and a half." },
          { who: "thomas", t: "I'd rather you were a bad liar than a good one. You're both." },
        ], go: "sand",
      },
      admit: {
        lines: [
          { who: "thomas", t: "A straight answer. Write that down." },
        ], go: "sand",
      },
      sand: {
        lines: [
          { who: "thomas", t: "Sand weighs one point six tonnes a cubic metre. Wet, nearer two.",
            note: { k: "n61sand", txt: "Thomas, Oct 1961: ‘Sand weighs one point six tonnes a cubic metre. Wet, nearer two.’" } },
          { who: "thomas", t: "A coal sack holds forty kilos if the man carrying it is stupid." },
          { who: "thomas", t: "It's a sum. Faculty homework. Check it, if you like." },
          { who: "thomas", t: "One cubic metre, forty kilos a sack. How many sacks?", tone: "calm" },
        ],
        clock: 12, silent: "noSum",
        opts: [
          { t: "Say forty.", say: "Forty.", bond: { thomas: 1 }, go: "forty" },
          { t: "Say four hundred.", say: "Four hundred.", go: "wrong" },
          { v: "schweigen", t: "Refuse the sum.", go: "noSum" },
        ],
      },
      forty: {
        lines: [
          { who: "thomas", t: "Forty. You were always quicker than me. Now you know how many trips.",
            note: { k: "n61trips", txt: "Thomas's sum, Oct 1961: forty sacks a cubic metre. You worked it out for him." } },
        ], go: "choice",
      },
      wrong: {
        lines: [
          { who: "thomas", t: "Four hundred. Write that down. Conspirators who can't count are harmless." },
        ], go: "choice",
      },
      noSum: {
        lines: [
          { who: "thomas", t: "No homework. Then go home and do yours.", tone: "cut" },
        ], go: "choice",
      },
      choice: {
        lines: [
          { who: "nar", t: "The rain drips off the awning between you. He counts the drips." },
        ],
        clock: 14, silent: "silentEnd",
        opts: [
          { v: "melden", t: "Open a file.", say: "Thursdays. The back room. I'll write it up.", bond: { thomas: -2 }, end: "file" },
          { v: "luegen", t: "Call it a drinking club.", say: "Engineers and beer. That's all I heard.", end: "club" },
          { t: "Warn him.", say: "Not Thursdays. Not there. Not ever, Thomas.", bond: { thomas: 1 },
            nr9: { p: "thomas", k: "warned", t: "1961. You warned him off the back room. He moved it to Fridays." }, end: "warn" },
        ],
      },
      silentEnd: {
        lines: [
          { who: "thomas", t: "Nothing. Then I'll assume the worst, and be nicely surprised." },
          { who: "nar", t: "He turns his collar up and goes. You still have to write something." },
        ],
        opts: [
          { v: "melden", t: "Open a file.", end: "file" },
          { v: "luegen", t: "Call it a drinking club.", end: "club" },
        ],
      },
    },
  },

  // ── 6 · 27 oktober 1961 · café aan de Schönhauser Allee · Katrin ─────────────────────
  // Je hebt toestemming gevraagd om met haar te trouwen (verplicht voor MfS-medewerkers). Zij weet het nog niet.
  pool61: {
    cast: { katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff } },
    ends: {
      told: { e: { fam: 3 }, bond: { katrin: 1 }, flag: "katrinTold61", r: "She says yes the way she types: fast, and then she checks it. ‘Next time ask me before the Ministry.’" },
      wait: { e: {}, flag: "katrinWaits61", r: "‘Checking.’ She says it like a diagnosis. ‘Then I'll check too.’" },
      lied: { e: { fam: -2, c: -2 }, flag: "katrinLied61", r: "‘The Konsum,’ she says. ‘Of course.’ She finishes her coffee. She doesn't ask about your shifts again that week." },
      still: { e: { fam: -1 }, flag: "katrinQuiet61", r: "She pays for both coffees, which she has never done. Outside she takes your arm anyway." },
    },
    start: "menu",
    nodes: {
      menu: {
        lines: [
          { who: "nar", t: "Evening, a café on Schönhauser Allee. Someone says the Americans have tanks out." },
          { who: "nar", t: "Nobody looks up. Katrin is correcting the menu in pencil: ‘Schnitzl’." },
          { who: "katrin", t: "If they can't spell it, they can't cook it. That's a rule.", note: { k: "n61pencil", txt: "Katrin corrects spelling in pencil. Menus, letters. Even yours." } },
          { who: "katrin", t: "What are your shifts next week? I want to know when to be annoyed." },
        ],
        clock: 10, silent: "shifts",
        opts: [
          { t: "Tell her your shifts.", say: "Early Monday to Wednesday. Late Thursday. Friday, who knows.", flag: "katrinShifts61", go: "pool" },
          { v: "nachfragen", t: "Ask why she asks.", say: "Why do you always want to know?", go: "why" },
        ],
      },
      shifts: {
        lines: [
          { who: "katrin", t: "Secret, then. I'll be annoyed all week, to be safe." },
        ], go: "pool",
      },
      why: {
        lines: [
          { who: "katrin", t: "Because you never say. One of us should own a calendar." },
        ], go: "pool",
      },
      pool: {
        lines: [
          { who: "katrin", t: "A man came to the typing pool on Tuesday. Very polite. Grey coat." },
          { who: "katrin", t: "He knew my aunt's address in Hanover. I didn't tell him.", tone: "calm",
            note: { k: "n61grey", txt: "Katrin, Oct 1961: a man in a grey coat came to the typing pool. He knew her aunt's address in Hanover." } },
          { who: "katrin", t: "He asked about you. Whether you drink. Whether I do." },
          { who: "katrin", t: "I'm not asking you who sent him. I'm telling you I can count." },
        ],
        clock: 14, silent: "quiet",
        opts: [
          { t: "Tell her: you applied.", say: "I've applied for permission to marry you. They check.", go: "applied" },
          { v: "luegen", t: "Blame the Konsum.", say: "Probably the Konsum. They check everyone now.", end: "lied" },
          { v: "schweigen", t: "Stir your coffee.", end: "still" },
        ],
      },
      applied: {
        lines: [
          { who: "katrin", t: "You applied. To whom? Not to me." },
          { who: "katrin", t: "What did the Ministry say?", tone: "shake" },
        ],
        clock: 10, silent: "quiet",
        opts: [
          { t: "Say it said yes.", say: "It said yes. Now I'm asking you.", end: "told" },
          { t: "Say: not yet.", say: "Nothing yet. They're still checking.", end: "wait" },
        ],
      },
      quiet: {
        lines: [
          { who: "katrin", t: "All right. When you've finished stirring, tell me." },
        ], end: "still",
      },
    },
  },
  // ══════════════════════════════════════ 1962 ══════════════════════════════════════

  // ── 7 · januari 1962 · jouw keuken · Thomas (of Gerd zelf, als Thomas in Rummelsburg zit) ──────
  // Wehrpflichtgesetz 24.1.62. Eindigt op de drie keuzes van t4 (gerdOwes / gerdServed / gerdGI).
  gerd62: {
    cast: {
      thomas: { n: "Thomas", fig: "fig_burger", key: 0xffc98a },
      gerd: { n: "Gerd", fig: "fig_arbeider", key: 0xffe0a0 },
    },
    ends: {
      sign: { e: { fam: 3, d: 5 }, flag: "gerdOwes", r: "Gerd sends nothing, says nothing. In March a sack of briquettes appears outside your door." },
      law:  { e: { g: 3, fam: -4 }, flag: "gerdServed", r: "Gerd is mustered in spring and called up in autumn. Sent home by Christmas: back, heart, nobody says." },
      gi:   { e: { g: 6, c: -10 }, flag: "gerdGI", r: "He signs at your kitchen table, in pencil: ‘Sicherung’. ‘Like a fuse,’ he says, and doesn't laugh." },
    },
    start: "table",
    nodes: {
      table: {
        lines: [
          { who: "nar", t: "Your kitchen, late January. The law is four days old. The stove is out." },
          // Thomas vrij
          { who: "nar", t: "Thomas sits at your table in his coat. He has drawn the stove on the oilcloth.", if: S => !S.flags?.thomasRep61 },
          { who: "thomas", t: "Eighteen months, for every man called up between eighteen and twenty-six.", if: S => !S.flags?.thomasRep61 },
          { who: "thomas", t: "Gerd's twenty-three. Right in the middle. He always was.", if: S => !S.flags?.thomasRep61 },
          { who: "thomas", t: "His mother can't get out of bed. Gerd is the only one who can lift her.", if: S => !S.flags?.thomasRep61 },
          { who: "thomas", t: "One word from you to the Rat des Kreises. That's all.", tone: "calm", if: S => !S.flags?.thomasRep61 },
          // Thomas in Rummelsburg: Gerd komt zelf
          { who: "nar", t: "Gerd Mahlow stands in your doorway with his cap in both hands.", if: S => S.flags?.thomasRep61 },
          { who: "gerd", t: "Thomas would've come. He's otherwise engaged. Four more months.", if: S => S.flags?.thomasRep61 },
          { who: "gerd", t: "My mother can't get up. I lift her. Morning and night.", if: S => S.flags?.thomasRep61 },
          { who: "gerd", t: "One word to the Rat des Kreises. From you. That's all.", if: S => S.flags?.thomasRep61 },
        ],
        clock: 12, silent: "quiet",
        opts: [
          { v: "nachfragen", t: "Ask about his mother.", say: "What's wrong with her?", go: "mother" },
          { v: "nachfragen", t: "Ask why you.", say: "Why me? I'm not his family.", go: "whyMe" },
        ],
      },
      quiet: {
        lines: [
          { who: "thomas", t: "You're doing the sum. Good. Do it out loud.", if: S => !S.flags?.thomasRep61 },
          { who: "gerd", t: "Take your time. She's not going anywhere.", if: S => S.flags?.thomasRep61 },
        ], go: "mother",
      },
      mother: {
        lines: [
          { who: "thomas", t: "Her legs. Since the winter of forty-seven. Ask the Poliklinik.", if: S => !S.flags?.thomasRep61 },
          { who: "thomas", t: "Ten stone of mother, three floors, no lift. Twice a day.", if: S => !S.flags?.thomasRep61,
            note: { k: "n62mother", txt: "Jan 1962: Gerd Mahlow's mother is bedridden. He carries her. Thomas asks for a deferment." } },
          { who: "gerd", t: "Legs. Since forty-seven. The Poliklinik has a paper.", if: S => S.flags?.thomasRep61,
            note: { k: "n62mother", txt: "Jan 1962: Gerd Mahlow's mother is bedridden. He came himself to ask for a deferment." } },
        ], go: "ask",
      },
      whyMe: {
        lines: [
          { who: "thomas", t: "Because you're the only one we know with a stamp.", if: S => !S.flags?.thomasRep61 },
          { who: "thomas", t: "Don't look like that. I'm not asking you to lie. Only to sign.", if: S => !S.flags?.thomasRep61 },
          { who: "gerd", t: "Thomas said you'd say no. Then he said you'd say yes.", if: S => S.flags?.thomasRep61 },
          { who: "gerd", t: "He said ask anyway. He was right about the fuse, too.", if: S => S.flags?.thomasRep61 },
        ], go: "ask",
      },
      ask: {
        lines: [
          { who: "nar", t: "On the table, the form. ‘Request for deferment.’ A box for the referee." },
          { who: "nar", t: "Box seven: ‘Grounds for deferment.’ Box eight: ‘Grounds for the grounds.’" },
          { who: "nar", t: "Box nine is yours, if you want it." },
          { who: "gerd", t: "If they want something back, I've got two hands. Ask.", if: S => S.flags?.thomasRep61 },
          { who: "thomas", t: "If they want something back from him, they'll ask. They always ask.", if: S => !S.flags?.thomasRep61 },
        ],
        clock: 14, silent: "lawSilent",
        opts: [
          { t: "Sign the box.", say: "Give me the pen.", bond: { thomas: 1, gerd: 1 },
            nr9: { p: "you", k: "gerd62", t: "1962. Signed for Gerd's deferment. Your name on his form." }, end: "sign" },
          { v: "melden", t: "Cite the law.", say: "Eighteen months. Same as everyone.", bond: { thomas: -1 }, end: "law" },
          { v: "drohen", t: "Offer a trade.", say: "He gets the deferment. We get a little help.", e: { c: -2 }, bond: { thomas: -2 }, end: "gi" },
        ],
      },
      lawSilent: {
        lines: [
          { who: "nar", t: "You don't reach for the pen. The form stays on the table until it's taken." },
        ], end: "law",
      },
    },
  },

  // ── 8 · zaterdag 3 februari 1962 · Standesamt Prenzlauer Berg · ensemble ─────────────────
  // Na de ceremonie (3D: cadeaus openen). Alle vier de kandidaten in één kamer, elk een zaadje.
  // Thomas is getuige, of (thomasRep61) een lege stoel en een brief via de censor.
  wedding62: {
    cast: {
      katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff },
      kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 },
      pohl: { n: "Herr Pohl", fig: "fig_burger", key: 0xd9cfa8 },
      gerd: { n: "Gerd", fig: "fig_arbeider", key: 0xffe0a0 },
      thomas: { n: "Thomas", fig: "fig_burger", key: 0xffc98a },
    },
    ends: {
      read:   { e: { fam: 3, g: -2 }, flag: "telegramRead62", r: "‘From Hanover, with love.’ Nobody claps, then everybody does. Kessler claps longest." },
      katrin: { e: { fam: 2, c: 1 }, bond: { katrin: 1 }, flag: "telegramKatrin62", r: "Katrin reads it herself, in her typing voice, and corrects the post office's spelling of ‘congratulations’." },
      pocket: { e: { g: 3, fam: -3 }, bond: { katrin: -1 }, flag: "telegramKessler62", r: "At the cloakroom you hand it to Kessler. He folds it into his hat. Katrin sees the hat." },
    },
    start: "after",
    nodes: {
      after: {
        lines: [
          { who: "nar", t: "Standesamt Prenzlauer Berg, early February. A rubber plant, a bust, eleven chairs." },
          { who: "nar", t: "The registrar has read the paragraph on the socialist family. Twice. He lost his place." },
          { who: "katrin", t: "He misspelled my mother's maiden name. I've corrected it. In ink, this time." },
          { who: "katrin", t: "I typed the guest list myself. Three carbons. One for us, one for the hall…",
            note: { k: "n62carbon", txt: "Wedding, Feb 1962: Katrin typed the guest list herself, with three carbons." } },
          { who: "katrin", t: "…and one that isn't where I left it. I counted twice." },
          { who: "thomas", t: "Witness, present. Fourteen guests, eleven chairs. Planned centrally.", if: S => !S.flags?.thomasRep61 },
          { who: "nar", t: "The chair for the witness is empty. Your mother has put her handbag on it.", if: S => S.flags?.thomasRep61 },
          { who: "nar", t: "The registrar apologises: the form has no line for a witness who isn't there.", if: S => S.flags?.thomasRep61 },
        ], go: "pohl",
      },
      pohl: {
        lines: [
          { who: "pohl", t: "Pohl. Next door. Twelve, ground floor left. The bride knows me." },
          { who: "pohl", t: "An alarm clock. Ruhla. You were late on the eleventh, the sixteenth, and today." },
          { who: "nar", t: "It's wrapped in last summer's Reichsbahn timetable. Pages folded at the S-Bahn.",
            note: { k: "n62clock", txt: "Wedding, Feb 1962: Pohl's present, an alarm clock, wrapped in a Reichsbahn timetable. He knew when you'd been late." } },
          { who: "pohl", t: "Keep the paper. A timetable is never out of date. Only the trains are." },
        ], go: "gerd",
      },
      gerd: {
        lines: [
          { who: "nar", t: "The ceiling light flickers. Gerd stands on a chair, a hairpin in his teeth." },
          { who: "gerd", t: "Loose contact. Same in every Standesamt. Nobody gets married in the dark." },
          { who: "gerd", t: "Eleven seconds, it was out. Long enough to change your mind.",
            note: { k: "n62light", txt: "Wedding, Feb 1962: Gerd fixed the light with a hairpin. ‘Eleven seconds, it was out.’" } },
          { who: "gerd", t: "Thank you. For the box.", if: S => S.flags?.gerdOwes },
          { who: "nar", t: "He gets down from the chair and doesn't look at you once.", if: S => S.flags?.gerdGI },
        ], go: "kessler",
      },
      kessler: {
        lines: [
          { who: "nar", t: "Kessler arrives late, in a civilian suit that knows it's a uniform." },
          { who: "kessler", t: "My compliments, Frau… I'll learn the name. I've read it often enough." },
          { who: "kessler", t: "A cutlery set. Rostfrei. One knife is missing. The form for it is in progress." },
          { who: "kessler", t: "My regards to your aunt in Hanover. Lovely street, Podbielskistraße.",
            note: { k: "n62aunt", txt: "Wedding, Feb 1962: Kessler named the street of Katrin's aunt in Hanover. Katrin never told him." } },
          { who: "katrin", t: "I never told you her street.", tone: "cut" },
          { who: "kessler", t: "Nobody tells me anything. I read.", tone: "calm" },
        ], go: "telegram",
      },
      telegram: {
        lines: [
          { who: "nar", t: "The registrar holds up the telegrams. Two from Pankow, one from Hanover." },
          { who: "nar", t: "Somebody must read them out. The Hanover one has a Western postmark." },
          { who: "kessler", t: "Read what you like. I'm only a guest.", tone: "calm" },
          { who: "katrin", t: "It's my aunt. She'll have spelled ‘congratulations’ wrong. She always does." },
        ],
        clock: 12, silent: "pocketSilent",
        opts: [
          { t: "Read it aloud.", say: "‘From Hanover, with love.’ Thank you, Tante Gerda.", end: "read" },
          { t: "Give it to Katrin.", say: "Your aunt. You read it.", end: "katrin" },
          { v: "melden", t: "Pocket it for Kessler.", say: "I'll read that one later.", end: "pocket" },
        ],
      },
      pocketSilent: {
        lines: [
          { who: "nar", t: "You say nothing. The registrar puts the Hanover telegram at the bottom of the pile." },
          { who: "nar", t: "Later, in the cloakroom, it's in your coat. You don't remember putting it there." },
        ], end: "pocket",
      },
    },
  },

  // ── 9 · augustus 1962 · nr. 9, keldergang · Herta Schulz ───────────────────────────────
  // Na het telefoontje over Fechter. Vóór het doorzoeken (3D, bestaat: search nr9/cellar).
  padlock62: {
    cast: { herta: { n: "Herta Schulz", fig: "fig_burgeres", key: 0xe0c8b0 } },
    ends: {
      gi:     { e: { g: 8, c: -10 }, flag: "hertaIM61", r: "She signs on the lid of a coal bin, ‘Schlüssel’, and asks if she can keep the pencil." },
      key:    { e: { g: 2, c: -1 }, flag: "hertaKey62", r: "She takes the bolt-cutters from behind the boiler. ‘Bring them back. They're the building's.’" },
      out:    { e: { c: 2, d: 2, g: -2 }, flag: "hertaOut62", r: "‘Then I saw nothing,’ she says. ‘I'm good at that. I've had practice.’" },
      praise: { e: { g: 4, c: -3 }, flag: "hertaPraised62", r: "She goes pink. You write ‘reliable’ in her file. She'll find out you did, somehow." },
      forget: { e: { c: 3, d: 4, g: -3 }, flag: "hertaForget62", r: "‘Forget what?’ She is already sweeping. The broom goes round the cellar door twice." },
    },
    start: "lock",
    nodes: {
      lock: {
        lines: [
          { who: "nar", t: "Number 9, three days after Zimmerstraße. Cellar passage, one bulb." },
          { who: "nar", t: "Coal cellar 9: a new padlock. Brass, Western, still shiny. Oil on the hasp." },
          { who: "herta", t: "Every door in this building has my key on it. Except that one." },
          { who: "herta", t: "I wrote to you. You came. That's how it's meant to work.", if: S => S.flags?.hertaIM61 },
          { who: "herta", t: "Somebody wrote to you, then. Not me. I don't write letters.", if: S => !S.flags?.hertaIM61 },
          { who: "herta", t: "Twelve cellars, one form each. Cellar 9 has a form and no family." },
          { who: "herta", t: "And at night, under my bed. Scraping.", tone: "whisper",
            note: { k: "n62mole", txt: "Aug 1962, nr. 9: new Western padlock on coal cellar 9 (empty flat). Herta hears digging at night." } },
        ],
        clock: 12, silent: "sweep",
        opts: [
          { v: "nachfragen", t: "Ask who has keys.", say: "Who else has keys to this passage?", go: "keys" },
          { v: "nachfragen", t: "Ask about the letter.", say: "What did the letter say?", if: S => !S.flags?.hertaIM61, go: "letter" },
          { v: "nachfragen", t: "Ask what she heard.", say: "Which nights? What exactly did you hear?", if: S => S.flags?.hertaIM61, go: "heard" },
        ],
      },
      sweep: {
        lines: [
          { who: "herta", t: "You're thinking. I'll sweep. I sweep when people think." },
        ], go: "keys",
      },
      letter: {
        lines: [
          { who: "herta", t: "I don't know. It came to you, not me. They showed me the envelope." },
          { who: "herta", t: "Pencil, block capitals. Like a child. Or someone who knows about handwriting.",
            note: { k: "n62anon", txt: "Aug 1962: anonymous letter about cellar 9. Pencil, block capitals." } },
        ], go: "keys",
      },
      heard: {
        lines: [
          { who: "herta", t: "Tuesdays and Thursdays. After the last tram. Scraping, then a bucket." },
          { who: "herta", t: "I wrote it all down. Twice. Once for you, once for me.",
            note: { k: "n62heard", txt: "Aug 1962: GI „Schlüssel“ hears digging under nr. 9 on Tuesdays and Thursdays, after the last tram." } },
        ], go: "keys",
      },
      keys: {
        lines: [
          { who: "herta", t: "Me. The Wohnungsverwaltung. And whoever's got the electricity." },
          { who: "herta", t: "The man who reads the meters comes Thursdays. This year, Tuesdays as well." },
        ], go: "ask",
      },
      ask: {
        lines: [
          { who: "nar", t: "Forty keys on a ring. She counts them with her thumb." },
          { who: "herta", t: "I'll need to know what to do. If it's moles again. At night.", if: S => !S.flags?.hertaIM61 },
          { who: "herta", t: "Do I write it down again? Or was once enough?", if: S => S.flags?.hertaIM61 },
        ],
        clock: 14, silent: "keySilent",
        opts: [
          { v: "melden", t: "Recruit her.", say: "Write it down. Every night. For us.", if: S => !S.flags?.hertaIM61, end: "gi" },
          { t: "Ask for bolt-cutters.", say: "Just the bolt-cutters, Frau Schulz.", if: S => !S.flags?.hertaIM61, end: "key" },
          { t: "Tell her to forget it.", say: "It's a padlock. Go to bed.", if: S => !S.flags?.hertaIM61, end: "out" },
          { t: "Praise her report.", say: "Exactly right. Keep writing.", if: S => S.flags?.hertaIM61, end: "praise" },
          { v: "luegen", t: "Call it a mistake.", say: "A mix-up at the Wohnungsverwaltung. Forget it.", if: S => S.flags?.hertaIM61, end: "forget" },
        ],
      },
      keySilent: {
        lines: [
          { who: "nar", t: "You fetch the bolt-cutters from behind the boiler. She watches you know where they are." },
        ], end: "key",
      },
    },
  },

  // ── 10 · eind augustus 1962 · jouw flat · Thomas ───────────────────────────────────────
  // Na het doorzoeken. Eindigt op de drie keuzes van t5 (timesTrue / none / timesFalse).
  times62: {
    cast: { thomas: { n: "Thomas", fig: "fig_burger", key: 0xffc98a } },
    ends: {
      true:  { e: { c: 6, d: 10 }, flag: "timesTrue", r: "He copies them onto a cigarette paper and eats the paper. ‘Old habit,’ he says. He has no old habits." },
      none:  { e: { fam: -5, g: 2 }, flag: "timesNone", r: "‘Then you were never here,’ he says, though it is your flat. He leaves the door open." },
      false: { e: { g: 8, c: -12, fam: -6 }, flag: "timesFalse", r: "He thanks you, warmly. Kessler books the night." },
    },
    start: "calm",
    nodes: {
      calm: {
        lines: [
          { who: "nar", t: "Thomas, at your window. Very calm, which is worse." },
          { who: "nar", t: "He's thinner than before Rummelsburg. His jacket hangs like it's borrowed.", if: S => S.flags?.thomasRep61 },
          { who: "thomas", t: "Eight months inside. I still can't sit with my back to a door.", if: S => S.flags?.thomasRep61 },
          { who: "thomas", t: "That boy on Zimmerstraße. Fifty minutes, RIAS says. Our radio says he broke the law." },
          { who: "thomas", t: "Nobody moved. Both sides, nobody. Everyone waiting for an order." },
          { who: "thomas", t: "Someone was in the cellar at nine. Everything's an inch to the left.", if: S => S.tunnel?.traces?.cellar },
          { who: "thomas", t: "Your shoes are very clean.", tone: "cut", if: S => S.tunnel?.traces?.cellar },
        ],
        clock: 10, silent: "need",
        opts: [
          { v: "luegen", t: "Ask what cellar.", say: "What cellar? Which number?", if: S => S.tunnel?.traces?.cellar, bond: { thomas: -1 }, go: "need" },
          { v: "nachfragen", t: "Ask what he wants.", say: "You didn't come about the radio.", go: "need" },
          { t: "Pour him a drink.", say: "Sit. There's a drop of Kessler's.", bond: { thomas: 1 }, go: "drink" },
        ],
      },
      drink: {
        lines: [
          { who: "thomas", t: "Nordhäuser. From your chief. I'll drink to his health. Slowly." },
        ], go: "need",
      },
      need: {
        lines: [
          { who: "thomas", t: "I need the patrol times behind number nine. Not the plan. Just the times." },
          { who: "thomas", t: "Thursdays still, if you're wondering. Fridays didn't suit the sand.", if: S => S.flags?.kellerWarned },
          { who: "thomas", t: "Two men, one torch. Twenty minutes, or twenty-five? That's all.",
            note: { k: "n62patrol", txt: "Aug 1962: Thomas asked for the patrol times behind nr. 9. ‘Twenty minutes, or twenty-five?’" } },
          { who: "thomas", t: "You can say no. Then don't ask me anything, ever again.", tone: "calm" },
        ],
        clock: 14, silent: "noSilent",
        opts: [
          { t: "Give the real times.", say: "Twenty-two minutes. One torch. The tall one smokes.", bond: { thomas: 1 },
            nr9: { p: "thomas", k: "times", t: "1962. You gave him the patrol times. The real ones." }, end: "true" },
          { v: "schweigen", t: "Refuse.", say: "No.", bond: { thomas: -1 }, end: "none" },
          { v: "luegen", t: "Give false times.", say: "Twenty-five minutes. Regular as the 46.", bond: { thomas: 1 },
            nr9: { p: "thomas", k: "times", t: "1962. You gave him patrol times. He wrote them on a cigarette paper." }, end: "false" },
        ],
      },
      noSilent: {
        lines: [
          { who: "thomas", t: "Silence. Forty-one seconds. I count that as a no." },
        ], end: "none",
      },
    },
  },

  // ── 11 · zaterdag 15 september 1962 · flat 3 · de nacht (3D) ─────────────────────────
  // Vier korte scènes binnen de nacht-stap, op vaste tijden, in elke save. Elk zet een getuige
  // op de lijst van „Nr. 9“ (`wit`, nieuw veld → S.nr9.wit). Geen gesprek kiest het pad of de uitkomst:
  // dat doet de nacht zelf. 23.10 Katrin · 23.50 Pohl (straat) · 00.20 licht nr. 9 (Gerd, geen gesprek,
  // wel `wit: "gerd"`) · 00.40 Kessler.
  night62k: {
    cast: {
      katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff },
      riedel: { n: "Frau Riedel", fig: "fig_vrouw", key: 0xe8d8f0 },
    },
    ends: {
      true:   { e: { fam: 1 }, wit: "katrin" },
      lie:    { e: {}, bond: { katrin: -1 }, flag: "katrinLied62", wit: "katrin" },
      silent: { e: {}, wit: "katrin" },
    },
    start: "door",
    nodes: {
      door: {
        lines: [
          { who: "nar", t: "23.10. A knock, the way only one person knocks. Two short, then she gives up." },
          { who: "katrin", t: "Muckefuck. Hot. I asked downstairs which window was yours.",
            note: { k: "n62thermos", txt: "15.9.62, 23.10: Katrin brought a thermos to flat 3. She asked ‘downstairs’ which window." } },
          { who: "katrin", t: "Your mother sent the boy from downstairs. Twice. I said you were at a meeting." },
          { who: "riedel", t: "There's a cup in the kitchen. My husband's. He won't mind.", if: S => S.flags?.riedelFlat3 },
          { who: "katrin", t: "You can see the front door of nine from here. I looked. Don't ask why.", if: S => S.own?.keeper === "katrin",
            note: { k: "n62door", txt: "15.9.62: Katrin, at the window of flat 3, said she could see the door of nr. 9. She had looked." } },
          { who: "katrin", t: "How long are you staying? Not where. I didn't ask where." },
        ],
        clock: 10, silent: "kSilent",
        opts: [
          { t: "Say: till morning.", say: "Till morning. Go home and sleep.", end: "true" },
          { v: "luegen", t: "Say: an hour.", say: "An hour. Then I'll come home.", end: "lie" },
        ],
      },
      kSilent: {
        lines: [
          { who: "katrin", t: "All right. I'll take the long answer.", tone: "calm" },
          { who: "nar", t: "She leaves the thermos on the windowsill. It's still there at six." },
        ], end: "silent",
      },
    },
  },

  night62p: {
    cast: { pohl: { n: "Herr Pohl", fig: "fig_burger", key: 0xd9cfa8 } },
    ends: {
      wave: { e: { g: -1 }, flag: "pohlWaved62", wit: "pohl" },
      hide: { e: {}, wit: "pohl" },
    },
    start: "street",
    nodes: {
      street: {
        lines: [
          { who: "nar", t: "23.50. Below, a man in a hat walks very straight along the street, well back from the wire." },
          { who: "nar", t: "Herr Pohl. A stopwatch on a chain, held up to the streetlight." },
          { who: "pohl", t: "The patrol. Twenty-two minutes. Out of interest." },
          { who: "nar", t: "He says it to nobody, loudly, in the direction of your window." },
          { who: "pohl", t: "The Reichsbahn would have sacked them. Two minutes either way.",
            note: { k: "n62watch", txt: "15.9.62, 23.50: Pohl in the street below flat 3 with a stopwatch. ‘The patrol. Twenty-two minutes.’" } },
          { who: "pohl", t: "Twenty-two, not twenty-five. Somebody wrote to the wrong timetable.", if: S => S.flags?.timesFalse },
          { who: "nar", t: "He looks up at your window. The room is dark." },
        ],
        clock: 8, silent: "hide",
        opts: [
          { t: "Step back from the glass.", end: "hide" },
          { t: "Wave him home.", go: "wave" },
        ],
      },
      hide: {
        lines: [ { who: "nar", t: "You step back. He clicks the stopwatch and walks on. Twelve paces, then gone." } ],
        end: "hide",
      },
      wave: {
        lines: [ { who: "nar", t: "He raises his hat to the dark glass." } ],
        end: "wave",
      },
    },
  },

  night62x: {
    cast: { kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 } },
    ends: {
      quiet: { e: {}, wit: "kessler" },
      tell:  { e: { g: 2 }, bond: { kessler: 1 }, flag: "kesslerTold62", wit: "kessler" },
      ask:   { e: { d: 2 }, wit: "kessler" },
    },
    start: "key",
    nodes: {
      key: {
        lines: [
          { who: "nar", t: "00.40. A key in the lock. Not a knock. A key." },
          { who: "nar", t: "Kessler, in his coat. His own key to flat 3, on a loop of string.",
            note: { k: "n62key", txt: "15.9.62, 00.40: Kessler let himself into flat 3 with his own key." } },
          { who: "kessler", t: "Don't get up. I was passing. Nobody passes here, I know." },
          { who: "nar", t: "He stands behind your chair and looks where you look." },
          { who: "kessler", t: "Your wife makes good coffee. For coffee that isn't.", if: S => !S.flags?.riedelFlat3 },
          { who: "kessler", t: "Good evening, Frau Riedel. Don't get up either.", if: S => S.flags?.riedelFlat3 },
        ],
        clock: 12, silent: "quiet",
        opts: [
          { v: "melden", t: "Tell him.", say: "Lights in nine till midnight. I'll write what I saw.", go: "tell" },
          { v: "nachfragen", t: "Ask why he came.", say: "Why are you here, Genosse Hauptmann?", go: "ask" },
        ],
      },
      quiet: {
        lines: [
          { who: "nar", t: "You say nothing. He says nothing back. At ten to one he goes, quietly." },
          { who: "nar", t: "On the stairs he coughs once, for the benefit of the stairs." },
        ], end: "quiet",
      },
      tell: {
        lines: [
          { who: "kessler", t: "Write what you saw. Don't write that I asked.",
            note: { k: "n62told", txt: "15.9.62, 00.40: you told Kessler what you saw. He said not to write that he asked." } },
          { who: "nar", t: "At ten to one he goes. He leaves the door on the latch." },
        ], end: "tell",
      },
      ask: {
        lines: [
          { who: "kessler", t: "I couldn't sleep. I never sleep the night before a report." },
          { who: "kessler", t: "Yours, I mean. Not mine. I don't write reports. I sign them." },
        ], end: "ask",
      },
    },
  },

  // ── 11b · de trap van nr. 9 · Gerd (na de inval) ───────────────────────────────────
  // Vervangt de kaart t6stairs (gerdPassed / gerdHeld). Om 00.20 brandde het licht in het trappenhuis elf tellen.
  stairs62: {
    cast: { gerd: { n: "Gerd", fig: "fig_arbeider", key: 0xffe0a0 } },
    ends: {
      passed: { e: { c: 4, d: 6 }, bond: { gerd: 1 }, flag: "gerdPassed", r: "He goes down the stairs at an ordinary pace. At the door he turns, as if to thank you, and doesn't." },
      held:   { e: { g: 4, c: -6 }, bond: { gerd: -1 }, flag: "gerdHeld", r: "Two days later Gerd is home. A man at Hohenschönhausen told him you put in a word. You didn't." },
    },
    start: "stairs",
    nodes: {
      stairs: {
        lines: [
          { who: "nar", t: "Stairwell of number 9. The light is off. Somebody's breathing on the landing." },
          { who: "nar", t: "Gerd. A screwdriver in his top pocket and nowhere to go but past you." },
          { who: "gerd", t: "Well. Now we find out which of us loses five marks." },
          { who: "gerd", t: "You signed my box. Now I'm on your stairs. Are we square?", if: S => S.flags?.gerdOwes },
          { who: "gerd", t: "Sicherung. Is that how I'm filed? Like a fuse.", if: S => S.flags?.gerdGI },
          { who: "gerd", t: "Eleven seconds, at twenty past twelve. You counted. I saw your window.",
            note: { k: "n62eleven", txt: "15.9.62: the stair light of nr. 9 burned eleven seconds at 00.20. Gerd's signal. He saw your window." } },
          { who: "gerd", t: "Nobody ever checks a separate fuse. Except you, tonight." },
        ],
        clock: 10, silent: "pass",
        opts: [
          { v: "nachfragen", t: "Ask about the bet.", say: "Five marks? What bet?", go: "bet" },
          { v: "drohen", t: "Hands on the wall.", say: "Hands on the wall, Gerd.", end: "held" },
        ],
      },
      bet: {
        lines: [
          { who: "gerd", t: "A friend and I. If you let me pass, he pays. In Westmark." },
        ],
        clock: 10, silent: "pass",
        opts: [
          { t: "Study the fuse box.", go: "pass" },
          { v: "drohen", t: "Hands on the wall.", say: "Hands on the wall.", end: "held" },
        ],
      },
      pass: {
        lines: [ { who: "nar", t: "You study the fuse box. It's very interesting. It has a new cover." } ],
        end: "passed",
      },
    },
  },

  // ── 12 · zondag 16 september 1962 · Kreisdienststelle · Kessler ────────────────────────
  // Typemachine (handeling), dan Kessler. Eindigt op de drie versies van t6b (report62 true/edited/false).
  // Haak: Kessler potlood „00.40“ in jouw rapport, in elke save. Bevestiging alleen als Kessler de schrijver is.
  // Daarna thuis: t6case (Katrins koffer) blijft een kaart.
  report62: {
    cast: { kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 } },
    ends: {
      true:   { e: { c: 4, d: 8 }, r: "‘Present.’ He underlines it, lightly. ‘Now forget it. I won't.’ The grey folder has no name on it." },
      edited: { e: { g: 5, c: -4 }, r: "He initials it, then initials his initials. ‘Now forget it. I won't.’ The grey folder has no name on it." },
      false:  { e: { g: 8, c: -8 }, r: "‘Very good.’ He doesn't look up. ‘Now forget it. I won't.’ The grey folder has no name on it." },
    },
    start: "ribbon",
    nodes: {
      ribbon: {
        lines: [
          { who: "nar", t: "Sunday. A fresh ribbon, three carbons. Kessler is eating a Bockwurst at the window." },
          { who: "kessler", t: "Two pages. Berlin is having its Sunday lunch at the office. Out of solidarity." },
          { who: "kessler", t: "Who, what, when. Leave ‘why’ to the Party. The Party has time." },
          { who: "nar", t: "Report, OV „Kellerassel“ / incident number 9. Field seven, ‘Casualties’: one (1)." },
          { who: "nar", t: "Field eight, ‘Name’: left for later. How does it begin?" },
        ],
        clock: 16, silent: "useful",
        opts: [
          { t: "Type ‘present’.", say: "The undersigned was present from 22.40 and observed…", flag: "rep62t",
            nr9: { p: "you", k: "report", t: "1962. Your report: ‘present from 22.40’. The truth, as far as it goes." }, go: "true" },
          { t: "Type ‘information received’.", say: "Acting on information received, the undersigned…",
            nr9: { p: "you", k: "report", t: "1962. Your report: ‘acting on information received’. Nobody asked from whom." }, go: "edited" },
          { v: "luegen", t: "Type ‘agents of the West’.", say: "Agents of the West attempted a provocation…", flag: "rep62f",
            nr9: { p: "you", k: "report", t: "1962. Your report: ‘agents of the West’. What Berlin wanted." }, go: "false" },
        ],
      },
      useful: {
        lines: [ { who: "kessler", t: "If you can't start, I'll start you. ‘Acting on information received.’",
          nr9: { p: "you", k: "report", t: "1962. Your report: ‘acting on information received’. Kessler's first line." } } ],
        go: "edited",
      },
      true: {
        lines: [
          { who: "kessler", t: "‘Present from 22.40.’ Present. You wrote ‘present’." },
          { who: "kessler", t: "Most men write ‘informed’. It's further from the cellar." },
        ], go: "pencil",
      },
      edited: {
        lines: [
          { who: "kessler", t: "‘Information received.’ From whom? No, don't tell me. Berlin will ask." },
          { who: "kessler", t: "Berlin will be told: ‘a reliable source’. That's you. Congratulations." },
        ], go: "pencil",
      },
      false: {
        lines: [
          { who: "kessler", t: "‘Agents of the West.’ Neues Deutschland will copy this out by Monday." },
          { who: "kessler", t: "Very good. Berlin will sign it before lunch." },
        ], go: "pencil",
      },
      pencil: {
        lines: [
          { who: "nar", t: "He reads it twice, which he never does. Then he takes out his pencil." },
          { who: "nar", t: "There is no Kessler anywhere in your report. You did as he asked.", if: S => S.flags?.kesslerTold62 },
          { who: "nar", t: "Beside ‘The Dienststelle was informed’ he writes a time. 00.40.",
            nr9: { p: "kessler", k: "0040", t: "1962. 00.40: his time, in your report. He has not said why." },
            note: { k: "n62time", txt: "16.9.62: Kessler pencilled ‘00.40’ into your report. The minute he let himself into flat 3." } },
          { who: "nar", t: "You never wrote a time there.", tone: "cut" },
          { who: "kessler", t: "Berlin likes a time. That one's as good as any. Better, even." },
          { who: "nar", t: "In the margin, small: ‘Window 23.15 to 23.40?’ You didn't write that either.", if: S => S.own?.keeper === "kessler",
            note: { k: "n62margin", txt: "16.9.62: Kessler's margin note on your report: ‘Window 23.15 to 23.40?’ You never wrote it. He arrived at 00.40." } },
        ],
        clock: 12, silent: "sign",
        opts: [
          { v: "nachfragen", t: "Ask about 00.40.", say: "I wrote no time there. Why 00.40?", bond: { kessler: -1 }, go: "ask" },
          { t: "Sign it.", say: "Where do I sign?", bond: { kessler: 1 }, go: "sign" },
        ],
      },
      ask: {
        lines: [
          { who: "kessler", t: "Pencil rubs out, if Berlin wants." },
          { who: "kessler", t: "Berlin won't want. Berlin wants it finished. Sign." },
        ], go: "sign",
      },
      sign: {
        lines: [
          { who: "nar", t: "You sign all three. The top copy for Berlin, one for the file." },
          { who: "nar", t: "The third carbon he folds in four and puts in his inside pocket.",
            note: { k: "n62third", txt: "16.9.62: Kessler kept the third carbon of your report. Inside pocket." } },
          { who: "kessler", t: "Go home. Your wife's been up all night, and she wasn't on duty." },
        ],
        // versie onthouden via vlag uit de eerste keuze (zwijgen = de bruikbare versie)
        opts: [
          { t: "Go home.", if: S => S.flags?.rep62t, end: "true" },
          { t: "Go home.", if: S => S.flags?.rep62f, end: "false" },
          { t: "Go home.", if: S => !S.flags?.rep62t && !S.flags?.rep62f, end: "edited" },
        ],
      },
    },
  },
};
