// ===================== R1 · decorstukken voor de regie: figuranten, rekwisieten en vaste camerastandpunten =====================
// Een STAGE-regel kan `build: "naam"` hebben. De functie krijgt K (gereedschap) en geeft { poi, on, tick, end }:
//  poi = { naam: { p: [x,y,z] | () => Vector3, l: idem, fov, push } } → regelveld cam: "poi:naam"
//  on  = { gebeurtenis: () => … } → regelveld ev: "gebeurtenis";  tick(dt, t) per beeld.
import * as THREE from "three";

const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, flatShading: true, ...o });
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof m === "number" ? lam(m) : m); q.position.set(x, y, z); q.castShadow = true; q.receiveShadow = true; return q; };
const cyl = (a, b, h, m, x = 0, y = 0, z = 0, s = 8) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, s), typeof m === "number" ? lam(m) : m); q.position.set(x, y, z); q.castShadow = true; return q; };
const line = (c, r = 0.008) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 4), lam(c)); m.userData.set = (a, b) => { const d = new THREE.Vector3().subVectors(b, a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, Math.max(0.001, d.length()), 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }; return m; };

// een vrachtwagen van rond 1960 (ronde neus, houten laadbak, huif), ±5 m lang; schaal van de wijk zit in de groep
export function lorry(tarp = true) {
  const g = new THREE.Group(), body = lam(0x4a5240), dk = lam(0x23261f), wood = lam(0x5d4a32), cloth = lam(0x59583f), glass = lam(0x1c2428), rub = lam(0x161614);
  g.add(box(1.7, 0.75, 1.15, body, 0, 1.15, 1.75), box(1.5, 0.55, 0.7, body, 0, 1.0, 2.55), box(1.62, 0.62, 1.0, body, 0, 1.78, 1.72), box(1.38, 0.42, 0.05, glass, 0, 1.8, 2.24), box(1.66, 0.36, 0.55, glass, 0, 1.8, 1.8), box(1.7, 0.08, 1.2, body, 0, 2.12, 1.7));
  g.add(box(1.9, 0.16, 0.12, dk, 0, 0.62, 2.95), box(1.1, 0.4, 0.05, dk, 0, 0.98, 2.92), box(1.95, 0.1, 3.4, wood, 0, 0.98, -0.65)); [[-0.95, 0], [0.95, 0]].forEach(([x]) => g.add(box(0.05, 0.42, 3.4, wood, x, 1.22, -0.65)));
  if (tarp) { g.add(box(1.92, 1.05, 3.3, cloth, 0, 1.9, -0.65), box(1.5, 0.22, 3.3, cloth, 0, 2.48, -0.65)); } else { for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.07, 4, 12), lam(0x3a3630)); r.rotation.x = Math.PI / 2; r.position.set((i % 2 ? 0.42 : -0.42), 1.12 + Math.floor(i / 2) * 0.14, -0.2 - (i % 3) * 0.8); g.add(r); } for (let i = 0; i < 6; i++) g.add(box(0.11, 0.11, 2.4, 0x8d8a80, -0.5 + (i % 3) * 0.13, 1.1 + Math.floor(i / 3) * 0.12, -1.1)); }
  [[-0.8, 1.95], [0.8, 1.95], [-0.8, -1.3], [0.8, -1.3], [-0.8, -1.95], [0.8, -1.95]].forEach(([x, z]) => { const w = cyl(0.44, 0.44, 0.26, rub, x, 0.44, z, 12); w.rotation.z = Math.PI / 2; g.add(w); });
  const lampM = new THREE.MeshBasicMaterial({ color: 0xfff0c4 }); g.userData.lamps = [-0.68, 0.68].map(x => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 10), lampM); l.rotation.x = Math.PI / 2; l.position.set(x, 1.0, 2.97); g.add(l); return l; });
  return g;
}
// lichtkegel van een koplamp (goedkoop: een doorschijnende kegel)
export function beam(len = 7, r = 1.5, col = 0xffe9b0, op = 0.1) { const g = new THREE.ConeGeometry(r, len, 14, 6, true); g.translate(0, -len / 2, 0); g.rotateX(-Math.PI / 2); { const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = Math.pow(1 - Math.min(1, Math.abs(p.getZ(i)) / len), 1.6); c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = k; } g.setAttribute("color", new THREE.BufferAttribute(c, 3)); } const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col, vertexColors: true, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.userData.noCol = true; return m; }
export function coil(r = 0.3) { const g = new THREE.Group(), m = lam(0x3b3935); for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 3, 14), m); t.position.z = (i - 2) * 0.05; t.rotation.z = i * 0.7; g.add(t); for (let k = 0; k < 6; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.008, 0.008), m); const a = k * 1.05 + i; b.position.set(Math.cos(a) * r, Math.sin(a) * r, (i - 2) * 0.05); b.rotation.z = a + 0.8; g.add(b); } } return g; }

