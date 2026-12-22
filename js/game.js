// ===================== AKTE: START =====================
// Ingang van de game: koppelt de modules, start de 3D-wereld en de titel. De rest staat in:
// state.js (spelstaat S, helpers, opslaan) · turn.js (maandverloop, briefing) · rules.js (gebeurtenissen, acties, maand afsluiten)
// ending.js (einde) · qengine.js (quest-motor) · dienstbuch.js (Dienstbuch + gids) · ui.js (balk, sheet/modal, personen, gebouwen)
// kartei.js (kartotheek, inbox, Kaderakte) · wijk.js (wijk, verhoor) · interior.js (binnenruimtes, Treff, kantoor) · map.js (vrije tijd, stadsplan, minikaart)
import "./ding.js";   // E3: aankruisen en stempelen
import { lifeIntro } from "./leven.js";
import { castCard, onDoor } from "./residents.js";
import { startPlaytime } from "./playtime.js";
import { streetCard } from "./streetlife.js";
import { ubahnTap } from "./ubahn.js";
import { alexTap } from "./alexlife.js";
import { tripTap } from "./triplife.js";
import { STORY } from "./events.js";
import { MOLE_STORY } from "./mole.js";
import { createWorld } from "./world.js";
import { loadModels, loadLater } from "./assets.js";
import { unlock as unlockAudio } from "./audio.js";
import { startDirector } from "./music.js";
import { coachStep, openDienstbuch, showIntro } from "./dienstbuch.js";
import { startEinweisung } from "./einweisung.js";
import { handbook, leaveInterior, newspaperTap, onInterior, pinboardView, radioTap, strongboxView } from "./interior.js";
import { phoneTap } from "./kartei.js";
import { goAerial, miniTick, openPlan } from "./map.js";
import { qActive, qStepOf, questDo } from "./qengine.js";
import { $, FRESH, S, clearSave, save, setWorld, world } from "./state.js";
import { clipTap, newGame } from "./turn.js";
import { back, bar, closeModal, closeSheet, confirmEnd, openBuilding, setMode, sheet, showTitle, toast, viewPref } from "./ui.js";
import { walkerCard } from "./wijk.js";
import { endDay } from "./clock.js";
import { engaged } from "./scene.js";
import { chapterFilm } from "./prolog.js";   // R1: elke Akte begint met een korte film

