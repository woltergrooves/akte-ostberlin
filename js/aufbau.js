// ===================== AUFBAU 1950–1983 (fase 5e) =====================
// Proloog vóór het hoofdspel: je begint op 8 februari 1950 als Gefreiter in een lege Außenstelle in Prenzlauer Berg.
// Geen sprongen in de tijd: een kalender die doorloopt (pauze / 1× / 2× / 3×) en stopt bij gebeurtenissen,
// zoals in Football Manager. Vorgänge lopen in echte tijd, je bouwt de dienst op (kantoor, afdelingen, Planstellen),
// en je kunt zelf buiten het boekje gaan (RIAS, zwarte markt, waarschuwen, eigen netwerk, verraad, overlopen).
// Op 1 maart 1983 gaat het hoofdspel verder met wat je hebt opgebouwd (zie begin1983 in game.js).
// Alle tekst in het spel is Engels; Duitse periodetermen blijven Duits.

import { SLOGANS } from "./data.js";

export const AB_SAVE = "akte-aufbau-v1";
const DAY = 864e5, BASE = Date.UTC(1950, 1, 8), END = Math.round((Date.UTC(1983, 2, 1) - BASE) / DAY);
const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const dOf = n => new Date(BASE + n * DAY);
const dayOf = s => { const [y, m, d] = s.split("-").map(Number); return Math.round((Date.UTC(y, m - 1, d) - BASE) / DAY); };
const fmt = n => { const d = dOf(n); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const yOf = n => dOf(n).getUTCFullYear();
const SPEED = [0, 1, 4, 14];           // dagen per seconde (rustig: 1× = één dag per seconde)
const R = Math.random, rand = a => a[Math.floor(R() * a.length)];
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, Math.round(v)));

// rangen in de proloog; het hoofdspel begint bij Leutnant (of Oberleutnant als je ver kwam)
const PRANK = [
  { id: "Gefreiter", xp: 0 }, { id: "Unterfeldwebel", xp: 250 }, { id: "Feldwebel", xp: 700 },
  { id: "Unterleutnant", xp: 1400 }, { id: "Leutnant", xp: 2300 }, { id: "Oberleutnant", xp: 3400 },
];
const CHIEF = n => yOf(n) >= 1971 ? "Kessler" : "Hauptmann Lorenz";

// ---------- opbouw: wat je kunt aanschaffen ----------
// show = 3D-object in het kantoor (world.setBuild)
const BUILD = [
  { id: "tw", t: "Erika typewriter", d: "Reports get written faster. All cases take 20% less time.", cost: 150, show: "tw" },
  { id: "kartei", t: "Card index cabinet (F16)", d: "Every finished case adds cards to the index. Without it, half of what you learn gets lost.", cost: 300, show: "cab" },
  { id: "plan", t: "Extra Planstelle", d: "One more officer under you. More cases at the same time.", cost: 200, rep: true },
  { id: "kw", t: "Konspirative Wohnung „Linde“", d: "A safe flat in Lychener Straße for meeting informers. Recruiting is faster and works more often.", cost: 500, y: 1952 },
  { id: "abtM", t: "Liaison with Abteilung M", d: "Post control. Two cards a month from opened letters, and post cases.", cost: 600, y: 1951 },
  { id: "hav", t: "HA VIII observation team", d: "Professional shadows. Observation cases take 30% less time. In 1983: +1 manpower a turn.", cost: 700, y: 1954 },
  { id: "a26", t: "Abteilung 26 (telephones, bugs)", d: "Bugging cases. In 1983: room for one more bug.", cost: 900, y: 1956 },
  { id: "radio", t: "RFT radio", d: "News in the office. And a West station, if you turn the dial.", cost: 120, show: "radio" },
  { id: "pin", t: "Pinboard", d: "Threads between people. Recruiting works a little more often.", cost: 100, show: "pin" },
  { id: "kas", t: "Strongbox", d: "A place for Westgeld that nobody needs to know about.", cost: 120, show: "kas" },
  { id: "telex", t: "Telex line to Normannenstraße", d: "Headquarters sees your work directly. +40 Mark a month and a little favour.", cost: 800, y: 1958 },
];
const planCost = n => 200 + 150 * n;

// ---------- Vorgänge: zaken die in echte tijd lopen ----------
// k: obs (observeren), rec (werven), inq (onderzoek), post (Abt. M), bug (Abt. 26); y0–y1 = jaren waarin het past
const OPS = [
  { y0: 1950, y1: 1955, k: "inq", t: "The house book of Kollwitzstraße 12", x: "Who lives there, who visits, who was in the Party before 1945. The Hausbuch is kept by an old woman who writes very slowly." },
  { y0: 1950, y1: 1956, k: "obs", t: "Black market under the S-Bahn arches", x: "Nylons, cigarettes and penicillin change hands at Schönhauser Allee. Someone organises it." },
  { y0: 1950, y1: 1955, k: "obs", t: "Leaflets from the SPD Ostbüro", x: "Leaflets in letterboxes along Dimitroffstraße. Printed in the West, carried over by someone from here." },
  { y0: 1951, y1: 1953, k: "obs", t: "Junge Gemeinde", x: "Church youth with a cross on their lapel meet on Thursdays. The Party calls them an ‘illegal organisation’." },
  { y0: 1950, y1: 1960, k: "rec", t: "A tram conductor on line 46", x: "Sees everyone, hears everything, and owes rent. A possible informer." },
  { y0: 1952, y1: 1961, k: "inq", t: "Grenzgänger", x: "A man in Greifenhagener Straße works in a West Berlin factory and is paid in West marks. Who else does?" },
  { y0: 1953, y1: 1961, k: "obs", t: "A family selling its furniture", x: "A sofa, a wardrobe, a sewing machine. In three weeks. People who sell their furniture are often about to leave." },
  { y0: 1954, y1: 1962, k: "rec", t: "The barman of a Kneipe on Kastanienallee", x: "Everybody talks in a pub. A barman who listens is worth three officers." },
  { y0: 1955, y1: 1964, k: "obs", t: "RIAS listeners in the back room", x: "On Saturday nights, a group gathers around a radio turned down low. The station is in West Berlin." },
  { y0: 1956, y1: 1958, k: "obs", t: "A reading circle of students", x: "They read Bloch and talk about ‘a different socialism’. After Hungary, that sounds dangerous to Normannenstraße." },
  { y0: 1957, y1: 1966, k: "obs", t: "Halbstarke on the corner", x: "Boys with quiffs and jeans, a portable radio, rock ’n’ roll from the West. The Party is worried about ‘the youth’." },
  { y0: 1961, y1: 1965, k: "inq", t: "Rumour of a tunnel", x: "A cellar in a building near the border gets an unusual amount of visitors. And sand in the bins." },
  { y0: 1960, y1: 1975, k: "rec", t: "A caretaker with a key to everything", x: "Every cellar, every attic, every letterbox. And a son who wants to study." },
  { y0: 1965, y1: 1970, k: "obs", t: "Beat fans in a cellar", x: "Long hair, electric guitars, songs in English. Since the Plenum, that is ‘decadence’." },
  { y0: 1966, y1: 1977, k: "inq", t: "TV aerials pointing west", x: "Half the roofs in the district point their aerials at the West. The FDJ wants a list." },
  { y0: 1968, y1: 1970, k: "obs", t: "„DUBČEK“ in chalk", x: "Someone has written the name on a wall in Husemannstraße. Then rubbed it out. Then written it again." },
  { y0: 1965, y1: 1982, k: "post", t: "Letters to Hamburg", x: "A woman writes to her sister in the West every week. Abteilung M would like to know what about." },
  { y0: 1972, y1: 1982, k: "obs", t: "West visitors with a car full of gifts", x: "Since the treaty, West Berliners can visit. Some of them bring more than coffee." },
  { y0: 1975, y1: 1982, k: "inq", t: "An application to leave", x: "A doctor at the Prenzlauer Berg polyclinic has filed an Ausreiseantrag. He quotes the Helsinki Final Act." },
  { y0: 1976, y1: 1982, k: "post", t: "A copied Biermann tape", x: "Cassettes with the Cologne concert go from hand to hand. Some are sent by post." },
  { y0: 1958, y1: 1982, k: "bug", t: "A flat where the phone is always busy", x: "Long calls, every evening, to numbers in Leipzig and Dresden. Abteilung 26 can put an ear on the line." },
  { y0: 1970, y1: 1982, k: "rec", t: "A student at the art school", x: "Knows the painters, the poets, the punks to come. And wants a trip to Prague." },
  { y0: 1980, y1: 1982, k: "obs", t: "Punks in a squat", x: "Safety pins, a cellar, a band called something unprintable. Kessler wants names before it spreads." },
  { y0: 1981, y1: 1982, k: "obs", t: "A schoolgirl with a patch", x: "‘Swords into ploughshares’, sewn onto her parka. A Soviet statue, of all things. Her school wants it gone." },
];
const KIND = { obs: ["Observation", 22, 1], rec: ["Recruitment", 30, 1], inq: ["Inquiry", 14, 1], post: ["Post control", 18, 1], bug: ["Bugging", 26, 2] };

