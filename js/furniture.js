// ===================== G3 · straatmeubilair en kleine dingen per jaar (spoor C, 20 dec) =====================
// Alles in de wijk dat geen gebouw, auto of figuur is en per tijdvak of seizoen verschilt: vuilnistonnen, kolenhopen
// in het stookseizoen, fietsen, emmers, kisten, een ladder, brievenbussen, bromfietsen (Simson Schwalbe, vanaf 1964),
// auto's onder een zeil, vuilniszakken (1992). Bron: Poly Haven (CC0, assets/models/ph_*.glb) en eigen low-poly.
// Historicus: zie BRONNEN.md → *Spoor C · G3*. Tijdvak = Akte (1 = 1961–62, 2 = 1976–77, 3 = 1983–89, 4 = 1992).
// Tekenen: één InstancedMesh per soort (± 14 draw calls voor de hele wijk); set() vult ze opnieuw bij een nieuwe maand.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { instance } from "./assets.js";

const SKIP = new Set(["mfs", "kerk", "fabriek", "school", "kliniek", "konsum"]);   // geen tonnen of kolen voor de dienst, de kerk, de fabriek
const HEAT = new Set([10, 11, 12, 1, 2, 3, 4]);   // stookseizoen (kolen voor de deur): oktober tot april
const MON = { jan: 1, feb: 2, mrt: 3, apr: 4, mei: 5, jun: 6, jul: 7, aug: 8, sep: 9, okt: 10, nov: 11, dec: 12 };
export const monthOf = key => MON[String(key || "").split("-")[1]?.slice(0, 3)] || 6;

// ---------- eigen low-poly onderdelen (vertexkleuren, samengevoegd tot één geometrie) ----------
const _c = new THREE.Color();
function col(g, hex) { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, a = new Float32Array(n * 3); _c.setHex(hex); for (let i = 0; i < n; i++) { a[i * 3] = _c.r; a[i * 3 + 1] = _c.g; a[i * 3 + 2] = _c.b; } g.setAttribute("color", new THREE.BufferAttribute(a, 3)); g.deleteAttribute("uv"); return g; }
const B = (w, h, d, hex, x, y, z, rx = 0, ry = 0, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d); g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz); g.translate(x, y, z); return col(g, hex); };
const C = (rt, rb, h, seg, hex, x, y, z, rx = 0, rz = 0) => { const g = new THREE.CylinderGeometry(rt, rb, h, seg); g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); return col(g, hex); };
const T = (r, t, hex, x, y, z, ry = 0) => { const g = new THREE.TorusGeometry(r, t, 5, 14); g.rotateY(ry); g.translate(x, y, z); return col(g, hex); };
const merge = parts => { const g = mergeGeometries(parts); g.computeVertexNormals(); return g; };

