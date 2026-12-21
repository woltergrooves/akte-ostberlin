// ===================== B1c: gesprekken op hun plek (wens Sam 10 dec) =====================
// Vóór een gesprek gaat de wereld naar de plek waar het speelt: thuis = de flat (interieur), kantoor = het kantoor,
// een plek uit PLACES = de wijk op straatniveau bij die plek, of een eigen interieur (trappenhuis, kelder, flat 3).
// Een kaartje kan `scene` zetten: "office" | "home" | "<plek>" | { ix: kind, bid }. Anders volgt de plek uit de Vorgang-stap.
import { PLACES } from "./quest.js";
import { qStepOf, stAt } from "./qengine.js";
import { IX, enterInterior } from "./interior.js";
import { setMode } from "./ui.js";
import { S, world } from "./state.js";

const HOME = { ix: "flat", bid: "kollwitz" };

export function sceneFor(e, q) {
  const es = e && (typeof e.scene === "function" ? e.scene(S) : e.scene);   // B4: plek kan van de save afhangen
  if (es) return es === "home" ? HOME : es;
  const st = q && q.src === "quest" && q.qid && qStepOf(q.qid);
  if (st) {
    if (st.office) return "office";
    const at = stAt(st);
    if (at === "home") return HOME;
    if (at) return at;
  }
  if (e && e.via === "gezin") return HOME;
  return null;
}

// zet de wereld klaar en roep dan fn aan (na een korte pauze, zodat het beeld er is)
let busy = false;   // tijdens de overgang: een tweede aanroep (strook, aankomst) negeren
const later = fn => { busy = true; setTimeout(() => { busy = false; fn(); }, 450); };
export const staging = () => busy;
// een overgang buiten stage() om (naar huis voor het avondeten): zelfde slot, zodat een tweede tik niets start
export const holdFor = (ms, fn) => { if (busy) return setTimeout(() => holdFor(ms, fn), 200); busy = true; setTimeout(() => { busy = false; fn(); }, ms); };
// Controleronde: is het scherm bezet? (overgang naar een plek, een gesprek, een kaartje dat een antwoord wil, een 3D-actie)
// Zolang dat zo is, start de strook niets nieuws: anders sloot een tweede tik het gesprek dat net openging en begon het opnieuw.
export const engaged = () => { const m = document.querySelector("#modal"); return busy || document.body.classList.contains("prolog") || !!(world && world.acting && world.acting()) || document.body.classList.contains("ops") || !!(m && m.classList.contains("open") && (m.classList.contains("k-talk") || m.dataset.lock === "1")); };
export function stage(sc, fn) {
  if (busy) return;
  if (!sc || !world) return fn();
  try {
    if (sc === "office") {
      if (world.getMode() === "office") return fn();
      setMode("office"); return later(fn);
    }
    if (typeof sc === "object" && sc.ix) {
      if (IX && IX.kind === sc.ix && (IX.bid || null) === (sc.bid || null) && !sc.op) return fn();
      enterInterior(sc.ix, sc.bid || null, sc.op ? { op: sc.op } : null); return later(fn);
    }
    const pl = PLACES[sc]; if (!pl) return fn();
    if (world.place && world.place()) world.setPlace(null);   // X4
    const P = world._pl(), near = world.getMode() === "district" && Math.hypot(P.x - pl.x, P.z - pl.z) < 6;
    if (near) return fn();
    setMode("district"); if (world.setWalking) world.setWalking(true);
    P.x = pl.x + 1.4; P.z = pl.z + 1.4;
    return later(fn);
  } catch (err) { console.warn("scene", err); return fn(); }
}
