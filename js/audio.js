// ===================== GELUID: opnames (opname.js, V5) met kleine synth-effecten als terugval (WebAudio) =====================
// Start pas na de eerste tik (iOS). Alles is kort en zacht. Uit te zetten via de knop in Help.
import { hushLoops, loadSnd, loop, rec } from "./opname.js";
let ctx = null, master = null, on = true, ringT = null, radioNode = null;
try { on = localStorage.getItem("akte-sound") !== "off"; } catch (e) { }

function ac() {
  if (!on) return null;
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination); } catch (e) { return null; } }
  if (ctx.state === "suspended") ctx.resume();
  loadSnd(ctx);
  return ctx;
}
export function unlock() { ac(); }
export function soundOn() { return on; }
export function setSound(v) { on = v; try { localStorage.setItem("akte-sound", v ? "on" : "off"); } catch (e) { } if (!v) { stopRing(); radio(false); westMusic(0); hush(); } }
// Q6: voor music.js: de context alleen als hij loopt (na de eerste tik)
export function audioNow() { return on && ctx && ctx.state === "running" ? { ctx, master } : null; }
let hushers = [];
export function onHush(fn) { hushers.push(fn); }
// een opname spelen als die er is; anders null, en dan volgt het berekende geluid
const R1 = (name, o) => { const c = ac(); return c ? rec(c, master, name, o) : null; };
function hush() { hushLoops(); hushers.forEach(f => { try { f(); } catch (e) { } }); try { speechSynthesis.cancel(); } catch (e) { } }

function noise(dur, { f = 1200, q = 0.8, g = 0.4, type = "bandpass", at = 0, decay = dur } = {}) {
  const c = ac(); if (!c) return;
  const n = Math.max(1, Math.floor(c.sampleRate * dur)), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(); s.buffer = b;
  const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  const gn = c.createGain(); const t0 = c.currentTime + at;
  gn.gain.setValueAtTime(g, t0); gn.gain.exponentialRampToValueAtTime(0.001, t0 + decay);
  s.connect(fl); fl.connect(gn); gn.connect(master); s.start(t0); s.stop(t0 + dur + 0.02);
}
function tone(freq, dur, { type = "square", g = 0.12, at = 0, slide = 0 } = {}) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), gn = c.createGain(), t0 = c.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(freq, t0); if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t0 + dur);
  gn.gain.setValueAtTime(g, t0); gn.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(gn); gn.connect(master); o.start(t0); o.stop(t0 + dur + 0.02);
}
const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { } };

