// ===================== DATA: Akte — East Berlin 1983–1989 =====================
// All in-game text is English. German only for period terms (IM, Zersetzung, Kaufhalle, ...).

// Beurten: vier per jaar, extra beurten in 1987 en in de herfst van 1989 (32 in totaal).
// Elke beurt hoort bij een echte gebeurtenis; datums gecontroleerd met webbronnen (zie ROADMAP.md, fase 3).
// first = begin jaardoel, review = jaarbeoordeling, winter = sneeuw/kachelrook, flight = vluchtgolf, late = geen losse gebeurtenissen
const tu = (y, m, key, o = {}) => ({ y, label: `${m} ${y}`, key, ...o });
export const TURNS = [
  tu(1983, "March", "1983-mrt", { first: true, winter: true }),
  tu(1983, "June", "1983-jun"),
  tu(1983, "September", "1983-sep"),              // 24 sept.: Schwerter zu Pflugscharen in Wittenberg
  tu(1983, "December", "1983-dec", { review: true, winter: true }), // 12 dec.: arrestatie Bohley en Poppe
  tu(1984, "March", "1984-mrt", { first: true, winter: true }),     // uitreisgolf, ±40.000 in 1984
  tu(1984, "June", "1984-jun"),                    // 27 juni: Ständige Vertretung gesloten
  tu(1984, "September", "1984-sep"),
  tu(1984, "December", "1984-dec", { review: true, winter: true }),
  tu(1985, "March", "1985-mrt", { first: true, winter: true }),     // 11 maart: Gorbatsjov
  tu(1985, "June", "1985-jun"),
  tu(1985, "September", "1985-sep"),
  tu(1985, "December", "1985-dec", { review: true, winter: true }),
  tu(1986, "March", "1986-mrt", { first: true, winter: true }),
  tu(1986, "May", "1986-mei"),                     // 26 april: Tsjernobyl
  tu(1986, "September", "1986-sep"),               // 2 sept.: Umwelt-Bibliothek in de Zionskirche
  tu(1986, "December", "1986-dec", { review: true, winter: true }),
  tu(1987, "March", "1987-mrt", { first: true, winter: true }),
  tu(1987, "June", "1987-jun"),                    // 6–8 juni: Concert for Berlin bij de Rijksdag
  tu(1987, "September", "1987-sep"),               // 7–11 sept.: Honecker in de Bondsrepubliek
  tu(1987, "October", "1987-okt"),                 // 17 okt.: skinheads in de Zionskirche
  tu(1987, "November", "1987-nov", { review: true, winter: true }), // 24/25 nov.: inval Umwelt-Bibliothek
  tu(1988, "January", "1988-jan", { first: true, winter: true }),   // 17 jan.: Liebknecht-Luxemburg
  tu(1988, "April", "1988-apr"),
  tu(1988, "July", "1988-jul"),                    // 19 juli: Springsteen in Weißensee
  tu(1988, "November", "1988-nov", { review: true, winter: true }), // 19 nov.: Sputnik geschrapt
  tu(1989, "February", "1989-feb", { first: true, winter: true }),  // 5 feb.: Chris Gueffroy
  tu(1989, "May", "1989-mei"),                     // 7 mei: gemeenteraadsverkiezingen
  tu(1989, "August", "1989-aug", { flight: true }),  // 19 aug.: Paneuropees picknick
  tu(1989, "September", "1989-sep", { flight: true }), // 9/10 sept.: Neues Forum, 11 sept.: Hongarije open
  { y: 1989, label: "7 October 1989", key: "1989-okt", late: true },
  { y: 1989, label: "4 November 1989", key: "1989-nov4", late: true, winter: true },
  { y: 1989, label: "9 November 1989", key: "1989-nov", late: true, winter: true },
];
export const turnIndex = key => TURNS.findIndex(t => t.key === key);

