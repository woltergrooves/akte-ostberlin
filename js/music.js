// ===================== Q6c · MUZIEK PER AKTE EN OMGEVINGSGELUID =====================
// Alles wordt in de browser gemaakt (WebAudio): eigen composities, geen opnames. Een regisseur kijkt elke halve seconde
// waar je bent (titel, kantoor, wijk, binnen, 3D-actie, gesprek) en welke Akte het is, en mengt muziek en omgeving.
//   Akte I (1961–62): kil koper, trage mineurakkoorden, een verre trom
//   Akte II (1976–77): folk en jazz: getokkelde gitaar, wandelende bas, brushes
//   Akte III (1983–89): synthesizer: pad, arpeggiator, zachte drumcomputer
//   1992: piano-achtige klokjes, veel ruimte
//   3D-acties: een lage puls; gesprekken: muziek zakt weg
// V5: opnames in de kroeg en het café (een vol restaurant in Berlijn) en op kantoor (een kantoorzaal anno 1961, achter de muur).
// Omgeving: de wijk (wind, verkeer, soms een tram of kerkklok), kantoor (wandklok, verre schrijfmachine), binnen (stille kamer).
// Aan/uit: Help › Music (localStorage akte-music); het hoofdgeluid (Help › Sound) gaat voor.
import { audioNow, onHush, sfx } from "./audio.js";
import { loop } from "./opname.js";
import { S } from "./state.js";
import { IX } from "./interior.js";

let musicOn = true;
try { musicOn = localStorage.getItem("akte-music") !== "off"; } catch (e) { }
export function musicSetting() { return musicOn; }
export function setMusic(v) { musicOn = v; try { localStorage.setItem("akte-music", v ? "on" : "off"); } catch (e) { } if (!v) stopMusic(); }