export const sfx = {
  click() { noise(0.03, { f: 3000, g: 0.15 }); },
  stamp() { if (R1("stamp", { g: 0.26, lp: 2200, rate: 0.95 + Math.random() * 0.1 })) return buzz(40); noise(0.09, { f: 260, q: 0.6, g: 0.22, type: "lowpass" }); tone(80, 0.08, { type: "sine", g: 0.08, slide: 0.6 }); buzz(40); },
  pencil() { noise(0.07, { f: 2600, q: 1.4, g: 0.16 }); noise(0.08, { f: 3100, q: 1.4, g: 0.16, at: 0.08 }); },
  type(n = 6) { if (R1("key", { g: 0.3 })) { let at = 0; for (let i = 1; i < n; i++) { at += 0.1 + Math.random() * 0.07; R1("key", { g: 0.22 + Math.random() * 0.1, at, rate: 0.95 + Math.random() * 0.1 }); } return; } for (let i = 0; i < n; i++) noise(0.025, { f: 2500 + Math.random() * 1500, g: 0.25, at: i * (0.07 + Math.random() * 0.05) }); },
  bell() { if (R1("bell", { g: 0.3 })) return; noise(0.02, { f: 4000, g: 0.2, at: 0 }); tone(1760, 0.5, { type: "triangle", g: 0.08, at: 0.02 }); },
  telex(n = 10) { for (let i = 0; i < n; i++) { noise(0.02, { f: 1800, q: 2, g: 0.18, at: i * 0.05 }); } tone(800, 0.04, { g: 0.04, at: n * 0.05 }); },
  ring() { if (R1("ring", { g: 0.4 })) return; for (let r = 0; r < 2; r++) for (let i = 0; i < 14; i++) tone(i % 2 ? 1040 : 1120, 0.05, { type: "square", g: 0.03, at: r * 1.7 + i * 0.055 }); },
  knock() { if (R1("knock", { g: 0.7, i: 0 })) { [0.27, 0.52].forEach(at => R1("knock", { g: 0.75, i: 0, at, rate: 0.98 })); R1("knock", { g: 0.6, i: 1, at: 1.3 }); return; } [0, 0.24, 0.48, 1.25].forEach(at => { noise(0.09, { f: 210, q: 0.8, g: 0.8, type: "lowpass", at }); tone(92, 0.09, { type: "sine", g: 0.3, slide: 0.6, at }); }); },   // drie keer, dan nog één
  paper() { if (R1("paper", { g: 0.4 })) return; noise(0.18, { f: 5000, q: 0.4, g: 0.12, type: "highpass" }); },
  drawer() { if (R1("drawer", { g: 0.5 })) return; noise(0.25, { f: 400, q: 0.5, g: 0.25, type: "lowpass" }); tone(110, 0.05, { type: "square", g: 0.06, at: 0.24 }); },
  good() { tone(523, 0.09, { g: 0.07 }); tone(784, 0.14, { g: 0.07, at: 0.09 }); },
  bad() { tone(196, 0.18, { g: 0.08 }); tone(147, 0.25, { g: 0.08, at: 0.16 }); buzz([30, 40, 30]); },
  fanfare() { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.22, { type: "sawtooth", g: 0.05, at: i * 0.16 })); tone(1047, 0.6, { type: "sawtooth", g: 0.05, at: 0.66 }); },
  steam() { noise(0.6, { f: 6000, q: 0.3, g: 0.05, type: "highpass" }); },
  // X4a: trein op de Hochbahn: gerommel dat aanzwelt, met de tik van de railvoegen
  train(v = 1, d = 5) { if (R1("train", { g: 0.6 * v, rate: 1.1, max: Math.max(4, d + 2) })) return; noise(d, { f: 170, q: 0.5, g: 0.5 * v, type: "lowpass", decay: d }); for (let i = 0; i < d * 2.6; i++) { const at = i * 0.38; noise(0.05, { f: 700, q: 1.5, g: 0.10 * v, at }); noise(0.05, { f: 620, q: 1.5, g: 0.08 * v, at: at + 0.1 }); } },
  door() { noise(0.4, { f: 520, q: 4, g: 0.07, decay: 0.4 }); tone(150, 0.35, { type: "sawtooth", g: 0.012, slide: 1.5, at: 0.03 }); noise(0.06, { f: 900, g: 0.12, at: 0.0 }); },
  shutter() { if (R1("shutter", { g: 0.6 })) return; noise(0.05, { f: 2000, g: 0.3 }); noise(0.05, { f: 1200, g: 0.25, at: 0.08 }); },
};

// telefoon: opname van een W48 (één seconde bel, dan stilte), rinkelen tot stopRing()
let ringN = null;
export function startRing() { if (ringT || !on) return; const ring = () => { if ((ringN = R1("ring", { g: 0.42 }))) return; for (let i = 0; i < 14; i++) tone(i % 2 ? 1040 : 1120, 0.05, { type: "square", g: 0.035, at: i * 0.055 }); }; ringT = setTimeout(() => { ring(); ringT = setInterval(ring, 4000); }, 700); }   // eerst even stil: begint er meteen een film of kaartje, dan is er nog niets te horen
export function stopRing() { clearTimeout(ringT); clearInterval(ringT); ringT = null; if (ringN) { ringN.stop(); ringN = null; } }

// radio: zacht ruisen met een gedempte toon
export function radio(play) {
  const c = ac();
  if (!play || !c) { if (radioNode) { try { radioNode.g.gain.setTargetAtTime(0, ctx.currentTime, 0.1); const n = radioNode; setTimeout(() => { try { n.s.stop(); n.o.stop(); } catch (e) { } }, 400); } catch (e) { } radioNode = null; } return; }
  if (radioNode) return;
  const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.sin(i / 900));
  const s = c.createBufferSource(); s.buffer = b; s.loop = true;
  const fl = c.createBiquadFilter(); fl.type = "bandpass"; fl.frequency.value = 1400; fl.Q.value = 0.7;
  const o = c.createOscillator(); o.type = "sine"; o.frequency.value = 220; const og = c.createGain(); og.gain.value = 0.015;
  const g = c.createGain(); g.gain.value = 0.0; g.gain.setTargetAtTime(0.05, c.currentTime, 0.2);
  s.connect(fl); fl.connect(g); o.connect(og); og.connect(g); g.connect(master); s.start(); o.start();
  radioNode = { s, o, g };
}

