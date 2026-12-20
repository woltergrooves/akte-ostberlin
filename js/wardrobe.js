// ===================== Kleding en spullen voor voetgangers (fase 5c) =====================
// Hoeden, hoofddoeken, knotjes, tassen en netjes aan de botten van de Quaternius-figuren.
// Alles in meters in de assen van de figuur (Y omhoog, Z naar voren); één mesh per accessoire (vertexkleuren).
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const MAT = new THREE.MeshLambertMaterial({ vertexColors: true });
const cache = new Map();
function colored(geo, hex) {
  const g = geo.index ? geo.toNonIndexed() : geo; g.deleteAttribute("uv");
  const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g;
}
const cyl = (rt, rb, h, seg, y = 0, z = 0) => new THREE.CylinderGeometry(rt, rb, h, seg).translate(0, y, z);

// Hoofd: oorsprong van het bot ligt bij de kaaklijn; kruin ±0,26 m hoger.
const TOP = 0.255, HR = 0.115;
const KINDS = {
  cap: c => [[cyl(HR + 0.006, HR + 0.012, 0.06, 12, TOP - 0.035).scale(1, 1, 1.08), c], [new THREE.BoxGeometry(0.17, 0.014, 0.08).translate(0, TOP - 0.06, HR + 0.03).rotateX(0.12), c]],
  hat: c => [[cyl(0.092, 0.105, 0.1, 12, TOP + 0.0), c], [cyl(0.105, 0.106, 0.022, 12, TOP - 0.03), 0x1e1a16], [cyl(0.175, 0.175, 0.012, 14, TOP - 0.045), c]],
  fur: c => [[cyl(HR + 0.025, HR + 0.02, 0.12, 10, TOP - 0.02), c], [cyl(HR + 0.03, HR + 0.03, 0.04, 10, TOP - 0.065), c]],
  scarf: c => [[new THREE.SphereGeometry(HR + 0.016, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.72).scale(1.02, 1.15, 1.12).translate(0, TOP - 0.125, -0.01), c], [new THREE.IcosahedronGeometry(0.03, 0).translate(0, 0.0, 0.06), c]],
  bun: c => [[new THREE.SphereGeometry(0.055, 8, 6).translate(0, TOP - 0.02, -0.085), c]],
  // in de hand: oorsprong bij de pols, hangt naar beneden (−Y)
  case: c => [[new THREE.BoxGeometry(0.075, 0.24, 0.32).translate(0, -0.2, 0), c], [new THREE.BoxGeometry(0.02, 0.05, 0.1).translate(0, -0.06, 0), 0x2a1f16], [new THREE.BoxGeometry(0.08, 0.02, 0.02).translate(0, -0.12, 0.08), 0xb8a060]],
  net: c => [[new THREE.IcosahedronGeometry(0.11, 1).scale(0.8, 1.1, 0.8).translate(0, -0.24, 0), c], [cyl(0.006, 0.006, 0.12, 4, -0.09), 0x3a3a3a]],
  bag: c => [[new THREE.BoxGeometry(0.06, 0.26, 0.24).translate(0, -0.24, 0), c], [new THREE.BoxGeometry(0.01, 0.1, 0.12).translate(0, -0.08, 0), c]],
  // F5.2: wat je afgeeft. Pakje in krantenpapier (schoenendoos), pak koffie, weckpot met stofdoek, de krant om te lezen
  parcel: c => [[new THREE.BoxGeometry(0.13, 0.12, 0.3).translate(0, -0.1, 0.03), c], [new THREE.BoxGeometry(0.132, 0.008, 0.302).translate(0, -0.07, 0.03), 0x3a3428], [new THREE.BoxGeometry(0.132, 0.122, 0.008).translate(0, -0.1, 0.06), 0x3a3428]],
  packet: c => [[new THREE.BoxGeometry(0.07, 0.15, 0.1).translate(0, -0.09, 0.02), c], [new THREE.BoxGeometry(0.072, 0.04, 0.102).translate(0, -0.06, 0.02), 0xc8a040]],
  jar: c => [[cyl(0.055, 0.055, 0.13, 10, -0.1, 0.02), c], [cyl(0.045, 0.045, 0.09, 8, -0.11, 0.02), 0xe0c040], [cyl(0.058, 0.058, 0.02, 10, -0.03, 0.02), 0x8a8a84]],
  paper: c => [[new THREE.BoxGeometry(0.42, 0.3, 0.008).translate(0.18, 0.02, 0.12), c], [new THREE.BoxGeometry(0.4, 0.05, 0.009).translate(0.18, 0.13, 0.12), 0x2a2a2a]],
};
Object.assign(KINDS, {   // W1b: bezem, kolenemmer, verhuisdoos
  broom: c => [[cyl(0.016, 0.016, 1.15, 6, -0.15, 0.06), c], [new THREE.BoxGeometry(0.3, 0.1, 0.07).translate(0, -0.74, 0.06), 0xb89a58]],
  bucket: c => [[cyl(0.12, 0.09, 0.2, 10, -0.3, 0), c], [cyl(0.105, 0.105, 0.03, 10, -0.2, 0), 0x1c1b1a], [new THREE.BoxGeometry(0.2, 0.012, 0.012).translate(0, -0.07, 0), 0x2a2a2a]],
  crate: c => [[new THREE.BoxGeometry(0.34, 0.26, 0.3).translate(0, -0.16, 0.06), c], [new THREE.BoxGeometry(0.345, 0.02, 0.06).translate(0, -0.03, 0.06), 0x9a8a68]],
});
export const HELD = { parcel: 0xd8d0b8, packet: 0x7a2e22, jar: 0xc8d8d0, paper: 0xe4e0d2 };
function piece(kind, col) {
  const key = kind + col; if (cache.has(key)) return cache.get(key);
  const geo = mergeGeometries(KINDS[kind](col).map(([g, c]) => colored(g, c))); geo.computeVertexNormals();
  cache.set(key, geo); return geo;
}

