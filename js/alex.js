import { LITE } from "./perf.js";
// ===================== X4b: ALEXANDERPLATZ IN 3D =====================
// Ligt in dezelfde scène als de wijk, ver weg op x = OX (world.setPlace regelt grenzen, camera en knoppen). Per Akte anders:
// v 1 = 1961–62 (trams, oude randbebouwing, bouwplaats Haus des Lehrers) · 2 = 1976–77 en 3 = 1983–89 (het plein van 1966–71)
// · 4 = nov. 1989 (4 november, de demonstratie) · 5 = 1992. Bronnen: BRONNEN.md → X4.
// Ligging, een achtste slag gedraaid: +z = S-Bahn (zuidwest), −x = warenhuis (noordwest), −z = noordoost, +x = Haus des Lehrers (zuidoost).
export const OX = 600;

const rng = s => () => (s = (s * 9301 + 49297) % 233280) / 233280;

// o = { v, y (jaar), late62 }
export function buildAlex(ctx, o) {
  const { THREE, M, D, canvasTex, mat, lam, box, cyl, person, facadeOld } = ctx, v = o.v, mod = v >= 2, R = rng(77 + v);
  const g = new THREE.Group(); g.position.x = OX; D.add(g);
  const boxes = [], ticks = [], lit = [], figs = [], own = [];
  const add = (...m) => { m.forEach(q => g.add(q)); return m[0]; };
  const solid = (x0, x1, z0, z1, y1 = 5) => boxes.push({ x0: OX + x0, x1: OX + x1, z0, z1, y0: 0, y1 });
  const tex = (w, h, d, k) => { const t = canvasTex(w, h, d, k); own.push(t); return t; };
  const flat = (m, w, d, x, z, y = 0.02) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.receiveShadow = true; g.add(p); return p; };

  // gevel met eigen lichtkaart: 's avonds branden er ramen
  function facade(cols, rows, p) {
    const W = 512, H = 512, on = []; for (let i = 0; i < cols * rows; i++) on.push(R() < (p.lit || 0.3));
    const cw = W / cols, rh = H / rows, gx = p.gx ?? 0.18, gy = p.gy ?? 0.24;
    const each = f => { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) f(c * cw + cw * gx, r * rh + rh * gy, cw * (1 - 2 * gx), rh * (1 - gy * 1.7), r * cols + c, r); };
    const map = tex(W, H, (c) => { c.fillStyle = p.wall; c.fillRect(0, 0, W, H); for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(${R() < 0.5 ? "255,255,255" : "0,0,0"},${R() * 0.06})`; c.fillRect(R() * W, R() * H, 3 + R() * 16, 2 + R() * 5); }
      if (p.band) { c.fillStyle = p.band; for (let r = 0; r < rows; r++) c.fillRect(0, r * rh + rh * 0.8, W, rh * 0.2); }
      each((x, y, w, h, i) => { c.fillStyle = p.frame || "#2a2a28"; c.fillRect(x - 1.5, y - 1.5, w + 3, h + 3); const gr = c.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, p.g0 || "#8798a2"); gr.addColorStop(1, p.g1 || "#33403f"); c.fillStyle = gr; c.fillRect(x, y, w, h); if (p.mull) { c.fillStyle = p.frame || "#2a2a28"; c.fillRect(x + w / 2 - 0.8, y, 1.6, h); } if (i % 5 === 0) { c.fillStyle = "rgba(235,228,210,.45)"; c.fillRect(x, y, w * 0.35, h); } }); });
    const em = tex(W, H, (c) => { c.fillStyle = "#000"; c.fillRect(0, 0, W, H); each((x, y, w, h, i) => { if (on[i]) { c.fillStyle = i % 3 ? "#e9b765" : "#cfd8d0"; c.fillRect(x, y, w, h); } }); });
    const m = lam({ map, emissive: 0xffffff, emissiveMap: em, emissiveIntensity: 0 }); lit.push([m, 0.95]); return m;
  }
  const roof = mat(0x55534c);
  const block = (w, h, d, m, x, z, md = m, y = 0) => { const b = box(w, h, d, [md, md, roof, roof, m, m], x, y + h / 2, z); g.add(b); if (!y) solid(x - w / 2, x + w / 2, z - d / 2, z + d / 2, h); return b; };
  function sign(txt, w, h, x, y, z, ry, bg, fg, font = "bold 40px Arial", glow = 0.9) {
    const t = tex(512, Math.round(512 * h / w), (c, W, H) => { if (bg) { c.fillStyle = bg; c.fillRect(0, 0, W, H); } else c.clearRect(0, 0, W, H); c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle"; let fs = parseInt(font.match(/(\d+)px/)[1], 10); const L = [].concat(txt); do { c.font = font.replace(/\d+px/, fs + "px"); } while (L.some(s => c.measureText(s).width > W * 0.93) && --fs > 8); L.forEach((s, i) => c.fillText(s, W / 2, H * (i + 0.5) / L.length)); });
    const m = lam({ map: t, transparent: !bg, alphaTest: bg ? 0 : 0.3, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0 }); if (glow) lit.push([m, glow]);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); s.position.set(x, y, z); s.rotation.y = ry; g.add(s); return s;
  }

  // ---------- grond ----------
  { const t = tex(256, 256, (c, w, h) => { if (mod) { c.fillStyle = "#a29d90"; c.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const k = 150 + R() * 22; c.fillStyle = `rgb(${k},${k - 4},${k - 14})`; c.fillRect(i * 64 + 1, j * 64 + 1, 62, 62); } c.fillStyle = "rgba(150,84,60,.5)"; c.fillRect(0, 0, w, 9); c.fillRect(0, 0, 9, h); }
      else { c.fillStyle = "#6b675d"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 10) for (let x = (y / 10) % 2 * 6; x < w; x += 12) { const k = 88 + R() * 34; c.fillStyle = `rgb(${k},${k - 4},${k - 12})`; c.fillRect(x, y, 10.5, 8.5); } } });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(mod ? 30 : 44, mod ? 30 : 44); flat(lam({ map: t }), 190, 190, 0, 0, 0.0); }
  const asph = mat(0x4c4a46); flat(asph, 190, 7, 0, -15.6, 0.015);                                    // de straat aan de noordoostkant
  flat(mat(0xb9b4a6), 190, 0.25, 0, -11.95, 0.03);

  // ---------- zuidwest: Berolinahaus, Alexanderhaus, S-Bahn ----------
  const beh = p => facade(p, 8, { wall: "#b3a88f", frame: "#4a463c", gx: 0.14, gy: 0.16, mull: true, lit: 0.28 });
  block(15, 11.5, 6, beh(15), -12.5, 20.4, beh(6)); block(17, 11.5, 6, beh(17), 12.5, 20.4, beh(6));
  // begane grond: glazen winkelpui met luifel
  [[-12.5, 15], [12.5, 17]].forEach(([x, w]) => { add(box(w - 0.4, 1.5, 0.1, lam({ color: 0x55666a, emissive: 0x2a2412 }), x, 0.85, 17.36, false)); add(box(w, 0.14, 0.8, mat(0x8a8474), x, 1.75, 17.1)); });
  solid(-20, -5, 17.2, 18); solid(4, 21, 17.2, 18);
  // de Stadtbahn: viaductbogen en de stationshal
  { const arch = tex(256, 64, (c, w, h) => { c.fillStyle = "#7d4f3c"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 5) { c.fillStyle = `rgba(40,20,14,${0.1 + R() * 0.12})`; c.fillRect(0, y, w, 1); } c.fillStyle = "#241f1b"; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(i * 64 + 32, 34, 21, Math.PI, 0); c.lineTo(i * 64 + 53, h); c.lineTo(i * 64 + 11, h); c.fill(); } });
    arch.wrapS = THREE.RepeatWrapping; arch.repeat.set(8, 1); add(box(150, 3.2, 8, [mat(0x7d4f3c), mat(0x7d4f3c), roof, roof, lam({ map: arch }), lam({ map: arch })], 0, 1.6, 31));
    const hall = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 34, 14, 1, true, 0, Math.PI), facade(16, 4, { wall: "#8d9694", g0: "#b4c4c8", g1: "#7b8d92", frame: "#5a625f", gx: 0.06, gy: 0.08, lit: 0.8 })); hall.material.side = THREE.DoubleSide; hall.rotation.z = Math.PI / 2; hall.position.set(0, 3.4, 31); g.add(hall);
    sign("ALEXANDERPLATZ", 6, 0.7, 0, 3.9, 26.3, Math.PI, "#e9e5d6", "#1c1c1c"); solid(-40, 40, 27, 35);
    // S-Bahn: rood-oker, loopt door de hal
    const st = tex(256, 32, (c, w, h) => { c.fillStyle = "#d9b25e"; c.fillRect(0, 0, w, h * 0.55); c.fillStyle = "#8e2f22"; c.fillRect(0, h * 0.55, w, h * 0.45); c.fillStyle = "#22292c"; for (let x = 5; x < w; x += 18) c.fillRect(x, 4, 12, 11); }); const sm = lam({ map: st }), se = mat(0x8e2f22);
    const tr = new THREE.Group(); for (let i = 0; i < 4; i++) tr.add(box(7.2, 1.5, 1.3, [se, se, roof, roof, sm, sm], i * 7.4, 4.15, 0)); tr.position.set(-90, 0, 29.4); g.add(tr);
    ticks.push(dt => { tr.position.x += dt * 8; if (tr.position.x > 190) tr.position.x = -120; }); }

  // de stad erachter: grijze blokken, samen één mesh, zodat de horizon niet leeg is
  { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(0x77736a), 60), m4 = new THREE.Matrix4(); let n = 0; for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, r = 50 + R() * 22, x = Math.cos(a) * r, z = Math.sin(a) * r * 0.85; if (z > 24 && Math.abs(x) < 46) continue; const h = mod && R() < 0.3 ? 12 + R() * 9 : 5 + R() * 4.5; m4.makeScale(6 + R() * 8, h, 6 + R() * 6); m4.setPosition(x, h / 2, z); im.setMatrixAt(n++, m4); } im.count = n; g.add(im); }

  // ---------- de U-Bahn-ingang ----------
  const UB = [1.5, 12.6];
  { const iron = mat(0x2f4a3a); [-0.75, 0.75].forEach(dx => add(box(0.07, 0.9, 2.4, iron, UB[0] + dx, 0.5, UB[1] + 1.2))); add(box(1.5, 0.9, 0.07, iron, UB[0], 0.5, UB[1] + 2.4)); flat(mat(0x17140f), 1.4, 2.3, UB[0], UB[1] + 1.2, 0.04); for (let k = 0; k < 4; k++) add(box(1.4, 0.03, 0.3, mat(0x8a877c), UB[0], 0.05, UB[1] + 0.2 + k * 0.42, false));
    add(cyl(0.06, 0.06, 2.9, iron, UB[0] + 0.9, 1.45, UB[1], 6)); sign("U", 0.75, 0.75, UB[0] + 0.9, 2.7, UB[1] - 0.04, Math.PI, "#1f4f86", "#ffffff", "bold 420px Arial", 1); sign("U", 0.75, 0.75, UB[0] + 0.9, 2.7, UB[1] + 0.04, 0, "#1f4f86", "#ffffff", "bold 420px Arial", 1);
    solid(UB[0] - 0.8, UB[0] + 0.8, UB[1] + 0.15, UB[1] + 2.5, 0.9); solid(UB[0] + 0.82, UB[0] + 0.98, UB[1] - 0.08, UB[1] + 0.08, 2.9); }
  // de afgang naar lijn D in het Alexanderhaus: dicht sinds 13 augustus 1961, open sinds 1 juli 1990
  const DD = [7.4, 16.6];
  if (v < 5) { const t = tex(96, 96, (c, w, h) => { c.fillStyle = "#8b857a"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 12) for (let x = (y / 12) % 2 * 12; x < w + 12; x += 24) { const k = 118 + R() * 22; c.fillStyle = `rgb(${k},${k - 5},${k - 14})`; c.fillRect(x - 12, y, 22.5, 10.5); } }); add(box(1.7, 1.55, 0.14, lam({ map: t }), DD[0], 0.82, 17.25)); }
  else { add(box(1.7, 1.55, 0.14, mat(0x17140f), DD[0], 0.82, 17.25)); sign("U", 0.5, 0.5, DD[0], 1.95, 16.65, Math.PI, "#1f4f86", "#ffffff", "bold 420px Arial", 1); }

  // ---------- het plein van vóór de ombouw ----------
  const spot = { ubahn: UB, lineD: DD };
  if (!mod) {
    add(sign(["HO", "WARENHAUS"], 4.2, 2.6, 12.5, 12.9, 17.6, Math.PI, null, "#b3261c", "bold 150px Arial")); spot.ho = [12.5, 16.3];
    // verkeersrondje met gras
    const gr = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 0.12, 28), [mat(0xa7a294), lam({ color: 0x55703c }), mat(0x55703c)]); gr.position.set(-5, 0.06, -2); gr.receiveShadow = true; g.add(gr); [[-7, -4], [-3, 0], [-6.5, 1]].forEach(([x, z]) => { add(cyl(0.1, 0.14, 1.8, mat(0x4a3a2a), x, 0.95, z, 6)); const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), mat(0x3f5a2c)); c.position.set(x, 2.3, z); c.castShadow = true; g.add(c); solid(x - 0.2, x + 0.2, z - 0.2, z + 0.2, 2); });
    // oude randbebouwing met gaten: noordwest en noordoost (gesloopt vanaf maart 1966)
    const old = (w, h, d, x, z, n, ry) => { const t = facadeOld([0x8c8577, 0x7d776c, 0x9a9182, 0x6f6a62][n % 4], Math.round(h / 1.45), 6, 400 + n * 37, n % 2 ? null : "GATE"); own.push(t); const m = lam({ map: t }); block(w, h, d, ry ? mat(0x6e685c) : m, x, z, ry ? m : mat(0x6e685c)); };
    old(9, 7.2, 6, -30, 9, 1, 1); old(9, 5.8, 7, -30, -7, 2, 1); old(8, 7.2, 6, -24, -23, 3); old(10, 5.8, 6, -9, -23, 4); old(8, 7.2, 6, 13, -23, 5); old(9, 5.8, 6, 24, -23, 6);
    sign("MINOL", 5, 1.3, -25.4, 8.1, 9, Math.PI / 2, null, "#c9302a", "bold 130px Arial"); add(box(0.1, 1.2, 0.1, roof, -25.6, 7.4, 7.4), box(0.1, 1.2, 0.1, roof, -25.6, 7.4, 10.6));
    // schutting voor de gaten
    const bl = tex(256, 48, (c, w, h) => { for (let x = 0; x < w; x += 10) { const k = 96 + R() * 34; c.fillStyle = `rgb(${k + 12},${k},${k - 24})`; c.fillRect(x, 0, 9, h); } c.fillStyle = "#e7e0c8"; c.fillRect(30, 8, 34, 28); c.fillStyle = "#b8342a"; c.fillRect(34, 12, 26, 8); c.fillStyle = "#e0d8b8"; c.fillRect(150, 10, 24, 26); }); bl.wrapS = THREE.RepeatWrapping; bl.repeat.set(3, 1);
    add(box(0.1, 1.7, 9, lam({ map: bl }), -25.4, 0.85, 1.4)); solid(-25.7, -25.2, -3.5, 6);
    // bouwplaats Haus des Lehrers: 1961 een put met een schutting, 1962 een skelet
    add(box(0.1, 1.7, 22, lam({ map: bl }), 22.4, 0.85, 2)); solid(22.2, 40, -9, 13); sign(["HIER ENTSTEHT", "HAUS DES LEHRERS"], 3.6, 1.1, 22.3, 2.3, 3, -Math.PI / 2, "#e9e2cc", "#1f3a5a", "bold 70px Arial", 0); spot.site = [20.9, 3];
    const yel = mat(0xb98a2a), con = mat(0x9a968a); add(box(0.5, 17, 0.5, yel, 34, 8.5, -5), box(15, 0.4, 0.4, yel, 29.5, 17, -5), box(1.6, 0.9, 0.8, con, 36.5, 16.6, -5)); const hook = add(box(0.06, 6, 0.06, roof, 25, 13.8, -5)); ticks.push((dt, t) => { hook.position.x = 27 + Math.sin(t * 0.15) * 3.5; });
    if (o.late62) { for (let f = 0; f < 6; f++) { add(box(6, 0.18, 13, con, 29, 1.6 + f * 1.4, 4)); for (const x of [26.4, 29, 31.6]) for (const z of [-1.8, 2, 6, 9.8]) add(box(0.22, 1.3, 0.22, con, x, 0.9 + f * 1.4, z)); } }
    else { const heap = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.6, 7), mat(0x86755a)); heap.position.set(27, 1.2, 7); g.add(heap); add(box(2.6, 1.3, 2, mat(0x5e6f62), 26, 0.65, -1)); }
    // trams: twee lijnen over het plein, in de straat aan de noordoostkant (laatste tram: 2 januari 1967)
    [-14.4, -16.8].forEach(z => [-0.3, 0.3].forEach(dz => flat(mat(0x2c2a27), 190, 0.06, 0, z + dz, 0.03))); add(box(190, 0.02, 0.02, roof, 0, 2.9, -14.4, false), box(190, 0.02, 0.02, roof, 0, 2.9, -16.8, false));
    const tt = tex(128, 32, (c, w, h) => { c.fillStyle = "#e8d8a0"; c.fillRect(0, 0, w, h); c.fillStyle = "#2b3238"; for (let x = 4; x < w - 6; x += 15) c.fillRect(x, 5, 11, 12); c.fillStyle = "#a8894a"; c.fillRect(0, 22, w, 2); }), tm = lam({ map: tt }), te = mat(0xe8d8a0);
    [[-14.4, 1, -30], [-16.8, -1, 40]].forEach(([z, dir, x0]) => { const tr = new THREE.Group(); [-2.2, 2.2].forEach(dx => tr.add(box(4.2, 1.9, 1.2, [te, te, roof, roof, tm, tm], dx, 1.2, 0))); tr.position.set(x0, 0, z); g.add(tr); let wait = 0; ticks.push(dt => { if (wait > 0) { wait -= dt; return; } const a = tr.position.x; tr.position.x += dir * dt * 4.5; if (Math.sign(a) !== Math.sign(tr.position.x) && Math.abs(a) < 2) wait = 7; if (Math.abs(tr.position.x) > 75) tr.position.x = -dir * 75; }); });
    add(cyl(0.05, 0.05, 2.4, roof, 2.4, 1.2, -11.5, 6)); sign("H", 0.5, 0.5, 2.4, 2.2, -11.5, 0, "#e9c93a", "#1c6a3a", "bold 380px Arial", 0); spot.stop = [2.4, -10.6];
    [[-13, 8], [8, 8], [8, -7], [-15, -8]].forEach(([x, z]) => lamp(x, z));
  } else {
    // ---------- het socialistische plein, voltooid 1969–71 ----------
    // warenhuis: wabenvoorhang van aluminium (eigen, vereenvoudigd patroon)
    const wab = tex(256, 256, (c, w, h) => { c.fillStyle = "#7f8688"; c.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const X = x * 32 + (y % 2) * 16, Y = y * 32; c.fillStyle = "#c4c9c8"; c.beginPath(); c.moveTo(X + 16, Y + 2); c.lineTo(X + 29, Y + 16); c.lineTo(X + 16, Y + 30); c.lineTo(X + 3, Y + 16); c.fill(); c.fillStyle = "#979e9f"; c.beginPath(); c.moveTo(X + 16, Y + 9); c.lineTo(X + 23, Y + 16); c.lineTo(X + 16, Y + 23); c.lineTo(X + 9, Y + 16); c.fill(); } }); wab.wrapS = wab.wrapT = THREE.RepeatWrapping; wab.repeat.set(6, 3); const wm = lam({ map: wab });
    block(10, 9.5, 21, wm, -29, 3.5); add(box(0.1, 1.7, 20, lam({ color: 0x6a7a7c, emissive: 0x3a3018 }), -23.95, 0.95, 3.5, false), box(1.6, 0.16, 21, mat(0xc9c4b4), -23.4, 1.95, 3.5));
    sign(v === 5 ? "KAUFHOF" : "CENTRUM", 7, 1.5, -23.9, 8.1, 3.5, Math.PI / 2, null, v === 5 ? "#1f6a3a" : "#c4261c", "bold 110px Arial"); spot.store = [-22.2, 3.5]; solid(-24.4, -23.8, -7, 14);
    // hotel: sokkel en toren (39 bouwlagen, 1970)
    block(12, 4, 9, facade(8, 2, { wall: "#8d8a80", lit: 0.7 }), -31, -16, undefined); block(9, 41, 6.4, facade(14, 37, { wall: "#b9bcba", g0: "#93a6b0", g1: "#4d5d66", frame: "#8a8d8a", gx: 0.1, gy: 0.2, lit: 0.22 }), -31, -16.5, facade(5, 37, { wall: "#a7aaa8", g0: "#93a6b0", g1: "#4d5d66", gx: 0.2, lit: 0.15 }), 4);
    sign("HOTEL STADT BERLIN", 8.4, 1.3, -31, 46.4, -13.2, 0, null, "#e8e4d8", "bold 60px Arial"); spot.hotel = [-20.2, -10.4];
    // Haus der Elektroindustrie, Haus des Reisens, Haus des Lehrers met Kongresshalle
    block(29, 14, 5, facade(30, 10, { wall: "#a9aaa4", band: "#c9c8c0", gx: 0.06, gy: 0.2, g0: "#8aa0aa", g1: "#42525a", lit: 0.2 }), -3, -24, undefined);
    block(8, 23, 6, facade(12, 17, { wall: "#b7b1a0", band: "#8f5a3a", gx: 0.12, gy: 0.18, lit: 0.22 }), 21, -24, undefined); block(13, 3, 8, facade(9, 1, { wall: "#8a8478", lit: 0.8, gy: 0.2 }), 22, -22.8, undefined);
    sign("INTERFLUG", 5, 0.9, 21, 24, -20.9, 0, null, "#c4261c", "bold 90px Arial"); sign("HAUS DES REISENS", 6, 0.6, 21, 3.5, -18.7, 0, null, "#efe9d8", "bold 60px Arial");
    const hl = () => facade(13, 12, { wall: "#c6c8c2", band: "#7b98a6", gx: 0.08, gy: 0.2, g0: "#a8c0c8", g1: "#55707a", lit: 0.2 }); block(5, 17, 14, hl(), 29.5, 1, hl());
    { const fr = tex(1024, 128, (c, w, h) => { const P = ["#b8402e", "#d89a3a", "#3f7a8c", "#e6dcc0", "#54804a", "#2c4a6a", "#8a5a3c"]; for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { const k = Math.floor((Math.sin(x / 47) + Math.sin(y / 19 + x / 90) + 2) * 1.7 + R() * 1.6) % P.length; c.fillStyle = P[k]; c.fillRect(x, y, 7.3, 7.3); } }); const fm = lam({ map: fr }); add(box(5.3, 2.4, 14.3, fm, 29.5, 5.2, 1)); spot.lehrer = [20.8, 1]; }   // mozaïekfries: eigen abstract patroon
    block(9, 2.8, 9, facade(10, 1, { wall: "#c9c6ba", lit: 0.8, gx: 0.08 }), 30, 14.5, undefined); { const d = new THREE.Mesh(new THREE.SphereGeometry(3.6, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xc8ccc8)); d.scale.y = 0.42; d.position.set(30, 2.8, 14.5); g.add(d); }
    // televisietoren (1969), achter de S-Bahn
    { const c = mat(0xcfcdc6), s = mat(0xaeb4b8); const tv = new THREE.Group(); tv.add(cyl(1.0, 2.6, 62, c, 0, 31, 0, 18)); const b = new THREE.Mesh(new THREE.SphereGeometry(4.6, 20, 14), s); b.position.y = 62; tv.add(b); tv.add(cyl(0.35, 0.6, 8, c, 0, 70, 0, 10)); for (let k = 0; k < 6; k++) tv.add(cyl(0.32 - k * 0.03, 0.34 - k * 0.03, 4.4, k % 2 ? c : mat(0xb8342a), 0, 76 + k * 4.4, 0, 8)); tv.position.set(-13, 0, 56); tv.traverse(m => { m.castShadow = false; }); g.add(tv); const lr = lam({ color: 0xffe0a0, emissive: 0xffc860, emissiveIntensity: 0 }); lit.push([lr, 1]); const ring = cyl(4.66, 4.66, 0.5, lr, 0, 61.2, 0, 20); tv.add(ring); spot.tower = [-2.6, 14.6]; }
    // Brunnen der Völkerfreundschaft (7 oktober 1970): schalen in een spiraal, geëmailleerde rand
    { const F = new THREE.Group(); F.position.set(-9, 0, -3); g.add(F); const em = tex(512, 32, (c, w, h) => { const P = ["#c8503a", "#e0b04a", "#3f8a8c", "#f0e8d0", "#5a8a4a"]; for (let x = 0; x < w; x += 12) { c.fillStyle = P[Math.floor(R() * 5)]; c.fillRect(x, 0, 11, h); } });
      F.add(new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 0.5, 30, 1, true), lam({ map: em }))); F.children[0].position.y = 0.25; const wa = new THREE.MeshLambertMaterial({ color: 0x6f95a0, transparent: true, opacity: 0.85 }); const p = new THREE.Mesh(new THREE.CircleGeometry(4.1, 30), wa); p.rotation.x = -Math.PI / 2; p.position.y = 0.4; F.add(p);
      const cop = mat(0x9a6a44); for (let k = 0; k < 11; k++) { const a = k * 0.95, r = 3.1 - k * 0.27, y = 0.45 + k * 0.22; F.add(cyl(0.62 - k * 0.025, 0.3, 0.16, cop, Math.cos(a) * r, y, Math.sin(a) * r, 12)); F.add(cyl(0.07, 0.07, y, cop, Math.cos(a) * r, y / 2, Math.sin(a) * r, 6)); }
      const jet = []; const jm = new THREE.MeshLambertMaterial({ color: 0xdfeef0, transparent: true, opacity: 0.55, depthWrite: false }); for (let k = 0; k < 12; k++) { const j = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 5), jm); F.add(j); jet.push(j); } let dry = false; ticks.push((dt, t) => { jet.forEach((j, k) => { j.visible = !dry; const u = (t * 0.55 + k / 12) % 1, a = k * 2.4; j.position.set(Math.cos(a) * u * 1.9, 2.9 + u * 1.5 - u * u * 4.2, Math.sin(a) * u * 1.9); }); }); g.userData.winter = w => { dry = w; wa.color.setHex(w ? 0x8d918e : 0x6f95a0); };
      solid(-13.1, -4.9, -5.2, -0.8, 0.7); solid(-11.2, -6.8, -7.1, 1.1, 0.7); spot.fountain = [-5.6, 1.6]; }
    // Weltzeituhr (30 september 1969): zuil, trommel met steden, planetenring erboven
    { const C = new THREE.Group(); C.position.set(9, 0, 5); g.add(C); const al = mat(0xb9bcb8); C.add(cyl(0.34, 0.42, 1.9, al, 0, 0.95, 0, 12));
      const N = ["LONDON", "BERLIN", "PRAG", "KAIRO", "MOSKAU", "BAKU", "TASCHKENT", "DELHI", "HANOI", "PEKING", "TOKIO", "SYDNEY", "MAGADAN", "SUVA", "ALASKA", "SEATTLE", "DENVER", "MEXIKO", "HAVANNA", "BRASILIA", "AZOREN", "DAKAR"]; const t = tex(1408, 96, (c, w, h) => { const cw = w / N.length; N.forEach((n, i) => { c.fillStyle = i % 2 ? "#c8c4b4" : "#b4b0a2"; c.fillRect(i * cw, 0, cw, h); c.fillStyle = "#23262a"; c.textAlign = "center"; c.font = "bold 12px Arial"; c.fillText(n, i * cw + cw / 2, 26, cw - 4); c.font = "bold 24px Arial"; c.fillText(String((i + 11) % 24 + 1), i * cw + cw / 2, 66); }); c.fillStyle = "#b8402e"; c.fillRect(0, 88, w, 8); }, 1);
      const dm = lam({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0 }); lit.push([dm, 0.6]); C.add(new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.95, 24, 1), [dm, al, al])); C.children[1].position.y = 2.35;
      const P = new THREE.Group(); P.position.y = 3.6; C.add(P); [0.55, 0.85, 1.15].forEach((r, k) => { const q = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 5, 28), al); q.rotation.x = Math.PI / 2 + (k - 1) * 0.18; P.add(q); const s = new THREE.Mesh(new THREE.SphereGeometry(0.09 + k * 0.02, 8, 6), mat([0xc8a040, 0x4a7a9a, 0xb8502e][k])); s.position.set(r, (k - 1) * -0.1, 0); P.add(s); }); P.add(new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), mat(0xe0b03a))); ticks.push(dt => { P.rotation.y += dt * 0.35; });   // echt: één rondje per minuut
      solid(8.5, 9.5, 4.5, 5.5, 3); spot.clock = [9, 3.2]; }
    [[-15, 9], [3, 8], [15, 9], [14, -8], [-2, -9.5], [-17, -9]].forEach(([x, z]) => lamp(x, z, true));
    // banken en bloembakken
    [[-2, 5.5], [4, -4], [14, 1]].forEach(([x, z]) => { add(box(2.4, 0.5, 1.1, mat(0xa8a498), x, 0.25, z), box(2.1, 0.18, 0.8, lam({ color: v === 5 ? 0x6a6a52 : 0xa8503a }), x, 0.56, z)); solid(x - 1.2, x + 1.2, z - 0.55, z + 0.55, 0.6); });
    if (v === 3 || v === 2) { sign(v === 2 ? ["ALLES ZUM WOHLE", "DES VOLKES"] : ["FÜR FRIEDEN", "UND SOZIALISMUS"], 12, 1.8, -3, 12.4, -21.4, 0, "#b8261c", "#f2ead2", "bold 60px Arial", 0.2); }
    if (v === 5) { sign(["BERLIN", "2000?"], 5, 1.8, -3, 12.2, -21.4, 0, "#e9e5d6", "#1f4f86", "bold 110px Arial", 0.5); add(box(2.2, 0.8, 0.9, mat(0x6a4a30), 4.5, 0.6, 2.4), box(2.4, 0.05, 1.1, mat(0x2f5a8a), 4.5, 2.1, 2.4)); [[-1.1, -0.5], [1.1, -0.5], [-1.1, 0.5], [1.1, 0.5]].forEach(([dx, dz]) => add(box(0.05, 2.1, 0.05, roof, 4.5 + dx, 1.05, 2.4 + dz))); solid(3.4, 5.6, 1.9, 2.9, 1.5); spot.stall = [4.5, 0.9]; }
  }
  function lamp(x, z, m2) { add(cyl(0.06, 0.09, m2 ? 5.2 : 3.8, mat(0x54584f), x, (m2 ? 5.2 : 3.8) / 2, z, 6)); const lm = lam({ color: 0xfff0c0, emissive: 0xffd890, emissiveIntensity: 0 }); lit.push([lm, 1]); if (m2) [-0.35, 0.35].forEach(d => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), lm); s.position.set(x + d, 5.2, z); g.add(s); }); else add(box(0.5, 0.14, 0.24, lm, x, 3.85, z, false)); solid(x - 0.1, x + 0.1, z - 0.1, z + 0.1, 4); }

  // ---------- 4 november 1989 ----------
  if (v === 4) {
    const back = mat(0xd8cfb4), tx = { ban: ["KEINE GEWALT", "WIR SIND DAS VOLK", "WANDLITZ, ZEIG DEIN ANTLITZ", "PRESSEFREIHEIT", "FREIE WAHLEN"] };
    let nb = 0; for (let i = 0; i < 40; i++) { const x = -3 + R() * 22, z = -10 + R() * 13; if (Math.hypot(x - 9, z - 5) < 1.6 || Math.hypot(x - 1.5, z - 12) < 3 || Math.hypot(x - 14, z - 1) < 2 || Math.hypot(x - 4, z + 4) < 1.8) continue; const p = fig(i, x, z, Math.atan2(18 - x, -17 - z)); p.userData.demo = 1; solid(x - 0.2, x + 0.2, z - 0.2, z + 0.2, 1.6);
      if (i % 6 === 0) { const s = tx.ban[nb++ % 5]; add(box(2.3, 0.6, 0.03, back, x + 0.3, 2.6, z + 0.02)); add(box(0.05, 2.6, 0.05, mat(0x6a4a30), x + 0.3, 1.3, z)); sign(s, 2.3, 0.6, x + 0.3, 2.6, z + 0.04, 0, "#efe8d4", i % 12 ? "#1c1c1c" : "#a8261c", "bold 64px Arial", 0.1); } }
    // de menigte erachter: eenvoudige figuren als instanties (jas, benen, hoofd), rondom en tot voorbij de straat
    { const N = LITE ? 420 : 900, geo = [new THREE.BoxGeometry(0.42, 0.62, 0.25).translate(0, 1.0, 0), new THREE.BoxGeometry(0.32, 0.7, 0.2).translate(0, 0.35, 0), new THREE.IcosahedronGeometry(0.14, 0).translate(0, 1.47, 0)], wh = () => lam({ color: 0xffffff }), im = geo.map(q => new THREE.InstancedMesh(q, wh(), N)), m4 = new THREE.Matrix4(), rt = new THREE.Matrix4(), c = new THREE.Color(), coat = [0x4a5058, 0x6a5a48, 0x39424a, 0x7a6a58, 0x5a3f38, 0x46543f, 0x8a8478, 0x2f3338, 0x56688a], hair = [0x3a2a1c, 0x6a5a3a, 0x1c1c1c, 0x9a958a, 0x7a4a28]; let n = 0, guard = 0;
      while (n < N && guard++ < 9000) { const x = -40 + R() * 78, z = -38 + R() * 54; const inside = x > -21 && x < 21 && z > -11.2 && z < 16; if (inside && (z > -5.5 || x < -8 || R() < 0.55)) continue; if (boxes.some(b => x > b.x0 - OX - 0.35 && x < b.x1 - OX + 0.35 && z > b.z0 - 0.35 && z < b.z1 + 0.35) || Math.hypot(x - 16.5, z + 10.6) < 1.6 || Math.abs(x - 18) < 2.6 && Math.abs(z + 15.4) < 1.6) continue;
        const k = 0.92 + R() * 0.16; m4.makeScale(k, k, k).premultiply(rt.makeRotationY(Math.atan2(18 - x, -17 - z) + R() - 0.5)).setPosition(x, 0, z); im.forEach(q => q.setMatrixAt(n, m4)); im[0].setColorAt(n, c.setHex(coat[Math.floor(R() * 9)])); im[1].setColorAt(n, c.setHex([0x2a2c30, 0x3a4458, 0x4a4238][Math.floor(R() * 3)])); im[2].setColorAt(n, c.setHex(R() < 0.5 ? 0xd2ab8c : hair[Math.floor(R() * 5)])); if (inside) solid(x - 0.2, x + 0.2, z - 0.2, z + 0.2, 1.6); n++; }
      im.forEach(q => { q.count = n; q.frustumCulled = false; g.add(q); }); for (let i = 0; i < 12; i++) { const x = -20 + i * 3.4, z = -12.5 - (i % 4) * 2.2, s = tx.ban[(i * 2 + 1) % 5]; if (Math.abs(x - 18) < 4) continue; add(box(0.05, 2.8, 0.05, mat(0x6a4a30), x, 1.4, z), box(2.5, 0.62, 0.03, back, x, 2.7, z - 0.02)); sign(s, 2.5, 0.62, x, 2.7, z + 0.02, 0, "#efe8d4", i % 2 ? "#1c1c1c" : "#a8261c", "bold 64px Arial", 0.1); } }
    add(box(4.4, 1.1, 2, mat(0x5a6a5a), 18, 0.75, -15.4), box(4.4, 0.6, 0.08, mat(0x8a6a44), 18, 1.6, -14.4), box(0.12, 1.1, 0.12, roof, 18, 1.9, -14.6)); fig(3, 18, -15.2, 0, 1.3); spot.stage = [16.5, -10.6];   // de laadbak van een vrachtwagen, voor het Haus des Reisens
  }

  // ---------- voorbijgangers ----------
  function fig(i, x, z, ry, y = 0) { const F = ["fig_burger", "fig_vrouw", "fig_burgeres", "fig_arbeider", v >= 3 && i % 12 === 4 ? "fig_punk" : "fig_burger", "fig_burgeres"]; const p = person([0x5a5048, 0x44505a, 0x6a5a48, 0x3f4a40][i % 4], i, F[i % F.length]); p.position.set(x, y, z); p.rotation.y = ry; if (p.userData.A) p.userData.A.play("idle", 0, 1, R()); g.add(p); figs.push(p); return p; }
  const WP = mod ? [[-19, 11], [-3, 9], [18, 13], [17, -3], [2, -10], [-18, -9], [-16, 3], [1.5, 1]] : [[-20, 13], [1, 10], [18, 14], [17, -9], [2, -10], [-18, -10], [-18, 4], [5, 0]];
  const nWalk = v === 4 ? 4 : mod ? 13 : 10;
  for (let i = 0; i < nWalk; i++) { const a = WP[i % WP.length], p = fig(i, a[0] + R() * 3 - 1.5, a[1] + R() * 2 - 1, R() * 6); const u = p.userData; u.to = WP[(i * 3 + 1) % WP.length]; u.sp = 0.75 + R() * 0.45; u.wait = R() * 4; }
  const free = (x, z) => !boxes.some(b => x > b.x0 - OX - 0.3 && x < b.x1 - OX + 0.3 && z > b.z0 - 0.3 && z < b.z1 + 0.3);
  ticks.push(dt => figs.forEach(p => { const u = p.userData, A = u.A; if (A) A.update(dt); if (!u.to || !p.visible) return;
    const PL = ctx.PL, near = Math.hypot(p.position.x + OX - PL.x, p.position.z - PL.z) < 0.8; if (u.wait > 0 || near) { u.wait -= dt; if (A) A.play("idle", 0.3); return; }
    const dx = u.to[0] + (u.jx || 0) - p.position.x, dz = u.to[1] - p.position.z, L = Math.hypot(dx, dz); if (L < 0.7 || u.stuck > 1.2) { u.to = WP[Math.floor(Math.random() * WP.length)]; u.jx = Math.random() * 3 - 1.5; u.wait = u.stuck ? 0.2 : 1 + Math.random() * 6; u.stuck = 0; return; }
    let ux = dx / L, uz = dz / L, s = u.sp * dt, x = p.position.x + ux * s, z = p.position.z + uz * s;
    if (!free(x, z)) { const sd = u.sd || (u.sd = Math.random() < 0.5 ? 1 : -1); x = p.position.x - uz * sd * s; z = p.position.z + ux * sd * s; const k = ux; ux = -uz * sd; uz = k * sd; if (!free(x, z)) { u.stuck = (u.stuck || 0) + dt * 4; u.sd = -sd; return; } u.stuck = (u.stuck || 0) + dt * 0.12; }
    p.position.x = x; p.position.z = z; let d = Math.atan2(ux, uz) - p.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); p.rotation.y += d * Math.min(1, dt * 6); if (A) A.play("walk", 0.3, u.sp / 0.85); }));

  // auto's in de straat (achtergrond)
  const inst = ctx.car; if (inst) (mod ? ["trabant601", "wartburg353", "barkas_b1000", "trabant601k"] : ["barkas_b1000", "wartburg311"]).forEach((n, i) => { const c = inst(n); if (!c) return; const dir = i % 2 ? -1 : 1, z = i % 2 ? -16.6 : -14.2; c.position.set(i * 23 - 40, 0.02, z); c.rotation.y = dir > 0 ? 0 : Math.PI; g.add(c); if (v === 4) { c.visible = false; return; } ticks.push(dt => { c.position.x += dir * dt * (5 + i); if (Math.abs(c.position.x) > 80) c.position.x = -dir * 80; }); });

  g.traverse(m => { if (m.isMesh) { m.userData.noCol = true; if (m.castShadow !== false) m.castShadow = true; } });
  return {
    g, boxes, spot, figs, v, key: JSON.stringify(o),
    // bewoners uit de kartotheek: een vaste plek, kijkend naar het midden
    stand(i, figName) { const S = mod ? [[-19.5, 6.5], [11.4, 6.6], [-4.4, 4.6], [17.5, 4.5], [5, 10.2]] : [[10, 15.6], [4, -10.2], [18.5, 5], [-14, 14.5], [5, 10.2]]; const [x, z] = S[i % S.length], p = person(0x5a5048, i, figName); p.position.set(x, 0, z); p.rotation.y = Math.atan2(-x, -z); if (p.userData.A) p.userData.A.play("idle", 0, 1, R()); g.add(p); figs.push(p); p.traverse(m => { m.userData.noCol = true; }); return { p, x, z }; },
    unstand(L) { L.forEach(s => { g.remove(s.p); const i = figs.indexOf(s.p); if (i >= 0) figs.splice(i, 1); }); },
    tick(dt, t) { ticks.forEach(f => f(dt, t)); },
    env(tod, weather, winter) { const k = tod === "night" ? 1 : tod === "dusk" ? 0.75 : weather === "rain" || weather === "fog" ? 0.15 : 0; lit.forEach(([m, f]) => { m.emissiveIntensity = k * f; }); if (g.userData.winter) g.userData.winter(winter);
      const few = tod === "night" ? 3 : weather === "rain" ? 2 : 1; figs.forEach((p, i) => { if (p.userData.to) p.visible = i % few === 0; }); },
    dispose() { D.remove(g); own.forEach(t => t.dispose()); g.traverse(m => { if (m.isMesh && !m.isSkinnedMesh && m.geometry && m.geometry.type !== "BufferGeometry") m.geometry.dispose(); }); },
  };
}
