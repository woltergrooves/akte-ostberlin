// Fase 5d: satire uit het Westen. Fictief West-Berlijns satireblad „Der Mauerspecht“ en radiozender „Mauerblick“.
// Elke beurt één kop. Als de speler iets zichtbaars deed (arrestatie, Zersetzung, verkeerde dader...), lekt het
// en schrijft het blad erover. Dan wil Kessler weten hoe het lekte (verdenking +).
// Toon: droog en spottend, nooit flauw. Alles fictief, de geschiedenis niet.

export const SAT_SRC = { MS: "Der Mauerspecht", MB: "Radio Mauerblick" };

// algemene koppen per jaar: [kop, onderregel]
const GEN = {
  1961: [
    ["East Berlin builds a wall ‘to protect the peace’. Peace not available for comment", "The wall faces the wrong way, say engineers. The government says that is the point."],
    ["Aerials turned East: viewers now enjoy the full programme of the test card", "The FDJ climbs on roofs for socialism. Several also fall off for it."],
  ],
  1962: [
    ["Conscription arrives in the GDR: ‘Finally, everyone gets to see the border up close’", "Eighteen months. Uniform included. Return ticket not included."],
    ["Tunnel traffic under Bernauer Straße exceeds the U-Bahn", "The Volkspolizei promises to dig deeper. Literally."],
  ],
  1976: [
    ["Palast der Republik opens with a thousand lamps. Electricity rationed in Prenzlauer Berg", "‘Erich's lamp shop’ is open daily. The rest of the country is open by appointment."],
    ["Biermann sings in Cologne, the GDR revokes the audience", "A spokesman: ‘He may keep his guitar. We keep the country.’"],
  ],
  1977: [
    ["GDR invents coffee without coffee", "Kaffee-Mix: 51 per cent coffee, 49 per cent patience. Pensioners report the patience tastes better."],
    ["Youth chants on Alexanderplatz. Volkspolizei confirms: ‘It was the acoustics’", "Officials say the Wall must not go. It has a contract until the year 2000."],
  ],
  1983: [
    ["East Berlin celebrates Karl Marx Year with record queues", "Organisers confirm the queues were spontaneous. The bananas were not."],
    ["Peace movement in the GDR: ‘Swords to Ploughshares’ badge declared a weapon", "Wearers are asked to remove the badge, the sleeve or, if necessary, the student."],
    ["Stasi recruits 2,000 new staff: ‘We simply had not heard enough’", "The ministry denies having ears in every flat. It says it has two."],
  ],
  1984: [
    ["Orwell's year passes quietly in the East", "A spokesman: ‘We did not need a novel. We had a five-year plan.’"],
    ["Thousands allowed to leave for the West. The rest asked to stop asking", "Applications are now processed in the order they are lost."],
    ["GDR at 35: still too young to travel alone", "Citizens may visit the West on reaching pensionable age. The state reaches it in 1999."],
  ],
  1985: [
    ["Moscow gets a new man who talks. East Berlin turns the volume down", "Honecker sends congratulations and a list of words not to translate."],
    ["Forty years since liberation. Liberation postponed for further review", "The relevant form is out of stock."],
    ["Trabant waiting list reaches twelve years: ‘Plenty of time to choose the colour’", "The colour is beige."],
  ],
  1986: [
    ["Party congress re-elects everyone, including the applause", "Delegates clapped for nine minutes. Stopping first is not recommended."],
    ["Chernobyl cloud stops at the GDR border, says Neues Deutschland", "Officials praise the cloud for its discipline. Spinach sales collapse anyway."],
    ["Prenzlauer Berg poets publish in editions of twelve", "Eleven copies are read by the Stasi. The twelfth is the poet's."],
  ],
  1987: [
    ["Berlin is 750. Both halves celebrate. Separately", "East Berlin builds a stage. West Berlin builds a louder one, facing the Wall."],
    ["Concert at the Reichstag: East Berlin youths listen, police listen to them", "Several arrests for ‘singing in the wrong direction’."],
    ["Gorbachev reforms Russia. The GDR redecorates instead", "Kurt Hager: ‘If your neighbour re-papers his flat, must you re-paper yours?’"],
  ],
  1988: [
    ["Soviet magazine Sputnik banned in the GDR for being too Soviet", "Readers now smuggle Moscow press from West Berlin. History enjoys this."],
    ["Zion Church raided: Stasi confiscates a printing press and its own reputation", "Next week's vigil is expected to be the largest so far. Thanks are due."],
    ["East Berlin protestors quote Rosa Luxemburg. They are arrested for it", "Luxemburg could not be reached for comment, having been a martyr since 1919."],
  ],
  1989: [
    ["Local elections: 98.85% approval. The other 1.15% are being looked into", "Church observers counted the votes. The state counted the church observers."],
    ["Hungary cuts the fence. Thousands of East Germans discover a sudden love of Lake Balaton", "Holiday bookings for Hungary are up. Return bookings are not."],
    ["Fortieth birthday: the GDR blows out the candles and some of the guests", "Gorbachev's present was a sentence: ‘Life punishes those who come too late.’"],
  ],
};

