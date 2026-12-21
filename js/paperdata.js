// ===================== Spoor D · W6b · de krant: wat erin staat =====================
// Echte kranten per tijdvak (titel, soort, wie hem las), met koppen die het spel zelf maakt. Geen citaten uit echte
// artikelen, geen echte journalisten. era: 1 = 1961–62, 2 = 1976–77, 3 = 1983–89, 4 = 1992.

// ---------- welke kranten, waar ----------
// [id, titel, onderregel]
export const PAPERS = {
  office: { 1: [["nd", "Neues Deutschland", "Organ of the Central Committee of the SED"], ["bz", "Berliner Zeitung", "the capital's morning paper"]],
    2: [["nd", "Neues Deutschland", "Organ of the Central Committee of the SED"], ["bz", "Berliner Zeitung", "the capital's morning paper"]],
    3: [["nd", "Neues Deutschland", "Organ of the Central Committee of the SED"], ["bz", "Berliner Zeitung", "the capital's morning paper"]] },
  home: { 1: [["bz", "Berliner Zeitung", "delivered with the milk"], ["bza", "BZ am Abend", "the evening paper, from the kiosk"]],
    2: [["bz", "Berliner Zeitung", "delivered with the milk"], ["bza", "BZ am Abend", "the evening paper, from the kiosk"]],
    3: [["bz", "Berliner Zeitung", "delivered with the milk"], ["bza", "BZ am Abend", "the evening paper, from the kiosk"]],
    4: [["bz", "Berliner Zeitung", "same name, new owners"], ["kur", "Berliner Kurier", "the old BZ am Abend, renamed"], ["bild", "Bild", "Berlin edition, from the West"]] },
};

// ---------- voorpagina Neues Deutschland, als het nieuws van de maand geen ND-regel heeft ----------
export const ND_FRONT = {
  1: ["Working people of the capital thank the fighting groups for securing the state border",
    "The harvest brigades of Bezirk Potsdam report the grain in, two days ahead of the plan",
    "A delegation from Ghana visits a heavy machinery works in Magdeburg and studies the lathes",
    "Teachers in Berlin pledge to give every pupil a firm class standpoint",
    "The Volkskammer receives letters of thanks from hundreds of brigades and residential areas"],
  2: ["The unity of economic and social policy is bearing fruit, says the Central Committee",
    "New flats handed over in Berlin: the families receive their keys with flowers and a speech",
    "A combine in Bitterfeld fulfils its annual plan in November and pledges more for December",
    "A delegation from Mozambique is welcomed at Schönefeld with flags and a children's choir",
    "The workers of the Elektro-Apparate-Werke Treptow send their greetings to the Party"],
  3: ["Peace must be secured: the citizens of the GDR stand firmly behind the policy of the Party",
    "The Kombinat Mikroelektronik reports new successes in the key technologies",
    "Housing construction in Marzahn and Hellersdorf: another ten thousand flats in the plan",
    "A delegation from Ethiopia studies the experience of a cooperative farm in Mecklenburg",
    "Forty thousand Berliners take part in the voluntary Mach-mit competition this spring"],
};
// per maand een eigen kop (alleen waar het echt zo was); anders ND_FRONT
export const ND_MONTH = {   // [vanaf dag, kop]
  "1961-aug": [14, "Reliable protection for our Republic: the sector border is secured"],
  "1962-jan": [25, "The Volkskammer passes the law on general conscription"],
  "1976-apr": [24, "The Palast der Republik is handed over to the people"],
  "1976-mei": [19, "The IX Party Congress meets in the Palast der Republik"],
  "1989-okt": [7, "Forty years of the GDR: the people celebrate its Republic"],
};

// ---------- binnenin: korte stukjes ----------
export const INSIDE = {
  1: ["Sport: the Oberliga results, and a long report on a cycling race in which the GDR team came first.",
    "Letters to the editor: a pensioner in Köpenick thanks the Volkspolizei for finding her bicycle.",
    "Culture: a new production of Brecht at the Berliner Ensemble is praised for its clarity.",
    "From the capital: the HO department store on Alexanderplatz has nylon blouses this week, while stocks last.",
    "Weather: cloudy, later rain from the west. The forecast does not say what else comes from the west."],
  2: ["Sport: the Oberliga results, then a full page on the Olympic team and its medals.",
    "Letters to the editor: a reader in Lichtenberg asks when his estate will get its promised shop. The editors reply.",
    "Culture: a DEFA film about a young engineer is recommended to every brigade.",
    "From the capital: a new Kaufhalle opens in Friedrichshain, and the queue is described as orderly.",
    "Weather: changeable, mild for the time of year. The Spree is low."],
  3: ["Sport: the Oberliga results. Men in Prenzlauer Berg read the table and keep their opinions about BFC Dynamo to themselves.",
    "Letters to the editor: a woman in Pankow thanks her brigade for a holiday place on the Baltic.",
    "Culture: an exhibition of young painters at the Altes Museum is called mature and optimistic.",
    "From the capital: new flats in Hellersdorf, with a photograph of a family carrying a rubber plant into one of them.",
    "Weather: overcast, the air heavy with coal smoke. The paper calls it hazy."],
};

