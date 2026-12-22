// ===================== Omgeving van de wijk: stad rondom, de Muur (Grenzmauer 75), West-Berlijn =====================
// Alles hier is goedkoop: gebouwen buiten de speelwijk worden per materiaal samengevoegd tot een paar meshes.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

import { relief, photoMat } from "./photo.js";   // E7

const rng = seed => { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };

// K = gereedschap uit world.js: { canvasTex, mat, lam, facadeOld, facadeWBS, CELL }
export function buildSurroundings(D, K) {
  const { canvasTex, mat, lam, CELL } = K;
  const era = [];   // E7: wat er per Akte wisselt: ch => …
  const out = { roofMats: [], groundMats: [], segs: [], gapSegs: [], lamps: [], WALL_Z: 3.4 * CELL };

  // ---------- straatraster op de grond, tot in de mist ----------
  // één tegel = één cel; straat (kinderkopjes) en stoep langs twee randen, blokbinnenterrein in het midden
  const N = 46, SZ = N * CELL;
  const tile = canvasTex(64, 64, (g, w, h) => {
    const r = rng(77);
    g.fillStyle = "#3e3b35"; g.fillRect(0, 0, w, h);                                   // binnenterrein (onder de gebouwen)
    const band = (a, b, col, n) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w, v = y / h; const du = Math.min(u, 1 - u), dv = Math.min(v, 1 - v); if ((du >= a && du < b) || (dv >= a && dv < b)) { const k = n ? (r() * 18 - 9) : 0; g.fillStyle = col(k); g.fillRect(x, y, 1, 1); } } };
    band(0.13, 0.215, k => `rgb(${130 + k},${126 + k},${116 + k})`, true);           // stoep
    band(0, 0.13, k => `rgb(${74 + k},${72 + k},${68 + k})`, true);                    // straat
    g.fillStyle = "rgba(20,20,18,.35)"; for (let i = 0; i < w; i += 3) { g.fillRect(i, Math.round(h * 0.13), 1, 1); g.fillRect(Math.round(w * 0.13), i, 1, 1); g.fillRect(i, Math.round(h * 0.87), 1, 1); g.fillRect(Math.round(w * 0.87), i, 1, 1); }
  }, 1);
  tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(N, N); tile.offset.set(0.5, 0.5);
  const groundMat = mat(0xffffff, { map: tile });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(SZ, SZ), groundMat); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.005; ground.receiveShadow = true; D.add(ground);
  out.ground = ground; out.groundMat = groundMat;

  // ---------- blokken rondom (Oost) ----------
  const roof = mat(0x3c3833); out.roofMats.push(roof);
  const eastCols = [0x8c8577, 0x7d776c, 0x9a9182, 0x857a68, 0x6f6a62, 0xa0957f];
  const eastTex = [];
  for (let i = 0; i < 6; i++) eastTex.push(mat(0xffffff, { map: K.facadeOld(eastCols[i], 4 + (i % 3), 5, 2000 + i * 41, i % 3 === 0 ? ["HO", "FRISEUR", "KOHLEN"][i % 3] : null) }));
  const wbsTex = [mat(0xffffff, { map: K.facadeWBS(0xbdb6a2, 11, 6, 501, "#b8642e") }), mat(0xffffff, { map: K.facadeWBS(0xa9ae9e, 11, 6, 777, "#6f8a4a") })];
  const westCols = ["#e7d8b0", "#c9d6df", "#e4c4b0", "#d0d9c0", "#f0e4cc", "#d9c8d8"];
  const westTex = westCols.map((c, i) => mat(0xffffff, { map: facadeWest(canvasTex, c, 4 + (i % 3), 3100 + i * 17, true) }));
  { const later = westTex.map(m => m.map), toen = ["#b9ae98", "#a8a498", "#b0a08c", "#a9a894", "#bdb4a0", "#a69c94"].map((c, i) => facadeWest(canvasTex, c, 4 + (i % 3), 3100 + i * 17, false)); era.push(ch => westTex.forEach((m, i) => { m.map = ch < 2 ? toen[i] : later[i]; m.needsUpdate = true; })); }   // E7: Wedding in 1961: grauw stucwerk, kleine winkels, geen luifels en geen neon
  const parts = new Map(); // materiaal -> [geometrie]
  const parts1 = new Map(), parts2 = new Map();   // E7: 1 = alleen Akte I, 2 = vanaf Akte II
  const add = (m, geo, P = parts) => { if (!P.has(m)) P.set(m, []); P.get(m).push(geo); };
  const tmp = new THREE.Object3D();
  function block(x, z, w, d, h, m, rotY = 0, wanneer = 0) {
    const P = wanneer === 1 ? parts1 : wanneer === 2 ? parts2 : parts;
    tmp.position.set(x, h / 2, z); tmp.rotation.set(0, rotY, 0); tmp.scale.set(1, 1, 1); tmp.updateMatrix();
    add(m, new THREE.BoxGeometry(w, h, d).applyMatrix4(tmp.matrix), P);
    tmp.position.set(x, h + 0.06, z); tmp.updateMatrix(); add(roof, new THREE.BoxGeometry(w + 0.12, 0.14, d + 0.12).applyMatrix4(tmp.matrix), P);
  }
  const R = rng(4242);
  const W = 3.75; // zelfde maat als de blokken in de speelwijk
  for (let bx = -11; bx <= 11; bx++) for (let bz = -11; bz <= 2; bz++) {
    if (Math.abs(bx) <= 5 && bz >= -2) continue;              // speelwijk zelf
    if (bx >= -6 && bx <= -4 && bz >= -7 && bz <= -5) continue; // ruimte rond de tv-toren
    const x = bx * CELL, z = bz * CELL; const r = R();
    if (r < 0.06) continue;                                      // braakliggend
    if ((bx > 5 && bz < -4 && r < 0.45) || (bx < -7 && bz < -6 && r < 0.3)) { block(x, z, W, 2.6, 11 * 1.13 + 0.3, wbsTex[(bx + bz + 30) % 2], (bx + bz) % 2 ? 0 : Math.PI / 2, 2); block(x, z, W, W, 5.0, eastTex[(bx + bz + 60) % 6], 0, 1); continue; } // Plattenbau
    const fl = 4 + Math.floor(R() * 3);
    block(x, z, W, W, fl * 1.15 + 0.4, eastTex[Math.floor(R() * eastTex.length)], Math.floor(R() * 4) * Math.PI / 2);
    // schoorstenen
    for (let k = 0; k < 2; k++) { tmp.position.set(x + (R() - 0.5) * 2.4, fl * 1.15 + 0.9, z + (R() - 0.5) * 2.4); tmp.rotation.set(0, 0, 0); tmp.updateMatrix(); add(roof, new THREE.BoxGeometry(0.32, 1, 0.32).applyMatrix4(tmp.matrix)); }
  }
  // ---------- West-Berlijn (Wedding) achter de Muur ----------
  // kermis (Rummel) op twee blokken vrijhouden; daken van de eerste rij onthouden voor west.js (feest, neon)
  out.fair = { x: 3.5 * CELL, z: Math.ceil((out.WALL_Z + 12) / CELL) * CELL + 4.5 * CELL };
  out.west = []; out.westZ0 = Math.ceil((out.WALL_Z + 12) / CELL) * CELL; out.cellW = W;
  out.front = [];
  const WZ0 = Math.ceil((out.WALL_Z + 12) / CELL) * CELL;   // eerste rij West: een straat achter de Grenzmauer, op het grondraster
  const wz = bz => WZ0 + (bz - 6) * CELL;
  for (let bx = -11; bx <= 11; bx++) for (let bz = 6; bz <= 12; bz++) {
    const x = bx * CELL, z = wz(bz); let fl = 4 + Math.floor(R() * 3);
    const skip = R() < 0.08;
    if ((bx === 3 || bx === 4) && (bz === 10 || bz === 11)) continue;
    if (bx === -1 && bz === 6) fl = 5; // dakterras met feest
    else if (skip) continue;
    const h = fl * 1.15 + 0.4;
    block(x, z, W, W, h, westTex[Math.floor(R() * westTex.length)], bz === 6 ? Math.PI : Math.floor(R() * 4) * Math.PI / 2);
    if (bz === 6) out.front.push({ bx, x, z, h, w: W });
    out.west.push({ bx, bz, x, z, h });
  }
  [parts, parts1, parts2].forEach((P, i) => { const G = i ? new THREE.Group() : D; P.forEach((geos, m) => { const me = new THREE.Mesh(mergeGeometries(geos, false), m); me.receiveShadow = true; me.castShadow = false; G.add(me); geos.forEach(g => g.dispose()); }); if (i) { D.add(G); era.push(ch => { G.visible = i === 1 ? ch < 2 : ch >= 2; }); } });

  // neon aan de eerste rij in het Westen (naar de Muur gericht)
  const neonG = new THREE.Group(); D.add(neonG); era.push(ch => { neonG.visible = ch >= 2; });
  const neonCols = [0xff4f8a, 0x4fd7ff, 0xffd54f, 0x7dff6a];
  for (let i = -5; i <= 5; i++) { const n = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.5, 0.08), lam({ color: neonCols[(i + 8) % 4], emissive: neonCols[(i + 8) % 4], emissiveIntensity: 0.9 })); n.position.set(i * CELL * 2 + (i % 2) * CELL, 4.6 + (i % 3) * 0.8, WZ0 - W / 2 - 0.06); neonG.add(n); }

  // ---------- de grens ----------
  const WZ = out.WALL_Z;                       // grenslijn ±22
  const Z_HINT = WZ - 3.3, Z_FENCE = WZ - 1.9, Z_LIGHT = WZ - 0.5, Z_ROAD = WZ + 1.3, Z_SAND = WZ + 3.9, Z_WALL = WZ + 6;
  const g = new THREE.Group(); D.add(g); out.group = g;
  // ondergrond: hele strook tussen de muren, met zand, Kolonnenweg (Lochbetonplatten) en een sloot
  const sand = canvasTex(64, 64, (c, w, h) => { const r = rng(9); c.fillStyle = "#c2b493"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 2) { c.fillStyle = `rgba(120,105,80,${0.12 + r() * 0.12})`; c.fillRect(0, y, w, 1); } for (let i = 0; i < 80; i++) { c.fillStyle = "rgba(90,80,60,.25)"; c.fillRect(r() * w, r() * h, 1, 1); } }, 1);
  sand.wrapS = sand.wrapT = THREE.RepeatWrapping; sand.repeat.set(60, 2);
  const slab = canvasTex(64, 32, (c, w, h) => { c.fillStyle = "#8f8c84"; c.fillRect(0, 0, w, h); c.fillStyle = "#57554f"; for (let y = 3; y < h; y += 6) for (let x = 3; x < w; x += 6) c.fillRect(x, y, 3, 3); c.fillStyle = "#6c6a63"; c.fillRect(0, 0, w, 1); c.fillRect(0, 0, 1, h); }, 1);
  slab.wrapS = slab.wrapT = THREE.RepeatWrapping; slab.repeat.set(60, 1);
  const grass = mat(0x5d5f45); out.groundMats.push(grass);
  const flat = (w, d, m, x, z, y) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); s.rotation.x = -Math.PI / 2; s.position.set(x, y, z); s.receiveShadow = true; g.add(s); return s; };
  flat(SZ, Z_WALL - Z_HINT + 0.6, grass, 0, (Z_WALL + Z_HINT) / 2, 0.035);                 // dekt het straatraster af
  const keep = g.children.length;   // R4: alles hierna is de grens van na 1975 (wordt een eigen groep)
  const sandM = mat(0xffffff, { map: sand }); out.groundMats.push(sandM);
  flat(SZ, Z_ROAD - 0.95 - Z_HINT, sandM, 0, (Z_ROAD - 0.95 + Z_HINT) / 2, 0.038);          // ook achter de hinterlandmuur geharkt zand, geen gras
  flat(SZ, 2.6, sandM, 0, Z_SAND, 0.04);
  flat(SZ, 1.9, mat(0xffffff, { map: slab }), 0, Z_ROAD, 0.045);
  flat(SZ, 0.6, mat(0x4a4a40), 0, Z_SAND + 1.6, 0.042);                                       // Kfz-Sperrgraben
  // Hinterlandmauer (ca. 3 m): van het Oosten gezien de eerste muur. Oostkant kaal beton, strookkant wit geschilderd, zodat een
  // vluchteling ertegen afsteekt (Landesdenkmalamt Berlin, „Aufbau und Entwicklung“).
  const hintTex = (base, seed, dirt) => { const t = canvasTex(128, 64, (c, w, h) => { const r = rng(seed); c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) { c.fillStyle = "rgba(50,46,38,.45)"; c.fillRect(0, y, w, 1); c.fillStyle = "rgba(255,255,250,.18)"; c.fillRect(0, y + 1, w, 1); }
    for (let k = 0; k < 220; k++) { c.fillStyle = `rgba(60,55,45,${r() * dirt})`; c.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 2); }
    for (let k = 0; k < 9; k++) { const x = r() * w, y = Math.floor(r() * 4) * 16; c.fillStyle = `rgba(70,55,38,${dirt * 0.8})`; c.fillRect(x, y, 1, 6 + r() * 20); }
    c.fillStyle = "rgba(60,52,38,.35)"; c.fillRect(0, h - 7, w, 7); }, 1); t.wrapS = THREE.RepeatWrapping; t.repeat.set(SZ / 5, 1); return t; };
  const hE = relief(lam({ map: hintTex("#a7a397", 3, 0.3) }), "beton"), hW = relief(lam({ map: hintTex("#e6e3d8", 5, 0.1) }), "beton"), hTop = mat(0x8d897e);
  const hm = new THREE.Mesh(new THREE.BoxGeometry(SZ, 3, 0.18), [hTop, hTop, hTop, hTop, hW, hE]);   // +z = naar de strook
  hm.position.set(0, 1.5, Z_HINT); hm.castShadow = true; hm.receiveShadow = true; g.add(hm);
  { const gs = []; for (let x = -SZ / 2; x <= SZ / 2; x += 2.5) { tmp.position.set(x, 1.55, Z_HINT); tmp.rotation.set(0, 0, 0); tmp.updateMatrix(); gs.push(new THREE.BoxGeometry(0.2, 3.1, 0.3).applyMatrix4(tmp.matrix)); } const hp = new THREE.Mesh(mergeGeometries(gs), mat(0x98948a)); hp.castShadow = true; g.add(hp); }
  // signaalhek
  const post = mat(0x6d6f68);
  const fenceGeos = [];
  for (let x = -SZ / 2; x <= SZ / 2; x += 2.5) { tmp.position.set(x, 1, Z_FENCE); tmp.rotation.set(0, 0, 0); tmp.updateMatrix(); fenceGeos.push(new THREE.BoxGeometry(0.07, 2, 0.07).applyMatrix4(tmp.matrix)); }
  [0.5, 1.1, 1.7].forEach(y => { tmp.position.set(0, y, Z_FENCE); tmp.updateMatrix(); fenceGeos.push(new THREE.BoxGeometry(SZ, 0.03, 0.03).applyMatrix4(tmp.matrix)); });
  const fence = new THREE.Mesh(mergeGeometries(fenceGeos), post); g.add(fence);
  // lichttrasse: lantaarns op de strook, naar de Muur gericht
  const lampHead = lam({ color: 0xfff2c8, emissive: 0x6a6040 }); out.lampMat = lampHead;
  const lampGeos = [], headGeos = [];
  for (let x = -60; x <= 60; x += 7) {
    tmp.position.set(x, 2.6, Z_LIGHT); tmp.rotation.set(0, 0, 0); tmp.updateMatrix(); lampGeos.push(new THREE.CylinderGeometry(0.06, 0.08, 5.2, 6).applyMatrix4(tmp.matrix));
    tmp.position.set(x, 5.2, Z_LIGHT + 0.45); tmp.rotation.set(0.35, 0, 0); tmp.updateMatrix(); lampGeos.push(new THREE.BoxGeometry(0.08, 0.08, 1.0).applyMatrix4(tmp.matrix));
    tmp.position.set(x, 5.25, Z_LIGHT + 0.95); tmp.rotation.set(0.2, 0, 0); tmp.updateMatrix(); headGeos.push(new THREE.BoxGeometry(0.5, 0.14, 0.32).applyMatrix4(tmp.matrix));
    out.lamps.push(new THREE.Vector3(x, 5.1, Z_LIGHT + 1));
  }
  g.add(new THREE.Mesh(mergeGeometries(lampGeos), post), new THREE.Mesh(mergeGeometries(headGeos), lampHead));
  // Panzersperren (Tschechenigel), los verspreid
  const igel = mat(0x4e4a44); const igGeos = [];
  for (let x = -54; x <= 54; x += 4.5 + ((x * 7) % 3)) for (let k = 0; k < 3; k++) { tmp.position.set(x, 0.42, Z_SAND - 0.4); tmp.rotation.set(k === 0 ? Math.PI / 4 : 0, k === 1 ? Math.PI / 4 : 0, k === 2 ? Math.PI / 4 : 0); tmp.updateMatrix(); const ax = new THREE.BoxGeometry(k === 0 ? 1.1 : 0.12, k === 1 ? 1.1 : 0.12, k === 2 ? 1.1 : 0.12); ax.applyMatrix4(tmp.matrix); igGeos.push(ax); }
  const IG = new THREE.Group(); IG.add(new THREE.Mesh(mergeGeometries(igGeos), igel)); g.add(IG);
  // wachttorens: BT-11 (sinds 1969: ronde schacht, achthoekige kanzel) en BT-9 (midden jaren 70: vierkante schacht en kanzel)
  const tw = relief(mat(0xbcb8ac), "beton"), glass = lam({ color: 0x2e3a42, emissive: 0x0a1014 }), T9 = new THREE.Group(), T11 = new THREE.Group(); g.add(T9, T11);
  const tower = (x, rot, sq) => {
    const t = new THREE.Group(), add = (geo, m, y) => { const o = new THREE.Mesh(geo, m); o.position.y = y; o.castShadow = o.receiveShadow = true; t.add(o); return o; };
    if (sq) { add(new THREE.BoxGeometry(1.5, 5.2, 1.5), tw, 2.6); add(new THREE.BoxGeometry(1.9, 1.7, 1.9), tw, 6.05); add(new THREE.BoxGeometry(1.94, 0.7, 1.94), glass, 6.2); add(new THREE.BoxGeometry(2.1, 0.14, 2.1), tw, 6.95); }
    else { add(new THREE.CylinderGeometry(0.5, 0.5, 6.4, 12), tw, 3.2); add(new THREE.CylinderGeometry(1.25, 1.1, 1.4, 8), tw, 7.1); add(new THREE.CylinderGeometry(1.27, 1.27, 0.55, 8), glass, 7.2); add(new THREE.CylinderGeometry(1.45, 1.45, 0.16, 8), tw, 7.9); }
    add(new THREE.BoxGeometry(0.35, 0.3, 0.45), mat(0x2a2a2a), sq ? 7.2 : 8.15); t.position.set(x, 0, Z_ROAD - 0.2); t.rotation.y = rot; return t;
  };
  [[-38, 0.3], [9, 0], [44, 0.6]].forEach(([x, r]) => T11.add(tower(x, r, false))); [[-38, 0], [9, 0], [44, 0]].forEach(([x, r], i) => T9.add(tower(x, r, i !== 1)));
  // Hundelaufanlage: een looplijn tussen palen, met hondenhokken (Grenzanlage Akte II en III)
  { const gs = []; for (let x = -54; x <= 54; x += 12) { tmp.rotation.set(0, 0, 0); tmp.position.set(x, 0.85, Z_FENCE + 1); tmp.updateMatrix(); gs.push(new THREE.BoxGeometry(0.1, 1.7, 0.1).applyMatrix4(tmp.matrix)); }
    tmp.position.set(0, 1.6, Z_FENCE + 1); tmp.updateMatrix(); gs.push(new THREE.BoxGeometry(108, 0.025, 0.025).applyMatrix4(tmp.matrix)); g.add(new THREE.Mesh(mergeGeometries(gs), post));
    const hk = []; for (let x = -48; x <= 48; x += 24) { tmp.position.set(x, 0.4, Z_FENCE + 0.7); tmp.updateMatrix(); hk.push(new THREE.BoxGeometry(0.9, 0.8, 0.7).applyMatrix4(tmp.matrix)); } g.add(new THREE.Mesh(mergeGeometries(hk), mat(0x5c4a36))); }
  // Vorderlandmauer: Grenzmauer 75, L-vormige segmenten van 1,2 m met buisrand. Oostkant kaal, westkant graffiti.
  const segTex = i => canvasTex(48, 144, (c, w, h) => {
    const r = rng(100 + i * 13); c.fillStyle = "#d4d0c4"; c.fillRect(0, 0, w, h);
    for (let k = 0; k < 160; k++) { const v = r() < 0.5 ? 0.93 : 1.04; c.fillStyle = `rgba(${v < 1 ? "70,65,55" : "255,252,240"},${0.06 + r() * 0.08})`; c.fillRect(r() * w, r() * h, 2, 2); }
    for (let k = 0; k < 4; k++) { const x = r() * w; const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(90,70,50,.35)"); gr.addColorStop(1, "rgba(90,70,50,0)"); c.fillStyle = gr; c.fillRect(x, 0, 1 + r() * 2, h * (0.3 + r() * 0.5)); }
    c.fillStyle = "rgba(60,55,48,.5)"; c.fillRect(0, 0, 1, h); c.fillStyle = "rgba(255,255,250,.35)"; c.fillRect(w - 1, 0, 1, h);
    c.fillStyle = "rgba(70,60,45,.22)"; c.fillRect(0, h - 16, w, 16);
  }, 1);
  const graff = i => canvasTex(48, 144, (c, w, h) => {
    const r = rng(500 + i * 29); c.fillStyle = "#d7d2c5"; c.fillRect(0, 0, w, h);
    const cols = ["#c42a1f", "#2a62b8", "#e3b52a", "#2f8a3e", "#e26aa8", "#1d1d1d", "#ff7a1c", "#7a3ab8"];
    for (let k = 0; k < 7; k++) { c.fillStyle = cols[Math.floor(r() * cols.length)]; const y = h * 0.25 + r() * h * 0.65; c.globalAlpha = 0.75; c.fillRect(r() * w * 0.5, y, 10 + r() * 30, 4 + r() * 14); }
    c.globalAlpha = 1; c.lineWidth = 2;
    for (let k = 0; k < 5; k++) { c.strokeStyle = cols[Math.floor(r() * cols.length)]; c.beginPath(); let x = r() * w, y = h * 0.3 + r() * h * 0.6; c.moveTo(x, y); for (let s = 0; s < 5; s++) { x += (r() - 0.5) * 22; y += (r() - 0.5) * 14; c.lineTo(x, y); } c.stroke(); }
    c.fillStyle = "rgba(70,60,45,.25)"; c.fillRect(0, h - 14, w, 14);
  }, 1);
  const eastM = [0, 1, 2].map(i => relief(lam({ map: segTex(i) }), "beton")), westM = [0, 1, 2, 3].map(i => lam({ map: graff(i) }));
  // R4b: in 1976 was de westkant nog kaal; graffiti pas in de jaren tachtig
  const gMaps = westM.map(m => m.map), bareMaps = [3, 4, 5, 6].map(i => segTex(i));
  const topM = mat(0xdedbd0), sideM = mat(0xbdb9ad);
  const segGeo = new THREE.BoxGeometry(1.18, 3.6, 0.2); segGeo.translate(0, 1.8, 0);
  const footGeo = new THREE.BoxGeometry(1.18, 0.14, 1.1); footGeo.translate(0, 0.07, -0.6);
  const tubeGeo = new THREE.CylinderGeometry(0.21, 0.21, 1.17, 10); tubeGeo.rotateZ(Math.PI / 2); tubeGeo.translate(0, 3.78, 0);
  // samengevoegd per materiaal, behalve de middelste segmenten (die gaan open op 9 november)
  const G75 = new THREE.Group(); g.add(G75);
  const merged = new Map(); const madd = (m, geo) => { if (!merged.has(m)) merged.set(m, []); merged.get(m).push(geo); };
  let i = 0;
  for (let x = -SZ / 2 + 0.6; x <= SZ / 2; x += 1.2, i++) {
    const gap = Math.abs(x) < 4.3;
    const E = eastM[i % 3], Wm = westM[(i * 7) % 4];
    const mats = [sideM, sideM, topM, sideM, Wm, E];
    if (gap) {
      const s = new THREE.Group(); const slabM = new THREE.Mesh(segGeo, mats); const foot = new THREE.Mesh(footGeo, sideM); const tube = new THREE.Mesh(tubeGeo, topM);
      s.add(slabM, foot, tube); s.position.set(x, 0, Z_WALL); s.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      G75.add(s); out.gapSegs.push(s);
    } else {
      tmp.position.set(x, 0, Z_WALL); tmp.rotation.set(0, 0, 0); tmp.updateMatrix();
      // BoxGeometry heeft 6 groepen; per vlak samenvoegen kan niet, dus per segment: 3 meshes-in-1 via groups
      const sg = segGeo.clone().applyMatrix4(tmp.matrix);
      madd(`slab:${i % 3}:${(i * 7) % 4}`, sg);
      madd("foot", footGeo.clone().applyMatrix4(tmp.matrix)); madd("tube", tubeGeo.clone().applyMatrix4(tmp.matrix));
    }
  }
  merged.forEach((geos, key) => {
    let m;
    if (key === "foot") m = sideM; else if (key === "tube") m = topM;
    else { const [, e, w] = key.split(":"); m = [sideM, sideM, topM, sideM, westM[+w], eastM[+e]]; }
    const geo = mergeGeometries(geos, false);
    if (Array.isArray(m)) { // groepen van BoxGeometry herstellen: 6 vlakken × n segmenten
      geo.clearGroups(); const per = 6, idxPerFace = 6; const n = geos.length;
      for (let s = 0; s < n; s++) for (let f = 0; f < per; f++) geo.addGroup((s * per + f) * idxPerFace, idxPerFace, f);
    }
    const me = new THREE.Mesh(geo, m); me.castShadow = true; me.receiveShadow = true; G75.add(me); geos.forEach(x => x.dispose());
  });
  // Derde generatie (vanaf ca. 1968): liggende betonplaten tussen staanders, met dezelfde buisrand. Zo stond hij er in 1976–77 nog;
  // de Grenzmauer 75 kwam er stuk voor stuk voor in de plaats.
  const G68 = new THREE.Group(); g.add(G68);
  { const pt = i => { const t = canvasTex(128, 96, (c, w, h) => { const r = rng(900 + i); c.fillStyle = "#bdb8ab"; c.fillRect(0, 0, w, h);
      for (let k = 0; k < 4; k++) { const v = 176 + Math.floor(r() * 22); c.fillStyle = `rgb(${v},${v - 4},${v - 15})`; c.fillRect(0, k * 24, w, 22); c.fillStyle = "rgba(45,42,36,.6)"; c.fillRect(0, k * 24 + 22, w, 2); }
      for (let k = 0; k < 160; k++) { c.fillStyle = `rgba(70,62,48,${r() * 0.2})`; c.fillRect(r() * w, r() * h, 2, 2); } }, 1); t.wrapS = THREE.RepeatWrapping; t.repeat.set(SZ / 3, 1); return lam({ map: t }); };
    const w = new THREE.Mesh(new THREE.BoxGeometry(SZ, 3.3, 0.16), [sideM, sideM, topM, sideM, pt(1), pt(2)]); w.position.set(0, 1.65, Z_WALL); w.castShadow = w.receiveShadow = true; G68.add(w);
    const gs = []; for (let x = -SZ / 2; x <= SZ / 2; x += 3) { tmp.rotation.set(0, 0, 0); tmp.position.set(x, 1.7, Z_WALL); tmp.updateMatrix(); gs.push(new THREE.BoxGeometry(0.22, 3.4, 0.34).applyMatrix4(tmp.matrix)); } G68.add(new THREE.Mesh(mergeGeometries(gs), sideM));
    const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, SZ, 10), topM); tb.rotation.z = Math.PI / 2; tb.position.set(0, 3.45, Z_WALL); tb.castShadow = true; G68.add(tb); }
  out.Z = { hint: Z_HINT, fence: Z_FENCE, light: Z_LIGHT, road: Z_ROAD, sand: Z_SAND, wall: Z_WALL };
  // R4: twee grenzen. Modern (Grenzmauer 75, strook, torens) vanaf Akte II; in 1961 een muur van holle blokken met prikkeldraad.
  const M = new THREE.Group(); g.children.slice(keep).forEach(o => M.add(o)); g.add(M);
  const E = new THREE.Group(); E.visible = false; g.add(E);
  // Akte I: in augustus 1961 prikkeldraad tussen betonpalen en Spaanse ruiters; daarna een gemetselde muur van betonstenen met
  // Y-vormige ijzers voor het draad. Aan de Oostkant een tweede afrastering met schuttingen, daartussen omgewoelde grond.
  const E0 = new THREE.Group(), E1 = new THREE.Group(), E2 = new THREE.Group(); E.add(E0, E1, E2);
  {
    const put = (geo, x, y, z, rx = 0, ry = 0, rz = 0) => { tmp.position.set(x, y, z); tmp.rotation.set(rx, ry, rz); tmp.updateMatrix(); return geo.applyMatrix4(tmp.matrix); };
    const mesh = (p, gs, m) => { const o = new THREE.Mesh(mergeGeometries(gs), m); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    const wire = mat(0x3f3e38), conc = mat(0x8f8b81), wood = mat(0x5a4632), rr = rng(1961);
    // omgewoelde grond met klinkers en puin in plaats van gras
    const earth = canvasTex(128, 64, (c, w, h) => { const r = rng(62); c.fillStyle = "#7d705a"; c.fillRect(0, 0, w, h);
      for (let k = 0; k < 520; k++) { const v = r(); c.fillStyle = v < 0.5 ? "rgba(60,50,38,.4)" : v < 0.85 ? "rgba(160,146,118,.4)" : "rgba(120,60,44,.6)"; c.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 2); }
      for (let y = 0; y < 14; y += 4) for (let x = (y / 4) % 2 ? -3 : 0; x < w; x += 6) { const v = 96 + Math.floor(r() * 26); c.fillStyle = `rgb(${v},${v - 3},${v - 9})`; c.fillRect(x, y, 5, 3); } }, 1);
    earth.wrapS = THREE.RepeatWrapping; earth.repeat.set(SZ / 9, 1); const eM = mat(0xffffff, { map: earth }); out.groundMats.push(eM);
    const ep = new THREE.Mesh(new THREE.PlaneGeometry(SZ, Z_WALL - Z_HINT + 0.6), eM); ep.rotation.x = -Math.PI / 2; ep.position.set(0, 0.05, (Z_WALL + Z_HINT) / 2); ep.receiveShadow = true; E.add(ep);
    // afrastering van betonpalen met prikkeldraad (op een lijn z)
    const fenceAt = (p, z, hgt) => { const ps = [], ws = []; for (let x = -SZ / 2; x <= SZ / 2; x += 2.4) ps.push(put(new THREE.BoxGeometry(0.12, hgt, 0.12), x, hgt / 2, z));
      for (let y = 0.25; y < hgt; y += 0.27) ws.push(put(new THREE.BoxGeometry(SZ, 0.025, 0.025), 0, y, z));
      for (let x = -60; x < 60; x += 2.4) { ws.push(put(new THREE.BoxGeometry(2.95, 0.02, 0.02), x + 1.2, hgt / 2, z, 0, 0, 0.62), put(new THREE.BoxGeometry(2.95, 0.02, 0.02), x + 1.2, hgt / 2, z, 0, 0, -0.62)); }
      mesh(p, ps, conc); mesh(p, ws, wire); };
    const coil = (p, z, step) => { const gs = []; for (let x = -56; x <= 56; x += step) gs.push(put(new THREE.TorusGeometry(0.45, 0.014, 3, 10), x, 0.45, z, 0, Math.PI / 2 + (rr() - 0.5) * 0.5, 0)); mesh(p, gs, wire); };
    const riders = (p, z) => { const gs = []; for (let x = -50; x <= 50; x += 5.2) { gs.push(put(new THREE.BoxGeometry(3, 0.1, 0.1), x, 0.75, z)); for (const k of [-1.2, 0, 1.2]) gs.push(put(new THREE.BoxGeometry(0.09, 1.7, 0.09), x + k, 0.75, z, 0.75), put(new THREE.BoxGeometry(0.09, 1.7, 0.09), x + k, 0.75, z, -0.75)); } mesh(p, gs, wood); };
    // E0 · augustus 1961: alleen draad, ruiters en de eerste stapels stenen
    fenceAt(E0, Z_WALL, 1.9); riders(E0, Z_WALL - 1.5); coil(E0, Z_WALL - 2.6, 0.42);
    { const gs = []; for (let x = -42; x <= 42; x += 14) for (let k = 0; k < 18; k++) gs.push(put(new THREE.BoxGeometry(0.56, 0.3, 0.34), x + (k % 3) * 0.6, 0.15 + Math.floor(k / 6) * 0.31, Z_WALL - 3.8 + (Math.floor(k / 3) % 2) * 0.4)); mesh(E0, gs, conc); }
    // E1 · vanaf september 1961: de gemetselde muur
    const blk = canvasTex(128, 64, (c, w, h) => { const r = rng(61); c.fillStyle = "#6d6a62"; c.fillRect(0, 0, w, h);
      for (let y = 0; y < 40; y += 20) for (let x = (y / 20) % 2 ? -21 : 0; x < w; x += 43) { const v = 138 + Math.floor(r() * 22); c.fillStyle = `rgb(${v},${v - 3},${v - 11})`; c.fillRect(x + 1, h - y - 19, 41, 18); }
      for (let y = 0; y < 16; y += 8) for (let x = (y / 8) % 2 ? -8 : 0; x < w; x += 16) { const v = 118 + Math.floor(r() * 34); c.fillStyle = `rgb(${v},${v - 4},${v - 12})`; c.fillRect(x + 1, 8 + y, 14, 6); }
      c.fillStyle = "#9b978c"; c.fillRect(0, 0, w, 7); for (let k = 0; k < 60; k++) { c.fillStyle = "rgba(214,208,192,.55)"; c.fillRect(r() * w, 8 + r() * (h - 8), 2 + r() * 4, 1); } }, 1);
    blk.wrapS = THREE.RepeatWrapping; blk.repeat.set(SZ / 4, 1); const bm = lam({ map: blk }), side = mat(0x77746c);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(SZ, 2.2, 0.35), [side, side, side, side, bm, bm]); wall.position.set(0, 1.1, Z_WALL); wall.castShadow = wall.receiveShadow = true; E1.add(wall);
    { const gs = []; for (let x = -SZ / 2; x <= SZ / 2; x += 2.6) gs.push(put(new THREE.BoxGeometry(0.05, 0.4, 0.05), x, 2.4, Z_WALL), put(new THREE.BoxGeometry(0.05, 0.6, 0.05), x, 2.8, Z_WALL - 0.19, -0.7), put(new THREE.BoxGeometry(0.05, 0.6, 0.05), x, 2.8, Z_WALL + 0.19, 0.7));
      [[2.45, 0], [2.7, -0.1], [2.7, 0.1], [2.85, -0.22], [2.85, 0.22], [3.02, -0.36], [3.02, 0.36]].forEach(([y, dz]) => gs.push(put(new THREE.BoxGeometry(SZ, 0.022, 0.022), 0, y, Z_WALL + dz))); mesh(E1, gs, wire); }
    coil(E1, Z_WALL - 1.5, 0.5);
    // Panzersperren (al vanaf augustus 1961)
    { const gs = []; for (let x = -52; x <= 52; x += 7) for (let k = 0; k < 3; k++) gs.push(put(new THREE.BoxGeometry(k === 0 ? 1.5 : 0.14, k === 1 ? 1.5 : 0.14, k === 2 ? 1.5 : 0.14), x, 0.55, Z_WALL - 3.4, k === 0 ? Math.PI / 4 : 0, k === 1 ? Math.PI / 4 : 0, k === 2 ? Math.PI / 4 : 0)); mesh(E, gs, mat(0x4e4a44)); }
    // Oostkant: tweede afrastering, met hier en daar een schutting die het zicht wegneemt
    fenceAt(E, Z_HINT, 2.1);
    const plank = canvasTex(64, 64, (c, w, h) => { const r = rng(17); for (let x = 0; x < w; x += 8) { const v = 92 + Math.floor(r() * 34); c.fillStyle = `rgb(${v + 14},${v},${v - 22})`; c.fillRect(x, 0, 7, h); c.fillStyle = "#2c241a"; c.fillRect(x + 7, 0, 1, h); } }, 1); plank.wrapS = THREE.RepeatWrapping; plank.repeat.set(2.5, 1);
    const pm = lam({ map: plank }); [-33, -8.5, 14, 35].forEach(x => { const b = new THREE.Mesh(new THREE.BoxGeometry(6.5, 2.5, 0.1), pm); b.position.set(x, 1.25, Z_HINT + 0.12); b.castShadow = b.receiveShadow = true; E1.add(b); });
    // houten wachttorens; in 1962 meer torens, schijnwerpers op palen en een geharkte strook
    const hutAt = (p, x) => { const t = new THREE.Group(); [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]].forEach(([a, b]) => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.2, 0.14), wood); l.position.set(a, 2.1, b); t.add(l); });
      const hut = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 1.6), wood); hut.position.y = 4.7; t.add(hut); const rf = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.6, 4), mat(0x3a3430)); rf.position.y = 5.55; rf.rotation.y = Math.PI / 4; t.add(rf);
      t.position.set(x, 0, Z_WALL - 4.6); t.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); p.add(t); };
    hutAt(E1, 12); hutAt(E2, -20); hutAt(E2, 40);
    const rk = new THREE.Mesh(new THREE.PlaneGeometry(SZ, 2.2), sandM); rk.rotation.x = -Math.PI / 2; rk.position.set(0, 0.06, Z_WALL - 5.2); E2.add(rk);
    { const gs = [], hd = []; for (let x = -56; x <= 56; x += 9) { gs.push(put(new THREE.CylinderGeometry(0.07, 0.09, 4.4, 6), x, 2.2, Z_HINT + 1.1)); hd.push(put(new THREE.CylinderGeometry(0.28, 0.14, 0.3, 8), x, 4.3, Z_HINT + 1.4, 1.2)); } mesh(E2, gs, wood); mesh(E2, hd, lampHead); }
  }
  // 1992: de Muur is weg. Een kale strook, een paar vergeten segmenten en een stuk hinterlandmuur.
  const N92 = new THREE.Group(); N92.visible = false; g.add(N92); out.rest = [-33, -27];
  { const gm = mat(0x9a9774, { map: sand }); out.groundMats.push(gm); const gx = new THREE.Mesh(new THREE.PlaneGeometry(SZ, Z_WALL - Z_HINT + 0.6), gm); gx.rotation.x = -Math.PI / 2; gx.position.set(0, 0.04, (Z_WALL + Z_HINT) / 2); N92.add(gx);
    for (let k = 0; k < 5; k++) { const s = new THREE.Group(); s.add(new THREE.Mesh(segGeo, [sideM, sideM, topM, sideM, westM[k % 4], westM[(k + 2) % 4]]), new THREE.Mesh(footGeo, sideM)); s.position.set(-32.4 + k * 1.2, 0, Z_WALL); s.traverse(o => { if (o.isMesh) o.castShadow = true; }); N92.add(s); } }
  // ch = Akte, key = beurt („1961-aug“)
  out.onEra = era;
  out.setEra = (ch, key = "") => {
    era.forEach(f => f(ch));
    const y = +key.slice(0, 4) || 0;
    M.visible = ch === 2 || ch === 3; E.visible = ch < 2; N92.visible = ch >= 4;
    E0.visible = key === "1961-aug"; E1.visible = !E0.visible; E2.visible = y >= 1962;
    G68.visible = ch === 2; G75.visible = ch !== 2; T11.visible = ch === 2; T9.visible = ch !== 2; IG.visible = ch === 2;
    westM.forEach((m, k) => { m.map = ch >= 3 ? gMaps[k] : bareMaps[k]; m.needsUpdate = true; });
  };
  // West: stoep en straat langs de Muur, uitkijkplatform met toeristen
  const pl = new THREE.Group(); pl.add(new THREE.Mesh(new THREE.BoxGeometry(3, 0.15, 1.6), mat(0x6b5a44))); pl.children[0].position.y = 2.4;
  [[-1.4, -0.7], [1.4, -0.7], [-1.4, 0.7], [1.4, 0.7]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.4, 0.1), mat(0x4a3e30)); l.position.set(x, 1.2, z); pl.add(l); });
  const stair = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 2.8), mat(0x6b5a44)); stair.position.set(2, 1.2, 1.4); stair.rotation.x = -0.8; pl.add(stair);
  pl.position.set(-14, 0, Z_WALL + 1.4); g.add(pl); out.platform = pl.position.clone().add(new THREE.Vector3(0, 2.5, 0));
  return out;
}

