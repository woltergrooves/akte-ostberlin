// ===================== R3: stadsplattegrond (2D) en minikaart =====================
// Getekend in de stijl van een DDR-stadsplan (tot 1976 VEB Landkartenverlag, daarna VEB Tourist Verlag; E5: opnieuw getekend): crèmekleurig papier, okerkleurige huizenblokken,
// gele hoofdwegen, groene parken, de Muur als dikke grijze band en West-Berlijn als lege vlek.
// Zelfde raster als de 3D-wijk: x = oost, z = zuid (de Muur), 1 cel = CELL meter.
import { BUILDINGS, LANDMARKS, STREET_H, vName, WALL_STREET } from "./data.js";
import { SPOTS, SPOT_ICON } from "./spots.js";

export const CELL = 9.5, ROAD = 2.9;
const WALL_Z = 3.4 * CELL, NORTH = -6.2 * CELL, X0 = -8.6 * CELL, X1 = 8.6 * CELL, FX0 = -5.6 * CELL, FX1 = 5.6 * CELL, FN = -3.2 * CELL;
const MAIN_V = { 0: 1, 5: 1, 8: 1 }, MAIN_H = { 1: 1 };   // Schönhauser Allee, Prenzlauer Allee, Greifswalder Str.; Dimitroffstr.
const PAPER = "#ede3c8", BLOCK = "#ecd2ae", HOUSE = "#d39a78", HOUSE_E = "#a56b4c", BLOCK_E = "#b99a70", MAIN = "#f0cd57", GREEN = "#bccb93", GREEN_E = "#7f9a5a", HAND = "'Mynerve','Segoe Print',cursive", INK = "#2a2620", RED = "#b8231a", BLUE = "#1f4f86";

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
  // West-Berlijn: leeg papier, zoals op de stadsplannen van de DDR
  rect(X0 - 60, WALL_Z, X1 + 60, WALL_Z + 120, over ? "rgba(251,249,242,.62)" : "#f6f0de");
  // huizenblokken: Blockrandbebauung met binnenplaatsen en zijvleugels, per blok vast geloot
  const half = CELL / 2 - ROAD / 2 - 0.25, thin = Math.max(0.6, v.s * 0.07), pad = CELL * v.s;
  if (!over) for (let bx = -8; bx <= 8; bx++) for (let bz = -6; bz <= 3; bz++) {
    const outer = bx < -5 || bx > 5 || bz < -2;
    const x = bx * CELL, z = bz * CELL; if (z + half > WALL_Z - 2) continue;
    const [sx, sy] = P(x, z); if (sx < -pad || sy < -pad || sx > W + pad || sy > H + pad) continue;
    const lm = LANDMARKS.find(l => l.x === bx && l.z === bz), rnd = seed(bx * 31 + bz * 17 + 900);
    if (lm && ["park", "planet", "stadium"].includes(lm.kind)) {
      const gas = lm.kind === "planet" && D.gas; rect(x - half, z - half, x + half, z + half, gas ? "#cdc4b2" : GREEN, gas ? "#8f8675" : GREEN_E, thin);
      if (gas) { [[-1.2, -0.8], [1.2, 0.7]].forEach(([dx, dz]) => { const [a, b] = P(x + dx, z + dz); g.beginPath(); g.arc(a, b, v.s * 0.95, 0, 7); g.fillStyle = "#b3a995"; g.fill(); g.strokeStyle = "#776e5e"; g.lineWidth = thin; g.stroke(); }); }
      else if (!v.mini || v.s > 2) for (let k = 0; k < 16; k++) { const tx = x + (rnd() - 0.5) * half * 1.75, tz = z + (rnd() - 0.5) * half * 1.75; if (lm.kind === "stadium" && Math.abs(tx - x) < 2.9 && Math.abs(tz - z) < 2.4) continue; const [a, b] = P(tx, tz); g.beginPath(); g.arc(a, b, v.s * (0.16 + rnd() * 0.14), 0, 7); g.fillStyle = "#94ac69"; g.fill(); }
      continue;
    }
    rect(x - half, z - half, x + half, z + half, outer ? "#efddbf" : BLOCK, null);
    const t = half * (0.4 + rnd() * 0.08), c1 = outer ? "#e2bf9d" : HOUSE, c2 = outer ? "#c79d7b" : HOUSE_E, gap = rnd() < 0.35 ? Math.floor(rnd() * 4) : -1;
    const R4 = [[x - half, z - half, x + half, z - half + t], [x - half, z + half - t, x + half, z + half], [x - half, z - half + t, x - half + t, z + half - t], [x + half - t, z - half + t, x + half, z + half - t]];
    R4.forEach((r, k) => { if (k === gap && k > 1) return; rect(r[0], r[1], r[2], r[3], c1, null); });
    if (v.s > 2.6) { const m = (rnd() - 0.5) * half * 0.5; rect(x + m - t * 0.22, z - half + t, x + m + t * 0.22, z + half * 0.25, c1, null); }   // zijvleugel op de binnenplaats
    if (v.s > 3.4) for (let k = -1; k <= 1; k += 2) for (let q = 1; q < 4; q++) { const u = -half + q * half / 2; line(x + u, z + k * half, x + u, z + k * (half - t), c2, 0.5); line(x + k * half, z + u, x + k * (half - t), z + u, c2, 0.5); }   // brandmuren tussen de huizen
    poly([[x - half, z - half], [x + half, z - half], [x + half, z + half], [x - half, z + half]], null, c2, thin);
  }
  // zijstraten: licht, met een dun randje; dan de hoofdwegen geel met een donkere rand
  if (!over && v.s > 2.2) { for (let i = -5; i <= 4; i++) if (!MAIN_V[i + 5]) { const x = (i + 0.5) * CELL; line(x - ROAD * 0.36, NORTH, x - ROAD * 0.36, WALL_Z, "#cdb893", 0.7); line(x + ROAD * 0.36, NORTH, x + ROAD * 0.36, WALL_Z, "#cdb893", 0.7); }
    for (let j = -3; j <= 2; j++) if (!MAIN_H[j + 3]) { const z = (j + 0.5) * CELL; line(X0, z - ROAD * 0.36, X1, z - ROAD * 0.36, "#cdb893", 0.7); line(X0, z + ROAD * 0.36, X1, z + ROAD * 0.36, "#cdb893", 0.7); } }
  const ws = Math.max(2, ROAD * v.s * (over ? 0.55 : 0.86)); if (over) g.globalAlpha = 0.6;
  for (let i = -5; i <= 4; i++) { const x = (i + 0.5) * CELL; if (MAIN_V[i + 5]) { line(x, NORTH, x, WALL_Z, "#a9762f", ws + 2); line(x, NORTH, x, WALL_Z, MAIN, ws); } }
  for (let j = -3; j <= 2; j++) { const z = (j + 0.5) * CELL; if (MAIN_H[j + 3]) { line(X0, z, X1, z, "#a9762f", ws + 2); line(X0, z, X1, z, MAIN, ws); } }
  g.globalAlpha = 1;
  // tram over de Dimitroffstraße (rood gestippeld), U-Bahn (lijn A) boven de Schönhauser Allee (blauw)
  line(X0, -1.5 * CELL, X1, -1.5 * CELL, RED, Math.max(1, v.s * 0.25), [v.s * 1.2, v.s * 0.8]);
  line(-4.5 * CELL, NORTH, -4.5 * CELL, WALL_Z, BLUE, Math.max(1.2, v.s * 0.35));
  // de Muur: grenslijn en Bernauer Straße
  { line(X0 - 60, WALL_Z, X1 + 60, WALL_Z, "#b08a94", Math.max(4, v.s * 1.5)); line(X0 - 60, WALL_Z, X1 + 60, WALL_Z, "#5c3038", Math.max(1.4, v.s * 0.32), [v.s * 1.6, v.s * 0.5, v.s * 0.35, v.s * 0.5]); }
  // U-Bahn-station Dimitroffstraße
  { const [a, b] = P(-4.5 * CELL, -1.5 * CELL), r = Math.max(4, v.s * 0.95); g.fillStyle = BLUE; g.fillRect(a - r, b - r, r * 2, r * 2); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `700 ${r * 1.6}px Arial`; g.fillText("U", a, b + r * 0.08); }
  // landmarks
  LANDMARKS.forEach(l => {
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
    for (let j = -3; j <= 2; j++) { if (v.s < 3.2 && !MAIN_H[j + 3]) continue; const z = (j + 0.5) * CELL; for (const x of [-2.5 * CELL, 2.5 * CELL]) { const [a, b] = P(x, z); font(fs, MAIN_H[j + 3] ? 700 : 500); g.save(); g.translate(a, b); g.rotate(v.rot || 0); if (MAIN_H[j + 3] && !over) { g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = MAIN; g.strokeText(STREET_H[j + 3], 0, 0); } T(STREET_H[j + 3], 0, 0); g.restore(); { const w = g.measureText(STREET_H[j + 3]).width; placed.push([a - w / 2, b - fs / 2, a + w / 2, b + fs / 2]); } } }
    for (let i = -5; i <= 4; i++) { if (v.s < 3.2 && !MAIN_V[i + 5]) continue; const x = (i + 0.5) * CELL; [[-2.3 * CELL], [1.2 * CELL]].forEach(([z]) => { const [a, b] = P(x, z); font(fs, MAIN_V[i + 5] ? 700 : 500); g.save(); g.translate(a, b); g.rotate((v.rot || 0) - Math.PI / 2); T(vName(i, z), 0, 0); g.restore(); }); }
    font(fs, 500); const [wa, wb] = P(0, WALL_Z + 2.2); g.fillStyle = "#4a4a46"; T(WALL_STREET + " · Staatsgrenze", wa, wb + fs * 0.6);
    font(fs * 1.5, 300); g.fillStyle = over ? "#6a665a" : "#b5b0a2"; const [wx, wy] = P(0, WALL_Z + 14); T("W E S T B E R L I N", wx, wy);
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
    if (b.kind === "mfs") { if (!v.mini) { g.save(); g.strokeStyle = RED; g.lineWidth = 2; g.setLineDash([4, 3]); g.strokeRect(a - half * v.s, y - half * v.s, half * 2 * v.s, half * 2 * v.s); g.restore(); font(R * 1.05, 700); g.fillStyle = RED; g.textAlign = "center"; T("KD", a, y); } else dot(a, y, RED, "", R * 0.6); hits.push({ id: b.id, a, y, r: half * v.s }); return; }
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
