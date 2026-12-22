// ===================== X2c · RISICO, CONTROLE, ONTMASKERING, AFSCHAKELEN (opzet in X2-OPZET.md) =====================
// Risico (Dekonspiration): elke Treff telt (net.js); hier komen gezien worden, de maandtik, de waarschuwing en het opbranden.
// Controle (Überprüfung): een tweede IM of Abteilung VIII legt de bron naast de werkelijkheid; dat raakt ook jouw eigen woord
//   in de Treffberichten (rel = „reliable“, inflated = „make more of it“).
// Afschakelen: met een Abschlussbericht, op de Treff of vanuit Network. Opbranden = echt verlies, met gevolgen in het huis.
// Per IM: chk {res, t, by}, imEnd {t, k, d} (na afloop), dk (maand van de laatste waarschuwing), dkIgnored, turned, hostN.
import { orderRaid } from "./raid.js";
import { popup } from "./popup.js";
import { TURNS, plusT } from "./data.js";
import { LH, P, R, S, mpNote, deed, addLog, clamp, esc, free, inbox, pron, rand, save, svc, turn } from "./state.js";
import { clockOn, spendTime, today } from "./clock.js";
import { applyE, chips } from "./rules.js";
import { closeModal, modal, refresh, rerender, toast } from "./ui.js";
import { sfx } from "./audio.js";
import { hostCat } from "./netcast.js";

// GI in Akte I (tot Richtlinie 1/68), daarna IM
const kind = () => turn() && turn().ch === 1 ? "GI" : "IM";
const lab = im => `${im.cat || kind()} „${im.exIM || im.code}“`;
const his = im => pron(im) === "she" ? "her" : "his";

// ---------- de waarheid over een bron (verborgen; alleen controle laat haar zien) ----------
function truth(im) {
  if (im.doubleAgent) return "double";
  if ((im.lies || 0) >= 2 || (im.honesty || 50) < 45) return "unrel";
  if ((im.honesty || 50) >= 65 && !(im.lies || 0)) return "rel";
  return "mixed";
}
const RES_L = { rel: "reliable", mixed: "reliable in part", unrel: "unreliable", double: "working for the other side as well" };

// ---------- gezien worden op de Treff (net.js runTreff) ----------
const SEEN_P = { linde: 0.04, bench: 0.15, cafe: 0.22 };
const SEEN = {
  linde: "On the stairs, a door on the second floor opens a crack and closes again.",
  bench: "The woman with the pram goes past a third time. She looks at the pigeons. Then at you. Then at the pigeons.",
  cafe: "At the next table a man folds his newspaper very small, and leaves without finishing his coffee.",
};
function seenRoll(tr, im) {
  const p = (SEEN_P[tr.place] ?? 0.1) + ((im.risk || 0) >= 40 ? 0.05 : 0);
  if (R() >= p) return null;
  im.risk = clamp((im.risk || 0) + 8);
  (im.hist = im.hist || []).push({ t: S.t, d: tr.d, k: "seen", p: tr.place });
  return SEEN[tr.place] || SEEN.linde;
}
// het IM merkt het zelf (opening van de Treff)
const WORRY = [
  "‘A neighbour asked me where I go on Thursday evenings. She was just asking, she said.’",
  "‘Frau Kaminski has stopped saying good morning to me. For twenty years she said good morning.’",
];
const riskLine = im => (im.risk || 0) >= 45 ? WORRY[(im.id.charCodeAt(1) || 0) % 2] : null;

