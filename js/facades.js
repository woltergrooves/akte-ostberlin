// ===================== G5 · gevels per tijdvak (spoor C, 20 dec) =====================
// Altbau: grauwe pleister, kogelgaten en granaatscherven van april 1945, afgevallen pleister met baksteen eronder,
// afgeslagen stucwerk boven de ramen, roet van de bruinkoolkachels; per Akte meer verval (1961 → 1989), in 1992 graffiti,
// wildplakken en de eerste steigers. De Husemannstraße: 1984–86 in de steigers, 5 juni 1987 als „Vorzeigestraße“
// heropend (gevels, deuren en ramen; hier het hele blok bij x −4, z 0).
// Plattenbau (WBS 70): betonplaten met voegen, waskiezel, loggia's met borstweringen in 3D; nieuw bij aankomst,
// daarna vuile voegen en regenstrepen; in 1992 schotelantennes.
// Tijdvak = Akte (1 = 1961–62, 2 = 1976–77, 3 = 1983–89, 4 = 1992). Historicus: BRONNEN.md → *Spoor C · G5*.
// Tekenen: world.js tekent de gevelstroken opnieuw (zelfde canvas, zelfde zaadje) als het tijdvak wisselt: geen extra geheugen.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// ---------- staat ----------
export const FS = { st: 1, hus: false, year: 1961 };
// st: 1 = 1961–62, 2 = 1976–77, 3 = 1983–89, 4 = 1992. hus = Husemannstraße hersteld (vanaf juni 1987).
export function facStage(era, year, key) {
  const st = Math.max(1, Math.min(4, era || 1)), y = year || FS.year;
  const mon = { jan: 1, feb: 2, mrt: 3, apr: 4, mei: 5, jun: 6, jul: 7, aug: 8, sep: 9, okt: 10, nov: 11, dec: 12 }[String(key || "").split("-")[1]?.slice(0, 3)] || 6;
  const hus = y > 1987 || (y === 1987 && mon >= 6);
  const changed = st !== FS.st ? "st" : hus !== FS.hus ? "hus" : false;   // "hus": alleen de Husemannstraße opnieuw
  FS.st = st; FS.hus = hus; FS.year = y; return changed;
}
// Husemannstraße in de steigers: 1984 t/m mei 1987 (Akte III, vóór de heropening)
export const husScaffold = () => FS.st === 3 && !FS.hus && FS.year >= 1984;

// ---------- kleur ----------
const _a = new THREE.Color(), _b = new THREE.Color();
const GREY = 0x8b867d;
const MIX = [0, 0.5, 0.64, 0.76, 0.76], DARK = [1, 0.92, 0.86, 0.8, 0.8];
const PASTEL = [0xd6b27e, 0xc99f7e, 0xb3b88e, 0xcfa58c, 0xd8c08a];
// de gevelkleur zoals die in dit tijdvak is: grauwer en donkerder; hersteld = een pastelkleur
export function tone(color, R) {
  if (R && FS.hus) return PASTEL[(color >>> 3) % PASTEL.length];
  _a.setHex(color); _b.setHex(GREY); _a.lerp(_b, MIX[FS.st]).multiplyScalar(DARK[FS.st]); return _a.getHex();
}
const sh = (n, f) => { _a.setHex(n).multiplyScalar(f); return "#" + _a.getHexString(); };

// slijtage per tijdvak (per verdiepingsstrook van ±128 px hoog, 512 breed)
const WEAR = {
  1: { holes: 80, shrap: 6, patched: 3, loss: 1.6, crown: 0.14, soot: 1.0, salt: 0 },
  2: { holes: 70, shrap: 5, patched: 10, loss: 3, crown: 0.3, soot: 1.4, salt: 0.3 },
  3: { holes: 62, shrap: 5, patched: 14, loss: 4.5, crown: 0.46, soot: 1.8, salt: 0.6 },
  4: { holes: 60, shrap: 5, patched: 15, loss: 4.5, crown: 0.5, soot: 1.8, salt: 0.6 },
};
const CLEAN = { holes: 0, shrap: 0, patched: 0, loss: 0, crown: 0, soot: 0.12, salt: 0 };
export const wear = R => (R && FS.hus) ? CLEAN : WEAR[FS.st];

