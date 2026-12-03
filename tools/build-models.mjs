// Bouwt de eigen low-poly modellen (DDR-specifiek, geen CC0-bron beschikbaar) als .glb in assets/models/.
// Gebruik: cd tools && npm i && node build-models.mjs
// Maten in meters. Kantoorspullen: voorkant = +Z. Voertuigen: voorkant = +X.
import { THREE, Part, writeModel } from "./lib.mjs";
import { fileURLToPath } from "url";
import path from "path";

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "assets", "models");
const report = [];
async function save(name, parts) { const t = await writeModel(path.join(OUT, name + ".glb"), parts, { name }); report.push([name, Math.round(t)]); }
const D2R = Math.PI / 180;

// ---------------- KANTOOR ----------------

// Bakelieten telefoon, W63-stijl. Hoorn en kiesschijf zijn losse nodes (voor fase 3).
async function telefoon() {
  const RED = 0x6d1f1a, DARK = 0x3a100d, CREAM = 0xe8e2d0, BLACK = 0x161412;
  const body = new Part("Body");
  body.extZ([[-0.11, 0], [0.11, 0], [0.11, 0.028], [0.072, 0.085], [-0.02, 0.104], [-0.1, 0.1], [-0.11, 0.08]], 0.22, RED, "lam", 0.006);
  body.box(0.235, 0.008, 0.235, 0, 0.004, 0, DARK);                       // voetrand
  // haakgabel: twee vorken bovenop
  for (const sx of [-1, 1]) { body.box(0.022, 0.03, 0.03, sx * 0.08, 0.115, -0.035, RED); body.box(0.022, 0.012, 0.012, sx * 0.08, 0.134, -0.052, RED); body.box(0.022, 0.012, 0.012, sx * 0.08, 0.134, -0.018, RED); }
  body.box(0.03, 0.01, 0.018, 0, 0.11, -0.035, CREAM);                     // gaffelknop
  // krulsnoer van hoorn naar toestel
  const cord = [];
  for (let i = 0; i <= 24; i++) { const k = i / 24; cord.push(new THREE.Vector3(-0.115 - Math.sin(k * Math.PI) * 0.06, 0.1 - k * 0.09 + Math.sin(k * 40) * 0.006, -0.03 + k * 0.05 + Math.cos(k * 40) * 0.006)); }
  body.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cord), 40, 0.004, 3, false), BLACK);
  // kiesschijf op de schuine voorkant
  const dial = new Part("Dial", [0, 0.066, 0.099], [54 * D2R, 0, 0]);
  dial.cyl(0.047, 0.047, 0.006, 16, 0, 0, 0, CREAM);
  dial.cyl(0.02, 0.02, 0.008, 12, 0, 0.001, 0, 0xf4efe0);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 1.65 + 0.9; dial.cyl(0.0075, 0.0075, 0.008, 6, Math.cos(a) * 0.034, 0.0015, Math.sin(a) * 0.034, BLACK); }
  dial.box(0.006, 0.006, 0.018, 0.035, 0.005, 0.03, 0x9a9a9a, "lam", 0, -0.6, 0); // vingeraanslag
  // hoorn: los, ligt in de gabel
  const hs = new Part("Handset", [0, 0.148, -0.035]);
  hs.box(0.15, 0.022, 0.032, 0, 0, 0, RED, "lam", 0, 0, 0);
  for (const sx of [-1, 1]) {
    hs.box(0.03, 0.03, 0.034, sx * 0.082, -0.012, 0, RED, "lam", 0, 0, sx * 0.35);
    hs.cyl(0.03, 0.026, 0.03, 10, sx * 0.1, -0.03, 0, RED);
    hs.cyl(0.02, 0.02, 0.004, 8, sx * 0.1, -0.046, 0, DARK);
  }
  await save("telefoon", [body, dial, hs]);
}

