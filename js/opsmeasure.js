// ===================== F5.5: OPMETEN EN FOTOGRAFEREN (in de wijk) =====================
// Meetlint (measure): je houdt het lint vast bij het eerste punt, loopt naar het tweede en leest af, op de centimeter.
// Camera (photo): zoeker over het beeld; het onderwerp moet in het kader, en jij moet even stilstaan tot het scherp is.
// Gebruikt door *25 metres* (grensstrook, def.strip). Extra's: def.ball (de bal), def.guard (Unteroffizier van de Grenztruppen, laag-poly).
// def.scale: de wijk is ±1:4 ingedikt (straten, blokken); het lint toont echte meters = wereldafstand × scale.
import { hudEl } from "./ops.js";
import { sfx } from "./audio.js";
import { tableau } from "./regie.js";
import { faceFor } from "./faces.js";

function parts(el) { return { sub: el.querySelector(".opsub"), cue: el.querySelector(".opcue"), doB: el.querySelector(".opdo"), give: el.querySelector(".opgive"), meter: el.querySelector(".sus b"), mlab: el.querySelector(".sus span"), box: el.querySelector(".opspots") }; }
function voice(B) { let a = 0, b = 0; return { say(t, k = 6) { B.sub.textContent = t; B.sub.classList.add("on"); a = k; }, hint(t, k = 2.4) { B.cue.textContent = t; B.cue.classList.add("on"); b = k; }, tick(dt) { a -= dt; if (a <= 0) B.sub.classList.remove("on"); b -= dt; if (b <= 0) B.cue.classList.remove("on"); } }; }
function ring(THREE, x, z, r = 0.45, col = 0xffd54f) { const m = new THREE.Mesh(new THREE.RingGeometry(r * 0.78, r, 28), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.05, z); m.userData.noCol = true; return m; }
function off(el, B) { el.classList.remove("on"); B.sub.classList.remove("on"); B.cue.classList.remove("on"); document.body.classList.remove("ops"); B.doB.style.display = "none"; B.mlab.textContent = "Suspicion"; delete el.dataset.mode; }
const cm = d => d.toFixed(2).replace(".", ",") + " m";   // Duitse notatie in het rapport
export { cm };
// de bal: leer, bruin, met naden
function ballMesh(THREE) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 1), new THREE.MeshLambertMaterial({ color: 0x7a4a22, flatShading: true })); m.castShadow = true; m.userData.noCol = true; return m; }
// Unteroffizier van de Grenztruppen: steingrau uniform, schirmmütze, stiefels (eigen laag-poly figuur, geen .glb)
function guardMesh(THREE) {
  const g = new THREE.Group(), L = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  const uni = L(0x6d6f68), dark = L(0x2a2a28), skin = L(0xd9b294);
  const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; g.add(b); return b; };
  box(0.13, 0.5, 0.16, uni, -0.1, 0.55, 0); box(0.13, 0.5, 0.16, uni, 0.1, 0.55, 0);           // benen
  box(0.14, 0.22, 0.2, dark, -0.1, 0.11, 0.02); box(0.14, 0.22, 0.2, dark, 0.1, 0.11, 0.02);    // stiefels
  box(0.44, 0.56, 0.26, uni, 0, 1.08, 0); box(0.46, 0.06, 0.28, dark, 0, 0.84, 0);              // jas, koppel
  box(0.11, 0.42, 0.12, uni, -0.27, 1.12, 0.12).rotation.x = -0.9; box(0.11, 0.42, 0.12, uni, 0.27, 1.12, 0.12).rotation.x = -0.9;   // armen naar voren
  const h = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.22), skin); h.position.y = 1.5; g.add(h);
  box(0.28, 0.05, 0.3, dark, 0, 1.63, 0.03); box(0.24, 0.09, 0.24, uni, 0, 1.68, 0);           // schirmmütze
  const b = ballMesh(THREE); b.position.set(0, 1.12, 0.42); g.add(b);
  g.traverse(o => { o.userData.noCol = true; });
  return g;
}

