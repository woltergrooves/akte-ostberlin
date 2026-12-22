// ===================== V5 · OPNAMES =====================
// Echte geluiden (CC0, bron per geluid in CREDITS.md), geknipt met tools/snd/knip.py. Eén bestand met alle losse geluiden en drie lussen.
// audio.js vraagt hier eerst; is de opname er (nog) niet, dan speelt het oude, berekende geluid. Geladen na de eerste tik, nooit bij de start.
import { CUES, LOOPS } from "./opnamedata.js";

const dir = new URL("../assets/snd/", import.meta.url).href;
let buf = null, zero = 0, asked = false;
const decode = (c, a) => new Promise((ok, no) => { const p = c.decodeAudioData(a, ok, no); if (p && p.catch) p.catch(no); });
const grab = (c, name) => fetch(dir + name + ".mp3").then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(a => decode(c, a));
export function loadSnd(c) {
  if (asked || !c) return; asked = true;
  setTimeout(() => grab(c, "los").then(b => {
    // de ijktik: elke browser zet er zelf een stukje stilte voor
    const d = b.getChannelData(0), n = Math.min(d.length, b.sampleRate * 0.6 | 0); let m = 0, at = 0; for (let i = 0; i < n; i++) { const v = Math.abs(d[i]); if (v > m) { m = v; at = i; } }
    zero = at / b.sampleRate; buf = b;
  }).catch(() => { }), 1200);
}
export const hasSnd = name => !!(buf && CUES[name]);

// één geluid. o = { g: volume, rate, at: later (s), lp: laagdoorlaat (Hz), i: welke variant, max: hoogstens zo lang (s) }
const last = {};
export function rec(c, out, name, o = {}) {
  if (!hasSnd(name) || !c || c.state !== "running") return null;
  const L = CUES[name]; let i = o.i; if (i == null) { i = Math.floor(Math.random() * L.length); if (L.length > 1 && i === last[name]) i = (i + 1) % L.length; last[name] = i; }
  const [t, d] = L[i % L.length], s = c.createBufferSource(), g = c.createGain(), t0 = c.currentTime + (o.at || 0), rate = o.rate || 1, len = Math.min(d, (o.max || 99) * rate);
  s.buffer = buf; s.playbackRate.value = rate; g.gain.setValueAtTime(o.g ?? 0.5, t0);
  if (len < d) { g.gain.setValueAtTime(o.g ?? 0.5, t0 + len / rate * 0.7); g.gain.linearRampToValueAtTime(0.0001, t0 + len / rate); }
  if (o.lp) { const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp; s.connect(f); f.connect(g); } else s.connect(g);
  g.connect(out); s.start(t0, Math.max(0, zero + t - 0.001), len);
  return { stop() { try { g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, 0.04); s.stop(c.currentTime + 0.3); } catch (e) { } } };
}

// lussen: loop(c, uit, "kneipe", 0.4) zet of verandert het volume; 0 = weg. Geeft true zodra de opname er is.
const LP = {};   // naam → { buf, node, g, lv, busy }
export function loop(c, out, name, lv, lp) {
  const L = LP[name] || (LP[name] = { lv: 0 }); if (!c || c.state !== "running") return !!L.buf;
  if (!L.buf) { if (lv > 0 && !L.busy) { L.busy = true; grab(c, name).then(b => { L.buf = b; }).catch(() => { }); } return false; }
  if (L.ctx && L.ctx !== c) L.node = null;
  if (lv > 0 && !L.node) {
    const s = c.createBufferSource(), g = c.createGain(), [a, n] = LOOPS[name]; s.buffer = L.buf; s.loop = true; s.loopStart = a; s.loopEnd = a + n; g.gain.value = 0;
    if (lp) { const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = lp; s.connect(f); f.connect(g); } else s.connect(g);
    g.connect(out); s.start(0, a + Math.random() * n); L.node = s; L.g = g; L.ctx = c; L.lv = 0;
  }
  if (L.node && Math.abs(L.lv - lv) > 0.004) {
    L.lv = lv; L.g.gain.setTargetAtTime(lv, c.currentTime, 0.5);
    if (lv <= 0) { const n = L.node; L.node = null; setTimeout(() => { try { n.stop(); } catch (e) { } }, 2500); }
  }
  return true;
}
export function hushLoops() { for (const k in LP) { const L = LP[k]; if (L.node) { try { L.node.stop(); } catch (e) { } L.node = null; L.lv = 0; } } }
export const sndState = () => ({ los: !!buf, ijk: +zero.toFixed(3), lussen: Object.fromEntries(Object.entries(LP).map(([k, L]) => [k, L.node ? +L.lv.toFixed(3) : L.buf ? 0 : null])) });   // voor tests