function brick(g, x, y, w, h) {
  g.fillStyle = "#7a5442"; g.fillRect(x, y, w, h); g.fillStyle = "#5c3c2c";
  for (let yy = y + 2; yy < y + h; yy += 5) g.fillRect(x, yy, w, 1);
  for (let yy = y; yy < y + h; yy += 5) for (let xx = x + ((Math.floor((yy - y) / 5)) % 2) * 6; xx < x + w; xx += 12) g.fillRect(xx, yy, 1, 5);
}
function blob(g, cx, cy, rx, ry, rnd, n = 9) {
  g.beginPath();
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = 0.65 + rnd() * 0.5; const px = cx + Math.cos(a) * rx * k, py = cy + Math.sin(a) * ry * k; i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.closePath();
}
// afgevallen pleister: baksteen onder een rafelige rand
function plasterLoss(g, x0, y0, w, fh, color, rnd, n) {
  for (let i = 0; i < n; i++) {
    const cx = x0 + rnd() * w, cy = y0 + fh * (0.15 + rnd() * 0.75), rx = 14 + rnd() * (22 + FS.st * 10), ry = 9 + rnd() * (14 + FS.st * 4);
    g.save(); blob(g, cx, cy, rx, ry, rnd, 11); g.clip(); brick(g, cx - rx - 2, cy - ry - 2, rx * 2 + 4, ry * 2 + 4); g.restore();
    g.strokeStyle = sh(color, 0.62); g.lineWidth = 1.5; blob(g, cx, cy, rx + 1, ry + 1, rnd, 11); g.stroke();
    g.strokeStyle = sh(color, 1.18); g.lineWidth = 1; blob(g, cx - 1, cy - 1, rx + 2.5, ry + 2.5, rnd, 11); g.stroke();
  }
}
// kogelgaten in salvo's, granaatscherven, gaten die later met cement zijn dichtgesmeerd
function holes(g, x0, y0, w, fh, color, rnd, W) {
  const nc = 2 + Math.floor(rnd() * 3), C = [];
  for (let i = 0; i < nc; i++) C.push([x0 + rnd() * w, y0 + fh * (0.1 + rnd() * 0.8)]);
  const halo = sh(color, 1.16), rim = sh(color, 0.55);
  for (let i = 0; i < W.holes; i++) {
    const c = C[i % nc], sp = rnd() < 0.25 ? 200 : 46;
    const x = c[0] + (rnd() + rnd() - 1) * sp, y = c[1] + (rnd() + rnd() - 1) * sp * 0.6; if (x < x0 || x > x0 + w || y < y0 || y > y0 + fh) continue;
    const r = 1.5 + rnd() * 1.4;
    g.fillStyle = halo; g.globalAlpha = 0.7; g.beginPath(); g.arc(x, y, r * 2.6, 0, 7); g.fill(); g.globalAlpha = 1;
    g.fillStyle = rim; g.beginPath(); g.arc(x + 0.5, y + 0.5, r * 1.3, 0, 7); g.fill();
    g.fillStyle = "#24211c"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  for (let i = 0; i < W.shrap; i++) {
    const x = x0 + rnd() * w, y = y0 + fh * (0.1 + rnd() * 0.8), rx = 3 + rnd() * 6, ry = 2 + rnd() * 4;
    g.fillStyle = "#6a4636"; blob(g, x, y, rx, ry, rnd, 7); g.fill(); g.fillStyle = "#2c241e"; blob(g, x + 0.6, y + 0.6, rx * 0.5, ry * 0.5, rnd, 6); g.fill();
    g.strokeStyle = halo; g.globalAlpha = 0.5; g.lineWidth = 1.5; blob(g, x - 0.5, y - 0.5, rx + 2, ry + 2, rnd, 7); g.stroke(); g.globalAlpha = 1;
  }
  for (let i = 0; i < W.patched; i++) {   // Flickputz: lichter grijs cement
    const x = x0 + rnd() * w, y = y0 + fh * (0.1 + rnd() * 0.8);
    g.fillStyle = rnd() < 0.5 ? "#a39e94" : "#8f8b83"; g.globalAlpha = 0.85; blob(g, x, y, 4 + rnd() * 10, 3 + rnd() * 6, rnd, 8); g.fill(); g.globalAlpha = 1;
  }
}
// vóór de ramen: pleisterschade en gaten
export function altWear(g, x0, y0, w, fh, color, rnd, R) {
  const W = wear(R);
  if (W.loss) plasterLoss(g, x0, y0, w, fh, color, rnd, Math.floor(W.loss * (0.4 + rnd() * 0.9)));
  if (W.holes) holes(g, x0, y0, w, fh, color, rnd, W);
}
// ná de ramen: roet en regenstrepen van de kroonlijst en de vensterbanken
export function altSoot(g, x0, y0, w, fh, rnd, R) {
  const W = wear(R), k = W.soot;
  for (let i = 0; i < 8; i++) {
    const x = x0 + rnd() * w, ww = 6 + rnd() * 30, a = (0.05 + rnd() * 0.08) * k;
    const gr = g.createLinearGradient(0, y0, 0, y0 + fh); gr.addColorStop(0, `rgba(30,26,22,${a * 1.6})`); gr.addColorStop(1, `rgba(30,26,22,${a * 0.2})`);
    g.fillStyle = gr; g.fillRect(x, y0, ww, fh);
  }
  if (FS.st >= 3 && !(R && FS.hus)) { g.fillStyle = `rgba(28,24,20,${0.06 * k})`; g.fillRect(x0, y0, w, fh * 0.18); }
}
// ontbrekend stucwerk boven het raam: een litteken waar het kroonstuk zat
export function crownGone(g, x, y, ww, color, rnd, R) {
  if (rnd() >= wear(R).crown) return false;
  g.fillStyle = sh(color, 0.78); g.fillRect(x - 7, y - 12, ww + 14, 5);
  g.fillStyle = "#6a4a3a"; g.globalAlpha = 0.5; g.fillRect(x - 2 + rnd() * ww * 0.6, y - 11, 6 + rnd() * 10, 3); g.globalAlpha = 1;
  return true;
}
// begane grond: zoutuitslag onderaan, en in 1992 wildplakken en graffiti
const SPRAY = ["#1c1c1c", "#c8302a", "#2a4fa8", "#e8e4d8", "#3a8a3a", "#d8a020"];
export function groundWear(g, x0, y0, w, fh, color, rnd, R) {
  const W = wear(R);
  if (W.holes) holes(g, x0, y0, w, fh * 0.6, color, rnd, { ...W, holes: Math.round(W.holes * 0.4), patched: Math.round(W.patched * 0.5) });
  if (W.salt) for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(225,222,210,${0.12 * W.salt + rnd() * 0.1})`; blob(g, x0 + rnd() * w, y0 + fh * (0.82 + rnd() * 0.15), 14 + rnd() * 30, 4 + rnd() * 7, rnd, 9); g.fill(); }
  if (FS.st < 4 || (R && FS.hus)) return;
  for (let i = 0; i < 4; i++) {   // wildplakken: verbleekte affiches, half afgescheurd
    const px = x0 + rnd() * (w - 40), py = y0 + fh * (0.3 + rnd() * 0.3), pw = 22 + rnd() * 18, ph = 30 + rnd() * 14;
    g.save(); g.translate(px, py); g.rotate((rnd() - 0.5) * 0.1);
    g.fillStyle = ["#e8dcc0", "#d8c8a0", "#c9d6e0", "#f0c8b0"][i % 4]; g.fillRect(0, 0, pw, ph);
    g.fillStyle = "rgba(40,30,25,.55)"; for (let k = 0; k < 4; k++) g.fillRect(3, 5 + k * 7, pw * (0.4 + rnd() * 0.5), 3);
    g.fillStyle = sh(color, 0.72); g.beginPath(); g.moveTo(pw, ph * 0.5); g.lineTo(pw * 0.6, ph); g.lineTo(pw, ph); g.closePath(); g.fill();
    g.restore();
  }
  const tags = 2 + Math.floor(rnd() * 3);
  for (let i = 0; i < tags; i++) {   // tags: krabbels in spuitbuskleuren, geen leesbare woorden
    const tx = x0 + rnd() * (w - 70), ty = y0 + fh * (0.55 + rnd() * 0.3), c = SPRAY[Math.floor(rnd() * SPRAY.length)];
    g.strokeStyle = c; g.lineWidth = 2 + rnd() * 2; g.lineCap = "round"; g.lineJoin = "round"; g.globalAlpha = 0.85;
    g.beginPath(); g.moveTo(tx, ty); let px = tx, py = ty;
    for (let k = 0; k < 7; k++) { const nx = px + 5 + rnd() * 9, ny = ty + (rnd() - 0.5) * 16; g.quadraticCurveTo(px + (rnd() - 0.3) * 12, ty - 10 - rnd() * 6, nx, ny); px = nx; py = ny; }
    g.stroke(); g.globalAlpha = 1;
  }
}

// ---------- brandmuur: afdrukken van het buurhuis dat er niet meer staat ----------
export function drawFirewall(g, w, h, color, rnd) {
  const c = tone(color, false);
  g.fillStyle = sh(c, 0.8); g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { g.fillStyle = sh(c, rnd() < 0.5 ? 0.74 : 0.88); g.globalAlpha = 0.4; g.fillRect(rnd() * w, rnd() * h, 2, 1 + rnd() * 2); }
  g.globalAlpha = 1;
  // het silhouet van het weggebombardeerde buurhuis: lichtere vlakken waar kamers waren, schoorsteenkanalen, het dak
  if (rnd() < 0.7) {
    const top = h * (0.18 + rnd() * 0.2);
    g.fillStyle = sh(c, 0.9); g.beginPath(); g.moveTo(0, h); g.lineTo(0, top + 14); g.lineTo(w * 0.45, top); g.lineTo(w, top + 18); g.lineTo(w, h); g.closePath(); g.fill();
    g.fillStyle = sh(c, 0.68); for (let k = 0; k < 3; k++) g.fillRect(w * (0.22 + k * 0.24), top + 6, 5, h - top - 6);
    for (let f = 1; f < 5; f++) { g.fillStyle = sh(c, 0.74); g.fillRect(0, top + 14 + f * (h - top) / 5, w, 2); }
    if (rnd() < 0.5) { g.fillStyle = "rgba(150,140,110,.35)"; g.fillRect(w * 0.08, top + 26, w * 0.3, (h - top) / 5 - 6); }   // behangresten
  }
  for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(20,18,15,${(0.05 + rnd() * 0.15) * WEAR[FS.st].soot})`; g.fillRect(rnd() * w, 0, 2 + rnd() * 6, h); }
  if (FS.st >= 2 && rnd() < 0.5) { g.fillStyle = "rgba(160,40,30,.35)"; g.fillRect(14, 30, w - 28, 36); g.fillStyle = "rgba(235,225,200,.4)"; g.font = "bold 13px Arial"; g.textAlign = "center"; g.fillText(rnd() < 0.5 ? "PLASTE UND ELASTE" : "MIT DER BAHN", w / 2, 53); }
}

