// ===================== Q6a · EIGEN HOOFDEN VOOR DE CAST (ouder per Akte) =====================
// De Quaternius-figuren hebben allemaal hetzelfde hoofd. Voor de cast bouwen we een eigen PS2-low-poly hoofd
// (schedel, kaak, neus, oren, ogen, wenkbrauwen, mond, haar, snor/baard, bril, rimpels) dat het hoofd van de figuur
// vervangt (Head-bot klein, nieuw hoofd op die plek). Leeftijd volgt uit het geboortejaar en de Akte:
// haar wordt grijs en dunner, bril, rimpels, zwaardere kaak. Gebruikt in de gespreksportretten (talk.js)
// en in de 3D-scènes van een gesprek (interiors `op`-figuren via `withFaces`).
import * as THREE from "three";

// jaar per Akte (Akte III: midden van de jaren tachtig)
export const ERA_Y = { 1: 1962, 2: 1976, 3: 1986, 4: 1992 };
const SK = { a: 0xd9ac8c, b: 0xc89878, c: 0xe2bc9e, d: 0xb98a6a, e: 0xd8b48a };   // huidtinten
const H = { blond: 0xc8a868, dblond: 0x8a7046, brown: 0x5a4030, dbrown: 0x3a2a20, black: 0x1e1a18, red: 0x8a4a28, auburn: 0x6a3a22 };

