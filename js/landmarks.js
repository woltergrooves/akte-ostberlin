// ===================== R3: herkenningspunten en vrijetijdsplekken in 3D =====================
// Kollwitzplatz, Wasserturm, Jahn-Sportpark, Thälmann-Park met planetarium, de Hochbahn over de Schönhauser Allee,
// en kleine gevels/kraampjes voor de activiteiten (Konnopke, Colosseum, Kegelbahn, Eisdiele).
import * as THREE from "three";
import { SPOTS } from "./spots.js";

// K = { canvasTex, mat, lam, box, cyl, CELL, SIDE }
export function buildLandmark(g, kind, K) {
  const { canvasTex, mat, lam, box, cyl } = K;
  const grass = lam({ color: 0x55703c }), gravel = mat(0xa89c80), iron = mat(0x2c302c);
  const flat = (m, w, d, x = 0, z = 0, y = 0.02) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.receiveShadow = true; g.add(p); return p; };
  const tree = (x, z, s = 1) => { g.add(cyl(0.12 * s, 0.16 * s, 1.6 * s, mat(0x4a3a2a), x, 0.8 * s, z, 6)); const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05 * s, 0), mat(0x3f5a2c)); c.position.set(x, 2.1 * s, z); c.castShadow = true; g.add(c); };
  const fence = (w, d) => { [[0, -d / 2, w, 0], [0, d / 2, w, 0], [-w / 2, 0, d, 1], [w / 2, 0, d, 1]].forEach(([x, z, l, r]) => { const b = box(r ? 0.05 : l, 0.45, r ? l : 0.05, iron, x, 0.25, z); g.add(b); }); };
  if (kind === "park") {
    // F5.2: hek met twee poortjes (zuid bij x +0,6, noord bij x −1,0), anders kom je nooit bij een bank
    flat(gravel, 6.2, 6.2); flat(grass, 5.2, 5.2, 0, 0, 0.03);
    { const H = 2.8, G = 0.65, rail = (x0, x1, z) => g.add(box(x1 - x0, 0.45, 0.05, iron, (x0 + x1) / 2, 0.25, z));
      rail(-H, 0.6 - G, H); rail(0.6 + G, H, H); rail(-H, -1.0 - G, -H); rail(-1.0 + G, H, -H);
      [-H, H].forEach(x => g.add(box(0.05, 0.45, 2 * H, iron, x, 0.25, 0)));
      [[0.6 - G, H], [0.6 + G, H], [-1.0 - G, -H], [-1.0 + G, -H]].forEach(([x, z]) => g.add(box(0.09, 0.7, 0.09, iron, x, 0.35, z))); }
    [[-1.9, -1.9], [1.9, -1.9], [-1.9, 1.9], [1.8, 1.4], [0.2, -2.1]].forEach(([x, z]) => tree(x, z, 1.1));
    flat(mat(0xd9c995), 1.6, 1.2, 1.2, -0.4, 0.04);                                     // zandbak
    g.add(box(0.9, 0.9, 0.9, mat(0x8a8a84), -0.6, 0.45, 0.4));                         // sokkel
    const fig = new THREE.Group(); const bronze = mat(0x3f4a3c);                          // Käthe Kollwitz, zittend
    fig.add(box(0.55, 0.5, 0.5, bronze, 0, 0.25, 0)); fig.add(box(0.5, 0.6, 0.35, bronze, 0, 0.75, -0.08)); fig.add(cyl(0.15, 0.15, 0.25, bronze, 0, 1.2, -0.05, 6));
    fig.position.set(-0.6, 0.9, 0.4); g.add(fig);
    // banken langs het hek, met de rug naar de straat (west bij z 1,2 kijkt naar het oosten; oost bij de zandbak kijkt naar het westen)
    { const wood = mat(0x6a4a30), legM = mat(0x2c302c);
      [[-2.45, 1.2, 1], [2.45, -0.6, -1]].forEach(([x, z, sd]) => {
        g.add(box(0.4, 0.05, 1.2, wood, x + sd * 0.02, 0.42, z));                       // zitting
        g.add(box(0.05, 0.3, 1.2, wood, x - sd * 0.2, 0.68, z));                        // rugleuning
        [-0.5, 0.5].forEach(dz => g.add(box(0.4, 0.42, 0.06, legM, x, 0.21, z + dz)));  // poten
      });
      g.add(cyl(0.2, 0.17, 0.6, mat(0x4a5a48), -2.45, 0.3, 2.25, 8));                 // prullenbak bij de westbank
      g.add(cyl(0.2, 0.17, 0.6, mat(0x4a5a48), 2.45, 0.3, 0.45, 8)); }                // en bij de oostbank
  } else if (kind === "tower") {
    flat(grass, 6, 6);
    const brick = canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#8a4e3a"; c.fillRect(0, 0, w, h); c.strokeStyle = "#5e3426"; for (let y = 0; y < h; y += 8) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); for (let x = (y / 8) % 2 * 8; x < w; x += 16) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 8); c.stroke(); } } c.fillStyle = "#2a2622"; for (let k = 0; k < 4; k++) c.fillRect(10 + k * 30, 30, 9, 20); });
    brick.wrapS = brick.wrapT = THREE.RepeatWrapping; brick.repeat.set(4, 3);
    const bm = mat(0xffffff, { map: brick });
    g.add(cyl(2.3, 2.5, 9, bm, 0, 4.5, 0, 16)); g.add(cyl(2.55, 2.55, 0.5, mat(0x6e3e2e), 0, 9.2, 0, 16)); g.add(cyl(1.6, 2.4, 1.2, mat(0x4a5048), 0, 10, 0, 16)); g.add(cyl(0.4, 0.6, 0.8, mat(0x4a5048), 0, 11, 0, 8));
    tree(-2.6, 2.4, 0.9); tree(2.6, 2.2, 0.9);
  } else if (kind === "stadium") {
    flat(mat(0x4f7a38), 6.4, 5.6, 0, 0, 0.03);
    const lines = canvasTex(128, 112, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = "rgba(240,240,230,.9)"; c.lineWidth = 2; c.strokeRect(6, 6, w - 12, h - 12); c.beginPath(); c.moveTo(w / 2, 6); c.lineTo(w / 2, h - 6); c.stroke(); c.beginPath(); c.arc(w / 2, h / 2, 14, 0, 7); c.stroke(); c.strokeRect(6, h / 2 - 22, 18, 44); c.strokeRect(w - 24, h / 2 - 22, 18, 44); });
    flat(lam({ map: lines, transparent: true }), 5.8, 5, 0, 0, 0.04);
    g.add(box(6.6, 0.9, 0.9, mat(0x8d8a82), 0, 0.45, -3.1)); g.add(box(6.6, 1.5, 0.9, mat(0x7d7a72), 0, 0.75, -3.9));   // tribune noord
    g.add(box(0.9, 0.9, 5.4, mat(0x8d8a82), -3.6, 0.45, 0));
    const lamp = lam({ color: 0xfff2c8, emissive: 0x8a7a50 }); g.userData.lamps = [];
    [[-3.2, -3.2], [3.2, -3.2], [-3.2, 3.0], [3.2, 3.0]].forEach(([x, z]) => {             // de vier lichtmasten, van ver te zien
      g.add(box(0.22, 15, 0.22, mat(0x5d605c), x, 7.5, z));
      const p = box(1.6, 1.1, 0.15, lamp, x * 0.94, 15.2, z * 0.94); p.lookAt(0, 0, 0); p.rotateX(0.4); g.add(p); g.userData.lamps.push(p);
    });
  } else if (kind === "planet") {
    flat(grass, 6.2, 6.2);
    const dome = new THREE.Group(); g.add(dome); g.userData.dome = dome;
    dome.add(cyl(2.4, 2.4, 1.4, mat(0xd8d6cc), 0, 0.7, 0, 24));
    const d = new THREE.Mesh(new THREE.SphereGeometry(2.3, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), lam({ color: 0xc8ccd0, emissive: 0x1a1c20 })); d.position.y = 1.4; d.castShadow = true; dome.add(d);
    dome.add(box(1.4, 1.0, 0.8, mat(0x9fa59f), 0, 0.5, 2.5));
    const fenceG = new THREE.Group(); g.add(fenceG); g.userData.site = fenceG;                     // vóór oktober 1987: bouwplaats
    const ft = canvasTex(64, 32, (c, w, h) => { c.fillStyle = "#c9b98a"; c.fillRect(0, 0, w, h); c.fillStyle = "#2a2a2a"; c.font = "bold 9px Arial"; c.textAlign = "center"; c.fillText("BAUSTELLE", w / 2, 19); });
    [[0, -2.9, 6, 0], [0, 2.9, 6, 0], [-2.9, 0, 6, 1], [2.9, 0, 6, 1]].forEach(([x, z, l, r]) => { const b = box(r ? 0.06 : l, 1.6, r ? l : 0.06, mat(0xffffff, { map: ft }), x, 0.8, z); fenceG.add(b); });
    fenceG.add(cyl(0.08, 0.08, 7, mat(0xc9a23a), 1.8, 3.5, -1.8, 6)); fenceG.add(box(4, 0.2, 0.2, mat(0xc9a23a), 0.3, 7, -1.8));
    tree(-2.4, 2.3, 0.9); tree(2.5, -2.4, 0.9);
  }
  g.traverse(m => { if (m.isMesh) { m.castShadow = m.castShadow !== false; m.receiveShadow = true; } });
}

