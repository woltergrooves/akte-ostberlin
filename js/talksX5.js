// ===================== Spoor B · X5 · langere hoofdlijn, Akte I (19 dec) =====================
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
          { who: "nar", t: "Saturday, eight in the morning. Kessler picks you up in the office Wartburg and drives into Mitte without telling you where." },
          { who: "kessler", t: "Berlin wants to know what the tanks are doing. I want to know it myself, which is a different thing entirely." },
          { who: "nar", t: "At the corner of Friedrichstraße a Volkspolizist stops the car. He reads both your service passes slowly, and copies the numbers onto a clipboard." },
          { who: "vopo", t: "You can stand at the barrier, comrades. Not past it. And please don't wave at the Americans. Somebody did that yesterday." },
          { who: "nar", t: "Two hundred metres away the tanks stand nose to nose, Soviet and American, with their engines running. The street between them is completely empty." },
          { who: "kessler", t: "Somebody I knew lived twenty minutes from here, by tram, on that side. Lived. I don't know if they still do." },
          { who: "nar", t: "He says it to the tanks, not to you. The Volkspolizist is close enough to hear it, and he is not looking at the tanks." },
        ],
        clock: 13, silent: "silent",
        opts: [
          { v: "nachfragen", t: "Ask him who he means.", say: "Who lived over there, comrade Hauptmann? A friend of yours?", end: "asked" },
          { v: "notieren", t: "Write it down in your notebook.", note: { k: "n61kessler", txt: "28.10.61, Friedrichstraße. Kessler: somebody he knew lived ‘twenty minutes from here, on that side’." }, say: "You take out your notebook and write the time, the place and the sentence.", end: "noted" },
          { v: "schweigen", t: "Say nothing and watch the tanks.", say: "You say nothing. The engines run for another ten minutes, and then the first tank reverses.", end: "quiet" },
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
      thanks: { e: { fam: 2 }, flag: "gerdBell62", bond: { gerd: 1, thomas: 1 }, r: "The bell rings two short and one long, and everybody claps, including Gerd, who pretends that he isn't pleased. Thomas opens the last two bottles." },
      asked: { e: {}, flag: "bellAsked62", bond: { gerd: -1 }, r: "Gerd answers the question without looking up from the screwdriver. Thomas says nothing for the rest of the evening, and he leaves first, with his beer half finished." },
      checked: { e: { g: 1, c: -2 }, flag: "bellChecked62", bond: { gerd: -2, thomas: -2 }, r: "On Tuesday two men from Abteilung 26 spend forty minutes in your hall and find a doorbell. Thomas does not ring it for a long time afterwards." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Saturday evening, two weeks before the wedding. Gerd is on his knees in your hall with a transformer and a roll of wire, and Thomas is at the kitchen table with the beer." },
          { who: "thomas", t: "It's from both of us. A proper electric bell, so that people stop hammering on the door like the police." },
          { who: "gerd", t: "Eight volts from the transformer. The wire goes behind the skirting board, all the way round, so you won't see any of it." },
          { who: "nar", t: "The wire on the roll is long. It is much longer than the hall, and Gerd has not cut any of it off yet." },
          { who: "katrin", t: "Then I'll put a name on it. I typed a strip for the bell at work today, on the office machine. Nobody saw me do it." },
          { who: "nar", t: "Gerd presses the button: two short, one long. Through the wall you hear Herr Pohl's chair creak, then his voice. ‘Very good, Herr Leutnant.’" },
          { who: "thomas", t: "Even the neighbours approve. That's a first for this building, I'd say. Gerd, have a beer, you've earned it." },
        ],
        clock: 13, silent: "thanks",
        opts: [
          { t: "Thank them both.", say: "Thank you, both of you. It's the best present we'll get, and the loudest.", end: "thanks" },
          { v: "nachfragen", t: "Ask Gerd why the wire is so long.", say: "Why so much wire, Gerd? The hall is only four metres long.", go: "why" },
          { v: "melden", t: "Say someone from work will look at it.", say: "I'll have a man from work check the wiring. Just for safety, you understand. It's the rules.", go: "check" },
        ],
      },
      why: {
        lines: [
          { who: "gerd", t: "An electrician always leaves a metre over. If you ever want to move the bell, you'll have enough. That's all it is." },
          { who: "nar", t: "Thomas puts down his bottle and looks at you, not at Gerd. Katrin looks at the strip of paper in her hand." },
        ],
        end: "asked",
      },
      check: {
        lines: [
          { who: "thomas", t: "From work. You'll have a man from work check a doorbell that my friend put in as a wedding present. In front of him." },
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
      toast: { e: { bu: 2 }, flag: "pohlToast62", bond: { pohl: 1 }, r: "The whole courtyard drinks to Herr Pohl, and Herr Pohl drinks to the courtyard. At ten Herta takes the cake plate in, and she counts the forks." },
      moscow: { e: { bu: -1 }, flag: "pohlMoscow62", r: "Pohl says ‘another time’ and goes on smiling, and the courtyard goes on talking a little too quickly. Herta does not offer you a second piece of cake." },
      left: { e: { bu: -3, fam: -2 }, flag: "pohlLeft62", r: "You leave before the cake and go up to look at flat 3 in the dark. Behind you the courtyard falls silent for a moment, and then it starts singing again, without you." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Saturday evening in the courtyard of Kollwitzstraße 12. Herr Pohl is forty-six today, and the whole building is sitting at two borrowed tables under the washing line." },
          { who: "nar", t: "Eight days ago a boy called Peter Fechter bled to death at the Wall on Zimmerstraße. Nobody at the tables has said his name yet, and nobody will." },
          { who: "herta", t: "There's plum cake, Herr Leutnant. You've earned a piece. You were in my cellar on Monday, so the whole house knows you work hard." },
          { who: "nar", t: "Gerd has hung a bulb on a cable from the first-floor window, so the tables have light. A bottle of Nordhäuser stands among the cake plates, with a card: ‘From the office. K.’" },
          { who: "katrin", t: "I typed the menu for him at work. Two lines, plum cake and coffee. He has asked me for a copy to keep." },
          { who: "pohl", t: "I'll say only one thing. In Moscow in thirty-seven I learned two things: to keep quiet, and to keep a timetable. Both have served me well." },
          { who: "pohl", t: "So: to the house, to the railway, and to everyone at this table. I know where every one of you was today." },
        ],
        clock: 14, silent: "toast",
        opts: [
          { t: "Raise your glass to him.", say: "To Herr Pohl, who knows where we all were. Many happy returns.", end: "toast" },
          { v: "nachfragen", t: "Ask about Moscow.", note: { k: "n62moscow", txt: "Pohl, 46 (25.8.62): Moscow 1937, ‘to keep quiet and keep a timetable’. Would not say more." }, say: "What were you doing in Moscow in thirty-seven, Herr Pohl? It was a hard year to be there.", end: "moscow" },
          { t: "Leave early to look at flat 3.", say: "Forgive me, I've still got work. Happy birthday, Herr Pohl.", end: "left" },
        ],
      },
    },
  },
};