// ===================== muziek uit West-Berlijn: gedempte Italo-disco over de Muur =====================
// level 0..1 (afstand tot de Muur). Maakt zelf geen AudioContext aan: pas na de eerste tik.
let mus = null, nbuf = null;
function mNoise(t0, dur, f, type, g, dest) {
  if (!nbuf) { const n = ctx.sampleRate; nbuf = ctx.createBuffer(1, n, n); const d = nbuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
  const s = ctx.createBufferSource(); s.buffer = nbuf; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f;
  const gn = ctx.createGain(); gn.gain.setValueAtTime(g, t0); gn.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  s.connect(fl); fl.connect(gn); gn.connect(dest); s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.02);
}
function mTone(t0, freq, dur, type, g, dest, slide) {
  const o = ctx.createOscillator(), gn = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t0); if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t0 + dur);
  gn.gain.setValueAtTime(g, t0); gn.gain.exponentialRampToValueAtTime(0.001, t0 + dur); o.connect(gn); gn.connect(dest); o.start(t0); o.stop(t0 + dur + 0.02);
}
const ROOTS = [55, 43.65, 65.41, 49];   // A F C G
// R4: muziek uit het Westen per tijd. 1961: shuffle zonder disco-bas; 1976 en later: four-on-the-floor
let wEra = 3;
export function setWestEra(e) { wEra = e || 3; }
export function westMusic(level) {
  if (!ctx || !on || ctx.state !== "running") level = 0;
  if (level < 0.01) { if (mus && !mus.off) { mus.off = true; mus.g.gain.setTargetAtTime(0, ctx.currentTime, 0.5); mus.kill = setTimeout(() => { clearInterval(mus.iv); mus.g.disconnect(); mus = null; }, 2500); } return; }
  if (mus && mus.off) { clearTimeout(mus.kill); mus.off = false; }
  if (!mus) {
    const g = ctx.createGain(); g.gain.value = 0; const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 600; lp.Q.value = 0.4;
    const bus = ctx.createGain(); bus.connect(lp); lp.connect(g); g.connect(master);
    mus = { g, lp, bus, lv: -1, step: 0, next: ctx.currentTime + 0.1, off: false };
    const SP = 60 / 122 / 4;
    mus.iv = setInterval(() => { if (!mus) return; const now = ctx.currentTime; if (mus.next < now) mus.next = now + 0.05;
      while (mus.next < now + 0.25) { const t = mus.next, s = mus.step % 16, bar = Math.floor(mus.step / 16) % 4, r = ROOTS[bar];
        if (wEra === 1) { if (s === 0 || s === 8) mTone(t, 110, 0.22, "sine", 0.8, mus.bus, 0.33); if (s % 4 === 3) mNoise(t, 0.04, 5000, "highpass", 0.15, mus.bus); if (s % 4 === 0) mTone(t, [r, r * 1.26, r * 1.5, r * 1.26][(s / 4) | 0], 0.2, "triangle", 0.2, mus.bus); mus.step++; mus.next += SP * (s % 2 ? 0.8 : 1.2); continue; }
        if (s % 4 === 0) mTone(t, 130, 0.2, "sine", 0.9, mus.bus, 0.33);
        if (s % 4 === 2) mNoise(t, 0.05, 7000, "highpass", 0.22, mus.bus);
        if (s === 4 || s === 12) mNoise(t, 0.14, 1600, "bandpass", 0.4, mus.bus);
        if (s % 2 === 0) mTone(t, s % 4 === 0 ? r : r * 2, 0.11, "sawtooth", 0.16, mus.bus);
        if (s === 3 || s === 11) [1, 1.26, 1.5].forEach(m => mTone(t, r * 4 * m, 0.18, "square", 0.035, mus.bus));
        mus.step++; mus.next += SP; } }, 90);
  }
  if (Math.abs(level - mus.lv) > 0.02) { mus.lv = level; const t = ctx.currentTime; mus.g.gain.setTargetAtTime(level * 0.28, t, 0.3); mus.lp.frequency.setTargetAtTime(300 + level * level * 1500, t, 0.3); }
}
export function boom(level) { if (!ctx || !on || ctx.state !== "running" || level < 0.05) return; mNoise(ctx.currentTime, 0.5, 160, "lowpass", 0.9 * level, master); mNoise(ctx.currentTime + 0.05, 0.6, 2500, "bandpass", 0.12 * level, master); }