// ---------- de maandtik (net.js netMonth, vóór het plannen) ----------
function riskTick() {
  if (!S || !S.people) return;
  const y = turn() ? turn().y : 1980;
  S.people.filter(p => p.status === "im").forEach(im => {
    // tijd koelt af, behalve op een plek waar het hele huis meekijkt
    let d = im.place === "linde" ? -3 : -1;
    if (im.suspected) d += 6;
    const nb = S.people.filter(q => q !== im && q.home === im.home && free(q) && !q.family && !q.secretIM);
    d += Math.min(4, nb.filter(q => (q.dis || 0) >= 50 || (q.traits || []).includes("kerk")).length * 2);
    if (y >= 1988) d += 3;   // de kerken waarschuwen, mensen vragen meer
    im.risk = clamp((im.risk || 0) + d);
    // IMB (Richtlinie 1/79): wie herhaaldelijk op vijandig-negatieve personen is gezet
    const hc = turn() && hostCat(turn().ch);   // X2d: IMV (1/68) in Akte II, IMB (1/79) in Akte III
    if (hc && (im.hostN || 0) >= 2 && im.cat !== hc) { im.cat = hc; im.catH = [...(im.catH || []), hc]; addLog(im, `Re-registered as ${hc}`); }
    // te veel aangedikt: de Auswertung legt het naast de rest
    if ((im.inflated || 0) >= 2 && R() < 0.12 * im.inflated) {
      const e = { g: -3 }; applyE(e); im.inflated = 0;
      const akg = turn() && turn().ch === 3;   // AKG pas vanaf 1978, bij de Bezirksverwaltung; daarvoor Auswertung in de KD
      inbox("im", `${akg ? "From the Bezirk's AKG" : "From Auswertung"}: ${kind()} „${im.code}“`, `${akg ? "The Bezirk's evaluation and control group" : "Auswertung"} has read your Treffberichte on ${kind()} „${im.code}“ next to everything else in the files. Your reports promise more than the files contain. Kessler initials the memo. ‘Berlin reads the summary,’ he says. ${chips(e)}`, im.id);
    }
    // te hoog: opgebrand, of eerst een waarschuwing
    if (im.risk >= 85 || (im.dkIgnored && im.risk >= 70 && R() < 0.5)) { burnIM(im, "street"); return; }
    if (im.risk >= 60 && (im.dk == null || S.t - im.dk >= 2) && S.life) { im.dk = S.t; queueDekon(im); }
  });
}
// een kaartje via de life-wachtrij (LIFE_EVENTS.dekon in life.js)
function queueDekon(im) { if (S.queue && S.life) LH.queue("dekon", { pid: im.id }); }

// ---------- einde van een IM ----------
function endIM(im, k) {
  im.exIM = im.code; im.status = "vrij"; im.assign = null; im.suspected = false;
  im.imEnd = { t: S.t, k, d: today() ? today().d : "" };
  (im.hist = im.hist || []).push({ t: S.t, d: im.imEnd.d, k });
  if (S.net) {
    S.net.treffs.forEach(x => { if (x.im === im.id && !x.st) x.st = -2; });
    S.net.chk = (S.net.chk || []).filter(c => c.im !== im.id);
  }
}

// opbranden: het huis weet het. Echt verlies (besluit Sam 10 dec).
function burnIM(im, why = "street") {
  if (!im || im.status !== "im") return;
  const code = im.code; endIM(im, "burned");
  im.dis = Math.min(95, (im.dis || 0) + 20); im.fear = Math.min(100, (im.fear || 0) + 25); im.loyal = 0;
  S.people.filter(q => q !== im && free(q) && !q.family && !q.secretIM && q.home === im.home).forEach(q => { q.dis = Math.min(95, (q.dis || 0) + 6); q.hide = Math.max(q.hide || 0, plusT(S.t, 2)); });
  S.people.filter(q => q.status === "im" && q.home === im.home).forEach(q => { q.risk = clamp((q.risk || 0) + 10); });
  const leave = turn() && turn().y >= 1976 && R() < 0.4;
  if (leave) { if (!im.traits.includes("ausreise")) im.traits.push("ausreise"); im.goal = { k: "exit", tgt: null, prog: 40, seen: true }; }
  addLog(im, `Exposed as ${kind()} „${code}“`);
  svc("im", `${kind()} „${code}“ (${im.name}) exposed. The source is lost.`);
  S.fates[im.id] = S.fates[im.id] || (leave ? `Applied to leave a year after the word went round the stairwell. Lives in Hanover. Doesn't talk about it.` : `Stayed. Nobody in the building said good morning again until 1990, Not in 1990. Not after 1992.`);
  if (why === "dropped") return;
  popup({ k: "lost", kicker: "Source lost", title: `${kind()} „${code}“`, sub: `${im.name} has been recognised.`, stamp: "Enttarnt" });
  const e = { g: -3, bu: -2 }; applyE(e);
  inbox("im", `Exposed: ${kind()} „${code}“`, `It happened the way it always does: nobody says anything, and everybody knows. ${im.name} has been seen once too often. The neighbours stop talking when ${pron(im)} is on the stairs; somebody has left a newspaper on the mat with one word underlined.\n\nA source the street can name has nothing left to say. The file is closed: Dekonspiration.${leave ? `\n\nA year from now ${pron(im)} will apply to leave.` : ""} ${chips(e)}`, im.id);
  sfx.bad && sfx.bad();
}

