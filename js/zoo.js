// ===================== W5: WEST-BERLIJN, BREITSCHEIDPLATZ IN 3D =====================
// Ingekort en schematisch: noord (−z) Bahnhof Zoologischer Garten (waar je aankomt), midden de Breitscheidplatz met de
// ruïne van de Gedächtniskirche en de nieuwe kerk (1961), oost (+x) het Europa-Center met de ster, west (−x) het begin van
// de Kurfürstendamm met etalages, neon en het café op de hoek. Auto's zijn eenvoudige blokken: er rijden hier geen Trabants.
// v 2 = 1976–77 · 3 = 1983–89. Ligt in de wijk-scène op x = ZX. Feiten: BRONNEN.md → *Spoor C · W5*.
import { kit } from "./kit3d.js";
export const ZX = 2100;

export function buildZoo(ctx, o) {
  const { THREE, mat, lam, box, cyl } = ctx, v = o.v, K = kit(ctx, ZX, 911 + v), { add, solid, flat, facade, block, sign, spot } = K, R = K.R, g = K.g;

  // ---------- grond: breed asfalt, brede stoepen, het plein ----------
  flat(mat(0x3c3b39), 130, 9, -10, 4, 0.012);                                     // Kurfürstendamm / Tauentzien (x-as)
  flat(mat(0xb3ada0), 130, 4.4, -10, 10.7, 0.02); flat(mat(0xb3ada0), 50, 3, -40, -1.9, 0.02);
  flat(mat(0xa9a395), 40, 22, 4, -11, 0.018);                                      // Breitscheidplatz
  flat(mat(0x3c3b39), 70, 7, 0, -26, 0.012);                                       // Hardenbergplatz voor het station
  for (let x = -66; x <= 50; x += 4.5) flat(mat(0xe8e4d8), 1.8, 0.12, x, 4, 0.03); // middenstreep

  // ---------- het station Zoologischer Garten ----------
  { const st = mat(0x8a8274), gl = lam({ color: 0x6a7a80, emissive: 0xffe0a0, emissiveIntensity: 0 }); K.lit.push([gl, 0.5]);
    block(60, 9, 7, st, -4, -35.5, st); add(box(60, 3.5, 0.2, gl, -4, 5.6, -31.95, false));
    const hall = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 60, 14, 1, false, 0, Math.PI), mat(0x5a5f5e)); hall.rotation.z = Math.PI / 2; hall.position.set(-4, 9, -35.5); g.add(hall);
    sign("Bahnhof Zoologischer Garten", 14, 1.1, -4, 7.6, -31.8, 0, "#1c2a44", "#f2ead2", "bold 56px Arial", 0.8);
    spot.ubahn = [-8, -29.4]; spot.station = spot.ubahn; }

  // ---------- de Gedächtniskirche: de ruïne van de toren en de nieuwe kerk ----------
  { const stone = mat(0x6e6658), dark = mat(0x3b3630);
    const t = new THREE.Group(); t.position.set(0, 0, -12); g.add(t);
    t.add(box(7, 22, 7, stone, 0, 11, 0)); t.add(box(5.6, 6, 5.6, dark, 0, 25, 0));
    // de afgebroken spits: een stomp met een scheve rand
    const stump = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.6, 5, 6), dark); stump.position.set(0.4, 30, 0.2); stump.rotation.z = 0.12; t.add(stump);
    for (let i = 0; i < 5; i++) t.add(box(1.0, 2.6, 0.3, mat(0x2a2622), -2.4 + i * 1.2, 15, 3.55));   // gotische ramen, zwart
    solid(-3.6, 3.6, -15.6, -8.4, 22);
    // de nieuwe kerk (achthoek, blauw glas) en de klokkentoren
    const blue = lam({ color: 0x223a6a, emissive: 0x2a5ab0, emissiveIntensity: 0 }); K.lit.push([blue, 0.9]);
    const oct = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 9, 8), blue); oct.position.set(13, 4.5, -12); g.add(oct); solid(7, 19, -18, -6, 9);
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 20, 6), blue); bell.position.set(-12, 10, -12); g.add(bell); solid(-14.4, -9.6, -14.4, -9.6, 20);
    spot.church = [0, -6.6]; }

  // ---------- het Europa-Center met de ster ----------
  { const f = facade(10, 22, { wall: "#c8ccc8", frame: "#3a4044", g0: "#7f97a6", g1: "#243038", gx: 0.08, gy: 0.18, band: "#9aa0a2", lit: 0.55 });
    block(14, 62, 14, f, 30, -12, f); block(34, 9, 18, facade(14, 2, { wall: "#d6d2c8", frame: "#2a2e30", g0: "#c7d4da", g1: "#4a5a62", gx: 0.04, gy: 0.12, lit: 0.8 }), 30, -12);
    const star = new THREE.Group(); star.position.set(30, 66, -12); g.add(star);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3, 0.22, 6, 28), lam({ color: 0xd8dde0, emissive: 0xbfe6ff, emissiveIntensity: 0 })); K.lit.push([ring.material, 1.2]); star.add(ring);
    for (let i = 0; i < 3; i++) { const a = box(0.35, 3, 0.2, ring.material, 0, 0, 0, false); a.position.set(Math.sin(i * 2.094) * 1.5, Math.cos(i * 2.094) * 1.5, 0); a.rotation.z = -i * 2.094; star.add(a); }
    K.ticks.push(dt => { star.rotation.y += dt * 0.35; });
    spot.center = [30, -1.8]; }

  // ---------- Kurfürstendamm: etalages, neon, het café op de hoek ----------
  const NEON = v === 2 ? ["KINO", "MODE", "JEANS", "SCHUHE", "PELZE", "RADIO · TV", "BIER", "HOTEL"] : ["VIDEO", "JEANS", "DISCO", "MODE", "COMPUTER", "SCHUHE", "KINO", "HOTEL"];
  const NC = ["#ff3a6a", "#46d7ff", "#ffd24a", "#8cff6a", "#ff7a2a", "#e0a0ff"];
  [-62, -50, -38, -26].forEach((x, i) => {
    const f = facade(5, 6, { wall: ["#d8d0be", "#c9c0aa", "#e0d8c6", "#bfb5a0"][i % 4], frame: "#3a3630", g0: "#9aa8b0", g1: "#36403f", gx: 0.2, gy: 0.24, lit: 0.6 });
    block(11, 19, 9, f, x, 17.4, f);
    // etalage over de hele breedte, licht
    const w = lam({ color: 0xf0e8d0, emissive: 0xfff2d0, emissiveIntensity: 0 }); K.lit.push([w, 0.9]); add(box(10, 2.6, 0.1, w, x, 1.5, 12.85, false));
    sign(NEON[i * 2 % NEON.length], 5, 1, x - 2.5, 4.4, 12.8, Math.PI, null, NC[i % NC.length], "bold 80px Arial", 1.4);
    sign(NEON[(i * 2 + 1) % NEON.length], 4, 0.8, x + 3, 6.2, 12.8, Math.PI, null, NC[(i + 3) % NC.length], "bold 80px Arial", 1.4);
  });
  { const f = facade(6, 5, { wall: "#ece4d0", frame: "#5a2a22", g0: "#d8c8a8", g1: "#5a4a3a", gx: 0.18, gy: 0.22, lit: 0.7 }); block(12, 15, 9, f, -14, 17.4, f);
    // markies en tafeltjes op de stoep
    add(box(11, 0.12, 2.6, mat(0xb8261c), -14, 3.1, 11.6)); sign("CAFÉ", 4, 0.9, -14, 4.3, 12.8, Math.PI, null, "#ff3a4a", "bold 80px Arial", 1.3);
    for (let i = 0; i < 4; i++) { add(cyl(0.45, 0.45, 0.05, mat(0xe8e4dc), -18.5 + i * 3, 0.75, 10.9, 10), cyl(0.05, 0.05, 0.75, mat(0x3a3a36), -18.5 + i * 3, 0.37, 10.9, 5)); }
    spot.cafe = [-14, 9.2]; }
  // de kiosk en een telefooncel op het plein
  { const k = mat(0x2f5a3a); block(2.6, 2.6, 2.2, k, -22, -4.6, k); sign("ZEITUNGEN", 2.6, 0.45, -22, 2.95, -3.48, 0, "#f2ead2", "#1c1c1c", "bold 60px Arial", 0.4); spot.kiosk = [-22, -2.4];
    const y = mat(0xe6c53a); add(box(1.1, 2.3, 1.1, y, -30, 1.15, -4.8)); sign("TELEFON", 1.1, 0.3, -30, 2.45, -4.23, 0, "#e6c53a", "#1c1c1c", "bold 60px Arial", 0.6); solid(-30.6, -29.4, -5.4, -4.2, 2.3); spot.phone = [-30, -2.8]; }
  // een fruitkraam: bananen, zo veel als je wilt
  { add(box(3, 0.9, 1.4, mat(0x7a5a3a), 6, 0.45, 9.2)); const y = mat(0xe8c43a); for (let i = 0; i < 9; i++) add(box(0.5, 0.18, 0.22, y, 4.9 + (i % 3) * 1.1, 0.98, 8.8 + Math.floor(i / 3) * 0.4));
    add(box(3.2, 0.08, 1.8, mat(v === 2 ? 0x3a7a4a : 0xb83a3a), 6, 2.3, 9.2)); solid(4.5, 7.5, 8.5, 9.9, 1); spot.fruit = [6, 7.4]; }
  for (let x = -60; x <= 40; x += 10) { K.lamp(x, 12.3, 5.2); K.lamp(x + 5, -4.2, 5.2); }
  // litfaßzuil
  { add(cyl(0.7, 0.7, 2.8, mat(0xd8c8a8), -6, 1.4, 11, 12)); solid(-6.7, -5.3, 10.3, 11.7, 2.8); }

  // ---------- verkeer: eenvoudige blokken, kleuren van het Westen ----------
  { const CC = [0xc8c4bc, 0xb8261c, 0x2a4a8a, 0xe8e4d8, 0x3a3a36, 0x7a8a3a, 0xd8a83a, 0x5a6a7a]; const cars = [];
    for (let i = 0; i < 12; i++) { const c = new THREE.Group(); const col = mat(CC[i % CC.length]); c.add(box(4.2, 0.8, 1.7, col, 0, 0.6, 0, false), box(2.2, 0.6, 1.5, lam({ color: 0x2a3036 }), -0.2, 1.25, 0, false));
      const lane = i % 2 ? 2.2 : 5.8; c.position.set(-64 + (i * 9.7) % 112, 0, lane); c.userData.dir = i % 2 ? 1 : -1; c.userData.sp = 7 + (i % 4); g.add(c); cars.push(c); }
    K.ticks.push(dt => cars.forEach(c => { c.position.x += c.userData.dir * c.userData.sp * dt; if (c.position.x > 50) c.position.x = -66; if (c.position.x < -66) c.position.x = 50; c.rotation.y = c.userData.dir > 0 ? 0 : Math.PI; })); }

  // ---------- mensen ----------
  K.walkers([[-60, 10.6], [-40, 10.6], [-20, 10.2], [0, 10.6], [20, 10.6], [40, 10.6], [-8, -6], [10, -3], [-20, -24], [4, -24], [24, -2]], v === 2 ? 14 : 18);
  if (v === 3) K.fig(2, 2, -3.2, 1.2, ["fig_punk"]);
  return K.done({ v, key: JSON.stringify(o) });
}