// ===================== regen (fase 5): ruis met laagdoorlaat, niveau 0..1 =====================
let rainNode = null;
export function rainSound(level) {
  if (!ctx || !on || ctx.state !== "running") { if (rainNode && (!on)) rainNode.g.gain.value = 0; return; }
  if (loop(ctx, master, "regen", level < 0.01 ? 0 : level * 0.6)) { if (rainNode && rainNode.lv) { rainNode.lv = 0; rainNode.g.gain.setTargetAtTime(0, ctx.currentTime, 0.4); } return; }   // V5: opname (Berlijn, een open raam aan straat)
  if (!rainNode) {
    if (level < 0.01) return;
    const n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.002 ? 3 : 1);
    const s = ctx.createBufferSource(); s.buffer = b; s.loop = true;
    const fl = ctx.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = 1300;
    const g = ctx.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(master); s.start();
    rainNode = { s, g, lv: 0 };
  }
  if (Math.abs(rainNode.lv - level) > 0.01) { rainNode.lv = level; rainNode.g.gain.setTargetAtTime(level * 0.16, ctx.currentTime, 0.4); }
}
// D1: tik per letter in een gesprek (eigen toon per figuur); stil als het geluid uit staat
export function tick(hz, v = 1) { if (!on || !ctx || ctx.state !== "running") return; noise(0.018, { f: hz * 4, q: 3, g: 0.06 * v }); tone(hz, 0.03, { type: "square", g: 0.018 * v }); }

// ===================== Q6 · STEMMEN, VOETSTAPPEN, MENU'S =====================
// Instelling: akte-voice = murmur (standaard: gebrabbel per figuur) | spoken (browserstem voor de vijf hoofdfiguren) | off
let voiceMode = "murmur";
try { voiceMode = localStorage.getItem("akte-voice") || "murmur"; } catch (e) { }
export function voiceSetting() { return voiceMode; }
export function setVoice(v) { voiceMode = v; try { localStorage.setItem("akte-voice", v); } catch (e) { } if (v !== "spoken") speakStop(); }
export const VOICE_NEXT = { murmur: "spoken", spoken: "off", off: "murmur" };

// gebrabbel: een korte „lettergreep“ per klinker: zaagtand op de toonhoogte van de figuur door een formantfilter per klinker
const FORM = { a: 850, e: 1700, i: 2300, o: 620, u: 420, y: 1900, ä: 1500, ö: 1300, ü: 1800 };
export function murmur(vo, ch, v = 1) {
  if (!on || !ctx || ctx.state !== "running" || voiceMode === "off" || !vo) return;
  const c = ctx, lc = ch.toLowerCase(), f = FORM[lc]; if (!f) return;
  const t0 = c.currentTime, d = (vo.d || 0.07) * (0.85 + Math.random() * 0.3), p = vo.p * (0.9 + Math.random() * 0.2);
  const o = c.createOscillator(); o.type = vo.w || "sawtooth"; o.frequency.setValueAtTime(p, t0); o.frequency.linearRampToValueAtTime(p * (vo.bend || 0.94), t0 + d);
  const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = f * (vo.f || 1); bp.Q.value = 3.5;
  const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3200;
  const g = c.createGain(); const lv = 0.11 * v * (vo.g || 1);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(lv, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t0 + d);
  o.connect(bp); bp.connect(lp); lp.connect(g); g.connect(master); o.start(t0); o.stop(t0 + d + 0.02);
}

// browserstem (TTS) voor de vijf hoofdfiguren; Brits Engels als dat er is
let voices = [];
function loadVoices() { try { voices = speechSynthesis.getVoices() || []; } catch (e) { voices = []; } }
try { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; } catch (e) { }
export function canSpeak() { return typeof window !== "undefined" && "speechSynthesis" in window; }
function pickVoice(fem) {
  if (!voices.length) loadVoices();
  const en = voices.filter(v => /^en/i.test(v.lang)); if (!en.length) return null;
  const gb = en.filter(v => /GB/i.test(v.lang)); const pool = gb.length ? gb : en;
  const femRe = /female|woman|kate|serena|stephanie|fiona|moira|karen|samantha|victoria|susan|martha/i, maleRe = /male|daniel|arthur|oliver|george|rishi|gordon|fred|alex|tom/i;
  return pool.find(v => (fem ? femRe : maleRe).test(v.name)) || pool[0];
}
export function speak(txt, sp) {
  if (!on || voiceMode !== "spoken" || !sp || !canSpeak()) return false;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(txt.replace(/[‘’]/g, "'").replace(/[„“”]/g, '"').replace(/…/g, "..."));
    const v = pickVoice(sp.fem); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "en-GB";
    u.pitch = sp.pitch || 1; u.rate = sp.rate || 1; u.volume = 0.9;
    speechSynthesis.speak(u); return true;
  } catch (e) { return false; }
}
export function speakStop() { try { if (canSpeak()) speechSynthesis.cancel(); } catch (e) { } }

