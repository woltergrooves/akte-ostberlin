// ===================== F5.3 + F5.4: MISSIE-ACTIES BINNEN (eerste persoon) =====================
// Afluisteren (listen): tekstballonnen boven de juiste hoofden; dichterbij = verstaanbaar, te lang staren = de spreker zwijgt.
// Zoeken (search): elke plek uit SEARCH[find] is een voorwerp dat beweegt; bij een geheime huiszoeking eerst een foto
// van de kamer en daarna alles terugleggen. Uitkomst blijft die van het oude kaartje.
// De kamer is een binnenruimte uit interiors.js (bestaand: kneipe, kaufhalle, stairs; nieuw: "op" met een indeling hieronder).
import { hudEl } from "./ops.js";
import { sfx } from "./audio.js";
import { EARS_E, ROOMS_E } from "./echt.js";   // W3
import { EARS4, ROOMS4 } from "./acties.js";   // V4

// ---------- indelingen ----------
// props: { k (= spot uit SEARCH, of decor), type (PROP in interiors.js), at: [x, z], y, ry, s, col }
const W = Math.PI / 2;
export const ROOMS = {
  cellar: { room: "cellar", restore: 1, props: [
    { k: "fuse", type: "fuse", at: [-1.2, -1.95] }, { k: "coal", type: "heap", at: [1.2, -1.1] }, { k: "wall", type: "wall", at: [0.2, -1.97] },
    { k: "bike", type: "bike", at: [-1.7, 0.5], ry: W }, { k: "shelf", type: "shelf", at: [1.95, 0.6], ry: -W }] },
  folder: { room: "office", restore: 1, props: [
    { k: "_desk", type: "desk", at: [-0.5, -1.35] }, { k: "_cab", type: "small", at: [1.5, -1.6], s: [0.5, 1.0, 0.6], col: 0x6a6e66 }, { k: "_side", type: "small", at: [-1.9, 0.3], ry: W, s: [1.2, 0.8, 0.45], col: 0x4a3622 },
    { k: "report", type: "small", at: [-0.95, -1.3], y: 0.79, col: 0xe8e0c8 }, { k: "pm", type: "small", at: [-0.45, -1.45], y: 0.79, col: 0x8a8a82 }, { k: "skat", type: "small", at: [0.05, -1.25], y: 0.79, s: [0.15, 0.03, 0.2], col: 0xf0ece0 },
    { k: "list", type: "small", at: [1.5, -1.6], y: 1.0, col: 0xd8d0b8 }, { k: "key", type: "small", at: [-1.9, 0.75], y: 0.8, s: [0.05, 0.02, 0.1], col: 0xb8a878 }, { k: "bottle", type: "bottle", at: [-1.9, -0.1], y: 0.8 }] },
  store: { room: "store", restore: 1, props: [
    { k: "crates", type: "crates", at: [-1.3, -1.4] }, { k: "ledger", type: "letters", at: [1.4, -1.2] }, { k: "calendar", type: "calendar", at: [0.2, -2.05] }, { k: "mop", type: "bucket", at: [1.9, 0.8] }] },
  brandt: { room: "flat", restore: 1, props: [
    { k: "door", type: "door", at: [-1.4, -2.04] }, { k: "post", type: "mat", at: [-1.4, -1.35] }, { k: "kitchen", type: "kitchen", at: [1.4, -1.85] }, { k: "bath", type: "bath", at: [1.75, 0.7], ry: -W }] },
  archive: { room: "archive", restore: 1, props: [
    { k: "report", type: "small", at: [-0.25, -0.6], y: 0.79, col: 0xe8e0c8 }, { k: "list", type: "small", at: [0.25, -0.8], y: 0.79, col: 0xd8d0b8 }, { k: "photos", type: "small", at: [0.7, -0.45], y: 0.79, s: [0.3, 0.01, 0.2], col: 0xe8e8e0 },
    { k: "card", type: "small", at: [1.1, -0.75], y: 0.79, s: [0.1, 0.01, 0.15], col: 0xc8b890 }, { k: "string", type: "grey", at: [1.4, 0.8] }],
    figs: [{ fig: "fig_burgeres", at: [1.7, -1.6], ry: -0.6 }] },
  flat: { room: "flat", restore: 1, props: [
    { k: "socket", type: "socket", at: [-1.5, -2.05] }, { k: "phone", type: "phone", at: [1.7, -0.9] }, { k: "box", type: "jbox", at: [0.5, -2.05] },
    { k: "wardrobe", type: "wardrobe", at: [1.95, 1.0], ry: -W }, { k: "books", type: "books", at: [-2.1, -0.2], ry: W }] },
  kdesk: { room: "office", restore: 0, props: [
    { k: "drawer", type: "desk", at: [-0.3, -1.35] }, { k: "box", type: "grey", at: [0.75, -1.1] }, { k: "calendar", type: "calendar", at: [-1.5, -1.97] }, { k: "phone", type: "phone", at: [1.6, -1.5] }] },
  paint: { room: "cellar", restore: 0, props: [
    { k: "pohl", type: "tins", at: [-1.6, -1.6] }, { k: "flat4", type: "slats", at: [1.1, -1.95] }, { k: "coal", type: "heap", at: [1.5, 0.7] }, { k: "own", type: "pram", at: [-1.5, 0.8] }] },
  crowd: { room: "church", restore: 0, props: [
    { k: "w", type: "person", fig: "fig_vrouw", candle: true, at: [-1.85, -0.6], ry: 1.3 }, { k: "a", type: "person", fig: "fig_stasi", at: [1.4, 1.2], ry: -2.4 },
    { k: "y", type: "person", fig: "fig_punk", candle: true, at: [-0.6, -0.2], ry: 0.4 }, { k: "g", type: "person", fig: "fig_burgeres", candle: true, at: [0.3, -1.55], ry: 0.1 },
    { k: "j", type: "person", fig: "fig_burger", kid: true, candle: true, at: [1.75, -1.2], ry: -1.2 },
    { k: "_1", type: "person", fig: "fig_burger", at: [-1.2, 0.9], ry: 2.6 }, { k: "_2", type: "person", fig: "fig_arbeider", candle: true, at: [0.9, 0.1], ry: -0.8 }, { k: "_3", type: "person", fig: "fig_dominee", at: [-0.2, -1.9], ry: 0 }] },
  // B4 (1992): de doos thuis, de leeszaal
  box92: { room: "flat", restore: 0, props: [
    { k: "wardrobe", type: "wardrobe", at: [1.95, 1.0], ry: -W }, { k: "books", type: "books", at: [-2.1, -0.2], ry: W },
    { k: "socket", type: "socket", at: [-1.5, -2.05] }, { k: "phone", type: "phone", at: [1.7, -0.9] }] },
  reading: { room: "reading", restore: 0, props: [
    { k: "kader", type: "small", at: [-1.2, -0.85], y: 0.79, s: [0.32, 0.04, 0.24], col: 0xd8c088 }, { k: "assel", type: "small", at: [-0.4, -0.85], y: 0.79, s: [0.32, 0.05, 0.24], col: 0xc8a868 },
    { k: "blank", type: "small", at: [0.4, -0.85], y: 0.79, s: [0.32, 0.03, 0.24], col: 0xe0d0a0 }, { k: "bars", type: "small", at: [1.2, -0.85], y: 0.79, s: [0.3, 0.01, 0.22], col: 0xf0ece0 },
    { k: "clock", type: "calendar", at: [0, -2.45] }],
    figs: [{ fig: "fig_burgeres", at: [1.9, -1.9], ry: -0.6 }, { fig: "fig_burger", at: [-1.9, 1.2], ry: 2.8 }] },
  hoa: { room: "dorm", restore: 0, props: [
    { k: "machine", type: "machine", at: [1.3, -1.6] }, { k: "crates", type: "crates", at: [1.6, 0.6], ry: -W }, { k: "calendar", type: "calendar", at: [0.1, -2.05] }, { k: "letters", type: "letters", at: [-0.6, -1.7] }],
    figs: [{ fig: "fig_vrouw", at: [-0.9, 1.2], ry: 2.6 }, { fig: "fig_burgeres", at: [0.6, -0.4], ry: -2.2 }] },
};