// stijl per figuur. born = geboortejaar; gray = leeftijd waarop het grijs begint; e = per Akte (stijl, bril, baard...)
// velden: skin, hair, w (breedte), jaw, chin, nose (lengte), brow (hoek), browT (dikte), style, gl (bril: horn|wire|round),
//         mo (snor), beard (vol|stubble), ears, fem (zachtere vormen)
export const FACES = {
  you: { born: 1934, skin: SK.a, hair: H.dblond, w: 1, jaw: 1.02, nose: 1, brow: 0, style: "side", gray: 40, e: { 3: { style: "recede" }, 4: { style: "recede", gl: "wire" } } },
  kessler: { born: 1919, skin: SK.b, hair: H.dbrown, w: 1.1, jaw: 1.2, nose: 1.2, brow: -0.1, browT: 1.5, style: "back", gray: 36, e: { 2: { style: "recede", gl: "horn" }, 3: { style: "bald", gl: "horn" }, 4: { style: "bald", gl: "horn" } } },
  thomas: { born: 1937, skin: SK.c, hair: H.dbrown, w: 0.94, jaw: 0.92, chin: 1.1, nose: 1.05, brow: 0.12, style: "messy", gray: 44, e: { 2: { beard: "stubble", style: "long" }, 3: { style: "messy", beard: "vol" }, 4: { style: "recede", beard: "vol", gl: "round" } } },
  katrin: { born: 1941, skin: SK.c, hair: H.brown, fem: 1, w: 0.9, jaw: 0.86, nose: 0.85, brow: 0.06, browT: 0.7, style: "pony", gray: 46, e: { 2: { style: "bob" }, 3: { style: "short" }, 4: { style: "short", gl: "wire" } } },
  fuchs: { born: 1959, skin: SK.e, hair: H.dblond, w: 0.9, jaw: 0.95, chin: 1.15, nose: 1.1, brow: -0.05, browT: 0.8, style: "neat", gray: 50, e: { 3: { gl: "wire" }, 4: { gl: "wire" } } },
  pohl: { born: 1916, skin: SK.b, hair: H.brown, w: 1.04, jaw: 1.05, nose: 1.35, brow: 0.08, style: "bald", mo: "brush", gray: 40, ears: 1.25, e: { 2: { gl: "round" }, 3: { gl: "round" }, 4: { gl: "round" } } },
  gerd: { born: 1938, skin: SK.d, hair: H.brown, w: 1.12, jaw: 1.18, nose: 1.1, brow: -0.04, browT: 1.3, style: "crop", gray: 42, beard: "stubble", e: { 2: { mo: "walrus" }, 3: { mo: "walrus" }, 4: { mo: "walrus" } } },
  jens: { born: 1975, kid: 1, skin: SK.c, hair: H.blond, w: 0.95, jaw: 0.85, nose: 0.8, brow: 0.05, browT: 0.7, style: "bowl", e: { 4: { style: "mullet" } } },
  monika: { born: 1954, skin: SK.c, hair: H.auburn, fem: 1, w: 0.9, jaw: 0.85, nose: 0.85, style: "long", gray: 48, e: { 3: { style: "perm" }, 4: { style: "perm" } } },
  peter: { born: 1961, skin: SK.a, hair: H.dblond, w: 0.95, jaw: 0.9, nose: 1, style: "long", gray: 48, e: { 3: { style: "mullet", mo: "brush" }, 4: { style: "side" } } },
  sabine: { born: 1963, skin: SK.e, hair: H.blond, fem: 1, w: 0.88, jaw: 0.85, nose: 0.82, style: "pony", e: { 3: { style: "perm" }, 4: { style: "bob" } } },
  // het Apparat
  luedke: { born: 1924, skin: 0xd89a80, hair: H.brown, w: 1.12, jaw: 1.2, nose: 1.15, brow: 0.05, style: "recede", gray: 38 },
  doerre: { born: 1921, skin: SK.a, hair: H.dbrown, w: 0.98, jaw: 1, nose: 1.1, brow: -0.12, style: "comb", gl: "horn", gray: 40 },
  matthes: { born: 1952, skin: SK.a, hair: H.brown, w: 1, jaw: 1, nose: 1, brow: 0, style: "side", mo: "brush", gray: 45 },
  kleist: { born: 1960, skin: SK.c, hair: H.blond, w: 0.94, jaw: 0.92, nose: 0.95, brow: 0.1, style: "crop" },
  wenzel: { born: 1931, skin: SK.a, hair: H.black, w: 1.02, jaw: 1.05, nose: 1.05, brow: -0.15, style: "back", mo: "pencil", gray: 44 },
  brauer: { born: 1930, skin: SK.e, hair: H.dblond, w: 0.96, jaw: 1.05, nose: 1.05, brow: -0.1, style: "crop", gray: 45 },
  zander: { born: 1950, skin: SK.a, hair: H.brown, w: 0.96, jaw: 1, nose: 1, style: "neat" },
  // de wijk
  herta: { born: 1902, skin: SK.b, hair: H.brown, fem: 1, w: 0.98, jaw: 1, nose: 1.1, style: "bun", gray: 38 },
  riedel: { born: 1898, skin: SK.a, hair: H.brown, fem: 1, w: 0.95, jaw: 0.95, nose: 1.05, style: "bun", gray: 38, gl: "round" },
  grab: { born: 1904, skin: SK.a, hair: H.brown, fem: 1, w: 1.02, jaw: 1, nose: 1, style: "perm", gray: 38, gl: "wire" },
  mundt: { born: 1903, skin: SK.b, hair: H.brown, w: 1.05, jaw: 1.1, nose: 1.2, style: "bald", gray: 38, mo: "walrus", ears: 1.2 },
  krautz: { born: 1925, skin: SK.a, hair: H.dbrown, fem: 1, w: 1, jaw: 1, nose: 1, style: "perm", gray: 45 },
  ziegler: { born: 1905, skin: SK.a, hair: H.brown, fem: 1, w: 0.95, nose: 1, style: "bun", gray: 38 },
  liebig: { born: 1930, skin: SK.a, hair: H.dbrown, fem: 1, w: 0.95, nose: 1, style: "short", gray: 45, gl: "horn" },
  mehnert: { born: 1940, skin: SK.c, hair: H.brown, fem: 1, w: 0.95, nose: 1, style: "bun", gray: 45, gl: "wire" },
  gisela: { born: 1923, skin: SK.c, hair: H.dbrown, fem: 1, w: 0.95, jaw: 0.95, nose: 1.05, style: "short", gray: 42 },
  brandt: { born: 1931, skin: SK.d, hair: H.dbrown, w: 1.05, jaw: 1.1, nose: 1.1, style: "crop", gray: 44, beard: "stubble" },
  hoa: { born: 1963, skin: 0xd6b088, hair: H.black, fem: 1, w: 0.9, jaw: 0.85, nose: 0.75, style: "long" },
  // vaste IM's
  wendland: { born: 1912, skin: SK.a, hair: H.red, fem: 1, w: 0.98, nose: 1, style: "perm", gray: 50 },
  hanke: { born: 1946, skin: SK.a, hair: H.dbrown, w: 1, jaw: 1.05, nose: 1, style: "long", mo: "brush" },
  heider: { born: 1951, skin: SK.c, hair: H.brown, w: 0.92, jaw: 0.92, nose: 1.1, style: "long", beard: "vol", gl: "round" },
  gans: { born: 1915, skin: SK.a, hair: H.brown, fem: 1, w: 1.02, nose: 1, style: "bun", gray: 40 },
  lenk: { born: 1940, skin: SK.c, hair: H.blond, fem: 1, w: 0.94, nose: 0.9, style: "perm" },
};

