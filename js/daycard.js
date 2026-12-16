// ===================== Dagovergang (wens Sam, 16 dec) =====================
// Het beeld gaat dicht, het kalenderblad van gisteren scheurt af en de nieuwe dag ligt eronder. ±2,2 s, tikken = doorgaan.
// dayCard(van, naar, regels): van/naar = { wd, n, mon, red }. Staat er nog een kaartje van de oude dag open, dan wacht de overgang daarop;
// meer dagen achter elkaar worden één overgang (het oude blad blijft het eerste).
import { sfx } from "./audio.js";
import { esc } from "./state.js";

let wait = null, t1 = 0, t2 = 0;
const body = document.body, modalOpen = () => { const m = document.getElementById("modal"); return !!m && m.classList.contains("open"); };
const hold = () => modalOpen() || body.classList.contains("ops") || body.classList.contains("film");
const el = () => { let e = document.getElementById("daycard"); if (!e) { e = document.createElement("div"); e.id = "daycard"; e.setAttribute("role", "status"); e.onclick = close; body.appendChild(e); } return e; };
const leaf = (d, c) => `<div class="leaf ${c}${d.red ? " red" : ""}"><i>${esc(d.mon)}</i><b>${d.n}</b><span>${esc(d.wd)}</span></div>`;

function close() { clearTimeout(t1); clearTimeout(t2); const e = el(); if (!e.classList.contains("on")) return; e.classList.add("out"); t2 = setTimeout(() => { e.className = ""; e.innerHTML = ""; }, 320); }
function show(o) {
  clearTimeout(t1); clearTimeout(t2); const e = el(); e.className = "";
  e.innerHTML = `<div class="dcw"><div class="pad">${leaf(o.to, "new")}${leaf(o.from, "old")}</div><h2>${esc(o.head)}</h2>${o.lines.map(l => `<p>${esc(l)}</p>`).join("")}</div>`;
  void e.offsetWidth; e.classList.add("on");
  setTimeout(() => { if (e.classList.contains("on")) sfx.paper(); }, 480);
  t1 = setTimeout(close, 2300);
}
export function dayCard(from, to, head, lines = []) {
  const o = { from: wait ? wait.from : from, to, head, lines: lines.filter(Boolean) };
  if (hold()) { wait = o; return; }
  wait = null; show(o);
}
export const dayCardBusy = () => !!wait || el().classList.contains("on");
setInterval(() => { if (wait && !hold()) { const o = wait; wait = null; show(o); } }, 60);