// ---------- bouwstenen ----------
let A = null;   // { ctx, master, mus, amb, rev, nbuf }
function bus() {
  const a = audioNow(); if (!a) return null;
  if (A && A.ctx === a.ctx) return A;
  const { ctx, master } = a;
  const mus = ctx.createGain(); mus.gain.value = 0; const amb = ctx.createGain(); amb.gain.value = 0;
  // eenvoudige galm: twee vertragingen met terugkoppeling, gedempt
  const rev = ctx.createGain(); rev.gain.value = 0.28;
  [0.23, 0.37].forEach((dt, i) => { const d = ctx.createDelay(1); d.delayTime.value = dt; const fb = ctx.createGain(); fb.gain.value = 0.38; const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1800 - i * 500;
    rev.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(mus); });
  mus.connect(master); amb.connect(master);
  const n = ctx.sampleRate * 2, nbuf = ctx.createBuffer(1, n, ctx.sampleRate), dd = nbuf.getChannelData(0); for (let i = 0; i < n; i++) dd[i] = Math.random() * 2 - 1;
  A = { ctx, master, mus, amb, rev, nbuf };
  return A;
}
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function note(t, m, dur, { w = "sawtooth", g = 0.1, att = 0.02, rel = 0.2, lp = 2400, q = 0.7, wet = 0.4, det = 0, out } = {}) {
  const { ctx } = A, o = ctx.createOscillator(), f = ctx.createBiquadFilter(), gn = ctx.createGain();
  o.type = w; o.frequency.setValueAtTime(mtof(m), t); if (det) o.detune.value = det;
  f.type = "lowpass"; f.frequency.setValueAtTime(lp, t); f.Q.value = q;
  gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(g, t + att); gn.gain.setValueAtTime(g, t + Math.max(att, dur - rel)); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur + rel);
  o.connect(f); f.connect(gn); gn.connect(out || A.mus); if (wet) { const s = ctx.createGain(); s.gain.value = wet; gn.connect(s); s.connect(A.rev); }
  o.start(t); o.stop(t + dur + rel + 0.05);
}
function hit(t, { f = 1000, type = "bandpass", q = 0.8, g = 0.1, d = 0.1, out, off = 0 } = {}) {
  const { ctx } = A, s = ctx.createBufferSource(); s.buffer = A.nbuf; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  const gn = ctx.createGain(); gn.gain.setValueAtTime(g, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(fl); fl.connect(gn); gn.connect(out || A.mus); s.start(t, off || Math.random()); s.stop(t + d + 0.02);
}
function kick(t, g = 0.5) { const { ctx } = A, o = ctx.createOscillator(), gn = ctx.createGain(); o.type = "sine"; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
  gn.gain.setValueAtTime(g, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); o.connect(gn); gn.connect(A.mus); o.start(t); o.stop(t + 0.32); }
function pluck(t, m, g = 0.09, d = 0.9) { note(t, m, 0.02, { w: "triangle", g, att: 0.004, rel: d, lp: 3000, wet: 0.25 }); note(t, m + 12, 0.01, { w: "sine", g: g * 0.3, att: 0.003, rel: d * 0.5, wet: 0.1 }); }
function bell(t, m, g = 0.07) { note(t, m, 0.02, { w: "sine", g, att: 0.005, rel: 2.2, wet: 0.6 }); note(t, m + 19, 0.01, { w: "sine", g: g * 0.25, att: 0.004, rel: 0.9, wet: 0.5 }); note(t, m + 12, 0.01, { w: "triangle", g: g * 0.3, att: 0.004, rel: 1.4, wet: 0.5 }); }

// ---------- de stukken: per maat een functie die noten plant (t = begin van de maat, B = duur van een tel) ----------
const rnd = a => a[Math.floor(Math.random() * a.length)];
const PIECES = {
  // Akte I: koper in mineur, d-mineur – Bes – g-mineur – A. Lange akkoorden, een trompetregel, een verre pauk
  brass: { bpm: 56, beats: 4, bars: [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]], play(t, B, bar, n) {
    bar.forEach((m, i) => note(t, m, B * 3.6, { w: "sawtooth", g: 0.032, att: 0.5, rel: 0.9, lp: 900 + i * 150, wet: 0.5, det: (i - 1) * 6 }));
    note(t, bar[0] - 12, B * 3.8, { w: "triangle", g: 0.06, att: 0.3, rel: 0.6, lp: 400, wet: 0.2 });
    if (n % 4 === 1) { const mel = rnd([[0, 2, 3], [3, 2, 0], [7, 5, 3]]); mel.forEach((iv, k) => note(t + B * (1 + k), bar[0] + 12 + iv, B * 0.9, { w: "triangle", g: 0.03, att: 0.14, rel: 0.5, lp: 700, wet: 0.5 })); }
    if (n % 4 === 3) { hit(t + B * 3, { f: 90, type: "lowpass", g: 0.35, d: 0.6 }); hit(t + B * 3.5, { f: 90, type: "lowpass", g: 0.2, d: 0.5 }); }
  } },
  // Akte II: folk en jazz, Am7 – D9 – Gmaj7 – Em7, getokkeld, wandelende bas, brushes op 2 en 4
  folk: { bpm: 92, beats: 4, bars: [[57, 60, 64, 67], [50, 54, 60, 64], [55, 59, 62, 66], [52, 55, 59, 62]], play(t, B, bar, n) {
    const arp = [0, 2, 1, 3, 2, 1, 3, 2]; arp.forEach((k, i) => pluck(t + i * B / 2 + (i % 2 ? 0.02 : 0), bar[k], i % 2 ? 0.05 : 0.07, 1.1));
    const r = bar[0] - 24; [r, r + 7, r + 12, r + (n % 2 ? 10 : 5)].forEach((m, i) => note(t + i * B, m, B * 0.8, { w: "triangle", g: 0.09, att: 0.01, rel: 0.12, lp: 600, wet: 0.05 }));
    for (let i = 0; i < 8; i++) hit(t + i * B / 2, { f: 6000, type: "highpass", g: i % 4 === 2 ? 0.035 : 0.014, d: i % 4 === 2 ? 0.18 : 0.06 });
    if (n % 4 === 2) [4, 3, 2, 0].forEach((k, i) => note(t + B * (2 + i * 0.5), bar[k % 4] + 12, B * 0.45, { w: "sine", g: 0.03, att: 0.03, rel: 0.2, wet: 0.4 }));
  } },
  // Akte III: synthesizer, Em – C – D – Bm. Pad met trage filter, arpeggio in zestienden, zachte drumcomputer
  synth: { bpm: 104, beats: 4, bars: [[52, 55, 59], [48, 52, 55], [50, 54, 57], [47, 50, 54]], play(t, B, bar, n) {
    bar.forEach((m, i) => note(t, m + 12, B * 3.8, { w: "sawtooth", g: 0.022, att: 0.6, rel: 0.8, lp: 700 + (n % 4) * 220, q: 2, wet: 0.5, det: i * 7 - 7 }));
    for (let i = 0; i < 16; i++) { const m = bar[i % 3] + 24 + (i % 6 > 2 ? 12 : 0); note(t + i * B / 4, m, B / 5, { w: "square", g: 0.016, att: 0.003, rel: 0.06, lp: 2000 + Math.sin(n + i / 4) * 900, wet: 0.35 }); }
    note(t, bar[0] - 12, B * 1.9, { w: "square", g: 0.05, att: 0.01, rel: 0.1, lp: 380, wet: 0 }); note(t + B * 2, bar[0] - 12, B * 1.9, { w: "square", g: 0.05, att: 0.01, rel: 0.1, lp: 380, wet: 0 });
    for (let i = 0; i < 4; i++) { if (i % 2 === 0) kick(t + i * B, 0.18); else hit(t + i * B, { f: 1800, g: 0.07, d: 0.16, q: 0.6 }); }
    for (let i = 0; i < 8; i++) hit(t + i * B / 2, { f: 8000, type: "highpass", g: 0.012, d: 0.04 });
  } },
  // 1992: klokjes in C-groot met een lege tel, een lage toon eronder
  bells: { bpm: 66, beats: 4, bars: [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 67]], play(t, B, bar, n) {
    note(t, bar[0] - 12, B * 3.8, { w: "sine", g: 0.05, att: 0.8, rel: 1, wet: 0.4 });
    const pat = rnd([[0, 2, 1, -1], [1, -1, 3, 2], [3, 2, 0, -1]]); pat.forEach((k, i) => { if (k >= 0) bell(t + i * B + (i ? 0.03 : 0), bar[k] + 12, 0.05); });
  } },
  // 3D-acties: een lage puls en een hoge toon die niet oplost
  tense: { bpm: 120, beats: 4, bars: [[38], [38], [37], [38]], play(t, B, bar, n) {
    for (let i = 0; i < 4; i++) note(t + i * B, bar[0], B * 0.4, { w: "sawtooth", g: 0.05, att: 0.01, rel: 0.1, lp: 260, wet: 0.1 });
    if (n % 2 === 0) note(t, 74 + (n % 4 ? 1 : 0), B * 3.8, { w: "sine", g: 0.012, att: 1.2, rel: 0.8, wet: 0.6 });
    kick(t, 0.12);
  } },
  // titelscherm: de koperen akkoorden, trager, zonder trom
  title: { bpm: 44, beats: 4, bars: [[50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 49, 52]], play(t, B, bar) {
    bar.forEach((m, i) => note(t, m, B * 3.7, { w: "sawtooth", g: 0.03, att: 1.0, rel: 1.2, lp: 800, wet: 0.6, det: (i - 1) * 8 }));
    note(t + B * 2, bar[2] + 12, B * 1.6, { w: "triangle", g: 0.025, att: 0.3, rel: 0.8, wet: 0.6 });
  } },
};
export const PIECE_BY_CH = { 1: "brass", 2: "folk", 3: "synth", 4: "bells" };

