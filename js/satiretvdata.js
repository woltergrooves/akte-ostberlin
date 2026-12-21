// ===================== Spoor D · W6d · satire: verzonnen programma's en fluistermoppen (gegevens) =====================
// De programma's zijn verzonnen (staat eronder en in het handboek); waar ze over gaan klopt met de tijd. Geen echte presentatoren.
// Doelwit van de grap is het systeem, nooit de slachtoffers. {street} {thing} {buck} enz. worden in satiretv.js ingevuld.

// ---------- Plan erfüllt! (DDR 1 / DFF, vrijdag): raad het productiecijfer ----------
export const QUIZ = {
  1: { host: "The host wears a grey suit and a member's badge. The contestants are a crane driver from Rostock and a dairymaid from the Altmark.",
    make: [["pairs of ladies' shoes did the combine in Weißenfels make last year", ["Four million", "Five million", "Six million"]],
      ["tonnes of potatoes did the Bezirk Schwerin bring in", ["Three hundred thousand", "Four hundred thousand", "Half a million"]],
      ["bicycles left the works in Sangerhausen", ["A hundred thousand", "Two hundred thousand", "Three hundred thousand"]]],
    shop: ["potatoes", "bicycle tyres", "ladies' stockings"] },
  2: { host: "The host has a wide tie and a small orchestra. The contestants are a fitter from Leuna and a crèche nurse from Lichtenberg.",
    make: [["washing machines did Schwarzenberg make last year", ["Three hundred thousand", "Four hundred thousand", "Half a million"]],
      ["new flats were handed over in the capital", ["Nine thousand", "Eleven thousand", "Fourteen thousand"]],
      ["cups of coffee does a working brigade drink in a month", ["Two hundred", "Three hundred", "As many as the plan allows"]]],
    shop: ["bathroom tiles", "coffee", "children's tights"] },
  3: { host: "The host has a new set with coloured lights, of which most are working. The contestants are a chip designer from Erfurt and a milker from the Uckermark.",
    make: [["Trabants left the works in Zwickau last year", ["A hundred thousand", "A hundred and twenty thousand", "A hundred and forty thousand"]],
      ["memory chips did Erfurt deliver", ["One million", "Two million", "Ten million"]],
      ["flats have been built since the housing programme began", ["One million", "Two million", "Three million"]]],
    shop: ["exhaust pipes", "colour film", "bananas"] },
};
export const QUIZ_R = {
  hi: "‘Correct!’ The highest number is always the right one. The orchestra plays a flourish, and a girl in a blue blouse turns over the card.",
  lo: "‘A touch of pessimism there,’ says the host, and he turns over the card. The right number was the highest one. It always is.",
  r2q: "Round two. A works planned a hundred, made eighty-one, and reported a hundred and four. What did it produce?",
  r2: [["Eighty-one", 0, "There is a pause. ‘That is what it made,’ says the host slowly. ‘We asked what it produced.’"],
    ["A hundred", 0, "‘That was only the plan,’ says the host. ‘The workers did not stop there.’"],
    ["A hundred and four", 1, "‘Correct!’ The works manager is in the audience. He stands up, bows, and sits down again very quickly."]],
  r3q: "Last round. How many {thing} were there in the shops this week?",
  r3: [["Enough for everybody", 1, "‘Correct!’ says the host. Somebody in the back row laughs, once. The camera does not go there."],
    ["None", 0, "The picture jumps. When it comes back, the contestant is smiling, and the scoreboard says that he has withdrawn."],
    ["That is not a question for a quiz", 1, "‘Correct!’ says the host, and he looks truly grateful. ‘That is the best answer we have had this season.’"]],
  end: ["You scored nothing at all. As a man in your service you ought to find that worrying, but it feels rather good.",
    "You scored one out of three. The studio clapped for you as well, because it claps for everybody.",
    "You scored two out of three. The prize is a pressure cooker. The winner may collect it when there is one.",
    "You scored three out of three. You know exactly how a figure is made. You make some yourself, at the end of every month."],
};

// ---------- Kochen mit dem, was da ist (DDR 2 / DFF, donderdag) ----------
export const COOK = {
  1: [["roast pork", "white cabbage", "onions", "The cook calls it ‘pork in the manner of the season’."],
    ["a lemon sponge", "grated carrots", "a spoonful of vinegar", "The vinegar is for the lemon, he explains, and the carrots are for the colour."],
    ["goulash", "potatoes", "paprika from Hungary", "He says that the meat should be cut very small, and he does not say how small."]],
  2: [["stuffed peppers", "stuffed cabbage", "a green ribbon", "The ribbon is taken off before serving."],
    ["steak au four", "a slice of Jagdwurst", "a tin of mushrooms from last year", "He grills it with cheese on top, and says that under cheese all men are equal."],
    ["a cup of real coffee", "malt coffee", "patience", "He filters it twice, tastes it, and moves on to dessert."]],
  3: [["a banana split", "a cucumber", "vanilla custard", "He cuts the cucumber lengthwise, and nobody in the studio says a word."],
    ["pineapple toast", "pickled pumpkin", "one cherry", "The cherry is real. It is the same cherry as last week."],
    ["spaghetti with basil", "macaroni", "parsley, chopped very fine", "‘In Italy they would not know the difference,’ says the cook. ‘We cannot ask them.’"]],
};
export const COOK_BUCK = "At the end he holds up {buck}, for about a second. The switchboard gets four hundred calls. All of them ask which shop.";