// afschakelen: Abschlussbericht. why: unrel (unreliable) · exposed (too exposed) · done (no longer needed)
const WHY = [["unrel", "No longer reliable"], ["exposed", "Too exposed"], ["done", "No longer needed"]];
function switchOff(im, why, quiet) {
  if (!im || im.status !== "im") return null;
  const t = truth(im), e = {};
  if (why === "unrel") e.g = t === "unrel" || t === "double" ? 1 : -1;
  if (why === "done" && (im.loyal || 0) >= 50) e.g = -1;
  const lines = [];
  if (im.doubleAgent) lines.push(`Whoever else ${im.fn} talks to will hear about this. That cannot be helped now.`);
  if ((im.loyal || 0) >= 60) { im.dis = Math.min(95, (im.dis || 0) + 5); lines.push(`${im.fn} asks twice whether ${pron(im)} did something wrong.`); }
  let talks = false;
  if ((im.loyal || 0) < 20 && im.pledge !== "write" && R() < 0.25) {
    talks = true;
    S.people.filter(q => q !== im && free(q) && !q.family && q.home === im.home).forEach(q => { q.hide = Math.max(q.hide || 0, plusT(S.t, 1)); });
    lines.push(`Without a signature to be afraid of, ${im.fn} tells a neighbour. Not everything. Enough.`);
  } else if (im.pledge === "write") lines.push("The Verpflichtungserklärung stays in the file. So does the fear of it.");
  endIM(im, "off");
  addLog(im, `Switched off as ${kind()} „${im.exIM}“`);
  svc("im", `${kind()} „${im.exIM}“ (${im.name}) switched off: ${WHY.find(w => w[0] === why)[1].toLowerCase()}.`);
  S.fates[im.id] = S.fates[im.id] || `Stopped being ${kind()} „${im.exIM}“ in ${turn().y}. The file went to the archive, closed but not destroyed.`;
  if (Object.keys(e).length) applyE(e);
  if (!quiet) save();
  return { e, lines, talks };
}
function switchOffModal(im, after) {
  if (!im || im.status !== "im") return;
  let why = truth(im) === "rel" ? "done" : "unrel";
  modal(`<div class="kicker">Abschlussbericht · ${esc(lab(im))}</div><h1>Ending the cooperation</h1>
    <div class="report">One page for the archive. The reason goes on the first line; Kessler reads only that. The pledge, the receipts and every Treffbericht go to Abteilung XII. Closed, not destroyed.</div>
    <div class="fform"><div class="ffield"><div class="flab">Reason</div><div class="fopts">${WHY.map(([v, l]) => `<button class="fchip${v === why ? " on" : ""}" data-w="${v}">${esc(l)}</button>`).join("")}</div></div></div>
    <button class="next" id="nx">Sign the Abschlussbericht</button>`, m => {
    m.querySelectorAll("[data-w]").forEach(b => b.onclick = () => { sfx.click(); why = b.dataset.w; m.querySelectorAll("[data-w]").forEach(x => x.classList.toggle("on", x === b)); });
    m.querySelector("#nx").onclick = () => {
      const out = switchOff(im, why); closeModal(); refresh(); rerender();
      modal(`<div class="kicker">Abschlussbericht</div><h1>${esc(lab(im))} · closed</h1><div class="result">Cooperation with ${esc(im.name)} has ended. The file is closed.${out.lines.length ? "\n\n" + esc(out.lines.join("\n\n")) : ""} ${chips(out.e)}</div><button class="next" id="nx">File it</button>`, m2 => { m2.querySelector("#nx").onclick = () => { closeModal(); after && after(); }; });
    };
  }, { lock: true });
}