// Typemachine (Erika-achtige draagbare). Wagen en papier als losse nodes.
async function typemachine() {
  const BODY = 0x2f3431, DARK = 0x1a1c1b, KEY = 0xd9d2bd, CHROME = 0xa8aca8;
  const b = new Part("Body");
  b.extZ([[-0.16, 0], [0.15, 0], [0.15, 0.022], [0.02, 0.072], [-0.1, 0.098], [-0.16, 0.098]], 0.36, BODY, "lam", 0.006);
  b.box(0.34, 0.008, 0.29, 0, 0.004, 0, DARK);
  // toetsen op de schuine voorkant: 4 rijen
  const sl = Math.atan2(0.05, 0.13);
  for (let r = 0; r < 4; r++) { const n = 11 - (r === 3 ? 1 : 0); const z = 0.125 - r * 0.03, y = 0.04 + r * 0.0118; for (let c = 0; c < n; c++) b.box(0.019, 0.012, 0.019, -0.15 + c * 0.029 + r * 0.007, y + 0.012, z, KEY, "lam", sl, 0, 0); }
  b.box(0.16, 0.01, 0.022, 0, 0.034, 0.14, KEY, "lam", sl, 0, 0);       // spatiebalk
  b.box(0.2, 0.03, 0.05, 0, 0.1, -0.01, DARK);                           // typekorf
  b.box(0.05, 0.008, 0.002, 0, 0.082, 0.04, 0xc9a23a, "lam", -0.4, 0, 0); // merkplaatje
  for (const sx of [-1, 1]) b.cyl(0.026, 0.026, 0.012, 10, sx * 0.12, 0.104, -0.03, DARK); // lintspoelen
  const w = new Part("Carriage", [0, 0.13, -0.085]);
  w.cyl(0.025, 0.025, 0.4, 12, 0, 0, 0, 0x151515, "lam", "x");          // rol
  for (const sx of [-1, 1]) { w.cyl(0.02, 0.02, 0.025, 10, sx * 0.215, 0, 0, CHROME, "lam", "x"); w.box(0.012, 0.05, 0.06, sx * 0.185, -0.02, 0.0, BODY); }
  w.box(0.38, 0.012, 0.03, 0, -0.03, 0.03, CHROME);                       // papierhouder
  w.box(0.012, 0.012, 0.09, -0.21, 0.01, 0.05, CHROME, "lam", 0, 0.5, 0);  // terugslaghendel
  w.box(0.36, 0.06, 0.006, 0, 0.03, -0.035, BODY, "lam", -0.5, 0, 0);      // papiersteun
  const p = new Part("Paper", [0, 0.2, -0.11], [-0.28, 0, 0]);
  p.box(0.21, 0.24, 0.002, 0, 0, 0, 0xf5f1e6);
  for (let i = 0; i < 9; i++) p.box(0.12 + ((i * 37) % 5) * 0.012, 0.004, 0.003, -0.02, -0.02 - i * 0.012, 0, 0x55524a);
  await save("typemachine", [b, w, p]);
}

// Bureaulamp met groene kap (zoals in de DDR-kantoren). Lampje = "glow".
async function bureaulamp() {
  const BRASS = 0xb39a5b, GREEN = 0x1e5a34;
  const l = new Part("Lamp");
  l.lathe([[0, 0], [0.105, 0], [0.11, 0.012], [0.09, 0.03], [0.02, 0.04], [0, 0.04]], 14, 0, 0, 0, BRASS);
  l.cyl(0.012, 0.012, 0.32, 6, 0, 0.2, 0, BRASS);
  l.cyl(0.02, 0.02, 0.03, 8, 0, 0.36, 0, BRASS);
  l.box(0.012, 0.03, 0.012, 0.03, 0.03, 0.05, 0x222222);                   // schakelaar
  // kap met dikte (dubbelzijdig zichtbaar)
  l.lathe([[0.058, 0.07], [0.16, -0.05], [0.152, -0.054], [0.05, 0.062]], 16, 0, 0.395, 0, GREEN);
  l.lathe([[0, 0.075], [0.06, 0.07], [0.05, 0.062], [0, 0.066]], 12, 0, 0.395, 0, GREEN);
  l.geo(new THREE.SphereGeometry(0.034, 8, 6).translate(0, 0.37, 0), 0xffe2a8, "glow");
  await save("bureaulamp", [l]);
}

// Stempel en stempelkussen (twee nodes).
async function stempel() {
  const WOOD = 0x5a3d24, DARKW = 0x2a1d12;
  const s = new Part("Stamp");
  s.box(0.075, 0.022, 0.05, 0, 0.018, 0, WOOD);
  s.box(0.072, 0.007, 0.047, 0, 0.0035, 0, 0x7a1b16);
  s.lathe([[0.016, 0.029], [0.012, 0.06], [0.014, 0.075], [0.03, 0.095], [0.032, 0.11], [0.022, 0.125], [0, 0.13]], 10, 0, 0, 0, DARKW);
  const pad = new Part("Pad", [-0.1, 0, 0.08]);
  pad.box(0.12, 0.016, 0.085, 0, 0.008, 0, 0x55606a);
  pad.box(0.104, 0.002, 0.07, 0, 0.017, 0, 0x7a1b16);
  pad.box(0.122, 0.07, 0.006, 0, 0.05, -0.044, 0x55606a, "lam", -0.25, 0, 0); // open deksel
  await save("stempel", [s, pad]);
}

