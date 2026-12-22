// E3 · dingen in plaats van knoppen. Wat je kiest kruis je aan met potlood, wat je afsluit stempel je.
// Eén luisteraar voor het hele spel: de tik wordt even vastgehouden, je ziet het kruis of het stempel, en dan gaat hij door.
import { sfx, unlock } from "./audio.js";
const PICK = ".ch, .act, .next", HOLD = 190;
let through = false, held = false;
const quiet = () => navigator.webdriver && !/[?&]tick/.test(location.search);
document.addEventListener("click", e => {
  if (through || quiet()) return;
  const b = e.target.closest && e.target.closest(PICK);
  if (!b || b.disabled || b.closest("#title, .k-talk, #prolog") || b.classList.contains("pick")) return;
  e.stopImmediatePropagation(); e.preventDefault();
  if (held) return;   // één keuze tegelijk: een tweede tik binnen de wachttijd telt niet (anders gingen ze allebei door)
  held = true;
  unlock();
  const stamp = b.classList.contains("next") && !b.classList.contains("ghost");
  b.classList.add("ticked"); try { stamp ? sfx.press() : sfx.pencil(); } catch (x) { }
  setTimeout(() => { held = false; b.classList.remove("ticked"); if (!b.isConnected) return; through = true; try { b.click(); } finally { through = false; } }, HOLD);
}, true);
