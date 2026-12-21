// ===================== R3: vrije tijd in Prenzlauer Berg =====================
// Wat mensen in de jaren tachtig deden na het werk. Eén ‘Feierabend’ per beurt, kost geen mankracht.
// Wie er volgens zijn dagritme (life.js) ’s avonds komt, kun je daar tegenkomen.
// Feiten (gecontroleerd 4 dec 2026): BFC Dynamo speelde in het Jahn-Sportpark (behalve tijdens de verbouwing 1986–87)
// en werd 1979–1988 tien keer op rij kampioen; Zeiss-Großplanetarium geopend 9 okt. 1987 in het Ernst-Thälmann-Park;
// DEFA-films: Insel der Schwäne (1983), Erscheinen Pflicht (première 16-5-1984), Ete und Ali (1985),
// Das Haus am Fluß (première 16-1-1986), Die Alleinseglerin (in de bioscoop 13-4-1987), Einer trage des anderen Last (1988),
// Coming Out (première 9-11-1989, Kino International). U-Bahnhof aan de Schönhauser Allee heette 1950–1991 Dimitroffstraße.
import { turnIndex } from "./data.js";

// at = [x, z] in celmaten (×CELL), face = draaiing van het bord
export const SPOTS = [
  { id: "konnopke", name: "Konnopke's Imbiss", short: "Konnopke", at: [-4.29, -1.25], face: -Math.PI / 2, prop: "stand", sign: "KONNOPKE", sub: "Currywurst · seit 1930", bg: "#f2d24a", fg: "#8a1a12",
    desc: "A sausage stand under the elevated railway at U-Bahnhof Dimitroffstraße. Private, family-run, and the queue says it is the best in Berlin." },
  { id: "kino", name: "Kino Colosseum", short: "Colosseum", at: [-4.21, -1], face: -Math.PI / 2, prop: "front", sign: "COLOSSEUM", sub: "Filmtheater · Schönhauser Allee", bg: "#1d1d1d", fg: "#f4d27a",
    desc: "The big cinema on Schönhauser Allee. DEFA films, Soviet films, and now and then something from the West that everybody has already seen on ARD." },
  { id: "kegel", name: "Kegelbahn ‘Gut Holz’", short: "Kegelbahn", at: [-2.874, -1.753], face: 0, prop: "front", sign: "GUT HOLZ", sub: "Gaststätte · Kegelbahn", bg: "#6a2a1e", fg: "#f2e6c8",
    desc: "A Kneipe with two skittle lanes in the cellar. Brigade evenings, Kegelclub on Thursdays, Berliner Pilsner by the half-litre." },
  { id: "eis", name: "Eisdiele am Kollwitzplatz", short: "Eisdiele", at: [-1.8, 0.26], face: 0, prop: "stand", sign: "EIS", sub: "Softeis · 2 Kugeln 40 Pf", bg: "#e8eef2", fg: "#2a5a8a",
    desc: "Softeis from a machine that is always about to break. In summer the queue goes round the corner." },
  { id: "dynamo", name: "BFC Dynamo im Jahn-Sportpark", short: "BFC Dynamo", at: [-4.84, 1.316], face: 0, prop: "post", sign: "BFC DYNAMO", sub: "Oberliga · Sa 15.00", bg: "#7a1a2a", fg: "#f2e6c8",
    desc: "The Ministry's club. Champions every year since 1979. Half the stand is colleagues; the other half hates you for it." },
  { id: "planet", name: "Zeiss-Großplanetarium", short: "Planetarium", at: [4, -1.68], face: 0, prop: "post", sign: "PLANETARIUM", sub: "Ernst-Thälmann-Park", bg: "#1f3a63", fg: "#e6ecf4",
    desc: "A silver dome in the new Thälmann-Park, the biggest planetarium in the GDR. Opened for the city's 750th birthday." },
  // spoor D · W6d: het kioskje (collect.js). eve: 0 = geen Feierabend-plek
  { id: "kiosk", name: "Newspaper kiosk", short: "Kiosk", at: [-2.2, 0.26], face: 0, prop: "kiosk", sign: "ZEITUNGEN", sub: "Deutsche Post", bg: "#e0b030", fg: "#1d1b18", eve: 0,
    desc: "A green kiosk of the Deutsche Post on Kollwitzplatz. Newspapers, postcards, and once a month the Mosaik." },
];
export const SPOT_ICON = { kiosk: "K", konnopke: "W", kino: "▶", kegel: "9", eis: "E", dynamo: "B", planet: "*" };
export const spotById = id => SPOTS.find(s => s.id === id);

