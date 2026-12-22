// ===================== Einweisung: de tutorial (22 dec, wens Sam) =====================
// Briefjes van wie jou in dit spel heeft opgeleid (S.leven.tr, levendata.js TRAINER). Geen rondleiding vooraf: elk briefje komt op het
// moment dat iets voor het eerst voorkomt, met een kring van rood potlood om wat je moet aantikken.
// S.tut = { on: 1, seen: { sleutel: 1 } }; bestaat alleen in een nieuw spel (Akte I) of na „Tutorial again“ onder Help.
// Een les: k sleutel · when() mag hij nu · at() element of { x, y, w, h } of null · t tekst ·
//   done() = doe-les (het spel blijft bedienbaar, klaar als het gelukt is); zonder done = leesles (tik ergens = verder) ·
//   on()/off() = iets klaarzetten en opruimen · side = "top" of "bottom" (waar het briefje moet staan)
// Dit bestand bevat ook de namen in kamers: die staan er bij binnenkomst en na een aanraking, daarna vervagen ze.
import { S, save, world } from "./state.js";
import { engaged } from "./scene.js";
import { sfx } from "./audio.js";
import { coachStep } from "./dienstbuch.js";
import { TRAINER } from "./levendata.js";
import { isOpen } from "./opening.js";

const q = s => document.querySelector(s), B = document.body;
const vis = e => { if (!e) return null; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 4 && r.height > 4 && c.visibility !== "hidden" && c.display !== "none" && +c.opacity > 0.05 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth ? e : null; };
const open = s => { const e = q(s); return !!(e && e.classList.contains("open")); };
const busyFilm = () => ["prolog", "film", "ops", "title-open", "kader-open", "plan-open"].some(c => B.classList.contains(c));
const sheetOpen = () => B.classList.contains("sheet-open");
const idle = () => !busyFilm() && !open("#modal") && !sheetOpen() && !engaged() && !(q("#popup") && q("#popup").classList.contains("on"));
const street = () => idle() && world && world.getMode() === "district" && B.classList.contains("walking");
const PL = () => world._pl(), saw = k => !!S.tut.seen[k];
const talkOpen = () => open("#modal") && q("#modal").classList.contains("k-talk");
const rings = () => !!(coachStep && coachStep.target === '#labels [data-id="o:telefoon"]');
const mark = {};   // beginwaarden van de lopende les

