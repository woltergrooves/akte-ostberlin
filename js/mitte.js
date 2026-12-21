// ===================== Spoor C · X4f: MITTE, UNTER DEN LINDEN IN 3D (19 dec) =====================
// Ingekort: west (−x) het Brandenburger Tor achter de afzetting, dan de hoek met de Friedrichstraße (waar je aankomt,
// vanaf het S-Bahnstation), de Humboldt-Universität en de Neue Wache aan de noordkant, de Staatsoper aan de zuidkant,
// en oost (+x) de Schlossbrücke met daarachter de Marx-Engels-Platz: leeg in 1961–62, het Palast der Republik vanaf 1976.
// De Linden lopen langs x; de middenpromenade ligt op z = 0, jij komt op de zuidstoep (+z) aan.
// v 1 = 1961–62 · 2 = 1976–77 · 3 = 1983–89 · 5 = 1992. Ligt in de wijk-scène op x = MX. Feiten: BRONNEN.md → X4f.
import { kit } from "./kit3d.js";
export const MX = 2700;

export function buildMitte(ctx, o) {
  const { THREE, mat, lam, box, cyl } = ctx, v = o.v, K = kit(ctx, MX, 977 + v), { add, solid, flat, facade, block, sign, spot } = K, R = K.R, g = K.g;
  const sand = v === 5 ? "#cfc6b0" : v === 3 ? "#bdb49c" : "#c8bfa6", grey = "#a9a496";

  // ---------- grond: twee rijbanen, de middenpromenade, stoepen ----------
  { const t = K.tex(128, 128, c => { c.fillStyle = "#9a968a"; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const k = 142 + R() * 18; c.fillStyle = `rgb(${k},${k - 2},${k - 10})`; c.fillRect(i * 32 + 1, j * 32 + 1, 30, 30); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(70, 16); flat(lam({ map: t }), 220, 50, 0, 0, 0); }
  [-6.5, 6.5].forEach(z => flat(mat(0x46443f), 220, 7, 0, z, 0.012));                              // rijbanen
  flat(mat(0xb4ad98), 200, 5.2, 0, 0, 0.02);                                                        // middenpromenade (grind)
  for (let x = -62; x <= 58; x += 6) [-2.1, 2.1].forEach(z => K.tree(x + (z > 0 ? 3 : 0), z, false));   // lindes
  for (let x = -60; x <= 60; x += 12) { K.lamp(x, 10.4, 5); K.lamp(x + 6, -10.4, 5); }
  // de Friedrichstraße kruist op x = −35
  flat(mat(0x46443f), 8, 50, -35, 0, 0.014);

  // ---------- noordkant: Humboldt-Universität, Neue Wache, Zeughaus ----------
  const front = (cols, rows, wall, lit = 0.25) => facade(cols, rows, { wall, frame: "#5a5446", g0: "#9aa6a8", g1: "#3c4644", gx: 0.24, gy: 0.24, band: "#d6ceb8", mull: true, lit });
  block(26, 15, 12, front(13, 4, sand), 6, -24, front(4, 4, sand));                                  // Universität (ingekort)
  sign("HUMBOLDT-UNIVERSITÄT", 12, 0.9, 6, 10.4, -17.9, 0, null, "#3a3428", "bold 60px Georgia", 0); spot.uni = [6, -14.2];
  // Neue Wache: kleine tempel met zes zuilen
  { const x = 30, z = -19; add(box(11, 0.6, 8, mat(0xcfc8b4), x, 0.3, z - 1)); for (let i = 0; i < 6; i++) add(cyl(0.38, 0.42, 6, mat(0xd8d2c0), x - 4.5 + i * 1.8, 3.6, z + 2.6, 10)); add(box(11, 1.6, 8, mat(0xd2cbb6), x, 7.4, z - 1)); add(box(10, 6.5, 5.4, mat(0xc2bba6), x, 3.9, z - 2)); solid(x - 5.5, x + 5.5, z - 5, z + 3, 8);
    spot.wache = [x, -14.2];
    if (v === 2 || v === 3) { const fl = lam({ color: 0xffa040, emissive: 0xff8020, emissiveIntensity: 0.8 }); add(box(0.5, 0.7, 0.5, fl, x, 1.0, z - 2)); }   // de eeuwige vlam (1969)
    if (v <= 3) [-1.6, 1.6].forEach((dx, i) => { const p = K.fig(i + 20, x + dx, z + 4.2, 0, ["fig_vopo"]); p.userData.to = null; }); }
  block(18, 13, 12, front(8, 3, v === 1 ? "#b8ae94" : "#d4b893"), 48, -24, front(4, 3, "#d4b893"));     // Zeughaus (Museum für Deutsche Geschichte)
  sign("MUSEUM FÜR DEUTSCHE GESCHICHTE", 12, 0.7, 48, 9.6, -17.9, 0, null, "#3a3428", "bold 50px Georgia", 0);
  // west van de Friedrichstraße
  block(22, 16, 12, front(10, 5, grey, 0.3), -50, -24, front(4, 5, grey));

  // ---------- zuidkant: Staatsoper, de hoek Friedrichstraße ----------
  block(22, 14, 12, front(9, 3, "#c9b9a0"), 14, 24, front(4, 3, "#c9b9a0")); add(box(10, 3, 3, mat(0xd8cfba), 14, 15.5, 18.6));   // Staatsoper met fronton
  sign(v === 5 ? "STAATSOPER" : "DEUTSCHE STAATSOPER", 10, 0.8, 14, 11.6, 17.9, Math.PI, null, "#3a3428", "bold 54px Georgia", 0); spot.oper = [14, 14.4];
  block(24, 17, 12, front(10, 5, grey, 0.35), -14, 24, front(4, 5, grey));
  if (v >= 2) { block(14, 7, 12, facade(7, 2, { wall: "#e6e2d6", frame: "#2a2a28", g0: "#b8c4c8", g1: "#56646a", gx: 0.08, gy: 0.18, lit: 0.6 }), -44, 24); sign("LINDENCORSO", 9, 1.1, -44, 7.8, 17.9, Math.PI, "#1f2a30", "#e9e2c8", "bold 70px Arial", 1); spot.corso = [-44, 14.4]; }
  else block(14, 15, 12, front(6, 4, "#8f8a7e", 0.15), -44, 24, front(4, 4, "#8f8a7e"));                     // ruïne/oud blok op de hoek (1961)
  block(16, 16, 12, front(7, 5, grey, 0.3), -56, 24, front(4, 5, grey));

  // ---------- west: het Brandenburger Tor achter de afzetting ----------
  { const x = -82, gm = mat(v === 5 ? 0xcfc6ac : 0xb6ad94); for (let i = 0; i < 6; i++) add(cyl(0.6, 0.7, 11, gm, x, 5.5, -6.5 + i * 2.6, 10)); add(box(3, 3, 16, gm, x, 12.5, 0)); add(box(2.6, 1.6, 5, gm, x, 14.8, 0));
    add(box(1.8, 2.4, 3.4, mat(0x4f6a5a), x, 16.8, 0));                                              // de Quadriga (1990–91 weg voor restauratie; in 1992 terug)
    if (v <= 3) { const f = mat(0x8a8a82); add(box(0.2, 1.1, 30, f, -66, 0.55, 0)); for (let z = -14; z <= 14; z += 3.5) add(cyl(0.06, 0.06, 1.2, mat(0x5a5a54), -66, 0.6, z, 5)); solid(-67, -65, -15, 15, 1.2);
      if (v >= 2) add(box(1, 3.6, 44, mat(0xd8d6ce), -96, 1.8, 0));                                     // de Muur achter het Tor
      sign(v === 1 ? "HALT! GRENZGEBIET" : "SPERRGEBIET", 3.4, 0.9, -66.2, 1.9, 4.5, Math.PI / 2, "#f2ecd8", "#a8261c", "bold 56px Arial", 0.4); }
    spot.gate = [v === 5 ? -70 : -62, 3.6]; }

  // ---------- oost: de Schlossbrücke en de Marx-Engels-Platz ----------
  add(box(10, 0.4, 22, mat(0x9a948a), 66, 0.2, 0)); [-11, 11].forEach(z => add(box(10, 1, 0.3, mat(0xb8b2a2), 66, 0.7, z)));
  { const x = 92; flat(mat(0x8f8b80), 40, 60, x, 0, 0.016);
    if (v === 1) { add(box(14, 2, 4, mat(0x8a8478), x - 8, 1, -14), box(14, 2.6, 0.12, lam({ color: 0xa8261c }), x - 8, 3.1, -15.9)); spot.palast = [76, 4]; }
    else { const glass = facade(24, 4, { wall: "#5c4a2e", frame: "#2e2418", g0: "#b88a46", g1: "#6a4a24", gx: 0.04, gy: 0.1, lit: v === 5 ? 0 : 0.85 });
      block(18, 13, 60, glass, x + 6, 0, glass); add(box(18.6, 1.2, 60.6, mat(0xe2dccc), x + 6, 13.4, 0));
      if (v <= 3) sign("PALAST DER REPUBLIK", 12, 1, x - 3.1, 10.2, 0, -Math.PI / 2, null, "#d8c48a", "bold 54px Arial", 1);
      if (v === 5) { const fm = mat(0x8a8a80); add(box(0.15, 2, 40, fm, 80, 1, 0)); sign(["GESCHLOSSEN", "ASBEST"], 3, 1.4, 79.8, 1.6, 6, -Math.PI / 2, "#efe8d4", "#a8261c", "bold 60px Arial", 0.2); solid(79.5, 80.5, -20, 20, 2); }
      spot.palast = [74, 4]; } }

  // ---------- plekken ----------
  spot.ubahn = [-35, 15.2];                                                   // terug naar het S-Bahnstation Friedrichstraße (noordelijk, buiten beeld)
  sign("S  Bahnhof Friedrichstraße ↑", 5.4, 0.7, -38.6, 2.6, 14.6, Math.PI, "#1d6a3a", "#ffffff", "bold 46px Arial", 0.8);

  // verkeer
  const inst = ctx.car; if (inst) (v === 1 ? ["barkas_b1000", "wartburg311"] : v === 5 ? ["trabant601", "wartburg353", "trabant601k"] : ["trabant601", "wartburg353", "trabant601k", "barkas_b1000"]).forEach((n, i) => { const c = inst(n); if (!c) return; const dir = i % 2 ? -1 : 1, z = i % 2 ? -5 : 5; c.position.set(i * 27 - 45, 0.02, z); c.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2; g.add(c); K.ticks.push(dt => { c.position.x += dir * dt * (6 + i); if (c.position.x > 62) c.position.x = -60; if (c.position.x < -60) c.position.x = 62; }); });

  K.walkers([[-40, 12], [-20, 12.5], [0, 12], [20, 12.4], [40, 12], [-30, 0.8], [0, -0.6], [30, 0.6], [10, -12.2], [-10, -12.6]], v === 1 ? 9 : 13);
  return K.done({ v, key: JSON.stringify(o) });
}