// ---------- Nieuws per beurt (fase 3C) ----------
// Alleen controleerbare feiten, als omschrijving (geen verzonnen letterlijke koppen). Bronnen: ROADMAP.md, fase 3C.
// src: wie het brengt. ND = Neues Deutschland, AK = Aktuelle Kamera (DDR-tv, 19.30 uur), RIAS/ARD = westelijke zenders.
export const NEWS = {
  "1983-mrt": [["ND", "The Karl Marx Year: 14 March marks a hundred years since Marx's death. Ceremonies on every front page."], ["RIAS", "1983 is also a Luther year in the GDR: 500 years since his birth, and the state is taking part."]],
  "1983-jun": [["RIAS", "Bonn guarantees a loan of one billion Deutschmarks to the GDR (29 June), brokered by Franz Josef Strauß."]],
  "1983-sep": [["ND", "The TASS version: a Soviet fighter stopped an ‘intruder’ over Sakhalin (1 September). Western radio: a Korean airliner, 269 dead."]],
  "1983-dec": [["ARD", "The Bundestag votes to station US Pershing II missiles in West Germany (22 November)."], ["AK", "Aktuelle Kamera reports Soviet countermeasures: new missiles on GDR soil."]],
  "1984-mrt": [["RIAS", "Since January the GDR has been letting exit applicants go by the thousand. By the end of the year it will be around 40,000."], ["ND", "Front page: the Leipzig Spring Fair."]],
  "1984-jun": [["ND", "Following Moscow's lead, the GDR is staying away from the Los Angeles Olympics (announced 10 May)."], ["ARD", "East Germans refuse to leave Bonn's Permanent Mission. It closes to visitors (27 June)."]],
  "1984-sep": [["RIAS", "Honecker's planned visit to West Germany has been called off (4 September)."]],
  "1984-dec": [["RIAS", "On the inner German border the last SM-70 automatic firing devices are taken down before the end of the year."]],
  "1985-mrt": [["AK", "Konstantin Chernenko is dead. Mikhail Gorbachev is the new General Secretary in Moscow (11 March)."], ["RIAS", "A US liaison officer, Major Arthur Nicholson, is shot dead by a Soviet sentry near Ludwigslust (24 March)."]],
  "1985-jun": [["ARD", "On the Glienicke Bridge, 23 prisoners of the East are exchanged for four agents held in the West (11 June)."]],
  "1985-sep": [["RIAS", "Hansjoachim Tiedge, a group leader in West German counter-espionage in Cologne, has defected to the GDR (19 August)."]],
  "1985-dec": [["ND", "Honecker back from a friendship visit to Poland (mid-December)."]],
  "1986-mrt": [["ND", "Preparations for the XI Party Congress of the SED, 17–21 April. Every factory reports its pledges."]],
  "1986-mei": [["ND", "A short TASS report: an accident at the Chernobyl power station (26 April)."], ["ND", "Bonn and East Berlin sign a cultural agreement (6 May)."]],
  "1986-sep": [["AK", "Factory militia parade for the 25th anniversary of the Wall, 13 August."]],
  "1986-dec": [["ND", "The Volkskammer passes the Five-Year Plan 1986–1990: more than a million flats to be built or modernised (27 November)."]],
  "1987-mrt": [["ND", "Berlin is 750 years old. Celebrations all year, in both halves of the city."]],
  "1987-jun": [["RIAS", "At the Brandenburg Gate, US President Reagan calls on Gorbachev to tear down this wall (12 June)."]],
  "1987-sep": [["AK", "Honecker in Bonn: a red carpet, both German flags, both anthems (7 September)."]],
  "1987-okt": [["ND", "The amnesty for the 38th anniversary is releasing thousands of prisoners. The death penalty was abolished in July."]],
  "1987-nov": [["RIAS", "In Moscow, Gorbachev calls Stalin's crimes ‘unpardonable’ on the eve of the 70th anniversary of the revolution (2 November)."]],
  "1988-jan": [["AK", "Preparations for the annual Liebknecht–Luxemburg march on Sunday 17 January."]],
  "1988-apr": [["RIAS", "The church press is being censored as never before: issue after issue of the Protestant weeklies is held back."], ["ND", "After Honecker's talks with Bishop Leich on 3 March, ND printed only a shortened version of the bishop's speech."]],
  "1988-jul": [["ND", "Border adjustment in Berlin: the Lenné triangle passes to West Berlin (1 July)."]],
  "1988-nov": [["ND", "Sputnik, the Soviet digest, has been ‘removed from the postal list’ (19 November)."], ["RIAS", "Four pupils of the Carl von Ossietzky school in Pankow were expelled on 30 September over a wall newspaper."]],
  "1989-feb": [["AK", "Honecker in January: the Wall will still be standing in 50 and even in 100 years."]],
  "1989-mei": [["ARD", "Hungary begins dismantling the fence on its border with Austria (2 May)."], ["ND", "Local elections on Sunday 7 May."]],
  "1989-aug": [["ND", "The Volkskammer approved Beijing's crackdown on Tiananmen Square (8 June)."], ["RIAS", "Hundreds of East Germans walk into Austria at a ‘Pan-European picnic’ near Sopron (19 August)."]],
  "1989-sep": [["RIAS", "Hungary opens its border to GDR citizens (11 September). Thousands are driving west."]],
  "1989-okt": [["ND", "Forty years of the GDR: FDJ torchlight parade on Unter den Linden (6 October)."], ["ARD", "Special trains take the refugees from the Prague embassy across the GDR to the West (1 and 4 October)."]],
  "1989-nov4": [["AK", "Honecker has resigned (18 October). Egon Krenz is the new General Secretary."]],
  "1989-nov": [["AK", "Live, just before 19:00: Günter Schabowski reads out new travel rules. ‘Immediately, without delay.’"]],
};
export const NEWS_SRC = { ND: "Neues Deutschland", AK: "Aktuelle Kamera", RIAS: "RIAS (West Berlin radio)", ARD: "ARD (West German TV)", DT64: "DT64" };
TURNS.forEach(t => { t.news = NEWS[t.key] || []; });