// ---------- Plattenbau (WBS 70) ----------
// age: 0 = net neergezet, 1 = een paar jaar, 2+ = vuile voegen en strepen. gable = kopgevel zonder ramen.
export function drawWBS(g, w, h, color, floors, cols, rnd, accent, age, gable) {
  g.fillStyle = "#" + new THREE.Color(color).multiplyScalar(age >= 2 ? 0.93 : 1).getHexString(); g.fillRect(0, 0, w, h);
  const base = age >= 2 ? new THREE.Color(color).multiplyScalar(0.93).getHex() : color;
  // waskiezel: fijne steentjes in het beton
  for (let i = 0; i < 2400; i++) { g.fillStyle = ["#9d978a", "#c4bcab", "#7e786c", "#b0a48e"][i & 3]; g.globalAlpha = 0.28; g.fillRect(rnd() * w, rnd() * h, 1.5, 1.5); }
  g.globalAlpha = 1;
  const fh = h / floors, cw = w / cols, pw = gable ? w / 2 : cw * 2;
  const joint = age >= 1 ? "#2e2c29" : sh(base, 0.58);
  // regenstrepen onder elke voegkruising en van de dakrand
  if (age >= 1) for (let f = 0; f <= floors; f++) for (let x = 0; x <= w + 1; x += pw) {
    const a = 0.05 * age + rnd() * 0.05, len = fh * (0.4 + rnd() * 0.9 * age);
    const gr = g.createLinearGradient(0, f * fh, 0, f * fh + len); gr.addColorStop(0, `rgba(30,28,24,${a})`); gr.addColorStop(1, "rgba(30,28,24,0)");
    g.fillStyle = gr; g.fillRect(x - 2 - rnd() * 2, f * fh, 3 + rnd() * 4, len);
  }
  if (age >= 1) { const gr = g.createLinearGradient(0, 0, 0, fh * 1.5); gr.addColorStop(0, `rgba(25,24,22,${0.08 * age})`); gr.addColorStop(1, "rgba(25,24,22,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, fh * 1.5); }
  // voegen: elke verdieping, elke plaat
  g.fillStyle = joint;
  for (let f = 0; f <= floors; f++) g.fillRect(0, f * fh - 1.5, w, 3);
  for (let x = 0; x <= w + 1; x += pw) g.fillRect(x - 1.5, 0, 3, h);
  g.fillStyle = sh(base, 1.12); for (let f = 0; f < floors; f++) g.fillRect(0, f * fh + 2, w, 1);
  if (gable) {
    // kopgevel: verticale ribbels en een band van tegels per twee verdiepingen
    for (let x = 6; x < w; x += 12) { g.fillStyle = sh(base, 0.86); g.fillRect(x, 0, 3, h); g.fillStyle = sh(base, 1.08); g.fillRect(x + 3, 0, 1, h); }
    for (let f = 1; f < floors; f += 3) { g.fillStyle = accent; g.globalAlpha = 0.55; g.fillRect(0, f * fh + fh * 0.4, w, fh * 0.22); g.globalAlpha = 1; }
  } else for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
    const x0 = c * cw, y0 = f * fh;
    const loggia = c === 2 || c === cols - 3;
    if (loggia) {
      g.fillStyle = "#1a1b1b"; g.fillRect(x0 + 3, y0 + 3, cw - 6, fh - 6);
      g.fillStyle = "#3a3e40"; g.fillRect(x0 + 8, y0 + 8, cw - 16, fh * 0.45);
      g.fillStyle = accent; g.fillRect(x0 + 3, y0 + fh * 0.55, cw - 6, fh * 0.42);
      g.fillStyle = "rgba(255,255,255,.12)"; for (let k = 0; k < 4; k++) g.fillRect(x0 + 3, y0 + fh * 0.6 + k * fh * 0.09, cw - 6, 1);
      if (rnd() < 0.3) { g.fillStyle = "#e9e4d6"; g.fillRect(x0 + 10, y0 + fh * 0.3, cw * 0.5, 3); }   // waslijn
      continue;
    }
    const wx = x0 + cw * 0.16, wy = y0 + fh * 0.2, ww = cw * 0.68, wh = fh * 0.5, lit = rnd() < 0.06;
    g.fillStyle = "#151616"; g.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
    const gr = g.createLinearGradient(0, wy, 0, wy + wh); gr.addColorStop(0, lit ? "#f0cf87" : "#7d8a92"); gr.addColorStop(1, lit ? "#c08a3e" : "#2c3337");
    g.fillStyle = gr; g.fillRect(wx + 2, wy + 2, ww - 2, wh - 2);
    if (rnd() < 0.6) { g.fillStyle = rnd() < 0.5 ? "rgba(236,232,220,.7)" : "rgba(210,190,150,.7)"; g.fillRect(wx + 2, wy + 2, ww * 0.25, wh - 2); g.fillRect(wx + ww * 0.75, wy + 2, ww * 0.25, wh - 2); }
    g.fillStyle = "#dcd7c8"; g.fillRect(wx + ww * 0.45, wy, 3, wh); g.fillRect(wx, wy, ww, 2);
    g.fillStyle = sh(base, 0.7); g.fillRect(wx - 3, wy + wh + 2, ww + 6, 3);
    if (age >= 1) { g.fillStyle = `rgba(30,28,24,${0.06 * age})`; g.fillRect(wx - 1, wy + wh + 5, 3, fh * 0.25 * age); g.fillRect(wx + ww - 2, wy + wh + 5, 3, fh * 0.22 * age); }
  }
  if (age >= 2 && FS.st >= 4) {   // 1992: graffiti op de onderste verdieping
    const y0 = (floors - 1) * fh;
    for (let i = 0; i < 3; i++) {
      const tx = rnd() * (w - 80), ty = y0 + fh * (0.5 + rnd() * 0.3); g.strokeStyle = SPRAY[Math.floor(rnd() * SPRAY.length)]; g.lineWidth = 2.5; g.lineCap = "round"; g.globalAlpha = 0.85;
      g.beginPath(); g.moveTo(tx, ty); let px = tx; for (let k = 0; k < 7; k++) { const nx = px + 6 + rnd() * 8; g.quadraticCurveTo(px + 4, ty - 12 - rnd() * 6, nx, ty + (rnd() - 0.5) * 14); px = nx; } g.stroke(); g.globalAlpha = 1;
    }
  }
}

// ---------- 3D: loggia's, schotels, steigers ----------
const _c = new THREE.Color();
function vc(geo, hex) { geo = geo.index ? geo.toNonIndexed() : geo; const n = geo.attributes.position.count, a = new Float32Array(n * 3); _c.setHex(hex); for (let i = 0; i < n; i++) { a[i * 3] = _c.r; a[i * 3 + 1] = _c.g; a[i * 3 + 2] = _c.b; } geo.setAttribute("color", new THREE.BufferAttribute(a, 3)); geo.deleteAttribute("uv"); return geo; }
const BX = (w, h, d, hex, x, y, z) => vc(new THREE.BoxGeometry(w, h, d).translate(x, y, z), hex);
const VCM = () => new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });

