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
      rep: { e: { g: 3, c: -5, bu: -3, xp: 3 }, r: "By noon there is a paper seal on the door. Two men carry the furniture downstairs, and they take the cactus as well. In the inventory it is listed as ‘plant, 1 (one)’." },
      leave: { e: { c: 3, d: 2, xp: 3 }, r: "You close the door quietly behind you. Down in the street you look up at the third floor. The light is on and the curtain is half drawn. Anybody would think that the Lehnerts were at home." },
      help: { e: { c: 5, d: 4, bu: 2, xp: 3 }, r: "{F} thinks about it for a moment. ‘Then I'll leave it off on Thursdays,’ {he} says. ‘People will think they've gone to the pictures.’" },
    },
    start: "in",
    nodes: {
      in: { lines: [
        { who: "nar", t: "You are on the third floor of your own house. The flat isn't locked. Inside a lamp is burning, and the table has been laid, but there is nobody there except {A}." },
        { who: "a", t: "I'm only here to water the plants." },
        { who: "nar", t: "You look round the room. There is one plant, and it is a cactus." },
      ], clock: 12, silent: "quiet", opts: [
        { v: "nachfragen", t: "Ask who lives here.", say: "Whose plants are they?", go: "who" },
        { t: "Look at the coats.", go: "coats" },
      ] },
      quiet: { lines: [
        { who: "nar", t: "You say nothing. You look at the cactus, and {F} looks at the cactus too." },
        { who: "a", t: "It doesn't need very much water, to be honest." },
      ], go: "who" },
      who: { lines: [
        { who: "a", t: "They belong to the Lehnerts. They've gone to visit an aunt of theirs in Wedding." },
        { who: "you", t: "Wedding is in the West. When did they leave?" },
        { who: "a", t: "On the eighth of August. That was five days before the border was closed." },
      ], go: "lamp" },
      coats: { lines: [
        { who: "nar", t: "Two heavy winter coats are still hanging on the hook by the door." },
        { who: "a", t: "They didn't take them, because it was warm when they left. They went to see an aunt in Wedding, in the West." },
        { who: "a", t: "That was on the eighth of August, five days before the border was closed. They haven't been back since." },
      ], go: "lamp" },
      lamp: { lines: [
        { who: "a", t: "I come in every evening. I switch the lamp on at six and I switch it off again at ten. On Saturdays I leave it on ten minutes longer." },
        { who: "a", t: "If nobody notices that they've gone, nobody will take their flat away. As long as there's a light on, they've only gone out.", tone: "whisper" },
      ], opts: [
        { v: "melden", t: "Report the flat.", say: "This flat is empty. I'm obliged to report that.", end: "rep" },
        { v: "schweigen", t: "Leave the lamp on.", end: "leave" },
        { t: "Correct the hours.", say: "Nobody is at home every single evening. It looks wrong.", end: "help" },
      ] },
    },
  },

  // ── Four letters · 1962 · Kollwitzplatz, de middagpauze ───────────────────────────
  cross62: {
    cast: two,
    ends: {
      rep: { e: { g: 3, c: -3, bu: -1, xp: 3 }, r: "You report a secret letter box on the wall at Kollwitzplatz, and Kessler is delighted. For six weeks two men photograph a crossword. Berlin sends the solution back, with one mistake marked in red." },
      wall: { e: { c: 2, bu: 3, xp: 3 }, r: "Nobody says anything for a while. Then {G} takes a rubber out of a coat pocket, rubs out ‘hare’ and writes ‘wall’ instead. It fits." },
      leave: { e: { c: 1, bu: 1, xp: 3 }, r: "You get up and leave the newspaper to them. Behind you somebody says ‘Good afternoon’, and somebody else says it back." },
    },
    start: "in",
    nodes: {
      in: { lines: [
        { who: "nar", t: "It is half past twelve. {A} is sitting at one end of the wall and {B} at the other. A folded newspaper is lying between them." },
        { who: "nar", t: "You sit down in the middle. It turns out that you are sitting on the newspaper." },
        { who: "a", t: "Excuse me, but you're sitting on our… you're sitting on a newspaper." },
        { who: "b", t: "It isn't ours. Somebody must have left it there." },
      ], opts: [
        { t: "Open the paper.", go: "open" },
        { v: "nachfragen", t: "Ask how they met.", say: "Do the two of you know each other?", go: "know" },
      ] },
      know: { lines: [
        { who: "a", t: "No, we don't." },
        { who: "b", t: "No, we've never met." },
        { who: "nar", t: "They both say it at the same moment, and then they both look at the trees." },
      ], go: "open" },
      open: { lines: [
        { who: "nar", t: "It is the Wochenpost, open at the crossword. It has been filled in by two different people. One of them does the words across, and the other does the words down." },
        { who: "b", t: "It's always sold out by noon. You can only get one if you know the woman at the kiosk." },
        { who: "a", t: "I had a newspaper, and {he2} had a pencil. So we share." },
        { who: "nar", t: "They have been doing this since May. Until today they have never said a word to each other. They only passed the paper along." },
        { who: "a", t: "We're stuck on four down. The clue is ‘It has ears’, and it needs four letters." },
        { who: "b", t: "I put ‘hare’, but I'm not sure about it." },
      ], opts: [
        { v: "melden", t: "Call it a dead drop.", end: "rep" },
        { t: "Say: ‘Wall.’", say: "It's ‘wall’. Walls have ears.", end: "wall" },
        { t: "Get up off the paper.", end: "leave" },
      ] },
    },
  },

  // ── Radishes · 1976 · de kelder van de Zionskirche ────────────────────────────────
  choir76: {
    cast: one,
    ends: {
      rep: { e: { g: 3, c: -4, ki: -3, xp: 3 }, r: "The Party branch discusses the case for two hours. {A} has to choose between the Party and the choir, and stays in the Party with a reprimand. The {v} have one voice less now. The cantor says that it was the one that was in tune." },
      hold: { e: { g: 1, c: -3, xp: 5 }, r: "You mention the radishes, and {A} understands you at once. {He} owes you something now. You will both remember it whenever somebody hums." },
      stay: { e: { c: 4, ki: 4, d: 3, xp: 3 }, r: "Somebody hands you the music and a cough sweet. You don't sing, but you turn the page at the right moment, twice. As far as you know, nobody writes down that you were there." },
    },
    start: "in",
    nodes: {
      in: { lines: [
        { who: "nar", t: "You are in the cellar of the Zionskirche. There are thirty chairs and one stove, and the church choir is practising Bach." },
        { who: "nar", t: "In the back row, among the {v}, stands {A}, a member of the Party. The Party badge is hidden in {his} glasses case." },
        { who: "a", t: "This isn't what it looks like, Genosse." },
      ], clock: 12, silent: "quiet", opts: [
        { v: "nachfragen", t: "Ask what it looks like.", say: "What does it look like, then?", go: "look" },
        { t: "Ask how long.", say: "How long have you been singing here?", go: "long" },
      ] },
      quiet: { lines: [
        { who: "nar", t: "You don't say anything. The cantor thinks that you are a new tenor, and he is visibly moved." },
        { who: "a", t: "You must forgive him. He has been short of tenors ever since the Wall went up.", tone: "whisper" },
      ], go: "long" },
      look: { lines: [{ who: "a", t: "I suppose it looks as if a member of the Party goes to church." }], go: "long" },
      long: { lines: [
        { who: "a", t: "I've been coming here for six years. The comrades in my Party branch think that I spend the evening on my allotment." },
        { who: "a", t: "They ask me how my garden is doing, so I bring them radishes. I buy those at the greengrocer's." },
        { who: "you", t: "Do you believe in God, then?" },
        { who: "a", t: "No, I don't. I come for the second page of this piece. You'll hear why in a moment." },
        { who: "nar", t: "Then they reach the second page, and you understand why a person would go out and buy all those radishes." },
      ], opts: [
        { v: "melden", t: "Tell the Party branch.", end: "rep" },
        { v: "drohen", t: "Ask after the allotment.", say: "How are the radishes on your allotment this year?", end: "hold" },
        { t: "Turn the page.", end: "stay" },
      ] },
    },
  },

  // ── Tuesdays · 1976–77 · Lychener Straße 40, de trap ──────────────────────────────
  bath77: {
    cast: one,
    ends: {
      rep: { e: { g: 3, c: -4, bu: -5, xp: 3 }, r: "You report regular meetings, staggered arrivals and shared fuel. The housing administration finds a bath that is on no plan, and it shuts off the water. The bath stays where it is. Zabel keeps his potatoes in it." },
      take: { e: { c: 2, bu: 5, fam: 1, d: 1, xp: 3 }, r: "You bring your own soap and two briquettes. The water is hot and very nearly clean. On the way down you pass six people on the stairs. They look at your wet hair, and for once they nod to you." },
      form: { e: { g: 2, c: -1, bu: -3, xp: 3 }, r: "They become a registered bathing community, with a statute, a treasurer and a stamp. The inspector likes everything except the boiler, so approval takes eight months. Until then nobody in the house is breaking the law, and nobody is clean." },
    },
    start: "in",
    nodes: {
      in: { lines: [
        { who: "nar", t: "You are on the third-floor landing of Lychener Straße 40. People from other houses come up one by one, twenty minutes apart, and each of them has a bag." },
        { who: "nar", t: "When they leave again, they have red ears." },
        { who: "a", t: "I'm only waiting here for a friend." },
        { who: "nar", t: "Then a door opens. A man with wet hair walks past both of you and doesn't say good evening to anybody." },
      ], opts: [
        { t: "Look in the bag.", go: "bag" },
        { v: "nachfragen", t: "Ask the group's name.", say: "Does this group of yours have a name?", go: "name" },
      ] },
      bag: { lines: [
        { who: "nar", t: "There is a towel in the bag, and a piece of soap. Under them are two coal briquettes, wrapped in Neues Deutschland." },
        { who: "a", t: "Everybody brings their own coal to heat the water. That's only fair." },
      ], go: "tub" },
      name: { lines: [
        { who: "a", t: "We're called the Tuesdays." },
        { who: "a", t: "There is also a group called the Fridays, but we don't know them." },
      ], go: "tub" },
      tub: { lines: [
        { who: "a", t: "There are thirty-one tenants in this house, and there is only one bath. It's Herr Zabel's, and he put it in himself." },
        { who: "a", t: "Before that we washed in a bowl in the kitchen, or we went to the public baths in Oderberger Straße." },
        { who: "a", t: "There is a place free at ten to eight, if you like. Frau Kunze doesn't need it any more. She got a new flat, with a bathroom." },
        { who: "nar", t: "{A} says the word ‘bathroom’ the way other people say the word ‘Canada’." },
      ], opts: [
        { v: "melden", t: "Write up the meeting.", end: "rep" },
        { t: "Take ten to eight.", say: "Ten minutes to eight would suit me very well.", end: "take" },
        { t: "Suggest they register.", say: "You should register this group and do it properly.", end: "form" },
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
