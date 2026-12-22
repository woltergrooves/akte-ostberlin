// ===================== G4 · EIGEN FIGUREN =====================
// Bouwt op de Quaternius-figuren (één skinned mesh met vertexkleuren, tools/build-figures.mjs) en de hoofden van Q6 (faces.js):
// - `paint`: kleding overschilderen per figuur (vertexkleur vervangen, eventueel alleen boven of onder een hoogte), gecachet per regelset
// - `OUTFIT`: uniformen per tijdvak (Volkspolizei, Polizei Berlin 1992, Deutsche Post, Pioniere, FDJ) en kleding van de cast per Akte
// - `GEAR`: pet, Schirmmütze, posttas, Halstuch, Pioniermütze (aan een bot, in de assen van de figuur)
// - `headOn`/`setHead`: eigen hoofd op een geanimeerde figuur (wandelaars, de speler); hoed en tas verhuizen mee
// - `residentFace`/`anonFace`: gezicht voor een bewoner of een voorbijganger, met haardracht per tijdvak
// Bronnen: BRONNEN.md → *Spoor C · G4*.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { headParts, faceFor, faceId, ERA_Y } from "./faces.js";

// ---------- kleuren van de figuren (sRGB, gemeten op de .glb's) ----------
export const PART = {
  fig_stasi: { coat: 0x2a1c16, shirt: 0x7a7a75, tie: 0x3b3b3b, shoe: 0x222222 },
  fig_dominee: { coat: 0x1c1c22, shirt: 0xe0ddd2, tie: 0x1c1c1c, shoe: 0x222222 },
  fig_burger: { top: 0x5a493b, legs: 0x2e3540, shoe: 0x3b3b45 },
  fig_burgeres: { top: 0x7a5a49, legs: 0x5a495a, shoe: 0x35353b },
  fig_vrouw: { all: 0x5f5a53, blouse: 0x8a7a6a },
  fig_arbeider: { legs: 0x3b2a1c, vest: 0x35475f, shirt: 0x3b4049, cap: 0x3d495f },
};
const lin = h => new THREE.Color(h);   // sRGB-hex → lineair (zoals de vertexkleuren)
const GEO = new Map();
// rules: [[deel, kleur, yMin?, yMax?]] met y als deel van de lengte (0 voeten, 1 kruin, figuur in T-houding)
// hoogte per vertex in de T-houding (via het skelet: de geometrie zelf ligt niet rechtop)
const YS = new WeakMap();
function heights(sm, geo) {
  if (YS.has(geo)) return YS.get(geo);
  // in de T-houding is bot × boneInverse de eenheid: de rustpositie is dus de vertex in de ruimte van de figuur zelf (houding telt niet)
  const p = geo.attributes.position, v = new THREE.Vector3(), Y = new Float32Array(p.count); let lo = 1e9, hi = -1e9;
  let top = sm; while (top.parent && top.parent.type !== "Scene" && !top.parent.isScene) top = top.parent; top.updateMatrixWorld(true);
  const m = new THREE.Matrix4().copy(top.matrixWorld).invert().multiply(sm.matrixWorld);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); Y[i] = v.y; lo = Math.min(lo, v.y); hi = Math.max(hi, v.y); }
  for (let i = 0; i < p.count; i++) Y[i] = (Y[i] - lo) / (hi - lo);
  YS.set(geo, Y); return Y;
}
// R1: mouwen. De Quaternius-burgers dragen een T-shirt; met de regel ["sleeve", kleur] krijgen onder- en bovenarm (niet de hand)
// de kleur van een trui of jasje. Welke vertex waar hoort, staat in de skingewichten.
function sleeve(sm, geo, c, hex) {
  const si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight; if (!si || !sm.skeleton) return; const t = lin(hex), arm = sm.skeleton.bones.map(b => /^(UpperArm|LowerArm)[LR]/.test(b.name));
  for (let i = 0; i < c.count; i++) { let w = 0; for (let k = 0; k < 4; k++) if (arm[si.getComponent(i, k)]) w += sw.getComponent(i, k); if (w > 0.6) c.setXYZ(i, t.r, t.g, t.b); }
}
function paintGeo(fig, geo, sm, rules) {
  const key = fig + JSON.stringify(rules); if (GEO.has(key)) return GEO.get(key);
  const g = new THREE.BufferGeometry(); g.index = geo.index; for (const k in geo.attributes) g.attributes[k] = k === "color" ? geo.attributes.color.clone() : geo.attributes[k]; g.boundingSphere = geo.boundingSphere; g.boundingBox = geo.boundingBox;   // alleen de kleur is eigen, de rest is gedeeld
  const c = g.attributes.color, P = PART[fig] || {};
  rules.filter(r => r[0] === "sleeve").forEach(r => sleeve(sm, geo, c, r[1])); rules = rules.filter(r => r[0] !== "sleeve");
  const R = rules.map(([part, to, y0 = -1, y1 = 2]) => ({ s: lin(P[part] ?? part), t: lin(to), y0, y1 }));
  const Y = rules.some(r => r.length > 2) ? heights(sm, geo) : null;
  for (let i = 0; i < c.count; i++) {
    const r = c.getX(i), gg = c.getY(i), b = c.getZ(i), y = Y ? Y[i] : 0.5;
    for (const q of R) if (Math.abs(r - q.s.r) + Math.abs(gg - q.s.g) + Math.abs(b - q.s.b) < 0.006 && y >= q.y0 && y < q.y1) { c.setXYZ(i, q.t.r, q.t.g, q.t.b); break; }
  }
  GEO.set(key, g); return g;
}
// f: Quaternius-figuur (kloon) zonder ouder of met ouder; de T-houding komt uit bindMatrix
// rules leeg of null = de oorspronkelijke kleuren terug
export function paint(f, fig, rules) {
  if (!f) return f;
  f.traverse(o => { if (!o.isSkinnedMesh) return; const g0 = o.userData.geo0 || (o.userData.geo0 = o.geometry); o.geometry = rules && rules.length ? paintGeo(fig, g0, o, rules) : g0; });
  return f;
}

