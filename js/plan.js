// ===================== R3: stadsplattegrond (2D) en minikaart =====================
// Getekend in de stijl van een DDR-stadsplan (tot 1976 VEB Landkartenverlag, daarna VEB Tourist Verlag; E5: opnieuw getekend): crèmekleurig papier, okerkleurige huizenblokken,
// gele hoofdwegen, groene parken, de Muur als dikke grijze band en West-Berlijn als lege vlek.
// Zelfde raster als de 3D-wijk: x = oost, z = zuid (de Muur), 1 cel = CELL meter.
import { BUILDINGS, LANDMARKS, STREET_H, vName, WALL_STREET } from "./data.js";
import { SPOTS, SPOT_ICON } from "./spots.js";
import { boompje, poort, toren, vignet, windroos } from "./planart.js";   // E7
import { POORTEN } from "./grensplek.js";

export const CELL = 9.5, ROAD = 2.9;
const WALL_Z = 3.4 * CELL, NORTH = -6.2 * CELL, X0 = -8.6 * CELL, X1 = 8.6 * CELL, FX0 = -5.6 * CELL, FX1 = 5.6 * CELL, FN = -3.2 * CELL;
const MAIN_V = { 0: 1, 5: 1, 8: 1 }, MAIN_H = { 1: 1 };   // Schönhauser Allee, Prenzlauer Allee, Greifswalder Str.; Dimitroffstr.
const PAPER = "#f1e8d0", BLOCK = "#f3dfbc", HOUSE = "#dba184", HOUSE_E = "#a2644a", BLOCK_E = "#b99a70", MAIN = "#f3d061", GREEN = "#c3d49c", GREEN_E = "#7f9a5a", HAND = "'Kalam','Segoe Print',cursive", INK = "#2a2620", RED = "#b8231a", BLUE = "#1f4f86";

const seed = s0 => { let q = Math.abs(s0) * 9301 % 233280 || 1; return () => (q = (q * 9301 + 49297) % 233280) / 233280; };
// pictogrammen per soort
const ICON = { kerk: "✝", school: "S", kliniek: "+", cafe: "C", konsum: "K", fabriek: "F", altbau: "", platte: "", mfs: "" };

