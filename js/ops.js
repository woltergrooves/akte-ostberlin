// ===================== F5: MISSIE-ACTIES IN 3D =====================
// Eén systeem voor alle stap-spellen die vroeger kaartjes met knoppen waren. De quest-motor (qengine.js) roept
// ops.run(kind, def, done) aan; done(uitkomst) levert precies wat het oude kaartje leverde.
// Terugval op het oude kaartje: test-bot (navigator.webdriver), geen WebGL, of de instelling *Simple missions*.
// Stap 1: schaduwen (shadow). Stap 2: afgeven (drop) + de hond (los of aan de lijn). Stap 3: afluisteren (listen, opsroom.js).
// Stap 4: zoeken met terugleggen (search, opsroom.js). Stap 5: opmeten en fotograferen (measure/photo, opsmeasure.js). Later: form.
import { disgK } from "./opsphoto.js";
import { wear, HELD } from "./wardrobe.js";
import { sfx } from "./audio.js";
import { figure } from "./interiors.js";
import { faceFor } from "./faces.js";
import { figEra, setHead } from "./figs.js";   // G4
import { hasRoomOp, listen as listenOp, search as searchOp } from "./opsroom.js";
import { measure as measureOp, photo as photoOp } from "./opsmeasure.js";
import { chore as choreOp } from "./opschore.js";

