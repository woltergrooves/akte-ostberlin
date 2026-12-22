// ===================== Q6a · EIGEN HOOFDEN VOOR DE CAST (ouder per Akte) =====================
// De Quaternius-figuren hebben allemaal hetzelfde hoofd. Voor de cast bouwen we een eigen PS2-low-poly hoofd
// (schedel, kaak, neus, oren, ogen, wenkbrauwen, mond, haar, snor/baard, bril, rimpels) dat het hoofd van de figuur
// vervangt (Head-bot klein, nieuw hoofd op die plek). Leeftijd volgt uit het geboortejaar en de Akte:
// haar wordt grijs en dunner, bril, rimpels, zwaardere kaak. Gebruikt in de gespreksportretten (talk.js)
// en in de 3D-scènes van een gesprek (interiors `op`-figuren via `withFaces`).
import * as THREE from "three";

// jaar per Akte (Akte III: midden van de jaren tachtig)
export const ERA_Y = { 1: 1962, 2: 1976, 3: 1986, 4: 1992 };
const SK = { a: 0xd9ac8c, b: 0xcfa384, c: 0xe2bc9e, d: 0xc59c7e, e: 0xd8b48a };   // huidtinten
const H = { blond: 0xc8a868, dblond: 0x8a7046, brown: 0x5a4030, dbrown: 0x3a2a20, black: 0x1e1a18, red: 0x8a4a28, auburn: 0x6a3a22 };

// stijl per figuur. born = geboortejaar; gray = leeftijd waarop het grijs begint; e = per Akte (stijl, bril, baard...)
// velden: skin, hair, w (breedte), jaw, chin, nose (lengte), brow (hoek), browT (dikte), style, gl (bril: horn|wire|round),
//         mo (snor), beard (vol|stubble), ears, fem (zachtere vormen)
export const FACES = {
  you: { born: 1940, skin: SK.a, hair: H.dblond, w: 1, jaw: 1.02, nose: 1, brow: 0, style: "side", gray: 40, e: { 3: { style: "recede" }, 4: { style: "recede", gl: "wire" } } },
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

// ---------- bouwen (R1 · regie, 21 dec) ----------
// Het hoofd is een gebeeldhouwd rooster (rijen × kolommen) in plaats van een bol met blokjes: oogkassen, neusrug, jukbeenderen,
// lippen en een kaak die open kan. `x` = uitdrukking { jaw, blink, up, frown, smile, sad } (0–1): zelfde topologie, andere punten,
// zodat figs.js er morph targets van kan maken (regie.js speelt ze af). Zonder `x` staat het gezicht neutraal.
const MC = new Map();
const lam = c => { if (!MC.has(c)) MC.set(c, new THREE.MeshLambertMaterial({ color: c, flatShading: true })); return MC.get(c); };
const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, t))).getHex();
const darker = (c, k) => new THREE.Color(c).multiplyScalar(k).getHex();
function mesh(geo, c, x, y, z, sx = 1, sy = 1, sz = 1) { const m = new THREE.Mesh(geo, lam(c)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); return m; }
const SC = new Map(), SPH = (...a) => { const k = a.join(); if (!SC.has(k)) { const [ws = 7, hs = 6, p0 = 0, pl = Math.PI * 2, t0 = 0, tl = Math.PI] = a; SC.set(k, new THREE.SphereGeometry(1, ws, hs, p0, pl, t0, tl)); } return SC.get(k); };   // gedeeld: dezelfde bol wordt één keer gemaakt
const BOX = new THREE.BoxGeometry(1, 1, 1);
const X0 = { jaw: 0, blink: 0, up: 0, frown: 0, smile: 0, sad: 0 };
const gs = (x, m, s) => Math.exp(-((x - m) * (x - m)) / (2 * s * s));

