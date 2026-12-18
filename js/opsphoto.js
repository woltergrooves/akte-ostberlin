// ===================== X3c: FOTOLAB EN VERMOMMING (W2-X3-OPZET.md → X3c) =====================
// (1) De donkere kamer: één keer per maand een rolletje van de observatie (Abt. VIII fotografeerde; spelvrijheid: jij ontwikkelt
//     zelf in de kleine donkere kamer van de Kreisdienststelle, zie BRONNEN.md → X3c). Bureau-item na Stelle 12 en de banden,
//     kost een half dagdeel. Drie negatieven, 50 s echte klok: ontwikkelen (vasthouden; te kort = dun, te lang = zwart) →
//     fixeren → het detail kiezen dat je vergroot. Goed + juist detail = zeker; dun = vermoeden; zwart = niets.
// (2) De cursus: één keer in Akte II en één keer in Akte III, een ochtend bij de Maskenbildnerin van Abteilung VIII.
//     Drie Legenden, per Legende vier keuzes (hoed, haar, gezicht, jas/ding). Staat S.disg = { lvl 0–3, ch }.
//     Effect: bij schaduwen (ops.js) valt het minder op en levert *Change hat* meer op (`disgK`).
// Zonder klok (*Simple missions* / bot): keuzelijsten. Staat donkere kamer: S.lab12 = beurt (S.t) waarin je er was.
import { monthOf } from "./data.js";
import { clockOn, spendHalf, spendTime, today } from "./clock.js";
import { applyE, chips } from "./rules.js";
import { simpleMissions } from "./ops.js";
import { sfx } from "./audio.js";
import { S, conf, discoverLinks, esc, free, inbox, save, trLabel, turn } from "./state.js";
import { closeModal, closeSheet, modal, refresh } from "./ui.js";

const clockOff = () => simpleMissions() || navigator.webdriver;
const speed = () => globalThis.__labSpeed || 1;   // alleen voor de test
const ym = () => { const T = turn(); return T.y * 100 + monthOf(T); };
const shuf = a => [...a].sort(() => Math.random() - 0.5);

// ---------- (1) de donkere kamer ----------
// wat een observatiefoto kan laten zien: { het juiste detail, wat het bewijst }; de andere twee details zijn vulling
const SHOT = {
  affaire: () => ({ k: "The two of them at the tram stop", w: "two people standing much too close for neighbours", at: "at the tram stop on the Schönhauser Allee" }),
  westfam: () => ({ k: "The car behind them", w: "a West German number plate, Hamburg, parked outside the door", at: "outside the front door" }),
  zwart: () => ({ k: "The folded notes in the hand", w: "the notes are foreign and smaller than ours: West marks, changing hands", at: "in the doorway of the Kaufhalle" }),
  kerk: () => ({ k: "The notice board behind them", w: "the parish notice board of the Zionskirche, and a hand pinning something to it", at: "outside the Zionskirche" }),
  samizdat: () => ({ k: "The bag being handed over", w: "the shape of a stack of typed pages through the cloth of the bag", at: "on a bench in the Kollwitzplatz" }),
  vrede: () => ym() >= 198111 && ({ k: "The sleeve of the jacket", w: "a round patch on the sleeve: a man beating a sword into a ploughshare", at: "on the steps of the school" }),
  punk: () => S.ch === 3 && ({ k: "The hair", w: "hair that is green at the ends and stands straight up", at: "outside the church hall" }),
  milieu: () => ym() >= 198609 && ({ k: "The parcel of paper", w: "a ream of duplicating paper going in through the cellar door of the church", at: "at the side door of the Zionskirche" }),
  ausreise: () => ym() >= 198701 && ({ k: "The car aerial", w: "a white ribbon tied to the aerial, the way the applicants do it", at: "in the street, by a parked Trabant" }),
  vlucht: () => ({ k: "The map in the hand", w: "a road map of Hungary, folded open at Lake Balaton", at: "at the newspaper kiosk" }),
};
const FAKE = ["The face of the woman with the pram", "The shop window behind them", "The clock above the door", "The dog on the lead", "The man reading the newspaper", "The pigeons on the pavement"];