// afluisteren: basisruimte + sprekers. t = de mensen om wie het gaat (de hit-regels), o = de rest van de zaal (praatjes).
// figuren met fig worden toegevoegd; zonder fig staat er in die ruimte al iemand. Hoofd op 1,62 m.
export const EARS = {
  hufeisen: { base: "kneipe", start: [0.4, 2.6, 0.1], screen: [[1.2, 1.05], [2.45, 1.05]],
    sp: [{ k: "t", fig: "fig_arbeider", at: [1.5, 1.55], ry: -2.2 }, { k: "t", fig: "fig_burger", at: [2.15, 1.25], ry: -1.6 }, { k: "t", fig: "fig_punk", at: [2.0, 1.95], ry: -2.6 },
      { k: "o", at: [-1.95, -0.7] }, { k: "o", at: [-1.05, -0.45] }, { k: "o", at: [-0.75, 0.55] }, { k: "o", at: [0.12, 0.7] }] },
  banana: { base: "kaufhalle", start: [-1.2, 2.6, 0.2], queue: 4,
    sp: [{ k: "t", at: [0.42, 1.05] }, { k: "t", at: [0.3, 0.5] }, { k: "o", at: [0.3, 1.6] }, { k: "o", at: [1.65, 0.35] }, { k: "o", at: [1.4, -2.25] }] },
  jury: { base: "stairs", start: [-0.2, 2.1, 0.0],
    sp: [{ k: "t", fig: "fig_burger", at: [-1.3, -1.3], ry: 0.6 }, { k: "t", fig: "fig_burgeres", at: [-0.5, -1.65], ry: 0.1 }, { k: "t", fig: "fig_arbeider", at: [0.25, -1.35], ry: -0.5 },
      { k: "o", fig: "fig_vrouw", at: [-1.6, 0.6], ry: 2.2 }] },
  count: { base: "op", op: { room: "gym", figs: [] }, start: [0.6, 3.4, 0.0],
    sp: [{ k: "t", fig: "fig_burger", at: [-0.8, -2.95], ry: 0 }, { k: "t", fig: "fig_stasi", at: [0.2, -2.95], ry: 0 }, { k: "t", fig: "fig_burgeres", at: [-3.6, -0.6], ry: W }, { k: "t", fig: "fig_burgeres", at: [1.2, -2.95], ry: 0 },
      { k: "o", fig: "fig_dominee", at: [-3.6, 0.6], ry: W }, { k: "o", fig: "fig_arbeider", at: [3.6, 2.6], ry: -W }, { k: "o", fig: "fig_vrouw", at: [-3.6, 1.6], ry: W }] },
};
Object.assign(ROOMS, ROOMS4); Object.assign(EARS, EARS4); Object.assign(ROOMS, ROOMS_E); Object.assign(EARS, EARS_E);
export const hasRoomOp = (kind, find) => kind === "search" ? !!ROOMS[find] : kind === "listen" ? !!EARS[find || "hufeisen"] : false;

