// ===================== Spoor C · W5 · dienstreizen naar West-Berlijn als gesprekken =====================
// Twee reizen, elk een briefing bij Kessler (kantoor) en een nabespreking. De reis zelf: westreise.js (3D, Breitscheidplatz).
// w76 (juli 1976): als Reichsbahner, met HA XIX, een envelop ophalen op Bahnhof Zoo (de Reichsbahn reed tot januari 1984 ook
// de S-Bahn en de stations in West-Berlijn). w87 (september 1987): als „Kulturfunktionär“ met een kerkkoor uit de wijk naar een
// concert in de Gedächtniskirche. Formaat als talksS3: e, flag en r in `ends`. S.west = { trip, risk, did, stay, ... } (westreise.js).
const W = S => S.west || {};
const did = k => S => !!(W(S).did || {})[k];

export const TALKSW = {
  // ── briefing 1976 · kantoor ──────────────────────────────────────────────
  west76in: {
    cast: { kes: { n: "Major Kessler", fig: "fig_stasi", key: 0xc8d4e0 }, zan: { n: "Unterleutnant Zander", fig: "fig_stasi", key: 0xb8c8a0 } },
    ends: {
      go: { e: { g: 2 }, flag: "west76", r: "Zander leaves a Reichsbahn uniform on your chair, folded like a flag. The cap is half a size too big. Tomorrow at seven, Friedrichstraße." },
      no: { e: { g: -3, c: 2 }, r: "Kessler writes something on the corner of the order and sends Zander out. ‘Then someone else will go,’ he says. ‘Someone who wanted to.’" },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "There is a young man in a Reichsbahn uniform in Kessler's office. He stands up when you come in, and he stays standing." },
          { who: "kes", t: "This is Unterleutnant Zander from Hauptabteilung Nineteen, the people who look after the railway. He needs a second pair of hands for one day." },
          { who: "zan", t: "The Reichsbahn runs the S-Bahn on the other side as well, Genosse, and the station at Zoo. Our people work there in our uniform." },
          { who: "zan", t: "A colleague at Zoo has an envelope for us. It is too thick for the post and too dull for a courier from Normannenstraße." },
          { who: "kes", t: "You get a passport with a visa for one day. You go over at Friedrichstraße in the morning, in uniform, and you are back before the last train." },
          { who: "kes", t: "You will see shop windows. Look at them as long as you like. Just remember that Zander writes a report as well." },
        ],
        clock: 16, silent: "wait",
        opts: [
          { t: "Take the uniform.", say: "I'll go. What do I need to know about railways?", go: "rail" },
          { t: "Ask why you.", say: "Why me? Nobody in Prenzlauer Berg has ever worked on a railway.", go: "why" },
          { t: "Decline.", say: "I would rather not, Genosse Major. My place is here.", end: "no" },
        ],
      },
      why: {
        lines: [
          { who: "kes", t: "Because you have a wife here, and a son who can't walk yet. I need somebody who will be on the last train." },
          { who: "zan", t: "And because you look like a railwayman, if you don't mind my saying so. A little bit tired, and a little bit cross." },
        ],
        opts: [
          { t: "Take the uniform.", say: "Fine. I'll be tired and cross in uniform.", go: "rail" },
          { t: "Decline.", say: "Then leave my son out of it, Genosse Major, and leave me out as well.", end: "no" },
        ],
      },
      rail: {
        lines: [
          { who: "zan", t: "Very little. If anybody asks, you are from the Reichsbahndirektion and you are counting tickets. Nobody ever asks a man who counts tickets." },
          { who: "kes", t: "You will have twenty Deutschmarks from the cash box, against a receipt. Bring back the receipt, and if possible some of the marks." },
        ],
        opts: [{ t: "Sign for the money.", say: "I'll sign. Twenty marks, and a receipt for every one of them.", end: "go" }],
      },
      wait: {
        lines: [{ who: "kes", t: "It is one day, Genosse. Most people in this building would give a year for it, and they would not come back with the receipt." }],
        opts: [
          { t: "Take the uniform.", say: "I'll go.", go: "rail" },
          { t: "Decline.", say: "Send someone else.", end: "no" },
        ],
      },
    },
  },
  // ── nabespreking 1976 ───────────────────────────────────────────────────
  west76out: {
    cast: { kes: { n: "Major Kessler", fig: "fig_stasi", key: 0xc8d4e0 }, zan: { n: "Unterleutnant Zander", fig: "fig_stasi", key: 0xb8c8a0 } },
    ends: {
      clean: { e: { g: 4, xp: 6 }, r: "Kessler puts the envelope in his safe without opening it. Zander's report is half a page long and says that you counted tickets very convincingly." },
      noted: { e: { g: 1, d: 3, xp: 4 }, r: "Zander's report is two pages long. Kessler reads the second page twice, then puts both pages in your file, where you will never see them." },
      open: { e: { g: -2, d: 6, c: 2, xp: 4 }, r: "Kessler holds the envelope against the lamp and finds your thumbprint in the glue. ‘I haven't seen that,’ he says. ‘The people who open it upstairs will.’" },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "That evening Kessler is still in his office. Zander has already typed his report, and the envelope from Zoo lies on top of it." },
          { who: "kes", if: S => W(S).risk >= 3, t: "Unterleutnant Zander writes that you spent a long time in front of the shop windows, and that you bought a few things." },
          { who: "kes", if: S => W(S).risk < 3, t: "Unterleutnant Zander writes that you did your job, and that you looked at the shop windows for no longer than anybody else." },
          { who: "kes", if: did("fruit"), t: "He also writes that you bought bananas, and he has put down how many. He must have counted them through the bag." },
          { who: "kes", if: did("phone"), t: "And he writes that you made a telephone call from a call box on the Breitscheidplatz. He did not hear what you said, and it bothers him." },
          { who: "kes", if: S => W(S).opened, t: "And the glue on this envelope has been warm at least once since yesterday morning." },
          { who: "kes", if: S => W(S).did && W(S).did.xberg, t: "He also writes that you took the U-Bahn to Kreuzberg for an hour, without a reason that he could see." },
          { who: "kes", t: "We used to change trains at Zoo, when I was a boy. There was a man there who sold hot chestnuts. He gave my sister…" },
          { who: "nar", t: "He doesn't finish the sentence. He lays the envelope straight on the desk, and then he lays the report straight on top of it." },
          { who: "kes", t: "Well. Tell me in your own words. How was it?" },
        ],
        clock: 15, silent: "quiet",
        opts: [
          { if: S => !W(S).opened && W(S).risk < 3, t: "Loud and expensive.", say: "Loud and expensive, Genosse Major. Everybody was in a hurry to buy something they will throw away.", end: "clean" },
          { if: S => !W(S).opened && W(S).risk >= 3, t: "Admit the bananas.", say: "I bought a few things for my family. I have the receipts, all of them, with the change.", end: "noted" },
          { if: S => W(S).opened, t: "Say nothing about the glue.", say: "It was hot in the train, Genosse Major. Everything was sticky.", end: "open" },
        ],
      },
      quiet: {
        lines: [
          { who: "nar", t: "Kessler turns Zander's last page over, to see if there is anything on the back." },
          { who: "kes", t: "He has put a time next to everything you looked at. I'd like to have at least one sentence from you to put beside it." },
        ],
        opts: [
          { if: S => !W(S).opened, t: "Hand back the change.", say: "Here are the receipts, and the change. Eleven marks and forty pfennigs.", end: "noted" },
          { if: S => W(S).opened, t: "Hand back the change.", say: "Here is the change, Genosse Major.", end: "open" },
        ],
      },
    },
  },

  // ── briefing 1987 · kantoor ──────────────────────────────────────────────
  west87in: {
    cast: { kes: { n: "Major Kessler", fig: "fig_stasi", key: 0xc8d4e0 }, bot: { n: "Herr Böttcher", fig: "fig_burger", key: 0xd8c8a0 } },
    ends: {
      go: { e: { g: 2 }, flag: "west87", r: "Böttcher shakes your hand for too long and gives you a programme with your name on it. Under ‘Kulturfunktionär’ somebody has typed your name in capitals." },
      no: { e: { g: -4, c: 2 }, r: "Kessler crosses your name off the list with a ruler. ‘Then Fuchs will go,’ he says. ‘He has always wanted to hear a choir.’" },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "A man with a conductor's hair and a briefcase full of sheet music sits in front of Kessler's desk. He holds a list of twenty-two names." },
          { who: "kes", t: "This is Herr Böttcher, who leads the Gethsemane parish choir. A parish in Charlottenburg has invited them to sing in the city's seven hundred and fiftieth year." },
          { who: "bot", t: "It is one concert, in the Kaiser-Wilhelm-Gedächtniskirche, on a Saturday. Bach in the afternoon and back the same night, Herr Major." },
          { who: "kes", t: "Twenty-two singers have been approved. Every one of them has family here. I checked that myself. You go with them as the man from the Rat des Stadtbezirks." },
          { who: "kes", t: "Herr Böttcher counts the singers on the way out and on the way back. You count Herr Böttcher." },
        ],
        clock: 16, silent: "wait",
        opts: [
          { t: "Accept.", say: "I'll go. I haven't heard Bach in a church for twenty years.", go: "list" },
          { t: "Ask about the list.", say: "Is there anybody on that list you are worried about?", go: "list" },
          { t: "Decline.", say: "I would rather not, Genosse Major. Send someone who likes music.", end: "no" },
        ],
      },
      list: {
        lines: [
          { who: "bot", t: "Frau Lindner, the second soprano. Her daughter went over in 1984 and lives in Spandau now. Frau Lindner says she has no plans." },
          { who: "nar", t: "He says it quickly, with his eyes on the sheet music. He has marked her name with a small pencil cross." },
          { who: "bot", t: "I'm fond of her, please don't misunderstand me. But if one of them stays over there, the other twenty-one will never be allowed out again." },
          { who: "kes", t: "Thank you, Herr Böttcher, that is very helpful. You will have twenty Deutschmarks against a receipt, and a ticket for the concert, which you will not need." },
        ],
        opts: [{ t: "Sign for the money.", say: "I'll sign, and I'll keep an eye on the second sopranos.", end: "go" }],
      },
      wait: {
        lines: [{ who: "kes", t: "One Saturday, Genosse. Twenty-two people want to go so badly that they are learning Bach for it." }],
        opts: [
          { t: "Accept.", say: "I'll go.", go: "list" },
          { t: "Decline.", say: "Send someone else.", end: "no" },
        ],
      },
    },
  },
  // ── nabespreking 1987 ───────────────────────────────────────────────────
  west87out: {
    cast: { kes: { n: "Major Kessler", fig: "fig_stasi", key: 0xc8d4e0 }, bot: { n: "Herr Böttcher", fig: "fig_burger", key: 0xd8c8a0 } },
    ends: {
      all: { e: { g: 4, xp: 6 }, r: "Twenty-two out, twenty-two back. Kessler signs the travel report and sends it upstairs with a note: suitable for further travel. Herr Böttcher's telephone call is stapled to the back." },
      stayed: { e: { g: -6, d: 8, c: 3, xp: 4 }, flag: "lindnerStayed", r: "Twenty-two out, twenty-one back. Frau Lindner's flat is sealed the next week, and her husband loses his place in the allotment committee. Your name is on the travel report, at the bottom." },
      stopped: { e: { g: 3, c: -8, d: 2, xp: 6 }, flag: "lindnerStopped", r: "Twenty-two out, twenty-two back. Frau Lindner sings in the choir again in October. She never once looks at the back row, where you sit." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          { who: "nar", t: "Kessler waits for you in his office that night, which he never does. Herr Böttcher has telephoned from Friedrichstraße, and Kessler has written it down." },
          { who: "kes", if: S => W(S).lindner === "let", t: "Twenty-one singers came back on Saturday night. The second soprano missed the train, and her husband says she had a headache." },
          { who: "kes", if: S => W(S).lindner === "stop", t: "Böttcher says that Frau Lindner felt unwell after the concert, and that you looked after her very kindly, all the way to Friedrichstraße." },
          { who: "kes", if: S => !W(S).lindner, t: "Böttcher counted twenty-two singers out and twenty-two back. He counted twice. Then he rang me up, although nobody had asked him to." },
          { who: "kes", if: S => W(S).did && W(S).did.xberg, t: "He also says you were gone for an hour before the rehearsal. Kreuzberg, he thinks. The Wall looks different from that side, I am told." },
          { who: "kes", if: did("phone"), t: "He also says that you spent ten minutes in a telephone box on the Breitscheidplatz. Who did you call, Genosse?" },
          { who: "kes", if: did("fruit"), t: "And that you bought bananas. The man from the Rat des Stadtbezirks, with a carrier bag, in front of the Europa-Center." },
        ],
        clock: 15, silent: "quiet",
        opts: [
          { if: S => !W(S).lindner, t: "Twenty-two of twenty-two.", say: "Twenty-two out, twenty-two back, and Bach in between. That is all there is to report.", end: "all" },
          { if: S => W(S).lindner === "let", t: "She had a headache.", say: "She had a headache, Genosse Major. I could hardly put her on the train in that state.", end: "stayed" },
          { if: S => W(S).lindner === "stop", t: "She felt unwell.", say: "She felt unwell after the concert, so I stayed with her until the train.", end: "stopped" },
        ],
      },
      quiet: {
        lines: [
          { who: "nar", t: "Kessler unscrews his pen and holds it over the last line of the travel report." },
          { who: "kes", t: "I have to write a number here, Genosse. Then I can go home, and so can you. How many came back?" },
        ],
        opts: [
          { if: S => !W(S).lindner, t: "Twenty-two of twenty-two.", say: "Twenty-two of twenty-two.", end: "all" },
          { if: S => W(S).lindner === "let", t: "Twenty-one.", say: "Twenty-one, Genosse Major.", end: "stayed" },
          { if: S => W(S).lindner === "stop", t: "Twenty-two.", say: "Twenty-two.", end: "stopped" },
        ],
      },
    },
  },
};