// ---------- de sequencer ----------
let seq = null;   // { name, next, n, iv }
function startPiece(name) {
  if (!bus()) return;
  if (seq && seq.name === name) return;
  stopSeq();
  const P = PIECES[name]; if (!P) return;
  seq = { name, n: 0, next: A.ctx.currentTime + 0.3 };
  seq.iv = setInterval(() => {
    if (!A || !seq) return; const now = A.ctx.currentTime, B = 60 / P.bpm, bar = B * P.beats;
    if (seq.next < now) seq.next = now + 0.05;
    while (seq.next < now + 1.2) { try { P.play(seq.next, B, P.bars[seq.n % P.bars.length], seq.n); } catch (e) { } seq.n++; seq.next += bar; }
  }, 300);
}
function stopSeq() { if (seq) { clearInterval(seq.iv); seq = null; } }
function level(bus, v, tc = 0.8) { if (A) A[bus].gain.setTargetAtTime(v, A.ctx.currentTime, tc); }
export function stopMusic() { stopSeq(); level("mus", 0, 0.2); }

// ---------- omgeving ----------
let amb = null;   // { kind, src, f, g, t }
function ambBed(kind) {
  if (amb && amb.kind === kind) return;
  if (amb) { const o = amb; try { o.g.gain.setTargetAtTime(0, A.ctx.currentTime, 0.4); setTimeout(() => { try { o.src.stop(); } catch (e) { } }, 1500); } catch (e) { } amb = null; }
  if (!kind) return;
  const { ctx } = A, s = ctx.createBufferSource(); s.buffer = A.nbuf; s.loop = true;
  const f = ctx.createBiquadFilter(), g = ctx.createGain(); g.gain.value = 0;
  // wijk: verkeer en wind (laag gebrom); kantoor: ruis van een stil gebouw; binnen: bijna niets
  const set = { district: [110, 0.3, 0.05], office: [300, 0.4, 0.006], inside: [260, 0.4, 0.005], away: [120, 0.3, 0.05] }[kind];
  f.type = "lowpass"; f.frequency.value = set[0]; f.Q.value = set[1];
  s.connect(f); f.connect(g); g.connect(A.amb); s.start(); g.gain.setTargetAtTime(set[2], ctx.currentTime, 1.0);
  amb = { kind, src: s, f, g, t: 0 };
}
// losse geluiden af en toe
let lastClock = 0, lastEvent = 0;
function ambEvents(kind, now) {
  if (!amb) return;
  if (kind === "office" && now - lastClock > 1) { lastClock = now; sfx.clock(); }
  if (now - lastEvent < 9) return;
  if (Math.random() > 0.18) return;
  lastEvent = now;
  if (kind === "district" || kind === "away") {
    const r = Math.random();
    if (r < 0.4) sfx.tram();
    else if (r < 0.7) { hit(A.ctx.currentTime, { f: 260, type: "lowpass", g: 0.18, d: 2.4, out: A.amb }); }          // een auto of Trabant in de verte
    else if (r < 0.85) { for (let i = 0; i < 5; i++) note(A.ctx.currentTime + i * 1.6, 55, 0.05, { w: "sine", g: 0.04, att: 0.01, rel: 1.4, wet: 0.6, out: A.amb }); } // kerkklok
    else hit(A.ctx.currentTime, { f: 420, g: 0.06, d: 0.18, out: A.amb });                                         // een deur
  } else if (kind === "office" && !(S && S.day && S.day.part !== "evening" && S.day.part !== "night")) { for (let i = 0; i < 5 + Math.random() * 6; i++) hit(A.ctx.currentTime + i * 0.11, { f: 2600, q: 2, g: 0.025, d: 0.03, out: A.amb }); }   // schrijfmachine op de gang
}