// Feestdagen en vaste data per maand (DDR). Op de kalender en in de briefing.
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const monthOf = T => MONTHS.findIndex(m => T.label.includes(m)) + 1;
export const HOLIDAYS = {
  1: "Second Sunday: march to the graves of Liebknecht and Luxemburg",
  3: "8 March: International Women's Day · Leipzig Spring Fair",
  5: "1 May: Day of the Workers, parade · 8 May: Day of Liberation",
  6: "1 June: International Children's Day",
  8: "13 August: anniversary of the ‘Antifascist Protection Wall’",
  9: "1 September: World Peace Day · second Sunday: Victims of Fascism",
  10: "7 October: Day of the Republic",
  11: "7 November: anniversary of the October Revolution",
  12: "Christmas. Westpakete in every stairwell",
};
// Spandoek op de Plattenbau, per jaar
export const SLOGANS = { 1983: ["KARL-MARX-", "JAHR", "1983"], 1984: ["35 JAHRE", "DDR"], 1985: ["40. JAHRES-", "TAG DER", "BEFREIUNG"], 1986: ["XI.", "PARTEITAG", "DER SED"], 1987: ["750", "JAHRE", "BERLIN"], 1988: ["ALLES", "ZUM WOHLE", "DES", "VOLKES"], 1989: ["40", "JAHRE", "DDR"] };

// ---------- Verbanden tussen bewoners (prikbord) ----------
// Elk verband hoort bij een kenmerk: ontdek je het kenmerk, dan kan het verband (draad) zichtbaar worden.
export const LINKS = {
  affaire: { l: "affair with", col: "#c42a1f" },
  schulden: { l: "owes money to", col: "#8a5a00" },
  zwart: { l: "swaps West marks with", col: "#2f6a1c" },
  samizdat: { l: "passes banned books to", col: "#1f4f86" },
  milieu: { l: "in the same environmental group as", col: "#3f7a2a" },
  kerk: { l: "in Pastor Kühn's circle with", col: "#6a3a8a" },
  punk: { l: "plays in a band with", col: "#222" },
  westfam: { l: "shares Westpakete with", col: "#9a6a00" },
};
export function makeLinks(people, seed) {
  const r = makeRng(seed + 7), pick = a => a[Math.floor(r() * a.length)];
  const out = [], has = (a, b, k) => out.some(l => l.k === k && ((l.a === a && l.b === b) || (l.a === b && l.b === a)));
  const add = (a, b, k) => { if (a && b && a !== b && !has(a.id, b.id, k)) out.push({ a: a.id, b: b.id, k, found: false, roll: {} }); };
  const adults = people.filter(p => !p.secretIM && p.id !== "thomas");
  people.forEach(p => {
    if (p.secretIM || p.family) return;
    if (p.traits.includes("affaire") && !out.some(l => l.k === "affaire" && (l.a === p.id || l.b === p.id))) {
      const q = pick(adults.filter(q => q !== p && q.sex !== p.sex && Math.abs(q.age - p.age) < 18 && !out.some(l => l.k === "affaire" && (l.a === q.id || l.b === q.id))));
      if (q) { if (!q.traits.includes("affaire")) q.traits.push("affaire"); add(p, q, "affaire"); }
    }
    if (p.traits.includes("schulden")) add(p, pick(adults.filter(q => q !== p && (q.traits.includes("zwart") || q.traits.includes("westfam")))) || pick(adults.filter(q => q !== p)), "schulden");
    if (p.traits.includes("zwart")) add(p, pick(adults.filter(q => q !== p && q.traits.includes("westfam"))), "zwart");
    ["samizdat", "milieu", "punk"].forEach(k => { if (p.traits.includes(k)) add(p, pick(adults.filter(q => q !== p && q.traits.includes(k))), k); });
    if (p.traits.includes("kerk") && p.id !== "kuehn") add(p, people.find(q => q.id === "kuehn"), "kerk");
  });
  // vaste verbanden tussen verhaalpersonages
  const S = id => people.find(p => p.id === id);
  if (S("jutta").traits.includes("milieu") && S("kuehn").traits.includes("milieu")) add(S("jutta"), S("kuehn"), "milieu");
  return out;
}
// Wat informanten nodig hebben (fase 3, ideeën)
export const NEEDS = {
  dm: "Westgeld for a holiday on the Black Sea",
  kaffee: "real coffee: Jacobs, from the West",
  flat: "a bigger flat, the waiting list is eleven years",
  study: "a university place for a son or daughter",
  silence: "your silence about something in their past",
};

export const RANKS = [
  // xp = ervaringspunten nodig voor deze rang (fase 3E: bevordering via ervaring, niet meer via de jaarbeoordeling)
  { id: "Leutnant", mk: 3, ims: 3, bugs: 1, xp: 0 },
  { id: "Oberleutnant", mk: 4, ims: 4, bugs: 2, xp: 80 },
  { id: "Hauptmann", mk: 5, ims: 6, bugs: 3, xp: 220 },
  { id: "Major", mk: 6, ims: 8, bugs: 4, xp: 420 },
  { id: "Oberstleutnant", mk: 7, ims: 10, bugs: 5, xp: 650 },
];

