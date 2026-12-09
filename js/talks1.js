// ===================== Hoofdlijn 2.0 · Akte I · scripts writers' room (zie AKTE1-WR.md) =====================
// Concept: nog niet geïmporteerd. Formaat als talks.js, plus `ends` (concept voor het kaartje) en `nr9`.
// Regels ≤ ±90 tekens. Opties ≤ 5 woorden, werkwoord voorop.

export const TALKS1 = {
  // ── 1 · 13 augustus 1961 · Bernauer Straße · Thomas ─────────────────────────────
  line61: {
    cast: { thomas: { n: "Thomas", fig: "fig_burger", key: 0xffc98a } },
    ends: {
      rep:   { e: { g: 3, c: -4 }, flag: "thomasNamed61", r: "‘One student, sympathetic to provocateurs.’ You leave out that he is your brother. The form has no box for it." },
      home:  { e: { fam: 2 }, r: "He goes, slowly, and looks back twice. The suitcase reaches the pavement. Someone in Wedding applauds." },
      stand: { e: { c: 3, d: 3 }, flag: "thomasCrowd61", r: "You watch together until the line holds. Neither of you says a word on the tram home." },
    },
    start: "line",
    nodes: {
      line: {
        lines: [
          { who: "nar", t: "Bernauer Straße. The pavement is West Berlin. The houses are still yours." },
          { who: "nar", t: "Third floor: a woman lowers a suitcase on a washing line. Nobody breathes." },
          { who: "thomas", t: "Engineering problem. Mass, rope, nerve." },
          { who: "thomas", t: "She has two of the three." },
          { who: "thomas", t: "Ah. The Ministry. Are you counting us?", tone: "cut" },
        ],
        clock: 10, silent: "count",
        opts: [
          { v: "nachfragen", t: "Ask why he's here.", say: "Why aren't you with your FDJ group?", go: "here" },
          { t: "Count with him.", say: "Somebody has to. Help me.", bond: { thomas: 1 }, go: "count" },
          { v: "drohen", t: "Order him home.", say: "Go home. That's not a suggestion.", e: { c: -2 }, bond: { thomas: -1 }, go: "threat" },
        ],
      },
      here: {
        lines: [
          { who: "thomas", t: "We were sent to the Brandenburg Gate to cheer the Kampfgruppen." },
          { who: "thomas", t: "I took a wrong turn. Three kilometres of wrong turn.", note: { k: "n61fdj", txt: "Thomas, 13.8.61: left his FDJ group at the Brandenburg Gate. Bernauer Straße instead." } },
        ], go: "rope",
      },
      count: {
        lines: [
          { who: "thomas", t: "Sixty-one on this side. Four Vopos. One Leutnant, counting." },
          { who: "thomas", t: "Put me down as sixty-two. I like to be included.", tone: "calm" },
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
          { who: "thomas", t: "Wrong knot. A bowline would hold. Nobody learns knots any more." },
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
          { who: "kessler", t: "Write it so they can read it before lunch. After lunch they read nothing." },
          { who: "kessler", t: "No names at all. A report without names is a weather forecast.", if: S => !S.flags?.thomasNamed61 },
          { who: "kessler", t: "‘One student, sympathetic to provocateurs.’ No name. Odd.", if: S => S.flags?.thomasNamed61 },
          { who: "kessler", t: "His surname is yours, I expect. It's not a common surname.", tone: "calm", if: S => S.flags?.thomasNamed61 },
        ],
        clock: 9, silent: "nameSilent",
        opts: [
          { t: "‘Two pages. Understood.’", say: "Two pages, Genosse Hauptmann. Understood.", if: S => !S.flags?.thomasNamed61, go: "key" },
          { t: "‘My brother, Genosse Hauptmann.’", if: S => S.flags?.thomasNamed61, say: "He's my brother, Genosse Hauptmann.", bond: { kessler: 1 }, flag: "toldKessler61",
            nr9: { p: "kessler", k: "brother", t: "1961. Knows Thomas is your brother. You told him yourself." }, go: "named" },
          { v: "luegen", t: "Call him a cousin.", if: S => S.flags?.thomasNamed61, say: "A cousin. Distant. We don't speak.", e: { c: -2 }, flag: "liedKessler61", go: "cousin" },
        ],
      },
      nameSilent: {
        lines: [
          { who: "kessler", t: "Then he's nobody. Nobody is easier to file." },
          { who: "nar", t: "He folds the page so the line disappears into the crease." },
        ], go: "key",
      },
      named: {
        lines: [
          { who: "kessler", t: "Good. A man who lies to me about his family lies to me about lunch." },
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
          { who: "kessler", t: "Now. Two pages. Use my machine; yours has no ribbon." },
          { who: "nar", t: "His Optima. The small e sits a hair below the line, as if tired.", if: S => S.own?.keeper === "kessler",
            note: { k: "n61optima", txt: "Kessler's Optima: the small e sits slightly below the line." } },
          { who: "nar", t: "His Optima is loud and clean. Every letter lands where it should.", if: S => S.own?.keeper !== "kessler",
            note: { k: "n61optima", txt: "Kessler's Optima: clean type, nothing out of line." } },
          { who: "kessler", t: "Cut the names or cut the adjectives. One of them has to go." },
        ],
        clock: 12, silent: "adjSilent",
        opts: [
          { t: "Cut the names.", say: "The names, then. The street, not the people.", end: "names" },
          { t: "Cut the adjectives.", say: "The adjectives. Berlin can make up its own.", end: "adj" },
        ],
      },
      adjSilent: {
        lines: [
          { who: "kessler", t: "Adjectives, then. Nobody was ever arrested for an adjective." },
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
      pos:   { e: { d: 2, c: 2 }, flag: "riedelFlat3", r: "‘Attitude: positive.’ She gets a flat with a view, across from number nine. Flat 3. Ground floor, good window." },
      hos:   { e: { g: 3, c: -3 }, flag: "riedelHostile", r: "‘Attitude: hostile.’ She gets a room in Weißensee. Flat 3, across from number nine, stays empty. Somebody wants it that way." },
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
          { v: "drohen", t: "Threaten the lorry.", say: "The lorry leaves at ten. So do you.", e: { c: -2 }, go: "lorry" },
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
          { who: "nar", t: "The sideboard goes down three floors on a strap. The Wachtmeister counts the steps." },
          { who: "vp", t: "Fifty-one. They'll have to fill the form in again. The form says forty." },
        ], go: "light",
      },
      lorry: {
        lines: [
          { who: "riedel", t: "At ten. Yes. I was in this kitchen at ten in nineteen forty-five too." },
          { who: "riedel", t: "They were Russians and they had better manners. One of them took his cap off." },
        ], go: "light",
      },
      light: {
        lines: [
          { who: "nar", t: "In the hall a man in a work jacket stands at the meter cupboard, pliers in hand." },
          { who: "gerd", t: "Light goes off in five minutes. After that she can argue in the dark." },
          { who: "gerd", t: "Oh. Thomas's brother. We keep meeting where it's dark.", if: S => S.flags?.gerdMet61 },
          { who: "gerd", t: "Nobody argues with a dark house. Easiest job in Berlin.", if: S => !S.flags?.gerdMet61,
            note: { k: "n61meter", txt: "24.9.61: an electrician cut the power at the Riedel house. Hands smelling of solder." } },
          { who: "riedel", t: "Young man. Your form. What will you put under ‘attitude’?" },
          { who: "riedel", t: "They gave the Krauses a flat with a view because of that box." },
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
          { v: "luegen", t: "Deny it.", say: "I was walking past. I live round the corner.", go: "deny" },
          { v: "nachfragen", t: "Ask about the sand.", say: "Why does a man need to know what sand weighs?", go: "sand" },
          { t: "Admit it.", say: "I was there. I heard all three of you.", bond: { thomas: 1 }, go: "admit" },
        ],
      },
      rain: {
        lines: [
          { who: "thomas", t: "Fine. I'll do both parts. You were there. You heard." },
        ], go: "sand",
      },
      deny: {
        lines: [
          { who: "thomas", t: "You live on Kollwitzstraße. This is Dimitroffstraße.", tone: "calm" },
          { who: "thomas", t: "You've been walking past for an hour and a half." },
        ], go: "sand",
      },
      admit: {
        lines: [
          { who: "thomas", t: "Thank you. That's the first honest thing anyone's said to me since August." },
        ], go: "sand",
      },
      sand: {
        lines: [
          { who: "thomas", t: "Sand weighs one point six tonnes a cubic metre. Wet, nearer two.",
            note: { k: "n61sand", txt: "Thomas, Oct 1961: ‘Sand weighs one point six tonnes a cubic metre. Wet, nearer two.’" } },
          { who: "thomas", t: "A coal sack holds forty kilos if the man carrying it is stupid." },
          { who: "thomas", t: "It's a sum. They give us sums at the faculty. I'm doing my homework." },
          { who: "thomas", t: "Now you go home and do yours.", tone: "cut" },
        ],
        clock: 14, silent: "silentEnd",
        opts: [
          { v: "melden", t: "Open a file.", say: "Thursdays. The back room. I'll write it up.", bond: { thomas: -2 }, end: "file" },
          { v: "luegen", t: "Call it a drinking club.", say: "Engineers and beer. That's all I heard.", end: "club" },
          { t: "Warn him.", say: "Not Thursdays. Not there. Not ever, Thomas.", bond: { thomas: 1 }, end: "warn" },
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
      lied: { e: { fam: -2, c: -2 }, flag: "katrinLied61", r: "‘The Konsum,’ she says. ‘Of course.’ She finishes her coffee. She doesn't ask about your shifts again that week." },
      quiet: { e: { fam: -1 }, flag: "katrinQuiet61", r: "She pays for both coffees, which she has never done. Outside she takes your arm anyway." },
    },
    start: "menu",
    nodes: {
      menu: {
        lines: [
          { who: "nar", t: "A café on Schönhauser Allee. Someone says there are tanks on Friedrichstraße." },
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
          { who: "katrin", t: "Secret, then. Fine. I'll be annoyed all week, to be safe." },
        ], go: "pool",
      },
      why: {
        lines: [
          { who: "katrin", t: "Because you never say. Someone has to keep the calendar." },
        ], go: "pool",
      },
      pool: {
        lines: [
          { who: "katrin", t: "A man came to the typing pool on Tuesday. Very polite. Grey coat." },
          { who: "katrin", t: "He knew my aunt's address in Hannover. I didn't tell him.", tone: "calm",
            note: { k: "n61grey", txt: "Katrin, Oct 1961: a man in a grey coat came to the typing pool. He knew her aunt's address in Hannover." } },
          { who: "katrin", t: "He asked about you. Whether you drink. Whether I do." },
          { who: "katrin", t: "I'm not asking you who sent him. I'm telling you I can count." },
        ],
        clock: 14, silent: "quiet",
        opts: [
          { t: "Tell her: you applied.", say: "I've applied for permission to marry you. They check.", go: "applied" },
          { v: "luegen", t: "Blame the Konsum.", say: "Probably the Konsum. They check everyone now.", end: "lied" },
          { v: "schweigen", t: "Stir your coffee.", end: "quiet" },
        ],
      },
      applied: {
        lines: [
          { who: "katrin", t: "You applied. To whom? Not to me." },
          { who: "katrin", t: "So the Ministry knew before I did. What did the Ministry say?", tone: "shake" },
        ],
        clock: 10, silent: "quiet",
        opts: [
          { t: "‘It said yes.’", say: "It said yes. Now I'm asking you.", end: "told" },
          { t: "‘It hasn't said.’", say: "Nothing yet. They're still checking.", end: "told" },
        ],
      },
      quiet: {
        lines: [
          { who: "katrin", t: "All right. When you've finished stirring, tell me." },
        ], end: "quiet",
      },
    },
  },
};