// Fiets tegen de gevel (+z = van de muur af); lengte langs x
function bike(frame) {
  const P = [], DK = 0x222222, ST = 0x8a8a86;
  [-0.52, 0.52].forEach(x => { P.push(T(0.33, 0.018, DK, x, 0.34, 0)); P.push(C(0.012, 0.012, 0.6, 5, ST, x, 0.34, 0, Math.PI / 2)); });
  P.push(B(0.62, 0.035, 0.035, frame, -0.02, 0.62, 0, 0, 0, -0.08));      // bovenbuis
  P.push(B(0.68, 0.035, 0.035, frame, -0.08, 0.47, 0, 0, 0, 0.42));       // onderbuis
  P.push(B(0.035, 0.42, 0.035, frame, -0.12, 0.5, 0, 0, 0, 0.12));        // zitbuis
  P.push(B(0.5, 0.03, 0.03, frame, -0.32, 0.36, 0, 0, 0, 0.1));           // achtervork
  P.push(B(0.035, 0.36, 0.035, frame, 0.44, 0.55, 0, 0, 0, -0.3));        // voorvork
  P.push(B(0.24, 0.05, 0.1, 0x1a1a1a, -0.16, 0.76, 0));                    // zadel
  P.push(B(0.04, 0.04, 0.46, ST, 0.4, 0.86, 0));                           // stuur
  P.push(B(0.36, 0.012, 0.16, ST, -0.46, 0.66, 0));                        // bagagedrager
  P.push(B(0.3, 0.06, 0.06, ST, -0.52, 0.66, 0));
  const g = merge(P); g.rotateX(-0.14); g.translate(0, 0, 0.18); return g;   // leunt tegen de muur
}
// Simson Schwalbe KR 51 (vanaf 1964): kleine wielen, beenschild, rond achterlijf. Lengte langs x.
function schwalbe(paint) {
  const P = [], DK = 0x1c1c1c, GR = 0x8a8a86, CR = 0xd8d8d0;
  [-0.6, 0.62].forEach(x => { P.push(T(0.2, 0.05, DK, x, 0.25, 0)); P.push(C(0.1, 0.1, 0.08, 8, GR, x, 0.25, 0, Math.PI / 2)); });
  P.push(B(0.7, 0.32, 0.34, paint, -0.38, 0.5, 0));                        // achterlijf
  P.push(B(0.5, 0.12, 0.3, paint, -0.4, 0.7, 0, 0, 0, 0.05));
  P.push(B(0.56, 0.08, 0.26, 0x2a2a2a, -0.34, 0.8, 0));                    // buddyseat
  P.push(B(0.5, 0.06, 0.2, 0x3a3a38, 0.12, 0.3, 0));                       // treeplank
  P.push(B(0.08, 0.6, 0.38, paint, 0.42, 0.62, 0, 0, 0, -0.25));            // beenschild
  P.push(B(0.16, 0.22, 0.22, paint, 0.62, 0.46, 0));                       // spatbord voor
  P.push(C(0.03, 0.03, 0.5, 5, GR, 0.6, 0.78, 0, 0, 0.3));                 // stuurbuis
  P.push(B(0.06, 0.05, 0.56, CR, 0.66, 1.0, 0));                           // stuur
  P.push(C(0.07, 0.07, 0.06, 8, CR, 0.74, 0.96, 0, 0, Math.PI / 2));       // koplamp
  P.push(B(0.36, 0.03, 0.03, DK, 0.0, 0.18, 0.14));                        // standaard
  return merge(P);
}
// Kolenhoop: briketten (Rekord) op de stoep, voor het kelderluik gestort
function coal() {
  const P = [], r = (() => { let s = 91; return () => (s = (s * 9301 + 49297) % 233280) / 233280; })();
  const cone = new THREE.ConeGeometry(0.5, 0.42, 7); cone.translate(0, 0.21, 0); P.push(col(cone, 0x161618));
  for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = r() * 0.48, h = Math.max(0.02, 0.4 * (1 - d / 0.5)) * r(); P.push(B(0.16, 0.05, 0.07, i % 3 ? 0x1d1d20 : 0x2a2a2c, Math.cos(a) * d, h + 0.03, Math.sin(a) * d * 0.8, 0, r() * 3, r() * 0.6)); }
  P.push(B(0.7, 0.02, 0.5, 0x2c2a26, 0, 0.01, -0.3));                       // kelderluik (ijzer) onder de hoop
  const g = merge(P); g.scale(1, 1, 0.8); return g;
}
// Brievenbus Deutsche Post (geel, zwarte posthoorn; historicus: geen modelwissel per tijdvak), aan de gevel
function letterbox() {
  const P = [], Y = 0xe1b51c;
  P.push(B(0.36, 0.5, 0.2, Y, 0, 1.1, 0.1)); P.push(B(0.4, 0.06, 0.24, Y, 0, 1.38, 0.11, -0.2));
  P.push(B(0.22, 0.025, 0.02, 0x1a1a1a, 0, 1.24, 0.205));                  // gleuf
  P.push(T(0.05, 0.012, 0x1a1a1a, -0.04, 1.06, 0.205)); P.push(B(0.1, 0.02, 0.01, 0x1a1a1a, 0.05, 1.06, 0.205));   // posthoorn
  P.push(B(0.08, 0.05, 0.01, 0xb8261c, 0.1, 0.94, 0.205));                 // rood plaatje met de lichtingstijd
  return merge(P);
}
// Emmer (zink) naast de bezem
const bucket = () => merge([C(0.14, 0.11, 0.26, 9, 0x8e9294, 0, 0.13, 0), T(0.12, 0.008, 0x6a6e70, 0, 0.3, 0, Math.PI / 2)]);

