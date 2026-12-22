// ===================== E7 · bouwdelen voor de binnenruimtes =====================
// Alles wat een kamer een kamer maakt: geverfde muur met lambrisering, plint, deur in een kozijn, raam met gordijn en radiator,
// lampen, planken met waar, boeken en glazen. interiors.js zet er de ruimtes mee op. Maten in meters.
import * as THREE from "three";
import { mergeDeep } from "./merge.js";
import { photoMat, relief } from "./photo.js";
import { furn } from "./assets.js";
import { roomLight } from "./light.js";

// ---------- basis ----------
export const lam = (o = {}) => new THREE.MeshLambertMaterial({ flatShading: true, ...o });
const smooth = (color, o = {}) => new THREE.MeshLambertMaterial({ color, ...o });
export const mat = (color, o = {}) => lam({ color, ...o });
export function box(w, h, d, m, x = 0, y = 0, z = 0) { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true; return me; }
export function cyl(rt, rb, h, m, x = 0, y = 0, z = 0, seg = 10) { const me = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true; return me; }
export function tex(w, h, draw, rep) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
export const tm = (t, o = {}) => lam({ map: t, ...o });
export function plane(w, h, m, x, y, z, ry = 0) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.y = ry; p.receiveShadow = true; return p; }
const grp = (...c) => { const g = new THREE.Group(); c.flat().forEach(x => x && g.add(x)); return g; };
export const klaar = g => { mergeDeep(g); return g; };   // één mesh per materiaal; de botsing blijft per meubel
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const memo = new Map(), eens = (k, f) => { if (!memo.has(k)) memo.set(k, f()); return memo.get(k); };
export const hout = (tint = 0xb89478) => eens("h" + tint, () => photoMat("hout", 1, 1, { tint }));
export const verf = c => eens("v" + c, () => relief(smooth(c), "muur"));
const glans = c => eens("g" + c, () => smooth(c));