// ---------- Unser ABV (DDR 1 / DFF, dinsdag): de wijkagent die alles weet en niets mag zeggen ----------
export const ABV = {
  1: ["Unterleutnant Krause finds a ladder in {street}. Everybody on the staircase knows whose it is, and everybody tells him about the weather. He ends up carrying it back himself.",
    "A resident reports that his neighbour owns a map. Unterleutnant Krause looks at the map for a long time. It is of Saxony. He confiscates it to be on the safe side."],
  2: ["Hauptmann Krause knows who took the paint for the community room in {street}. He also knows that his own fence is that colour. The episode ends with a long look at the fence.",
    "The house book in {street} has a gap of three days. Hauptmann Krause asks every tenant about it. In the end it turns out that he forgot to look in himself, and he gives himself a warning."],
  3: ["Major Krause is told that somebody in {street} has a duplicator. He searches every cellar and finds eleven Trabant engines, a pig, and a poet. The poet is the only one without a permit.",
    "A lift is stuck in the new building, with Major Krause inside it and three neighbours. They talk for two hours. When it moves again he says that he heard nothing, and he writes it down."],
  end: "He knows everything, and he may not say so. The studio audience thinks that this is the joke. You have a colleague in every third row.",
};
// ---------- Reportage: de voorbeeldige straat (na een arrestatie van jou deze maand) ----------
export const STREET_REP = "Tonight the reporter visits {street}, ‘a street where people look out for each other’. Geraniums on a window sill, a caretaker with a broom, children who have been told where to stand.\n\nThe camera moves up the front of the house and passes a window with no curtains. It does not stop. You know that window. The people behind it have been gone since {when}.\n\nA neighbour is asked what makes the street so special. ‘It is very quiet here,’ she says, ‘now.’";

// ---------- West: de Oost-deskundigen (ARD, woensdag) en de reclame ----------
export const EXPERTS = {
  1: ["Three gentlemen in Cologne discuss the mood in East Berlin. One was last there in 1938. One has a cousin who writes. The third has a map, and he points at the wrong Friedrichstraße.",
    "Three gentlemen in Cologne agree that the wall cannot last a year. They say that the building work is too poor. For once, you think of the bricklayers with some sympathy."],
  2: ["Three gentlemen in Cologne discuss what the people over there really think. One of them was in Prenzlauer Berg for a whole afternoon in 1971. He speaks for about seventeen million.",
    "Three gentlemen in Cologne explain why nobody in the East may say what he thinks. They all speak at the same time, and none of them hears what the others are saying."],
  3: ["Three gentlemen and one lady in Cologne discuss the stability of the GDR. All four agree that it is one of the ten strongest industrial countries. You wonder where they have that from. You suspect that it was from you.",
    "Three gentlemen and one lady in Cologne discuss the East. The lady grew up in Dresden, and she tries to say something. The time is up before she can."],
  4: ["The gentlemen from Cologne now have a studio in Potsdam. They discuss why people in the East do not trust anybody. One of them asks the audience to fill in a questionnaire. Nobody does.",
    "The gentlemen from Cologne explain unemployment to a hall in Eisenhüttenstadt. A man in the third row stands up and asks whether they are hiring."],
};
export const ADS_W = {
  1: ["A housewife holds up a white shirt and compares it with a whiter one. {fam} looks at the shirt you are wearing, and then at the television again.",
    "Real coffee, in slow motion, poured into a real cup. You can hear Herr Pohl through the wall. He has turned his own set up for it."],
  2: ["A family of four drives to Italy in a car that they ordered in the spring. It is still the spring.",
    "A chocolate bar gives a man the strength to climb a mountain. After that comes a cat food with five flavours. Katrin counts them out loud: that is two more than the Kaufhalle has for people."],
  3: ["A yoghurt, a holiday, a loan to pay for the holiday. Jens can sing the tune of the yoghurt. He has been told not to do so at school.",
    "A bank promises that its customers can rely on it. It does not say for what. Jens asks what a bank does all day, and you find that you cannot really tell him."],
};