// ---------- uitrusting ----------
const GMAT = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
function colored(geo, hex) {
  const g = geo.index ? geo.toNonIndexed() : geo; g.deleteAttribute("uv"); if (g.attributes.normal) g.deleteAttribute("normal");
  const c = lin(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g;
}
const cyl = (rt, rb, h, seg, x = 0, y = 0, z = 0) => new THREE.CylinderGeometry(rt, rb, h, seg).translate(x, y, z);
const bx = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
// maten in de assen van de figuur (m, Y omhoog, Z naar voren). Hoofd: oorsprong bij de nek (Head-bot), kruin ±0,23 hoger
const GEAR = {
  // Schirmmütze: deksel, band, klep, kokarde. o = { top, band, pipe, visor, badge }
  peak: o => [[cyl(0.128, 0.112, 0.05, 12, 0, 0.245, -0.005).scale(1, 1, 1.08), o.top], [cyl(0.113, 0.113, 0.032, 12, 0, 0.207, 0), o.band],
    ...(o.pipe ? [[cyl(0.13, 0.13, 0.008, 12, 0, 0.268, -0.005).scale(1, 1, 1.08), o.pipe]] : []),
    [bx(0.15, 0.01, 0.075, 0, 0.196, 0.128).rotateX(0.18), o.visor || 0x141414], [bx(0.026, 0.026, 0.01, 0, 0.214, 0.12), o.badge || 0xc8b060]],
  // Pioniermütze (Schiffchen)
  boat: o => [[bx(0.07, 0.055, 0.2, 0, 0.245, -0.005), o.c], [bx(0.09, 0.02, 0.205, 0, 0.222, -0.005), o.c], [bx(0.016, 0.016, 0.006, 0.0, 0.232, 0.1), 0xc8a040]],
  // Halstuch: knoop onder de kin, twee punten naar beneden (bot: Neck)
  tie: o => [[bx(0.05, 0.04, 0.04, 0, -0.03, 0.085), o.c], [new THREE.ConeGeometry(0.035, 0.12, 3).rotateX(Math.PI).translate(-0.02, -0.1, 0.1), o.c], [new THREE.ConeGeometry(0.035, 0.12, 3).rotateX(Math.PI).translate(0.025, -0.1, 0.1), o.c]],
  // posttas aan de heup (bot: Hips), met riem over de borst (bot: Chest)
  bag: o => [[bx(0.075, 0.2, 0.27, 0.2, -0.02, 0.02), o.c], [bx(0.08, 0.06, 0.275, 0.2, 0.07, 0.02), o.flap || o.c], [bx(0.02, 0.03, 0.02, 0.2, 0.05, 0.155), 0xa89050]],
  strap: o => [[bx(0.04, 0.6, 0.012, 0, 0.0, 0.135).rotateZ(-0.62), o.c], [bx(0.04, 0.6, 0.012, 0, 0.0, -0.13).rotateZ(-0.62), o.c]],
};
const GG = new Map();
function gearGeo(kind, o) {
  const key = kind + JSON.stringify(o); if (GG.has(key)) return GG.get(key);
  const g = mergeGeometries(GEAR[kind](o).map(([geo, c]) => colored(geo, c))); g.computeVertexNormals(); GG.set(key, g); return g;
}
const _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
// stuk aan een bot (of de houder van het eigen hoofd), in de assen van de figuur. f: kloon, nog zonder ouder en schaal
function hangOn(f, bone, kind, o) {
  const b0 = f.getObjectByName(bone); if (!b0) return null; const b = b0.userData.holder || b0;
  f.updateMatrixWorld(true); b.matrixWorld.decompose(_p, _q, _s);
  const m = new THREE.Mesh(gearGeo(kind, o), GMAT); m.castShadow = true; m.userData.noCol = true; m.userData.gear = kind;
  m.scale.setScalar(1 / _s.x); m.quaternion.copy(_q).invert(); b.add(m); return m;
}
const BONE = { peak: "Head", boat: "Head", tie: "Neck", bag: "Hips", strap: "Chest" };

// ---------- uitrusting per rol en tijdvak ----------
// ch: 1 = 1961–62 · 2 = 1976–77 · 3 = 1983–89 · 4 = 1992. paint = regels, gear = [[soort, opties]]
const VP = { green: 0x55634a, dark: 0x2e3a2a, shirt: 0xa8ad98, legs: 0x4a5640 };
const OUTFIT = {
  // Volkspolizei: groen sinds 1956, Schirmmütze groen met donkergroene band en kokarde (BRONNEN → G4)
  vopo: ch => ch === 4
    // 1992: Polizei Berlin, groen-beige (bundesweit sinds de jaren zeventig, in Oost-Berlijn na de overname van 1990)
    ? { fig: "fig_stasi", paint: [["coat", 0x4a5a3a, 0.5], ["coat", 0xb8a882], ["shirt", 0xc8c0a0], ["tie", 0x2e3a2a]], gear: [["peak", { top: 0x4a5a3a, band: 0x2e3a2a, badge: 0xd8d8d0 }]] }
    : { fig: "fig_stasi", paint: [["coat", VP.green, 0.5], ["coat", VP.legs], ["shirt", VP.shirt], ["tie", VP.dark]], gear: [["peak", { top: VP.green, band: VP.dark, pipe: 0x6a8a58, badge: 0xc8c8c0 }]] },
  // Deutsche Post (DDR): graublauw, Schirmmütze met gele bies, bruine leren tas. 1992: Bundespost, blauw (spelvrijheid, zie BRONNEN)
  post: ch => {
    const c = ch === 4 ? 0x3a4a6a : 0x56606e, d = ch === 4 ? 0x24304a : 0x3a424e;
    return { fig: "fig_stasi", paint: [["coat", c, 0.5], ["coat", d], ["shirt", 0xd4d2c8], ["tie", d]],
      gear: [["peak", { top: c, band: d, pipe: 0xd8b030, badge: 0xd8b030 }], ["bag", { c: 0x5a3a20 }], ["strap", { c: 0x4a3018 }]] };
  },
  // FDJ: blauwhemd; de rest gewoon
  fdj: (ch, f) => ({ fig: f, paint: f === "fig_burgeres" ? [["top", 0x3a6ab8]] : [["top", 0x3a6ab8]] }),
};
// Pionier: wit hemd of bloes, donkerblauwe broek of rok, Halstuch blauw (Jungpioniere) of rood (Thälmannpioniere, vanaf december 1973)
export function pioneer(ch, i, f) {
  const red = ch >= 2 && i % 7 >= 3;   // klassen 4–7 rood, 1–3 blauw (± 4:3)
  return { fig: f, paint: [["top", 0xe8e6e0], ["legs", 0x243050]], gear: [["tie", { c: red ? 0xc42a1f : 0x2f5aa8 }], ...(i % 3 === 0 ? [["boat", { c: 0x243050 }]] : [])], red };
}

// ---------- kleding van de cast per Akte (in gespreksscènes en portretten) ----------
// alleen kleur, het lichaam blijft het lichaam uit het script. ch 1–4
const CAST = {
  kessler: { fig_stasi: { 1: [["coat", 0x3a3a34], ["tie", 0x5a2a24]], 2: [["coat", 0x4a4436], ["tie", 0x6a5030], ["shirt", 0xb8b0a0]], 3: [["coat", 0x3c3e42], ["tie", 0x4a2a2a]], 4: [["coat", 0x5a5448], ["shirt", 0xa8a090], ["tie", 0x5a5448]] } },
  fuchs: { fig_stasi: { 2: [["coat", 0x3a6ab8, 0.5], ["coat", 0x34343a], ["shirt", 0x3a6ab8], ["tie", 0x3a6ab8]], 3: [["coat", 0x5a5e60], ["tie", 0x6a2a30], ["shirt", 0xd0ccc0]], 4: [["coat", 0x2a2c34], ["tie", 0x8a2a2a], ["shirt", 0xe0ddd2]] } },
  you: { fig_stasi: { 1: [["coat", 0x5c564a], ["shirt", 0xc8c2b2], ["tie", 0x5a2c28]], 2: [["coat", 0x6e5c42], ["shirt", 0xcfc09c], ["tie", 0x4a3a28]], 3: [["coat", 0x565b60], ["shirt", 0xb8bcc0], ["tie", 0x3a3e4a]], 4: [["coat", 0x7a6a4a, 0.5], ["coat", 0x3a3e48], ["shirt", 0x8a8a84], ["tie", 0x7a6a4a]] } },
  thomas: { fig_burger: { 1: [["top", 0x4a5058]], 2: [["top", 0x7a5a36], ["legs", 0x3a4a6a]], 3: [["top", 0x5a6a4a], ["legs", 0x3a4a6a]], 4: [["top", 0x4a6a8a], ["legs", 0x3a4a6a]] } },
  katrin: { fig_vrouw: { 1: [["all", 0x5a3e4a], ["blouse", 0xd8d0c0]], 2: [["all", 0x8a6a3a, 0.45], ["all", 0x5a4a34], ["blouse", 0xd8c8a0]], 3: [["all", 0x46546a], ["blouse", 0xc8c8d0]], 4: [["all", 0x8a3a3a, 0.45], ["all", 0x2a2a30], ["blouse", 0xe0d8d0]] },
    fig_burgeres: { 1: [["top", 0x5a3e4a]], 2: [["top", 0x8a6a3a]], 3: [["top", 0x46546a]], 4: [["top", 0x8a3a3a]] } },
  pohl: { fig_burger: { 1: [["top", 0x5d6a72]], 2: [["top", 0x5d6a72]], 3: [["top", 0x6a6a62]], 4: [["top", 0x6a6a62]] } },
  jens: { fig_burger: { 3: [["top", 0x8a3a2a], ["legs", 0x3a4a6a]], 4: [["top", 0x2a2a2e], ["legs", 0x4a5a7a]] } },
  grab: { fig_burgeres: { 1: [["top", 0x4a3a4a]], 2: [["top", 0x5a4a5a]], 3: [["top", 0x6a5a6a]] }, fig_vrouw: { 1: [["all", 0x4a3a4a]], 2: [["all", 0x5a4a5a]], 3: [["all", 0x6a5a6a]] } },
  mundt: { fig_burger: { 1: [["top", 0x4a4a3a]], 2: [["top", 0x5a5040]], 3: [["top", 0x5a5a50]] } },
};
export function castPaint(id, fig, ch) { const C = CAST[id] && CAST[id][fig]; const r = (C && C[ch]) || null; return withSleeves(fig, r); }
// kleur van het bovenstuk → lange mouwen in dezelfde (iets donkerder) kleur; niet voor pakken en uniformen
const TOP = { fig_burger: "top", fig_burgeres: "top" };
export function withSleeves(fig, r) { const k = TOP[fig]; if (!k) return r; const q = (r || []).find(x => x[0] === k), col = q ? q[1] : PART[fig][k]; return [...(r || []), ["sleeve", new THREE.Color(col).multiplyScalar(0.9).getHex()]]; }

// ---------- een figuur aankleden ----------
// o: uitrusting uit OUTFIT/pioneer, of { paint, gear }. Aanroepen vóór de figuur een ouder of schaal krijgt.
export function dressAs(f, fig, o) {
  if (!f || !o) return f;
  if (o.paint) paint(f, fig, o.paint);
  (o.gear || []).forEach(([k, opt]) => hangOn(f, BONE[k], k, opt));
  f.userData.outfit = o; return f;
}
export function outfit(role, ch, fig) { const F = OUTFIT[role]; return F ? F(ch, fig) : null; }

// ---------- uniformen die met het tijdvak meegaan ----------
// Een uniform heeft twee versies (DDR en 1992); beide hangen eraan, setFigEra wisselt kleur en zichtbaarheid.
// assets.instance("fig_vopo"/"fig_post") geeft zo'n figuur; alle levende exemplaren staan in REG.
let ERA = 1; export const figEra = () => ERA;
const REG = []; const WR = typeof WeakRef === "function";
function eraOf(f, ch) {
  const u = f.userData.uni; if (!u) return; const o = OUTFIT[u.role](ch, u.fig), k = ch === 4 ? "b" : "a";
  paint(f, u.fig, o.paint); u.gear.a.forEach(m => m.visible = k === "a"); u.gear.b.forEach(m => m.visible = k === "b"); u.ch = ch;
}
export function uniformFig(f, fig, role) {
  const u = f.userData.uni = { fig, role, gear: { a: [], b: [] } };
  [["a", 1], ["b", 4]].forEach(([k, ch]) => (OUTFIT[role](ch, fig).gear || []).forEach(([g, opt]) => { const m = hangOn(f, BONE[g], g, opt); if (m) u.gear[k].push(m); }));
  eraOf(f, ERA); REG.push(WR ? new WeakRef(f) : f); if (REG.length > 400) REG.splice(0, REG.length - 400);
  return f;
}
export function setFigEra(ch) {
  ch = ERA_Y[ch] ? ch : 1; if (ch === ERA) return; ERA = ch;
  for (let i = REG.length - 1; i >= 0; i--) { const f = WR ? REG[i].deref() : REG[i]; if (!f) { REG.splice(i, 1); continue; } eraOf(f, ch); }
}

// ---------- eigen hoofd op een geanimeerde figuur ----------
// Het Head-bot krimpt tot bijna niets (het Quaternius-hoofd verdwijnt mee); een houder aan dat bot heft de krimp op,
// zodat hoeden en het nieuwe hoofd gewoon meedraaien. Ver weg (LOD) komt het oude hoofd terug: setNear(f, false).
const TINY = 1e-4;
const HMAT = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const HG = new Map(), HN = new Map();   // geometrie per gezicht + hoeveel figuren hem dragen; ongebruikte vallen weg boven de 90
const hkey = face => face.id + "@" + face.ch + ":" + (face.style || "") + (face.gl || "") + (face.mo || "") + (face.beard || "");
function hUse(g, d) { HN.set(g, (HN.get(g) || 0) + d); if (d < 0 && HG.size > 90) for (const [k, x] of HG) { if (HG.size <= 70) break; if (!HN.get(x)) { HG.delete(k); HN.delete(x); x.dispose(); } } }
function mergeHead(face, ex) {   // rechtstreeks in één rij punten en kleuren (geen clones, geen normalen per onderdeel: 5× sneller)
  const g = headParts(face, ex), ms = []; g.updateMatrixWorld(true); let n = 0, o = 0;
  g.traverse(m => { if (m.isMesh) { ms.push(m); n += (m.geometry.index || m.geometry.attributes.position).count; } });
  const P = new Float32Array(n * 3), C = new Float32Array(n * 3);
  ms.forEach(m => { const ix = m.geometry.index && m.geometry.index.array, p = m.geometry.attributes.position.array, e = m.matrixWorld.elements, c = lin(m.material.color.getHex()), k = ix ? ix.length : p.length / 3;
    for (let i = 0; i < k; i++, o += 3) { const j = (ix ? ix[i] : i) * 3, x = p[j], y = p[j + 1], z = p[j + 2];
      P[o] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[o + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[o + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; C[o] = c.r; C[o + 1] = c.g; C[o + 2] = c.b; } });
  const N = new Float32Array(n * 3);   // één normaal per driehoek
  for (let i = 0; i < P.length; i += 9) { const ax = P[i + 3] - P[i], ay = P[i + 4] - P[i + 1], az = P[i + 5] - P[i + 2], bx = P[i + 6] - P[i], by = P[i + 7] - P[i + 1], bz = P[i + 8] - P[i + 2]; let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; for (let j = 0; j < 9; j += 3) { N[i + j] = x; N[i + j + 1] = y; N[i + j + 2] = z; } }
  const r = new THREE.BufferGeometry(); r.setAttribute("position", new THREE.BufferAttribute(P, 3)); r.setAttribute("normal", new THREE.BufferAttribute(N, 3)); r.setAttribute("color", new THREE.BufferAttribute(C, 3)); return r;
}
export function headGeo(face) {
  const key = hkey(face); if (HG.has(key)) return HG.get(key);
  const m = mergeHead(face); m.computeBoundingSphere(); HG.set(key, m); return m;
}
// R1 (regie.js): hetzelfde hoofd met uitdrukkingen als morph targets, alleen voor wie in een gesprek in beeld is
export const EXPR = ["jaw", "blink", "up", "frown", "smile", "sad"];
const LIVE = new Map();
export function liveHead(face) {
  const key = hkey(face); if (LIVE.has(key)) return LIVE.get(key);
  const m = mergeHead(face), base = m.attributes.position; m.morphAttributes.position = EXPR.map(k => {
    const v = mergeHead(face, { [k]: 1 }), p = v.attributes.position, a = new Float32Array(base.count * 3);
    if (p.count === base.count) for (let i = 0; i < a.length; i++) a[i] = p.array[i] - base.array[i];
    v.dispose(); return new THREE.BufferAttribute(a, 3); });
  m.morphTargetsRelative = true; m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.12, 0), 0.4);
  if (LIVE.size > 14) { const [k, g] = LIVE.entries().next().value; LIVE.delete(k); g.dispose(); }
  LIVE.set(key, m); return m;
}
export function holderOf(f) {
  const hd = f.getObjectByName("Head"); if (!hd) return null;
  if (hd.userData.holder) return hd.userData.holder;
  f.updateMatrixWorld(true); hd.matrixWorld.decompose(_p, _q, _s);
  const h = new THREE.Group(); h.name = "G4Holder"; h.quaternion.copy(_q).invert(); h.scale.setScalar(1 / _s.x); hd.add(h); h.updateMatrixWorld(true);
  [...hd.children].forEach(c => { if (c !== h && c.isMesh) h.attach(c); });   // hoeden en mutsen (wardrobe.js) verhuizen mee
  h.userData.base = h.scale.x; hd.userData.holder = h; h.userData.bone = hd; f.userData.hd = hd;
  return h;
}
// face: opgeloste stijl (faceFor/residentFace/anonFace) of null (= het oude hoofd terug)
export function setHead(f, face) {
  const h = f && holderOf(f); if (!h) return;
  const key = face ? face.id + "@" + face.ch + (face.style || "") : "";
  if (h.userData.key === key) return; h.userData.key = key;
  if (h.userData.mesh) { const g = h.userData.mesh.geometry; h.remove(h.userData.mesh); h.userData.mesh = null; hUse(g, -1); }
  h.userData.face = face || null; const nr = h.userData.near === true; h.userData.near = null; setNear(f, nr);
}
// het hoofd zelf komt pas als iemand dichtbij is (een nieuwe Akte bouwt dus niet in één klap alle hoofden van de wijk)
function putHead(h) {
  const face = h.userData.face; if (face && !h.userData.mesh) { const geo = headGeo(face); hUse(geo, 1); const m = new THREE.Mesh(geo, HMAT); m.castShadow = true; m.userData.noCol = true; m.position.y = -0.02; m.scale.setScalar(1.75 / 1.68 * (face.small ? 1.1 : 1)); h.add(m); h.userData.mesh = m; }
}
export const headDue = f => { const h = f && f.userData.hd && f.userData.hd.userData.holder; return !!(h && h.userData.face && !h.userData.mesh); };   // moet nog gebouwd worden
export function setNear(f, near) {
  const hd = f && (f.userData.hd || f.getObjectByName("Head")), h = hd && hd.userData.holder; if (!h) return;
  if (near) putHead(h); const on = near && !!h.userData.mesh; if (h.userData.near === near && h.userData.on === on) return; h.userData.near = near; h.userData.on = on;
  hd.scale.setScalar(on ? TINY : 1); h.scale.setScalar(h.userData.base / (on ? TINY : 1)); if (h.userData.mesh) h.userData.mesh.visible = on;
}
export const headOf = f => { const hd = f && f.getObjectByName("Head"); return hd && hd.userData.holder && hd.userData.holder.userData.face ? hd.userData.holder.userData.key : ""; };

// ---------- gezichten voor bewoners en voorbijgangers ----------
const SKIN = [0xd9ac8c, 0xc89878, 0xe2bc9e, 0xb98a6a, 0xd8b48a, 0xdcb092];
const HAIR = [0xc8a868, 0x8a7046, 0x8a7046, 0x5a4030, 0x5a4030, 0x3a2a20, 0x3a2a20, 0x1e1a18, 0x8a4a28];
// haardracht per tijdvak, man/vrouw, jong (< 30) / midden / oud (> 52)
const STY = {
  m: { 1: [["crop", "side", "neat", "back"], ["side", "back", "comb", "recede", "crop"], ["comb", "recede", "bald", "back"]],
    2: [["long", "messy", "side", "long"], ["side", "recede", "back", "long"], ["comb", "recede", "bald"]],
    3: [["mullet", "crop", "messy", "side"], ["side", "recede", "mullet", "crop"], ["recede", "bald", "comb"]],
    4: [["mullet", "crop", "side", "neat"], ["side", "recede", "crop"], ["recede", "bald", "comb"]] },
  f: { 1: [["pony", "perm", "short", "bun"], ["perm", "short", "bun"], ["bun", "perm"]],
    2: [["long", "bob", "pony"], ["bob", "short", "perm"], ["perm", "bun", "short"]],
    3: [["perm", "long", "short"], ["perm", "short", "bob"], ["perm", "short", "bun"]],
    4: [["bob", "long", "perm"], ["short", "perm", "bob"], ["perm", "short"]] },
};
const MO = { 1: 0.06, 2: 0.25, 3: 0.3, 4: 0.18 }, GL = { 1: ["horn", "round"], 2: ["horn", "wire"], 3: ["wire", "horn"], 4: ["wire", "wire"] };
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let s = hash(seed) || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) ^ Math.imul(s ^ (s >>> 13), 3266489917)) >>> 0) / 4294967296; }
// seed: vaste sleutel (bewoner-id of voorbijganger), sex m/f, age in dit tijdvak, ch 1–4, o = { kid, hat }
export function anonFace(seed, sex, age, ch, o = {}) {
  ch = ERA_Y[ch] ? ch : 1; const r = rng(String(seed)), pick = a => a[Math.floor(r() * a.length)], fem = sex === "f";
  const skin = pick(SKIN), hair = pick(HAIR), band = age < 30 ? 0 : age > 52 ? 2 : 1;
  const f = { id: "z:" + seed, ch, age: Math.max(5, Math.round(age)), skin, hair, fem: fem ? 1 : 0, w: (fem ? 0.9 : 0.96) + r() * 0.14, jaw: (fem ? 0.84 : 0.95) + r() * 0.2,
    chin: 0.92 + r() * 0.2, nose: (fem ? 0.8 : 0.92) + r() * 0.35, brow: (r() - 0.5) * 0.24, browT: fem ? 0.7 : 0.9 + r() * 0.5, gray: 38 + Math.floor(r() * 14), ears: 0.95 + r() * 0.25 };
  if (o.kid) { Object.assign(f, { kid: 1, small: 1, nose: 0.72 + r() * 0.12, jaw: 0.84, w: 0.95, style: fem ? pick(["pony", "bob", "long"]) : pick(["bowl", "crop", "side"]), gray: 99 }); return f; }
  if (o.punk) return Object.assign(f, { age: 19, style: "iro", hair: pick([0xb8342a, 0x3a7a4a, 0x1c1a1a, 0xc8a83a]), skin: pick(SKIN), gray: 99 });
  f.style = pick(STY[fem ? "f" : "m"][ch][band]);
  if (o.hat) f.style = fem ? "short" : "crop";
  if (!fem && r() < MO[ch] * (band === 0 && ch === 1 ? 0.3 : 1)) f.mo = pick(ch === 2 || ch === 3 ? ["brush", "walrus", "brush"] : ["brush", "pencil"]);
  if (!fem && !f.mo && (ch === 2 || ch === 3) && band < 2 && r() < 0.12) f.beard = pick(["vol", "stubble"]);
  if (!fem && r() < 0.15) f.beard = f.beard || "stubble";
  if (r() < (age > 45 ? 0.4 : 0.12)) f.gl = pick(GL[ch]);
  return f;
}
// bewoners die ook een castlid zijn, houden hun eigen hoofd uit faces.js
const KNOWN = new Set(["herta", "brandt", "riedel", "grab", "mundt", "krautz", "ziegler", "liebig", "gans", "mehnert"]);
export function residentFace(p, ch, o = {}) {
  if (!p) return null; const id = faceId(`${p.fn || ""} ${p.ln || ""}`.trim());
  if (id && KNOWN.has(id)) { const f = faceFor(id, ch); if (f) { if (o.hat) f.style = f.fem ? "short" : "crop"; return f; } }
  return anonFace(p.id, p.sex, p.age || 40, ch, o);
}

