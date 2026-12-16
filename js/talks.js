// ===================== D1 · GESPREKKEN (scriptformaat, zie talk.js) =====================
// Elk gesprek eindigt op de sleutel van een keuze in het kaartje (events.js / quest.js); die keuze draagt de gevolgen.
// Regels ≤ ±90 tekens. Toon: calm | shake | whisper | cut. Historicus-pass: zie BRONNEN.md (D1).

export const TALKS = {
  // Akte I · september 1961 · story-kaartje thomas61 (keuzes: stay · rep · tried)
  midnight61: {
    cast: { thomas: { n: "Thomas", fig: "fig_burger", key: 0xffc98a } },
    start: "door",
    nodes: {
      door: {
        lines: [
          { who: "nar", t: "It is midnight. There are three knocks on your door, then one more. Only your brother Thomas knocks like that." },
          { who: "thomas", t: "Don't put the light on. Nobody should see that you're awake.", tone: "whisper" },
          { who: "thomas", t: "I can stay ten minutes. My friend Gerd is waiting for me outside, under the street lamp.", note: { k: "n61gerd", txt: "Thomas, September 1961: ‘Gerd is waiting under the lamp.’ Midnight, outside No. 12." } },
          { who: "nar", t: "He is carrying a rucksack. Through the canvas you can see the corners of his books." },
        ],
        clock: 10, silent: "quiet",
        opts: [
          { v: "nachfragen", t: "Where are you going?", say: "Where are you going at this hour, Thomas?", go: "where" },
          { t: "You packed your books.", say: "You've packed your books. You've packed all of them.", bond: { thomas: 1 }, go: "books" },
          { v: "drohen", t: "One call and they pick you up.", say: "If I make one phone call, they'll pick you up at the corner.", e: { c: -3 }, bond: { thomas: -2 }, go: "threat" },
        ],
      },
      quiet: {
        lines: [
          { who: "thomas", t: "You never did say much. All right, then I'll do the talking.", tone: "calm" },
        ], go: "where",
      },
      books: {
        lines: [
          { who: "thomas", t: "Statics, hydraulics and soil mechanics. It's everything I need to finish my degree." },
          { who: "thomas", t: "They'll never send my diploma over to the West. So I'm taking the books with me instead." },
        ], go: "where",
      },
      threat: {
        lines: [
          { who: "thomas", t: "You would really do that?" },
          { who: "thomas", t: "Then pick up the telephone. I'll stand here and wait while you dial.", tone: "cut" },
          { who: "nar", t: "He doesn't move towards the door, and you don't move towards the telephone." },
        ], go: "where",
      },
      where: {
        lines: [
          { who: "thomas", t: "To the West. I'm going to swim across the Humboldthafen, under the railway bridge. There are still gaps there.", note: { k: "n61route", txt: "Thomas, September 1961: the Humboldthafen, under the railway bridge. ‘Tonight, maybe tomorrow.’" } },
          { who: "thomas", t: "They shot a man in that water last month. He was a tailor, and he was only trying to swim across.", tone: "whisper" },
          { who: "thomas", t: "So now they think nobody will dare to try it there again. That's why it might work." },
          { who: "thomas", t: "It has to be tonight or tomorrow. After that they'll have closed it for good." },
          { who: "thomas", t: "Come with me. And if you won't come, then at least don't stop me.", tone: "shake" },
        ],
        clock: 12, silent: "silent",
        opts: [
          { t: "‘Mother can't lose us both.’", say: "Mother can't lose both of us, Thomas.", bond: { thomas: 1 }, go: "mother" },
          { v: "luegen", t: "There'll be Christmas passes.", say: "They're talking about passes at Christmas, with visits both ways. I've seen the papers.", e: { c: -2 }, bond: { thomas: -1 }, flag: "lied61", go: "lie" },
          { t: "‘Go. I was asleep.’", say: "Go, then. I was asleep, and I never heard you knock.", go: "go" },
        ],
      },
      silent: {
        lines: [
          { who: "thomas", t: "You're not saying anything. I suppose that's an answer too." },
        ], go: "go",
      },
      lie: {
        lines: [
          { who: "thomas", t: "You've seen papers about it. Of course you have." },
          { who: "thomas", t: "You've always seen some paper or other that tells you to wait. That's the trouble with you." },
        ],
        clock: 10, silent: "silent",
        opts: [
          { t: "‘Mother can't lose us both.’", say: "Then stay for her sake. Mother can't lose both of us.", go: "mother" },
          { t: "‘Go, then.’", say: "Go, then. I won't stop you.", go: "go" },
        ],
      },
      mother: {
        lines: [
          { who: "thomas", t: "That isn't fair, bringing Mother into it." },
          { who: "thomas", t: "But she would ask you where I was, and then you'd have to lie to her as well." },
          { who: "thomas", t: "All right, you win. I won't go tonight.", tone: "whisper" },
        ], end: "stay",
      },
      go: {
        lines: [
          { who: "thomas", t: "If anybody asks you about tonight, say that you were asleep." },
          { who: "thomas", t: "You were always good at being asleep when something happened.", tone: "whisper" },
          { who: "nar", t: "The door closes behind him. You hear him go down the stairs and across the yard. The telephone is right there in the hall." },
        ],
        opts: [
          { t: "Go back to bed.", end: "tried" },
          { v: "melden", t: "Pick up the receiver.", end: "rep" },
        ],
      },
    },
  },

  // Akte I · september 1961 · Vorgang t2, stap 2 (kaartje t2gerd, keuzes: take · no). {X} = wat Gerd na die nacht doet.
  lamp61: {
    cast: { gerd: { n: "Gerd", fig: "fig_arbeider", key: 0xffe0a0 } },
    start: "lamp",
    nodes: {
      lamp: {
        lines: [
          { who: "nar", t: "A man in a work jacket is standing under the lamp. He has smoked his cigarette right down to his fingers." },
          { who: "gerd", t: "I'm Gerd Mahlow. I'm a friend of your brother's.", note: { k: "n61mahlow", txt: "Gerd Mahlow, electrician, about 23. Under the lamp outside No. 12, the night Thomas came." } },
          { who: "gerd", t: "Thomas said you would do one of two things. You'd come with us, or you'd ring your office." },
          { who: "gerd", t: "I put a mark on you coming with us." },
        ],
        clock: 9, silent: "quiet",
        opts: [
          { v: "nachfragen", t: "A mark on what?", say: "What do you mean, you put a mark on it?", go: "bet" },
          { t: "Take a cigarette", end: "take" },
          { t: "‘I don't smoke.’", say: "I don't smoke.", end: "no" },
        ],
      },
      quiet: {
        lines: [
          { who: "gerd", t: "Nobody in your family ever gives a straight answer, do they?" },
        ], go: "pack",
      },
      bet: {
        lines: [
          { who: "gerd", t: "We had a bet on you, for one West mark. Thomas said you'd ring your office." },
          { who: "gerd", t: "I said you wouldn't, because he's your brother.", tone: "whisper" },
          { who: "nar", t: "He holds out his packet of cigarettes to you. His hands smell of solder.", note: { k: "n61solder", txt: "Gerd Mahlow's hands smell of solder. He bets in West marks." } },
        ], go: "pack",
      },
      pack: {
        lines: [],
        opts: [
          { t: "Take a cigarette", end: "take" },
          { t: "‘I don't smoke.’", say: "I don't smoke.", end: "no" },
        ],
      },
    },
  },
};