// overgeven aan HA II (dubbelspel ontdekt): arrestatie, Untersuchungsabteilung IX doet de rest
function handOver(im) {
  if (!im || im.status !== "im") return { e: {} };
  const code = im.code; endIM(im, "handed");
  orderRaid(im, `Five in the morning. ${im.name} thought at first that it was about the next Treff.`); im.status = "gevangen"; S.stats.arrests = (S.stats.arrests || 0) + 1; im.pages += 20;
  S.people.filter(q => q !== im && free(q) && !q.family && q.home === im.home).forEach(q => { q.dis = Math.min(95, (q.dis || 0) + 6); q.fear = Math.min(100, (q.fear || 0) + 10); });
  addLog(im, `Handed over to Hauptabteilung II as ${kind()} „${code}“ with contacts to the other side`);
  svc("im", `${kind()} „${code}“ (${im.name}) handed over to Hauptabteilung II.`);
  S.fates[im.id] = S.fates[im.id] || (turn().y < 1963 ? "Arrested, sentenced, and exchanged years later." : "Arrested in the spring and sentenced, then bought free by Bonn.") + " Never found out which meeting had been the last one.";
  const e = { g: 3, c: -6 }; applyE(e);
  return { e };
}

// ---------- controle (Überprüfung) ----------
function checkers(im) { return S.people.filter(q => q !== im && q.status === "im"); }
function checkStart(im, by) {
  const net = S.net; net.chk = net.chk || [];
  if (net.chk.some(c => c.im === im.id)) return false;
  if (by === "viii") { if ((S.mk || 0) < 1) return false; S.mk -= 1; mpNote(1); deed("check"); }
  else { const o = P(by); if (!o || o.status !== "im") return false; o.risk = clamp((o.risk || 0) + 3); o.assign = im.id; }
  const i = clockOn() && S.days ? Math.min(S.days.length - 1, S.day.i + 2) : 0;
  net.chk.push({ im: im.id, by, i });
  save();
  return true;
}
function checkSweep(force) {
  const net = S && S.net; if (!net || !net.chk || !net.chk.length) return;
  const keep = [];
  net.chk.forEach(c => { if (force || !clockOn() || S.day.i >= c.i || S.day.over) checkDone(c); else keep.push(c); });
  net.chk = keep;
}
function checkDone(c) {
  const im = P(c.im); if (!im || im.status !== "im") return;
  let res = truth(im), how;
  if (c.by === "viii") how = "Observation from the Bezirksverwaltung, Abteilung VIII, watched the next three meetings and the stairwell. Their report is two pages and has no adjectives.";
  else {
    const o = P(c.by), acc = !o ? 0.5 : o.doubleAgent ? 0.3 : (o.honesty || 50) / 100;
    how = o ? `${kind()} „${o.code}“ was set on ${im.fn} without being told why.` : "The second source is no longer available.";
    if (R() > acc) res = rand(["rel", "mixed", "unrel"].filter(x => x !== res));
  }
  im.chk = { res, t: S.t, by: c.by === "viii" ? "viii" : "im" };
  if (res === "double") im.known.dubbel = { s: "zeker" };
  const e = {}, more = [];
  if (im.rel === "rel" && (res === "unrel" || res === "double")) { e.g = (e.g || 0) - 2; more.push("Your own Treffberichte call this source reliable. Your signature is under that."); }
  if (c.by === "viii" && (im.inflated || 0) > 0) { e.g = (e.g || 0) - 2; im.inflated = 0; more.push("And Kessler now has Abteilung VIII's report next to yours. Yours was more exciting."); }
  if (Object.keys(e).length) applyE(e);
  inbox("im", `Überprüfung: ${kind()} „${im.code}“`, `${how}\n\nResult: ${RES_L[res]}.${more.length ? "\n\n" + more.join(" ") : ""} ${chips(e)}`, im.id);
}