// ---------- 22 dec: iedereen een eigen hoofd en gewone kleren ----------
// Eén regel voor kamers (interiors.js), portretten (talk.js) en gesprekken (regie.js): zelfde naam = zelfde gezicht.
const FEMF = { fig_burgeres: 1, fig_vrouw: 1 };
export const castFace = (c, id, fig, ch) => c.face || anonFace("t:" + (c.n || id) + (c.age || ""), FEMF[fig] ? "f" : "m", c.age || (c.kid ? 11 : /Frau|Herr/.test(c.n || "") ? 52 : 36), ch, { kid: c.kid, punk: fig === "fig_punk", hat: fig === "fig_vopo" || fig === "fig_post" });
// kleren bij een gezicht: de cast heeft eigen kleren per Akte, ieder ander een vaste set bij zijn gezicht
export const dressFor = (face, fig, ch) => CAST[face && face.id] && CAST[face.id][fig] ? castPaint(face.id, fig, ch) : civvies(fig, face ? face.id : fig);
// kleren voor wie geen rol heeft: gedekte kleuren van toen, meestal lange mouwen (k = vaste sleutel, short = mag korte mouwen)
const CIV = {
  fig_burger: [["top", [0x5a493b, 0x4a5866, 0x6c6858, 0x8a8270, 0x47504a, 0x5c3a34, 0x74583c]], ["legs", [0x2e3540, 0x4a4438, 0x3a3a3e, 0x565044]]],
  fig_burgeres: [["top", [0x7a5a49, 0x8c4a44, 0xb0a084, 0x4a5a78, 0x66745a, 0x8c6476]], ["legs", [0x5a495a, 0x3a3c48, 0x54463a]]],
  fig_vrouw: [["all", [0x5f5a53, 0x484a5a, 0x64483f, 0x48564e, 0x6c5c48]], ["blouse", [0x8a7a6a, 0xc8bca4, 0xa8a8b0]]],
  fig_arbeider: [["vest", [0x35475f, 0x4a4a42, 0x5a4632]], ["shirt", [0x3b4049, 0x7a7466, 0x5a3e38]], ["legs", [0x3b2a1c, 0x34383e]]],
};
export function civvies(fig, k, short) {
  const C = CIV[fig]; if (!C) return null; const h = hash(fig + k);
  const r = C.map(([p, a], i) => [p, a[(h >>> (i * 7)) % a.length]]); return short && (h >>> 21) % 4 === 0 ? r : withSleeves(fig, r);
}