// Gebouwen in de wijk (grid x,z), type bepaalt 3D-model
export const BUILDINGS = [
  { id: "kollwitz", name: "Kollwitzstraße 12", kind: "altbau", x: -3, z: 0, color: 0xb59a7a, res: true, desc: "Altbau, five storeys, coal stoves, on the corner by Kollwitzplatz. You live here." },
  { id: "lychener", name: "Lychener Straße 40", kind: "altbau", x: -3, z: -2, color: 0x9a8f80, res: true, desc: "Grey Altbau north of Dimitroffstraße, with bullet holes from 1945 in the facade." },
  { id: "greif", name: "Plattenbau Greifswalder Str.", kind: "platte", x: 3, z: -2, color: 0xc9c3b4, res: true, desc: "WBS 70 Plattenbau, 120 flats. The lift works, sometimes." },
  { id: "dimi", name: "Plattenbau Dimitroffstraße", kind: "platte", x: 2, z: -2, color: 0xbdb8a8, res: true, desc: "New build from 1982 on the tram line. Thin walls." },
  { id: "kerk", name: "Zionskirche", kind: "kerk", x: -4, z: 2, color: 0x8e6e5a, work: true, desc: "Protestant church near the Wall. In the cellar: a ‘library’." },
  { id: "fabriek", name: "VEB Bergmann-Borsig", kind: "fabriek", x: 3, z: 2, color: 0x7d7468, work: true, desc: "Engineering works, 3,000 workers. A branch site at the edge of the district." },
  { id: "school", name: "EOS Carl von Ossietzky", kind: "school", x: 1, z: 1, color: 0xc4a36e, work: true, desc: "Extended secondary school (sixth form)." },
  { id: "kliniek", name: "Poliklinik Prenzlauer Berg", kind: "kliniek", x: 0, z: 1, color: 0xd6d2c4, work: true, desc: "GPs, dentists, always a queue. On Prenzlauer Allee." },
  { id: "cafe", name: "Café Mosaik", kind: "cafe", x: -2, z: -1, color: 0x6f5a4a, work: true, desc: "Artists, poets, smoke. Lots of smoke. Round the corner from Kollwitzplatz." },
  { id: "konsum", name: "Kaufhalle (Konsum)", kind: "konsum", x: 1, z: -1, color: 0xa7b1a0, work: true, desc: "If you see a queue, you join it." },
  { id: "mfs", name: "Kreisdienststelle MfS", kind: "mfs", x: 4, z: 0, color: 0x6a6d6a, desc: "Your office. No nameplate." },
];

// ---------- R3: het stratenplan (één raster voor 2D-kaart en 3D) ----------
// Schematisch maar naar het echte Prenzlauer Berg: -z = noord, de Muur (Bernauer Straße) aan de zuidkant van het beeld.
// Noord-zuidstraten op x = (i + 0.5) · CELL, i = -5 … 4 (west → oost); oost-weststraten op z = (j + 0.5) · CELL, j = -3 … 2 (noord → zuid).
export const STREET_V = ["Schönhauser Allee", "Husemannstr.", "Kollwitzstr.", "Knaackstr.", "Rykestr.", "Prenzlauer Allee", "Winsstr.", "Marienburger Str.", "Greifswalder Str.", "Storkower Str."];
// ten noorden van de Dimitroffstraße (Helmholtzkiez) heten drie straten anders
export const STREET_V_NORTH = { 1: "Lychener Str.", 2: "Schliemannstr.", 3: "Dunckerstr." };
export const STREET_H = ["Stargarder Str.", "Dimitroffstr.", "Sredzkistr.", "Wörther Str.", "Belforter Str.", "Metzer Str."];
export const WALL_STREET = "Bernauer Str.";
export const vName = (i, z) => (z < -1.5 * 9.5 && STREET_V_NORTH[i + 5]) || STREET_V[i + 5];
// bijzondere plekken op het raster (geen gewone huizenblokken)
export const LANDMARKS = [
  { id: "kplatz", name: "Kollwitzplatz", x: -2, z: 0, kind: "park", desc: "Chestnut trees, a sandpit, and Käthe Kollwitz in bronze (Gustav Seitz, 1958)." },
  { id: "wturm", name: "Wasserturm", x: -1, z: 1, kind: "tower", desc: "Berlin's first water tower, 1877. Everyone calls it ‘Dicker Hermann’." },
  { id: "jahn", name: "Jahn-Sportpark", x: -5, z: 1, kind: "stadium", desc: "Floodlights you can see from half the district. BFC Dynamo plays here." },
  { id: "thaelmann", name: "Ernst-Thälmann-Park", x: 4, z: -2, kind: "planet", desc: "New park and flats from 1986, with the Zeiss planetarium dome since October 1987." },
];


export const WORKPLACES = {
  kerk: { name: "Zionskirche", paper: "stencil paper from a church duplicator" },
  fabriek: { name: "VEB Bergmann-Borsig", paper: "carbon copy paper with a factory stamp" },
  school: { name: "EOS Carl von Ossietzky", paper: "lined school paper" },
  kliniek: { name: "Poliklinik", paper: "the backs of prescription forms" },
  cafe: { name: "Café Mosaik", paper: "beer mats and till roll" },
  konsum: { name: "Kaufhalle", paper: "brown wrapping paper" },
  uni: { name: "Humboldt-Universität", paper: "thin lecture paper" },
};

