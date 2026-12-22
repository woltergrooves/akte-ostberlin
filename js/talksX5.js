// ===================== Spoor B · X5 · langere hoofdlijn, Akte I (19 dec) =====================
import { botched, done4, filled, found, heard } from "./acties.js";   // V4: uitkomst van de handeling vóór dit gesprek
// Drie nieuwe hoofdmomenten met eigen bogen (X5-OPZET.md): Kessler (The tanks, 28-10-1961), Gerd (The doorbell,
// 20-1-1962), Pohl (Forty-six, 25-8-1962). Alleen zaadjes, voor elke save gelijk; geen nieuwe bevestigingen.
// Gevolgen in `ends` (vlaggen → Akte II en het tussenstuk, `x5Lines` in quest.js).

const K = { kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 } };
const VOPO = { vopo: { n: "Volkspolizist", fig: "fig_stasi", key: 0xc8d0b8 } };

export const TALKSX5 = {
  // ── 1961-okt · za 28 okt., ochtend · The tanks ─────────────────────────────────────
  kes61: {
    cast: { ...K, ...VOPO },
    ends: {
      asked: { e: { d: 2 }, flag: "kesAsked61", r: "Kessler doesn't answer. Behind you the Volkspolizist writes something on his clipboard, and you know it is the time and your name. On the drive back Kessler talks about the weather." },
      noted: { e: { g: 1 }, flag: "kesNoted61", bond: { kessler: -2 }, r: "Kessler watches you write it down. ‘Good habit,’ he says, and he means it, and it is the last thing he says until the office." },
      quiet: { e: { c: -1 }, flag: "kesQuiet61", bond: { kessler: 1 }, r: "Kessler nods, as if you had passed something. ‘A man who doesn't ask,’ he says on the way back, ‘is a man I never need to show anything.’ He never takes you along again." },
    },
    start: "car",
    nodes: {
      car: {
        lines: [
          { who: "nar", t: "Saturday, eight in the morning. Kessler, your chief, picks you up in the office Wartburg and drives into Mitte without telling you where." },
          { who: "kessler", t: "I've read your sheet. Under ‘Intentions’ you put ‘Not known’. That is the best sentence that anybody has sent me all week.", if: filled("tanks61", "Intentions of the adversary") },
          { who: "kessler", t: "I've changed one box on your sheet. You had given the Americans intentions. Nobody has told us what they are.", if: botched("tanks61", "Intentions of the adversary") },
          { who: "kessler", t: "Berlin wants a report on the tanks before lunch. I want to understand them, which takes longer." },
          { who: "nar", t: "At the corner of Friedrichstraße a Volkspolizist stops the car. He reads both your service passes slowly, and copies the numbers onto a clipboard." },
          { who: "vopo", t: "You can stand at the barrier, comrades. Not past it. And please don't wave at the Americans. Somebody did that yesterday." },
          { who: "nar", t: "A hundred metres away the tanks face each other, Soviet and American, with their engines running. The street between them is empty." },
          { who: "kessler", t: "Somebody I knew lived twenty minutes from here, by tram, on that side. Lived. I don't know if they still do." },
          { who: "nar", t: "He says it to the tanks, not to you. The Volkspolizist is close enough to hear it, and he is not looking at the tanks." },
        ],
        clock: 13, silent: "silent",
        opts: [
          { v: "nachfragen", t: "Ask him who he means.", say: "Who lived over there, comrade Hauptmann? A friend of yours?", end: "asked" },
          { v: "notieren", t: "Write it in your notebook.", note: { k: "n61kessler", txt: "28.10.61, Friedrichstraße. Kessler: somebody he knew lived ‘twenty minutes from here, on that side’." }, say: "You take out your notebook and write the time, the place and the sentence.", end: "noted" },
          { v: "schweigen", t: "Say nothing; watch the tanks.", say: "You say nothing. The engines run on, and at half past ten the first Soviet tank reverses.", end: "quiet" },
        ],
      },
      silent: {
        lines: [{ who: "nar", t: "You say nothing for so long that it becomes an answer. At half past ten the Soviet tanks reverse, slowly, and the Americans follow a little later." }],
        end: "quiet",
      },
    },
  },

  // ── 1962-jan · za 20 jan., avond · The doorbell ───────────────────────────────────
  bell62: {
    cast: { gerd: { n: "Gerd", fig: "fig_arbeider", key: 0xb8c890 }, thomas: { n: "Thomas", fig: "fig_burger", key: 0xf0a060 }, katrin: { n: "Katrin", fig: "fig_vrouw", key: 0x9ab8d8 } },
    ends: {
      thanks: { e: { fam: 2 }, flag: "gerdBell62", bond: { gerd: 1, thomas: 1 }, r: "The bell rings two short and one long, and everybody claps, including Gerd, who pretends that he isn't pleased. Thomas opens the last two bottles, and you do not look at the skirting board again." },
      asked: { e: {}, flag: "bellAsked62", bond: { gerd: -1 }, r: "Gerd answers the question without looking up from the screwdriver. Thomas says nothing for the rest of the evening, and he leaves first, with his beer half finished." },
      checked: { e: { g: 1, c: -2 }, flag: "bellChecked62", bond: { gerd: -2, thomas: -2 }, r: "On Tuesday two men from the technical department spend forty minutes in your hall. Their report is two lines long, and you are shown only the first. Thomas does not ring the bell for a long time." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Saturday evening, two weeks before the wedding. Gerd, Thomas's friend and an electrician, is kneeling in your hall." },
          { who: "nar", t: "He has a transformer and a roll of wire. Thomas sits at the kitchen table with the beer." },
          { who: "thomas", t: "It's from both of us. A proper electric bell, so that people stop hammering on the door like the police." },
          { who: "gerd", t: "Eight volts from the transformer. The wire goes behind the skirting board, all the way round, so you won't see any of it." },
          { who: "gerd", t: "You found the right fuse straight away. Most people switch off the neighbours. You've switched off the neighbours as well, but only one of them.", if: found("bell62", "jbox") },
          { who: "nar", t: "The roll of wire is much longer than the hall needs." },
          { who: "katrin", t: "I typed a name strip for the bell today, on the office machine. Nobody counted the paper." },
          { who: "nar", t: "Gerd presses the button: two short, one long. Through the wall you hear Herr Pohl's chair creak, then his voice. ‘Very good, Herr Leutnant.’" },
          { who: "thomas", t: "Even the neighbours approve. That's a first for this building, I'd say. Gerd, have a beer, you've earned it." },
        ],
        clock: 13, silent: "thanks",
        opts: [
          { t: "Thank them both.", say: "Thank you, both of you. It's the best present we'll get, and the loudest.", end: "thanks" },
          { v: "nachfragen", t: "Ask Gerd about the wire.", note: { k: "n62bell", txt: "20.1.62: Mahlow fitted the bell; wire left over; name strip typed on an office machine." }, say: "Why so much wire, Gerd? The hall is only four metres long.", go: "why" },
          { v: "melden", t: "Offer to have it checked.", say: "I'll have a man from work check the wiring. Just for safety, you understand. It's the rules.", go: "check" },
        ],
      },
      why: {
        lines: [
          { who: "gerd", t: "An electrician always leaves a metre over, in case you move the bell. Nobody ever complained about spare wire." },
          { who: "nar", t: "Thomas puts down his bottle and looks at you, not at Gerd. Katrin looks at the strip of paper in her hand." },
        ],
        end: "asked",
      },
      check: {
        lines: [
          { who: "thomas", t: "A man from work, Herr Leutnant, to inspect a wedding present, with my friend standing right there." },
          { who: "gerd", t: "Let him check it, Thomas. Everything I do gets checked anyway. One more man won't make any difference." },
        ],
        end: "checked",
      },
    },
  },

  // ── 1962-aug · za 25 aug., avond · Forty-six ──────────────────────────────────────
  pohl62b: {
    cast: { pohl: { n: "Herr Pohl", fig: "fig_burger", key: 0xd9cfa8 }, herta: { n: "Herta Schulz", fig: "fig_vrouw", key: 0xd8c8b0 }, katrin: { n: "Katrin", fig: "fig_vrouw", key: 0x9ab8d8 } },
    ends: {
      toast: { e: { bu: 2, fam: -1 }, flag: "pohlToast62", bond: { pohl: 1 }, r: "The whole courtyard drinks to Herr Pohl, and Herr Pohl drinks to the courtyard. At ten Herta takes the cake plate in and counts the forks. Katrin lifted her glass a second after everyone else, and put it down full." },
      moscow: { e: { bu: -1 }, flag: "pohlMoscow62", r: "Pohl says ‘another time’ and goes on smiling, and the courtyard goes on talking a little too quickly. Herta does not offer you a second piece of cake." },
      left: { e: { bu: -3, fam: -2 }, flag: "pohlLeft62", r: "You leave before the cake and go up to look at flat 3 in the dark. Behind you the courtyard falls silent for a moment, and then it starts singing again, without you." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Saturday evening in the courtyard of Kollwitzstraße 12. your neighbour Herr Pohl, a railwayman, is forty-six today, and the whole building is sitting at two borrowed tables under the washing line." },
          { who: "nar", t: "Eight days ago an eighteen-year-old, Peter Fechter, died at the Wall on Zimmerstraße. Nobody at the tables mentions it, though everyone heard the radio." },
          { who: "herta", t: "There's plum cake, Herr Leutnant. You've earned a piece. You were in my cellar on Monday, so the whole house knows you work hard." },
          { who: "nar", t: "Gerd has hung a bulb from the first-floor window on a long cable, so the tables have light." },
          { who: "nar", t: "Among the cake plates stands a bottle of Nordhäuser with a card: ‘From the office. K.’" },
          { who: "katrin", t: "I typed his menu at work, two lines, plum cake and Muckefuck. He asked for a copy, naturally." },
          { who: "pohl", t: "The Herr Leutnant carried up four crates, and nobody had asked him to. I have made a note of it, on the good page.", if: done4("beer62") },
          { who: "pohl", t: "I was in Moscow in thirty-seven. Many were not so lucky. Since then I keep a timetable, and I keep quiet." },
          { who: "pohl", t: "So: to the house, to the railway, and to everyone at this table. I know where every one of you was today." },
        ],
        clock: 14, silent: "toast",
        opts: [
          { t: "Raise your glass to him.", say: "To Herr Pohl, who knows where we all were. Many happy returns.", end: "toast" },
          { v: "nachfragen", t: "Ask about Moscow.", note: { k: "n62moscow", txt: "Pohl, 46 (25.8.62): in Moscow in 1937; ‘I keep a timetable, and I keep quiet.’ Would not say more." }, say: "What were you doing in Moscow in thirty-seven, Herr Pohl? It was a hard year to be there.", end: "moscow" },
          { t: "Leave for flat 3.", say: "Forgive me, I've still got work. Happy birthday, Herr Pohl.", end: "left" },
        ],
      },
    },
  },

  // ===================== X5 Akte II (19 dec) =====================
  // ── 1976-nov · za 13 nov., middag · The timetable (Pohl) ──────────────────────────
  // Zaadje (in elke save hetzelfde): Pohl ruilde zijn nachtdienst van vrijdag 14 september 1962. Hij was dus thuis.
  book76: {
    cast: { pohl: { n: "Herr Pohl", fig: "fig_burger", key: 0xd9cfa8 }, katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xf0d8e0 } },
    ends: {
      back: { e: { c: 1 }, flag: "pohlBook76", bond: { pohl: 1 }, r: "Pohl puts the book in his inside pocket and pats it twice. ‘Thirty years of the Reichsbahn,’ he says. ‘Mostly nights.’ On Monday there is a jar of his gooseberry jam outside your door." },
      read: { e: { fam: -1, d: 1 }, flag: "pohlRead76", r: "You close the book and hand it up to him. Pohl takes it without a word. Behind you Katrin carries Jens up the last flight and doesn't wait for you at the door." },
      asked: { e: { fam: -1, c: -1 }, flag: "pohlAsked76", bond: { pohl: -1 }, r: "Pohl puts the book away and picks up his coal bucket. ‘Ask Lange, if you don't believe me. He's in Erkner now. He still owes me the night.’" },
    },
    start: "stairs",
    nodes: {
      stairs: {
        lines: [
          { who: "nar", t: "Saturday afternoon. Herr Pohl is two steps above you on the stairs, with a full coal bucket in each hand and his cap pushed back." },
          { who: "nar", t: "Something small and black falls out of his coat pocket and lands by your shoe, open. It is a thick railwayman's shift book, kept since 1946 and worn soft at the corners." },
          { who: "pohl", t: "You've done four of my buckets, Nachbar. These two are mine. A man should carry the last ones himself.", if: done4("coal76") },
          { who: "pohl", t: "Don't trouble yourself, Nachbar. I'll get it in a moment, when I've put these down." },
          { who: "nar", t: "Below you the street door bangs. Katrin is coming up the stairs with Jens on her hip, and she can see the book in your hand." },
          { who: "nar", t: "It has fallen open at September 1962. Every shift is written in pencil, N for night and F for early, page after page.", if: S => !S.flags?.pohlLeft62 },
          { who: "nar", t: "It has fallen open at September 1962. Every shift is in pencil, and in the margin of August, in ink: ‘Birthday. Chair kept for Nachbar.’", if: S => S.flags?.pohlLeft62 },
        ],
        clock: 10, silent: "silent",
        opts: [
          { t: "Close it and hand it up to him.", say: "Here you are, Herr Pohl. You dropped your timetable.", end: "back" },
          { v: "notieren", t: "Read the open page first.", go: "read" },
        ],
      },
      read: {
        lines: [
          { who: "nar", t: "Friday the fourteenth of September: an N, crossed out. Beside it, in the same pencil: ‘getauscht, Lange’. Swapped with Lange.",
            note: { k: "n62pohlswap", txt: "Pohl's shift book: Fri 14.9.62, night shift crossed out, ‘getauscht, Lange’. He was not at work that night." } },
          { who: "pohl", t: "That's my whole working life in that book, Nachbar. There's nothing in it but trains." },
          { who: "katrin", t: "Give the man his book back. Jens wants his lunch.", tone: "whisper" },
        ],
        clock: 8, silent: "readEnd",
        opts: [
          { t: "Hand it back without a word.", end: "read" },
          { v: "nachfragen", t: "Ask him about the fourteenth.", say: "You swapped your night shift on the fourteenth of September, Herr Pohl. Why that night?", go: "ask" },
        ],
      },
      ask: {
        lines: [
          { who: "pohl", t: "Kollege Lange wanted the overtime, and I had a cold. I was in bed by ten." },
          { who: "pohl", t: "Fourteen years ago, and you still read my diary like a timetable. You'll make a good railwayman yet." },
        ],
        end: "asked",
      },
      readEnd: { lines: [{ who: "nar", t: "You close the book and hand it up to him." }], end: "read" },
      silent: { lines: [{ who: "nar", t: "You hold the book a moment too long. Then Pohl puts the buckets down and takes it from you, quite gently." }], end: "back" },
    },
  },

  // ── 1977-aug · wo 17 aug., avond · What Kessler keeps (Kessler) ───────────────────
  // Kessler laat zien dat hij bewaart: een rij bruine enveloppen in de kluis, één per officier, ook een met zijn eigen naam.
  keep77: {
    cast: { ...K, lue: { n: "Oberleutnant Lüdke", fig: "fig_burger", key: 0xe0c49a } },
    ends: {
      asked: { e: { d: 1 }, flag: "kesEnvAsked77", bond: { kessler: -1 }, r: "Kessler puts your envelope back third from the end and locks the safe. ‘Nothing in yours would hang you,’ he says at the door, ‘so I keep it myself. Anyone else would use it.’" },
      lue: { e: { c: 2, g: -1 }, flag: "kesEnvLue77", bond: { kessler: -1 }, r: "Kessler looks at you for a long moment, then hands Lüdke the thin envelope. Lüdke takes it home unopened. He never learns what the envelope held, and Kessler never tells him." },
      quiet: { e: { g: 1, c: -1 }, flag: "kesEnvQuiet77", bond: { kessler: 1 }, r: "You help him put the envelopes back in order. At the Party meeting Lüdke gets a severe reprimand. Kessler locks the safe and gives you the key to hold while he puts on his coat. He has never done that before." },
    },
    start: "safe",
    nodes: {
      safe: {
        lines: [
          { who: "nar", t: "Seven in the evening. Kessler's safe is open, and on his desk lies a row of brown envelopes, each with a name written in pencil." },
          { who: "kessler", t: "You've already counted them, I expect. Yours is the third from the end. I left the door open so that I wouldn't have to tell you.", if: found("kcab77", "report") },
          { who: "kessler", t: "One of these is the wrong way round now. Let us say that it was the cleaner.", if: S => !!S.tunnel?.traces?.kcab77 },
          { who: "kessler", t: "Everyone in this building keeps something on everyone else. The only difference is that I keep mine in alphabetical order." },
          { who: "kessler", t: "You asked me once who lived on the other side. I have an envelope for that as well, and it is very thin.", if: S => S.flags?.kesAsked61 },
          { who: "kessler", t: "You still carry the notebook, I see. Good. Then you will understand this better than most.", if: S => S.flags?.kesNoted61 },
          { who: "kessler", t: "You never ask me anything. That is the only reason you are standing here tonight.", if: S => S.flags?.kesQuiet61 },
          { who: "nar", t: "Lüdke's envelope is on top, thin. Yours is third from the end, and it is not thin. Behind it is one with Kessler's own name on it." },
          { who: "lue", t: "Comrade Major, about my service pass, before the Party meets. Oh. I can come back.", tone: "cut" },
          { who: "nar", t: "Lüdke stands in the doorway with his cap in his hands. He has seen the envelopes, and he has seen his own name." },
        ],
        clock: 13, silent: "silent",
        opts: [
          { v: "nachfragen", t: "Ask what is in yours.", say: "What is in mine, comrade Major?", go: "ask" },
          { t: "Ask him to give Lüdke his.", say: "Give Lüdke his envelope, comrade Major. He has enough to carry this month.", end: "lue" },
          { v: "schweigen", t: "Say nothing; help him tidy up.", end: "quiet" },
        ],
      },
      ask: {
        lines: [
          { who: "kessler", t: "It holds what other people reported about you, and what you failed to do. It also holds a receipt for a coffee you never drank." },
          { who: "kessler", t: "Lüdke, wait outside, please. This will not take long." },
        ],
        end: "asked",
      },
      silent: { lines: [{ who: "nar", t: "You say nothing. Lüdke closes the door very quietly, and Kessler starts putting the envelopes back." }], end: "quiet" },
    },
  },

  // ===================== X5 Akte III (22 dec) =====================
  // ── 1988-jan · za 9 jan., avond · The word in line seven (Kessler en Gisela) ───────
  // Kessler vraagt één woord weg te laten, niet voor zichzelf. Zaadje noch bevestiging: dit gaat alleen over hem en haar.
  tears88: {
    cast: { ...K, gisela: { n: "Gisela", fig: "fig_burgeres", key: 0xe0d4c0 } },
    ends: {
      struck: { e: { c: 2, d: 4 }, flag: "gisStruck88", bond: { kessler: 2 }, r: "That night you type the sheet again, with six lines instead of seven. The original stays at the crossing, and somebody there has numbered the lines." },
      cold: { e: { c: 1, d: 2 }, flag: "gisCold88", bond: { kessler: 1 }, r: "‘19.40. Visitor had a cold.’ You type it yourself, and it looks quite natural. On Monday there is a packet of cough sweets on your desk, with no note." },
      kept: { e: { g: 2, c: -3 }, flag: "gisKept88", bond: { kessler: -2 }, r: "Kessler puts the carbon back under the menu. ‘Correct,’ he says. He walks his sister as far as the doors, and this time he doesn't wait for the train." },
      told: { e: { c: 2, d: 1 }, flag: "gisTold88", bond: { kessler: 1 }, r: "The line stays in, word for word. Gisela kisses her brother on both cheeks in front of the man in the anorak. Kessler looks as if somebody had read his file aloud." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Saturday evening, the restaurant in Friedrichstraße station. Kessler is sitting with his sister, who has to be back in West Berlin by midnight." },
          { who: "kessler", t: "This is a colleague of mine. He happened to be passing." },
          { who: "gisela", t: "They always happen to be passing. We've met, Horst. On a bench, with a box. He wasn't allowed to speak to me.", if: S => S.flags?.kesslerParcel },
          { who: "gisela", t: "How do you do. My brother has never mentioned you, so he must think a lot of you.", if: S => !S.flags?.kesslerParcel && !S.flags?.kesslerReported76 },
          { who: "gisela", t: "How do you do. They turned me back at this station once, for a whole year. Nobody ever told me why.", if: S => S.flags?.kesslerReported76 },
          { who: "gisela", t: "You were sitting over there for ten minutes, listening to people say goodbye. I used to do that too. It doesn't help.", if: heard("hall88") },
          { who: "nar", t: "She goes to fetch the coffee. Kessler pushes a sheet of paper across the table, under the menu. It is a carbon copy from the border crossing." },
          { who: "nar", t: "‘27 December. Line seven: 19.40. Visitor wept at counter 4. A man in a hat waited until the train had left.’" },
          { who: "kessler", t: "It goes into the monthly report, and you sign the monthly report. They can keep the hat. I can explain the hat." },
          { who: "kessler", t: "I am asking you for one word. She doesn't know that somebody wrote it down." },
        ],
        clock: 14, silent: "silent",
        opts: [
          { t: "Leave the line out.", say: "There were six lines on that sheet, comrade Major. I'll type it again tonight.", end: "struck" },
          { v: "luegen", t: "Change the word.", say: "She had a cold. Half of Berlin had a cold at Christmas.", end: "cold" },
          { v: "melden", t: "Leave it as it is.", say: "The crossing keeps the original. If I change it, there are two versions, and Fuchs will find both.", end: "kept" },
          { v: "nachfragen", t: "Wait, and ask her.", say: "Then let's ask her. It's her line.", go: "ask" },
        ],
      },
      ask: {
        lines: [
          { who: "nar", t: "Gisela puts down three cups and reads the sheet, holding it at arm's length, because her glasses are in her bag." },
          { who: "gisela", t: "But I know that they write it down. I always go to counter four. The girl there looks away while I do it." },
          { who: "gisela", t: "Leave it in, Horst. Then there's at least one piece of paper that says somebody minded." },
        ],
        end: "told",
      },
      silent: { lines: [{ who: "nar", t: "You say nothing. Gisela comes back with the coffee, and Kessler folds the menu shut over the sheet." }], end: "kept" },
    },
  },

  // ── 1989-sep · za 16 sept., middag · The gap in the row (Pohl) ─────────────────────
  // In elke save hetzelfde: het dienstboek van 1962 is uitgeleend aan „R. F.“. Geen bevestiging, de doos met doorslagen (door89) blijft ongenoemd.
  row89: {
    cast: { pohl: { n: "Herr Pohl", fig: "fig_burger", key: 0xd9cfa8 }, katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xf0d8e0 } },
    ends: {
      fetch: { e: { c: 1, fu: 2 }, flag: "pohlFetch89", bond: { pohl: 1 }, r: "Pohl ties up the other books again, with a space left for the one that is missing. ‘There is no hurry,’ he says. ‘I'm only seventy-three.’" },
      asked: { e: { d: 1 }, flag: "pohlAskF89", r: "Pohl shows you the receipt but doesn't let you hold it. That evening you hear him through the wall, moving the row of books from one shelf to another." },
      paper: { e: { c: -2 }, flag: "pohlPaper89", bond: { pohl: -1 }, r: "On Monday the collection point weighs thirty-five years of nights and early shifts, and pays Pohl for them by the kilo. He buys a tram ticket with it, and comes home on foot." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Saturday, the stairwell of number 12. Hungary opened its border five days ago. The family on the second floor went to Lake Balaton in August, and their post is sticking out of the letterbox." },
          { who: "pohl", t: "I used to write down when they came home. I've stopped. One shouldn't keep a timetable for a line that has been closed." },
          { who: "pohl", t: "You've carried all four parcels, Nachbar. I did tell you to stop at two.", if: done4("paper89") },
          { who: "nar", t: "On the stairs stands a row of railwayman's shift books, from 1946 to 1981. In the middle there is a gap as wide as a thumb." },
          { who: "katrin", t: "Sixty-one, sixty-three. Where is sixty-two, Herr Pohl?" },
          { who: "pohl", t: "I lent it out. A young man came in August and asked for it. He was very polite, and he gave me a receipt." },
          { who: "nar", t: "The receipt is typed. ‘Received on loan: 1 shift book, 1962.’ It is signed ‘R. F.’" },
          { who: "pohl", t: "The others can go for waste paper. Nobody is going to ask me again where the trains were." },
        ],
        clock: 13, silent: "silent",
        opts: [
          { t: "Offer to get it back.", say: "I know the young man, Herr Pohl. I'll get your book back for you.", end: "fetch" },
          { v: "nachfragen", t: "Ask what else he wanted.", say: "What else did he ask you?", go: "ask" },
          { t: "Take the books away for him.", say: "Give them to me. I'll take them to the collection point on Monday.", end: "paper" },
        ],
      },
      ask: {
        lines: [
          { who: "pohl", t: "He wanted to know who in this house was awake that night. I told him that I'm only responsible for the Reichsbahn." },
          { who: "pohl", t: "He said that I was the fourth person to tell him that he should ask somebody else. He seemed to enjoy it.",
            note: { k: "n89fuchsfour", txt: "Sept. 1989: Fuchs borrowed Pohl's shift book for 1962 and asked who was awake that night. Pohl was ‘the fourth person’ to send him on to somebody else." } },
          { who: "katrin", t: "Come upstairs. The soup won't wait for 1962." },
        ],
        end: "asked",
      },
      silent: { lines: [{ who: "nar", t: "Nobody says anything. Then Katrin picks up 1946 and 1947, and starts carrying them down." }], end: "paper" },
    },
  },

  // ── 1989-sep · vr 29 sept., avond · Chapter five (Fuchs) ───────────────────────────
  // Het slotmoment tussen Fuchs en jou, vóór de shredder. Hij heeft vier namen en geen antwoord: voor elke save gelijk.
  five89: {
    cast: { fuchs: { n: "Fuchs", fig: "fig_burger", key: 0xf4f4f0 } },
    ends: {
      finish: { e: { c: 2, d: 5, fu: -5 }, flag: "fiveFinish89", r: "Fuchs winds a new sheet into the machine and looks at it for a while. When you leave the building at ten, his light is still on, and you can't hear any typing." },
      took: { e: { c: -3, d: -6, fu: -10 }, flag: "fiveTook89", r: "Thirty-one pages, no carbon. You read them on a bench in the park, under a lamp. They are fair. That is the worst thing about them." },
      left: { e: { c: 2, fu: 5 }, flag: "fiveLeft89", r: "Fuchs puts the pages into his drawer and locks it. ‘Then we'll both have to wait and see,’ he says. It is the first time that he has ever said ‘we’ to you." },
      asked: { e: { c: 1, fu: -8 }, flag: "fiveAsked89", r: "He switches off the lamp, and you walk down the stairs together. At the door he holds it open for you, as he did in 1977, and this time you both notice." },
      book: { e: { c: 2, fu: 3 }, flag: "bookBack89", bond: { pohl: 1 }, r: "On Saturday the book of 1962 is back in its gap. Herr Pohl opens it, counts the pages and nods. ‘He has pressed a flower in it,’ he says. ‘No. It's a paper clip.’" },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Friday, half past eight in the evening. Only two lamps are on in the building, yours and Fuchs's. His door is open, which means that you are expected." },
          { who: "fuchs", t: "Do sit down. It's my chair this time. I've sat in yours, so I think that's fair." },
          { who: "fuchs", t: "You've been at my desk already. My pencils are in order, and I left them in the wrong order on purpose.", if: S => (S.tunnel?.f_fdesk89 || []).length > 0 },
          { who: "fuchs", t: "This is chapter five. It's about who else was awake that night. I have four names, and I can't get it down to one." },
          { who: "fuchs", t: "A wife who types, a chief who waits, a neighbour with a timetable and an electrician with too much wire. Every one of them could have done it.",
            nr9: { p: "fuchs", k: "fivefour", t: "1989. Chapter five: four names, and Fuchs could not get it down to one." } },
          { who: "fuchs", t: "I've made a table of everything I did that you noticed. You noticed more than I expected, and you mentioned less.", if: S => Object.keys(S.fx?.did || {}).filter(k => ["frage", "klasse", "zeiten", "leser", "mass"].includes(k)).length >= 3 },
          { who: "fuchs", t: "I've rung Berlin three times this week to tell them about it. Nobody rang back. That has never happened to me before." },
        ],
        clock: 15, silent: "silent",
        opts: [
          { t: "Tell him to finish it.", say: "Then finish it, Fuchs. Somebody ought to know.", end: "finish" },
          { v: "nachfragen", t: "Ask for the pages.", say: "How many copies are there?", go: "price" },
          { t: "Ask what comes afterwards.", say: "What will you do when nobody needs chapters any more?", go: "after" },
          { t: "Ask for Herr Pohl's book.", say: "That shift book belongs to my neighbour. He would like it back.", if: S => !!S.flags?.pohlFetch89, go: "book" },
        ],
      },
      price: {
        lines: [
          { who: "fuchs", t: "One, and no carbon. That's most unlike me. I must have been unsure of something." },
          { who: "fuchs", t: "You can have it for one sentence: ‘Oberleutnant Fuchs carried out his duties correctly.’ With your signature, and without a date." },
        ],
        clock: 11, silent: "no",
        opts: [
          { t: "Sign the sentence.", say: "Give me the pen.", end: "took" },
          { t: "Leave the pages with him.", say: "No. Keep your chapter.", end: "left" },
        ],
      },
      no: { lines: [{ who: "fuchs", t: "You're thinking about the missing date. So am I." }], end: "left" },
      after: {
        lines: [
          { who: "fuchs", t: "I've thought about that. People will always want to know whom they can rely on. Somebody has to work it out for them." },
          { who: "fuchs", t: "And you'll sit at a window, I expect. I don't mean that unkindly. You were very good at it." },
        ],
        end: "asked",
      },
      book: {
        lines: [
          { who: "fuchs", t: "Of course. I only needed one page. There's an N, and somebody has crossed it out. Did you know about that?" },
          { who: "nar", t: "He wraps the book in brown paper, ties a very neat knot, and asks you to sign for it." },
        ],
        end: "book",
      },
      silent: { lines: [{ who: "fuchs", t: "You've gone quiet. In chapter four I would have known what that means." }], end: "left" },
    },
  },
};
