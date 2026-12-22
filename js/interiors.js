// ===================== 3D: kleine binnenruimtes (fase 3D) =====================
// Elke ruimte is een doos met een vaste camera, PS2-materialen en tikbare plekken (spots).
// buildInterior(kind, data, M) → { scene, cam, spots:[{key,label,anchor,obj}], update(t,dt), resize(aspect) }
import { crown } from "./boom.js";   // E5
import * as THREE from "three";
import { faceFor } from "./faces.js";
import { animate } from "./anim.js";
import { paint, anonFace, castFace, dressFor, setHead, setNear, figEra } from "./figs.js";   // G4
import { instance, furn } from "./assets.js";
import { photoMat } from "./photo.js";   // E7
import { lam, mat, box, cyl, tex, tm, plane, room, klaar, hout, verf, deur, raam, radiator, aan, lijst, landschap, kalender, pak, blik, pot, fles, pils, kop, rij, ordners, stelling, tafel, stoel, UIT } from "./kamer.js";   // E7: bouwdelen

function seeded(s) { return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
function label(text, w = 128, h = 32, bg = "#e6dec6", fg = "#1d1d1d", font = "bold 16px Arial") {
  return tex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = font; g.textAlign = "center"; g.textBaseline = "middle"; String(text).split("\n").forEach((l, i, a) => g.fillText(l, w / 2, h / 2 + (i - (a.length - 1) / 2) * 18)); });
}

// figuur in een binnenruimte, rechtop met armen omlaag
const AX = new THREE.Vector3(1, 0, 0);
export function figure(M, name, x, z, ry = 0, h = 1.68, o = {}) {
  if (o.kid && h === 1.68) h = 1.42;   // B3b: Jens (13 in 1989) is een kind
  if (o.teen && h === 1.68) h = 1.64;   // B4: Jens in 1992 (16/17): bijna volwassen
  const f = instance(M, name); if (!f) return fallbackFig(x, z, ry, h);
  // 22 dec (Sam: „je ziet soms nog de oude modellen“): altijd een eigen hoofd, gewone kleren en een rustige houding
  const ch = o.ch || figEra(), key = o.n || name + ":" + x + ":" + z, fc = castFace({ ...o, n: key, face: typeof o.face === "string" ? faceFor(o.face, ch) : o.face, age: o.age || (o.n ? 0 : name === "fig_vrouw" ? 57 : 0) }, key, name, ch);
  const cp = dressFor(fc, name, ch); if (cp) paint(f, name, cp);   // G4: kleding van de cast per Akte
  setHead(f, fc); setNear(f, true);
  f.scale.setScalar(h / 1.75);   // Quaternius-figuren zijn ±1,75 m (in de wijk ×0,78)
  const g = new THREE.Group(); g.add(f);
  if (o.still) ["UpperArmL", "UpperArmR"].forEach(n => { const b = f.getObjectByName(n); if (b) b.rotateOnAxis(AX, -1.3); });   // portret
  else { const A = g.userData.A = animate(f, name); A.play("idle", 0, 0.9 + Math.random() * 0.2); A.update(0.01); }
  g.position.set(x, 0, z); g.rotation.y = ry; g.userData.figName = name; g.userData.faceId = o.face && fc ? fc.id : null; return g;   // R1: de regie vindt wie er al staat
}
function fallbackFig(x, z, ry, h) {
  const g = new THREE.Group(); const c = mat(0x4a4a52);
  g.add(box(0.42, h * 0.38, 0.24, c, 0, h * 0.58, 0)); g.add(box(0.3, h * 0.46, 0.2, mat(0x2e2e34), 0, h * 0.23, 0));
  const hd = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13, 0), mat(0xd8b89a)); hd.position.y = h * 0.88; g.add(hd);
  g.position.set(x, 0, z); g.rotation.y = ry; return g;
}

// behang: „streep“ (jaren 50/60), „ring“ (jaren 70), „bloem“ (jaren 80), „ruw“ (overgeverfd Raufaser)
const behang = (soort, a, b, c = b) => tex(256, 256, (g, w, h) => {
  g.fillStyle = a; g.fillRect(0, 0, w, h); const R = seeded(17);
  if (soort === "streep") for (let x = 0; x < w; x += 32) { g.fillStyle = b; g.globalAlpha = 0.5; g.fillRect(x, 0, 12, h); g.globalAlpha = 0.9; g.fillRect(x + 21, 0, 1.5, h); g.globalAlpha = 1; for (let y = (x / 32 % 2) * 32 + 16; y < h; y += 64) { g.fillStyle = c; for (let k = 0; k < 5; k++) { const q = k * 1.257; g.beginPath(); g.ellipse(x + 22 + Math.cos(q) * 3.4, y + Math.sin(q) * 3.4, 2.6, 2.6, 0, 0, 7); g.fill(); } } }
  if (soort === "ring") for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) [[27, b], [21, a], [16, c], [9, a], [5, b]].forEach(([r, k]) => { g.fillStyle = k; g.beginPath(); g.ellipse(x * 64 + 32, y * 64 + 32, r, r * 1.08, 0, 0, 7); g.fill(); });
  if (soort === "bloem") for (let i = 0; i < 16; i++) { const x = (i % 4) * 64 + 32 + (Math.floor(i / 4) % 2) * 32, y = Math.floor(i / 4) * 64 + 32; [0, w].forEach(dx => { g.strokeStyle = c; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - dx, y + 26); g.quadraticCurveTo(x - dx - 8, y + 12, x - dx, y); g.stroke(); g.fillStyle = c; g.beginPath(); g.ellipse(x - dx - 7, y + 15, 7, 2.8, 0.7, 0, 7); g.fill(); g.fillStyle = b; for (let k = 0; k < 6; k++) { const q = k * 1.047; g.beginPath(); g.ellipse(x - dx + Math.cos(q) * 6, y + Math.sin(q) * 6, 5, 3.2, q, 0, 7); g.fill(); } g.fillStyle = a; g.beginPath(); g.arc(x - dx, y, 2.6, 0, 7); g.fill(); }); }
  if (soort === "ruw") for (let i = 0; i < 1500; i++) { g.fillStyle = R() > 0.5 ? "rgba(255,255,255,.16)" : "rgba(60,50,30,.09)"; g.fillRect(R() * w, R() * h, 2 + R() * 4, 1.4 + R() * 1.6); }
}, [3, 2]);
const kleed = (w, d, a, b, x, z, r = 0) => { const p = plane(w, d, tm(tex(256, Math.round(256 * d / w), (g, W, H) => { g.fillStyle = a; g.fillRect(0, 0, W, H); g.strokeStyle = b; g.lineWidth = 7; g.strokeRect(12, 12, W - 24, H - 24); g.lineWidth = 2; g.strokeRect(22, 22, W - 44, H - 44); g.fillStyle = b; for (let y = 40; y < H - 30; y += 26) for (let q = 40; q < W - 30; q += 26) { g.save(); g.translate(q, y); g.rotate(0.785); g.fillRect(-5, -5, 10, 10); g.restore(); } for (let i = 0; i < H; i += 3) { g.fillStyle = "rgba(0,0,0,.05)"; g.fillRect(0, i, W, 1); } })), x, 0.006, z); p.rotation.set(-Math.PI / 2, 0, r); return p; };
const buffet = (M, o) => furn(M, "vintage_cabinet_01", { tint: 0xffe8d0, licht: 2.6, ...o });


// W2a: wat er op tafel staat (home.js tableFor). Tafelblad op y 0.77, tafel 1.1 × 0.8.
function tableTop(T, items) {
  const add = o => { T.add(o); return o; }, white = mat(0xf0ece0);
  const plate = (x, z) => { add(cyl(0.12, 0.1, 0.02, white, x, 0.785, z, 14)); };
  items.forEach(k => {
    if (k === "plates") [[-0.32, 0], [0.32, 0], [0, 0.26]].forEach(([x, z]) => plate(x, z));
    else if (k === "plate1") plate(0.1, 0.12);
    else if (k === "bread") { add(box(0.3, 0.02, 0.18, mat(0x8a6a3a), 0.05, 0.785, -0.22)); add(box(0.18, 0.08, 0.1, mat(0xa87a40), 0.0, 0.83, -0.22)); }
    else if (k === "sausage") add(cyl(0.035, 0.035, 0.16, mat(0xb85a50), 0.2, 0.81, -0.2, 8)).rotation.z = Math.PI / 2;
    else if (k === "jar") add(cyl(0.05, 0.05, 0.14, lam({ color: 0x8aa860, transparent: true, opacity: 0.8 }), -0.2, 0.84, -0.24, 10));
    else if (k === "pot") { add(cyl(0.13, 0.11, 0.12, mat(0x7a7a74), 0, 0.83, -0.05, 12)); add(cyl(0.12, 0.12, 0.01, mat(0x8a5a30), 0, 0.89, -0.05, 12)); }
    else if (k === "fish") add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), mat(0xa89a6a))).position.set(0, 0.82, -0.04);
    else if (k === "goose") { const g = add(new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), mat(0xa86a30))); g.scale.set(1.3, 0.7, 1); g.position.set(0, 0.84, -0.04); }
    else if (k === "cake") add(cyl(0.12, 0.12, 0.07, mat(0xd8a858), 0.22, 0.81, -0.22, 12));
    else if (k === "pizza") add(cyl(0.15, 0.15, 0.015, mat(0xc85a30), 0, 0.79, -0.05, 14));
    else if (k === "coffee") add(cyl(0.05, 0.05, 0.12, mat(0x6a3a1a), 0.22, 0.83, -0.24, 10));
    else if (k === "bottle" || k === "bottleM") add(cyl(0.035, 0.04, 0.26, lam({ color: k === "bottleM" ? 0xf4f2ea : 0x2a5a2a }), -0.3, 0.9, -0.24, 8));
    else if (k === "candle") { add(cyl(0.02, 0.02, 0.14, mat(0xf0e8d0), 0.0, 0.84, 0.0, 6)); const f = add(new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffc040 }))); f.position.set(0, 0.92, 0); const L = new THREE.PointLight(0xffa040, 0.8, 2); L.position.set(0, 1.0, 0); T.add(L); }
    else if (k === "fruitO" || k === "fruitY") for (let i = 0; i < 4; i++) { const f = add(new THREE.Mesh(new THREE.SphereGeometry(k === "fruitO" ? 0.04 : 0.03, 6, 5), mat(k === "fruitO" ? 0x7a9a3a : 0xe8c838))); if (k === "fruitY") f.scale.set(2.6, 0.8, 0.8); f.position.set(0.25 + (i % 2) * 0.06, 0.81 + Math.floor(i / 2) * 0.05, -0.2 + i * 0.02); }
  });
}