// V5: wat er in deze kamer te horen is; ook tijdens een 3D-actie binnen (afluisteren), dan zachter zodat de regels de aandacht houden
const PUB = { kneipe: 0.4, cafe: 0.24, kaufhalle: 0.12, kino: 0.12, authority: 0.12 };
function rooms(W, ch) {
  const b = document.body, inRoom = b.dataset.mode === "interior" && !W.title && !b0(), v = inRoom ? PUB[b.dataset.room] || 0 : 0;
  loop(A.ctx, A.amb, "kneipe", v * (W.ops ? 0.6 : 1), 3800);
  const work = S && S.day && (S.day.part === "morning" || S.day.part === "day") && !S.civ && !(S.days && S.days[0] && S.days[0].d >= "1989-10");
  loop(A.ctx, A.amb, "kantoor", !W.title && !b0() && W.md === "office" && work ? 0.1 : 0, 1400);
}
// ---------- de regisseur ----------
function where() {
  const b = document.body, md = b.dataset.mode || "office";
  const title = !!document.querySelector("#title.open");
  const talk = !!document.querySelector("#modal.open.k-talk");
  const ops = b.classList.contains("ops");
  return { md: IX && md !== "office" ? "inside" : md, title, talk, ops };
}
const b0 = () => document.body.classList.contains("prolog");   // tijdens een film geen wandklok of schrijfmachine: het kantoor staat dan al klaar
let wasOn = false;
function tickDirector() {
  const a = audioNow();
  if (!a) { wasOn = false; return; }
  if (!bus()) return;
  const W = where(), ch = (S && S.ch) || 1, now = A.ctx.currentTime;
  // muziek
  if (!musicOn) { if (seq) stopMusic(); }
  else {
    const name = W.title ? "title" : W.ops ? "tense" : PIECE_BY_CH[ch] || "brass";
    startPiece(name);
    const lv = W.talk ? 0.18 : W.title ? 0.85 : W.ops ? 0.7 : W.md === "district" || W.md === "walk" ? 0.32 : 0.55;
    level("mus", lv * 0.9, wasOn ? 0.8 : 2.0);
  }
  // omgeving
  const kind = W.title || b0() ? null : W.ops ? null : W.md === "district" || W.md === "walk" ? "district" : W.md === "office" ? "office" : W.md === "inside" || W.md === "interior" ? "inside" : "away";
  ambBed(kind); level("amb", W.talk ? 0.4 : 1, 0.6); if (kind) ambEvents(kind, now);
  rooms(W, ch);
  wasOn = true;
}
let dirT = null;
export function startDirector() { if (!dirT) dirT = setInterval(tickDirector, 500); }
onHush(() => { stopSeq(); ambBed(null); if (A) { level("mus", 0, 0.1); level("amb", 0, 0.1); } A = null; });

// voor tests: wat speelt er nu
export function musicState() { return { on: musicOn, piece: seq && seq.name, amb: amb && amb.kind, ctx: !!A }; }
