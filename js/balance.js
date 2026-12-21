// ===================== Q9 · BALANS: moeilijkheid, taaie meters, de maand die bezinkt =====================
// Alles wat de zwaarte van het spel bepaalt, staat hier bij elkaar. Pure functies op een spelstand; gemeten met tools/bot/balans.mjs.
// S.lv = light | service | strict (lui: oude saves = service) · S.free = vrije modus (zonder de hoofdlijn)
export const LEVELS = {
  //          sus = Verdenking omhoog ×, fade = [vast, deel] eraf per maand, loss = Gunst omlaag ×, plan = het eigen deel van het jaardoel, ch = kans in %-punten, mk = mensen per dag
  light:   { t: "Quiet posting", d: "Kessler is patient, suspicion fades quickly, and the odds are kinder. For the story.", sus: 0.6, fade: [4, 0.12], loss: 0.7, plan: n => n, ch: 8, mk: 1 },
  service: { t: "Normal duty", d: "The game as it is meant. Careless officers are found out, careful ones get through.", sus: 0.9, fade: [1, 0.06], loss: 1, plan: n => Math.ceil(n * 1.5), ch: 0, mk: 0 },
  strict:  { t: "Under observation", d: "A higher annual target, worse odds, and a file on you that hardly fades.", sus: 1.3, fade: [0, 0.04], loss: 1.25, plan: n => Math.ceil(n * 1.5) + 1, ch: -6, mk: 0 },
};
export const lvOf = S => LEVELS[S && S.lv] || LEVELS.service;

// Taaie meters: hoe dichter bij het uiterste, hoe minder een stap nog doet (nooit minder dan 1). Vroeger stond Gunst na twee
// maanden op 100 en Geweten na vier maanden op 0, en deed geen enkele keuze er daarna nog toe.
// up/down: [vanaf, rest aan het einde]; daartussen loopt het recht af.
const TOUGH = {
  gunst: { up: [50, 0.1] }, geweten: { up: [70, 0.3], down: [60, 0.08] }, gezin: { up: [60, 0.2] }, dossier: { up: [70, 0.6] },
  buurt: { up: [60, 0.25], down: [40, 0.15] }, kerk: { up: [60, 0.25], down: [40, 0.15] },
};
export function tough(k, v, n) {
  if (!n) return 0;
  const c = TOUGH[k] || {}, w = n > 0 ? c.up : c.down; let f = 1;
  if (w) { const far = n > 0 ? (v - w[0]) / (100 - w[0]) : (w[0] - v) / w[0]; if (far > 0) f = 1 - Math.min(1, far) * (1 - w[1]); }
  const r = Math.round(Math.abs(n) * f); return Math.sign(n) * Math.max(1, r);
}
// een stap van een meter: moeilijkheid × taaiheid
export function stepOf(S, k, n) {
  if (!n) return 0; const L = lvOf(S), sg = Math.sign(n), a = Math.abs(n);
  const m = k === "dossier" && n > 0 ? L.sus : k === "gunst" && n < 0 ? L.loss : 1;
  return tough(k, k === "buurt" || k === "kerk" ? S.rep[k] : S[k], sg * Math.max(1, Math.round(a * m)));
}
// De maand bezinkt: Gunst wil verdiend blijven, thuis went alles, de wijk vergeet langzaam, en een kaart waar niets op bijkomt zakt in de la.
const toward = (v, to, p) => { const d = to - v; return Math.abs(d) < 1 ? 0 : Math.sign(d) * Math.max(1, Math.round(Math.abs(d) * p)); };
export function settle(S) {
  const L = lvOf(S), c = v => Math.max(0, Math.min(100, Math.round(v)));
  S.gunst = c(S.gunst > 50 ? S.gunst + toward(S.gunst, 50, 0.25) : S.gunst - (S.gunst > 25 ? 1 : 0));
  // een maand zonder arrestatie of Zersetzung: er komt iets van het Geweten terug (nooit verder dan 35: de rest moet je doen)
  const dm = (S.mp && S.mp.dm) || {}; if (S.geweten < 35 && !dm.arrest && !dm.zers) S.geweten = c(S.geweten + Math.max(1, Math.round((35 - S.geweten) * 0.12)));
  S.gezin = c(S.gezin - 1 - (S.geweten < 25 ? 1 : 0) - (S.gezin > 55 ? Math.round((S.gezin - 55) * 0.2) : 0));
  if (S.dossier > 5) S.dossier = c(Math.max(5, S.dossier - L.fade[0] - S.dossier * L.fade[1]));
  S.rep.buurt = c(S.rep.buurt + toward(S.rep.buurt, 45, 0.15)); S.rep.kerk = c(S.rep.kerk + toward(S.rep.kerk, 40, 0.15));
}
// De jaren tussen twee Aktes slijten ook het Geweten een beetje bij, naar beide kanten.
export const yearsConscience = v => Math.round(50 + (v - 50) * 0.75);
// „I can cover you once more“ (Kesslers laatste waarschuwing bij 75, frei.js): dat doet hij ook, één keer per spel, als hij nog iets
// in je ziet. Niet in *Under observation*. Geeft true als de arrestatie niet doorgaat.
export function kesslerCovers(S) {
  if (S.lv === "strict" || S.covered || S.gunst < 25 || !(S.frei && S.frei.warned >= 2)) return false;
  S.covered = { t: S.t }; S.dossier = 65; S.gunst = Math.max(10, S.gunst - 25); S.freiDue = 3; return true;
}
// Het Plan: wie het ruim haalt, krijgt het volgende jaar een hoger Plan (hoogstens 3 erbij).
export const planUp = (res, q) => Math.max(0, Math.min(3, Math.floor((res - q) / 2)));