// rijen van boven naar onder: hoogte y, voorkant z, halve breedte x, achterkant z (m, oorsprong nekbasis)
const ROWS = [
  [0.2372, 0.02, 0.02, 0.022], [0.23, 0.05, 0.05, 0.058], [0.212, 0.078, 0.076, 0.086], [0.188, 0.0945, 0.0885, 0.1], [0.168, 0.1005, 0.0925, 0.104],
  [0.152, 0.1022, 0.0935, 0.105], [0.143, 0.1022, 0.0935, 0.104], [0.135, 0.1018, 0.0932, 0.1025], [0.126, 0.101, 0.0925, 0.1], [0.112, 0.0992, 0.0905, 0.095],
  [0.098, 0.0968, 0.0875, 0.088], [0.0875, 0.0944, 0.0842, 0.081], [0.0765, 0.0914, 0.0798, 0.073], [0.069, 0.0892, 0.0765, 0.067], [0.069, 0.0892, 0.0765, 0.067],
  [0.0595, 0.0862, 0.0715, 0.06], [0.047, 0.0815, 0.0645, 0.052], [0.031, 0.0745, 0.054, 0.046], [0.0145, 0.063, 0.0425, 0.044], [0.006, 0.047, 0.035, 0.044],
];
const LIPU = 13, LIPL = 14, NR = ROWS.length;
const HALF = [0, 7, 14, 22, 31, 42, 56, 73, 92, 115, 140, 162].map(a => a * Math.PI / 180);
const COLS = [...HALF, Math.PI, ...HALF.slice(1).reverse().map(a => -a)], NC = COLS.length;
const pw = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);

// f: opgeloste stijl; geeft { P(r, c) → [x, y, z] }
function sculpt(f, x) {
  const w = f.w || 1, fem = !!f.fem, old = Math.max(0, Math.min(1, (f.age - 45) / 30)), kid = f.age < 15 ? 1 : 0;
  const jw = (f.jaw || 1) * (1 + old * 0.07), chin = f.chin || 1, ns = (f.nose || 1) * (1 + old * 0.1) * (fem ? 0.9 : 1) * (kid ? 0.8 : 1);
  const jawA = x.jaw * 0.2, HY = 0.085, HZ = 0.0;   // kaakscharnier
  return (r, c) => {
    let [y, zf, xs, zb] = ROWS[r]; const a = COLS[c], ca = Math.cos(a), sa = Math.sin(a);
    const low = Math.max(0, Math.min(1, (0.105 - y) / 0.05)); xs *= 1 + (jw - 1) * low; if (fem) xs *= 1 - 0.05 * low;
    if (r >= 16) { y -= (chin - 1) * 0.03 * (r - 15) / 2; zf += (chin - 1) * 0.02; }
    if (kid) { zf *= 1 - 0.05 * low; xs *= 1 + 0.05 * gs(y, 0.09, 0.02); }
    const n = 0.86; let px = xs * w * pw(sa, n), pz = 0.004 + (ca >= 0 ? zf : zb) * pw(ca, ca >= 0 ? n : 1);
    const ax = Math.abs(px), front = ca > 0 ? 1 : 0;
    if (front) {
      // mondpartij en kin springen naar voren (alleen in het midden, zodat de wangen glad blijven)
      pz += 0.0105 * gs(ax, 0, 0.026) * gs(y, 0.07, 0.013) + 0.0165 * chin * gs(ax, 0, 0.023 * jw) * gs(y, 0.029, 0.0125);
      // oogkas, wenkbrauwboog, jukbeen
      pz -= 0.0125 * gs(ax, 0.033, 0.0135) * gs(y, 0.1365, 0.0105);
      pz += (fem ? 0.0012 : 0.0042) * (f.browT || 1) * gs(ax, 0.034, 0.018) * gs(y, 0.1565, 0.006);
      const ck = gs(ax, 0.056, 0.016) * gs(y, 0.115 - old * 0.006, 0.012); pz += (0.0045 - old * 0.002) * ck; px += Math.sign(px) * 0.002 * ck;
      // ingevallen wang (ouder, mager) en neus-lipplooi
      pz -= (0.003 + old * 0.005) * gs(ax, 0.058, 0.014) * gs(y, 0.082, 0.014) * (kid ? 0 : 1);
      // neus: rug, punt, vleugels
      const nx = gs(ax, 0, 0.0075), bridge = nx * (y > 0.1 && y < 0.16 ? Math.max(0, (0.153 - y) / 0.053) : 0), tipG = gs(ax, 0, 0.0095) * gs(y, 0.0975, 0.0085), wing = gs(ax, 0.0135, 0.005) * gs(y, 0.0935, 0.007);
      pz += (0.02 * bridge + 0.012 * tipG + 0.0085 * wing) * ns; if (y > 0.085 && y < 0.1) pz -= 0.002 * gs(ax, 0.026, 0.006);
      // lippen
      const mw = 0.021 * (fem ? 0.94 : 1), lip = gs(ax, 0, mw * 0.8); pz += (fem ? 0.0052 : 0.0034) * lip * (gs(y, 0.0755, 0.004) + gs(y, 0.061, 0.0045));
      if (r === LIPU || r === LIPL) pz -= 0.0015 * lip;
      // uitdrukking
      const mc = gs(ax, 0.023, 0.009) * gs(y, 0.069, 0.011);
      y += mc * (0.0085 * x.smile - 0.0065 * x.sad); px += Math.sign(px) * mc * 0.0055 * x.smile; pz -= mc * 0.003 * x.smile;
      pz += 0.0035 * x.smile * gs(ax, 0.046, 0.013) * gs(y, 0.106, 0.012);
      const br = gs(ax, 0.034, 0.018) * gs(y, 0.158, 0.009); y += br * (0.0075 * x.up); const bi = gs(ax, 0.013, 0.012) * gs(y, 0.156, 0.009); y += bi * (0.006 * x.sad - 0.006 * x.frown); pz += bi * 0.003 * x.frown;
      // kaak open: alles onder de lipnaad draait om het scharnier
      if (r >= LIPL) { const k = jawA * (r === LIPL ? Math.max(0, 1 - Math.pow(ax / (mw * 1.35), 2)) : r === 15 ? Math.max(0.15, 1 - Math.pow(ax / 0.075, 2)) : 1), dy = y - HY, dz = pz - HZ, C = Math.cos(k), Sn = Math.sin(k); y = HY + dy * C - dz * Sn; pz = HZ + dz * C + dy * Sn; }
    }
    return [px, y, pz];
  };
}