// ---------- in de Kneipe: wat ze erbij zeggen ----------
export const PUB_SAY = {
  news: ["‘Exceeded again,’ says the man at the bar. ‘At this rate we'll soon have some.’", "‘Potatoes in, despite the rain,’ a woman repeats. ‘In where?’ says her husband.", "Nobody looks up until the weather."],
  sat: ["The barman turns the sound off and does the presenter's voice himself. He stops when he sees you.", "‘Is he still explaining?’ asks a man on his way back from the toilet. ‘He's still explaining,’ says the whole table."],
  show: ["‘My cousin was in that audience,’ says a woman. ‘They practised the clapping for an hour.’", "Two men bet a beer on the answer. They both say the highest number, so nobody pays."],
  crime: ["‘It's the brother-in-law,’ says the barman after four minutes. It is the brother-in-law.", "‘They always confess on television,’ says a man, and then he looks at your shoes."],
  film: ["Nobody is watching the film, but when the barman wants to turn it off, everybody is.", "‘Is this the one with the tractor?’ ‘They are all the one with the tractor.’"],
  kids: ["The whole bar goes quiet for the bedtime story. Then a man with a tattoo says that he liked the old one better.", "‘Children, sleep well,’ says the barman, and pours another round."],
  free: ["Everybody talks over it. Nobody looks at the door first, and it took them two years to stop.", "‘Turn that down,’ says somebody, ‘I can't hear myself complaining.’"],
};

// ---------- Flüsterwitze ----------
// Echte DDR-moppen in eigen woorden. y0/y1 = jaren waarin de mop past. Bron per mop en verzamelingen: BRONNEN.md → Spoor D · W6d.
export const JOKES = [
  { id: "wardrobe", h: "The new wardrobe", t: "How do you know that the Stasi has bugged your flat? There is a new wardrobe in the living room, and a lorry with a generator is standing outside.", y0: 1961, y1: 1989 },
  { id: "taxi", h: "Taxi drivers", t: "Why do Stasi men make such good taxi drivers? You get in, and they already know your name and where you live.", y0: 1961, y1: 1989 },
  { id: "seasons", h: "The four enemies", t: "What are the four great enemies of socialist agriculture? Spring, summer, autumn and winter.", y0: 1961, y1: 1989 },
  { id: "sun", h: "The sun", t: "In the morning {L} opens the window and says: ‘Good morning, dear sun!’ ‘Good morning, {Ln}!’ says the sun. In the evening he tries it again. ‘Get lost,’ says the sun. ‘I'm in the West now.’", y0: 1961, y1: 1989 },
  { id: "dentist", h: "Tonsils", t: "Surgeons compare how long they need to take out tonsils. The American needs three minutes, and the man from the GDR needs five hours. ‘At home nobody dares to open his mouth,’ he says, ‘so we have to go in from the other end.’", y0: 1961, y1: 1989 },
  { id: "titanic", h: "The Titanic", t: "Three countries want to raise the Titanic. The Americans want the jewels, and the Soviets want the engines. The GDR wants the band that kept on playing while the ship went down.", y0: 1976, y1: 1989 },
  { id: "bigu", h: "The three great powers", t: "Which are the three great nations that begin with a U? The USA, the USSR, and Unsere DDR.", y0: 1976, y1: 1989 },
  { id: "hobby", h: "Two collectors", t: "What are their hobbies? Honecker collects jokes that people tell about him. Mielke collects the people who tell them.", y0: 1976, y1: 1989 },
  { id: "compass", h: "The compass", t: "How do you use a banana as a compass? You put it on top of the Wall. The end that has been bitten off is the one that points east.", y0: 1962, y1: 1989 },
  { id: "window", h: "The rear window", t: "What is the best thing about a Trabant? The heated rear window. It keeps your hands warm while you are pushing.", y0: 1976, y1: 1989 },
  { id: "barrow", h: "Two exhausts", t: "Why does the new Trabant have two exhaust pipes? So that you can use it as a wheelbarrow.", y0: 1976, y1: 1989 },
  { id: "timetable", h: "The last page", t: "What is on the last page of the Trabant handbook? The bus timetable.", y0: 1976, y1: 1989 },
  { id: "pension", h: "Back from the West", t: "A pensioner comes back from a visit to the West, and everybody asks what it is like. ‘Just like here,’ he says. ‘You can get anything for West marks.’", y0: 1976, y1: 1989 },
  { id: "brothers", h: "Friends or brothers", t: "Are the Russians our friends or our brothers? Our brothers. You can choose your friends.", y0: 1961, y1: 1989 },
  { id: "china", h: "Why the Chinese smile", t: "Why are the Chinese always smiling? Because they still have their wall.", y0: 1992, y1: 1992 },
];
export const NOTE_INV = "This programme is invented. What it is about is not.";
