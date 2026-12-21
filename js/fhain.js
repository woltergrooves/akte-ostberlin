// ===================== X4c: FRIEDRICHSHAIN, DE ALLEE IN 3D =====================
// Een stuk van de Stalinallee / Karl-Marx-Allee, ingekort: west Strausberger Platz (twee torenhuizen), oost Frankfurter Tor
// (twee koepeltorens). De Allee loopt langs x; jij staat op de zuidelijke stoep (+z), de rijbaan ligt op −z.
// v 1 = 1961–62 (o.stalin: het beeld staat er nog) · 2 = 1976–77 · 3 = 1983–89 (tegels vallen, netten) · 5 = 1992.
// Ligt in de wijk-scène op x = FX. Feiten: BRONNEN.md → X4c.
import { kit } from "./kit3d.js";
export const FX = 900;

export function buildFhain(ctx, o) {
  const { THREE, mat, lam, box, cyl } = ctx, v = o.v, K = kit(ctx, FX, 311 + v), { add, solid, flat, facade, block, sign, spot } = K, R = K.R;
  const cream = v >= 3 ? "#d8cdb0" : "#e6dcc2", dmg = v === 3 ? 2 : v === 5 ? 3 : 0;
  const zb = cols => facade(cols, 8, { wall: cream, frame: "#6a6050", g0: "#a2aeb0", g1: "#4a5452", gx: 0.2, gy: 0.22, band: "#cfc2a2", mull: true, arch: true, tile: 1 + dmg, lit: 0.3 });

  // ---------- grond: stoep, gazon, rijbaan ----------
  { const t = K.tex(128, 128, c => { c.fillStyle = "#9c978a"; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const k = 146 + R() * 20; c.fillStyle = `rgb(${k},${k - 3},${k - 12})`; c.fillRect(i * 32 + 1, j * 32 + 1, 30, 30); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60, 12); flat(lam({ map: t }), 200, 40, 0, 6, 0); }
  flat(mat(0x45433f), 200, 22, 0, -12, 0.012);                                                     // rijbaan
  flat(mat(0xb9b4a6), 200, 0.3, 0, -0.9, 0.03); flat(mat(0xb9b4a6), 200, 0.3, 0, -23.1, 0.03);
  for (let x = -96; x < 96; x += 6) flat(mat(0xd8d4c4), 2.4, 0.16, x, -12, 0.03);                   // middenstreep
  [-6, 6].forEach(z0 => flat(lam({ color: v === 5 ? 0x6a7a4a : 0x5a7240 }), 180, 3.6, 0, z0 > 0 ? 7.6 : 3.2, 0.02));  // gazonstroken
  for (let x = -34; x <= 34; x += 8) { K.tree(x, 3.2, false); K.lamp(x + 4, 0.2, 5.4); }

  // ---------- zuid: het lange blok met arcades ----------
  block(70, 17, 8, zb(28), 0, 18, zb(4)); add(box(70.6, 0.6, 8.6, mat(0xcfc2a2), 0, 17.2, 18));     // kroonlijst
  // noord, aan de overkant
  block(70, 17, 8, zb(28), 0, -29, zb(4)); add(box(70.6, 0.6, 8.6, mat(0xcfc2a2), 0, 17.2, -29));

  // ---------- west: Strausberger Platz, twee torenhuizen ----------
  const tw = () => facade(6, 13, { wall: cream, frame: "#6a6050", gx: 0.22, gy: 0.22, band: "#cfc2a2", mull: true, arch: true, tile: 1 + dmg, lit: 0.25 });
  [[-44, 15], [-44, -27]].forEach(([x, z]) => { block(14, 32, 12, tw(), x, z, tw()); add(box(9, 5, 8, mat(0xd2c7aa), x, 34.5, z), cyl(0.5, 0.7, 4, mat(0x9a8a6a), x, 39, z, 8)); });
  if (v >= 2) { const F = new THREE.Group(); F.position.set(-44, 0, -6); g().add(F);                 // de fontein (1967), keramiek in de kom
    const em = K.tex(256, 32, c => { const P = ["#2f6a8a", "#e0c070", "#c8503a", "#efe6cc"]; for (let x = 0; x < 256; x += 10) { c.fillStyle = P[Math.floor(R() * 4)]; c.fillRect(x, 0, 9, 32); } });
    F.add(new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.5, 0.5, 32, 1, true), lam({ map: em }))); F.children[0].position.y = 0.25; const wa = new THREE.Mesh(new THREE.CircleGeometry(5.4, 32), new THREE.MeshLambertMaterial({ color: 0x6f95a0, transparent: true, opacity: 0.85 })); wa.rotation.x = -Math.PI / 2; wa.position.y = 0.4; F.add(wa);
    F.add(cyl(1.2, 1.8, 2.6, mat(0x8a7a62), 0, 1.3, 0, 12)); const jm = new THREE.MeshLambertMaterial({ color: 0xdfeef0, transparent: true, opacity: 0.55, depthWrite: false }), jet = []; for (let k = 0; k < 10; k++) { const j = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 5), jm); F.add(j); jet.push(j); }
    K.ticks.push((dt, t) => jet.forEach((j, k) => { const u = (t * 0.5 + k / 10) % 1, a = k * 0.63; j.position.set(Math.cos(a) * u * 3, 2.6 + u * 2 - u * u * 4.4, Math.sin(a) * u * 3); }));
    solid(-49.5, -38.5, -11.5, -0.5, 0.7); spot.fountain = [-37.6, -1.6]; }

  // ---------- oost: Frankfurter Tor, twee koepeltorens ----------
  [[44, 15], [44, -27]].forEach(([x, z]) => { block(12, 26, 11, tw(), x, z, tw()); add(cyl(3.2, 3.6, 6, mat(0xd8cfb4), x, 29, z, 16)); const d = new THREE.Mesh(new THREE.SphereGeometry(3.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(v >= 3 ? 0x5e7a6a : 0x6f8a78)); d.position.set(x, 32, z); d.scale.y = 1.4; g().add(d); add(cyl(0.12, 0.2, 3.5, mat(0x8a7a5a), x, 37.6, z, 6)); });

  // ---------- de stad erachter ----------
  { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(0x7a766c), 40), m4 = new THREE.Matrix4(); for (let i = 0; i < 40; i++) { const x = -90 + i * 4.6, z = i % 2 ? 36 + R() * 10 : -46 - R() * 10, h = 8 + R() * 8; m4.makeScale(4 + R() * 3, h, 6); m4.setPosition(x, h / 2, z); im.setMatrixAt(i, m4); } g().add(im); }
  if (v >= 2) { const c = mat(0xcfcdc6); const tv = new THREE.Group(); tv.add(cyl(1, 2.6, 62, c, 0, 31, 0, 14)); const b = new THREE.Mesh(new THREE.SphereGeometry(4.6, 16, 12), mat(0xaeb4b8)); b.position.y = 62; tv.add(b); tv.add(cyl(0.3, 0.5, 18, c, 0, 75, 0, 8)); tv.position.set(-170, 0, -40); g().add(tv); }   // de televisietoren in het westen, aan het eind van de Allee

  // ---------- plekken ----------
  spot.ubahn = K.ubahn(-32, 6.4, Math.PI);                                                            // U-Bahn-ingang op de zuidstoep
  // boekhandel in de arcade
  sign("BUCHHANDLUNG", 6, 0.8, -14, 3.6, 13.9, Math.PI, "#efe8d2", "#7a1e18", "bold 60px Arial", 0.7); spot.books = [-14, 12.6];
  // melkbar / café in de arcade
  sign("CAFÉ", 4, 0.7, 16, 3.6, 13.9, Math.PI, null, "#b8261c", "bold 70px Arial", 0.8); spot.cafe = [16, 12.6];
  // het beeld (tot november 1961), daarna een lege plek met vers grind
  if (v === 1) { if (o.stalin) { const s = new THREE.Group(); s.position.set(-6, 0, 9.5); g().add(s); s.add(box(2.2, 2.2, 2.2, mat(0x8a8478), 0, 1.1, 0)); const b = mat(0x3c3a34); s.add(box(0.9, 2.2, 0.55, b, 0, 3.3, 0), box(0.7, 0.3, 0.5, b, 0, 4.6, 0)); s.add(new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), b)); s.children[s.children.length - 1].position.y = 5; solid(-7.2, -4.8, 8.3, 10.7, 5); }
    else { const p = flat(mat(0xa9a08a), 3.6, 3.6, -6, 9.5, 0.035); p.receiveShadow = true; } spot.statue = [-6, 7.6]; spot.west = [-36, 2]; }
  // tegels en netten (vanaf de jaren tachtig)
  if (o.tiles) { const net = mat(0x7a5a3a); add(box(16, 0.06, 2.2, net, 30, 4.2, 12.8)); [[22, 12.8], [38, 12.8], [22, 11.8], [38, 11.8]].forEach(([x, z]) => add(cyl(0.05, 0.05, 4.2, mat(0x6a6a62), x, 2.1, z, 5))); spot.tiles = [30, 10.6];
    for (let i = 0; i < 9; i++) add(box(0.2, 0.02, 0.12, mat(0xe6dcc2), 26 + R() * 8, 0.04, 11.2 + R() * 1.2, false)); }
  // tribune voor de parade (alleen in oktober van een jubileumjaar; o.parade)
  if (o.parade) { const red = lam({ color: 0xa8261c }); add(box(18, 1.4, 3, mat(0x8a8478), 4, 0.7, -24.6), box(18, 2.4, 0.1, red, 4, 2.6, -26)); sign(o.parade, 14, 1.2, 4, 4.4, -26.1, 0, "#a8261c", "#f2ead2", "bold 60px Arial", 0.3); solid(-5, 13, -26.2, -23.1, 2); spot.parade = [4, -2]; }
  // spoor D · W6c: het Kino International (Josef Kaiser, geopend 15-11-1963), voorbij de torens van de Strausberger Platz aan de noordkant
  if (v >= 2) { const kx = -64, kz = -30, glass = lam({ color: 0x8a9aa2, emissive: 0x4a3c22, emissiveIntensity: 0.25 }), wall = mat(v === 5 ? 0xb8b2a4 : 0xcfc9b8);
    add(box(26, 3.2, 16, mat(0x8a8478), kx, 1.6, kz));                                                   // begane grond, ingetrokken
    add(box(28, 6.4, 18, [wall, wall, K.roof, K.roof, glass, wall], kx, 6.4, kz));                   // de zaal erboven, glazen voorkant
    for (let i = -6; i <= 6; i++) add(box(0.12, 6.2, 0.1, mat(0x3a3a36), kx + i * 2.15, 6.4, kz + 9.06));   // stijlen in het glas
    add(box(28.4, 0.5, 18.4, mat(0xd8d2c2), kx, 9.85, kz));                                          // dakrand
    sign("INTERNATIONAL", 18, 1.4, kx, 11, kz + 9.3, 0, null, v === 5 ? "#e8e2d2" : "#f2e6c0", "bold 70px Arial", 0.9);
    [-1, 1].forEach(sx => add(box(0.1, 4.6, 14, mat(0xc2b9a2), kx + sx * 14.06, 6.4, kz)));          // reliëfband op de zijwanden
    K.solid(kx - 14, kx + 14, kz - 9, kz + 9, 10); spot.kino = [kx + 4, kz + 11]; }
  if (v === 5) { sign(["SANIERUNG?", "WIR BLEIBEN"], 4, 1.4, -2, 5.2, 13.85, Math.PI, "#efe8d4", "#1c1c1c", "bold 70px Arial", 0.2); }

  // auto's en trolleybussen? (geen: buslijnen en auto's als achtergrond)
  const inst = ctx.car; if (inst) (v === 1 ? ["barkas_b1000", "wartburg311"] : ["trabant601", "wartburg353", "trabant601k", "barkas_b1000"]).forEach((n, i) => { const c = inst(n); if (!c) return; const dir = i % 2 ? -1 : 1, z = i % 2 ? -17 : -7; c.position.set(i * 23 - 40, 0.02, z); c.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2; g().add(c); K.ticks.push(dt => { c.position.x += dir * dt * (6 + i); if (Math.abs(c.position.x) > 90) c.position.x = -dir * 90; }); });

  K.walkers([[-30, 10.5], [-8, 11], [10, 10.6], [32, 10.4], [20, 1.2], [-20, 1.4], [0, 5.5]], v === 1 ? 8 : 11);
  function g() { return K.g; }
  return K.done({ v, key: JSON.stringify(o),
    stand(i, figName) { const L = [[-6, 9], [24, 5], [-30, 4], [12, 1.5], [36, 9]]; const [x, z] = L[i % L.length], p = K.fig(i, x, z, Math.atan2(-x, -z), [figName]); p.traverse(m => { m.userData.noCol = true; }); return { p, x, z }; },
    unstand(L) { L.forEach(s => { K.g.remove(s.p); const i = K.figs.indexOf(s.p); if (i >= 0) K.figs.splice(i, 1); }); } });
}