function cands() {
  return (S.people || []).filter(p => free(p) && p.status !== "im" && (p.pages || 0) > 0 && (p.traits || []).some(t => SHOT[t] && SHOT[t]() && !conf(p, t)));
}
export function labDue() {
  if (!S || S.civ || S.ch >= 4 || !clockOn() || S.lab12 === S.t) return false;
  const dy = today(); if (!dy || dy.free || S.day.i < 2) return false;
  return cands().length > 0;
}
export function labRow() {
  if (!labDue()) return null;
  return { t: "The darkroom", s: "A film from the observation team has come in. Develop it yourself before anybody else sees it; it costs you half a morning.", go: () => { closeSheet(); labDesk(); } };
}
function frames() {
  return shuf(cands()).slice(0, 3).map(p => {
    const ts = p.traits.filter(t => SHOT[t] && SHOT[t]() && !conf(p, t)), t = ts[Math.floor(Math.random() * ts.length)], sh = SHOT[t]();
    return { p, t, sh, opts: shuf([{ k: sh.k, ok: true }, ...shuf(FAKE).slice(0, 2).map(k => ({ k }))]), dens: 0 };
  });
}
function finish(F, res, timeUp) {
  S.lab12 = S.t;
  const got = [], half = [];
  F.forEach((f, i) => { const r = res[i]; if (!r || !r.ok || r.q === "black") return; const p = f.p;
    if (r.q === "good") { p.known[f.t] = { s: "zeker" }; p.pages = (p.pages || 0) + 2; got.push(f); inbox("obs", `Photograph: ${p.name}`, `Enlarged in the darkroom, 13 × 18:\n${f.sh.at}: ${f.sh.w}.\n\n✓ ${trLabel(f.t)}`, p.id); }
    else { p.known[f.t] = p.known[f.t] || { s: "vermoed" }; p.pages = (p.pages || 0) + 1; half.push(f); } });
  if (got.length) discoverLinks();
  const black = res.filter(r => r && r.q === "black").length;
  const e = { xp: 2 + got.length * 2, g: got.length ? 1 : 0 };
  if (black >= 2) e.g -= 1;
  applyE(e); spendHalf(); save(); refresh();
  const lines = [
    timeUp ? "Somebody knocks on the door of the darkroom. ‘Are you finished in there? Comrade Kessler wants the prints by ten.’ You switch on the light before you have finished." : "You hang the last print up to dry with a wooden clothes peg. In the red light every face looks guilty.",
    got.length ? `${got.length} print${got.length > 1 ? "s" : ""} for the file: ${got.map(f => esc(f.p.name)).join(", ")}.` : "There is nothing on the prints that a court would call evidence.",
    half.length ? `${half.map(f => esc(f.p.name)).join(", ")}: the print was too thin. Kessler writes ‘probably’ under the print, which is enough for the file.` : "",
    black ? `${black === 1 ? "One print" : `${black} prints`} came out black. You will need the negative again, and the observation team will hear about it, and they will not say it to your face.` : "",
  ].filter(Boolean);
  modal(`<div class="kicker">The darkroom · ${esc(today() ? today().d.split("-").reverse().join(".") : turn().label)}</div><h1>The prints</h1><div class="result">${lines.join("\n\n")}</div>${chips(e)}<button class="next" id="nx">Back to the office</button>`, m => m.querySelector("#nx").onclick = () => closeModal());
}
export function labDesk(done) {
  const F = frames(); if (!F.length) return;
  if (clockOff()) return labPicker(F, done);
  const SECS = 50, res = F.map(() => null), st = { i: 0, ph: "dev", t: 0, hold: false, over: false, last: Date.now() };
  modal(`<div class="stamp">DUNKELKAMMER</div><div class="kicker">Kreisdienststelle · <b id="dkClk">50 s</b> of developer left in the bottle</div>
    <h1>The film</h1>
    <div class="result pmsay dksay" id="dkSay">The red lamp is on and the door is locked. Three frames on the contact sheet are marked with a cross in grease pencil. You print those three. The developer is at twenty degrees, which is what the instructions want.</div>
    <div class="pmenv dkneg" id="dkNeg"></div>
    <div class="shbar"><span>Image</span><i><b id="dkDen" class="g"></b></i></div>
    <div id="dkAct" class="pmact"></div>`, m => {
    const act = m.querySelector("#dkAct");
    const up = () => { st.hold = false; };
    act.addEventListener("pointerdown", ev => { if (!ev.target.closest("[data-a=rock]") || st.over) return; ev.preventDefault(); st.hold = true; });
    act.addEventListener("pointerup", up); act.addEventListener("pointerleave", up); act.addEventListener("pointercancel", up);
    act.onclick = ev => { const b = ev.target.closest("[data-a]"); if (!b || st.over) return; const a = b.dataset.a, f = F[st.i];
      if (a === "fix") { f.q = f.dens >= 1 ? "black" : f.dens >= 0.62 ? "good" : f.dens >= 0.3 ? "thin" : "black"; sfx.paper();
        say(f.q === "good" ? "Into the fixer. The grey comes up clean, with every detail where it should be." : f.q === "thin" ? "Into the fixer too soon. The picture is there, but it is pale, like a memory of a photograph." : f.dens >= 1 ? "Too long in the developer. The negative is almost black, and the bath is the colour of strong tea." : "Hardly anything has come up. A shadow, perhaps, and the edge of a kerb.");
        st.ph = f.q === "black" ? "skip" : "pick"; }
      else if (a === "opt") { const o = f.opts[+b.dataset.k]; res[st.i] = { ok: !!o.ok, q: f.q }; sfx.type(2); next(); }
      else if (a === "skip") { res[st.i] = { ok: false, q: "black" }; next(); }
      draw(); };
  }, { lock: true });
  const say = t => { const e = document.getElementById("dkSay"); if (e) e.textContent = t; };
  const next = () => { st.i++; st.ph = "dev"; st.hold = false; if (st.i >= F.length) end(false); };
  const end = timeUp => { if (st.over) return; st.over = true; closeModal(); finish(F, res, timeUp); done && done(); };
  const draw = () => {
    const q = id => document.getElementById(id); if (!q("dkAct") || st.over) return; const f = F[st.i];
    q("dkClk").textContent = `${Math.max(0, Math.ceil(SECS - st.t))} s`;
    q("dkNeg").innerHTML = `<div class="pmhead"><span>Frame ${st.i + 1} of ${F.length}</span><b>${esc(f.p.name)}</b><small>${esc(f.sh.at)}</small></div>`;
    q("dkDen").style.width = `${Math.round(Math.min(1, f.dens) * 100)}%`; q("dkDen").className = f.dens >= 0.9 ? "hot" : f.dens >= 0.62 ? "g" : "";
    q("dkAct").innerHTML = st.ph === "dev" ? `<button class="ch pmhold" data-a="rock"><b>Rock the tray</b><span>Hold it. The picture comes up slowly, and then all at once.</span></button><button class="ch" data-a="fix"><b>Into the fixer</b><span>${f.dens >= 0.62 && f.dens < 0.9 ? "Now. It looks right." : f.dens >= 0.9 ? "Quickly, it is going dark." : "It is still pale."}</span></button>`
      : st.ph === "pick" ? `<p>Under the enlarger, one detail at 13 × 18. Which one?</p>${f.opts.map((o, k) => `<button class="ch pick" data-a="opt" data-k="${k}"><span>${esc(o.k)}</span></button>`).join("")}`
        : `<button class="ch" data-a="skip"><b>Throw it away</b><span>There is nothing on it to enlarge.</span></button>`;
  };
  const tick = () => {
    if (st.over) return; const now = Date.now(), dt = Math.min(0.5, (now - st.last) / 1000) * speed(); st.last = now; st.t += dt;
    const f = F[st.i];
    if (f && st.ph === "dev" && st.hold) { f.dens += dt / 3.2; const d = document.getElementById("dkDen"); if (d) { d.style.width = `${Math.round(Math.min(1, f.dens) * 100)}%`; d.className = f.dens >= 0.9 ? "hot" : f.dens >= 0.62 ? "g" : ""; } }
    const c = document.getElementById("dkClk"); if (c) c.textContent = `${Math.max(0, Math.ceil(SECS - st.t))} s`;
    if (st.t >= SECS) return end(true);
    requestAnimationFrame(tick);
  };
  draw(); requestAnimationFrame(tick);
}
function labPicker(F, done) {
  const res = F.map(() => null); let i = 0;
  const show = () => {
    if (i >= F.length) { closeModal(); finish(F, res, false); return done && done(); }
    const f = F[i];
    modal(`<div class="stamp">DUNKELKAMMER</div><div class="kicker">Frame ${i + 1} of ${F.length} · ${esc(f.sh.at)}</div><h1>${esc(f.p.name)}</h1><div class="result">Under the enlarger, one detail at 13 × 18. Which one?</div>
      <div class="choices">${f.opts.map((o, k) => `<button class="ch" data-k="${k}"><b>${esc(o.k)}</b></button>`).join("")}</div>`,
      m => m.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { res[i] = { ok: !!f.opts[+b.dataset.k].ok, q: "good" }; i++; show(); }));
  };
  show();
}