// namen in de scripts → figuur (volgorde telt: „Ralf Heider · IMB „Lenz““ vóór alles met Lenz)
const NAMES = [
  [/^you$/i, "you"], [/Heider/, "heider"], [/Hanke/, "hanke"], [/Wendland/, "wendland"], [/Brandes/, "gisela"], [/Gisela Lenk/, "lenk"],
  [/Kessler/, "kessler"], [/Thomas/, "thomas"], [/Katrin/, "katrin"], [/Fuchs/, "fuchs"], [/Pohl/, "pohl"], [/Gerd/, "gerd"], [/Jens/, "jens"],
  [/Monika/, "monika"], [/^Peter\b/, "peter"], [/^Sabine\b/, "sabine"],
  [/Lüdke/, "luedke"], [/Dörre/, "doerre"], [/Matthes/, "matthes"], [/Kleist/, "kleist"], [/Wenzel/, "wenzel"], [/Brauer/, "brauer"], [/Zander/, "zander"],
  [/Herta/, "herta"], [/Riedel/, "riedel"], [/Grabowski/, "grab"], [/Mundt/, "mundt"], [/Krautz/, "krautz"], [/Ziegler/, "ziegler"], [/Liebig/, "liebig"],
  [/Mehnert/, "mehnert"], [/Brandt/, "brandt"], [/Hoa\b/, "hoa"], [/Frau Gans/, "gans"],
];
export function faceId(name) { if (!name) return null; for (const [re, id] of NAMES) if (re.test(name)) return id; return null; }

// opgeloste stijl voor een figuur in een Akte: { id, ch, age, ...velden }; null = geen eigen hoofd
export function faceFor(id, ch) {
  const F = FACES[id]; if (!F) return null;
  ch = ERA_Y[ch] ? ch : 1;
  const age = ERA_Y[ch] - F.born; if (age < 3) return null;
  const f = { ...F, ...((F.e || {})[ch] || {}), id, ch, age }; delete f.e;
  if (f.kid && age < 15) f.small = 1;
  return f;
}
export const faceKey = f => f ? f.id + "@" + f.ch : "";

// ---------- bouwen ----------
const MC = new Map();
const lam = c => { if (!MC.has(c)) MC.set(c, new THREE.MeshLambertMaterial({ color: c, flatShading: true })); return MC.get(c); };
const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, t))).getHex();
const darker = (c, k) => new THREE.Color(c).multiplyScalar(k).getHex();
function mesh(geo, c, x, y, z, sx = 1, sy = 1, sz = 1) { const m = new THREE.Mesh(geo, lam(c)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); return m; }
const SPH = (ws = 7, hs = 6, p0 = 0, pl = Math.PI * 2, t0 = 0, tl = Math.PI) => new THREE.SphereGeometry(1, ws, hs, p0, pl, t0, tl);
const BOX = new THREE.BoxGeometry(1, 1, 1);