// ---------- gebeurtenissen met een datum: de klok stopt ----------
// e = effect: g gunst, c geweten, d verdenking, m Mark, xp, cards, ims, plan; f = vlag
const EVENTS = [
  { d: "1950-08-31", t: "Banned overnight", x: "The Jehovah's Witnesses are banned throughout the Republic. By morning there is a list for your district: fourteen names, most of them pensioners.", c: [
    ["Pick them all up", "Every name, every address. The cards go into the index.", { cards: 14, g: 5, c: -8, xp: 15 }],
    ["Only the organisers", "Two men who hand out the Watchtower. The rest are old women.", { cards: 4, g: 1, c: -2, xp: 8 }],
    ["Lose the list", "It falls behind a radiator. It happens.", { c: 6, d: 8, f: "warned" }]] },
  { d: "1952-05-26", t: "The border is closed", x: "Along the zonal border, the GDR seals itself off: fences, a five-kilometre zone, families moved out overnight. In Berlin, the sector border stays open. For now. People notice.", c: [
    ["Ask for more staff", "‘Berlin is now the hole in the fence.’ Lorenz agrees.", { plan: 1, g: 2 }],
    ["Note the mood in the district", "A report on what people say at the Kaufhalle.", { cards: 5, xp: 6 }]] },
  { d: "1953-06-17", t: "17 June", x: "Since yesterday the builders from Stalinallee have been marching. Today the whole city is on the street: ‘Butter, not cannons.’ Red flags come down. At noon the Soviet tanks roll in. Martial law. Lorenz hands you a camera.", c: [
    ["Go out and take names", "Faces, banners, ringleaders. A long night in the darkroom.", { cards: 20, ims: 1, g: 10, c: -10, xp: 25 }],
    ["Stay at your desk", "Someone has to answer the phone.", { g: -3 }],
    ["Send the neighbour's son home", "He is seventeen and has a stone in his hand. You take it off him.", { c: 10, d: 10, f: "warned" }]] },
  { d: "1953-07-24", t: "A ministry no more", x: "Moscow and the Party blame the Stasi for not seeing 17 June coming. Minister Zaisser is out. The Ministry becomes a State Secretariat under the Interior, led by Ernst Wollweber. Budgets are cut.", c: [
    ["Tighten your belt", "Less money for two years. More files, not fewer.", { f: "cut", xp: 5 }]] },
  { d: "1955-11-24", t: "A ministry again", x: "The State Secretariat is a Ministry again. More money, more Planstellen, more ambition.", c: [
    ["Back to full strength", "The budget cut is over.", { f: "-cut", m: 300, g: 3 }]] },
  { d: "1956-11-29", t: "After Hungary", x: "Soviet tanks in Budapest. In Berlin, Wolfgang Harich, a philosopher who dreamed of a ‘third way’, is arrested. Lorenz wants to know who in your district reads the same books.", c: [
    ["Make a list", "Two teachers, a bookseller, a student.", { cards: 8, g: 6, c: -6, xp: 12 }],
    ["‘Nobody here reads philosophy’", "Lorenz does not believe you, but he cannot prove otherwise.", { g: -4, c: 3 }]] },
  { d: "1957-11-01", t: "Mielke", x: "Erich Mielke becomes Minister for State Security. He will stay for thirty-two years. His first circular reaches every office: ‘We must know everything.’", fn: s => s.built.kartei ? { title: "‘Show me your card index.’", text: "An inspector from Normannenstraße opens your cabinet, drawer by drawer. He nods.", e: { g: 8, xp: 15 } } : { title: "‘Where is your card index?’", text: "An inspector from Normannenstraße looks around your office. There is no card index. He writes something down.", e: { g: -8 } } },
  { d: "1961-08-13", t: "13 August", x: "At one in the morning the phone rings. Barbed wire across Bernauer Straße, Vopos at every crossing, the S-Bahn to the West stops. A wall is coming. Your old schoolfriend Rudi has told you, over a beer, that he wants to go West ‘some day’.", c: [
    ["Report to the sector border", "You hold the line all night. A medal, later.", { g: 10, c: -6, xp: 20 }],
    ["Report Rudi", "Some day is now. He is picked up on the way to the station.", { g: 8, c: -14, cards: 3, f: "rudiReported" }],
    ["Ring Rudi at once", "‘Go. Tonight. Don't tell me how.’", { c: 12, d: 14, f: "rudiWarned" }]] },
  { d: "1962-05-01", t: "May Day", x: "On the parade along Karl-Marx-Allee, a young woman in a blue FDJ shirt drops her paper flag. You pick it up. Her name is Katrin. She teaches at a school in Pankow.", c: [
    ["Ask her to dance tonight", "There is a dance at the Kulturhaus.", { f: "katrin", c: 2 }],
    ["Check her file first", "Habit. Her father was in the SPD before 1946.", { f: "katrin", c: -3, cards: 1 }]] },
  { d: "1962-08-17", t: "Peter Fechter", x: "A young man is shot at the Wall in Zimmerstraße and lies bleeding for almost an hour. West Berliners shout ‘Murderers!’ across the Wall. In your district, people talk about nothing else. Lorenz wants a report on ‘the mood’.", c: [
    ["Write down who said what", "Names. The baker, a teacher, the man from the coal yard.", { cards: 6, g: 4, c: -7, xp: 8 }],
    ["‘The mood is calm’", "It isn't. You write it anyway.", { g: -2, c: 3, d: 3 }]] },
  { d: "1964-06-20", t: "A wedding", x: "Katrin in a borrowed dress, the registry office in Prenzlauer Berg, a party in the back room of the Kneipe. Lorenz gives a speech about ‘vigilance, also in love’. Everyone laughs.", cond: s => s.f.katrin, c: [["Raise your glass", "To Katrin.", { gez: 1, c: 2 }]] },
  { d: "1965-12-18", t: "The Plenum", x: "At its Eleventh Plenum the Central Committee settles accounts with ‘decadence’: beat music, films, books, long hair. Banned. Kessler is not here yet, but the order is: clean up the youth.", c: [
    ["Close the beat cellar", "Amplifiers confiscated, names noted.", { cards: 6, g: 5, c: -5, xp: 10 }],
    ["Let them play one last night", "Then the cellar is locked. You are not in a hurry.", { c: 3, d: 2 }]] },
  { d: "1968-08-21", t: "Prague", x: "Warsaw Pact troops roll into Czechoslovakia. The Prague Spring is over. In Berlin, young people put up leaflets, write ‘Dubček’ on walls. Some of them are children of Party members.", c: [
    ["Arrest them all", "Children of Party members included. Especially them.", { cards: 8, g: 8, c: -9, xp: 14 }],
    ["Talk to the parents", "A quiet word. The leaflets stop.", { g: 2, c: 3, xp: 6 }],
    ["Look the other way", "You were young once. In 1953.", { c: 6, d: 6 }]] },
  { d: "1970-03-14", t: "A son", x: "Jens is born in the Charité at four in the morning. Seven pounds. Katrin says he has your ears. You hope that's all.", cond: s => s.f.katrin, c: [["Hold him", "", { gez: 1, c: 3 }]] },
  { d: "1971-05-03", t: "Honecker", x: "Ulbricht is gone; Erich Honecker leads the Party. Mielke's ministry grows like never before. And your district gets a new head: Kessler, from Normannenstraße. ‘I don't like surprises,’ he says, shaking your hand. ‘Or people who cause them.’", c: [
    ["‘Neither do I, Genosse.’", "He smiles. Not with his eyes.", { plan: 1, m: 200, g: 2 }]] },
  { d: "1972-12-21", t: "The Basic Treaty", x: "The two German states recognise each other. More West visitors, more letters, more contacts. More work.", c: [["Ask for more staff", "Kessler gets you one more Planstelle.", { plan: 1 }]] },
  { d: "1975-08-01", t: "Helsinki", x: "In Helsinki, Honecker signs the Final Act: human rights, free movement. Neues Deutschland prints the whole text. People read it. Then they start quoting it in their applications to leave.", c: [["Read it too", "Know your enemy. Even if he is a treaty.", { xp: 6 }]] },
  { d: "1976-01-20", t: "Directive 1/76", x: "A new directive arrives, stamped TOP SECRET: ‘Zersetzung’. Not arrests, which the West notices, but quiet destruction. Rumours, failures at work, a marriage that slowly breaks.", c: [
    ["Study it carefully", "A method. Efficient. Clean.", { xp: 15, c: -6, f: "zers" }],
    ["File it", "You know where it is if you need it.", { xp: 3 }]] },
  { d: "1976-11-16", t: "Biermann", x: "Wolf Biermann, the singer, is allowed to give a concert in Cologne and is then not allowed back. Writers and actors sign a protest. In your district, three people sign too.", c: [
    ["Interrogate the three", "One of them breaks. Two do not.", { cards: 6, g: 6, c: -6, xp: 12 }],
    ["Have them visited at work", "A word from the boss. Signatures are withdrawn.", { g: 3, c: -2, xp: 6 }],
    ["Don't look too hard", "Kessler notices that you are slow.", { g: -4, c: 5, d: 4 }]] },
  { d: "1979-09-03", t: "A new colleague", x: "Kessler introduces Fuchs: young, ambitious, a degree from the Stasi college in Potsdam-Eiche. ‘He will learn from you,’ says Kessler. Fuchs looks at your card index as if it were his.", c: [
    ["Show him the ropes", "Keep your friends close.", { xp: 5 }],
    ["Keep him away from your files", "He notices. He remembers.", { d: 4, c: 1 }]] },
  { d: "1980-10-30", t: "Poland", x: "In Gdańsk the shipyard workers have their own trade union, Solidarność. The GDR closes the visa-free border with Poland. Kessler: ‘It must not spread.’", c: [["Watch the Polish workers in the district", "There are four.", { cards: 4, xp: 6 }]] },
  { d: "1981-06-26", t: "A circular", fn: s => ({ title: "A circular", text: `In Leipzig, a Stasi captain, Werner Teske, has been executed. He had planned to defect. The circular does not say his name; everyone knows it anyway.${s.d >= 40 ? " Kessler puts it on your desk himself, without a word." : ""}`, e: { c: -2 } }) },
  { d: "1982-10-15", t: "Women for Peace", x: "A new law allows women to be called up in wartime. In a flat on Fehrbelliner Straße, women write a protest: Bärbel Bohley, Ulrike Poppe and others. ‘Frauen für den Frieden’. Kessler wants it stopped before it starts.", c: [
    ["Open a file", "Operative Vorgang. It will still be open in 1983.", { cards: 6, g: 5, xp: 10 }],
    ["Report it, nothing more", "Normannenstraße will deal with it.", { xp: 4 }]] },
];
// telex: nieuws dat niet stopt (kort in de ticker)
const TELEX = [
  ["1950-10-15", "Elections to the Volkskammer: one list, 99.7% for the National Front."], ["1951-08-05", "The World Festival of Youth opens in East Berlin."],
  ["1952-07-12", "Party conference: ‘the planned construction of socialism’."], ["1953-03-05", "Stalin is dead. Black flags on Unter den Linden."],
  ["1954-07-04", "RIAS: West Germany are world champions in Bern."], ["1955-05-14", "The Warsaw Pact is founded."], ["1956-01-18", "The Nationale Volksarmee is founded."],
  ["1957-10-04", "Sputnik is in orbit. Neues Deutschland prints it in red."], ["1958-05-29", "Food rationing ends. No more ration cards."],
  ["1959-10-07", "Ten years of the GDR. A new flag with hammer and compass."], ["1960-09-07", "President Pieck dies. Ulbricht chairs the new Council of State."],
  ["1963-06-26", "RIAS: Kennedy in West Berlin, ‘Ich bin ein Berliner’."], ["1963-12-19", "Passierscheine: West Berliners may visit relatives over Christmas."],
  ["1964-10-14", "Khrushchev is removed in Moscow."], ["1969-07-21", "West TV: men on the moon."], ["1969-10-03", "The Fernsehturm on Alexanderplatz opens."],
  ["1973-07-28", "World Festival of Youth in East Berlin: ten days of FDJ blue."], ["1973-09-18", "Both German states join the United Nations."],
  ["1974-05-02", "Permanent Representations open in Bonn and East Berlin."], ["1974-06-22", "Sparwasser! The GDR beats West Germany 1–0 in Hamburg."],
  ["1976-04-23", "The Palast der Republik opens."], ["1978-08-26", "Sigmund Jähn, the first German in space."], ["1982-11-10", "Brezhnev is dead."],
];
export const SLOGAN_PRO = { 1950: ["FÜR", "FRIEDEN", "UND", "AUFBAU"], 1953: ["DER PLAN", "IST", "GESETZ"], 1958: ["NEUE", "MENSCHEN", "NEUE", "ZEIT"], 1961: ["SCHUTZ-", "WALL", "FÜR DEN", "FRIEDEN"], 1971: ["ALLES", "FÜR DAS", "WOHL", "DES", "VOLKES"], 1979: ["30 JAHRE", "DDR"] };

