// ===================== F5.6: FORMULIER OP TIJD (form) =====================
// Een protocol als DOM-laag (geen 3D): de klok loopt (gecomprimeerde minuten), je vult de velden in met wat je in de
// bronnen ziet (notities, foto's). Fouten zijn geen game-over: een droge terechtwijzing en een slechtere beoordeling.
// def: { kicker, title, intro, notes: [regels], fields: [{ id, label, opts: [..], ok: index, no: "terechtwijzing" }],
//        start (minuten na middernacht), mins (zoveel minuten heb je), sec (echte seconden per minuut, standaard 5) }
// done({ right, n, late, wrong: [labels] })
import { modal, closeModal } from "./ui.js";
import { esc } from "./state.js";
import { sfx } from "./audio.js";

const hhmm = m => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}.${String(m % 60).padStart(2, "0")}`;

export function form(def, done) {
  const n = def.fields.length, pick = {}, sec = def.sec || 5, end = def.start + def.mins;
  let now = def.start, timer = null, over = false;
  const html = () => `<div class="kicker">${esc(def.kicker)}</div><h1>${esc(def.title)}</h1>
    <p class="fclock"><b id="fck">${hhmm(now)}</b> · due ${hhmm(end)}</p>
    ${def.intro ? `<div class="report">${esc(def.intro)}</div>` : ""}
    <div class="fnotes">${def.notes.map(l => `<div>${esc(l)}</div>`).join("")}</div>
    <div class="fform">${def.fields.map(f => `<div class="ffield"><div class="flab">${esc(f.label)}</div><div class="fopts">${f.opts.map((o, i) =>
      `<button class="fchip${pick[f.id] === i ? " on" : ""}" data-f="${f.id}" data-v="${i}">${esc(o)}</button>`).join("")}</div></div>`).join("")}</div>
    <p class="note" id="fleft">${n - Object.keys(pick).length} of ${n} fields empty</p>
    <button class="next" id="nx">Sign and submit</button>`;
  const mount = m => {
    m.querySelectorAll("[data-f]").forEach(b => b.onclick = () => {
      sfx.click(); pick[b.dataset.f] = +b.dataset.v;
      m.querySelectorAll(`[data-f="${b.dataset.f}"]`).forEach(x => x.classList.toggle("on", x === b));
      m.querySelector("#fleft").textContent = `${n - Object.keys(pick).length} of ${n} fields empty`;
    });
    m.querySelector("#nx").onclick = () => submit(false);
  };
  function tickClock() {
    if (over) return;
    const el = document.getElementById("fck");
    if (!el) { clearInterval(timer); return; }   // iemand anders sloot de modal
    now++; el.textContent = hhmm(now); el.parentNode.classList.toggle("late", now >= end - 2);
    if (now >= end) submit(true);
  }
  function submit(late) {
    if (over) return; over = true; clearInterval(timer);
    const wrong = def.fields.filter(f => pick[f.id] !== f.ok), right = n - wrong.length;
    const grade = late ? "Late" : right === n ? "In order" : right >= n - 2 ? "Corrections required" : "Returned";
    const lines = def.fields.map(f => pick[f.id] === f.ok ? `<div class="fok">■ ${esc(f.label)}: ${esc(f.opts[f.ok])}</div>`
      : `<div class="fno">□ ${esc(f.label)}: ${pick[f.id] == null ? "left empty" : esc(f.opts[pick[f.id]])}<small>${esc(f.no || `It was ${f.opts[f.ok]}.`)}</small></div>`).join("");
    const verdict = late ? (def.late || "The clock has had its say. The form goes up as it is, with a note about punctuality clipped to the front.")
      : right === n ? (def.good || "Every field correct. Nobody will ever mention it, which is the highest praise there is.")
      : (def.bad || "The form comes back with red ink in the margin. Red ink lasts longer than black.");
    sfx.paper && sfx.paper();
    modal(`<div class="kicker">${esc(def.kicker)}</div><h1>${grade}</h1><p class="note">${right} of ${n} correct · signed at ${hhmm(Math.min(now, end))}</p>
      <div class="fform res">${lines}</div><div class="result">${esc(verdict)}</div><button class="next" id="nx">Continue →</button>`,
      m => m.querySelector("#nx").onclick = () => { closeModal(); done({ right, n, late, wrong: wrong.map(f => f.label) }); }, { lock: true, kind: "note" });
  }
  modal(html(), mount, { lock: true, kind: "note" });
  timer = setInterval(tickClock, sec * 1000);
  return { stop: () => { over = true; clearInterval(timer); } };
}