// ---------- F5.4: missie-ruimtes en verplaatsbare voorwerpen ----------
// elk voorwerp: { g, part (wat beweegt), move: { p:[dx,dy,dz], r:[rx,ry,rz] } (lokaal, t.o.v. thuis), top (hoogte label) }
// E7: opnieuw ingericht. dress(S, M, O, data): M = modellen, O = de opgave (welke voorwerpen er al staan)
const heeft = (O, t) => (O.props || []).some(p => p.type === t);
const dag = data => !data || !data.tod || !/night|evening|dusk/.test(data.tod);
const OPROOM = {
  church: { out: "church", r: () => ({ w: 4.6, d: 4.4 }) },
  lake: { out: "lake", r: () => ({ w: 4.6, d: 4.2 }) },
  garden: { out: "garden", r: () => ({ w: 4.6, d: 4.2 }) },   // W2c: de volkstuin
  // B4 (1992): de rij voor de Behörde, de leeszaal, een café in Schöneberg
  authority: { out: "authority", r: () => ({ w: 4.8, d: 4.4 }) },
  reading: { r: () => ({ tl: true, w: 5.6, d: 5.0, h: 3.4, wall: 0xd6d0ba, floor: ["linob", 0.9, 0xb8c0b8], ceil: 0xdedacc, plint: 0x6a5238, bulb: 0xf4efe0, bulbI: 3.2, amb: 0xb4ae9c, ambI: 0.75, door: { kind: "glad", color: 0xb8a888 } }),
    dress: (S, M) => { const wood = 0xd8b48c, green = lam({ color: 0x2e6a3e, emissive: 0x0e2a14, flatShading: false }), gr = lam({ color: 0x8a8a80, flatShading: false });
      [-1.1, 0.9].forEach(z => { const t = tafel(4.4, 0.9, 0.785, wood);
        [-1.4, 0, 1.4].forEach(x => { if (z < 0) return; t.add(cyl(0.07, 0.09, 0.03, lam({ color: 0x2a2a26 }), x, 0.8, -0.3, 14), cyl(0.01, 0.01, 0.32, gr, x, 0.96, -0.3, 8), cyl(0.05, 0.13, 0.12, green, x, 1.14, -0.24, 18));
          const L = new THREE.PointLight(0xffe6a8, 0.5, 2.2, 1.6); L.position.set(x, 1.0, -0.2); S.add(L); L.position.z += z;
          for (let k = 0; k < 3; k++) t.add(box(0.3, 0.025, 0.22, mat(k === 1 ? 0xc8a868 : 0xd8c088), x + 0.35 + k * 0.03, 0.8 + k * 0.026, 0.05)); });
        t.position.set(0, 0, z); S.add(klaar(t)); });
      [-1.7, -0.3, 1.1].forEach(x => { const c = stoel(M, x, 1.62, Math.PI, 0xb08858); if (c) S.add(c); });
      [-1.35, 1.35].forEach(x => aan(S, raam({ w: 1.3, h: 1.5, y: 1.0, view: "nieuw", rad: true }), "achter", x));
      const clk = new THREE.Group(); clk.add(cyl(0.2, 0.2, 0.04, lam({ color: 0x3a3a36, flatShading: false }), 0, 0, 0, 28), cyl(0.18, 0.18, 0.042, lam({ color: 0xf0ece0, flatShading: false }), 0, 0.002, 0, 28)); for (let i = 0; i < 12; i++) { const a = i * 0.5236; clk.add(box(0.01, 0.003, 0.03, mat(0x111111), Math.sin(a) * 0.15, 0.024, Math.cos(a) * 0.15)); } clk.add(box(0.014, 0.003, 0.1, mat(0x111111), 0, 0.026, -0.05), box(0.09, 0.003, 0.012, mat(0x111111), 0.045, 0.026, 0)); clk.rotation.x = Math.PI / 2; clk.position.set(0, 2.5, -2.44); S.add(klaar(clk));
      for (let i = 0; i < 3; i++) { const q = stelling({ w: 1.2, h: 2.4, d: 0.36, n: 6, rug: true }); for (let k = 0; k < 5; k++) q.add(ordners(1.12, q.userData.y(k), 0, i * 7 + k, 0.06)); q.position.set(-2.56, 0, -1.6 + i * 1.3); q.rotation.y = Math.PI / 2; S.add(klaar(q)); } } },
  cafe: { r: () => ({ w: 4.4, d: 4.0, h: 2.9, wall: 0xdccfae, low: { h: 0.95, tex: ["panel", 1.0, 0xe0c8a8, 0.6], sy: 1.9, rand: 0.05 }, floor: ["check", 1.5], ceil: 0xe0dac8, lamp: "bol", bulb: 0xfff2d8, bulbI: 3.4, amb: 0xc4bca8, ambI: 0.8 }),
    dress: (S, M, O, data) => { aan(S, raam({ w: 2.3, h: 1.45, y: 0.95, view: "gevel", nacht: !dag(data), net: "half", boven: false, koz: 0x5a4230 }), "achter", 0.2);
      [[-0.2, -0.8], [1.5, 0.6]].forEach(([x, z]) => { const g = new THREE.Group(), iron = lam({ color: 0x2a2a28, flatShading: false }); g.add(cyl(0.34, 0.34, 0.025, lam({ color: 0xe4e0d4, flatShading: false }), 0, 0.74, 0, 28), cyl(0.345, 0.345, 0.012, lam({ color: 0xa88848, flatShading: false }), 0, 0.735, 0, 28), cyl(0.025, 0.03, 0.72, iron, 0, 0.37, 0, 10), cyl(0.05, 0.22, 0.04, iron, 0, 0.02, 0, 16), kop(0.12, 0.752, 0.05), kop(-0.14, 0.752, -0.08)); g.position.set(x, 0, z); S.add(klaar(g)); });
      [[-0.85, -0.95, -1.4], [0.45, -0.95, 1.4], [1.75, 1.2, 2.9]].forEach(([x, z, r]) => { const c = stoel(M, x, z, r, 0x7a4a2c); if (c) S.add(c); });
      const b = new THREE.Group(); b.add(box(1.4, 0.96, 0.5, photoMat("panel", 1.2, 0.55, { tint: 0xe8cfa8 }), 0, 0.48, 0), box(1.5, 0.05, 0.6, hout(), 0, 0.985, 0), box(0.42, 0.34, 0.34, lam({ color: 0xb8bab8, flatShading: false }), -0.35, 1.18, 0), box(0.38, 0.05, 0.05, mat(0x2a2a28), -0.35, 1.2, 0.19)); [-0.45, -0.25].forEach(x => b.add(cyl(0.02, 0.02, 0.1, mat(0x1a1a1a), x, 1.12, 0.21, 8))); [0.1, 0.24, 0.38].forEach(x => b.add(kop(x, 1.01, 0.05))); b.position.set(-1.45, 0, 1.4); b.rotation.y = 0; S.add(klaar(b));
      const p = lijst(0.5, 0.7, landschap); p.position.y = 1.75; aan(S, p, "links", -0.6); } },
  cellar: { r: () => ({ w: 4.2, d: 4.0, h: 2.3, wallMat: photoMat("brick", 2.6, 1.45, { tint: 0xfff8ea, n: 1 }), floor: ["conc", 1.8, 0xc8c0b4], ceil: 0x7a7468, plint: null, lamp: "kaal", bulb: 0xffcf88, bulbI: 4.6, amb: 0x8a8272, ambI: 0.85, door: { kind: "staal", color: 0x4a4e48 } }),
    dress: (S, M) => { const g = new THREE.Group(), pijp = lam({ color: 0x8a7a68, flatShading: false }), wit = lam({ color: 0xb8b2a2, flatShading: false }); [[0.055, 2.14, -1.82, pijp], [0.035, 2.2, -1.66, wit]].forEach(([r, y, z, m]) => { const p = cyl(r, r, 4.1, m, 0, y, z, 10); p.rotation.z = Math.PI / 2; g.add(p); [-1.3, 0.2, 1.6].forEach(x => { const f = cyl(r * 1.35, r * 1.35, 0.05, m, x, y, z, 10); f.rotation.z = Math.PI / 2; g.add(f); }); }); g.add(cyl(0.055, 0.055, 2.2, pijp, -2.0, 1.1, -1.82, 10));
      S.add(klaar(g)); const ld = furn(M, "wooden_ladder", { p: [-1.75, 0, 1.5], r: 1.3, s: 0.8 }); if (ld) S.add(ld); const k = furn(M, "wooden_crate_01", { p: [1.75, 0, 1.6], r: 1.7, s: 0.75 }); if (k) S.add(k); const cb = furn(M, "cardboard_box_01", { p: [1.72, 0.26, 1.6], r: 1.4, s: 0.8 }); if (cb) S.add(cb); } },
  office: { r: () => ({ tl: true, w: 4.4, d: 4.0, h: 2.9, wall: 0xc6c0a4, low: { h: 1.25, color: 0x8c906c, line: 0x5a5c44 }, floor: ["linob", 0.9], ceil: 0xd0cab6, bulbI: 4, ambI: 0.6, door: { kind: "glad", color: 0x9a7a54 } }),
    dress: (S, M, O, data) => { aan(S, raam({ w: 1.15, h: 1.35, y: 0.98, view: "hof", nacht: !dag(data), winter: data && data.winter, gordijn: 0x8a7a4a, net: true, rad: true }), "achter", -1.0);
      const k = lijst(0.62, 0.44, (g, w, h) => { g.fillStyle = "#e2d9b8"; g.fillRect(0, 0, w, h); const R = seeded(12); g.strokeStyle = "#a89a72"; g.lineWidth = 1.4; for (let i = 0; i < 26; i++) { g.beginPath(); g.moveTo(R() * w, R() * h); g.lineTo(R() * w, R() * h); g.stroke(); } g.strokeStyle = "#6a8aa0"; g.lineWidth = 6; g.beginPath(); g.moveTo(0, h * 0.55); g.bezierCurveTo(w * 0.3, h * 0.4, w * 0.5, h * 0.8, w, h * 0.62); g.stroke(); g.strokeStyle = "#a83428"; g.lineWidth = 3; g.beginPath(); g.moveTo(w * 0.42, 0); g.bezierCurveTo(w * 0.3, h * 0.4, w * 0.5, h * 0.6, w * 0.44, h); g.stroke(); }); k.position.y = 1.85; aan(S, k, "achter", 0.55);
      const c = lijst(0.3, 0.4, kalender("", 0), 0x6a5a44); c.position.y = 1.75; aan(S, c, "achter", 1.5);
      const q = stelling({ w: 1.0, h: 1.95, d: 0.36, n: 5, staal: false, tint: 0xd0a878, rug: true }); for (let i = 0; i < 4; i++) q.add(ordners(0.92, q.userData.y(i), 0, 40 + i, 0.12)); q.position.set(1.97, 0, 0.85); q.rotation.y = -Math.PI / 2; S.add(klaar(q));
      if (!heeft(O, "desk")) { const d = furn(M, "metal_office_desk", { p: [-0.75, 0, -1.42], s: [0.72, 0.97, 0.7], tint: 0xc8b898 }); if (d) S.add(d); const b = new THREE.Group(); b.add(box(0.3, 0.02, 0.22, mat(0xd8c088), 0, 0.775, 0), box(0.28, 0.02, 0.21, mat(0xc8a868), 0.02, 0.795, 0.01), cyl(0.045, 0.045, 0.1, mat(0x3a3a36), 0.32, 0.815, -0.06, 12)); [0, 1, 2].forEach(i => { const p = cyl(0.004, 0.004, 0.16, mat([0x8a2a22, 0x2a4a7a, 0xc8a838][i]), 0.31 + i * 0.012, 0.88, -0.06, 6); p.rotation.z = (i - 1) * 0.15; b.add(p); }); b.position.set(-0.95, 0, -1.4); S.add(klaar(b)); const t = instance(M, "telefoon"); if (t) { t.position.set(-0.32, 0.77, -1.45); t.rotation.y = 0.2; S.add(t); } }
      const st = stoel(M, -1.75, 1.35, 2.2, 0x8a6a48); if (st) S.add(st); } },
  store: { r: () => ({ tl: true, w: 4.6, d: 4.2, h: 2.8, wall: 0xd0ccba, low: { h: 1.5, tex: ["wtile", 1.5, 0xf0efe6], line: 0x8a8a7c }, floor: ["conc", 2.0, 0xe0dace], ceil: 0xd4d0c2, bulb: 0xeef4ff, bulbI: 3.2, amb: 0xb0b4b0, ambI: 0.7, door: { kind: "staal", color: 0x7a8078 } }),
    dress: (S, M) => { [[-2.0, 0.55, Math.PI / 2], [2.02, -0.25, -Math.PI / 2]].forEach(([x, z, r], j) => { const g = new THREE.Group(), q = stelling({ w: 1.3, h: 2.0, d: 0.42, n: 4 }); g.add(q); const R = seeded(31 + j * 7); for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { if (R() < 0.25) continue; const w = 0.24 + R() * 0.06, h = 0.2 + R() * 0.2; if (i === 3 || R() < 0.5) q.add(box(w, h, 0.32, mat([0xb8935c, 0xa9854f, 0xc4a06a][Math.floor(R() * 3)]), -0.47 + k * 0.31, q.userData.y(i) + h / 2, 0), box(0.05, h + 0.002, 0.322, mat(0xd8c89a), -0.47 + k * 0.31, q.userData.y(i) + h / 2, 0)); else for (let m = 0; m < 6; m++) q.add(blik((k * 3 + i) % 16, 0.042, 0.11, -0.56 + k * 0.31 + (m % 3) * 0.09, q.userData.y(i) + Math.floor(m / 3) * 0.11, 0.08)); } klaar(g); g.position.set(x, 0, z); g.rotation.y = r; S.add(g); });
      [[-1.9, 0, -1.65, 0.1], [-1.86, 0.37, -1.66, -0.08], [1.75, 0, 1.6, 0.4]].forEach(([x, y, z, r]) => { const c = furn(M, "cardboard_box_01", { p: [x, y, z], r, s: 1.08 }); if (c) S.add(c); });
      [0, 1, 2].forEach(i => { const c = furn(M, "plastic_crate_02", { p: [-1.75, i * 0.25, 1.62], r: 0.1 * i, s: 1, tint: 0x9a8a72 }); if (c) S.add(c); }); } },
  flat: { r: data => { const k = (data && data.seed || 0) % 3; return { w: 4.6, d: 4.2, h: 2.9, wallTex: [behang("bloem", "#cdbb90", "#a87848", "#8a8650"), behang("streep", "#b8b898", "#90986e", "#8a5a3a"), behang("ring", "#c8b08a", "#a07850", "#84603c")][k], floor: ["boards", 1.7, 0xe8d8c4], ceil: 0xc8c0aa, lijst: true, lamp: "kap", bulbI: 3.8, ambI: 0.65, door: { kind: "paneel", color: 0xcfc7b0 } }; },
    dress: (S, M, O, data) => { const vol = heeft(O, "door"), sx = vol ? 0 : -0.4;
      const sf = furn(M, "sofa_03", { p: [sx, 0, -1.55], s: [vol ? 0.5 : 0.66, 0.76, 0.78], tint: 0xb8b894, licht: 2.2 }); if (sf) S.add(sf); else S.add(box(1.7, 0.42, 0.75, mat(0x5a6a4a), sx, 0.21, -1.6));
      const p = lijst(0.7, 0.46, landschap); p.position.y = 1.75; aan(S, p, "achter", sx - (heeft(O, "jbox") ? 0.45 : 0));
      aan(S, raam({ w: 1.0, h: 1.25, y: 0.95, view: "gevel", nacht: !dag(data), winter: data && data.winter, gordijn: 0x9a5a38, net: true, rad: !heeft(O, "bath") && !heeft(O, "phone") }), "rechts", -0.75);
      S.add(kleed(2.0, 1.4, "#5a3a34", "#a88a5a", 0.1, 0.2));
      if (!heeft(O, "books")) { const b = buffet(M, { p: [-2.0, 0, 0.2], r: Math.PI / 2, s: [0.66, 0.8, 0.62] }); if (b) S.add(b); }
      if (!heeft(O, "door")) { const t = new THREE.Group(); t.add(cyl(0.2, 0.2, 0.025, hout(), 0, 0.5, 0, 20), cyl(0.02, 0.025, 0.5, hout(0xb09070), 0, 0.25, 0, 8), cyl(0.05, 0.14, 0.03, hout(0xb09070), 0, 0.015, 0, 14), radioLamp()); t.position.set(-1.75, 0, -1.7); S.add(klaar(t)); } } },
  archive: { r: () => ({ tl: true, w: 4.4, d: 4.2, h: 3.0, wall: 0xcac4ac, low: { h: 1.2, color: 0x9a9880, line: 0x6a6854 }, floor: ["linob", 0.9, 0xc0c4b8], ceil: 0xd4cebc, bulb: 0xf8f0d8, bulbI: 3.4, ambI: 0.6, door: { kind: "staal", color: 0x6a6e66 } }),
    dress: (S, M) => { const kast = (x, z, r, s) => { const q = stelling({ w: 1.02, h: 2.5, d: 0.4, n: 7 }); for (let j = 0; j < 6; j++) q.add(ordners(0.94, q.userData.y(j), 0, s + j, 0.05)); q.position.set(x, 0, z); q.rotation.y = r; S.add(klaar(q)); };
      for (let i = 0; i < 4; i++) kast(-1.95, -1.5 + i * 1.05, Math.PI / 2, i * 9 + 3); [-1.1, -0.05, 1.0].forEach((x, i) => kast(x, -1.86, 0, 50 + i * 9));
      const t = tafel(1.6, 0.8, 0.785, 0xe0bc90); t.position.set(0.4, 0, -0.6); S.add(klaar(t)); const c = stoel(M, 0.4, 0.15, Math.PI, 0x9a7450); if (c) S.add(c); const l = furn(M, "wooden_ladder", { p: [1.75, 0, -0.15], r: -1.57, s: 0.95 }); if (l) S.add(l); } },
  dorm: { r: () => ({ tl: true, w: 4.4, d: 4.2, h: 2.6, wall: 0xd2ceb6, low: { h: 1.15, color: 0xa8ac94, line: 0x6e705c }, floor: ["lino", 1.3], ceil: 0xd8d4c4, bulbI: 3.4, ambI: 0.65, door: { kind: "glad", color: 0xb09468 } }),
    dress: (S, M, O, data) => { const st = lam({ color: 0x8a9088, flatShading: false }), ma = lam({ color: 0xe0dac8, flatShading: false }), ku = lam({ color: 0xf0ece0, flatShading: false }), dk = [0x8a5a48, 0x4a6a7a, 0xa88a48, 0x6a7a52];
      [-1.2, 0.72].forEach((z, i) => { const g = new THREE.Group(); [[-0.4, -0.93], [0.4, -0.93], [-0.4, 0.93], [0.4, 0.93]].forEach(([x, q]) => g.add(cyl(0.02, 0.02, 1.75, st, x, 0.875, q, 8)));
        [0.36, 1.3].forEach((y, k) => { g.add(box(0.84, 0.035, 1.86, st, 0, y, 0), box(0.78, 0.13, 1.8, ma, 0, y + 0.08, 0), box(0.82, 0.05, 1.2, lam({ color: dk[i * 2 + k], flatShading: false }), 0, y + 0.155, 0.28), box(0.6, 0.09, 0.34, ku, 0, y + 0.18, -0.68)); [-0.93, 0.93].forEach(q => g.add(box(0.8, 0.03, 0.025, st, 0, y + 0.34, q))); }); g.position.set(-1.72, 0, z); S.add(klaar(g)); });
      aan(S, raam({ w: 1.1, h: 1.15, y: 1.0, view: "nieuw", nacht: !dag(data), net: true }), "achter", heeft(O, "calendar") ? 1.15 : 0.4);
      const L = new THREE.Group(), kl = lam({ color: 0x9aa094, flatShading: false }); for (let i = 0; i < 2; i++) { L.add(box(0.5, 1.8, 0.45, kl, i * 0.52, 0.9, 0), box(0.46, 1.72, 0.012, lam({ color: 0xa8aea2, flatShading: false }), i * 0.52, 0.9, 0.23), box(0.02, 0.09, 0.02, mat(0x3a3a36), i * 0.52 + 0.17, 0.95, 0.24)); for (let k = 0; k < 4; k++) L.add(box(0.2, 0.012, 0.014, mat(0x5a5e56), i * 0.52, 1.5 + k * 0.04, 0.236)); } L.position.set(1.93, 0, 1.5); L.rotation.y = -Math.PI / 2; if (!heeft(O, "crates")) S.add(klaar(L)); } },
  gym: { r: () => ({ tl: true, w: 8.6, d: 7.6, h: 4.4, wall: 0xd8d0b4, low: { h: 1.9, color: 0xa8a47e, line: 0x6a6848 }, floor: ["parq", 2.4], ceil: 0xdcd6c4, plint: 0x6a4a2c, bulb: 0xf8f4e8, bulbI: 6, amb: 0xb8b0a0, ambI: 0.8, door: { kind: "glad", color: 0x9a7a4a, w: 1.0 } }),
    dress: (S, M, O, data) => { const sp = new THREE.Group(), st = hout(0xe8b878), b = lam({ color: 0xc09a5c, flatShading: false }); for (let i = 0; i < 6; i++) { sp.add(box(0.07, 2.6, 0.06, st, -4.14, 1.3, -3.0 + i * 0.9)); if (i < 5) for (let j = 0; j < 12; j++) { const c = cyl(0.02, 0.02, 0.86, b, -4.12, 0.22 + j * 0.205, -2.55 + i * 0.9, 8); c.rotation.x = Math.PI / 2; sp.add(c); } } S.add(klaar(sp));
      [-2.9, 0.2, 2.9].forEach(x => aan(S, raam({ w: 1.7, h: 1.1, y: 2.9, view: "bomen", nacht: !dag(data), boven: false }), "achter", x));
      const ln = new THREE.Group(), wit = lam({ color: 0xe8e2d0 }); [[-0.2, 1.0, 7.2, 0.05], [-0.2, -2.0, 7.2, 0.05]].forEach(([x, z, w, d]) => { const p = plane(w, d, wit, x, 0.004, z); p.rotation.x = -Math.PI / 2; ln.add(p); }); [-3.5, 3.4].forEach(x => { const p = plane(0.05, 3.0, wit, x, 0.004, -0.5); p.rotation.x = -Math.PI / 2; ln.add(p); }); const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 0.9, 40), wit); ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.004, -0.5); ln.add(ring); S.add(ln);
      const t = tafel(3.4, 0.8, 0.785, 0xd8b48c); const doek = lam({ color: 0xa8281e, flatShading: false }); t.add(box(3.42, 0.012, 0.82, doek, 0, 0.79, 0), box(3.42, 0.5, 0.012, doek, 0, 0.54, 0.41)); t.add(box(0.5, 0.5, 0.4, hout(0xe0b080), 0, 1.045, 0), box(0.54, 0.03, 0.44, hout(), 0, 1.305, 0), box(0.14, 0.012, 0.03, mat(0x111111), 0, 1.318, 0)); t.position.set(0.2, 0, -2.4); S.add(klaar(t));
      const bord = lijst(1.4, 0.62, (g, w, h) => { g.fillStyle = "#7a1f18"; g.fillRect(0, 0, w, h); g.fillStyle = "#f0e2b8"; g.font = `bold ${h * 0.3}px Arial`; g.textAlign = "center"; g.fillText("WAHLLOKAL", w / 2, h * 0.6); }); bord.position.y = 2.38; aan(S, bord, "achter", 0.2);
      [[3.85, 0.4, -1.57], [3.85, 1.9, -1.57]].forEach(([x, z, r]) => { const c = furn(M, "painted_wooden_bench", { p: [x, 0, z], r, s: [1.1, 0.95, 0.9], tint: 0xb8905c }); if (c) S.add(c); });
      const kabine = new THREE.Group(), gd = lam({ color: 0x6a7a6a, flatShading: false }); kabine.add(box(0.04, 1.8, 0.9, gd, -0.55, 0.95, 0), box(0.04, 1.8, 0.9, gd, 0.55, 0.95, 0), box(1.1, 0.03, 0.4, hout(), 0, 0.9, -0.2), box(1.14, 0.05, 0.05, hout(), 0, 1.86, 0.42)); kabine.position.set(3.2, 0, -3.2); S.add(klaar(kabine)); } },
};
function radioLamp() { const g = new THREE.Group(); g.add(cyl(0.05, 0.07, 0.2, lam({ color: 0x8a5a3a, flatShading: false }), 0, 0.61, 0, 14), cyl(0.09, 0.15, 0.17, lam({ color: 0xe0cc98, emissive: 0x6a5020, flatShading: false }), 0, 0.8, 0, 20)); return g; }

