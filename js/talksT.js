// ===================== Verhaal 3.0 · de jaren ertussen als scène (22 dec) =====================
// Eén kort gesprek per tijdsprong, tussen „End of Akte“ en de titelkaart (turn.js interlude). De end-sleutel is de vlag uit
// YEARS_BETWEEN: gevolgen en Dienstbuchregel komen daarvandaan. {X} = één regel over de dode, {N} = het kind.
const dead = k => S => S.tunnel?.dead === k;
const none = S => !S.tunnel?.dead;
export const TALKST = {
  // 1962 → 1976 · november 1975, de keuken
  gap62: {
    cast: { katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xf0d8e0 } },
    ends: { yrsStudy: {}, yrsFamily: {}, yrsNotebook: {} },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "November 1975. Your son Jens is five days old. He is asleep in the bottom drawer of the dresser, because the cot is still on order." },
          { who: "katrin", t: "Thomas came to see him this morning. He held him as if somebody had asked him to check the weight." },
          { who: "katrin", t: "He stayed for ten minutes. He asked how you were, and I said that you were at work." },
          { who: "nar", t: "On the way home you walked past number nine. The windows on the ground floor have been bricked up for so long that there is moss on them." },
          { who: "nar", t: "You thought of three matches.", if: dead("Achim Lenz") },
          { who: "nar", t: "You thought of a canary.", if: dead("Horst Wendt") },
          { who: "nar", t: "The 46 went by. You let it go, and walked.", if: dead("Ilse Brenner") },
          { who: "nar", t: "Somebody behind you was whistling. You turned round, and it was only a boy with a bicycle.", if: dead("Bernd Kalinke") },
          { who: "katrin", t: "One day he'll ask us what we did all these years. I'd like to have an answer ready. What did you do?" },
        ],
        opts: [
          { t: "‘I went to evening classes.’", say: "I went to evening classes. Four years of them, in Potsdam.", go: "study" },
          { t: "‘I came home at six.’", say: "I asked for a quiet desk, and I came home at six.", go: "home" },
          { t: "Show her the notebooks.", say: "Come down to the cellar with me. There's something behind the boiler.", go: "books" },
        ],
      },
      study: { lines: [{ who: "katrin", t: "Yes. I heard you learning the criminal code through the wall. You always got stuck at the same paragraph." }, { who: "nar", t: "She doesn't say which one. She bends down and pulls the drawer a little further out, so that Jens gets more air." }], end: "yrsStudy" },
      home: { lines: [{ who: "katrin", t: "You did. I used to put the potatoes on when I heard the front door. I've never told you how much I liked that." }, { who: "nar", t: "Jens moves in his drawer. Both of you stop talking until he is still again." }], end: "yrsFamily" },
      books: { lines: [{ who: "nar", t: "There are three school exercise books, wrapped in oilcloth. She holds them for a while without opening them." }, { who: "katrin", t: "I dust behind that boiler every spring. I always put them back the right way round." }], end: "yrsNotebook" },
    },
  },
  // 1977 → 1983 · september 1982, Jens' eerste schooldag
  gap77: {
    cast: { thomas: { n: "Thomas", fig: "fig_burger", key: 0xffc98a }, jens: { n: "Jens", fig: "fig_burger", kid: true, key: 0xc8e6c9 }, katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xf0d8e0 } },
    ends: { yrsKessler: {}, yrsThomas: {}, yrsAway: {} },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "September 1982, Jens's first day at school. He is holding a paper cone full of sweets that is almost as tall as he is." },
          { who: "thomas", t: "There's a slide rule in it, right at the bottom. He'll find it when he's finished with the things that matter." },
          { who: "nar", t: "Thomas has come in his good jacket. It is the one from your wedding, and Katrin has moved the buttons.", if: S => !S.flags?.thomasRep61 },
          { who: "nar", t: "Thomas has come in a good jacket. He stands so that he can see both doors of the hall.", if: S => !!S.flags?.thomasRep61 },
          { who: "katrin", t: "Stand together, all three of you. No, closer. It's only a photograph." },
          { who: "jens", t: "Ronny's father drives a crane. The teacher wants to know what you do, Vati. What do you do?" },
          { who: "nar", t: "Katrin has the camera in front of her face. Thomas is looking at the paper cone." },
        ],
        opts: [
          { t: "‘I help Major Kessler.’", say: "I help Major Kessler. I write his letters and carry his bag.", go: "kess" },
          { t: "‘I look after people.’", say: "I look after people. Your uncle, for example.", go: "thom" },
          { t: "‘Less than I used to.’", say: "Not very much, to be honest. Less than I used to.", go: "away" },
        ],
      },
      kess: { lines: [{ who: "jens", t: "Is that all?" }, { who: "nar", t: "The shutter clicks. In the photograph you are looking at Jens, and he is looking at Ronny's father's hands." }], end: "yrsKessler" },
      thom: { lines: [{ who: "thomas", t: "Twice, I think. Or was it three times?" }, { who: "nar", t: "He says it to the paper cone, quite quietly. Then he puts his hand on your shoulder for the photograph, and leaves it there after the click." }], end: "yrsThomas" },
      away: { lines: [{ who: "jens", t: "Then I'll say that you work at an office." }, { who: "katrin", t: "Say that. There are a great many of them." }], end: "yrsAway" },
    },
  },
  // 1989 → 1992 · zondag 1 juli 1990, het trappenhuis
  gap89: {
    cast: { katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xf0d8e0 }, pohl: { n: "Herr Pohl", fig: "fig_burger", key: 0xd9cfa8 }, jens: { n: "Jens", fig: "fig_burger", key: 0xbfe8c0 } },
    ends: { line: { e: { c: 2 } }, blank: { e: { fam: -1 } }, office: { e: { c: -1 } } },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Sunday, 1 July 1990. Since this morning the money in this country has been West German money. The whole house is on the stairs, on the way to the savings bank." },
          { who: "pohl", t: "There were three hundred and eleven people in front of the bank at eight o'clock. I wrote it down, and then I didn't know where to send it." },
          { who: "katrin", t: "You've left a form on the kitchen table. It's from the job centre. You've filled in everything except for one line." },
          { who: "nar", t: "The line says ‘Previous employer’. It has been empty since February, when they let all of you go." },
          { who: "jens", t: "They've got all the files, Vati. It was on television. One day people will be able to read them." },
          { who: "nar", t: "Jens is fourteen. He says it while he is tying his shoelace, and he takes a long time over it." },
        ],
        opts: [
          { t: "‘I'll fill it in.’", say: "Give me the pen. I'll fill it in now.", go: "line" },
          { t: "‘Let's go to the bank.’", say: "Later. Let's go, or we'll be standing there all day.", go: "blank" },
          { t: "‘Write: civil service.’", say: "Write ‘civil service’. It isn't even wrong.", go: "office" },
        ],
      },
      line: { lines: [{ who: "nar", t: "You write it against the wall of the staircase, in full, and the pen goes through the paper at the last word." }, { who: "katrin", t: "It's legible. Come on, all of you, before Herr Pohl counts us." }], end: "line" },
      blank: { lines: [{ who: "nar", t: "Jens has finished with his shoelace. He goes down ahead of you, two stairs at a time, and holds the front door open for Herr Pohl." }], end: "blank" },
      office: { lines: [{ who: "katrin", t: "I've typed that for thirty years. I know what it isn't." }, { who: "nar", t: "But she puts the pen into her handbag, and the form next to it." }], end: "office" },
    },
  },
};