const FILMS = {
  // R4: DEFA-films in Akte I en II (gecontroleerd 6 dec: Der Fall Gleiwitz première 24-8-1961, Kino Babylon; Königskinder in de bioscoop 7-9-1962; Mama, ich lebe 24-2-1977)
  1961: ["Der Fall Gleiwitz", "how the SS staged an attack on a German radio station in 1939 to start a war. The première was eleven days after the border closed"],
  1962: ["Königskinder", "two young lovers in the thirties, one a communist, one not, and a war that keeps them apart"],
  1976: ["an Indianerfilm with Gojko Mitić", "the Yugoslav who plays every noble chief in the East. The cinema is full of fathers who pretend they came for the children"],
  1977: ["Mama, ich lebe", "four German soldiers who have gone over to the Red Army in 1944, and are sent back across the front"],
  1983: ["Insel der Schwäne", "a boy from the countryside is moved into a new Plattenbau in Marzahn and hates it. The Party papers did not like it either"],
  1984: ["Erscheinen Pflicht", "a functionary's daughter, an FDJ rally where attendance is compulsory, and a girl who starts to look properly"],
  1985: ["Ete und Ali", "two lads just out of the army, a borrowed motorbike, a village that does not want them back"],
  1986: ["Das Haus am Fluß", "1942, a family of women on a river, and who betrays whom when there is nothing left to eat"],
  1987: ["Die Alleinseglerin", "a single mother inherits an old sailing boat. The whole film is about not giving up the boat"],
  1988: ["Einer trage des anderen Last", "1950, a sanatorium: a young People's Police officer and a vicar share a room and slowly stop hating each other"],
  1989: ["Einer trage des anderen Last", "still showing. People keep coming back to the scene where the policeman and the vicar laugh together"],
};

// is de plek er (nog) in deze beurt?
export function spotOpen(sp, S, T) {
  if (sp.id === "planet") return S.t >= turnIndex("1987-okt");
  if (sp.id === "dynamo" && T.y < 1966) return false;
  if (sp.id === "dynamo") return T.y !== 1986 && !(T.y === 1987 && S.t < turnIndex("1987-sep"));
  if (sp.id === "eis") return !T.winter;
  return true;
}
export function spotClosedLine(sp, T) {
  if (sp.id === "planet" && T.y < 1984) return "The gasworks. Gasometers, a fence, and the smell of coal gas when the wind turns.";
  if (sp.id === "dynamo" && T.y < 1966) return "Floodlights off. No league match here tonight.";
  if (sp.id === "planet") return T.y >= 1986 ? "Behind the fence, a dome is going up. ‘For the 750th,’ says the sign." : "A building site. Nobody will say what for.";
  if (sp.id === "dynamo") return "The Sportpark is being rebuilt. BFC plays its home games elsewhere this season.";
  if (sp.id === "eis") return "Closed for the winter. A cardboard sign: ‘Back in spring’.";
  return "";
}