// ---------- instelling en terugval ----------
const SIMPLE_KEY = "akte-simple-missions";
export function simpleMissions() { try { return localStorage.getItem(SIMPLE_KEY) === "1"; } catch (e) { return false; } }
export function setSimpleMissions(b) { try { localStorage.setItem(SIMPLE_KEY, b ? "1" : "0"); } catch (e) { } }
let glOk = null;
function webgl() { if (glOk === null) { try { const c = document.createElement("canvas"); glOk = !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { glOk = false; } } return glOk; }
// de rooktest zet sessionStorage akte-ops-force=1 om de 3D-actie onder Playwright toch te spelen
function forced() { try { return sessionStorage.getItem("akte-ops-force") === "1"; } catch (e) { return false; } }
export function ops3D() { if (forced()) return true; return !navigator.webdriver && webgl() && !simpleMissions(); }

// ---------- routes voor het schaduwen ----------
// Wereldmaten: straten op (i+0,5)·9,5; de stoep ligt 1,8 m van het midden (tussen stoeprand 1,45 en gevel 2,55).
// Knaackstr. x −14,25 · Rykestr. −4,75 · Prenzlauer Allee 4,75 · Winsstr. 14,25 · Wörther Str. z 4,75 · Sredzkistr. −4,75.
// pts: [x, z, { leg: index in SHADOW[find].legs, check: omkijken, stop: seconden stil, inside: even naar binnen }]
const ROUTES = {
  // de postbode loopt zijn ronde vanaf de bank op het Kollwitzplatz; de Volunteers lopen erachter
  postman: {
    fig: "fig_post", start: [-26.5, 2.95],   // G4: in uniform, met zijn eigen tas
    pts: [[-19, 2.95], [-16.05, 2.95, { leg: 0 }], [-16.05, -2.95], [-6.55, -2.95, { check: 1 }], [-6.55, 2.95], [-2.2, 2.95, { leg: 1, stop: 3 }],
      [2.95, 2.95], [2.95, -6.55, { check: 1 }], [8.6, -6.55, { leg: 2, stop: 6, inside: 1 }], [13.2, -6.55, { leg: 3, check: 1 }], [16.05, -6.55]],
    escort: [["fig_burgeres", 3.0, 0.5, "grab"], ["fig_burger", 4.6, -0.4, "mundt"]],
  },
  // nazorg (19 dec): het kind loopt van de zandbak over de Knaackstraße naar de Dimitroffstraße, onder de Hochbahn door,
  // en terug naar de Lychener Straße 40 (huis op rooster (−3, −2): oostelijke stoep van de Lychener x −31,45). fig per kind (qengine)
  kid: {
    fig: "fig_burger", start: [-21.0, -3.1],
    pts: [[-17.6, -3.1], [-16.05, -3.1, { leg: 0 }], [-16.05, -7.2, { check: 1 }], [-16.05, -9.6, { leg: 1, stop: 6, inside: 1 }], [-16.05, -16.05],
      [-27.5, -16.05, { check: 1 }], [-38.6, -16.05, { leg: 2, stop: 4, check: 1 }], [-31.45, -16.05, { leg: 3 }], [-31.45, -19.8, { check: 1, stop: 3 }], [-31.45, -21.2]],
  },
  // Fuchs komt om twintig over zes de Kreisdienststelle uit (rooster (4, 0), Greifswalder Straße x 35,05) en loopt naar het westen
  fuchs: {
    fig: "fig_stasi", face: "fuchs", start: [41.5, 2.95],
    pts: [[37.2, 2.95], [35.05, 2.95], [35.05, -6.55, { check: 1 }], [35.05, -12.45, { leg: 0, stop: 3 }], [12.0, -12.45, { check: 1 }], [-12.45, -12.45], [-12.45, -16.05, { check: 1 }],
      [-38.6, -16.05, { leg: 1, stop: 5 }], [-31.45, -16.05, { leg: 2 }], [-31.45, -18.6, { check: 1 }], [-31.45, -20.6, { leg: 3, stop: 4 }]],
  },
};
// ---------- F5.2: afgeven op het Kollwitzplatz ----------
// Park: midden (−19, 0), hek ±2,8 met poortjes zuid (x −18,4) en noord (x −20,0). Westbank (−21,45, 1,2) kijkt naar het oosten,
// oostbank bij de zandbak (−16,55, −0,6) kijkt naar het westen. Prullenbakken naast elke bank.
// spots: { id, label, at: [x, z], ok: goede plek | wrong: droge opmerking }. sit: [x, z, rot] waar je gaat zitten.
const BENCH_W = { cam: [1.57, 0.5], sit: [-21.3, 0.85, Math.PI / 2], under: [-21.45, 0.85], bin: [-21.45, 2.25] };
const BENCH_E = { cam: [1.92, 0.85], sit: [-16.7, -0.2, -Math.PI / 2], under: [-16.5, -0.85], bin: [-16.55, 0.45] };
const ABV = [[-21.95, 2.95], [-16.05, 2.95], [-16.05, -2.95], [-21.95, -2.95]];   // de ABV loopt om het hek
const DROPS = {
  // 1976: Kesslers pakje voor zijn zuster uit West-Berlijn (dagvisum). Zij zit op de westbank; jij gaat naast haar zitten.
  spandau: {
    hold: "parcel", start: [-18.4, 6.4], via: [[-18.4, 3.3], [-18.4, 2.2], [-20.4, 1.0]], bench: BENCH_W,
    woman: { fig: "fig_burgeres", at: [-21.3, 1.55] },
    intro: "Sunday, eleven. Kollwitzplatz. A grey-haired woman on the west bench, a camel coat, a glove folded over something. Sit down beside her when nobody is looking.",
    spots: [
      { id: "sit", label: "Sit beside her", at: BENCH_W.sit, ok: 1 },
      { id: "bin", label: "The litter bin", at: BENCH_W.bin, wrong: "Kessler's sister does not go through bins." },
    ],
  },
  // 1977: de Volunteers willen echte koffie, onder hun bank, zondag. Lotte II haalt het op.
  vol3b: {
    hold: "packet", start: [-20.0, -7.6], via: [[-20.0, -3.3], [-20.0, -1.9], [-17.4, -0.4]], bench: BENCH_E,
    watchers: [{ fig: "fig_vrouw", at: [-20.6, -6.55] }, { fig: "fig_burger", at: [-19.6, -6.55] }],
    dog: { col: 0x94501f, at: [-20.1, -6.1], name: "Lotte II" },
    read: 14, intro: "Sunday. Across Sredzkistraße, Frau Grabowski and Herr Mundt are studying a lamp post. Lotte II is studying you. Under the bench, they said. Then sit and read.",
    spots: [
      { id: "under", label: "Under the bench", at: BENCH_E.under, ok: 1 },
      { id: "on", label: "On the bench", at: [-16.55, -1.1], wrong: "On the bench anybody could take it. That is what benches are for." },
      { id: "bin", label: "The litter bin", at: BENCH_E.bin, wrong: "Not the bin. The note said under the bench. It was underlined." },
    ],
  },
};
export function hasOp(kind, find) { return kind === "shadow" ? find === "_path" || !!ROUTES[find] : kind === "drop" ? !!DROPS[find] : kind === "listen" || kind === "search" ? hasRoomOp(kind, find) : ["lead", "measure", "photo", "chore"].includes(kind); }

// ---------- F5.2: de teckel (Lotte, Lotte II, Lotte III; later Cocci) ----------
// Laag-poly, ±0,33 m hoog, vier poten die zwaaien. userData.mouth = waar hij iets in de bek draagt; userData.collar = de lijn.
export function makeDog(THREE, col = 0x8a4a22) {
  const g = new THREE.Group(), M = c => new THREE.MeshLambertMaterial({ color: c }), fur = M(col), dark = M(0x2a1a10);
  const bx = (w, h, d, m, x, y, z, p = g) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.userData.noCol = true; p.add(o); return o; };
  const body = new THREE.Group(); g.add(body);
  bx(0.13, 0.12, 0.44, fur, 0, 0.2, 0, body); bx(0.14, 0.13, 0.12, fur, 0, 0.21, 0.17, body);
  const head = new THREE.Group(); head.position.set(0, 0.29, 0.24); body.add(head);
  bx(0.11, 0.1, 0.13, fur, 0, 0, 0.02, head); bx(0.07, 0.06, 0.1, fur, 0, -0.02, 0.12, head); bx(0.035, 0.03, 0.02, dark, 0, 0, 0.175, head);
  [-1, 1].forEach(sd => { const e = bx(0.025, 0.1, 0.06, dark, sd * 0.065, -0.04, 0.0, head); e.rotation.z = sd * 0.15; });
  const legs = [[-0.045, 0.15], [0.045, 0.15], [-0.045, -0.16], [0.045, -0.16]].map(([x, z]) => { const p = new THREE.Group(); p.position.set(x, 0.15, z); body.add(p); bx(0.035, 0.15, 0.04, fur, 0, -0.075, 0, p); return p; });
  const tail = new THREE.Group(); tail.position.set(0, 0.24, -0.22); body.add(tail); const t = bx(0.025, 0.025, 0.16, fur, 0, 0, -0.08, tail); tail.rotation.x = -0.6;
  const mouth = new THREE.Group(); mouth.position.set(0, -0.05, 0.19); head.add(mouth);
  const collar = new THREE.Group(); collar.position.set(0, 0.25, 0.2); body.add(collar);
  g.scale.setScalar(1.15); g.userData = { legs, tail, head, body, mouth, collar, ph: 0, t };
  return g;
}
// gang: v = snelheid (m/s), sniff = neus naar de grond
export function dogPose(d, v, dt, sniff) {
  const u = d.userData; u.ph += dt * (4 + v * 9);
  const a = Math.min(0.7, v * 0.45); u.legs.forEach((l, i) => l.rotation.x = Math.sin(u.ph + (i === 0 || i === 3 ? 0 : Math.PI)) * a);
  u.tail.rotation.y = Math.sin(u.ph * (v > 0.1 ? 1.2 : 2.4)) * (sniff ? 0.2 : 0.5);
  const hx = sniff ? 0.55 + Math.sin(u.ph * 1.6) * 0.12 : -0.05 + Math.sin(u.ph * 0.5) * 0.04; u.head.rotation.x += (hx - u.head.rotation.x) * Math.min(1, dt * 8);
  u.body.position.y = v > 0.1 ? Math.abs(Math.sin(u.ph)) * 0.012 : 0;
}
// gedeelde volgcode (stoet bij schaduwen, hond los of aan de lijn): stap naar (x, z) met snelheid spd, draai mee
function stepTo(o, x, z, spd, dt, stopAt = 0.05) {
  const dx = x - o.position.x, dz = z - o.position.z, d = Math.hypot(dx, dz); if (d <= stopAt) return 0;
  const k = Math.min(d - stopAt, spd * dt) / d; o.position.x += dx * k; o.position.z += dz * k;
  let a = Math.atan2(dx, dz) - o.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); o.rotation.y += a * Math.min(1, dt * 9);
  return Math.min(d - stopAt, spd * dt) / Math.max(1e-6, dt);
}
// een pad van punten afleggen: geeft true als het eind bereikt is
function walkPath(o, path, st, spd, dt) { while (st.i < path.length) { const [x, z] = path[st.i]; st.v = stepTo(o, x, z, spd, dt, 0); if (Math.hypot(x - o.position.x, z - o.position.z) < 0.04) { st.i++; continue; } return false; } st.v = 0; return true; }