export const BUILD = {
  leeg: () => ({ tick() { }, end() { } }),   // V4: geen decor, alleen de figuren uit `who` (foto op het Kollwitzplatz)
  // ---- Akte I · 13 augustus 1961 · de koffer aan de waslijn ----
  line61(K) {
    const { SC, u, extra } = K, objs = [], add = o => { SC.add(o); objs.push(o); return o; };
    const hx = -28.5, fz = 24 - K.X.clear(hx + 0.95, 24, hx + 0.95, 19.5), wx = -27.62, sy = 3.93, wy = 4.32, SW = 0.13;   // voordeur, gevel, raam op de derde verdieping (raster van oldBlock), hoogte van de stoep
    // de agent voor de deur, de vrouw in het raam, de menigte op straat (kijkt afwisselend naar het raam en de agent)
    const cop = extra("cop", { fig: "fig_vopo", n: "Policeman", age: 21 }, [hx + 0.1, fz + 0.42], 0.1, 0.06); cop.stance = "back";
    const w = extra("woman", { fig: "fig_burgeres", n: "Woman", age: 38 }, [wx, fz + 0.03], 0, sy - 0.76); w.stance = "fold"; w.hideLegs(); w.mood = { up: 0.4, sad: 0.6 };
    { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.66), new THREE.MeshBasicMaterial({ color: 0x17120e })); d.position.set(wx, wy, fz + 0.016); add(d); [-1, 1].forEach(k => { const v = box(0.02, 0.62, 0.17, 0xcfc8b4, wx + k * 0.21, wy, fz + 0.09); v.rotation.y = k * -0.5; add(v); }); }   // het raam staat open
    const crowd = [["fig_vrouw", -30.9, 23.0, 58], ["fig_burger", -31.6, 23.7, 44], ["fig_burgeres", -30.3, 23.9, 29], ["fig_arbeider", -32.3, 22.7, 50], ["fig_burger", -24.7, 22.6, 33], ["fig_vrouw", -24.1, 23.2, 63], ["fig_burgeres", -23.5, 22.4, 24], ["fig_arbeider", -25.3, 22.1, 39], ["fig_burger", -31.1, 24.7, 26]]
      .map(([fig, x, z, age], i) => { const a = extra("c" + i, { fig, n: "", age }, [x, z], Math.atan2(hx - x, fz - z)); a.stance = ["fold", "pocket", "cross", "open", "hip"][i % 5]; return a; });
    const kx = new THREE.Vector3(wx, wy + 0.1, fz), cp = new THREE.Vector3(hx + 0.1, 1.3, fz + 0.4);
    crowd.forEach((a, i) => { a.look = () => (Math.floor(tt * 0.35 + i * 0.7) % 3 ? kx : cp); });
    let tt = 0, y = sy - 0.55, goal = sy - 0.85, drop = 0, swing = 0.05;
    const top = new THREE.Vector3(wx, sy + 0.12, fz + 0.2), cs = new THREE.Group(); cs.add(box(0.42, 0.3, 0.14, 0x6a4a30), box(0.43, 0.03, 0.15, 0x3a281a, 0, 0.05, 0), box(0.12, 0.03, 0.03, 0x3a281a, 0, 0.17, 0)); [-0.14, 0.14].forEach(x => cs.add(box(0.025, 0.31, 0.15, 0x2a1d14, x, 0, 0))); cs.scale.setScalar(u); add(cs);
    const ln = add(line(0xd8d2c0, 0.006)), shoe = new THREE.Group(); shoe.add(box(0.05, 0.035, 0.13, 0x7a2e26, 0, 0.018, 0), box(0.05, 0.04, 0.05, 0x7a2e26, 0, 0.045, -0.035)); shoe.visible = false; add(shoe);
    const cloth = [0xd9d2c0, 0x5a6a86, 0x8a4a3a, 0xc8b070].map((c, i) => { const q = box(0.24, 0.02, 0.18, c, wx + (i - 1.5) * 0.23, SW + 0.02, fz + 0.75 + (i % 2) * 0.2); q.rotation.y = i * 1.3; q.visible = false; return add(q); });
    let men = [];
    const caseP = () => cs.position;
    return {
      poi: {
        house: { p: [wx + 0.35, 1.05, fz + 3.75], l: [hx + 0.62, 2.5, fz], fov: 66, push: 0.05 },
        window: { p: [wx + 0.9, 1.5, fz + 2.6], l: () => new THREE.Vector3(wx, sy - 0.12, fz), fov: 30, push: 0.06 },
        cop: { p: [hx + 0.95, 1.22, fz + 1.75], l: [hx + 0.08, 1.2, fz + 0.4], fov: 30, push: 0.05 },
        case: { p: [wx + 0.7, 1.35, fz + 2.3], l: caseP, fov: 32, push: 0.04 },
        shoe: { p: [wx + 0.3, SW + 0.5, fz + 1.7], l: [wx, SW + 0.04, fz + 0.56], fov: 40, push: 0.1 },
        men: { p: [hx + 1.2, 1.0, fz + 1.9], l: () => men.length ? men[0].headPos(new THREE.Vector3()) : new THREE.Vector3(hx - 3, 1.2, fz + 1), fov: 40, push: 0.02 },
      },
      on: {
        lower: () => { goal = 2.35; cop.look = () => new THREE.Vector3(hx + 1.6, 1.3, fz + 3); },
        drop: () => { drop = 0.001; },
        see: () => { y = Math.min(y, SW + 0.5); cop.look = () => kx; cop.do("point"); cop.mood = { up: 0.8 }; w.mood = { up: 1, sad: 1 }; men = [[-34.6, 22.6], [-35.4, 23.1]].map(([x, z], i) => { const a = extra("m" + i, { fig: "fig_vopo", n: "", age: 22 + i * 6 }, [x, z], Math.PI / 2); a.look = null; a.walk = { x: hx - 0.75 - i * 0.7, z: fz + 0.8 + i * 0.3, v: 2.5, s: 0, ry: 0.4 }; return a; }); },
      },
      tick(dt, t) {
        tt = t; if (!drop) { y += (goal - y) * Math.min(1, dt * 0.35); if (Math.random() < dt * 0.4) cop.look = [() => new THREE.Vector3(hx - 3, 1.3, fz + 3), () => new THREE.Vector3(hx + 3, 1.3, fz + 3), null][Math.floor(Math.random() * 3)]; }
        else if (y > SW + 0.09) { drop += dt; y = Math.max(SW + 0.09, y - drop * 9 * dt); if (y <= SW + 0.09) { cs.rotation.set(-1.2, 0.5, 0.2); shoe.visible = true; shoe.position.set(wx - 0.02, SW, fz + 0.62); shoe.rotation.y = 0.8; cloth.forEach(q => q.visible = true); ln.visible = false; } }
        swing = Math.sin(t * 1.3) * 0.045; if (y > SW + 0.09) { cs.position.set(wx + swing, y, fz + 0.16); cs.rotation.set(0, Math.sin(t * 0.6) * 0.5, swing); ln.userData.set(top, new THREE.Vector3(wx + swing, y + 0.14 * u, fz + 0.16)); } else cs.position.set(wx + 0.12, SW + 0.12, fz + 0.4);
      },
      end() { objs.forEach(o => SC.remove(o)); },
    };
  },
};
