// ===================== Spoor D · W6a · televisie en radio thuis: wat er op is =====================
// Echte formats per tijdvak (titel, zender, ruwe tijd, dag), met inhoud die het spel er zelf in zet (gegenereerd uit
// tijdvak, maand en jouw stand). Geen songteksten, geen citaten van echte presentatoren: alleen omschrijvingen.
// era: 1 = 1961–62, 2 = 1976–77, 3 = 1983–89, 4 = 1992.  wd: 0 = zondag … 6 = zaterdag.  y0/y1: jaargrenzen.
// k: news | kids | crime | show | sat | sport | film | music | talk | test.  west: verboden voor jou (vóór 1992).

// ---------- zenders ----------
export const TV_CH = {
  1: [["dff", "DFF", "Deutscher Fernsehfunk"], ["ard", "ARD", "first programme, from the West"]],
  2: [["ddr1", "DDR 1", "Fernsehen der DDR"], ["ddr2", "DDR 2", "second programme"], ["ard", "ARD", "from the West"], ["zdf", "ZDF", "from the West"]],
  3: [["ddr1", "DDR 1", "Fernsehen der DDR"], ["ddr2", "DDR 2", "second programme"], ["ard", "ARD", "from the West"], ["zdf", "ZDF", "from the West"]],
  4: [["ard", "ARD", "first programme"], ["zdf", "ZDF", "second programme"], ["orb", "ORB", "Brandenburg, new this year"], ["rtl", "RTL plus", "private, from Cologne"]],
};
export const RADIO_CH = {
  1: [["brf", "Berliner Rundfunk", "VHF"], ["rddr", "Radio DDR", "medium wave"], ["rias", "RIAS", "West Berlin"], ["sfb", "SFB", "West Berlin"]],
  2: [["brf", "Berliner Rundfunk", "VHF"], ["dt64", "Jugendstudio DT64", "youth programme on Radio DDR"], ["rias", "RIAS", "West Berlin"], ["mb", "Radio Mauerblick", "88,8 · West Berlin"]],
  3: [["brf", "Berliner Rundfunk", "VHF"], ["dt64", "Jugendstudio DT64", "youth programme on Radio DDR"], ["rias", "RIAS", "West Berlin"], ["mb", "Radio Mauerblick", "88,8 · West Berlin"]],
  4: [["rias", "RIAS", "Berlin"], ["dt64", "DT64", "still on the air"], ["brf", "Berliner Rundfunk", "91,4"]],
};
export const WEST_CH = new Set(["ard", "zdf", "rias", "sfb", "mb"]);