async function asbak() {
  const a = new Part("Ashtray");
  a.lathe([[0, 0], [0.058, 0], [0.062, 0.022], [0.054, 0.025], [0.045, 0.008], [0, 0.008]], 14, 0, 0, 0, 0x6b7f86);
  for (const r of [0, 2.1, 4.2]) a.box(0.016, 0.01, 0.02, Math.cos(r) * 0.058, 0.024, Math.sin(r) * 0.058, 0x6b7f86, "lam", 0, -r, 0);
  a.cyl(0.005, 0.005, 0.05, 5, 0.03, 0.027, 0, 0xe8e2d0, "lam", "x");    // sigaret
  a.cyl(0.0052, 0.0052, 0.008, 5, 0.006, 0.027, 0, 0x9a3a1a, "glow", "x");
  await save("asbak", [a]);
}

async function koffiekop() {
  const c = new Part("Cup");
  c.lathe([[0, 0], [0.032, 0], [0.04, 0.08], [0.037, 0.082], [0.03, 0.008], [0, 0.008]], 12, 0, 0, 0, 0xf1ede2);
  c.geo(new THREE.TorusGeometry(0.022, 0.006, 4, 8).translate(0.045, 0.045, 0), 0xf1ede2);
  c.cyl(0.036, 0.036, 0.002, 12, 0, 0.07, 0, 0x2b1a0e);
  c.cyl(0.06, 0.055, 0.008, 12, 0, 0.004, 0, 0xf1ede2);                     // schoteltje
  await save("koffiekop", [c]);
}

// ---------------- VOERTUIGEN ----------------
// Fase 5c: wielkasten (uitsparing in het profiel + donkere binnenbak), banden met profiel, wieldoppen,
// chroomlijsten, kentekenplaten als losse nodes (PlateF/PlateR: het spel zet er tekst op).
const GLASS = 0x26303a, TYRE = 0x161616, RIM = 0x8e908a, CHROME = 0xc4c6c0, GREY = 0x4a4a48, WELL = 0x0e0e0e, RUBBER = 0x1c1c1c;
const V2 = ([a, b]) => new THREE.Vector2(a, b);

// wiel: band als lathe (afgeronde flanken), verzonken velg, bolle wieldop; as langs Z
function wheel(p, x, z, r, w, cap = CHROME) {
  const s = Math.sign(z) || 1;
  const tyre = new THREE.LatheGeometry([[r * 0.66, -w / 2], [r * 0.9, -w / 2], [r * 0.985, -w * 0.34], [r, 0], [r * 0.985, w * 0.34], [r * 0.9, w / 2], [r * 0.66, w / 2]].map(V2), 18);
  tyre.rotateX(Math.PI / 2); tyre.translate(x, r, z); p.geo(tyre, TYRE);
  p.cyl(r * 0.66, r * 0.66, w * 0.7, 14, x, r, z, RIM, "lam", "z");
  const hc = new THREE.LatheGeometry([[0, 0], [r * 0.5, 0], [r * 0.47, w * 0.12], [r * 0.3, w * 0.22], [r * 0.1, w * 0.26], [0, w * 0.26]].map(V2), 12);
  hc.rotateX(s * Math.PI / 2); hc.translate(x, r, z + s * w * 0.33); p.geo(hc, cap);
  p.cyl(r * 0.08, r * 0.08, 0.01, 6, x, r, z + s * (w * 0.33 + w * 0.26), 0x2a2a2a, "lam", "z");
}
// onderrand van het zijprofiel met halfronde wielkasten (van achter naar voor)
function archBottom(x0, x1, y, wheelsX, cy, R) {
  const pts = [[x0, y]];
  wheelsX.slice().sort((a, b) => a - b).forEach(cx => { pts.push([cx - R, y]); for (let i = 0; i <= 8; i++) { const a = Math.PI - (i / 8) * Math.PI; pts.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]); } pts.push([cx + R, y]); });
  pts.push([x1, y]); return pts;
}
// ruit op een schuin vlak tussen (x1,y1) en (x2,y2), breedte w
function slopeGlass(p, x1, y1, x2, y2, w, out = 0.012) {
  const len = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1);
  const nx = -Math.sin(a), ny = Math.cos(a); const s = Math.sign(nx * (x1 + x2)) || 1;
  p.box(len * 0.9, 0.01, w, (x1 + x2) / 2 + nx * out * s, (y1 + y2) / 2 + ny * out * s, 0, GLASS, "lam", 0, 0, a);
  return { a, len, cx: (x1 + x2) / 2 + nx * out * s * 2, cy: (y1 + y2) / 2 + ny * out * s * 2 };
}
// kentekenplaat als losse node; voorkant +X (front) of -X (achter)
function plate(name, x, y, w = 0.42) { const p = new Part(name, [x, y, 0]); p.box(0.012, 0.11, w, 0, 0, 0, 0xe8e6dc); p.box(0.008, 0.125, w + 0.02, -Math.sign(x) * 0.006, 0, 0, RUBBER); return p; }
// gemeenschappelijk: binnenbak (donker, zichtbaar door de wielkasten), bumpers, spiegels, lampen
function wells(p, L, track, y0, y1) { p.box(L, y1 - y0, track, 0, (y0 + y1) / 2, 0, WELL); }
function mirror(p, x, y, z) { const s = Math.sign(z); p.box(0.03, 0.03, 0.1, x, y - 0.03, z - s * 0.05, GREY); p.box(0.03, 0.07, 0.1, x, y + 0.01, z + s * 0.02, GREY); }
function roundLamp(p, x, y, z, r, front = true) { const sg = front ? 1 : -1; p.cyl(r * 1.15, r * 1.15, 0.04, 14, x, y, z, CHROME, "lam", "x"); p.cyl(r, r * 0.92, 0.05, 14, x + sg * 0.012, y, z, 0xeeeacc, "lam", "x"); p.cyl(r * 0.3, r * 0.3, 0.02, 8, x + sg * 0.035, y, z, 0xfffbe0, "lam", "x"); }