// de U-Bahn-viaduct boven de middenberm van de Schönhauser Allee (lijn A, ‘Magistratsschirm’)
// X4a: station met een eilandperron (zoals echt): de sporen wijken uit (trackX), de trap komt midden op het perron uit.
export const HB = { H: 4.0, PF: 4.42, R: 11, pz: [-5.2, 1.35], pw: 0.8 };   // dek, perronhoogte, halve lengte van het brede deel, perron (z t.o.v. het station), halve breedte
export function trackX(dz) { const a = Math.abs(dz), k = a <= 6 ? 1 : a >= 10.6 ? 0 : 1 - (a - 6) / 4.6, e = k * k * (3 - 2 * k); return 0.47 + (1.28 - 0.47) * e; }
export function buildHochbahn(D, K, x, z0, z1, stationZ) {
  const { mat, box, canvasTex } = K; const steel = mat(0x46604e), g = new THREE.Group(), conc = mat(0x7d7a70), rail = mat(0x3a3833);
  const { H, PF, R, pz, pw } = HB, zA = stationZ - R, zB = stationZ + R, oA = stationZ + pz[1], oB = stationZ + 5.4;   // oA–oB: het gat voor de trap
  const deck = (w, za, zb, cx = x) => g.add(box(w, 0.35, zb - za, steel, cx, H, (za + zb) / 2));
  deck(1.9, z0, zA); deck(1.9, zB, z1);
  deck(3.7, zA, oA); deck(3.7, oB, zB); [-1, 1].forEach(sd => deck(1.2, oA, oB, x + sd * 1.25));
  const side = (o, za, zb) => [-1, 1].forEach(sd => g.add(box(0.12, 0.5, zb - za, steel, x + sd * o, H + 0.4, (za + zb) / 2)));
  side(0.95, z0, zA); side(0.95, zB, z1); side(1.85, zA, zB);
  [zA, zB].forEach(z => [-1, 1].forEach(sd => g.add(box(0.9, 0.5, 0.12, steel, x + sd * 1.4, H + 0.4, z))));
  for (let z = z0 + 1; z < z1; z += 4.2) { const wide = z > zA && z < zB; g.add(box(0.22, H, 0.22, steel, x - 0.7, H / 2, z)); g.add(box(0.22, H, 0.22, steel, x + 0.7, H / 2, z)); if (!(z > oA && z < oB)) g.add(box(wide ? 3.5 : 1.6, 0.25, 0.25, steel, x, H - 0.25, z)); }
  // sporen: korte stukken die trackX volgen
  for (let z = z0; z < z1; z += 1.5) { const za = z, zb = Math.min(z1, z + 1.5); [-1, 1].forEach(sd => { const xa = sd * trackX(za - stationZ), xb = sd * trackX(zb - stationZ), L = Math.hypot(xb - xa, zb - za); [-0.28, 0.28].forEach(o => { const r = box(0.05, 0.06, L, rail, x + (xa + xb) / 2 + o, H + 0.2, (za + zb) / 2, false); r.rotation.y = Math.atan2(xb - xa, zb - za); g.add(r); }); }); }
  // eilandperron, trapgat met hek, overkapping op twee middenkolommen
  const pA = stationZ + pz[0], pB = stationZ + pz[1];
  g.add(box(pw * 2, PF - H - 0.1, pB - pA, conc, x, (H + PF) / 2 + 0.05, (pA + pB) / 2)); [-1, 1].forEach(sd => g.add(box(0.08, 0.02, pB - pA, mat(0xd8d4c4), x + sd * (pw - 0.1), PF + 0.01, (pA + pB) / 2, false)));
  [pA + 1.1, pA + 4.3].forEach(z => { g.add(box(0.13, 2.6, 0.13, steel, x, PF + 1.3, z)); g.add(box(2.6, 0.12, 0.12, steel, x, PF + 2.55, z)); });
  const roof = box(3.5, 0.12, 8.6, mat(0x6d7f72), x, PF + 2.7, stationZ - 1.6); roof.material.side = THREE.DoubleSide; g.add(roof); g.add(box(1.2, 0.4, 7.4, mat(0x8fa39a), x, PF + 2.95, stationZ - 1.6));
  g.add(box(1.1, 0.06, 0.34, mat(0x6a4a30), x, PF + 0.42, pA + 2.7)); [-0.45, 0.45].forEach(o => g.add(box(0.06, 0.42, 0.3, steel, x + o, PF + 0.21, pA + 2.7)));   // bank
  // stationsnaam: bord op de zijkant en boven het perron; verandert in 1991
  const st = canvasTex(192, 24, () => {}), setName = n => { const c = st.userData.ctx, w = 192, h = 24; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = "#f1eee2"; c.fillRect(0, 0, w, h); c.fillStyle = "#1f4f86"; c.fillRect(0, 0, 22, h); c.fillStyle = "#fff"; c.font = "bold 16px Arial"; c.fillText("U", 6, 18); c.fillStyle = "#1d1d1d"; let fs = 15; do { c.font = `600 ${fs}px Arial`; } while (c.measureText(n).width > w - 34 && --fs > 9); c.fillText(n, 30, 17); st.needsUpdate = true; };
  setName("Dimitroffstraße");
  const sm = new THREE.MeshLambertMaterial({ map: st, side: THREE.DoubleSide });
  const sign = (w, h, sx, sy, sz, ry) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), sm); s.position.set(sx, sy, sz); s.rotation.y = ry; g.add(s); };
  [-1, 1].forEach(sd => sign(2.9, 0.38, x + sd * 1.93, H + 0.42, stationZ, sd * Math.PI / 2));
  sign(1.7, 0.24, x, PF + 2.2, pB - 0.5, 0); sign(1.7, 0.24, x, H - 0.02, oB + 0.02, 0);
  g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; m.userData.noCol = true; } });
  // W1b: de trap naar het perron (zuidkant van het station), met leuningen
  { const st2 = mat(0x8a8a80), n = 14, z2 = stationZ + 3.6 + 1.6; for (let k = 0; k < n; k++) { const s = box(1.0, PF / n, 0.28, st2, x, PF / n * (k + 0.5), z2 - k * 0.28 + 0.0); s.castShadow = s.receiveShadow = true; s.userData.noCol = true; s.userData.bld = "c:ubahn"; g.add(s); }
    [-0.55, 0.55].forEach(o => { const L2 = Math.hypot(n * 0.28, PF), r = box(0.05, 0.5, L2, steel, x + o, PF / 2 + 0.45, z2 - (n - 1) * 0.14); r.rotation.x = Math.atan2(PF, n * 0.28); r.userData.noCol = true; g.add(r); });
    const body = box(1.1, 1.6, n * 0.28 - 1.2, new THREE.MeshBasicMaterial({ visible: false }), x, 0.8, z2 - (n - 1) * 0.14 - 0.7); g.add(body); }
  D.add(g); return { g, setName, x, stationZ, z0, z1 };
}