// v = { cx, cz, s, rot, mini }, D = { info: {bid: {ims, bug, sus, here}}, player: {x, z, rot}, planet, filter }
export function drawPlan(g, W, H, v, D = {}) {
  const c = Math.cos(v.rot || 0), sn = Math.sin(v.rot || 0);
  const P = (x, z) => { const dx = x - v.cx, dz = z - v.cz; return [W / 2 + (dx * c - dz * sn) * v.s, H / 2 + (dx * sn + dz * c) * v.s]; };
  const poly = (pts, fill, stroke, lw = 1) => { g.beginPath(); pts.forEach(([x, z], i) => { const [a, b] = P(x, z); i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
  const rect = (x0, z0, x1, z1, fill, stroke, lw) => poly([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], fill, stroke, lw);
  const line = (x0, z0, x1, z1, col, w, dash) => { const [a, b] = P(x0, z0), [e, f] = P(x1, z1); g.beginPath(); g.moveTo(a, b); g.lineTo(e, f); g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); g.stroke(); g.setLineDash([]); };
  const over = !!D.over;   // R3b: over de 3D-wijk van bovenaf: geen papier en geen blokken, alleen de kaartlaag
  if (over) { g.clearRect(0, 0, W, H); g.fillStyle = "rgba(239,231,207,.42)"; g.fillRect(0, 0, W, H); } else { g.fillStyle = PAPER; g.fillRect(0, 0, W, H); }
  // West-Berlijn: leeg papier, zoals op de stadsplannen van de DDR; na 1990 staat Wedding er gewoon op
  const y92 = D.y >= 1990, y61 = D.y && D.y < 1963, rijk = !over && !v.mini && v.s > 2.6;
  rect(X0 - 60, WALL_Z, X1 + 60, WALL_Z + 120, over ? "rgba(251,249,242,.62)" : y92 ? PAPER : "#f8f3e4");
  // huizenblokken: Blockrandbebauung met binnenplaatsen en zijvleugels, per blok vast geloot; E7: slagschaduw, groen op de hof, brandmuren
  const half = CELL / 2 - ROAD / 2 - 0.25, thin = Math.max(0.6, v.s * 0.07), pad = CELL * v.s, sh = v.s * 0.32;
  const BB = new Map(BUILDINGS.map(b => [b.x + "," + b.z, b])), schaduw = (x0, z0, x1, z1) => { const [a, b] = P(x0, z0), [c2, d2] = P(x1, z1); g.fillStyle = "rgba(96,62,30,.2)"; g.fillRect(Math.min(a, c2) + sh, Math.min(b, d2) + sh, Math.abs(c2 - a), Math.abs(d2 - b)); };
  if (!over) for (let bx = -8; bx <= 8; bx++) for (let bz = -6; bz <= (y92 ? 8 : 3); bz++) {
    const outer = bx < -5 || bx > 5 || bz < -2 || bz > 3;
    const x = bx * CELL, z = bz * CELL + (bz > 3 ? CELL * 0.6 : 0); if (z + half > WALL_Z - 2 && bz <= 3) continue; if (bz === 4) continue;
    const [sx, sy] = P(x, z); if (sx < -pad || sy < -pad || sx > W + pad || sy > H + pad) continue;
    const lm = LANDMARKS.find(l => l.x === bx && l.z === bz), rnd = seed(bx * 31 + bz * 17 + 900), geb = BB.get(bx + "," + bz);
    if (lm && ["park", "planet", "stadium"].includes(lm.kind)) {
      const gas = lm.kind === "planet" && D.gas; rect(x - half, z - half, x + half, z + half, gas ? "#d8d0bc" : GREEN, gas ? "#8f8675" : GREEN_E, thin);
      if (rijk && lm.kind !== "stadium" && !gas) { g.strokeStyle = "#ece2c4"; g.lineWidth = v.s * 0.34; const [a, b] = P(x - half, z + half), [c2, d2] = P(x + half, z - half), [e, f] = P(x, z); g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(e + v.s, f + v.s, c2, d2); g.moveTo(...P(x - half, z - half)); g.quadraticCurveTo(e - v.s, f + v.s, ...P(x + half, z + half)); g.stroke(); }
      if (!gas && (!v.mini || v.s > 2)) for (let k = 0; k < 24; k++) { const tx = x + (rnd() - 0.5) * half * 1.8, tz = z + (rnd() - 0.5) * half * 1.8; if (lm.kind === "stadium" ? Math.hypot(tx - x, (tz - z) * 1.3) < half * 1.02 : lm.kind === "planet" && Math.hypot(tx - x, tz - z) < half * 0.5) continue; const [a, b] = P(tx, tz); boompje(g, a, b, v.s * (0.2 + rnd() * 0.14)); }
      continue;
    }
    const licht = !!geb && rijk, c1 = outer ? "#ebcbaa" : licht ? "#ecd0ae" : HOUSE, c2 = outer ? "#cda583" : licht ? "#c79f7a" : HOUSE_E;
    if (rijk) schaduw(x - half, z - half, x + half, z + half);
    rect(x - half, z - half, x + half, z + half, outer ? "#f3e4c8" : BLOCK, null);
    const t = half * (0.36 + rnd() * 0.08), gap = rnd() < 0.3 ? 2 + Math.floor(rnd() * 2) : -1;
    const R4 = [[x - half, z - half, x + half, z - half + t], [x - half, z + half - t, x + half, z + half], [x - half, z - half + t, x - half + t, z + half - t], [x + half - t, z - half + t, x + half, z + half - t]];
    R4.forEach((r, k) => { if (k === gap) return; rect(r[0], r[1], r[2], r[3], c1, null); });
    if (v.s > 2.6) { const n = rnd() < 0.5 ? 1 : 2; for (let q = 0; q < n; q++) { const m = n === 1 ? (rnd() - 0.5) * half * 0.6 : (q ? 1 : -1) * half * 0.22, tot = rnd() < 0.5; rect(x + m - t * 0.2, tot ? z - half + t : z - half * 0.1, x + m + t * 0.2, tot ? z + half * 0.2 : z + half - t, c1, c2, 0.5); } }   // zijvleugels en achterhuizen op de binnenplaats
    if (rijk && !licht) for (let k = 0; k < 4; k++) { const [a, b] = P(x + (rnd() - 0.5) * (half - t) * 1.7, z + (rnd() - 0.5) * (half - t) * 1.7); boompje(g, a, b, v.s * (0.1 + rnd() * 0.08)); }
    if (v.s > 3.4) { for (let k = -1; k <= 1; k += 2) for (let q = 1; q < 5; q++) { const u = -half + q * half / 2.5; line(x + u, z + k * half, x + u, z + k * (half - t), c2, 0.5); line(x + k * half, z + u, x + k * (half - t), z + u, c2, 0.5); }   // brandmuren tussen de huizen
      g.globalAlpha = 0.5; const m = half - t / 2; poly([[x - m, z - m], [x + m, z - m], [x + m, z + m], [x - m, z + m]], null, c2, 0.6); g.globalAlpha = 1; }   // de nok
    poly([[x - half, z - half], [x + half, z - half], [x + half, z + half], [x - half, z + half]], null, c2, thin);
  }
  // zijstraten: licht, met een dun randje; dan de hoofdwegen geel met een donkere rand
  if (!over && v.s > 2.2) { for (let i = -5; i <= 4; i++) if (!MAIN_V[i + 5]) { const x = (i + 0.5) * CELL; line(x - ROAD * 0.36, NORTH, x - ROAD * 0.36, WALL_Z, "#cdb893", 0.7); line(x + ROAD * 0.36, NORTH, x + ROAD * 0.36, WALL_Z, "#cdb893", 0.7); }
    for (let j = -3; j <= 2; j++) if (!MAIN_H[j + 3]) { const z = (j + 0.5) * CELL; line(X0, z - ROAD * 0.36, X1, z - ROAD * 0.36, "#cdb893", 0.7); line(X0, z + ROAD * 0.36, X1, z + ROAD * 0.36, "#cdb893", 0.7); } }
  const ws = Math.max(2, ROAD * v.s * (over ? 0.55 : 0.86)); if (over) g.globalAlpha = 0.6;
  for (let i = -5; i <= 4; i++) { const x = (i + 0.5) * CELL; if (MAIN_V[i + 5]) { line(x, NORTH, x, WALL_Z, "#a9762f", ws + 2); line(x, NORTH, x, WALL_Z, MAIN, ws); } }
  for (let j = -3; j <= 2; j++) { const z = (j + 0.5) * CELL; if (MAIN_H[j + 3]) { line(X0, z, X1, z, "#a9762f", ws + 2); line(X0, z, X1, z, MAIN, ws); } }
  g.globalAlpha = 1;
  if (rijk) { for (const i of [-5, 0, 3]) for (let q = NORTH; q < WALL_Z - 4; q += 1.9) { const m = ((q / CELL) % 1 + 1) % 1; if (Math.abs(m - 0.5) < 0.17) continue; [-1, 1].forEach(k => { const [a, b] = P((i + 0.5) * CELL + k * ROAD * 0.54, q); if (a > -9 && b > -9 && a < W + 9 && b < H + 9) boompje(g, a, b, v.s * 0.27); }); }
    for (let q = X0; q < X1; q += 1.9) { const m = ((q / CELL) % 1 + 1) % 1; if (Math.abs(m - 0.5) < 0.17) continue; [-1, 1].forEach(k => { const [a, b] = P(q, -1.5 * CELL + k * ROAD * 0.54); if (a > -9 && b > -9 && a < W + 9 && b < H + 9) boompje(g, a, b, v.s * 0.27); }); } }   // straatbomen langs de hoofdwegen
  // tram over de Dimitroffstraße (rood gestippeld), U-Bahn (lijn A) boven de Schönhauser Allee (blauw)
  line(X0, -1.5 * CELL, X1, -1.5 * CELL, RED, Math.max(1, v.s * 0.25), [v.s * 1.2, v.s * 0.8]);
  line(-4.5 * CELL, NORTH, -4.5 * CELL, WALL_Z, BLUE, Math.max(1.2, v.s * 0.35));
  // de Muur: grenslijn en Bernauer Straße
  if (over || v.mini) { line(X0 - 60, WALL_Z, X1 + 60, WALL_Z, "#b08a94", Math.max(4, v.s * 1.5)); line(X0 - 60, WALL_Z, X1 + 60, WALL_Z, "#5c3038", Math.max(1.4, v.s * 0.32), [v.s * 1.6, v.s * 0.5, v.s * 0.35, v.s * 0.5]); if (!y92) POORTEN.forEach(x => { const [a, b] = P(x, WALL_Z - 3.3); poort(g, a, b, Math.max(9, v.s * 2.6)); }); }
  else if (y92) { rect(X0 - 60, WALL_Z - 3.3, X1 + 60, WALL_Z + 6, "#e6e2bf", null); for (let q = 0; q < 60; q++) { const r = seed(q + 40), [a, b] = P(X0 + r() * (X1 - X0), WALL_Z - 2.6 + r() * 8); boompje(g, a, b, v.s * 0.14); } line(X0 - 60, WALL_Z, X1 + 60, WALL_Z, "rgba(92,48,56,.5)", 1.4, [7, 5]); }
  else {   // de strook zoals de dienst hem kent: muur, zand, Kolonnenweg, muur; in 1961 draad
    const zh = WALL_Z - 3.3, zv = WALL_Z + 6; rect(X0 - 60, zh, X1 + 60, zv, y61 ? "#e4d9bd" : "#ddd6c2", null);
    g.save(); const [, y0] = P(0, zh), [, y1] = P(0, zv); g.beginPath(); g.rect(0, y0, W, y1 - y0); g.clip(); g.strokeStyle = "rgba(92,48,56,.16)"; g.lineWidth = 1; for (let q = -H; q < W + H; q += 9) { g.beginPath(); g.moveTo(q, y1); g.lineTo(q + (y1 - y0), y0); g.stroke(); } g.restore();
    if (y61) { [zh, zv].forEach((z, k) => { line(X0 - 60, z, X1 + 60, z, "#4a3a34", 1.5); const [, b] = P(0, z), [a0] = P(X0, 0), st = Math.max(7, v.s * 1.6); g.strokeStyle = "#4a3a34"; g.lineWidth = 1.1; g.beginPath(); for (let a = ((a0 % st) + st) % st; a < W; a += st) { g.moveTo(a - 3, b - 3); g.lineTo(a + 3, b + 3); g.moveTo(a - 3, b + 3); g.lineTo(a + 3, b - 3); } g.stroke(); }); }
    else { line(X0 - 60, WALL_Z + 1.3, X1 + 60, WALL_Z + 1.3, "#a9a18c", v.s * 0.9); line(X0 - 60, WALL_Z + 1.3, X1 + 60, WALL_Z + 1.3, "#ddd6c2", v.s * 0.16, [v.s, v.s * 0.4]); line(X0 - 60, zh, X1 + 60, zh, "#6b5a58", Math.max(2.2, v.s * 0.4)); line(X0 - 60, zv, X1 + 60, zv, "#5c3038", Math.max(3, v.s * 0.6)); [-38, 9, 44].forEach(x => { const [a, b] = P(x, WALL_Z + 1.6); toren(g, a, b, v.s * 6); }); }
    POORTEN.forEach(x => { const [a, b] = P(x, zh); poort(g, a, b, v.s * 3.4); }); }
  // U-Bahn-station Dimitroffstraße
  { const [a, b] = P(-4.5 * CELL, -1.5 * CELL), r = Math.max(4, v.s * 0.95); g.fillStyle = BLUE; g.fillRect(a - r, b - r, r * 2, r * 2); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `700 ${r * 1.6}px Arial`; g.fillText("U", a, b + r * 0.08); }
  // landmarks
  const V = v.s * half * 2;   // breedte van een blok in pixels
  if (rijk) {
    LANDMARKS.forEach(l => { const [a, b] = P(l.x * CELL, l.z * CELL + half * 0.62), k = l.kind === "planet" ? (D.planet ? "dome" : D.gas ? "gas" : "") : l.kind; if (k && k !== "park") vignet(g, k, a, k === "stadium" ? b - V * 0.02 : b, V); });
    BUILDINGS.forEach(q => { const [a, b] = P(q.x * CELL, q.z * CELL + half * 0.66); vignet(g, q.kind === "platte" && D.y && D.y < 1976 ? "altbau" : q.kind, a, b, V); });
  } else LANDMARKS.forEach(l => {
    const [a, b] = P(l.x * CELL, l.z * CELL);
    if (l.kind === "tower") { g.beginPath(); g.arc(a, b, Math.max(3, v.s * 2.2), 0, 7); g.fillStyle = "#a8573e"; g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke(); }
    if (l.kind === "planet" && D.planet) { g.beginPath(); g.arc(a, b, Math.max(3, v.s * 2.3), 0, 7); g.fillStyle = "#c8ccd0"; g.fill(); g.strokeStyle = INK; g.stroke(); }
    if (l.kind === "stadium") { const r = v.s * 2.8; g.strokeStyle = "#f8f6ee"; g.lineWidth = Math.max(1, v.s * 0.2); g.strokeRect(a - r, b - r * 0.8, r * 2, r * 1.6); }
  });
  // nazorg (19 dec): labels die over een eerder label vallen, worden overgeslagen (ver uitgezoomd liepen ze door elkaar)
  const placed = [], L = (t, x, y) => { const w = g.measureText(t).width, h = +((g.font.match(/([\d.]+)px/) || [0, 10])[1]), al = g.textAlign, bl = g.textBaseline;
    const x0 = al === "center" ? x - w / 2 : al === "right" ? x - w : x, y0 = bl === "top" ? y : bl === "middle" ? y - h / 2 : y - h, r = [x0 - 2, y0 - 1, x0 + w + 2, y0 + h + 1];
    if (placed.some(q => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1])) return; placed.push(r); T(t, x, y); };
  const T = (t, x, y) => { if (over) { g.lineWidth = 3.5; g.lineJoin = "round"; g.strokeStyle = "rgba(246,240,220,.95)"; g.strokeText(t, x, y); } g.fillText(t, x, y); };
  const font = (px, w = 600) => { g.font = `${w} ${px}px 'IBM Plex Sans Condensed','Arial Narrow',sans-serif`; };
  if (!v.mini && !over) {   // kaartraster met letters en cijfers langs de rand
    for (let i = -4; i <= 4; i++) { const x = i * 2 * CELL; line(x, NORTH - 60, x, WALL_Z + 90, "rgba(70,110,150,.32)", 0.8); const [a] = P(x + CELL, 0); if (a > 14 && a < W - 14) { font(11, 600); g.fillStyle = "#466e96"; g.textAlign = "center"; g.textBaseline = "top"; g.fillText("ABCDEFGHI"[i + 4], a, 5); } }
    for (let j = -3; j <= 4; j++) { const z = j * 2 * CELL; line(X0 - 60, z, X1 + 60, z, "rgba(70,110,150,.32)", 0.8); const [, b] = P(0, z + CELL); if (b > 14 && b < H - 14) { font(11, 600); g.fillStyle = "#466e96"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(String(j + 4), 6, b); } }
  }
  if (!v.mini) {
    // straatnamen
    g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle"; 
    const fs = Math.max(8, Math.min(13, v.s * 1.15));
    for (let j = -3; j <= 2; j++) { if (v.s < 3.2 && !MAIN_H[j + 3]) continue; const z = (j + 0.5) * CELL; for (const x of [-3 * CELL, 2 * CELL]) { const [a, b] = P(x, z); font(fs, MAIN_H[j + 3] ? 700 : 500); g.save(); g.translate(a, b); g.rotate(v.rot || 0); if (MAIN_H[j + 3] && !over) { g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = MAIN; g.strokeText(STREET_H[j + 3], 0, 0); } T(STREET_H[j + 3], 0, 0); g.restore(); { const w = g.measureText(STREET_H[j + 3]).width; placed.push([a - w / 2, b - fs / 2, a + w / 2, b + fs / 2]); } } }
    for (let i = -5; i <= 4; i++) { if (v.s < 3.2 && !MAIN_V[i + 5]) continue; const x = (i + 0.5) * CELL; [[-3 * CELL], [0], [2 * CELL]].forEach(([z]) => { if (z > CELL && !MAIN_V[i + 5]) return; const [a, b] = P(x, z); font(fs, MAIN_V[i + 5] ? 700 : 500); g.save(); g.translate(a, b); g.rotate((v.rot || 0) - Math.PI / 2); T(vName(i, z), 0, 0); g.restore(); }); }
    font(fs, 500); const [wa, wb] = P(over ? 0 : -6, over ? WALL_Z + 2.2 : WALL_Z + 3.9); g.fillStyle = "#4a3a3a"; T(y92 ? WALL_STREET : WALL_STREET + " · Staatsgrenze", wa, wb + (over ? fs * 0.6 : 0));
    if (!over && !y92 && v.s > 3) { g.font = `400 ${Math.max(12, Math.min(17, v.s * 1.7))}px ${HAND}`; g.fillStyle = RED; POORTEN.forEach((x, i) => { const [a, b] = P(x, WALL_Z - 3.3); T(i === 1 ? "Border gate. Permit only." : "Border gate", a, b - v.s * 1.5 - 5); }); }
    font(fs * 1.5, 300); g.fillStyle = over ? "#6a665a" : "#b5b0a2"; const [wx, wy] = P(0, WALL_Z + 14); T(y92 ? "W E D D I N G" : "W E S T B E R L I N", wx, y92 ? wy - v.s * 3.2 : wy);
  }
  
  // gebouwen uit het spel: icoon + naam; rood potlood van de officier voor wat jij weet
  const R = Math.max(5, Math.min(13, v.s * 1.25));
  const dot = (a, b, col, txt, r = R, txtCol = "#fff") => { g.beginPath(); g.arc(a, b, r, 0, 7); g.fillStyle = col; g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke(); if (txt) { g.fillStyle = txtCol; g.textAlign = "center"; g.textBaseline = "middle"; font(r * 1.15, 700); g.fillText(txt, a, b + 0.5); } };
  const pencil = (a, y, r, k) => { const q = seed(k * 13 + 77); g.strokeStyle = "rgba(168,38,28,.88)"; g.lineWidth = Math.max(1.4, v.s * 0.22); g.lineCap = "round"; g.beginPath(); const r1 = r * (0.95 + q() * 0.1), r2 = r * (0.9 + q() * 0.12), o = q() * 6; for (let i = 0; i <= 26; i++) { const t = o + i / 26 * 6.9, w = 1 + Math.sin(t * 2 + o) * 0.035 + i * 0.0022; const X = a + Math.cos(t) * r1 * w, Y = y + Math.sin(t) * r2 * w; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); g.lineCap = "butt"; };
  const note = (t, x, y) => { const w = g.measureText(t).width, r = [x - w / 2 - 3, y - 9, x + w / 2 + 3, y + 9]; const hit = () => placed.some(q => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]); if (hit()) { const up = half * v.s * 2 + 6; y -= up; r[1] -= up; r[3] -= up; if (hit()) return; } placed.push(r); g.lineWidth = 4; g.lineJoin = "round"; g.strokeStyle = "rgba(240,231,206,.9)"; g.strokeText(t, x, y); g.fillStyle = "#a8261c"; g.fillText(t, x, y); };
  const hits = [];
  g.globalAlpha = D.filter === "fun" ? 0.35 : 1;
  BUILDINGS.forEach(b => {
    const [a, y] = P(b.x * CELL, b.z * CELL);
    if (b.kind === "mfs") { if (!v.mini) { g.save(); g.strokeStyle = RED; g.lineWidth = 2; g.setLineDash([4, 3]); g.strokeRect(a - half * v.s, y - half * v.s, half * 2 * v.s, half * 2 * v.s); g.restore(); font(R * 1.05, 700); g.fillStyle = RED; g.textAlign = "center"; g.textBaseline = "middle"; T("KD", rijk ? a + half * v.s * 0.72 : a, rijk ? y - half * v.s * 0.74 : y); } else dot(a, y, RED, "", R * 0.6); hits.push({ id: b.id, a, y, r: half * v.s }); return; }
    if (over || v.mini) dot(a, y, b.res ? "#f8f4e8" : "#2a2620", b.res ? "⌂" : ICON[b.kind], R, b.res ? INK : "#fff"); else pencil(a, y, half * v.s * 0.86, b.x * 7 + b.z);
    const I = (D.info || {})[b.id] || {};
    if (!v.mini && !over) { g.font = `400 ${Math.max(12, Math.min(18, R * 1.5))}px ${HAND}`; g.textAlign = "center"; g.textBaseline = "middle"; note(b.name.replace("Plattenbau ", "").replace(" (Konsum)", ""), a, y + half * v.s + 3); }
    else if (!v.mini) { font(Math.max(8, R * 0.95), 600); g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "top"; L(b.name.replace("Plattenbau ", "").replace(" (Konsum)", ""), a, y + R + 2); }
    let k = 0; const badge = (col, t) => { const bx = a + R * 0.95 + k * R * 1.15, by = y - R * 0.9; dot(bx, by, col, t, R * 0.62); k++; };
    const f = D.filter || "";
    if (I.bug && (!f || f === "bugs")) badge(RED, "●");
    if (I.ims && (!f || f === "ims")) badge(BLUE, String(I.ims));
    if (I.sus && (!f || f === "sus")) badge("#d27a10", "!");
    if (I.here && f === "now") badge("#2f6a1c", String(I.here));
    hits.push({ id: b.id, a, y, r: R * 1.8 });
  });
  LANDMARKS.forEach(l => { const [a, y] = P(l.x * CELL, l.z * CELL); if (!v.mini) { font(Math.max(8, R * 0.9), 500); g.fillStyle = "#3a4a2a"; g.textAlign = "center"; g.textBaseline = "top"; L(l.name, a, y + R * 1.4); } hits.push({ id: "l:" + l.id, a, y, r: R * 1.6 }); });
  g.globalAlpha = 1;
  SPOTS.forEach(sp => { if (sp.id === "planet" && !D.planet) return; g.globalAlpha = (D.closed || {})[sp.id] || (D.filter && !["fun", "now"].includes(D.filter)) ? 0.4 : 1; const [a, y] = P(sp.at[0] * CELL, sp.at[1] * CELL); dot(a, y, "#f2d24a", SPOT_ICON[sp.id], v.mini ? R * 0.8 : R * 1.05, INK); if (!v.mini) { font(Math.max(9, R * 0.9), 700); g.fillStyle = "#6a4a10"; g.textAlign = "left"; g.textBaseline = "middle"; L(sp.short, a + R * 1.25, y); } const hn = (D.info || {})["s:" + sp.id]; if (hn && hn.here && (D.filter === "now")) dot(a - R, y - R * 0.8, "#2f6a1c", String(hn.here), R * 0.55); hits.push({ id: "s:" + sp.id, a, y, r: R * 1.6 }); g.globalAlpha = 1; });
  if (!over && !v.mini && W > 280) { windroos(g, 34, 46, 17); const L10 = 10 * v.s, x0 = W - 18 - L10 * 2, yb = H - (W < 620 ? 74 : 15); if (L10 * 2 < W * 0.5) { g.fillStyle = "rgba(241,232,208,.82)"; g.fillRect(x0 - 8, yb - 16, L10 * 2 + 22, 25); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "#f8f2e0" : INK; g.fillRect(x0 + i * L10 / 2, yb, L10 / 2, 4); } g.strokeStyle = INK; g.lineWidth = 0.8; g.strokeRect(x0, yb, L10 * 2, 4); font(9, 500); g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "bottom"; ["0", "100", "200 m"].forEach((t, i) => g.fillText(t, x0 + i * L10, yb - 2)); } }
    // de speler
  if (D.player) {
    const [a, b] = P(D.player.x, D.player.z); const hx = Math.sin(D.player.rot), hz = Math.cos(D.player.rot);
    const fx = hx * c - hz * sn, fy = hx * sn + hz * c, L = v.mini ? 9 : 11;
    g.beginPath(); g.moveTo(a + fx * L, b + fy * L); g.lineTo(a - fy * L * 0.55 - fx * L * 0.5, b + fx * L * 0.55 - fy * L * 0.5); g.lineTo(a + fy * L * 0.55 - fx * L * 0.5, b - fx * L * 0.55 - fy * L * 0.5); g.closePath();
    g.fillStyle = RED; g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 1.5; g.stroke();
  }
  return hits;
}

// beginbeeld van de grote kaart: de hele wijk past
export function fitView(W, H) { const w = FX1 - FX0, h = (WALL_Z + 12) - FN; const s = Math.min(W / w, H / h); return { cx: 0, cz: (FN + WALL_Z + 12) / 2, s, rot: 0 }; }
// schermpunt → wereld (voor slepen)
export function toWorld(v, W, H, px, py) { const dx = (px - W / 2) / v.s, dz = (py - H / 2) / v.s; const c = Math.cos(-v.rot || 0), sn = Math.sin(-v.rot || 0); return [v.cx + dx * c - dz * sn, v.cz + dx * sn + dz * c]; }
