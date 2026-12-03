// ===================== Straatdetails (fase 5b): goot, zebrapaden, plassen, pompen, borden, prullenbakken, braakliggende kavels =====================
// Alles per materiaal samengevoegd: een handvol draw calls voor de hele wijk. Niets hier blokkeert het lopen (noCol).
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const rng = seed => { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
const STREETS_V = ["Kollwitzstr.", "Knaackstr.", "Rykestr.", "Sredzkistr.", "Husemannstr.", "Lychener Str.", "Schliemannstr.", "Dunckerstr.", "Stargarder Str.", "Greifenhagener Str."];
const STREETS_H = ["Dimitroffstr.", "Wörther Str.", "Kollwitzplatz", "Sredzkistr.", "Raumerstr.", "Danziger Str."];

// K = { canvasTex, mat, lam, CELL }, G = { VX, HZ } (assen van de straten)
export function dressStreets(D, K, G) {
  const { canvasTex, mat, lam, CELL } = K, { VX, HZ, ROAD, VZ0, VZ1, HL } = G; const SD = ROAD / 2;
  const R = rng(5150), tmp = new THREE.Object3D();
  const parts = new Map(); const add = (m, geo) => { if (!parts.has(m)) parts.set(m, []); parts.get(m).push(geo); };
  const put = (m, geo, x, y, z, ry = 0, rx = 0, rz = 0) => { tmp.position.set(x, y, z); tmp.rotation.set(rx, ry, rz); tmp.updateMatrix(); add(m, geo.applyMatrix4(tmp.matrix)); };
  const flat = (m, w, d, x, z, y = 0.031, ry = 0) => { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); put(m, g, x, y, z, ry); };
  const decal = map => lam({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });

  // ---------- goot (Rinnstein): donkere granieten strook langs de stoeprand ----------
  const gutter = mat(0x4c4a45);
  VX.forEach(x => [-SD + 0.1, SD - 0.1].forEach(o => flat(gutter, 0.2, VZ1 - VZ0, x + o, (VZ0 + VZ1) / 2, 0.026)));
  HZ.forEach(z => [-SD + 0.1, SD - 0.1].forEach(o => flat(gutter, HL * 2, 0.2, 0, z + o, 0.027)));
  // middenstreep (gestippeld) op de rijbaan
  const dash = mat(0xd8d4c4);
  VX.forEach(x => { for (let z = VZ0; z < VZ1 - 1; z += 1.6) if (!HZ.some(h => Math.abs(z - h) < SD + 0.8)) flat(dash, 0.07, 0.8, x, z, 0.029); });
  HZ.forEach(z => { for (let x = -HL; x < HL; x += 1.6) if (!VX.some(v => Math.abs(x - v) < SD + 0.8)) flat(dash, 0.8, 0.07, x, z, 0.029); });

  // ---------- zebrapaden op een paar kruisingen ----------
  const zebra = decal(canvasTex(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "rgba(232,228,214,.85)"; for (let x = 2; x < w; x += 12) g.fillRect(x, 0, 7, h); for (let i = 0; i < 90; i++) { g.clearRect(Math.random() * w, Math.random() * h, 2, 1); } }));
  [[1, 2], [3, 3], [5, 1], [7, 4], [4, 0]].forEach(([i, j]) => { const x = VX[i], z = HZ[j]; if (x === undefined || z === undefined) return; flat(zebra, ROAD - 0.1, 0.9, x, z - SD - 0.75, 0.034); flat(zebra, ROAD - 0.1, 0.9, x, z + SD + 0.75, 0.034); });

  // ---------- plassen en olievlekken op de kinderkopjes ----------
  const puddle = new THREE.MeshLambertMaterial({ color: 0x7d8a96, emissive: 0x1a2028, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
  const stain = decal(canvasTex(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, "rgba(18,16,14,.6)"); gr.addColorStop(0.6, "rgba(30,26,22,.3)"); gr.addColorStop(1, "rgba(30,26,22,0)"); g.fillStyle = gr; g.beginPath(); g.ellipse(32, 32, 30, 20, 0.4, 0, 7); g.fill(); }));
  const leaves = decal(canvasTex(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); const c = ["#7a5a22", "#a0702a", "#5a4a1e", "#8a3a1a"]; for (let i = 0; i < 26; i++) { g.fillStyle = c[i % 4]; g.save(); g.translate(Math.random() * w, Math.random() * h); g.rotate(Math.random() * 6); g.fillRect(-3, -1.5, 6, 3); g.restore(); } }));
  const blob = (n, rx, rz) => { const s = new THREE.Shape(); for (let k = 0; k <= n; k++) { const a = k / n * Math.PI * 2, r = 0.7 + R() * 0.5; const p = [Math.cos(a) * rx * r, Math.sin(a) * rz * r]; k ? s.lineTo(...p) : s.moveTo(...p); } const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); return g; };
  for (let k = 0; k < 26; k++) {
    const v = R() < 0.55; const a = v ? VX[Math.floor(R() * VX.length)] : HZ[Math.floor(R() * HZ.length)]; const along = v ? VZ0 + 2 + R() * (VZ1 - VZ0 - 4) : -HL + R() * HL * 2, off = (R() - 0.5) * ROAD * 0.7;
    const x = v ? a + off : along, z = v ? along : a + off;
    if (k % 3 === 0) put(puddle, blob(9, 0.25 + R() * 0.35, 0.18 + R() * 0.2), x, 0.033, z, R() * 6);
    else if (k % 3 === 1) flat(stain, 0.6 + R() * 0.5, 0.5 + R() * 0.3, x, z, 0.032, R() * 6);
    else flat(leaves, 0.9, 0.9, x + (R() < 0.5 ? 0.6 : -0.6) * (v ? 1 : 0), z + (R() < 0.5 ? 0.6 : -0.6) * (v ? 0 : 1), 0.035, R() * 6);
  }

  // ---------- Berliner Plumpe: groene gietijzeren waterpomp ----------
  const green = mat(0x2f5a3c), dark = mat(0x22281f);
  const pumps = [[0, 1], [4, 3], [8, 0], [2, 4], [6, 2]];
  pumps.forEach(([i, j]) => { const x = VX[i] + SD + 0.4, z = HZ[j] + SD + 1.6; if (x === undefined || isNaN(z)) return;
    put(green, new THREE.CylinderGeometry(0.07, 0.09, 0.9, 8), x, 0.45, z);
    put(green, new THREE.CylinderGeometry(0.1, 0.07, 0.12, 8), x, 0.95, z);
    put(green, new THREE.ConeGeometry(0.1, 0.16, 8), x, 1.09, z);
    put(dark, new THREE.CylinderGeometry(0.02, 0.02, 0.2, 5), x - 0.09, 0.6, z, 0, 0, 1.2);         // tuit
    put(green, new THREE.BoxGeometry(0.025, 0.36, 0.03), x + 0.11, 0.88, z, 0, 0, -0.5);             // zwengel
    put(dark, new THREE.BoxGeometry(0.22, 0.02, 0.22), x - 0.12, 0.02, z);                           // rooster
  });

  // ---------- oranje prullenbakken aan de lantaarnpalen, paaltjes op de hoeken ----------
  const orange = mat(0xd8782a), grey = mat(0x5a5c58), white = mat(0xd8d4c8);
  for (let i = -5; i <= 4; i++) for (let j = -2; j <= 2; j++) {
    if ((i + j) % 2) continue;
    const x = (i + 0.5) * CELL + SD + 0.35, z = j * CELL;
    if ((i * 3 + j) % 2 === 0) { put(orange, new THREE.CylinderGeometry(0.11, 0.09, 0.3, 8), x, 0.95, z + 0.13); put(grey, new THREE.BoxGeometry(0.03, 0.05, 0.12), x, 1.05, z + 0.06); }
  }
  VX.forEach((x, i) => HZ.forEach((z, j) => { if ((i + j) % 3) return; [[-SD - 0.12, -SD - 1.4], [SD + 0.12, -SD - 1.4], [-SD - 0.12, SD + 1.4], [SD + 0.12, SD + 1.4]].forEach(([dx, dz]) => { put(white, new THREE.CylinderGeometry(0.035, 0.04, 0.5, 6), x + dx, 0.25, z + dz); put(mat(0xc42a1f), new THREE.CylinderGeometry(0.037, 0.037, 0.06, 6), x + dx, 0.4, z + dz); }); }));

  // ---------- straatnaambordjes en verkeersborden op de kruisingen ----------
  const signMats = new Map();
  const nameTex = name => canvasTex(128, 24, (g, w, h) => { g.fillStyle = "#f2efe4"; g.fillRect(0, 0, w, h); g.strokeStyle = "#1d1d1d"; g.lineWidth = 2; g.strokeRect(2, 2, w - 4, h - 4); g.fillStyle = "#1d1d1d"; g.font = "600 15px 'IBM Plex Sans Condensed', 'Arial Narrow', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(name, w / 2, h / 2 + 1); });
  const signMat = name => { if (!signMats.has(name)) signMats.set(name, new THREE.MeshLambertMaterial({ map: nameTex(name) })); return signMats.get(name); };
  const pole = mat(0x6d706a);
  const round = (kind) => canvasTex(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#c42a1f"; g.beginPath(); g.arc(32, 32, 30, 0, 7); g.fill(); g.fillStyle = "#f4f1e8"; if (kind === "stop") g.fillRect(10, 26, 44, 12); else { g.beginPath(); g.arc(32, 32, 22, 0, 7); g.fill(); g.fillStyle = "#1d1d1d"; g.font = "bold 24px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(kind, 32, 34); } });
  const signTex = { stop: round("stop"), "30": round("30") };
  const roundM = Object.fromEntries(Object.entries(signTex).map(([k, t]) => [k, new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })]));
  VX.forEach((x, i) => HZ.forEach((z, j) => {
    if ((i + j) % 2) return;
    const px = x + SD + 0.2, pz = z + SD + 0.2;
    put(pole, new THREE.CylinderGeometry(0.022, 0.022, 1.95, 5), px, 0.98, pz);
    const v = new THREE.BoxGeometry(0.44, 0.085, 0.02); put(signMat(STREETS_V[i % STREETS_V.length]), v, px, 1.9, pz, 0);              // langs de x-as leesbaar
    const hgeo = new THREE.BoxGeometry(0.44, 0.085, 0.02); put(signMat(STREETS_H[j % STREETS_H.length]), hgeo, px, 1.79, pz, Math.PI / 2);
    if ((i + j * 3) % 4 === 0) { const kind = (i + j) % 4 ? "30" : "stop"; put(roundM[kind], new THREE.CircleGeometry(0.13, 14), px, 1.5, pz + 0.02); put(roundM[kind], new THREE.CircleGeometry(0.13, 14), px, 1.5, pz - 0.02, Math.PI); }
  }));

  parts.forEach((geos, m) => { const me = new THREE.Mesh(mergeGeometries(geos, false), m); me.receiveShadow = true; me.castShadow = !m.transparent; me.userData.noCol = true; D.add(me); geos.forEach(g => g.dispose()); });
}

