// ===================== X4d: BORNHOLMER STRASSE IN 3D =====================
// De straat van Schönhauser Allee (west in de scène, −x) naar de Bösebrücke (+x). De brug gaat over de spoorsleuf
// (x 28–52), met het S-Bahnstation waar de treinen uit het Westen doorrijden. Op de oostkant van de brug: de
// grensovergang (barakken, slagboom, lichtmasten, toren). Je komt niet verder dan de slagboom; in 1992 wel.
// v 1 = 1961–62 · 2 = 1976–77 · 3 = 1983–89 · 5 = 1992. Ligt in de wijk-scène op x = BX. Feiten: BRONNEN.md → X4d.
import { kit, lijstwerk } from "./kit3d.js";
import { delen } from "./grens.js";   // E7: rood-witte bomen, hekken, borden, wachthuisjes
import { relief } from "./photo.js";
export const BX = 1200;

export function buildBornholm(ctx, o) {
  const { THREE, mat, lam, box, cyl, facadeOld } = ctx, v = o.v, K = kit(ctx, BX, 517 + v), { add, solid, flat, block, sign, spot } = K, R = K.R, g = K.g;
  const open = v === 5;

  // ---------- grond en straat ----------
  flat("pave", 120, 40, -30, 0, 0, 0xdedcd4); flat("street", 120, 8, -30, 0, 0.012); [-4.2, 4.2].forEach(z => add(box(120, 0.12, 0.26, mat(0xb0aa9c), -30, 0.03, z, false)));
  // tramsporen in de straat
  [-1.2, 1.2].forEach(z => [-0.35, 0.35].forEach(dz => flat(mat(0x2c2a27), 120, 0.06, -30, z + dz, 0.03)));
  // Altbau aan beide kanten, west van de grens
  const old = (x, z, n, ry) => { const t = facadeOld([0x8c8577, 0x7d776c, 0x9a9182, 0x6f6a62][n % 4], 5, 6, 700 + n * 31 + v, n % 3 ? null : "GATE"); K.own.push(t); const m = lam({ map: t }), s = mat(0x6e685c); block(11, 7.2, 8, ry ? s : m, x, z, ry ? m : s); add(box(1.0, 1.0, 1.0, mat(0x6a4a3c), x - 2.6, 7.7, z, false), box(0.7, 0.9, 0.7, mat(0x6a4a3c), x + 3, 7.6, z, false)); };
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
  const steel = mat(0x5f6a62), staaf = (x0, y0, x1, y1, z, d) => { const L = Math.hypot(x1 - x0, y1 - y0), q = box(L, d, d, steel, (x0 + x1) / 2, (y0 + y1) / 2, z, false); q.rotation.z = Math.atan2(y1 - y0, x1 - x0); add(q); };   // E7: boog met vakwerk (de Bösebrücke is een stalen boogbrug)
  [-5, 5].forEach(z => { const N = 14, top = i => 5.2 * Math.sin(Math.PI * i / N) + 0.7, bot = i => 4.3 * Math.sin(Math.PI * i / N) + 0.15, X = i => 28 + i * 24 / N; for (let i = 0; i <= N; i++) { add(box(0.12, bot(i), 0.12, steel, X(i), bot(i) / 2, z, false)); if (i < N) { staaf(X(i), top(i), X(i + 1), top(i + 1), z, 0.26); staaf(X(i), bot(i), X(i + 1), bot(i + 1), z, 0.2); i % 2 ? staaf(X(i), top(i), X(i + 1), bot(i + 1), z, 0.11) : staaf(X(i), bot(i), X(i + 1), top(i + 1), z, 0.11); } } add(box(24, 0.1, 0.12, steel, 40, 1.0, z, false), box(24, 0.07, 0.08, steel, 40, 0.55, z, false)); });
  [3, 5, 7, 9, 11].forEach(i => add(box(0.18, 0.18, 10, steel, 28 + i * 24 / 14, 5.2 * Math.sin(Math.PI * i / 14) + 0.7, 0, false)));
  solid(27.5, 52.5, 5.2, 5.6, 2); solid(27.5, 52.5, -5.6, -5.2, 2);

  // ---------- de grens ----------
  if (!open) {
    // E7: de overgang opnieuw gebouwd, zodat je meteen ziet wat het is. Vast: slagbomen voor en achter, voorcontrole, een ommuurd terrein tot aan
    // de brug, barakken, Passkontrolle en Zoll. De precieze opstelling is een reconstructie (BRONNEN → E7).
    const G = delen(ctx), H = new THREE.Group(); g.add(H); const oud = v === 1, wandH = oud ? 2.2 : 3.2, beton = relief(mat(oud ? 0x8f8a7e : 0xc4c0b4), "beton"), staal = mat(0x5f6a60), grijs = mat(0x6f736c), geel = mat(0xd8a92e);
    // muur aan de stadskant, met een opening voor de straat; daarna langs beide zijden van het terrein naar de sleuf
    [[-30, -5.4], [5.4, 30]].forEach(([z0, z1]) => { H.add(box(0.24, wandH, z1 - z0, beton, 10.4, wandH / 2, (z0 + z1) / 2)); for (let z = z0; z <= z1 + 0.1; z += 2.05) H.add(box(0.36, wandH + 0.08, 0.2, beton, 10.4, wandH / 2, z)); if (!oud) { const r = cyl(0.17, 0.17, z1 - z0, beton, 10.4, wandH + 0.08, (z0 + z1) / 2, 12); r.rotation.x = Math.PI / 2; H.add(r); } else [2.4, 2.6, 2.8].forEach(y => H.add(box(0.02, 0.02, z1 - z0, mat(0x2f2f2b), 10.3, y, (z0 + z1) / 2, false))); });
    // rolpoort van staal, half open, tussen twee betonnen pijlers
    [-5.1, 5.1].forEach(z => H.add(box(0.6, wandH + 0.5, 0.6, beton, 10.4, (wandH + 0.5) / 2, z), box(0.72, 0.12, 0.72, grijs, 10.4, wandH + 0.56, z)));
    { const p = new THREE.Group(); p.position.set(10.75, 0, -5.4); H.add(p); for (let i = 0; i <= 14; i++) p.add(box(0.05, 2.1, 0.05, staal, 0, 1.15, -i * 0.3)); [0.14, 1.1, 2.2].forEach(y => p.add(box(0.07, 0.09, 4.3, staal, 0, y, -2.1))); H.add(box(0.14, 0.03, 14, grijs, 10.75, 0.03, -3, false)); }
    // eerste slagboom (gaat af en toe open), stopstreep, bakens
    const boom = new THREE.Group(); boom.position.set(9.2, 0.98, -4.1); H.add(boom); { const b = G.balk(boom, 7.9, 0.15, 0.12, 0, 0, 3.75, Math.PI / 2); b.castShadow = true; for (let i = 1; i < 7; i++) boom.add(box(0.025, 0.5, 0.025, G.wit, 0, -0.3, i * 1.05)); boom.add(box(0.3, 0.36, 0.7, grijs, 0, 0, -0.55)); }
    H.add(box(0.5, 1.15, 0.5, grijs, 9.2, 0.58, -4.35), box(0.24, 1.0, 0.24, grijs, 9.2, 0.5, 4.0)); { let k = 0, w = 6; K.ticks.push(dt => { w -= dt; if (w < 0) { k = k ? 0 : 1; w = k ? 5 : 14 + Math.random() * 12; } boom.rotation.x += ((boom.userData.set ?? (k ? -1.25 : 0)) - boom.rotation.x) * Math.min(1, dt * 1.6); }); }
    flat(G.wit, 0.35, 7.6, 8.3, 0, 0.034); [[7.9, -4.7], [7.9, 4.7], [9.9, -4.6], [9.9, 4.6]].forEach(([x, z]) => G.paal(H, x, z, 1.05));
    // borden: grensgebied, stop, de naam van de overgang
    const gz = (x, z) => { const q = new THREE.Group(); q.position.set(x, 0, z); q.rotation.y = Math.PI / 2; H.add(q); G.bord(q, 0, 1.75, 0); }; gz(7.7, 6.3); gz(7.7, -6.3);
    { H.add(cyl(0.04, 0.04, 2.7, grijs, 8.0, 1.35, 5.2, 8)); const st = K.tex(128, 128, c => { c.clearRect(0, 0, 128, 128); c.fillStyle = "#f0ece0"; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.fillStyle = "#b3211b"; c.beginPath(); c.arc(64, 64, 57, 0, 7); c.fill(); c.fillStyle = "#f0ece0"; c.beginPath(); c.arc(64, 64, 42, 0, 7); c.fill(); c.fillStyle = "#1b1b19"; c.fillRect(30, 57, 68, 14); c.font = "bold 13px Arial"; c.textAlign = "center"; c.fillText("KONTROLLE", 64, 48); c.fillText("CONTROL", 64, 88); }); const p = new THREE.Mesh(new THREE.CircleGeometry(0.4, 28), lam({ map: st, transparent: true })); p.position.set(7.95, 2.35, 5.2); p.rotation.y = -Math.PI / 2; H.add(p); }
    // het terrein: asfalt, lijnen, eilanden met huisjes voor de Passkontrolle
    flat("asph", 17.6, 24, 19, 0, 0.022); [-1.75, 1.75].forEach(z => { H.add(box(10.5, 0.17, 1.1, mat(0xb0aa9c), 18.6, 0.08, z)); [14.4, 19.6].forEach(x => { const q = new THREE.Group(); q.position.set(x, 0.14, z); q.rotation.y = Math.PI / 2; q.scale.setScalar(1.05); H.add(q); G.huisje(q, 0, 0, oud); }); G.paal(H, 13.2, z, 1.1); G.paal(H, 24, z, 1.1); });
    [-3.6, 0, 3.6].forEach(z => { for (let x = 12; x < 26; x += 2.6) flat(G.wit, 1.2, 0.1, x, z, 0.03); });
    // dak over de rijstroken op stalen poten, met lichtbakken en het bord
    if (!oud) { H.add(box(9.4, 0.34, 13.4, mat(0x8a8e86), 18.4, 4.55, 0), box(9.6, 0.14, 13.6, mat(0x5c625a), 18.4, 4.78, 0)); [14.2, 22.6].forEach(x => [-6.3, -1.75, 1.75, 6.3].forEach(z => H.add(box(0.16, 4.4, 0.16, staal, x, 2.2, z)))); [-4, 0, 4].forEach(z => { const lm = lam({ color: 0xf4f6ee, emissive: 0xf4f6e4, emissiveIntensity: 0 }); K.lit.push([lm, 1.3]); H.add(box(6.8, 0.07, 0.28, lm, 18.4, 4.35, z, false)); });
      sign("GRENZÜBERGANGSSTELLE  BORNHOLMER STRASSE", 9.4, 0.62, 13.62, 4.95, 0, -Math.PI / 2, "#e8e4d6", "#1c1c1a", "bold 44px Arial", 0.5); }
    else { sign("BORNHOLMER STRASSE", 3.4, 0.42, 10.0, 3.05, -5.1, -Math.PI / 2, "#e8e4d6", "#1c1c1a", "bold 44px Arial", 0.3); }
    // barakken: links Passkontrolle, rechts Zoll; ramen, deur, trapje, lamp
    const plank = K.facade(5, 1, { wall: oud ? "#7a6a50" : "#a4a89a", frame: "#d8d2c0", g0: "#8a9aa0", g1: "#3a464a", gx: 0.16, gy: 0.3, mull: 1, lit: 0.9 });
    [[-9.2, "Passkontrolle"], [9.2, "Zollkontrolle"]].forEach(([z, t]) => { block(9.5, 3.1, 3.6, plank, 18.4, z, mat(oud ? 0x7a6a50 : 0xa4a89a)); H.add(box(10, 0.18, 4.2, mat(0x4e524c), 18.4, 3.2, z)); const k = z < 0 ? 1 : -1; H.add(box(0.95, 2.05, 0.06, mat(0x4f6a5a), 14.6, 1.1, z + k * 1.83), box(1.3, 0.16, 0.7, mat(0xa09a8c), 14.6, 0.08, z + k * 2.15)); sign(t, 1.9, 0.34, 17.2, 2.75, z + k * 1.86, z < 0 ? 0 : Math.PI, "#e8e4d6", "#1c1c1a", "bold 60px Arial", 0.5); });
    // voetgangers: een hek van buis naar de linker barak
    for (let x = 10.8; x < 14; x += 0.8) H.add(cyl(0.03, 0.03, 1.05, grijs, x, 0.52, -5.0, 8)); [0.55, 1.03].forEach(y => { const r = cyl(0.03, 0.03, 3.3, grijs, 12.4, y, -5.0, 8); r.rotation.z = Math.PI / 2; H.add(r); });
    // tweede slagboom voor de brug, Panzersperren van beton, vlaggenmast
    G.balk(H, 7.9, 0.15, 0.12, 25.6, 0.98, -0.3, Math.PI / 2); H.add(box(0.5, 1.1, 0.5, grijs, 25.6, 0.55, -4.4)); if (!oud) [[12.4, 7.6], [13.6, 7.9], [12.4, -12.6]].forEach(([x, z]) => H.add(box(0.9, 0.8, 0.9, beton, x, 0.4, z)));
    H.add(cyl(0.05, 0.07, 8.5, mat(0xc8c8be), 12.2, 4.25, 6.6, 10)); { const fl = K.tex(192, 128, c => { [["#1a1a1a", 0], ["#c4261c", 1], ["#e2b02a", 2]].forEach(([k, i]) => { c.fillStyle = k; c.fillRect(0, i * 42.7, 192, 43); }); if (v >= 2 || true) { c.fillStyle = "#b8261c"; c.beginPath(); c.arc(96, 64, 27, 0, 7); c.fill(); c.strokeStyle = "#e2b02a"; c.lineWidth = 6; c.beginPath(); c.arc(96, 64, 24, 0, 7); c.stroke(); c.fillStyle = "#e2b02a"; c.fillRect(82, 56, 26, 6); c.fillRect(93, 56, 5, 24); } }); const fg = new THREE.PlaneGeometry(2.1, 1.35, 12, 1); fg.translate(1.05, 0, 0); const f = new THREE.Mesh(fg, lam({ map: fl, side: THREE.DoubleSide, flatShading: false })); f.position.set(12.25, 7.7, 6.6); f.rotation.y = 0.9; H.add(f); const P = fg.attributes.position; K.ticks.push((dt, t) => { for (let i = 0; i < P.count; i++) { const x = P.getX(i); P.setZ(i, Math.sin(x * 3 - t * 3.4) * 0.13 * x); } P.needsUpdate = true; }); }
    solid(8.8, 9.6, -4.6, 4.6, 1.2); solid(10, 10.9, -30, -4.8, 3); solid(10, 10.9, 4.8, 30, 3);
    // lichtmasten met drie schijnwerpers
    [[12, 10.6], [12, -11.6], [24.6, 6.4], [24.6, -6.4]].forEach(([x, z]) => { H.add(cyl(0.09, 0.17, 10, mat(0x6a6e66), x, 5, z, 10), box(0.1, 0.1, 1.9, mat(0x6a6e66), x, 10, z)); const lm = lam({ color: 0xf4f4ec, emissive: 0xfff4d0, emissiveIntensity: 0 }); K.lit.push([lm, 1.4]); [-0.75, 0, 0.75].forEach(q => { const b = box(0.34, 0.3, 0.46, mat(0x4a4e48), x, 10.2, z + q), l = box(0.04, 0.24, 0.38, lm, x + (x < 20 ? 0.19 : -0.19), 10.16, z + q, false); H.add(b, l); }); });
    if (!oud) { const t = new THREE.Group(); t.position.set(22, 0, 14.5); H.add(t); t.add(cyl(0.95, 0.95, 8.6, beton, 0, 4.3, 0, 24), cyl(1.9, 1.5, 1.5, beton, 0, 9.1, 0, 8), cyl(2.0, 2.0, 0.2, beton, 0, 10.75, 0, 8), box(0.5, 0.4, 0.6, mat(0x2a2a28), 0.5, 11.05, 0), cyl(0.02, 0.02, 2.4, mat(0x2a2a28), -0.6, 12, 0.3, 6)); const w = lam({ color: 0x33403f, emissive: 0xfff0c0, emissiveIntensity: 0 }); K.lit.push([w, 0.6]); t.add(cyl(1.86, 1.9, 0.85, w, 0, 10.25, 0, 8)); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; t.add(box(0.1, 0.9, 0.1, beton, Math.sin(a) * 1.9, 10.25, Math.cos(a) * 1.9)); } }
    else { const t = new THREE.Group(), h = mat(0x5a4a3a); t.position.set(22, 0, 14); H.add(t); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => t.add(box(0.16, 6, 0.16, h, a, 3, b))); [1.5, 3, 4.5].forEach(y => [-1, 1].forEach(k => { t.add(box(2, 0.1, 0.1, h, 0, y, k), box(0.1, 0.1, 2, h, k, y, 0)); })); t.add(box(2.4, 1.0, 2.4, mat(0x6a5a44), 0, 6.4, 0), box(2.8, 0.14, 2.8, mat(0x3a3430), 0, 7.9, 0)); [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]].forEach(([a, b]) => t.add(box(0.1, 1.1, 0.1, h, a, 7.4, b)));
      // Spaanse ruiters en een rol draad naast de slagboom
      for (let k = 0; k < 2; k++) { const r = new THREE.Group(); r.position.set(8.6, 0, k ? 7.8 : -7.8); r.add(box(0.1, 0.1, 3, h, 0, 0.75, 0)); [-1.2, 0, 1.2].forEach(q => [0.75, -0.75].forEach(a => { const s = box(0.09, 1.7, 0.09, h, 0, 0.75, q); s.rotation.z = a; r.add(s); })); H.add(r); } }
    K.fig(2, 11.6, 2.6, -Math.PI / 2, ["fig_vopo"]); K.fig(5, 11.9, -2.9, -Math.PI / 2 + 0.3, ["fig_vopo"]); K.fig(7, 13.1, -0.2, -Math.PI / 2, ["fig_vopo"]);
    K.boom = boom; spot.gate = [6.2, 0]; spot.tower = [4, 3.6];
  } else {
    // 1992: de strook is leeg: zand, onkruid, gaten waar de masten stonden
    flat(mat(0x9a9076), 20, 30, 16, 0, 0.025); for (let i = 0; i < 4; i++) flat(mat(0x3a3a34), 0.6, 0.6, 10 + (i % 2) * 14, i < 2 ? 6 : -6, 0.03);
    sign("Bösebrücke", 2.4, 0.4, 27.6, 2.2, 5.1, 0, "#efe8d4", "#1c1c1c", "bold 60px Arial", 0); spot.bridge = [36, 2.4]; spot.strip = [14, 3];
  }
  spot.ubahn = [-72, 2.6]; if (!open) spot.below = [2, -3.4];   // uitzicht op de sleuf
  spot.corner = [-30, -3.2];

  K.walkers(open ? [[-60, 3], [-30, 3.2], [0, 2.8], [30, 2.6], [46, -2.6], [10, -3]] : [[-66, 3.2], [-44, 3], [-24, 3.4], [-36, -3.2], [-58, -3]], open ? 10 : 5);
  return K.done({ v, key: JSON.stringify(o), boom: K.boom,
    stand(i, figName) { const L = [[-40, 3.4], [-28, -3.4], [-54, -3.4]]; const [x, z] = L[i % L.length], p = K.fig(i, x, z, Math.atan2(-x, -z), [figName]); p.traverse(m => { m.userData.noCol = true; }); return { p, x, z }; },
    unstand(L) { L.forEach(s => { g.remove(s.p); const i = K.figs.indexOf(s.p); if (i >= 0) K.figs.splice(i, 1); }); } });
}
