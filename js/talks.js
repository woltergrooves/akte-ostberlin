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
          { who: "nar", t: "Midnight. Three knocks, then one. Only Thomas knocks like that." },
          { who: "thomas", t: "Don't put the light on.", tone: "whisper" },
          { who: "thomas", t: "I've got ten minutes. Gerd is waiting under the lamp.", note: { k: "n61gerd", txt: "Thomas, September 1961: ‘Gerd is waiting under the lamp.’ Midnight, outside No. 12." } },
          { who: "nar", t: "A rucksack. Through the canvas you can see the corners of his books." },
        ],
        clock: 10, silent: "quiet",
        opts: [
          { v: "nachfragen", t: "Where are you going?", say: "Where are you going, Thomas?", go: "where" },
          { t: "You packed your books.", say: "You've packed your books. All of them.", bond: { thomas: 1 }, go: "books" },
          { v: "drohen", t: "One call and they pick you up.", say: "One phone call and they pick you up at the corner.", e: { c: -3 }, bond: { thomas: -2 }, go: "threat" },
        ],
      },
      quiet: {
        lines: [
          { who: "thomas", t: "Still the quiet one. Fine. I'll talk.", tone: "calm" },
        ], go: "where",
      },
      books: {
        lines: [
          { who: "thomas", t: "Statics. Hydraulics. Soil mechanics." },
          { who: "thomas", t: "They'll never give me my diploma over there. So I take the books." },
        ], go: "where",
      },
      threat: {
        lines: [
          { who: "thomas", t: "…" },
          { who: "thomas", t: "Then make it. I'll wait.", tone: "cut" },
          { who: "nar", t: "He doesn't move. Neither do you." },
        ], go: "where",
      },
      where: {
        lines: [
          { who: "thomas", t: "The Humboldthafen. The canal, under the railway bridge. There are still gaps.", note: { k: "n61route", txt: "Thomas, September 1961: the Humboldthafen, under the railway bridge. ‘Tonight, maybe tomorrow.’" } },
          { who: "thomas", t: "Last month they shot a man there. In the water. A tailor.", tone: "whisper" },
          { who: "thomas", t: "So now they think nobody will try it there. That's the gap." },
          { who: "thomas", t: "Tonight, maybe tomorrow. Then never." },
          { who: "thomas", t: "Come with me. Or at least don't stop me.", tone: "shake" },
        ],
        clock: 12, silent: "silent",
        opts: [
          { t: "‘Mother can't lose us both.’", say: "Mother can't lose us both, Thomas.", bond: { thomas: 1 }, go: "mother" },
          { v: "luegen", t: "There'll be Christmas passes.", say: "They're talking about Christmas passes. Visits both ways. I've seen papers.", e: { c: -2 }, bond: { thomas: -1 }, flag: "lied61", go: "lie" },
          { t: "‘Go. I was asleep.’", say: "Go. I was asleep. I'm still asleep.", go: "go" },
        ],
      },
      silent: {
        lines: [
          { who: "thomas", t: "That's an answer too." },
        ], go: "go",
      },
      lie: {
        lines: [
          { who: "thomas", t: "You've seen papers." },
          { who: "thomas", t: "You've always seen papers. That's the trouble with you." },
        ],
        clock: 10, silent: "silent",
        opts: [
          { t: "‘Mother can't lose us both.’", say: "Then stay for her. Mother can't lose us both.", go: "mother" },
          { t: "‘Go, then.’", say: "Go, then.", go: "go" },
        ],
      },
      mother: {
        lines: [
          { who: "thomas", t: "…" },
          { who: "thomas", t: "She'd ask you where I was. You'd have to lie to her too." },
          { who: "thomas", t: "All right. Not tonight.", tone: "whisper" },
        ], end: "stay",
      },
      go: {
        lines: [
          { who: "thomas", t: "If anyone asks, you were asleep." },
          { who: "thomas", t: "You were always good at that.", tone: "whisper" },
          { who: "nar", t: "The door. His steps on the stairs, then the yard. The telephone in the hall." },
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
          { who: "nar", t: "Under the lamp: a work jacket, a cigarette smoked down to the fingers." },
          { who: "gerd", t: "Gerd. Gerd Mahlow.", note: { k: "n61mahlow", txt: "Gerd Mahlow, electrician, about 23. Under the lamp outside No. 12, the night Thomas came." } },
          { who: "gerd", t: "Thomas said you'd either come with us or call someone." },
          { who: "gerd", t: "I had a mark on ‘come’." },
        ],
        clock: 9, silent: "quiet",
        opts: [
          { v: "nachfragen", t: "A mark on what?", say: "A mark on what?", go: "bet" },
          { t: "Take a cigarette", end: "take" },
          { t: "‘I don't smoke.’", say: "I don't smoke.", end: "no" },
        ],
      },
      quiet: {
        lines: [
          { who: "gerd", t: "Nobody in your family says anything, do they." },
        ], go: "pack",
      },
      bet: {
        lines: [
          { who: "gerd", t: "A bet. One West mark. Thomas said you'd ring someone." },
          { who: "gerd", t: "I said: he's your brother.", tone: "whisper" },
          { who: "nar", t: "He holds out the packet. His hands smell of solder.", note: { k: "n61solder", txt: "Gerd Mahlow's hands smell of solder. He bets in West marks." } },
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
