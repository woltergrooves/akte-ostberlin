// ===================== D1 · GESPREKKEN (scriptformaat, zie talk.js) =====================
import { botched, done4, filled, found, heard } from "./acties.js";   // V4: uitkomst van de handeling vóór dit gesprek
// Elk gesprek eindigt op de sleutel van een keuze in het kaartje (events.js / quest.js); die keuze draagt de gevolgen.
// Regels ≤ ±90 tekens. Toon: calm | shake | whisper | cut. Historicus-pass: zie BRONNEN.md (D1).

export const TALKS = {
  // Akte I · september 1961 · story-kaartje thomas61 (keuzes: stay · rep · tried)
  midnight61: {
    cast: {
      thomas: { n: "Thomas", fig: "fig_burger", key: 0xffc98a },
      pohl: { n: "Herr Pohl", fig: "fig_burger", key: 0xd9cfa8 },
    },
    start: "door",
    nodes: {
      door: {
        lines: [
          { who: "nar", t: "It is midnight. There are three knocks on your door, then one more. Only your brother Thomas knocks like that." },
          { who: "thomas", t: "Don't put the light on. Nobody should see that you're awake.", tone: "whisper" },
          { who: "thomas", t: "I can stay ten minutes. My friend Gerd is waiting for me outside, under the street lamp.", note: { k: "n61gerd", txt: "Thomas, September 1961: ‘Gerd is waiting under the lamp.’ Midnight, outside No. 12." } },
          { who: "nar", t: "He is carrying a rucksack. Through the canvas you can see the corners of his books." },
          { who: "thomas", t: "Your neighbour on the ground floor opened his door when I came in. He looked at my rucksack for a long time, and he didn't say a word." },
        ],
        clock: 10, silent: "quiet",
        opts: [
          { v: "nachfragen", t: "Where are you going?", say: "Where are you going at this hour, Thomas?", go: "where" },
          { t: "You packed your books.", say: "You've packed your books. You've packed all of them.", bond: { thomas: 1 }, go: "books" },
          { v: "drohen", t: "Threaten to phone.", say: "If I make one phone call, they'll pick you up at the corner.", e: { c: -3 }, bond: { thomas: -2 }, go: "threat" },
        ],
      },
      quiet: {
        lines: [
          { who: "nar", t: "You take his coat, and it is wet through. Thomas lets go of it, but he keeps the rucksack on.", tone: "calm" },
        ], go: "where",
      },
      books: {
        lines: [
          { who: "thomas", t: "Statics, hydraulics and soil mechanics. It's everything I need to finish my degree." },
          { who: "thomas", t: "They'll never send my diploma over to the West. So I'm taking the books, and they weigh eleven kilos." },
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
          { who: "nar", t: "You look at the clock over the stove. Thomas pulls the straps of the rucksack tight, first the left one and then the right." },
        ], go: "go",
      },
      lie: {
        lines: [
          { who: "thomas", t: "You've seen papers about it. Of course you have." },
          { who: "thomas", t: "There's always a paper somewhere that tells you to wait, and you've believed every one of them." },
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
          { who: "nar", t: "He sits down on your kitchen chair with the rucksack still on his back, and he can't lean against anything." },
          { who: "thomas", t: "But when Mother asks me one day why I'm still here, I'll tell her that you kept me." },
        ], end: "stay",
      },
      go: {
        lines: [
          { who: "thomas", t: "If anybody asks you about tonight, say that you were asleep." },
          { who: "thomas", t: "You were always good at being asleep when something happened.", tone: "whisper" },
          { who: "nar", t: "The door closes behind him. You hear him on the stairs, and then the stair light clicks on. Somebody downstairs has pressed the switch." },
          { who: "nar", t: "A door opens on the ground floor. It is Herr Pohl, your neighbour, in his slippers and his railwayman's jacket." },
          { who: "pohl", t: "That is a heavy rucksack for midnight, young man. The 46 was late again, and I like to know who is in the house after ten.",
            note: { k: "n61pohlstairs", txt: "Sept 1961, midnight: Pohl opened his door when Thomas went down with the rucksack. ‘I like to know who is in the house after ten.’" } },
          { who: "pohl", t: "Genosse, up there! Is this gentleman a visitor of yours? I only ask because I keep a note of who comes and goes.", tone: "calm" },
          { who: "nar", t: "On the stairs Thomas has stopped. He doesn't turn round, but he is waiting for your answer. The stair light goes off after three minutes." },
        ],
        clock: 12, silent: "pohlSilent",
        opts: [
          { t: "‘He's my brother.’", say: "He's my brother, Herr Pohl. He was just going home.", e: { d: -2 }, bond: { thomas: -1 }, flag: "pohlSaw61",
            nr9: { p: "you", k: "pohl61", t: "1961. You told Pohl on the stairs that the man with the rucksack was your brother." }, go: "named" },
          { v: "luegen", t: "‘I've never seen him.’", say: "I've never seen him before, Herr Pohl. He must have the wrong house.", e: { c: 1, d: 3 }, bond: { thomas: 1 }, flag: "pohlLie61", go: "denied" },
          { v: "melden", t: "Pick up the receiver.", go: "phone" },
        ],
      },
      named: {
        lines: [
          { who: "pohl", t: "Your brother, of course. I'll note it in my book: ‘brother, going home, 00.07’. A note should always be precise." },
          { who: "nar", t: "Thomas goes down the rest of the stairs without hurrying. At the front door he says, loudly enough for you to hear: ‘Thank you, little brother.’", tone: "cut" },
          { who: "nar", t: "Now Pohl knows that your brother left the house at midnight with all his books. You go back to bed, but you don't sleep." },
        ], end: "tried",
      },
      denied: {
        lines: [
          { who: "pohl", t: "The wrong house. That happens more than people think, especially at night. I'll note ‘visitor, unknown’ in my book." },
          { who: "nar", t: "Pohl looks up the stairwell at you for a long moment. He has seen your brother on these stairs before, and you both know it." },
          { who: "nar", t: "Thomas goes out of the front door. You go back to bed, and you lie awake listening for shots from the canal." },
        ], end: "tried",
      },
      phone: {
        lines: [
          { who: "nar", t: "You go back into the hall. The telephone is on the little table, and Pohl can hear every number that you dial." },
          { who: "pohl", t: "Goodnight, Genosse. I won't disturb you any longer. You obviously have work to do.", tone: "calm" },
          { who: "nar", t: "Down in the street your brother is walking away towards the canal, and you begin to dial." },
        ], end: "rep",
      },
      pohlSilent: {
        lines: [
          { who: "nar", t: "You say nothing. The stair light goes out, and for a moment the whole house is dark." },
          { who: "pohl", t: "No answer, Genosse. Then I'll note ‘visitor, unknown’ in my book. I don't like to leave a line empty." },
          { who: "nar", t: "You hear the front door close. Then you go back to bed, and you don't sleep." },
        ], end: "tried",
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
          { who: "gerd", t: "You've found his sums, haven't you? He did them for two people, and it wasn't me he meant. I can't swim.", if: found("rucksack61", "letters") },
          { who: "gerd", t: "If you've found a West mark up there, leave it where it is. That's the stake.", if: S => found("rucksack61", "books")(S) && !found("rucksack61", "letters")(S) },
          { who: "gerd", t: "I had a mark on you coming with us." },
        ],
        clock: 9, silent: "quiet",
        opts: [
          { v: "nachfragen", t: "A bet on what?", say: "What do you mean, you bet on me coming with you?", go: "bet" },
          { t: "Take a cigarette", end: "take" },
          { t: "‘I don't smoke.’", say: "I don't smoke.", end: "no" },
        ],
      },
      quiet: {
        lines: [
          { who: "nar", t: "He looks up at your window, where the light is still on. Then he moves a little, so that you can stand under the lamp as well." },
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
