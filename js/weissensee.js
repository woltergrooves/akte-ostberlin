// ===================== X4e: WEISSENSEE IN 3D =====================
// Ingekort: noord (−z) de Berliner Allee met de tram en een rij huizen; zuid (+z) het park dat naar de Weiße See afloopt,
// met het strandbad. Oost (+x), aan het eind van de wandeling: de muur en de poort van de joodse begraafplaats
// (in werkelijkheid een eind verder naar het zuiden; hier ingekort). v 1 / 2 / 3 / 5 zoals de andere plekken.
// Ligt in de wijk-scène op x = WX. Feiten: BRONNEN.md → X4e.
import { kit } from "./kit3d.js";
export const WX = 1800;

export function buildWeissensee(ctx, o) {
  const { THREE, mat, lam, box, cyl, facadeOld } = ctx, v = o.v, K = kit(ctx, WX, 919 + v), { add, solid, flat, block, sign, spot } = K, R = K.R, g = K.g;

  // ---------- grond: gras, de Allee, de stoep ----------
  { const t = K.tex(128, 128, c => { c.fillStyle = "#5c6c44"; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 900; i++) { c.fillStyle = R() < 0.5 ? "rgba(40,60,30,.25)" : "rgba(160,170,110,.18)"; c.fillRect(R() * 128, R() * 128, 2, 2); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 16); flat(lam({ map: t }), 160, 80, 0, 10, 0); }
  flat(mat(0x4a4844), 160, 9, 0, -9, 0.012); [-4.4, -13.6].forEach(z => flat(mat(0xb9b4a6), 160, 0.25, 0, z, 0.03));
  flat(mat(0x9c978a), 160, 2.6, 0, -3, 0.02);                                                     // stoep aan de parkkant
  [-10.2, -7.8].forEach(z => [-0.35, 0.35].forEach(dz => flat(mat(0x2c2a27), 160, 0.06, 0, z + dz, 0.03)));   // tramsporen
  for (let x = -70; x <= 70; x += 12) { K.lamp(x, -4.6, 4.6); }
  // de huizen aan de overkant
  const old = (x, n) => { const t = facadeOld([0x8c8577, 0x9a9182, 0x7d776c, 0xa39a88][n % 4], 5, 5, 900 + n * 17 + v, n % 3 ? null : "GATE"); K.own.push(t); const m = lam({ map: t }), s = mat(0x6e685c); block(13, 15, 8, m, x, -19.5, s); };
  [-66, -52, -38, -24, -10, 4, 18, 32, 46].forEach((x, i) => old(x, i));
  sign("Berliner Allee", 1.7, 0.32, -56, 2.5, -4.66, 0, "#efe8d4", "#1c1c1c", "bold 54px Arial", 0); add(cyl(0.05, 0.05, 2.6, mat(0x3a3a36), -56, 1.3, -4.64, 6));

  // ---------- de tram rijdt voorbij ----------
  { const tm = K.tex(128, 32, c => { c.fillStyle = v >= 3 ? "#e8d8a0" : "#e6d496"; c.fillRect(0, 0, 128, 32); c.fillStyle = v >= 3 ? "#d26a1e" : "#c08a2a"; c.fillRect(0, 20, 128, 12); c.fillStyle = "#2b3238"; for (let x = 4; x < 122; x += 15) c.fillRect(x, 5, 11, 11); });
    [[-9.0, 1], [-11.4, -1]].forEach(([z, dir], k) => { const tr = new THREE.Group(); const m = lam({ map: tm }); [0, 4.3].forEach(dx => tr.add(box(4, 1.6, 1.1, [mat(0xe8d8a0), mat(0xe8d8a0), mat(0x8a8680), mat(0x8a8680), m, m], dx, 1.1, 0))); tr.position.set(-dir * 90, 0, z); g.add(tr); let wait = k * 30;
      K.ticks.push(dt => { if (wait > 0) { wait -= dt; return; } tr.position.x += dir * dt * 7; if (Math.abs(tr.position.x + 50) < 0.15 && !tr.userData.st) { tr.userData.st = 1; wait = 7; } if (Math.abs(tr.position.x) > 95) { tr.position.x = -dir * 95; tr.userData.st = 0; wait = 20 + R() * 15; } }); }); }

  // ---------- het park en de See ----------
  { const L = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshLambertMaterial({ color: winterLake(o) ? 0xc9d2d6 : 0x4d6e78, transparent: true, opacity: 0.92 })); L.rotation.x = -Math.PI / 2; L.scale.set(34, 22, 1); L.position.set(4, 0.025, 34); g.add(L);
    K.boxes.push({ x0: WX + 4 - 30, x1: WX + 4 + 30, z0: 18, z1: 56, y0: 0, y1: 2 });
    flat(mat(0xb2a684), 64, 2.2, 4, 10.5, 0.024);                                                  // het pad langs de oever
    for (let x = -36; x <= 40; x += 9) K.tree(x + R() * 3, 6 + R() * 2, false);
    // banken
    [[-14, 12], [2, 12], [18, 12]].forEach(([x, z]) => { add(box(1.8, 0.08, 0.5, mat(0x6a4a2c), x, 0.45, z), box(1.8, 0.5, 0.06, mat(0x6a4a2c), x, 0.7, z + 0.25)); [-0.7, 0.7].forEach(dx => add(box(0.06, 0.45, 0.4, mat(0x3a3a36), x + dx, 0.22, z))); });
    spot.lake = [2, 10.6];
    // het strandbad: houten paviljoen, steiger, zandstrand
    flat(mat(0xd8c89a), 16, 6, 30, 16, 0.026); block(10, 3.2, 4, mat(0xa88a5a), 30, 11, mat(0x8a6e44)); add(box(10.6, 0.25, 4.6, mat(0x5e3a24), 30, 3.3, 11));
    sign(v === 5 ? "STRANDBAD" : "STRANDBAD WEISSENSEE", 6, 0.6, 30, 2.6, 13.02, Math.PI, "#efe8d4", "#2a4a6a", "bold 54px Arial", 0.3);
    add(box(2, 0.2, 9, mat(0x7a5a3a), 36, 0.25, 22)); [18, 22, 26].forEach(z => [-0.9, 0.9].forEach(dx => add(cyl(0.08, 0.08, 1, mat(0x5a3a24), 36 + dx, 0, z, 5))));
    spot.bath = [30, 14.6];
    // de fontein in het meer (o.fountain)
    if (o.fountain) { const jm = new THREE.MeshLambertMaterial({ color: 0xe8f2f4, transparent: true, opacity: 0.6, depthWrite: false }), jet = []; for (let k = 0; k < 14; k++) { const j = new THREE.Mesh(new THREE.SphereGeometry(0.35, 6, 5), jm); g.add(j); jet.push(j); }
      K.ticks.push((dt, t) => jet.forEach((j, k) => { const u = (t * 0.45 + k / 14) % 1, a = k * 0.45; j.position.set(4 + Math.cos(a) * u * 2, 0.4 + u * 9 - u * u * 9, 36 + Math.sin(a) * u * 2); })); }
  }
  // kiosk aan de parkingang (iets warms, iets om te drinken)
  { block(3, 2.6, 2.6, mat(0xc8bfa4), -22, 3.6, mat(0xb4aa90)); add(box(3.4, 0.18, 3.2, mat(0x4a5a3a), -22, 2.7, 3.6)); sign(v === 5 ? "IMBISS" : "ERFRISCHUNGEN", 2.6, 0.4, -22, 2.3, 2.28, Math.PI, "#efe8d4", "#7a1e18", "bold 54px Arial", 0.6); spot.kiosk = [-22, 1.0]; }

  // ---------- de begraafplaats: muur en poort, aan het eind van de wandeling ----------
  { const C0 = 54, brick = mat(0x8a5a44), yel = mat(0xc9b48a);
    add(box(0.6, 2.6, 30, brick, C0, 1.3, 14)); solid(C0 - 0.3, C0 + 0.3, -1, 29, 2.6);
    [[C0, 4.4], [C0, -0.6]].forEach(([x, z]) => add(box(1.2, 4.2, 1.2, yel, x, 2.1, z)));
    const gate = add(box(0.1, 3.2, 3.8, mat(0x2a2a28), C0, 1.6, 1.9)); add(box(1.3, 0.6, 6.2, yel, C0, 4.5, 1.9));
    sign("Jüdischer Friedhof", 3.2, 0.45, C0 - 0.66, 3.3, 1.9, -Math.PI / 2, "#e8e0cc", "#2a2a28", "bold 54px Arial", 0.2);
    // hoge bomen achter de muur: de begraafplaats is een bos geworden
    for (let i = 0; i < 9; i++) { const x = C0 + 4 + R() * 14, z = -2 + R() * 30; add(cyl(0.18, 0.28, 7, mat(0x3e3226), x, 3.5, z, 6)); const c = new THREE.Mesh(new THREE.IcosahedronGeometry(2.4 + R(), 0), mat(0x3a5228)); c.position.set(x, 7.6, z); g.add(c); K.leaves = (K.leaves || []).concat(c); }
    spot.cemetery = [C0 - 2, 1.9]; }

  // ---------- aankomst: de halte ----------
  spot.ubahn = [-50, -3.2];
  { const pole = mat(0x3a3a36); add(cyl(0.05, 0.05, 2.4, pole, -51.2, 1.2, -4.3, 6)); sign("H", 0.46, 0.46, -51.2, 2.55, -4.29, 0, "#e6c53a", "#2c6a3a", "bold 380px Arial", 0.6); }

  K.walkers([[-46, -3], [-20, -3], [6, -3], [30, -3], [-8, 10.4], [14, 10.6], [26, 14], [-30, 9]], v === 5 ? 10 : 8);
  return K.done({ v, key: JSON.stringify(o) });
}
const winterLake = o => !!o.ice;
