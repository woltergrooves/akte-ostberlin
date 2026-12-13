// Q3a · De lijst van 7 oktober 1989 (Q34-OPZET.md)
// Een stapel karteikaarten onder tijdsdruk: per kaart Zuführen / Beobachten / Streichen.
// Echte klok (75 s = 16.00–17.00); zonder klok bij *Simple missions* of in de test-bot.
// Uitkomst in S.tunnel.list89 = { by, took: [namen], watch: [...], struck: [...], jens, im }.
import { Bd, P, S, addLog, esc, clamp, setEvCtx } from "./state.js";
import { applyE, chips } from "./rules.js";
import { closeModal, modal, refresh } from "./ui.js";
import { simpleMissions } from "./ops.js";
import { nr9Add } from "./talk.js";
import { sfx } from "./audio.js";

const SECS = 75;
const STAMP = {
  take:  { de: "ZUFÜHREN",   en: "Take in tonight" },
  watch: { de: "BEOBACHTEN", en: "Watch" },
  strike:{ de: "STREICHEN",  en: "Strike off" },
};
const clockOff = () => simpleMissions() || navigator.webdriver;
const hhmm = f => { const m = Math.min(60, Math.floor(f * 60)); return m >= 60 ? "17:00" : `16:${String(m).padStart(2, "0")}`; };
const addr = p => { const b = Bd(p.home); return b ? b.name.replace(/\.$/, "") : "Prenzlauer Berg"; };
const volsKnown = () => ["vol4", "vol5", "vol6"].some(id => (S.quests[id] || {}).done);

// de stapel: dikste dossiers, eigen IM, de vrijwilligers, als laatste Jens
function deck() {
  const cards = S.people.filter(p => p.status === "vrij" && !p.secretIM && p.pages >= 8).sort((a, b) => b.pages - a.pages).slice(0, 5)
    .map(p => ({ id: p.id, name: p.name, sub: `${addr(p)} · ${p.pages} pages`, note: p.log.length ? p.log.slice(-2) : ["Nothing new since the file was opened."], stamps: ["take", "watch", "strike"] }));
  const im = S.people.filter(p => p.status === "im").sort((a, b) => (b.risk || 0) - (a.risk || 0))[0];
  if (im) cards.splice(Math.min(2, cards.length), 0, { id: im.id, im: true, name: im.name, sub: `${addr(im)} · IM „${im.code}“`,
    note: ["Reported from inside the church on 2 October.", "Pencil, not your hand: ‘A regular. Regulars who are never taken stand out.’"], stamps: ["take", "watch", "strike"] });
  if (volsKnown()) cards.push({ id: "vols", name: "Frau Grabowski and Herr Mundt", sub: "Pensioners · Kollwitzplatz, the bench",
    note: ["Seen outside the Gethsemanekirche on 4 October with a thermos and a notebook.", "Contents of the notebook: unknown."], stamps: ["take", "watch", "strike"] });
  cards.push({ id: "jens", jens: true, name: "Jens", sub: "Your son", fuchs: "Gethsemanekirche, 2.10., 18.40, with candle. Watch? — F.", note: [], stamps: ["watch", "strike"] });
  return cards;
}

// de werktafel: kaart voor kaart, klok loopt
function listDesk(done) {
  const cards = deck(); const out = {}; let i = 0; const t0 = Date.now(); const timed = !clockOff(); let tm = null, over = false;
  const left = () => timed ? Math.max(0, 1 - (Date.now() - t0) / 1000 / SECS) : 1;
  const finishDesk = late => { if (over) return; over = true; clearInterval(tm);
    cards.forEach(c => { if (!out[c.id]) out[c.id] = c.jens ? "watch" : "take"; });   // Fuchs vult in wat open staat
    apply(cards, out, late ? "late" : "you"); closeModal(); summary(cards, out, late, done); };
  const draw = () => {
    const c = cards[i];
    modal(`<div class="stamp">LISTE</div><div class="kicker">7 October 1989 · <b id="l89clk">${timed ? hhmm(1 - left()) : "16:00"}</b>${timed ? "" : " · no clock"} · card ${i + 1} of ${cards.length}</div>
      <h1>${esc(c.name)}</h1><div class="result">${esc(c.sub)}${c.note.length ? "\n\n" + c.note.map(esc).join("\n") : ""}</div>
      ${c.fuchs ? `<div class="result" style="color:#2e7d32">${esc(c.fuchs)}</div>` : ""}
      <div class="choices">${c.stamps.map(k => `<button class="ch" data-s="${k}"><b>${STAMP[k].de}</b><span>${STAMP[k].en}</span></button>`).join("")}</div>`,
      m => m.querySelectorAll("[data-s]").forEach(b => b.onclick = () => { if (over) return; out[c.id] = b.dataset.s; sfx.stamp(); i++; if (i >= cards.length) finishDesk(false); else draw(); }),
      { lock: true });
  };
  if (timed) tm = setInterval(() => { const el = document.getElementById("l89clk"); if (el) el.textContent = hhmm(1 - left()); if (left() <= 0) finishDesk(true); }, 250);
  draw();
}