const LESSONS = [
  { k: "tick", when: () => open("#modal") && !talkOpen() && vis(q("#modalCard .ch")), at: () => box("#modalCard .ch"), side: "top", t: "Read, then tick one. The small line says where it may lead. What it cost, you hear afterwards.", done: () => !open("#modal") || !q("#modalCard .ch") },
  { k: "desk", when: () => idle() && world.getMode() === "office", at: () => null, t: "Your desk. Drag to look round it. Touch it, and for a moment everything has its name." },
  { k: "phone", when: () => idle() && world.getMode() === "office" && coachStep && coachStep.target === '#labels [data-id="o:telefoon"]' && vis(q(coachStep.target)), at: () => q('#labels [data-id="o:telefoon"]'), t: "It is for you. It is always for you. Tap the telephone.", done: () => open("#modal") || engaged() },
  { k: "line", when: () => talkOpen() && vis(q("#modal .tknext")), at: () => q("#modal .tkbox"), side: "top", t: "Tap to read on. Tap early and they finish the sentence for you.", on: () => { mark.line = q("#modal .tkline").textContent; }, done: () => !talkOpen() || q("#modal .tkline").textContent !== mark.line || !!q("#modal .tko") },
  { k: "say", when: () => talkOpen() && vis(q("#modal .tko")), at: () => q("#modal .tkopts"), side: "top", t: "Your turn. There is no right answer, and all of them are remembered.", done: () => !q("#modal .tko") },
  { k: "jot", when: () => talkOpen() && vis(q("#modal .tknote:not([disabled])")), at: () => q("#modal .tknote"), side: "top", t: "Worth keeping? Tap it and it goes into your notebook. It can be evidence later.", done: () => !vis(q("#modal .tknote:not([disabled])")) },
  { k: "cal", when: () => idle() && saw("phone") && !rings() && vis(q("#calBtn")), at: () => q("#calBtn"), t: "Tap the calendar when you want to know how you stand.", done: () => q("#hud").classList.contains("slipon") },
  { k: "slip", when: () => idle() && q("#hud").classList.contains("slipon") && vis(q("#hud .slip")), at: () => q("#hud .slip"), t: "<b>Favour</b> at 0: dismissed. <b>Suspicion</b> at 100: arrested. <b>Conscience</b> gets nobody dismissed. It only decides how this ends." },
  { k: "note", when: () => idle() && saw("phone") && !rings() && vis(q("#coach.show")), at: () => q("#coach"), t: "This note always knows your next step. When you are lost, tap it." },
  { k: "book", when: () => idle() && saw("note") && vis(q("#navDb")), at: () => q("#navDb"), t: "Orders, card index, letters: it is all in the Dienstbuch. Open it once.", done: () => sheetOpen() },
  { k: "tabs", when: () => sheetOpen() && vis(q("#sheet .dbtabs")), at: () => q("#sheet .dbtabs"), t: "<b>Auftrag</b> is your trouble. <b>Akten</b> is everybody else's. When you have seen enough, put the book away." },
  { k: "walk", when: () => street() && vis(q("#joy.on .ring")), at: () => q("#joy .ring"), t: "Left thumb to walk. Push it further and you run. Nobody innocent runs.", on: () => { mark.x = PL().x; mark.z = PL().z; }, done: () => Math.hypot(PL().x - mark.x, PL().z - mark.z) > 3 },
  { k: "look", when: () => street() && saw("walk"), at: () => ({ x: innerWidth * 0.62, y: innerHeight * 0.44, w: innerWidth * 0.3, h: innerWidth * 0.3 }), t: "Right thumb to look round.", on: () => { mark.yaw = PL().yaw; mark.pitch = PL().pitch; }, done: () => Math.abs(PL().yaw - mark.yaw) + Math.abs(PL().pitch - mark.pitch) > 0.45 },
  { k: "way", when: () => street() && saw("look") && vis(q("#wayArrow")), at: () => q("#wayArrow"), t: "The arrow goes where the note goes. Follow it." },
  { k: "map", when: () => street() && saw("look") && vis(q("#miniw")), at: () => q("#miniw"), t: "Tap the map for the whole plan of the city. The circles are doors that open." },
  { k: "door", when: () => street() && vis(q("#act.on")), at: () => q("#act"), t: "Close enough. Tap it to go in, or to speak.", done: () => !vis(q("#act.on")) },
  { k: "folk", when: () => street() && isOpen("mp") && saw("look") && vis(q("#labels .lbl3d.nm")), at: () => q("#labels .lbl3d.nm"), t: "Tap a name to see the card. <b>Observe</b> costs one of your men for the day. What he saw goes on the card." },
  { k: "watch", when: () => idle() && coachStep && coachStep.kind === "end" && vis(q("#navEnd")), at: () => q("#navEnd"), t: "Nothing left today. Your watch ends the day. In the morning your men are back; the day is not." },
];
// wie de briefjes schrijft, en zijn eigen eerste regel bij het bureau
const RULE = { rei: "Let a man finish his cigarette before you ask him anything.", syd: "Follow a man from in front.", ban: "Close every letter better than you found it.", tie: "Everybody is waiting to be asked." };
const trainer = () => { const k = S.leven && TRAINER[S.leven.tr] ? S.leven.tr : "syd"; return { k, n: TRAINER[k].n.split(" ").slice(-1)[0] }; };
// alle regels van een keuze samen in één kring
function box(sel) { const r = [...document.querySelectorAll(sel)].filter(vis).map(e => e.getBoundingClientRect()); if (!r.length) return null; const x = Math.min(...r.map(a => a.left)), y = Math.min(...r.map(a => a.top)); return { x, y, w: Math.max(...r.map(a => a.right)) - x, h: Math.max(...r.map(a => a.bottom)) - y }; }

let el = null, cur = null, since = 0, lost = 0, gap = 0, lastBox = "";
function build() {
  if (el) return el;
  el = document.createElement("div"); el.id = "einw"; el.innerHTML = `<div class="shade"></div><svg aria-hidden="true"><path class="ring"/><path class="lead"/></svg><div class="slipje" role="status"><p></p><span class="sig"></span><button class="weg">I'll manage</button><i class="go">tap to go on</i></div>`;
  B.appendChild(el);
  el.addEventListener("click", e => { if (e.target.closest(".weg")) { e.stopPropagation(); return stopLessons(); } if (cur && performance.now() - since > 450 && (!cur.done || e.target.closest(".slipje"))) finish(); });   // een tik op het briefje legt het altijd weg
  return el;
}
function start(L) {
  build(); cur = L; since = performance.now(); lost = 0; lastBox = ""; if (L.on) L.on();
  const T = trainer(); el.querySelector("p").innerHTML = L.k === "desk" ? `${RULE[T.k]} The rest is practice.<br>Drag to look round your desk. Touch it, and for a moment everything has its name.` : L.t; el.querySelector(".sig").textContent = T.n; el.className = "on " + (L.done ? "doe" : "lees") + (/^(tick|line|say|jot)$/.test(L.k) ? " helder" : ""); void el.offsetWidth; el.classList.add("in"); sfx.paper && sfx.paper(); place();
}
function hide() { if (L0()) { cur = null; el.className = ""; } }
const L0 = () => !!(cur && el);
function finish() { if (!cur) return; const L = cur; S.tut.seen[L.k] = 1; if (L.off) L.off(); hide(); gap = performance.now() + 500; if (LESSONS.every(x => S.tut.seen[x.k])) S.tut.on = 0; save(); }
export function stopLessons() { if (S && S.tut) { S.tut.on = 0; save(); } hide(); }
export function restartLessons() { if (!S) return; S.tut = { on: 1, seen: { tick: 1 } }; save(); }
export const lessonsOn = () => !!(S && S.tut && S.tut.on);

