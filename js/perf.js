// Q8 · techniek: een lichtere stand voor oudere of trage toestellen (iPhone 8/X/11, oudere iPads).
// LITE = minder pixels, kleinere schaduwkaart, minder figuren op de Alexanderplatz. Aan via de instelling,
// via een gok bij het laden (oud iOS, weinig kernen/geheugen), of vanzelf als de wijk een tijd onder ±20 beelden per seconde blijft.
const K = "akte-lite";
function stored() { try { return localStorage.getItem(K); } catch (e) { return null; } }
function guess() {
  const v = stored(); if (v === "1" || v === "auto") return true; if (v === "0") return false;
  const ua = navigator.userAgent || "", ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const m = ua.match(/OS (\d+)_/), iosV = m ? +m[1] : 99, cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4;
  return (ios && iosV < 16) || cores <= 2 || mem <= 2;
}
export let LITE = guess();
export const liteSource = () => { const v = stored(); return v === "1" ? "on" : v === "0" ? "off" : v === "auto" ? "auto" : LITE ? "guess" : "off"; };
// G6 · Graphics: high / low / auto. auto = de gok bij het laden, en vanzelf naar low als de wijk te traag loopt.
export const gfxMode = () => { const v = stored(); return v === "1" ? "low" : v === "0" ? "high" : "auto"; };
export function cycleGfx() {
  const next = { auto: "high", high: "low", low: "auto" }[gfxMode()];
  if (next === "auto") { try { localStorage.removeItem(K); } catch (e) { } const was = LITE; LITE = guess(); if (was !== LITE) subs.forEach(f => { try { f(LITE); } catch (e) { } }); return next; }
  setLite(next === "low"); return next;
}
const subs = [];
export function onLite(fn) { subs.push(fn); }
export function setLite(on, how) {
  const was = LITE; LITE = !!on; try { localStorage.setItem(K, how === "auto" ? "auto" : on ? "1" : "0"); } catch (e) { }
  if (was !== LITE) subs.forEach(f => { try { f(LITE); } catch (e) { } });
}
// beelden per seconde, alleen gemeten als de pagina zichtbaar is en er niet net een ander scherm opende
let t0 = 0, n = 0, low = 0;
export function fpsTick(active) {
  if (LITE || stored() === "0" || navigator.webdriver) return;   // de test-bot draait in software: niet meten
  const now = performance.now(); if (!active || document.hidden) { t0 = 0; n = 0; return; }
  if (!t0) { t0 = now; n = 0; return; }
  n++; const s = (now - t0) / 1000; if (s < 5) return;
  const fps = n / s; t0 = now; n = 0;
  if (fps < 20) { if (++low >= 2) setLite(true, "auto"); } else low = 0;
}