// gevolgen per kaart
function apply(cards, out, by) {
  const L = { by, took: [], watch: [], struck: [], jens: out.jens, im: null };
  let g = 0, c = 0, fu = 0;
  cards.forEach(k => {
    const s = out[k.id];
    (s === "take" ? L.took : s === "watch" ? L.watch : L.struck).push(k.name);
    if (k.jens) { if (s === "strike") { fu += 5; nr9Add({ p: "fuchs", k: "list89", t: "1989. 7 October. Fuchs put Jens on your list in green ink. You struck him off. He noticed." }); } return; }
    if (k.id === "vols") { if (s === "take") { S.fates.vols89 = "taken"; c -= 2; } return; }
    const p = P(k.id); if (!p) return;
    if (k.im) { L.im = s; p.risk = clamp((p.risk || 0) + (s === "take" ? -20 : s === "strike" ? 10 : 0), 0, 100);
      if (s === "take") { addLog(p, "Taken in on 7 October 1989, as cover"); c -= 2; } return; }
    if (s === "take") { p.pages += 10; addLog(p, "Taken in on 7 October 1989 (your list)"); g += 1; c -= 2;
      S.fates[p.id] = "Was taken in outside the Gethsemanekirche on the night of 7 October 1989 and held until the next afternoon. In 1992 read whose list it was."; }
    else if (s === "watch") { p.pages += 3; addLog(p, "Watched on 7 October 1989"); }
    else { c += 1; g -= 1; }
  });
  if (by !== "fuchs") { setEvCtx("the list of 7 October"); applyE({ g, c, fu }); setEvCtx(""); }   // Fuchs zijn lijst telt niet op jouw naam
  if (L.took.length) nr9Add({ p: "you", k: "list89", t: `1989. 7 October, 17.00. Your list: ${L.took.length} name${L.took.length === 1 ? "" : "s"}.` });
  (S.tunnel ||= {}).list89 = L; L.e = { g, c, fu }; refresh();
}

function summary(cards, out, late, done) {
  const L = S.tunnel.list89; const n = L.took.filter(x => x !== "Jens").length; const W = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"][n] || String(n);
  const say = n === 0 ? "‘Nobody? In Prenzlauer Berg? On the fortieth?’ He writes something on the back of his hand."
    : n <= 2 ? `‘${W}. The Bezirksverwaltung said thirty. They'll have to make do.’`
    : `‘${W}. Tidy.’ He squares the cards on your desk, the way you square a file before it goes upstairs.`;
  modal(`<div class="stamp">LISTE</div><div class="kicker">7 October 1989 · 17:00</div><h1>${late ? "Fuchs is at the door" : "The list"}</h1>
    <div class="result">${late ? "You are still holding a card when Fuchs comes in. He finishes the stack himself, standing up. Same stamp every time. Then he reads it.\n\n" : "Fuchs reads it standing. "}${esc(say)}</div>${chips(L.e)}
    ${cards.map(k => `<div class="ep-item"><b>${esc(k.name)}</b><p>${STAMP[out[k.id]].de}</p></div>`).join("")}
    <button class="next" id="nx">Continue →</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); done(); }, { lock: true });
}

// Fuchs doet de lijst zelf (weigeren): alles Zuführen; kaartjes meegenomen: geen lijst
function listByOthers(mode) {
  const cards = deck(); const out = {};
  if (mode === "home") { (S.tunnel ||= {}).list89 = { by: "none", took: [], watch: [], struck: [], jens: "none", im: null }; return; }
  cards.forEach(c => out[c.id] = c.jens ? "watch" : "take"); apply(cards, out, "fuchs");
}

export { listDesk, listByOthers, deck };