// koppen bij wat jij deed. {who} = beschrijving zonder naam, {street} = straat, {item} = Kaufhalle-waar
const DEED = {
  arrest: [
    ["Prenzlauer Berg: {who} fetched at five in the morning", "Neighbours note the grey Wartburg was, for once, on time. The building is now very quiet and extremely loyal."],
    ["{street}: one tenant fewer, one file thicker", "Our source says the arrest took nine minutes. The paperwork is expected to take forty years."],
    ["East Berlin eases its housing shortage", "{Who} in {street} no longer needs a flat. Applicants for it are asked not to ask why."],
  ],
  zers: [
    ["{Who} in Prenzlauer Berg reports strange luck: everything goes wrong", "Friends keep their distance, letters arrive opened, the bicycle moves two metres every night. Officially, it is all imagination."],
    ["New GDR sport: making {who} doubt their own front door", "The ministry calls it ‘Zersetzung’. Psychologists call it something else. They are not asked."],
  ],
  wrong: [
    ["Case solved in Prenzlauer Berg. The culprit, unfortunately, was someone else", "The real author of the {case} is said to be ‘pleased with the outcome’."],
    ["Stasi closes {case} investigation: ‘The wrong man is better than no man’", "Our correspondent asks whether the leaflets will now stop. They will not."],
  ],
  solved: [
    ["{Case} in Prenzlauer Berg: Stasi catches someone. Possibly even the right one", "The Kreisdienststelle celebrates with coffee. The real kind, for once."],
  ],
  recruit: [
    ["Survey in Prenzlauer Berg: every third resident informs on the other two", "Response rate 100%. The forms were filled in by the residents and then, separately, about them."],
    ["Informer shortage over: {street} now reports on itself", "Residents are advised to argue only in the cellar. The cellar is advised to listen."],
  ],
  bug: [
    ["Plumbers in Prenzlauer Berg overwhelmed: the walls are full of wires", "‘We open a pipe and someone says: please close that, we are recording,’ one tradesman tells us."],
    ["{street}: tenants talk loudly about the weather, just in case", "A new phrase is spreading: ‘Say hello to the lamp.’"],
  ],
  observe: [
    ["Kollwitzplatz: men in identical parkas now outnumber the pigeons", "Both groups watch the same benches. Only the pigeons are paid in breadcrumbs."],
    ["East Berlin's busiest profession: standing in a doorway reading the same newspaper", "Some agents have now read Neues Deutschland of 12 March forty times. It does not improve."],
  ],
  slogan: [
    ["New banner over Prenzlauer Berg: ‘{slogan}’", "Residents walk underneath it every morning on the way to the queue. Nobody has looked up since 1971."],
    ["‘{slogan}’, says the banner. The building opposite has had no hot water since spring", "A spokesman explains that the banner had priority. It is red, it is new and it does not leak."],
  ],
  queue: [
    ["{item} spotted in a Prenzlauer Berg Kaufhalle. Queue reaches Poland", "The first customers joined at dawn. The last joined out of habit and did not ask what for."],
    ["Kaufhalle report: {item} available, briefly", "One resident bought four. ‘Not to eat. To swap for a spare part for the Trabant I'll get in 1996.’"],
  ],
};
// Kessler: hoe lekte dit? Wordt in de wachtrij gezet als een kop over jouw daad gaat.
export const LEAK_EVENT = {
  id: "lek", via: "telefoon", title: "How did this leak?", who: "Major Horst Kessler — your chief",
  text: "Kessler holds up {thing}. ‘This is our operation. From last month. {where}. In the West. With jokes.’ He puts it down very carefully. ‘Somebody talks, comrade. Make sure it isn't you.’",
  choices: [
    { t: "‘Fuchs was in the building that morning.’", d: "Point at your rival.", cond: S => S.flags.fuchsMet, e: { fu: 12, g: 2, c: -2 }, r: "Kessler nods slowly. Fuchs will hear of this. He always does." },
    { t: "Ask Abteilung M to check the post from the district", d: "A leak hunt. Costs 1 manpower next turn.", e: { mk: -1, g: 4, d: 1 }, fx: S => { S.sat = S.sat || {}; S.sat.hunt = S.t + 3; }, r: "Abteilung M opens every letter to the West for three months. The Mauerspecht will have to work harder." },
    { t: "‘Half the building watched from the stairs, Genosse Major.’", d: "The truth. Kessler doesn't like the truth.", e: { d: 4, c: 2, g: -2 }, r: "Kessler writes something on a card. The card goes into a drawer. The drawer has your name on it." },
  ],
};