// def: { kicker, intro, a: [x, z], b: [x, z], aLabel, bLabel, target (m), tol (m, standaard 0,02) }
// done({ d, ok }) of done(null) bij opgeven
export function measure(ctx, def, done) {
  const { THREE, D, PL } = ctx, el = hudEl(), B = parts(el), V = voice(B);
  const a = def.a || [-26.5, 2.95], b = def.b || [-14.6, 2.95], K = def.scale || 1, target = def.target || Math.hypot(b[0] - a[0], b[1] - a[1]) * K, tol = def.tol || 0.02;
  if (def.strip && ctx.strip) ctx.strip(true);
  const ball = def.ball ? ballMesh(THREE) : null; if (ball) { ball.position.set(b[0], 0.11, b[1]); D.add(ball); }
  const st = { over: false, phase: "a", A: null, d: 0, ap: 0, wait: 0 };
  const self = { auto: false, k: 1, finish, stop: () => finish(null), peek: () => ({ phase: st.phase, d: +st.d.toFixed(3), target }) };
  { const sx = def.start ? def.start[0] : a[0] + 2.5, sz = def.start ? def.start[1] : a[1] + 0.6, ang = Math.atan2(a[0] - sx, a[1] - sz); PL.pose = null; PL.y = 0; PL.x = sx; PL.z = sz; PL.rot = ang; PL.yaw = ang + Math.PI; PL.pitch = 0.35; PL.speed = 0; }
  const rA = ring(THREE, a[0], a[1]), rB = ring(THREE, b[0], b[1]); D.add(rA); D.add(rB);
  const tg = new THREE.BufferGeometry(); tg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3));
  const tape = new THREE.Line(tg, new THREE.LineBasicMaterial({ color: 0xf2d24a })); tape.frustumCulled = false; tape.visible = false; tape.userData.noCol = true; D.add(tape);
  el.dataset.mode = "measure"; el.querySelector(".opk").textContent = def.kicker || "Measuring"; B.mlab.textContent = `Tape · 0,00 m`; B.meter.style.width = "0%";
  document.body.classList.add("ops"); el.classList.add("on");
  V.say(def.intro || `The report wants ${cm(target)}, not ‘about ${Math.round(target)}’. Hold the tape at ${def.aLabel || "the first ring"}, then walk to ${def.bLabel || "the second"}.`, 8);
  const inA = () => Math.hypot(PL.x - a[0], PL.z - a[1]) < 0.45, inB = () => Math.hypot(PL.x - b[0], PL.z - b[1]) < 0.45;
  function act() {
    if (st.over) return;
    if (st.phase === "a") { if (!inA()) return V.hint("Stand in the ring."); sfx.click(); st.A = [PL.x, PL.z]; st.phase = "b"; tape.visible = true; V.hint("Tape held. Walk.", 2); return; }
    if (st.phase === "b") { if (!inB()) return V.hint(st.d > target ? "Too far. Come back to the ring." : "Not there yet."); sfx.paper && sfx.paper(); st.phase = "done"; const ok = def.free || Math.abs(st.d - target) <= tol;
      if (def.free) { V.say(def.read ? def.read(cm(st.d)) : `${cm(st.d)}.`, 5); setTimeout(() => finish({ d: +st.d.toFixed(2), ok }), 1800); return; }
      V.say(ok ? `${cm(st.d)}. The report is satisfied. So, for once, is the Major.` : `${cm(st.d)}. The report wants ${cm(target)}. ‘Approximately’ is not a unit of measurement, comrade.`, 5); setTimeout(() => finish({ d: +st.d.toFixed(2), ok }), 1800); }
  }
  B.doB.onclick = e => { e.stopPropagation(); act(); };
  B.give.onclick = e => { e.stopPropagation(); sfx.click(); finish(null); };
  function tick(dt) {
    if (st.over || !ctx.live()) return; dt *= self.k; V.tick(dt);
    if (self.auto) { const [tx, tz] = st.phase === "a" ? a : b, dx = tx - PL.x, dz = tz - PL.z, d = Math.hypot(dx, dz);
      if (d > 0.02) { const k = Math.min(d, 1.6 * dt) / d; PL.x += dx * k; PL.z += dz * k; PL.rot = Math.atan2(dx, dz); } else { st.wait -= dt; if (st.wait <= 0) { st.wait = 0.5; act(); } } }
    if (st.A) { st.d = Math.hypot(PL.x - st.A[0], PL.z - st.A[1]) * K; const p = tg.attributes.position.array; p[0] = st.A[0]; p[1] = 0.08; p[2] = st.A[1]; p[3] = PL.x; p[4] = 0.08; p[5] = PL.z; tg.attributes.position.needsUpdate = true; }
    B.mlab.textContent = `Tape · ${cm(st.d)}`; B.meter.style.width = Math.min(100, st.d / target * 100).toFixed(0) + "%"; el.querySelector(".sus").classList.toggle("high", st.d > target + tol);
    const can = st.phase === "a" ? inA() : st.phase === "b" ? inB() : false;
    B.doB.style.display = st.phase === "done" ? "none" : "block"; B.doB.textContent = st.phase === "a" ? "Hold the tape here" : "Read the tape"; B.doB.classList.toggle("dim", !can);
    rA.material.opacity = st.phase === "a" ? 0.6 + Math.sin(performance.now() / 200) * 0.3 : 0.35; rB.material.opacity = st.phase === "b" ? 0.6 + Math.sin(performance.now() / 200) * 0.3 : 0.35;
  }
  function finish(res) { if (st.over) return; st.over = true; ctx.offTick(tick); [rA, rB, tape, ball].forEach(o => o && o.parent && o.parent.remove(o)); if (def.strip && ctx.strip) ctx.strip(false); B.doB.classList.remove("dim"); off(el, B); setTimeout(() => done(res), 250); }
  ctx.onTick(tick);
  return self;
}