// ---------- gedeeld ----------
function bits(el) { return { sub: el.querySelector(".opsub"), cue: el.querySelector(".opcue"), doB: el.querySelector(".opdo"), give: el.querySelector(".opgive"), meter: el.querySelector(".sus b"), mlab: el.querySelector(".sus span"), note: el.querySelector(".opnote"), bubs: el.querySelector(".opbubs"), box: el.querySelector(".opspots") }; }
function talkers(el) { let subT = 0, cueT = 0; const B = bits(el);
  return { say(t, k = 7) { B.sub.textContent = t; B.sub.classList.add("on"); subT = k; }, hint(t, k = 2.6) { B.cue.textContent = t; B.cue.classList.add("on"); cueT = k; },
    tick(dt) { subT -= dt; if (subT <= 0) B.sub.classList.remove("on"); cueT -= dt; if (cueT <= 0) B.cue.classList.remove("on"); } }; }
// waar staat de camera, en kijkt hij ergens naar? (xz)
const camXZ = c => [c.position.x, c.position.z];
function facing(ctx, x, z) { const F = ctx.fp(), fx = -Math.sin(F.yaw), fz = -Math.cos(F.yaw), c = ctx.room().cam, dx = x - c.position.x, dz = z - c.position.z, d = Math.hypot(dx, dz) || 1; return Math.acos(Math.max(-1, Math.min(1, (dx * fx + dz * fz) / d))); }
// automatische piloot: loop (camera) naar een punt en draai ernaartoe
function autoStep(ctx, x, z, dt, spd = 1.4) { const c = ctx.room().cam, F = ctx.fp(), dx = x - c.position.x, dz = z - c.position.z, d = Math.hypot(dx, dz); if (d > 0.04) { const k = Math.min(d, spd * dt) / d; c.position.x += dx * k; c.position.z += dz * k; } return d <= 0.04; }
function autoLook(ctx, x, z, dt) { const c = ctx.room().cam, F = ctx.fp(); let a = Math.atan2(-(x - c.position.x), -(z - c.position.z)) - F.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); F.yaw += a * Math.min(1, dt * 6); F.pitch = -0.15; const L = c.position.clone(); L.x += -Math.sin(F.yaw); L.z += -Math.cos(F.yaw); L.y += Math.sin(F.pitch); c.lookAt(L); }
// DOM-labels boven 3D-punten (geen overlap: van boven naar beneden uit elkaar geschoven)
function project(ctx, v, x, y, z) { v.set(x, y, z).project(ctx.room().cam); return v.z < 1 && Math.abs(v.x) < 1.15 && Math.abs(v.y) < 1.15 ? [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight] : null; }
function declutter(items) { items.forEach(it => { it.y = Math.max(it.y, 190); }); items.sort((a, b) => a.y - b.y); for (let i = 1; i < items.length; i++) for (let j = 0; j < i; j++) { const a = items[j], b = items[i]; if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 4 && b.y - a.y < 30) b.y = a.y + 30; } items.forEach(it => { it.x = Math.max(it.w / 2 + 6, Math.min(innerWidth - it.w / 2 - 6, it.x)); it.y = Math.max(it.y, 190); }); items.forEach(it => it.el.style.transform = `translate(-50%,-100%) translate(${it.x.toFixed(0)}px,${it.y.toFixed(0)}px)`); }