// ---------- braakliggende kavel: kolenhoop, houten schuur met teerdak, brandmuur met verbleekte reclame, onkruid, puin ----------
export function wasteLot(g, K, seed = 1) {
  const { canvasTex, mat, lam } = K; const R = rng(seed);
  const shadow = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
  // grond: aangestampte aarde met grasplukken
  const dirt = canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#5b5040"; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const v = 60 + Math.random() * 50; c.fillStyle = `rgb(${v + 10},${v},${v - 14})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); } for (let i = 0; i < 40; i++) { c.fillStyle = ["#4f6a32", "#62793a", "#3f5428"][i % 3]; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 3 + Math.random() * 8, 2 + Math.random() * 5, Math.random() * 3, 0, 7); c.fill(); } });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), lam({ map: dirt })); gr.rotation.x = -Math.PI / 2; gr.position.y = 0.012; gr.receiveShadow = true; g.add(gr);
  // brandmuur van de buren met verbleekte reclame
  const fire = canvasTex(128, 64, (c, w, h) => { c.fillStyle = "#8a6a55"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 3) for (let x = (y / 3 % 2) * 4; x < w; x += 8) { const v = Math.random() * 30; c.fillStyle = `rgb(${130 + v},${88 + v * 0.7},${66 + v * 0.5})`; c.fillRect(x, y, 7, 2); } c.globalAlpha = 0.35; c.fillStyle = "#e8dcc0"; c.fillRect(14, 12, 100, 30); c.fillStyle = "#7a2a1f"; c.font = "bold 18px Arial"; c.textAlign = "center"; c.fillText("KOHLEN · KOKS", 64, 34); c.globalAlpha = 1; for (let i = 0; i < 6; i++) { c.fillStyle = "rgba(40,30,25,.25)"; c.fillRect(Math.random() * w, 0, 2 + Math.random() * 4, h); } });
  const wall = new THREE.Mesh(new THREE.BoxGeometry(4.3, 2.4, 0.2), [mat(0x7a5e4c), mat(0x7a5e4c), mat(0x6a5444), mat(0x6a5444), lam({ map: fire }), mat(0x7a5e4c)]); wall.position.set(0, 1.2, -2.05); g.add(shadow(wall));
  // houten schuur met schuin teerdak en deur
  const plank = canvasTex(64, 64, (c, w, h) => { c.fillStyle = "#6a5236"; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 8) { const v = Math.random() * 24; c.fillStyle = `rgb(${96 + v},${74 + v},${48 + v * 0.6})`; c.fillRect(x + 1, 0, 6, h); } c.fillStyle = "rgba(0,0,0,.25)"; for (let i = 0; i < 20; i++) c.fillRect(Math.random() * w, Math.random() * h, 1, 3); });
  const shed = new THREE.Group(); shed.position.set(1.05, 0, -0.85); g.add(shed);
  const sb = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.35, 1.7), lam({ map: plank })); sb.position.y = 0.68; shed.add(sb);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.07, 1.95), mat(0x2a2826)); roof.position.y = 1.43; roof.rotation.x = 0.16; shed.add(roof);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.0, 0.6), mat(0x4a3826)); door.position.set(-0.76, 0.55, 0.3); shed.add(door);
  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.08, 0.05), mat(0x8a8a80)); lock.position.set(-0.78, 0.6, 0.05); shed.add(lock);
  shadow(shed);
  // kolenhoop: onregelmatige berg brokken (briketten)
  const coal = mat(0x1c1b1a), coal2 = mat(0x2c2a27);
  const heap = new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.6, 9, 2), coal); heap.scale.set(1.2, 1, 0.9); heap.position.set(-0.95, 0.3, 0.55);
  const pa = heap.geometry.attributes.position; for (let i = 0; i < pa.count; i++) if (pa.getY(i) < 0.29) { pa.setX(i, pa.getX(i) * (0.85 + R() * 0.3)); pa.setZ(i, pa.getZ(i) * (0.85 + R() * 0.3)); } heap.geometry.computeVertexNormals(); g.add(shadow(heap));
  for (let i = 0; i < 18; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.08), i % 2 ? coal : coal2); const a = R() * 6.28, r = 0.6 + R() * 0.6; b.position.set(-0.95 + Math.cos(a) * r, 0.03, 0.55 + Math.sin(a) * r * 0.8); b.rotation.set(R(), R() * 3, R()); g.add(b); }
  // schep en een paar kisten, een oude kinderwagen-frame weggelaten: puin en een ton
  const shovel = new THREE.Group(); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.9, 5), mat(0x7a5a3a)); st.position.y = 0.45; const bl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.25, 0.02), mat(0x5a5c58)); bl.position.y = 0.02; shovel.add(st, bl); shovel.position.set(-0.2, 0.05, 0.9); shovel.rotation.z = 0.35; g.add(shovel);
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.32, 0.35), lam({ map: plank })); crate.position.set(0.4, 0.16, 0.9); crate.rotation.y = 0.4; g.add(shadow(crate));
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.55, 10), mat(0x4a5a6a)); barrel.position.set(1.7, 0.28, 0.9); g.add(shadow(barrel));
  for (let i = 0; i < 10; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.06 + R() * 0.08, 0), mat([0x8a6a55, 0x9a948a, 0x6a5a4a][i % 3])); r.position.set(-1.8 + R() * 3.6, 0.04, 1.2 + R() * 0.8); r.rotation.set(R() * 3, R() * 3, 0); g.add(r); }
  // onkruid: kruisvlakjes
  const weed = canvasTex(32, 32, (c, w, h) => { c.clearRect(0, 0, w, h); for (let i = 0; i < 14; i++) { c.strokeStyle = ["#4f6a32", "#6a8a3a", "#3f5428"][i % 3]; c.lineWidth = 2; c.beginPath(); const x = 6 + Math.random() * 20; c.moveTo(x, h); c.quadraticCurveTo(x + (Math.random() - 0.5) * 10, h * 0.5, x + (Math.random() - 0.5) * 14, 4 + Math.random() * 10); c.stroke(); } });
  const wm = lam({ map: weed, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide });
  for (let i = 0; i < 12; i++) { const x = -2 + R() * 4, z = -1.8 + R() * 3.6; if (Math.abs(x - 1.05) < 0.9 && Math.abs(z + 0.85) < 1) continue; for (let k = 0; k < 2; k++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), wm); p.position.set(x, 0.2, z); p.rotation.y = k * Math.PI / 2 + R(); g.add(p); } }
  // laag hek aan de straatkant
  const fm = mat(0x4a4a44); for (let x = -2.1; x <= 2.11; x += 0.35) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.8, 0.04), fm); p.position.set(x, 0.4, 2.12); g.add(p); }
  [0.25, 0.7].forEach(y => { const r = new THREE.Mesh(new THREE.BoxGeometry(4.25, 0.03, 0.03), fm); r.position.set(0, y, 2.12); g.add(r); });
}