const _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
// hang een stuk aan bot `bone` van figuur f (f nog zonder ouder en schaal)
function hang(f, boneName, kind, col) {
  const b0 = f.getObjectByName(boneName), b = (b0 && b0.userData.holder) || b0; if (!b) return null;   // G4: eigen hoofd → aan de houder
  f.updateMatrixWorld(true); b.matrixWorld.decompose(_p, _q, _s);
  const m = new THREE.Mesh(piece(kind, col), MAT); m.castShadow = true; m.userData.noCol = true;
  m.scale.setScalar(1 / _s.x); m.quaternion.copy(_q).invert();
  b.add(m); return m;
}

const PAL = {
  cap: [0x4a4238, 0x3a3e44, 0x5a5046, 0x2e3430],
  hat: [0x2e2a26, 0x4a3e30, 0x3a3c3e],
  fur: [0x4a3a2a, 0x2a2620, 0x6a5a48],
  scarf: [0x8a3a30, 0x3a4a6a, 0xb8a888, 0x5a6a4a, 0x7a5a7a],
  bun: [0x8a8a86, 0x5a4232, 0x2e2622, 0xa89a7a],
  case: [0x4a3020, 0x2a2420, 0x5a4a38],
  net: [0xd8a040, 0x7a8a3a, 0xc8c0a0],
  bag: [0x3a5a8a, 0xb84a3a, 0xc8c0a8, 0x5a6a4a],
};
// rnd: functie 0..1. Geeft { summer: [...], winter: [...] } terug (meshes die per seizoen wisselen).
export function dress(f, name, rnd) {
  const out = { summer: [], winter: [] };
  const pal = k => PAL[k][Math.floor(rnd() * PAL[k].length)];
  const head = (k, season) => { const m = hang(f, "Head", k, pal(k)); if (m && season) { out[season].push(m); } return m; };
  const hand = k => hang(f, rnd() < 0.5 ? "HandR" : "HandL", k, pal(k));
  const r = rnd();
  if (name === "fig_burger" || name === "fig_arbeider") {
    const capP = name === "fig_arbeider" ? 0.65 : 0.35, hatP = name === "fig_arbeider" ? 0.05 : 0.2;
    if (r < capP) { head("cap", "summer"); head("fur", "winter"); }
    else if (r < capP + hatP) head("hat");
    else if (rnd() < 0.4) head("fur", "winter");
    if (name === "fig_burger" && rnd() < 0.35) hand("case");
    else if (rnd() < 0.15) hand("net");
  } else if (name === "fig_vrouw") {
    if (r < 0.45) head("scarf"); else if (r < 0.65) { head("hat", "summer"); head("fur", "winter"); } else head("bun");
    if (rnd() < 0.55) hand(rnd() < 0.5 ? "net" : "bag");
  } else if (name === "fig_burgeres") {
    if (r < 0.3) head("bun"); else if (r < 0.5) head("scarf"); else if (r < 0.65) head("fur", "winter");
    if (rnd() < 0.45) hand(rnd() < 0.6 ? "bag" : "net");
  } else if (name === "fig_dominee") {
    if (r < 0.3) head("hat");
  }
  out.winter.forEach(m => m.visible = false);
  return out;
}

// F5: één stuk aan een bot hangen (bv. de hoed van de speler bij het schaduwen). f: groep met identiteitstransform.
export function wear(f, boneName, kind, col) { return hang(f, boneName, kind, col); }