// kring, lijn en briefje op hun plek; de kring is met de hand getrokken: twee halen die elkaar net missen
function place() {
  if (!cur) return; const a = cur.at(), W = innerWidth, H = innerHeight, sl = el.querySelector(".slipje"), ring = el.querySelector(".ring"), lead = el.querySelector(".lead"), sh = el.querySelector(".shade");
  const r0 = a && (a.getBoundingClientRect ? a.getBoundingClientRect() : { left: a.x, top: a.y, width: a.w, height: a.h });
  const key = r0 ? [r0.left, r0.top, r0.width, r0.height].map(v => Math.round(v / 2)).join() + W : "-" + W; if (key === lastBox) return; lastBox = key;
  const sw = sl.offsetWidth, h = sl.offsetHeight;
  if (!r0) { ring.setAttribute("d", ""); lead.setAttribute("d", ""); sh.style.background = "rgba(9,8,5,.42)"; sl.style.transform = `translate(${(W - sw) / 2}px,${H * 0.4 - h / 2}px) rotate(-1.1deg)`; return; }
  const cx = r0.left + r0.width / 2, cy = r0.top + r0.height / 2, rx = Math.min(W * 0.49, r0.width / 2 * 1.12 + 13), ry = Math.min(H * 0.4, r0.height / 2 * 1.14 + 11);
  const p = (t, k) => `${(cx + Math.cos(t) * rx * k).toFixed(1)} ${(cy + Math.sin(t) * ry * k).toFixed(1)}`; let d = "M" + p(-2.2, 1.05); for (let i = 1; i <= 34; i++) { const t = -2.2 + i / 34 * 7.1; d += " L" + p(t, 1.05 - i * 0.0026 + Math.sin(t * 2.3) * 0.012); }
  ring.setAttribute("d", d); sh.style.background = `radial-gradient(ellipse ${rx * 1.1}px ${ry * 1.12}px at ${cx}px ${cy}px, transparent 92%, rgba(9,8,5,.5) 106%)`;
  const tb = /^(say|jot)$/.test(cur.k) && q("#modal .tkbox"), top = tb ? Math.min(cy - ry - 24, tb.getBoundingClientRect().top) : cy - ry - 24;   // nooit over de zin die net gezegd wordt
  const up = cur.side === "top" ? top - h > 20 : cy > H * 0.5, y = up ? Math.max(18, top - h - 10) : Math.min(H - h - 18, cy + ry + 34), x = Math.max(12, Math.min(W - sw - 12, cx - sw * (cx < W * 0.4 ? 0.25 : cx > W * 0.6 ? 0.75 : 0.5)));
  sl.style.transform = `translate(${x}px,${y}px) rotate(${up ? -1.2 : 0.9}deg)`;
  const x0 = Math.max(x + 24, Math.min(x + sw - 24, cx)), y0 = up ? y + h - 3 : y + 3, y1 = up ? cy - ry - 3 : cy + ry + 3; lead.setAttribute("d", `M${x0} ${y0} Q${(x0 + cx) / 2 + 9} ${(y0 + y1) / 2} ${cx} ${y1}`);
}
function tick() {
  names();
  if (!S || S.over || !S.tut || !S.tut.on || !world) return hide();
  try {
    if (cur) {
      if (cur.done && cur.done()) return finish();
      // wat hij aanwijst is er even niet: wegleggen, later opnieuw (een doe-les blijft anders niet hangen)
      if (!cur.when()) { if (++lost > 3) hide(); } else lost = 0;
      return place();
    }
    if (performance.now() < gap || document.hidden) return;
    const L = LESSONS.find(x => !S.tut.seen[x.k] && x.when()); if (!L) { lost = 0; return; }
    if (++lost < (open("#modal") ? 5 : 10)) return;   // even wachten tot het beeld stilstaat en er geen melding meer komt
    start(L);
  } catch (e) { hide(); }
}

// ---------- namen in kamers ----------
let nMode = "", nUntil = 0;
function names() {
  const m = B.dataset.mode; if (m !== nMode) { nMode = m; nUntil = performance.now() + 6000; }
  B.classList.toggle("hush", performance.now() > nUntil && !(cur && cur.k === "desk"));
}
export function startEinweisung() {
  q("#stage").addEventListener("pointerdown", () => { nUntil = performance.now() + 4500; B.classList.remove("hush"); }, true);
  addEventListener("resize", () => { lastBox = ""; }); setInterval(tick, 130);
}