// Trabant 601 (Limousine / Universal): L 3,51 · B 1,50 · H 1,44 m
async function trabant(kombi) {
  const p = new Part("Body");
  const WX = [1.01, -1.01], R = 0.36, HW = 0.73;
  p.ext([...archBottom(-1.75, 1.72, 0.27, WX, 0.29, R), [1.76, 0.42], [1.75, 0.6], [1.7, 0.7], [1.6, 0.775], [0.72, 0.86], [-1.5, 0.86], [-1.7, 0.83], [-1.76, 0.62], [-1.765, 0.38]], HW * 2, 0, "paint", 0.035);
  wells(p, 3.3, 1.1, 0.2, 0.7);
  // cabine: Limousine met schuine achterruit, Universal met verticale achterklep
  const cab = kombi ? [[0.7, 0.86], [0.26, 1.37], [-1.62, 1.4], [-1.73, 1.32], [-1.74, 0.86]] : [[0.7, 0.86], [0.26, 1.37], [-0.92, 1.39], [-1.32, 0.86]];
  p.ext(cab, 1.32, 0, "paint", 0.025);
  if (kombi) {
    p.ext([[0.6, 0.9], [0.24, 1.32], [-0.28, 1.33], [-0.28, 0.9]], 1.36, GLASS);
    p.ext([[-0.36, 0.9], [-0.36, 1.33], [-1.0, 1.34], [-1.0, 0.9]], 1.36, GLASS);
    p.ext([[-1.08, 0.9], [-1.08, 1.34], [-1.6, 1.35], [-1.66, 0.9]], 1.36, GLASS);
    p.box(0.012, 0.42, 1.14, -1.75, 1.12, 0, GLASS);                                 // achterklepruit
    p.box(0.02, 0.06, 0.2, -1.76, 0.95, 0, CHROME);                                  // greep achterklep
  } else {
    p.ext([[0.6, 0.9], [0.24, 1.32], [-0.88, 1.34], [-1.22, 0.9]], 1.355, GLASS);
    p.box(0.07, 0.46, 1.36, -0.3, 1.12, 0, 0, "paint", 0, 0, 0.05);                 // B-stijl
    slopeGlass(p, -1.29, 0.89, -0.95, 1.36, 1.2);                                    // achterruit
  }
  const ws = slopeGlass(p, 0.66, 0.89, 0.28, 1.34, 1.22);                            // voorruit
  for (const z of [0.25, -0.2]) p.box(0.012, 0.36, 0.015, 0.62, 0.95, z, RUBBER, "lam", 0, 0, ws.a - Math.PI / 2 + 0.9); // ruitenwissers
  p.box(kombi ? 2.34 : 1.22, 0.035, 1.3, kombi ? -0.69 : -0.33, 1.41, 0, 0, "paint");    // dakrand
  for (const s of [1, -1]) p.box(kombi ? 2.3 : 1.2, 0.02, 0.02, kombi ? -0.69 : -0.33, 1.385, s * 0.665, RUBBER); // dakgoot
  // voorkant: grille-band, embleem, ronde koplampen, knipperlichten
  p.box(0.04, 0.1, 0.78, 1.75, 0.58, 0, GREY);
  for (let i = 0; i < 3; i++) p.box(0.045, 0.012, 0.74, 1.755, 0.55 + i * 0.03, 0, 0x6a6a66);
  p.box(0.02, 0.05, 0.08, 1.765, 0.68, 0, CHROME);                                   // "S"-embleem
  for (const z of [0.52, -0.52]) { roundLamp(p, 1.73, 0.62, z, 0.075); p.box(0.03, 0.045, 0.12, 1.765, 0.46, z * 1.1, 0xe0a030); }
  // bumpers: grijs met rubberen hoeken
  p.box(0.08, 0.09, 1.42, 1.78, 0.33, 0, GREY); p.box(0.08, 0.09, 1.42, -1.78, 0.34, 0, GREY);
  for (const s of [1, -1]) for (const x of [1.76, -1.76]) p.box(0.1, 0.1, 0.1, x, 0.335, s * 0.7, RUBBER);
  for (const z of [0.58, -0.58]) { p.box(0.04, 0.13, 0.14, -1.765, 0.66, z, 0xa81c18); p.box(0.042, 0.04, 0.14, -1.766, 0.57, z, 0xd88a20); }
  p.cyl(0.022, 0.022, 0.14, 6, -1.8, 0.27, 0.42, 0x3a3a3a, "lam", "x");             // uitlaat (tweetakt)
  // deuren, grepen, chroomlijst, spiegels
  for (const s of [1, -1]) {
    p.box(0.012, 0.5, 0.01, 0.62, 0.62, s * (HW + 0.004), 0x2a2a2a); p.box(0.012, 0.5, 0.01, -0.42, 0.62, s * (HW + 0.004), 0x2a2a2a);
    p.box(0.1, 0.025, 0.02, -0.3, 0.78, s * (HW + 0.01), CHROME);
    p.box(3.0, 0.018, 0.012, -0.05, 0.7, s * (HW + 0.006), CHROME);
    p.box(0.06, 0.03, 0.012, 1.25, 0.66, s * (HW + 0.006), 0xe0a030);               // zijknipperlicht
  }
  mirror(p, 0.62, 0.98, 0.78); mirror(p, 0.62, 0.98, -0.78);
  for (const x of WX) for (const z of [0.635, -0.635]) wheel(p, x, z, 0.29, 0.165, 0xb8bab4);
  await save(kombi ? "trabant601k" : "trabant601", [p, plate("PlateF", 1.825, 0.37), plate("PlateR", -1.83, 0.5)]);
}

