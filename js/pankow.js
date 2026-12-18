// ===================== X4e: PANKOW, MAJAKOWSKIRING EN SCHLOSS SCHÖNHAUSEN IN 3D =====================
// Ingekort: west (−x) de halte/het station waar je aankomt, dan een stuk van de Majakowskiring (villa's in tuinen achter
// hekken, bomen), oost (+x) het hek van de Schlosspark met het slot erachter. Je komt niet verder dan het hek (van buiten).
// v 1 = 1961–62 · 2 = 1976–77 · 3 = 1983–89 · 5 = 1992. Ligt in de wijk-scène op x = PX. Feiten: BRONNEN.md → X4e.
import { kit } from "./kit3d.js";
export const PX = 1500;

export function buildPankow(ctx, o) {
  const { THREE, mat, lam, box, cyl } = ctx, v = o.v, K = kit(ctx, PX, 733 + v), { add, solid, flat, facade, block, sign, spot } = K, R = K.R, g = K.g;

  // ---------- grond: zandweg/asfalt, stoepen, gras ----------
  { const t = K.tex(128, 128, c => { c.fillStyle = "#5f6a48"; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 900; i++) { const k = R(); c.fillStyle = k < 0.5 ? "rgba(40,60,30,.25)" : "rgba(150,160,110,.2)"; c.fillRect(R() * 128, R() * 128, 2, 2); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 14); flat(lam({ map: t }), 160, 70, -10, 0, 0); }
  flat(mat(0x55534d), 120, 5, -30, 0, 0.012);                                                     // de Majakowskiring, smal en stil
  [-2.9, 2.9].forEach(z => flat(mat(0x9d998c), 120, 1.4, -30, z, 0.02));                         // stoepen
  for (let x = -86; x <= 22; x += 7) [-4.2, 4.2].forEach((z, i) => { if ((x + i * 3) % 14) K.tree(x + i * 3, z, false); });
  for (let x = -80; x <= 20; x += 16) K.lamp(x, 3.8, 4.2);

  // ---------- villa's in tuinen, achter hekken ----------
  const villa = (x, z, n) => {
    const wall = ["#d9cfb4", "#c9bfa6", "#e3dccb", "#bdb39c"][n % 4];
    const f = facade(4, 2, { wall, frame: "#4a4438", g0: "#9aa6a8", g1: "#3c4644", gx: 0.24, gy: 0.28, lit: v === 5 ? 0.1 : 0.35 });
    const w = 10 + (n % 2) * 2, d = 8, h = 6.4, zz = z + Math.sign(z) * d / 2;
    block(w, h, d, f, x, zz, f);
    const rf = new THREE.Mesh(new THREE.ConeGeometry(w * 0.74, 3, 4, 1), mat(n % 2 ? 0x7a4a36 : 0x5e5a54)); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, d / w); rf.position.set(x, h + 1.5, zz); g.add(rf);
    add(box(1.6, 0.15, 1.2, mat(0x8a8272), x, 0.08, z + Math.sign(z) * -0.2));                  // stoep voor de deur
    // hek langs de stoep, met een poort
    const fm = mat(v === 5 ? 0x4a4a44 : 0x2e3a32), sz = Math.sign(z) * 3.75;
    [[x - 8, x - 1.2], [x + 1.2, x + 8]].forEach(([a, b]) => { add(box(b - a, 1.2, 0.05, new THREE.MeshLambertMaterial({ color: fm.color, transparent: true, opacity: 0.8 }), (a + b) / 2, 0.6, sz)); solid(a, b, sz - 0.1, sz + 0.1, 1.2); });
    [x - 1.2, x + 1.2].forEach(px => add(box(0.25, 1.5, 0.25, mat(0x8a8272), px, 0.75, sz)));
  };
  [[-64, 1], [-46, 2], [-28, 3], [-10, 4]].forEach(([x, n]) => { villa(x, 7.5, n); villa(x + 6, -7.5, n + 1); });
  spot.villa = [-28, 2.2];

  // ---------- het begin van de straat: wachthuisje/slagboom (alleen waar het nog stond, o.guard) ----------
  if (o.guard) { block(2.2, 2.6, 2.2, mat(0x8a8a82), -76, -4.6, mat(0x7a7a72)); add(box(0.3, 1.0, 0.3, mat(0x6a6a62), -74.6, 0.5, -2.3)); }
  sign("Majakowskiring", 1.7, 0.32, -78, 2.5, 3.66, Math.PI, "#efe8d4", "#1c1c1c", "bold 54px Arial", 0); add(cyl(0.05, 0.05, 2.6, mat(0x3a3a36), -78, 1.3, 3.64, 6));
  spot.gate0 = [-74, 2];

  // ---------- de Schlosspark: hek, gazon, het slot van buiten ----------
  { const P0 = 26; flat(mat(0x5a7a40), 40, 50, P0 + 20, 0, 0.018);
    // smeedijzeren hek met een poort in het midden
    const iron = mat(0x2a2a28); for (let z = -22; z <= 22; z += 0.6) if (Math.abs(z) > 2.2) add(box(0.04, 1.8, 0.04, iron, P0, 0.9, z)); add(box(0.06, 0.08, 44, iron, P0, 1.75, 0), box(0.06, 0.08, 44, iron, P0, 0.25, 0));
    [-2.4, 2.4].forEach(z => add(box(0.6, 2.4, 0.6, mat(0xd8d0bc), P0, 1.2, z), new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), mat(0xd8d0bc))) && g.children[g.children.length - 1].position.set(P0, 2.7, z));
    const gate = o.open ? null : add(box(0.05, 1.9, 4.4, new THREE.MeshLambertMaterial({ color: 0x2a2a28, transparent: true, opacity: 0.7 }), P0, 0.95, 0));
    solid(P0 - 0.2, P0 + 0.2, -22, o.open ? -2.2 : 22); if (o.open) solid(P0 - 0.2, P0 + 0.2, 2.2, 22);
    // het slot: twee verdiepingen, mansardedak, middenrisaliet
    const SX = P0 + 26, wall = v === 5 ? "#ddd6c2" : v === 1 ? "#e2dac4" : "#ebe4d0";
    const fs = facade(11, 2, { wall, frame: "#5a5448", g0: "#a8b4b8", g1: "#3c4644", gx: 0.26, gy: 0.22, band: "#cfc6ae", mull: true, lit: o.lit ?? 0.2 });
    const S0 = new THREE.Group(); S0.position.set(SX, 0, 0); g.add(S0); S0.rotation.y = -Math.PI / 2;
    S0.add(box(30, 8, 12, [fs, fs, K.roof, K.roof, fs, fs], 0, 4, 0)); S0.add(box(8, 9, 13, mat(0xe8e0cc), 0, 4.5, 0));
    const mr = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 1, 1, 4, 1), mat(0x4e4c48)); mr.rotation.y = Math.PI / 4; mr.scale.set(30 * 0.72, 4, 12 * 0.72); mr.position.y = 10; S0.add(mr);
    [-12, -6, 6, 12].forEach(x => S0.add(box(0.8, 1.1, 0.5, mat(0x6a6660), x, 10.2, 5.2)));
    K.solid(SX - 6.5, SX + 6.5, -15, 15, 9);
    // de oprit en, in sommige jaren, de zwarte auto's van gasten
    flat(mat(0xb8ae92), 24, 4, P0 + 13, 0, 0.022);
    if (o.cars && ctx.car) [["wartburg353", 8], ["wartburg353", 13]].forEach(([n, x]) => { const c = ctx.car(n); if (!c) return; c.position.set(P0 + x, 0.02, 1); c.rotation.y = Math.PI / 2; c.traverse(m => { if (m.material && m.material.color) { m.material = m.material.clone(); m.material.color.multiplyScalar(0.25); } }); g.add(c); });
    if (o.flagpole) { add(cyl(0.06, 0.06, 9, mat(0xcfcfc6), P0 + 6, 4.5, -5, 6)); const fl = K.tex(96, 64, c => { [["#1c1c1c", 0], ["#c4261c", 1], ["#e8b828", 2]].forEach(([col, i]) => { c.fillStyle = col; c.fillRect(0, i * 21.3, 96, 21.4); }); if (v < 5) { c.strokeStyle = "#e8b828"; c.lineWidth = 2; c.beginPath(); c.arc(48, 32, 12, 0, 7); c.stroke(); c.fillStyle = "#e8b828"; c.beginPath(); c.arc(48, 32, 7, 0, 7); c.fill(); c.fillStyle = "#1c1c1c"; c.fillRect(44, 27, 8, 2); c.fillRect(47, 27, 2, 10); } });   /* de DDR-vlag, met het wapen */ const f = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), lam({ map: fl, side: THREE.DoubleSide })); f.position.set(P0 + 6.9, 8.2, -5); g.add(f); K.ticks.push((dt, t) => { f.rotation.y = Math.sin(t * 1.7) * 0.25; }); }
    spot.castle = [P0 - 2, 1.8];
    spot.park = [P0 - 5, -3];
    if (o.open) spot.inside = [P0 + 8, -5];
  }
  // het riviertje (de Panke) achter de bomen, zuidkant
  { const w = new THREE.Mesh(new THREE.PlaneGeometry(60, 3), new THREE.MeshLambertMaterial({ color: 0x4f6a6c, transparent: true, opacity: 0.85 })); w.rotation.x = -Math.PI / 2; w.position.set(4, 0.03, -21); g.add(w); }

  // ---------- aankomst: de halte ----------
  spot.ubahn = [-80, 1.4];
  { const pole = mat(0x3a3a36); add(cyl(0.05, 0.05, 2.4, pole, -81.2, 1.2, 3.7, 6)); sign("H", 0.46, 0.46, -81.2, 2.55, 3.71, Math.PI, "#e6c53a", "#2c6a3a", "bold 380px Arial", 0.6); }

  K.walkers([[-70, 2.6], [-50, -2.6], [-30, 2.4], [-14, -2.4], [4, 2.6], [18, 0], [-40, 0]], v === 5 ? 7 : 5);
  if (o.guards) [[24.4, 3.2], [24.4, -3.2]].forEach(([x, z], i) => K.fig(i + 1, x, z, -Math.PI / 2, ["fig_vopo"]));
  return K.done({ v, key: JSON.stringify(o) });
}