// het hoofd in lokale maten (m), oorsprong bij het Head-bot (nekbasis), gezicht naar +z
export function buildHead(f) {
  const g = new THREE.Group(); g.name = "Q6Head";
  const age = f.age, w = f.w || 1, fem = !!f.fem;
  const skin = age > 55 ? mix(f.skin, 0xc8a894, (age - 55) / 40) : f.skin;
  // haar: grijs vanaf `gray`, wit ±28 jaar later
  const g0 = f.gray || 99, hair = age < g0 ? f.hair : age < g0 + 14 ? mix(f.hair, 0x9a968e, (age - g0) / 14 * 0.7) : mix(0x9a968e, 0xe2ded6, (age - g0 - 14) / 16);
  const brow = mix(f.hair, hair, 0.6), dark = 0x1a1410, lip = darker(skin, fem ? 0.72 : 0.78);
  const old = Math.max(0, Math.min(1, (age - 45) / 30));
  const Y = 0.122, sx = 0.094 * w, sy = 0.118, sz = 0.104;
  // nek, schedel, kaak (zwaarder met de jaren)
  g.add(mesh(new THREE.CylinderGeometry(1, 1.1, 1, 6), skin, 0, 0.0, 0.0, 0.056 * w * (fem ? 0.85 : 1), 0.12, 0.058));
  g.add(mesh(SPH(8, 7), skin, 0, Y, 0.008, sx, sy, sz));
  const jw = (f.jaw || 1) * (1 + old * 0.12);
  g.add(mesh(SPH(7, 5), mix(skin, 0xfff0e0, 0.14), 0, Y - 0.055, 0.02, 0.074 * jw * w, 0.058 * (f.chin || 1), 0.08));
  // oren
  const er = f.ears || 1;
  [-1, 1].forEach(s => g.add(mesh(BOX, darker(skin, 0.92), s * (sx + 0.004), Y - 0.004, -0.004, 0.014, 0.034 * er, 0.024 * er)));
  // neus (langer met de jaren), ogen, wenkbrauwen, mond
  const nl = 0.04 * (f.nose || 1) * (1 + old * 0.1), nose = mesh(new THREE.ConeGeometry(0.017 * (f.nose || 1), nl, 4), darker(skin, 0.96), 0, Y - 0.012, sz + 0.002, 1, 1, 1);
  nose.rotation.x = Math.PI / 2 + 0.35; nose.position.z += nl * 0.3; g.add(nose);
  [-1, 1].forEach(s => {
    g.add(mesh(BOX, 0xece6d8, s * 0.034, Y + 0.014, sz - 0.004, 0.024, 0.011, 0.006));
    g.add(mesh(BOX, dark, s * 0.034, Y + 0.014, sz - 0.0005, 0.011, 0.011, 0.004));
    const b = mesh(BOX, brow, s * 0.035, Y + 0.035, sz - 0.004, 0.034, 0.007 * (f.browT || 1), 0.01); b.rotation.z = s * (f.brow || 0) - s * old * 0.08; g.add(b);
    if (old > 0.15) g.add(mesh(BOX, darker(skin, 0.8), s * 0.058, Y + 0.008, sz - 0.018, 0.012, 0.002, 0.004));   // kraaienpootjes
    if (old > 0.35) { const n = mesh(BOX, darker(skin, 0.78), s * 0.026, Y - 0.052, sz - 0.004, 0.002, 0.028, 0.004); n.rotation.z = s * 0.35; g.add(n); }
  });
  g.add(mesh(BOX, lip, 0, Y - 0.062, sz - 0.006, 0.036 * (fem ? 0.9 : 1), fem ? 0.009 : 0.006, 0.008));
  if (old > 0.25) [0, 1].forEach(i => g.add(mesh(BOX, darker(skin, 0.82), 0, Y + 0.06 + i * 0.012, sz - 0.022 - i * 0.006, 0.05, 0.002, 0.004)));   // voorhoofd
  // snor en baard
  if (f.mo) { const W = { brush: 0.042, walrus: 0.056, pencil: 0.036 }[f.mo] || 0.044, Hh = { brush: 0.012, walrus: 0.02, pencil: 0.005 }[f.mo] || 0.012;
    g.add(mesh(BOX, hair, 0, Y - 0.047 - (f.mo === "walrus" ? 0.004 : 0), sz + 0.002, W, Hh, 0.014)); }
  if (f.beard === "vol") { g.add(mesh(SPH(7, 5, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), hair, 0, Y - 0.05, 0.034, 0.082 * jw * w, 0.068 * (f.chin || 1), 0.084)); g.add(mesh(BOX, lip, 0, Y - 0.062, sz + 0.004, 0.03, 0.006, 0.008)); }
  if (f.beard === "stubble") g.add(mesh(SPH(7, 5, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), mix(skin, hair, 0.35), 0, Y - 0.052, 0.031, 0.0755 * jw * w, 0.06 * (f.chin || 1), 0.0795));
  // bril
  if (f.gl) {
    const fc = f.gl === "horn" ? 0x2a1c14 : f.gl === "round" ? 0x6a5a40 : 0xa8a49a, th = f.gl === "horn" ? 0.0045 : 0.0022, r = f.gl === "round" ? 0.019 : 0.021;
    [-1, 1].forEach(s => { const t = mesh(new THREE.TorusGeometry(r, th, 3, f.gl === "round" ? 8 : 4), fc, s * 0.035, Y + 0.013, sz + 0.012); if (f.gl !== "round") t.rotation.z = Math.PI / 4; t.scale.set(1, f.gl === "horn" ? 0.8 : 0.85, 1); g.add(t);
      const arm = mesh(BOX, fc, s * (sx - 0.002), Y + 0.016, sz * 0.45, 0.004, 0.004, sz * 0.9); g.add(arm); });
    g.add(mesh(BOX, fc, 0, Y + 0.018, sz + 0.012, 0.03, th * 1.2, 0.004));
  }
  // haar
  hairOn(g, f.style, hair, { Y, sx, sy, sz, fem, age });
  if (f.small) g.scale.setScalar(1.06);
  return g;
}

