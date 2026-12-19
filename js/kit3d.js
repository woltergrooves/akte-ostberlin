// ===================== X4c/X4d: GEREEDSCHAP VOOR VERRE PLEKKEN =====================
// Dezelfde bouwstenen als alex.js (gevel met lichtkaart, bord, blok, lantaarn, voorbijgangers), maar los, zodat
// Friedrichshain (fhain.js) en Bornholmer Straße (bornholm.js) ze delen. Elke plek ligt in de wijk-scène op x = ox.
export const rng = s => () => (s = (s * 9301 + 49297) % 233280) / 233280;

export function kit(ctx, ox, seed) {
  const { THREE, D, canvasTex, mat, lam, box, cyl, person } = ctx, R = rng(seed);
  const g = new THREE.Group(); g.position.x = ox; D.add(g);
  const K = { g, R, boxes: [], ticks: [], lit: [], figs: [], own: [], spot: {} };
  const add = K.add = (...m) => { m.forEach(q => g.add(q)); return m[0]; };
  K.solid = (x0, x1, z0, z1, y1 = 5) => K.boxes.push({ x0: ox + x0, x1: ox + x1, z0, z1, y0: 0, y1 });
  K.tex = (w, h, d) => { const t = canvasTex(w, h, d); K.own.push(t); return t; };
  K.flat = (m, w, d, x, z, y = 0.02) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.receiveShadow = true; g.add(p); return p; };
  K.roof = mat(0x55534c);
  // gevel: p = { wall, frame, g0, g1, gx, gy, band, mull, lit, tile (tegelraster), arch (arcade op de begane grond) }
  K.facade = (cols, rows, p) => {
    const W = 512, H = 512, on = []; for (let i = 0; i < cols * rows; i++) on.push(R() < (p.lit || 0.3));
    const cw = W / cols, rh = H / rows, gx = p.gx ?? 0.18, gy = p.gy ?? 0.24;
    const each = f => { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) f(c * cw + cw * gx, r * rh + rh * gy, cw * (1 - 2 * gx), rh * (1 - gy * 1.7), r * cols + c, r); };
    const map = K.tex(W, H, c => { c.fillStyle = p.wall; c.fillRect(0, 0, W, H);
      if (p.tile) { for (let y = 0; y < H; y += 6) for (let x = (y / 6) % 2 * 5; x < W; x += 10) { c.fillStyle = `rgba(${R() < 0.5 ? "255,250,235" : "120,100,70"},${0.05 + R() * 0.07})`; c.fillRect(x, y, 9.4, 5.4); } if (p.tile > 1) for (let i = 0; i < p.tile * 9; i++) { c.fillStyle = "rgba(110,100,86,.85)"; c.fillRect(R() * W, R() * H * 0.9, 10 + R() * 22, 6 + R() * 14); } }
      for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(${R() < 0.5 ? "255,255,255" : "0,0,0"},${R() * 0.05})`; c.fillRect(R() * W, R() * H, 3 + R() * 16, 2 + R() * 5); }
      if (p.band) { c.fillStyle = p.band; for (let r = 0; r < rows; r++) c.fillRect(0, r * rh + rh * 0.82, W, rh * 0.12); }
      each((x, y, w, h, i, r) => { if (p.arch && r === rows - 1) { c.fillStyle = "#3a352c"; c.beginPath(); c.moveTo(x, y + h + 6); c.lineTo(x, y + 10); c.arc(x + w / 2, y + 10, w / 2, Math.PI, 0); c.lineTo(x + w, y + h + 6); c.fill(); return; }
        c.fillStyle = p.frame || "#2a2a28"; c.fillRect(x - 1.5, y - 1.5, w + 3, h + 3); const gr = c.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, p.g0 || "#8798a2"); gr.addColorStop(1, p.g1 || "#33403f"); c.fillStyle = gr; c.fillRect(x, y, w, h); if (p.mull) { c.fillStyle = p.frame || "#2a2a28"; c.fillRect(x + w / 2 - 0.8, y, 1.6, h); } }); });
    const em = K.tex(W, H, c => { c.fillStyle = "#000"; c.fillRect(0, 0, W, H); each((x, y, w, h, i, r) => { if (on[i] && !(p.arch && r === rows - 1)) { c.fillStyle = i % 3 ? "#e9b765" : "#cfd8d0"; c.fillRect(x, y, w, h); } }); });
    const m = lam({ map, emissive: 0xffffff, emissiveMap: em, emissiveIntensity: 0 }); K.lit.push([m, 0.95]); return m;
  };
  K.block = (w, h, d, m, x, z, md = m, y = 0) => { const b = box(w, h, d, [md, md, K.roof, K.roof, m, m], x, y + h / 2, z); g.add(b); if (!y) K.solid(x - w / 2, x + w / 2, z - d / 2, z + d / 2, h); return b; };
  K.sign = (txt, w, h, x, y, z, ry, bg, fg, font = "bold 40px Arial", glow = 0.9) => {
    const t = K.tex(512, Math.round(512 * h / w), (c, W, H) => { if (bg) { c.fillStyle = bg; c.fillRect(0, 0, W, H); } else c.clearRect(0, 0, W, H); c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle"; let fs = parseInt(font.match(/(\d+)px/)[1], 10); const L = [].concat(txt); do { c.font = font.replace(/\d+px/, fs + "px"); } while (L.some(s => c.measureText(s).width > W * 0.93) && --fs > 8); L.forEach((s, i) => c.fillText(s, W / 2, H * (i + 0.5) / L.length)); });
    const m = lam({ map: t, transparent: !bg, alphaTest: bg ? 0 : 0.3, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0 }); if (glow) K.lit.push([m, glow]);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); s.position.set(x, y, z); s.rotation.y = ry; g.add(s); return s;
  };
  K.lamp = (x, z, h = 4.6) => { add(cyl(0.06, 0.09, h, mat(0x54584f), x, h / 2, z, 6)); const lm = lam({ color: 0xfff0c0, emissive: 0xffd890, emissiveIntensity: 0 }); K.lit.push([lm, 1]); const s = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), lm); s.position.set(x, h + 0.1, z); g.add(s); K.solid(x - 0.1, x + 0.1, z - 0.1, z + 0.1, 4); };
  K.tree = (x, z, bare) => { add(cyl(0.1, 0.15, 2, mat(0x4a3a2a), x, 1, z, 6)); if (!bare) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 0), mat(0x3f5a2c)); c.position.set(x, 2.6, z); c.castShadow = true; g.add(c); K.leaves = (K.leaves || []).concat(c); } K.solid(x - 0.2, x + 0.2, z - 0.2, z + 0.2, 2); };
  K.fig = (i, x, z, ry, F = ["fig_burger", "fig_vrouw", "fig_burgeres", "fig_arbeider"]) => { const p = person([0x5a5048, 0x44505a, 0x6a5a48, 0x3f4a40][i % 4], i, F[i % F.length]); p.position.set(x, 0, z); p.rotation.y = ry; if (p.userData.A) p.userData.A.play("idle", 0, 1, R()); g.add(p); K.figs.push(p); return p; };
  // voorbijgangers tussen een paar punten; vrij van de blokken
  K.walkers = (WP, n) => {
    const free = (x, z) => !K.boxes.some(b => x > b.x0 - ox - 0.3 && x < b.x1 - ox + 0.3 && z > b.z0 - 0.3 && z < b.z1 + 0.3);
    for (let i = 0; i < n; i++) { const a = WP[i % WP.length], p = K.fig(i, a[0] + R() * 2 - 1, a[1] + R() * 2 - 1, R() * 6); const u = p.userData; u.to = WP[(i * 3 + 1) % WP.length]; u.sp = 0.75 + R() * 0.45; u.wait = R() * 4; }
    K.ticks.push(dt => K.figs.forEach(p => { const u = p.userData, A = u.A; if (A) A.update(dt); if (!u.to || !p.visible) return;
      const PL = ctx.PL; if (u.wait > 0 || Math.hypot(p.position.x + ox - PL.x, p.position.z - PL.z) < 0.8) { u.wait -= dt; if (A) A.play("idle", 0.3); return; }
      const dx = u.to[0] - p.position.x, dz = u.to[1] - p.position.z, L = Math.hypot(dx, dz); if (L < 0.7 || u.stuck > 1.2) { u.to = WP[Math.floor(Math.random() * WP.length)]; u.wait = 1 + Math.random() * 5; u.stuck = 0; return; }
      const ux = dx / L, uz = dz / L, s = u.sp * dt, x = p.position.x + ux * s, z = p.position.z + uz * s; if (!free(x, z)) { u.stuck = (u.stuck || 0) + dt * 3; return; }
      p.position.x = x; p.position.z = z; let d = Math.atan2(ux, uz) - p.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); p.rotation.y += d * Math.min(1, dt * 6); if (A) A.play("walk", 0.3, u.sp / 0.85); }));
  };
  // U-Bahn-ingang (groen ijzer, blauw U-bord), geeft de spot terug
  K.ubahn = (x, z, ry = 0) => { const iron = mat(0x2f4a3a), q = new THREE.Group(); q.position.set(x, 0, z); q.rotation.y = ry; g.add(q);
    [-0.75, 0.75].forEach(dx => q.add(box(0.07, 0.9, 2.4, iron, dx, 0.5, 1.2))); q.add(box(1.5, 0.9, 0.07, iron, 0, 0.5, 2.4)); const hole = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.3), mat(0x17140f)); hole.rotation.x = -Math.PI / 2; hole.position.set(0, 0.04, 1.2); q.add(hole); q.add(cyl(0.06, 0.06, 2.9, iron, 0.9, 1.45, 0, 6));
    const s = K.sign("U", 0.75, 0.75, 0, 0, 0, 0, "#1f4f86", "#ffffff", "bold 420px Arial", 1); g.remove(s); s.position.set(0.9, 2.7, 0.05); q.add(s);
    const c = Math.cos(ry), sn = Math.sin(ry), bx = x + sn * 1.2, bz = z + c * 1.2; K.solid(bx - 1, bx + 1, bz - 1.3, bz + 1.3, 0.9); return [x - sn * 0.6, z - c * 0.6]; };
  K.done = o => { g.traverse(m => { if (m.isMesh) { m.userData.noCol = true; if (m.castShadow !== false) m.castShadow = true; } });
    return { g, boxes: K.boxes, spot: K.spot, figs: K.figs,
      // spoor C (19 dec): vaste figuren op een plek (triplife.js); fhain/bornholm hebben hun eigen stand()
      put(i, x, z, ry, figName) { const p = K.fig(i, x, z, ry, [figName]); p.traverse(m => { m.userData.noCol = true; }); return { p, x, z }; },
      unput(L) { L.forEach(s => { g.remove(s.p); const i = K.figs.indexOf(s.p); if (i >= 0) K.figs.splice(i, 1); }); },
      ...o,
      tick(dt, t) { K.ticks.forEach(f => f(dt, t)); },
      env(tod, weather, winter) { const k = tod === "night" ? 1 : tod === "dusk" ? 0.75 : weather === "rain" || weather === "fog" ? 0.15 : 0; K.lit.forEach(([m, f]) => { m.emissiveIntensity = k * f; }); (K.leaves || []).forEach(l => { l.visible = !winter; }); K.figs.forEach((p, i) => { p.visible = tod !== "night" || i % 4 === 0; }); },
      dispose() { D.remove(g); K.own.forEach(t => t.dispose()); g.traverse(m => { if (m.isMesh && !m.isSkinnedMesh && m.geometry && m.geometry.type !== "BufferGeometry") m.geometry.dispose(); }); } };
  };
  return K;
}
