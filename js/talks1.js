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
    cast: { kessler: { n: "Kessler", fig: "fig_officier", key: 0xf3e6c4 } },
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
      riedel: { n: "Frau Riedel", fig: "fig_oma", key: 0xe8d8f0 },
      vp: { n: "Wachtmeister", fig: "fig_vopo", key: 0xc8d8b0 },
      gerd: { n: "Gerd", fig: "fig_arbeider", key: 0xffe0a0 },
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
        ], go: "light",
      },
      carry: {
        lines: [
          { who: "nar", t: "FDJ students carry the wardrobes. The sideboard goes down on a strap. Three floors." },
          { who: "vp", t: "Forty-one households. Count the sideboards, Genosse." },
        ], go: "light",
      },
      lorry: {
        lines: [
          { who: "riedel", t: "At ten. Yes." },
          { who: "riedel", t: "In nineteen forty-five I also had ten minutes to pack." },
        ], go: "light",
      },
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
};
