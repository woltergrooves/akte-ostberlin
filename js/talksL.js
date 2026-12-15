// ===================== W1c: LOSSE EINDJES · gesprekken =====================
// Een gewoonte die niet klopt (loose.js). Formaat als talks.js. In de tekst: {A} {F} = naam/voornaam van de eerste bewoner,
// {He} {he} {him} {his} = voornaamwoorden; {B} {G} {He2} {he2} {him2} = de tweede. Gevolgen staan in `ends`.
// Feiten en bronnen: BRONNEN.md, W1c.
const two = { a: { n: "{A}", fig: S => S.looseFig.a, key: 0xf0d8a8 }, b: { n: "{B}", fig: S => S.looseFig.b, key: 0xc8e0d0 } };
const one = { a: two.a };

export const TALKSL = {
  // ── The light on the third floor · 1961 · jouw eigen huis ─────────────────────────
  lamp61: {
    cast: one,
    ends: {
      rep: { e: { g: 3, c: -5, bu: -3, xp: 3 }, r: "By noon there is a paper seal on the door. Two men carry the furniture down, and the cactus with it. It goes into the inventory as ‘plant, 1 (one)’." },
      leave: { e: { c: 3, d: 2, xp: 3 }, r: "You pull the door to behind you. From the street you look up. A light on the third floor, the curtain half drawn. Anybody would think they were in." },
      help: { e: { c: 5, d: 4, bu: 2, xp: 3 }, r: "{F} thinks about it. ‘Thursdays,’ {he} says. ‘They could go to the pictures on Thursdays.’" },
    },
    start: "in",
    nodes: {
      in: { lines: [
        { who: "nar", t: "Your own stairs, third floor. The door is not locked. A lamp. A table laid for nobody." },
        { who: "a", t: "I'm only watering the plants." },
        { who: "nar", t: "There is one plant. It is a cactus." },
      ], clock: 12, silent: "quiet", opts: [
        { v: "nachfragen", t: "Ask who lives here.", say: "Whose plants?", go: "who" },
        { t: "Look at the coats.", go: "coats" },
      ] },
      quiet: { lines: [
        { who: "nar", t: "You look at the cactus. {F} looks at the cactus." },
        { who: "a", t: "It doesn't need much." },
      ], go: "who" },
      who: { lines: [
        { who: "a", t: "The Lehnerts. They're visiting an aunt. In Wedding." },
        { who: "you", t: "Since when?" },
        { who: "a", t: "The eighth of August." },
      ], go: "lamp" },
      coats: { lines: [
        { who: "nar", t: "Two winter coats on the hook by the door." },
        { who: "a", t: "It was warm when they went." },
        { who: "a", t: "To an aunt. In Wedding. On the eighth of August." },
      ], go: "lamp" },
      lamp: { lines: [
        { who: "a", t: "On at six, off at ten. Ten past, on Saturdays." },
        { who: "a", t: "As long as there's a light, they're only out.", tone: "whisper" },
      ], opts: [
        { v: "melden", t: "Report the flat.", say: "This flat is empty. I have to say so.", end: "rep" },
        { v: "schweigen", t: "Leave the lamp on.", end: "leave" },
        { t: "Correct the hours.", say: "Nobody is in every night of the week.", end: "help" },
      ] },
    },
  },

  // ── Four letters · 1962 · Kollwitzplatz, de middagpauze ───────────────────────────
  cross62: {
    cast: two,
    ends: {
      rep: { e: { g: 3, c: -3, bu: -1, xp: 3 }, r: "Dead letter box, Kollwitzplatz, wall. Kessler is delighted. For six weeks two men photograph a crossword. The solution goes up to Berlin, and comes back with a mistake marked in red." },
      wall: { e: { c: 2, bu: 3, xp: 3 }, r: "Nobody says anything for a while. Then {G} takes a rubber out of a coat pocket, rubs out the hare, and writes in the wall. It fits." },
      leave: { e: { c: 1, bu: 1, xp: 3 }, r: "You get up and leave them the paper. Behind you somebody says ‘Good afternoon’. Somebody says it back." },
    },
    start: "in",
    nodes: {
      in: { lines: [
        { who: "nar", t: "Half past twelve. One at each end of the wall. Between them, a folded newspaper." },
        { who: "nar", t: "You sit down in the middle. On the newspaper." },
        { who: "a", t: "You're sitting on the—" },
        { who: "b", t: "Somebody left that there." },
      ], opts: [
        { t: "Open the paper.", go: "open" },
        { v: "nachfragen", t: "Ask how they met.", say: "You two know each other?", go: "know" },
      ] },
      know: { lines: [
        { who: "a", t: "No." },
        { who: "b", t: "No." },
        { who: "nar", t: "It comes out in one voice." },
      ], go: "open" },
      open: { lines: [
        { who: "nar", t: "The Wochenpost. The crossword. Two handwritings: one goes across, the other goes down." },
        { who: "b", t: "It's sold out by noon. You have to know the woman at the kiosk." },
        { who: "a", t: "I had one copy. {He2} had a pencil." },
        { who: "nar", t: "They have been coming since May. Until today, the paper did the talking." },
        { who: "a", t: "Four down. ‘It has ears.’ Four letters." },
        { who: "b", t: "I put ‘hare’." },
      ], opts: [
        { v: "melden", t: "Call it a dead drop.", end: "rep" },
        { t: "Say: ‘Wall.’", say: "Wall.", end: "wall" },
        { t: "Get up off the paper.", end: "leave" },
      ] },
    },
  },

  // ── Radishes · 1976 · de kelder van de Zionskirche ────────────────────────────────
  choir76: {
    cast: one,
    ends: {
      rep: { e: { g: 3, c: -4, ki: -3, xp: 3 }, r: "The Party branch discusses it for two hours. {A} is given a choice and takes the reprimand. The {v} are one voice short now. It was, says the cantor, the one that was in tune." },
      hold: { e: { g: 1, c: -3, xp: 5 }, r: "You mention radishes. {He} understands at once; that is the trouble with intelligent comrades. {He} owes you something now. You will both remember it whenever anybody hums." },
      stay: { e: { c: 4, ki: 4, d: 3, xp: 3 }, r: "Somebody passes you a score and a cough sweet. You don't sing. You turn the page at the right moment, twice. Nobody writes down that you were there, as far as you know." },
    },
    start: "in",
    nodes: {
      in: { lines: [
        { who: "nar", t: "The church cellar. Thirty chairs, one stove, and Bach." },
        { who: "nar", t: "Back row, among the {v}: {A}. The Party badge is in {his} glasses case." },
        { who: "a", t: "This isn't what it looks like." },
      ], clock: 12, silent: "quiet", opts: [
        { v: "nachfragen", t: "Ask what it looks like.", say: "What does it look like?", go: "look" },
        { t: "Ask how long.", say: "How long has this been going on?", go: "long" },
      ] },
      quiet: { lines: [
        { who: "nar", t: "The cantor takes you for a tenor and is visibly moved." },
        { who: "a", t: "He's been short of tenors since the Wall.", tone: "whisper" },
      ], go: "long" },
      look: { lines: [{ who: "a", t: "Church." }], go: "long" },
      long: { lines: [
        { who: "a", t: "Six years. My branch thinks I have an allotment." },
        { who: "a", t: "They ask about it. So I bring them radishes. I buy them." },
        { who: "you", t: "Do you believe in it?" },
        { who: "a", t: "No. I come for the second page." },
        { who: "nar", t: "They reach the second page. You understand about the radishes." },
      ], opts: [
        { v: "melden", t: "Tell the Party branch.", end: "rep" },
        { v: "drohen", t: "Ask after the allotment.", say: "How are the radishes this year?", end: "hold" },
        { t: "Turn the page.", end: "stay" },
      ] },
    },
  },

  // ── Tuesdays · 1976–77 · Lychener Straße 40, de trap ──────────────────────────────
  bath77: {
    cast: one,
    ends: {
      rep: { e: { g: 3, c: -4, bu: -5, xp: 3 }, r: "Regular meetings, staggered arrivals, pooled fuel. The housing administration finds an installation that is on no plan and shuts off the pipe. The bath stays where it is. Zabel keeps potatoes in it." },
      take: { e: { c: 2, bu: 5, fam: 1, d: 1, xp: 3 }, r: "You bring soap and two briquettes. The water is hot and very nearly clean. On the way down you pass six people on the stairs. They look at your wet hair, and for once they nod." },
      form: { e: { g: 2, c: -1, bu: -3, xp: 3 }, r: "A registered bathing community: statute, treasurer, rota with a stamp. The inspector is impressed by everything but the boiler. Approval takes eight months. Until then nobody in the house is breaking the law, and nobody is clean." },
    },
    start: "in",
    nodes: {
      in: { lines: [
        { who: "nar", t: "Third-floor landing. They arrive one at a time, twenty minutes apart, with a bag." },
        { who: "nar", t: "They leave with red ears." },
        { who: "a", t: "I'm waiting for a friend." },
        { who: "nar", t: "A door opens. A man with wet hair goes past and greets nobody." },
      ], opts: [
        { t: "Look in the bag.", go: "bag" },
        { v: "nachfragen", t: "Ask the group's name.", say: "Has this group got a name?", go: "name" },
      ] },
      bag: { lines: [
        { who: "nar", t: "A towel. Soap. Two briquettes, wrapped in Neues Deutschland." },
        { who: "a", t: "You bring your own coal. That's only fair." },
      ], go: "tub" },
      name: { lines: [
        { who: "a", t: "Tuesdays." },
        { who: "a", t: "There's also Fridays. We don't know them." },
      ], go: "tub" },
      tub: { lines: [
        { who: "a", t: "Thirty-one tenants and one bath. Zabel's. He put it in himself." },
        { who: "a", t: "Before that it was a bowl in the kitchen. Or the baths in Oderberger Straße." },
        { who: "a", t: "Ten to eight is free. Frau Kunze got a new flat. With a bathroom." },
        { who: "nar", t: "It is said the way other people say ‘Canada’." },
      ], opts: [
        { v: "melden", t: "Write up the meeting.", end: "rep" },
        { t: "Take ten to eight.", say: "Ten to eight would suit me.", end: "take" },
        { t: "Suggest they register.", say: "You should put this on a proper footing.", end: "form" },
      ] },
    },
  },

  // ── The empty flat · 1983–84 · Café Mosaik ────────────────────────────────────────
  flat83: {
    cast: two,
    ends: {
      tell: { e: { c: 3, bu: 3, xp: 3 }, r: "You say it to the sugar bowl, loudly enough for two tables. ‘Funny. A warm flat, and nobody ever in it.’ Neither of them turns round. On Thursday only one of them is here. On Friday it is the other." },
      word: { e: { g: -2, c: -1, bu: 1, xp: 3 }, r: "One call from your office. Three weeks later {B} has a room and a kitchen in Lichtenberg. They had been promised to a nurse with a little boy. She is told there has been a delay." },
      none: { e: { c: 1, xp: 4 }, r: "‘No suspicious contact,’ you write. ‘No contact.’ You drink up. It is warm in here, there is music, and at home the stove is burning for nobody." },
    },
    start: "in",
    nodes: {
      in: { lines: [
        { who: "nar", t: "Café Mosaik. {A} by the door, {B} by the stove. Back to back." },
        { who: "nar", t: "You sit down by the door." },
        { who: "a", t: "I don't know that person." },
      ], clock: 12, silent: "quiet", opts: [
        { v: "nachfragen", t: "Mention the front door.", say: "You came out of the same door.", go: "door" },
        { t: "Ask which person.", say: "Which person?", go: "which" },
      ] },
      which: { lines: [{ who: "a", t: "The one who never rinses the cup." }], go: "door" },
      quiet: { lines: [{ who: "a", t: "{He2} snores. You can put that down." }], go: "door" },
      door: { lines: [
        { who: "a", t: "We were divorced two years ago. The court was very quick." },
        { who: "a", t: "The housing office isn't the court." },
        { who: "a", t: "I go out of an evening so that {G} has the place to {self2}. It's only decent." },
        { who: "nar", t: "You take your cup over to the table by the stove." },
        { who: "b", t: "One of us ought to have some peace. So I go out. {F} needn't know." },
        { who: "nar", t: "Two rooms and a kitchen. Empty every evening for two years. And heated." },
      ], opts: [
        { t: "Let them both hear it.", end: "tell" },
        { t: "Ring the housing office.", end: "word" },
        { v: "schweigen", t: "Finish your coffee.", end: "none" },
      ] },
    },
  },

  // ── Ten to seven · 1985–87 · Kollwitzplatz, de ochtend ────────────────────────────
  work85: {
    cast: one,
    ends: {
      rep: { e: { g: 3, c: -6, bu: -3, xp: 3 }, r: "‘No regular employment.’ There is a paragraph for that. {A} gets a warning and a place in a laundry, on nights. Now the stairs hear {him} go at ten in the evening." },
      cem: { e: { c: 5, d: 4, ki: 3, xp: 3 }, r: "‘The parish cemeteries take people on,’ you say to the chestnut trees. ‘They don't ask for a reference from the last place.’ When you look round, {he} is writing it on the sandwich paper." },
      day: { e: { c: 1, xp: 4 }, r: "You wish {him} a good day at work. {He} thanks you. At half past four {he} goes home, tired, at the right time." },
    },
    start: "in",
    nodes: {
      in: { lines: [
        { who: "nar", t: "Ten to seven, down the stairs with a briefcase. Seven o'clock, the wall at Kollwitzplatz." },
        { who: "nar", t: "{He} sits here until half past four. With an hour for lunch." },
        { who: "a", t: "Day off." },
      ], opts: [
        { t: "Look at the briefcase.", go: "bag" },
        { v: "nachfragen", t: "Say you rang the works.", say: "I rang your works.", go: "rang" },
      ] },
      bag: { lines: [
        { who: "nar", t: "Sandwiches. A flask. An umbrella. A letter, read so often that it has gone soft." },
        { who: "a", t: "‘By mutual agreement.’ It was mutual. They all agreed." },
      ], go: "why" },
      rang: { lines: [
        { who: "a", t: "What did they say?" },
        { who: "you", t: "That they had never had much to do with you." },
        { who: "a", t: "Eleven years." },
      ], go: "why" },
      why: { lines: [
        { who: "a", t: "I applied to leave in January. In February my job was reorganised." },
        { who: "a", t: "I was the only part of it." },
        { who: "a", t: "Half the stairs tell the time by me. Ten to seven. So I go." },
        { who: "a", t: "Without work I'm a case for the police. I ask for work, and there isn't any." },
        { who: "nar", t: "You know the measure. It came out of your building." },
      ], opts: [
        { v: "melden", t: "Note: no employment.", end: "rep" },
        { t: "Mention the cemeteries.", end: "cem" },
        { t: "Wish {him} a good day.", say: "Have a good day at work.", end: "day" },
      ] },
    },
  },

  // ── The exercise book · 1988–89 · Kollwitzplatz, 's avonds ────────────────────────
  watch88: {
    cast: one,
    ends: {
      dict: { e: { d: -5, c: -2, fu: -2, xp: 4 }, r: "You dictate until ten. Early nights, Neues Deutschland, one argument about coal. {F} has a neat hand. It is the best report anyone has written about you. You should know." },
      light: { e: { c: 4, d: 3, xp: 3 }, r: "You go up and leave the lamp on, so that {he} needn't spoil {his} eyes. At eleven you put it out, and raise a hand at the window. You see {him} look at {his} watch, and write that down too." },
      take: { e: { d: 5, c: -2, xp: 3 }, r: "It is a thin book. On Monday somebody else is sitting on the wall with a new one. Page one, line one: the first book was taken away by the subject." },
    },
    start: "in",
    nodes: {
      in: { lines: [
        { who: "nar", t: "The wall at Kollwitzplatz. From here you can see one lit window. It is yours." },
        { who: "nar", t: "An exercise book on {his} knee. On the left, the times. On the right, you." },
        { who: "a", t: "Oh. He said you'd be taller." },
      ], clock: 14, silent: "read", opts: [
        { t: "Read the last line.", go: "read" },
        { v: "nachfragen", t: "Ask who said so.", say: "Who said that?", go: "who2" },
      ] },
      read: { lines: [
        { who: "nar", t: "‘23.40. Light out. Subject asleep.’" },
        { who: "a", t: "Were you?" },
        { who: "you", t: "No." },
      ], go: "who2" },
      who2: { lines: [
        { who: "a", t: "A very polite gentleman. He admired my shoes." },
        { who: "nar", t: "You know one man who admires shoes." },
        { who: "a", t: "My brother gets his university place once the book is full." },
        { who: "a", t: "He said it was for your own protection." },
        { who: "nar", t: "You know that sentence. You have said it, in several rooms." },
      ], opts: [
        { v: "luegen", t: "Dictate the rest.", say: "Give me a week. Write this down.", end: "dict" },
        { t: "Leave a light on.", end: "light" },
        { v: "drohen", t: "Take the book.", say: "Give me that.", end: "take" },
      ] },
    },
  },
};
