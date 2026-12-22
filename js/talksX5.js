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
      asked: { e: { d: 2 }, flag: "kesAsked61", r: "Kessler fills in the logbook himself, with the true time and both your names. On the drive back he talks about the weather, and at the office he gives you the sandwich." },
      noted: { e: { g: 1 }, flag: "kesNoted61", bond: { kessler: -2 }, r: "‘Good habit,’ he says. He fills in the logbook himself, two hours and twenty minutes, and doesn't speak again until the office." },
      quiet: { e: { c: -1, d: 1 }, flag: "kesQuiet61", bond: { kessler: 1 }, r: "The logbook goes back to the motor pool with your signature beside the words ‘40 min.’. Kessler thanks you on the stairs, and he never takes you along again." },
    },
    start: "car",
    nodes: {
      car: {
        lines: [
          { who: "nar", t: "Saturday, eight in the morning. Kessler, your chief, picks you up in the office Wartburg and drives into Mitte without telling you where." },
          { who: "kessler", t: "I've read your sheet. Under ‘Intentions’ you put ‘Not known’. Leave it like that, even if Berlin rings you up about it.", if: filled("tanks61", "Intentions of the adversary") },
          { who: "kessler", t: "I've changed one box on your sheet. You had given the Americans intentions. Nobody has told us what they are.", if: botched("tanks61", "Intentions of the adversary") },
          { who: "nar", t: "At the corner of Friedrichstraße a Volkspolizist stops the car. He reads both your service passes slowly, and copies the numbers and the time onto a clipboard." },
          { who: "vopo", t: "You can stand at the barrier, comrades, but not past it. And please don't wave at the Americans. Somebody did that yesterday." },
          { who: "nar", t: "A hundred metres away the tanks face each other, Soviet and American, with their engines running. The street between them is empty." },
          { who: "nar", t: "Two hours later you are still standing there. Kessler has unwrapped a sandwich, and he is holding it without eating it." },
          { who: "kessler", t: "Somebody I know lives on that side. On a Saturday she would be baking by now." },
          { who: "nar", t: "He says it in the direction of the tanks. The Volkspolizist is close enough to hear it, and his pencil has stopped." },
          { who: "kessler", t: "The logbook of the car has to be filled in. Put down forty minutes: there, a look at the tanks, and back. And sign it, please." },
        ],
        clock: 14, silent: "silent",
        opts: [
          { v: "nachfragen", t: "Ask who she is.", say: "Who is she, comrade Hauptmann?", go: "asked" },
          { v: "notieren", t: "Write down his sentence.", note: { k: "n61kessler", txt: "28.10.61, Friedrichstraße. Kessler: somebody he knows lives ‘on that side’. ‘On a Saturday she would be baking by now.’" }, go: "noted" },
          { v: "schweigen", t: "Sign for forty minutes.", go: "sign" },
        ],
      },
      asked: {
        lines: [
          { who: "nar", t: "Kessler folds the paper back round the sandwich, one corner at a time." },
          { who: "kessler", t: "Nobody at the office has ever asked me that. Please don't do it again in front of a man with a clipboard.", tone: "whisper" },
          { who: "nar", t: "Then he holds out his hand for the logbook, and you give it to him." },
        ],
        end: "asked",
      },
      noted: {
        lines: [
          { who: "nar", t: "You take out your notebook and write down the time, the place and what he said. Kessler watches your pencil." },
          { who: "kessler", t: "‘Baking.’ Yes, that was the word. You'd better add the date, or it's no use to anybody." },
        ],
        end: "noted",
      },
      sign: {
        lines: [
          { who: "nar", t: "You write ‘40 min.’ in the logbook and put your name after it. The clipboard behind you says something else." },
          { who: "nar", t: "At half past ten the first Soviet tank reverses, slowly. A little later the Americans follow." },
          { who: "kessler", t: "Good, we can go now. According to the logbook, we've been back since twenty to nine." },
        ],
        end: "quiet",
      },
      silent: {
        lines: [{ who: "nar", t: "Kessler waits. Then he opens the logbook at the right page, lays it on the barrier in front of you and puts his own pencil in the fold." }],
        go: "sign",
      },
    },
  },

  // ── 1962-jan · za 20 jan., avond · The doorbell ───────────────────────────────────
  // In saves met thomasRep61 zit Thomas tot mei 1962 in Rummelsburg: een lege stoel, en Gerd brengt het cadeau namens hem.
  bell62: {
    cast: { gerd: { n: "Gerd", fig: "fig_arbeider", key: 0xb8c890 }, thomas: { n: "Thomas", fig: "fig_burger", key: 0xf0a060 }, katrin: { n: "Katrin", fig: "fig_vrouw", key: 0x9ab8d8 } },
    ends: {
      thanks: { e: { fam: 2 }, flag: "gerdBell62", bond: { gerd: 1, thomas: 1 }, r: "Gerd screws the cover on and wipes his fingerprints off it with his sleeve. You don't look at the skirting board again that evening." },
      asked: { e: {}, flag: "bellAsked62", bond: { gerd: -1 }, r: "Gerd finishes the bell without looking up. He takes the lamp home with him again, and one bottle of beer is left on the table, half full." },
      checked: { e: { g: 1, c: -2 }, flag: "bellChecked62", bond: { gerd: -2, thomas: -2 }, r: "On Tuesday two men from the technical department spend forty minutes in your hall. Their report is two lines long, and you are shown only the first." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Saturday evening, two weeks before your wedding. Gerd, an electrician and Thomas's best friend, is kneeling in your hall with a roll of wire." },
          { who: "nar", t: "Your brother Thomas sits at the kitchen table with the beer. He hands Gerd each screw a moment before Gerd asks for it.", if: S => !S.flags?.thomasRep61 },
          { who: "nar", t: "The empty chair at the kitchen table is Thomas's. He is in Rummelsburg prison until May. Katrin has put a beer in front of it all the same.", if: S => S.flags?.thomasRep61 },
          { who: "thomas", t: "It's from both of us. A proper electric bell, so that people stop hammering on your door like the police.", if: S => !S.flags?.thomasRep61 },
          { who: "gerd", t: "It's from both of us. Thomas drew it for me in his letter. The censor crossed out half the drawing, so I've had to guess the rest.", if: S => S.flags?.thomasRep61 },
          { who: "gerd", t: "Eight volts from the transformer. The wire goes behind the skirting board, all the way round, so you won't see any of it." },
          { who: "gerd", t: "You found the right fuse straight away. It has switched off the radio downstairs as well.", if: found("bell62", "jbox") },
          { who: "katrin", t: "I typed the name strip on the office machine today. It has both our names on it, although we're two weeks early." },
          { who: "nar", t: "Gerd presses the button: two short, one long. That is how Thomas has knocked on doors since he was six." },
          { who: "nar", t: "Through the wall you hear Herr Pohl's chair creak, and then his voice. ‘Very good, Herr Leutnant.’" },
          { who: "nar", t: "The roll of wire on the floor is much longer than the hall needs. Gerd sees you looking at it." },
          { who: "gerd", t: "Thomas bet me five marks that you'd ask what all the spare wire is for." },
        ],
        clock: 14, silent: "thanks",
        opts: [
          { t: "Thank them both.", say: "Thank you, both of you. It's the best present we'll get, and the loudest.", if: S => !S.flags?.thomasRep61, go: "thanks" },
          { t: "Thank them both.", say: "Thank you, Gerd. And write to him that it rings.", if: S => S.flags?.thomasRep61, go: "thanks" },
          { v: "nachfragen", t: "Ask about the wire.", note: { k: "n62bell", txt: "20.1.62: Mahlow fitted the bell; wire left over; name strip typed on an office machine." }, say: "So what is it for, Gerd? The hall is only four metres long.", go: "why" },
          { v: "melden", t: "Have it checked.", say: "I'll have a man from work look at the wiring. Just for safety. It's the rules.", go: "check" },
        ],
      },
      thanks: {
        lines: [
          { who: "nar", t: "Gerd puts the wire in his toolbag. Thomas gets up, goes out onto the landing and rings, two short and one long, until Katrin opens the door to him.", if: S => !S.flags?.thomasRep61 },
          { who: "nar", t: "Gerd puts the wire in his toolbag. He goes out onto the landing and rings once more, two short and one long.", if: S => S.flags?.thomasRep61 },
          { who: "nar", t: "Katrin is already on her feet to let Thomas in. Then she sits down again.", if: S => S.flags?.thomasRep61 },
        ],
        end: "thanks",
      },
      why: {
        lines: [
          { who: "gerd", t: "One metre stays behind the skirting board, in case you ever move the bell. The rest is for a lamp over Katrin's typewriter." },
          { who: "katrin", t: "I ordered it from him. It was meant for you to find on the third of February." },
          { who: "nar", t: "She folds the strip with your two names on it, and puts it in her apron pocket." },
          { who: "thomas", t: "That's five marks, Gerd. I'd have been glad to lose them.", if: S => !S.flags?.thomasRep61 },
          { who: "nar", t: "Gerd puts five marks on the table. Thomas doesn't touch them, and he leaves before his glass is empty.", if: S => !S.flags?.thomasRep61 },
          { who: "nar", t: "Gerd takes five marks out of his overalls and puts them on the table, in front of the empty chair.", if: S => S.flags?.thomasRep61 },
          { who: "gerd", t: "He wrote that I shouldn't hold it against you.", if: S => S.flags?.thomasRep61 },
        ],
        end: "asked",
      },
      check: {
        lines: [
          { who: "thomas", t: "A man from work, Herr Leutnant, to inspect a wedding present. With my friend kneeling right there.", if: S => !S.flags?.thomasRep61, tone: "cut" },
          { who: "gerd", t: "They had a look at Thomas as well. He got eight months.", if: S => S.flags?.thomasRep61, tone: "cut" },
          { who: "nar", t: "Nobody says anything about the beer. Gerd unscrews the cover again, and lays the four screws in a row on the shelf." },
          { who: "gerd", t: "Now your man won't need a screwdriver. Everything I do gets checked anyway." },
        ],
        end: "checked",
      },
    },
  },

  // ── 1962-aug · za 25 aug., avond · Forty-six ──────────────────────────────────────
  pohl62b: {
    cast: { pohl: { n: "Herr Pohl", fig: "fig_burger", key: 0xd9cfa8 }, herta: { n: "Herta Schulz", fig: "fig_vrouw", key: 0xd8c8b0 }, katrin: { n: "Katrin", fig: "fig_vrouw", key: 0x9ab8d8 } },
    ends: {
      toast: { e: { bu: 2, fam: -1 }, flag: "pohlToast62", bond: { pohl: 1 }, r: "At ten Herta takes the cake plate in and counts the forks. Katrin lifted her glass a second after everyone else, and put it down full." },
      moscow: { e: { bu: -1 }, flag: "pohlMoscow62", r: "Herr Pohl goes on smiling, and the courtyard goes on talking, a little too quickly. Herta does not offer you a second piece of cake." },
      left: { e: { bu: -3, fam: -2 }, flag: "pohlLeft62", r: "You go up to look at flat 3 in the dark. Behind you the courtyard falls silent for a moment, and then it starts singing again, without you." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Saturday evening in the courtyard of Kollwitzstraße 12. It is the birthday of your neighbour Herr Pohl, a railwayman, and the whole house is sitting at two borrowed tables." },
          { who: "pohl", t: "I'm forty-six today, like the number of our tram. Unlike the tram, I have arrived on time." },
          { who: "pohl", t: "The Herr Leutnant carried in four crates, and nobody had asked him to. I have made a note of it.", if: done4("beer62") },
          { who: "herta", t: "There's plum cake, Herr Leutnant. You were in my cellar on Monday, so I know that you work hard. Take a piece." },
          { who: "nar", t: "Gerd has hung a bulb from the first floor on a long cable. Under it stands a bottle of Nordhäuser with a card: ‘From the office. K.’" },
          { who: "katrin", t: "I typed his menu at work, two lines, plum cake and Muckefuck. He asked for a copy." },
          { who: "nar", t: "Eight days ago an eighteen-year-old was shot at the Wall in Zimmerstraße. Everyone here heard it on the radio, and everyone is talking about the plums." },
          { who: "nar", t: "A small girl looks up from her plate. ‘Is that boy still lying there?’ she asks. Her mother cuts her another slice of cake." },
          { who: "nar", t: "Forks stop. Herr Pohl gets up much too quickly, and his chair falls over behind him." },
          { who: "pohl", t: "In thirty-seven, in Moscow, we used to sit like this in the evenings, and then somebody would ask…", tone: "shake" },
          { who: "nar", t: "He looks at the girl. He picks up his chair, and then his glass." },
          { who: "pohl", t: "To the house, then, and to the railway. I wrote down who said that they would come, and you have all come." },
        ],
        clock: 14, silent: "toast",
        opts: [
          { t: "Raise your glass.", say: "To Herr Pohl. Many happy returns.", go: "toast" },
          { v: "nachfragen", t: "Ask about Moscow.", note: { k: "n62moscow", txt: "Pohl, 46 (25.8.62): was in Moscow in 1937. He began a sentence about it and did not finish it." }, say: "What did somebody ask, Herr Pohl? In Moscow?", go: "moscow" },
          { t: "Leave for flat 3.", say: "Forgive me, I've still got work to do. Happy birthday, Herr Pohl.", go: "left" },
        ],
      },
      toast: {
        lines: [
          { who: "nar", t: "Everybody stands up at once, glad to have something to do. The girl drinks her raspberry juice and doesn't ask again." },
          { who: "pohl", t: "Thank you, Nachbar. I kept the chair next to mine free, in case they needed you at work first." },
        ],
        end: "toast",
      },
      moscow: {
        lines: [
          { who: "pohl", t: "There was a whole corridor of us in that hostel, all Germans. In the spring we needed two tables. By the autumn…" },
          { who: "nar", t: "Herta reaches past him and turns the bottle round, so that the card from your office faces the wall." },
          { who: "pohl", t: "Another time, Nachbar. Do have some cake." },
        ],
        end: "moscow",
      },
      left: {
        lines: [
          { who: "pohl", t: "Of course. I'll keep a piece for you, and the chair." },
          { who: "katrin", t: "Go on. I'll tell them that it's your stomach.", tone: "whisper" },
        ],
        end: "left",
      },
    },
  },

  // ===================== X5 Akte II (19 dec) =====================
  // ── 1976-nov · za 13 nov., middag · The timetable (Pohl) ──────────────────────────
  // Zaadje (in elke save hetzelfde): Pohl ruilde zijn nachtdienst van vrijdag 14 september 1962. Hij was dus thuis.
  // De scène gaat over schaamte: hij kan niets doen, zijn handen zijn vol, en Katrin kijkt toe.
  book76: {
    cast: { pohl: { n: "Herr Pohl", fig: "fig_burger", key: 0xd9cfa8 }, katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xf0d8e0 } },
    ends: {
      back: { e: { c: 1 }, flag: "pohlBook76", bond: { pohl: 1 }, r: "He can't shake your hand, because his are black, so he nods to you twice. On Monday there is a jar of his gooseberry jam outside your door." },
      read: { e: { fam: -1, d: 1 }, flag: "pohlRead76", r: "Katrin carries Jens up the last flight and doesn't wait for you at the door. At supper Jens says ‘tram’, and nobody answers him." },
      asked: { e: { fam: -1, c: -1 }, flag: "pohlAsked76", bond: { pohl: -1 }, r: "‘You can ask Lange,’ he says on his way up. ‘He's in Erkner now. He'll remember, because he was paid extra for it.’ After that he leaves his coal until you are at work." },
    },
    start: "stairs",
    nodes: {
      stairs: {
        lines: [
          { who: "nar", t: "Saturday afternoon. Your neighbour Herr Pohl is two steps above you on the stairs, with a full coal bucket in each hand and his cap pushed back." },
          { who: "pohl", t: "You've done four of my buckets, Nachbar. I wanted to carry these two myself.", if: done4("coal76") },
          { who: "nar", t: "Something small and black falls out of his coat pocket and lands by your shoe, open. It is one of his old shift books, the one for 1962." },
          { who: "pohl", t: "Leave it, Nachbar, please. I'll get it in a moment, when I've put these down." },
          { who: "nar", t: "But the stairs are too narrow for that. He stands there with his arms full, and you already have the book in your hand." },
          { who: "nar", t: "Below you the street door bangs. Katrin comes up behind you with your son Jens, who is one year old, on her hip." },
          { who: "katrin", t: "Jens has two words now. One of them is ‘tram’. I wonder who taught him that." },
          { who: "nar", t: "Herr Pohl goes red with pleasure. Then he sees that you have looked down at the page." },
          { who: "nar", t: "It has fallen open at September 1962. Every shift is written in pencil, N for night and F for early.", if: S => !S.flags?.pohlLeft62 },
          { who: "nar", t: "It has fallen open at September 1962. Opposite, under August, it says in ink: ‘Birthday. Chair kept for Nachbar.’", if: S => S.flags?.pohlLeft62 },
        ],
        clock: 10, silent: "silent",
        opts: [
          { t: "Close it.", say: "Here you are, Herr Pohl. I'll put it back in your pocket.", go: "back" },
          { v: "notieren", t: "Read the open page.", go: "read" },
        ],
      },
      back: {
        lines: [
          { who: "nar", t: "You close the book and slide it into his coat pocket. He holds quite still while you do it, like a man at the tailor's." },
          { who: "pohl", t: "There's nothing in it, you know. It's only that nobody else has ever had it in his hand." },
        ],
        end: "back",
      },
      read: {
        lines: [
          { who: "nar", t: "Friday the fourteenth of September: an N, crossed out. Beside it, in the same pencil: ‘getauscht, Lange’. Swapped with Lange.",
            note: { k: "n62pohlswap", txt: "Pohl's shift book: Fri 14.9.62, night shift crossed out, ‘getauscht, Lange’. He was not at work that night." } },
          { who: "nar", t: "In the margin there is more, in smaller letters. ‘Spoke to nobody,’ it says, two days running. Under that: ‘Frau Katrin asked about my cough.’" },
          { who: "pohl", t: "It's only trains, Nachbar. The rest isn't meant for reading." },
          { who: "katrin", t: "Give it back to him. He can't even put his hands up.", tone: "whisper" },
        ],
        clock: 9, silent: "readEnd",
        opts: [
          { t: "Give it back.", go: "readEnd" },
          { v: "nachfragen", t: "Ask about the fourteenth.", say: "You swapped your night shift on the fourteenth of September, Herr Pohl. Why that night?", go: "ask" },
        ],
      },
      ask: {
        lines: [
          { who: "nar", t: "One of the buckets tips against the banister. A piece of coal rolls down the stairs, past Katrin's shoes." },
          { who: "pohl", t: "Kollege Lange wanted the overtime, and I had a cold. I was in bed by ten." },
          { who: "pohl", t: "You could have asked me for the book, Nachbar. I would have lent it to you." },
        ],
        end: "asked",
      },
      readEnd: { lines: [{ who: "nar", t: "You put the book back into his coat pocket. Herr Pohl looks at the wall until you have finished." }], end: "read" },
      silent: { lines: [{ who: "nar", t: "In the end Herr Pohl hands one bucket down to Katrin. He wipes his fingers on his coat before he takes the book from you, quite gently." }], end: "back" },
    },
  },

  // ── 1977-aug · wo 17 aug., avond · What Kessler keeps (Kessler) ───────────────────
  // Kessler laat zien dat hij bewaart: een rij bruine enveloppen in de kluis, één per officier, ook een met zijn eigen naam.
  keep77: {
    cast: { ...K, lue: { n: "Oberleutnant Lüdke", fig: "fig_burger", key: 0xe0c49a } },
    ends: {
      asked: { e: { d: 1 }, flag: "kesEnvAsked77", bond: { kessler: -1 }, r: "Kessler puts your envelope back third from the end and locks the safe. ‘Nobody upstairs knows that yours exists,’ he says at the door, and he means it kindly." },
      lue: { e: { c: 2, g: -1 }, flag: "kesEnvLue77", bond: { kessler: -1 }, r: "Lüdke takes the envelope home and doesn't dare to open it. Kessler moves the others closer together, and for weeks he doesn't ask you to stay behind." },
      quiet: { e: { g: 1, c: -1 }, flag: "kesEnvQuiet77", bond: { kessler: 1 }, r: "Lüdke goes to his Party meeting, and you don't tell him what you have seen. Kessler gives you the key of the safe to hold while he puts on his coat." },
    },
    start: "safe",
    nodes: {
      safe: {
        lines: [
          { who: "nar", t: "Seven in the evening, Kessler's office. His safe is open, and on his desk lies a row of brown envelopes, each with an officer's name in pencil." },
          { who: "kessler", t: "You've had a look while I was on the telephone. I left the door open so that you could.", if: found("kcab77", "report") },
          { who: "kessler", t: "One of these is the wrong way round now. Let us say that it was the cleaner.", if: S => !!S.tunnel?.traces?.kcab77 },
          { who: "kessler", t: "Sooner or later somebody upstairs asks me about one of my people. I like to have read the answer before they do." },
          { who: "nar", t: "Lüdke's envelope is on top, and it is thin. Yours is third from the end, and it is as thick as a hand." },
          { who: "kessler", t: "You asked me once who was baking on the other side. She isn't in any of these. I wanted you to see that.", if: S => S.flags?.kesAsked61 },
          { who: "kessler", t: "You once wrote down a sentence of mine, in Friedrichstraße. I've never asked you where that page went.", if: S => S.flags?.kesNoted61 },
          { who: "kessler", t: "You once signed for forty minutes in Friedrichstraße. That page of the logbook is in your envelope. It's safer here than in the motor pool.", if: S => S.flags?.kesQuiet61 },
          { who: "nar", t: "Behind yours lies one with Kessler's own name on it. He lines it up with the edge of the desk." },
          { who: "kessler", t: "In that one I've put everything that I could think of. I lie awake over what I couldn't think of.", tone: "whisper" },
          { who: "lue", t: "Comrade Major, it's about my service pass, before the Party meets. Oh. I can come back.", tone: "cut" },
          { who: "nar", t: "Oberleutnant Lüdke stands in the doorway with his cap in his hands. He has seen the envelopes, and he has seen his own name." },
        ],
        clock: 13, silent: "silent",
        opts: [
          { v: "nachfragen", t: "Ask what's in yours.", say: "What is in mine, comrade Major?", go: "ask" },
          { t: "Give Lüdke his.", say: "Give Lüdke his envelope, comrade Major. He has enough to carry this month.", go: "lue" },
          { v: "schweigen", t: "Help him tidy up.", go: "quiet" },
        ],
      },
      ask: {
        lines: [
          { who: "kessler", t: "What other people have said about you, and what you forgot to tell me yourself. There are also a few receipts with your name on them, which you have never seen." },
          { who: "kessler", t: "As long as it's lying here, nobody upstairs will feel the need to start one of their own." },
          { who: "nar", t: "Lüdke is still in the doorway. He looks at your envelope, and then at how thin his is, and he puts his cap back on." },
          { who: "kessler", t: "Wait outside, Lüdke, please. This will not take long." },
        ],
        end: "asked",
      },
      lue: {
        lines: [
          { who: "kessler", t: "If he takes it home, I can't answer for him any more. Do you both understand that?" },
          { who: "nar", t: "Lüdke hesitates before he puts out his hand. Kessler gives him the envelope without looking at you." },
          { who: "kessler", t: "Don't open it on the tram, Lüdke." },
        ],
        end: "lue",
      },
      quiet: {
        lines: [
          { who: "nar", t: "You pick up the envelopes by their edges and put them back into the safe, one after the other. Lüdke says that it wasn't important, and closes the door." },
          { who: "kessler", t: "Not that one, please. I'll put mine back myself." },
        ],
        end: "quiet",
      },
      silent: { lines: [{ who: "nar", t: "Kessler looks from Lüdke to you. Then he holds out the first envelope, and you take it." }], go: "quiet" },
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
      told: { e: { c: 2, d: 1 }, flag: "gisTold88", bond: { kessler: 1 }, r: "The line stays in, word for word. Gisela kisses her brother on both cheeks in front of a stranger who is watching them. Kessler looks for her coat, and it takes him a long time." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Saturday evening, the restaurant in Friedrichstraße station. Kessler is sitting with his sister, who has to be back in West Berlin by two in the morning." },
          { who: "kessler", t: "This is a colleague of mine. He happened to be passing." },
          { who: "gisela", t: "They always happen to be passing. We've met, Horst. On a bench, with a box. He wasn't allowed to speak to me.", if: S => S.flags?.kesslerParcel },
          { who: "gisela", t: "How do you do. My brother has never mentioned you, so he must think a lot of you.", if: S => !S.flags?.kesslerParcel && !S.flags?.kesslerReported76 },
          { who: "gisela", t: "How do you do. They turned me back at this station once, for a whole year. Nobody ever told me why.", if: S => S.flags?.kesslerReported76 },
          { who: "gisela", t: "You were sitting over there for ten minutes, listening to people say goodbye. I used to do that too. It doesn't help.", if: heard("hall88") },
          { who: "nar", t: "She goes to fetch the coffee. Kessler turns the menu over, and turns it back again." },
          { who: "kessler", t: "Have you eaten? The goulash is off, and so is the fish. I only wanted to ask." },
          { who: "nar", t: "Then he pushes a sheet of paper across the table, under the menu. It is a carbon copy from the border crossing." },
          { who: "nar", t: "‘27 December. Line seven: 19.40. Visitor wept at counter 4. A man in a hat waited until the train had left.’" },
          { who: "kessler", t: "It goes into the monthly report, and you sign the monthly report. The man in the hat was me, and I can explain that. I can't have her crying in your report." },
          { who: "kessler", t: "I am asking you for one word. She doesn't know that somebody wrote it down." },
        ],
        clock: 14, silent: "silent",
        opts: [
          { t: "Leave the line out.", say: "There were six lines on that sheet, comrade Major. I'll type it again tonight.", end: "struck" },
          { v: "luegen", t: "Write she had a cold.", say: "She had a cold. Half of Berlin had a cold at Christmas.", end: "cold" },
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
      silent: { lines: [{ who: "nar", t: "Gisela comes back with the coffee. Kessler folds the menu shut over the sheet and makes room for the cups." }], end: "kept" },
    },
  },

  // ── 1989-sep · za 16 sept., middag · The gap in the row (Pohl) ─────────────────────
  // In elke save hetzelfde: het dienstboek van 1962 is uitgeleend aan „R. F.“. Geen bevestiging, de doos met doorslagen (door89) blijft ongenoemd.
  row89: {
    cast: { pohl: { n: "Herr Pohl", fig: "fig_burger", key: 0xd9cfa8 }, katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xf0d8e0 } },
    ends: {
      fetch: { e: { c: 1, fu: 2 }, flag: "pohlFetch89", bond: { pohl: 1 }, r: "He ties up the other books again, with a space left for the one that is missing. The string is too short, and Katrin fetches him some of hers." },
      asked: { e: { d: 1 }, flag: "pohlAskF89", r: "Herr Pohl eats two plates of soup at your table and hardly speaks. That night you hear him through the wall, moving the books from one shelf to another." },
      told:  { e: { c: 1 }, bond: { pohl: 1 }, r: "Herr Pohl eats two plates of soup at your table. When he leaves, he tells Katrin the colleague's first name, and nothing else about him." },
      paper: { e: { c: -2 }, flag: "pohlPaper89", bond: { pohl: -1 }, r: "On Monday the collection point weighs thirty-five years of nights and early shifts, and pays by the kilo. He buys a tram ticket with it, and comes home on foot." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Saturday, the stairwell of number 12. Hungary opened its border five days ago. The family on the second floor went to Lake Balaton in August, and their letterbox is full." },
          { who: "pohl", t: "The 46 was exactly on time this morning. There was hardly anybody left to get on it." },
          { who: "pohl", t: "You've carried in all four parcels, Nachbar. I did tell you to stop at two.", if: done4("paper89") },
          { who: "nar", t: "Herr Pohl has put his shift books out on the stairs, from 1946 to 1981. In the middle of the row there is a gap as wide as a thumb." },
          { who: "katrin", t: "Sixty-one, sixty-three. Where is sixty-two, Herr Pohl?" },
          { who: "pohl", t: "I lent it out. A young man came in August and asked for it. He was very polite, and he gave me a receipt." },
          { who: "nar", t: "The receipt is typed. ‘Received on loan: 1 shift book, 1962.’ It is signed ‘R. F.’" },
          { who: "pohl", t: "I had it off the shelf before he'd finished asking. When he had gone, I noticed that I was pleased with myself." },
          { who: "nar", t: "He sits down on the stairs, next to his books, and takes his cap off." },
          { who: "pohl", t: "In 1937 they asked me where a colleague had been on a Tuesday. I knew exactly. I was very proud of that.", tone: "whisper" },
          { who: "nar", t: "Katrin stands there with 1946 in her hands. She puts it back in its place, very carefully." },
          { who: "pohl", t: "The others can go for waste paper. Then nobody can ask me again where anybody was." },
        ],
        clock: 14, silent: "silent",
        opts: [
          { t: "Offer to get it back.", say: "I know the young man, Herr Pohl. I'll get your book back for you.", go: "fetch" },
          { v: "nachfragen", t: "Ask about the colleague.", say: "What happened to him? To your colleague?", go: "colleague" },
          { v: "nachfragen", t: "Ask what Fuchs wanted.", say: "What else did the young man ask you?", go: "ask" },
          { t: "Take the books away.", say: "Give them to me. I'll take them to the collection point on Monday.", end: "paper" },
        ],
      },
      fetch: {
        lines: [
          { who: "pohl", t: "There's no hurry. I'm only seventy-three." },
          { who: "nar", t: "But he has taken a pencil out of his jacket, and he writes today's date on the back of the receipt." },
        ],
        end: "fetch",
      },
      colleague: {
        lines: [
          { who: "pohl", t: "His bed was empty on the Thursday. I told myself that they had moved him to another line." },
          { who: "nar", t: "You sit down on the step below him. There is just enough room, between 1953 and 1954." },
          { who: "katrin", t: "Come upstairs, both of you. There's soup, and Herr Pohl hasn't eaten since this morning." },
        ],
        end: "told",
      },
      ask: {
        lines: [
          { who: "pohl", t: "He wanted to know who in this house was awake that night. By then I had thought about it. I told him to ask somebody else." },
          { who: "pohl", t: "He said that I was the fourth person to tell him that. He thanked me for it.",
            note: { k: "n89fuchsfour", txt: "Sept. 1989: Fuchs borrowed Pohl's shift book for 1962 and asked who was awake that night. Pohl was ‘the fourth person’ to send him on to somebody else." } },
        ],
        go: "soup",
      },
      soup: {
        lines: [{ who: "katrin", t: "Come upstairs, both of you. There's soup, and Herr Pohl hasn't eaten since this morning." }],
        end: "asked",
      },
      silent: { lines: [{ who: "nar", t: "Herr Pohl looks up at you, and then at his shoes. Katrin picks up 1946 and 1947 again, and starts carrying them down." }], end: "paper" },
    },
  },

  // ── 1989-sep · vr 29 sept., avond · Chapter five (Fuchs) ───────────────────────────
  // Het slotmoment tussen Fuchs en jou, vóór de shredder. Hij heeft vier namen en geen antwoord: voor elke save gelijk.
  five89: {
    cast: { fuchs: { n: "Fuchs", fig: "fig_burger", key: 0xf4f4f0 } },
    ends: {
      finish: { e: { c: 2, d: 5, fu: -5 }, flag: "fiveFinish89", r: "Fuchs winds a new sheet into the machine and looks at it for a while. When you leave the building at ten, his light is still on, and you can't hear any typing." },
      took: { e: { c: -3, d: -6, fu: -10 }, flag: "fiveTook89", r: "You read all thirty-one pages on a bench in the park, under a lamp. They are fair. In the margin of page nine he has written in pencil: ‘Ask him?’" },
      left: { e: { c: 2, fu: 5 }, flag: "fiveLeft89", r: "Fuchs puts the pages into his drawer and locks it. ‘Then we'll both have to wait and see,’ he says." },
      asked: { e: { c: 1, fu: -8 }, flag: "fiveAsked89", r: "He switches off the lamp, and you walk down the stairs together. At the bottom he holds the street door open for you, as he did in 1977." },
      book: { e: { c: 2, fu: 3 }, flag: "bookBack89", bond: { pohl: 1 }, r: "On Saturday the book of 1962 is back in its gap. Herr Pohl opens it at September, takes out a paper clip and gives it to you. ‘This belongs to your office,’ he says." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Friday, half past eight in the evening. Only two lamps are on in the building, yours and Fuchs's. His door is open, and he has put out a second chair." },
          { who: "fuchs", t: "Do have a biscuit. I bought them on Tuesday, in case Berlin sent somebody." },
          { who: "nar", t: "The biscuits lie in a circle on the plate, and none of them is missing." },
          { who: "fuchs", t: "I've rung Berlin three times this week to tell them about this. Nobody rang back. That has never happened to me before." },
          { who: "fuchs", t: "You've been at my desk already, haven't you? I left the pages out. How far did you get?", if: S => (S.tunnel?.f_fdesk89 || []).length > 0 },
          { who: "fuchs", t: "This is a new chapter five. It's about who else was awake on the night of the tunnel, in 1962." },
          { who: "fuchs", t: "I have four names, and you've had all four of them at your table. I can't get it down to one.",
            nr9: { p: "fuchs", k: "fivefour", t: "1989. Chapter five: four names, and Fuchs could not get it down to one." } },
          { who: "fuchs", t: "I went to a good deal of trouble over you, and you noticed nearly all of it. You might have said something.", if: S => Object.keys(S.fx?.did || {}).filter(k => ["frage", "klasse", "zeiten", "leser", "mass"].includes(k)).length >= 3 },
          { who: "nar", t: "He turns the pile round, so that the first page faces you, and moves the lamp a little to your side." },
        ],
        clock: 15, silent: "silent",
        opts: [
          { t: "Read the first page.", go: "readit" },
          { t: "Tell him to finish it.", say: "Then finish it, Fuchs. Somebody ought to know.", go: "finish" },
          { v: "nachfragen", t: "Ask about copies.", say: "How many copies are there?", go: "price" },
          { t: "Ask what comes afterwards.", say: "What will you do when nobody needs chapters any more?", go: "after" },
          { t: "Ask for Pohl's book.", say: "That shift book belongs to my neighbour, Herr Pohl. He would like it back.", if: S => !!S.flags?.pohlFetch89, go: "book" },
        ],
      },
      readit: {
        lines: [
          { who: "nar", t: "It begins with a curtain that was drawn at twenty past eleven. There isn't an adjective on the whole page." },
          { who: "nar", t: "Fuchs has a biscuit in his hand and doesn't eat it. He is watching how far down the page you are." },
          { who: "fuchs", t: "You may be quite honest. I've never had a reader who was there." },
        ],
        clock: 13, silent: "silent",
        opts: [
          { t: "Tell him it's good.", say: "It's good, Fuchs. It's how it was.", go: "finish" },
          { v: "nachfragen", t: "Ask about copies.", say: "How many copies are there?", go: "price" },
        ],
      },
      finish: {
        lines: [
          { who: "fuchs", t: "Then I'll finish it. And you would read it? To the end, I mean." },
          { who: "nar", t: "Before you can answer, he has wrapped two biscuits in a blank form and put them into your hand." },
        ],
        end: "finish",
      },
      price: {
        lines: [
          { who: "fuchs", t: "One, and no carbon. Apart from me, you would be the only person who has ever read it." },
          { who: "fuchs", t: "You can have it for one sentence: ‘Oberleutnant Fuchs carried out his duties correctly.’ With your signature, and without a date." },
        ],
        clock: 11, silent: "no",
        opts: [
          { t: "Sign the sentence.", say: "Give me the pen.", end: "took" },
          { t: "Leave the pages.", say: "No. Keep your chapter.", end: "left" },
        ],
      },
      no: { lines: [{ who: "nar", t: "The pen lies between you and the plate. After a while Fuchs picks it up and screws the cap back on." }], end: "left" },
      after: {
        lines: [
          { who: "fuchs", t: "Nobody has asked me that. I've noticed that I keep sharpening pencils." },
          { who: "fuchs", t: "People will always want to know whom they can rely on. I could work that out for them, I suppose." },
          { who: "fuchs", t: "And you? What will you do with your evenings? I know them rather well, and there isn't much in them." },
        ],
        end: "asked",
      },
      book: {
        lines: [
          { who: "fuchs", t: "Of course. I only needed one page. There's an N, and somebody has crossed it out. Did you know about that?" },
          { who: "nar", t: "He wraps the book in brown paper, ties a very neat knot, and asks you to sign for it. Then he offers you the plate again." },
        ],
        end: "book",
      },
      silent: {
        lines: [
          { who: "nar", t: "You leave the pages where they are. Fuchs waits, and then he moves the plate a little closer to you." },
          { who: "fuchs", t: "They're only from the Konsum. I should have asked what you like." },
        ],
        end: "left",
      },
    },
  },
};
