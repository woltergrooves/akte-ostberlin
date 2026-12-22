// ===================== ZUGRIFF (22 dec, melding Sam) =====================
// Je tekent het bevel vandaag; de arrestatie is de ochtend erna om vijf uur, met de film op straatniveau (prolog.js) en daarna het bericht.
// S.raids = [{ pid, name, bid, on: datum, txt }]. Valt de volgende speeldag later, dan staat in de film toch de echte datum.
import * as THREE from "three";
import { S, P, esc, save, world } from "./state.js";
import { clockOn, today } from "./clock.js";
import { closeModal, modal, refresh, setMode } from "./ui.js";
import { film, filmsOn } from "./prolog.js";
import { beam } from "./regiescenes.js";
import { faceP, figOf } from "./net.js";
import { sfx } from "./audio.js";

const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], WD = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k, cl = k => Math.max(0, Math.min(1, k));
const morrow = () => { if (!clockOn()) return null; const [y, m, d] = today().d.split("-").map(Number), t = new Date(y, m - 1, d + 1, 12); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; };
const said = iso => { if (!iso) return "Five in the morning"; const [y, m, d] = iso.split("-").map(Number); return `${WD[new Date(y, m - 1, d, 12).getDay()]}, ${d} ${MON[m - 1]} · 5 a.m.`; };