function enter(ctx, base, data, start) {
  ctx.enterRoom(base, data); document.body.dataset.mode = "interior";
  const [x, z, yaw] = start || [0, 1.6, 0]; ctx.roomStart(x, z, yaw);
  ctx.room().spots.length = 0;   // geen gewone labels/tikplekken van de ruimte tijdens de actie
}
function close(el, B) { el.classList.remove("on"); B.sub.classList.remove("on"); B.cue.classList.remove("on"); document.body.classList.remove("ops"); B.doB.style.display = "none"; B.box.innerHTML = ""; B.bubs.innerHTML = ""; B.note.innerHTML = ""; B.mlab.textContent = "Suspicion"; delete el.dataset.mode; }

// ===================== AFLUISTEREN =====================
// def: { find, kicker, title, intro, lines (al geschud: hits tussen de praatjes) }; done(good, bad)
export function listen(ctx, THREE, figure, M, def, done) {
  const E = EARS[def.find || "hufeisen"], el = hudEl(), B = bits(el), T = talkers(el);
  enter(ctx, E.base, { seed: 11, queue: E.queue || 4, op: E.op }, E.start);
  const IN = ctx.room(), S3 = IN.scene, added = [];
  // scherm (de tussenwand in het Hufeisen) en de sprekers
  if (E.screen) { const [[ax, az], [bx, bz]] = E.screen, w = Math.hypot(bx - ax, bz - az), m = new THREE.Mesh(new THREE.BoxGeometry(w, 1.55, 0.05), new THREE.MeshLambertMaterial({ color: 0x4a3220, flatShading: true })); m.position.set((ax + bx) / 2, 0.78, (az + bz) / 2); m.rotation.y = Math.atan2(-(bz - az), bx - ax); S3.add(m); added.push(m); }
  const sp = E.sp.map(s => { let f = null; if (s.fig) { f = figure(M, s.fig, s.at[0], s.at[1], s.ry || 0); S3.add(f); added.push(f); } return { ...s, f, quiet: 0, stare: 0 }; });
  ctx.roomCols();
  const tg = sp.filter(s => s.k === "t"), ot = sp.filter(s => s.k === "o");
  let ti = 0, oi = 0; const queue = def.lines.map(L => ({ L, who: L.hit ? tg[ti++ % tg.length] : ot[oi++ % ot.length] }));
  const st = { over: false, t: 0, next: 2.5, good: 0, bad: 0, noted: [], live: [], ap: null };
  const self = { auto: false, k: 1, finish, stop: () => finish(null), peek: () => ({ left: queue.length, live: st.live.length, good: st.good, bad: st.bad, noted: st.noted.length }) };
  el.dataset.mode = "listen"; el.querySelector(".opk").textContent = def.kicker || "Listening"; B.give.textContent = "Stop listening";
  B.give.onclick = e => { e.stopPropagation(); sfx.click(); finish(true); };
  B.doB.style.display = "none"; document.body.classList.add("ops"); el.classList.add("on");
  T.say(`${def.intro} Get close enough to hear. Tap a line to write it down (four at most). Don't stare.`, 8);
  const v = new THREE.Vector3();
  const drawNote = () => { B.note.innerHTML = st.noted.map(n => `<div class="${n.hit ? "h" : ""}">${n.t.replace(/[<>&]/g, "")}</div>`).join(""); B.mlab.textContent = `Notebook ${st.noted.length}/4`; B.meter.style.width = (st.noted.length / 4 * 100) + "%"; };
  drawNote();
  function speak(q) { const b = document.createElement("button"); b.type = "button"; b.className = "opbub"; b.dataset.t = q.L.t; b.textContent = q.L.t; B.bubs.appendChild(b);
    const it = { q, b, t: 0, life: 5.2 }; b.onclick = e => { e.stopPropagation(); note(it); }; st.live.push(it); }
  function note(it) {
    if (st.over || it.done) return; if (it.b.classList.contains("far")) return T.hint("Too far away to make it out.");
    if (st.noted.length >= 4) return T.hint("The notebook page is full.");
    it.done = true; it.b.classList.add("noted"); sfx.paper && sfx.paper(); st.noted.push(it.q.L); if (it.q.L.hit) st.good++; else st.bad++; drawNote();
  }
  function tick(dt) {
    if (st.over || !ctx.roomLive()) return;
    dt *= self.k; st.t += dt; T.tick(dt);
    const c = IN.cam, [cx, cz] = camXZ(c);
    // staren: dichtbij (1,6 m) en recht aankijken → na 3,5 s zwijgt die spreker even
    sp.forEach(s => { s.quiet = Math.max(0, s.quiet - dt); const d = Math.hypot(s.at[0] - cx, s.at[1] - cz);
      if (d < 1.6 && facing(ctx, s.at[0], s.at[1]) < 0.3) { s.stare += dt; if (s.stare > 3.5 && !s.quiet) { s.quiet = 8; s.stare = 0; T.hint(s.k === "t" ? "He has noticed you. They talk about football now." : "‘Something wrong, comrade?’", 3); } } else s.stare = Math.max(0, s.stare - dt * 0.5); });
    // volgende regel
    st.next -= dt;
    if (st.next <= 0 && queue.length) { const i = queue.findIndex(q => !q.who.quiet); if (i >= 0) { speak(queue.splice(i, 1)[0]); st.next = 2.7; } else st.next = 0.5; }
    // ballonnen: boven het hoofd van de spreker; ver weg = onverstaanbaar
    const pend = [];
    st.live = st.live.filter(it => { it.t += dt; const s = it.q.who, d = Math.hypot(s.at[0] - cx, s.at[1] - cz), far = d > 2.5, gone = d > 4.2;
      it.b.classList.toggle("far", far); it.b.textContent = far ? "· · · · ·" : it.q.L.t;
      if (it.t > it.life) { it.b.classList.add("fade"); if (it.t > it.life + 0.6) { it.b.remove(); return false; } }
      const p = gone ? null : project(ctx, v, s.at[0], 1.95, s.at[1]); it.b.style.display = p ? "block" : "none"; if (p) pend.push({ el: it.b, x: p[0], y: p[1], w: it.b.offsetWidth || 160 });
      return true; });
    declutter(pend);
    // automatische piloot: naar de spreker van de volgende of huidige regel, op 1,9 m, dan aantikken wat ertoe doet
    if (self.auto) {
      const cur = st.live.find(it => !it.done && it.q.L.hit) || null, who = cur ? cur.q.who : (queue[0] && queue[0].who) || tg[0];
      const d = Math.hypot(who.at[0] - cx, who.at[1] - cz), ux = (cx - who.at[0]) / (d || 1), uz = (cz - who.at[1]) / (d || 1);
      autoStep(ctx, who.at[0] + ux * 2.3, who.at[1] + uz * 2.3, dt); autoLook(ctx, who.at[0] + 0.9, who.at[1] + 0.9, dt);   // niet recht aankijken
      st.live.forEach(it => { if (!it.done && it.q.L.hit && it.t > 0.8 && !it.b.classList.contains("far")) note(it); });
    }
    if (!queue.length && !st.live.length) finish(true);
  }
  function finish(ok) {
    if (st.over) return; st.over = true; ctx.offTick(tick);
    added.forEach(o => o.parent && o.parent.remove(o)); close(el, B); B.give.textContent = "Give up";
    const back = ctx.leaveRoom();
    if (ok) setTimeout(() => done(st.good, st.bad, back), 250); else done(null, null, back);
  }
  ctx.onTick(tick);
  return self;
}