// ---------- televisie: avond (evening/night). Eerste die past per zender wint. ----------
export const TV_EVE = [
  // Oost
  { id: "sand", ch: ["dff", "ddr1"], t: "Unser Sandmännchen", at: "18.50", k: "kids", era: [1, 2, 3], part: ["evening"], fam: 1 },
  { id: "kanal", ch: ["dff", "ddr1"], t: "Der schwarze Kanal", at: "21.30", k: "sat", era: [1, 2, 3], wd: [1], y1: 1989 },
  { id: "kessel", ch: ["ddr1"], t: "Ein Kessel Buntes", at: "20.00", k: "show", era: [2, 3], wd: [6], every: 6, fam: 1 },
  { id: "polruf", ch: ["ddr1"], t: "Polizeiruf 110", at: "20.00", k: "crime", era: [2, 3], wd: [0], every: 4, fam: 1 },
  { id: "prisma", ch: ["ddr2", "dff"], t: "Prisma", at: "20.00", k: "talk", era: [2, 3], wd: [3], every: 2 },
  // W6d · verzonnen satireprogramma's (inv: 1; inhoud in satiretv.js). cond: alleen onder een voorwaarde, play: speel mee
  { id: "street", ch: ["dff", "ddr1"], t: "Unsere Straße", at: "20.00", k: "talk", era: [1, 2, 3], wd: [0, 3, 4, 6], inv: 1, cond: "arrest" },
  { id: "plan", ch: ["dff", "ddr1"], t: "Plan erfüllt!", at: "20.00", k: "show", era: [1, 2, 3], wd: [5], inv: 1, fam: 1, play: 1 },
  { id: "abv", ch: ["dff", "ddr1"], t: "Unser ABV", at: "20.00", k: "crime", era: [1, 2, 3], wd: [2], inv: 1, fam: 1 },
  { id: "cook", ch: ["dff", "ddr2"], t: "Kochen mit dem, was da ist", at: "18.00", k: "show", era: [1, 2, 3], wd: [4], inv: 1, fam: 1, part: ["evening"] },
  { id: "ak", ch: ["dff", "ddr1"], t: "Aktuelle Kamera", at: "19.30", k: "news", era: [1, 2, 3] },
  { id: "ddr2film", ch: ["ddr2"], t: "Feature film", at: "20.00", k: "film", era: [2, 3] },
  // West
  { id: "sport", ch: ["ard"], t: "Sportschau", at: "18.00", k: "sport", era: [1, 2, 3, 4], wd: [6], part: ["evening"] },
  { id: "wort", ch: ["ard"], t: "Das Wort zum Sonntag", at: "late", k: "talk", era: [1, 2, 3, 4], wd: [6], part: ["night"] },
  { id: "linden", ch: ["ard"], t: "Lindenstraße", at: "18.40", k: "show", era: [3, 4], wd: [0], y0: 1986, part: ["evening"], fam: 1 },
  { id: "wetten", ch: ["zdf"], t: "Wetten, dass..?", at: "20.15", k: "show", era: [3, 4], wd: [6], y0: 1981, every: 6, fam: 1 },
  { id: "kennz", ch: ["zdf"], t: "Kennzeichen D", at: "21.00", k: "talk", era: [2, 3], wd: [3], every: 2 },
  { id: "dalli", ch: ["zdf"], t: "Dalli Dalli", at: "19.30", k: "show", era: [2, 3], wd: [4], y1: 1986, every: 4, fam: 1 },
  { id: "dallas", ch: ["ard"], t: "Dallas", at: "21.45", k: "film", era: [3], wd: [2], y0: 1981, fam: 1 },
  { id: "ads", ch: ["ard"], t: "The advertisements", at: "19.50", k: "talk", era: [1, 2, 3], wd: [1, 5], inv: 1, part: ["evening"] },
  { id: "experts", ch: ["ard"], t: "Die Ostexperten", at: "21.00", k: "talk", era: [1, 2, 3, 4], wd: [3], inv: 1 },
  { id: "tsch", ch: ["ard"], t: "Tagesschau", at: "20.00", k: "news", era: [1, 2, 3, 4] },
  { id: "heute", ch: ["zdf"], t: "heute", at: "19.00", k: "news", era: [2, 3, 4] },
  // 1992
  { id: "sand92", ch: ["orb"], t: "Unser Sandmännchen", at: "18.50", k: "kids", era: [4], part: ["evening"], fam: 1 },
  { id: "orb", ch: ["orb"], t: "Regional news", at: "19.30", k: "news", era: [4] },
  { id: "preis", ch: ["rtl"], t: "Der Preis ist heiß", at: "evening", k: "show", era: [4], fam: 1 },
];
// overdag en 's ochtends: testbeeld (Oost), schooltelevisie of niets
export const TV_DAY92 = { ard: "A breakfast programme, with a presenter who is much too awake.", zdf: "A morning magazine about gardening, then the news." };
export const TV_DAY = {
  dff: "The test card, and a tone that makes the dog leave the room.", ddr1: "Schools television: a lesson on the chemistry of brown coal, then the test card.",
  ddr2: "The test card. The second programme starts in the evening.", ard: "A test card from the West, with a different tone. The programme starts in the afternoon.",
  zdf: "Nothing yet but a clock and the ZDF logo.", orb: "A test card with a red eagle on it.", rtl: "A cookery programme, with an audience that applauds the onions.",
};

// ---------- radio per dagdeel ----------
export const RADIO = [
  { id: "insul", ch: ["rias"], t: "Die Insulaner", k: "sat", era: [1], wd: [6], part: ["evening", "night"] },
  { id: "schlager", ch: ["rias"], t: "Schlager der Woche", k: "music", era: [1, 2], wd: [0] },
  { id: "dt64", ch: ["dt64"], t: "Jugendstudio DT64", k: "music", era: [2, 3], part: ["evening", "night"] },
  { id: "dt64", ch: ["dt64"], t: "DT64", k: "music", era: [4], part: ["day", "evening", "night"] },
  { id: "mb", ch: ["mb"], t: "Radio Mauerblick", k: "sat", era: [2, 3] },
  { id: "riasnews", ch: ["rias"], t: "RIAS news", k: "news", era: [1, 2, 3, 4] },
  { id: "sfb", ch: ["sfb"], t: "SFB, the evening programme", k: "music", era: [1] },
  { id: "brf", ch: ["brf", "rddr"], t: "News on the hour", k: "news", era: [1, 2, 3, 4] },
  { id: "dt64m", ch: ["dt64"], t: "DT64", k: "music", era: [2, 3, 4] },
];

