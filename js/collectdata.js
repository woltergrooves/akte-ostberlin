// ===================== Spoor D · W6d · verzamelen (gegevens): Mosaik, ansichtkaarten, insignes =====================
// Mosaik: echte hefttitels per maand in Akte I (Hannes Hegen, Digedags; mosapedia.de), daarna de echte reeks van dat jaar
// (Abrafaxe; abrafaxe.com). Geen figuren of omslagen nagetekend: art.js tekent een eigen, algemeen voorkaftje.

// maand → [nummer, titel, reeks, beeld]
export const MOSAIK1 = {
  "1961-aug": [57, "Schwein muß man haben", "the space series", "star"], "1961-sep": [58, "Die Angst vor dem Kometen", "the inventors series", "comet"],
  "1961-okt": [59, "Der Streit um die Sonntagsperücke", "the inventors series", "steam"], "1962-jan": [62, "Im Lande der Saurier", "the space series", "saur"],
  "1962-aug": [69, "Der Kanonenraub zu Glasgow", "the inventors series", "steam"], "1962-sep": [70, "Der naschhafte Hund von Soho", "the inventors series", "steam"],
};
// jaren → [reeks, beeld, regel]
export const MOSAIK2 = [
  [1976, 1977, "Dalmatia and Venice", "gondola", "The three Digedags are gone, and nobody in the shop will say why. Three new heroes with round noses have been sent out in their place."],
  [1981, 1983, "Spain and the Orient", "mill", "Windmills, a mad knight and a villain with eleven names. It is the longest journey that anybody in this street will make this year."],
  [1984, 1987, "India", "elephant", "Three small men travel through India, without a visa and without a delegation leader."],
  [1988, 1988, "the seas off Malaya", "palm", "Boats, reefs and sea nomads. The nearest thing to it in the travel office is Lake Balaton."],
  [1989, 1990, "Japan", "sword", "Three small men have been carried off, shipwrecked and washed up in Japan. They get further than the queue at the travel office."],
  [1992, 1994, "Germany in the Middle Ages", "castle", "The three small men are in Barbarossa's Germany, and they need no visa for it. Everybody else is in Majorca."],
];
export const MOSAIK_NOTE1 = {
  "1961-aug": "Three small heroes are far from home, in the space series. They can go where they like, which is more than you can say of the readers.",
  "1961-sep": "It is about people who are afraid of something in the sky. Your mother reads it too, and says that she only wants to see the pictures.",
  "1961-okt": "A quarrel about a wig, in the age of steam. In the history lesson at the back, everything useful was invented by somebody who was thrown out of his own country.",
  "1962-jan": "Dinosaurs. They were very large and very sure of themselves. The magazine explains what happened to them.",
  "1962-aug": "A theft of cannons in Glasgow. The arrows on the map of the escape have been drawn with great care, and somebody at the censor's office must have been asleep.",
  "1962-sep": "A greedy dog in London. Nobody digs anything in this one, and you notice that you looked for it.",
};

// ---------- ansichtkaarten: wat erop staat en wat niet ----------
export const CARDS = {
  1: [
    { id: "stalin", t: "Berlin · Stalinallee", to: "1961-okt", art: "allee", on: "Two rows of tiled palaces and a very clean street.", off: "In November the street gets a new name overnight. The woman at the kiosk is told to hand in the rest of the cards, and she tells you that there were none left." },
    { id: "kma1", t: "Berlin · Karl-Marx-Allee", from: "1962-jan", art: "allee", on: "Two rows of tiled palaces and a very clean street. It is the same photograph as last year.", off: "What is missing is a large bronze man. You can still see where the caption used to be longer." },
    { id: "gate1", t: "Berlin · Brandenburger Tor", art: "gate", on: "The Gate in the sunshine, with cars driving through it.", off: "The photograph was taken before August. No new one has been ordered yet." },
    { id: "tierpark", t: "Berlin-Friedrichsfelde · Tierpark", art: "bear", on: "A polar bear on a rock, and a moat.", off: "There is no fence in the picture. The caption is proud of that, because the animals stay where they are of their own accord." },
    { id: "mueggel", t: "Berlin · Müggelsee", art: "boat", on: "A white steamer of the Weiße Flotte, with flags and a brass band.", off: "It is a round trip. The steamer comes back to the place where it started, and this summer that is the selling point." },
  ],
  2: [
    { id: "tower", t: "Berlin · Fernsehturm", art: "tower", on: "The television tower, 365 metres, against a sky that somebody has made bluer.", off: "When the sun shines, a cross of light appears on the ball. This photograph was taken on a cloudy day, and then the sky was painted in." },
    { id: "palast", t: "Berlin · Palast der Republik", from: "1976-jul", art: "palast", on: "The new palace, with bronze windows and the whole square reflected in them.", off: "You can see everybody in the glass, except the people behind it." },
    { id: "clock", t: "Berlin · Weltzeituhr", art: "clock", on: "The world clock on the Alexanderplatz. It tells you what time it is in Paris, New York and Tokyo.", off: "It is a service for people who would like to know what they are missing." },
    { id: "kma2", t: "Berlin · Karl-Marx-Allee", art: "platte", on: "The new part of the avenue, with a cinema, a café and a fountain.", off: "The cars in the picture have been counted. Somebody wrote to the publisher that there were too few of them." },
    { id: "gate2", t: "Berlin · Brandenburger Tor", art: "gate", on: "The Gate from the east, with a wide and empty square in front of it.", off: "The picture stops just above the columns and just below the flag. Behind the columns something white has been touched up into a piece of sky." },
  ],
  3: [
    { id: "marzahn", t: "Berlin-Marzahn", art: "platte", on: "Eleven storeys, then eleven storeys, then a tree with a stake.", off: "On the back somebody has already marked one window with a cross: ‘This is us.’ She sells you that one for half the price." },
    { id: "fried", t: "Berlin · Friedrichstadtpalast", from: "1984-jun", art: "palast", on: "The new variety theatre, with a concrete front, big reliefs and a very long row of legs.", off: "It is two streets from the crossing at Friedrichstraße. The legs face the other way." },
    { id: "thaelm", t: "Berlin · Ernst-Thälmann-Park", from: "1986-mei", art: "bust", on: "A bronze bust, fourteen metres high, and new blocks of flats behind it.", off: "The gasworks stood here for more than a hundred years. The card does not say that people asked to keep them." },
    { id: "huse", t: "Berlin · Husemannstraße", from: "1987-jun", art: "houses", on: "A street from the 1880s, as good as new, with a gas lamp and a horse-drawn cart.", off: "The photographer stood with his back to the next street. You live there." },
    { id: "nikolai", t: "Berlin · Nikolaiviertel", from: "1987-jun", art: "church", on: "The oldest part of the city, finished this year.", off: "Behind some of the old-looking fronts are the same concrete panels as in Marzahn. From the front you hardly notice it, and the card is from the front." },
    { id: "gate3", t: "Berlin · Brandenburger Tor", art: "gate", on: "The Gate, with two guards and a bed of begonias.", off: "It has been the same card for years now. Only the begonias have been changed." },
  ],
  4: [
    { id: "crumb", t: "A piece of the Berlin Wall", art: "crumb", on: "A picture of the Wall, with a real crumb of it in a plastic bubble. ‘Guaranteed genuine.’", off: "The colour is only on one side, and it comes off on your thumb. You knew the Wall well, and it was never that shade of pink." },
    { id: "gate4", t: "Berlin · Brandenburger Tor", art: "gate", on: "The Gate at night, with a crowd in front of it, behind it and on top of the Wall.", off: "You look for yourself in the crowd. You were not there. You were at the office, and there were a lot of papers." },
    { id: "alex4", t: "Greetings from Berlin", art: "tower", on: "The television tower. It is the old photograph with a new caption, and it costs five times as much.", off: "The words ‘Capital of the GDR’ have been covered with a strip of blue sky." },
  ],
};