// keuzes per plek. H = helpers uit game.js: { S, T, P, rand, R, here(spotId) → bewoners die er nu zijn, gossip(), family, film }
export function spotChoices(sp, H) {
  const T = H.T, here = H.here(sp.id), who = here[0];
  const meet = who ? `${who.name} is here too.` : "Nobody you know. For once.";
  switch (sp.id) {
    case "konnopke": return {
      intro: `A Currywurst ohne Darm, a paper plate, a wooden fork. The trains rattle overhead every few minutes. ${meet}`,
      ch: [
        { t: "Eat standing at the counter", d: "Listen. Tap what matters.", mini: "listen", go: m => H.listened(here, "konnopke", m) },
        { t: "Bring two home for Katrin and Jens", d: "Family +4", e: { fam: 4 }, r: "Jens eats his on the stairs before you are even inside. Katrin pretends she isn't hungry, then eats half of yours." },
      ] };
    case "kino": {
      const f = T.key === "1989-nov" ? ["Coming Out", "tonight's premiere is at the Kino International, not here. The Colosseum shows whatever it showed last week. Nobody is watching anyway"] : FILMS[T.y];
      return {
        intro: `Tonight at the Colosseum: ${/^[a-z]/.test(f[0]) ? f[0] : `„${f[0]}“`}: ${f[1]}. ${meet}`,
        ch: [
          { t: "Take Katrin", d: "Family +6, Conscience +2", mini: "film", e: { fam: 6, c: 2 }, r: "In the dark she takes your hand. Afterwards you walk home the long way, along the Hochbahn, and for once you talk about the film and not about work." },
          { t: "Sit at the back and watch the audience", d: "Who laughs at the wrong moment?", mini: "film", audience: true, go: m => m ? H.watch(here, "kino") : { r: "You watched the film. Only the film. It was better than you expected.", e: { c: 1 } } },
        ] };
    }
    case "kegel": return {
      intro: `Two lanes in the cellar, a scoreboard in chalk, smoke you could stand a skittle on. ${meet}`,
      ch: [
        { t: "Bowl a round with the regulars", d: "Three balls. Bowl well and they talk.", mini: "bowl", go: m => H.bowl(here, m) },
        { t: "Buy a round", d: "Costs 1 West coffee as a prize for the best throw. Buys goodwill and a true story.", need: "kaffee", go: () => H.gossip(here, "kegel", true) },
      ] };
    case "eis": return {
      intro: `Softeis, vanilla and chocolate twisted together, if the machine is having a good day. The benches on Kollwitzplatz are full. ${meet}`,
      ch: [
        { t: "Take Jens for an ice cream", d: "Family +5", e: { fam: 5 }, r: "Jens tells you about school: who sits next to whom, who has a Western pencil case. You catch yourself making a note. You stop." },
        { t: "Sit on a bench and watch the square", d: "Who meets whom?", go: () => H.couple() },
      ] };
    case "dynamo": return {
      intro: `BFC against whoever it is this week. The floodlights come on at half time. ${meet}`,
      ch: [
        { t: "Sit with Kessler in the main stand", d: "Favour +4. He likes to be seen with his officers.", e: { g: 4 }, r: "A soft penalty in the 80th minute. Kessler applauds politely. In the away block they chant something about who the referee works for. Nobody writes it down. Today." },
        { t: "Stand on the terrace with the fans", d: "Listen between the chants. Tap what matters.", mini: "listen", go: m => H.listened(here, "dynamo", m) },
      ] };
    case "planet": return {
      intro: "A silver dome among the new blocks of the Thälmann-Park. Inside, the projector turns the ceiling into a night without lamp-posts.",
      ch: [
        { t: "Go with Katrin and Jens", d: "Family +6, Conscience +3", mini: "stars", e: { fam: 6, c: 3 }, r: "For an hour the sky has no Wall in it. Jens wants to be a cosmonaut now, like Sigmund Jähn. Katrin leans her head on your shoulder." },
        { t: "Go alone", d: "Conscience +4", mini: "stars", e: { c: 4 }, r: "The voice explains how far away everything is. It helps, a little, to be small." },
      ] };
  }
  return { intro: "", ch: [] };
}