// def: { kicker, intro, at: [x, z] onderwerp, h (hoogte middelpunt), label, fig (optioneel: iemand die daar staat), min, max (afstand) }
// V1: def.subjects [{ k, at: [x, z], h, label }] = één beeld, jij kiest het onderwerp (de zoeker noemt wat er in het midden staat);
//   def.stage = decor uit regiescenes.js, def.who = extra figuren. Uitkomst krijgt dan ook `pick` (k van het onderwerp).
// done({ framed, sharp, d, caption, pick }) of done(null)
export function photo(ctx, def, done) {
  const { THREE, D, PL } = ctx, el = hudEl(), B = parts(el), V = voice(B);
  const SU = def.subjects || null; let cur = SU ? SU[0] : null, at = cur ? cur.at : def.at || [-19, 0], H = cur ? cur.h : def.h || 1.2; const min = def.min || 4, max = def.max || 22;
  const st = { over: false, still: 0, focus: 0, lastYaw: PL.yaw, lastPitch: PL.pitch, shot: false };
  const self = { auto: false, k: 1, finish, stop: () => finish(null), peek: () => ({ focus: +st.focus.toFixed(2), d: +Math.hypot(PL.x - at[0], PL.z - at[1]).toFixed(1), framed: framed() }) };
  if (def.strip && ctx.strip) ctx.strip(true);
  const TB = def.stage ? tableau(ctx.regieCtx(), def.stage, Object.fromEntries(Object.entries(def.who || {}).map(([k, w]) => [k, { ...w, c: { ...w.c, face: w.face && faceFor(w.face, def.ch || 1) } }])), def.ch || 1) : null; let clock = 0;
  let fig = null; if (def.guard) { fig = guardMesh(THREE); fig.position.set(at[0], 0, at[1]); fig.rotation.y = def.ry || 0; D.add(fig); }
  else if (def.ball) { fig = ballMesh(THREE); fig.position.set(at[0], 0.11, at[1]); D.add(fig); }
  else if (def.fig) { fig = ctx.person(0x3a3e44, 0, def.fig); fig.position.set(at[0], 0, at[1]); fig.rotation.y = def.ry || 0; if (fig.userData.A) fig.userData.A.play("idle", 0); D.add(fig); }
  const mark = SU ? null : ring(THREE, at[0], at[1], 0.6); if (mark) D.add(mark);
  ctx.player.visible = false;   // door de zoeker kijk je zelf, niet over je eigen schouder
  { const sx = def.start ? def.start[0] : at[0] + 12, sz = def.start ? def.start[1] : at[1] + 2.95, L0 = def.look || at, ang = Math.atan2(L0[0] - sx, L0[1] - sz); PL.pose = null; PL.y = 0; PL.x = sx; PL.z = sz; PL.rot = ang; PL.yaw = ang + Math.PI + (def.look ? 0 : 0.5); PL.pitch = def.eye ? -0.1 : 0.15; PL.speed = 0; }
  if (def.eye) { PL.eye = true; document.body.classList.add("zoeker"); }
  const fd = document.createElement("div"); fd.className = "opfinder"; fd.innerHTML = `<i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i><b class="focus"></b><span class="fl"></span>`; el.appendChild(fd);
  const flash = document.createElement("div"); flash.className = "opflash"; el.appendChild(flash);
  el.dataset.mode = "photo"; el.querySelector(".opk").textContent = def.kicker || "Lichtbild"; B.mlab.textContent = "Focus"; B.meter.style.width = "0%";
  document.body.classList.add("ops"); el.classList.add("on");
  V.say(def.intro || `${def.label || "The subject"} in the frame. Stand still until it is sharp, then press the shutter.`, 7);
  const v = new THREE.Vector3();
  // welk onderwerp staat het dichtst bij het midden van de zoeker?
  function aim() { if (!SU) return; let b = 9, w = cur; SU.forEach(q => { v.set(q.at[0], q.h, q.at[1]).project(ctx.cam); const m = v.z < 1 ? Math.hypot(v.x, v.y) : 9; if (m < b) { b = m; w = q; } }); if (w !== cur) { cur = w; at = w.at; H = w.h; st.focus = 0; } }
  function framed() { v.set(at[0], H, at[1]).project(ctx.cam); return v.z < 1 && Math.abs(v.x) < 0.42 && Math.abs(v.y) < 0.5; }
  function shoot() {
    if (st.over || st.shot) return; st.shot = true; sfx.click(); flash.classList.remove("go"); void flash.offsetWidth; flash.classList.add("go");
    const d = Math.hypot(PL.x - at[0], PL.z - at[1]), f = framed() && d >= min && d <= max, sharp = st.focus >= 1;
    const caption = `Lichtbild: ${cur ? cur.label : def.label || "subject"}, taken from ${Math.round(d)} m.`;
    V.say(f && sharp ? (cur && cur.say) || `${caption} Sharp, square, filed.` : !f ? "A fine photograph of a lamp post. The subject is somewhere to the left." : "A grey shape that might be anything. Abteilung VIII will be delighted.", 4);
    setTimeout(() => finish({ framed: f, sharp, d: +d.toFixed(1), caption, pick: f && sharp && cur ? cur.k : null }), SU ? 3200 : 1500);
  }
  B.doB.onclick = e => { e.stopPropagation(); shoot(); };
  B.give.onclick = e => { e.stopPropagation(); sfx.click(); finish(null); };
  function tick(dt) {
    if (st.over || !ctx.live()) return; dt *= self.k; V.tick(dt);
    if (fig && fig.userData.A) fig.userData.A.update(dt); if (TB) TB.tick(Math.min(dt, 0.1), clock += dt); if (!st.shot && !self.auto) aim();
    if (self.auto) { const d = Math.hypot(PL.x - at[0], PL.z - at[1]), want = (min + max) / 2.4, dx = at[0] - PL.x, dz = at[1] - PL.z, ang = Math.atan2(dx, dz);
      if (d > want) { const k = Math.min(d - want, 1.5 * dt) / d; PL.x += dx * k; PL.z += dz * k; PL.rot = ang; PL.speed = 1.2; } else PL.speed = 0;
      let y = ang + Math.PI - PL.yaw; y = Math.atan2(Math.sin(y), Math.cos(y)); PL.yaw += y * Math.min(1, dt * 3); const wp = Math.max(0.05, Math.atan2(1.55 - H, Math.max(1, d)) * 0.95); PL.pitch += (wp - PL.pitch) * Math.min(1, dt * 3);
      if (st.focus >= 1 && framed()) shoot(); }
    // stilstaan en stilhouden = scherpstellen
    const turn = Math.abs(PL.yaw - st.lastYaw) + Math.abs(PL.pitch - st.lastPitch); st.lastYaw = PL.yaw; st.lastPitch = PL.pitch;
    const steady = PL.speed < 0.2 && turn < 0.004 * Math.max(1, dt * 60), d = Math.hypot(PL.x - at[0], PL.z - at[1]), f = framed();
    st.focus = steady && f && d >= min && d <= max ? Math.min(1, st.focus + dt / 1.2) : Math.max(0, st.focus - dt * 2);
    B.meter.style.width = (st.focus * 100).toFixed(0) + "%"; fd.classList.toggle("in", f); fd.classList.toggle("sharp", st.focus >= 1);
    fd.querySelector(".fl").textContent = !f ? "" : cur ? `${cur.label}${st.focus >= 1 ? " · scharf" : ""}` : d < min ? "Too close" : d > max ? "Too far" : st.focus >= 1 ? "Scharf" : `${Math.round(d)} m`;
    B.doB.style.display = st.shot ? "none" : "block"; B.doB.textContent = "Shutter";
  }
  function finish(res) { if (st.over) return; st.over = true; ctx.offTick(tick); PL.eye = false; document.body.classList.remove("zoeker"); if (def.eye) PL.pitch = 0.2; if (TB) TB.end(); [fig, mark].forEach(o => o && o.parent && o.parent.remove(o)); ctx.player.visible = true; if (def.strip && ctx.strip) ctx.strip(false); fd.remove(); flash.remove(); off(el, B); setTimeout(() => done(res), 250); }
  ctx.onTick(tick);
  return self;
}