// ---------- in de Treff (net.js runTreff) ----------
// opdrachten op vijandig-negatieve personen tellen voor IMB (Akte III)
function noteAssign(im, q) { if (q && ((q.dis || 0) >= 50 || (q.traits || []).includes("kerk"))) im.hostN = (im.hostN || 0) + 1; }
// dubbelspel bekend: de confrontatie (knopen voor het gesprek)
function confrontNodes(im) {
  if (!(im.known && im.known.dubbel) || im.turned) return null;
  const N = im.fn;
  return {
    opt: { t: "‘We know who else you talk to.’", v: "drohen", go: "conf" },
    nodes: {
      conf: { lines: [{ who: "you", t: "‘We know who else you talk to.’" }, { who: "nar", t: `${N} puts both hands flat on the table, as if it might move away.` }, { who: "im", t: "‘It was once, maybe twice. They found me, not the other way round.’", tone: "shake" }], opts: [
        { t: "‘Then you'll tell them what I tell you.’", d: "Turn them", go: "c_turn", fx: () => { im.turned = true; im.doubleAgent = false; im.honesty = Math.max(im.honesty || 50, 55); im.fear = Math.min(100, (im.fear || 0) + 30); im.risk = clamp((im.risk || 0) + 5); addLog(im, "Turned: now carries what you give them"); } },
        { t: "‘We're finished, you and I.’", d: "Switch them off", v: "schweigen", go: "c_off" },
        { t: "‘There are two men waiting downstairs.’", d: "Hand them over", v: "melden", go: "c_hand" },
      ] },
      c_turn: { lines: [{ who: "nar", t: `From now on, what ${N} carries to the other side is what you write. Kessler likes it: more paper, more meetings. Nobody asks which pocket the paper ends up in.` }], go: "task" },
      c_off: { lines: [{ who: "im", t: "‘Is that all? You'll just… let me go?’" }, { who: "nar", t: "Nobody here ever lets anybody go. The file stays exactly where it is." }], end: "off" },
      c_hand: { lines: [{ who: "nar", t: `${N} looks at the door, then at you, and does not run. Hardly anybody does.` }], end: "hand" },
    },
  };
}
// het gewone afscheid als optie in de opdracht-knoop
const offOpt = { t: "‘This is our last meeting.’", v: "schweigen", go: "end_off" };
const offNode = im => ({ lines: [{ who: "you", t: "‘This is our last meeting.’" }, { who: "im", t: (im.loyal || 0) >= 50 ? "‘Was it something I said? Or something I didn't say?’" : "‘Good. I won't miss it.’" }, { who: "nar", t: (im.loyal || 0) >= 50 ? "You don't tell them why. That is the rule." : `${im.fn} stands up before you do, for the first time.` }], end: "off" });

// einde van een Treff-gesprek met een andere uitkomst dan het Treffbericht
function treffEnd(key, tr, im) {
  if (key !== "off" && key !== "hand") return false;
  tr.st = 1; im.lastTreff = S.t; im.lastD = tr.d;
  if (clockOn()) spendTime(1);
  if (key === "off") switchOffModal(im, () => { save(); refresh(); rerender(); });
  else {
    const out = handOver(im); save(); refresh(); rerender();
    modal(`<div class="kicker">Hauptabteilung II</div><h1>${esc(lab(im))} · handed over</h1><div class="result">Two men in anoraks, a Wartburg with the engine running. The case goes to the counter-intelligence people; Abteilung IX does the rest. ${esc(im.fn)}'s file moves to another building, and with it every Treffbericht you ever signed. ${chips(out.e)}</div><button class="next" id="nx">Close the file</button>`, m => { m.querySelector("#nx").onclick = closeModal; });
  }
  return true;
}

