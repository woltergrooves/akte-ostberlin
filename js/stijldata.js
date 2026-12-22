// ===================== L4 · DE TEKSTEN: stijlkaartjes, gewoontes die opvallen, en wat elk IM meebrengt =====================
// Vorm van een kaartje = levendata.js (tekst ≤ 320 tekens). `perk` op een keuze = vanaf nu die manier van werken (stijl.js).
const P = k => S => { (S.stijl = S.stijl || {}).perk = k; };
export const STYLE = {
  car: { t: "A career officer", you: "Your cases get closed, and your name is on them.", perk: "You can close a file in exchange for a name." },
  prot: { t: "A man who looks away", you: "Things go missing on your desk, and people are out when somebody comes for them.", perk: "You can put somebody on your books who never reports a word." },
  out: { t: "A man with one ear in the West", you: "You know the programme of the other Berlin better than your own.", perk: "You can get things ready, in the suitcase on top of the wardrobe." },
};
export const STYLE_CARDS = [
  { id: "car:1", via: "dossier", title: "A shorter way", who: "Kessler", text: "Kessler has noticed that your cases get closed. ‘There is a shorter way,’ he says. ‘A man with something on his file also has neighbours. You take the one off his file, and he gives you the other. Nobody signs anything.’ He says it as if he were giving you a fountain pen.",
    choices: [
      { t: "‘I'll remember that.’", d: "From now on you can close a file in exchange for a name.", e: { g: 2, c: -3 }, fx: P("car"), r: "He nods. ‘Don't try it on anyone with a good memory,’ he says." },
      { t: "‘I'd rather have a signature.’", d: "The long way, with a form.", e: { c: 2 }, r: "‘As you like,’ says Kessler. ‘Then you'll need the green cards. We've run out of the green cards.’" },
      { t: "Ask who taught him that", d: "He never tells you anything.", e: { xp: 5 }, r: "‘Nobody,’ says Kessler. ‘That's the trouble with it. One thinks of it by oneself.’" },
    ] },
  { id: "car:3", via: "dossier", title: "Names in them", who: "Kessler", text: "Kessler puts your reports next to Hauptmann Matthes's. ‘His have three colours,’ he says. ‘Yours have names in them.’ He closes the door. ‘When somebody is sitting in front of you with a file that thick, you needn't arrest him. You can ask him who else there is. Then he goes home, and the file stays here.’",
    choices: [
      { t: "‘I'll remember that.’", d: "From now on you can close a file in exchange for a name.", e: { g: 2, c: -3 }, fx: P("car"), r: "‘You knew it already,’ says Kessler. ‘You only wanted to hear it from me.’" },
      { t: "‘And if he makes one up?’", d: "It is a fair question.", e: { c: 2 }, r: "‘Then we've got a file on somebody who hasn't done anything,’ says Kessler. ‘Show me one we haven't.’" },
      { t: "Give Matthes his colours back", d: "He is standing in the corridor.", e: { g: -1, xp: 5 }, r: "Matthes takes the pencils without a word. Later there is a fourth colour on his chart. It is yours." },
    ] },
  { id: "prot:1", via: "gezin", title: "Two briquettes too many", who: "The woman at the coal merchant's", text: "‘It's funny,’ she says. ‘In your street people are always out when somebody comes for them.’ She weighs the briquettes. ‘My cousin in Pankow says there's an officer over there who puts people on his own list, so that nobody else does. Only on paper. He must be a brave man, or a lazy one.’",
    choices: [
      { t: "‘Lazy, I should think.’", d: "From now on you can put somebody on your books who never reports a word.", e: { c: 3 }, fx: P("prot"), r: "She gives you two briquettes too many. You work out the same evening how it is done: one form, one cover name, and a signature that you practise on the back of an envelope." },
      { t: "‘There are no such officers.’", d: "It is safer for him.", e: { g: 1, c: -1 }, r: "‘No,’ she says. ‘I thought not.’ The next time, the scales are exactly right." },
      { t: "Pass on the cousin", d: "Pankow will want to know.", e: { g: 3, c: -6, bu: -3 }, r: "The comrades in Pankow thank you for the tip. They send you a copy of the officer's list. There are eleven names on it, and not one of them ever said a word about anybody." },
    ] },
  { id: "prot:3", via: "gezin", title: "The day before", who: "The sexton, on a ladder", text: "The sexton of the Gethsemanekirche is changing the bulbs. ‘We've been wondering,’ he says from the top of the ladder. ‘Whenever somebody is going to come for one of us, we know it the day before. That's kind. But one day you'll be late. Couldn't you just say that they belong to you already?’",
    choices: [
      { t: "‘On paper, perhaps.’", d: "From now on you can put somebody on your books who never reports a word.", e: { c: 3, ki: 2 }, fx: P("prot"), r: "‘Paper is fine,’ he says. ‘We've got two thousand years of experience with paper.’ He screws in the last bulb, and you can see each other properly." },
      { t: "‘I don't know what you mean.’", d: "That is what one says.", e: { c: -1 }, r: "‘Of course not,’ says the sexton. He holds the ladder for you, although you are not the one who is standing on it." },
      { t: "Ask who ‘we’ is", d: "He said ‘we’.", e: { g: 3, c: -5, ki: -4 }, r: "He climbs down slowly. ‘There,’ he says when he is standing in front of you. ‘Now you're late.’" },
    ] },
  { id: "out:1", via: "gezin", title: "The trains from Helmstedt", who: "At home, after the late news", text: "You have been listening to the other Berlin again. It wasn't about politics this time. They gave the tides at Hamburg and the trains from Helmstedt, and you caught yourself writing down the times. The pencil is still in your hand. In the kitchen nobody has said anything.",
    choices: [
      { t: "Keep the list", d: "From now on you can get things ready, in the suitcase.", e: { d: 2 }, fx: P("out"), r: "You fold it up very small. It fits behind the lining of the suitcase, where nobody would ever find it, except somebody who does what you do." },
      { t: "Burn it", d: "It is only a few numbers.", e: { c: -1, d: -1 }, r: "The paper is gone at once. You still know the numbers. You have been trained to." },
      { t: "‘I was checking the clock.’", d: "Before anybody asks.", e: { fam: 2 }, r: "‘And was it right?’ says a voice from the kitchen. ‘To the second,’ you say. That part was true." },
    ] },
  { id: "out:3", via: "gezin", title: "The atlas", who: "Jens, with his homework", text: "Jens needs the atlas for school, and it falls open at Hungary by itself. A book falls open where it has been open most. ‘Are we going on holiday?’ he asks. Katrin goes on drying the same plate.",
    choices: [
      { t: "‘We might.’", d: "From now on you can get things ready, in the suitcase.", e: { d: 2, fam: 1 }, fx: P("out"), r: "‘What should I pack?’ asks Jens. ‘Nothing yet,’ says Katrin, before you can. You look at each other. So she has read the atlas as well." },
      { t: "‘That's for work.’", d: "It usually ends there.", e: { fam: -2 }, r: "‘Everything is for work,’ says Jens, and he turns to page twelve, the rivers of the Republic." },
      { t: "Turn to the Soviet Union", d: "It is a big country.", e: { g: 1 }, r: "The page is stiff, and it cracks when you open it. Jens looks at the fold. ‘Nobody's ever been there,’ he says." },
    ] },
];

