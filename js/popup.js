// ===================== RPG-pop-ups (wens Sam, 16 dec) =====================
// Korte, geanimeerde meldingen voor momenten die ertoe doen: een nieuwe informant, een nieuwe of gesloten Vorgang, een spoor,
// een vaardigheidspunt, een onderscheiding. Ze staan in een rij en wachten tot er geen gesprek, kaartje, 3D-actie of film open is.
// Eigen vorm: een dossierkaart die binnenschuift, met een stempel die erop neerkomt. Blokkeert niets; tikken = sluiten (of openen).
// popup({ k, kicker, title, sub, stamp, go })   k = im | lost | quest | done | clue | skill | medal
import { sfx } from "./audio.js";
import { dayCardBusy } from "./daycard.js";
import { S, esc, world } from "./state.js";

const ICON = {
  im: '<circle cx="12" cy="8" r="4.2"/><path d="M3.5 21c.6-5 4-7.5 8.5-7.5s7.900 2.500 8.500 7.500z"/>',
  lost: '<circle cx="12" cy="8" r="4.2"/><path d="M3.5 21c.6-5 4-7.5 8.5-7.5s7.900 2.500 8.500 7.500z"/><path class="x" d="M3 3l18 18"/>',
  badge: '<circle cx="12" cy="12" r="8"/><path d="M12 7v10M7 12h10"/>',
  quest: '<path d="M3 5h7l2 2.500h9V20H3z"/>',
  done: '<path d="M3 5h7l2 2.500h9V20H3z"/><path class="x" d="M7.500 13.500l3.200 3.200 6-6.500"/>',
  clue: '<circle cx="10" cy="10" r="6.200" class="o"/><path class="o" d="M14.800 14.800L21 21"/>',
  skill: '<path d="M12 2.500l2.800 6.300 6.700.7-5 4.600 1.400 6.700L12 17.400 6.100 20.800l1.400-6.700-5-4.600 6.700-.7z"/>',
  medal: '<path d="M7 2h10l-3 7h-4z"/><circle cx="12" cy="15" r="6"/>',
};
const SND = { im: "good", lost: "bad", quest: "paper", done: "good", clue: "type", skill: "good", medal: "fanfare", badge: "paper" };
const q = []; let cur = null, hideT = 0;

const el = () => { let e = document.getElementById("popup"); if (!e) { e = document.createElement("div"); e.id = "popup"; e.setAttribute("role", "status"); document.body.appendChild(e); } return e; };
const has = (id, c = "open") => { const e = document.getElementById(id); return !!e && e.classList.contains(c); };
const busy = () => !S || dayCardBusy() || has("modal") || has("sheet") || has("plan") || has("title") || has("kader") || has("toast", "show") || has("flash", "show") || document.hidden || document.body.classList.contains("ops") || document.body.classList.contains("film") || (world && world.inFilm && world.inFilm());

export function popup(o) {
  if (!S || !o || !o.title) return;
  if (cur && cur.k === o.k && cur.title === o.title || q.some(x => x.k === o.k && x.title === o.title)) return;   // niet dubbel
  if (o.first) q.unshift({ ...o, run: S.seed }); else q.push({ ...o, run: S.seed }); if (q.length > 6) q.splice(0, q.length - 6);
}
function hide() { const e = el(); e.classList.remove("on"); clearTimeout(hideT); hideT = 0; setTimeout(() => { cur = null; }, 260); }
function show(o) {
  cur = o; o.at = Date.now(); const e = el();
  e.className = "pk-" + o.k;
  e.innerHTML = `<button class="pcard"><span class="pic"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[o.k] || ICON.quest}</svg></span><span class="ptx"><small>${esc(o.kicker || "")}</small><b>${esc(o.title)}</b>${o.sub ? `<span>${esc(o.sub)}</span>` : ""}</span>${o.stamp ? `<i class="pst">${esc(o.stamp)}</i>` : ""}<u class="pbar"></u></button>`;
  void e.offsetWidth; e.classList.add("on");
  const s = sfx[SND[o.k]]; if (s) s(); if (o.stamp) setTimeout(() => { if (cur === o) sfx.stamp(); }, 420);
  e.firstChild.onclick = () => { hide(); if (o.go) o.go(); };
  hideT = setTimeout(hide, o.ms || 3600);
}
setInterval(() => {
  if (cur) { if (has("modal") || has("sheet") || has("plan") || document.body.classList.contains("ops")) { const c = cur; if (hideT) { hide(); if (Date.now() - c.at < 1200) q.unshift(c); } } return; }   // opzij voor een gesprek; alleen opnieuw als je hem nauwelijks zag
  while (q.length && S && q[0].run !== S.seed) q.shift();   // van een vorig spel
  if (q.length && !busy()) show(q.shift());
}, 300);
