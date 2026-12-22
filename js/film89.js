// ===================== 9 NOVEMBER 1989 · BORNHOLMER STRASSE (22 dec) =====================
// Vervangt het oude filmpje van bovenaf, waarin de Muur omviel (dat gebeurde die avond niet). Nu op de echte plek (bornholm.js): de menigte,
// de officier aan de telefoon, de slagboom, de brug. Feiten: BRONNEN.md (9 november). Hoort bij het kaartje `muur`.
import * as THREE from "three";
import { world } from "./state.js";
import { film, filmsOn } from "./prolog.js";
import { filmPlace } from "./ubahn.js";
import { BX } from "./bornholm.js";

const V = (x, y, z) => new THREE.Vector3(BX + x, y, z), E = Math.PI / 2;
const FIG = ["fig_burger", "fig_burgeres", "fig_arbeider", "fig_vrouw", "fig_punk", "fig_burger", "fig_burgeres"];
export function mauerFilm(done) {
  if (!filmsOn()) return done(); let X = null; try { X = filmPlace("bornholm"); } catch (e) { console.warn("film89", e && e.message); } if (!X || !X.boom) { if (X) world.setPlace(null); return done(); }
  const boom = X.boom.userData, crowd = [], sky = { tod: "night", wx: "clear" }; boom.set = 0;
  // de menigte achteraan staat stil; wie vooraan staat, is een echte figuur met een gezicht
  if (X.put) for (let i = 0; i < 24; i++) crowd.push(X.put(i, 5.9 - Math.floor(i / 5) * 1.15 - (i % 3) * 0.2, -3.2 + (i % 5) * 1.55 + (i % 2) * 0.3, E + ((i * 37) % 10 - 5) * 0.05, FIG[i % FIG.length]));
  const lamps = K => { const L = new THREE.PointLight(0xfff0d0, 9, 16, 1.2); L.position.set(BX + 9.5, 4.6, 0.5); K.add(L); }, seen = () => crowd.forEach(q => { q.p.visible = true; });   // 's nachts verbergt de plek zelf een deel van haar figuren
  const front = (K, x0 = 7.6) => [-2.6, -1.5, -0.5, 0.6, 1.7, 2.8].map((z, i) => { const A = K.who("f" + i, { fig: FIG[i % FIG.length], n: "", age: 22 + i * 8 }, BX + x0 - (i % 2) * 0.5, z, E); if (A) A.look = () => V(12, 1.35, z * 0.4); return A; });
  const walk = (A, x, z, v) => { if (A) { A.look = null; A.walk = { x: BX + x, z, v, s: 0, ry: E }; } };
  const officer = (K, x, z, ry) => { const A = K.who("off", { fig: "fig_vopo", n: "", age: 46 }, BX + x, z, ry); if (A) { A.stance = "back"; A.mood = { sad: 0.25, frown: 0.3 }; } return A; };
  film([
    { ...sky, cap: ["Thursday, 9 November 1989 · Bornholmer Straße", "On television somebody has said that everybody may travel. The street has been filling up all evening, and the barrier is still down."], dur: 8.5,
      build(K) { front(K); lamps(K); officer(K, 11, 0.4, -E); return { key: [BX + 5.4, 2.5, 0.4, 6.5, 0xffe2b0], tick: seen, cam: k => ({ p: V(-0.6 + k * 0.9, 2.5 - k * 0.3, 1.9), l: V(9.4, 1.15, -0.5), fov: 42 }) }; } },
    { ...sky, cap: ["", "The officer in charge has been on the telephone for hours. Nobody will tell him what he is to do."], dur: 7.5,
      build(K) { front(K); lamps(K); const A = officer(K, 10.7, 0.35, E - 0.35); if (A) A.look = () => V(14, 1.0, 1.8); return { key: [BX + 12, 2.1, 0.9, 6, 0xfff0cc], tick: seen, cam: k => ({ p: V(13.5 - k * 0.4, 1.38, 0.35), l: V(9.6, 1.12, 0.05), fov: 40 }) }; } },
    { ...sky, cap: ["", "At about half past eleven he has the barrier opened."], dur: 9,
      build(K) { boom.set = 0; const F = front(K); lamps(K); officer(K, 11.0, 3.1, -E - 0.5); let on = false;
        return { key: [BX + 10, 2.7, 1.2, 6.5, 0xffe8bc], tick: (dt, t, k) => { seen(); if (k > 0.14) boom.set = -1.3; if (!on && k > 0.3) { on = true; F.forEach((A, i) => walk(A, 17 + i, (A ? A.g.position.z : 0) * 0.7 + 0.5, 1.25 + (i % 3) * 0.22)); } }, cam: k => ({ p: V(13.2 + k * 0.5, 1.75, 1.3), l: V(8.3 + k * 0.6, 1.2, -0.3), fov: 46 }) }; } },
    { ...sky, cap: ["", "Most of them only want to have a look. They have to be at work in the morning."], dur: 8,
      build(K) { boom.set = -1.3; const F = front(K, 27.4); const L = new THREE.PointLight(0xffe6bc, 8, 14, 1.2); L.position.set(BX + 31, 4.2, 0); K.add(L); F.forEach((A, i) => walk(A, 40 + i, (A ? A.g.position.z : 0) * 0.8, 1.15 + (i % 3) * 0.18)); return { key: [BX + 32, 2.6, 1.2, 8, 0xffdca4], cam: k => ({ p: V(36.5 + k * 1.2, 1.5, 1.7), l: V(28.5 + k * 1.5, 1.22, -0.2), fov: 42 }) }; } },
  ], () => { delete boom.set; if (X.unstand) X.unstand(crowd); world.setPlace(null); done(); });
}