// ===================== ZOEKEN =====================
// def: { find, kicker, title, intro, need, spots (SEARCH[find].spots), onSpot(sp) → tekst, found() → aantal }; done(traces, back)
export function search(ctx, THREE, def, done) {
  const L = ROOMS[def.find], el = hudEl(), B = bits(el), T = talkers(el);
  enter(ctx, "op", { seed: L.seed ?? 5, tod: L.tod, op: { room: L.room, props: L.props, figs: L.figs || [] } }, [0, 2.75, 0]);
  const IN = ctx.room(), P = IN.props, need = def.need || 3;
  const spots = def.spots.filter(s => P[s.k]).map(s => ({ s, p: P[s.k], seen: false, out: false, a: 0, want: 0 }));
  const st = { over: false, t: 0, phase: L.restore ? "photo" : "search", lastFind: 0, glow: null, ap: 0, apWait: 0 };
  const self = { auto: false, k: 1, finish, stop: () => finish(null), peek: () => ({ phase: st.phase, seen: spots.filter(x => x.seen).length, out: spots.filter(x => x.out).length, found: def.found() }) };
  el.dataset.mode = "search"; el.querySelector(".opk").textContent = def.kicker || def.title;
  document.body.classList.add("ops"); el.classList.add("on");
  T.say(L.restore ? `${def.intro.replace(/ Tap what you want to look at\.?$/, "")} Photograph the room first. Whatever you move goes back exactly where it was.` : def.intro.replace(/Tap what you want to look at\.?$/, "Walk up to what you want to look at and tap it."), 9);
  const flash = document.createElement("div"); flash.className = "opflash"; el.appendChild(flash);
  const v = new THREE.Vector3();
  const labels = spots.map(x => { const b = document.createElement("button"); b.type = "button"; b.className = "opspot"; b.onclick = e => { e.stopPropagation(); tap(x); }; B.box.appendChild(b); return b; });
  const meter = () => { const f = def.found(); B.mlab.textContent = `Found ${Math.min(f, need)} of ${need}`; B.meter.style.width = Math.min(100, f / need * 100) + "%"; B.give.textContent = f >= need ? "Leave" : "Leave early"; };
  meter();
  const near = x => { const c = IN.cam, g = x.p.g.position; return Math.hypot(g.x - c.position.x, g.z - c.position.z); };
  function photo() { sfx.click(); flash.classList.remove("go"); void flash.offsetWidth; flash.classList.add("go"); st.phase = "search"; T.say("Click. The room as it was, on film. Now look, and put everything back.", 4); }
  function tap(x) {
    if (st.over || st.phase !== "search") return;
    if (near(x) > 1.8) return T.hint("Closer.");
    if (x.out) { if (!L.restore) return; x.want = 0; x.out = false; sfx.click(); T.hint("Back where it was.", 1.6); return; }
    x.want = 1; x.out = true; sfx.paper && sfx.paper();
    if (!x.seen) { x.seen = true; const before = def.found(); T.say(def.onSpot(x.s), 9); if (def.found() > before) { st.lastFind = st.t; meter(); } }
    else T.say(x.s.find ? "You have seen this already." : (typeof x.s.nil === "string" ? x.s.nil : "Nothing new."), 3);
    if (!L.restore) setTimeout(() => { x.want = 0; x.out = false; }, 2600);
  }
  B.give.onclick = e => { e.stopPropagation(); sfx.click(); finish(true); };
  B.doB.onclick = e => { e.stopPropagation(); if (st.phase === "photo") return photo(); const x = nearest(); if (x) tap(x); };
  function nearest() { let best = null, bd = 1.8; spots.forEach(x => { const d = near(x); if (d < bd && facing(ctx, x.p.g.position.x, x.p.g.position.z) < 1.0) { bd = d; best = x; } }); return best; }
  function tick(dt) {
    if (st.over || !ctx.roomLive()) return;
    dt *= self.k; st.t += dt; T.tick(dt);
    // voorwerpen naar hun stand (thuis ↔ verplaatst)
    spots.forEach(x => { x.a += (x.want - x.a) * Math.min(1, dt * 7); const { part, home, move } = x.p; part.position.set(home.p.x + move.p[0] * x.a, home.p.y + move.p[1] * x.a, home.p.z + move.p[2] * x.a); part.rotation.set(home.r.x + move.r[0] * x.a, home.r.y + move.r[1] * x.a, home.r.z + move.r[2] * x.a); });
    // labels
    const pend = [];
    spots.forEach((x, i) => { const b = labels[i], g = x.p.g.position, d = near(x), p = st.phase === "search" && d < 3.2 ? project(ctx, v, g.x, g.y + x.p.top, g.z) : null;
      b.style.display = p ? "block" : "none"; if (!p) return; b.textContent = x.out && L.restore ? `Put back · ${x.s.t.replace(/^The /, "the ")}` : x.s.t; b.classList.toggle("near", d < 1.8); b.classList.toggle("done", x.seen && !x.out); b.classList.toggle("out", x.out && !!L.restore); b.classList.toggle("glow", st.glow === x);
      pend.push({ el: b, x: p[0], y: p[1], w: b.offsetWidth || 120 }); });
    declutter(pend);
    // hulp: 20 s zonder vondst → één plek glimt even
    if (st.phase === "search" && def.found() < need && st.t - st.lastFind > 20) { st.lastFind = st.t - 12; st.glow = spots.find(x => !x.seen && x.s.find) || null; if (st.glow) T.hint("Something about that one…", 2.4); }
    if (st.glow && st.t - st.lastFind < 9.5 && st.t - st.lastFind > 0) {} else if (st.glow && st.glow.seen) st.glow = null;
    // duimknop
    const nx = st.phase === "photo" ? null : nearest();
    B.doB.style.display = st.phase === "photo" || nx ? "block" : "none";
    B.doB.textContent = st.phase === "photo" ? "Photograph the room" : nx ? (nx.out && L.restore ? "Put it back" : "Look") : "";
    // automatische piloot: foto, dan elke plek bekijken en (indien nodig) terugleggen, dan weg
    if (self.auto) {
      if (st.phase === "photo") return photo();
      const x = spots[st.ap];
      if (!x) { if (!spots.some(y => y.out) || !L.restore) finish(true); return; }
      const g = x.p.g.position, c = IN.cam, dx = c.position.x - g.x, dz = c.position.z - g.z, d = Math.hypot(dx, dz) || 1, tx = g.x + dx / d * 1.1, tz = g.z + dz / d * 1.1;
      const there = autoStep(ctx, Math.max(-1.9, Math.min(1.9, tx)), Math.max(-1.6, Math.min(1.9, tz)), dt); autoLook(ctx, g.x, g.z, dt);
      if (there || near(x) < 1.5) { st.apWait -= dt; if (st.apWait > 0) return; st.apWait = 0.7;
        if (!x.seen) tap(x); else if (x.out && L.restore) { tap(x); st.ap++; } else st.ap++; }
    }
  }
  function finish(ok) {
    if (st.over) return; st.over = true; ctx.offTick(tick);
    const traces = L.restore ? spots.filter(x => x.out || x.a > 0.05 && x.want).length : 0;
    flash.remove(); labels.forEach(b => b.remove()); close(el, B); B.give.textContent = "Give up";
    const back = ctx.leaveRoom();
    done(ok ? traces : null, back);
  }
  ctx.onTick(tick);
  return self;
}
