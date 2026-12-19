// ===================== 6c: VOORBIJGANGERS AANSPREKEN =====================
// Iedereen op straat is aanspreekbaar. Een onbekende voorbijganger zegt één korte regel over de wijk (per tijdvak),
// soms een roddel over een echte bewoner. Een roddel is geen bewijs: hij komt niet in de kartotheek.
// Roddels alleen over dingen die buren van elkaar weten (Westpakete, de kerk, drank, Eingaben, werk); nooit over strafbare zaken.
import { monthOf } from "./data.js";
import { Bd, S, rand, turn } from "./state.js";
import { youGossip } from "./geheugen.js";

const ym = () => { const T = turn(); return T.y * 100 + monthOf(T); };
// [tekst, voorwaarde op jaar×100+maand]
const LINES = {
  1: [
    ["They've bricked up the front windows on Bernauer Straße. My sister lives over there, and on Sundays we wave.", y => y >= 196109],
    ["I took the S-Bahn to Gesundbrunnen every morning for eleven years. Now I can't, and my job in Wedding is gone."],
    ["There are oranges at the Konsum, somebody said. By the time I get there there won't be."],
    ["The coal has come for number twelve. If you see the coalman, tell him it's the second courtyard."],
    ["You're not from the Wohnungsverwaltung, are you? The roof at the back has been leaking since the winter."],
    ["My boy has been called up. Since January they all have to go, and he's only just finished his apprenticeship.", y => y >= 196202],
    ["Every night the floodlights by the border. You get used to it, they say. I haven't yet."],
  ],
  2: [
    ["The Kaufhalle had bananas on Tuesday. I was at work, of course."],
    ["My daughter has been on the list for a new flat for six years. Central heating, hot water out of the wall. Imagine."],
    ["I signed for a Trabant in 1968. They say I'm about halfway there."],
    ["Coffee's gone up again, and now there's this Kaffee-Mix. My husband won't touch it.", y => y >= 197708],
    ["They showed the football on the Western channel last night. Every set in our house was turned down low."],
    ["There's a man from the Volkssolidarität collecting on every landing. I gave him a mark so he'd go away."],
  ],
  3: [
    ["There's a queue outside the Kaufhalle. Nobody knows what for, so I joined it to be safe."],
    ["My nephew applied to leave. Now he sweeps the yard at the cemetery and waits."],
    ["There are young people in the Zionskirche on Friday evenings now, with candles and a typewriter.", y => y >= 198610],
    ["They've painted the fronts in the Husemannstraße for the anniversary. Go round the corner and it's the same grey as ever.", y => y >= 198704],
    ["Half my brigade went to Hungary on holiday this summer. Only two have come back.", y => y >= 198908],
    ["My grandson wants a pair of jeans from the Exquisit shop. A week's wages, for trousers."],
  ],
  4: [
    ["The Kaufhalle is a West supermarket now. Everything's there, and nobody has the money for it."],
    ["My firm was bought by a company from Stuttgart. A year later they closed it."],
    ["Have you applied to see your file? My neighbour got hers, and now she doesn't speak to her brother."],
    ["The station has a new name now. The street still has the old one, for the time being."],
  ],
};
const GOSSIP = {
  westfam: n => `${n}? Gets a parcel from Hamburg every Christmas, and makes sure the whole stairwell sees it arrive.`,
  kerk: n => `${n}? Never misses a Sunday at the Zionskirche. Never misses a Monday at work either, mind.`,
  drank: n => `${n}? You can hear ${n.split(" ")[0]} on the stairs on a Friday night. The whole house can.`,
  klager: n => `${n}? Writes an Eingabe about something every month. The bins, the roof, the neighbours.`,
};
const COLD = ["‘I don't know anything. I've got to get on.’", "‘Ask someone else.’ The voice is polite, and the back of the coat is already turning away.", "‘Nice weather.’ That is all you get."];

function gossip() {
  if (!S || Math.random() > 0.35) return null;
  const ps = (S.people || []).filter(p => !p.family && p.status !== "im" && p.status !== "gevlucht" && p.id !== "kessler" && p.id !== "fuchs");
  const c = ps.filter(p => (p.traits || []).some(t => GOSSIP[t]));
  if (Math.random() < 0.7 && c.length) { const p = rand(c), t = rand(p.traits.filter(t => GOSSIP[t])); return `‘${GOSSIP[t](p.name)}’`; }
  const w = ps.filter(p => p.work && p.work !== "mfs" && Bd(p.work)); if (!w.length) return null;
  const p = rand(w); return `‘${p.name}? Works at the ${Bd(p.work).name}. Always the first one out of the door in the morning.’`;
}
// tekst voor een onbekende voorbijganger
export function passerLine() {
  const ch = S.civ ? 4 : Math.min(3, S.ch || 1), now = ym();
  if (!S.civ && S.rep && S.rep.buurt < 20) return { k: "cold", t: rand(COLD) };
  const y = youGossip(); if (y) return { k: "you", t: y };   // spoor A · Wijk (A5): de wijk weet wat jij deed
  const g = !S.civ && gossip(); if (g) return { k: "gossip", t: g };   // 1992: geen roddels over Westpakete meer
  const L = (LINES[ch] || LINES[1]).filter(x => !x[1] || x[1](now));
  return { k: "line", t: `‘${rand(L)[0]}’` };
}
// merkje boven bewoners die je nog niet kent: alleen het huis (de wijk weet wie waar woont)
const HOUSE = { kollwitz: "Kollwitzstr. 12", lychener: "Lychener Str. 40", greif: "Greifswalder Str.", dimi: "Dimitroffstr." };
export const houseTag = p => HOUSE[p.home] || "Neighbour";
