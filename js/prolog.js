// ===================== R1 · OPENINGSFILMS (21 dec) =====================
// Elke Akte begint met een korte film in de 3D-wereld zelf in plaats van uitlegkaartjes: vaste standpunten, een regel tekst per
// beeld, tikken = verder, „Skip“ = meteen naar het spel. film(shots, done) is algemeen; de films staan in FILMS.
// Een shot: { cap: [klein, tekst], dur, tod, wx, build(K) → { cam(k, t) → { p, l, fov }, tick(dt, t, k), end() } } of { title: [groot, onder] }.
// In de testbot (navigator.webdriver) worden de films overgeslagen, behalve met ?prolog in het adres.
import * as THREE from "three";
import { actor } from "./regie.js";
import { lorry, beam, coil } from "./regiescenes.js";
import { faceFor } from "./faces.js";
import { instance } from "./assets.js";
import { audioNow, sfx, stopRing } from "./audio.js";
import { S, esc, world } from "./state.js";
import { refresh, setMode } from "./ui.js";

export const filmsOn = () => !(typeof navigator !== "undefined" && navigator.webdriver) || /[?&]prolog\b/.test(location.search);
const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);
let on = false; export const filmBusy = () => on;

// laag gebrom en wind onder de beelden
function rumble(level) {
  const A = audioNow(); if (!A) return () => { }; const { ctx, master } = A, n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let q = 0;
  for (let i = 0; i < n; i++) { q = (q + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = q * 3.2; }
  const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 130; const g = ctx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(master); s.start();
  g.gain.linearRampToValueAtTime(level, ctx.currentTime + 1.4); return () => { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setValueAtTime(g.gain.value, ctx.currentTime); g.gain.linearRampToValueAtTime(0, ctx.currentTime + 1); setTimeout(() => { try { s.stop(); } catch (e) { } }, 1200); };
}

export function film(shots, done) {
  const X0 = world && world.opsCtx && world.opsCtx(); if (!X0 || on) return done(); on = true; stopRing();   // newGame zet het kantoor al klaar, met een rinkelende telefoon
  const el = document.createElement("div"); el.id = "prolog"; el.innerHTML = `<i class="b t"></i><i class="b u"></i><div class="pt"></div><div class="pc on"></div><span class="sk">Skip</span>`; document.body.appendChild(el); document.body.classList.add("prolog");
  const pt = el.querySelector(".pt"), pc = el.querySelector(".pc"); let i = -1, cur = null, sh = null, t0 = 0, T = 0, busy = false, tm = null; const stop = rumble(0.5);
  world.setMode("district", true); world.setWalking(true);
  const kc = world.regieCtx(), KL = kc && kc.light, klI = KL ? KL.intensity : 0, klC = KL ? KL.color.getHex() : 0;
  const cam = new THREE.PerspectiveCamera(40, 1, 0.05, 420), mk = (list) => (id, c, x, z, ry, y = 0) => { const A = actor(X0.M, id, { ...c, face: c.id ? faceFor(c.id, S.ch) : c.face || null }, 0.78, S.ch); if (!A) return null; world._scenes().D.add(A.g); A.place(x, z, ry, y); list.push(A); return A; };
  const R = { frame(dt, t, W, H) {
    if (cur) { T += dt; const k = Math.min(1, T / sh.dur); cur.acts.forEach(a => a.g.visible && a.update(dt, t)); if (cur.tick) cur.tick(dt, t, k); const c = cur.cam(ease(k) * 0.35 + k * 0.65, t), asp = W / H; cam.position.copy(c.p); cam.position.x += Math.sin(t * 0.8) * 0.004; cam.position.y += Math.sin(t * 1.1) * 0.003; cam.lookAt(c.l); cam.fov = asp < 0.8 ? Math.min(74, c.fov * 1.28) : c.fov; cam.aspect = asp; cam.setViewOffset(W, H, 0, H * 0.03, W, H); cam.updateProjectionMatrix(); if (KL) { const q = c.key || cur.key; KL.intensity = q ? q[3] : 0; if (q) { KL.position.set(q[0], q[1], q[2]); KL.color.setHex(q[4] || 0xffe2b8); KL.distance = 5; } } }
    return cam; }, state: () => ({ film: i }), end() { } };
  world.regie(R);
  function clean() { if (!cur) return; cur.acts.forEach(a => a.dispose()); cur.objs.forEach(o => { if (o.parent) o.parent.remove(o); }); if (cur.end) cur.end(); cur = null; }
  function next() {
    if (busy || !on) return; busy = true; clearTimeout(tm); pt.classList.remove("on"); pc.classList.add("on"); if (sh && sh.title) pc.style.transition = "none";
    setTimeout(() => { if (!on) return; pc.style.transition = ""; clean(); i++; sh = shots[i]; if (!sh) return finish(); T = 0;
      if (sh.title) { pc.innerHTML = `<h1>${esc(sh.title[0])}</h1><p>${esc(sh.title[1])}</p>`; pc.classList.add("on"); sfx.stamp(); busy = false; tm = setTimeout(next, sh.dur * 1000); return; }
      pc.innerHTML = ""; const now = sh, sky = () => { if (on && sh === now) world.setSky({ tod: now.tod || "night", weather: now.wx || "clear" }); }; sky(); setTimeout(sky, 250); setTimeout(sky, 1300);   // een refresh() van het spel zette soms het daglicht van die dag terug
      const acts = [], objs = [], D = world._scenes().D; const K = { D, ctx: X0, who: mk(acts), add: o => { D.add(o); objs.push(o); return o; }, model: n => instance(X0.M, n) };
      let b = null; try { b = sh.build(K); } catch (e) { console.warn("film", e && e.message); } if (!b) { busy = false; return next(); }
      cur = { ...b, acts, objs }; pt.innerHTML = `${sh.cap[0] ? `<small>${esc(sh.cap[0])}</small>` : ""}${esc(sh.cap[1])}`;
      setTimeout(() => { if (!on) return; pc.classList.remove("on"); busy = false; }, 260); setTimeout(() => on && cur && pt.classList.add("on"), 900); tm = setTimeout(next, sh.dur * 1000); }, i < 0 ? 60 : 620);
  }
  function finish() { if (!on) return; on = false; clearTimeout(tm); clean(); stop(); if (KL) { KL.intensity = klI; KL.color.setHex(klC); } world.regie(null); document.body.classList.remove("prolog"); el.style.transition = "opacity .5s"; el.style.opacity = "0"; el.style.pointerEvents = "none"; setTimeout(() => el.remove(), 520); refresh(); done(); }
  el.onclick = e => { if (e.target.classList.contains("sk")) return finish(); next(); };
  next();
}

// ---------- decor dat meer films gebruiken ----------
export const wire = (K, x0, x1, z, prog) => { const m = new THREE.MeshLambertMaterial({ color: 0xb4b2aa }), g = new THREE.Group(); [0.35, 0.62, 0.9].forEach(y => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 1, 4), m); w.rotation.z = Math.PI / 2; w.position.y = y; g.add(w); }); const barbs = []; for (let i = 0; i < 26; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.006), m); b.rotation.z = i; b.position.set(lerp(x0, x1, (i % 9 + 0.5) / 9), [0.35, 0.62, 0.9][i % 3], 0); g.add(b); barbs.push(b); }
  for (let i = 0; i <= 4; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.05, 0.07), new THREE.MeshLambertMaterial({ color: 0x6b6458 })); p.position.set(lerp(x0, x1, i / 4), 0.52, 0); p.castShadow = true; g.add(p); }
  g.position.z = z; K.add(g); return k => { const x = lerp(x0, x1, k); g.children.slice(0, 3).forEach(w => { w.scale.y = Math.max(0.01, x - x0); w.position.x = (x0 + x) / 2; }); barbs.forEach(b => b.visible = b.position.x < x); }; };