// ---------- BZ am Abend: kleine advertenties (woningruil, onderdelen, kennismaking) ----------
export const ADS = {
  1: ["Swap: one room with kitchen, Prenzlauer Berg, stove heating, for anything with a bath. Offers under 4711.",
    "Wanted: pram, good condition. Will pay well or offer a radio in exchange.",
    "Lost on the 46 tram: a brown handbag with a ration card in it. Reward."],
  2: ["Swap: two rooms, Prenzlauer Berg, outside toilet, for one room with bath in Marzahn. Offers under 3388.",
    "Wanted: four tyres for a Trabant 601. Write with a price, or without.",
    "Divorced man, 41, non-smoker, own flat, seeks a woman with a sense of humour. Photo welcome."],
  3: ["Swap: three rooms, Altbau, coal, for two rooms new build with central heating. Anything considered.",
    "Wanted: exhaust for a Wartburg 353, also a garage in Prenzlauer Berg. Offers under 2061.",
    "Sell: a cassette recorder, little used, and a set of encyclopaedias, complete except for volume K."],
  4: ["Sell: Trabant 601, blue, 9 years old, 400 DM or nearest offer. It runs.",
    "Wanted: a lawyer for questions of property. Owners from the West are asking about our house.",
    "Job seekers' club meets Tuesdays in the old FDJ hall. Coffee free."],
};

// ---------- pagina 6 · uit de hoofdstad: jouw werk, zoals het er in de krant uitziet ----------
// {who} = „a fitter, Horst K., 34“; {street}; {case}
export const P6 = {
  arrest: {
    1: "Vigilance pays: residents of {street} helped the security organs arrest {who}. He is accused of helping others to leave the Republic illegally.",
    2: "Vigilance pays: with the help of residents of {street}, {who} has been taken into custody. He is said to have spread writings hostile to the state.",
    3: "Vigilance pays: residents of {street} drew attention to {who}, who has been arrested. He is accused of contacts with hostile centres in the West.",
  },
  solved: "Cleared up: the case of {case} in Prenzlauer Berg is closed. The paper thanks the alert residents of the district. It does not mention anybody else.",
  wrong: "Cleared up: the case of {case} in Prenzlauer Berg is closed. The paper names the culprit's street and thanks his neighbours.",
  none: {
    1: ["The house community of a building in Prenzlauer Berg cleared its yard of rubble on Sunday, without pay.",
      "In Prenzlauer Berg a Konsum shop has new opening hours, for the convenience of shift workers.",
      "A brigade from the gasworks in Dimitroffstraße has adopted a kindergarten in Kollwitzstraße."],
    2: ["A house in Prenzlauer Berg wins a Mach-mit certificate for its window boxes and its wall newspaper.",
      "The Colosseum cinema on Schönhauser Allee shows a Soviet film for a week, by popular demand.",
      "Volunteers of the Nationale Front plant forty young limes in Prenzlauer Berg."],
    3: ["The pensioners of a house in Prenzlauer Berg have painted their stairwell themselves, with paint from three different shops.",
      "In Prenzlauer Berg a Kaufhalle has had oranges, and the paper reports it as a success of the plan.",
      "A Subbotnik in Prenzlauer Berg: two hundred residents, three lorries of rubbish, one brass band."],
  },
};
// wat er níet in staat, al deed je het wel
export const NOT_IN = {
  zers: "There is nothing about the work you did on a certain person this month. That kind of work never appears in a newspaper. That is the point of it.",
  bug: "There is nothing about a microphone in a flat in your district. Nobody would print it, and the people who live there will never read about it.",
  none: "You have not listened to the other side this month. So you cannot tell what is missing from these pages, and that is how it is meant to work.",
};

// ---------- 1992: de dossiers ----------
export const DOSS = {
  bz: ["Since 2 January anyone may apply to read their own Stasi file. The Gauck authority has received hundreds of thousands of applications.",
    "A civil rights campaigner has learned from her file that her husband reported on her for years. He has moved out.",
    "The Brandenburg premier is under pressure over his contacts with the Stasi when he worked for the church. He says they were his duty.",
    "Former officers of the Kreisdienststelle Prenzlauer Berg are meeting once a month in a pub. They would rather not be photographed.",
    "Readers ask the paper whether they should read their files. The paper prints both answers, and the letters keep coming."],
  kur: ["Your neighbour was watching you: how to find out what your file says, in five easy steps.",
    "Pensioners in Prenzlauer Berg can't pay the new rents. The landlord lives in Hamburg and has never seen the house.",
    "A former Stasi officer now sells insurance in Marzahn. His customers did not know, and some of them did not mind."],
  bild: ["STASI SPY ON THE STAIRS: he wrote down when she came home, for eleven years!",
    "THE POET WAS AN INFORMER: Prenzlauer Berg in shock as friends read their files",
    "EX-STASI MAJOR NOW DRIVES A TAXI: ‘I only did my job’",
    "THEY OPENED OUR LETTERS: a family from Weißensee tells all"],
};
export const OWN92 = {   // wat je in 1992 met de krant voelt
  bz: "Somewhere in this paper, one day, there may be a name you know. You read every page before you can stop.",
  kur: "Katrin reads the rent page first. Then she folds the paper so that the Stasi page is on the inside.",
  bild: "You buy it at the kiosk and read it on the bench, so that nobody at home sees you choose it.",
};