// ---------- (2) de cursus bij de Maskenbildnerin ----------
// per Legende per categorie drie keuzes; `ok` = past bij de Legende
const LEG = [
  { id: "pens", n: "A pensioner feeding the pigeons", s: "Retired from the railways, slow on his feet, with all the time in the world.",
    c: { hat: [["A flat cap, worn shiny", 1], ["A fur hat with ear flaps", 0], ["Nothing on the head", 0]], hair: [["Grey wig, thin on top", 1], ["Your own hair, combed", 0], ["Black wig with a parting", 0]], face: [["Bushy grey eyebrows", 1], ["A thin moustache", 0], ["Sunglasses", 0]], prop: [["A paper bag of breadcrumbs", 1], ["A briefcase", 0], ["A camera on a strap", 0]] } },
  { id: "tour", n: "A tourist from Saxony", s: "Up from Karl-Marx-Stadt for the weekend, looking at everything, asking the way twice.",
    c: { hat: [["A sun hat with a band", 1], ["A worker's cap", 0], ["A Russian fur hat", 0]], hair: [["Your own hair, a little longer", 1], ["Grey wig", 0], ["A bald cap", 0]], face: [["Glasses with thick frames", 1], ["A beard to the collar", 0], ["A plaster on the cheek", 0]], prop: [["A Berlin street map, open", 1], ["A rolled newspaper", 0], ["A string bag of coal briquettes", 0]] } },
  { id: "work", n: "A fitter on the way home", s: "Off the early shift at Bergmann-Borsig, tired, not looking at anybody.",
    c: { hat: [["A worker's cap", 1], ["A trilby", 0], ["A sun hat", 0]], hair: [["Your own hair, not washed", 1], ["A neat wig with brilliantine", 0], ["A long-haired wig", 0]], face: [["A day's stubble, painted on", 1], ["Rimless glasses", 0], ["A false scar", 0]], prop: [["A Dederon bag with a thermos", 1], ["An umbrella", 0], ["A bunch of flowers", 0]] } },
];
const CAT_L = { hat: "Hat", hair: "Hair", face: "Face", prop: "Something in the hand" };
export const disgK = () => (S && S.disg && S.disg.lvl) || 0;
export function disgDue() {
  if (!S || S.civ || S.ch < 2 || S.ch >= 4 || !clockOn()) return false;
  if (S.disg && S.disg.ch === S.ch) return false;
  const dy = today(); return !!dy && !dy.free && S.day.i >= 2 && S.day.part === "morning";
}
export function disgRow() {
  if (!disgDue()) return null;
  return { t: "A course at Abteilung VIII", s: "The Maskenbildnerin has a free morning. Learn to be somebody else for a morning.", go: () => { closeSheet(); disgCourse(); } };
}
export function disgCourse(done) {
  const L = shuf(LEG), picks = L.map(() => ({})); let i = 0;
  if (clockOff()) {   // *Simple missions* / bot: zonder aankleden, middelmatig
    S.disg = { lvl: Math.max(disgK(), 2), ch: S.ch }; const e = { xp: 4 }; applyE(e); spendTime(1); save(); refresh();
    return modal(`<div class="stamp">ABT. VIII</div><div class="kicker">A course at Abteilung VIII</div><h1>The verdict</h1><div class="result">The Maskenbildnerin dresses you three times: a pensioner, a tourist, a fitter. ‘Don't walk like an officer,’ she says, ‘and you might get away with it.’\n\nYou may sign out a small kit: a cap, a pair of glasses and a grey wig in a shoe box.</div>${chips(e)}<button class="next" id="nx">Back to the office</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); done && done(); });
  }
  const intro = S.ch === 2 ? "A room at the Bezirksverwaltung with mirrors and bare bulbs, like a theatre dressing room. The Maskenbildnerin used to work at the Volksbühne. ‘Nobody looks at a face,’ she says. ‘They look at a hat, a bag and a walk.’" : "The same room, new bulbs. The Maskenbildnerin has gone grey herself, and she does not hide it. ‘The young ones want moustaches,’ she says. ‘A moustache is the first thing anybody remembers.’";
  const show = () => {
    if (i >= L.length) return fin();
    const g = L[i], cats = Object.keys(g.c), p = picks[i];
    modal(`<div class="stamp">ABT. VIII</div><div class="kicker">Legend ${i + 1} of ${L.length}</div><h1>${esc(g.n)}</h1><div class="result">${i === 0 ? esc(intro) + "\n\n" : ""}${esc(g.s)}</div>
      ${cats.map(c => `<p class="dgcat"><b>${CAT_L[c]}</b></p><div class="choices">${g.c[c].map(([t], k) => `<button class="ch pick${p[c] === k ? " on" : ""}" data-c="${c}" data-k="${k}"><span>${esc(t)}</span></button>`).join("")}</div>`).join("")}
      <button class="next" id="nx"${cats.every(c => p[c] != null) ? "" : " disabled"}>Show her</button>`,
      m => { m.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { p[b.dataset.c] = +b.dataset.k; sfx.click(); show(); });
        m.querySelector("#nx").onclick = () => { if (!cats.every(c => p[c] != null)) return; i++; show(); }; });
  };
  const fin = () => {
    const score = L.reduce((n, g, k) => n + Object.keys(g.c).filter(c => g.c[c][picks[k][c]][1]).length, 0);
    const lvl = score >= 11 ? 3 : score >= 8 ? 2 : 1, prev = disgK();
    S.disg = { lvl: Math.max(prev, lvl), ch: S.ch };
    const e = { xp: 2 + lvl }; applyE(e); spendTime(1); save(); refresh();
    const verdict = lvl === 3 ? "She walks round you twice. ‘Your own mother would pass you in the street,’ she says, and she writes ‘suitable’ in her book." : lvl === 2 ? "‘Not bad,’ she says. ‘Don't walk like an officer, and you might get away with it.’" : "She takes the moustache off your lip with one pull. ‘You look like a man in disguise,’ she says. ‘That is the one thing you must never look like.’";
    modal(`<div class="kicker">Abteilung VIII · ${score} of 12</div><h1>The verdict</h1><div class="result">${esc(verdict)}\n\nYou may sign out a small kit: a cap, a pair of glasses and a grey wig in a shoe box. When you follow somebody now, you are noticed less, and a change of hat goes further.</div>${chips(e)}<button class="next" id="nx">Back to the office</button>`,
      m => m.querySelector("#nx").onclick = () => { closeModal(); done && done(); });
  };
  show();
}
// zonder vertoon: de bot / *Simple missions* kiest de eerste juiste
export const _LEG = LEG;
