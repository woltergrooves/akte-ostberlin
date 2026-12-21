// ===================== 3D: kleine binnenruimtes (fase 3D) =====================
// Elke ruimte is een doos met een vaste camera, PS2-materialen en tikbare plekken (spots).
// buildInterior(kind, data, M) → { scene, cam, spots:[{key,label,anchor,obj}], update(t,dt), resize(aspect) }
import { crown } from "./boom.js";   // E5
import * as THREE from "three";
import { faceOn, faceFor } from "./faces.js";
import { paint, castPaint, anonFace } from "./figs.js";   // G4
import { instance, furn } from "./assets.js";
import { roomLight } from "./light.js";   // G1

const lam = (o = {}) => new THREE.MeshLambertMaterial({ flatShading: true, ...o });
const mat = (color, o = {}) => lam({ color, ...o });
function box(w, h, d, m, x = 0, y = 0, z = 0) { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true; return me; }
function cyl(rt, rb, h, m, x = 0, y = 0, z = 0, seg = 10) { const me = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true; return me; }
function tex(w, h, draw, rep) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.imageSmoothingEnabled = false; draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
const tm = (t, o = {}) => lam({ map: t, ...o });
function seeded(s) { return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
function label(text, w = 128, h = 32, bg = "#e6dec6", fg = "#1d1d1d", font = "bold 16px Arial") {
  return tex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = font; g.textAlign = "center"; g.textBaseline = "middle"; String(text).split("\n").forEach((l, i, a) => g.fillText(l, w / 2, h / 2 + (i - (a.length - 1) / 2) * 18)); });
}
function plane(w, h, m, x, y, z, ry = 0) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.y = ry; p.receiveShadow = true; return p; }

// figuur in een binnenruimte, rechtop met armen omlaag
const AX = new THREE.Vector3(1, 0, 0);
export function figure(M, name, x, z, ry = 0, h = 1.68, o = {}) {
  if (o.kid && h === 1.68) h = 1.42;
  if (o.teen && h === 1.68) h = 1.64;   // B4: Jens in 1992 (16/17): bijna volwassen, hoofd nog iets groter   // B3b: Jens (13 in 1989) is een kind: kleiner, en een relatief groter hoofd
  const f = instance(M, name); if (!f) return fallbackFig(x, z, ry, h);
  f.scale.setScalar(h / 1.75);   // Quaternius-figuren zijn ±1,75 m (in de wijk ×0,78)
  if (o.kid || o.teen) { const hd = f.getObjectByName("Head"); if (hd) hd.scale.multiplyScalar(o.kid ? 1.22 : 1.08); }
  ["UpperArmL", "UpperArmR"].forEach(n => { const b = f.getObjectByName(n); if (b) b.rotateOnAxis(AX, -1.3); });
  const g = new THREE.Group(); g.add(f);
  const fc = o.face ? (typeof o.face === "string" ? faceFor(o.face, (o.ch || 1)) : o.face) : null;
  if (fc) { const cp = castPaint(fc.id, name, fc.ch); if (cp) paint(f, name, cp); }   // G4: kleding van de cast per Akte
  if (fc) faceOn(f, g, fc);   // Q6a: eigen hoofd
  g.position.set(x, 0, z); g.rotation.y = ry; g.userData.figName = name; g.userData.faceId = fc ? fc.id : null; return g;   // R1: de regie vindt wie er al staat
}
function fallbackFig(x, z, ry, h) {
  const g = new THREE.Group(); const c = mat(0x4a4a52);
  g.add(box(0.42, h * 0.38, 0.24, c, 0, h * 0.58, 0)); g.add(box(0.3, h * 0.46, 0.2, mat(0x2e2e34), 0, h * 0.23, 0));
  const hd = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13, 0), mat(0xd8b89a)); hd.position.y = h * 0.88; g.add(hd);
  g.position.set(x, 0, z); g.rotation.y = ry; return g;
}