function hairOn(g, st, c, { Y, sx, sy, sz, fem }) {
  if (!st) return;
  const cap = (tl = 1.2, rx = -0.1, k = 1.07, dz = -0.006) => { const m = mesh(SPH(8, 5, 0, Math.PI * 2, 0, tl), c, 0, Y + 0.004, dz, sx * k, sy * k, sz * k); m.rotation.x = rx; g.add(m); return m; };
  // rand van haar achter en opzij (alles behalve het gezicht): phi rond +z weggelaten
  const ring = (t0, tl, k = 1.06, open = 1.0) => { const m = mesh(SPH(8, 4, Math.PI / 2 + open, Math.PI * 2 - open * 2, t0, tl), c, 0, Y, -0.004, sx * k, sy * k, sz * k); g.add(m); return m; };
  if (st === "crop") cap(1.15, -0.1, 1.045);
  else if (st === "neat") { cap(1.2, -0.08, 1.06); g.add(mesh(BOX, c, -0.03, Y + sy * 0.98, 0.04, 0.05, 0.012, 0.05)); }
  else if (st === "side") { cap(1.25, -0.1, 1.07); const l = mesh(BOX, c, 0.022, Y + sy * 1.0, 0.045, 0.07, 0.022, 0.05); l.rotation.z = -0.15; g.add(l); }
  else if (st === "back") { cap(1.2, -0.18, 1.06); ring(1.0, 0.65, 1.06, 1.3); }
  else if (st === "comb") { cap(1.0, -0.3, 1.05); ring(1.05, 0.5, 1.06, 1.4); g.add(mesh(BOX, c, 0, Y + sy * 1.01, 0.0, 0.11, 0.006, 0.09)); }
  else if (st === "recede") { cap(0.95, -0.5, 1.06); ring(1.05, 0.55, 1.06, 1.4); }
  else if (st === "bald") ring(1.12, 0.42, 1.055, 1.5);
  else if (st === "messy") { cap(1.25, -0.2, 1.09); [[-0.04, 0.06, 0.4], [0.03, 0.065, -0.3], [0.0, 0.02, 0.1], [0.06, 0.0, -0.6]].forEach(([x, z, r]) => { const m = mesh(BOX, c, x, Y + sy * 1.02, z, 0.04, 0.03, 0.05); m.rotation.set(0.3, r, r * 0.5); g.add(m); }); }
  else if (st === "long") { cap(1.3, -0.15, 1.08); ring(1.0, 1.35, 1.08, 0.95); }
  else if (st === "mullet") { cap(1.2, -0.2, 1.08); ring(1.2, 1.4, 1.07, 1.5); }
  else if (st === "bowl") { cap(1.5, 0.05, 1.08); }
  else if (st === "bob") { cap(1.3, -0.1, 1.09); ring(1.0, 1.0, 1.1, 0.85); }
  else if (st === "short") { cap(1.25, -0.15, 1.08); ring(1.0, 0.75, 1.08, 1.0); }
  else if (st === "pony") { cap(1.25, -0.15, 1.08); const p = mesh(SPH(6, 5), c, 0, Y + 0.02, -sz - 0.03, 0.03, 0.07, 0.03); p.rotation.x = 0.5; g.add(p); }
  else if (st === "bun") { cap(1.2, -0.3, 1.06); g.add(mesh(SPH(6, 5), c, 0, Y + sy * 0.75, -sz * 0.75, 0.045, 0.04, 0.04)); }
  else if (st === "perm") { cap(1.3, -0.15, 1.1); for (let i = 0; i < 9; i++) { const a = Math.PI / 2 + 0.9 + i * (Math.PI * 2 - 1.8) / 8; g.add(mesh(SPH(5, 4), c, Math.cos(a) * sx * 1.02, Y + 0.03 + (i % 2) * 0.03, Math.sin(a) * sz * 1.02, 0.03, 0.03, 0.03)); } }
  if (fem && st !== "bun" && st !== "perm" && st !== "pony") ring(1.0, 0.9, 1.08, 1.0);
}

