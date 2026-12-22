// ===================== E7 · de grens van dichtbij: poorten, borden en versperringen in de wijk =====================
// Wat je aan het eind van een straat ziet voordat de Muur komt. Vast (BRONNEN → E7): viertalige borden „Grenzgebiet – Betreten und Befahren
// verboten“ en rood-witte Absperrgeländer en palen aan het begin van het grensgebied. De dienstpoorten in de Hinterlandmauer bestonden;
// op welke hoek ze hier staan is verzonnen. In augustus 1961 staan er geverfde houten hekken en een wachthuisje bij het draad.
import * as THREE from "three";
import { mergeDeep } from "./merge.js";

export const POORTEN = [-23.75, 4.75, 33.25];                                   // x van de dienstpoorten (eind van een zijstraat)
const STRATEN = [-33.25, -14.25, 14.25, 23.75, 42.75];                          // hier alleen hek en bord

// bouwdelen, ook voor de overgang in de Bornholmer Straße (bornholm.js)
export function delen({ canvasTex, lam }) {
  const sm = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
  const B = (g, w, h, d, m, x, y, z, ry = 0) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); q.rotation.y = ry; q.castShadow = q.receiveShadow = true; g.add(q); return q; };
  const C = (g, r, h, m, x, y, z, seg = 10) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
  // rood-wit: vlakken van 25 cm; de uv telt mee met de lengte
  const rw = canvasTex(64, 16, (g, w, h) => { g.fillStyle = "#e9e5da"; g.fillRect(0, 0, w, h); g.fillStyle = "#b3211b"; g.fillRect(0, 0, w / 2, h); g.fillStyle = "rgba(40,34,26,.12)"; for (let i = 0; i < 26; i++) g.fillRect((i * 37) % w, (i * 11) % h, 3, 1); }, 1); rw.wrapS = THREE.RepeatWrapping;
  const RW = new THREE.MeshLambertMaterial({ map: rw });
  const balk = (g, L, h, d, x, y, z, ry = 0) => { const q = B(g, L, h, d, RW, x, y, z, ry), u = q.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * L * 2); return q; };
  const paal = (g, x, z, h = 0.9) => { const q = C(g, 0.055, h, RW, x, h / 2, z), u = q.geometry.attributes.uv; for (let i = 0; i < u.count; i++) { const v = u.getY(i); u.setXY(i, v * h * 2, u.getX(i)); } return q; };
  // het viertalige bord (de tekst in het Duits is vast, de drie vertalingen volgen het echte bord in klein schrift)
  const bordT = canvasTex(280, 200, (g, w, h) => { g.fillStyle = "#e8e6dc"; g.fillRect(0, 0, w, h); g.strokeStyle = "#1b1b19"; g.lineWidth = 5; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = "#161614"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 42px Arial"; g.fillText("Grenzgebiet", w / 2, 40); g.font = "bold 17px Arial"; g.fillText("Betreten und Befahren verboten!", w / 2, 74); g.font = "bold 13px Arial"; ["Frontier area", "No trespassing", "Zone frontière · Passage interdit", "Пограничная зона · Вход воспрещён"].forEach((t, i) => g.fillText(t, w / 2, 102 + i * 22)); }, 1);
  const bordM = new THREE.MeshLambertMaterial({ map: bordT }), wit = sm(0xe0ddd2), grijs = sm(0x6f736c), don = sm(0x2f322e);
  const bord = (g, x, y, z, ry = Math.PI, mast = true) => { if (mast) C(g, 0.035, y + 0.3, grijs, x, (y + 0.3) / 2, z + 0.03); B(g, 0.86, 0.62, 0.025, wit, x, y, z, ry); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.6), bordM); p.position.set(x, y, z - 0.016); p.rotation.y = ry; g.add(p); };
  // Absperrgeländer: staanders en twee balken, 1 m hoog
  const hek = (g, x0, x1, z) => { const n = Math.max(1, Math.round((x1 - x0) / 1.6)); for (let i = 0; i <= n; i++) paal(g, x0 + (x1 - x0) * i / n, z, 0.84); balk(g, x1 - x0, 0.11, 0.045, (x0 + x1) / 2, 0.76, z); balk(g, x1 - x0, 0.08, 0.04, (x0 + x1) / 2, 0.42, z); };
  // wachthuisje: 1,1 × 1,1 m, ramen rondom, plat dak
  const ruit = lam({ color: 0x46555c, emissive: 0x141a1c, flatShading: false });
  const huisje = (g0, x, z, hout) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(0.86); g0.add(g); x = z = 0; const m = sm(hout ? 0x6a5238 : 0x8b9086), d = sm(hout ? 0x4a3826 : 0x5c625a); B(g, 1.1, 1.05, 1.1, m, x, 0.53, z); B(g, 1.02, 0.78, 1.02, ruit, x, 1.44, z); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => B(g, 0.09, 0.8, 0.09, m, x + a * 0.5, 1.44, z + b * 0.5)); B(g, 1.32, 0.1, 1.32, d, x, 1.9, z); B(g, 0.5, 0.95, 0.02, d, x - 0.1, 0.5, z - 0.56); };

  return { sm, B, C, balk, paal, bord, hek, huisje, wit, grijs, don };
}