// E7: gevel in Wedding. modern = false: 1961, grijs stucwerk, hoge dubbele ramen, een deur en twee kleine winkels zonder luifel
function facadeWest(canvasTex, color, floors, seed, modern) {
  const r = rng(seed);
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h); const fh = h / floors;
    for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(${r() < 0.45 ? "255,250,236" : "40,34,26"},${r() * (modern ? 0.05 : 0.09)})`; g.fillRect(r() * w, r() * h, 4 + r() * 26, 3 + r() * 9); }
    for (let f = 0; f < floors; f++) {
      const y0 = f * fh; g.fillStyle = "rgba(0,0,0,.16)"; g.fillRect(0, y0 + fh - 4, w, 4); g.fillStyle = "rgba(255,255,255,.2)"; g.fillRect(0, y0 + fh - 8, w, 4);
      if (f === floors - 1) {
        const lf = ["#a8322a", "#2f5a94", "#3a7a48", "#c89a34"];
        for (let k = 0; k < 2; k++) { const x = 20 + k * 268; g.fillStyle = "#2c2620"; g.fillRect(x - 6, y0 + fh * 0.2, 216, fh * 0.76); const q = g.createLinearGradient(0, y0 + fh * 0.36, 0, h); q.addColorStop(0, "#7d8a8e"); q.addColorStop(1, "#39444a"); g.fillStyle = q; g.fillRect(x, y0 + fh * 0.38, 138, fh * 0.46); g.fillStyle = "#4a3a2a"; g.fillRect(x + 150, y0 + fh * 0.38, 48, fh * 0.56); g.fillStyle = "#6f7c80"; g.fillRect(x + 158, y0 + fh * 0.44, 32, fh * 0.26);
          if (modern) { g.fillStyle = lf[Math.floor(r() * 4)]; g.fillRect(x - 10, y0 + fh * 0.17, 224, fh * 0.17); g.fillStyle = "rgba(255,255,255,.62)"; for (let s = 0; s < 224; s += 24) g.fillRect(x - 10 + s, y0 + fh * 0.17, 12, fh * 0.17); } else { g.fillStyle = "#d8ceb4"; g.fillRect(x, y0 + fh * 0.23, 200, fh * 0.11); g.fillStyle = "#4a4034"; g.font = `bold ${Math.round(fh * 0.095)}px Georgia`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(["Bäckerei", "Schuhe", "Tabak", "Lebensmittel", "Drogerie", "Kohlen"][Math.floor(r() * 6)], x + 100, y0 + fh * 0.288); } }
        continue;
      }
      for (let c = 0; c < 4; c++) { const x = c * w / 4 + 34, ww = w / 4 - 68, y = y0 + fh * 0.2, hh = fh * 0.56; g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(x - 6, y - 4, ww + 14, hh + 12); g.fillStyle = modern ? "#efeadd" : "#cfc6b0"; g.fillRect(x - 7, y - 8, ww + 14, hh + 14); const q = g.createLinearGradient(0, y, 0, y + hh); q.addColorStop(0, "#93a4ac"); q.addColorStop(1, "#46535a"); g.fillStyle = q; g.fillRect(x, y, ww, hh);
        if (r() < 0.6) { g.fillStyle = r() < 0.5 ? "rgba(240,236,222,.75)" : "rgba(216,196,150,.6)"; g.fillRect(x, y, ww * 0.26, hh); g.fillRect(x + ww * 0.74, y, ww * 0.26, hh); }
        g.fillStyle = modern ? "#efeadd" : "#cfc6b0"; g.fillRect(x + ww / 2 - 2, y, 4, hh); g.fillRect(x, y + hh * 0.3, ww, 3.5); g.fillRect(x - 11, y + hh + 6, ww + 22, 6); if (modern && r() < 0.3) { g.fillStyle = "#b03a2c"; g.fillRect(x - 6, y + hh - 4, ww + 12, 10); g.fillStyle = "#4f7a34"; g.fillRect(x - 4, y + hh - 11, ww + 8, 8); } }
    }
  });
}