const MONTHS = { jan: 1, mrt: 3, apr: 4, jun: 6, jul: 7, aug: 8, sep: 9, okt: 10, nov: 11, dec: 12 };
const pickN = (arr, n) => arr[((n % arr.length) + arr.length) % arr.length];
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] || "");

// wk = daden van de vorige beurt: { arrest:[pid], zers:[pid], wrong:[case], solved:[case], recruit:n, bug:[bid], observe:n }
// ctx = { P(id), B(id), people, buck, t, year, seed }
export function makeClip(wk, ctx) {
  const n = ctx.seed + ctx.t * 7;
  const who = p => { if (!p) return "a resident"; const job = String(p.job).split(" — ")[0]; const j = (p.age >= 55 && !/retired|pension/i.test(job) ? "elderly " : "") + job; return (/^[aeiou]/i.test(j) ? "an " : "a ") + j; };
  const street = p => { const b = p && ctx.B(p.home); return b ? b.name.replace(/ \d+$/, "").replace("Plattenbau ", "the Plattenbau on ") : "Prenzlauer Berg"; };
  const hunted = ctx.sat && ctx.sat.hunt && ctx.sat.hunt > ctx.t;
  const leakP = hunted ? 0.25 : 1;
  let kind = null, v = {}, pid = null, chance = 0;
  if (wk.arrest && wk.arrest.length) { kind = "arrest"; pid = wk.arrest[0]; chance = 0.75; }
  else if (wk.zers && wk.zers.length) { kind = "zers"; pid = wk.zers[0]; chance = 0.55; }
  else if (wk.wrong && wk.wrong.length) { kind = "wrong"; v.case = wk.wrong[0].replace(/^(an?|the) /i, "").toLowerCase(); chance = 0.6; }
  else if (wk.solved && wk.solved.length) { kind = "solved"; v.case = wk.solved[0].replace(/^(an?|the) /i, "").toLowerCase(); chance = 0.35; }
  else if (wk.bug && wk.bug.length) { kind = "bug"; v.street = (ctx.B(wk.bug[0]) || {}).name || "Prenzlauer Berg"; chance = 0.35; }
  else if (wk.recruit) { kind = "recruit"; chance = 0.3; }
  else if ((wk.observe || 0) >= 3) { kind = "observe"; chance = 0.4; }
  if (pid) { const p = ctx.P(pid); v.who = who(p); v.Who = v.who[0].toUpperCase() + v.who.slice(1); v.street = street(p); }
  if (v.case) v.Case = v.case[0].toUpperCase() + v.case.slice(1);
  if (v.street) v.street = v.street.replace(/ \d+$/, "");
  if (kind && ctx.rnd() < chance * leakP) {
    const [h, s] = pickN(DEED[kind], n);
    return { src: n % 3 === 0 ? "MB" : "MS", head: fill(h, v), sub: fill(s, v), leak: ["arrest", "zers", "wrong", "bug"].includes(kind), kind, pid };
  }
  if (ctx.buck && ctx.rnd() < 0.5) { const [h, s] = pickN(DEED.queue, n); return { src: "MS", head: fill(h, { item: ctx.buck }), sub: fill(s, { item: ctx.buck }), leak: false, kind: "queue" }; }
  if (ctx.slogan && ctx.rnd() < 0.3) { const [h, s] = pickN(DEED.slogan, n); return { src: "MS", head: fill(h, { slogan: ctx.slogan }), sub: s, leak: false, kind: "slogan" }; }
  const [h, s] = pickN(GEN[ctx.year] || GEN[1983], n + (MONTHS[ctx.key && ctx.key.slice(5)] || 0));
  return { src: n % 4 === 1 ? "MB" : "MS", head: h, sub: s, leak: false, kind: "gen" };
}

// radiopresentator van Mauerblick
export const RADIO_INTRO = [
  "Mauerblick, the station you can hear from the other side. Good evening to our listeners in the East, and to the gentlemen taking notes.",
  "This is Mauerblick on 88.8. Hello Prenzlauer Berg. Hello also to the man in the parka by the phone box. Wrap up, it's cold.",
  "Mauerblick, West Berlin. We read the news from over there so they don't have to.",
];