// Loggia's van een WBS 70-blok: vloerplaat, borstwering (met de accentkleur), zijschotten; plus dakrand en entree.
export function platte3D(grp, o) {
  const { w, h, d, floors, cols, loggias, accent } = o, fh = h / floors, cw = w / cols, P = [];
  const acc = new THREE.Color(accent).multiplyScalar(0.9).getHex(), con = 0xb8b2a2, dark = 0x6e6a62;
  for (const side of [1, -1]) for (const c of loggias) for (let f = 0; f < floors - 1; f++) {
    const x = -w / 2 + (c + 0.5) * cw, y = h - (f + 1) * fh, z = side * (d / 2 + 0.2);
    P.push(BX(cw * 1.02, 0.07, 0.42, con, x, y + 0.035, side * (d / 2 + 0.2)));                 // vloerplaat
    P.push(BX(cw * 1.02, fh * 0.42, 0.06, acc, x, y + 0.07 + fh * 0.21, z + side * 0.19));       // borstwering
    P.push(BX(0.05, fh * 0.42, 0.42, con, x - cw * 0.51, y + 0.07 + fh * 0.21, z));               // zijschotten
    P.push(BX(0.05, fh * 0.42, 0.42, con, x + cw * 0.51, y + 0.07 + fh * 0.21, z));
  }
  P.push(BX(w + 0.08, 0.22, d + 0.08, dark, 0, h + 0.11, 0));                                     // attiek
  // entree: donkere deur en een betonnen luifel in het midden van de voorgevel
  P.push(BX(0.8, 0.06, 0.6, con, 0, 0.98, d / 2 + 0.3));
  P.push(BX(0.06, 0.95, 0.06, dark, -0.36, 0.48, d / 2 + 0.56)); P.push(BX(0.06, 0.95, 0.06, dark, 0.36, 0.48, d / 2 + 0.56));
  P.push(BX(0.62, 0.86, 0.02, 0x2a2622, 0, 0.43, d / 2 + 0.012));
  const m = new THREE.Mesh(mergeGeometries(P), VCM()); m.castShadow = true; m.receiveShadow = true; m.userData.noCol = true; grp.add(m);
  // plekken voor schotels (1992): in de loggia's, op de borstwering
  const spots = [];
  for (const c of loggias) for (let f = 0; f < floors - 2; f++) spots.push({ g: grp, x: -w / 2 + (c + 0.5) * cw + cw * 0.3, y: h - (f + 1) * fh + 0.07 + fh * 0.48, z: d / 2 + 0.36, ry: 0 });
  return spots;
}