// ---------- buiten het boekje ----------
const PRIV = [
  { id: "rias", t: "Listen to RIAS at night", d: "Headphones, low volume, the house asleep. You hear what the West says about the things you did.", cool: 60, e: { c: 2, d: 2 }, f: "rias" },
  { id: "black", t: "Sell confiscated goods", d: "Nylons and coffee from a raid. Nobody counted them. A man under the S-Bahn arches pays well.", cool: 90, e: { m: 200, c: -2, d: 6 } },
  { id: "letter", t: "Carry a letter West for a neighbour", d: "In your inside pocket, past your own colleagues.", cool: 120, until: "1961-08-12", e: { c: 4, d: 6, f: "letters" } },
  { id: "net", t: "Your own network", d: "A friend in the Volkspolizei, a clerk at Normannenstraße. People who owe you, not the Firm. They warn you when your name comes up. Costs 300 Mark, once.", once: true, cost: 300, e: { f: "net" } },
  { id: "burn", t: "Burn your own notes", d: "Whatever is written about you in your own office. Lost work, less to find.", cool: 120, e: { d: -8, g: -2 } },
  { id: "sell", t: "Sell information to the West", d: "A man from the Gehlen Organisation in a café near the Zoo. Westgeld in an envelope. If they find out, it is the end.", cool: 180, until: "1961-08-12", e: { dm: 2, d: 14, c: -3, f: "west" } },
  { id: "sell2", t: "Sell information to the West", d: "A ‘tourist’ from Hamburg on Alexanderplatz. Westgeld, and a phone number to remember. If they find out, it is the end.", cool: 180, from: "1961-08-13", e: { dm: 2, d: 16, c: -3, f: "west" } },
  { id: "go", t: "Take the S-Bahn to the West", d: "Friedrichstraße, then one more stop. Thousands do it every month. You would be one of them, with everything you know.", until: "1961-08-12", go: true },
  { id: "go2", t: "Escape over the Wall", d: "A ladder, a night, a stretch you know from your own reports. Most who try do not make it.", from: "1961-08-13", go: true },
];