// gevelbord/kraampje per vrijetijdsplek. Geeft per plek { id, label, anchor } terug voor de labels.
export function buildSpots(D, K, tappables) {
  const { canvasTex, mat, lam, box, CELL } = K; const out = [];
  const sign = (txt, sub, bg, fg) => canvasTex(160, 48, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 2; c.strokeRect(3, 3, w - 6, h - 6); c.fillStyle = fg; c.textAlign = "center"; let fs = 20; do { c.font = `bold ${fs}px Arial`; } while (c.measureText(txt).width > w - 16 && --fs > 10); c.fillText(txt, w / 2, sub ? 24 : 31); if (sub) { c.font = "11px Arial"; c.fillText(sub, w / 2, 40); } });
  SPOTS.forEach(sp => {
    const g = new THREE.Group(); g.position.set(sp.at[0] * CELL, 0, sp.at[1] * CELL); g.rotation.y = sp.face || 0;
    const tm = lam({ map: sign(sp.sign, sp.sub, sp.bg, sp.fg), emissive: 0x2a2418 });
    if (sp.prop === "stand") {                                   // houten kraam met luifel
      g.add(box(1.5, 1.1, 1.0, mat(0x7a5a38), 0, 0.55, 0)); g.add(box(1.7, 0.08, 1.3, mat(0xb8342a), 0, 1.95, 0.15));
      [-0.75, 0.75].forEach(x => g.add(box(0.06, 0.9, 0.06, mat(0x3a2a1a), x, 1.5, 0.45)));
      const s = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.45), tm); s.position.set(0, 1.62, 0.52); g.add(s);
    } else if (sp.prop === "kiosk") {                            // W6d: groen postkioskje met kranten aan de luifel
      const gr = mat(0x3f5a44), cr = mat(0xd8d0b4);
      g.add(box(1.7, 0.95, 1.2, gr, 0, 0.475, 0)); g.add(box(1.7, 1.0, 0.08, gr, 0, 1.45, -0.56)); [-0.81, 0.81].forEach(x => g.add(box(0.08, 1.0, 1.2, gr, x, 1.45, 0)));
      g.add(box(1.86, 0.06, 0.4, cr, 0, 0.97, 0.7)); g.add(box(2.1, 0.12, 1.7, mat(0x55605a), 0, 2.0, 0.1)); g.add(box(1.5, 0.9, 0.04, mat(0x1c1e1c), 0, 1.45, -0.5));
      const pc = [0xe2dccb, 0xc8452e, 0x4a7a9a, 0xd8b23e, 0xe2dccb, 0x6a8a4a].map(k => mat(k));
      for (let i = 0; i < 6; i++) { const q = box(0.2, 0.28, 0.02, pc[i], -0.62 + i * 0.25, 1.72, 0.6); g.add(q); const b = box(0.24, 0.03, 0.17, pc[(i + 2) % 6], -0.62 + i * 0.25, 1.015, 0.72); g.add(b); }
      for (let i = 0; i < 6; i++) g.add(box(0.02, 0.16, 0.22, pc[(i * 5 + 1) % 6], 0.87, 0.95 + (i % 3) * 0.24, i < 3 ? 0.1 : 0.38));
      const s = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.5), tm); s.position.set(0, 2.32, 0.5); g.add(s); g.add(box(1.74, 0.54, 0.04, mat(0x3a3a30), 0, 2.32, 0.47));
    } else if (sp.prop === "front") {                            // gevel met lichtbak (bioscoop, Kneipe)
      g.add(box(2.6, 2.6, 0.25, mat(0x5a524a), 0, 1.3, 0)); g.add(box(1.0, 1.9, 0.05, mat(0x2a2420), 0, 0.95, 0.14));
      const s = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.75), tm); s.position.set(0, 2.25, 0.16); g.add(s);
    } else if (sp.prop === "post") {                             // bord op palen (stadion, planetarium)
      [-0.8, 0.8].forEach(x => g.add(box(0.08, 1.9, 0.08, mat(0x3a3d3a), x, 0.95, 0)));
      const s = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.6), tm); s.position.set(0, 1.7, 0.05); g.add(s);
    }
    g.traverse(m => { m.userData.bld = "s:" + sp.id; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    D.add(g); tappables.push(g);
    out.push({ id: "s:" + sp.id, label: sp.name, anchor: g.position.clone().add(new THREE.Vector3(0, 3.1, 0)), g });
  });
  return out;
}