export const TYPEWRITERS = [
  { id: "tw1", label: "Erika typewriter, crooked ‘e’" },
  { id: "tw2", label: "Erika typewriter, ‘t’ punches through" },
  { id: "tw3", label: "Olympia typewriter, clogged ‘o’" },
  { id: "tw4", label: "Robotron typewriter, jumping ‘a’" },
];

export const TRAITS = {
  rias: { l: "Listens to RIAS and West German TV", dis: 4, sev: 0, law: "Tolerated. Half the country did it." },
  westfam: { l: "Has family in West Germany", lev: 2 },
  kerk: { l: "Active in the church congregation", dis: 10, sev: 0, law: "Allowed. Suspicious, not a crime." },
  ausreise: { l: "Considering an exit application", dis: 14, lev: 2, sev: 1, law: "§214: only if pushed publicly" },
  affaire: { l: "Having an extramarital affair", lev: 3 },
  schulden: { l: "Deep in debt", lev: 3 },
  zwart: { l: "Black-market dealing in West marks", lev: 3, sev: 2, law: "§ currency offence: West marks" },
  drank: { l: "Drinks too much", lev: 1 },
  kindstudie: { l: "Child wants to go to university", lev: 2 },
  milieu: { l: "Involved in an environmental group", dis: 20, sev: 2, law: "§107: hostile group" },
  vrede: { l: "Wears ‘Swords into Ploughshares’", dis: 14, sev: 1, law: "§220: disparaging the state" },
  samizdat: { l: "Distributes banned literature", dis: 25, sev: 3, law: "§106: incitement against the state" },
  vlucht: { l: "Talks about escaping", dis: 18, sev: 3, law: "§213: preparing Republikflucht" },
  punk: { l: "Goes to punk gigs", dis: 10, sev: 1, law: "§215: rowdyism" },
  loyaal: { l: "Committed SED member", dis: -25 },
  klager: { l: "Writes complaint letters (Eingaben)", dis: 6, sev: 0, law: "Allowed. Eingaben were a right." },
  tw1: { l: TYPEWRITERS[0].label, tw: 1 },
  tw2: { l: TYPEWRITERS[1].label, tw: 1 },
  tw3: { l: TYPEWRITERS[2].label, tw: 1 },
  tw4: { l: TYPEWRITERS[3].label, tw: 1 },
};
export const FAKEABLE = ["rias", "samizdat", "vlucht", "milieu", "zwart", "ausreise", "vrede", "punk"];

const FN_M = ["Uwe","Jörg","Frank","Ralf","Andreas","Holger","Steffen","Matthias","Bernd","Wolfgang","Rainer","Lutz","Detlef","Peter","Jens","Mario","Torsten","Gerd"];
const FN_F = ["Petra","Sabine","Kerstin","Heike","Birgit","Simone","Manuela","Ute","Monika","Gabi","Silke","Anja","Katja","Doris","Ines","Karin","Elke","Martina"];
const LN = ["Müller","Schmidt","Krüger","Hoffmann","Lehmann","Neumann","Schwarz","Zimmermann","Braun","Hartmann","Lange","Werner","Krause","Meier","Wolf","Fiedler","Seidel","Köhler","Pietsch","Ziegler","Böhme","Winkler","Lorenz","Jahn","Hahn","Kaiser","Frenzel","Engel"];
const JOBS = {
  kerk: ["sexton","deacon","organist","church worker"],
  fabriek: ["lathe operator","welder","fitter","engineer","draughtsman","shift foreman"],
  school: ["Russian teacher","maths teacher","PE teacher","school secretary"],
  kliniek: ["nurse","dentist","GP","lab assistant"],
  cafe: ["waitress","cook","barman","poet (unlicensed)","painter"],
  konsum: ["cashier","shelf stacker","store manager"],
  uni: ["philosophy student","biology student","teaching assistant"],
};