// Wartburg 353: L 4,22 · B 1,64 · H 1,41 m
async function wartburg() {
  const p = new Part("Body");
  const WX = [1.2, -1.25], HW = 0.81;
  p.ext([...archBottom(-2.08, 2.06, 0.3, WX, 0.31, 0.38), [2.11, 0.45], [2.1, 0.72], [1.98, 0.8], [0.8, 0.84], [-1.3, 0.86], [-2.04, 0.84], [-2.12, 0.72], [-2.12, 0.42]], HW * 2, 0, "paint", 0.03);
  wells(p, 4.0, 1.2, 0.22, 0.72);
  p.ext([[0.78, 0.84], [0.18, 1.36], [-0.88, 1.37], [-1.34, 0.86]], 1.44, 0, "paint", 0.02);
  p.ext([[0.66, 0.89], [0.16, 1.31], [-0.84, 1.32], [-1.24, 0.9]], 1.475, GLASS);
  p.box(0.07, 0.44, 1.48, -0.36, 1.1, 0, 0, "paint", 0, 0, 0.04);
  const ws = slopeGlass(p, 0.74, 0.87, 0.2, 1.33, 1.34);
  slopeGlass(p, -1.31, 0.89, -0.9, 1.34, 1.32);
  for (const z of [0.3, -0.25]) p.box(0.012, 0.42, 0.015, 0.7, 0.96, z, RUBBER, "lam", 0, 0, ws.a - Math.PI / 2 + 0.9);
  p.box(1.06, 0.035, 1.42, -0.35, 1.385, 0, 0, "paint");
  for (const s of [1, -1]) { p.box(1.1, 0.02, 0.02, -0.35, 1.37, s * 0.725, CHROME); for (const [x1, y1, x2, y2] of [[0.7, 0.88, 0.17, 1.33], [-0.86, 1.34, -1.3, 0.88]]) p.box(Math.hypot(x2 - x1, y2 - y1), 0.015, 0.015, (x1 + x2) / 2, (y1 + y2) / 2, s * 0.74, CHROME, "lam", 0, 0, Math.atan2(y2 - y1, x2 - x1)); }
  // brede grille met horizontale chroomlatten, koplampen in vierkante omlijsting
  p.box(0.04, 0.2, 1.1, 2.105, 0.6, 0, 0x2a2c2a);
  for (let i = 0; i < 5; i++) p.box(0.045, 0.012, 1.06, 2.11, 0.51 + i * 0.04, 0, CHROME);
  p.box(0.03, 0.05, 0.1, 2.125, 0.6, 0, 0xd8c070);                                  // embleem
  for (const z of [0.64, -0.64]) { p.box(0.05, 0.21, 0.23, 2.1, 0.6, z, CHROME); roundLamp(p, 2.1, 0.6, z, 0.075); p.box(0.03, 0.06, 0.14, 2.1, 0.43, z, 0xe0a030); }
  p.box(0.08, 0.08, 1.66, 2.13, 0.37, 0, CHROME); p.box(0.08, 0.08, 1.66, -2.15, 0.4, 0, CHROME);
  for (const z of [0.3, -0.3]) p.box(0.1, 0.14, 0.06, 2.15, 0.4, z, RUBBER);        // bumperhoorns
  for (const z of [0.6, -0.6]) { p.box(0.04, 0.15, 0.26, -2.12, 0.68, z, 0xa81c18); p.box(0.042, 0.05, 0.26, -2.122, 0.57, z, 0xd88a20); }
  p.box(0.02, 0.04, 0.5, -2.13, 0.8, 0, CHROME);                                     // kofferbakgreep
  p.cyl(0.025, 0.025, 0.16, 6, -2.18, 0.28, 0.45, 0x3a3a3a, "lam", "x");
  for (const s of [1, -1]) {
    for (const x of [0.72, -0.38, -1.32]) p.box(0.012, 0.5, 0.01, x, 0.62, s * (HW + 0.004), 0x2a2a2a);
    p.box(3.9, 0.025, 0.012, 0, 0.7, s * (HW + 0.008), CHROME);
    p.box(3.6, 0.02, 0.012, 0, 0.36, s * (HW + 0.006), CHROME);                       // dorpellijst
    for (const x of [0.55, -0.55]) p.box(0.1, 0.025, 0.02, x, 0.78, s * (HW + 0.01), CHROME);
  }
  mirror(p, 0.72, 0.96, 0.86); mirror(p, 0.72, 0.96, -0.86);
  for (const x of WX) for (const z of [0.66, -0.66]) wheel(p, x, z, 0.31, 0.18);
  await save("wartburg353", [p, plate("PlateF", 2.185, 0.27, 0.45), plate("PlateR", -2.175, 0.56, 0.45)]);
}