// standaardkamer: vloer, drie muren, plafond, gloeilamp
function room(S, { w = 4.4, h = 2.8, d = 4.2, wall = 0xb8ad8c, wallTex, floorTex, ceil = 0x8e8670, bulb, bulbI = 5, amb = 0x8a8370, ambI = 0.65, tl = false }) {
  const fl = plane(w, d, floorTex ? tm(floorTex) : mat(0x5a4c3a), 0, 0, 0); fl.rotation.x = -Math.PI / 2; S.add(fl);
  const wm = wallTex ? tm(wallTex) : mat(wall);
  S.add(box(w, h, 0.08, wm, 0, h / 2, -d / 2)); S.add(box(0.08, h, d, wm, -w / 2, h / 2, 0)); S.add(box(0.08, h, d, wm, w / 2, h / 2, 0));
  { const bw = plane(w, h, wm, 0, h / 2, d / 2 - 0.02, Math.PI); S.add(bw); const dr = plane(0.92, 2.05, mat(0x5a4430), -w * 0.22, 1.03, d / 2 - 0.035, Math.PI); S.add(dr); S.add(plane(0.78, 0.85, mat(0x4c3826), -w * 0.22, 1.45, d / 2 - 0.045, Math.PI)); S.add(plane(0.78, 0.7, mat(0x4c3826), -w * 0.22, 0.52, d / 2 - 0.045, Math.PI)); }   // R1: vierde wand met deur, alleen van binnen te zien (enkelzijdig)
  const c = plane(w, d, mat(ceil), 0, h, 0); c.rotation.x = Math.PI / 2; S.add(c);
  S.userData.room = { w, d, h };
  const L = roomLight(S, { w, d, h, amb, ambI, bulb, bulbI, tl });   // G1: hemi + gloeilamp of TL-buis
  if (tl) { S.add(box(1.3, 0.07, 0.16, mat(0xd8d4c8), 0, h - 0.05, -0.2)); const tube = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.035, 0.05), new THREE.MeshBasicMaterial({ color: 0xf6f8f0 })); tube.position.set(0, h - 0.1, -0.2); S.add(tube); }
  else { const bm = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe9b8 })); bm.position.copy(L.position); S.add(bm);
    S.add(cyl(0.005, 0.005, 0.35, mat(0x222222), 0, h - 0.17, -0.2, 4)); }
  return L;
}
const tiles = (a = "#8a8578", b = "#6f6a60", n = 8) => tex(128, 128, (g, w, h) => { const s = w / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * s, y * s, s, s); } }, [3, 3]);
const boards = (c = "#5e4a34") => tex(128, 128, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(0,0,0,.35)"; for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.12})`; g.fillRect(Math.random() * w, Math.random() * h, 12, 2); } }, [3, 3]);
const wallpaper = (base, dot) => tex(64, 64, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.fillStyle = dot; for (let y = 4; y < h; y += 16) for (let x = (y / 16) % 2 * 8 + 4; x < w; x += 16) { g.fillRect(x, y, 4, 4); g.fillRect(x - 2, y + 2, 8, 1); } g.fillStyle = "rgba(60,40,20,.12)"; g.fillRect(0, h - 10, w, 10); }, [4, 2]);
const plaster = (base) => tex(64, 64, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(40,30,20,${Math.random() * 0.08})`; g.fillRect(Math.random() * w, Math.random() * h, 3 + Math.random() * 8, 2 + Math.random() * 6); } g.fillStyle = "rgba(30,60,40,.35)"; g.fillRect(0, h * 0.55, w, h * 0.45); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(0, h * 0.55, w, 2); }, [4, 1]);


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
const brick = () => tex(64, 64, (g, w, h) => { g.fillStyle = "#5a554c"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) for (let x = (y / 8) % 2 * 8; x < w; x += 16) { g.fillStyle = `rgb(${104 + Math.random() * 22},${82 + Math.random() * 14},${70 + Math.random() * 12})`; g.fillRect(x + 1, y + 1, 14, 6); } g.fillStyle = "rgba(200,196,180,.28)"; g.fillRect(0, 0, w, h * 0.55); }, [5, 2]);
const OPROOM = {
  church: { out: "church", r: () => ({ w: 4.6, d: 4.4 }) },
  lake: { out: "lake", r: () => ({ w: 4.6, d: 4.2 }) },
  garden: { out: "garden", r: () => ({ w: 4.6, d: 4.2 }) },   // W2c: de volkstuin
  // B4 (1992): de rij voor de Behörde, de leeszaal, een café in Schöneberg
  authority: { out: "authority", r: () => ({ w: 4.8, d: 4.4 }) },
  reading: { r: () => ({ tl: true, w: 5.6, d: 5.0, h: 3.4, wallTex: plaster("#d2ccb6"), floorTex: tiles("#8a8070", "#7e7464", 8), bulb: 0xf4efe0, bulbI: 3.2, amb: 0xb4ae9c, ambI: 0.75 }),
    dress: S => { const wood = mat(0x6a5236), leg = mat(0x3a2a1a), green = lam({ color: 0x2e6a3e, emissive: 0x0e2a14 });
      [-1.1, 0.9].forEach(z => { const t = new THREE.Group(); t.add(box(4.4, 0.05, 0.9, wood, 0, 0.76, 0)); [[-2.1, -0.38], [2.1, -0.38], [-2.1, 0.38], [2.1, 0.38]].forEach(([x, zz]) => t.add(box(0.06, 0.76, 0.06, leg, x, 0.38, zz)));
        [-1.4, 0, 1.4].forEach(x => { if (z < 0) return; t.add(cyl(0.07, 0.09, 0.03, mat(0x2a2a26), x, 0.8, -0.3, 8)); t.add(cyl(0.012, 0.012, 0.32, mat(0x8a8a80), x, 0.96, -0.3, 4)); t.add(cyl(0.05, 0.13, 0.12, green, x, 1.14, -0.24, 10));
          const L = new THREE.PointLight(0xffe6a8, 0.5, 2.2, 1.6); L.position.set(x, 1.0, -0.2); t.add(L);
          for (let k = 0; k < 3; k++) t.add(box(0.3, 0.025, 0.22, mat(k === 1 ? 0xc8a868 : 0xd8c088), x + 0.35 + k * 0.03, 0.8 + k * 0.026, 0.05)); });
        t.position.set(0, 0, z); S.add(t); });
      const clk = cyl(0.22, 0.22, 0.04, mat(0xf0ece0), 0, 2.6, -2.47, 16); clk.rotation.x = Math.PI / 2; S.add(clk);
      S.add(box(0.012, 0.14, 0.01, mat(0x111111), 0, 2.64, -2.44)); S.add(box(0.1, 0.012, 0.01, mat(0x111111), 0.04, 2.6, -2.44));
      for (let i = 0; i < 3; i++) S.add(box(0.5, 2.6, 0.4, mat(0x7a7a70), -2.5, 1.3, -1.6 + i * 1.3)); } },
  cafe: { r: () => ({ w: 4.4, d: 4.0, h: 2.9, wall: 0xd8cfb8, floorTex: tiles("#5a5a5a", "#4e4e4e", 8), bulb: 0xfff2d8, bulbI: 3.4, amb: 0xc4bca8, ambI: 0.8 }),
    dress: S => { S.add(plane(2.6, 1.5, lam({ color: 0xa8b4bc, emissive: 0x3a4248 }), 0.2, 1.5, -1.96));   // raam op een parkeerplaats
      [[-0.2, -0.8], [1.5, 0.6]].forEach(([x, z]) => { S.add(cyl(0.38, 0.38, 0.04, mat(0xe8e4d8), x, 0.74, z, 14)); S.add(cyl(0.04, 0.04, 0.72, mat(0x6a6a66), x, 0.36, z, 6)); S.add(cyl(0.05, 0.04, 0.07, mat(0xf4f0e8), x + 0.12, 0.79, z + 0.05, 8)); });
      S.add(box(1.4, 1.0, 0.5, mat(0x7a5a3a), -1.6, 0.5, 1.4)); } },
  cellar: { r: () => ({ w: 4.2, d: 4.0, h: 2.3, wallTex: brick(), floorTex: tiles("#3a3630", "#34302a", 4), bulb: 0xffcf88, bulbI: 2.6, amb: 0x5a5548, ambI: 0.5 }) },
  office: { r: () => ({ tl: true, w: 4.4, d: 4.0, h: 2.9, wallTex: plaster("#b9b48e"), floorTex: boards("#5a4630"), bulbI: 4, ambI: 0.6 }),
    dress: S => { S.add(plane(1.1, 1.3, mat(0x9fb0b8), -1.0, 1.6, -1.96)); S.add(box(0.6, 0.8, 0.02, mat(0x8a2a22), 1.4, 1.8, -1.96)); } },
  store: { r: () => ({ tl: true, w: 4.6, d: 4.2, h: 2.8, wall: 0xc8c4b0, floorTex: tiles("#8f8a7c", "#837e72", 6), bulb: 0xeef4ff, bulbI: 3.2, amb: 0xb0b4b0, ambI: 0.7 }) },
  flat: { r: () => ({ w: 4.6, d: 4.2, h: 2.9, wallTex: wallpaper("#c8b48a", "#8a6a4a"), floorTex: boards("#6a5034"), bulbI: 3.8, ambI: 0.65 }),
    dress: S => { S.add(box(1.8, 0.45, 0.8, mat(0x5a6a4a), -0.4, 0.22, -1.6)); S.add(box(1.8, 0.5, 0.15, mat(0x4e5c40), -0.4, 0.62, -1.95)); S.add(plane(1.0, 1.2, mat(0xb8c8d0), 1.2, 1.6, -2.06)); } },
  archive: { r: () => ({ tl: true, w: 4.4, d: 4.2, h: 3.0, wallTex: plaster("#c4bea8"), floorTex: tiles("#7a756a", "#706b60", 6), bulb: 0xf8f0d8, bulbI: 3.4, ambI: 0.6 }),
    dress: S => { for (let i = 0; i < 4; i++) { S.add(box(0.4, 2.4, 1.0, mat(0x6a6e66), -2.0, 1.2, -1.5 + i * 1.05)); for (let j = 0; j < 5; j++) S.add(box(0.34, 0.3, 0.9, mat(0x8a8470), -1.98, 0.3 + j * 0.45, -1.5 + i * 1.05)); }
      const t = new THREE.Group(); t.add(box(1.6, 0.05, 0.8, mat(0x4a3622), 0, 0.76, 0)); [[-0.7, -0.33], [0.7, -0.33], [-0.7, 0.33], [0.7, 0.33]].forEach(([x, z]) => t.add(box(0.05, 0.76, 0.05, mat(0x3a2a1a), x, 0.38, z))); t.position.set(0.4, 0, -0.6); S.add(t); } },
  dorm: { r: () => ({ tl: true, w: 4.4, d: 4.2, h: 2.6, wallTex: plaster("#c8c8b4"), floorTex: tiles("#8a7a62", "#7a6a52", 6), bulbI: 3.4, ambI: 0.65 }),
    dress: S => { [[-1.8, -1.2], [-1.8, 0.6]].forEach(([x, z]) => { S.add(box(0.85, 0.4, 1.9, mat(0x6a5a44), x, 0.2, z)); S.add(box(0.8, 0.08, 1.85, mat(0xd8d0bc), x, 0.44, z)); S.add(box(0.85, 0.06, 1.9, mat(0x6a5a44), x, 1.35, z)); S.add(box(0.8, 0.08, 1.85, mat(0xc8b8d0), x, 1.42, z)); }); } },
  gym: { r: () => ({ tl: true, w: 8.6, d: 7.6, h: 4.4, wall: 0xd8d0b8, floorTex: boards("#9a7a4a"), bulb: 0xf8f4e8, bulbI: 6, amb: 0xb8b0a0, ambI: 0.8 }),
    dress: S => { for (let i = 0; i < 6; i++) { S.add(box(0.05, 2.6, 0.05, mat(0x8a6a3a), -4.2, 1.3, -3.0 + i * 0.9)); for (let j = 0; j < 10; j++) S.add(cyl(0.025, 0.025, 0.85, mat(0xb08a50), -4.2, 0.2 + j * 0.26, -2.55 + i * 0.9)); }
      S.children.forEach(c => { if (c.geometry && c.geometry.type === "CylinderGeometry" && Math.abs(c.position.x + 4.2) < 0.01) c.rotation.x = Math.PI / 2; });
      const t = new THREE.Group(); t.add(box(3.4, 0.05, 0.8, mat(0x6a5a3a), 0, 0.76, 0)); [[-1.6, -0.3], [1.6, -0.3], [-1.6, 0.3], [1.6, 0.3]].forEach(([x, z]) => t.add(box(0.05, 0.76, 0.05, mat(0x3a2a1a), x, 0.38, z))); t.add(box(0.5, 0.5, 0.4, mat(0x7a6a4a), 0, 1.03, 0)); t.add(box(0.12, 0.01, 0.03, mat(0x111111), 0, 1.285, 0)); t.position.set(0.2, 0, -2.4); S.add(t);
      S.add(box(1.4, 0.9, 0.03, mat(0x2a3a2a), 0.2, 2.6, -3.76)); const fl = plane(1.2, 0.7, mat(0xc42a1f), -2.4, 3.0, -3.76); S.add(fl); } },
};

// B3b: buitenplekken als „op“-ruimte (geen muren): zelfde maat als een kamer, zodat zoeken en de camera gewoon werken.
function outdoor(S, { w, d, night, ground = 0x4a463e, sky }) {
  S.background = new THREE.Color(sky); S.fog = new THREE.Fog(sky, 7, night ? 15 : 22);
  const fl = plane(w + 14, d + 14, tm(tiles(night ? "#3c3a36" : "#6e6a5e", night ? "#34322e" : "#646056", 18)), 0, 0, 0); fl.rotation.x = -Math.PI / 2; S.add(fl);
  S.userData.room = { w, d, h: 6 };
}
function candle(S, x, y, z, glow) {
  const jar = cyl(0.045, 0.04, 0.1, lam({ color: 0xe8e0c0, transparent: true, opacity: 0.55 }), x, y + 0.05, z, 8); S.add(jar);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffd27a })); fl.position.set(x, y + 0.12, z); S.add(fl);
  if (glow) { const L = new THREE.PointLight(0xffb45a, 1.6, 3.2, 1.6); L.position.set(x, y + 0.3, z); S.add(L); }
}
const OUT = {
  // Gethsemanekirche, Stargarder Straße, 7 oktober 1989 's avonds: baksteen, spitsboogdeur, hek met kaarsen
  church: (S, R) => {
    outdoor(S, { w: R.w, d: R.d, night: true, sky: 0x0b0d16 });
    const bt = brick(), bm = tm(bt, { color: 0xb8907a });
    S.add(box(R.w + 4, 6.5, 0.4, bm, 0, 3.25, -R.d / 2 - 0.2));
    const door = box(1.3, 2.4, 0.1, mat(0x2a1c14), 0, 1.2, -R.d / 2 + 0.02); S.add(door);
    S.add(box(1.6, 0.25, 0.14, bm, 0, 2.55, -R.d / 2 + 0.03)); S.add(box(1.0, 0.25, 0.14, bm, 0, 2.8, -R.d / 2 + 0.03));   // spitsboog, getrapt
    [-1.8, 1.8].forEach(x => { const win = box(0.6, 1.8, 0.06, lam({ color: 0xd8a860, emissive: 0x6a4a1a }), x, 3.6, -R.d / 2 + 0.01); S.add(win); });
    // treden
    for (let i = 0; i < 3; i++) S.add(box(2.6 - i * 0.3, 0.14, 0.4, mat(0x6a665e), 0, 0.07 + i * 0.14, -R.d / 2 + 0.7 - i * 0.3));
    // hek links en rechts met kaarsen
    const iron = mat(0x1c1e1c);
    [-1, 1].forEach(sd => { const x = sd * (R.w / 2 - 0.1);
      S.add(box(0.05, 0.05, R.d, iron, x, 1.0, 0)); S.add(box(0.05, 0.05, R.d, iron, x, 0.2, 0));
      for (let z = -R.d / 2 + 0.2; z < R.d / 2; z += 0.18) S.add(cyl(0.012, 0.012, 1.1, iron, x, 0.55, z, 4));
      for (let k = 0, z = -R.d / 2 + 0.4; z < R.d / 2; z += 0.55, k++) candle(S, x, 1.03, z, k % 2 === 0); });
    for (let i = 0; i < 5; i++) candle(S, -0.8 + i * 0.4, 0.42, -R.d / 2 + 0.35, i === 2);
    S.add(new THREE.AmbientLight(0x4a5070, 0.55));
    const lamp = new THREE.PointLight(0xd8c08a, 2.2, 10, 1.4); lamp.position.set(1.6, 4.2, 1.6); S.add(lamp);
    S.add(cyl(0.05, 0.06, 4.2, mat(0x3a3e3a), 1.9, 2.1, 1.9, 6));
  },
  // B4: de rij voor de Behörde, mei 1992: gevel, treden, een deur met een bordje, mensen in de rij
  authority: (S, R) => {
    outdoor(S, { w: R.w, d: R.d, sky: 0xb4bcc4 });
    const wall = tm(plaster("#b8b0a0"));
    S.add(box(R.w + 6, 7, 0.4, wall, 0, 3.5, -R.d / 2 - 0.2));
    for (let i = -2; i <= 2; i++) if (i) S.add(box(0.9, 1.3, 0.06, lam({ color: 0x8a9aa4, emissive: 0x1a2228 }), i * 1.6, 3.4, -R.d / 2 + 0.01));
    S.add(box(1.4, 2.4, 0.08, mat(0x4a3a2a), 0, 1.5, -R.d / 2 + 0.02));
    S.add(box(0.5, 0.32, 0.02, mat(0xd8d4c8), 0.95, 1.6, -R.d / 2 + 0.03));   // bordje naast de deur
    for (let i = 0; i < 3; i++) S.add(box(2.4 - i * 0.2, 0.14, 0.4, mat(0x7a766c), 0, 0.07 + i * 0.14, -R.d / 2 + 0.7 - i * 0.3));
    S.add(new THREE.AmbientLight(0xd0d4d8, 1.5));
    const sun = new THREE.DirectionalLight(0xfff4e0, 1.3); sun.position.set(3, 7, 5); S.add(sun);
    const flask = new THREE.Group(); flask.add(cyl(0.05, 0.05, 0.3, mat(0x8a2a22), 0, 0.15, 0, 8)); flask.position.set(-1.25, 0, -0.55); S.add(flask);
    const stool = new THREE.Group(); stool.add(box(0.32, 0.03, 0.32, mat(0x3a5a3a), 0, 0.45, 0)); stool.add(box(0.03, 0.45, 0.3, mat(0x8a8a80), 0, 0.22, 0)); stool.position.set(-1.6, 0, -0.3); S.add(stool);
  },
  // Weißer See, een zondag in juli: grind, een bank, water, bomen
  // W2c: een volkstuin in Pankow: Laube, ligusterhaag, bedden, een kersenboom, een tuinkabouter is er niet
  garden: (S, R) => {
    outdoor(S, { w: R.w, d: R.d, sky: 0xaec0c8, ground: 0x7a6e52 });
    const grass = plane(R.w + 14, R.d + 14, mat(0x5e7238), 0, 0.01, 0); grass.rotation.x = -Math.PI / 2; S.add(grass);
    const wood = mat(0x7a5a36), roof = mat(0x4a3a34), hedge = mat(0x3e5a2a), soil = mat(0x4a3826);
    // Laube (tuinhuisje) achter
    S.add(box(2.4, 2.0, 1.6, wood, -0.6, 1.0, -R.d / 2 - 0.4)); S.add(box(2.7, 0.12, 1.9, roof, -0.6, 2.06, -R.d / 2 - 0.4));
    S.add(box(0.7, 1.6, 0.04, mat(0x5a3e24), -0.2, 0.8, -R.d / 2 + 0.41)); S.add(box(0.5, 0.4, 0.04, lam({ color: 0xb8c8d0 }), -1.3, 1.3, -R.d / 2 + 0.41));
    // haag links en rechts
    [-1, 1].forEach(k => S.add(box(0.5, 1.3, R.d + 4, hedge, k * (R.w / 2 + 0.6), 0.65, 0)));
    // bedden met bonen
    for (let i = 0; i < 3; i++) { S.add(box(0.8, 0.08, 2.0, soil, 1.2 + i * 0.95 - 0.9, 0.04, 0.4)); for (let j = 0; j < 4; j++) S.add(cyl(0.015, 0.015, 1.1, mat(0x6a5a3a), 1.2 + i * 0.95 - 0.9, 0.55, -0.4 + j * 0.5, 4)); }
    // kersenboom
    S.add(cyl(0.12, 0.17, 2.4, mat(0x4a3428), 1.8, 1.2, -1.5, 7)); const c = crown(1.4); c.position.set(1.8, 2.9, -1.5); S.add(c);
    // tafel en twee stoelen
    S.add(box(0.9, 0.05, 0.6, mat(0xd8d4c4), -0.2, 0.72, -1.2)); [[-0.6, -1.2], [0.2, -1.2]].forEach(([x, z]) => S.add(box(0.36, 0.42, 0.36, mat(0xc8c0a8), x, 0.21, z + 0.5)));
    S.add(new THREE.AmbientLight(0xc8ccc0, 1.1));
    const sun = new THREE.DirectionalLight(0xfff0d0, 1.6); sun.position.set(-3, 6, 4); S.add(sun);
  },
  lake: (S, R) => {
    outdoor(S, { w: R.w, d: R.d, sky: 0xa8b8c4, ground: 0x8a8066 });
    const water = plane(R.w + 14, 8, lam({ color: 0x5a7a86, transparent: true, opacity: 0.92 }), 0, 0.02, -R.d / 2 - 4); water.rotation.x = -Math.PI / 2; S.add(water);
    const grass = plane(R.w + 14, 3, mat(0x5a6e3a), 0, 0.01, -R.d / 2 + 0.5); grass.rotation.x = -Math.PI / 2; S.add(grass);
    const wood = mat(0x6a4a2c), iron = mat(0x2a2c2a);
    const bench = new THREE.Group(); bench.add(box(1.6, 0.05, 0.42, wood, 0, 0.45, 0)); bench.add(box(1.6, 0.4, 0.05, wood, 0, 0.72, -0.2));
    [-0.7, 0.7].forEach(x => bench.add(box(0.06, 0.45, 0.42, iron, x, 0.22, 0))); bench.position.set(0, 0, -1.2); S.add(bench);
    [[-2.2, -1.6], [2.4, -1.9], [-2.9, 0.8], [3.1, 1.2]].forEach(([x, z]) => { S.add(cyl(0.12, 0.16, 2.6, mat(0x4a3a2a), x, 1.3, z, 7)); const c = crown(1.3, x); c.position.set(x, 3.0, z); S.add(c); });
    S.add(new THREE.AmbientLight(0xc8ccc0, 1.1));
    const sun = new THREE.DirectionalLight(0xfff0d0, 1.6); sun.position.set(-3, 6, 4); S.add(sun);
    // een eend, voor Fuchs
    const duck = new THREE.Group(); duck.add(box(0.2, 0.1, 0.12, mat(0x6a5a3a), 0, 0.05, 0)); duck.add(box(0.07, 0.09, 0.07, mat(0x2e5a2e), 0.1, 0.13, 0)); duck.position.set(0.6, 0, -1.9); S.add(duck);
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
  heap: () => { const g = G(); g.add(new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.6, 7), mat(0x1a1a1c))); g.children[0].position.y = 0.3; const p = box(0.4, 0.14, 0.35, mat(0x222224), 0.1, 0.52, 0.1); g.add(p); return { g, part: p, move: { p: [0.45, -0.38, 0.35], r: [0, 0.5, 0.3] }, top: 1.0 }; },
  wall: () => { const g = G(); g.add(plane(1.0, 1.9, mat(0xd8d4c4), 0, 0.95, 0.06)); const p = box(0.24, 0.1, 0.12, mat(0x8a5a44), 0.1, 1.1, 0.06); g.add(p); return { g, part: p, move: { p: [0, 0, 0.2], r: [0, 0.2, 0] }, top: 2.0 }; },
  bike: () => { const g = G(); const f = G(); [[-0.5], [0.5]].forEach(([x]) => { const w = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.025, 6, 16), mat(0x3a3a3a)); w.position.set(x, 0.35, 0); f.add(w); }); f.add(box(1.0, 0.04, 0.04, mat(0x5a2a1a), 0, 0.6, 0)); f.add(box(0.04, 0.45, 0.04, mat(0x5a2a1a), -0.1, 0.5, 0)); f.add(box(0.2, 0.05, 0.1, mat(0x111111), -0.1, 0.75, 0)); g.add(f); return { g, part: f, move: { p: [0.2, 0, 0.15], r: [0, 0.35, 0] }, top: 1.1 }; },
  shelf: () => { const g = G(); for (let i = 0; i < 3; i++) g.add(box(1.2, 0.04, 0.3, mat(0x5a4630), 0, 0.5 + i * 0.5, 0)); g.add(box(0.04, 1.6, 0.3, mat(0x4a3a26), -0.6, 0.8, 0)); g.add(box(0.04, 1.6, 0.3, mat(0x4a3a26), 0.6, 0.8, 0)); let p = null; for (let i = 0; i < 7; i++) { const j = cyl(0.06, 0.06, 0.16, lam({ color: [0x6a7a3a, 0xb89a4a, 0x8a4a2a][i % 3], transparent: true, opacity: 0.85 }), -0.45 + i * 0.15, 1.1, 0); g.add(j); if (i === 3) p = j; } return { g, part: p, move: { p: [0, 0, 0.22], r: [0, 0, 0] }, top: 1.8 }; },
  desk: () => { const g = G(); g.add(box(1.4, 0.06, 0.7, mat(0x4a3622), 0, 0.76, 0)); g.add(box(0.5, 0.72, 0.66, mat(0x3e2c1a), 0.42, 0.37, 0)); g.add(box(0.05, 0.74, 0.05, mat(0x3a2a1a), -0.65, 0.37, -0.3)); g.add(box(0.05, 0.74, 0.05, mat(0x3a2a1a), -0.65, 0.37, 0.3));
    const d = G(); d.add(box(0.46, 0.2, 0.6, mat(0x5a4028), 0, 0, 0)); d.add(box(0.12, 0.03, 0.03, mat(0xb89a4a), 0, 0, 0.31)); d.position.set(0.42, 0.18, 0.04); g.add(d); return { g, part: d, move: { p: [0, 0, 0.4], r: [0, 0, 0] }, top: 1.2 }; },
  small: o => { const g = G(); const p = box(o.s ? o.s[0] : 0.22, o.s ? o.s[1] : 0.05, o.s ? o.s[2] : 0.3, mat(o.col || 0x8a8470), 0, (o.s ? o.s[1] : 0.05) / 2, 0); g.add(p); return { g, part: p, move: { p: [0.18, 0, 0.12], r: [0, 0.6, 0] }, top: 0.5 }; },
  bottle: () => { const g = G(); const p = G(); p.add(cyl(0.045, 0.05, 0.24, lam({ color: 0xd8d0b0, transparent: true, opacity: 0.8 }), 0, 0.12, 0)); p.add(cyl(0.015, 0.02, 0.08, mat(0xd8d0b0), 0, 0.28, 0)); g.add(p); return { g, part: p, move: { p: [0.2, 0, 0.12], r: [0, 0, 0] }, top: 0.6 }; },
  crates: () => { const g = G(); const c = (x, y, z) => box(0.6, 0.32, 0.4, mat(0xb08a50), x, y, z); g.add(c(0, 0.16, 0)); g.add(c(0.62, 0.16, 0)); g.add(c(0.3, 0.48, 0)); const p = c(0.3, 0.8, 0); g.add(p); return { g, part: p, move: { p: [0.3, -0.64, 0.5], r: [0, 0.4, 0] }, top: 1.3 }; },
  calendar: () => { const g = G(); g.add(plane(0.45, 0.6, mat(0xe8e0c8), 0, 1.55, 0.02)); const p = plane(0.42, 0.28, mat(0x2a4a7a), 0, 1.7, 0.03); g.add(p); return { g, part: p, move: { p: [0, 0.18, 0.06], r: [-1.2, 0, 0] }, top: 2.05 }; },
  bucket: () => { const g = G(); const p = G(); p.add(cyl(0.17, 0.14, 0.32, mat(0x6a7a8a), 0, 0.16, 0)); p.add(cyl(0.015, 0.015, 1.2, mat(0x8a6a3a), 0.05, 0.6, 0, 4)); g.add(p); return { g, part: p, move: { p: [0.35, 0, 0.1], r: [0, 0, 0] }, top: 1.3 }; },
  door: () => { const g = G(); g.add(box(1.1, 2.15, 0.06, mat(0x3a2a1a), 0, 1.07, -0.04)); const d = G(); d.add(box(0.9, 2.0, 0.05, mat(0x6a4a2c), 0.45, 1.0, 0)); d.add(box(0.1, 0.16, 0.04, mat(0xb8a878), 0.8, 1.05, 0.04)); d.position.x = -0.45; g.add(d); return { g, part: d, move: { p: [0, 0, 0], r: [0, -0.9, 0] }, top: 2.3 }; },
  kitchen: () => { const g = G(); g.add(plane(1.4, 0.9, tm(tiles("#e8e4d8", "#dcd8cc", 6)), 0, 1.3, 0.02)); g.add(box(1.4, 0.85, 0.55, mat(0xd8d0b8), 0, 0.42, 0.3)); const p = cyl(0.08, 0.08, 0.16, mat(0xc42a1f), 0.3, 0.93, 0.3); g.add(p); return { g, part: p, move: { p: [0.25, 0, 0.1], r: [0, 0, 0] }, top: 1.9 }; },
  mat: () => { const g = G(); g.add(box(0.8, 0.02, 0.5, mat(0x7a5a3a), 0, 0.01, 0)); const p = G(); for (let i = 0; i < 4; i++) { const l = box(0.2, 0.01, 0.12, mat(0xe8e0c8), -0.15 + i * 0.1, 0.03 + i * 0.005, (i % 2) * 0.08 - 0.04); l.rotation.y = i * 0.3; p.add(l); } g.add(p); return { g, part: p, move: { p: [0.2, 0, 0.18], r: [0, 0.7, 0] }, top: 0.5 }; },
  bath: () => { const g = G(); g.add(box(1.6, 0.55, 0.75, mat(0xe8e8e0), 0, 0.28, 0)); g.add(box(1.45, 0.05, 0.6, mat(0xb8c0c4), 0, 0.53, 0)); const p = G(); p.add(new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), mat(0xf0d030))); p.add(new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), mat(0xf0d030))); p.children[1].position.set(0.05, 0.06, 0); p.position.set(0.6, 0.62, 0.3); g.add(p); return { g, part: p, move: { p: [-0.3, 0, -0.1], r: [0, 1.4, 0] }, top: 1.0 }; },
  socket: () => { const g = G(); g.add(box(0.1, 0.1, 0.04, mat(0xd8d0bc), 0, 0.35, 0.02)); const p = box(0.12, 0.12, 0.02, mat(0xe8e0cc), 0, 0.35, 0.05); g.add(p); return { g, part: p, move: { p: [0.08, -0.15, 0.1], r: [0, 0, 0.6] }, top: 0.8 }; },
  phone: () => { const g = G(); g.add(box(0.5, 0.04, 0.4, mat(0x4a3622), 0, 0.7, 0)); g.add(box(0.04, 0.7, 0.04, mat(0x3a2a1a), 0, 0.35, 0)); const p = G(); p.add(box(0.22, 0.1, 0.18, mat(0x1a1a1a), 0, 0.05, 0)); p.add(box(0.24, 0.05, 0.06, mat(0x111111), 0, 0.13, 0)); p.position.y = 0.72; g.add(p); return { g, part: p, move: { p: [0.12, 0.02, 0.1], r: [0, 0.8, 0] }, top: 1.1 }; },
  jbox: () => { const g = G(); g.add(box(0.4, 0.5, 0.1, mat(0x6b6f63), 0, 1.9, 0.05)); const d = G(); d.add(box(0.4, 0.5, 0.02, mat(0x7b7f73), 0.2, 0, 0)); d.position.set(-0.2, 1.9, 0.11); g.add(d); return { g, part: d, move: { p: [0, 0, 0], r: [0, -1.2, 0] }, top: 2.3 }; },
  wardrobe: () => { const g = G(); g.add(box(1.1, 2.0, 0.6, mat(0x5a3d24), 0, 1.0, 0)); const d = G(); d.add(box(0.54, 1.9, 0.03, mat(0x6a4a2c), 0.27, 0, 0)); d.position.set(-0.54, 1.0, 0.31); g.add(d); return { g, part: d, move: { p: [0, 0, 0], r: [0, -1.1, 0] }, top: 2.3 }; },
  books: () => { const g = G(); g.add(box(1.0, 1.6, 0.3, mat(0x4a3622), 0, 0.8, 0)); let p = null; for (let i = 0; i < 9; i++) { const b = box(0.07, 0.26, 0.2, mat([0x8a2a22, 0x2a4a7a, 0xd8c8a0, 0x3a5a2a][i % 4]), -0.4 + i * 0.1, 1.33, 0.04); g.add(b); if (i === 4) p = b; } return { g, part: p, move: { p: [0, 0.05, 0.22], r: [0.3, 0, 0] }, top: 1.9 }; },
  grey: () => { const g = G(); g.add(box(0.45, 0.25, 0.32, mat(0x8a8a82), 0, 0.125, 0)); const l = G(); l.add(box(0.47, 0.04, 0.34, mat(0x9a9a92), 0, 0, 0.17)); l.position.set(0, 0.26, -0.17); g.add(l); return { g, part: l, move: { p: [0, 0, 0], r: [-1.5, 0, 0] }, top: 0.6 }; },
  tins: () => { const g = G(); let p = null; for (let i = 0; i < 6; i++) { const t = cyl(0.11, 0.11, 0.2, mat(0x3a6a3a), (i % 3) * 0.24, 0.1 + Math.floor(i / 3) * 0.21, 0); g.add(t); if (i === 4) p = t; } return { g, part: p, move: { p: [0.2, -0.21, 0.3], r: [0, 0, 0] }, top: 0.8 }; },
  slats: () => { const g = G(); for (let i = 0; i < 8; i++) g.add(box(0.1, 1.9, 0.03, mat(0x6a5236), -0.55 + i * 0.14, 0.95, 0)); const d = G(); for (let i = 0; i < 5; i++) d.add(box(0.1, 1.8, 0.03, mat(0x7a6040), 0.07 + i * 0.13, 0, 0.03)); d.position.set(-0.6, 0.95, 0); g.add(d); return { g, part: d, move: { p: [0, 0, 0], r: [0, -0.9, 0] }, top: 2.1 }; },
  machine: () => { const g = G(); g.add(box(0.9, 0.05, 0.5, mat(0x4a3622), 0, 0.74, 0)); g.add(box(0.05, 0.72, 0.45, mat(0x3a2a1a), -0.4, 0.36, 0)); g.add(box(0.05, 0.72, 0.45, mat(0x3a2a1a), 0.4, 0.36, 0)); g.add(box(0.36, 0.22, 0.14, mat(0x1a1a1a), 0, 0.88, 0)); const p = G(); for (let i = 0; i < 4; i++) p.add(box(0.36, 0.03, 0.3, mat(0x5a6a8a), 0, i * 0.03, 0)); p.position.set(0.25, 0.78, 0.05); g.add(p); return { g, part: p, move: { p: [-0.1, 0, 0.25], r: [0, 0.6, 0] }, top: 1.3 }; },
  letters: () => { const g = G(); g.add(box(0.5, 0.04, 0.35, mat(0x4a3622), 0, 0.72, 0)); g.add(box(0.04, 0.7, 0.04, mat(0x3a2a1a), 0, 0.35, 0)); const p = G(); for (let i = 0; i < 3; i++) { const l = box(0.16, 0.01, 0.11, mat(0xd8e0f0), 0, 0.75 + i * 0.01, 0); l.rotation.y = i * 0.25; p.add(l); } g.add(p); return { g, part: p, move: { p: [0.15, 0, 0.1], r: [0, 0.5, 0] }, top: 1.1 }; },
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
    room(S, { w: 4.2, d: 4.4, h: 3.2, wallTex: platte ? plaster("#c9c4b2") : plaster("#b9a882"), floorTex: platte ? tiles("#8f8a7c", "#837e72", 6) : tiles("#7d6a55", "#5d4e3e", 10), bulbI: 3.5, ambI: 0.5 });
    // trap omhoog rechts
    const stepM = platte ? mat(0x9a968a) : mat(0x6a5038);
    for (let i = 0; i < 9; i++) S.add(box(1.1, 0.18, 0.32, stepM, 1.4, 0.09 + i * 0.18, 0.9 - i * 0.32));
    S.add(box(0.05, 1.0, 3.0, mat(0x3a2a1c), 0.82, 1.3, -0.4)); S.children[S.children.length - 1].rotation.x = 0.5;
    const stairsHit = box(1.2, 1.8, 3.0, new THREE.MeshBasicMaterial({ visible: false }), 1.4, 0.9, -0.4); S.add(stairsHit);
    spot(stairsHit, "doors", platte ? "Lift & flats" : "Stairs & flats", new THREE.Vector3(1.4, 2.1, -0.6));
    if (platte) { const lift = box(0.9, 2.0, 0.06, mat(0x7a7d78), 1.5, 1.0, -2.15); S.add(lift); S.add(box(0.06, 0.06, 0.02, lam({ color: 0xff5a3a, emissive: 0x802010 }), 2.05, 1.2, -2.1)); }
    // brievenbussen
    const mb = new THREE.Group(); const names = (data.people || []).slice(0, 12);
    const mbTex = tex(256, 128, (g, w, h) => { g.fillStyle = "#4a5a48"; g.fillRect(0, 0, w, h); const cols = 4, rows = 3; for (let i = 0; i < cols * rows; i++) { const x = (i % cols) * (w / cols), y = Math.floor(i / cols) * (h / rows); g.fillStyle = "#5f705c"; g.fillRect(x + 3, y + 3, w / cols - 6, h / rows - 6); g.fillStyle = "#222"; g.fillRect(x + 10, y + 10, w / cols - 20, 4); g.fillStyle = "#e9e2cc"; g.fillRect(x + 8, y + h / rows - 16, w / cols - 16, 10); g.fillStyle = "#222"; g.font = "bold 8px Arial"; g.textAlign = "center"; g.fillText((names[i] && names[i].ln || "").toUpperCase().slice(0, 10), x + w / cols / 2, y + h / rows - 8); } });
    mb.add(box(1.3, 0.65, 0.18, tm(mbTex), 0, 0, 0)); mb.position.set(-2.0, 1.35, -0.7); mb.rotation.y = Math.PI / 2; S.add(mb);
    spot(mb, "letterboxes", "Letterboxes", new THREE.Vector3(-1.95, 1.85, -0.7));
    // Hausbuch op een plankje
    const hb = new THREE.Group(); hb.add(box(0.5, 0.04, 0.3, mat(0x4a3622), 0, 0, 0)); const book = box(0.26, 0.05, 0.34, mat(0x2f4a7a), 0, 0.045, 0); book.rotation.y = 0.2; hb.add(book);
    hb.position.set(-1.85, 1.0, 0.9); S.add(hb); spot(hb, "hausbuch", "Hausbuch", new THREE.Vector3(-1.85, 1.35, 0.9));
    // verdeelkast (microfoons)
    const jb = box(0.45, 0.6, 0.12, mat(0x6b6f63), -0.5, 1.9, -2.13); S.add(jb); S.add(box(0.12, 0.06, 0.02, mat(0xd8b23e), -0.5, 2.05, -2.06));
    spot(jb, "junction", data.bugged ? "Junction box · bugged" : "Junction box", new THREE.Vector3(-0.5, 2.38, -2.0));
    // kolenemmers, kinderwagen
    if (!platte) { S.add(cyl(0.16, 0.13, 0.32, mat(0x2a2a28), -1.6, 0.16, -1.8)); S.add(cyl(0.16, 0.13, 0.32, mat(0x33302b), -1.25, 0.16, -1.9)); for (let i = 0; i < 6; i++) S.add(box(0.08, 0.07, 0.06, mat(0x111111), -1.6 + (i % 3) * 0.05, 0.34, -1.8 + Math.floor(i / 3) * 0.05)); }
    const door = box(0.95, 2.1, 0.06, mat(platte ? 0x8a6a3a : 0x5a3d24), -0.6, 1.05, -2.15); S.add(door);
    if (data.home) { spot(door, "home", "Your flat", new THREE.Vector3(-0.6, 2.35, -2.05)); }
    if (data.kw) { const d2 = box(0.9, 2.0, 0.06, mat(0x6a4a2c), 0.5, 1.0, -2.15); S.add(d2); S.add(box(0.2, 0.06, 0.01, lam({ map: label("LINDE", 64, 16, "#e9e2cc", "#222", "bold 10px Arial") }), 0.5, 1.6, -2.1)); spot(d2, "kw", "3rd floor left", new THREE.Vector3(0.5, 2.3, -2.05)); }
    if (data.winter) { S.add(box(0.5, 0.02, 0.7, mat(0xd9d9d4), -0.6, 0.012, -1.6)); }
    camPos.set(-0.2, 1.65, 2.5); look.set(-0.3, 1.25, -1.2); fitW = 3.8;
  }

  else if (kind === "flat") {
    room(S, { w: 4.6, d: 4.2, h: 3.0, wallTex: wallpaper("#b9a77e", "#9b8558"), floorTex: boards("#6a4a30"), bulb: 0xffc98a, bulbI: 4 });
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
    const lampG = new THREE.Group(); lampG.add(cyl(0.12, 0.3, 0.25, lam({ color: 0xd8b878, side: THREE.DoubleSide, emissive: 0x3a2a10 }), 0, 0, 0, 12)); lampG.position.set(0, 2.55, -0.2); S.add(lampG); spot(lampG, "s_lamp", "Ceiling lamp", new THREE.Vector3(0, 2.3, -0.2));
    if (!era || era === "k83" || era === "k92") { const jdoor = box(0.85, 2.0, 0.05, mat(0xd8d0b8), -1.0, 1.0, -2.1); S.add(jdoor); S.add(plane(0.3, 0.2, tm(tex(64, 40, (g, w, h) => { g.fillStyle = "#e9e2cc"; g.fillRect(0, 0, w, h); g.fillStyle = "#2a4a7a"; g.font = "bold 12px Arial"; g.fillText("JENS", 14, 16); g.fillStyle = "#c42a1f"; g.fillRect(8, 24, 48, 8); })), -1.0, 1.5, -2.07));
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
    room(S, { w: 5.0, d: 4.6, h: 3.0, wallTex: tex(64, 64, (g, w, h) => { g.fillStyle = "#6a4a30"; g.fillRect(0, 0, w, h); g.fillStyle = "#4a3220"; g.fillRect(0, h * 0.5, w, h * 0.5); for (let x = 0; x < w; x += 8) { g.fillStyle = "rgba(0,0,0,.2)"; g.fillRect(x, h * 0.5, 1, h * 0.5); } g.fillStyle = "rgba(255,220,150,.08)"; g.fillRect(0, 0, w, h * 0.5); }, [5, 1]), floorTex: tiles("#5a4a3a", "#3f342a", 10), bulb: 0xffb060, bulbI: 4.5, amb: 0x806040, ambI: 0.55 });
    // tapkast
    const bar = new THREE.Group(); bar.add(box(2.6, 1.05, 0.6, mat(0x4a2e1a), 0, 0.52, 0)); bar.add(box(2.7, 0.06, 0.7, mat(0x2a1a0e), 0, 1.07, 0));
    for (let i = 0; i < 3; i++) bar.add(cyl(0.025, 0.025, 0.3, mat(0xb8a878), -0.4 + i * 0.25, 1.25, 0));
    bar.position.set(0.9, 0, -1.4); S.add(bar);
    const bottles = new THREE.Group(); for (let i = 0; i < 14; i++) bottles.add(cyl(0.04, 0.045, 0.28, lam({ color: [0x2a5a2a, 0x6a3a1a, 0xd8d0b0, 0x3a2a5a][i % 4] }), -1.2 + i * 0.18, 1.62, 0)); bottles.add(box(2.8, 0.04, 0.25, mat(0x3a2414), 0, 1.47, 0)); bottles.position.set(0.9, 0, -2.15); S.add(bottles);
    const barman = figure(M, "fig_arbeider", 0.9, -1.85, 0); S.add(barman);
    spot(bar, "barman", "The barman", new THREE.Vector3(0.9, 2.05, -1.6));
    if (data.tv !== false) {   // spoor D · W6d: het toestel boven de tap
      const tv = new THREE.Group(); tv.add(box(0.62, 0.46, 0.4, mat(0x5a3a22), 0, 0, 0)); tv.add(plane(0.42, 0.32, lam({ color: 0x9ab0ae, emissive: 0x3a4a48 }), -0.06, 0.01, 0.205)); tv.add(box(0.1, 0.3, 0.01, mat(0xc8bca0), 0.23, 0.01, 0.205)); tv.add(box(0.74, 0.04, 0.46, mat(0x2a1a0e), 0, -0.25, 0));
      tv.position.set(-0.75, 2.12, -2.02); tv.rotation.set(0.12, 0.1, 0); S.add(tv); spot(tv, "k_tv", "The television", new THREE.Vector3(-0.75, 2.5, -1.95));
    }
    // stamtafels met gasten
    const t1 = new THREE.Group(); t1.add(cyl(0.38, 0.38, 0.05, mat(0x3a2414), 0, 1.05, 0, 14)); t1.add(cyl(0.05, 0.08, 1.05, mat(0x2a1a0e), 0, 0.52, 0, 8));
    t1.add(cyl(0.04, 0.035, 0.16, lam({ color: 0xe8c060, emissive: 0x3a2a08 }), 0.1, 1.16, 0.05)); t1.position.set(-1.5, 0, -0.6); S.add(t1);
    S.add(figure(M, "fig_vrouw", -1.95, -0.7, Math.PI / 2)); S.add(figure(M, "fig_burger", -1.05, -0.45, -Math.PI / 2));
    spot(t1, "table1", "Corner table", new THREE.Vector3(-1.5, 2.05, -0.6));
    const t2 = t1.clone(); t2.position.set(-0.3, 0, 0.6); S.add(t2); S.add(figure(M, "fig_punk", -0.75, 0.55, Math.PI / 2)); S.add(figure(M, "fig_burgeres", 0.12, 0.7, -Math.PI / 2));
    spot(t2, "table2", "Table by the door", new THREE.Vector3(-0.3, 2.05, 0.6));
    // briefje en kaars (1989: Gueffroy)
    const note = plane(0.25, 0.32, tm(tex(32, 40, (g, w, h) => { g.fillStyle = "#efe9d8"; g.fillRect(0, 0, w, h); g.fillStyle = "#333"; for (let y = 6; y < h - 4; y += 5) g.fillRect(4, y, w - 8 - (y % 3) * 4, 1); })), -2.45, 1.5, 0.6, Math.PI / 2); S.add(note);
    if (data.candle) { const cnd = cyl(0.03, 0.03, 0.14, mat(0xf0e8d0), -2.38, 1.07, 0.6); S.add(cnd); S.add(box(0.12, 0.04, 0.2, mat(0x3a2414), -2.4, 1.0, 0.6)); const fl = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffc040 })); fl.position.set(-2.38, 1.17, 0.6); S.add(fl); anim.push(t => fl.scale.setScalar(1 + Math.sin(t * 17) * 0.25)); const cl = new THREE.PointLight(0xffa040, 1.2, 2); cl.position.set(-2.3, 1.2, 0.6); S.add(cl); }
    spot(note, "note", data.candle ? "A note and a candle" : "Notice", new THREE.Vector3(-2.4, 1.9, 0.6));
    const wc = box(0.8, 2.0, 0.05, mat(0x5a3d24), 2.45, 1.0, 0.5); wc.rotation.y = Math.PI / 2; S.add(wc); S.add(plane(0.2, 0.12, tm(label("00", 32, 20, "#e9e2cc", "#222", "bold 12px Arial")), 2.42, 1.7, 0.5, -Math.PI / 2));
    spot(wc, "wc", "Toilet", new THREE.Vector3(2.4, 2.25, 0.5));
    // rook
    const sm = []; const smM = new THREE.MeshBasicMaterial({ color: 0xcfc2a8, transparent: true, opacity: 0.05, depthWrite: false });
    for (let i = 0; i < 10; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), smM); s.position.set(-2 + r() * 4, 2.45 + r() * 0.4, -1.8 + r() * 2.4); S.add(s); sm.push(s); }
    anim.push((t) => sm.forEach((s, i) => { s.position.x += Math.sin(t * 0.2 + i) * 0.0015; }));
    camPos.set(0.2, 1.75, 2.9); look.set(-0.1, 1.2, -0.8); fitW = 4.6;
  }

  else if (kind === "kaufhalle") {
    room(S, { w: 5.6, d: 5.0, h: 3.0, wall: 0xd8d4c4, floorTex: tiles("#b8b4a4", "#a8a494", 8), bulb: 0xeef4ff, bulbI: 3.5, amb: 0xc8ccc8, ambI: 0.8 });
    for (let k = 0; k < 2; k++) { const L = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.04, 0.12), new THREE.MeshBasicMaterial({ color: 0xf4f8ff })); L.position.set(-1 + k * 2, 2.95, -0.4); S.add(L); }
    // schappen, half leeg
    const shelves = new THREE.Group(); const cols = [0xc42a1f, 0xd8b23e, 0x2a4a7a, 0x4a6a3a, 0xe6dcc0];
    for (let row = 0; row < 2; row++) { const sx = -1.6 + row * 1.6; shelves.add(box(0.5, 1.7, 3.0, mat(0x8a8f88), sx, 0.85, -0.6)); for (let lvl = 0; lvl < 4; lvl++) for (let i = 0; i < 9; i++) { if (r() < 0.55) continue; const c = cols[Math.floor(r() * cols.length)]; shelves.add(box(0.12, 0.18, 0.18, mat(c), sx + (r() < 0.5 ? -0.27 : 0.27), 0.35 + lvl * 0.4, -1.9 + i * 0.32)); } }
    S.add(shelves); spot(shelves, "shelves", "Shelves", new THREE.Vector3(-0.8, 2.1, -1.0));
    // kassa met caissière
    const till = new THREE.Group(); till.add(box(1.0, 0.85, 0.6, mat(0x6f7570), 0, 0.42, 0)); till.add(box(0.34, 0.22, 0.28, mat(0x3a3d3a), 0.2, 0.96, 0)); till.position.set(1.6, 0, 0.9); S.add(till);
    S.add(figure(M, "fig_burgeres", 1.65, 0.35, 0));
    spot(till, "till", "Checkout", new THREE.Vector3(1.6, 1.85, 0.8));
    // toonbank met Bückware
    const counter = new THREE.Group(); counter.add(box(1.6, 1.0, 0.6, mat(0xa9b0a2), 0, 0.5, 0)); counter.add(box(0.5, 0.35, 0.4, mat(0x8a5a2a), -0.4, 0.2, -0.05)); counter.position.set(1.4, 0, -1.9); S.add(counter);
    S.add(figure(M, "fig_vrouw", 1.4, -2.25, 0));
    spot(counter, "counter", "Under the counter", new THREE.Vector3(1.4, 1.75, -1.9));
    // rij
    const q = new THREE.Group(); const n = data.queue || 4; for (let i = 0; i < n; i++) q.add(figure(M, ["fig_vrouw", "fig_burger", "fig_burgeres", "fig_arbeider"][i % 4], 0.3 + (i % 2) * 0.12, 1.6 - i * 0.55, Math.PI)); S.add(q);
    const qHit = box(0.8, 1.8, Math.max(1, n * 0.55), new THREE.MeshBasicMaterial({ visible: false }), 0.35, 0.9, 1.6 - n * 0.27); S.add(qHit); spot(qHit, "queue", `The queue (${n})`, new THREE.Vector3(0.35, 2.0, 1.4));
    const sign = plane(1.4, 0.35, tm(label(data.sign || "HEUTE: RONDO-KAFFEE", 256, 64, "#f2eedc", "#1f4f86", "bold 20px Arial")), 0, 2.3, -2.45); S.add(sign);
    spot(sign, "sign", "Sign", new THREE.Vector3(0, 2.6, -2.4));
    camPos.set(0.1, 1.8, 3.4); look.set(0.2, 1.1, -0.9); fitW = 4.8;
  }

  else if (kind === "kw") {
    room(S, { w: 4.0, d: 3.8, h: 2.7, wallTex: wallpaper("#a89a7a", "#7a6a4a"), floorTex: tex(64, 64, (g, w, h) => { g.fillStyle = "#6a3a2a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#8a5a3a"; for (let i = 0; i < w; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 8, h); g.stroke(); } }, [3, 3]), bulb: 0xffd08a, bulbI: 3.5 });
    const tbl = new THREE.Group(); tbl.add(box(0.9, 0.04, 0.6, mat(0x3a2414), 0, 0.5, 0)); tbl.add(box(0.8, 0.48, 0.5, mat(0x2f1d10), 0, 0.24, 0));
    const cupM = instance(M, "koffiekop"), ashM = instance(M, "asbak");
    if (cupM) { const c1 = cupM.clone(); c1.position.set(-0.2, 0.52, 0.08); tbl.add(c1); const c2 = cupM.clone(); c2.position.set(0.22, 0.52, -0.1); tbl.add(c2); }
    if (ashM) { ashM.position.set(0.05, 0.52, 0.12); tbl.add(ashM); }
    tbl.position.set(0, 0, -0.2); S.add(tbl); spot(tbl, "treff", "Your network", new THREE.Vector3(0, 1.1, -0.2));
    const armM = mat(0x6a7a4a); [[-0.85, 0.5], [0.85, -0.5]].forEach(([x, ry]) => { const a = new THREE.Group(); a.add(box(0.7, 0.4, 0.7, armM, 0, 0.2, 0)); a.add(box(0.7, 0.5, 0.15, armM, 0, 0.6, -0.28)); a.add(box(0.12, 0.25, 0.7, armM, -0.3, 0.5, 0)); a.add(box(0.12, 0.25, 0.7, armM, 0.3, 0.5, 0)); a.position.set(x, 0, -0.2); a.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; S.add(a); });
    const cab = new THREE.Group(); cab.add(box(1.3, 1.6, 0.42, mat(0x5a3a22), 0, 0.8, 0)); cab.add(box(1.1, 0.6, 0.02, lam({ color: 0x9ab0b8, transparent: true, opacity: 0.5 }), 0, 1.25, 0.22)); for (let i = 0; i < 5; i++) cab.add(cyl(0.03, 0.025, 0.05, mat(0xe6dcc0), -0.4 + i * 0.2, 1.05, 0.05));
    cab.position.set(1.2, 0, -1.65); S.add(cab); spot(cab, "ledger", "Cupboard: funds & ledger", new THREE.Vector3(1.2, 1.85, -1.6));
    const cur = new THREE.Group(); cur.add(plane(1.2, 1.2, new THREE.MeshBasicMaterial({ color: 0x6a7a8a }), 0, 0, 0)); cur.add(box(0.35, 1.4, 0.04, mat(0xb8823a), -0.5, 0, 0.03)); cur.add(box(0.35, 1.4, 0.04, mat(0xb8823a), 0.5, 0, 0.03));
    cur.position.set(-0.9, 1.5, -1.86); S.add(cur); spot(cur, "window", "Window", new THREE.Vector3(-0.9, 2.3, -1.8));
    const tape = new THREE.Group(); tape.add(box(0.36, 0.1, 0.24, mat(0x2a2a28), 0, 0.05, 0)); [-0.08, 0.08].forEach(x => { const s = cyl(0.06, 0.06, 0.02, mat(0x6a5a4a), x, 0.11, -0.02, 12); tape.add(s); anim.push(t => s.rotation.y = t * (data.rec ? 3 : 0)); });
    tape.position.set(-1.5, 0.0, 0.6); S.add(box(0.5, 0.5, 0.4, mat(0x4a3220), -1.5, 0.25, 0.6)); tape.position.y = 0.5; S.add(tape);
    spot(tape, "tape", "Tape recorder", new THREE.Vector3(-1.5, 1.0, 0.6));
    camPos.set(0.1, 1.6, 2.4); look.set(0, 0.9, -0.6); fitW = 3.6;
  }

  else if (kind === "booth") {
    S.add(new THREE.AmbientLight(0x9aa0a0, 0.7));
    const L = new THREE.PointLight(0xfff0c0, 3, 5, 1.4); L.position.set(0, 2.3, 0); S.add(L);
    const fl = plane(1.2, 1.2, mat(0x4a4945), 0, 0, 0); fl.rotation.x = -Math.PI / 2; S.add(fl);
    const glass = lam({ color: 0x8aa0a8, transparent: true, opacity: 0.25, side: THREE.DoubleSide });
    const frame = mat(0xd9cfa9);
    S.add(box(1.2, 2.3, 0.04, mat(0xcfc59f), 0, 1.15, -0.6)); S.add(box(0.04, 2.3, 1.2, glass, -0.6, 1.15, 0)); S.add(box(0.04, 2.3, 1.2, glass, 0.6, 1.15, 0));
    [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]].forEach(([x, z]) => S.add(box(0.06, 2.3, 0.06, frame, x, 1.15, z)));
    S.add(box(1.25, 0.12, 1.25, mat(0xd8a92e), 0, 2.36, 0));
    const outside = plane(8, 5, tm(tex(128, 80, (g, w, h) => { g.fillStyle = data.winter ? "#9a9c98" : "#7a7a6a"; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { g.fillStyle = `rgb(${70 + i * 5},${68 + i * 4},${60 + i * 3})`; g.fillRect(i * 14, 10 + (i % 3) * 6, 13, h); g.fillStyle = "#d8b060"; if (i % 2) g.fillRect(i * 14 + 3, 20, 3, 4); } })), 0, 2, 3.5, Math.PI); S.add(outside);
    // telefoon aan de wand
    const ph = new THREE.Group(); ph.add(box(0.26, 0.4, 0.12, mat(0x3a3d3a), 0, 0, 0)); ph.add(box(0.06, 0.24, 0.07, mat(0x1a1a1a), -0.17, 0.02, 0.04)); const dl = cyl(0.06, 0.06, 0.02, mat(0xd8d0b8), 0.02, 0.06, 0.07, 14); dl.rotation.x = Math.PI / 2; ph.add(dl); ph.add(box(0.06, 0.015, 0.02, mat(0x888888), 0.06, -0.12, 0.065));
    ph.position.set(0, 1.45, -0.54); S.add(ph); spot(ph, "receiver", "Make a call (20 Pf.)", new THREE.Vector3(0, 1.85, -0.5));
    const pb = box(0.3, 0.06, 0.22, mat(0x8a2a1a), 0.32, 1.05, -0.46); S.add(pb); S.add(box(0.5, 0.03, 0.28, mat(0x6a6a60), 0.3, 1.0, -0.46));
    spot(pb, "phonebook", "Phone book", new THREE.Vector3(0.32, 1.3, -0.45));
    const scr = plane(0.4, 0.3, tm(tex(64, 48, (g, w, h) => { g.fillStyle = "#cfc59f"; g.fillRect(0, 0, w, h); g.strokeStyle = "#7a7060"; g.lineWidth = 1; g.font = "9px Arial"; g.fillStyle = "#6a6050"; g.fillText(data.scratch || "R. + M.", 6, 16); g.fillText("SED = ?", 10, 34); g.beginPath(); g.moveTo(4, 40); g.lineTo(50, 38); g.stroke(); }), { transparent: false }), -0.3, 1.2, -0.575); S.add(scr);
    spot(scr, "scratch", "Scratches", new THREE.Vector3(-0.3, 1.5, -0.55));
    camPos.set(0, 1.62, 0.5); look.set(0, 1.3, -0.6); cam.fov = 70; fitW = 1.2;
  }

  else if (kind === "litfass") {
    S.background = new THREE.Color(data.winter ? 0xb8b8b0 : 0xa49b88); S.fog = new THREE.Fog(S.background, 6, 16);
    S.add(new THREE.HemisphereLight(0xd8dbe0, 0x6b6250, 1.2)); const sun = new THREE.DirectionalLight(0xfff1d6, 1.2); sun.position.set(-3, 5, 4); sun.castShadow = true; S.add(sun);
    const fl = plane(14, 14, tm(tex(64, 64, (g, w, h) => { g.fillStyle = data.winter ? "#cfcfca" : "#8b877b"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { const v = (data.winter ? 190 : 120) + Math.floor(Math.random() * 25); g.fillStyle = `rgb(${v},${v - 3},${v - 10})`; g.fillRect(x, y, 3, 3); } }, [6, 6])), 0, 0, 0); fl.rotation.x = -Math.PI / 2; S.add(fl);
    const P = data.posters || [];
    const colTex = tex(512, 256, (g, w, h) => {
      g.fillStyle = "#d8cfb8"; g.fillRect(0, 0, w, h);
      const pw = w / 6;
      for (let i = 0; i < 6; i++) { const p = P[i % Math.max(1, P.length)] || { t: "", bg: "#e6dcc0", fg: "#222" }; const x = i * pw; g.fillStyle = p.bg; g.fillRect(x + 3, 8, pw - 6, h - 16); g.fillStyle = p.fg; g.font = "bold 18px Arial"; g.textAlign = "center"; String(p.t).split("\n").forEach((l, k) => g.fillText(l, x + pw / 2, 46 + k * 24)); g.font = "12px Arial"; String(p.s || "").split("\n").forEach((l, k) => g.fillText(l, x + pw / 2, 160 + k * 16)); if (p.torn) { g.fillStyle = "#d8cfb8"; g.beginPath(); g.moveTo(x + pw - 6, h - 70); g.lineTo(x + pw - 30, h - 8); g.lineTo(x + pw - 6, h - 8); g.fill(); } }
      if (data.note) { g.fillStyle = "#f4f0e2"; g.save(); g.translate(w * 0.42, 120); g.rotate(0.08); g.fillRect(-26, -18, 52, 40); g.fillStyle = "#333"; for (let y = -12; y < 18; y += 5) g.fillRect(-20, y, 40 - (y % 3) * 3, 1); g.restore(); }
    });
    const col = new THREE.Group(); const c = cyl(0.7, 0.7, 2.6, tm(colTex), 0, 1.3, 0, 18); c.rotation.y = -Math.PI / 2 + 0.25; col.add(c); col.add(cyl(0.82, 0.76, 0.3, mat(0x2f4a3a), 0, 2.75, 0, 18)); col.add(cyl(0.3, 0.82, 0.25, mat(0x2f4a3a), 0, 3.0, 0, 18)); col.add(cyl(0.78, 0.82, 0.18, mat(0x2f4a3a), 0, 0.09, 0, 18));
    S.add(col);
    const front = [[-0.48, "poster0"], [0, "poster1"], [0.48, "poster2"]];
    front.forEach(([x, k], i) => { const hit = box(0.42, 1.8, 0.1, new THREE.MeshBasicMaterial({ visible: false }), x, 1.3, 0.7); S.add(hit); spot(hit, k, (P[i] && P[i].lab) || "Poster", new THREE.Vector3(x, 2.35 - (i % 2) * 0.25, 0.75)); });
    if (data.note) { const nh = box(0.3, 0.3, 0.1, new THREE.MeshBasicMaterial({ visible: false }), 0.05, 1.5, 0.72); S.add(nh); spot(nh, "note", "A typed note", new THREE.Vector3(0.05, 1.7, 0.85)); }
    const lamp = new THREE.Group(); lamp.add(cyl(0.05, 0.07, 4, mat(0x3f4a44), 0, 2, 0, 6)); lamp.position.set(2.2, 0, -1.5); S.add(lamp);
    camPos.set(0.2, 1.55, 2.6); look.set(0, 1.45, 0); cam.fov = 55; fitW = 3.0;
  }

  // F5.3/F5.4: generieke missie-ruimte (zoeken, afluisteren in de gymzaal). data.op = { room, props:[{k,type,at,y,ry}], figs:[{fig,at,ry}] }
  else if (kind === "op") {
    const O = data.op || {}, R = OPROOM[O.room] || OPROOM.cellar;
    const RR = R.r(); if (R.out) OUT[R.out](S, RR); else room(S, RR);
    R.dress && R.dress(S, r);
    (O.props || []).forEach(pr => { const b = (PROP[pr.type] || PROP.thing)(pr, M); b.g.position.set(pr.at[0], pr.y || 0, pr.at[1]); b.g.rotation.y = pr.ry || 0; S.add(b.g);
      const part = b.part || b.g; props[pr.k] = { g: b.g, part, move: b.move || { p: [0.18, 0, 0.12], r: [0, 0.4, 0] }, home: { p: part.position.clone(), r: part.rotation.clone() }, top: b.top || 1.0 }; });
    (O.figs || []).forEach(f => S.add(figure(M, f.fig, f.at[0], f.at[1], f.ry || 0, f.h || 1.68, { kid: f.kid, teen: f.teen, face: f.face })));
    camPos.set(0, 1.6, RR.d / 2 + 0.4); look.set(0, 1.1, -1); fitW = RR.w * 0.9;
    if (O.cam) { camPos.set(...O.cam.pos); look.set(...O.cam.look); fitW = O.cam.fitW || fitW; }   // B3b: eigen camera (bijv. de gymzaal)
  }

  cam.position.copy(camPos); cam.lookAt(look);
  const base = camPos.clone(), dir = camPos.clone().sub(look), d0 = dir.length(); dir.normalize();
  const f0 = cam.fov;
  S.updateMatrixWorld(true);
  spots.forEach(s => { if (!s.anchor) s.anchor = new THREE.Vector3().setFromMatrixPosition(s.obj.matrixWorld).add(new THREE.Vector3(0, 0.3, 0)); });
  const out = {
    kind, op: (data && data.op && data.op.room) || null, scene: S, cam, spots, props, room: S.userData.room || null, free: false, look,
    update(t, dt) { if (!out.free) { cam.position.x = base.x + Math.sin(t * 0.35) * 0.04; cam.position.y = base.y + Math.sin(t * 0.5) * 0.015; cam.lookAt(look); } anim.forEach(f => f(t, dt)); },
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