// ---------- Network-tab ----------
const PL_N = { linde: "KW „Linde“", bench: "The bench", cafe: "The café" };
function ctlRows(im) {
  const pend = (S.net && S.net.chk || []).find(c => c.im === im.id);
  const chk = im.chk ? `<div class="imrow"><small>Checked</small> <span>${esc(RES_L[im.chk.res])} <small class="muted">(${im.chk.by === "viii" ? "Abt. VIII (Bezirk)" : "second source"}, ${esc((TURNS[im.chk.t] || turn()).label)})</small></span></div>` : "";
  return `${chk}${pend ? `<div class="imrow"><small>Checked</small> <span class="muted">under way</span></div>` : ""}
    <div class="imctl"><button class="fchip" data-place="${im.id}">Meet at: ${esc(PL_N[im.place] || PL_N.linde)}</button>${pend ? "" : `<button class="fchip" data-chk="${im.id}">Check the source</button>`}<button class="fchip" data-off="${im.id}">Switch off</button></div>`;
}
const END_L = { off: "switched off", burned: "exposed", handed: "handed over to HA II" };
function exHTML() {
  const ex = S.people.filter(p => p.imEnd);
  return ex.length ? `<div class="kicker dbsec">Former informers</div><ul class="aufb">${ex.map(p => `<li class="muted"><b>„${esc(p.exIM)}“</b> · ${esc(p.name)} · ${esc(END_L[p.imEnd.k] || p.imEnd.k)}, ${esc((TURNS[p.imEnd.t] || turn()).label)}</li>`).join("")}</ul>` : "";
}
function checkModal(im, after) {
  const os = checkers(im);
  modal(`<div class="kicker">Überprüfung · ${esc(lab(im))}</div><h1>Check the source</h1>
    <div class="report">Lay ${esc(im.fn)}'s reports next to something ${esc(pron(im))} cannot see. The answer comes in a few days. It may not flatter you either: your Treffberichte are in the same file.</div>
    <div class="acts">${os.slice(0, 4).map(o => `<button class="act" data-by="${o.id}"><b>Set ${kind()} „${esc(o.code)}“ on ${esc(im.fn)}</b><span>Costs nothing, but is only as good as „${esc(o.code)}“. Their risk rises by 3.</span></button>`).join("")}
    <button class="act" data-by="viii"${(S.mk || 0) < 1 ? " disabled" : ""}><b>Observation · Bezirk, Abteilung VIII</b><span>1 MP. Requested through the Bezirksverwaltung. Two pages, no adjectives. Also reads your reports.</span></button></div>
    <button class="next ghost" id="nx">Not now</button>`, m => {
    m.querySelectorAll("[data-by]").forEach(b => b.onclick = () => { if (b.disabled) return; sfx.click(); if (checkStart(im, b.dataset.by)) toast(`Überprüfung under way: ${kind()} „${esc(im.code)}“.`); closeModal(); after && after(); });
    m.querySelector("#nx").onclick = closeModal;
  });
}
function bindCtl(el, redraw) {
  el.querySelectorAll("[data-place]").forEach(b => b.onclick = () => {
    const im = P(b.dataset.place); if (!im) return; sfx.click();
    const order = ["linde", "bench", "cafe"]; im.place = order[(order.indexOf(im.place) + 1) % 3];
    (S.net.treffs || []).forEach(x => { if (x.im === im.id && !x.st) x.place = im.place; });
    if (im.place !== "linde" && (im.need === "silence" || im.need === "flat")) im.loyal = clamp((im.loyal || 0) - 2);
    save(); redraw();
  });
  el.querySelectorAll("[data-chk]").forEach(b => b.onclick = () => { const im = P(b.dataset.chk); if (im) checkModal(im, redraw); });
  el.querySelectorAll("[data-off]").forEach(b => b.onclick = () => { const im = P(b.dataset.off); if (im) switchOffModal(im, redraw); });
}

export { truth, seenRoll, riskLine, riskTick, queueDekon, burnIM, switchOff, switchOffModal, handOver, checkStart, checkSweep, noteAssign, confrontNodes, offOpt, offNode, treffEnd, ctlRows, exHTML, bindCtl, checkModal };
