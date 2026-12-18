// ===================== 6c: ONZICHTBARE SPEELTIJDTELLER =====================
// Telt echte seconden per Akte en per soort bezigheid, voor de balans later (Q9). De speler ziet er niets van.
// S.play = { "<ch>": { <soort>: seconden } }; over alle spellen heen ook in localStorage `akte-play-v1` (blijft na een nieuw spel).
// Telt niet als het tabblad verborgen is, op het titelscherm, na het einde, of als er 90 s niets is aangeraakt (weggelegd).
// Bekijken: in de console `aktePlay()` (deze save) of `aktePlay(true)` (alle spellen). De bot leest S.play.
import { $, S } from "./state.js";

const KEY = "akte-play-v1", STEP = 5, IDLE = 90;
let last = Date.now(), lastIn = Date.now(), timer = null;

// wat doet de speler nu? Volgorde = voorrang.
export function activity() {
  const b = document.body, m = $("#modal");
  if (b.classList.contains("ops")) return "ops";                                   // 3D-acties: schaduwen, zoeken, luisteren, klusjes
  if (m && m.classList.contains("open")) return m.classList.contains("k-talk") ? "talk" : "card";   // gesprekken / kaartjes en spelletjes in een modal
  if (b.classList.contains("sheet-open")) return "book";                           // Dienstbuch, kartotheek, dossiers
  if ($("#kader")?.classList.contains("open")) return "book";
  if (S && S.trip) return "trip";                                                  // U-Bahn, Alex, Karl-Marx-Allee, Bornholmer
  const md = b.dataset.mode;
  if (md === "interior") return "inside";
  if (md === "office") return "office";
  if (md === "district") return "district";
  return "other";
}
function add(o, k, s) { o[k] = Math.round(((o[k] || 0) + s) * 10) / 10; }
function tick() {
  const now = Date.now(), dt = Math.min(STEP * 2, (now - last) / 1000); last = now;
  if (document.hidden || !S || S.over || $("#title")?.classList.contains("open") || $("#loader")) return;
  if ((now - lastIn) / 1000 > IDLE) return;
  const k = activity(), ch = String(S.ch || 1);
  const P = (S.play ||= {}); add((P[ch] ||= {}), k, dt); add(P[ch], "all", dt);
  try { const G = JSON.parse(localStorage.getItem(KEY) || "{}"); add((G[ch] ||= {}), k, dt); add(G[ch], "all", dt); localStorage.setItem(KEY, JSON.stringify(G)); } catch (e) { }
}
export function startPlaytime() {
  if (timer) return;
  ["pointerdown", "keydown", "touchstart", "wheel"].forEach(t => document.addEventListener(t, () => { lastIn = Date.now(); }, { passive: true, capture: true }));
  document.addEventListener("visibilitychange", () => { last = Date.now(); });
  timer = setInterval(tick, STEP * 1000);
  globalThis.aktePlay = all => report(all);
}
const mm = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
export function report(all) {
  let P = S && S.play || {}; if (all) { try { P = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { P = {}; } }
  const rows = []; Object.keys(P).sort().forEach(ch => Object.entries(P[ch]).sort((a, b) => b[1] - a[1]).forEach(([k, s]) => rows.push({ akte: ch, soort: k, min: mm(s) })));
  if (globalThis.console && console.table) console.table(rows);
  return P;
}