const HGEO = (tri, col) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(tri, 3)); return new THREE.Mesh(g, lam(col)); };

// het hoofd in lokale maten (m), oorsprong bij het Head-bot (nekbasis), gezicht naar +z
export function buildHead(f) { const g = headParts(f); g.traverse(o => { if (o.isMesh && !o.geometry.attributes.normal) o.geometry.computeVertexNormals(); }); return g; }
export function headParts(f, ex) {   // zonder normalen: figs.js voegt samen en rekent ze zelf uit
  const x = { ...X0, ...(ex || {}) };
  const g = new THREE.Group(); g.name = "Q6Head";
  const age = f.age, w = f.w || 1, fem = !!f.fem;
  const skin = age > 55 ? mix(f.skin, 0xc8a894, (age - 55) / 40) : f.skin;
  // haar: grijs vanaf `gray`, wit ±28 jaar later
  const g0 = f.gray || 99, hair = age < g0 ? f.hair : age < g0 + 14 ? mix(f.hair, 0x9a968e, (age - g0) / 14 * 0.7) : mix(0x9a968e, 0xe2ded6, (age - g0 - 14) / 16);
  const brow = mix(f.hair, hair, 0.6), old = Math.max(0, Math.min(1, (age - 45) / 30));
  const Y = 0.122;
  const lip = f.lips || mix(darker(skin, fem ? 0.8 : 0.82), fem ? 0xa8483c : 0x9a5a48, fem ? 0.42 : 0.22), shade = darker(skin, 0.9), blush = mix(skin, 0xc8705a, fem ? 0.2 : 0.14), stub = mix(skin, hair, 0.34), dark = 0x2a120e;
  // nek
  const nk = 0.056 * (0.6 + 0.4 * w) * (fem ? 0.84 : 1), nm = mesh(new THREE.CylinderGeometry(1, 1.12, 1, 10), shade, 0, 0.0, -0.008, nk, 0.13, nk * 1.02); g.add(nm);
  // schedel + gezicht, per driehoek een kleur (lippen, wangen, oogkas, baard)
  const P = sculpt(f, x), V = []; for (let r = 0; r < NR; r++) { V.push([]); for (let c = 0; c < NC; c++) V[r].push(P(r, c)); }
  const bins = {}, put = (col, a, b, c) => { (bins[col] = bins[col] || []).push(...a, ...b, ...c); };
  const P0 = sculpt(f, X0);
  for (let r = 0; r < NR - 1; r++) for (let c = 0; c < NC; c++) {
    const c2 = (c + 1) % NC, a = V[r][c], b = V[r][c2], d = V[r + 1][c], e = V[r + 1][c2];
    const q0 = P0(r, c), q1 = P0(r + 1, c2), mx = Math.abs(q0[0] + q1[0]) / 2, my = (q0[1] + q1[1]) / 2, fr = Math.cos((COLS[c] + COLS[c2 === 0 ? c : c2]) / 2) > 0 && Math.abs(COLS[c]) < 1.4;
    let k = skin;
    if (fr) {
      if (r === LIPU) k = dark;                                                             // de mondholte (dicht: onzichtbaar)
      else if ((r === LIPU - 1 || r === LIPL) && mx < 0.0225) k = r === LIPL ? mix(lip, skin, 0.15) : lip;
      else if (r >= 5 && r <= 7 && mx > 0.016 && mx < 0.052) k = shade;
      else if (r >= 8 && r <= 9 && mx > 0.036 && mx < 0.07) k = blush;
      else if (r === 10 && mx < 0.02) k = mix(skin, 0xc8705a, 0.12);
      if (f.beard === "stubble" && k === skin && r >= 11) k = stub;
    }
    if (f.beard === "stubble" && !fr && r >= 12 && r < 18 && Math.abs(COLS[c]) < 1.7) k = stub;
    if (r === 0) put(k, a, d, e); else { put(k, a, d, b); put(k, b, d, e); }
  }
  const top = V[0].reduce((s, p) => [s[0] + p[0] / NC, s[1] + p[1] / NC, s[2] + p[2] / NC], [0, 0, 0]); for (let c = 0; c < NC; c++) put(skin, top, V[0][c], V[0][(c + 1) % NC]);
  const bot = [0, V[NR - 1][0][1] + 0.004, 0.02]; for (let c = 0; c < NC; c++) put(shade, V[NR - 1][c], bot, V[NR - 1][(c + 1) % NC]);
  Object.entries(bins).forEach(([k, t]) => g.add(HGEO(t, +k)));
  // oren
  const er = f.ears || 1;
  [-1, 1].forEach(s => { const o = mesh(SPH(6, 5), darker(skin, 0.93), s * (0.0915 * w + 0.003), Y - 0.004, -0.006, 0.008, 0.026 * er, 0.016 * er); o.rotation.set(0.12, s * -0.35, s * -0.12); g.add(o); const i = mesh(SPH(5, 4), darker(skin, 0.72), s * (0.0915 * w + 0.0078), Y - 0.003, -0.003, 0.004, 0.013 * er, 0.007 * er); i.rotation.copy(o.rotation); g.add(i); });
  // ogen: oogbol, iris, pupil, glimlicht; oogleden als strook over de bol (knipperen = het bovenlid zakt)
  const iris = f.eye || [0x4a6a78, 0x5a4a30, 0x3a2a1c, 0x5a6a4a][(f.id.length * 7 + f.id.charCodeAt(0)) % 4], er2 = fem ? 0.0148 : 0.0138, ey = 0.1365;
  [-1, 1].forEach(s => {
    const cx = s * 0.0335 * (0.5 + 0.5 * w), cz = 0.0815;
    g.add(mesh(SPH(10, 8), 0xe9e4d8, cx, ey, cz, er2, er2, er2));
    const disc = (rad, col, dz, dx = 0, dy = 0) => { const m = mesh(new THREE.CircleGeometry(rad, 8), col, cx + dx, ey + dy, cz + er2 + dz); g.add(m); };
    disc(0.0062, iris, -0.0009); disc(0.003, 0x0c0a08, 0.0002); disc(0.0011, 0xffffff, 0.0006, 0.0016, 0.0018);
    const lid = (t0, t1, col, R) => { const t = [], n = 6, row = th => Array.from({ length: n + 1 }, (_, i) => { const ph = -1.25 + 2.5 * i / n; return [cx + R * Math.sin(ph) * Math.cos(th * (0.55 + 0.45 * Math.cos(ph))), ey + R * Math.sin(th * (0.55 + 0.45 * Math.cos(ph))), cz + R * Math.cos(ph) * Math.cos(th * (0.55 + 0.45 * Math.cos(ph)))]; });
      const Q = [0, 0.25, 0.5, 0.75, 1].map(k => row(t0 + (t1 - t0) * k)); [[Q[0], Q[1]], [Q[1], Q[2]], [Q[2], Q[3]], [Q[3], Q[4]]].forEach(([p, q]) => { for (let i = 0; i < n; i++) { t.push(...p[i], ...q[i], ...p[i + 1], ...p[i + 1], ...q[i], ...q[i + 1]); } }); g.add(HGEO(t, col)); };
    const droop = old * 0.16 + (f.brow < -0.08 ? 0.06 : 0), open = 0.27 - droop - x.smile * 0.07 + x.up * 0.14 - x.frown * 0.07, close = -0.45;
    lid(1.45, open + (close - open) * x.blink, shade, er2 * 1.1); lid(-1.3, -0.5 + x.smile * 0.14 + x.blink * 0.05, darker(skin, 0.94), er2 * 1.09);
    // wimperrand
    lid(open + (close - open) * x.blink + 0.08, open + (close - open) * x.blink - (fem ? 0.09 : 0.05), fem ? 0x241812 : darker(skin, 0.45), er2 * 1.13);
    // wenkbrauw: drie blokjes in een boog
    const bt = (f.browT || 1) * (fem ? 0.0036 : 0.0054), by = 0.1575 + x.up * 0.0078;
    [[-0.0135, -0.0008], [0, 0.0014], [0.0135, -0.0012]].forEach(([dx, dy], i) => { const inn = i === 0 ? 1 : i === 1 ? 0.35 : 0, slope = (f.brow || 0) - old * 0.06;
      const b = mesh(BOX, brow, s * (0.0345 * (0.5 + 0.5 * w) + dx), by + dy + dx * slope * -0.9 + inn * (0.0062 * x.sad - 0.0066 * x.frown), 0.1045 - Math.abs(dx + 0.0135) * 0.34 + (fem ? -0.002 : 0.0015), 0.0165, bt * (i === 2 ? 0.75 : 1), 0.0075);
      b.rotation.set(0, s * (0.2 + i * 0.14), s * ((i - 1) * -0.17 - slope * 0.9 - (inn > 0.5 ? x.frown * -0.25 + x.sad * 0.3 : 0))); g.add(b); });
    if (old > 0.15) [0, 1].forEach(i => { const m = mesh(BOX, darker(skin, 0.8), s * 0.062 * w, Y + 0.012 - i * 0.008, 0.0755, 0.012, 0.0016, 0.004); m.rotation.set(0, s * 0.9, s * (i ? -0.25 : 0.2)); g.add(m); });   // kraaienpootjes
    if (old > 0.2) { const i = s > 0 ? 4 : NC - 4, q0 = V[11][i], q1 = V[14][i], n = mesh(BOX, darker(skin, 0.8), (q0[0] + q1[0]) / 2, (q0[1] + q1[1]) / 2, (q0[2] + q1[2]) / 2 + 0.0006, 0.0024, 0.026, 0.003); n.rotation.set(-0.2, s * 0.6, s * 0.3); g.add(n); }   // neus-lipplooi
    if (old > 0.45) { const u = mesh(BOX, darker(skin, 0.84), s * 0.034, Y - 0.0035, 0.0955, 0.019, 0.0022, 0.004); u.rotation.y = s * 0.28; g.add(u); }   // wallen
  });
  // neusgaten
  [-1, 1].forEach(s => g.add(mesh(BOX, darker(skin, 0.5), s * 0.0072, 0.0892, 0.1075 + 0.004 * (f.nose || 1), 0.0055, 0.0018, 0.005)));
  if (old > 0.25) [0, 1].forEach(i => g.add(mesh(BOX, darker(skin, 0.84), 0, Y + 0.055 + i * 0.013 + x.up * 0.004, 0.1035 - i * 0.0035, 0.052, 0.0018, 0.004)));   // voorhoofd
  if (old > 0.1 || x.frown) [-1, 1].forEach(s => { const m = mesh(BOX, darker(skin, 0.78), s * 0.0055, Y + 0.034, 0.1052, 0.0018, 0.0001 + 0.011 * Math.max(x.frown, old * 0.7), 0.004); g.add(m); }); else [-1, 1].forEach(s => g.add(mesh(BOX, skin, s * 0.0055, Y + 0.034, 0.1, 0.0018, 0.0001, 0.004)));   // altijd evenveel punten (morph)
  // snor en baard (zakken mee met de kaak)
  if (f.mo) { const W = { brush: 0.044, walrus: 0.058, pencil: 0.036 }[f.mo] || 0.044, Hh = { brush: 0.0115, walrus: 0.018, pencil: 0.004 }[f.mo] || 0.0115;
    [-1, 1].forEach(s => { const m = mesh(BOX, hair, s * W * 0.25, 0.0815 - (f.mo === "walrus" ? 0.003 : 0), 0.1075, W * 0.53, Hh, 0.011); m.rotation.set(0.12, s * 0.22, s * (f.mo === "walrus" ? -0.3 : -0.12)); g.add(m); }); }
  if (f.beard === "vol") { const t = [], bw = 1.07, rows = [10, 11, 12, 15, 16, 17, 18, 19], cs = COLS.map((a, i) => i).filter(i => Math.abs(COLS[i]) < 1.65).sort((a, b) => COLS[a] - COLS[b]);
    const pt = (r, c) => { const p = V[r][c], a = Math.abs(COLS[c]), mouth = r <= 12 && a < 0.62; const o = mouth ? 0.98 : bw + (r > 15 ? 0.09 : 0); return [p[0] * o, p[1] - (r > 16 ? 0.012 : 0), 0.004 + (p[2] - 0.004) * o]; };
    for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < cs.length - 1; k++) { const a0 = Math.abs(COLS[cs[k]] + COLS[cs[k + 1]]) / 2; if (i < 3 && a0 < 0.4) continue; const p = pt(rows[i], cs[k]), q = pt(rows[i], cs[k + 1]), r = pt(rows[i + 1], cs[k]), s = pt(rows[i + 1], cs[k + 1]); t.push(...p, ...r, ...q, ...q, ...r, ...s); }
    g.add(HGEO(t, hair)); if (!f.mo) [-1, 1].forEach(s => { const m = mesh(BOX, hair, s * 0.012, 0.081, 0.1065, 0.026, 0.01, 0.01); m.rotation.set(0.12, s * 0.22, s * -0.2); g.add(m); }); }
  // bril
  if (f.gl) {
    const fc = f.gl === "horn" ? 0x2a1c14 : f.gl === "round" ? 0x6a5a40 : 0xa8a49a, th = f.gl === "horn" ? 0.0026 : 0.0013, gx = 0.0335 * (0.5 + 0.5 * w), gz = 0.1125;
    [-1, 1].forEach(s => { const t = mesh(new THREE.TorusGeometry(f.gl === "round" ? 0.0195 : 0.0215, th, 4, f.gl === "round" ? 12 : 4), fc, s * gx, ey, gz); if (f.gl !== "round") { t.rotation.z = Math.PI / 4; } t.scale.set(1, 1, 1); if (f.gl === "horn") t.scale.y = 0.96; g.add(t);
      const ax0 = gx + 0.02, ax1 = 0.0925 * w + 0.003, dz = gz - 0.002, arm = mesh(BOX, fc, s * (ax0 + ax1) / 2, ey + 0.004, dz / 2, 0.0026, 0.0034, Math.hypot(ax1 - ax0, dz)); arm.rotation.y = -s * Math.atan2(ax1 - ax0, dz); g.add(arm); });
    g.add(mesh(BOX, fc, 0, ey + 0.004, gz + 0.001, Math.max(0.008, gx * 2 - 0.036), th * 1.5, 0.003));
  }
  // haar
  hairOn(g, f.style, hair, f);
  if (f.small) g.scale.setScalar(1.06);
  return g;
}