// B3b: buitenplekken als „op“-ruimte (geen muren): zelfde maat als een kamer, zodat zoeken en de camera gewoon werken.
function outdoor(S, { w, d, night, sky, floor = ["pave", 3.2], tint = 0xffffff }) {
  S.background = new THREE.Color(sky); S.fog = new THREE.Fog(sky, 9, night ? 18 : 30);
  const L = 40, fl = plane(L, L, photoMat(floor[0], L / floor[1], L / floor[1], { tint }), 0, 0, 0); fl.rotation.x = -Math.PI / 2; S.add(fl);
  S.userData.room = { w, d, h: 6 };
}
function candle(S, x, y, z, glow) {
  const jar = cyl(0.045, 0.04, 0.1, lam({ color: 0xe8e0c0, transparent: true, opacity: 0.55, flatShading: false, emissive: 0x4a2c08 }), x, y + 0.05, z, 12); S.add(jar);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd27a })); fl.scale.y = 1.8; fl.position.set(x, y + 0.12, z); S.add(fl);
  if (glow) { const L = new THREE.PointLight(0xffb45a, 1.6, 3.2, 1.6); L.position.set(x, y + 0.3, z); S.add(L); }
}
const vorm = (pts, d, m) => { const s = new THREE.Shape(); pts(s); const e = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 10 }), m); e.castShadow = e.receiveShadow = true; return e; };
const spits = (w, h, top) => s => { s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h); s.quadraticCurveTo(-w / 2, h + top * 0.62, 0, h + top); s.quadraticCurveTo(w / 2, h + top * 0.62, w / 2, h); s.lineTo(w / 2, 0); };
// ramen van buitenaf, in een gevel op z
const gevelraam = (w, h, x, y, z, koz = 0xc8c0aa) => { const g = new THREE.Group(), k = lam({ color: koz, flatShading: false }); g.add(plane(w, h, lam({ color: 0x4a5862, emissive: 0x141a20 }), 0, 0, 0.012), box(w + 0.16, 0.07, 0.07, k, 0, h / 2 + 0.03, 0.03), box(w + 0.24, 0.07, 0.14, k, 0, -h / 2 - 0.03, 0.05), box(0.07, h, 0.06, k, -w / 2 - 0.03, 0, 0.03), box(0.07, h, 0.06, k, w / 2 + 0.03, 0, 0.03), box(0.04, h, 0.03, k, 0, 0, 0.025), box(w, 0.035, 0.03, k, 0, h * 0.2, 0.025)); g.position.set(x, y, z); return g; };
const boom = (S, x, z, s = 1.3, h = 2.7) => { S.add(cyl(0.1, 0.17, h, lam({ color: 0x5e5346 }), x, h / 2, z, 9)); const c = crown(s, x + z); c.position.set(x, h + s * 0.35, z); S.add(c); };
const OUT = {
  // Gethsemanekirche, Stargarder Straße, 7 oktober 1989 's avonds: baksteen, spitsboogdeur, hek met kaarsen
  church: (S, R, M) => {
    outdoor(S, { w: R.w, d: R.d, night: true, sky: 0x10131f, tint: 0x8a8a94 });
    const zb = -R.d / 2, st = lam({ color: 0xa89c88, flatShading: false }), W = R.w + 8, G2 = new THREE.Group();
    G2.add(box(W, 8, 0.4, photoMat("brick", W / 2.4, 8 / 2.4, { tint: 0xf0dcc8, n: 1 }), 0, 4, zb - 0.2));
    const nis = vorm(spits(2.1, 2.3, 1.35), 0.16, photoMat("brick", 0.42, 0.42, { tint: 0xd0b8a8, n: 1 })); nis.position.set(0, 0, zb); G2.add(nis);
    const rand = vorm(spits(1.72, 2.2, 1.15), 0.05, st); rand.position.set(0, 0, zb + 0.16); G2.add(rand);
    const gat = vorm(spits(1.5, 2.15, 1.02), 0.02, lam({ color: 0x1a1412 })); gat.position.set(0, 0, zb + 0.205); G2.add(gat);
    [-1, 1].forEach(k => { const b = box(0.72, 2.2, 0.05, hout(0x9a7050), k * 0.37, 1.42, zb + 0.25); G2.add(b); for (let i = 0; i < 4; i++) G2.add(box(0.6, 0.035, 0.02, mat(0x1c1c1a), k * 0.37, 0.62 + i * 0.5, zb + 0.282)); });
    const licht = vorm(spits(1.36, 0.02, 0.86), 0.02, lam({ color: 0xd8a860, emissive: 0x8a5a1c })); licht.position.set(0, 2.55, zb + 0.23); G2.add(licht);
    [-3.0, 3.0].forEach(x => { const r = vorm(spits(1.2, 2.3, 0.9), 0.08, st); r.position.set(x, 1.7, zb); G2.add(r); const w = vorm(spits(0.96, 2.24, 0.74), 0.02, lam({ color: 0xe0a850, emissive: 0x9a6420 })); w.position.set(x, 1.76, zb + 0.075); G2.add(w); [-0.16, 0.16].forEach(q => G2.add(box(0.05, 2.7, 0.03, st, x + q, 3.1, zb + 0.1))); [2.4, 3.1, 3.8].forEach(y => G2.add(box(0.96, 0.04, 0.03, st, x, y, zb + 0.1))); });
    for (let i = 0; i < 3; i++) G2.add(box(3.0 - i * 0.35, 0.14, 0.9 - i * 0.28, photoMat("pave", 1, 0.3), 0, 0.07 + i * 0.14, zb + 0.62 - i * 0.14));
    const iron = lam({ color: 0x24262a, flatShading: false });
    [-1, 1].forEach(sd => { const x = sd * (R.w / 2 - 0.1);
      G2.add(box(0.05, 0.05, R.d, iron, x, 1.0, 0), box(0.05, 0.05, R.d, iron, x, 0.2, 0));
      for (let z = -R.d / 2 + 0.2; z < R.d / 2; z += 0.16) { G2.add(cyl(0.011, 0.011, 1.1, iron, x, 0.55, z, 6), cyl(0, 0.022, 0.07, iron, x, 1.13, z, 6)); }
      for (let k = 0, z = -R.d / 2 + 0.4; z < R.d / 2; z += 0.55, k++) candle(S, x + sd * -0.02, 1.03, z, k % 3 === 0); });
    S.add(klaar(G2));
    for (let i = 0; i < 9; i++) candle(S, -1.15 + i * 0.29, i % 2 ? 0.14 : 0.28, zb + (i % 2 ? 1.0 : 0.86), i === 4);
    S.add(new THREE.HemisphereLight(0x6a7090, 0x3a3028, 0.95));
    const lamp = new THREE.PointLight(0xffd49a, 7, 13, 1.3); lamp.position.set(2.6, 3.9, 1.3); S.add(lamp);
    S.add(cyl(0.05, 0.07, 4.2, iron, 2.75, 2.1, 1.7, 10), new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe2ac }))); S.children[S.children.length - 1].position.set(2.75, 4.3, 1.7);
    boom(S, -4.4, 0.4, 1.5, 3.2);
  },
  // B4: de rij voor de Behörde, mei 1992: gevel, treden, een deur met een bordje, mensen in de rij
  authority: (S, R) => {
    outdoor(S, { w: R.w, d: R.d, sky: 0xbcc6d0 });
    const zb = -R.d / 2, g = new THREE.Group(), st = verf(0xb0a692), W = R.w + 10;
    g.add(box(W, 9, 0.4, verf(0xc4b99f), 0, 4.5, zb - 0.2), box(W, 0.9, 0.12, st, 0, 0.45, zb), box(W, 0.22, 0.2, st, 0, 4.7, zb), box(W, 0.1, 0.14, st, 0, 4.5, zb));
    for (let i = 0; i < 6; i++) g.add(box(W, 0.025, 0.012, verf(0x9a907c), 0, 1.35 + i * 0.52, zb + 0.004));
    for (let i = -4; i <= 4; i++) { if (i) g.add(gevelraam(0.95, 1.75, i * 1.65, 2.45, zb)); g.add(gevelraam(0.95, 1.6, i * 1.65, 6.1, zb)); }
    g.add(box(1.9, 3.0, 0.1, st, 0, 1.75, zb + 0.02), box(1.4, 2.5, 0.06, verf(0x7a5a3c), 0, 1.65, zb + 0.06), box(0.02, 2.4, 0.07, mat(0x2a1c12), 0, 1.65, zb + 0.062), box(2.2, 0.14, 0.4, st, 0, 3.3, zb + 0.12)); [-0.35, 0.35].forEach(x => { [1.0, 2.2].forEach(y => g.add(box(0.5, y < 2 ? 0.7 : 1.1, 0.02, verf(0x644830), x, y, zb + 0.095))); }); g.add(box(0.03, 0.3, 0.05, lam({ color: 0xc0a868 }), 0.08, 1.55, zb + 0.12));
    g.add(plane(0.62, 0.4, tm(tex(256, 166, (c, w, h) => { c.fillStyle = "#e6e2d4"; c.fillRect(0, 0, w, h); c.strokeStyle = "#3a3a36"; c.lineWidth = 4; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = "#222"; c.textAlign = "center"; c.font = "bold 20px Arial"; c.fillText("Der Bundesbeauftragte", w / 2, 52); c.font = "15px Arial"; c.fillText("für die Unterlagen des", w / 2, 80); c.fillText("Staatssicherheitsdienstes", w / 2, 102); c.fillText("der ehemaligen DDR", w / 2, 124); })), 1.35, 1.75, zb + 0.075));
    for (let i = 0; i < 3; i++) g.add(box(2.4 - i * 0.2, 0.14, 1.0 - i * 0.3, photoMat("pave", 0.8, 0.3), 0, 0.07 + i * 0.14, zb + 0.62 - i * 0.15));
    S.add(klaar(g)); S.add(new THREE.HemisphereLight(0xdce4ec, 0x8a8478, 1.7));
    const sun = new THREE.DirectionalLight(0xfff4e0, 1.7); sun.position.set(3, 7, 5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -4 }); S.add(sun);
    boom(S, -4.8, 0.2, 1.4, 3.1); boom(S, 5.0, 0.8, 1.4, 3.1);
    const flask = new THREE.Group(); flask.add(cyl(0.05, 0.05, 0.24, lam({ color: 0x8a2a22, flatShading: false }), 0, 0.12, 0, 14), cyl(0.04, 0.045, 0.06, lam({ color: 0xd8d0bc, flatShading: false }), 0, 0.27, 0, 14)); flask.position.set(-1.25, 0, -0.55); S.add(flask);
    const stool = new THREE.Group(), al = lam({ color: 0x9a9a90, flatShading: false }); stool.add(box(0.34, 0.02, 0.32, mat(0x4a6a4a), 0, 0.44, 0)); [-1, 1].forEach(k => { [-0.14, 0.14].forEach(z => { const p = cyl(0.01, 0.01, 0.54, al, 0, 0.22, z, 6); p.rotation.z = k * 0.6; stool.add(p); }); }); stool.position.set(-1.6, 0, -0.3); S.add(stool);
  },
  // W2c: een volkstuin in Pankow: Laube, ligusterhaag, bedden, een kersenboom, een tuinkabouter is er niet
  garden: (S, R, M) => {
    outdoor(S, { w: R.w, d: R.d, sky: 0xb4c8d6, floor: ["grass", 2.6], tint: 0xf0f4d8 });
    const zb = -R.d / 2, g = new THREE.Group(), plank = photoMat("boards", 1.5, 1.2, { rot: Math.PI / 2, tint: 0xd8c8a0 }), wit = lam({ color: 0xe6e0cc, flatShading: false }), soil = photoMat("grass", 0.4, 0.9, { tint: 0x9a6a50 });
    const pad = plane(0.8, 5.2, photoMat("gravel", 0.7, 4.5), 0.1, 0.012, 0.6); pad.rotation.x = -Math.PI / 2; S.add(pad);
    g.add(box(2.4, 2.0, 1.6, plank, -0.6, 1.0, zb - 0.4)); [-1, 1].forEach(k => { const d = box(2.8, 0.06, 1.16, photoMat("roof", 2.4, 1), -0.6, 2.28, zb - 0.4 + k * 0.5); d.rotation.x = k * 0.5; g.add(d); });
    const dr = deur({ w: 0.7, h: 1.72, color: 0x4a6a4c, koz: 0xe0d8c0 }); dr.position.set(-0.2, 0, zb + 0.42); g.add(dr); g.add(gevelraam(0.62, 0.6, -1.25, 1.25, zb + 0.41, 0xe6e0cc)); [-1, 1].forEach(k => g.add(box(0.2, 0.64, 0.03, lam({ color: 0x4a6a4c }), -1.25 + k * 0.47, 1.25, zb + 0.42)));
    g.add(box(0.8, 0.14, 0.18, hout(0xc89868), -1.25, 0.82, zb + 0.52)); S.add(klaar(g));
    [0xc83a34, 0xe8c838, 0xd86a9a, 0xe8e2d8, 0xc83a34, 0xe8c838].forEach((c, i) => { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.045, 1), lam({ color: c })); b.position.set(-1.55 + i * 0.12, 0.96 + (i % 2) * 0.03, zb + 0.53); S.add(b); });
    [-1, 1].forEach(k => { S.add(box(0.5, 1.1, R.d + 5, lam({ color: 0x34481f }), k * (R.w / 2 + 0.75), 0.55, 0)); for (let i = 0; i < 9; i++) { const c = crown(0.62, i + k); c.scale.multiply(new THREE.Vector3(0.75, 0.85, 1.1)); c.position.set(k * (R.w / 2 + 0.72), 0.75, -3.4 + i * 0.85); S.add(c); } });
    for (let i = 0; i < 3; i++) { const x = 0.95 + i * 0.6; S.add(box(0.44, 0.09, 2.0, soil, x, 0.04, 0.5)); for (let j = 0; j < 4; j++) { S.add(cyl(0.013, 0.013, 1.2, hout(0xd8b088), x, 0.6, -0.3 + j * 0.5, 6)); if (i < 2) { const c = crown(0.2, i * 4 + j); c.scale.y *= 2.1; c.position.set(x, 0.5, -0.3 + j * 0.5); S.add(c); } else { const c = crown(0.17, j); c.position.set(x, 0.12, -0.3 + j * 0.5); S.add(c); } } }
    boom(S, 1.8, -1.5, 1.4, 2.4); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.75 + (i % 5) * 0.13, k = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), lam({ color: 0xa81e22, flatShading: false })); k.position.set(1.8 + Math.cos(a) * r, 2.35 + (i % 7) * 0.16, -1.5 + Math.sin(a) * r); S.add(k); }
    boom(S, -4.6, -4.5, 1.7, 3.2); boom(S, 4.8, -4.8, 1.8, 3.4); boom(S, 0.8, -6, 1.7, 3.3);
    const t = tafel(0.9, 0.6, 0.745, 0xf0e0c8); t.position.set(-0.2, 0, -1.2); t.add(box(0.7, 0.006, 0.5, tm(tex(64, 64, (c, w, h) => { c.fillStyle = "#f0ece0"; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(170,40,40,.55)"; for (let i = 0; i < 4; i++) { c.fillRect(i * 16, 0, 8, h); c.fillRect(0, i * 16, w, 8); } }, [3, 2])), 0, 0.749, 0)); S.add(klaar(t)); [[-0.75, -0.75, 2.6], [0.3, -0.7, -2.6]].forEach(([x, z, r]) => { const c = stoel(M, x, z, r, 0xd0c8b0); if (c) S.add(c); });
    const can = instance(M, "ph_watering_can_metal_01"); if (can) { can.position.set(0.62, 0, 1.0); S.add(can); } const mand = furn(M, "wicker_basket_01", { p: [-0.35, 0.75, -1.2], r: 0.4, s: 0.7 }); if (mand) S.add(mand);
    S.add(new THREE.HemisphereLight(0xd8e4ec, 0x6a7048, 1.4));
    const sun = new THREE.DirectionalLight(0xffecc4, 2.1); sun.position.set(-3, 6, 4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -4 }); S.add(sun);
  },
  // Een oever, een zondag in juli: grind, een bank, water, bomen aan de overkant
  lake: (S, R, M) => {
    outdoor(S, { w: R.w, d: R.d, sky: 0xb2c8d8, floor: ["gravel", 1.6], tint: 0xe8dcc4 }); S.fog.far = 60;
    const zb = -R.d / 2;
    const wt = tex(256, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, "#a4bcc8"); q.addColorStop(0.35, "#6f929f"); q.addColorStop(1, "#4a6c76"); g.fillStyle = q; g.fillRect(0, 0, w, h); const r = seeded(8); for (let i = 0; i < 620; i++) { const y = Math.pow(r(), 1.7) * h, k = 0.25 + y / h; g.fillStyle = r() > 0.45 ? `rgba(220,236,240,${0.10 + r() * 0.16})` : `rgba(30,58,66,${0.08 + r() * 0.12})`; g.fillRect(r() * w, y, (10 + r() * 34) * k, 1 + k * 1.6); } });
    const water = plane(60, 21, new THREE.MeshLambertMaterial({ map: wt, emissive: 0x20303a }), 0, 0.03, zb - 10.7); water.rotation.x = -Math.PI / 2; S.add(water);
    const over = plane(60, 4.4, new THREE.MeshBasicMaterial({ transparent: true, map: tex(1024, 128, (g, w, h) => { const r = seeded(4); for (let k = 0; k < 3; k++) for (let i = 0; i < 190; i++) { const v = r(); g.fillStyle = ["#93a99c", "#728c70", "#566f4e"][k]; g.globalAlpha = 0.9; g.beginPath(); g.arc(r() * w, h * (0.62 + k * 0.12) - v * 16, 9 + r() * 13, 0, 7); g.fill(); } g.globalAlpha = 1; g.fillStyle = "#566f4e"; g.fillRect(0, h * 0.9, w, h); }) }), 0, 2.1, zb - 20.5); S.add(over);
    const grass = plane(40, 1.5, photoMat("grass", 14, 0.6, { tint: 0xe8f0c8 }), 0, 0.015, zb + 0.35); grass.rotation.x = -Math.PI / 2; S.add(grass);
    const riet = lam({ color: 0x7a8a48, side: THREE.DoubleSide }), rg = new THREE.Group(), r = seeded(6); for (let i = 0; i < 90; i++) { const x = (i % 2 ? 1 : -1) * (1.7 + r() * 3.2), h = 0.6 + r() * 0.7, p = new THREE.Mesh(new THREE.ConeGeometry(0.016, h, 3), riet); p.position.set(x, h / 2, zb - 0.25 - r() * 0.5); p.rotation.z = (r() - 0.5) * 0.3; rg.add(p); } S.add(klaar(rg));
    const b = furn(M, "painted_wooden_bench", { p: [0, 0, -1.2], s: [1.4, 0.95, 0.95], tint: 0xa8c09a }); if (b) S.add(b); else S.add(box(1.6, 0.05, 0.42, hout(), 0, 0.45, -1.2));
    [[-2.6, -1.6], [2.9, -1.9], [-3.4, 0.8], [3.6, 1.2]].forEach(([x, z]) => boom(S, x, z, 1.5, 3.0));
    S.add(new THREE.HemisphereLight(0xdce8f0, 0x7a7858, 1.45));
    const sun = new THREE.DirectionalLight(0xffecc8, 2.0); sun.position.set(-3, 6, 4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -4 }); S.add(sun);
    // een eend, voor Fuchs
    const sm = c => lam({ color: c, flatShading: false }), duck = new THREE.Group(), bol = (r2, c, x, y, z, sx = 1, sy = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r2, 14, 10), sm(c)); m.scale.set(sx, sy, 1); m.position.set(x, y, z); duck.add(m); }; bol(0.085, 0x8a7a64, 0, 0.07, 0, 1.5, 0.8); bol(0.04, 0x2e5a3a, 0.12, 0.17, 0); bol(0.034, 0x2e5a3a, 0.105, 0.12, 0, 1, 1.3); duck.add(box(0.05, 0.014, 0.03, sm(0xd8a830), 0.172, 0.163, 0)); duck.position.set(0.7, 0.02, -2.35); S.add(duck);
  },
};
const G = () => new THREE.Group();
const PROP = {
  // B3b: een mens als zoekplek (menigte); draait zich om als je kijkt. pr = { fig, kid, candle }
  person: (pr, M) => { const g = G(); const f = figure(M, pr.fig || "fig_burger", 0, 0, 0, 1.68, { kid: pr.kid }); g.add(f);
    if (pr.candle) { const c = G(); c.add(cyl(0.04, 0.035, 0.1, lam({ color: 0xe8e0c0, transparent: true, opacity: 0.6 }), 0, 0, 0, 8)); const fl = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffd27a })); fl.position.y = 0.07; c.add(fl); c.position.set(0.18, pr.kid ? 0.85 : 1.0, 0.22); f.add(c); }
    return { g, part: f, move: { p: [0, 0, 0], r: [0, 2.6, 0] }, top: pr.kid ? 1.7 : 1.95 }; },
  thing: () => { const g = G(); const p = box(0.4, 0.3, 0.3, mat(0x6a5a44), 0, 0.15, 0); g.add(p); return { g, part: p, top: 0.6 }; },
  fuse: () => { const g = G(); g.add(box(0.5, 0.6, 0.14, mat(0x3a3e38), 0, 1.6, 0)); const d = G(); d.position.set(-0.25, 1.6, 0.08); d.add(box(0.5, 0.6, 0.03, mat(0x4a4e46), 0.25, 0, 0)); g.add(d); g.add(cyl(0.012, 0.012, 1.2, mat(0x111111), 0.3, 1.0, 0.05, 4)); return { g, part: d, move: { p: [0, 0, 0], r: [0, -1.3, 0] }, top: 2.2 }; },
  heap: () => { const g = G(), k = new THREE.Group(), m = lam({ color: 0x1c1c20 }), r = seeded(9); for (let i = 0; i < 80; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * 0.72, y = Math.max(0.04, (1 - q / 0.75) * 0.52 * r() + 0.03), b = box(0.15, 0.07, 0.1, m, Math.cos(a) * q, y, Math.sin(a) * q); b.rotation.set(r() * 0.9, r() * 6, r() * 0.9); k.add(b); } k.add(new THREE.Mesh(new THREE.ConeGeometry(0.66, 0.46, 9), m)); k.children[80].position.y = 0.23; g.add(klaar(k)); const p = G(); for (let i = 0; i < 7; i++) { const b = box(0.16, 0.075, 0.11, mat(0x28282c), (i % 3) * 0.13 - 0.12, 0.48 + Math.floor(i / 3) * 0.05, (i % 2) * 0.12); b.rotation.set(i * 0.4, i, 0.2); p.add(b); } g.add(p); return { g, part: p, move: { p: [0.45, -0.38, 0.35], r: [0, 0.5, 0.3] }, top: 1.0 }; },
  wall: () => { const g = G(); g.add(plane(1.0, 1.9, mat(0xd8d4c4), 0, 0.95, 0.06)); const p = box(0.24, 0.1, 0.12, mat(0x8a5a44), 0.1, 1.1, 0.06); g.add(p); return { g, part: p, move: { p: [0, 0, 0.2], r: [0, 0.2, 0] }, top: 2.0 }; },
  bike: () => { const g = G(); const f = G(); [[-0.5], [0.5]].forEach(([x]) => { const w = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.025, 6, 16), mat(0x3a3a3a)); w.position.set(x, 0.35, 0); f.add(w); }); f.add(box(1.0, 0.04, 0.04, mat(0x5a2a1a), 0, 0.6, 0)); f.add(box(0.04, 0.45, 0.04, mat(0x5a2a1a), -0.1, 0.5, 0)); f.add(box(0.2, 0.05, 0.1, mat(0x111111), -0.1, 0.75, 0)); g.add(f); return { g, part: f, move: { p: [0.2, 0, 0.15], r: [0, 0.35, 0] }, top: 1.1 }; },
  shelf: () => { const g = G(), q = stelling({ w: 1.24, h: 1.7, d: 0.32, n: 4, staal: false, tint: 0xd8b48c }); g.add(klaar(q)); let p = null; for (let l = 0; l < 3; l++) for (let i = 0; i < 9; i++) { const j = pot([0x7a8a3a, 0xc8a24a, 0x9a4a2a, 0x7a2a3a][(i + l) % 4], -0.5 + i * 0.125, q.userData.y(l + (l > 1 ? 1 : 0)), 0.02, 1.25); if (l === 1 && i === 4) { p = j; g.add(j); } else g.add(j); } return { g, part: p, move: { p: [0, 0, 0.22], r: [0, 0, 0] }, top: 1.8 }; },
  desk: () => { const g = G(), t = tafel(1.4, 0.7, 0.785, 0xd8b088); t.add(box(0.5, 0.6, 0.62, hout(0xb89070), 0.42, 0.38, 0)); [0.36, 0.56].forEach(y => t.add(box(0.45, 0.17, 0.015, hout(0xd0a880), 0.42, y, 0.315), box(0.1, 0.018, 0.02, mat(0xb89a4a), 0.42, y, 0.33))); g.add(klaar(t));
    const d = G(); d.add(box(0.46, 0.18, 0.6, hout(0xe0b890), 0, 0, 0), box(0.12, 0.022, 0.03, mat(0xc8a850), 0, 0, 0.31), box(0.4, 0.01, 0.5, mat(0xe0d8c0), 0, 0.09, 0)); d.position.set(0.42, 0.17, 0.05); g.add(d); return { g, part: d, move: { p: [0, 0, 0.4], r: [0, 0, 0] }, top: 1.2 }; },
  small: o => { const g = G(); const p = box(o.s ? o.s[0] : 0.22, o.s ? o.s[1] : 0.05, o.s ? o.s[2] : 0.3, mat(o.col || 0x8a8470), 0, (o.s ? o.s[1] : 0.05) / 2, 0); g.add(p); return { g, part: p, move: { p: [0.18, 0, 0.12], r: [0, 0.6, 0] }, top: 0.5 }; },
  bottle: () => { const g = G(); const p = G(); p.add(cyl(0.045, 0.05, 0.24, lam({ color: 0xd8d0b0, transparent: true, opacity: 0.8 }), 0, 0.12, 0)); p.add(cyl(0.015, 0.02, 0.08, mat(0xd8d0b0), 0, 0.28, 0)); g.add(p); return { g, part: p, move: { p: [0.2, 0, 0.12], r: [0, 0, 0] }, top: 0.6 }; },
  crates: (pr, M) => { const g = G(); const c = (x, y, z, r) => furn(M, "wooden_crate_01", { p: [x, y, z], r, s: [0.72, 0.92, 0.95] }) || box(0.6, 0.32, 0.4, mat(0xb08a50), x, y + 0.16, z); g.add(c(0, 0, 0, 0.04), c(0.62, 0, 0, -0.05), c(0.3, 0.32, 0, 0.02)); const p = c(0.3, 0.64, 0, 0); g.add(p); return { g, part: p, move: { p: [0.3, -0.64, 0.5], r: [0, 0.4, 0] }, top: 1.3 }; },
  calendar: () => { const g = G(), t = (a, b, c) => tm(tex(128, a, (q, w, h) => { q.fillStyle = b; q.fillRect(0, 0, w, h); c(q, w, h); })); g.add(plane(0.42, 0.3, t(92, "#efe8d2", (q, w) => { q.font = "10px Arial"; q.textAlign = "center"; for (let i = 0; i < 31; i++) { q.fillStyle = i % 7 === 6 ? "#a83428" : "#333"; q.fillText(i + 1, w * (0.12 + (i % 7) * 0.127), 20 + Math.floor(i / 7) * 15); } }), 0, 1.41, 0.025)); g.add(plane(0.42, 0.28, mat(0xe0d8c0), 0, 1.7, 0.022)); const p = plane(0.42, 0.28, tm(tex(192, 128, landschap)), 0, 1.7, 0.032); g.add(p); return { g, part: p, move: { p: [0, 0.18, 0.06], r: [-1.2, 0, 0] }, top: 2.05 }; },
  bucket: () => { const g = G(); const p = G(), e = lam({ color: 0x8a9aa0, flatShading: false }); p.add(cyl(0.165, 0.125, 0.3, e, 0, 0.15, 0, 20), cyl(0.172, 0.172, 0.015, e, 0, 0.3, 0, 20), cyl(0.15, 0.15, 0.01, mat(0x4a4a42), 0, 0.296, 0, 20)); const s = cyl(0.013, 0.013, 1.25, hout(0xe0b888), 0.09, 0.66, 0, 8); s.rotation.z = -0.12; p.add(s); g.add(p); return { g, part: p, move: { p: [0.35, 0, 0.1], r: [0, 0, 0] }, top: 1.3 }; },
  door: () => { const g = G(); g.add(box(0.9, 2.02, 0.02, mat(0x14110e), 0, 1.01, 0.03)); const f = deur({ w: 0.86, h: 2.0, color: 0x8a6444, koz: 0xcfc7b0 }), d = f.userData.leaf; f.position.z = 0.02; g.add(f); return { g, part: d, move: { p: [0, 0, 0], r: [0, -0.9, 0] }, top: 2.3 }; },
  kitchen: (pr, M) => { const g = G(), k = G(), w = verf(0xdcd6c0), wit = lam({ color: 0xeeeae0, flatShading: false }); k.add(plane(1.5, 0.66, photoMat("wtile", 1.0, 0.44), 0, 1.2, 0.05), box(1.4, 0.82, 0.55, w, 0, 0.45, 0.3), box(1.44, 0.04, 0.6, hout(), 0, 0.87, 0.31)); [-0.46, 0, 0.46].forEach(x => k.add(box(0.42, 0.66, 0.015, verf(0xe6e0cc), x, 0.46, 0.58), box(0.09, 0.015, 0.02, mat(0x8a8a80), x, 0.74, 0.595)));
    k.add(box(0.5, 0.05, 0.4, wit, -0.4, 0.89, 0.32), box(0.42, 0.012, 0.32, mat(0x9aa0a0), -0.4, 0.912, 0.32), cyl(0.012, 0.012, 0.2, mat(0xb8bab8), -0.4, 1.0, 0.12, 8), box(1.4, 0.03, 0.22, hout(0xd8b088), 0, 1.6, 0.14)); [0, 1, 2, 3, 4].forEach(i => k.add(i % 2 ? pot(0xc8a24a, -0.5 + i * 0.22, 1.615, 0.14, 1.2) : pak(i * 3, 0.09, 0.16, 0.06, -0.5 + i * 0.22, 1.615, 0.14))); g.add(klaar(k));
    const p = G(), r = lam({ color: 0xb83a28, flatShading: false }); p.add(cyl(0.085, 0.09, 0.14, r, 0, 0, 0, 18), cyl(0.06, 0.085, 0.03, r, 0, 0.085, 0, 18), cyl(0.014, 0.014, 0.03, mat(0x1a1a1a), 0, 0.11, 0, 8)); p.position.set(0.3, 0.965, 0.3); g.add(p); return { g, part: p, move: { p: [0.25, 0, 0.1], r: [0, 0, 0] }, top: 1.9 }; },
  mat: () => { const g = G(); g.add(box(0.8, 0.02, 0.5, mat(0x7a5a3a), 0, 0.01, 0)); const p = G(); for (let i = 0; i < 4; i++) { const l = box(0.2, 0.01, 0.12, mat(0xe8e0c8), -0.15 + i * 0.1, 0.03 + i * 0.005, (i % 2) * 0.08 - 0.04); l.rotation.y = i * 0.3; p.add(l); } g.add(p); return { g, part: p, move: { p: [0.2, 0, 0.18], r: [0, 0.7, 0] }, top: 0.5 }; },
  bath: () => { const g = G(), wit = lam({ color: 0xeeeee6, flatShading: false }), kuip = vorm(s => { s.moveTo(-0.62, 0.1); s.quadraticCurveTo(-0.84, 0.3, -0.84, 0.58); s.lineTo(0.84, 0.58); s.quadraticCurveTo(0.84, 0.3, 0.62, 0.1); }, 0.7, wit); kuip.position.z = -0.35; g.add(kuip, box(1.74, 0.045, 0.8, wit, 0, 0.59, 0), box(1.5, 0.01, 0.56, lam({ color: 0xa8b8bc, flatShading: false }), 0, 0.612, 0)); [[-0.6, -0.25], [0.6, -0.25], [-0.6, 0.25], [0.6, 0.25]].forEach(([x, z]) => g.add(cyl(0.035, 0.022, 0.13, mat(0x8a8a80), x, 0.065, z, 10))); const kr = lam({ color: 0xb8bab4, flatShading: false }); g.add(cyl(0.015, 0.015, 0.24, kr, -0.72, 0.73, -0.12, 8), box(0.16, 0.022, 0.03, kr, -0.64, 0.84, -0.12));
    const p = G(), ge = lam({ color: 0xf0d030, flatShading: false }); p.add(new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), ge), new THREE.Mesh(new THREE.SphereGeometry(0.04, 14, 10), ge), box(0.03, 0.012, 0.03, mat(0xd86a20), 0.1, 0.055, 0)); p.children[0].scale.set(1.25, 0.8, 1); p.children[1].position.set(0.05, 0.06, 0); p.position.set(0.6, 0.66, 0.3); g.add(p); return { g, part: p, move: { p: [-0.3, 0, -0.1], r: [0, 1.4, 0] }, top: 1.0 }; },
  socket: () => { const g = G(); g.add(box(0.1, 0.1, 0.04, mat(0xd8d0bc), 0, 0.35, 0.02)); const p = box(0.12, 0.12, 0.02, mat(0xe8e0cc), 0, 0.35, 0.05); g.add(p); return { g, part: p, move: { p: [0.08, -0.15, 0.1], r: [0, 0, 0.6] }, top: 0.8 }; },
  phone: (pr, M) => { const g = G(), t = tafel(0.5, 0.4, 0.72, 0xd8b088); g.add(klaar(t)); const p = G(), m = instance(M, "telefoon"); if (m) p.add(m); else p.add(box(0.22, 0.1, 0.18, mat(0x1a1a1a), 0, 0.05, 0), box(0.24, 0.05, 0.06, mat(0x111111), 0, 0.13, 0)); p.position.y = 0.72; g.add(p); return { g, part: p, move: { p: [0.12, 0.02, 0.1], r: [0, 0.8, 0] }, top: 1.1 }; },
  jbox: () => { const g = G(); g.add(box(0.4, 0.5, 0.1, mat(0x6b6f63), 0, 1.9, 0.05)); const d = G(); d.add(box(0.4, 0.5, 0.02, mat(0x7b7f73), 0.2, 0, 0)); d.position.set(-0.2, 1.9, 0.11); g.add(d); return { g, part: d, move: { p: [0, 0, 0], r: [0, -1.2, 0] }, top: 2.3 }; },
  wardrobe: () => { const g = G(), k = G(), m = hout(0xc89a74), d2 = hout(0xe0b088); k.add(box(1.1, 1.92, 0.02, m, 0, 1.0, -0.29), box(0.03, 1.92, 0.6, m, -0.535, 1.0, 0), box(0.03, 1.92, 0.6, m, 0.535, 1.0, 0), box(1.18, 0.07, 0.66, m, 0, 1.99, 0.01), box(1.14, 0.1, 0.62, m, 0, 0.05, 0), box(1.06, 0.02, 0.54, m, 0, 1.66, 0), box(0.53, 1.86, 0.03, d2, 0.27, 1.02, 0.29), box(0.4, 1.6, 0.012, m, 0.27, 1.04, 0.308)); [0x4a4e58, 0x7a5a42, 0x8a8474, 0x3a4a3a, 0x6a3a3a].forEach((c, i) => k.add(box(0.05, 0.86, 0.38, mat(c), -0.42 + i * 0.09, 1.14, 0))); const r = cyl(0.012, 0.012, 1.04, mat(0x9a8a5a), 0, 1.6, 0, 8); r.rotation.z = Math.PI / 2; k.add(r); g.add(klaar(k));
    const d = G(); d.add(box(0.53, 1.86, 0.03, d2, 0.265, 0, 0), box(0.4, 1.6, 0.012, m, 0.265, 0.02, 0.018), box(0.02, 0.1, 0.03, mat(0xb89a5a), 0.49, 0, 0.03)); d.position.set(-0.535, 1.02, 0.29); g.add(d); return { g, part: d, move: { p: [0, 0, 0], r: [0, -1.1, 0] }, top: 2.3 }; },
  books: () => { const g = G(), q = stelling({ w: 1.0, h: 1.7, d: 0.28, n: 5, staal: false, tint: 0xc89a74, rug: true }); [0, 1, 2].forEach(i => q.add(rij(0.9, q.userData.y(i), 0, 5 + i, { gat: 0.08, h: 0.25 }))); g.add(klaar(q)); let p = null; for (let i = 0; i < 10; i++) { const h = 0.21 + (i * 7 % 5) * 0.012, b = box(0.055, h, 0.17, mat([0x8a2a22, 0x2a4a7a, 0xd8c8a0, 0x3a5a2a][i % 4]), -0.4 + i * 0.066, q.userData.y(3) + h / 2, 0.02); g.add(b); if (i === 4) p = b; } return { g, part: p, move: { p: [0, 0.05, 0.22], r: [0.3, 0, 0] }, top: 1.9 }; },
  grey: () => { const g = G(); g.add(box(0.45, 0.25, 0.32, mat(0x8a8a82), 0, 0.125, 0)); const l = G(); l.add(box(0.47, 0.04, 0.34, mat(0x9a9a92), 0, 0, 0.17)); l.position.set(0, 0.26, -0.17); g.add(l); return { g, part: l, move: { p: [0, 0, 0], r: [-1.5, 0, 0] }, top: 0.6 }; },
  tins: () => { const g = G(); let p = null; for (let i = 0; i < 6; i++) { const t = G(); t.add(cyl(0.11, 0.11, 0.19, lam({ color: 0x9aa098, flatShading: false }), 0, 0, 0, 20), cyl(0.1115, 0.1115, 0.12, lam({ color: 0x3a6a3a, flatShading: false }), 0, -0.01, 0, 20), cyl(0.114, 0.114, 0.014, lam({ color: 0xb8bab0, flatShading: false }), 0, 0.095, 0, 20)); t.position.set((i % 3) * 0.24, 0.1 + Math.floor(i / 3) * 0.21, 0); g.add(t); if (i === 4) p = t; } return { g, part: p, move: { p: [0.2, -0.21, 0.3], r: [0, 0, 0] }, top: 0.8 }; },
  slats: () => { const g = G(), w = hout(0xd0b090), w2 = hout(0xe8c8a0); for (let i = 0; i < 9; i++) g.add(box(0.1, 1.95, 0.025, w, -0.58 + i * 0.145, 0.98, 0)); g.add(box(1.3, 0.09, 0.03, w, 0, 1.7, -0.02)); const d = G(); for (let i = 0; i < 5; i++) d.add(box(0.1, 1.85, 0.025, w2, 0.07 + i * 0.14, 0, 0.03)); d.add(box(0.7, 0.09, 0.02, w2, 0.35, 0.7, 0.05), box(0.7, 0.09, 0.02, w2, 0.35, -0.7, 0.05), box(0.07, 0.1, 0.04, mat(0x8a8a80), 0.64, 0.05, 0.06)); d.position.set(-0.6, 0.97, 0); g.add(d); return { g, part: d, move: { p: [0, 0, 0], r: [0, -0.9, 0] }, top: 2.1 }; },
  machine: (pr, M) => { const g = G(); g.add(klaar(tafel(0.9, 0.5, 0.765, 0xd8b088))); const tw = instance(M, "typemachine"); if (tw) { tw.position.set(-0.1, 0.765, 0); g.add(tw); } else g.add(box(0.36, 0.22, 0.14, mat(0x1a1a1a), 0, 0.88, 0)); const p = G(); for (let i = 0; i < 5; i++) { const b = box(0.21, 0.012, 0.297, mat(i % 2 ? 0x5a6a9a : 0xe8e4d4), 0, i * 0.013, 0); b.rotation.y = (i % 3 - 1) * 0.05; p.add(b); } p.position.set(0.3, 0.775, 0.05); g.add(p); return { g, part: p, move: { p: [-0.1, 0, 0.25], r: [0, 0.6, 0] }, top: 1.3 }; },
  letters: () => { const g = G(); g.add(klaar(tafel(0.5, 0.38, 0.74, 0xd8b088))); const p = G(); for (let i = 0; i < 4; i++) { const l = box(0.17, 0.006, 0.12, mat([0xe4ddc6, 0xd8e0ec, 0xe8dcc0][i % 3]), 0, 0.745 + i * 0.008, 0); l.rotation.y = i * 0.25; const z = box(0.024, 0.001, 0.028, mat(0xa83a2c), 0.065, 0.7488 + i * 0.008, -0.04); l.add(z); z.position.set(0.065, 0.0035, -0.04); p.add(l); } g.add(p); return { g, part: p, move: { p: [0.15, 0, 0.1], r: [0, 0.5, 0] }, top: 1.1 }; },
  pram: () => { const g = G(); const p = G(); p.add(box(0.7, 0.4, 0.4, mat(0x2a3a4a), 0, 0.55, 0)); [[-0.28, -0.18], [0.28, -0.18], [-0.28, 0.18], [0.28, 0.18]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 5, 12), mat(0x222222)); w.position.set(x, 0.14, z); p.add(w); }); g.add(p); return { g, part: p, move: { p: [0.3, 0, 0.2], r: [0, 0.4, 0] }, top: 1.1 }; },
};