// het hoofd van een (Quaternius-)figuur vervangen: Head-bot klein, ons hoofd erop (statische figuren: portret, op-kamer)
export function faceOn(fig, root, f) {
  if (!fig || !f) return;
  const hd = fig.getObjectByName("Head"); if (!hd) return;
  root.updateMatrixWorld(true);
  const p = new THREE.Vector3(); hd.getWorldPosition(p); root.worldToLocal(p);
  const s = fig.scale.x * 1.75 / 1.68;   // maat van de figuur t.o.v. 1,68 m
  [...hd.children].forEach(c => { if (c.isMesh) root.attach(c); });   // G4: pet of muts (uniform) blijft op zijn plek
  hd.scale.setScalar(0.0001);
  const head = buildHead(f); head.position.copy(p); head.position.y -= 0.02 * s; head.scale.multiplyScalar(s * (f.kid && f.age < 15 ? 1.1 : 1)); root.add(head);
}

// gesprek → 3D-scène: wijs aan elke op-figuur het eerste castlid met dezelfde figuur toe (in volgorde), alleen als die een eigen hoofd heeft
export function withFaces(sc, T, ctx, S) {
  if (!sc || !sc.op || !sc.op.figs || !T || !T.cast) return sc;
  const sub = t => String(t || "").replace(/\{(\w+)\}/g, (m, k) => ctx && ctx[k] != null ? ctx[k] : m);
  const pool = Object.values(T.cast).map(c => ({ fig: typeof c.fig === "function" ? c.fig(S) : c.fig, id: faceId(sub(c.n)) })).filter(c => c.id && FACES[c.id]);
  const figs = sc.op.figs.map(fg => { if (fg.face) return fg; const i = pool.findIndex(c => c.fig === fg.fig); if (i < 0) return fg; const id = pool[i].id; pool.splice(i, 1); const f = faceFor(id, S && S.ch); return f ? { ...fg, face: f } : fg; });
  return { ...sc, op: { ...sc.op, figs } };
}
