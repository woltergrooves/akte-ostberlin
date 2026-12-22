import { crown } from "./boom.js";   // E5
import { grond, relief } from "./photo.js";   // E7
import { mergeDeep } from "./merge.js";
// ===================== X4c/X4d: GEREEDSCHAP VOOR VERRE PLEKKEN =====================
// Dezelfde bouwstenen als alex.js (gevel met lichtkaart, bord, blok, lantaarn, voorbijgangers), maar los, zodat
// Friedrichshain (fhain.js) en Bornholmer Straße (bornholm.js) ze delen. Elke plek ligt in de wijk-scène op x = ox.
export const rng = s => () => (s = (s * 9301 + 49297) % 233280) / 233280;

// E7: gevel als tekening van 1024 px: lijstwerk om elk raam, raamroeden, vitrage, een vensterbank met schaduw, een voetlijst per verdieping.
// Geeft { map, em } (em = de ramen die 's avonds branden). p: zie K.facade.
export function gevelKaart(tex, R, cols, rows, p) {
  const W = 1024, H = 1024, on = []; for (let i = 0; i < cols * rows; i++) on.push(R() < (p.lit || 0.3));
  const cw = W / cols, rh = H / rows, gx = p.gx ?? 0.18, gy = p.gy ?? 0.24, fijn = Math.min(cw, rh) < 60, q = Math.max(1.5, Math.min(cw, rh) * 0.03);
  const each = f => { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) f(c * cw + cw * gx, r * rh + rh * gy, cw * (1 - 2 * gx), rh * (1 - gy * 1.7), r * cols + c, r); };
  const map = tex(W, H, c => { c.fillStyle = p.wall; c.fillRect(0, 0, W, H);
    if (p.tile) { for (let y = 0; y < H; y += 10) for (let x = (y / 10) % 2 * 9; x < W; x += 18) { c.fillStyle = `rgba(${R() < 0.5 ? "255,250,235" : "120,100,70"},${0.05 + R() * 0.08})`; c.fillRect(x, y, 17, 9); } if (p.tile > 1) for (let i = 0; i < p.tile * 9; i++) { c.fillStyle = "rgba(110,100,86,.85)"; c.fillRect(R() * W, R() * H * 0.9, 20 + R() * 44, 12 + R() * 28); } }
    for (let i = 0; i < 620; i++) { c.fillStyle = `rgba(${R() < 0.5 ? "255,255,255" : "0,0,0"},${R() * 0.045})`; c.fillRect(R() * W, R() * H, 6 + R() * 34, 4 + R() * 12); }
    if (!fijn) for (let r = 0; r < rows; r++) { c.fillStyle = "rgba(0,0,0,.14)"; c.fillRect(0, (r + 1) * rh - 4, W, 4); c.fillStyle = "rgba(255,255,255,.14)"; c.fillRect(0, (r + 1) * rh - 8, W, 4); }
    if (p.band) { c.fillStyle = p.band; const bh = p.bandH || 0.12; for (let r = 0; r < rows; r++) c.fillRect(0, r * rh + rh * (0.94 - bh), W, rh * bh); }
    each((x, y, w, h, i, r) => { const fr = p.frame || "#2a2a28";
      if (p.arch && r === rows - 1) { const boog = k => { c.beginPath(); c.moveTo(x - k, y + h + 12); c.lineTo(x - k, y + 20); c.arc(x + w / 2, y + 20, w / 2 + k, Math.PI, 0); c.lineTo(x + w + k, y + h + 12); c.fill(); }; c.fillStyle = "rgba(255,255,255,.18)"; boog(8); c.fillStyle = "rgba(0,0,0,.28)"; boog(3); const gr = c.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, "#1f1b16"); gr.addColorStop(1, "#453d31"); c.fillStyle = gr; boog(0); return; }
      if (!fijn) { c.fillStyle = "rgba(255,255,255,.2)"; c.fillRect(x - q * 4, y - q * 4, w + q * 8, h + q * 7); c.fillStyle = "rgba(0,0,0,.2)"; c.fillRect(x - q * 1.6, y - q * 3, w + q * 3.2, q * 2); }
      c.fillStyle = fr; c.fillRect(x - q, y - q, w + q * 2, h + q * 2);
      const gr = c.createLinearGradient(x, y, x + w * 0.35, y + h); gr.addColorStop(0, p.g0 || "#8798a2"); gr.addColorStop(1, p.g1 || "#33403f"); c.fillStyle = gr; c.fillRect(x, y, w, h);
      if (!fijn && R() < 0.5) { c.fillStyle = `rgba(${R() < 0.6 ? "236,232,218" : "196,176,130"},.5)`; c.fillRect(x, y, w * 0.2, h); c.fillRect(x + w * 0.8, y, w * 0.2, h); }
      if (!fijn && R() < 0.35) { c.fillStyle = "rgba(236,234,224,.35)"; c.fillRect(x, y, w, h * (0.2 + R() * 0.3)); }
      c.fillStyle = fr; if (p.mull || !fijn) { c.fillRect(x + w / 2 - q * 0.5, y, q, h); } if (!fijn && h > w * 0.8) c.fillRect(x, y + h * 0.3, w, q);
      if (!fijn) { c.fillStyle = "rgba(255,255,255,.3)"; c.fillRect(x - q * 4, y + h + q, w + q * 8, q * 2); c.fillStyle = "rgba(0,0,0,.24)"; c.fillRect(x - q * 4, y + h + q * 3, w + q * 8, q * 1.6); } }); });
  const em = tex(W / 2, H / 2, c => { c.scale(0.5, 0.5); c.fillStyle = "#000"; c.fillRect(0, 0, W, H); each((x, y, w, h, i, r) => { if (on[i] && !(p.arch && r === rows - 1)) { c.fillStyle = i % 3 ? "#e9b765" : "#cfd8d0"; c.fillRect(x, y, w, h); c.fillStyle = "rgba(60,30,0,.35)"; c.fillRect(x + w / 2 - 1, y, 2, h); } }); });
  return { map, em };
}
// plint en daklijst om een blok: dezelfde steen, een tint donkerder of lichter
export const lijstwerk = (add, box, mat, w, h, d, x, z) => { if (h < 4.5 || h > 34 || Math.min(w, d) < 2) return; const a = mat(0x857d6e), b = mat(0xa59d8c); add(box(w + 0.14, 0.55, d + 0.14, a, x, 0.27, z, false), box(w + 0.42, 0.2, d + 0.42, b, x, h - 0.02, z, false), box(w + 0.22, 0.16, d + 0.22, b, x, h - 0.28, z, false)); };