export function buildGrens(D, K, Z) {
  const root = new THREE.Group(); root.name = "grens"; D.add(root);
  const M = new THREE.Group(), E = new THREE.Group(); root.add(M, E); const out = { boxes: [], poorten: M, vroeg: E };
  let ch = 1; const late = () => ch === 2 || ch === 3, vroeg = () => ch < 2;
  const { sm, B, C, balk, paal, bord, hek, huisje, wit, grijs, don } = delen(K);
  const vast = (x0, x1, z0, z1, y1, on) => out.boxes.push({ x0, x1, z0, z1, y0: 0, y1, on });
  // ---------- vanaf Akte II: dienstpoort in de Hinterlandmauer ----------
  const staal = sm(0x5f6a60), staal2 = sm(0x4d574e), beton = sm(0xaaa79c), zh = Z.hint;
  const lampK = K.lampMat;
  POORTEN.forEach((x, i) => { const g = new THREE.Group();
    [-1.95, 1.95].forEach(k => { B(g, 0.42, 3.5, 0.46, beton, x + k, 1.75, zh - 0.06); B(g, 0.5, 0.1, 0.54, sm(0x8c897e), x + k, 3.54, zh - 0.06); });
    [-1, 1].forEach(k => { const c = x + k * 0.87; B(g, 1.7, 2.78, 0.06, staal, c, 1.48, zh - 0.17); [0.16, 1.48, 2.8].forEach(y => B(g, 1.7, 0.09, 0.05, staal2, c, y, zh - 0.215)); [-0.8, 0, 0.8].forEach(q => B(g, 0.08, 2.74, 0.05, staal2, c + q, 1.48, zh - 0.213)); [0.5, 2.4].forEach(y => B(g, 0.12, 0.22, 0.08, don, x + k * 1.7, y, zh - 0.21)); });
    const rail = B(g, 3.7, 0.04, 0.3, staal2, x, 0.025, zh - 0.2); rail.castShadow = false; B(g, 0.34, 0.1, 0.1, don, x, 1.3, zh - 0.25);
    { const gs = [2.98, 3.1, 3.22]; gs.forEach(y => B(g, 3.5, 0.018, 0.018, don, x, y, zh - 0.17)); [-1.6, -0.8, 0, 0.8, 1.6].forEach(q => B(g, 0.03, 0.42, 0.03, don, x + q, 3.06, zh - 0.17)); }
    bord(g, x - 0.87, 1.7, zh - 0.27, Math.PI, false);
    // slagboom ervoor, met een doorgang voor de post; bord en lamp ernaast
    const zb = zh - 1.75; paal(g, x - 1.85, zb, 0.95); paal(g, x + 1.85, zb, 0.95); balk(g, 3.5, 0.11, 0.09, x, 0.84, zb); B(g, 0.28, 0.36, 0.24, don, x + 1.98, 0.76, zb); hek(g, x - 4.2, x - 2.0, zb); hek(g, x + 3.5, x + 4.3, zb);
    vast(x - 4.3, x + 4.3, zb - 0.1, zb + 0.1, 1.1, late); huisje(g, x + 2.8, zh - 1.35, false); vast(x + 2.2, x + 3.4, zh - 1.95, zh - 0.7, 1.9, late);
    C(g, 0.05, 4.4, grijs, x + 2.35, 2.2, zh - 0.42); B(g, 0.06, 0.06, 0.8, grijs, x + 2.35, 4.4, zh - 0.8); B(g, 0.3, 0.12, 0.42, lampK, x + 2.35, 4.36, zh - 1.2);
    if (i !== 1) bord(g, x - 3.1, 1.5, zb - 0.02);
    M.add(g); });
  STRATEN.forEach(x => { const z = zh - 1.75; hek(M, x - 2.2, x + 2.2, z); bord(M, x, 1.5, z + 0.12); vast(x - 2.3, x + 2.3, z - 0.1, z + 0.1, 1.1, late); });
  // witte streep op de rijbaan: tot hier
  [...POORTEN, ...STRATEN].forEach(x => { const s = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.22), wit); s.rotation.x = -Math.PI / 2; s.position.set(x, 0.052, zh - 2.25); s.receiveShadow = true; M.add(s); });

  // ---------- Akte I: houten hekken, zandzakken en een wachthuisje bij het draad ----------
  const hout = sm(0x7a6244), zak = sm(0x9a8c6c);
  POORTEN.forEach((x, i) => { const z = zh - 1.55; [-1.7, 1.7].forEach(k => { [-0.3, 0.3].forEach(q => { const p = B(E, 0.08, 1.25, 0.08, hout, x + k, 0.58, z + q * 0.75); p.rotation.x = -q * 1.35; }); }); balk(E, 4.2, 0.17, 0.05, x, 0.86, z); balk(E, 4.2, 0.12, 0.05, x, 0.5, z); vast(x - 2.2, x + 2.2, z - 0.3, z + 0.3, 1.1, vroeg);
    if (i !== 1) { huisje(E, x + 3.1, zh - 1.2, true); vast(x + 2.5, x + 3.7, zh - 1.8, zh - 0.6, 1.9, vroeg); }
    for (let r = 0; r < 3; r++) for (let q = 0; q < 5 - r; q++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), zak); s.scale.set(1.35, 0.55, 0.85); s.position.set(x - 3.4 + q * 0.42 + r * 0.21, 0.11 + r * 0.19, zh - 1.0); s.castShadow = true; E.add(s); } });
  STRATEN.forEach(x => { const z = zh - 1.55; [-1.2, 1.2].forEach(k => [-0.3, 0.3].forEach(q => { const p = B(E, 0.08, 1.2, 0.08, hout, x + k, 0.56, z + q * 0.7); p.rotation.x = -q * 1.35; })); balk(E, 3.2, 0.16, 0.05, x, 0.98, z); vast(x - 1.7, x + 1.7, z - 0.3, z + 0.3, 1, vroeg); });
  [M, E].forEach(g => mergeDeep(g)); root.traverse(o => { o.userData.noCol = true; });
  out.setEra = c => { ch = c; M.visible = late(); E.visible = vroeg(); };
  // posten bij de poort (figuren uit world.js), kijken de straat in
  out.posten = person => { const L = []; POORTEN.forEach((x, i) => { const p = person(0x55634a, 40 + i, "fig_vopo"); p.position.set(x + (i === 1 ? -2.3 : 2.0), 0, zh - 2.3); p.rotation.y = Math.PI + (i - 1) * 0.4; p.traverse(o => { o.userData.noCol = true; }); if (p.userData.A) p.userData.A.play("idle", 0, 1, i * 0.31); root.add(p); L.push(p); vast(p.position.x - 0.18, p.position.x + 0.18, p.position.z - 0.18, p.position.z + 0.18, 1.7, () => ch < 4); }); out.tick = dt => L.forEach(p => { p.visible = ch < 4; if (p.visible && p.userData.A) p.userData.A.update(dt); }); return L; };
  return out;
}