// ---------- kamer ----------
// o: w, h, d · wall kleur of wallTex · low { h, color | tex: [naam, meters, tint, reliëf], line } · floor [naam, meters, tint] · ceil · lamp · bulb, bulbI, amb, ambI, tl
// lamp: „bol“ (opaalglas), „kap“ (stoffen kap), „fabriek“, „kaal“ (peer in een fitting), „tl“
export function room(S, o, M) {
  const { w = 4.4, h = 2.8, d = 4.2, wall = 0xb8ad8c, wallTex, wallMat, low, floor = ["boards", 1.7], ceil = 0xc4bda8, bulb, bulbI = 5, amb = 0x8a8370, ambI = 0.65, tl = false, plint = 0x5a4632, door = {}, lijst } = o;
  const fl = plane(w, d, photoMat(floor[0], w / floor[1], d / floor[1], { tint: floor[2] || 0xffffff }), 0, 0, 0); fl.rotation.x = -Math.PI / 2; S.add(fl);
  const wm = wallMat || (wallTex ? relief(new THREE.MeshLambertMaterial({ map: wallTex }), "muur") : verf(wall));
  S.add(box(w, h, 0.08, wm, 0, h / 2, -d / 2), box(0.08, h, d, wm, -w / 2, h / 2, 0), box(0.08, h, d, wm, w / 2, h / 2, 0), plane(w, h, wm, 0, h / 2, d / 2 - 0.02, Math.PI));
  const c = plane(w, d, verf(ceil), 0, h, 0); c.rotation.x = Math.PI / 2; S.add(c);
  // lambrisering en plint: een strook per muur, net voor de muur
  const lijn = (y, hh, dik, m) => { const e = 0.04 + dik / 2; return [box(w, hh, dik, m, 0, y, -d / 2 + e), box(dik, hh, d, m, -w / 2 + e, y, 0), box(dik, hh, d, m, w / 2 - e, y, 0)]; };
  const deco = new THREE.Group();
  if (low) {
    const lh = low.h || 1.3, [n, s, tint, nk] = low.tex || [], lm = L => n ? photoMat(n, L / s, lh / (low.sy || s), { tint: tint || 0xffffff, n: nk || 0 }) : verf(low.color);
    const a = lm(w), b = lm(d); S.add(plane(w, lh, a, 0, lh / 2, -d / 2 + 0.044), plane(d, lh, b, -w / 2 + 0.044, lh / 2, 0, Math.PI / 2), plane(d, lh, b, w / 2 - 0.044, lh / 2, 0, -Math.PI / 2), plane(w, lh, a, 0, lh / 2, d / 2 - 0.024, Math.PI));
    deco.add(...lijn(lh + 0.01, low.rand || 0.02, low.rand ? 0.03 : 0.012, low.rand ? hout(low.line) : glans(low.line || 0x4a4a3c)));
  }
  if (plint !== null) deco.add(...lijn(0.05, 0.1, 0.018, glans(plint)));
  if (lijst) deco.add(...lijn(h - 0.05, 0.1, 0.07, verf(ceil)), ...lijn(h - 0.13, 0.05, 0.03, verf(ceil)));
  klaar(deco); deco.children.forEach(m => m.castShadow = false); S.add(deco);
  if (door) { const D = deur({ kind: "glad", color: 0x6a4e34, ...door }); D.position.set(-w * 0.22, 0, d / 2 - 0.024); D.rotation.y = Math.PI; S.add(D);
    D.traverse(m => { if (m.isMesh) { const n = m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count; m.onBeforeRender = (r, sc, cam) => m.geometry.setDrawRange(0, cam.matrixWorld.elements[14] > d / 2 - 0.05 ? 0 : n); m.castShadow = false; } }); }   // staat de camera achter deze muur, dan is de deur weg
  S.userData.room = { w, d, h };
  const L = roomLight(S, { w, d, h, amb, ambI, bulb, bulbI, tl });
  lamp(S, M, o.lamp || (tl ? "tl" : "bol"), L, h, w); return L;
}
function lamp(S, M, kind, L, h, w) {
  const x = L.position.x, z = L.position.z, gl = c => new THREE.MeshBasicMaterial({ color: c }), koord = (a, b) => cyl(0.006, 0.006, a - b, glans(0x2a2620), x, (a + b) / 2, z, 5);
  if (kind === "tl") {   // Leuchtstofflampen: witte bak met twee buizen, twee stuks in een brede kamer
    const xs = w > 5 ? [-w / 4, w / 4] : [0];
    xs.forEach(k => { const g = grp(box(1.34, 0.05, 0.2, glans(0xd6d3c6), 0, -0.03, 0), box(1.34, 0.05, 0.03, glans(0xc6c3b6), 0, -0.07, 0), box(0.04, 0.09, 0.2, glans(0xb6b3a6), -0.66, -0.05, 0), box(0.04, 0.09, 0.2, glans(0xb6b3a6), 0.66, -0.05, 0));
      [-0.06, 0.06].forEach(q => { const t = cyl(0.018, 0.018, 1.24, gl(0xf6f8f0), 0, -0.085, q, 8); t.rotation.z = Math.PI / 2; g.add(t); }); g.traverse(m => m.castShadow = false); g.position.set(k, h, z); S.add(klaar(g)); });
    return;
  }
  const y = L.position.y;
  if (kind === "fabriek") { const f = furn(M, "hanging_industrial_lamp", { p: [x, h, z], s: [0.8, 0.62, 0.8] }); if (f) { f.traverse(m => m.castShadow = false); S.add(f, new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), gl(0xffe9b8))); S.children[S.children.length - 1].position.set(x, h - 0.76, z); L.position.y = h - 0.88; return; } }
  if (kind === "kap") { L.position.y = y - 0.12; S.add(koord(h, y)); const k = cyl(0.13, 0.27, 0.22, new THREE.MeshLambertMaterial({ color: 0xd8bc84, side: THREE.DoubleSide, emissive: 0x7a5a28 }), x, y, z, 24); k.geometry = new THREE.CylinderGeometry(0.13, 0.27, 0.22, 24, 1, true); k.castShadow = false; S.add(k); return; }
  if (kind === "bol") { S.add(koord(h, y + 0.12), cyl(0.045, 0.05, 0.05, glans(0x4a4438), x, y + 0.13, z, 12)); const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 14), gl(0xffedc8)); b.scale.y = 0.9; b.position.set(x, y, z); S.add(b); return; }
  S.add(koord(h, y + 0.05), cyl(0.022, 0.026, 0.06, glans(0x1e1c18), x, y + 0.07, z, 10)); const p = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), gl(0xffe9b8)); p.position.set(x, y, z); S.add(p);
}