export function orderRaid(p, txt) { (S.raids = S.raids || []).push({ pid: p.id, name: p.name, bid: p.home, on: morrow(), txt }); }
export const raidDue = () => !!(S && S.raids && S.raids.length && clockOn() && !S.day.over && S.raids.some(r => !r.on || r.on <= today().d));
export function raidMorning() { const back = world.getMode(); runRaids(() => { setMode(back === "district" ? "district" : "office"); refresh(); }); }
export function runRaids(done, all) {
  const due = S.raids.filter(r => all || !r.on || r.on <= today().d); S.raids = S.raids.filter(r => !due.includes(r)); save();
  const tell = () => { const T = due.filter(r => r.txt); if (!T.length) return done();
    modal(`<div class="kicker">${esc(said(due[0].on).replace(" · 5 a.m.", ""))} · on your desk</div><h1>${T.length > 1 ? `${T.length} arrests` : "Arrest"}</h1><div class="result">${esc(T.map(r => r.txt).join("\n\n"))}</div><button class="next" id="nx">Put it in the file</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); done(); }, { lock: true }); };
  if (!due.length) return done(); if (!filmsOn()) return tell();
  let shots = null; try { shots = zugriff(due[0]); } catch (e) { console.warn("zugriff", e && e.message); } if (!shots) return tell();
  shots.forEach(sh => { const b0 = sh.build; sh.build = K => { const b = b0(K), t0 = b.tick; b.tick = (...a) => { world.parked(false); if (t0) t0(...a); }; return b; }; });   // elke frame: refresh() zet de geparkeerde auto's anders terug
  film(shots, () => { world.parked(true); tell(); });
}

// ---------- de film ----------
// een grijze Wartburg met lampen, neus naar +x
function wagon(K, far = true) {
  const g = new THREE.Group(), c = K.model(S.ch === 1 ? "wartburg311" : "wartburg353"); if (c) { c.scale.setScalar(0.5); c.traverse(o => { if (o.isMesh) { o.castShadow = true; if (o.material.userData.paint) { o.material = o.material.clone(); o.material.color.set(0x7d807c); } } }); g.add(c); }
  const lamp = new THREE.MeshBasicMaterial({ color: 0xfff2c4 }), red = new THREE.MeshBasicMaterial({ color: 0x9a1a10 }), on = [];
  [-0.27, 0.27].forEach(z => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), lamp); l.position.set(1.0, 0.34, z); g.add(l); const r = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.05, 0.08), red); r.position.set(-1.03, 0.36, z); g.add(r); if (!far) return; const b = beam(7, 1.1, 0xffe9b0, 0.13); b.rotation.y = -Math.PI / 2; b.position.set(1.0, 0.34, z); g.add(b); on.push(b); });
  const L = new THREE.PointLight(0xffe2a8, 5, 6, 1.6); L.position.set(1.9, 0.6, 0); g.add(L); K.add(g); return g;
}
const lit = (K, w, col = 0xf0a040, op = 0.72) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w.w, w.h), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op })); m.position.set(w.x, w.y, w.z + 0.02); m.visible = false; K.add(m); return m; };

export function zugriff(r) {
  const F = world.front && world.front(r.bid); if (!F) return null;
  const p = r.pid && P(r.pid), x = F.x, z = F.z, c = F.road, sky = { tod: "night", wx: "cloudy" };
  const up = F.wins.filter(w => w.y > 1.6).sort((a, b) => Math.abs(a.x - x - 0.4) + Math.abs(a.y - 4) - Math.abs(b.x - x - 0.4) - Math.abs(b.y - 4)), home = up[0], next = up.filter(w => w !== home && Math.abs(w.x - x) < 3).slice(0, 4);
  const man = (K, id, i, X, Z, ry) => K.who(id, { fig: "fig_stasi", n: "", age: 34 + i * 11 }, X, Z, ry), go = (A, X, Z, v = 1, ry, end) => { if (A) A.walk = { x: X, z: Z, v, s: 0, ry, end }; };
  const who = p ? { fig: figOf(p), n: p.name, age: p.age, face: faceP(p) } : { fig: "fig_burger", n: r.name, age: 40 };
  const kin = p && p.family;
  return [
    { ...sky, cap: [said(r.on), "A grey Wartburg comes down the street with its lights dipped. It stops, and the engine goes on running."], dur: 6.5,
      build(K) { const g = wagon(K); g.position.set(x - 17, 0, c);
        return { key: [x + 0.6, 2.6, z + 0.6, 2.4, 0xffdca0], tick: (dt, t, k) => { const q = cl(k * 1.25); g.position.x = lerp(x - 17, x + 0.5, 1 - Math.pow(1 - q, 2.4)); }, cam: k => ({ p: V(x + 3.6 - k * 0.5, 0.62 + k * 0.16, c + 1.0), l: V(x - 2.2 + k * 1.4, 0.7, c - 0.35), fov: 42 }) }; } },
    { ...sky, cap: ["", "Two men get out. They don't hurry, and they don't slam the doors."], dur: 6.5,
      build(K) { const g = wagon(K, false); g.position.set(x + 0.5, 0, c); const A = man(K, "m1", 0, x + 0.6, c - 0.62, Math.PI), B = man(K, "m2", 1, x - 0.35, c - 0.62, Math.PI); let on = false;
        return { key: [x - 0.7, 2.2, z + 0.9, 3.2, 0xffd9a0], tick: (dt, t, k) => { if (!on && k > 0.12) { on = true; sfx.house && setTimeout(() => sfx.house(), 2300); go(A, x + 0.12, z + 0.02, 0.9, Math.PI, () => { F.open(2.4); A.g.visible = false; }); go(B, x - 0.05, z + 0.28, 0.75, Math.PI, () => { B.g.visible = false; }); } }, cam: k => ({ p: V(x - 3.5 + k * 0.4, 1.3, c + 1.0 - k * 0.2), l: V(x + 0.05, 0.98, z + 0.55), fov: 38 }) }; } },
    { ...sky, cap: ["", home ? "Upstairs a light goes on. A floor further down somebody puts one out." : "Inside, a light goes on. Next door somebody puts one out."], dur: 6.5,
      build(K) { const h = home ? lit(K, home) : null, low = next.sort((a, b) => a.y - b.y)[0], glow = low ? lit(K, low) : null, dim = low ? lit(K, low, 0x0b0e14, 0.9) : null, y = home ? home.y : 4;
        return { key: [x + 0.3, 3.4, z + 2.4, 3.2, 0xb8c4dc], tick: (dt, t, k) => { if (h) h.visible = k > 0.24 && !(k > 0.27 && k < 0.29); if (low) { glow.visible = k <= 0.62; dim.visible = k > 0.62; } }, cam: k => ({ p: V(x - 1.1 + k * 0.3, 1.15, c + 1.25), l: V((home ? home.x : x) * 0.6 + x * 0.4, y * (0.72 + k * 0.2), z - 0.3), fov: 46 - k * 6 }) }; } },
    { ...sky, cap: ["", kin ? "Your brother has been allowed to pack a bag. He looks up and down the street, as if he were expecting somebody." : `${r.name} has been allowed to pack a bag. Nobody says anything on the way to the car.`], dur: 7.5,
      build(K) { const g = wagon(K, false); g.position.set(x + 2.0, 0, c); if (home) lit(K, home).visible = true; const Q = K.who("arr", who, x - 0.05, z + 0.4, 0.5), A = man(K, "m1", 0, x + 0.1, z - 0.02, 0.4), B = man(K, "m2", 1, x + 0.75, z + 0.25, 0.4); F.open(3.5);
        const bag = new THREE.Group(); const bx = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.11), new THREE.MeshLambertMaterial({ color: 0x5b3a22 })), hd = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.01, 4, 10, Math.PI), new THREE.MeshLambertMaterial({ color: 0x2a1c10 })); hd.position.y = 0.1; bag.add(bx, hd); K.add(bag);
        if (Q) { Q.mood = { sad: 0.5 }; if (kin) Q.look = () => V(x - 6, 1.2, c); } let on = false;
        return { key: [x + 0.4, 2.1, z + 1.3, 3.4, 0xffd9a0], tick: (dt, t, k) => { if (!on && k > 0.16) { on = true; go(Q, x + 1.35, c - 0.72, 0.62, Math.PI / 2); go(A, x + 0.95, c - 1.3, 0.62, Math.PI / 2); go(B, x + 1.9, c - 0.8, 0.72, -Math.PI / 2); } if (Q) { const a = Q.g.rotation.y, P0 = Q.g.position; bag.position.set(P0.x + Math.cos(a) * 0.24, 0.47, P0.z - Math.sin(a) * 0.24); bag.rotation.y = a + Math.PI / 2; } }, cam: k => ({ p: V(x - 2.7 + k * 0.6, 1.3, c + 0.95), l: V(x + 0.25 + k * 0.8, 0.95, z + 0.5 + k * 0.3), fov: 38 }) }; } },
    { ...sky, tod: "morning", cap: ["", "By the time people leave for work the car is long gone. The light upstairs stays on all day."], dur: 6,
      build(K) { if (home) lit(K, home).visible = true; const w = K.who("nb", { fig: "fig_vrouw", n: "", age: 61 }, x - 2.6, z + 0.35, 1.2); go(w, x + 3.4, z + 0.45, 0.7); return { cam: k => ({ p: V(x - 1.2, 1.5 + k * 0.3, c + 1.2), l: V(x, 1.7 + k * ((home ? home.y : 4) - 1.7), z), fov: 46 }) }; } },
  ];
}