// RFT-radio, ook in het kantoor gebruikt
export function radioModel() {
  const g = new THREE.Group();
  const wood = mat(0x5a3a22); g.add(box(0.36, 0.2, 0.14, wood, 0, 0.1, 0));
  const front = tex(64, 32, (c, w, h) => { c.fillStyle = "#c8bc98"; c.fillRect(0, 0, w, h); c.fillStyle = "#3a3226"; for (let y = 4; y < h - 4; y += 3) c.fillRect(4, y, 26, 1); c.fillStyle = "#e9d58a"; c.fillRect(34, 6, 26, 8); c.fillStyle = "#222"; c.fillRect(46, 6, 1, 8); c.font = "bold 7px Arial"; c.fillText("RFT", 38, 26); });
  const f = plane(0.33, 0.16, tm(front), 0, 0.1, 0.071); g.add(f);
  const dial = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.035), new THREE.MeshBasicMaterial({ color: 0x55462a })); dial.position.set(0.075, 0.13, 0.073); g.add(dial); g.userData.dial = dial;
  [-0.1, 0.12].forEach(x => { const k = cyl(0.018, 0.018, 0.02, mat(0x1e1a14), x + 0.02, 0.04, 0.075, 10); k.rotation.x = Math.PI / 2; g.add(k); });
  return g;
}