// ---------- gewoontes: wat Kessler, Dörre of Fuchs aan je opvalt ----------
// n = vanaf hoeveel keer in deze Akte; d = Verdenking als je er niets aan doet
export const HABITS = {
  omit: { n: 3, d: 5, who: () => "Kessler", t: "Something is always missing", x: () => "Kessler has put three of your monthly reports next to each other. ‘Something is missing from every one of them,’ he says. ‘One gap is an oversight. Three gaps are handwriting.’" },
  tip: { n: 3, d: 6, who: S => S.ch === 3 ? "Fuchs" : "Kessler", t: "Always the day before", x: S => S.ch === 3 ? "Fuchs has drawn a table. On the left are the persons, on the right the day on which they stopped saying anything on the telephone. ‘It is always the day after you have been in the building,’ he says. ‘I'm sure there is an explanation. I have left a column free for it.’" : "‘It's a curious thing, comrade,’ says Kessler. ‘When my other officers knock, people are in.’ He doesn't look up from his papers, and that is how you know that he means it." },
  church: { n: 2, d: 5, who: S => S.ch === 3 ? "Fuchs" : "Kessler", t: "You always leave out the church", x: S => S.ch === 3 ? "‘The factory, yes. The school, yes,’ says Fuchs, and he turns over your pages. ‘And then we come to the Gethsemanekirche, and there it says: nothing to report. Every month. It must be a very quiet church.’" : "‘You always leave out the church,’ says Kessler. ‘The factory is there, the school is there. Then I get to the Gethsemanekirche, and your pencil breaks.’" },
  radio: { n: 4, d: 5, who: () => "Dörre", t: "Genosse Dörre has been to see you", x: () => "Dörre came to your flat to collect the Party dues, and you were out. ‘You have a nice radio,’ he says the next day. ‘I noticed the needle. It stands a finger's width to the left of where mine stands.’" },
  pad: { n: 2, d: 6, who: () => "Kessler", t: "Exactly enough", x: () => "‘Every time, your figures are one short, and then they are exactly enough,’ says Kessler. ‘If I had to invent figures, comrade, I would invent worse ones. Then people would believe them.’" },
  arrest: { n: 4, bu: -4, who: () => "Kessler", t: "They know your step", x: () => "‘Five in the morning, grey coat, the left side of the stairs,’ says Kessler. ‘They know your step by now. In the Lychener Straße a woman had packed her husband's bag before you rang the bell. She had even thought of his glasses.’" },
};

// ---------- wat een IM meebrengt en wat het kost ----------
export const GIFTS = {
  queue: { t: "Stands in every queue", d: "Brings you talk about somebody you weren't asking about.", bad: "Talks in the queue as well." },
  carbon: { t: "Keeps the carbons", d: "Now and then a sheet that proves something.", bad: "Somebody else reads the carbons too." },
  keys: { t: "Has keys to other people's doors", d: "Knows what is behind them.", bad: "The street has seen the keys." },
  story: { t: "Tells a good story", d: "Fills a file without any help.", bad: "Half of it isn't true, and you can't tell which half." },
  jealous: { t: "Keeps an eye on the others", d: "Tells you which of your informers is lying.", bad: "The others notice." },
  thread: { t: "Knows who knows whom", d: "Finds threads for your pinboard.", bad: "Wants to know who you know." },
  kind: { t: "Everybody confides in this one", d: "The street is easier on you.", bad: "Now and then lets on who it is for." },
  young: { t: "Would like to be you", d: "Never misses a Treff, and never says no.", bad: "You have to look at that." },
};
