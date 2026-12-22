// ===================== W1b: MEEWERKEN OP STRAAT (3D) =====================
// Eén klusje, drie vormen: vegen (Subbotnik, puin), sjouwen (kolen, verhuizing) en duwen (de kapotte auto).
// Geen klok en geen straf: je bent buiten, je doet iets met je handen, en ondertussen praten er mensen.
// def: { mode: "sweep"|"carry"|"push", kicker, intro, verb, verb2, items: [[x,z]..], from, to: [x,z], n, hold, start, says: [..], end }
import { hudEl } from "./ops.js";
import { wear } from "./wardrobe.js";
import { sfx } from "./audio.js";

export function chore(ctx, def, done) {
  const { THREE, D, PL, player } = ctx, el = hudEl(), q = s => el.querySelector(s), sub = q(".opsub"), cue = q(".opcue"), doB = q(".opdo"), give = q(".opgive"), meter = q(".sus b"), mlab = q(".sus span");
  el.dataset.mode = "chore"; q(".opk").textContent = def.kicker || "";
  let a = 0, b = 0; const say = (t, k = 7) => { sub.textContent = t; sub.classList.add("on"); a = k; }, hint = (t, k = 2.4) => { cue.textContent = t; cue.classList.add("on"); b = k; };
  const N = def.mode === "sweep" ? def.items.length : def.n || 4, st = { over: false, n: 0, busy: 0, has: false, cur: -1, m: 0, snd: 0, t: 0 };
  const self = { auto: false, k: 1, finish, stop: () => finish("skip"), peek: () => ({ n: st.n, N, has: st.has, m: +st.m.toFixed(2), x: +PL.x.toFixed(1), z: +PL.z.toFixed(1) }) };
  const own = [], add = o => { o.traverse(m => { m.userData.noCol = true; }); D.add(o); own.push(o); return o; };
  const ring = (x, z, r = 0.55) => { const m = new THREE.Mesh(new THREE.RingGeometry(r * 0.78, r, 28), new THREE.MeshBasicMaterial({ color: 0xffd54f, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.05, z); return add(m); };
  // iets in de rechterhand (wear verwacht de figuur in de oorsprong)
  const inHand = (kind, col) => { const pp = player.position.clone(), pr = player.rotation.y; player.position.set(0, 0, 0); player.rotation.y = 0; player.updateMatrixWorld(true); const m = wear(player, "HandR", kind, col); player.position.copy(pp); player.rotation.y = pr; return m; };
  const drop = o => { if (o && o.parent) o.parent.remove(o); };
  const piles = [], LM = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  let held = null, rg = null, R1 = null, R2 = null;
  if (def.mode === "sweep") {
    const cols = def.rubble ? [0x8a5a48, 0x9a948a, 0x6a5a4a] : [0x6a5226, 0x8a6a30, 0x5a4a22, 0xb8b0a0];
    def.items.forEach(([x, z], i) => { const g = new THREE.Group(); for (let k = 0; k < 9; k++) { const s = new THREE.Mesh(def.rubble ? new THREE.BoxGeometry(0.14, 0.07, 0.08) : new THREE.PlaneGeometry(0.13, 0.1), LM(cols[(k + i) % cols.length])); if (!def.rubble) s.material.side = THREE.DoubleSide; const an = k * 2.4, r = 0.06 + (k % 4) * 0.08; s.position.set(Math.cos(an) * r, def.rubble ? 0.05 + (k % 3) * 0.05 : 0.04 + (k % 3) * 0.02, Math.sin(an) * r); s.rotation.set(def.rubble ? 0 : -1.4 + (k % 3) * 0.3, an, 0); g.add(s); } g.position.set(x, 0, z); add(g); piles.push({ g, x, z, left: 1 }); });
    held = inHand("broom", 0x8a6a3a); rg = ring(0, 0);
  } else if (def.mode === "carry") { R1 = ring(...def.from); R2 = ring(...def.to);
    // V4: wat er ligt (missies): kisten die een voor een verhuizen, of een kolenhoop die kleiner wordt
    if (def.pile === "crate") for (let i = 0; i < N; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.3), LM(def.holdCol || 0x8a6a3a)); m.castShadow = true; m.position.set(def.from[0] + (i % 2 ? 0.2 : -0.2), 0.13 + (i > 1 ? 0.27 : 0), def.from[1] - 0.75); m.rotation.y = i * 0.12 - 0.15; piles.push(add(m)); }
    if (def.pile === "coal") { const g = new THREE.Group(); for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 0.55 * Math.sqrt((i % 20) / 20), m = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.08, 0.09), LM(i % 3 ? 0x1c1b1a : 0x2c2a27)); m.position.set(Math.cos(a) * r, Math.max(0.04, 0.42 * (1 - r / 0.6)) * (i > 19 ? 1 : 0.5), Math.sin(a) * r * 0.75); m.rotation.y = a; g.add(m); } g.position.set(def.from[0], 0, def.from[1] - 0.7); piles.push(add(g)); } }
  else rg = ring(0, 0, 0.5);
  { const [sx, sz, look] = def.start, [tx, tz] = look || def.from || def.items?.[0] || [def.car.position.x, def.car.position.z], an = Math.atan2(tx - sx, tz - sz); PL.x = sx; PL.z = sz; PL.rot = an; PL.yaw = an + Math.PI; PL.pitch = 0.3; PL.speed = 0; PL.pose = null; }
  document.body.classList.add("ops"); el.classList.add("on"); mlab.textContent = def.mlab || "Done"; say(def.intro, 8);
  const speak = () => { const L = def.says || []; const i = st.said || 0; if (i < L.length) { st.said = i + 1; say(L[i], 6); } };
  const step = () => { st.n++; if (st.n >= N) { hint(def.end || "That is the lot."); st.busy = 0; PL.pose = null; st.closing = 1.6; } else if (st.n % 2 === 1 || N <= 4) speak(); };
  const near = (p, r = 1.15) => Math.hypot(PL.x - p[0], PL.z - p[1]) < r;
  const press = () => {
    if (st.over || st.closing || st.busy > 0) return;
    if (def.mode === "sweep") { const i = piles.findIndex(p => p.left > 0 && near([p.x, p.z])); if (i < 0) return hint("Closer to the heap."); st.cur = i; st.busy = 1.5; PL.pose = "sweep"; PL.rot = Math.atan2(piles[i].x - PL.x, piles[i].z - PL.z); }
    else if (def.mode === "carry") {
      if (!st.has && near(def.from)) { st.busy = 0.6; st.act = "take"; } else if (st.has && near(def.to)) { st.busy = 0.6; st.act = "put"; } else hint(st.has ? def.toL || "Over there." : def.fromL || "From the heap.");
    }
  };
  doB.onclick = e => { e.stopPropagation(); press(); };
  give.onclick = e => { e.stopPropagation(); sfx.click(); finish("skip"); };
  function tick(dt) {
    if (st.over || !ctx.live()) return;
    dt *= self.k; st.t += dt; a -= dt; if (a <= 0) sub.classList.remove("on"); b -= dt; if (b <= 0) cue.classList.remove("on");
    if (st.closing) { st.closing -= dt; doB.style.display = "none"; if (st.closing <= 0) finish("win"); return; }
    if (self.auto) auto(dt);
    if (st.busy > 0) {
      st.busy -= dt; PL.speed = 0; if (st.hold) { PL.x = st.hold[0]; PL.z = st.hold[1]; } else st.hold = [PL.x, PL.z];
      if (def.mode === "sweep") { const p = piles[st.cur]; p.left = Math.max(0, st.busy / 1.5); p.g.scale.set(0.4 + p.left * 0.6, Math.max(0.05, p.left), 0.4 + p.left * 0.6); st.snd -= dt; if (st.snd <= 0) { st.snd = 0.6; sfx.paper && sfx.paper(); } }
      if (st.busy <= 0) { st.hold = null; PL.pose = null;
        if (def.mode === "sweep") { piles[st.cur].left = 0; piles[st.cur].g.visible = false; step(); }
        else if (st.act === "take") { st.has = true; held = inHand(def.hold || "bucket", def.holdCol || 0x4a4c4e); (def.hold || "bucket") === "bucket" ? sfx.coal() : sfx.click(); if (def.onTake) def.onTake(st.n, N); if (def.pile === "crate") piles[N - 1 - st.n].visible = false; if (def.pile === "coal") piles[0].scale.set(1 - st.n * 0.15, 1 - (st.n + 1) / N * 0.85, 1 - st.n * 0.15); }
        else { if (def.pile === "crate") { const m = piles[N - 1 - st.n]; m.position.set(def.to[0] + (st.n % 2 ? 0.2 : -0.2), 0.13 + (st.n > 1 ? 0.27 : 0), def.to[1] - 0.5); m.visible = true; } st.has = false; drop(held); held = null; (def.hold || "bucket") === "bucket" ? sfx.coal() : sfx.drawer(); step(); } }
    }
    if (def.mode === "push") {
      // achter de auto staan en blijven lopen: hij rolt mee zolang je duwt
      const c = def.car, dz = def.dir, bz = c.position.z - dz * 1.3; rg.position.set(c.position.x, 0.05, bz); rg.visible = st.m < 0.02;
      const ok = Math.abs(PL.x - c.position.x) < 0.55 && Math.abs(PL.z - bz) < 0.5, fw = Math.cos(PL.rot) * dz > 0.6;
      if (ok && fw && PL.speed > 0.3) { const v = 0.55 * dt; c.position.z += dz * v; PL.z = c.position.z - dz * 1.3; PL.x += (c.position.x - PL.x) * Math.min(1, dt * 3); st.m += v; st.still = 0; } else if (st.m > 0 && (st.still = (st.still || 0) + dt) > 2.5) { st.still = -4; hint("It is still a car. Keep pushing."); }
      else if (!ok && Math.sign(PL.z - c.position.z) !== -dz && Math.abs(PL.x - c.position.x) < 0.6 && Math.abs(PL.z - c.position.z) < 1) PL.x = c.position.x + 0.7;   // niet door de auto heen
      const k = Math.floor(st.m / def.len * 3); if (k > (st.k3 || 0)) { st.k3 = k; speak(); }
      meter.style.width = Math.min(100, st.m / def.len * 100).toFixed(0) + "%"; doB.style.display = "none";
      if (st.m >= def.len && !st.closing) { hint(def.end || "It coughs. It runs."); st.closing = 1.8; }
      return;
    }
    meter.style.width = (st.n / N * 100).toFixed(0) + "%";
    let on = false, lab = "";
    if (def.mode === "sweep") { let bi = -1, bd = 1e9; piles.forEach((p, i) => { if (p.left <= 0) return; const d = Math.hypot(PL.x - p.x, PL.z - p.z); if (d < bd) { bd = d; bi = i; } }); rg.visible = bi >= 0; if (bi >= 0) rg.position.set(piles[bi].x, 0.05, piles[bi].z); on = bd < 1.15; lab = def.verb || "Sweep"; }
    else { R1.visible = !st.has; R2.visible = st.has; on = st.has ? near(def.to) : near(def.from); lab = st.has ? def.verb2 || "Put it down" : def.verb || "Pick it up"; }
    doB.style.display = on && st.busy <= 0 ? "block" : "none"; doB.textContent = lab;
  }
  // testhaak: loopt er echt heen
  function auto(dt) {
    if (st.busy > 0) return; const go = ([x, z], r) => { const dx = x - PL.x, dz = z - PL.z, d = Math.hypot(dx, dz); if (d < r) return true; const k = Math.min(d, 1.8 * dt) / d; [PL.x, PL.z] = ctx.pushOut(PL.x + dx * k, PL.z + dz * k); PL.rot = Math.atan2(dx, dz); return false; };
    if (def.mode === "sweep") { const p = piles.find(p2 => p2.left > 0); if (p && go([p.x, p.z], 0.8)) press(); }
    else if (def.mode === "carry") { if (go(st.has ? def.to : def.from, 0.9)) press(); }
    else { const c = def.car; if (st.m > 0 || go([c.position.x, c.position.z - def.dir * 1.3], 0.15)) { PL.rot = def.dir > 0 ? 0 : Math.PI; PL.x = c.position.x; PL.z = c.position.z - def.dir * 1.3; PL.speed = 1; } }
  }
  function finish(how) {
    if (st.over) return; st.over = true; ctx.offTick(tick); own.forEach(drop); drop(held); PL.pose = null; PL.speed = 0;
    el.classList.remove("on"); sub.classList.remove("on"); cue.classList.remove("on"); document.body.classList.remove("ops"); doB.style.display = "none"; mlab.textContent = "Suspicion"; delete el.dataset.mode;
    setTimeout(() => done(how), 200);
  }
  ctx.onTick(tick); return self;
}
