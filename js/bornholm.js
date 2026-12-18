// ===================== X4d: BORNHOLMER STRASSE IN 3D =====================
// De straat van Schönhauser Allee (west in de scène, −x) naar de Bösebrücke (+x). De brug gaat over de spoorsleuf
// (x 28–52), met het S-Bahnstation waar de treinen uit het Westen doorrijden. Op de oostkant van de brug: de
// grensovergang (barakken, slagboom, lichtmasten, toren). Je komt niet verder dan de slagboom; in 1992 wel.
// v 1 = 1961–62 · 2 = 1976–77 · 3 = 1983–89 · 5 = 1992. Ligt in de wijk-scène op x = BX. Feiten: BRONNEN.md → X4d.
import { kit } from "./kit3d.js";
export const BX = 1200;

export function buildBornholm(ctx, o) {
  const { THREE, mat, lam, box, cyl, facadeOld } = ctx, v = o.v, K = kit(ctx, BX, 517 + v), { add, solid, flat, block, sign, spot } = K, R = K.R, g = K.g;
  const open = v === 5;

  // ---------- grond en straat ----------
  { const t = K.tex(128, 128, c => { c.fillStyle = "#6b675d"; c.fillRect(0, 0, 128, 128); for (let y = 0; y < 128; y += 10) for (let x = (y / 10) % 2 * 6; x < 128; x += 12) { const k = 88 + R() * 30; c.fillStyle = `rgb(${k},${k - 4},${k - 12})`; c.fillRect(x, y, 10.5, 8.5); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 10); flat(lam({ map: t }), 120, 40, -30, 0, 0); }
  flat(mat(0x4a4844), 120, 8, -30, 0, 0.012); [-4.2, 4.2].forEach(z => flat(mat(0xb9b4a6), 120, 0.25, -30, z, 0.03));
  // tramsporen in de straat
  [-1.2, 1.2].forEach(z => [-0.35, 0.35].forEach(dz => flat(mat(0x2c2a27), 120, 0.06, -30, z + dz, 0.03)));
  // Altbau aan beide kanten, west van de grens
  const old = (x, z, n, ry) => { const t = facadeOld([0x8c8577, 0x7d776c, 0x9a9182, 0x6f6a62][n % 4], 5, 6, 700 + n * 31 + v, n % 3 ? null : "GATE"); K.own.push(t); const m = lam({ map: t }), s = mat(0x6e685c); block(11, 7.2, 8, ry ? s : m, x, z, ry ? m : s); };
  [-74, -62, -50, -38, -26].forEach((x, i) => { old(x, 10.5, i, 0); old(x, -10.5, i + 2, 0); });
  { // straatnaambord
    add(cyl(0.05, 0.05, 2.6, mat(0x3a3a36), -20, 1.3, 4.6, 6)); sign("Bornholmer Straße", 1.6, 0.32, -20, 2.5, 4.62, 0, "#efe8d4", "#1c1c1c", "bold 54px Arial", 0); }
  for (let x = -70; x <= -16; x += 9) [-5, 5].forEach(z => K.lamp(x, z, 4.4));
  K.tree(-44, 5.6); K.tree(-32, -5.6); K.tree(-56, -5.6);

  // ---------- de spoorsleuf, het station, de treinen ----------
  const wall = mat(0x6d665a), deck = mat(0x56534c);
  add(box(24, 7, 70, mat(0x3a3832), 40, -3.6, 0, false));                                            // bodem
  [[28, 0], [52, 0]].forEach(([x]) => add(box(0.8, 7, 70, wall, x, -3.5, 0)));
  // rails
  [-3, 3].forEach(dx => [-0.7, 0.7].forEach(dz => add(box(0.08, 0.1, 70, mat(0x2a2826), 40 + dx + dz, -6.9, 0, false))));
  // perron (eilandperron) met een donker stationsdak: hier stopt niemand
  add(box(4, 0.9, 30, mat(0x7a756a), 40, -6.6, 0, false)); add(box(4.4, 0.2, 14, mat(0x3a3a36), 40, -3.4, -4), cyl(0.1, 0.1, 3, mat(0x3a3a36), 40, -4.9, -9, 6), cyl(0.1, 0.1, 3, mat(0x3a3a36), 40, -4.9, 1, 6));
  if (v < 5) [[38.3, -12], [41.7, 8]].forEach(([x, z]) => K.fig(9, x, z, Math.PI / 2, ["fig_stasi"]));   // grenssoldaten op het perron
  else spot.station = [26, 7];
  { const st = K.tex(256, 32, c => { c.fillStyle = "#d9b25e"; c.fillRect(0, 0, 256, 18); c.fillStyle = "#8e2f22"; c.fillRect(0, 18, 256, 14); c.fillStyle = "#22292c"; for (let x = 5; x < 256; x += 18) c.fillRect(x, 4, 12, 11); }); const sm = lam({ map: st }), se = mat(0x8e2f22), r = K.roof;
    [[37, 1], [43, -1]].forEach(([x, dir], k) => { const tr = new THREE.Group(); for (let i = 0; i < 4; i++) tr.add(box(1.3, 1.5, 7.2, [sm, sm, r, r, se, se], 0, -5.7, i * 7.4)); tr.position.set(x, 0, -dir * 80); g.add(tr); let wait = k * 25;
      K.ticks.push(dt => { if (wait > 0) { wait -= dt; return; } tr.position.z += dir * dt * (open ? 9 : 13); if (open && Math.abs(tr.position.z + 11) < 0.2 && !tr.userData.st) { tr.userData.st = 1; wait = 6; } if (Math.abs(tr.position.z) > 90) { tr.position.z = -dir * 90; tr.userData.st = 0; wait = 14 + R() * 10; } }); }); }

  // ---------- de brug ----------
  add(box(26, 0.7, 10, deck, 40, -0.35, 0, false)); flat(mat(0x4a4844), 26, 7, 40, 0, 0.02);
  const steel = mat(0x5f6a62); [-5, 5].forEach(z => { for (let i = 0; i <= 12; i++) { const x = 28 + i * 2, h = 3.4 * Math.sin(Math.PI * i / 12) + 0.4; add(box(0.2, h, 0.2, steel, x, h / 2, z)); if (i) add(box(2.1, 0.18, 0.2, steel, x - 1, h + 0.05, z)); } add(box(24, 0.18, 0.2, steel, 40, 1.0, z)); });
  solid(27.5, 52.5, 5.2, 5.6, 2); solid(27.5, 52.5, -5.6, -5.2, 2);

  // ---------- de grens ----------
  if (!open) {
    // Hinterlandmauer langs de sleuf aan deze kant, met een poort voor de straat
    const hm = mat(v === 1 ? 0x8a8478 : 0xd2cec4); [[-30, -4.4], [4.4, 30]].forEach(([z0, z1]) => add(box(0.3, v === 1 ? 2.2 : 3, z1 - z0, hm, 25, v === 1 ? 1.1 : 1.5, (z0 + z1) / 2)));
    // barakken van de controle, slagboom, lichtmasten
    block(8, 3, 4, mat(0x8a8a82), 18, 9, mat(0x7a7a72)); block(8, 3, 4, mat(0x8a8a82), 18, -9, mat(0x7a7a72)); add(box(10, 0.3, 14, mat(0x6a6a62), 19, 4.2, 0));
    [-2.6, 2.6].forEach(dz => add(cyl(0.08, 0.08, 4, mat(0x6a6a62), 15, 2, dz * 2.6, 6)));
    const boom = new THREE.Group(); boom.position.set(15, 1.0, -3.8); g.add(boom); const stripes = K.tex(128, 16, c => { for (let x = 0; x < 128; x += 16) { c.fillStyle = (x / 16) % 2 ? "#e8e0cc" : "#b8261c"; c.fillRect(x, 0, 16, 16); } }); boom.add(box(7.6, 0.16, 0.16, lam({ map: stripes }), 0, 0, 3.8)); add(box(0.4, 1.0, 0.4, mat(0x6a6a62), 15, 0.5, -4.1));
    solid(14.6, 15.4, -4.4, 4.4, 1.2);
    [[10, 6], [10, -6], [24, 6], [24, -6]].forEach(([x, z]) => { add(cyl(0.12, 0.18, 9, mat(0x6a6a62), x, 4.5, z, 6)); const lm = lam({ color: 0xffffff, emissive: 0xfff4d0, emissiveIntensity: 0 }); K.lit.push([lm, 1.2]); add(box(0.8, 0.3, 0.4, lm, x, 9, z)); });
    if (v >= 2) { const t = new THREE.Group(); t.position.set(22, 0, 14); g.add(t); t.add(cyl(0.9, 0.9, 9, mat(0xd2cec4), 0, 4.5, 0, 10)); t.add(box(2.6, 1.6, 2.6, mat(0xc8c4b8), 0, 9.8, 0)); const w = lam({ color: 0x33403f, emissive: 0xfff0c0, emissiveIntensity: 0 }); K.lit.push([w, 0.6]); t.add(box(2.64, 0.6, 2.64, w, 0, 10, 0)); }
    else { const t = new THREE.Group(); t.position.set(22, 0, 14); g.add(t); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => t.add(box(0.15, 6, 0.15, mat(0x5a4a3a), a, 3, b))); t.add(box(2.4, 1.4, 2.4, mat(0x6a5a44), 0, 6.6, 0)); }
    // het hek van het voorfeld: tot hier en niet verder
    add(box(0.06, 1.8, 7.8, new THREE.MeshLambertMaterial({ color: 0x5a5a56, transparent: true, opacity: 0.55 }), 8, 0.9, 0));
    spot.gate = [6.2, 0]; spot.tower = [4, 3.6];
    K.fig(2, 12.5, 1.5, -Math.PI / 2, ["fig_stasi"]); K.fig(5, 13, -2.2, -Math.PI / 2, ["fig_stasi"]);
  } else {
    // 1992: de strook is leeg: zand, onkruid, gaten waar de masten stonden
    flat(mat(0x9a9076), 20, 30, 16, 0, 0.025); for (let i = 0; i < 4; i++) flat(mat(0x3a3a34), 0.6, 0.6, 10 + (i % 2) * 14, i < 2 ? 6 : -6, 0.03);
    sign("Bösebrücke", 2.4, 0.4, 27.6, 2.2, 5.1, 0, "#efe8d4", "#1c1c1c", "bold 60px Arial", 0); spot.bridge = [36, 2.4]; spot.strip = [14, 3];
  }
  spot.ubahn = [-72, 2.6]; if (!open) spot.below = [2, -3.4];   // uitzicht op de sleuf
  spot.corner = [-30, -3.2];

  K.walkers(open ? [[-60, 3], [-30, 3.2], [0, 2.8], [30, 2.6], [46, -2.6], [10, -3]] : [[-66, 3.2], [-44, 3], [-24, 3.4], [-36, -3.2], [-58, -3]], open ? 10 : 5);
  return K.done({ v, key: JSON.stringify(o),
    stand(i, figName) { const L = [[-40, 3.4], [-28, -3.4], [-54, -3.4]]; const [x, z] = L[i % L.length], p = K.fig(i, x, z, Math.atan2(-x, -z), [figName]); p.traverse(m => { m.userData.noCol = true; }); return { p, x, z }; },
    unstand(L) { L.forEach(s => { g.remove(s.p); const i = K.figs.indexOf(s.p); if (i >= 0) K.figs.splice(i, 1); }); } });
}