// ---------- de inhoud: bouwstenen per tijdvak ----------
export const AK_LEAD = {
  1: ["The workers of the Schwedt oil works pledge to finish their section of the pipeline ahead of plan.",
    "The harvest brigades of the Bezirk Frankfurt (Oder) report the potatoes in, despite the rain.",
    "The newsreader thanks the members of the armed forces for securing the state border on 13 August.",
    "A delegation from Guinea visits a textile combine in Karl-Marx-Stadt and admires the looms."],
  2: ["The Party congress in the new Palast der Republik closes with unanimous agreement.",
    "Housing construction in Berlin: the first cranes stand on the new Marzahn site, and the plan is on schedule.",
    "The Leuna works report a new record in output, thanks to a suggestion from a fitter.",
    "The General Secretary receives a delegation from Angola. Both sides express full agreement."],
  3: ["The General Secretary receives a delegation from Mozambique. Both sides express full agreement.",
    "The microelectronics combine in Erfurt reports progress with its memory chips.",
    "Housing construction in Marzahn: another eight hundred flats handed over before schedule.",
    "The spring sowing is under way in all Bezirke, and the plan is being exceeded."],
};
export const KANAL = {
  1: ["a clip from a West Berlin news programme about people climbing out of windows on Bernauer Straße", "a clip of a West German minister at a party conference, slowed down a little"],
  2: ["a clip about unemployment in the Ruhr, with long shots of empty factory gates", "a clip from a West German talk show about the Wall, with the sound turned down for the answers"],
  3: ["a clip about homeless people in Hamburg, then a clip about rockets", "a clip from a West German news programme about East German refugees, stopped halfway"],
};
export const PRISMA = {
  2: ["spare parts for washing machines that nobody can find", "children's shoes in sizes nobody's children wear", "the tiles that every bathroom in Berlin is waiting for"],
  3: ["exhaust pipes for the Trabant", "the queue for repairs at a television workshop in Lichtenberg", "a lift in Marzahn that has been broken since the spring"],
};
export const POLRUF = {
  crime: ["the theft of forty litres of paint from a building site", "a burglary at a holiday camp on the Baltic", "a missing brigade cash box", "a fire in a garden colony"],
  twist: ["is a respected brigade leader who wanted a dacha", "turns out to be the victim's own brother-in-law", "has an aunt in the West who sends parcels", "gives himself up in the last five minutes"],
};
export const KESSEL = [
  "a Schlager singer from Hungary, a dance troupe in silver, and a comedian who tells a joke about the Trabant",
  "a choir of the Volksarmee, a guest star from the West who mimes to his own record, and an acrobat on a unicycle",
  "a rock band from Berlin playing their quietest song, a ballet in feathers, and a magician who loses a dove",
];
export const SANDV = ["a helicopter", "a sleigh pulled by reindeer", "a little rocket", "a motorbike with a sidecar", "a hot-air balloon", "a paddle steamer"];
export const SANDS1 = ["a little bear learns to tie his shoelaces", "a hedgehog shares his apples with a hare who has none"];
export const SANDS = ["Herr Fuchs and Frau Elster argue about who owns a pine cone", "Pittiplatsch hides from the bath", "Moppi the dog learns to wait for the green light", "Schnatterinchen counts the stars and loses count"];
export const WETTEN = ["a man from Lower Saxony bets that he can name forty tractors by the sound of their engines",
  "a schoolgirl from Kassel bets that she can stack twenty eggs on top of each other",
  "a fire brigade from the Saarland bets that it can open a beer bottle with a digger"];
export const DT64 = {
  2: ["the Puhdys, then Karat, then a record from the West that the presenter introduces very carefully", "a phone-in about apprenticeships, then a long song by City", "the youth hit parade, read out with the votes from every Bezirk"],
  3: ["Silly, then Pankow, then a song from England that the presenter calls ‘our friends from the island’", "a phone-in about army service, then an hour of the new wave", "the youth hit parade, with a British synth band at number three"],
  4: ["a discussion about whether DT64 should be allowed to keep its frequency, then the Puhdys", "a phone-in about rents in Prenzlauer Berg, then an hour of techno"],
};
export const RIAS_MUSIC = ["dance music from a hotel in Wannsee", "a hit parade read out by a man who sounds amused by all of it", "jazz from a club in Charlottenburg"];
export const INSUL = ["The cabaret of the islanders: a sketch about two housewives on either side of the wire, shouting recipes across the death strip.",
  "The cabaret of the islanders: a sketch about a Volkspolizist who is ordered to guard a wall from himself."];
export const NEWS92 = ["The Gauck authority reports thousands of applications to read Stasi files in its first week.",
  "The Treuhand announces the sale of another factory, and the end of eight hundred jobs.",
  "Bonn argues about the cost of unity. Somebody says a number with twelve zeroes."];
export const RTL92 = ["Contestants guess the price of a fridge, a sofa and a holiday on Mallorca. A woman from Cottbus wins the fridge.",
  "A contestant from Leipzig guesses the price of a car to within forty marks, and the audience screams."];