// ---------- HUD (één smalle balk bovenin) ----------
export function hudEl() {
  let el = document.getElementById("ops");
  if (!el) {
    el = document.createElement("div"); el.id = "ops";
    el.innerHTML = `<div class="opbar"><div class="opk"></div><button class="opgive" type="button">Give up</button></div>
      <div class="opmeters"><div class="opm sight"><span>Sight</span><i><b></b></i></div><div class="opm sus"><span>Suspicion</span><i><b></b></i></div></div>
      <div class="opsub"></div><div class="opcue"></div><button class="ophat" type="button">Change hat</button><button class="opdo" type="button"></button><div class="opspots"></div><div class="opbubs"></div><div class="opnote"></div>`;
    ["pointerdown", "touchstart", "mousedown"].forEach(k => el.addEventListener(k, e => e.stopPropagation()));
    document.body.appendChild(el);
  }
  return el;
}

export function createOps(ctx) {
  const { THREE, D, PL, player } = ctx;
  let cur = null;       // lopende actie
  const api = {
    active: () => !!cur,
    run(kind, def, done) { if (cur) cur.stop(); const fin = how => { cur = null; done(how); };
      cur = kind === "shadow" ? shadow(def, fin) : kind === "drop" ? drop(def, fin) : kind === "lead" ? lead(def, fin)
        : kind === "listen" ? listenOp(ctx, THREE, figure, ctx.M, def, (...a) => { cur = null; done(...a); }) : kind === "search" ? searchOp(ctx, THREE, def, (...a) => { cur = null; done(...a); })
        : kind === "measure" ? measureOp(ctx, def, fin) : kind === "photo" ? photoOp(ctx, def, fin) : kind === "chore" ? choreOp(ctx, def, fin) : null; if (!cur) done("lost"); return api; },
    // testhaak: "auto" = automatische piloot die echt volgt; "win"|"seen"|"lost" = meteen afsluiten
    cheat(how = "auto", k = 1) { if (!cur) return false; if (how === "auto") { cur.auto = true; cur.k = k; } else cur.finish(how); return true; },
    state: () => cur && cur.peek(),
  };

  // ===================== SCHADUWEN =====================
  function shadow(def, done) {
    const R = def.path || ROUTES[def.route], el = hudEl(), sub = el.querySelector(".opsub"), cue = el.querySelector(".opcue"); el.dataset.mode = "shadow";
    el.querySelector(".opk").textContent = def.kicker || def.title || "";
    // pad met cumulatieve lengtes
    const P = R.pts.map(p => ({ x: p[0], z: p[1], o: p[2] || {} })); let acc = 0;
    P.forEach((p, i) => { if (i) acc += Math.hypot(p.x - P[i - 1].x, p.z - P[i - 1].z); p.s = acc; });
    const LEN = acc;
    const at = s => { if (s < 0) { const a = P[0], b = P[1], L = b.s; return { x: a.x + (b.x - a.x) * s / L, z: a.z + (b.z - a.z) * s / L, dx: b.x - a.x, dz: b.z - a.z }; } s = Math.min(LEN, s); let i = 1; while (i < P.length - 1 && P[i].s < s) i++; const a = P[i - 1], b = P[i], k = (s - a.s) / Math.max(1e-6, b.s - a.s); return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, dx: b.x - a.x, dz: b.z - a.z }; };
    // figuren: doelwit (met tas), eventueel stoet erachter
    const mk = (fig, hang, id) => { const p = ctx.person(0x3a3e44, 0, fig); if (hang) { const m = wear(p, "HandR", "bag", hang); if (m) m.userData.noCol = true; } if (id && p.userData.f) { p.userData.faceFn = ch => faceFor(id, ch); setHead(p.userData.f, faceFor(id, figEra())); } D.add(p); return p; };   // G4: cast met eigen hoofd
    const tgt = mk(def.fig || R.fig, R.bag, def.face || R.face), esc = (R.escort || []).map(([f, gap, off, id]) => ({ p: mk(f, null, id), gap, off, s: 0 }));
    const marker = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.32, 4), new THREE.MeshBasicMaterial({ color: 0xffd54f, transparent: true, opacity: 0.9, depthTest: false, fog: false }));
    marker.rotation.x = Math.PI; marker.renderOrder = 998; marker.userData.noCol = true; D.add(marker);
    // dekkingszones (gele rand): 8 m vóór elk omkijkpunt, op het pad
    const rings = [], covers = [];
    P.forEach(p => { if (!p.o.check) return; const c = at(p.s - 8); covers.push(c);
      const r = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.8, 24), new THREE.MeshBasicMaterial({ color: 0xffd54f, transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide }));
      r.rotation.x = -Math.PI / 2; r.position.set(c.x, 0.04, c.z); r.userData.noCol = true; D.add(r); rings.push(r); });
    // de speler: hoed op (vermomming = pet)
    const pp = player.position.clone(), pr = player.rotation.y; player.position.set(0, 0, 0); player.rotation.y = 0; player.updateMatrixWorld(true);
    const hat = wear(player, "Head", "hat", 0x2e2a26), cap = wear(player, "Head", "cap", 0x5a5046); if (cap) cap.visible = false;
    player.position.copy(pp); player.rotation.y = pr;
    // speler naar het beginpunt, met de rug naar ons en het gezicht naar het doelwit
    { const [sx, sz] = R.start, a = Math.atan2(P[0].x - sx, P[0].z - sz); PL.x = sx; PL.z = sz; PL.rot = a; PL.yaw = a + Math.PI; PL.pitch = 0.22; PL.speed = 0; }
    tgt.position.set(P[0].x, 0, P[0].z); tgt.rotation.y = Math.atan2(P[1].x - P[0].x, P[1].z - P[0].z);
    esc.forEach(e => { const q = at(-e.gap); e.p.position.set(q.x, 0, q.z); e.p.rotation.y = tgt.rotation.y; });

    const st = { psLast: null, lastLos: true, s: 0, wait: 3.5, look: 0, inside: false, next: 1, sight: 1, sus: 0, hatT: 0, hatUsed: false, over: false, ps: 0 };
    const self = { auto: false, k: 1, finish, stop: () => finish(null), peek: () => ({ s: +st.s.toFixed(1), len: +LEN.toFixed(1), sight: +st.sight.toFixed(2), sus: +st.sus.toFixed(2), d: +Math.hypot(PL.x - tgt.position.x, PL.z - tgt.position.z).toFixed(1) }) };
    let subT = 0; const say = (txt, k = 6.5) => { sub.textContent = txt; sub.classList.add("on"); subT = k; };
    let cueT = 0; const hint = (txt, k = 2.4) => { cue.textContent = txt; cue.classList.add("on"); cueT = k; };
    st.ps = -Math.hypot(P[0].x - R.start[0], P[0].z - R.start[1]); say(def.intro, 7);
    document.body.classList.add("ops");
    el.classList.add("on");
    el.querySelector(".opgive").onclick = e => { e.stopPropagation(); sfx.click(); finish("lost"); };
    const hatBtn = el.querySelector(".ophat"); hatBtn.disabled = false; hatBtn.textContent = "Change hat";
    hatBtn.onclick = e => { e.stopPropagation(); if (st.hatUsed) return; sfx.click(); st.hatUsed = true; st.hatT = 20 + 5 * disgK(); st.sus = Math.max(0, st.sus - 0.4 - 0.1 * disgK()); if (hat) hat.visible = false; if (cap) cap.visible = true; hatBtn.disabled = true; hatBtn.textContent = "Cap on"; hint("A different hat. A different man, almost."); };

    const meterS = el.querySelector(".sight b"), meterV = el.querySelector(".sus b");
    function draw() { meterS.style.width = (st.sight * 100).toFixed(0) + "%"; meterV.style.width = (st.sus * 100).toFixed(0) + "%"; el.querySelector(".sight").classList.toggle("low", st.sight < 0.35); el.querySelector(".sus").classList.toggle("high", st.sus > 0.65); }
    const anim = (p, n, k) => { const A = p.userData.A; if (A) A.play(n, 0.25, k); };
    const turnTo = (p, a, dt, k = 6) => { let d = a - p.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); p.rotation.y += d * Math.min(1, dt * k); };

    const figs = [tgt, ...esc.map(e => e.p)];
    function tick(dt) {
      if (st.over) return;
      if (!ctx.live()) { figs.forEach(p => p.userData.A && p.userData.A.update(dt)); return; }
      dt *= self.k;
      subT -= dt; if (subT <= 0) sub.classList.remove("on"); cueT -= dt; if (cueT <= 0) cue.classList.remove("on");
      // ---- het doelwit ----
      const SPD = 1.0; let facing = null, mode = "walk";
      if (st.wait > 0) {
        st.wait -= dt; mode = st.look > 0 ? "look" : "stop";
        if (st.look > 0) { st.look -= dt; const q = at(st.s - 1); facing = Math.atan2(q.x - tgt.position.x, q.z - tgt.position.z); }
        if (st.wait <= 0 && st.inside) { st.inside = false; tgt.visible = true; }
        anim(tgt, "idle");
      } else if (st.s >= LEN) { return finish("win"); }
      else {
        st.s = Math.min(LEN, st.s + SPD * dt); const q = at(st.s), w = def.path ? ctx.pushOut(q.x, q.z) : [q.x, q.z]; tgt.position.set(w[0], 0, w[1]); facing = Math.atan2(q.dx, q.dz); anim(tgt, "walk", SPD / 0.85);
        // een punt bereikt
        while (st.next < P.length && st.s >= P[st.next].s) {
          const o = P[st.next].o; st.next++;
          if (o.leg != null && def.legs[o.leg]) say(def.legs[o.leg]);
          if (o.stop) { st.wait = o.stop; if (o.inside) { st.inside = true; tgt.visible = false; } }
          if (o.check) { st.wait = Math.max(st.wait, 3.6); st.look = 2.8; hint(`${R.who || "He"} stops and looks round.`); }
        }
      }
      if (facing != null) turnTo(tgt, facing, dt);
      if (tgt.userData.A) tgt.userData.A.update(dt);
      marker.visible = tgt.visible; marker.position.set(tgt.position.x, 2.15 + Math.sin(performance.now() / 300) * 0.06, tgt.position.z);
      // ---- de stoet erachter (gedeelde volgcode, straks ook de hond) ----
      esc.forEach(e => { const want = st.s - e.gap; const moving = want > e.s + 0.02; if (moving) e.s = Math.min(want, e.s + 1.4 * dt); const q = at(e.s), L = Math.hypot(q.dx, q.dz) || 1;
        e.p.position.set(q.x - q.dz / L * e.off, 0, q.z + q.dx / L * e.off); if (moving) turnTo(e.p, Math.atan2(q.dx, q.dz), dt); anim(e.p, moving ? "walk" : "idle", 1.1); if (e.p.userData.A) e.p.userData.A.update(dt); });
      // ---- automatische piloot (testhaak) ----
      if (self.auto) {
        // naar de dekkingszone zodra het doelwit een omkijkpunt nadert; anders 12,5 m erachter, of bijlopen zonder zicht
        const nc = P.find(p => p.o.check && p.s > st.s - 0.01 && st.s > p.s - 10);
        const want = nc ? Math.max(st.ps, nc.s - 8) : Math.max(st.ps, st.s - (st.lastLos === false ? 3 : 12.5)); const ns = st.wait > 0 ? st.ps : Math.min(want, st.ps + 2.4 * dt);
        const q = at(ns - 0.001); const dx = q.x - PL.x, dz = q.z - PL.z; st.ps = ns; PL.x = q.x; PL.z = q.z;
        if (Math.hypot(dx, dz) > 0.01) PL.rot = Math.atan2(dx, dz);
      }
      // ---- botsen met doelwit en stoet ----
      [tgt, ...esc.map(e => e.p)].forEach(p => { const dx = PL.x - p.position.x, dz = PL.z - p.position.z, d = Math.hypot(dx, dz); if (d < 0.55 && d > 1e-4) { PL.x = p.position.x + dx / d * 0.55; PL.z = p.position.z + dz / d * 0.55; } });
      // ---- meters ----
      const tx = tgt.position.x, tz = tgt.position.z, d = Math.hypot(PL.x - tx, PL.z - tz);
      const los = st.inside || ctx.sight(PL.x, PL.z, tx, tz); st.lastLos = los;
      if (st.inside || (los && d < 18)) st.sight = Math.min(1, st.sight + 0.35 * dt);
      else st.sight -= (d > 18 ? 1 / 7 : 1 / 10) * dt;
      const still = self.auto ? st.ps === st.psLast : PL.speed < 0.25; st.psLast = st.ps;
      const inCover = covers.some(c => Math.hypot(PL.x - c.x, PL.z - c.z) < 0.85);
      let rise = 0;
      if (!st.inside && los) {
        const R2 = mode === "look" ? [11, 1.22] : mode === "stop" ? [8, 1.05] : [6, 0.96];   // bereik (m), halve kijkhoek (rad)
        const fx = Math.sin(tgt.rotation.y), fz = Math.cos(tgt.rotation.y), ang = Math.acos(Math.max(-1, Math.min(1, ((PL.x - tx) * fx + (PL.z - tz) * fz) / Math.max(1e-4, d))));
        if (d < R2[0] && ang < R2[1]) rise = (0.15 + 0.55 * (1 - d / R2[0])) * (still ? 1 : 1.3);
        if (PL.speed > 2.4 && d < 10) rise += 0.12;      // wie rent, valt op
        if (inCover && still) rise = 0;
        if (st.hatT > 0) rise *= 0.4;
        rise *= 1 - 0.12 * disgK();   // X3c: de cursus bij de Maskenbildnerin
      }
      st.hatT -= dt;
      st.sus = rise > 0 ? Math.min(1, st.sus + rise * dt) : Math.max(0, st.sus - 0.04 * dt);
      rings.forEach((r, i) => { const c = covers[i]; r.material.opacity = Math.hypot(PL.x - c.x, PL.z - c.z) < 0.85 ? 1 : 0.6; });
      draw();
      if (st.sus >= 1) return finish("seen");
      if (st.sight <= 0) return finish("lost");
    }
    function finish(how) {
      if (st.over) return; st.over = true; ctx.offTick(tick);
      [tgt, marker, ...rings, ...esc.map(e => e.p)].forEach(o => D.remove(o));
      if (hat) hat.parent && hat.parent.remove(hat); if (cap) cap.parent && cap.parent.remove(cap);
      el.classList.remove("on"); sub.classList.remove("on"); cue.classList.remove("on"); document.body.classList.remove("ops");
      if (how) { if (how === "win") sfx.paper && sfx.paper(); setTimeout(() => done(how), how === "win" ? 300 : 600); }
    }
    draw(); ctx.onTick(tick);
    return self;
  }

  // ===================== gedeeld voor F5.2 =====================
  // iets aan een bot van de speler hangen (wear verwacht de figuur in de oorsprong)
  function onPlayer(bone, kind, col) {
    const pp = player.position.clone(), pr = player.rotation.y; player.position.set(0, 0, 0); player.rotation.y = 0; player.updateMatrixWorld(true);
    const m = wear(player, bone, kind, col); player.position.copy(pp); player.rotation.y = pr; return m;
  }
  const drop3 = o => { if (o && o.parent) o.parent.remove(o); };
  function sitPL(at, cam = [at[2] + Math.PI, 0.6]) { PL.x = at[0]; PL.z = at[1]; PL.rot = at[2]; PL.yaw = cam[0]; PL.pitch = cam[1]; PL.speed = 0; PL.pose = "sit"; PL.y = -0.3; PL.sitAt = [at[0], at[1]]; }
  function standPL() { PL.pose = null; PL.y = 0; PL.sitAt = null; }
  const sitting = () => !!PL.sitAt && Math.hypot(PL.x - PL.sitAt[0], PL.z - PL.sitAt[1]) < 0.05;
  function sitFig(fig, at, rot) { const p = ctx.person(0x5a4a3a, 0, fig); p.position.set(at[0], -0.3, at[1]); p.rotation.y = rot; if (p.userData.A) p.userData.A.play("sit", 0); D.add(p); return p; }
  function standFig(fig, at, face) { const p = ctx.person(0x5a4a3a, 0, fig); p.position.set(at[0], 0, at[1]); p.rotation.y = face; if (p.userData.A) p.userData.A.play("idle", 0, 1, Math.random()); D.add(p); return p; }
  // labels boven de bergplaatsen (DOM, net als de namen van voetgangers): tikken = daar neerleggen
  function spotLabels(el, onTap) {
    const box = el.querySelector(".opspots"); box.innerHTML = ""; const v = new THREE.Vector3(); let list = [];
    return {
      set(spots) { box.innerHTML = ""; list = spots.map(sp => { const b = document.createElement("button"); b.type = "button"; b.className = "opspot"; b.textContent = sp.label;
        b.onclick = e => { e.stopPropagation(); onTap(sp); }; box.appendChild(b); return { sp, b }; }); },
      near(r = 1.7) { let best = null, bd = r; list.forEach(({ sp }) => { const d = Math.hypot(PL.x - sp.at[0], PL.z - sp.at[1]); if (d < bd) { bd = d; best = sp; } }); return best; },
      draw() { const w = innerWidth, h = innerHeight; list.forEach(({ sp, b }) => { const d = Math.hypot(PL.x - sp.at[0], PL.z - sp.at[1]); v.set(sp.at[0], 0.75, sp.at[1]).project(ctx.cam);
        const on = d < 5 && v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1; b.style.display = on ? "block" : "none"; if (on) b.style.transform = `translate(-50%,-100%) translate(${((v.x + 1) / 2 * w).toFixed(0)}px,${((1 - v.y) / 2 * h).toFixed(0)}px)`; b.classList.toggle("near", d < 1.7); }); },
      clear() { box.innerHTML = ""; list = []; },
    };
  }
  // wie kijkt er naar je? ABV (11 m, ruime blik) en voorbijgangers (8 m). Geeft een naam of null.
  function eyesOn(abv) {
    const look = (p, R, half) => { const dx = PL.x - p.position.x, dz = PL.z - p.position.z, d = Math.hypot(dx, dz); if (d > R || d < 0.01) return 0;
      const fx = Math.sin(p.rotation.y), fz = Math.cos(p.rotation.y), ang = Math.acos(Math.max(-1, Math.min(1, (dx * fx + dz * fz) / d)));
      if (ang > half || !ctx.sight(p.position.x, p.position.z, PL.x, PL.z)) return 0; return 1 - d / (R + 2); };
    let best = 0, who = null;
    if (abv) { const k = look(abv, 11, 0.95); if (k > best) { best = k; who = "The ABV"; } }
    ctx.walkers.forEach(p => { if (!p.visible) return; const k = look(p, 8, 1.0); if (k > best) { best = k; who = "A passer-by"; } });
    return { k: best, who };
  }
  // de ABV (Abschnittsbevollmächtigter der Volkspolizei) loopt zijn ronde om het hek en kijkt op de hoeken naar binnen
  function makeABV() {
    const p = ctx.person(0x3a4a3a, 0, "fig_vopo"); D.add(p); const st = { i: 1, wait: 0, look: 0 }; p.position.set(ABV[0][0], 0, ABV[0][1]);
    return { p, tick(dt) { const A = p.userData.A;
      if (st.wait > 0) { st.wait -= dt; if (st.look > 0) { st.look -= dt; let a = Math.atan2(-19 - p.position.x, 0 - p.position.z) - p.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); p.rotation.y += a * Math.min(1, dt * 3); } if (A) { A.play("idle", 0.3); A.update(dt); } return; }
      const [x, z] = ABV[st.i]; stepTo(p, x, z, 0.85, dt, 0); if (A) { A.play("walk", 0.3, 0.9); A.update(dt); }
      if (Math.hypot(x - p.position.x, z - p.position.z) < 0.03) { st.i = (st.i + 1) % ABV.length; st.wait = 3.2; st.look = 2.6; } } };
  }
  // vrij pad voor de automatische piloot (testhaak)
  function autoWalk(pts, st, dt, spd = 1.5) { if (st.i >= pts.length) { PL.speed = 0; return true; } const [x, z] = pts[st.i], dx = x - PL.x, dz = z - PL.z, d = Math.hypot(dx, dz);
    if (d < 0.05) { st.i++; return false; } const k = Math.min(d, spd * dt) / d; PL.x += dx * k; PL.z += dz * k; PL.rot = Math.atan2(dx, dz); return false; }

  // ===================== AFGEVEN (drop) =====================
  function drop(def, done) {
    const C = DROPS[def.find], el = hudEl(), sub = el.querySelector(".opsub"), cue = el.querySelector(".opcue"), doB = el.querySelector(".opdo"), give = el.querySelector(".opgive");
    el.dataset.mode = "drop"; el.querySelector(".opk").textContent = def.kicker || "Hand-over";
    el.querySelector(".sus span").textContent = "Eyes on you";
    const st = { over: false, phase: "carry", t: 0, eye: 0, sitT: 0, clock: 0, dogSt: { i: 0, v: 0 }, dogPhase: "wait", sniff: 0, ap: { i: 0 }, wait: 0 };
    const self = { auto: false, k: 1, finish, stop: () => finish(null), peek: () => ({ phase: st.phase, dog: st.dogPhase, dp: dog ? [+dog.position.x.toFixed(1), +dog.position.z.toFixed(1), dog.parent ? 1 : 0] : null, eye: +st.eye.toFixed(2), clock: +st.clock.toFixed(1), x: +PL.x.toFixed(1), z: +PL.z.toFixed(1) }) };
    let subT = 0; const say = (txt, k = 7) => { sub.textContent = txt; sub.classList.add("on"); subT = k; };
    let cueT = 0; const hint = (txt, k = 2.6) => { cue.textContent = txt; cue.classList.add("on"); cueT = k; };
    // speler naar het beginpunt, voorwerp in de rechterhand
    { const [sx, sz] = C.start, [nx, nz] = C.via[0], a = Math.atan2(nx - sx, nz - sz); standPL(); PL.x = sx; PL.z = sz; PL.rot = a; PL.yaw = a + Math.PI; PL.pitch = 0.25; PL.speed = 0; }
    let held = onPlayer("HandR", C.hold, HELD[C.hold]), paper = null, put = null;
    const abv = makeABV(), extra = [], dog = C.dog ? makeDog(THREE, C.dog.col) : null;
    if (C.woman) extra.push(sitFig(C.woman.fig, C.woman.at, C.bench.sit[2]));
    (C.watchers || []).forEach(w => extra.push(standFig(w.fig, w.at, Math.PI)));
    if (dog) { dog.position.set(C.dog.at[0], 0, C.dog.at[1]); dog.rotation.y = Math.PI; D.add(dog); }
    const dogPath = C.dog ? [[C.dog.at[0], C.dog.at[1]], [-20.0, -3.4], [-20.0, -2.0], [-18.2, -1.1], [-16.98, -0.95]] : null;
    const labels = spotLabels(el, sp => tap(sp)); labels.set(C.spots);
    function tap(sp) {
      if (st.over) return;
      if (st.phase === "read") { if (sp.id === "sit") { sfx.click(); sitPL(C.bench.sit, C.bench.cam); if (!paper) { paper = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.01), new THREE.MeshLambertMaterial({ color: HELD.paper })); paper.userData.noCol = true; const r = C.bench.sit[2]; paper.position.set(C.bench.sit[0] + Math.sin(r) * 0.32, 0.72, C.bench.sit[1] + Math.cos(r) * 0.32); paper.rotation.set(-0.35, r, 0, "YXZ"); D.add(paper); } paper.visible = true; hint("Neues Deutschland, page one. Again."); } return; }
      if (st.phase !== "carry") return;
      if (Math.hypot(PL.x - sp.at[0], PL.z - sp.at[1]) > 1.9) return hint("Closer.");
      if (sp.wrong) { sfx.click(); return hint(sp.wrong, 3.4); }
      const e = eyesOn(abv.p); if (e.k > 0.05) { sfx.bad && sfx.bad(); return hint(`${e.who} is looking this way. Wait.`, 2.8); }
      sfx.paper && sfx.paper();
      if (sp.id === "sit") {   // spandau: gaan zitten, het pakje tussen jullie in
        sitPL(C.bench.sit, C.bench.cam); drop3(held); held = null;
        put = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.13), new THREE.MeshLambertMaterial({ color: HELD.parcel })); put.rotation.y = Math.PI / 2; put.position.set(C.bench.sit[0] + 0.05, 0.5, C.bench.sit[1] + 0.35); put.userData.noCol = true; D.add(put);
        st.phase = "done"; labels.clear(); hint("You sit. She does not look at you. The parcel is between you.", 3); setTimeout(() => finish("ok"), 2200); return;
      }
      // vol3b: onder de bank; daarna zitten en lezen
      drop3(held); held = null;
      put = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.15, 0.07), new THREE.MeshLambertMaterial({ color: HELD.packet })); put.position.set(C.bench.under[0], 0.075, C.bench.under[1]); put.userData.noCol = true; D.add(put);
      st.phase = "read"; labels.set([{ id: "sit", label: "Sit and read", at: C.bench.sit, ok: 1 }]); say("Under the bench. Now sit, and read Neues Deutschland for five minutes, as instructed.", 6);
    }
    give.onclick = e => { e.stopPropagation(); sfx.click(); finish("skip"); };
    doB.onclick = e => { e.stopPropagation(); const sp = labels.near(); if (sp) tap(sp); };
    document.body.classList.add("ops"); el.classList.add("on"); say(def.intro || C.intro, 8);
    const meterV = el.querySelector(".sus b");

    function tick(dt) {
      if (st.over) return;
      if (!ctx.live()) return;
      dt *= self.k; st.t += dt;
      subT -= dt; if (subT <= 0) sub.classList.remove("on"); cueT -= dt; if (cueT <= 0) cue.classList.remove("on");
      abv.tick(dt); extra.forEach(p => p.userData.A && p.userData.A.update(dt));
      // zitten: wie de joystick gebruikt, staat op
      if (paper) paper.visible = sitting();
      if (PL.sitAt) { if (!sitting()) { standPL(); if (st.phase === "read" && st.dogPhase !== "home") hint(`${C.dog ? C.dog.name : "The dog"} sits down and waits. Five minutes, as instructed.`, 3); } else player.position.y = PL.y; }
      // ---- automatische piloot ----
      if (self.auto) {
        if (st.phase === "carry") { const tgt = C.spots.find(s2 => s2.ok); if (autoWalk([...C.via, tgt.id === "sit" ? [tgt.at[0] + 0.5, tgt.at[1]] : [tgt.at[0] - 0.55, tgt.at[1]]], st.ap, dt)) { st.wait -= dt; if (st.wait <= 0) { st.wait = 0.6; if (eyesOn(abv.p).k <= 0.05) tap(tgt); } } }
        else if (st.phase === "read" && !PL.sitAt) tap({ id: "sit" });
      }
      // ---- ogen ----
      const e = st.phase === "carry" ? eyesOn(abv.p) : { k: 0 };
      st.eye += ((e.k > 0.05 ? 0.35 + e.k : 0) - st.eye) * Math.min(1, dt * 6);
      meterV.style.width = (Math.min(1, st.eye) * 100).toFixed(0) + "%"; el.querySelector(".sus").classList.toggle("high", st.eye > 0.5);
      // ---- knop voor de duim ----
      const ns = labels.near(); doB.style.display = ns && !(st.phase === "read" && PL.sitAt) ? "block" : "none"; if (ns) doB.textContent = ns.label;
      if (PL.sitAt) el.querySelectorAll(".opspot").forEach(b => b.style.display = "none"); else labels.draw();
      // ---- lezen, de klok, de hond ----
      if (st.phase === "read" && dog) {
        if (sitting()) { st.clock = Math.min(C.read, st.clock + dt); el.querySelector(".sus span").textContent = `Sunday, 11.0${Math.min(5, Math.floor(st.clock / C.read * 5))}`; meterV.style.width = (st.clock / C.read * 100).toFixed(0) + "%"; }
        const go = sitting() && st.clock > 2;
        if (st.dogPhase === "wait" && go) { st.dogPhase = "out"; st.dogSt = { i: 0, v: 0 }; say(`${C.dog.name} trots across Sredzkistraße without looking left or right. Mundt clicks his stopwatch.`, 5); }
        if (st.dogPhase === "out") { if (!sitting()) st.dogSt.v = 0; else if (walkPath(dog, dogPath, st.dogSt, 2.0, dt)) { st.dogPhase = "sniff"; st.sniff = 1.8; } }
        else if (st.dogPhase === "sniff") { st.sniff -= dt; if (st.sniff <= 0 && sitting()) { st.dogPhase = "back"; st.dogSt = { i: 0, v: 0 }; if (put) { D.remove(put); put.position.set(0, 0, 0); put.rotation.set(0, Math.PI / 2, 0); dog.userData.mouth.add(put); } } }
        else if (st.dogPhase === "back") { if (walkPath(dog, [...dogPath].reverse().slice(1), st.dogSt, 2.4, dt)) { st.dogPhase = "home"; dog.rotation.y = Math.PI; say("Frau Grabowski takes the packet from the dog's mouth, reads the label, and nods once. Reports resume on Monday.", 5); } }
        dogPose(dog, st.dogSt.v || 0, dt, st.dogPhase === "sniff");
        if (st.dogPhase === "home" && st.clock >= C.read) { st.phase = "done"; setTimeout(() => finish("ok"), 900); }
      } else if (dog) dogPose(dog, 0, dt, false);
    }
    function finish(how) {
      if (st.over) return; st.over = true; ctx.offTick(tick);
      [abv.p, ...extra, dog, put].forEach(o => o && drop3(o)); drop3(held); drop3(paper); labels.clear(); standPL();
      el.classList.remove("on"); sub.classList.remove("on"); cue.classList.remove("on"); document.body.classList.remove("ops"); doB.style.display = "none";
      el.querySelector(".sus span").textContent = "Suspicion";
      if (how) setTimeout(() => done(how), how === "ok" ? 300 : 100);
    }
    ctx.onTick(tick);
    return self;
  }

  // ===================== DE HOND AAN DE LIJN (lead) =====================
  // Voor Cocci (later): de hond volgt met vertraging over jouw spoor, trekt naar bomen en lantaarnpalen; jij trekt terug (*Tug*).
  // def: { dog: { col, name }, start: [x, z], dest: [x, z], destLabel, intro }
  function lead(def, done) {
    const el = hudEl(), sub = el.querySelector(".opsub"), cue = el.querySelector(".opcue"), doB = el.querySelector(".opdo"), give = el.querySelector(".opgive");
    const name = (def.dog && def.dog.name) || "The dog", start = def.start || [-14.6, 2.95], dest = def.dest || [-26.5, 2.95];
    el.dataset.mode = "lead"; el.querySelector(".opk").textContent = def.kicker || "On the lead"; el.querySelector(".sus span").textContent = "Lead";
    const st = { over: false, mode: "heel", t: 0, next: 5, tgt: null, sniff: 0, tension: 0, taut: 0, tugs: 0, ap: { i: 0 }, last: null };
    const self = { auto: false, k: 1, finish, stop: () => finish(null), peek: () => ({ mode: st.mode, tension: +st.tension.toFixed(2), tugs: st.tugs, d: +Math.hypot(PL.x - dest[0], PL.z - dest[1]).toFixed(1) }) };
    let subT = 0; const say = (txt, k = 6) => { sub.textContent = txt; sub.classList.add("on"); subT = k; };
    let cueT = 0; const hint = (txt, k = 2.4) => { cue.textContent = txt; cue.classList.add("on"); cueT = k; };
    { const a = Math.atan2(dest[0] - start[0], dest[1] - start[1]); standPL(); PL.x = start[0]; PL.z = start[1]; PL.rot = a; PL.yaw = a + Math.PI; PL.pitch = 0.3; PL.speed = 0; }
    const dog = makeDog(THREE, (def.dog && def.dog.col) || 0x8a4a22); dog.position.set(PL.x - Math.sin(PL.rot) * 1.2, 0, PL.z - Math.cos(PL.rot) * 1.2); dog.rotation.y = PL.rot; D.add(dog);
    // bomen en lantaarnpalen als doel om te snuffelen (stammen en palen: cilinders van 1,5 tot 3,7 m)
    const smells = []; { const v = new THREE.Vector3(); D.traverse(o => { const g = o.geometry; if (!o.isMesh || !g || g.type !== "CylinderGeometry") return; const P = g.parameters; if (P.height < 1.4 || P.height > 3.8 || P.radiusBottom > 0.2) return; o.getWorldPosition(v); if (Math.abs(v.x) < 40 && Math.abs(v.z) < 20) smells.push([v.x, v.z]); }); }
    const goal = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.9, 28), new THREE.MeshBasicMaterial({ color: 0xffd54f, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide })); goal.rotation.x = -Math.PI / 2; goal.position.set(dest[0], 0.05, dest[1]); goal.userData.noCol = true; D.add(goal);
    const N = 12, lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    const line = new THREE.Line(lg, new THREE.LineBasicMaterial({ color: 0x1a1410 })); line.frustumCulled = false; line.userData.noCol = true; D.add(line);
    const hand = player.getObjectByName("HandL") || player, hp = new THREE.Vector3(), cp = new THREE.Vector3();
    const trail = [[PL.x, PL.z]];
    function tug() { sfx.click(); st.tugs++; if (st.mode === "pull" || st.mode === "sniff" || st.tension > 0.3) { st.mode = "heel"; st.next = 7 + Math.random() * 5; hint(`You tug. ${name} comes back, offended.`); } else hint(`${name} was already coming.`); }
    doB.textContent = "Tug"; doB.onclick = e => { e.stopPropagation(); tug(); };
    give.onclick = e => { e.stopPropagation(); sfx.click(); finish("lost"); };
    document.body.classList.add("ops"); el.classList.add("on"); say(def.intro || `${name} on the lead. Walk to the yellow ring.`, 6);
    const meterV = el.querySelector(".sus b");
    function tick(dt) {
      if (st.over || !ctx.live()) return;
      dt *= self.k; st.t += dt;
      subT -= dt; if (subT <= 0) sub.classList.remove("on"); cueT -= dt; if (cueT <= 0) cue.classList.remove("on");
      if (self.auto) { autoWalk([dest], st.ap, dt, st.tension > 0.5 ? 0.5 : 1.3); if (st.tension > 0.65 && st.t - (st.last || 0) > 1.2) { st.last = st.t; tug(); } }
      // spoor van de speler (volgcode): de hond loopt 1,3 m erachter over dezelfde punten
      const lt = trail[trail.length - 1]; if (Math.hypot(PL.x - lt[0], PL.z - lt[1]) > 0.15) { trail.push([PL.x, PL.z]); if (trail.length > 80) trail.shift(); }
      let v = 0;
      if (st.mode === "heel") {
        let acc = 0, tx = trail[0][0], tz = trail[0][1]; for (let i = trail.length - 1; i > 0; i--) { acc += Math.hypot(trail[i][0] - trail[i - 1][0], trail[i][1] - trail[i - 1][1]); if (acc >= 1.3) { tx = trail[i - 1][0]; tz = trail[i - 1][1]; break; } }
        const dd = Math.hypot(tx - dog.position.x, tz - dog.position.z); v = stepTo(dog, tx, tz, Math.min(3, 0.6 + dd * 1.4), dt, 0.15);
        st.next -= dt;
        if (st.next <= 0) { let best = null, bd = 5.5; smells.forEach(sm => { const d = Math.hypot(sm[0] - dog.position.x, sm[1] - dog.position.z); if (d > 0.8 && d < bd && sm !== st.prev) { bd = d; best = sm; } });
          if (best) { st.mode = "pull"; st.tgt = st.prev = best; hint(`${name} has smelt something.`); } else st.next = 2; }
      } else if (st.mode === "pull") { const [x, z] = st.tgt; v = stepTo(dog, x, z, 1.7, dt, 0.35); if (Math.hypot(x - dog.position.x, z - dog.position.z) < 0.4) { st.mode = "sniff"; st.sniff = 3.5; } }
      else if (st.mode === "sniff") { st.sniff -= dt; if (st.sniff <= 0) { st.mode = "heel"; st.next = 7 + Math.random() * 5; } }
      // de lijn: max. 2,4 m. Strak = de hond trekt jou, en jij hem
      hand.getWorldPosition(hp); const dx = dog.position.x - PL.x, dz = dog.position.z - PL.z, d = Math.hypot(dx, dz), L = 2.4;
      if (d > L) { const over = d - L, ux = dx / d, uz = dz / d, dogPull = st.mode === "heel" ? 1 : 0.35; dog.position.x -= ux * over * dogPull; dog.position.z -= uz * over * dogPull; PL.x += ux * over * (1 - dogPull); PL.z += uz * over * (1 - dogPull); player.position.x = PL.x; player.position.z = PL.z; }
      st.tension = Math.max(0, Math.min(1, (Math.hypot(dog.position.x - PL.x, dog.position.z - PL.z) - 1.5) / 0.9));
      if (st.tension > 0.9) { st.taut += dt; if (st.taut > 2.5) { st.taut = 0; hint(`${name} digs in. Tug.`); } } else st.taut = 0;
      meterV.style.width = (st.tension * 100).toFixed(0) + "%"; el.querySelector(".sus").classList.toggle("high", st.tension > 0.75);
      dog.userData.collar.getWorldPosition(cp); const a = lg.attributes.position.array, sag = (1 - st.tension) * 0.45;
      for (let i = 0; i < N; i++) { const k = i / (N - 1); a[i * 3] = hp.x + (cp.x - hp.x) * k; a[i * 3 + 1] = hp.y + (cp.y - hp.y) * k - Math.sin(k * Math.PI) * sag; a[i * 3 + 2] = hp.z + (cp.z - hp.z) * k; }
      lg.attributes.position.needsUpdate = true;
      dogPose(dog, v, dt, st.mode === "sniff"); doB.style.display = "block";
      goal.material.opacity = 0.6 + Math.sin(st.t * 4) * 0.25;
      if (Math.hypot(PL.x - dest[0], PL.z - dest[1]) < 1.0) finish("win");
    }
    function finish(how) {
      if (st.over) return; st.over = true; ctx.offTick(tick);
      [dog, line, goal].forEach(drop3); el.classList.remove("on"); sub.classList.remove("on"); cue.classList.remove("on"); document.body.classList.remove("ops"); doB.style.display = "none";
      el.querySelector(".sus span").textContent = "Suspicion";
      if (how) setTimeout(() => done(how), 300);
    }
    ctx.onTick(tick);
    return self;
  }
  return api;
}