// Vaste verhaalpersonages (R1): naam, leeftijd, baan en karakter liggen vast.
// Geheimen worden per save geloot: `core` = hoort bij wie ze zijn (dominee → kerk), `pool` = wat ze kúnnen verbergen.
// `temper` = basis-dwarsheid van het karakter, `loyal` = basis-trouw.
export const STORY_PEOPLE = [
  { id: "brandt", fn: "Dieter", ln: "Brandt", age: 34, sex: "m", job: "car mechanic", work: "fabriek", home: "lychener", core: [], pool: ["rias", "drank", "schulden", "zwart", "affaire", "westfam", "ausreise"], temper: 12, loyal: 40 },
  { id: "kuehn", fn: "Martin", ln: "Kühn", age: 46, sex: "m", job: "pastor", work: "kerk", home: "kollwitz", core: ["kerk"], pool: ["milieu", "vrede", "samizdat", "affaire", "klager", "westfam"], temper: 25, loyal: 10 },
  { id: "anna", fn: "Anna", ln: "Weiss", age: 22, sex: "f", job: "medical student", work: "uni", home: "greif", core: ["ausreise"], pool: ["westfam", "rias", "samizdat", "affaire", "milieu", "vrede"], temper: 10, loyal: 20 },
  { id: "herta", fn: "Herta", ln: "Schulz", age: 58, sex: "f", job: "caretaker", work: "konsum", home: "greif", core: ["kindstudie"], pool: ["loyaal", "westfam", "schulden", "zwart", "drank", "klager"], temper: 0, loyal: 60 },
  { id: "lena", fn: "Lena", ln: "Vogt", age: 41, sex: "f", job: "nurse", work: "kliniek", home: "dimi", core: ["westfam"], pool: ["klager", "ausreise", "affaire", "kerk", "rias", "schulden"], temper: 10, loyal: 35 },
  { id: "richter", fn: "Klaus", ln: "Richter", age: 45, sex: "m", job: "history teacher", work: "school", home: "dimi", core: [], pool: ["kerk", "vrede", "samizdat", "rias", "affaire", "drank", "loyaal"], temper: 12, loyal: 30 },
  { id: "jutta", fn: "Jutta", ln: "Lang", age: 38, sex: "f", job: "architect", work: "cafe", home: "kollwitz", core: [], pool: ["samizdat", "milieu", "vrede", "affaire", "westfam", "ausreise"], temper: 20, loyal: 10 },
  { id: "thomas", fn: "Thomas", ln: "", age: 36, sex: "m", job: "engineer — your brother", work: "fabriek", home: "lychener", traits: ["rias", "klager"], dis: 15, loyal: 40, family: true },
  { id: "pohl", fn: "Erich", ln: "Pohl", age: 67, sex: "m", job: "retired railwayman — your neighbour", work: null, home: "kollwitz", core: [], pool: ["loyaal", "westfam", "rias", "klager", "drank", "schulden"], temper: 0, loyal: 70 },
  { id: "micha", fn: "Micha", ln: "Seidel", age: 19, sex: "m", job: "apprentice welder, punk", work: "fabriek", home: "dimi", core: ["punk"], pool: ["vrede", "vlucht", "samizdat", "zwart", "drank", "rias"], temper: 20, loyal: 5 },
];

// ---------- R1: rollenpot ----------
// Elke save krijgen andere bewoners deze rollen. Niemand is standaard verdacht.
export const ROLES = {
  watcher: { l: "Reports on you, for someone above you", code: "Lerche" },
  mole: { l: "An IM of Hauptabteilung XX inside the opposition" },
  flight: { l: "Preparing to flee" },
  double: { l: "Will play both sides" },
  writer: { l: "Writes the anonymous pamphlets" },
};
const DISSENT = ["samizdat", "milieu", "vrede", "punk", "kerk"];
function calcDis(p, r) { let d = (p.temper ?? Math.round(r() * 15)); p.traits.forEach(t => d += TRAITS[t].dis || 0); return Math.max(0, Math.min(90, d)); }
function assignRoles(people, r) {
  const pick = a => a[Math.floor(r() * a.length)];
  const taken = new Set(), ok = p => !p.family && !taken.has(p.id);
  const give = (p, role) => { if (p) { p.role = role; taken.add(p.id); } return p; };
  // de stille buurman: Pohl of een andere oudere bewoner van de Kollwitzstraße
  const old = people.filter(p => ok(p) && p.id.startsWith("p") && p.age >= 40 && p.id !== "jutta");
  const wc = [people.find(p => p.id === "pohl"), ...old.sort(() => r() - 0.5).slice(0, 3)];
  const w = give(pick(wc), "watcher");
  if (w.id !== "pohl") { w.home = "kollwitz"; w.job += " — your neighbour"; }
  w.secretIM = true; w.code = ROLES.watcher.code;
  // de mol: iemand die eruitziet als de kern van de oppositie
  const mc = people.filter(p => ok(p) && p.id !== "pohl" && p.id !== "herta" && p.age < 60);
  const m = give(pick(mc), "mole");
  if (!m.traits.some(t => ["samizdat", "milieu", "vrede"].includes(t))) m.traits.push(pick(["samizdat", "milieu", "vrede"]));
  m.traits = m.traits.filter(t => t !== "loyaal");
  // de vluchteling
  const fc = people.filter(p => ok(p) && p.age >= 18 && p.age <= 48 && p.id !== "pohl");
  const f = give(pick(fc), "flight");
  if (!f.traits.includes("vlucht")) f.traits.push("vlucht");
  f.traits = f.traits.filter(t => t !== "loyaal");
  f.flightAt = 14 + Math.floor(r() * 14);   // beurtindex: ergens tussen 1986 en 1989
  // de dubbelspeler: wordt hij IM, dan praat hij met de andere kant
  give(pick(people.filter(p => ok(p) && p.id !== "pohl")), "double");
  // de pamflettenschrijver
  const pc = people.filter(p => ok(p) && p.age >= 18 && p.age < 65 && p.work);
  const pw = give(pick(pc), "writer");
  if (!pw.traits.some(t => TYPEWRITERS.some(x => x.id === t))) pw.traits.push(pick(TYPEWRITERS).id);
  if (!pw.traits.some(t => DISSENT.includes(t))) pw.traits.push(pick(["samizdat", "vrede", "milieu"]));
  pw.traits = pw.traits.filter(t => t !== "loyaal");
  pw.temper = Math.max(pw.temper ?? 0, 15);
}