// haar: een schil over de schedel vanaf de haargrens, met slag (lokken) en twee tinten; de haardracht is een regel in HAIRDO.
// line: [hoek in graden vanaf het gezicht, hoogte van de haargrens]; t = dikte boven, s = dikte opzij, n = onrust, part = scheiding,
// low = hoe laag het haar valt (over de oren), top = tot waar (kaal van boven)
const EARS = [[0, 0.198], [30, 0.2], [48, 0.176], [62, 0.15], [74, 0.128], [84, 0.148], [100, 0.15], [116, 0.112], [140, 0.06], [180, 0.05]];
const rise = (L, k) => L.map(([a, y]) => [a, a < 60 ? y + k : y]);
const over = (from, y, fr = 0.186) => [[0, fr], [from * 0.6, fr - 0.002], [from, 0.15], [from + 12, y], [120, y], [180, y - 0.012]];
const HAIRDO = {
  crop: { line: EARS, t: 0.008, s: 0.004, n: 0.0012 },
  neat: { line: EARS, t: 0.012, s: 0.005, n: 0.001, part: 1, lift: 0.006 },
  side: { line: EARS, t: 0.016, s: 0.006, n: 0.0018, part: 1, lift: 0.011 },
  back: { line: rise(EARS, 0.006), t: 0.013, s: 0.007, n: 0.0022, lift: 0.006 },
  recede: { line: [[0, 0.208], [18, 0.213], [34, 0.228], [50, 0.2], [62, 0.158], ...EARS.slice(4)], t: 0.007, s: 0.006, n: 0.0014 },
  comb: { line: [[0, 0.214], [34, 0.229], [50, 0.206], [62, 0.16], ...EARS.slice(4)], t: 0.004, s: 0.007, n: 0.0026 },
  bald: { line: [[0, 0.3], [70, 0.3], [78, 0.135], [84, 0.148], ...EARS.slice(6)], top: 0.172, t: 0.004, s: 0.007, n: 0.0014 },
  messy: { line: rise(EARS, -0.012), t: 0.021, s: 0.01, n: 0.0062, lift: 0.004 },
  long: { line: over(46, 0.052), t: 0.017, s: 0.013, n: 0.0028, part: 0.4, lift: 0.004 },
  mullet: { line: [[0, 0.18], [40, 0.178], [56, 0.15], [70, 0.122], [82, 0.146], [98, 0.13], [112, 0.05], [180, 0.012]], t: 0.018, s: 0.009, n: 0.004 },
  iro: { line: EARS, t: 0.003, s: 0.002, n: 0.0008, iro: 1 },   // 22 dec: hanenkam (punk, vanaf de jaren 80)
  bowl: { line: [[0, 0.17], [50, 0.166], [70, 0.138], [110, 0.128], [140, 0.075], [180, 0.066]], t: 0.013, s: 0.01, n: 0.0012 },
  bob: { line: over(50, 0.062, 0.178), t: 0.016, s: 0.018, n: 0.0014 },
  short: { line: [[0, 0.188], [40, 0.186], [58, 0.15], [72, 0.128], [92, 0.13], [120, 0.09], [180, 0.052]], t: 0.018, s: 0.012, n: 0.0036, part: 0.6, lift: 0.004 },
  pony: { line: EARS.map(([a, y]) => [a, a < 60 ? y + 0.002 : y + 0.004]), t: 0.01, s: 0.006, n: 0.0014, tail: 1 },
  bun: { line: EARS.map(([a, y]) => [a, a < 60 ? y + 0.002 : y + 0.004]), t: 0.011, s: 0.008, n: 0.0014, bun: 1 },
  perm: { line: [[0, 0.184], [42, 0.18], [56, 0.15], [68, 0.105], [120, 0.082], [180, 0.06]], t: 0.029, s: 0.024, n: 0.0085 },
};
const hLerp = (L, a) => { for (let i = 1; i < L.length; i++) if (a <= L[i][0]) { const [a0, y0] = L[i - 1], [a1, y1] = L[i], k = (a - a0) / Math.max(1e-6, a1 - a0); return y0 + (y1 - y0) * k; } return L[L.length - 1][1]; };
// punt op de (neutrale) schedel bij hoek a en hoogte y
function skullAt(f, a, y) {
  let i = 1; while (i < NR - 1 && ROWS[i][0] > y) i++; const A = ROWS[i - 1], B = ROWS[i], k = Math.max(0, Math.min(1, (A[0] - y) / Math.max(1e-6, A[0] - B[0])));
  let zf = A[1] + (B[1] - A[1]) * k, xs = A[2] + (B[2] - A[2]) * k, zb = A[3] + (B[3] - A[3]) * k;
  if (y < 0.13) { const q = Math.min(1, (0.13 - y) / 0.05); xs += (0.0895 - xs) * q; zb += (0.088 - zb) * q; }   // onder de oren: het haar hangt, het volgt de kaak niet
  const ca = Math.cos(a), sa = Math.sin(a), n = 0.86;
  return [xs * (f.w || 1) * pw(sa, n), y, 0.004 + (ca >= 0 ? zf : zb) * pw(ca, ca >= 0 ? n : 1)];
}
function hairOn(g, st, c, f) {
  const D = HAIRDO[st]; if (!D) return;
  const NA = 40, NV = 8, dk = darker(c, 0.87), lt = mix(c, 0xffffff, 0.014), bins = {}; let sd = 7; for (const ch of String(f.id)) sd = (sd * 31 + ch.charCodeAt(0)) % 9973;
  const rnd = i => { const q = Math.sin(i * 12.9898 + sd * 0.37) * 43758.5453; return q - Math.floor(q); };
  const pt = (i, v) => { const deg = -180 + 360 * i / NA, a = deg * Math.PI / 180, ad = Math.abs(deg), y0 = hLerp(D.line, ad) + (rnd(i % NA) - 0.5) * D.n * 1.6, yT = D.top || 0.2372; if (y0 >= yT) return null;
    const k = v / NV, e = Math.sin(k * Math.PI / 2), y = y0 + (yT - y0) * (D.top ? k : e), p = skullAt(f, a, Math.min(0.2372, y)), up = Math.max(0, Math.min(1, (y - 0.13) / 0.09));
    const edge = v === 0 ? 0.12 : v === 1 ? 0.75 : D.top && v === NV ? 0.1 : 1, asym = D.part ? 1 + D.part * 0.55 * Math.max(-0.7, Math.min(1, (deg + 28) / 60)) * (ad < 100 ? 1 : 0.3) * up : 1;
    let th = (D.s + (D.t - D.s) * up) * edge * asym + (rnd((i % NA) * 3.7 + v * 1.9) - 0.5) * D.n * (v ? 1 : 0.4) + (D.lift && ad < 60 ? D.lift * edge * Math.cos(a * 1.4) * up : 0);
    const L = Math.hypot(p[0], (p[1] - 0.13) * 0.9, p[2]) || 1; return [p[0] + p[0] / L * th, p[1] + (p[1] - 0.13) * 0.9 / L * th, p[2] + p[2] / L * th]; };
  const put = (col, a, b, d) => (bins[col] = bins[col] || []).push(...a, ...b, ...d);
  const R = []; for (let i = 0; i < NA; i++) { const q = []; for (let v = 0; v <= NV; v++) q.push(pt(i, v)); R.push(q); }
  for (let i = 0; i < NA; i++) { const A = R[i], B = R[(i + 1) % NA], col = i % 3 === 0 ? dk : i % 5 === 2 ? lt : c; if (!A[0] || !B[0]) continue;
    for (let v = 0; v < NV; v++) { put(col, A[v], B[v], B[v + 1]); put(col, A[v], B[v + 1], A[v + 1]); }
    if (!D.top) put(col, A[NV], B[NV], [0, 0.2372 + D.t, 0.004]); }
  Object.entries(bins).forEach(([k, t]) => g.add(HGEO(t, +k)));
  if (D.tail) { [[0.165, -0.118, 0.02, 0.022], [0.128, -0.137, 0.026, 0.034], [0.085, -0.135, 0.023, 0.034], [0.046, -0.126, 0.014, 0.026]].forEach(([y, z, r, h], i) => g.add(mesh(SPH(7, 5), i % 2 ? dk : c, 0, y, z, r, h, r * 0.85))); g.add(mesh(new THREE.CylinderGeometry(1, 1, 1, 7), 0x7a2a24, 0, 0.17, -0.114, 0.015, 0.012, 0.015)); }
  if (D.bun) { g.add(mesh(SPH(9, 7), c, 0, 0.183, -0.114, 0.04, 0.036, 0.034)); g.add(mesh(new THREE.TorusGeometry(0.026, 0.008, 4, 9), dk, 0, 0.184, -0.138)); }
  if (D.iro) for (let i = 0; i < 11; i++) { const k = i / 10, a = -0.75 + k * 2.75, h = 0.062 + 0.02 * Math.sin(k * 3.1) + (rnd(i * 5.1) - 0.5) * 0.012, m = mesh(new THREE.ConeGeometry(1, 1, 5), i % 2 ? c : mix(c, 0x000000, 0.18), 0, 0.135 + Math.cos(a) * (0.108 + h * 0.4), 0.004 - Math.sin(a) * (0.104 + h * 0.4), 0.013, h, 0.026); m.rotation.x = -a; g.add(m); }
  if (st === "comb") for (let i = 0; i < 6; i++) { const m = mesh(BOX, i % 2 ? dk : c, 0.004, 0.2395 - Math.abs(i - 2) * 0.0016, 0.055 - i * 0.02, 0.105, 0.0028, 0.008); m.rotation.set(-0.3 + i * 0.12, 0.12, 0.05); g.add(m); }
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
  const pool = Object.values(T.cast).map(c => ({ fig: typeof c.fig === "function" ? c.fig(S) : c.fig, id: faceId(sub(c.n)), n: sub(c.n), age: c.age, face: c.face })).filter(c => c.fig && c.fig !== "fig_stasi" || c.id && FACES[c.id]);
  const figs = sc.op.figs.map(fg => { if (fg.face) return fg; const i = pool.findIndex(c => c.fig === fg.fig); if (i < 0) return fg; const c = pool[i]; pool.splice(i, 1); const f = c.face || (c.id && FACES[c.id] ? faceFor(c.id, S && S.ch) : null); return f ? { ...fg, face: f } : { ...fg, n: c.n, age: c.age }; });   // 22 dec: ook wie geen eigen hoofd heeft, houdt hetzelfde gezicht in de kamer
  return { ...sc, op: { ...sc.op, figs } };
}
