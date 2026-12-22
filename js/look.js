// G2 · nabewerking per Akte (spoor C, 20 dec): een subtiele filmlook in de bestaande PS2-pass (world.js postMat).
// Na tonemapping en gamma, vóór de 15-bit dither: verzadiging, contrast, lift (zwart optillen, met kleur), gain
// (hooglichten kleuren), korrel (vooral in de middentonen) en vignet. Besluit Sam: subtiel; 1992 helder en modern.
// ORWO-kleurfilm als richting: 1961 koel en hard, 1976 warm en verbleekt, 1983–89 grauw, 1992 zonder filmkorrel.
export const LOOKS = {
  base: { sat: 1.12, con: 1.06, lift: [0, 0, 0], gain: [1, 1, 1], grain: 0, vig: 0.55 },                         // titelscherm, zoals vóór G2
  y61: { sat: 0.98, con: 1.13, lift: [0, 0.006, 0.016], gain: [1.02, 1.04, 1.05], grain: 0.024, vig: 0.46 },          // koel, hard
  y76: { sat: 0.95, con: 0.97, lift: [0.035, 0.022, 0.008], gain: [1.09, 1.05, 0.96], grain: 0.024, vig: 0.44 },      // warm, verbleekt
  y83: { sat: 0.88, con: 1.04, lift: [0.012, 0.015, 0.014], gain: [1.02, 1.04, 1.01], grain: 0.024, vig: 0.46 },       // grauw
  y92: { sat: 1.1, con: 1.05, lift: [0, 0, 0], gain: [1, 1, 1.01], grain: 0, vig: 0.35 },                         // helder, modern
};
export function lookFor(year) {
  if (!year) return LOOKS.base;
  return year >= 1990 ? LOOKS.y92 : year >= 1980 ? LOOKS.y83 : year >= 1970 ? LOOKS.y76 : LOOKS.y61;
}
