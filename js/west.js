// ===================== West-Berlijn leeft: feest aan de overkant van de Muur =====================
// Alles wat je vanuit het Oosten over de Muur ziet: dakfeest met dansers, neon op de daken, een kermis met
// reuzenrad en draaimolen, biertuin en Kneipe langs de Muur, lichtbundels, vuurwerk en een reclame-luchtschip.
// Het contrast met de grijze, stille wijk is de bedoeling. Muziek: audio.js westMusic(level).
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const rng = seed => { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
const BULB_COLS = [0xffd36a, 0xff5c9a, 0x5ce1ff, 0x8dff6a, 0xffffff];
const TINTS = [0xffb3d1, 0xb3e6ff, 0xfff0a0, 0xc8ffb0, 0xffc7a0, 0xe0c0ff, 0xffffff, 0xa0ffe8];

// K = { canvasTex, mat, lam }, SUR = uitkomst van buildSurroundings, P = { person, tint }
export function buildWest(D, K, SUR, P) {
  const { canvasTex, mat } = K;
  const R = rng(1989);
  const root = new THREE.Group(); root.name = "west"; D.add(root);
  const people = [];            // { p, kind, y0, ph }
  const spinners = [];          // functies (dt, t)
  const tmp = new THREE.Object3D();
  const basic = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });
  const noCol = o => { o.traverse(c => { c.userData.noCol = true; }); return o; };

  // ---------- lampjesslingers: lampjes langs een doorhangende lijn, per kleur samengevoegd ----------
  const bulbMats = BULB_COLS.map(c => basic(c));
  const wireM = mat(0x222222);
  function garland(pts, sag = 0.5, per = 2.2, parent = root) {
    const geos = BULB_COLS.map(() => []); const wires = []; let k = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], len = a.distanceTo(b), n = Math.max(3, Math.round(len * per));
      for (let j = 0; j <= n; j++) {
        const u = j / n, p = new THREE.Vector3().lerpVectors(a, b, u); p.y -= Math.sin(u * Math.PI) * sag;
        tmp.position.copy(p); tmp.rotation.set(0, 0, 0); tmp.updateMatrix();
        geos[k++ % BULB_COLS.length].push(new THREE.BoxGeometry(0.09, 0.11, 0.09).applyMatrix4(tmp.matrix));
        if (j < n) { const u2 = (j + 1) / n, q = new THREE.Vector3().lerpVectors(a, b, u2); q.y -= Math.sin(u2 * Math.PI) * sag; wires.push(p, q); }
      }
    }
    geos.forEach((g, i) => { if (g.length) parent.add(noCol(new THREE.Mesh(mergeGeometries(g), bulbMats[i]))); });
    parent.add(noCol(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(wires), new THREE.LineBasicMaterial({ color: 0x1a1a1a }))));
  }

  // ---------- neonletters: tekst met gloed op een donker bord ----------
  function neonTex(text, col, w = 256, h = 72) {
    return canvasTex(w, h, (g, W, H) => {
      g.fillStyle = "#120d16"; g.fillRect(0, 0, W, H);
      g.strokeStyle = "rgba(255,255,255,.08)"; g.lineWidth = 2; g.strokeRect(3, 3, W - 6, H - 6);
      g.font = `700 ${Math.round(H * 0.66)}px Oswald, "Arial Narrow", sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
      g.shadowColor = col; g.shadowBlur = 14; g.fillStyle = col; g.fillText(text, W / 2, H / 2 + 2);
      g.shadowBlur = 4; g.fillStyle = "#fff6f0"; g.globalAlpha = 0.55; g.fillText(text, W / 2, H / 2 + 2);
    });
  }
  const signs = [];
  function sign(text, col, w, h, x, y, z, rotY = Math.PI, flicker = false) {
    const m = basic(0xffffff, { map: neonTex(text, col) });
    const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); s.position.set(x, y, z); s.rotation.y = rotY;
    const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, h + 0.1, 0.08), mat(0x1c1c20)); back.position.set(0, 0, -0.06); s.add(back);
    root.add(noCol(s)); if (flicker) { m.userData.live = true; signs.push({ m, t: 0 }); } return s;
  }
  // bord op een dak, met twee poten, naar het Oosten gericht
  function roofSign(f, text, col, flicker) {
    const y = f.h + 0.13, z = f.z - f.w / 2 + 0.35, w = 2.9, h = 0.85;
    [-1, 1].forEach(sx => { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.2, 0.07), mat(0x3a3a3a)); leg.position.set(f.x + sx * 1.1, y + 0.6, z + 0.1); root.add(noCol(leg)); });
    sign(text, col, w, h, f.x, y + 1.5, z, Math.PI, flicker);
  }

  // ---------- figuren: West-Berliners in fellere kleren ----------
  const FIG = ["fig_punk", "fig_vrouw", "fig_burger", "fig_burgeres", "fig_arbeider", "fig_vrouw", "fig_punk", "fig_burgeres"];
  function guest(x, y, z, rotY, kind, i) {
    const p = P.person(0xcc4477, i, FIG[i % FIG.length]); if (!p) return null;
    if (P.tint && p.userData.A) P.tint(p, TINTS[i % TINTS.length]);
    p.position.set(x, y, z); p.rotation.y = rotY; noCol(p); root.add(p);
    const ph = R();
    if (p.userData.A) p.userData.A.play(kind, 0, 0.9 + ph * 0.25, ph);
    p.userData.live = true; people.push({ p, kind, y0: y, ph: ph * 6.28, swap: 3 + R() * 6 });
    return p;
  }

  // ====================== 1. dakfeest op het hoekpand tegenover de Muur ======================
  const club = SUR.front.find(f => f.bx === -1) || SUR.front[Math.floor(SUR.front.length / 2)];
  if (club) {
    const y = club.h + 0.13, x0 = club.x, z0 = club.z, hw = club.w / 2 - 0.15;
    // vloer (houten vlonder) en reling
    const deck = new THREE.Mesh(new THREE.BoxGeometry(club.w - 0.2, 0.06, club.w - 0.2), mat(0x7a5a3a)); deck.position.set(x0, y, z0); root.add(noCol(deck));
    const railM = mat(0xe8e4da); const rg = [];
    [[0, -hw, club.w - 0.3, 0.05], [0, hw, club.w - 0.3, 0.05], [-hw, 0, 0.05, club.w - 0.3], [hw, 0, 0.05, club.w - 0.3]].forEach(([dx, dz, w, d]) => {
      tmp.position.set(x0 + dx, y + 0.95, z0 + dz); tmp.rotation.set(0, 0, 0); tmp.updateMatrix(); rg.push(new THREE.BoxGeometry(w, 0.05, d).applyMatrix4(tmp.matrix));
    });
    for (let a = -hw; a <= hw + 0.01; a += hw / 3) [[a, -hw], [a, hw], [-hw, a], [hw, a]].forEach(([dx, dz]) => { tmp.position.set(x0 + dx, y + 0.48, z0 + dz); tmp.updateMatrix(); rg.push(new THREE.BoxGeometry(0.04, 0.95, 0.04).applyMatrix4(tmp.matrix)); });
    root.add(noCol(new THREE.Mesh(mergeGeometries(rg), railM)));
    // lampjes tussen vier palen
    const ph = 2.4; const c = [[-hw, -hw], [hw, -hw], [hw, hw], [-hw, hw]].map(([dx, dz]) => new THREE.Vector3(x0 + dx, y + ph, z0 + dz));
    c.forEach(v => { const pole = new THREE.Mesh(new THREE.BoxGeometry(0.06, ph, 0.06), mat(0x333333)); pole.position.set(v.x, y + ph / 2, v.z); root.add(noCol(pole)); });
    garland([c[0], c[1], c[2], c[3], c[0]], 0.35); garland([c[0], c[2]], 0.6); garland([c[1], c[3]], 0.6);
    // draaitafel met boxen en knipperende ledjes
    const dj = new THREE.Group(); dj.position.set(x0, y, z0 + hw - 0.5);
    dj.add(new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.85, 0.55), mat(0x26262a))); dj.children[0].position.y = 0.43;
    [-0.95, 0.95].forEach(sx => { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.0, 0.45), mat(0x18181a)); sp.position.set(sx, 0.5, 0); dj.add(sp); const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 10), mat(0x4a4a4a)); cone.rotation.x = Math.PI / 2; cone.position.set(sx, 0.62, -0.24); dj.add(cone); });
    const leds = []; for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.02), basic(BULB_COLS[i % 4])); l.position.set(-0.5 + i * 0.2, 0.7, -0.29); dj.add(l); leds.push(l); } dj.userData.live = true;   // G6: niet samenvoegen
    dj.rotation.y = Math.PI; root.add(noCol(dj));
    guest(x0, y, z0 + hw - 1.1, Math.PI, "dance", 0); // dj
    spinners.push((dt, t) => { const b = Math.floor(t * 4.1); leds.forEach((l, i) => { l.visible = ((b + i * 3) % 5) < 3; }); });
    // dansers, naar het Oosten gekeerd (de Muur, de wachttorens)
    for (let i = 1; i < 7; i++) { const a = i * 2.4, r = 0.35 + (i % 3) * 0.45; guest(x0 + Math.cos(a) * r * 1.6, y, z0 - 0.2 + Math.sin(a) * r, Math.PI + (R() - 0.5) * 1.4, "dance", i); }
    // grote neon aan de voorkant
    sign("TANZBAR", "#ff6a9a", 3.0, 0.8, x0, club.h - 0.9, z0 - club.w / 2 - 0.08, Math.PI, false);
  }

  // ====================== 2. neon op de andere daken van de eerste rij ======================
  const TXT = [["KINO", "#5ce1ff"], ["BAR", "#ffd36a"], ["HOTEL", "#ff6a4f"], ["TANZ", "#c48dff"], ["CAFÉ", "#8dff6a"], ["BIER", "#ffd36a"], ["JAZZ", "#5ce1ff"]];
  let ti = 0;
  (SUR.west || []).filter(f => !(club && f.bx === club.bx && f.bz === 6) && Math.abs(f.bx) <= 10 && (f.bx * 7 + f.bz * 5) % 9 === 0).forEach((f, i) => { const [s, c] = TXT[ti++ % TXT.length]; roofSign({ ...f, w: SUR.cellW }, s, c, false); });

  // ====================== 3. kermis (Rummel) met reuzenrad en draaimolen ======================
  const fair = SUR.fair;
  if (fair) {
    const gravel = new THREE.Mesh(new THREE.PlaneGeometry(10.6, 10.6), mat(0x9a8a6a)); gravel.rotation.x = -Math.PI / 2; gravel.position.set(fair.x, 0.03, fair.z); root.add(noCol(gravel));
    // reuzenrad: rad in het XY-vlak, zodat je het vanuit het Oosten als cirkel ziet
    const WR = 6.2, WY = 7.6, wx = fair.x + 0.8, wz = fair.z + 2.6;
    const wheel = new THREE.Group(); wheel.userData.live = true; wheel.position.set(wx, WY, wz); root.add(noCol(wheel));
    const steel = mat(0xf2efe6);
    [-0.55, 0.55].forEach(dz => { const rim = new THREE.Mesh(new THREE.TorusGeometry(WR, 0.08, 4, 36), steel); rim.position.z = dz; wheel.add(rim);
      for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; const sp = new THREE.Mesh(new THREE.BoxGeometry(0.06, WR, 0.06), steel); sp.position.set(Math.cos(a) * WR / 2, Math.sin(a) * WR / 2, dz); sp.rotation.z = a - Math.PI / 2; wheel.add(sp); } });
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.4, 10), mat(0xc42a1f)); hub.rotation.x = Math.PI / 2; wheel.add(hub);
    // lampjes op de rand: twee groepen die om beurten oplichten (looplicht)
    const chase = [basic(0xffd36a), basic(0xff5c9a)]; const cg = [[], []];
    for (let k = 0; k < 36; k++) { const a = k / 36 * Math.PI * 2; [-0.55, 0.55].forEach(dz => { tmp.position.set(Math.cos(a) * WR, Math.sin(a) * WR, dz); tmp.rotation.set(0, 0, 0); tmp.updateMatrix(); cg[k % 2].push(new THREE.BoxGeometry(0.14, 0.14, 0.14).applyMatrix4(tmp.matrix)); }); }
    cg.forEach((g, i) => wheel.add(new THREE.Mesh(mergeGeometries(g), chase[i])));
    // gondels hangen recht: elk frame terugdraaien
    const gondolas = []; const gCols = [0xc42a1f, 0x2a62b8, 0xe3b52a, 0x2f8a3e, 0xe26aa8, 0xff7a1c];
    for (let k = 0; k < 12; k++) { const g = new THREE.Group(); const cab = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.75, 0.8), mat(gCols[k % gCols.length])); cab.position.y = -0.55; g.add(cab); const rf = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.08, 0.9), mat(0xf2efe6)); rf.position.y = -0.14; g.add(rf); const hang = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.3, 0.04), steel); hang.position.y = -0.02; g.add(hang); root.add(noCol(g)); gondolas.push({ g, a: k / 12 * Math.PI * 2 }); }
    // A-bok aan beide kanten
    const legG = []; [-1.1, 1.1].forEach(dz => [-1, 1].forEach(sx => { const len = Math.hypot(3.4, WY); tmp.position.set(wx + sx * 1.7, WY / 2, wz + dz); tmp.rotation.set(0, 0, sx * Math.atan2(3.4, WY)); tmp.updateMatrix(); legG.push(new THREE.BoxGeometry(0.16, len, 0.16).applyMatrix4(tmp.matrix)); }));
    root.add(noCol(new THREE.Mesh(mergeGeometries(legG), mat(0xd6d2c6))));
    spinners.push((dt, t) => {
      wheel.rotation.z += dt * 0.16;
      gondolas.forEach(o => { const a = o.a + wheel.rotation.z; o.g.position.set(wx + Math.cos(a) * WR, WY + Math.sin(a) * WR, wz); o.g.rotation.z = Math.sin(t * 1.3 + o.a) * 0.05; });
      const on = Math.floor(t * 3) % 2; chase[0].color.setHex(on ? 0xffe9a0 : 0x6a5020); chase[1].color.setHex(on ? 0x5a1830 : 0xff7ab0);
    });
    sign("RIESENRAD", "#ffd36a", 3.4, 0.8, wx, 1.6, wz - 1.6, Math.PI);

    // draaimolen: gestreept dak, paardjes die op en neer gaan
    const cx = fair.x - 2.6, cz = fair.z - 2.4;
    const car = new THREE.Group(); car.userData.live = true; car.position.set(cx, 0, cz); root.add(noCol(car));
    const stripe = canvasTex(128, 32, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#f4efe2" : "#d0262c"; g.fillRect(i * w / 16, 0, w / 16 + 1, h); } g.fillStyle = "#e3b52a"; g.fillRect(0, h - 5, w, 5); });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.4, 0.35, 16), mat(0x6a3a7a)); base.position.y = 0.18; car.add(base);
    const spin = new THREE.Group(); car.add(spin);
    const roofC = new THREE.Mesh(new THREE.ConeGeometry(2.7, 1.3, 16, 1, true), mat(0xffffff, { map: stripe, side: THREE.DoubleSide })); roofC.position.y = 3.35; spin.add(roofC);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.7, 0.35, 16, 1, true), mat(0xffffff, { map: stripe, side: THREE.DoubleSide })); band.position.y = 2.55; spin.add(band);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.4, 8), mat(0xe3b52a)); pole.position.y = 1.5; spin.add(pole);
    const horses = []; const hCols = [0xf4efe2, 0x3a2a1a, 0xc9a26a, 0xf4efe2, 0x7a4a2a, 0xe8d8c0, 0x3a2a1a, 0xc9a26a];
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; const h = new THREE.Group(); h.position.set(Math.cos(a) * 1.8, 0, Math.sin(a) * 1.8); h.rotation.y = -a;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 5), mat(0xe3b52a)); rod.position.y = 1.55; h.add(rod);
      const hm = mat(hCols[k]); const body = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.32, 0.8), hm); const head = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.4, 0.22), hm); head.position.set(0, 0.25, 0.42); head.rotation.x = 0.4; const hb = new THREE.Group(); hb.add(body, head); hb.position.y = 1.0; h.add(hb); spin.add(h); horses.push(hb); }
    const cbulbs = []; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; tmp.position.set(Math.cos(a) * 2.72, 2.38, Math.sin(a) * 2.72); tmp.rotation.set(0, 0, 0); tmp.updateMatrix(); cbulbs.push(new THREE.BoxGeometry(0.12, 0.12, 0.12).applyMatrix4(tmp.matrix)); }
    spin.add(new THREE.Mesh(mergeGeometries(cbulbs), bulbMats[0]));
    spinners.push((dt, t) => { spin.rotation.y += dt * 0.7; horses.forEach((h, k) => { h.position.y = 1.0 + Math.sin(t * 2.4 + k * 1.6) * 0.22; }); });

    // kraampjes met gestreepte luifel
    [["LOSE", "#ff5c9a"], ["IMBISS", "#ffd36a"], ["SCHIESSEN", "#5ce1ff"]].forEach(([s, c], i) => {
      const bx = fair.x - 4.2 + i * 2.6, bz = fair.z + 4.2; const b = new THREE.Group(); b.position.set(bx, 0, bz);
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.0, 1.4), mat([0xe8dcc0, 0xc9d6df, 0xe4c4b0][i])); body.position.y = 1.0; b.add(body);
      const aw = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 1.0), mat(0xffffff, { map: stripe })); aw.position.set(0, 2.0, -0.8); aw.rotation.x = -0.35; b.add(aw);
      const counter = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.9, 0.2), mat(0x5a3a22)); counter.position.set(0, 0.45, -0.72); b.add(counter);
      root.add(noCol(b)); sign(s, c, 1.9, 0.45, bx, 2.45, bz - 0.72, Math.PI);
    });
    garland([new THREE.Vector3(fair.x - 5, 3.2, fair.z - 4.6), new THREE.Vector3(fair.x + 5, 3.2, fair.z - 4.6), new THREE.Vector3(fair.x + 5, 3.2, fair.z + 3.4), new THREE.Vector3(fair.x - 5, 3.2, fair.z + 3.4), new THREE.Vector3(fair.x - 5, 3.2, fair.z - 4.6)], 0.5);
    [[-5, -4.6], [5, -4.6], [5, 3.4], [-5, 3.4]].forEach(([dx, dz]) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.2, 0.08), mat(0x333333)); p.position.set(fair.x + dx, 1.6, fair.z + dz); root.add(noCol(p)); });
    for (let i = 0; i < 9; i++) guest(fair.x - 4 + R() * 8, 0, fair.z - 4 + R() * 3, R() * 6.28, ["talk", "idle", "cheer"][i % 3], i + 3);
  }

  // ====================== 4. biertuin en Kneipe-terras langs de Muur (West) ======================
  const zW = SUR.Z.wall;
  function terrace(xa, xb, zc, name, col, n) {
    const umb = canvasTex(64, 16, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#f4efe2" : col; g.fillRect(i * w / 8, 0, w / 8 + 1, h); } });
    const wood = mat(0x8a6a44), tg = [];
    const tables = Math.max(1, Math.round((xb - xa) / 4));
    for (let i = 0; i < tables; i++) {
      const x = xa + (i + 0.5) * (xb - xa) / tables;
      [[0, 0.75, 0, 1.9, 0.06, 0.75], [0, 0.42, -0.62, 1.9, 0.05, 0.28], [0, 0.42, 0.62, 1.9, 0.05, 0.28], [-0.8, 0.37, 0, 0.06, 0.74, 0.6], [0.8, 0.37, 0, 0.06, 0.74, 0.6]].forEach(([dx, y, dz, w, h, d]) => { tmp.position.set(x + dx, y, zc + dz); tmp.rotation.set(0, 0, 0); tmp.updateMatrix(); tg.push(new THREE.BoxGeometry(w, h, d).applyMatrix4(tmp.matrix)); });
      if (i % 2 === 0) { const u = new THREE.Group(); u.position.set(x, 0, zc); const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 5), mat(0xdddddd)); pl.position.y = 1.2; const cn = new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.55, 8, 1, true), mat(0xffffff, { map: umb, side: THREE.DoubleSide })); cn.position.y = 2.5; u.add(pl, cn); root.add(u); }
      // bierpullen op tafel
      for (let k = 0; k < 3; k++) { const g = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 6), basic(0xf2c040)); g.position.set(x - 0.6 + k * 0.6, 0.86, zc + (k % 2 ? 0.15 : -0.15)); root.add(noCol(g)); }
      // gasten: staan en praten, proosten, een paar dansen
      for (let k = 0; k < 3; k++) { const side = k % 2 ? 1 : -1; guest(x - 0.6 + k * 0.6, 0, zc + side * 0.95, side > 0 ? Math.PI : 0, k === 2 ? "cheer" : "talk", i * 3 + k); }
    }
    root.add(new THREE.Mesh(mergeGeometries(tg), wood));
    const poles = [xa - 0.6, (xa + xb) / 2, xb + 0.6].map(x => new THREE.Vector3(x, 2.9, zc - 1.6));
    const poles2 = [xa - 0.6, (xa + xb) / 2, xb + 0.6].map(x => new THREE.Vector3(x, 2.9, zc + 1.6));
    [...poles, ...poles2].forEach(v => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.9, 0.07), mat(0x333333)); p.position.set(v.x, 1.45, v.z); root.add(p); });
    garland(poles, 0.4); garland(poles2, 0.4); garland([poles[0], poles2[0]], 0.3); garland([poles[2], poles2[2]], 0.3);
    sign(name, "#ffd36a", 2.6, 0.6, xb + 1.6, 2.4, zc - 0.4, -Math.PI / 2 - 0.6);
    for (let k = 0; k < 2; k++) guest(xb + 0.4, 0, zc - 0.6 + k * 1.0, Math.PI, "dance", 20 + k);
  }
    terrace(-33, -23, zW + 4.0, "KNEIPE", "#c42a1f", 2);

  // ====================== 5. gewoon stadsleven in heel West-Berlijn ======================
  const CW = SUR.cellW || 3.75, CS = (SUR.west && SUR.west.length > 1) ? Math.abs(SUR.west[1].z - SUR.west[0].z) : 9.5;
  const blocks = (SUR.west || []).filter(b => Math.abs(b.bx) <= 9);
  const pick = (n, seed) => { const r = rng(seed), out = [], used = new Set(); for (let k = 0; k < n * 4 && out.length < n; k++) { const b = blocks[Math.floor(r() * blocks.length)]; if (!b || used.has(b)) continue; used.add(b); out.push(b); } return out; };
  // lichtreclame boven de winkels, aan de straatkant (−z)
  const SHOPS = [["APOTHEKE", "#7dff6a"], ["IMBISS", "#ffd36a"], ["EIS-CAFÉ", "#ff9ac4"], ["LOTTO", "#ffd36a"], ["KINO", "#5ce1ff"], ["BÜCHER", "#ffffff"], ["BAR", "#ff6a4f"], ["DROGERIE", "#5ce1ff"], ["PIZZERIA", "#ff6a4f"], ["SCHALLPLATTEN", "#c48dff"], ["BÄCKEREI", "#ffd36a"], ["RESTAURANT", "#ffffff"]];
  pick(26, 77).forEach((b, i) => { const [t, c] = SHOPS[i % SHOPS.length], sd = i % 2 ? -1 : 1; sign(t, c, Math.min(2.6, 0.9 + t.length * 0.14), 0.4, b.x + (i % 4 < 2 ? 0.7 : -0.7), 2.25, b.z + sd * (CW / 2 + 0.08), sd < 0 ? Math.PI : 0, false); });
  // terrasjes op de stoep: tafeltje, parasol, lampjes, gasten
  function cafe(x, z, col, i) {
    const umb = canvasTex(64, 16, (g, w, h) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? "#f4efe2" : col; g.fillRect(k * w / 8, 0, w / 8 + 1, h); } });
    [-0.75, 0.75].forEach((dx, k) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 10), mat(0xe8e4da)); t.position.set(x + dx, 0.72, z); root.add(noCol(t)); const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 5), mat(0x555555)); leg.position.set(x + dx, 0.36, z); root.add(noCol(leg));
      const u = new THREE.Group(); u.position.set(x + dx, 0, z); const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.1, 5), mat(0xdddddd)); pl.position.y = 1.05; const cn = new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.35, 8, 1, true), mat(0xffffff, { map: umb, side: THREE.DoubleSide })); cn.position.y = 2.15; u.add(pl, cn); root.add(noCol(u));
      guest(x + dx + 0.35, 0, z - 0.25, -Math.PI / 2 - 0.4, k ? "talk" : "idle", i * 2 + k); });
    garland([new THREE.Vector3(x - 1.6, 2.4, z - 0.6), new THREE.Vector3(x + 1.6, 2.4, z - 0.6)], 0.25);
  }
  pick(10, 4242).forEach((b, i) => cafe(b.x, b.z + (i % 2 ? -1 : 1) * (CW / 2 + 0.75), ["#c42a1f", "#2f8a3e", "#2a62b8", "#e3b52a"][i % 4], 40 + i));
  // wandelaars op de stoepen van de oost-weststraten
  const movers = [];
  for (let i = 0; i < 18; i++) {
    const row = 6 + (i % 6), z = (SUR.westZ0 || F0Z()) + (row - 6) * CS - CW / 2 - 0.55 - (i % 2) * 0.35;
    const p = guest(-40 + ((i * 37) % 80), 0, z, 0, "walk", 60 + i); if (!p) continue;
    const o = people.pop(); movers.push({ p, dir: i % 3 ? 1 : -1, speed: 0.55 + (i % 4) * 0.12 }); p.userData.A && p.userData.A.play("walk", 0, 1, (i % 5) / 5);
  }
  // auto's in kleuren die je in het Oosten niet ziet
  const cars = [];
  const carCols = [0xd42a1f, 0xf2c230, 0xf4f1ea, 0x3a7ad8, 0x2f8a3e, 0xff7a1c, 0x1d1d1d, 0x8ab0d8];
  for (let i = 0; i < 10 && P.car; i++) {
    const c = P.car(); if (!c) break; c.scale.setScalar(0.5); c.traverse(o => { if (o.isMesh && o.material.userData && o.material.userData.paint) o.material.color.setHex(carCols[i % carCols.length]); });
    const row = 6 + (i % 5), dir = i % 2 ? 1 : -1, zc = (SUR.westZ0 || F0Z()) + (row - 6) * CS + CS / 2 + dir * 0.75;
    c.position.set(-45 + ((i * 23) % 90), 0, zc); c.rotation.y = dir > 0 ? 0 : Math.PI; c.userData.live = true; root.add(noCol(c)); cars.push({ c, dir, speed: 3 + (i % 3) });
  }
  function F0Z() { return SUR.front.length ? SUR.front[0].z : SUR.Z.wall + 12; }
  const fw = [];

  // ====================== update ======================
  let flick = 0;
  // E7: in 1961–62 is er aan de overkant geen kermis en geen neon; er staan mensen op trappen en stoelen te zwaaien
  const g61 = new THREE.Group(), kijk = []; D.add(g61);
  if (P.person) [[-20.4, 0], [-19.6, 1], [-6.3, 2], [7.6, 3], [8.5, 0], [26, 1]].forEach(([x, i]) => { const p = P.person([0x5a5048, 0x44505a, 0x6a5a48, 0x3f4a40][i], 60 + i, ["fig_burger", "fig_burgeres", "fig_vrouw", "fig_arbeider"][i]), y = 1.9 + (i % 2) * 0.25, z = SUR.Z.wall + 1.5; p.position.set(x, y, z); p.rotation.y = Math.PI + (i - 1.5) * 0.15; g61.add(p); kijk.push(p); if (p.userData.A) p.userData.A.play(i % 2 ? "idle" : "talk", 0, 1, i * 0.27);
    const h = mat(0x6a5238); [-0.28, 0.28].forEach(k => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, y + 0.1, 0.06), h); l.position.set(x + k, y / 2, z + 0.12); g61.add(l); }); for (let s = 0.3; s < y; s += 0.32) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.05, 0.16), h); t.position.set(x, s, z + 0.1); g61.add(t); } const pl = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.4), h); pl.position.set(x, y - 0.02, z); g61.add(pl); });
  noCol(g61); SUR.onEra.push(ch => { root.visible = ch >= 2; g61.visible = ch < 2; });
  return {
    group: root,
    // geeft het aantal vuurwerkknallen in dit frame terug (voor het geluid)
    update(dt, t) {
      if (!root.visible) { if (g61.visible) kijk.forEach(p => p.userData.A && p.userData.A.update(dt)); return 0; }
      spinners.forEach(f => f(dt, t));
      people.forEach(o => { const A = o.p.userData.A; if (!A) return;
        if (o.kind === "dance") o.p.position.y = o.y0 + Math.abs(Math.sin(t * 6.4 + o.ph)) * 0.06;
        else { o.swap -= dt; if (o.swap < 0) { o.swap = 3 + Math.random() * 6; const r = Math.random(); A.play(r < 0.2 ? "cheer" : r < 0.6 ? "talk" : "idle", 0.4); } }
        A.update(dt); });
      flick -= dt; if (flick < 0) { flick = 0.05 + Math.random() * 0.25; signs.forEach(s => { s.m.color.setScalar(Math.random() < 0.18 ? 0.25 : 1); }); }
      movers.forEach(m => { const x = m.p.position.x + m.dir * m.speed * dt; if (x > 50 || x < -50) { m.dir = -m.dir; } else m.p.position.x = x; m.p.rotation.y = m.dir > 0 ? Math.PI / 2 : -Math.PI / 2; const A = m.p.userData.A; if (A) { A.play("walk", 0.3, m.speed / 0.85); A.update(dt); } });
      cars.forEach(o => { o.c.position.x += o.dir * o.speed * dt; if (o.c.position.x > 60) o.c.position.x = -60; if (o.c.position.x < -60) o.c.position.x = 60; });
      let booms = 0;
      fw.forEach(f => {
        f.t += dt;
        if (f.t < 0) { f.pts.visible = false; return; }
        if (!f.pts.visible) { f.pts.visible = true; booms++; f.o.set(-55 + Math.random() * 110, 18 + Math.random() * 9, F0Z() + 6 + Math.random() * 34); f.pts.material.color.setHex(BULB_COLS[Math.floor(Math.random() * BULB_COLS.length)]); }
        const k = f.t, a = f.pts.geometry.attributes.position;
        for (let i = 0; i < f.n; i++) { const d = f.dirs[i]; a.array[i * 3] = f.o.x + d.x * k * 5; a.array[i * 3 + 1] = f.o.y + d.y * k * 5 - k * k * 0.9; a.array[i * 3 + 2] = f.o.z + d.z * k * 5; }
        a.needsUpdate = true; f.pts.material.opacity = Math.max(0, 1 - k / 2.2);
        if (k > 2.3) f.t = -(3 + Math.random() * 9);
      });
      return booms;
    },
  };
}