export function makeRng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function generatePeople(seed) {
  const r = makeRng(seed);
  const pick = a => a[Math.floor(r() * a.length)];
  const people = STORY_PEOPLE.map(p => {
    if (p.traits) return { ...p, traits: [...p.traits] };
    const traits = new Set(p.core), n = 1 + Math.floor(r() * 2), pool = [...p.pool];
    while (traits.size < p.core.length + n && pool.length) traits.add(pool.splice(Math.floor(r() * pool.length), 1)[0]);
    if (traits.has("loyaal")) ["samizdat", "milieu", "vlucht", "vrede"].forEach(t => traits.delete(t));
    if (r() < 0.35) traits.add(pick(TYPEWRITERS).id);
    return { ...p, traits: [...traits], core: undefined, pool: undefined };
  });
  const homes = ["kollwitz", "lychener", "greif", "greif", "dimi", "dimi"];
  const works = ["kerk", "fabriek", "fabriek", "school", "kliniek", "cafe", "cafe", "konsum", "uni"];
  const usedNames = new Set(people.map(p => p.fn + p.ln));
  const extraTraits = ["rias", "westfam", "kerk", "affaire", "schulden", "zwart", "drank", "kindstudie", "milieu", "vrede", "samizdat", "vlucht", "punk", "loyaal", "klager", "ausreise"];
  for (let i = 0; i < 22; i++) {
    const sex = r() < 0.5 ? "m" : "f";
    let fn, ln;
    do { fn = pick(sex === "m" ? FN_M : FN_F); ln = pick(LN); } while (usedNames.has(fn + ln));
    usedNames.add(fn + ln);
    const work = pick(works);
    const traits = new Set();
    const n = 2 + Math.floor(r() * 2);   // 2–3 geheimen per bewoner (plus verbanden)
    while (traits.size < n) traits.add(pick(extraTraits));
    if (traits.has("loyaal")) ["samizdat", "milieu", "vlucht", "punk"].forEach(t => traits.delete(t));
    if (r() < 0.38) traits.add(pick(TYPEWRITERS).id);
    people.push({ id: "p" + i, fn, ln, sex, age: 19 + Math.floor(r() * 48), job: pick(JOBS[work]), work, home: pick(homes), traits: [...traits], temper: Math.round(r() * 15), loyal: Math.round(traits.has("loyaal") ? 60 + r() * 35 : r() * 60) });
  }
  assignRoles(people, r);
  people.forEach(p => { if (!p.family) { p.dis = calcDis(p, r); if (p.traits.includes("loyaal")) p.loyal = Math.max(p.loyal, 60); } delete p.temper; });
  return people.map(p => ({
    ...p,
    name: p.ln ? `${p.fn} ${p.ln}` : p.fn,
    known: {},          // traitId -> "zeker" | "IM" (onbevestigd)
    status: "vrij",     // vrij | im | gevangen | zersetzt | uitgereisd | gevlucht | overgeplaatst
    pages: 0,           // dikte van het dossier
    log: [],            // wat jij met deze persoon deed (voor epiloog)
    fear: 10,
    honesty: Math.round(30 + r() * 70), // als IM: kans dat rapport waar is
    doubleAgent: p.role === "double",
  }));
}

// Pamfletten / anonieme acties — sjablonen
export const INCIDENTS = [   // from = earliest year in which it fits
  { t: "An anonymous leaflet", d: "‘We don't want a country where you have to fear your own neighbours.’ Found in letterboxes.", from: 1983 },
  { t: "Slogans on a wall", d: "Painted in white on a facade: ‘GORBI GORBI’. Next to it a typed note with Article 27 of the constitution: freedom of expression.", from: 1987 },
  { t: "A typed call", d: "A call to come to Alexanderplatz on the 7th of the month, against the rigged election result.", from: 1989 },
  { t: "A samizdat sheet", d: "Six typed pages, ‘Umweltblätter’, about the air pollution in Bitterfeld.", from: 1987 },
  { t: "An open letter", d: "A letter to the Volkskammer about freedom to travel, asking readers to retype it and pass it on.", from: 1983 },
  { t: "A mocking poem", d: "A typed poem about ‘an old man in a hat who cannot see the future’.", from: 1983 },
  { t: "A stencil about peace", d: "A stencilled sheet with a drawing of a smith reforging a sword, and the words ‘Schwerter zu Pflugscharen’.", from: 1983 },
];