// Barkas B1000 (Kleinbus): L 4,51 · B 1,85 · H 1,92 m. Tweekleurig: lak + crème dak.
async function barkas() {
  const p = new Part("Body");
  const WX = [1.25, -1.15], HW = 0.92, CREAM = 0xe6e0cc;
  p.ext([...archBottom(-2.25, 2.2, 0.3, WX, 0.32, 0.4), [2.26, 0.52], [2.25, 1.0], [2.15, 1.08], [-2.25, 1.08]], HW * 2, 0, "paint", 0.03);
  wells(p, 4.2, 1.3, 0.24, 0.78);
  p.ext([[2.15, 1.08], [1.92, 1.86], [-2.2, 1.88], [-2.25, 1.08]], HW * 2 - 0.02, CREAM, "lam", 0.03);
  const ws = slopeGlass(p, 2.16, 1.14, 1.95, 1.8, 1.62, 0.016);
  for (const z of [0.4, -0.35]) p.box(0.012, 0.4, 0.015, 2.1, 1.25, z, RUBBER, "lam", 0, 0, ws.a - Math.PI / 2 + 0.6);
  for (const s of [1, -1]) {
    const zz = s * (HW + 0.002);
    [[1.95, 1.15], [1.05, 0.25], [0.12, -0.72], [-0.85, -1.6], [-1.72, -2.12]].forEach(([a, b]) => p.box(a - b - 0.08, 0.56, 0.02, (a + b) / 2, 1.45, zz, GLASS));
    p.box(4.4, 0.03, 0.015, 0, 1.08, zz, CHROME);
    p.box(0.012, 0.95, 0.012, 1.08, 0.75, s * (HW + 0.006), 0x2a2a2a); if (s > 0) { p.box(0.012, 0.95, 0.012, 0.15, 0.75, HW + 0.006, 0x2a2a2a); p.box(0.012, 0.95, 0.012, -0.9, 0.75, HW + 0.006, 0x2a2a2a); p.box(2.0, 0.02, 0.02, -0.4, 1.9, HW - 0.05, 0x555555); }
    p.box(0.1, 0.025, 0.02, 0.95, 0.9, s * (HW + 0.012), CHROME);
  }
  // voorkant: ronde koplampen, grille met B
  p.box(0.03, 0.22, 1.0, 2.255, 0.72, 0, 0x2e302e);
  for (let i = 0; i < 4; i++) p.box(0.035, 0.012, 0.96, 2.262, 0.64 + i * 0.05, 0, CHROME);
  p.box(0.02, 0.07, 0.08, 2.27, 0.92, 0, CHROME);
  for (const z of [0.7, -0.7]) { roundLamp(p, 2.24, 0.75, z, 0.085); p.box(0.03, 0.05, 0.12, 2.26, 0.55, z, 0xe0a030); }
  p.box(0.08, 0.09, 1.86, 2.29, 0.36, 0, GREY); p.box(0.08, 0.09, 1.86, -2.29, 0.36, 0, GREY);
  p.box(0.012, 0.6, 1.5, -2.255, 1.45, 0, GLASS); p.box(0.015, 0.75, 0.012, -2.26, 0.7, 0, 0x2a2a2a);
  for (const z of [0.78, -0.78]) p.box(0.04, 0.2, 0.12, -2.255, 0.75, z, 0xa81c18);
  mirror(p, 1.95, 1.4, 0.98); mirror(p, 1.95, 1.4, -0.98);
  for (const x of WX) for (const z of [0.74, -0.74]) wheel(p, x, z, 0.32, 0.19);
  await save("barkas_b1000", [p, plate("PlateF", 2.335, 0.47), plate("PlateR", -2.335, 0.55)]);
}