// schotel: kom + arm + LNB, wijst naar +z (van de gevel af), iets naar het zuiden gedraaid
function dishGeo() {
  const P = [];
  const bowl = new THREE.SphereGeometry(0.17, 10, 4, 0, Math.PI * 2, 0, 0.75); bowl.rotateX(Math.PI / 2); bowl.scale(1, 1, 0.55); bowl.translate(0, 0, 0.1);
  P.push(vc(bowl, 0xd8d6cf));
  P.push(BX(0.03, 0.03, 0.26, 0x9a9890, 0, -0.06, 0.2)); P.push(BX(0.05, 0.05, 0.06, 0x3a3a38, 0, -0.04, 0.32));
  P.push(BX(0.03, 0.2, 0.03, 0x7a7872, 0, -0.1, 0.04));
  const g = mergeGeometries(P); g.computeVertexNormals(); return g;
}
export function dishes(root, spots, frac = 0.12) {
  const pick = spots.filter((s, i) => ((i * 2654435761) >>> 0) % 1000 < frac * 1000);
  const m = new THREE.InstancedMesh(dishGeo(), VCM(), Math.max(1, pick.length)); m.count = pick.length;
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), L = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
  pick.forEach((s, i) => { s.g.updateMatrixWorld(true); L.compose(p.set(s.x, s.y, s.z), q.setFromEuler(e.set(-0.25, s.ry + (i % 3 - 1) * 0.35, 0)), one); m.setMatrixAt(i, L.premultiply(s.g.matrixWorld).premultiply(inv)); });
  m.userData.noCol = true; m.castShadow = true; m.raycast = () => {}; m.visible = false; root.add(m); return m;
}