// R5: de scènes van het mol-mysterie bij de verhaalscènes voegen
Object.entries(MOLE_STORY).forEach(([k, a]) => (STORY[k] = STORY[k] || []).push(...a));
// ===================== START =====================
let edgeT = 0;
async function boot() {
  // laadscherm: modellen ophalen (fase 2)
  const ld = $("#loader"), bar = $("#loader .lbar i"), pct = $("#loader .lpct");
  const models = await loadModels(f => { const p = Math.round(f * 100); bar.style.width = p + "%"; pct.textContent = String(p).padStart(3, "0") + " %"; });
  ld.classList.add("done"); setTimeout(() => ld.remove(), 450); loadLater(models);   // E7
  setWorld(createWorld($("#stage"), {
    onOffice: k => {
      if (!S || S.over) return;
      if (k === "wijk") { setMode("district"); return openPlan(); }
      if (k === "telefoon") return phoneTap();
      if (k === "dossiers") { let done = false; const go = () => { if (!done) { done = true; openDienstbuch("post"); } }; setTimeout(go, 1600); return world.act("openFile", go); }  // F4: vangnet als de handanimatie blijft hangen
      if (k === "onderzoek") return openDienstbuch("akten", "case");
      if (k === "kartotheek") return world.act("drawer", () => openDienstbuch("akten", "people"));
      if (k === "gezin") return openDienstbuch("akte", "family");
      if (k === "kalender") return openDienstbuch("akte", "targets");
      if (k === "typemachine") { const tq = qActive().find(d => (qStepOf(d.id) || {}).office); return tq ? questDo(tq.id) : confirmEnd(); }
      if (k === "radio") return radioTap();
      if (k === "krant") return newspaperTap();
      if (k === "knipsel") return clipTap();
      if (k === "kassette") return sheet(strongboxView);
      if (k === "prikbord") return sheet(pinboardView);
      if (k === "boek") return handbook("regels");
    },
    onBuilding: id => { if (S && !S.over) { if (id.startsWith("c:") && (ubahnTap(id.slice(2)) || alexTap(id.slice(2)) || tripTap(id.slice(2)))) return; if (id === "c:street") streetCard(); else if (id.startsWith("c:")) castCard(id.slice(2)); else openBuilding(id); } },
    onDoor: i => onDoor(i),
    onEdge: () => { const n = Date.now(); if (n - edgeT < 20000) return; edgeT = n; toast("From here on it is another Kreisdienststelle's district. They are particular about that."); },   // W1b
    onInterior: k => onInterior(k),
    onWalker: i => { if (S && !S.over) walkerCard(i); },
    onQuest: id => { if (S && !S.over) questDo(id); },
    canIdle: () => !!S && !S.over && !$("#modal").classList.contains("open") && !$("#sheet").classList.contains("open") && !$("#title").classList.contains("open") && !$("#kader")?.classList.contains("open"),
  }, models));
  world.setWalking(viewPref() === "walk");
  $("#sheetClose").onclick = closeSheet; $("#sheetBack").onclick = back;
  // Controleronde: een tik naast het kaartje gooide het kaartje weg zonder dat de knop liep (avondeten zonder dat de dag eindigde,
  // een Skat-avond of Stelle 12 halverwege afgebroken). Nu: één knop = die knop; anders „Not yet“ als die er is; anders blijft het staan.
  $("#modal").onclick = e => {
    const m = $("#modal"); if (e.target.id !== "modal" || m.dataset.lock) return;
    const bs = [...m.querySelectorAll("button")].filter(b => !b.disabled && !b.hidden && b.offsetParent !== null && !b.classList.contains("more"));
    if (!bs.length) return closeModal();
    // meer knoppen: alleen een knop die niets beslist (Not yet, Walk on, OK, Close …); staat die er niet, dan moet je kiezen
    const neutral = b => /^(ok|walk on|close|close the file|close the folder|not now|not yet|good night|back|hang up|leave it parked)$/i.test((b.textContent || "").trim());
    const pick = bs.length === 1 ? bs[0] : bs.find(b => b.id === "n" || b.id === "no") || bs.find(b => b.id === "nx" && neutral(b)) || null;
    if (pick) pick.click();
  };
  // controleronde: de onderbalk doet niets terwijl het scherm bezet is (overgang naar een plek, gesprek)
  $("#navOffice").onclick = () => { if (engaged()) return; closeSheet(); setMode("office"); };
  $("#navWijk").onclick = () => { if (engaged()) return; closeSheet(); goAerial(); };
  $("#navDb").onclick = () => { if (!engaged()) openDienstbuch(); };
  $("#navEnd").onclick = () => { if (!engaged()) endDay(); };
  $("#coach").onclick = () => { if (coachStep && coachStep.go) coachStep.go(); };
  $("#leave").onclick = leaveInterior;
  document.addEventListener("pointerdown", unlockAudio, { once: true });
  startDirector();   // Q6c: muziek en omgeving
  startEinweisung();   // 22 dec: tutorial en namen in kamers
  startPlaytime();   // 6c: onzichtbare speeltijdteller
  let fresh = null; try { fresh = sessionStorage.getItem(FRESH); sessionStorage.removeItem(FRESH); } catch (e) { }
  if (fresh !== null) { let mods = [], ch = 1, o = {}; try { const f = JSON.parse(fresh) || []; if (Array.isArray(f)) mods = f; else { mods = f.mods || []; ch = f.ch || 1; o = { lv: f.lv, free: !!f.free }; } } catch (e) { } clearSave(); newGame(mods, ch, o); save(); const go = () => { setMode(S.civ ? "district" : "office"); lifeIntro(showIntro); }; if (o.free) go(); else chapterFilm(ch, go); }
  else showTitle();
}
boot();
// Q8 · PWA: service worker (niet in de test-bot, en alleen via https of localhost)
if ("serviceWorker" in navigator && !navigator.webdriver && (location.protocol === "https:" || location.hostname === "localhost")) window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => { }));
setTimeout(miniTick, 1500);

export { boot };