// Afgeluisterde fragmenten per trait (Wanze / telefoontap)
export const OVERHEARD = {
  rias: ["‘Did you see the ARD news last night?’", "‘Turn it up, it's the RIAS chart show.’"],
  westfam: ["‘Aunt Gerda is sending another parcel from Cologne.’", "‘My brother in Hamburg has a new Golf.’"],
  kerk: ["‘We'll stay on a bit after Sunday's service.’"],
  ausreise: ["‘If we hand in the form, we'll both lose our jobs.’"],
  affaire: ["‘My husband's home late on Tuesday, come then.’", "‘Nobody can know about us.’"],
  schulden: ["‘I can't pay him back this month.’"],
  zwart: ["‘Five West for a bottle, yes or no?’"],
  drank: ["(sound of bottles) ‘One more, then.’"],
  kindstudie: ["‘If he gets into the EOS, he can study medicine later.’"],
  milieu: ["‘The readings in the Pleiße are even worse than last year.’"],
  vrede: ["‘They want me to take the badge off my jacket. I won't.’"],
  samizdat: ["‘I made twenty carbon copies, the machine won't take more.’"],
  vlucht: ["‘Through Hungary, they say. Across the lake.’"],
  punk: ["‘They're playing in the church on Saturday, don't tell anyone.’"],
  loyaal: ["‘The Party knows what it's doing. End of.’"],
  klager: ["‘I'm writing another Eingabe about the heating. Third time.’"],
  tw: ["(the clatter of a typewriter, for a long time)", "‘The ribbon's nearly gone, and the ‘e’ is crooked again.’"],
};

// ---------- fase 5g: Vorleben in het personendossier ----------
// Achtergrond per geboortejaar. Bron voor de oudste generatie: K. Hoyer, Beyond the Wall (2023), h. 1
// (KJVD, vroege kampen 1933, Moskouse ballingschap, Hotel Lux, Karl-Liebknecht-Schule, Grote Terreur, uitlevering 1940).
// Alles in eigen woorden, max. 1 zin.
export const VITA_FIXED = {
  pohl: "Communist youth league at sixteen, an early camp in 1933, then Moscow. Came back with the first group in 1945 and never speaks of the years in between.",
  herta: "Lost her father in the war and cleared rubble on the Frankfurter Allee in 1946.",
  kuehn: "Pastor's son from the Uckermark; his father was arrested once in 1953 and released without charge.",
  richter: "Fled from Silesia as a boy in 1945. Now teaches the official version of it.",
  jutta: "Studied architecture in Weimar and worships the old Bauhaus. Thinks the Platte betrayed the idea.",
  lena: "Her sister crossed to West Berlin in 1960, one year before the Wall.",
  brandt: "Spent two years in the army at the border near Hötensleben. Does not talk about it.",
  anna: "Daughter of a party doctor. First in her class, until her applications turned strange.",
  micha: "Born after the Wall. Has never seen the other side of it, except on Western TV.",
  thomas: "Your older brother. Always the clever one, always the one who asked why.",
};
export const VITA = [
  // [vanaf geboortejaar, tot en met, zinnen]
  [1900, 1918, [
    "Lost the family savings in the 1923 inflation and has never trusted a bank since.",
    "Fought Nazi gangs in the streets of Friedrichshain with the communist youth league.",
    "Held for weeks after the Reichstag fire in 1933. Will not say how they got out.",
    "Emigrated to Moscow in 1934 and lived at the Hotel Lux. Came home alone in 1945.",
    "Handed over to the Gestapo by the NKVD in 1940. Survived both. Trusts neither.",
    "Old Social Democrat. Went along with the party merger of 1946 and kept the doubts private.",
  ]],
  [1919, 1930, [
    "Grew up at the German school in Moscow. Teachers vanished one by one in 1937.",
    "Spent the late thirties in a Moscow children's home; the parents never came back.",
    "Drafted at seventeen in 1944. Came back from Soviet captivity in 1949.",
    "Fled from East Prussia in 1945 with one suitcase and a younger brother.",
    "Cleared rubble in Mitte after the war. Still keeps every nail.",
    "Joined the FDJ in its first year, out of conviction. Still has the blue shirt.",
  ]],
  [1931, 1945, [
    "Worked on the Stalinallee building site and was there on 17 June 1953.",
    "Watched the Wall go up on 13 August 1961 from a tram window.",
    "A brother went West in 1958. They exchange parcels at Christmas.",
    "Child of refugees from Silesia. Learned early not to talk about home.",
    "First of the family to study, thanks to the workers' and peasants' faculty.",
    "Helped build Eisenhüttenstadt and was proud of it.",
  ]],
  [1946, 1960, [
    "Danced to Western radio as a teenager and was sent home from school for long hair.",
    "Moved into a new flat with central heating in 1974 and cried with joy.",
    "Took part in the 1973 World Youth Festival. Talks about it a lot.",
    "Wanted to study medicine, was told to become a toolmaker instead.",
    "Grew up in a Prenzlauer Berg back courtyard with coal heating and an outside toilet.",
    "Did military service at the border. Requested a transfer after six months.",
  ]],
  [1961, 1975, [
    "Born after the Wall. Young Pioneer, then FDJ, like everyone in the class.",
    "Knows every Western band from DT64 and RIAS, none of them live.",
    "Grew up in a Platte in Marzahn and moved back to the old town on purpose.",
    "Was praised at school for a poem about peace. Later the poem caused trouble.",
  ]],
];
export function vitaOf(p) {
  if (VITA_FIXED[p.id]) return VITA_FIXED[p.id];
  const by = 1983 - p.age;
  const row = VITA.find(([a, b]) => by >= a && by <= b) || VITA[VITA.length - 1];
  let h = 7; for (const c of p.id + p.fn + p.ln) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return row[2][h % row[2].length];
}