// ---------- de wijk ----------
// ctx: { M, D, doors, bGroups, spare: [{x,z,rot}], addBox }
export function buildFurniture(ctx) {
  const { M, D, doors, bGroups, spare = [], addBox } = ctx;
  const group = new THREE.Group(); group.userData.noCol = true; group.name = "furniture"; D.add(group);
  const lamV = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const kinds = {};   // naam → { parts: [{geo, mat, local}], list: [] }
  function kindPH(name) { const src = M && M["ph_" + name]; if (!src) return null; src.updateMatrixWorld(true); const parts = []; src.traverse(o => { if (o.isMesh) parts.push({ geo: o.geometry, mat: o.material, local: o.matrixWorld.clone() }); }); return parts.length ? parts : null; }
  function kind(name, parts, max) { if (!parts) return; kinds[name] = { parts, list: [], meshes: parts.map(p => { const m = new THREE.InstancedMesh(p.geo, p.mat, max); m.count = 0; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.noCol = true; group.add(m); return m; }) }; }
  const own = (geo) => [{ geo, mat: lamV, local: new THREE.Matrix4() }];
  kind("bin", kindPH("metal_trash_can"), 60);
  kind("crate", kindPH("wooden_crate_01"), 30);
  kind("tyre", kindPH("old_tyre"), 12);
  kind("ladder", kindPH("wooden_ladder"), 4);
  kind("bag", kindPH("trashbag"), 60);
  kind("covered", kindPH("covered_car"), 6);
  kind("bucket", own(bucket()), 20);
  kind("coal", own(coal()), 40);
  kind("letterbox", own(letterbox()), 4);
  const BIKE = [0x2a3a5a, 0x5a2a22, 0x2a4a2a, 0x1e1e1e, 0x6a6a60];
  BIKE.forEach((c, i) => kind("bike" + i, own(bike(c)), 20));
  // historicus: KR 51/1 blauw of Tundragrau tot 1973, S olijfgroen; vanaf 1978 signaalrood en Saharabraun
  const SCHW = { blue: 0x6f8ea6, grey: 0x9a9c94, olive: 0x6b7348, red: 0xb3261e, brown: 0x8a6a46 };
  Object.entries(SCHW).forEach(([k, c]) => kind("schw_" + k, own(schwalbe(c)), 8));

  // ---- plaatsing ----
  const bOf = new Map(Object.entries(bGroups).map(([id, g]) => [g, id]));
  const idOf = o => { for (let x = o; x; x = x.parent) if (bOf.has(x)) return bOf.get(x); return null; };
  const items = [], boxes = [];
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  const put = (k, anc, x, z, ry, on, y = 0, sc = 1, extraRot) => { if (!kinds[k]) return; _q.setFromAxisAngle(Y, ry); if (extraRot) _q.multiply(extraRot); items.push({ k, anc, on, m: new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q.clone(), _s.set(sc, sc, sc).clone()) }); };
  const hash = (i, k) => { let h = (i * 2654435761 + k * 40503) >>> 0; h ^= h >>> 13; h = Math.imul(h, 1274126177) >>> 0; return (h % 10000) / 10000; };
  const st = { era: 0, mon: 6, vis: () => true };
  const ON = {
    all: () => true, heat: () => HEAT.has(st.mon), from2: () => st.era >= 2, y92: () => st.era >= 4, upTo3: () => st.era <= 3,
    schw2: () => st.era === 2, schw3: () => st.era >= 3,
  };
  const P = new THREE.Vector3(), N = new THREE.Vector3(), Tn = new THREE.Vector3();
  const home = bGroups.kollwitz; let ladderDone = 0, mailDone = 0;
  doors.forEach((d, i) => {
    const id = idOf(d.g); if (SKIP.has(id)) return;
    d.g.updateMatrixWorld(true);
    P.set(d.lx, 0, d.lz - 0.3); d.g.localToWorld(P); N.set(d.lx, 0, d.lz + 0.7); d.g.localToWorld(N); N.sub(P).setY(0).normalize(); Tn.set(N.z, 0, -N.x);
    const ry = Math.atan2(N.x, N.z), at = (side, off) => [P.x + Tn.x * side + N.x * off, P.z + Tn.z * side + N.z * off];
    const r = k => hash(i, k), mine = d.g === home || idOf(d.g) === "kollwitz";
    const sgn = r(1) < 0.5 ? -1 : 1;
    // tonnen (het Poly Haven-model zijn er twee, één met de deksel ernaast) naast de deur
    if (mine || r(2) < 0.7) { const [x, z] = at(sgn * 1.55, 0.3); put("bin", d.g, x, z, ry + (r(3) < 0.5 ? 0 : Math.PI), ON.all, 0, 0.9); [-0.45, 0.45].forEach(o => { const [bx, bz] = at(sgn * 1.55 + o, 0.3); boxes.push({ x: bx, z: bz, r: 0.24, anc: d.g, on: ON.all }); });
      if (r(4) < 0.6) for (let j = 0; j < 2; j++) { const [x2, z2] = at(sgn * (1.25 + j * 0.6), 0.68); put("bag", d.g, x2, z2, r(20 + j) * 6.28, ON.y92, 0, 0.9); } }
    // kolen voor het kelderluik, in het stookseizoen
    if (mine || r(5) < 0.4) { const [x, z] = at(-sgn * 1.25, 0.5); put("coal", d.g, x, z, ry, ON.heat, 0, 0.8 + r(6) * 0.3); boxes.push({ x, z, r: 0.38, anc: d.g, on: ON.heat }); }
    // fiets tegen de gevel (in 1992 meer)
    if (r(7) < 0.35) { const [x, z] = at(-sgn * (2.1 + r(8) * 0.4), 0.05); put("bike" + Math.floor(r(9) * BIKE.length), d.g, x, z, ry - Math.PI / 2, ON.all); }
    else if (r(7) < 0.55) { const [x, z] = at(-sgn * (2.1 + r(8) * 0.4), 0.05); put("bike" + Math.floor(r(9) * BIKE.length), d.g, x, z, ry - Math.PI / 2, ON.y92); }
    // zinken emmer naast de deur (Hausordnung: trap en stoep schoonhouden)
    if (r(11) < 0.14) { const [bx, bz] = at(sgn * 0.75, 0.3); put("bucket", d.g, bx, bz, 0, ON.all); }
    // kisten en een oude band
    if (r(12) < 0.14) { const [x, z] = at(-sgn * 0.95, 0.35); put("crate", d.g, x, z, ry + r(13), ON.all, 0, 0.8); if (r(14) < 0.5) { const [tx, tz] = at(-sgn * 1.5, 0.35); put("tyre", d.g, tx, tz, r(15) * 3, ON.all, 0.06, 1, new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2)); } }
    // een ladder tegen de gevel (iemand is aan het klussen)
    if (ladderDone < 2 && r(16) < 0.06) { ladderDone++; const [x, z] = at(sgn * 2.4, 0.5); put("ladder", d.g, x, z, ry + Math.PI / 2, ON.all, 0, 1.2, new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.0)); }
    // brievenbus aan de gevel (twee in de wijk, één bij nr. 12)
    if (mailDone < 3 && (mine || r(17) < 0.08)) { mailDone++; const [x, z] = at(sgn * 1.9, 0.0); put("letterbox", d.g, x, z, ry, ON.all); }
    // Schwalbe op de stoep (pas vanaf 1964: niet in Akte I)
    if (r(18) < 0.12) { const [x, z] = at(-sgn * 2.7, 0.55); const c2 = r(19); put(c2 < 0.5 ? "schw_blue" : c2 < 0.75 ? "schw_grey" : "schw_olive", d.g, x, z, ry - Math.PI / 2, ON.schw2, 0, 0.9); put(c2 < 0.45 ? "schw_red" : c2 < 0.8 ? "schw_brown" : "schw_blue", d.g, x, z, ry - Math.PI / 2, ON.schw3, 0, 0.9); }
  });
  // auto's onder een zeil op vrije parkeerplekken (vanaf Akte II; een Trabant die de winter overslaat)
  if (kinds.covered) { const bb = new THREE.Box3().setFromObject(M.ph_covered_car); const longZ = (bb.max.z - bb.min.z) > (bb.max.x - bb.min.x);
    spare.filter((s, k) => k % 7 === 2).slice(0, 4).forEach(s => { put("covered", null, s.x, s.z, s.rot + (longZ ? Math.PI / 2 : 0), ON.from2, 0, 0.42); boxes.push({ x: s.x, z: s.z, r: 0.75, on: ON.from2, car: s }); }); }

  // botsing: kleine vierkantjes, alleen als het ding er nu staat
  boxes.forEach(b => { const c = addBox(b.x - b.r, b.x + b.r, b.z - b.r, b.z + b.r, 0, 1.0); c.on = () => b.on() && (!b.anc || st.vis(b.anc)); });

  function set({ era, key, vis }) {
    st.era = era || 1; st.mon = monthOf(key); st.vis = vis || (() => true);
    Object.values(kinds).forEach(K => K.n = 0);
    items.forEach(it => { const K = kinds[it.k]; if (!K || !it.on() || (it.anc && !st.vis(it.anc))) return; K.meshes.forEach((m, j) => { if (K.n >= m.instanceMatrix.count) return; _m.multiplyMatrices(it.m, K.parts[j].local); m.setMatrixAt(K.n, _m); }); K.n++; });
    Object.values(kinds).forEach(K => K.meshes.forEach(m => { m.count = Math.min(K.n, m.instanceMatrix.count); m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); }));
  }
  const where = k => items.filter(it => it.k.startsWith(k) && it.on() && (!it.anc || st.vis(it.anc))).map(it => { const v = new THREE.Vector3().setFromMatrixPosition(it.m); return [v.x, v.z]; });
  return { group, set, where, count: () => Object.fromEntries(Object.entries(kinds).map(([k, K]) => [k, K.n || 0])) };
}