export function kit(ctx, ox, seed) {
  const { THREE, D, canvasTex, mat, lam, box, cyl, person } = ctx, R = rng(seed);
  const g = new THREE.Group(); g.position.x = ox; D.add(g);
  const K = { g, R, boxes: [], ticks: [], lit: [], figs: [], own: [], spot: {} };
  const add = K.add = (...m) => { m.forEach(q => g.add(q)); return m[0]; };
  K.solid = (x0, x1, z0, z1, y1 = 5) => K.boxes.push({ x0: ox + x0, x1: ox + x1, z0, z1, y0: 0, y1 });
  K.tex = (w, h, d) => { const t = canvasTex(w, h, d); K.own.push(t); return t; };
  K.flat = (m, w, d, x, z, y = 0.02, tint) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), grond(m, w, d, tint)); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.receiveShadow = true; g.add(p); return p; };
  K.roof = mat(0x55534c);
  // gevel: p = { wall, frame, g0, g1, gx, gy, band, mull, lit, tile (tegelraster), arch (arcade op de begane grond) }
  K.facade = (cols, rows, p) => {
    const { map, em } = gevelKaart(K.tex, R, cols, rows, p);
    const m = relief(lam({ map, emissive: 0xffffff, emissiveMap: em, emissiveIntensity: 0, flatShading: false }), "gevel"); K.lit.push([m, 0.95]); return m;
  };
  K.block = (w, h, d, m, x, z, md = m, y = 0) => { const b = box(w, h, d, [md, md, K.roof, K.roof, m, m], x, y + h / 2, z); g.add(b); if (!y) { K.solid(x - w / 2, x + w / 2, z - d / 2, z + d / 2, h); lijstwerk(add, box, mat, w, h, d, x, z); } return b; };
  K.sign = (txt, w, h, x, y, z, ry, bg, fg, font = "bold 40px Arial", glow = 0.9) => {
    const t = K.tex(512, Math.round(512 * h / w), (c, W, H) => { if (bg) { c.fillStyle = bg; c.fillRect(0, 0, W, H); } else c.clearRect(0, 0, W, H); c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle"; let fs = parseInt(font.match(/(\d+)px/)[1], 10); const L = [].concat(txt); do { c.font = font.replace(/\d+px/, fs + "px"); } while (L.some(s => c.measureText(s).width > W * 0.93) && --fs > 8); L.forEach((s, i) => c.fillText(s, W / 2, H * (i + 0.5) / L.length)); });
    const m = lam({ map: t, transparent: !bg, alphaTest: bg ? 0 : 0.3, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0 }); if (glow) K.lit.push([m, glow]);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); s.position.set(x, y, z); s.rotation.y = ry; g.add(s); return s;
  };
  K.lamp = (x, z, h = 4.6) => { add(cyl(0.045, 0.075, h, mat(0x54584f), x, h / 2, z, 10), cyl(0.1, 0.13, 0.7, mat(0x4a4e46), x, 0.35, z, 10), cyl(0.12, 0.06, 0.12, mat(0x4a4e46), x, h - 0.1, z, 10)); const lm = lam({ color: 0xfff0c0, emissive: 0xffd890, emissiveIntensity: 0 }); K.lit.push([lm, 1]); const s = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), lm); s.position.set(x, h + 0.12, z); g.add(s); K.solid(x - 0.1, x + 0.1, z - 0.1, z + 0.1, 4); };
  K.tree = (x, z, bare) => { add(cyl(0.08, 0.15, 2.2, mat(0x5a4c3c), x, 1.1, z, 9), cyl(0.55, 0.55, 0.03, mat(0x5a4c3a), x, 0.035, z, 14)); if (!bare) { const c = crown(1.2, x); c.position.set(x, 2.6, z); c.castShadow = true; g.add(c); K.leaves = (K.leaves || []).concat(c); } K.solid(x - 0.2, x + 0.2, z - 0.2, z + 0.2, 2); };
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
  // E7: auto zonder merk, langs de x-as (neus naar +x): 0 = sedan, 1 = hatchback, 2 = bestelbus
  const glasM = lam({ color: 0x27323a, flatShading: false }), rub = mat(0x1a1a1a), chr = lam({ color: 0xc8cac6, flatShading: false }), kopl = lam({ color: 0xf2ecd8, emissive: 0xfff0c8, emissiveIntensity: 0 }), achl = lam({ color: 0xa82018, emissive: 0xc02018, emissiveIntensity: 0 }); K.lit.push([kopl, 1.2], [achl, 0.8]);
  K.auto = (color, soort = 0) => { const c = new THREE.Group(), lak = lam({ color, flatShading: false });
    const ex = (pts, w, m, z0 = 0) => { const S = new THREE.Shape(); pts.forEach(([a, b], i) => i ? S.lineTo(a, b) : S.moveTo(a, b)); const G = new THREE.ExtrudeGeometry(S, { depth: w - 0.08, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1 }); G.translate(0, 0, -w / 2 + 0.04 + z0); const q = new THREE.Mesh(G, m); q.castShadow = true; c.add(q); };
    const L = soort === 2 ? 3.3 : soort ? 2.9 : 3.35, a = -L / 2, b = L / 2;
    if (soort === 2) { ex([[a, 0.26], [b, 0.26], [b, 0.62], [b - 0.14, 0.8], [b - 0.42, 1.34], [a, 1.38]], 1.36, lak); [-1, 1].forEach(k => c.add(box(0.46, 0.36, 0.02, glasM, b - 0.68, 1.04, k * 0.69, false), box(L * 0.42, 0.3, 0.02, glasM, -0.35, 1.06, k * 0.69, false))); const v = box(0.03, 0.5, 1.16, glasM, b - 0.25, 1.04, 0, false); v.rotation.z = 0.46; c.add(v); }
    else { const kr = soort ? a + 0.06 : a + 0.62; ex([[a, 0.28], [b, 0.28], [b, 0.5], [b - 0.1, 0.6], [b - 0.95, 0.68], [a + 0.1, 0.7], [a, 0.6]], 1.3, lak); ex([[kr, 0.66], [b - 0.92, 0.66], [b - 1.36, 1.08], [kr + (soort ? 0.3 : 0.42), 1.1]], 1.12, glasM); ex([[kr + (soort ? 0.26 : 0.38), 1.07], [b - 1.34, 1.05], [b - 1.4, 1.13], [kr + (soort ? 0.36 : 0.46), 1.15]], 1.14, lak); const mid = (kr + b - 1.0) / 2; [-1, 1].forEach(k => c.add(box(0.06, 0.42, 0.03, lak, mid, 0.88, k * 0.565, false))); }
    [a + 0.55, b - 0.6].forEach(x => [-1, 1].forEach(k => { const r = cyl(0.27, 0.27, 0.16, rub, x, 0.27, k * 0.6, 16), n = cyl(0.13, 0.13, 0.17, chr, x, 0.27, k * 0.605, 12); r.rotation.x = n.rotation.x = Math.PI / 2; c.add(r, n); }));
    [a - 0.02, b + 0.02].forEach(x => c.add(box(0.07, 0.09, 1.3, chr, x, 0.37, 0, false))); [-0.46, 0.46].forEach(z => c.add(box(0.05, 0.12, 0.2, kopl, b + 0.005, 0.53, z, false), box(0.05, 0.1, 0.22, achl, a - 0.005, 0.54, z, false))); mergeDeep(c); return c; };
  // marktkraam: schraagtafel met kleed, waar en eventueel een luifel
  K.kraam = (x, z, w, d, waar, kleed, luifel) => { const c = new THREE.Group(), h = mat(0x6a5038); c.position.set(x, 0, z); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([p, q]) => c.add(box(0.06, luifel != null ? 1.95 : 0.66, 0.06, h, p * (w / 2 - 0.05), luifel != null ? 0.97 : 0.33, q * (d / 2 - 0.05)))); c.add(box(w, 0.05, d, h, 0, 0.67, 0), box(w + 0.03, 0.34, d + 0.03, lam({ color: kleed, flatShading: false }), 0, 0.52, 0));
    if (waar === "fruit") { const F = [0xe8c43a, 0xd8762a, 0xb8261c, 0x7a9a3a], n = Math.floor(w / 0.5); for (let i = 0; i < n; i++) { c.add(box(0.44, 0.12, d * 0.8, mat(0xa8824c), -w / 2 + 0.25 + i * w / n, 0.75, 0)); for (let k = 0; k < 14; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), lam({ color: F[i % 4], flatShading: false })); if (i % 4 === 0) b.scale.set(0.7, 0.6, 1.9); b.position.set(-w / 2 + 0.12 + i * w / n + (k % 4) * 0.09, 0.83 + (k % 3) * 0.02, -d * 0.32 + Math.floor(k / 4) * d * 0.2); c.add(b); } } }
    else for (let i = 0; i < w * 9; i++) { const q = i % 4, X = (R() - 0.5) * (w - 0.3), Z = (R() - 0.5) * (d - 0.25), k = [0x8a3a3a, 0x3a5a8a, 0xb8a040, 0x5a6a4a, 0xd8d0bc, 0x2a2a2a, 0x7a5a3a][Math.floor(R() * 7)]; c.add(q === 0 ? box(0.2, 0.05, 0.14, mat(k), X, 0.72, Z) : q === 1 ? cyl(0.035, 0.045, 0.16, lam({ color: k, flatShading: false }), X, 0.77, Z, 10) : q === 2 ? cyl(0.09, 0.07, 0.03, lam({ color: 0xe8e2d2, flatShading: false }), X, 0.71, Z, 14) : box(0.12, 0.14, 0.1, mat(k), X, 0.77, Z)); }
    if (luifel != null) { [-1, 1].forEach(q => { const t = box(w + 0.3, 0.03, d * 0.62, lam({ color: luifel, flatShading: false }), 0, 2.05, q * d * 0.28); t.rotation.x = q * 0.32; c.add(t); }); }
    mergeDeep(c); g.add(c); K.solid(x - w / 2, x + w / 2, z - d / 2, z + d / 2, 0.8); return c; };
  // spijlenhek (één vlak met een doorzichtige tekening)
  let spT = null; K.spijlen = (w, h, x, z, ry = 0, color = 0x2a2e2a) => { spT = spT || (() => { const t = K.tex(64, 128, c => { c.clearRect(0, 0, 64, 128); c.fillStyle = "#fff"; [8, 24, 40, 56].forEach(q => { c.fillRect(q - 2.5, 10, 5, 118); c.beginPath(); c.moveTo(q - 6, 14); c.lineTo(q, 0); c.lineTo(q + 6, 14); c.fill(); }); c.fillRect(0, 22, 64, 7); c.fillRect(0, 108, 64, 7); }); t.wrapS = THREE.RepeatWrapping; return t; })(); const geo = new THREE.PlaneGeometry(w, h), u = geo.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * w / 0.55); const p = new THREE.Mesh(geo, lam({ map: spT, color, alphaTest: 0.4, side: THREE.DoubleSide, flatShading: false })); p.position.set(x, h / 2, z); p.rotation.y = ry; p.castShadow = true; g.add(p); return p; };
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