// steiger voor een gevel: staanders, liggers, planken, schoren en een net (lokaal: gevel bij z = 0, steiger naar +z)
export function scaffold(w, h, opt = {}) {
  const P = [], pole = 0x8a8c88, plank = 0x9a7a4e, lift = 1.15;
  const n = Math.max(2, Math.round(w / 0.9));
  for (let i = 0; i <= n; i++) { const x = -w / 2 + i * w / n; for (const z of [0.12, 0.6]) P.push(BX(0.035, h + 0.6, 0.035, pole, x, (h + 0.6) / 2, z)); }
  for (let y = lift; y <= h + 0.1; y += lift) {
    for (const z of [0.12, 0.6]) P.push(BX(w, 0.03, 0.03, pole, 0, y, z));
    P.push(BX(w, 0.035, 0.44, plank, 0, y - 0.02, 0.36));
    P.push(BX(w, 0.03, 0.03, pole, 0, y + 0.5, 0.62));                    // leuning
  }
  for (let i = 0; i < n; i += 2) { const x = -w / 2 + i * w / n, dx = w / n; const g = new THREE.BoxGeometry(0.03, Math.hypot(dx, lift), 0.03); g.rotateZ(Math.atan2(dx, lift)); g.translate(x + dx / 2, lift * 1.5, 0.62); P.push(vc(g, pole)); }
  const grp = new THREE.Group();
  const m = new THREE.Mesh(mergeGeometries(P), VCM()); m.castShadow = true; m.receiveShadow = true; grp.add(m);
  if (opt.net !== false) {
    const net = new THREE.Mesh(new THREE.PlaneGeometry(w, h * 0.62), new THREE.MeshLambertMaterial({ color: opt.netCol || 0x6f8a6a, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }));
    net.position.set(0, h * 0.62 / 2 + h * 0.36, 0.66); net.castShadow = false; grp.add(net);
  }
  if (opt.sign) {   // bord van de bouwbrigade
    const c = document.createElement("canvas"); c.width = 256; c.height = 64; const x = c.getContext("2d");
    x.fillStyle = opt.sign.bg; x.fillRect(0, 0, 256, 64); x.fillStyle = opt.sign.fg; x.font = "bold 22px Arial"; x.textAlign = "center"; x.fillText(opt.sign.t1, 128, 28); x.font = "bold 15px Arial"; x.fillText(opt.sign.t2 || "", 128, 52);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshLambertMaterial({ map: t })); s.position.set(0, 1.5, 0.64); grp.add(s);
  }
  grp.traverse(o => { o.userData.noCol = true; });
  return grp;
}