// ---------- deur, raam, radiator ----------
// deur in kozijn, voorkant +z, draaipunt links. kind: glad, paneel, staal. Geeft de groep; .userData.leaf is het blad
export function deur({ w = 0.86, h = 2.02, kind = "paneel", color = 0x6a4e34, koz = null, open = 0, klink = 0xb8a878 } = {}) {
  const f = verf(koz ?? color), m = verf(color), donker = verf(new THREE.Color(color).multiplyScalar(0.78).getHex());
  const g = grp(klaar(grp(box(0.09, h + 0.09, 0.07, f, -w / 2 - 0.045, (h + 0.09) / 2, 0), box(0.09, h + 0.09, 0.07, f, w / 2 + 0.045, (h + 0.09) / 2, 0), box(w, 0.09, 0.07, f, 0, h + 0.045, 0))));
  const L = grp(box(w, h, 0.04, m, w / 2, h / 2, 0));
  if (kind === "paneel") [[0.26, 0.62], [0.66, 0.62], [0.26, 0.3], [0.66, 0.3]].forEach(([u, v], i) => { const ph = i < 2 ? h * 0.44 : h * 0.24, py = i < 2 ? h * 0.7 : h * 0.24, px = w * (i % 2 ? 0.72 : 0.28); L.add(box(w * 0.36, ph, 0.012, donker, px, py, 0.021), box(w * 0.28, ph - w * 0.08, 0.016, m, px, py, 0.026)); });
  if (kind === "staal") [0.35, 1.65].forEach(y => L.add(box(w * 0.9, 0.06, 0.02, donker, w / 2, y, 0.024)));
  L.add(box(0.035, 0.17, 0.012, glans(klink), w - 0.07, 1.04, 0.026)); const k = box(0.11, 0.018, 0.018, glans(klink), w - 0.11, 1.08, 0.055); L.add(k, box(0.018, 0.018, 0.04, glans(klink), w - 0.07, 1.08, 0.04));
  L.position.set(-w / 2, 0, -0.005); L.rotation.y = -open; klaar(L); g.add(L); g.userData.leaf = L; return g;
}
export const UIT = {   // wat je door het raam ziet: overkant van de straat, een binnenplaats met brandmuur, nieuwbouw, bomen, melkglas
  gevel: (g, w, h, n) => { lucht(g, w, h, n); g.fillStyle = n ? "#262633" : "#a0957f"; g.fillRect(0, h * 0.2, w, h); g.fillStyle = n ? "#2e2e3c" : "#b3a88f"; g.fillRect(0, h * 0.2, w, 6); g.fillRect(0, h * 0.6, w, 4); raster(g, w, h, 4, 2, 0.28, 0.4, n); },
  hof: (g, w, h, n) => { lucht(g, w, h, n); g.fillStyle = n ? "#241f22" : "#8a6f5e"; g.fillRect(0, h * 0.14, w * 0.62, h); g.fillStyle = n ? "#2a2830" : "#9c9484"; g.fillRect(w * 0.62, h * 0.3, w, h); const R = rng(5); for (let y = h * 0.14; y < h; y += 5) for (let x = 0; x < w * 0.62; x += 11) if (R() > 0.5) { g.fillStyle = n ? "rgba(0,0,0,.2)" : `rgba(${R() > 0.5 ? "60,30,20" : "210,180,150"},.16)`; g.fillRect(x + (y % 10 ? 5 : 0), y, 10, 4); } g.save(); g.beginPath(); g.rect(w * 0.62, h * 0.3, w, h); g.clip(); raster(g, w, h, 6, 3, 0.38, 0.3, n); g.restore(); },
  nieuw: (g, w, h, n) => { lucht(g, w, h, n); g.fillStyle = n ? "#25282f" : "#b4b2a8"; g.fillRect(0, h * 0.1, w, h); g.fillStyle = n ? "#1c1e24" : "#8e8c84"; for (let y = 0; y < 5; y++) g.fillRect(0, h * (0.1 + y * 0.2), w, 2); for (let x = 0; x < 6; x++) g.fillRect(x * w / 5, h * 0.1, 2, h); raster(g, w, h, 5, 5, 0.14, 0.2, n); },
  bomen: (g, w, h, n) => { lucht(g, w, h, n); const R = rng(9); for (let i = 0; i < 260; i++) { const v = R(); g.fillStyle = n ? `rgb(${18 + v * 14},${24 + v * 16},${26 + v * 12})` : `rgb(${70 + v * 40},${92 + v * 42},${52 + v * 24})`; g.beginPath(); g.arc(R() * w, h * (0.42 + R() * 0.6), 6 + R() * 12, 0, 7); g.fill(); } },
  melk: (g, w, h, n) => { g.fillStyle = n ? "#2a3040" : "#c8d0d0"; g.fillRect(0, 0, w, h); const R = rng(3); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(255,255,255,${R() * 0.07})`; g.fillRect(R() * w, R() * h, 5, 5); } },
};
function lucht(g, w, h, n) { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, n ? "#141a2a" : "#b4c4d0"); q.addColorStop(1, n ? "#262c3c" : "#d8dcd8"); g.fillStyle = q; g.fillRect(0, 0, w, h); }
function raster(g, w, h, nx, ny, y0, dy, n) { const R = rng(21), sx = w / nx; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = sx * (i + 0.28), y = h * (y0 + j * dy), ww = sx * 0.44, hh = h * dy * 0.6, aan = n && R() > 0.62; g.fillStyle = n ? "#33333f" : "#cfc6ae"; g.fillRect(x - 3, y - 3, ww + 6, hh + 6); g.fillStyle = aan ? "#d8a860" : n ? "#151822" : "#56626a"; g.fillRect(x, y, ww, hh); g.fillStyle = n ? "#33333f" : "#d8d0b8"; g.fillRect(x + ww / 2 - 1.5, y, 3, hh); g.fillRect(x, y + hh * 0.3, ww, 3); } }
const ribbel = (w, h, n, a, m) => { const p = new THREE.PlaneGeometry(w, h, n * 4, 1), P = p.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, Math.sin((P.getX(i) / w) * n * 6.283) * a); p.computeVertexNormals(); const q = new THREE.Mesh(p, m); q.receiveShadow = true; return q; };
// raam, voorkant +z; y = onderkant. view: zie UIT. gordijn = kleur, net = vitrage, rad = radiator eronder
export function raam({ w = 1.1, h = 1.3, y = 0.95, view = "gevel", nacht = false, winter = false, koz = 0xd2cab4, gordijn, net = false, rad = false, boven = true } = {}) {
  const g = new THREE.Group(), K = glans(koz), f = new THREE.Group(), st = 0.07;
  const uit = plane(w, h, new THREE.MeshBasicMaterial({ map: eens("uit" + view + nacht, () => tex(256, 256, (c, a, b) => UIT[view](c, a, b, nacht))), color: nacht ? 0xc8c8d0 : winter ? 0xccd2da : 0xe6e6e0 }), 0, y + h / 2, 0.048); uit.userData.raam = true; uit.receiveShadow = false; g.add(uit);
  f.add(box(w + st * 2, st, 0.05, K, 0, y + h + st / 2, 0.07), box(w + st * 2, st, 0.05, K, 0, y - st / 2, 0.07), box(st, h, 0.05, K, -w / 2 - st / 2, y + h / 2, 0.07), box(st, h, 0.05, K, w / 2 + st / 2, y + h / 2, 0.07), box(0.055, h, 0.04, K, 0, y + h / 2, 0.066));
  if (boven) f.add(box(w, 0.045, 0.045, K, 0, y + h * 0.72, 0.068)); f.add(box(w + 0.26, 0.035, 0.2, verf(koz), 0, y - st - 0.01, 0.13));
  g.add(klaar(f));
  if (net) { const n = ribbel(w + 0.16, h * (net === "half" ? 0.52 : 1.02), 9, 0.012, eens("net", () => new THREE.MeshLambertMaterial({ color: 0xf2efe4, transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false, emissive: 0x2a2a26 }))); n.position.set(0, net === "half" ? y + h * 0.26 : y + h * 0.5, 0.115); g.add(n); if (net === "half") g.add(box(w + 0.14, 0.014, 0.014, glans(0xb8a060), 0, y + h * 0.53, 0.115)); }
  if (gordijn != null) { const m = eens("gor" + gordijn, () => smooth(gordijn, { side: THREE.DoubleSide })); [-1, 1].forEach(k => { const c = ribbel(w * 0.3, h + 0.5, 4, 0.035, m); c.position.set(k * (w / 2 + 0.06), y + h / 2 - 0.08, 0.2); c.castShadow = true; g.add(c); }); const r = cyl(0.014, 0.014, w + 0.6, hout(), 0, y + h + 0.19, 0.2, 8); r.rotation.z = Math.PI / 2; g.add(r); }
  if (rad) { const r = radiator(Math.min(w, 1.0)); r.position.set(0, 0.12, 0.15); g.add(r); }
  return g;
}
export function radiator(w = 0.9, h = 0.58, c = 0xc8c0a8) { const g = new THREE.Group(), m = glans(c), n = Math.round(w / 0.062); for (let i = 0; i < n; i++) g.add(cyl(0.024, 0.024, h, m, -w / 2 + 0.03 + i * 0.062, h / 2, 0, 8), box(0.045, 0.05, 0.13, m, -w / 2 + 0.03 + i * 0.062, h - 0.02, 0), box(0.045, 0.05, 0.13, m, -w / 2 + 0.03 + i * 0.062, 0.03, 0)); g.add(cyl(0.013, 0.013, 0.2, m, w / 2 + 0.03, 0, 0, 6)); return klaar(g); }
// zet iets tegen een muur: muur „achter“, „links“ of „rechts“, u = plek langs de muur
export function aan(S, g, muur, u) { const { w, d } = S.userData.room; if (muur === "achter") g.position.set(u, g.position.y, -d / 2); else { const k = muur === "links" ? -1 : 1; g.position.set(k * w / 2, g.position.y, u); g.rotation.y = -k * Math.PI / 2; } S.add(g); return g; }

// ---------- klein spul ----------
// lijst aan de muur: draw(g,w,h) tekent het beeld; m = kleur van de lijst
export function lijst(w, h, draw, m = 0x3a2818) { const f = klaar(grp(box(w + 0.05, 0.03, 0.025, hout(m), 0, h / 2, 0.055), box(w + 0.05, 0.03, 0.025, hout(m), 0, -h / 2, 0.055), box(0.03, h, 0.025, hout(m), -w / 2, 0, 0.055), box(0.03, h, 0.025, hout(m), w / 2, 0, 0.055))), g = grp(f, plane(w, h, tm(tex(256, Math.round(256 * h / w), draw)), 0, 0, 0.05)); return g; }
export const landschap = (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h * 0.6); q.addColorStop(0, "#8fa6b8"); q.addColorStop(1, "#dcd2b4"); g.fillStyle = q; g.fillRect(0, 0, w, h); const R = rng(31); for (let k = 0; k < 3; k++) { g.fillStyle = ["#8a9a8a", "#66785a", "#4e5e3a"][k]; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * (0.5 + k * 0.13) + Math.sin(x / (26 - k * 5) + k * 2) * h * 0.04 + R() * 3); g.lineTo(w, h); g.fill(); } };
export const kalender = (maand, jaar) => (g, w, h) => { g.fillStyle = "#efe8d2"; g.fillRect(0, 0, w, h); g.fillStyle = "#8a2a22"; g.fillRect(0, 0, w, h * 0.2); g.fillStyle = "#f4eeda"; g.font = `bold ${h * 0.11}px Arial`; g.textAlign = "center"; g.fillText(maand, w / 2, h * 0.14); g.fillStyle = "#333"; g.font = `${h * 0.075}px Arial`; for (let i = 0; i < 31; i++) { g.fillStyle = i % 7 === 6 ? "#a83428" : "#333"; g.fillText(i + 1, w * (0.12 + (i % 7) * 0.127), h * (0.36 + Math.floor(i / 7) * 0.13)); } };
// planken met waar uit een DDR-winkel: pakken met algemene opschriften, potten, blikken. Eén tekening voor alles.
const WAAR = [["MEHL", "#e8e0c8", "#2a4a7a"], ["ZUCKER", "#dfe4e6", "#1f4f86"], ["SALZ", "#e6e2d4", "#8a2a22"], ["NUDELN", "#d8b23e", "#7a2a1a"], ["REIS", "#e8dcb8", "#3a6a3a"], ["GRIESS", "#e6d6a8", "#8a4a1a"], ["MALZKAFFEE", "#7a3a22", "#f0dca8"], ["ERBSEN", "#7a9a4a", "#f4f0dc"], ["KEKSE", "#c85a30", "#f6ecd0"], ["TEE", "#3a5a4a", "#e8d8a0"], ["PUDDING", "#e8c8a0", "#8a2a3a"], ["SEIFE", "#b8c8d0", "#2a4a6a"], ["STÄRKE", "#d8dce0", "#4a4a7a"], ["HAFER", "#c8a868", "#4a2a12"], ["SENF", "#d8a828", "#5a2a10"], ["ZWIEBACK", "#d89a50", "#f8f0d8"]];
const waarTex = () => eens("waar", () => tm(tex(512, 512, g => WAAR.forEach(([t, a, b], i) => { const x = (i % 4) * 128, y = Math.floor(i / 4) * 128; g.fillStyle = a; g.fillRect(x, y, 128, 128); g.fillStyle = b; g.fillRect(x, y + 34, 128, 40); g.fillRect(x, y + 104, 128, 6); g.fillStyle = a; g.font = `bold ${t.length > 7 ? 17 : 24}px Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, x + 64, y + 55); g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(x, y, 6, 128); g.fillRect(x + 122, y, 6, 128); }))));
const cel = (geo, i) => { const u = geo.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, ((i % 4) + 0.02 + u.getX(k) * 0.96) / 4, 1 - (Math.floor(i / 4) + 0.98 - u.getY(k) * 0.96) / 4); return geo; };
export const pak = (i, w, h, d, x, y, z) => { const m = box(w, h, d, waarTex(), x, y + h / 2, z); cel(m.geometry, i); return m; };
export const blik = (i, r, h, x, y, z) => { const m = cyl(r, r, h, waarTex(), x, y + h / 2, z, 12); const u = m.geometry.attributes.uv, nz = m.geometry.attributes.normal; for (let k = 0; k < u.count; k++) { const kant = Math.abs(nz.getY(k)) < 0.5; u.setXY(k, kant ? (u.getX(k) * 2) % 1 : 0.5, kant ? u.getY(k) : 0.05); } cel(m.geometry, i); return m; };
const glas = c => eens("glas" + c, () => smooth(c, { transparent: true, opacity: 0.82 }));
export const pot = (c, x, y, z, s = 1) => grp(cyl(0.042 * s, 0.042 * s, 0.11 * s, glas(c), x, y + 0.055 * s, z, 12), cyl(0.036 * s, 0.036 * s, 0.018, glans(0xb8b4a4), x, y + 0.12 * s, z, 12));
export const fles = (c, x, y, z, s = 1, et = 0xe8e0c8) => grp(cyl(0.036 * s, 0.037 * s, 0.19 * s, glas(c), x, y + 0.095 * s, z, 12), cyl(0.013 * s, 0.034 * s, 0.05 * s, glas(c), x, y + 0.215 * s, z, 12), cyl(0.013 * s, 0.013 * s, 0.05 * s, glas(c), x, y + 0.262 * s, z, 8), cyl(0.0372 * s, 0.0378 * s, 0.075 * s, glans(et), x, y + 0.1 * s, z, 12));
export const pils = (x, y, z, vol = 0.8) => grp(cyl(0.036, 0.029, 0.15 * vol, eens("bier", () => smooth(0xd8a03a, { emissive: 0x3a2404 })), x, y + 0.012 + 0.075 * vol, z, 12), cyl(0.0375, 0.036, 0.022, glans(0xf6f0de), x, y + 0.02 + 0.15 * vol, z, 12), cyl(0.0385, 0.0295, 0.165, eens("bg", () => smooth(0xe8eef0, { transparent: true, opacity: 0.22, depthWrite: false })), x, y + 0.083, z, 12), cyl(0.05, 0.05, 0.004, glans(0xd8ccb0), x, y + 0.002, z, 12));
export const kop = (x, y, z) => grp(cyl(0.065, 0.045, 0.01, glans(0xf0ece0), x, y + 0.006, z, 14), cyl(0.038, 0.026, 0.055, glans(0xf0ece0), x, y + 0.036, z, 14), cyl(0.034, 0.034, 0.002, glans(0x3a2012), x, y + 0.0635, z, 12));
// een rij boeken of ordners op een plank van lengte l
export function rij(l, y, z, seed = 3, o = {}) { const g = new THREE.Group(), R = rng(seed * 97 + 11), K = o.kleuren || [0x6a2a22, 0x2a4260, 0xb8a47a, 0x3e5236, 0x3a3230, 0x8a6a3a, 0x7a766a]; let x = -l / 2; while (x < l / 2 - 0.05) { const d = (o.dik || 0.026) * (0.7 + R() * 0.9), h = (o.h || 0.22) * (0.82 + R() * 0.24); if (R() > (o.gat || 0.05)) g.add(box(d * 0.94, h, o.d || 0.15, glans(K[Math.floor(R() * K.length)]), x + d / 2, y + h / 2, z)); else x += d; x += d; } return g; }
export const ordners = (l, y, z, seed = 3, gat = 0.08) => { const g = rij(l, y, z, seed, { dik: 0.075, h: 0.3, d: 0.26, gat, kleuren: [0x7a7e76, 0x8e887a, 0x5a6068, 0xa89a7c, 0x6a5a4a] }), et = []; g.children.forEach(m => et.push(box(m.geometry.parameters.width * 0.62, 0.09, 0.004, glans(0xe4dcc4), m.position.x, y + 0.19, z + 0.132))); g.add(...et); return g; };
// open stellage van staal of hout, voorkant +z
export function stelling({ w = 1, h = 1.9, d = 0.36, n = 5, staal = true, tint = 0xffffff, rug = false } = {}) { const m = staal ? glans(0x737a72) : hout(tint), g = new THREE.Group(), t = 0.03; [-1, 1].forEach(k => staal ? [-1, 1].forEach(q => g.add(box(t, h, t, m, k * (w / 2 - t / 2), h / 2, q * (d / 2 - t / 2)))) : g.add(box(t, h, d, m, k * (w / 2 - t / 2), h / 2, 0))); for (let i = 0; i < n; i++) g.add(box(w - 0.01, 0.022, d, m, 0, 0.1 + i * (h - 0.14) / (n - 1), 0)); if (rug) g.add(box(w, h, 0.012, m, 0, h / 2, -d / 2)); g.userData.y = i => 0.111 + i * (h - 0.14) / (n - 1); return g; }
export const tafel = (w, d, h = 0.76, tint = 0xffffff, poot = 0x5a4634) => { const m = hout(tint), p = hout(poot), g = grp(box(w, 0.035, d, m, 0, h - 0.018, 0), box(w - 0.14, 0.09, 0.02, p, 0, h - 0.08, d / 2 - 0.08), box(w - 0.14, 0.09, 0.02, p, 0, h - 0.08, -d / 2 + 0.08)); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => g.add(cyl(0.028, 0.019, h - 0.035, p, a * (w / 2 - 0.07), (h - 0.035) / 2, b * (d / 2 - 0.07), 8))); return g; };
export const stoel = (M, x, z, r = 0, tint = 0x9a6f48) => furn(M, "painted_wooden_chair_01", { p: [x, 0, z], r, s: 0.92, tint });
