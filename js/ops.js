// ===================== F5: MISSIE-ACTIES IN 3D =====================
// Eén systeem voor alle stap-spellen die vroeger kaartjes met knoppen waren. De quest-motor (qengine.js) roept
// ops.run(kind, def, done) aan; done(uitkomst) levert precies wat het oude kaartje leverde.
// Terugval op het oude kaartje: test-bot (navigator.webdriver), geen WebGL, of de instelling *Simple missions*.
// Stap 1: schaduwen (shadow). Later: drop/carry, listen, search, measure/photo, form.
import { wear } from "./wardrobe.js";
import { sfx } from "./audio.js";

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
    fig: "fig_arbeider", bag: 0x3a3228, start: [-26.5, 2.95],
    pts: [[-19, 2.95], [-16.05, 2.95, { leg: 0 }], [-16.05, -2.95], [-6.55, -2.95, { check: 1 }], [-6.55, 2.95], [-2.2, 2.95, { leg: 1, stop: 3 }],
      [2.95, 2.95], [2.95, -6.55, { check: 1 }], [8.6, -6.55, { leg: 2, stop: 6, inside: 1 }], [13.2, -6.55, { leg: 3, check: 1 }], [16.05, -6.55]],
    escort: [["fig_burgeres", 3.0, 0.5], ["fig_burger", 4.6, -0.4]],
  },
};
export function hasOp(kind, find) { return kind === "shadow" && !!ROUTES[find]; }

// ---------- HUD (één smalle balk bovenin) ----------
function hudEl() {
  let el = document.getElementById("ops");
  if (!el) {
    el = document.createElement("div"); el.id = "ops";
    el.innerHTML = `<div class="opbar"><div class="opk"></div><button class="opgive" type="button">Give up</button></div>
      <div class="opmeters"><div class="opm sight"><span>Sight</span><i><b></b></i></div><div class="opm sus"><span>Suspicion</span><i><b></b></i></div></div>
      <div class="opsub"></div><div class="opcue"></div><button class="ophat" type="button">Change hat</button>`;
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
    run(kind, def, done) { if (cur) cur.stop(); if (kind === "shadow") cur = shadow(def, how => { cur = null; done(how); }); return api; },
    // testhaak: "auto" = automatische piloot die echt volgt; "win"|"seen"|"lost" = meteen afsluiten
    cheat(how = "auto", k = 1) { if (!cur) return false; if (how === "auto") { cur.auto = true; cur.k = k; } else cur.finish(how); return true; },
    state: () => cur && cur.peek(),
  };

  // ===================== SCHADUWEN =====================
  function shadow(def, done) {
    const R = ROUTES[def.route], el = hudEl(), sub = el.querySelector(".opsub"), cue = el.querySelector(".opcue");
    el.querySelector(".opk").textContent = def.kicker || def.title || "";
    // pad met cumulatieve lengtes
    const P = R.pts.map(p => ({ x: p[0], z: p[1], o: p[2] || {} })); let acc = 0;
    P.forEach((p, i) => { if (i) acc += Math.hypot(p.x - P[i - 1].x, p.z - P[i - 1].z); p.s = acc; });
    const LEN = acc;
    const at = s => { if (s < 0) { const a = P[0], b = P[1], L = b.s; return { x: a.x + (b.x - a.x) * s / L, z: a.z + (b.z - a.z) * s / L, dx: b.x - a.x, dz: b.z - a.z }; } s = Math.min(LEN, s); let i = 1; while (i < P.length - 1 && P[i].s < s) i++; const a = P[i - 1], b = P[i], k = (s - a.s) / Math.max(1e-6, b.s - a.s); return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, dx: b.x - a.x, dz: b.z - a.z }; };
    // figuren: doelwit (met tas), eventueel stoet erachter
    const mk = (fig, hang) => { const p = ctx.person(0x3a3e44, 0, fig); if (hang) { const m = wear(p, "HandR", "bag", hang); if (m) m.userData.noCol = true; } D.add(p); return p; };
    const tgt = mk(R.fig, R.bag), esc = (R.escort || []).map(([f, gap, off]) => ({ p: mk(f), gap, off, s: 0 }));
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
    hatBtn.onclick = e => { e.stopPropagation(); if (st.hatUsed) return; sfx.click(); st.hatUsed = true; st.hatT = 20; st.sus = Math.max(0, st.sus - 0.4); if (hat) hat.visible = false; if (cap) cap.visible = true; hatBtn.disabled = true; hatBtn.textContent = "Cap on"; hint("A different hat. A different man, almost."); };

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
        st.s = Math.min(LEN, st.s + SPD * dt); const q = at(st.s); tgt.position.set(q.x, 0, q.z); facing = Math.atan2(q.dx, q.dz); anim(tgt, "walk", SPD / 0.85);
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
  return api;
}