const drive = (K, x, z0, z1, tarp, ry = 0) => { const L = lorry(tarp); L.scale.setScalar(0.6); L.rotation.y = ry; L.position.set(x, 0, z0); K.add(L); [-0.68, 0.68].forEach(q => { const b = beam(9, 1.6, 0xffe9b0, 0.2); b.rotation.y = Math.PI; b.position.set(q, 1.0, 3.0); b.rotation.x = 0.05; L.add(b); }); return k => { L.position.z = lerp(z0, z1, 1 - Math.pow(1 - Math.min(1, k * 1.5), 2)); }; };

const X = -23.75;   // de straat die op de grens doodloopt (Bernauer Straße)
export const FILMS = {
  1: [
    { cap: ["Sunday, 13 August 1961 · 1 a.m.", "Lorries drive up to the sector border. Men in uniform climb down and begin to unload barbed wire."], dur: 8, tod: "night",
      build(K) { const a = drive(K, X - 0.75, 6, 18.2, true), b = drive(K, X + 0.8, 0, 14.6, false); const m = [[X - 1.75, 17.4, 0.35], [X + 1.8, 18.6, -0.25], [X + 1.95, 16.4, -0.1]].map(([x, z, r], i) => { const A = K.who("v" + i, { fig: "fig_vopo", n: "", age: 24 + i * 5 }, x, z - 3, r); if (A) A.walk = { x, z, v: 0.9, s: 0, ry: r }; return A; }); void m;
        return { key: [X - 0.4, 2.4, 21.6, 3.5, 0xc8d4ee], tick: (dt, t, k) => { a(k); b(Math.max(0, k - 0.12)); }, cam: k => ({ p: V(X - 0.55 + k * 0.5, 0.42 + k * 0.25, 24.2 - k * 0.6), l: V(X + 0.1, 0.95, 16), fov: 38 }) }; } },
    { cap: ["", "By the time Berlin wakes up there is a border through the middle of it: across streets and tramlines, and across a good many families."], dur: 8.5, tod: "night",
      build(K) { const g = wire(K, X - 2.6, X + 2.6, 23.6), a = drive(K, X + 0.2, 17.6, 17.7, true); const A = K.who("a", { fig: "fig_vopo", n: "", age: 23 }, X - 2.2, 23.15, 1.2), B = K.who("b", { fig: "fig_arbeider", n: "", age: 41 }, X - 1.4, 23.2, 1.4), C = K.who("c", { fig: "fig_vopo", n: "", age: 30 }, X + 2.1, 22.6, -0.5); const cl = K.add(coil(0.26)); if (C) C.stance = "back"; [A, B].forEach(q => { if (q) q.stance = "fold"; });
        return { tick: (dt, t, k) => { a(1); const q = 0.15 + k * 0.72; g(q); const x = lerp(X - 2.6, X + 2.6, q); if (B) { B.walk = { x: x + 0.15, z: 23.2, v: 0.5, s: (B.walk && B.walk.s) || 0, ry: 1.4 }; } if (A) A.walk = { x: x - 0.75, z: 23.12, v: 0.5, s: (A.walk && A.walk.s) || 0, ry: 1.2 }; cl.position.set(x + 0.02, 0.78, 23.5); cl.rotation.z = -t * 1.4; }, key: [X, 2.3, 25.2, 4.5, 0xc8d4ee], cam: k => ({ p: V(X - 0.95 + k * 1.3, 0.98, 25.95), l: V(X - 1.3 + k * 2.0, 0.84, 23.2), fov: 44 }) }; } },
    { cap: ["Kollwitzstraße 12", "You sleep through it. You are twenty-one, and you have been a Leutnant of State Security for a few months."], dur: 7.5, tod: "night",
      build() { return { cam: k => ({ p: V(-29.9 + k * 0.4, 1.3 + k * 1.4, 7.2 - k * 1.7), l: V(-28.9, 3.0 + k * 0.7, 2.2), fov: 44 - k * 8 }) }; } },
    { cap: ["", "Your brother Thomas does not. He is an engineering student, and he wants to see how a thing like that is built."], dur: 8, tod: "night",
      build(K) { const g = wire(K, X - 2.6, X + 2.6, 23.6), a = drive(K, X + 1.0, 17.4, 17.5, false); g(1); a(1); const A = K.who("t", { fig: "fig_burger", n: "Thomas", id: "thomas" }, X - 1.75, 22.2, 0.55), C = K.who("c", { fig: "fig_vopo", n: "", age: 26 }, X + 1.4, 22.9, 0.1); if (C) C.stance = "back"; if (A) { A.stance = "pocket"; A.look = () => V(X + 1.2, 0.6, 23.6); A.mood = { up: 0.3, frown: 0.25 }; }
        const L = new THREE.PointLight(0xffe0a8, 0, 5, 1.5); void L; return { key: [X - 0.7, 1.9, 23.7, 5, 0xffdca4], cam: k => ({ p: V(X - 0.75 - k * 0.12, 1.24, 24.9 - k * 0.95), l: V(X - 1.55, 1.2, 22.2), fov: 32 - k * 4 }) }; } },
    { title: ["Akte I", "The Wall · East Berlin, 1961"], dur: 3.2 },
  ],
  2: [
    { cap: ["April 1976 · Bernauer Straße", "Fourteen years later the wire has become concrete. There are children in this street who have never seen the other end of it."], dur: 8, tod: "day", wx: "cloudy",
      build(K) { const A = K.who("k1", { fig: "fig_burger", n: "", age: 9, kid: true }, X - 0.7, 21.6, 0.2), B = K.who("k2", { fig: "fig_burgeres", n: "", age: 8, kid: true }, X - 0.1, 21.5, -0.1); [A, B].forEach(q => { if (q) { q.look = () => V(X, 2.4, 27); } }); return { cam: k => ({ p: V(X - 0.5 + k * 0.4, 0.95 + k * 0.5, 18.4 - k * 0.7), l: V(X - 0.2, 1.35, 26), fov: 40 }) }; } },
    { cap: ["Kollwitzstraße 12", "You are married to Katrin now. Your son Jens is five months old, and he sleeps better than you do."], dur: 7.5, tod: "morning",
      build(K) { const A = K.who("y", { fig: "fig_stasi", n: "You", id: "you" }, -26.6, 3.6, -0.2), B = K.who("k", { fig: "fig_vrouw", n: "Katrin", id: "katrin" }, -27.25, 3.55, 0.35); if (A) A.stance = "pocket"; if (B) { B.stance = "cross"; B.look = () => A.headPos(new THREE.Vector3()); } if (A && B) A.look = () => B.headPos(new THREE.Vector3());
        return { cam: k => ({ p: V(-26.3 - k * 0.25, 1.35, 6.3 - k * 0.5), l: V(-26.95, 1.18, 3.5), fov: 38 }) }; } },
    { cap: ["", "This spring a new palace opens on the Spree. And there is a songwriter in this city whose songs nobody is allowed to sing."], dur: 8, tod: "dusk",
      build() { return { cam: k => ({ p: V(-14 - k * 1.2, 11 + k * 2.4, 24 - k * 1.5), l: V(-28.5, 4 + k * 5.5, -10), fov: 44 }) }; } },
    { title: ["Akte II", "The Songwriter · East Berlin, 1976"], dur: 3.2 },
  ],
  3: [
    { cap: ["March 1983 · the border", "They have rebuilt the Wall again: smooth concrete this time, with a pipe along the top so that nobody can get a grip."], dur: 8, tod: "day", wx: "cloudy",
      build(K) { const A = K.who("v", { fig: "fig_vopo", n: "", age: 22 }, X - 1.6, 23.4, 2.4); if (A) A.stance = "back"; return { cam: k => ({ p: V(X + 1.2 - k * 1.2, 1.15 + k * 0.8, 20.4), l: V(X - 0.6 - k * 0.5, 1.6 + k * 0.3, 27), fov: 42 }) }; } },
    { cap: ["Kollwitzstraße 12", "Jens is seven. At school he has to draw what his father does at work, and he wants to know what to draw."], dur: 8, tod: "morning",
      build(K) { const A = K.who("y", { fig: "fig_stasi", n: "You", id: "you" }, -26.5, 3.6, -0.7), B = K.who("j", { fig: "fig_burger", n: "Jens", id: "jens", kid: true }, -27.05, 3.95, 0.8); if (A) { A.stance = "pocket"; A.look = () => B.headPos(new THREE.Vector3()); } if (B) { B.look = () => A.headPos(new THREE.Vector3()); B.mood = { up: 0.5 }; }
        return { cam: k => ({ p: V(-26.9 + k * 0.2, 1.05, 6.4 - k * 0.6), l: V(-26.75, 1.05, 3.7), fov: 38 }) }; } },
    { cap: ["", "These are the last years. Nobody in this city knows that yet, and in your office nobody would believe it."], dur: 7.5, tod: "night",
      build() { return { cam: k => ({ p: V(6 - k * 1.5, 9.2 + k * 2.6, 10 - k), l: V(-28, 3.4 + k * 5, -30), fov: 44 }) }; } },
    { title: ["Akte III", "The Fall · East Berlin, 1983"], dur: 3.2 },
  ],
  4: [
    { cap: ["January 1992", "The Wall has gone. Where it stood there is a strip of sand, and people walk their dogs along it."], dur: 8, tod: "day", wx: "cloudy",
      build(K) { const A = K.who("p", { fig: "fig_burgeres", n: "", age: 44 }, X + 0.9, 27.5, -1.2); if (A) A.walk = { x: X - 3, z: 28.4, v: 0.5, s: 0 }; return { cam: k => ({ p: V(X - 0.6 + k * 0.5, 1.2 + k * 0.7, 20.8), l: V(X - 0.4, 1.2, 30), fov: 42 }) }; } },
    { cap: ["", "The files are open. From this month everybody who is in them has the right to read them. That includes the people you wrote about."], dur: 8.5, tod: "dusk",
      build(K) { const A = K.who("y", { fig: "fig_stasi", n: "You", id: "you" }, -26.7, 3.6, 0.2); if (A) { A.stance = "pocket"; A.mood = { sad: 0.4 }; } return { key: [-26.0, 1.9, 4.9, 2.2, 0xffd8a8], cam: k => ({ p: V(-26.2 - k * 0.15, 1.3, 6.2 - k * 1.1), l: V(-26.7, 1.22, 3.6), fov: 34 }) }; } },
    { title: ["Epilogue", "The Reading Room · Berlin, 1992"], dur: 3.2 },
  ],
};
// de film vóór een Akte (als die er is); daarna done
export function chapterFilm(n, done) { if (!FILMS[n] || !filmsOn()) return done(); film(FILMS[n], done); }