// ---------- affiches op de Litfaßsäule per tijdvak (historicus: film/DEFA via Progress, theater, circus, Messe, partij; 1992 West-reclame) ----------
export function drawPosters(g, w, h, era) {
  const pal = era === 1 ? ["#b8322a", "#e3d7b6", "#2f4a6e", "#c9a640", "#5a6a4a", "#d8cfb4"]
    : era === 2 ? ["#d0582a", "#e8dcae", "#3a6a7a", "#e0b04a", "#7a3a5a", "#cfc4a0"]
    : era === 3 ? ["#a83a30", "#d8d2c0", "#4a5a6a", "#b89a50", "#5a6a5a", "#c8c0aa"]
    : ["#e2001a", "#f4f1e8", "#0a4a9a", "#ffd200", "#1a1a1a", "#00a04a"];
  g.fillStyle = "#cfc8b4"; g.fillRect(0, 0, w, h);
  const cw = w / 8;
  for (let i = 0; i < 8; i++) {
    const x = i * cw, c = pal[(i * 5 + era) % pal.length], c2 = pal[(i * 3 + 1 + era) % pal.length];
    g.fillStyle = c; g.fillRect(x + 1, 2, cw - 2, h - 4);
    const k = (i + era) % 4;
    if (k === 0) { g.fillStyle = c2; g.beginPath(); g.arc(x + cw / 2, h * 0.38, cw * 0.3, 0, 7); g.fill(); }                    // filmaffiche: gezicht in een cirkel
    else if (k === 1) { g.fillStyle = c2; g.fillRect(x + 3, h * 0.15, cw - 6, h * 0.35); }                                         // theater: blok
    else if (k === 2) { g.fillStyle = c2; for (let s = 0; s < 3; s++) g.fillRect(x + 2, 6 + s * 10, cw - 4, 4); }                // circus/Messe: strepen
    else { g.fillStyle = c2; g.beginPath(); g.moveTo(x + 2, h - 6); g.lineTo(x + cw / 2, 8); g.lineTo(x + cw - 2, h - 6); g.fill(); }
    g.fillStyle = era === 4 ? "#ffffff" : "#1d1d1d"; g.fillRect(x + 3, h - 16, cw - 6, 3); g.fillRect(x + 3, h - 11, (cw - 6) * 0.6, 2);   // tekstregels (onleesbaar klein)
    if (era === 4 && i % 3 === 0) { g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(x + 1, 2, cw - 2, 5); }   // 1992: geplakt over oude affiches
  }
}
export const _parts = { bike, schwalbe, coal, letterbox, bucket };   // G3: test (tools/bot/g3show)