// Tatra KT4D: twee bakken met geleding, L 18,1 · B 2,2 · H 3,1 m. Stroomafnemer als losse node; lijnbord "Dest".
async function tatra() {
  const CREAM = 0xe8d8a0, ORANGE = 0xd26a1e, ROOF = 0xbab6aa, DARK = 0x222a30, UNDER = 0x262624, FRAME = 0x6a5a40;
  const half = (name, x0, front) => {
    const p = new Part(name, [x0, 0, 0]);
    const L = 8.6, W = 2.18, sg = front ? 1 : -1, xe = sg * L / 2;
    const f = front ? 0.25 : 0;
    p.ext([[-L / 2, 0.45], [L / 2, 0.45], [L / 2 + f * 0.2, 1.25], [-L / 2, 1.25]].map(([x, y]) => [sg * x, y]), W, ORANGE, "lam", 0.03);
    p.ext([[-L / 2, 1.25], [L / 2 + f * 0.2, 1.25], [L / 2 - f, 2.95], [-L / 2, 2.95]].map(([x, y]) => [sg * x, y]), W, CREAM, "lam", 0.03);
    p.box(L - 0.2, 0.16, W - 0.24, 0, 3.03, 0, ROOF); p.box(L - 0.1, 0.06, W - 0.06, 0, 2.97, 0, 0xd8cfb0);
    p.box(1.6, 0.25, 1.2, front ? -1.6 : 1.2, 3.2, 0, 0x8a877e);                   // dakkasten
    for (const vx of [-2.6, 0.2, 2.8]) p.box(0.5, 0.1, 0.5, vx, 3.15, 0, 0x9a978e); // ventilatoren
    for (const s of [1, -1]) {
      const zz = s * (W / 2 + 0.01);
      for (let i = 0; i < 6; i++) {
        const x = -3.6 + i * 1.32;
        if (i === 1 || i === 4) {                                                // vouwdeuren met ruiten en treden
          p.box(1.04, 2.28, 0.03, x, 1.6, zz, 0x5a5e5a);
          for (const dx of [-0.25, 0.25]) { p.box(0.42, 0.95, 0.04, x + dx, 2.05, s * (W / 2 + 0.014), DARK); p.box(0.42, 0.55, 0.04, x + dx, 1.05, s * (W / 2 + 0.014), DARK); }
          p.box(0.02, 2.2, 0.05, x, 1.6, s * (W / 2 + 0.018), RUBBER);
          p.box(0.9, 0.06, 0.2, x, 0.42, s * (W / 2 - 0.05), 0x3a3a3a);
        } else {
          p.box(1.12, 0.98, 0.03, x, 2.05, zz, FRAME);
          p.box(1.04, 0.62, 0.04, x, 1.92, s * (W / 2 + 0.014), DARK);              // onderruit
          p.box(1.04, 0.26, 0.04, x, 2.4, s * (W / 2 + 0.014), 0x30383e);          // klapraampje
        }
      }
      p.box(L, 0.05, 0.03, 0, 1.25, s * (W / 2 + 0.012), 0xb04a10);
      p.box(L, 0.04, 0.03, 0, 2.6, s * (W / 2 + 0.016), 0xd0c38a);
      p.box(L - 0.4, 0.15, 0.04, 0, 0.5, s * (W / 2 + 0.01), UNDER);                // schort
    }
    if (front) {
      const fw = slopeGlass(p, L / 2 + 0.05, 1.5, L / 2 - 0.2, 2.7, 1.9, 0.02);
      p.box(0.025, 1.25, 0.04, L / 2 - 0.06, 2.1, 0, RUBBER, "lam", 0, 0, fw.a - Math.PI / 2);
      p.box(0.04, 0.32, 1.4, xe + 0.12, 2.78, 0, 0x1d1d1d);
      for (const z of [0.7, -0.7]) { p.cyl(0.14, 0.14, 0.04, 14, xe + 0.06, 0.95, z, CHROME, "lam", "x"); p.cyl(0.11, 0.11, 0.06, 14, xe + 0.08, 0.95, z, 0xfff0c0, "glow", "x"); p.box(0.04, 0.08, 0.14, xe + 0.07, 0.72, z, 0xe0a030); }
      // chroom-V op de neus, bumper en koppeling
      for (const s of [1, -1]) p.box(0.03, 0.04, 1.0, xe + 0.07, 1.18, s * 0.45, CHROME, "lam", 0, s * 0.18, 0);
      p.box(0.12, 0.14, 2.0, xe + 0.12, 0.55, 0, 0x2a2a2a); p.box(0.35, 0.18, 0.3, xe + 0.3, 0.55, 0, 0x333333);
    } else {
      p.box(0.05, 1.0, 1.6, xe - 0.01, 2.0, 0, DARK); p.box(0.04, 0.24, 1.0, xe - 0.03, 2.78, 0, 0x1d1d1d);
      for (const z of [0.8, -0.8]) { p.box(0.04, 0.16, 0.16, xe - 0.02, 0.95, z, 0xa81c18); p.box(0.04, 0.08, 0.16, xe - 0.02, 0.78, z, 0xe0a030); }
      p.box(0.12, 0.14, 2.0, xe - 0.1, 0.55, 0, 0x2a2a2a);
    }
    // draaistellen met zijframes en wielen
    for (const bx of [-2.7, 2.7]) { p.box(2.0, 0.3, 1.5, bx, 0.34, 0, UNDER); for (const z of [0.82, -0.82]) p.box(2.1, 0.18, 0.06, bx, 0.36, z, 0x3a3a38); for (const wx of [-0.6, 0.6]) for (const z of [0.72, -0.72]) { p.cyl(0.33, 0.33, 0.08, 16, bx + wx, 0.33, z, 0x333331, "lam", "z"); p.cyl(0.14, 0.14, 0.1, 8, bx + wx, 0.33, z, 0x555552, "lam", "z"); } }
    return p;
  };
  const A = half("SectionA", 4.55, true), B = half("SectionB", -4.55, false);
  const joint = new Part("Joint"); joint.box(0.5, 2.3, 1.9, 0, 1.75, 0, 0x2a2a28); for (let i = 0; i < 6; i++) joint.box(0.52, 0.03, 1.92, 0, 0.75 + i * 0.4, 0, 0x1a1a1a); joint.box(0.6, 0.15, 2.0, 0, 3.0, 0, ROOF);
  // lijnbord boven de voorruit (het spel zet er een lijnnummer op)
  const dest = new Part("Dest", [9.0, 2.78, 0]); dest.box(0.03, 0.22, 1.0, 0, 0, 0, 0xe8e2c8);
  // pantograaf (schaar) op de voorste bak
  const pg = new Part("Pantograph", [4.0, 3.13, 0]);
  pg.box(1.4, 0.12, 1.0, 0, 0.06, 0, 0x55534e);
  for (const z of [0.38, -0.38]) { pg.box(0.06, 1.45, 0.06, -0.33, 0.78, z, 0x3a3a3a, "lam", 0, 0, -0.42); pg.box(0.06, 1.45, 0.06, 0.33, 0.78, z, 0x3a3a3a, "lam", 0, 0, 0.42); pg.box(0.06, 1.45, 0.06, -0.33, 2.08, z, 0x3a3a3a, "lam", 0, 0, 0.42); pg.box(0.06, 1.45, 0.06, 0.33, 2.08, z, 0x3a3a3a, "lam", 0, 0, -0.42); }
  pg.box(0.12, 0.06, 1.6, 0, 2.72, 0, 0x777777);
  await save("tatra_kt4d", [A, B, joint, dest, pg]);
}

const only = process.argv[2];
if (!only || only === "office") { await telefoon(); await typemachine(); await bureaulamp(); await stempel(); await asbak(); await koffiekop(); }
if (!only || only === "cars") { await trabant(false); await trabant(true); await wartburg(); await barkas(); await tatra(); }
console.table(report.map(([n, t]) => ({ model: n, driehoeken: t })));