// ---------- insignes ----------
// how: swap (ruilen met de jongens bij het kioskje) · earn (verdiend, badge() in collect.js) · buy
export const BADGES = {
  1: [
    { id: "naw", t: "Aufbaunadel", how: "earn", hint: "Lend a hand in the street or in your house.", art: "naw", d: "The pin of the Nationales Aufbauwerk, for hours of voluntary work. You swept, or you carried something, and somebody wrote it down on a card." },
    { id: "jp", t: "Young Pioneers", how: "swap", art: "flame", d: "Three flames for home, school and the organisation. The boy who swapped it said that his own had fallen into the Spree. It was the third one this year." },
    { id: "plan7", t: "The Seven-Year Plan", how: "swap", art: "seven", d: "A red seven, for the plan of 1959 to 1965. By 1965 the West was going to be overtaken. The pin is well made and will outlast the plan." },
    { id: "dsf", t: "German–Soviet Friendship", how: "swap", art: "flags", d: "Two flags on one pin, for members of the friendship society. Almost everybody is a member. It is the cheapest way to have joined something." },
  ],
  2: [
    { id: "wissen", t: "For Good Knowledge", how: "swap", art: "book", d: "The FDJ badge for passing a political examination. It comes in bronze, silver and gold. This one is silver, and the girl who swapped it said that gold is only the same answers, but louder." },
    { id: "party9", t: "IX. Parteitag", how: "swap", from: "1976-jul", art: "star", d: "A pin from the Party congress in May 1976, in the new palace. Delegates from every Bezirk wore one. This one was found in a cloakroom." },
    { id: "koll", t: "Kollektiv der sozialistischen Arbeit", how: "earn", hint: "Reach the Plan for the year.", art: "wheel", d: "Your department fulfilled its Plan, so your department is a collective of socialist labour. There is also a pennant for the wall, and a bonus that is spent on one evening." },
    { id: "bfc", t: "BFC Dynamo", how: "earn", hint: "Go to a match in the Sportpark.", art: "shield", d: "A claret pin with a white D. It is sold at the ground. In the tram afterwards you notice that you are the only one who is wearing it." },
  ],
  3: [
    { id: "jaehn", t: "The first German in space", how: "swap", art: "orbit", d: "A pin for the flight of Sigmund Jähn in 1978, eight days on board a Soviet station. Jens knows all the figures. It is the only journey abroad that every schoolchild here can describe." },
    { id: "haus", t: "The golden house number", how: "earn", hint: "Win the competition with your house.", art: "house", d: "A small pin with the same design as the plate above your front door. The plate belongs to the house. The pin belongs to whoever filled in the form." },
    { id: "b750", t: "750 Jahre Berlin", how: "buy", from: "1987-mrt", art: "bearshield", d: "The birthday of the city, 1237 to 1987. Both halves are celebrating it, and both have had a pin made. If you put them side by side, the bears are looking away from each other." },
    { id: "planet", t: "Zeiss-Großplanetarium", how: "earn", hint: "Visit the planetarium after it opens.", art: "dome", d: "A souvenir from the opening year. On the back it says how many stars there are, and it does not say who counted them." },
    { id: "pflug", t: "Swords into Ploughshares", how: "swap", art: "patch", secret: 1, d: "A round patch of cloth, with a man who hammers a sword into a ploughshare. The statue was a Soviet gift to the United Nations. For wearing it on a sleeve, pupils here have been sent home from school." },
  ],
};