// voetstappen: steen of binnenvloer, iets anders per voet
let footL = false;
export function step(soft = false, v = 1) {
  if (!on || !ctx || ctx.state !== "running") return;
  if (R1(soft ? "wood" : "stone", { g: (soft ? 0.16 : 0.2) * v, rate: 0.93 + Math.random() * 0.14 })) return;
  footL = !footL;
  noise(0.06, { f: soft ? 300 : 900 + (footL ? 0 : 120), q: 1.2, g: (soft ? 0.12 : 0.09) * v, type: "bandpass", decay: 0.06 });
  noise(0.03, { f: 180, q: 0.7, g: 0.12 * v, type: "lowpass", decay: 0.03 });
}
// menu's: een kaartje schuift in beeld, een map gaat open, een knop
sfx.card = () => { if (R1("paper", { g: 0.22, i: 1 })) return; noise(0.14, { f: 2600, q: 0.6, g: 0.07, type: "bandpass", decay: 0.12 }); noise(0.05, { f: 500, g: 0.06, at: 0.1, type: "lowpass" }); };
sfx.folder = () => { if (R1("paper", { g: 0.32, i: 0 })) return; noise(0.22, { f: 900, q: 0.5, g: 0.09, type: "bandpass", decay: 0.2 }); noise(0.05, { f: 300, g: 0.12, at: 0.18, type: "lowpass" }); };
sfx.soft = () => { noise(0.02, { f: 1800, q: 2, g: 0.06 }); };
// een knop (Continue e.d.): een vinger op papier, geen stempel (melding Sam 22 dec: de bonk was te hard)
sfx.press = () => { noise(0.05, { f: 1500, q: 0.7, g: 0.055, decay: 0.045 }); noise(0.03, { f: 420, q: 0.7, g: 0.05, type: "lowpass", at: 0.012 }); };
sfx.unfold = () => { if (R1("paper", { g: 0.4, i: 2 })) return; for (let i = 0; i < 3; i++) noise(0.12, { f: 3500 - i * 700, q: 0.5, g: 0.06, at: i * 0.09, type: "bandpass" }); };
sfx.toast = () => { tone(988, 0.06, { type: "triangle", g: 0.03 }); };
sfx.tram = () => { if (R1("tram", { g: 0.09, lp: 420, max: 11 })) return; noise(3.2, { f: 150, q: 0.5, g: 0.05, type: "lowpass", decay: 3.2 }); };   // een tram in de verte: alleen gerommel (de bel piepte steeds, melding Sam 22 dec)
sfx.clock = () => { if (R1("tick", { g: 0.07 })) return; noise(0.015, { f: 3200, q: 4, g: 0.05 }); };
// V5: geluiden die er alleen als opname zijn, met een klik of niets als terugval
sfx.key = () => { if (!R1("key", { g: 0.3, rate: 0.96 + Math.random() * 0.08 })) sfx.type(1); };
sfx.ding = () => { if (R1("bell", { g: 0.22 })) R1("carriage", { g: 0.3, at: 0.35 }); };
sfx.hook = () => { if (!R1("hook", { g: 0.5 })) sfx.click(); };   // hoorn van de haak
sfx.hang = () => { if (!R1("hang", { g: 0.5 })) sfx.click(); };   // hoorn erop
sfx.house = () => { if (!R1("doorin", { g: 0.38, rate: 0.97 + Math.random() * 0.06 })) sfx.drawer(); };   // een huisdeur (sfx.door is de schuifdeur van trein en tram)
sfx.coal = () => { if (!R1("coal", { g: 0.4 })) sfx.paper(); };
sfx.shred = () => { if (!R1("shred", { g: 0.45 })) sfx.type(2); };
sfx.tramNear = v => { if (v > 0.03) R1("tram", { g: 0.42 * v, lp: 1500 }); };   // de tram rijdt langs je (opname: S-Bahnhof Greifswalder Straße)