const SPOTS = (arr) => arr.filter(Boolean);

export function buildInterior(kind, data = {}, M = {}) {
  const S = new THREE.Scene(); S.background = new THREE.Color(0x151512); S.fog = new THREE.Fog(0x151512, 5, 11);
  const cam = new THREE.PerspectiveCamera(58, 1, 0.05, 30);
  const spots = []; const anim = []; const props = {};
  const spot = (obj, key, label, anchor) => { obj.traverse(m => m.userData.tap = key); spots.push({ obj, key, label, anchor: anchor || null }); };
  const r = seeded(data.seed || 7);
  let camPos = new THREE.Vector3(0, 1.6, 2.6), look = new THREE.Vector3(0, 1.1, -1), fitW = 3.8;

  if (kind === "stairs") {
    const platte = data.platte;
    room(S, { w: 4.2, d: 4.4, h: 3.2, wall: platte ? 0xcfcab8 : 0xc2b48e, low: { h: 1.4, color: platte ? 0x9aa8a0 : 0x5f7058, line: platte ? 0x5a6a64 : 0x2e3a2c }, floor: platte ? ["terr", 1.6, 0xe4e4dc] : ["check", 1.7], ceil: 0xc4bca4, lijst: !platte, plint: platte ? 0x5a5e58 : 0x3a2a1c, lamp: "bol", bulbI: 3.9, ambI: 0.62, door: platte ? { kind: "staal", color: 0x8a9088 } : { kind: "paneel", color: 0x6a4a30 } }, M);
    // trap omhoog rechts: dichte treden, wang, spijlen en leuning
    const T = new THREE.Group(), trede = platte ? photoMat("terr", 0.7, 0.2, { tint: 0xe8e4d8 }) : hout(0xc89a70), stoot = platte ? verf(0xb8b4a6) : verf(0x7a6a50), ijzer = lam({ color: platte ? 0x4a5a5a : 0x2a221a, flatShading: false });
    for (let i = 0; i < 9; i++) { const y = (i + 1) * 0.18, z = 0.9 - i * 0.32; T.add(box(1.06, y - 0.035, 0.32, stoot, 1.55, (y - 0.035) / 2, z), box(1.14, 0.035, 0.36, trede, 1.53, y - 0.018, z + 0.015)); [0.08, -0.08].forEach(q => T.add(platte ? box(0.012, 0.86, 0.012, ijzer, 0.99, y + 0.43, z + q) : cyl(0.014, 0.018, 0.84, ijzer, 0.99, y + 0.42, z + q, 8))); }
    { const lb = Math.hypot(2.88, 1.62), hl = box(platte ? 0.05 : 0.06, 0.05, lb, platte ? lam({ color: 0x6a3a2c, flatShading: false }) : hout(0xb07a54), 0.99, 1.88, -0.38); hl.rotation.x = Math.atan2(1.62, 2.88); T.add(hl); T.add(platte ? box(0.06, 1.1, 0.06, ijzer, 0.99, 0.55, 1.08) : cyl(0.05, 0.06, 1.15, hout(0xb07a54), 0.99, 0.575, 1.08, 12)); if (!platte) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), hout(0xb07a54)); b.position.set(0.99, 1.2, 1.08); T.add(b); } }
    S.add(klaar(T)); if (!platte) { const w = raam({ w: 0.8, h: 1.0, y: 1.95, view: "melk", nacht: !dag(data), koz: 0xb8a888 }); aan(S, w, "achter", 1.5); }
    const stairsHit = box(1.2, 1.8, 3.0, new THREE.MeshBasicMaterial({ visible: false }), 1.5, 0.9, -0.4); S.add(stairsHit);
    spot(stairsHit, "doors", platte ? "Lift & flats" : "Stairs & flats", new THREE.Vector3(1.4, 2.1, -0.6));
    if (platte) { const l = new THREE.Group(), st = lam({ color: 0x9aa09c, flatShading: false }); l.add(box(0.98, 2.14, 0.06, st, 0, 1.07, 0.06), box(0.4, 1.98, 0.02, lam({ color: 0xb0b6b0, flatShading: false }), -0.205, 1.0, 0.1), box(0.4, 1.98, 0.02, lam({ color: 0xb0b6b0, flatShading: false }), 0.205, 1.0, 0.1), box(0.1, 0.16, 0.03, mat(0x4a4e4a), 0.62, 1.15, 0.05)); l.add(box(0.03, 0.03, 0.01, lam({ color: 0xff5a3a, emissive: 0x902010 }), 0.62, 1.17, 0.07)); aan(S, klaar(l), "achter", 0.42); }
    // brievenbussen
    const mb = new THREE.Group(); const names = (data.people || []).slice(0, 12);
    const mbTex = tex(512, 256, (g, w, h) => { g.fillStyle = "#3c4a3c"; g.fillRect(0, 0, w, h); const cols = 4, rows = 3, cw = w / cols, ch = h / rows; for (let i = 0; i < cols * rows; i++) { const x = (i % cols) * cw, y = Math.floor(i / cols) * ch, q = g.createLinearGradient(0, y, 0, y + ch); q.addColorStop(0, "#6e8070"); q.addColorStop(1, "#54654f"); g.fillStyle = q; g.fillRect(x + 5, y + 5, cw - 10, ch - 10); g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(x + 5, y + 5, cw - 10, 2); g.fillStyle = "#1a1e1a"; g.fillRect(x + 20, y + 18, cw - 40, 7); g.fillStyle = "#c0b48c"; g.beginPath(); g.arc(x + cw - 20, y + 42, 4, 0, 7); g.fill(); g.fillStyle = "#e9e2cc"; g.fillRect(x + 16, y + ch - 32, cw - 32, 18); g.fillStyle = "#222"; g.font = "bold 14px 'Courier New', monospace"; g.textAlign = "center"; g.fillText((names[i] && names[i].ln || "").toUpperCase().slice(0, 10), x + cw / 2, y + ch - 18); } });
    mb.add(box(1.34, 0.69, 0.16, lam({ color: 0x3c4a3c, flatShading: false }), 0, 0, -0.01), plane(1.3, 0.65, tm(mbTex), 0, 0, 0.075)); mb.position.set(-1.98, 1.45, -0.7); mb.rotation.y = Math.PI / 2; S.add(mb);
    spot(mb, "letterboxes", "Letterboxes", new THREE.Vector3(-1.95, 1.95, -0.7));
    // Hausbuch op een plankje
    const hb = new THREE.Group(); hb.add(box(0.5, 0.03, 0.3, hout(), 0, 0, 0), box(0.03, 0.14, 0.2, hout(), -0.18, -0.08, 0), box(0.03, 0.14, 0.2, hout(), 0.18, -0.08, 0)); const book = new THREE.Group(); book.add(box(0.26, 0.012, 0.34, mat(0x2f4a7a), 0, 0, 0), box(0.25, 0.035, 0.33, mat(0xe0d8c0), 0.003, 0.023, 0), box(0.26, 0.012, 0.34, mat(0x2f4a7a), 0, 0.046, 0), box(0.14, 0.002, 0.07, mat(0xe9e2cc), 0, 0.053, -0.06)); book.position.y = 0.022; book.rotation.y = 0.2; hb.add(book);
    hb.position.set(-1.85, 1.0, 0.9); S.add(hb); spot(hb, "hausbuch", "Hausbuch", new THREE.Vector3(-1.85, 1.35, 0.9));
    const ho = lijst(0.36, 0.5, (g, w, h) => { g.fillStyle = "#e8e0c8"; g.fillRect(0, 0, w, h); g.fillStyle = "#222"; g.textAlign = "center"; g.font = "bold 30px Arial"; g.fillText("Hausordnung", w / 2, 46); for (let y = 76; y < h - 24; y += 13) { g.fillStyle = "rgba(40,40,40,.55)"; g.fillRect(24, y, w - 48 - (y * 7 % 5) * 14, 3); } }); ho.position.y = 1.72; aan(S, ho, "links", 0.9);
    // verdeelkast (microfoons)
    const jb = new THREE.Group(), grijs = lam({ color: 0x7b8074, flatShading: false }); jb.add(box(0.45, 0.6, 0.12, grijs, 0, 0, 0), box(0.41, 0.56, 0.012, lam({ color: 0x878c80, flatShading: false }), 0, 0, 0.064), box(0.03, 0.06, 0.02, mat(0x2a2a28), 0.15, 0, 0.074), plane(0.1, 0.09, tm(tex(64, 64, g => { g.fillStyle = "#d8b23e"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#1a1a1a"; g.beginPath(); g.moveTo(36, 6); g.lineTo(18, 36); g.lineTo(31, 36); g.lineTo(26, 58); g.lineTo(46, 26); g.lineTo(33, 26); g.fill(); })), 0, 0.14, 0.073)); jb.position.set(-0.5, 2.5, -2.1); S.add(jb); S.add(cyl(0.012, 0.012, 0.4, grijs, -0.62, 2.98, -2.13, 8), cyl(0.012, 0.012, 0.4, grijs, -0.4, 2.98, -2.13, 8));
    spot(jb, "junction", data.bugged ? "Junction box · bugged" : "Junction box", new THREE.Vector3(-0.5, 2.9, -2.0));
    // kolenemmers, kinderwagen
    if (!platte) { const em = new THREE.Group(), z = lam({ color: 0x3a3a38, flatShading: false }); [[-1.6, -1.8], [-1.22, -1.92]].forEach(([x, q]) => { em.add(cyl(0.16, 0.12, 0.3, z, x, 0.15, q, 18), cyl(0.165, 0.165, 0.014, z, x, 0.3, q, 18)); for (let i = 0; i < 9; i++) { const b = box(0.1, 0.06, 0.07, mat(0x151517), x - 0.07 + (i % 3) * 0.07, 0.31 + (i % 2) * 0.03, q - 0.06 + Math.floor(i / 3) * 0.06); b.rotation.set(i, i * 2, 0.3); em.add(b); } }); S.add(klaar(em)); }
    const door = deur({ w: 0.88, h: 2.02, kind: platte ? "glad" : "paneel", color: platte ? 0xa8845a : 0x6a4a30 }); door.position.set(-0.6, 0, -2.155); door.add(plane(0.16, 0.05, tm(label(data.home ? "" : "", 64, 20, "#d8c890", "#222")), 0.02, 1.52, 0.045)); S.add(door);
    if (data.home) { spot(door, "home", "Your flat", new THREE.Vector3(-0.6, 2.2, -2.05)); }
    if (data.kw) { const d2 = deur({ w: 0.86, h: 2.02, color: 0x7a5636 }); d2.position.set(0.45, 0, -2.155); d2.add(plane(0.2, 0.065, tm(label("LINDE", 128, 40, "#e9e2cc", "#222", "bold 24px Arial")), 0, 1.55, 0.045)); S.add(d2); spot(d2, "kw", "3rd floor left", new THREE.Vector3(0.45, 2.3, -2.05)); }
    S.add(kleed(0.7, 0.42, data.winter ? "#8a8a84" : "#5a4632", data.winter ? "#c8c8c2" : "#7a6248", -0.6, -1.8));
    camPos.set(-0.2, 1.65, 2.5); look.set(-0.3, 1.25, -1.2); fitW = 3.8;
  }

  else if (kind === "flat") {
    const beh = data.home && (data.era || "k83");
    room(S, { w: 4.6, d: 4.2, h: 3.0, wallTex: beh === "k76" ? behang("ring", "#c8a878", "#a8703c", "#8a5228") : beh === "k83" || beh === "k92" ? behang("bloem", "#cfc09a", "#a8875a", "#8c8a5c") : behang("streep", "#c2b288", "#a8946a", "#8e6a4a"), floor: ["boards", 1.7], ceil: 0xc8c0aa, lijst: true, bulb: 0xffc98a, bulbI: 4, lamp: "kap", door: { kind: "paneel", color: 0xd0c8b2 } }, M);
    S.add(kleed(2.2, 1.5, "#6e3a2c", "#b8925a", -0.2, 0.25));
    // kachelofen
    const ofTex = tex(64, 128, (g, w, h) => { g.fillStyle = "#3f5a4a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#2a3d32"; g.lineWidth = 2; for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 16) g.strokeRect(x + 1, y + 1, 14, 14); g.fillStyle = "#1a1a18"; g.fillRect(20, 92, 24, 16); });
    const oven = box(0.7, 2.0, 0.6, tm(ofTex), -1.9, 1.0, -1.6); S.add(oven); spot(oven, "s_oven", "Tiled stove", new THREE.Vector3(-1.9, 2.2, -1.6));
    // bank + tafel + stoelen
    const sofa = new THREE.Group(), sm = mat(0x7a5a3a), sfa = furn(M, "sofa_03", { s: [0.68, 0.76, 0.78] }); if (sfa) sofa.add(sfa); else { sofa.add(box(1.8, 0.42, 0.8, sm, 0, 0.21, 0)); sofa.add(box(1.8, 0.5, 0.18, sm, 0, 0.6, -0.32)); } sofa.position.set(0.9, 0, -1.6); S.add(sofa); spot(sofa, "s_sofa", "Sofa", new THREE.Vector3(0.9, 1.0, -1.6));
    const table = new THREE.Group(), tbl = furn(M, "dining_table", { s: [0.56, 0.86, 0.62] });
    if (tbl) table.add(tbl);
    else {
      table.add(box(1.1, 0.05, 0.8, mat(0x4a3220), 0, 0.74, 0)); [[-0.48, -0.33], [0.48, -0.33], [-0.48, 0.33], [0.48, 0.33]].forEach(([x, z]) => table.add(box(0.05, 0.72, 0.05, mat(0x3a2818), x, 0.36, z)));
      const cloth = box(0.6, 0.006, 0.6, mat(0xd8cfb8), 0, 0.77, 0); cloth.rotation.y = 0.78; table.add(cloth);
    }
    table.position.set(-0.3, 0, 0.1); S.add(table);
    const era = data.home ? data.era || "k83" : null;   // W2a: de eigen flat per tijdvak (home.js)
    if (era && data.table) tableTop(table, data.table);
    if (era && era !== "k92" && !data.search) {   // Q5: kleerkast met de koffer erop
      const kast = furn(M, "GothicCabinet_01", { p: [-1.98, 0, -0.45], r: Math.PI / 2, s: [0.55, 0.785, 0.46] });
      if (kast) S.add(kast); else { S.add(box(0.5, 1.85, 0.9, mat(0x4a3220), -1.98, 0.925, -0.45)); S.add(box(0.02, 1.7, 0.02, mat(0x2a1d12), -1.72, 0.95, -0.45)); }
      const cs = new THREE.Group(), koffer = furn(M, "vintage_suitcase", { only: 0, s: 0.98 }); if (koffer) { koffer.rotation.set(-Math.PI / 2, 0, Math.PI / 2 + 0.12); cs.add(koffer); } else cs.add(box(0.36, 0.2, 0.62, mat(era === "m61" || era === "k62" ? 0x8a6a42 : 0x5a2f22), 0, 0, 0));
      cs.position.set(-1.96, 1.95, -0.45); S.add(cs); spot(cs, "s_case", "Suitcase", new THREE.Vector3(-1.9, 2.3, -0.45));
    }
    if (era && !data.search) {   // spoor D · W6b: de opgevouwen krant op de bank
      const np = new THREE.Group(); np.add(box(0.34, 0.012, 0.24, mat(0xe2dccb), 0, 0, 0)); np.add(box(0.3, 0.013, 0.03, mat(0x3a3a3a), 0, 0.001, -0.08)); np.add(box(0.22, 0.013, 0.012, mat(0x8a8478), 0.02, 0.001, 0.0));
      np.position.set(0.35, 0.43, -1.5); np.rotation.y = 0.35; S.add(np); spot(np, "s_paper", "Newspaper", new THREE.Vector3(0.35, 0.9, -1.5));
    }
    spot(table, "table", data.search ? "Kitchen table" : era ? ({ m61: "Your mother", k62: "Katrin", k76: "Katrin & the baby", k83: "Katrin & Jens", k92: "Katrin & Jens" })[era] : "Kitchen table", new THREE.Vector3(-0.3, 1.25, 0.1));
    [[-0.95, 0.1], [0.35, 0.1]].forEach(([x, z]) => { const st = furn(M, "painted_wooden_chair_01", { p: [x, 0, z], r: x < 0 ? -Math.PI / 2 : Math.PI / 2, s: 0.94, tint: 0x9a6f48 }); if (st) return void S.add(st); const ch = new THREE.Group(); ch.add(box(0.4, 0.04, 0.4, mat(0x5a3d24), 0, 0.45, 0)); ch.add(box(0.4, 0.5, 0.04, mat(0x5a3d24), 0, 0.72, x < 0 ? -0.18 : 0.18)); ch.position.set(x, 0, z); ch.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; S.add(ch); });
    // radio op de kast, schilderij, telefoon, stopcontact, lamp
    const dress = furn(M, "WoodenTable_03", { p: [1.86, 0, 0.4], r: -Math.PI / 2, s: [0.92, 1.085, 0.74], tint: 0xc08a5c }); if (dress) S.add(dress); else { const shelf = box(1.2, 0.9, 0.4, mat(0x4f3520), 1.6, 0.45, 0.4); S.add(shelf); shelf.rotation.y = -Math.PI / 2; }
    const rad = radioModel(); rad.position.set(1.75, 0.9, 0.4); rad.rotation.y = -Math.PI / 2; S.add(rad); spot(rad, "s_radio", "Radio", new THREE.Vector3(1.75, 1.35, 0.4));
    if (era && !data.search) {   // spoor D · W6d: de la onder de radio, een stukje open
      const dw = new THREE.Group(); dw.add(box(0.44, 0.2, 0.5, mat(0x5f4228), 0, 0, 0)); dw.add(box(0.36, 0.02, 0.4, mat(0xd8cdb0), -0.01, 0.1, 0)); dw.add(box(0.03, 0.03, 0.12, mat(0xb8a878), -0.235, 0.02, 0)); [0xc8452e, 0x4a7a9a, 0xd8b23e].forEach((k, i) => dw.add(box(0.1, 0.02, 0.13, mat(k), -0.12, 0.115, -0.14 + i * 0.14)));
      dw.position.set(1.32, 0.68, 0.72); S.add(dw); spot(dw, "s_drawer", "The drawer", new THREE.Vector3(1.32, 0.98, 0.78));
    }
    const pic = new THREE.Group(); pic.add(box(0.6, 0.45, 0.03, mat(0x2a1d12), 0, 0, 0)); pic.add(plane(0.52, 0.37, tm(tex(64, 48, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#8aa0b8"); gr.addColorStop(1, "#c9b98a"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = "#3f5a3a"; g.fillRect(0, h * 0.6, w, h * 0.4); g.fillStyle = "#e9e2cc"; g.fillRect(40, 18, 6, 10); if (era === "m61" || era === "k62") { g.fillStyle = "#b8a684"; g.fillRect(0, 0, w, h); g.fillStyle = "#4a3e2e"; g.fillRect(24, 10, 16, 14); g.fillRect(18, 24, 28, 24); g.fillStyle = "#2a2018"; g.fillRect(22, 8, 20, 4); } })), 0, 0, 0.02)); pic.position.set(0.9, 1.6, -2.05); S.add(pic); spot(pic, "s_pic", era === "m61" || era === "k62" ? "Picture: your father" : "Picture: the Baltic", new THREE.Vector3(0.9, 2.0, -2.0));
    const noPhone = (era === "m61" || era === "k62") && !data.tel;   // W2b: telefoon via Kessler al in Akte I
    if (noPhone) { const klok = furn(M, "mantel_clock_01", { p: [1.88, 0.9, -0.02], r: -Math.PI / 2, s: 1.05 }); if (klok) S.add(klok); }
    const ph = noPhone ? null : instance(M, "telefoon"); if (!noPhone) { const phone = new THREE.Group(); if (ph) phone.add(ph); else phone.add(box(0.22, 0.1, 0.18, mat(0x6d1f1a), 0, 0.05, 0)); phone.position.set(1.65, 0.9, -0.05); phone.rotation.y = -1.2; S.add(phone); spot(phone, "s_phone", "Telephone", new THREE.Vector3(1.65, 1.3, -0.15)); }
    const sock = box(0.09, 0.09, 0.02, mat(0xe5e0d2), -1.0, 0.3, -2.06); S.add(sock); spot(sock, "s_socket", "Socket", new THREE.Vector3(-1.0, 0.6, -2.0));
    const lampG = new THREE.Group(); lampG.add(box(0.5, 0.3, 0.5, new THREE.MeshBasicMaterial({ visible: false }), 0, 0, 0)); lampG.position.set(0, 2.6, -0.2); S.add(lampG); spot(lampG, "s_lamp", "Ceiling lamp", new THREE.Vector3(0, 2.3, -0.2));
    if (!era || era === "k83" || era === "k92") { const jdoor = deur({ w: 0.8, h: 1.98, color: 0xd0c8b2 }); jdoor.position.set(-1.0, 0, -2.06); S.add(jdoor); S.add(plane(0.3, 0.2, tm(tex(64, 40, (g, w, h) => { g.fillStyle = "#e9e2cc"; g.fillRect(0, 0, w, h); g.fillStyle = "#2a4a7a"; g.font = "bold 12px Arial"; g.fillText("JENS", 14, 16); g.fillStyle = "#c42a1f"; g.fillRect(8, 24, 48, 8); })), -1.0, 1.55, -2.018));
    spot(jdoor, "s_jens", "Jens's room", new THREE.Vector3(-1.0, 2.25, -2.0)); }
    if (era === "k76") {   // de wieg bij het raam
      const cot = new THREE.Group(), wd = mat(0xd8c8a0); cot.add(box(0.9, 0.06, 0.5, wd, 0, 0.45, 0)); [[-0.42, -0.22], [0.42, -0.22], [-0.42, 0.22], [0.42, 0.22]].forEach(([x, z]) => cot.add(box(0.04, 0.85, 0.04, wd, x, 0.42, z)));
      for (let i = -4; i <= 4; i++) { cot.add(box(0.02, 0.35, 0.02, wd, i * 0.1, 0.65, -0.22)); cot.add(box(0.02, 0.35, 0.02, wd, i * 0.1, 0.65, 0.22)); }
      cot.add(box(0.8, 0.08, 0.42, mat(0xe8e0f0), 0, 0.52, 0)); cot.add(box(0.22, 0.12, 0.18, mat(0xf0d8c0), -0.25, 0.6, 0));
      cot.position.set(1.7, 0, -1.2); cot.rotation.y = Math.PI / 2; S.add(cot); spot(cot, "s_cot", "The cot", new THREE.Vector3(1.7, 1.2, -1.2));
    }
    if (era === "k76" || era === "k83" || era === "k92") {   // televisie (G3, historicus: in 1961–62 bij jullie nog niet; 1976 en 1985 zwart-wit RFT in een houten kast op pootjes; 1992 een zwart West-toestel)
      const tv = new THREE.Group(), k92 = era === "k92";
      if (k92) { tv.add(box(0.6, 0.48, 0.46, mat(0x1a1a1a), 0, 0.24, 0)); tv.add(plane(0.5, 0.38, lam({ color: 0x7a8a96, emissive: 0x2a3440 }), 0, 0.26, 0.235)); tv.add(box(0.1, 0.03, 0.01, mat(0x3a3a3a), 0.2, 0.03, 0.235)); tv.add(box(0.7, 0.45, 0.42, mat(0x2a2a2a), 0, -0.22, 0)); }
      else { const wood = mat(era === "k76" ? 0x6a4428 : 0x5a3a22); tv.add(box(0.66, 0.52, 0.44, wood, 0, 0.26, 0)); tv.add(plane(0.42, 0.34, lam({ color: 0x8e9692, emissive: 0x2c3230 }), -0.07, 0.28, 0.225)); tv.add(box(0.12, 0.36, 0.01, mat(0xc8bca0), 0.23, 0.28, 0.222)); [0.18, 0.08].forEach(y => tv.add(cyl(0.022, 0.022, 0.02, mat(0x1a1a1a), 0.23, y + 0.12, 0.232, 8)));
        tv.children[tv.children.length - 1].rotation.x = Math.PI / 2; tv.children[tv.children.length - 2].rotation.x = Math.PI / 2;
        [[-0.26, -0.16], [0.26, -0.16], [-0.26, 0.16], [0.26, 0.16]].forEach(([x, z]) => tv.add(box(0.035, 0.45, 0.035, mat(0x2a1d12), x, -0.22, z))); }
      tv.position.set(-1.75, 0.45, 1.1); tv.rotation.y = Math.PI / 2; S.add(tv); spot(tv, "s_tv", "Television", new THREE.Vector3(-1.75, 1.35, 1.1));
    }
    if (era) {   // G3 · kleine dingen (Poly Haven + eigen): vensterbank met melkkan, gieter, kolenkasten bij de kachel; recorder van Jens
      S.add(box(0.22, 0.04, 1.2, mat(0xc8c0a8), 2.17, 1.03, -1.2));
      const jug = instance(M, "ph_jug_01"); if (jug) { jug.position.set(2.15, 1.05, -0.8); jug.rotation.y = -1.2; S.add(jug); }
      const plant = furn(M, "potted_plant_02", { p: [2.12, 1.05, -1.5], s: 0.42, r: 0.7 }); if (plant) S.add(plant);
      const can = instance(M, "ph_watering_can_metal_01"); if (can) { can.position.set(2.05, 0, -0.55); can.rotation.y = 2.4; S.add(can); }
      const kk = new THREE.Group(); kk.add(box(0.36, 0.34, 0.28, mat(0x3a3c38), 0, 0.17, 0)); kk.add(box(0.36, 0.03, 0.3, mat(0x4a4c48), 0, 0.35, 0)); for (let i = 0; i < 5; i++) kk.add(box(0.12, 0.05, 0.07, mat(0x161618), -0.1 + (i % 3) * 0.1, 0.39, -0.05 + Math.floor(i / 3) * 0.08));
      kk.position.set(-1.35, 0, -1.75); S.add(kk);
      if (era === "k83" || era === "k92") {   // historicus: Geracord GC 6020 (1980–82), draagbaar, plastic; 1992 een radiorecorder uit het Westen
        const rec = new THREE.Group(), k92 = era === "k92";
        if (k92) { rec.add(box(0.46, 0.2, 0.12, mat(0x1c1c1c), 0, 0.1, 0)); [-0.15, 0.15].forEach(x => rec.add(cyl(0.065, 0.065, 0.01, mat(0x3a3a3a), x, 0.1, 0.062, 12))); rec.children.slice(-2).forEach(c => c.rotation.x = Math.PI / 2); rec.add(box(0.1, 0.06, 0.01, mat(0x5a6a7a), 0, 0.12, 0.062)); rec.add(box(0.34, 0.02, 0.02, mat(0x9a9a9a), 0, 0.23, 0)); }
        else { rec.add(box(0.3, 0.09, 0.19, mat(0x8a8478), 0, 0.045, 0)); rec.add(box(0.12, 0.055, 0.005, mat(0x1e2228), -0.07, 0.05, 0.097)); rec.add(box(0.1, 0.06, 0.004, mat(0x5a564e), 0.08, 0.05, 0.097)); for (let i = 0; i < 5; i++) rec.add(box(0.026, 0.014, 0.03, mat(0x2a2a2a), -0.08 + i * 0.035, 0.097, 0.05)); rec.add(box(0.22, 0.015, 0.015, mat(0x3a3a3a), 0, 0.12, -0.06)); }
        rec.position.set(1.6, 0.9, 0.88); rec.rotation.y = -Math.PI / 2; S.add(rec);
      }
    }
    const licht = !data.tod || !/night|evening|dusk/.test(data.tod);   // E4: overdag valt er licht door het raam, 's avonds brandt alleen de lamp
    const win = plane(1.0, 1.1, new THREE.MeshBasicMaterial({ color: !licht ? 0x1c2740 : data.winter ? 0x9aa4b0 : 0xa9bccd }), 2.235, 1.6, -1.2, -Math.PI / 2); win.userData.raam = true; S.add(win);
    const koz = mat(0xc9c2ae); [[1.18, 0.07, 2.16], [1.18, 0.07, 1.05], [1.06, 0.035, 1.85]].forEach(([d, h, y]) => S.add(box(0.05, h, d, koz, 2.225, y, -1.2))); [[-0.555, 0.07], [0, 0.05], [0.555, 0.07]].forEach(([z, d]) => S.add(box(0.05, 1.1, d, koz, 2.225, 1.6, -1.2 + z)));   // kozijn met middenstijl en bovenlicht
    if (licht && data.tod) { const zon = new THREE.PointLight(data.winter ? 0xdde6f0 : 0xfff1d8, 6, 7, 1.25); zon.position.set(1.75, 1.75, -1.1); S.add(zon); S.add(new THREE.HemisphereLight(0xd6dbe0, 0x6a5a48, 0.85)); }
    if (era && !data.search && !data.alone) {   // W2a: wie er thuis is
      if (era === "m61") S.add(figure(M, "fig_burgeres", -0.75, 0.75, 2.6, 1.62, { face: anonFace("t:Mother56", "f", 56, 1), ch: 1 }));   // je moeder
      else S.add(figure(M, "fig_vrouw", -0.75, 0.75, 2.6, 1.63, { face: "katrin", ch: { k62: 1, k76: 2, k83: 3, k92: 4 }[era] }));   // Katrin, met haar eigen gezicht (E4)
      if (era === "k83") S.add(figure(M, "fig_burger", 0.25, 0.75, -2.4, 1.68, { kid: true, face: "jens", ch: 3 }));
      if (era === "k92") S.add(figure(M, "fig_burger", 0.25, 0.75, -2.4, 1.68, { teen: true, face: "jens", ch: 4 }));
    }
    camPos.set(0.1, 1.7, 2.6); look.set(0, 1.0, -1.0); fitW = 4.2;
  }

  else if (kind === "kneipe") {
    room(S, { w: 5.0, d: 4.6, h: 3.0, wall: 0xc09a5c, low: { h: 1.45, tex: ["panel", 1.5, 0xffffff, 0.8], sy: 1.9, rand: 0.06 }, floor: ["boards", 1.7, 0xb8a894], ceil: 0xa88a58, lijst: true, plint: 0x2e1c10, lamp: "kap", bulb: 0xffb868, bulbI: 5.2, amb: 0x8a6844, ambI: 0.66, door: { kind: "paneel", color: 0x4a3020 } }, M);
    // tapkast: betimmering, blad, voetstang, tapzuil met drie kranen
    const bar = new THREE.Group(), kop2 = lam({ color: 0xc8a050, flatShading: false }), blad = hout(0xd09a70); bar.add(box(2.6, 1.0, 0.56, photoMat("panel", 1.8, 0.55, { n: 0.8 }), 0, 0.52, 0), box(2.76, 0.06, 0.72, blad, 0, 1.06, 0), box(2.7, 0.04, 0.03, kop2, 0, 0.98, 0.3), box(2.66, 0.1, 0.6, hout(0x8a6448), 0, 0.05, 0));
    { const st = cyl(0.018, 0.018, 2.5, kop2, 0, 0.2, 0.42, 10); st.rotation.z = Math.PI / 2; bar.add(st); [-1.1, 0, 1.1].forEach(x => bar.add(box(0.03, 0.03, 0.14, kop2, x, 0.2, 0.35))); }
    bar.add(cyl(0.045, 0.06, 0.34, kop2, -0.2, 1.26, 0, 16), box(0.52, 0.07, 0.08, kop2, -0.2, 1.44, 0)); for (let i = 0; i < 3; i++) { const x = -0.4 + i * 0.2; bar.add(cyl(0.012, 0.012, 0.09, kop2, x, 1.38, 0.09, 8), cyl(0.014, 0.02, 0.12, lam({ color: 0xe8e0cc, flatShading: false }), x, 1.52, 0.03, 10)); }
    bar.add(box(0.6, 0.012, 0.24, lam({ color: 0x9aa0a0, flatShading: false }), -0.2, 1.095, 0.06)); [[-0.32, 0.1], [-0.18, 0.12], [0.75, 0.16]].forEach(([x, z]) => bar.add(pils(x, 1.095, z))); [0.95, 1.05, 1.15].forEach((x, i) => bar.add(cyl(0.034, 0.028, 0.14, lam({ color: 0xe0e8ea, transparent: true, opacity: 0.4, flatShading: false }), x, 1.165, -0.1 + (i % 2) * 0.08, 12)));
    bar.position.set(0.9, 0, -1.4); S.add(klaar(bar));
    const kassa = furn(M, "CashRegister_01", { p: [2.05, 1.09, -1.45], r: Math.PI + 0.3, s: 0.6 }); if (kassa) S.add(kassa);
    // achterwand: spiegel, twee planken flessen en glazen
    const bottles = new THREE.Group(); bottles.add(plane(2.7, 1.15, lam({ color: 0x8a8468, emissive: 0x2a2214, flatShading: false }), 0, 1.95, -0.095), box(2.86, 0.06, 0.05, blad, 0, 2.55, -0.08), box(0.06, 1.2, 0.05, blad, -1.4, 1.95, -0.08), box(0.06, 1.2, 0.05, blad, 1.4, 1.95, -0.08), box(2.8, 0.035, 0.24, blad, 0, 1.45, 0), box(2.8, 0.035, 0.22, blad, 0, 1.98, 0), box(2.8, 0.88, 0.34, photoMat("panel", 1.8, 0.45), 0, 0.44, 0.03), box(2.86, 0.04, 0.4, blad, 0, 0.9, 0.03));
    const fk = [0x2a5a2a, 0x7a3e1a, 0xd8d8c8, 0x3a2a4a, 0x8a5a20, 0x1e3e2e], ek = [0xe8e0c8, 0xb83a2a, 0xd8b23e, 0x2a4a7a, 0xe8e0c8]; for (let i = 0; i < 17; i++) { bottles.add(fles(fk[(i * 5) % 6], -1.24 + i * 0.155, 1.468, 0.0, 0.95 + (i % 3) * 0.08, ek[(i * 3) % 5])); if (i % 5 !== 3) bottles.add(i < 9 ? fles(fk[(i * 7 + 2) % 6], -1.24 + i * 0.155, 1.998, 0, 1.0, ek[(i * 2 + 1) % 5]) : cyl(0.032, 0.026, 0.13, lam({ color: 0xdfe8ea, transparent: true, opacity: 0.45, flatShading: false }), -1.24 + i * 0.155, 2.063, 0, 12)); }
    bottles.position.set(0.9, 0, -2.15); S.add(klaar(bottles));
    const barman = figure(M, "fig_arbeider", 0.9, -1.85, 0); S.add(barman);
    spot(bar, "barman", "The barman", new THREE.Vector3(0.9, 2.05, -1.6));
    if (data.tv !== false) {   // spoor D · W6d: het toestel boven de tap
      const tv = new THREE.Group(); tv.add(box(0.62, 0.46, 0.4, hout(0xd8a078), 0, 0, 0)); tv.add(plane(0.42, 0.32, lam({ color: 0x9ab0ae, emissive: 0x4a5a58 }), -0.06, 0.01, 0.205)); tv.add(box(0.1, 0.36, 0.01, mat(0xc8bca0), 0.23, 0.01, 0.205)); [0.1, 0].forEach(y => { const k = cyl(0.022, 0.022, 0.02, mat(0x1a1a1a), 0.23, y, 0.215, 12); k.rotation.x = Math.PI / 2; tv.add(k); }); tv.add(box(0.74, 0.04, 0.46, hout(), 0, -0.25, 0));
      tv.position.set(-0.95, 2.12, -2.02); tv.rotation.set(0.12, 0.1, 0); S.add(tv); spot(tv, "k_tv", "The television", new THREE.Vector3(-0.95, 2.5, -1.95));
    }
    // stamtafels met gasten
    const statafel = (x, z) => { const t = new THREE.Group(), h = furn(M, "round_wooden_table_01", { s: [0.6, 1.06, 0.6], tint: 0xb88a68 }); if (h) t.add(h); else t.add(cyl(0.38, 0.38, 0.05, hout(), 0, 1.03, 0, 24), cyl(0.05, 0.08, 1.02, hout(), 0, 0.51, 0, 12)); const g = new THREE.Group(); [[0.16, 0.06], [-0.15, 0.1], [0.02, -0.18]].forEach(([a, b], i) => g.add(pils(a, 1.062, b, [0.85, 0.5, 0.7][i]))); g.add(cyl(0.06, 0.05, 0.03, lam({ color: 0x5a7a7a, flatShading: false }), 0.02, 1.08, 0.18, 16)); t.add(klaar(g)); t.position.set(x, 0, z); S.add(t); return t; };
    const t1 = statafel(-1.5, -0.6);
    S.add(figure(M, "fig_vrouw", -1.95, -0.7, Math.PI / 2)); S.add(figure(M, "fig_burger", -1.05, -0.45, -Math.PI / 2));
    spot(t1, "table1", "Corner table", new THREE.Vector3(-1.5, 2.05, -0.6));
    const t2 = statafel(-0.3, 0.6); S.add(figure(M, figEra() >= 3 ? "fig_punk" : "fig_arbeider", -0.75, 0.55, Math.PI / 2)); S.add(figure(M, "fig_burgeres", 0.12, 0.7, -Math.PI / 2));
    spot(t2, "table2", "Table by the door", new THREE.Vector3(-0.3, 2.05, 0.6));
    // raam met halve vitrage, foto's, jassen
    aan(S, raam({ w: 1.2, h: 1.15, y: 1.3, view: "gevel", nacht: !dag(data), winter: data.winter, net: "half", koz: 0x5a3c26, gordijn: 0x7a2e22 }), "links", -0.95);
    [[1.55, 0.36, 0.28, 0], [2.0, 0.28, 0.36, 1], [-1.95, 0.3, 0.24, 2]].forEach(([u, w, h, i]) => { const l = lijst(w, h, i === 1 ? (g, W, H) => { g.fillStyle = "#b8a47c"; g.fillRect(0, 0, W, H); g.fillStyle = "#6a563a"; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(W * (0.2 + (k % 3) * 0.3), H * (0.34 + Math.floor(k / 3) * 0.3), W * 0.07, 0, 7); g.fill(); g.fillRect(W * (0.1 + (k % 3) * 0.3), H * (0.4 + Math.floor(k / 3) * 0.3), W * 0.2, H * 0.2); } } : landschap, 0x4a2e1c); l.position.y = 1.95; if (i < 2) aan(S, l, "rechts", -1.6 + (u - 1.5) * 1.6); else aan(S, l, "achter", u); });
    { const k = new THREE.Group(); k.add(box(1.0, 0.09, 0.025, hout(), 0, 1.75, 0.055)); [-0.36, -0.12, 0.12, 0.36].forEach((x, i) => { k.add(box(0.02, 0.05, 0.07, kop2, x, 1.74, 0.09)); if (i !== 2) { const c = cyl(0.07, 0.16, 0.85, lam({ color: [0x4a4a42, 0x5a4636, 0, 0x3a4652][i], flatShading: false }), x, 1.3, 0.13, 10); c.scale.z = 0.5; k.add(c); } }); klaar(k); aan(S, k, "rechts", -0.55); }
    // briefje en kaars (1989: Gueffroy)
    const note = plane(0.25, 0.32, tm(tex(96, 122, (g, w, h) => { g.fillStyle = "#efe9d8"; g.fillRect(0, 0, w, h); g.fillStyle = "#3a3a3a"; for (let y = 16; y < h - 10; y += 11) g.fillRect(10, y, w - 20 - (y % 3) * 12, 2.4); })), -2.4, 1.72, 0.6, Math.PI / 2); S.add(note);
    if (data.candle) { S.add(box(0.14, 0.03, 0.24, hout(), -2.36, 1.5, 0.6)); candle(S, -2.34, 1.515, 0.6, false); const cl = new THREE.PointLight(0xffa040, 1.2, 2); cl.position.set(-2.25, 1.75, 0.6); S.add(cl); anim.push(t => cl.intensity = 1.2 + Math.sin(t * 13) * 0.15 + Math.sin(t * 7.3) * 0.15); }
    spot(note, "note", data.candle ? "A note and a candle" : "Notice", new THREE.Vector3(-2.35, 2.05, 0.6));
    const wc = deur({ w: 0.76, h: 1.98, color: 0x5a3c26 }); wc.position.set(2.45, 0, 0.6); wc.rotation.y = -Math.PI / 2; wc.add(plane(0.17, 0.11, tm(label("00", 64, 40, "#e9e2cc", "#222", "bold 28px Arial")), 0, 1.66, 0.05)); S.add(wc);
    spot(wc, "wc", "Toilet", new THREE.Vector3(2.4, 2.25, 0.5));
    // rook: zachte slierten onder het plafond
    const rk = new THREE.MeshBasicMaterial({ map: tex(128, 64, (g, w, h) => { const q = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, h / 2); q.addColorStop(0, "rgba(230,214,184,.5)"); q.addColorStop(1, "rgba(230,214,184,0)"); g.fillStyle = q; g.save(); g.translate(w / 2, 0); g.scale(2, 1); g.translate(-w / 2, 0); g.fillRect(0, 0, w, h); g.restore(); }), transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide });
    const sm = []; for (let i = 0; i < 9; i++) { const s = plane(1.8, 0.5, rk, -2 + r() * 4, 2.2 + r() * 0.5, -1.7 + r() * 2.4); s.receiveShadow = false; S.add(s); sm.push(s); }
    anim.push((t) => sm.forEach((s, i) => { s.position.x += Math.sin(t * 0.2 + i) * 0.0012; }));
    camPos.set(0.2, 1.75, 2.9); look.set(-0.1, 1.2, -0.8); fitW = 4.6;
  }

  else if (kind === "kaufhalle") {
    room(S, { w: 5.6, d: 5.0, h: 3.0, tl: true, wall: 0xd8d4c2, low: { h: 1.5, tex: ["wtile", 1.5, 0xf4f3ea], line: 0x6a8a9a }, floor: ["terr", 1.7, 0xf0ece0], ceil: 0xdedacc, plint: 0x6a6e68, bulb: 0xeef4ff, bulbI: 3.8, amb: 0xc8ccc8, ambI: 0.8, door: { kind: "staal", color: 0x8a9a9c, w: 1.0 } }, M);
    // gondels, half leeg: pakken, blikken en potten met algemene opschriften
    const shelves = new THREE.Group(), staal = lam({ color: 0xc4c6ba, flatShading: false }), prijs = lam({ color: 0xf2ecd4, flatShading: false });
    const gondel = (x, z, lang, kanten) => { const g = new THREE.Group(); g.add(box(0.05, 1.62, lang, staal, 0, 0.81, 0), box(0.62, 0.12, lang, lam({ color: 0x5a605a, flatShading: false }), 0, 0.06, 0)); kanten.forEach(k => { for (let l = 0; l < 4; l++) { const y = 0.16 + l * 0.38; g.add(box(0.3, 0.02, lang, staal, k * 0.16, y, 0), box(0.012, 0.045, lang, prijs, k * 0.312, y + 0.01, 0)); for (let z2 = -lang / 2 + 0.12; z2 < lang / 2 - 0.05;) { const soort = Math.floor(r() * 16), n = 1 + Math.floor(r() * 4), leeg = r() < 0.42, br = 0.1 + r() * 0.03; if (!leeg) for (let q = 0; q < n && z2 < lang / 2 - 0.05; q++, z2 += br + 0.012) for (let dd = 0; dd < 1 + (r() > 0.5); dd++) { if (l === 1) g.add(pot([0x7a8a3a, 0xc8a24a, 0xa84a2a][soort % 3], k * (0.24 - dd * 0.1), y + 0.01, z2, 1.15)); else if (l === 3 || soort % 3) { const m = pak(soort, 0.06, 0.15 + (soort % 4) * 0.02, br, k * (0.25 - dd * 0.08), y + 0.01, z2); g.add(m); } else g.add(blik(soort, 0.045, 0.12, k * (0.24 - dd * 0.1), y + 0.01, z2)); } else z2 += 0.24 + r() * 0.3; } } }); g.position.set(x, 0, z); klaar(g); shelves.add(g); };
    gondel(-2.68, -0.6, 3.2, [1]); gondel(-0.95, -0.75, 2.7, [-1, 1]);
    S.add(shelves); spot(shelves, "shelves", "Shelves", new THREE.Vector3(-0.95, 2.1, -1.0));
    [0, 1, 2].forEach(i => { const c = furn(M, "plastic_crate_02", { p: [-1.75, i * 0.25, -2.15], r: 0.06 * i, s: 1, tint: 0xb89a6a }); if (c) S.add(c); }); [[-2.2, 0, 1.75, 0.2], [-2.15, 0.12, 1.75, 0.5], [-2.2, 0.24, 1.78, 0.1]].forEach(([x, y, z, k]) => { const c = furn(M, "wicker_basket_01", { p: [x, y, z], r: k, s: 1.1 }); if (c) S.add(c); });
    // kassa met caissière
    const till = new THREE.Group(); till.add(box(1.1, 0.8, 0.6, verf(0x8a9a94), 0, 0.42, 0), box(1.16, 0.04, 0.66, lam({ color: 0xc8c8bc, flatShading: false }), 0, 0.84, 0), box(1.1, 0.05, 0.02, lam({ color: 0x4a6a7a, flatShading: false }), 0, 0.7, 0.305)); klaar(till); const kas = furn(M, "CashRegister_01", { p: [0.22, 0.86, 0.02], r: Math.PI, s: 0.62 }); till.add(kas || box(0.34, 0.22, 0.28, mat(0x3a3d3a), 0.2, 0.96, 0)); till.position.set(1.75, 0, 0.9); S.add(till);
    S.add(figure(M, "fig_burgeres", 1.65, 0.35, 0));
    spot(till, "till", "Checkout", new THREE.Vector3(1.7, 1.85, 0.8));
    // toonbank met Bückware
    const counter = new THREE.Group(), glas = lam({ color: 0xc8d8da, transparent: true, opacity: 0.28, flatShading: false, depthWrite: false }); counter.add(box(1.7, 0.72, 0.6, verf(0xc8ccbc), 0, 0.36, 0), box(1.76, 0.03, 0.66, lam({ color: 0xd8d8cc, flatShading: false }), 0, 0.735, 0), box(1.76, 0.03, 0.34, lam({ color: 0xd8d8cc, flatShading: false }), 0, 1.08, -0.15), box(1.74, 0.34, 0.012, glas, 0, 0.91, 0.3)); [-0.6, -0.42, -0.24, 0.05].forEach((x, i) => { const w = cyl(0.04, 0.04, 0.26, lam({ color: i % 2 ? 0x9a4a38 : 0xb86a54, flatShading: false }), x, 0.79, 0.05, 12); w.rotation.x = Math.PI / 2; counter.add(w); }); counter.add(box(0.26, 0.05, 0.2, lam({ color: 0xe0c058, flatShading: false }), 0.4, 0.775, 0.05), box(0.5, 0.3, 0.36, mat(0xa87a44), -0.4, 0.16, -0.45)); klaar(counter); counter.position.set(1.4, 0, -1.75); S.add(counter);
    S.add(figure(M, "fig_vrouw", 1.4, -2.25, 0));
    spot(counter, "counter", "Under the counter", new THREE.Vector3(1.4, 1.75, -1.9));
    // rij
    const q = new THREE.Group(); const n = data.queue || 4; for (let i = 0; i < n; i++) q.add(figure(M, ["fig_vrouw", "fig_burger", "fig_burgeres", "fig_arbeider"][i % 4], 0.3 + (i % 2) * 0.12, 1.6 - i * 0.55, Math.PI)); S.add(q);
    const qHit = box(0.8, 1.8, Math.max(1, n * 0.55), new THREE.MeshBasicMaterial({ visible: false }), 0.35, 0.9, 1.6 - n * 0.27); S.add(qHit); spot(qHit, "queue", `The queue (${n})`, new THREE.Vector3(0.35, 2.0, 1.4));
    const sign = new THREE.Group(); sign.add(box(1.9, 0.44, 0.04, lam({ color: 0x1f4f86, flatShading: false }), 0, 0, 0), plane(1.84, 0.38, tm(label(data.sign || "HEUTE: RONDO-KAFFEE", 512, 106, "#f2eedc", "#1f4f86", "bold 36px Arial")), 0, 0, 0.024)); sign.position.set(0, 2.35, -2.43); S.add(sign);
    spot(sign, "sign", "Sign", new THREE.Vector3(0, 2.7, -2.4));
    camPos.set(0.1, 1.8, 3.4); look.set(0.2, 1.1, -0.9); fitW = 4.8;
  }

  else if (kind === "kw") {
    room(S, { w: 4.0, d: 3.8, h: 2.7, wallTex: behang("ring", "#b0a078", "#94824e", "#7c6a42"), floor: ["lino", 1.5, 0xd8c4b4], ceil: 0xc0b8a0, lamp: "kap", bulb: 0xffd08a, bulbI: 3.9, amb: 0x8a8370, ambI: 0.75, door: { kind: "glad", color: 0xb89a70 } }, M);
    S.add(kleed(2.5, 1.7, "#6a3a2a", "#a8845a", 0, -0.15));
    const tbl = new THREE.Group(); tbl.add(box(0.95, 0.035, 0.58, hout(), 0, 0.485, 0), box(0.8, 0.018, 0.42, hout(0xb09070), 0, 0.2, 0)); [[-0.42, -0.22], [0.42, -0.22], [-0.42, 0.22], [0.42, 0.22]].forEach(([x, z]) => tbl.add(cyl(0.022, 0.014, 0.47, hout(0xb09070), x, 0.235, z, 10))); klaar(tbl);
    const cupM = instance(M, "koffiekop"), ashM = instance(M, "asbak");
    if (cupM) { const c1 = cupM.clone(); c1.position.set(-0.24, 0.503, 0.08); tbl.add(c1); const c2 = cupM.clone(); c2.position.set(0.26, 0.503, -0.1); tbl.add(c2); }
    if (ashM) { ashM.position.set(0.05, 0.503, 0.12); tbl.add(ashM); }
    tbl.position.set(0, 0, -0.2); S.add(tbl); spot(tbl, "treff", "Your network", new THREE.Vector3(0, 1.1, -0.2));
    const stof = lam({ color: 0x74804e, flatShading: false }), stof2 = lam({ color: 0x828e5a, flatShading: false }); [-0.95, 0.95].forEach(x => { const a = new THREE.Group(), kus = (w, h, d, m, X, Y, Z, rx = 0) => { const s = new THREE.Shape(), q = 0.05; s.moveTo(-w / 2 + q, -h / 2); s.lineTo(w / 2 - q, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + q); s.lineTo(w / 2, h / 2 - q); s.quadraticCurveTo(w / 2, h / 2, w / 2 - q, h / 2); s.lineTo(-w / 2 + q, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - q); s.lineTo(-w / 2, -h / 2 + q); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + q, -h / 2); const g = new THREE.ExtrudeGeometry(s, { depth: d - 0.04, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -d / 2 + 0.02); const me = new THREE.Mesh(g, m); me.position.set(X, Y, Z); me.rotation.x = rx; me.castShadow = me.receiveShadow = true; a.add(me); };
      kus(0.54, 0.16, 0.6, stof2, 0, 0.36, 0.03); kus(0.54, 0.6, 0.14, stof, 0, 0.66, -0.29, -0.16); [-1, 1].forEach(k => { a.add(box(0.05, 0.035, 0.62, hout(), k * 0.32, 0.59, 0.0), cyl(0.018, 0.013, 0.58, hout(0xb09070), k * 0.32, 0.29, 0.26, 8), cyl(0.018, 0.013, 0.58, hout(0xb09070), k * 0.32, 0.29, -0.28, 8), box(0.03, 0.05, 0.56, hout(0xb09070), k * 0.3, 0.26, 0)); }); klaar(a); a.position.set(x, 0, -0.2); a.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; S.add(a); });
    const cab = new THREE.Group(), kast = buffet(M, { s: [0.64, 0.8, 0.66] }); if (kast) cab.add(kast); else cab.add(box(1.3, 1.6, 0.42, hout(), 0, 0.8, 0));
    cab.position.set(1.2, 0, -1.6); S.add(cab); spot(cab, "ledger", "Cupboard: funds & ledger", new THREE.Vector3(1.2, 1.95, -1.6));
    const cur = raam({ w: 1.1, h: 1.25, y: 0.9, view: "gevel", nacht: !dag(data), winter: data.winter, gordijn: 0xb07a34, net: true, rad: true }); aan(S, cur, "achter", -0.85); spot(cur, "window", "Window", new THREE.Vector3(-0.85, 2.35, -1.8));
    const tape = new THREE.Group(), grs = lam({ color: 0x3a3a38, flatShading: false }); tape.add(box(0.38, 0.12, 0.28, grs, 0, 0.06, 0), box(0.36, 0.006, 0.26, lam({ color: 0xb8b6aa, flatShading: false }), 0, 0.123, 0), box(0.12, 0.02, 0.05, mat(0x1c1c1c), 0, 0.13, 0.08)); [-0.09, 0.09].forEach(x => { const s = new THREE.Group(); s.add(cyl(0.07, 0.07, 0.012, lam({ color: 0x6a4a34, flatShading: false }), 0, 0, 0, 24), cyl(0.022, 0.022, 0.018, mat(0xd8d4c4), 0, 0, 0, 12), box(0.13, 0.014, 0.012, mat(0xc8c4b4), 0, 0.001, 0)); s.position.set(x, 0.136, -0.035); tape.add(s); anim.push(t => s.rotation.y = t * (data.rec ? 3 : 0)); });
    { const kst = new THREE.Group(); kst.add(klaar(tafel(0.55, 0.42, 0.5, 0xd0a078))); kst.position.set(-1.6, 0, 0.7); kst.rotation.y = Math.PI / 2; S.add(kst); } tape.position.set(-1.6, 0.5, 0.7); tape.rotation.y = Math.PI / 2; S.add(tape);
    spot(tape, "tape", "Tape recorder", new THREE.Vector3(-1.5, 1.0, 0.7));
    const sl = lijst(0.6, 0.42, landschap); sl.position.y = 1.65; aan(S, sl, "links", -0.6); const pl = furn(M, "potted_plant_02", { p: [1.6, 0, 1.0], s: 0.95 }); if (pl) S.add(pl);
    camPos.set(0.1, 1.6, 2.4); look.set(0, 0.9, -0.6); fitW = 3.6;
  }

  else if (kind === "booth") {
    S.background = new THREE.Color(data.winter ? 0xb8bcc0 : 0xa8b4bc); S.fog = null; S.add(new THREE.HemisphereLight(0xc4ccd0, 0x6a6456, 1.1));
    const L = new THREE.PointLight(0xfff0c0, 2.4, 5, 1.4); L.position.set(0, 2.2, 0.1); S.add(L);
    const fl = plane(1.2, 1.2, photoMat("conc", 0.7, 0.7), 0, 0.02, 0); fl.rotation.x = -Math.PI / 2; S.add(fl); const buiten = plane(16, 16, photoMat("pave", 5, 5), 0, 0, 0); buiten.rotation.x = -Math.PI / 2; S.add(buiten);
    const glass = lam({ color: 0xc8dade, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }), F = new THREE.Group(), geel = verf(0xd0b050), crm = verf(0xcfc7a8);
    F.add(box(1.2, 2.3, 0.04, crm, 0, 1.15, -0.6)); [-1, 1].forEach(k => { F.add(box(0.03, 0.62, 1.1, geel, k * 0.6, 0.31, 0)); [0.62, 1.2, 1.75, 2.28].forEach(y => F.add(box(0.045, 0.045, 1.14, geel, k * 0.6, y, 0))); [-0.6, 0.6].forEach(z => F.add(box(0.07, 2.3, 0.07, geel, k * 0.6, 1.15, z))); });
    F.add(box(1.3, 0.14, 1.3, geel, 0, 2.38, 0), box(1.12, 0.02, 1.12, crm, 0, 2.3, 0), cyl(0.1, 0.1, 0.03, lam({ color: 0xfff6dc, emissive: 0xb8a878, flatShading: false }), 0, 2.28, 0.1, 18)); S.add(klaar(F)); [-1, 1].forEach(k => S.add(box(0.012, 1.66, 1.1, glass, k * 0.6, 1.45, 0)));
    [[-3.6, Math.PI / 2], [3.6, -Math.PI / 2]].forEach(([x, ry]) => S.add(plane(11, 7, new THREE.MeshBasicMaterial({ map: tex(512, 326, (g, w, h) => UIT.gevel(g, w, h, !dag(data))), color: data.winter ? 0xb8bcc0 : 0xc0bcb0 }), x, 3.1, 0, ry)));
    // telefoon aan de wand
    const ph = new THREE.Group(), gr = lam({ color: 0x5a605c, flatShading: false }), zw = lam({ color: 0x1a1a1a, flatShading: false }); ph.add(box(0.3, 0.46, 0.13, gr, 0, 0, 0), box(0.27, 0.43, 0.01, lam({ color: 0x6c726c, flatShading: false }), 0, 0, 0.068), box(0.05, 0.2, 0.045, zw, -0.21, 0.03, 0.05), box(0.065, 0.06, 0.07, zw, -0.21, 0.13, 0.06), box(0.065, 0.06, 0.07, zw, -0.21, -0.07, 0.06), box(0.07, 0.03, 0.05, gr, -0.17, 0.08, 0.02)); const sch = cyl(0.075, 0.075, 0.016, zw, 0.03, 0.04, 0.078, 28); sch.rotation.x = Math.PI / 2; ph.add(sch); for (let i = 0; i < 10; i++) { const a = 0.6 + i * 0.5, g = cyl(0.011, 0.011, 0.004, lam({ color: 0xd8d2be, flatShading: false }), 0.03 + Math.cos(a) * 0.052, 0.04 + Math.sin(a) * 0.052, 0.087, 12); g.rotation.x = Math.PI / 2; ph.add(g); } const mid = cyl(0.03, 0.03, 0.006, lam({ color: 0xd8d2be, flatShading: false }), 0.03, 0.04, 0.088, 18); mid.rotation.x = Math.PI / 2; ph.add(mid, box(0.05, 0.012, 0.012, mat(0xb8b8b0), 0.08, 0.17, 0.076), box(0.09, 0.07, 0.02, mat(0x3a3e3a), 0.03, -0.15, 0.078));
    { const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new THREE.Vector3(-0.21 + u * 0.12, -0.1 - Math.sin(u * 3.14) * 0.28, 0.06 - u * 0.02)); } const sn = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.008, 6), zw); ph.add(sn); }
    ph.position.set(0, 1.45, -0.52); S.add(ph); spot(ph, "receiver", "Make a call (20 Pf.)", new THREE.Vector3(0, 1.85, -0.5));
    const pb = new THREE.Group(); pb.add(box(0.24, 0.05, 0.3, mat(0xe0d8c0), 0, 0, 0), box(0.25, 0.008, 0.31, mat(0x9a3a24), 0, 0.029, 0), box(0.25, 0.008, 0.31, mat(0x9a3a24), 0, -0.029, 0)); pb.position.set(0.34, 1.05, -0.43); pb.rotation.y = 0.12; S.add(pb); S.add(box(0.5, 0.03, 0.34, hout(0xd0b090), 0.32, 1.0, -0.42));
    spot(pb, "phonebook", "Phone book", new THREE.Vector3(0.32, 1.3, -0.45));
    const scr = plane(0.4, 0.3, new THREE.MeshLambertMaterial({ transparent: true, map: tex(256, 192, (g, w, h) => { g.strokeStyle = g.fillStyle = "rgba(70,60,44,.85)"; g.lineWidth = 3; g.font = "34px 'Comic Sans MS', cursive"; g.rotate(-0.04); g.fillText(data.scratch || "R. + M.", 22, 62); g.fillText("SED = ?", 44, 132); g.beginPath(); g.moveTo(16, 160); g.lineTo(200, 152); g.stroke(); }) }), -0.34, 1.25, -0.575); S.add(scr);
    spot(scr, "scratch", "Scratches", new THREE.Vector3(-0.32, 1.55, -0.55));
    camPos.set(0, 1.62, 0.5); look.set(0, 1.3, -0.6); cam.fov = 70; fitW = 1.2;
  }

  else if (kind === "litfass") {
    const nacht = !dag(data); S.background = new THREE.Color(nacht ? 0x1a2030 : data.winter ? 0xb8bcc0 : 0xb4bec4); S.fog = new THREE.Fog(S.background, 8, 26);
    S.add(new THREE.HemisphereLight(0xdce2e8, 0x7a7260, nacht ? 0.7 : 1.35)); const sun = new THREE.DirectionalLight(nacht ? 0x8a9cc8 : 0xfff1d6, nacht ? 0.5 : 1.6); sun.position.set(-3, 5, 4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); S.add(sun);
    const fl = plane(30, 30, photoMat("walk", 14, 14, { tint: data.winter ? 0xffffff : 0xe8e4dc }), 0, 0, 0); fl.rotation.x = -Math.PI / 2; S.add(fl); if (data.winter) { const sn = plane(30, 30, lam({ color: 0xe4e8ea, transparent: true, opacity: 0.55 }), 0, 0.01, 0); sn.rotation.x = -Math.PI / 2; S.add(sn); }
    { const g = new THREE.Group(); g.add(box(20, 9, 0.4, verf(0xa89c82), 0, 4.5, -6.2), box(20, 1.0, 0.14, verf(0x8a806c), 0, 0.5, -5.95), box(20, 0.2, 0.2, verf(0xb8ac92), 0, 4.0, -5.95)); for (let i = -5; i <= 5; i++) { g.add(gevelraam(1.0, 1.7, i * 1.75, 2.35, -5.99), gevelraam(1.0, 1.7, i * 1.75, 5.6, -5.99)); } S.add(klaar(g)); }
    const P = data.posters || [];
    const colTex = tex(1536, 768, (g, w, h) => {
      g.fillStyle = "#cfc5ac"; g.fillRect(0, 0, w, h); const R = seeded(5); for (let i = 0; i < 90; i++) { g.fillStyle = ["#d8cfb8", "#c0b498", "#b8a888", "#a89a80"][i % 4]; g.fillRect(R() * w, R() * h, 30 + R() * 90, 20 + R() * 60); }
      const pw = w / 6;
      for (let i = 0; i < 6; i++) { const p = P[i % Math.max(1, P.length)] || { t: "", bg: "#e6dcc0", fg: "#222" }; const x = i * pw; g.save(); g.translate(x + pw / 2, h / 2); g.rotate((R() - 0.5) * 0.02); g.translate(-pw / 2, -h / 2); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(12, 30, pw - 18, h - 52); g.fillStyle = p.bg; g.fillRect(9, 24, pw - 18, h - 48); g.strokeStyle = p.fg; g.globalAlpha = 0.55; g.lineWidth = 4; g.strokeRect(22, 38, pw - 44, h - 76); g.globalAlpha = 1; g.fillStyle = p.fg; g.textAlign = "center"; const L2 = String(p.t).split("\n"), len = Math.max(...L2.map(l => l.length), 1), fs = Math.min(58, (pw - 60) / len * 1.62); g.font = `bold ${fs}px Arial`; L2.forEach((l, k) => g.fillText(l, pw / 2, 150 + k * fs * 1.18)); g.fillRect(pw / 2 - 40, 150 + L2.length * fs * 1.18 - 10, 80, 5); g.font = "30px Arial"; String(p.s || "").split("\n").forEach((l, k) => g.fillText(l, pw / 2, h * 0.62 + k * 42));
        g.globalAlpha = 0.07; g.fillStyle = "#000"; for (let k = 0; k < 9; k++) g.fillRect(9, 30 + R() * (h - 60), pw - 18, 2 + R() * 3); g.globalAlpha = 1; if (p.torn) { g.fillStyle = "#cfc5ac"; g.beginPath(); g.moveTo(pw - 9, h - 210); g.lineTo(pw - 60, h - 120); g.lineTo(pw - 90, h - 24); g.lineTo(pw - 9, h - 24); g.fill(); } g.restore(); }
      if (data.note) { g.fillStyle = "#f4f0e2"; g.save(); g.translate(w * 0.42, 360); g.rotate(0.08); g.fillRect(-78, -54, 156, 120); g.fillStyle = "#333"; for (let y = -36; y < 54; y += 15) g.fillRect(-60, y, 120 - (y % 3) * 9, 3); g.restore(); }
    });
    const col = new THREE.Group(), gr = verf(0x3a5444); const c = cyl(0.7, 0.7, 2.6, new THREE.MeshLambertMaterial({ map: colTex }), 0, 1.3, 0, 48); c.rotation.y = -Math.PI / 2 + 0.25; col.add(c); col.add(cyl(0.84, 0.78, 0.1, gr, 0, 2.63, 0, 40), cyl(0.78, 0.74, 0.16, gr, 0, 2.74, 0, 40), cyl(0.22, 0.86, 0.34, gr, 0, 2.98, 0, 40), cyl(0.03, 0.06, 0.22, gr, 0, 3.24, 0, 12), cyl(0.76, 0.84, 0.2, gr, 0, 0.1, 0, 40));
    S.add(col);
    const front = [[-0.48, "poster0"], [0, "poster1"], [0.48, "poster2"]];
    front.forEach(([x, k], i) => { const hit = box(0.42, 1.8, 0.1, new THREE.MeshBasicMaterial({ visible: false }), x, 1.3, 0.7); S.add(hit); spot(hit, k, (P[i] && P[i].lab) || "Poster", new THREE.Vector3(x, 2.35 - (i % 2) * 0.25, 0.75)); });
    if (data.note) { const nh = box(0.3, 0.3, 0.1, new THREE.MeshBasicMaterial({ visible: false }), 0.05, 1.5, 0.72); S.add(nh); spot(nh, "note", "A typed note", new THREE.Vector3(0.05, 1.7, 0.85)); }
    S.add(cyl(0.05, 0.08, 4, lam({ color: 0x3f4a44, flatShading: false }), 2.2, 2, -1.5, 12)); boom(S, -3.4, -2.4, 1.5, 3.2);
    camPos.set(0.2, 1.55, 2.6); look.set(0, 1.45, 0); cam.fov = 55; fitW = 3.0;
  }

  // F5.3/F5.4: generieke missie-ruimte (zoeken, afluisteren in de gymzaal). data.op = { room, props:[{k,type,at,y,ry}], figs:[{fig,at,ry}] }
  else if (kind === "op") {
    const O = data.op || {}, R = OPROOM[O.room] || OPROOM.cellar;
    const RR = R.r(data); if (R.out) OUT[R.out](S, RR, M, data); else room(S, RR, M);
    R.dress && R.dress(S, M, O, data);
    (O.props || []).forEach(pr => { const b = (PROP[pr.type] || PROP.thing)(pr, M); b.g.position.set(pr.at[0], pr.y || 0, pr.at[1]); b.g.rotation.y = pr.ry || 0; S.add(b.g);
      const part = b.part || b.g; props[pr.k] = { g: b.g, part, move: b.move || { p: [0.18, 0, 0.12], r: [0, 0.4, 0] }, home: { p: part.position.clone(), r: part.rotation.clone() }, top: b.top || 1.0 }; });
    (O.figs || []).forEach(f => S.add(figure(M, f.fig, f.at[0], f.at[1], f.ry || 0, f.h || 1.68, { kid: f.kid, teen: f.teen, face: f.face, n: f.n, age: f.age })));
    camPos.set(0, 1.6, RR.d / 2 + 0.4); look.set(0, 1.1, -1); fitW = RR.w * 0.9;
    if (O.cam) { camPos.set(...O.cam.pos); look.set(...O.cam.look); fitW = O.cam.fitW || fitW; }   // B3b: eigen camera (bijv. de gymzaal)
  }

  cam.position.copy(camPos); cam.lookAt(look);
  const base = camPos.clone(), dir = camPos.clone().sub(look), d0 = dir.length(); dir.normalize();
  const f0 = cam.fov;
  S.updateMatrixWorld(true);
  spots.forEach(s => { if (!s.anchor) s.anchor = new THREE.Vector3().setFromMatrixPosition(s.obj.matrixWorld).add(new THREE.Vector3(0, 0.3, 0)); });
  let figT = -1, figA = [];   // wie er staat, ademt en verplaatst gewicht
  const out = {
    kind, op: (data && data.op && data.op.room) || null, scene: S, cam, spots, props, room: S.userData.room || null, free: false, look,
    update(t, dt) { if (!out.free) { cam.position.x = base.x + Math.sin(t * 0.35) * 0.04; cam.position.y = base.y + Math.sin(t * 0.5) * 0.015; cam.lookAt(look); } anim.forEach(f => f(t, dt)); if (t > figT) { figT = t + 0.6; figA = []; S.traverse(o => { if (o.userData.A) figA.push(o); }); } figA.forEach(o => o.visible && o.userData.A.update(dt)); },
    // portret: verder naar achteren tot de kamer (fitW breed) in beeld past
    resize(aspect) {
      cam.aspect = aspect; cam.fov = aspect < 1 ? Math.min(78, f0 + 10) : f0;
      const hf = Math.atan(Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * aspect);
      const d = Math.max(d0, (fitW / 2) / Math.tan(hf) * 0.82);
      base.copy(look).addScaledVector(dir, d); if (!out.free) cam.position.copy(base); cam.updateProjectionMatrix();
    },
  };
  return out;
}