// ===================================================================
export function createAufbau(ctx) {
  Object.keys(SLOGAN_PRO).forEach(k => SLOGANS["p" + k] = SLOGAN_PRO[k]);
  const { modal, closeModal, toast, sheet, esc, sfx, $ } = ctx;
  let P = null, timer = null, last = 0, acc = 0, tickerT = 0;

  const save = () => { try { localStorage.setItem(AB_SAVE, JSON.stringify(P)); } catch (e) { } };
  const load = () => { try { const s = localStorage.getItem(AB_SAVE); return s ? JSON.parse(s) : null; } catch (e) { return null; } };
  const clear = () => { try { localStorage.removeItem(AB_SAVE); } catch (e) { } };
  const staff = () => 1 + (P.built.plan || 0);
  const busy = () => P.ops.filter(o => o.on).reduce((a, o) => a + o.st, 0);
  const freeSt = () => staff() - busy();
  const cover = () => Math.min(100, Math.round(P.cards / 30));
  const rk = () => PRANK[P.rank];
  const year = () => yOf(P.day);
  const income = () => Math.round((120 + P.rank * 60 + (P.built.telex ? 40 : 0)) * (P.f.cut ? 0.7 : 1));
  const target = () => 2 + Math.floor((year() - 1950) / 8);

  function fresh(mods) {
    P = { v: 1, mods, day: 0, speed: 0, mark: 250, dm: 0, cards: 0, ims: 0, g: 50, c: 72, d: 4, xp: 0, rank: 0, gez: 0, built: {}, ops: [], nextOp: 6, fired: {}, tx: 0, cool: {}, f: {}, yr: { ops: 0 }, stats: { ops: 0, warned: 0, priv: 0 }, last: "", log: [] };
  }
  function apply(e = {}) {
    if (e.g) P.g = clamp(P.g + e.g); if (e.c) P.c = clamp(P.c + e.c);
    if (e.d) P.d = clamp(P.d + (e.d > 0 && P.f.net ? Math.ceil(e.d * 0.7) : e.d));
    if (e.m) P.mark = Math.max(0, P.mark + e.m); if (e.dm) P.dm += e.dm; if (e.xp) gain(e.xp);
    if (e.cards) P.cards += P.built.kartei ? e.cards : Math.ceil(e.cards / 2);
    if (e.ims) P.ims += e.ims; if (e.plan) P.built.plan = (P.built.plan || 0) + e.plan; if (e.gez) P.gez += e.gez;
    if (e.f) { if (e.f[0] === "-") delete P.f[e.f.slice(1)]; else P.f[e.f] = (P.f[e.f] || 0) + 1; }
  }
  function chips(e = {}) {
    const L = { g: "Favour", c: "Conscience", d: "Suspicion", m: "Mark", xp: "XP", cards: "cards", ims: "IM", plan: "Planstelle", dm: "Westgeld ×" };
    const bad = k => k === "d" ? e[k] > 0 : e[k] < 0;
    const out = Object.keys(L).filter(k => e[k]).map(k => `<span class="chip ${bad(k) ? "down" : "up"}">${L[k]} ${e[k] > 0 ? "+" : ""}${e[k]}</span>`);
    return out.length ? `<div class="chips">${out.join("")}</div>` : "";
  }
  function gain(n) {
    P.xp += n;
    const nx = PRANK[P.rank + 1];
    if (nx && P.xp >= nx.xp) { P.rank++; P.pendingPromo = true; }
  }
  function log(t) { P.log.unshift(`${fmt(P.day)}: ${t}`); if (P.log.length > 40) P.log.length = 40; }

  // ---------- de klok ----------
  function running() { return P && !P.over && !document.hidden && !$("#modal").classList.contains("open") && !$("#title").classList.contains("open"); }
  function loop() {
    const now = performance.now(), dt = Math.min(0.25, (now - last) / 1000); last = now;
    if (!running() || !P.speed) return;
    acc += dt * SPEED[P.speed];
    let n = Math.floor(acc); acc -= n;
    while (n-- > 0 && running()) { P.day++; if (dayTick()) break; }
    hud(); liveOps();
  }
  function start() { stop(); last = performance.now(); timer = setInterval(loop, 100); }
  function stop() { if (timer) clearInterval(timer); timer = null; }
  function setSpeed(s) { P.speed = s; sfx.click(); hud(); save(); }

  // één dag; true = de klok stopt (er gaat een scherm open)
  function dayTick() {
    const d = dOf(P.day);
    if (P.day >= END) { finishPrologue(); return true; }
    if (d.getUTCDate() === 1) monthTick(d);
    if (d.getUTCDate() === 1 && d.getUTCMonth() === 0) { yearReview(d.getUTCFullYear() - 1); return true; }
    // telex
    while (P.tx < TELEX.length && dayOf(TELEX[P.tx][0]) <= P.day) { ticker(TELEX[P.tx][1]); P.tx++; }
    // zaken: voortgang
    for (const o of P.ops) if (o.on) { o.left--; if (o.left <= 0) { opDone(o); return true; } }
    // verlopen zaken
    const exp = P.ops.filter(o => !o.on && o.exp <= P.day);
    if (exp.length) { P.ops = P.ops.filter(o => !exp.includes(o)); apply({ g: -2 * exp.length }); toast(`<b>${esc(CHIEF(P.day))}:</b> ‘${esc(exp[0].t)}’ was never picked up. (Favour −${2 * exp.length})`); }
    if (--P.nextOp <= 0) { spawnOp(); P.nextOp = 16 + Math.floor(R() * 26); }
    // gebeurtenissen
    const ev = EVENTS.find(e => !P.fired[e.d] && dayOf(e.d) <= P.day);
    if (ev) { P.fired[ev.d] = 1; if (!ev.cond || ev.cond(P)) { openEvent(ev); return true; } }
    if (P.pendingPromo) { promo(); return true; }
    if (P.f.net && P.d >= 60 && !P.f.netWarned) { P.f.netWarned = 1; netWarning(); return true; }
    if (P.d >= 100) { ending("caught"); return true; }
    if (P.g <= 0) { ending("transfer"); return true; }
    return false;
  }
  function monthTick(d) {
    const inc = income(); P.mark += inc;
    let cards = P.ims + (P.built.abtM ? 2 : 0);
    if (cards) P.cards += P.built.kartei ? cards : Math.ceil(cards / 2);
    if (P.built.telex) P.g = clamp(P.g + 1);
    P.g = clamp(P.g + Math.sign(50 - P.g) * (R() < 0.5 ? 1 : 0));
    if (P.d > 0 && R() < 0.5) P.d--;
    if (d.getUTCMonth() % 3 === 0) syncWorld();
  }

  // ---------- zaken ----------
  function spawnOp() {
    if (P.ops.filter(o => !o.on).length >= 3) return;
    const y = year();
    const fit = OPS.filter(o => y >= o.y0 && y <= o.y1 && (o.k !== "post" || P.built.abtM) && (o.k !== "bug" || P.built.a26) && !P.ops.some(x => x.t === o.t));
    if (!fit.length) return;
    const o = rand(fit), K = KIND[o.k];
    let dur = K[1]; if (P.built.tw) dur *= 0.8; if (o.k === "obs" && P.built.hav) dur *= 0.7; if (o.k === "rec" && P.built.kw) dur *= 0.7;
    P.ops.push({ id: Math.random().toString(36).slice(2, 8), k: o.k, t: o.t, x: o.x, st: K[2], dur: Math.round(dur), left: Math.round(dur), exp: P.day + 50, on: false });
    ticker(`New case: ${o.t}`); sfx.telex && sfx.telex(4);
    hud();
  }
  function startOp(id) {
    const o = P.ops.find(o => o.id === id); if (!o || o.on) return;
    if (freeSt() < o.st) { toast(`Not enough free officers. ${o.st} needed, ${freeSt()} free. Wait, or buy a Planstelle.`); return; }
    o.on = true; sfx.stamp(); save(); hud(); ctx.rerender();
  }
  function opDone(o) {
    P.ops = P.ops.filter(x => x !== o); P.yr.ops++; P.stats.ops++;
    sfx.telex && sfx.telex(8);
    const rec = o.k === "rec";
    let okRec = true;
    if (rec) okRec = R() < 0.5 + (P.built.kw ? 0.2 : 0) + (P.built.pin ? 0.08 : 0) + P.rank * 0.03;
    const base = { obs: { cards: 6, xp: 10, g: 2 }, inq: { cards: 5, xp: 8, g: 2 }, post: { cards: 8, xp: 10, g: 2 }, bug: { cards: 10, xp: 14, g: 3 }, rec: okRec ? { ims: 1, cards: 2, xp: 14, g: 3 } : { cards: 2, xp: 6 } }[o.k];
    const full = { ...base, c: rec ? -4 : -3 };
    const vague = { cards: Math.ceil((base.cards || 0) / 2), xp: Math.ceil(base.xp / 2), g: -1, c: 1 };
    const tip = { c: 6, d: 8, f: "warned" };
    const head = rec ? (okRec ? "They are willing to sign." : "They refuse. Politely, but they refuse.") : rand(["The file is thick enough.", "You have what you came for.", "Names, dates, habits. Enough."]);
    modal(`<div class="kicker">${esc(fmt(P.day))} · ${esc(KIND[o.k][0])} · done</div><h1>${esc(o.t)}</h1><div class="result">${esc(head)}\n\nWhat goes into the report?</div>
      <div class="choices">
       <button class="ch" data-c="full"><b>${rec && okRec ? "Let them sign" : "Everything"}</b><span>${rec && okRec ? "A code name, a handshake, a first meeting next week." : "Every name and every detail. The Firm will be pleased."}</span>${chips(full)}</button>
       <button class="ch" data-c="vague"><b>${rec ? "‘Not suitable’" : "Keep it vague"}</b><span>${rec ? "You write that they would be unreliable. Nobody checks." : "Enough to close the case, not enough to hurt anyone."}</span>${chips(vague)}</button>
       <button class="ch priv" data-c="tip"><b>Off the books: warn them</b><span>${rec ? "You tell them how to say no, and that nobody ever has to know you asked." : "A word on the stairs: ‘Be careful what you say. And to whom.’"}</span>${chips(tip)}</button>
      </div>`, m => m.querySelectorAll("[data-c]").forEach(b => b.onclick = () => {
        const c = b.dataset.c; const e = c === "full" ? full : c === "vague" ? vague : tip;
        if (c === "tip") P.stats.warned++;
        apply(e); log(`${o.t}: ${c === "full" ? "full report" : c === "vague" ? "vague report" : "warned them"}`);
        sfx.stamp(); closeModal(); save(); hud(); syncWorld(); ctx.rerender();
      }), { lock: true });
  }

  // ---------- gebeurtenissen ----------
  function openEvent(ev) {
    sfx.bell();
    if (ev.fn) { const r = ev.fn(P); apply(r.e); save(); return modal(`<div class="kicker">${esc(fmt(P.day))}</div><h1>${esc(r.title)}</h1><div class="result">${esc(r.text)}</div>${chips(r.e)}<button class="next" id="nx">Continue</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); hud(); }, { lock: true }); }
    const west = P.f.rias && WEST_VIEW[ev.d] ? `<p class="note"><b>RIAS, last night:</b> ${esc(WEST_VIEW[ev.d])}</p>` : "";
    modal(`<div class="kicker">${esc(fmt(P.day))} · the clock stops</div><h1>${esc(ev.t)}</h1><div class="result">${esc(ev.x)}</div>${west}
      <div class="choices">${ev.c.map(([h, s, e], i) => `<button class="ch" data-i="${i}"><b>${esc(h)}</b>${s ? `<span>${esc(s)}</span>` : ""}${chips(e)}</button>`).join("")}</div>`,
      m => m.querySelectorAll("[data-i]").forEach(b => b.onclick = () => { const [h, , e] = ev.c[+b.dataset.i]; apply(e); log(`${ev.t}: ${h}`); sfx.stamp(); closeModal(); save(); hud(); syncWorld(); }), { lock: true });
  }
  const WEST_VIEW = {
    "1953-06-17": "‘The workers of East Berlin have risen against their own workers' state.’ The announcer's voice shakes.",
    "1961-08-13": "‘A concentration camp with a wall around it,’ says the mayor of West Berlin, Willy Brandt.",
    "1968-08-21": "Reports of tanks on Wenceslas Square, and of East German units waiting at the border.",
    "1976-11-16": "They play Biermann's Cologne concert in full. Four hours. You listen to all of it.",
  };
  function promo() {
    P.pendingPromo = false; sfx.fanfare && sfx.fanfare(); log(`Promoted to ${rk().id}`); save();
    modal(`<div class="stamp">BEFÖRDERT</div><div class="kicker">${esc(fmt(P.day))}</div><h1>${esc(rk().id)}</h1><div class="result">${esc(CHIEF(P.day))} pins the new shoulder boards on you himself. More money for your office, and room for one more Planstelle.</div><button class="next" id="nx">Continue</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); hud(); }, { lock: true });
  }
  function netWarning() {
    modal(`<div class="kicker">${esc(fmt(P.day))} · your own network</div><h1>A warning</h1><div class="result">Your friend from the Volkspolizei waits for you outside the Kaufhalle. ‘Your name came up. At Normannenstraße. I don't know why. Be very boring for a while.’</div>
      <div class="choices"><button class="ch" data-i="0"><b>Be very boring</b><span>No private business for a while. You burn a few things.</span>${chips({ d: -15, g: -2 })}</button><button class="ch" data-i="1"><b>Thank him, change nothing</b><span>You know what you are doing.</span></button></div>`,
      m => m.querySelectorAll("[data-i]").forEach(b => b.onclick = () => { if (b.dataset.i === "0") { apply({ d: -15, g: -2 }); Object.keys(P.cool).forEach(k => P.cool[k] = Math.max(P.cool[k], P.day + 120)); } closeModal(); save(); hud(); }), { lock: true });
  }
  function yearReview(y) {
    const ok = P.yr.ops >= Math.max(1, target() - (y === 1950 ? 1 : 0));
    const e = ok ? { g: 6, xp: 12 } : { g: -8, d: 3 };
    apply(e); P.yr = { ops: 0 }; save();
    sfx.telex && sfx.telex(10);
    modal(`<div class="stamp">${ok ? "BEURTEILUNG" : "MANGELHAFT"}</div><div class="kicker">1 January ${y + 1}</div><h1>The year ${y}</h1>
      <div class="result">${esc(CHIEF(P.day))}: ${ok ? "‘Good. I expect the same next year, and a little more.’" : "‘Not enough. The Party notices who is idle.’"}\n\nCases closed: ${P.stats.ops} in total · card index ${cover()}% of the district · ${P.ims} informers · ${staff()} officers</div>${chips(e)}
      <p class="note">Target ${y + 1}: <b>${target()} cases</b> closed.</p><button class="next" id="nx">On to ${y + 1}</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); hud(); syncWorld(); }, { lock: true });
  }

  // ---------- eindes in de proloog ----------
  function ending(kind) {
    P.over = kind; stop(); clear();
    const y = year();
    const T = {
      west: ["Before the Wall", `On a grey morning in ${MON[dOf(P.day).getUTCMonth()]} ${y} you take the S-Bahn from Friedrichstraße, one stop further than usual. In Marienfelde you give your name and rank. The Americans want to know everything about your card index. ${P.f.katrin ? "Katrin follows a month later, with one suitcase." : "Nobody follows you."} In East Berlin, your file is closed with one word: ‘Verräter’.`, "westen"],
      wall: ["Over the Wall", `It takes four minutes. The ladder, the wire, the second wall, the shouting. Then a West Berlin policeman wraps you in a blanket. Bild prints your photograph: ‘Stasi man flees!’. ${P.f.katrin ? "Katrin and Jens are allowed to follow in 1976, after a deal between the two states. Jens does not recognise you." : "You never go back. Not even after 1989."}`, "westen"],
      shot: ["The death strip", `You know the route from your own reports. So do the men in the tower. They are waiting. You survive, which is more than most. Eight years in Bautzen. In 1989 you read in your file who betrayed you: one of your own informers.`, "gearresteerd"],
      caught: ["Now you are the file", `${y}. At five in the morning two colleagues ring your bell. In Hohenschönhausen they ask you the questions you once asked others. They know about the ${P.f.west ? "envelopes from the West" : P.stats.warned ? "warnings" : "little things"}. They know everything. Of course they know everything.`, "gearresteerd"],
      transfer: ["Bitterfeld", `${y}. ${CHIEF(P.day)} has you transferred to security at a chemical combine in Bitterfeld. The air smells of sulphur. You check lorries for twenty years.`, "overgeplaatst"],
    }[kind];
    ctx.addEnding(T[2]);
    modal(`<div class="stamp">${kind === "west" || kind === "wall" ? "FAHNENFLUCHT" : "AKTE GESCHLOSSEN"}</div><div class="kicker">${esc(fmt(P.day))}</div><h1>${esc(T[0])}</h1><div class="result">${esc(T[1])}</div>
      <div class="ep-item"><b>Your service ${1950}–${y}</b><p>${esc(rk().id)} · ${P.stats.ops} cases · ${P.ims} informers · card index ${cover()}% · ${P.stats.warned} people warned · conscience ${P.c}</p></div>
      <button class="next" id="nx">Play again</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); end(); ctx.showTitle(); }, { lock: true, wide: true });
  }
  function finishPrologue() {
    stop(); P.done = true; save();
    const carry = { rank: P.rank, xp: P.xp, g: P.g, c: P.c, d: P.d, dm: P.dm, cards: P.cards, ims: P.ims, built: { ...P.built }, f: { ...P.f }, warned: P.stats.warned, mods: P.mods, gez: P.gez };
    modal(`<div class="stamp">1983</div><div class="kicker">1 March 1983</div><h1>Thirty-three years</h1>
      <div class="result">You came in 1950 to an empty room with a telephone. Now there are ${staff()} officers, ${P.ims} informers and a card index that covers ${cover()}% of Prenzlauer Berg.\n\nKessler calls you in. ‘The Karl-Marx-Jahr, comrade. The district must be quiet. Quieter than ever.’</div>
      <div class="ep-item"><b>What you bring into 1983</b><p>${esc([P.rank >= 5 ? "rank Oberleutnant" : "rank Leutnant", `${Math.min(12, Math.floor(P.cards / 250))} people already in your card index`, P.ims >= 3 ? `${P.ims >= 8 ? 2 : 1} informer${P.ims >= 8 ? "s" : ""} ready` : "", P.built.hav ? "+1 manpower a turn (HA VIII)" : "", P.built.a26 ? "+1 bug (Abteilung 26)" : "", P.dm ? `${P.dm}× Westgeld` : "", P.f.net ? "your own network" : "", P.f.west ? "a phone number in the West" : ""].filter(Boolean).join(" · "))}</p></div>
      <button class="next" id="nx">To March 1983</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); end(); clear(); ctx.begin1983(carry); }, { lock: true });
  }

  // ---------- buiten het boekje ----------
  function privView(el) {
    const now = P.day;
    const list = PRIV.filter(a => (!a.until || now <= dayOf(a.until)) && (!a.from || now >= dayOf(a.from)) && !(a.once && P.f[a.e.f]));
    el.innerHTML = `<div class="kicker">Off the books</div><h2>Your own business</h2><p class="note">Nobody tells you to do any of this. Nobody may find out. Suspicion at 100: you are arrested. ${P.f.net ? "<b>Your network</b> softens every rise in suspicion." : ""}</p>
      <div class="choices">${list.map(a => { const cd = (P.cool[a.id] || 0) - now; const goC = a.go ? goChance(a) : 0; return `<button class="ch priv" data-a="${a.id}" ${cd > 0 ? "disabled" : ""}><b>${esc(a.t)}</b><span>${esc(a.d)}${cd > 0 ? ` <i>(again in ${cd} days)</i>` : ""}${a.go ? ` <b>Chance: ${goC}%</b>` : ""}${a.cost ? ` <b>${a.cost} Mark</b>` : ""}</span>${a.e ? chips(a.e) : ""}</button>`; }).join("")}</div>
      <div class="kicker">Westgeld in the strongbox: ${P.dm ? P.dm + " envelope" + (P.dm > 1 ? "s" : "") : "none"}</div>`;
    el.querySelectorAll("[data-a]").forEach(b => b.onclick = () => privDo(PRIV.find(a => a.id === b.dataset.a)));
  }
  const goChance = a => a.id === "go" ? clamp(92 - P.d / 2, 10, 95) : clamp(18 + (P.f.west ? 25 : 0) + (P.f.net ? 10 : 0) - P.d / 5, 5, 60);
  function privDo(a) {
    if (a.go) {
      return modal(`<h1>${esc(a.t)}?</h1><div class="result">${esc(a.d)}\n\nChance: ${goChance(a)}%. There is no way back.</div><div class="choices"><button class="ch" id="y"><b>Go</b></button><button class="ch" id="n"><b>Not today</b></button></div>`,
        m => { m.querySelector("#n").onclick = closeModal; m.querySelector("#y").onclick = () => { closeModal(); ctx.closeSheet(); const ok = R() * 100 < goChance(a); ending(ok ? (a.id === "go" ? "west" : "wall") : a.id === "go" ? "caught" : "shot"); }; });
    }
    if (a.cost && P.mark < a.cost) return toast(`Not enough money: ${a.cost} Mark needed.`);
    if (a.cost) P.mark -= a.cost;
    apply(a.e); P.stats.priv++; if (a.cool) P.cool[a.id] = P.day + a.cool;
    // risico: wie vaak buiten het boekje gaat, valt op
    if (R() < P.d / 220) { apply({ d: 6 }); toast(`<b>Someone saw you.</b> A curtain moved on the second floor. (Suspicion +6)`); }
    else toast(`<b>Done.</b> ${esc(a.t)}.`);
    sfx.paper(); log(`Off the books: ${a.t}`); save(); hud(); ctx.rerender();
  }

  // ---------- schermen ----------
  function opsView(el) {
    const run = P.ops.filter(o => o.on), wait = P.ops.filter(o => !o.on);
    el.innerHTML = `<div class="kicker">Vorgänge · ${freeSt()} of ${staff()} officer${staff() > 1 ? "s" : ""} free</div><h2>Cases</h2>
      ${run.map(o => `<div class="abop on"><div class="abh"><span class="rk dt">${esc(KIND[o.k][0])}</span><b>${esc(o.t)}</b></div><div class="abp"><i data-op="${o.id}" style="width:${Math.round((1 - o.left / o.dur) * 100)}%"></i></div><small data-opl="${o.id}">${o.left} days left</small></div>`).join("")}
      ${wait.map(o => `<div class="abop"><div class="abh"><span class="rk dt">${esc(KIND[o.k][0])}</span><b>${esc(o.t)}</b></div><p>${esc(o.x)}</p><small>${o.dur} days · ${o.st} officer${o.st > 1 ? "s" : ""} · pick up before ${esc(fmt(o.exp))}</small><button class="next" data-go="${o.id}" ${freeSt() < o.st ? "disabled" : ""}>Assign</button></div>`).join("")}
      ${!P.ops.length ? `<p class="note">No cases right now. The telex will bring new ones. Meanwhile: build, or let time run.</p>` : ""}
      <div class="kicker">Last decisions</div><ul class="ablog">${P.log.slice(0, 6).map(l => `<li>${esc(l)}</li>`).join("") || "<li>Nothing yet.</li>"}</ul>`;
    el.querySelectorAll("[data-go]").forEach(b => b.onclick = () => startOp(b.dataset.go));
  }
  function liveOps() {
    P.ops.filter(o => o.on).forEach(o => { const i = document.querySelector(`[data-op="${o.id}"]`); if (i) i.style.width = Math.round((1 - o.left / o.dur) * 100) + "%"; const s = document.querySelector(`[data-opl="${o.id}"]`); if (s) s.textContent = `${o.left} days left`; });
  }
  function buildView(el) {
    const y = year();
    el.innerHTML = `<div class="kicker">Haushalt · ${P.mark} Mark · +${income()} a month${P.f.cut ? " (cut)" : ""}</div><h2>Build up the office</h2>
      <p class="note">Planstellen: ${P.built.plan || 0} of ${1 + P.rank} (more with promotion). What you build here, you keep in 1983.</p>
      <div class="choices">${BUILD.map(b => {
        const have = b.rep ? false : !!P.built[b.id]; const cost = b.id === "plan" ? planCost(P.built.plan || 0) : b.cost;
        const lock = b.y && y < b.y ? `from ${b.y}` : b.id === "plan" && (P.built.plan || 0) >= 1 + P.rank ? "promotion needed" : "";
        return `<button class="ch${have ? " done" : ""}" data-b="${b.id}" ${have || lock || P.mark < cost ? "disabled" : ""}><b>${have ? "▣" : "□"} ${esc(b.t)}${b.id === "plan" ? ` (${P.built.plan || 0})` : ""}</b><span>${esc(b.d)}</span><span class="cost">${have ? "in place" : lock || `${cost} Mark`}</span></button>`;
      }).join("")}</div>`;
    el.querySelectorAll("[data-b]").forEach(b => b.onclick = () => {
      const B = BUILD.find(x => x.id === b.dataset.b); const cost = B.id === "plan" ? planCost(P.built.plan || 0) : B.cost;
      if (P.mark < cost) return; P.mark -= cost;
      if (B.rep) P.built.plan = (P.built.plan || 0) + 1; else P.built[B.id] = true;
      sfx.stamp(); toast(`<b>${esc(B.t)}</b> ${B.rep ? "approved" : "in place"}.`); log(`Built: ${B.t}`); save(); syncWorld(); hud(); ctx.rerender();
    });
  }
  function recordView(el) {
    const nx = PRANK[P.rank + 1];
    el.innerHTML = `<div class="kicker">Kaderakte · since 8 February 1950</div><h2>${esc(rk().id)}</h2>
      <p class="note">${P.xp} XP${nx ? ` · ${nx.id} at ${nx.xp}` : ""} · head of office: ${esc(CHIEF(P.day))}</p>
      <ul class="brief"><li><b>${staff()}</b> officers (you included)</li><li>Card index: <b>${P.cards} cards</b>, ${cover()}% of the district${P.built.kartei ? "" : " · <i>no cabinet: half gets lost</i>"}</li><li><b>${P.ims}</b> informers · each brings a card a month</li><li>Cases closed: <b>${P.stats.ops}</b> · this year ${P.yr.ops}/${target()}</li><li>Warned off the books: <b>${P.stats.warned}</b></li>${P.f.katrin ? `<li>Family: Katrin${P.gez > 1 ? " and Jens" : ""}</li>` : ""}</ul>
      <div class="kicker">The road to 1983</div><ul class="ablog">${EVENTS.filter(e => P.fired[e.d]).slice(-8).reverse().map(e => `<li>${esc(fmt(dayOf(e.d)))}: ${esc(e.t)}</li>`).join("")}<li>…</li><li>1 March 1983: the Karl-Marx-Jahr</li></ul>`;
  }
  function help() {
    modal(`<h1>1950–1983: Aufbau</h1><div class="result">Time runs by itself. <b>II</b> pauses, <b>1× 2× 3×</b> set the speed (1× is one day per second, 3× about two weeks). The clock stops for history, for finished cases and for decisions.
<b>Cases</b>: assign officers. The case runs in real time; when it is done, you decide what goes into the report.
<b>Build</b>: spend the monthly budget on your office, departments and Planstellen. You keep it all in 1983.
<b>Off the books</b>: your own business. West radio, the black market, warnings, your own network, defection. Suspicion at 100: arrested. Favour at 0: transferred.
<b>Card index</b>: cards are what you know about the district. In 1983 you start with people already in your files.
Each year ${esc("on 1 January")}, the head of office looks at how many cases you closed.</div><button class="next" id="nx">OK</button>`, m => m.querySelector("#nx").onclick = closeModal);
  }
  function intro() {
    const pages = [
      ["8 February 1950", "The Volkskammer passes a short law: there will be a Ministry for State Security. Wilhelm Zaisser is minister, Erich Mielke his deputy.\n\nYou are twenty, a Gefreiter of the Volkspolizei with a good reference from the FDJ. They send you to Prenzlauer Berg to set up an office."],
      ["An empty room", "A desk, a chair, a telephone. No typewriter, no card index, no staff. A budget of a few hundred Mark a month.\n\nIn 1983 this will be a Kreisdienststelle with officers, informers and a card index that knows everyone. How it gets there is up to you."],
      ["Time runs", "There are no turns here. The calendar runs, day by day; you set the speed and it stops when something happens.\n\nYou do not have to obey every rule. But somebody is always watching. Even you."],
    ];
    let i = 0;
    const draw = () => modal(`<div class="kicker">Aufbau ${i + 1}/${pages.length}</div><h1>${pages[i][0]}</h1><div class="result">${esc(pages[i][1])}</div><div class="dots">${pages.map((_, k) => `<i class="${k === i ? "on" : ""}"></i>`).join("")}</div><button class="next" id="nx">${i < pages.length - 1 ? "Next" : "Start the clock"}</button>`,
      m => m.querySelector("#nx").onclick = () => { if (i < pages.length - 1) { i++; draw(); } else { closeModal(); if (!P.ops.length) spawnOp(); ticker("The clock is paused. Read your first case, then tap 1× to start time."); } }, { lock: true });
    draw();
  }

  // ---------- HUD en wereld ----------
  let tickLine = "";
  function ticker(t) { tickLine = t; ctx.world.setNews(t); tickerT = performance.now(); const el = $("#abTick"); if (el) { el.textContent = t; el.classList.remove("fl"); void el.offsetWidth; el.classList.add("fl"); } }
  const bar = (lbl, v, cls) => { const seg = Math.round(v / 10); return `<div class="stat ${cls}"><div class="sl"><span>${lbl}</span><b>${String(v).padStart(3, "0")}</b></div><div class="bar">${Array.from({ length: 10 }, (_, i) => `<i class="${i < seg ? "on" : ""}"></i>`).join("")}</div></div>`; };
  let hudKey = "";
  function hud() {
    if (!P || P.over) return;
    const d = dOf(P.day);
    const key = [P.day, P.speed, P.mark, P.g, P.c, P.d, P.cards, P.ims, busy(), staff(), P.rank, P.ops.length].join("|");
    if (key === hudKey) return; hudKey = key;
    const waiting = P.ops.filter(o => !o.on).length;
    $("#hud").innerHTML = `<div class="hrow"><span class="date abdate">${d.getUTCDate()} ${MON[d.getUTCMonth()].slice(0, 3).toUpperCase()} <b>${d.getUTCFullYear()}</b></span><button class="rk" id="abRk">${esc(rk().id)}</button><button class="help" id="abHelp" aria-label="Help">?</button></div>
      <div class="abspd">${["II", "1×", "2×", "3×"].map((s, i) => `<button data-s="${i}" class="${P.speed === i ? "on" : ""}${!P.speed && i === 1 ? " hint" : ""}">${s}</button>`).join("")}</div>
      <div class="stats">${bar("Favour", P.g, "sg")}${bar("Conscience", P.c, "sc")}${bar("Suspicion", P.d, "sd")}</div>
      <div class="abres"><span><b>${P.mark}</b> Mark</span><span><b>${freeSt()}/${staff()}</b> officers</span><span><b>${cover()}%</b> index</span><span><b>${P.ims}</b> IM</span></div>`;
    $("#hud").querySelectorAll("[data-s]").forEach(b => b.onclick = () => setSpeed(+b.dataset.s));
    $("#abHelp").onclick = help; $("#abRk").onclick = () => sheet(recordView);
    const bOps = $("#abOps"); if (bOps) bOps.innerHTML = `Cases${waiting ? `<b>${waiting}</b>` : ""}`;
    ctx.world.setOffice({ folders: waiting, caseOpen: P.ops.some(o => o.on), date: `${d.getUTCDate()} ${MON[d.getUTCMonth()].slice(0, 3)}`, month: String(d.getUTCFullYear()), badges: { telefoon: waiting ? waiting : "", dossiers: "", onderzoek: "", typemachine: "", gezin: "" } });
  }
  function syncWorld() {
    if (!P) return;
    const y = year(), mo = dOf(P.day).getUTCMonth() + 1;
    ctx.world.setBuild({ tw: !!P.built.tw, cab: !!P.built.kartei, radio: !!P.built.radio, pin: !!P.built.pin, kas: !!P.built.kas, photo: !!P.f.katrin, book: true, news: true });
    ctx.world.setEra(y); ctx.world.setBorder(P.day >= dayOf("1961-08-13"));
    // IM's als blauwe kegels boven gebouwen: de wijk raakt zichtbaar „gedekt“
    const ids = ctx.buildings.map(b => b.id), ims = {}; for (let i = 0; i < Math.min(P.ims, 24); i++) { const k = ids[(i * 7) % ids.length]; ims[k] = (ims[k] || 0) + 1; }
    const bugs = {}; if (P.built.a26) ids.slice(0, 2).forEach(k => bugs[k] = 1);
    const sy = Object.keys(SLOGAN_PRO).map(Number).filter(k => k <= y).pop();
    ctx.world.setDistrict({ info: {}, bugs, ims, winter: mo <= 2 || mo === 12, finale: false, year: "p" + sy, festive: mo === 5, subbotnik: mo === 4, fdj: mo === 5, pioneers: mo === 6, queue: y < 1958 ? 12 : 5, intershop: y >= 1962 });
  }
  function bar0() {
    let b = $("#abBar"); if (!b) { b = document.createElement("nav"); b.id = "abBar"; document.body.appendChild(b); }
    b.innerHTML = `<div id="abTick">${esc(tickLine || "Telex: Ministry for State Security founded.")}</div><div class="abbtn"><button id="abOff">Office</button><button id="abWijk">District</button><button id="abOps">Cases</button><button id="abBuild">Build</button><button id="abPriv">Private</button></div>`;
    b.querySelector("#abOff").onclick = () => { ctx.closeSheet(); ctx.setMode("office"); };
    b.querySelector("#abWijk").onclick = () => { ctx.closeSheet(); ctx.setMode("district"); };
    b.querySelector("#abOps").onclick = () => sheet(opsView);
    b.querySelector("#abBuild").onclick = () => sheet(buildView);
    b.querySelector("#abPriv").onclick = () => sheet(privView);
  }
  function onOffice(k) {
    if (k === "wijk") return ctx.setMode("district");
    if (k === "telefoon" || k === "typemachine" || k === "onderzoek" || k === "dossiers") return sheet(opsView);
    if (k === "kartotheek" || k === "prikbord" || k === "kalender") return sheet(recordView);
    if (k === "kassette") return sheet(privView);
    if (k === "radio") { if (!P.f.rias) toast("The RFT radio plays Radio DDR. If you turn the dial, there is RIAS. Not here. At home, maybe (Private)."); else toast("RIAS, very softly. Somewhere a colleague coughs. You turn it off."); return; }
    if (k === "krant") return toast(`<b>Neues Deutschland:</b> ${esc(tickLine || "The plan is being fulfilled.")}`);
    if (k === "gezin") return toast(P.gez > 1 ? "Katrin and Jens, on the Baltic coast at Binz." : "Katrin, at the Kulturhaus, laughing at something you said.");
    if (k === "boek") return help();
  }

  function begin() { document.body.classList.add("aufbau"); bar0(); hudKey = ""; hud(); syncWorld(); ctx.setMode("office"); start(); }
  function end() { stop(); document.body.classList.remove("aufbau"); const b = $("#abBar"); if (b) b.remove(); ctx.world.setBuild(null); ctx.world.setBorder(true); ctx.world.setEra(9999); P = null; }

  document.addEventListener("visibilitychange", () => { if (P && document.hidden) save(); });
  return {
    active: () => !!P && !P.over,
    saved: () => { const s = load(); return s && !s.over && !s.done ? s : null; },
    label: s => fmt(s.day),
    clear,
    newGame(mods) { fresh(mods); save(); begin(); intro(); },
    resume() { P = load(); if (!P) return false; P.speed = 0; begin(); toast("Paused. Tap <b>1×</b> to let time run again."); return true; },
    onOffice,
    rerender: () => ctx.rerender(),
    // test-haakjes
    _P: () => P, _day: n => { for (let i = 0; i < n; i++) { P.day++; if (dayTick()) break; } hud(); }, _spawn: spawnOp, _done: id => { const o = P.ops.find(o => o.id === id); if (o) opDone(o); },
  };
}
