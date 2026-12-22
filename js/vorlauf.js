// ===================== X2b · WERVEN ALS VORGANG (IM-Vorlauf, opzet in X2-OPZET.md) =====================
// Werven is geen knop meer maar een Vorlauf in vier stappen, elk een afspraak op de kalender (dag + dagdeel):
//   kandidaat (persoonskaart: *Open an IM-Vorlauf*) → Aufklärung (2 van 4 navragen) → Kontaktgespräch (gesprek, legende)
//   → Werbung (gesprek; de hefboom kies je pas daar; Verpflichtung schriftelijk of met een handdruk; decknaam).
// S.net.vl = [{ pid, st, ak: { xii, abv, kader, obs }, warm, spook, legend, next: { d, part } | null, miss, since, lev, code }]
//   st: "auf" | "kontakt" | "werb" | "signed" | "refused" | "closed" | "lapsed"
// Zonder klok (TIME=0) blijft de oude knop *Recruit as IM* (ACT.recruit).
import { nbCard, nbOf } from "./leven.js";
import { NEEDS, TRAITS, makeRng } from "./data.js";
import { QUESTS } from "./quest.js";
import { CODES, P, R, S, mpNote, addLog, clamp, esc, gainXP, imCap, imCount, inbox, makeIM, ownNote, pc, pron, rand, save, sk, trLabel, turn } from "./state.js";
import { PARTS, PART_L, clockOn, dayLabel, spendTime, today } from "./clock.js";
import { XP } from "./rpg.js";
import { applyE, chips, recruitChance } from "./rules.js";
import { talk } from "./talk.js";
import { engaged, stage } from "./scene.js";
import { closeModal, closeSheet, modal, refresh, rerender, toast } from "./ui.js";
import { sfx } from "./audio.js";
import { catFor, faceP, figOf, needL, netEnsure } from "./net.js";

const VL_MAX = 2;   // hoogstens twee Vorläufe tegelijk
const ST_L = { auf: "Aufklärung", kontakt: "Kontaktgespräch", werb: "Werbung" };
const vls = () => (S && S.net && S.net.vl) || [];
const vlOf = p => p && vls().find(v => v.pid === p.id && ST_L[v.st]);
const vlOpen = () => vls().filter(v => ST_L[v.st]);
// wie deze Akte al weigerde (of bij een andere dienst staat), komt niet opnieuw in aanmerking
const vlNo = p => vls().some(v => v.pid === p.id && (v.st === "closed" || (v.st === "refused" && v.ch === turn().ch)));
const vlCanOpen = p => !!p && p.status === "vrij" && !p.family && !vlOf(p) && !vlNo(p) && vlOpen().length < VL_MAX && imCount() < imCap();
const vlWhy = p => p && vlNo(p) ? "Refused once, or registered elsewhere. Not again, not this Akte." : vlOpen().length >= VL_MAX ? "Two Vorläufe at a time. Finish one first." : imCount() >= imCap() ? "No room in your network." : "";
// GI-Vorlauf in Akte I (Richtlinie 1/58), IM-Vorlauf daarna; tijdvakdetails
const VLN = () => turn().ch === 1 ? "GI-Vorlauf" : "IM-Vorlauf";
const era = (a, b, c) => turn().ch === 1 ? a : turn().ch === 2 ? b : c;
const lc = t => t ? t[0].toLowerCase() + t.slice(1) : t;   // alleen de eerste letter (Duitse termen blijven)
const akN = v => Object.keys(v.ak || {}).length;

// ---------- afspraken (zelfde dagdelen als de Treffs, nooit tegelijk) ----------
function busySet(s) {
  const b = new Set();
  (s.net.treffs || []).filter(x => !x.st).forEach(x => b.add(x.d + "|" + x.part));
  (s.net.vl || []).filter(v => v.next).forEach(v => b.add(v.next.d + "|" + v.next.part));
  (s.days || []).forEach(dy => (dy.q || []).forEach(id => { const d = QUESTS.find(q => q.id === id); b.add(dy.d + "|" + ((d && d.part) || "morning")); }));
  return b;
}
// Aufklärung tijdens kantooruren; Kontakt en Werbung 's avonds (op een vrije dag overdag)
const PREF = { auf: dy => dy.free ? ["day"] : ["morning", "day"], kontakt: dy => dy.free ? ["day", "evening"] : ["evening"], werb: dy => dy.free ? ["day", "evening"] : ["evening"] };
function schedule(v, after) {
  const s = S; v.next = null;
  if (!s.days || !s.day || !clockOn()) return;
  const busy = busySet(s), from = s.day.i + (s.day.part === "morning" && !after ? 0 : 1);
  for (const dy of s.days.slice(from)) {
    const part = PREF[v.st](dy).find(p => !busy.has(dy.d + "|" + p) && !(dy.d === today().d && PARTS.indexOf(p) < PARTS.indexOf(s.day.part)));
    if (part) { v.next = { d: dy.d, part }; return; }
  }
}
// nieuwe maand (netMonth): wat geen afspraak meer had, krijgt er een
function vlMonth() { vlOpen().forEach(v => { if (!P(v.pid) || P(v.pid).status !== "vrij") return close(v, "closed"); schedule(v); }); }
function close(v, st) { v.st = st; v.next = null; }

// gemist: Aufklärung schuift door; een gemist gesprek koelt af, twee keer = de Vorlauf vervalt
function vlSweep() {
  if (!clockOn()) return;
  const dy = today(); if (!dy) return;
  const pi = PARTS.indexOf(S.day.part);
  vlOpen().forEach(v => {
    const p = P(v.pid); if (!p || p.status !== "vrij") return close(v, "closed");
    if (!v.next) return;
    if (!(S.day.over || v.next.d < dy.d || (v.next.d === dy.d && PARTS.indexOf(v.next.part) < pi))) return;
    if (v.st !== "auf") {
      v.miss = (v.miss || 0) + 1; v.warm = (v.warm || 0) - 1;
      if (v.miss >= 2) { close(v, "lapsed"); addLog(p, VLN() + " lapsed"); inbox("im", `${VLN()} lapsed: ${p.name}`, `Twice you did not come. ${p.fn} has stopped wondering what the Rat des Stadtbezirks wanted. The file goes back to the registry.`, p.id); return; }
      inbox("im", `Missed: ${ST_L[v.st]} with ${p.name}`, `${p.fn} waited. The next time will be cooler.`, p.id);
    }
    schedule(v, true);
  });
}

// ---------- openen (persoonskaart) ----------
function vlStart(p) {
  if (!vlCanOpen(p)) return toast(vlWhy(p) || "Not possible.");
  const net = netEnsure(); net.vl = net.vl || [];
  const v = { pid: p.id, st: "auf", ak: {}, warm: 0, spook: 0, miss: 0, since: S.t, ch: turn().ch };
  net.vl.push(v); schedule(v, true);
  addLog(p, VLN() + " opened"); p.pages += 2;
  save(); refresh(); rerender();
  modal(`<div class="kicker">${VLN()} · ${esc(p.name)}</div><h1>A candidate</h1>
    <div class="result">A new folder, a number, a line in the register. Nobody tells ${esc(p.fn)}.\n\nTwo enquiries, a first conversation, and then the question of signing.\n\n${v.next ? `First step: <b>${esc(when(v))}</b>.` : "There is no day left this month. It starts next month."}</div>
    <button class="next" id="nx">Close the folder</button>`, m => { m.querySelector("#nx").onclick = closeModal; });
}
const when = v => v.next ? `${dayLabel({ d: v.next.d })} · ${PART_L[v.next.part]}` : "next month";

// ---------- dagplan ----------
function vlItems(dy) { vlSweep(); return vlOpen().filter(v => v.next && v.next.d === dy.d).map(v => ({ part: v.next.part, k: "vl", pid: v.pid })); }
function vlRow(it) {
  const v = vlOpen().find(x => x.pid === it.pid && x.next && x.next.part === it.part && x.next.d === today().d), p = v && P(v.pid);
  if (!p) return null;
  const s = v.st === "auf" ? `Find out who ${p.name} is. ${akN(v)} of 2 enquiries done.` : v.st === "kontakt" ? `A first conversation with ${p.name}. Under a pretext, or openly.` : imCount() >= imCap() ? "No room in your network. Let an IM go first, or the candidate waits." : `Today you ask ${p.name}.`;
  return { t: `${VLN()} · ${ST_L[v.st]}`, s, go: () => vlGo(v) };
}
function vlGo(v) {
  const p = P(v.pid); if (!p || engaged()) return;
  if (clockOn() && v.next && PARTS.indexOf(S.day.part) < PARTS.indexOf(v.next.part)) S.day.part = v.next.part;
  closeSheet(); closeModal();
  if (v.st === "auf") return enquire(v, p);
  if (v.st === "kontakt") return pickLegend(v, p);
  if (imCount() >= imCap()) { schedule(v, true); save(); return toast("Your network is full. The Werbung waits."); }
  stage({ ix: "op", op: { room: "flat", figs: [{ fig: figOf(p), face: faceP(p), at: [0.5, -1.0], ry: -0.3 }] } }, () => werbung(v, p));
}
const done = (v, n = 1) => { if (clockOn()) spendTime(n); save(); refresh(); rerender(); };

// ---------- stap 2: Aufklärung ----------
// Abteilung XII (de centrale kaartenbak), de ABV, de Kaderabteilung op het werk, een dag observatie.
const AK = {
  xii: { t: "Ask Abteilung XII to check the card index", s: "Is anyone else already interested in this person?" },
  abv: { t: "Ask the ABV", s: "The local Volkspolizei officer. He checks every Hausbuch in the street." },
  kader: { t: "Request the cadre file from work", s: "The personnel department sends it over. They do not ask why." },
  obs: { t: "Have them observed for a day · 1 MP", s: "Abteilung VIII. Two men, a car, a notebook." },
};
function enquire(v, p) {
  const left = Object.keys(AK).filter(k => !v.ak[k] && !(k === "kader" && !p.work) && !(k === "obs" && S.mk < 1));
  modal(`<div class="kicker">${VLN()} · Aufklärung · ${esc(p.name)}</div><h1>What do you want to know?</h1>
    <div class="result">${akN(v) ? `${akN(v)} enquiry done. One more, then a first conversation.` : "Two enquiries, then a first conversation."}</div>
    <div class="choices">${left.map(k => `<button class="ch" data-k="${k}"><b>${esc(AK[k].t)}</b><span>${esc(AK[k].s)}</span></button>`).join("")}</div>`, m => {
    m.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { sfx.click(); closeModal(); akResult(v, p, b.dataset.k); });
  });
}
function akResult(v, p, k) {
  v.ak[k] = 1; p.pages += 3;
  let txt = "", stop = false;
  const unknown = p.traits.filter(t => TRAITS[t] && !TRAITS[t].tw && !(p.known[t] && p.known[t].s === "zeker"));
  const reveal = list => { const t = list[0]; if (t) { p.known[t] = { s: "zeker" }; addLog(p, "Vorlauf: " + trLabel(t)); } return t; };
  if (k === "xii") {
    if (p.secretIM || p.role === "mole" || p.haxx) { stop = true; txt = `The index card comes back from Abteilung XII the same afternoon, with a red tab: ‘Registered with another service unit. Clear it with them first.’ You ring them, and nobody rings back. Someone else got there before you.`; }
    else if (nbOf(p)) { stop = true; txt = nbCard(p); }   // L1: een buur die al voor een ander bericht
    else { v.fit = (v.fit || 0) + 1; txt = `The card comes back two days later. Not registered with any service unit. No objection. The card is thin, and clean.`; }
  }
  if (k === "abv") {
    const t = reveal(unknown.filter(t => !TRAITS[t].lev)) || reveal(unknown);
    const he = p.sex === "f" ? "she" : "he";
    const att = p.dis >= 30 ? `‘Says what ${he} thinks, and says it too often.’` : p.dis >= 12 ? "‘Grumbles like everyone else, but still goes to the May Day march.’" : "‘Never any trouble. Hangs the flag out on all the right days.’";
    txt = `The ABV takes his time over the Hausbuch, licking his thumb. ${att}${t ? `\n\nAnd, lowering his voice: ${lc(trLabel(t))}.` : "\n\nNothing else. He seems disappointed about that himself."}`;
    if (p.dis < 20) v.fit = (v.fit || 0) + 1;
  }
  if (k === "kader") {
    const hon = p.honesty >= 60 ? "Reliable and punctual, with no complaints on file. One commendation, which hangs framed at home." : p.honesty >= 35 ? "An average worker. Sick leave slightly above average, and that is in the file as well." : `A warning some years back, since withdrawn. ‘Not always where ${p.sex === "f" ? "she says she" : "he says he"} is.’`;
    v.hon = p.honesty >= 60 ? "hi" : p.honesty >= 35 ? "mid" : "lo";
    txt = `A brown folder, tied with string. It lists where they were born, schooled, trained and employed. ${hon}\n\nUnder Gesellschaftliche Tätigkeit: ${p.dis >= 20 ? "very little." : "the union, the German-Soviet Friendship Society, the house committee."}`;
    if (p.honesty >= 50) v.fit = (v.fit || 0) + 1;
  }
  if (k === "obs") {
    S.mk = Math.max(0, S.mk - 1); mpNote(1);
    const t = reveal(unknown.filter(t => TRAITS[t].lev).sort((a, b) => TRAITS[b].lev - TRAITS[a].lev)) || reveal(unknown);
    txt = `The report runs to two pages. The subject left the house at 6.40, took the tram to work, shopped at ${era("the HO shop", "the Kaufhalle", "the Kaufhalle")}, and was home at 17.55.${t ? `\n\nOne line is underlined twice: ${lc(trLabel(t))}.` : "\n\nNothing underlined."}`;
  }
  if (stop) { close(v, "closed"); addLog(p, "Vorlauf closed: registered elsewhere"); gainXP(XP.trait); }
  else if (akN(v) >= 2) { v.st = "kontakt"; schedule(v, true); }
  else schedule(v, true);
  done(v);
  const nxt = stop ? "The Vorlauf is closed. You put the folder back in the registry." : v.st === "kontakt" ? `Enough for a first conversation. ${v.next ? `<b>${esc(when(v))}</b>.` : "Next month."}` : `One more enquiry. ${v.next ? `<b>${esc(when(v))}</b>.` : "Next month."}`;
  modal(`<div class="kicker">${VLN()} · ${esc(AK[k].t.replace(/ · .*/, ""))}</div><h1>${esc(p.name)}</h1><div class="result">${esc(txt)}\n\n${nxt}</div>
    <button class="next" id="nx">File it</button>`, m => { m.querySelector("#nx").onclick = closeModal; });
}

// ---------- stap 3: Kontaktgespräch ----------
const LEGEND = {
  housing: { t: "As the Rat des Stadtbezirks, about the housing", s: "Harmless. Everybody has a housing question.", room: "office" },
  police: { t: "As the Volkspolizei, a witness statement", s: "A break-in in the building. Just a few questions.", room: "office" },
  open: { t: "Openly, as the Ministry", s: "No pretext. Some people prefer it.", room: "flat" },
};
function pickLegend(v, p) {
  modal(`<div class="kicker">${VLN()} · Kontaktgespräch · ${esc(p.name)}</div><h1>Who are you today?</h1>
    <div class="result">The first conversation decides nothing. It shows whether ${esc(p.fn)} talks, and what about.</div>
    <div class="choices">${Object.entries(LEGEND).map(([k, l]) => `<button class="ch" data-k="${k}"><b>${esc(l.t)}</b><span>${esc(l.s)}</span></button>`).join("")}</div>`, m => {
    m.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { sfx.click(); closeModal(); v.legend = b.dataset.k; const l = LEGEND[v.legend];
      stage({ ix: "op", op: { room: l.room, figs: [{ fig: figOf(p), face: faceP(p), at: [0.4, -1.1], ry: -0.25 }] } }, () => kontakt(v, p)); });
  });
}
function kontakt(v, p) {
  const N = p.fn, she = p.sex === "f" ? "she" : "he", lg = v.legend, hostile = p.dis >= 30, warm0 = p.dis < 12;
  const lev = Object.keys(p.known).filter(t => TRAITS[t] && TRAITS[t].lev && p.known[t].s === "zeker")[0];
  // vooraf gerold: argwaan bij de vraag „waarom eigenlijk?“
  const cLie = pc(55 + sk("verh") * 8 - p.dis / 2 + (v.hon === "lo" ? 10 : 0)), lieOk = R() * 100 < cLie;
  const OPEN = {
    housing: [{ who: "nar", t: "A borrowed room at the Rat des Stadtbezirks, with a rubber plant, a calendar from the Konsum and a form you will not need." }, { who: "c", t: hostile ? "‘If this is about the rent, I've paid it. I've kept all the slips.’" : "‘Is it about the flat? We've been on the waiting list since… well. You'll know better than I do.’" }],
    police: [{ who: "nar", t: "A police office with a portrait on the wall and a typewriter nobody uses. You have borrowed the room, and the manner that goes with it." }, { who: "c", t: hostile ? "‘I didn't see anything that night. I never see anything, in fact.’" : "‘A break-in, in our building? Nobody ever tells you anything round here.’" }],
    open: [{ who: "nar", t: `You sit in ${N}'s kitchen and show your Ministry card for a second. A second is enough.` }, { who: "c", t: "‘Oh.’", tone: "whisper" }, { who: "c", t: warm0 ? `‘Sit down, then. Coffee? It's only ${era("Muckefuck", "the cheap one", "the cheap one")}.’` : "‘Have I done something wrong?’" }],
  };
  const T = {
    cast: { c: { n: p.name, fig: figOf(p), face: faceP(p) } },
    start: "open",
    nodes: {
      open: { lines: OPEN[lg], go: "q1" },
      q1: { lines: [{ who: "nar", t: `${N} waits for you to ask your question.` }], opts: [
        { t: "‘Tell me about the building. Who lives where.’", v: "nachfragen", go: "house" },
        { t: "Say nothing. Let the silence work.", v: "schweigen", go: "quiet" },
        { t: "‘How are things at work?’", go: "work" },
        { t: `Mention, in passing, what you know`, v: "drohen", if: () => !!lev, go: "hint" },
      ] },
      house: { lines: [{ who: "c", t: hostile ? "‘The neighbours? Some are nice and some are not, like everywhere else.’" : "‘The people upstairs argue. The ground floor has visitors at all hours. Next door gets parcels from the West.’" }, { who: "nar", t: hostile ? "There is nothing in that you could write down. That is also an answer." : `${N} enjoyed that more than ${she} would admit.` }], go: "why", fx: () => { if (!hostile) v.warm += 1; } },
      quiet: { lines: [{ who: "nar", t: "You say nothing and let the clock on the wall do the talking." }, { who: "c", t: p.fear >= 30 || warm0 ? "‘…I mean, if there's something I can help with. Of course.’" : "‘Is that all? Can I go now?’" }], go: "why", fx: () => { v.warm += p.fear >= 30 || warm0 ? 1 : -1; } },
      work: { lines: [{ who: "c", t: p.work ? "‘Work is work. The norm went up again, but the machines stayed the same.’" : "‘I'm at home these days. My pension does the work for me.’" }, { who: "nar", t: "There is something human in the voice now, like a small door left slightly open." }], go: "why", fx: () => { v.warm += 1; } },
      hint: { lines: [{ who: "you", t: "‘One hears things about everyone, of course. Not that it matters today.’" }, { who: "c", t: "‘What things? What have you heard?’", tone: "shake" }, { who: "nar", t: `${N} goes pale, and then very polite. Fear is a start, but it is not trust.` }], go: "why", fx: () => { p.fear = (p.fear || 0) + 15; v.warm -= 1; v.pressed = 1; } },
      why: { lines: [{ who: "c", t: lg === "open" ? "‘Why me? There are people in this building who'd love to talk to you.’" : lg === "police" ? "‘Forgive me, but the police usually come in twos.’" : "‘Forgive me, but the Rat usually writes to you first.’" }], opts: [
        lg === "open" ? { t: "‘Because you are honest. We need honest people.’", go: "honest", fx: () => { v.warm += p.dis < 20 ? 1 : 0; } }
          : { t: `Stick to the story · ${cLie}%`, v: "luegen", go: lieOk ? "lie_ok" : "lie_no" },
        ...(lg !== "open" ? [{ t: "Tell the truth: who you are", go: "truth" }] : []),
        { t: "‘That's enough for today. Thank you.’", go: "bye" },
      ] },
      honest: { lines: [{ who: "c", t: "‘Honest. Yes, I suppose I am honest.’" }, { who: "nar", t: `${N} likes the sound of that word.` }], go: "bye" },
      lie_ok: { lines: [{ who: "c", t: "‘Of course. You'll want to write that down.’" }, { who: "nar", t: "The pretext holds for now. Sooner or later you will have to drop it." }], go: "bye" },
      lie_no: { lines: [{ who: "c", t: lg === "police" ? "‘The police don't ask questions like these.’" : "‘The Rat would have sent a letter, with a stamp on it.’" }, { who: "nar", t: `${N} has understood who you are, and ${she} knows that you know it.` }], go: "bye", fx: () => { v.spook += 1; } },
      truth: { lines: [{ who: "you", t: "‘I am not from the Rat des Stadtbezirks.’" }, { who: "c", t: "‘No. I didn't think you were.’", tone: "whisper" }, { who: "nar", t: "Now there is no pretext left to drop. The silence afterwards is the longest of the afternoon." }], go: "bye", fx: () => { v.legend = "open"; if (p.dis >= 20) v.spook += 1; } },
      bye: { lines: [{ who: "c", t: v.spook ? "‘I'll be going, then, if that's all.’" : "‘I'll see myself out. I know where the stairs are.’" }], end: "done" },
    },
  };
  // fx op knopen: toepassen bij het binnengaan via de opties die erheen gaan
  const nodeFx = Object.fromEntries(Object.entries(T.nodes).filter(([, n]) => n.fx).map(([k, n]) => [k, n.fx]));
  Object.values(T.nodes).forEach(n => (n.opts || []).forEach(o => { const f = o.fx, g = nodeFx[o.go]; if (g) o.fx = s => { if (f) f(s); g(); }; }));
  let fin = false;
  talk(T, { done: () => {
    if (fin) return; fin = true; closeModal();
    v.st = "werb"; schedule(v, true); addLog(p, "Kontaktgespräch" + (lg === "open" ? ", openly" : ", under a pretext"));
    if (v.spook >= 1 && R() < 0.4) told(p, "kontakt");
    done(v);
    toast(`Kontaktgespräch filed: ${v.warm >= 1 ? "a willing contact" : v.warm <= -1 ? "a cool reception" : "no opinion yet"}.${v.next ? " Werbung: " + when(v) + "." : ""}`);
  } });
}

// ---------- stap 4: Werbung ----------
// De hefboom kies je hier: een bekend geheim (druk), overtuiging, of wat ze willen (materieel).
const LEV_OPEN = {
  press: "‘It's only a small thing. It would be a pity if it grew.’",
  belief: "‘Someone has to know what is said in this street. Better someone decent.’",
  need: "‘Things get arranged in this country. It helps to be someone we know.’",
};
function werbung(v, p) {
  const N = p.fn, she = p.sex === "f" ? "she" : "he";
  const bonus = akN(v) * 0.05 + (v.warm || 0) * 0.08 - (v.spook || 0) * 0.15 + (v.legend === "open" ? 0.04 : 0);
  const pct = x => Math.round(Math.max(0.05, Math.min(0.95, x + bonus)) * 100);
  const levs = Object.keys(p.known).filter(t => TRAITS[t] && TRAITS[t].lev && p.known[t].s === "zeker").sort((a, b) => TRAITS[b].lev - TRAITS[a].lev).slice(0, 2);
  const want = p.traits.includes("kindstudie") ? "study" : p.traits.includes("westfam") ? "kaffee" : (p.age || 40) >= 55 ? "flat" : "dm";
  const ways = [
    ...levs.map(t => ({ k: "press", lev: t, t: `Put it on the table: ${lc(trLabel(t))}`, v: "drohen", c: pct(recruitChance(p, t)) })),
    { k: "belief", lev: "gunst", t: "Speak of duty, and of peace", c: pct(recruitChance(p, "gunst") + (p.dis < 12 ? 0.08 : 0)) },
    { k: "need", lev: "gunst", t: `Speak of what ${she} wants: ${lc(needL(want))}`, c: pct(recruitChance(p, "gunst") + 0.1) },
  ].map(w => ({ ...w, ok: R() * 100 < w.c }));
  const free3 = CODES.filter(c => !S.codes.includes(c) && c !== "Linde"); const r = makeRng((S.seed || 1) + p.id.length * 31 + S.t);
  const codes = []; while (codes.length < 3 && free3.length) codes.push(free3.splice(Math.floor(r() * free3.length), 1)[0]);
  const own = rand(["Erika", "Lilie", "Specht", "Märchen", "Holunder", "Schwalbe", "Sternchen", "Biber"].filter(c => !S.codes.includes(c))) || codes[0];
  const out = { how: null, lev: null, pledge: "write", code: codes[0] };
  const yes = {
    press: [{ who: "c", t: "‘And if I say no?’", tone: "shake" }, { who: "you", t: "‘Nobody is forcing you, and you are free to go. Everything simply stays as it is.’" }, { who: "nar", t: `${N} hears exactly what ‘as it is’ means. ${she[0].toUpperCase() + she.slice(1)} picks up the pen.` }],
    belief: [{ who: "c", t: "‘I've always thought somebody ought to keep an eye on things. Somebody sensible.’" }, { who: "nar", t: "It comes out as if it had been waiting for years to be said." }],
    need: [{ who: "c", t: "‘You could really arrange that?’" }, { who: "you", t: "‘We arrange a great deal. Quietly.’" }, { who: "nar", t: `You can see a small calculation going on behind ${N}'s eyes.` }],
  };
  const no = {
    press: [{ who: "c", t: "‘Then tell them. Tell everyone. I'm not signing anything.’", tone: "cut" }, { who: "nar", t: "Some people, pushed against a wall, turn round and push back. You had not expected it of this one." }],
    belief: [{ who: "c", t: "‘I keep my own eyes on my own things. That's enough for me.’" }, { who: "nar", t: "It is polite, final and almost kind. Then the door is held open for you." }],
    need: [{ who: "c", t: "‘So that's the price. No. Thank you.’" }, { who: "nar", t: `${N} looks at you the way one looks at a man selling brushes at the door.` }],
  };
  const T = {
    cast: { c: { n: p.name, fig: figOf(p), face: faceP(p) } },
    start: "open",
    nodes: {
      open: { lines: [
        { who: "nar", t: "The safe flat „Linde“. Two cups, a plate of biscuits from the Konsum, and the curtains half drawn." },
        { who: "c", t: v.legend === "open" ? "‘So. You again.’" : "‘This isn't really the Rat des Stadtbezirks, is it.’" },
        ...(v.legend !== "open" ? [{ who: "you", t: "‘No. This is the Ministry for State Security. Sit down, please. Nobody is in trouble.’" }] : []),
        { who: "nar", t: v.warm >= 1 ? `${N} sits down and leans forward a little.` : v.spook ? `${N} sits on the edge of the chair, with the coat still on.` : `${N} sits down, hands folded in the lap.` },
      ], opts: ways.map((w, i) => ({ t: `${w.t} · ${w.c}%`, v: w.v, go: (w.ok ? "y_" : "n_") + w.k, fx: () => { out.how = w.k; out.lev = w.lev; out.ok = w.ok; }, say: LEV_OPEN[w.k] })) },
      ...Object.fromEntries(Object.keys(yes).map(k => ["y_" + k, { lines: yes[k], go: "code" }])),
      ...Object.fromEntries(Object.keys(no).map(k => ["n_" + k, { lines: no[k], end: "refused" }])),
      code: { lines: [{ who: "you", t: "‘You will need a name for the reports. That way nobody will know it is you.’" }], opts: [
        ...codes.map(c => ({ t: `„${c}“`, go: "pledge", fx: () => { out.code = c; } })),
        { t: "Let them choose", go: "own", fx: () => { out.code = own; } },
      ] },
      own: { lines: [{ who: "c", t: `‘„${own}“. Can it be „${own}“?’` }, { who: "nar", t: "People choose strange names: a dead aunt, a dog. It goes into the file without comment." }], go: "pledge" },
      pledge: { lines: [{ who: "nar", t: "A sheet of paper and a pen. You dictate, and they write in their own hand: ‘I, the undersigned, declare…’ It is signed with the new name." }], opts: [
        { t: "Dictate it. Their own hand, the codename underneath.", go: "sign", fx: () => { out.pledge = "write"; } },
        { t: "A handshake will do.", go: "hand", fx: () => { out.pledge = "hand"; } },
      ] },
      hand: { lines: [{ who: "c", t: "‘No paper at all?’" }, { who: "you", t: "‘Your word is enough for us.’" }, { who: "nar", t: "It is allowed, but rarely. A handshake leaves no page that anyone could find. The file will say ‘verbal commitment’." }], go: "sign" },
      sign: { lines: [{ who: "nar", t: "Then the signature, or the handshake. After that come the rules: tell nobody, not even your priest." }, { who: "nar", t: "You agree the next meeting, and give them a cover telephone number that rings at a duty desk, not in anyone's flat." }, { who: "c", t: "‘And what happens now?’" }, { who: "you", t: "‘Now you go home, and you keep your eyes open.’" }], end: "signed" },
    },
  };
  let fin = false;
  talk(T, { done: key => { if (fin) return; fin = true; closeModal(); return key === "signed" ? signed(v, p, out, want) : refused(v, p, out); } });
}
function signed(v, p, out, want) {
  close(v, "signed"); v.lev = out.lev; v.code = out.code;
  p.need = out.how === "press" ? "silence" : out.how === "need" ? want : (want === "study" ? "study" : "flat");
  makeIM(p, out.code);
  p.cat = catFor(S.t); p.pledge = out.pledge; p.lev = out.lev;
  if (out.pledge === "write") { p.fear = (p.fear || 0) + 5; p.loyal = clamp((p.loyal || 30) + 5); } else { p.risk = Math.max(0, (p.risk || 8) - 4); p.loyal = clamp((p.loyal || 30) - 5); }
  if (out.how === "belief") p.loyal = clamp((p.loyal || 30) + 10);
  if (v.warm >= 1) p.loyal = clamp((p.loyal || 30) + 5);
  p.hist = p.hist || []; p.hist.push({ t: S.t, d: today() ? today().d : "", k: "signed", a: out.how, pl: out.pledge });
  p.pages += 10; sfx.good && sfx.good();
  const cost = out.how === "press" ? 5 + (TRAITS[out.lev] ? TRAITS[out.lev].lev || 1 : 1) * 2 : 3;
  const e = { c: -cost, g: 3 }; applyE(e); gainXP(XP.recruit);
  done(v);
  modal(`<div class="kicker">${VLN()} · Werbung</div><h1>${esc(p.cat)} „${esc(p.code)}“</h1><div class="result">${esc(p.name)} ${out.pledge === "write" ? "signs the Verpflichtungserklärung" : "shakes your hand. Verbal commitment"}. Codename: <b>„${esc(p.code)}“</b>. ${p.cat === "GI" ? "Geheimer Informator" : "IM zur Sicherung (IMS)"}.\n\nThe first Treff is in the calendar. ${chips(e)}</div><button class="next" id="nx">Close the Vorlauf</button>`, m => { m.querySelector("#nx").onclick = closeModal; });
}
function refused(v, p, out) {
  close(v, "refused");
  p.dis = Math.min(95, p.dis + 12); p.fear = (p.fear || 0) + 10; p.pages += 5; addLog(p, "Refused to become an IM"); sfx.bad && sfx.bad();
  const tells = told(p, "werb", out.how === "press" ? 0.45 : 0.3 - (v.warm || 0) * 0.08);
  const e = { c: out.how === "press" ? -4 : -2, o: tells ? 3 : 1, d: tells ? 3 : 0, bu: tells ? -4 : 0 };
  applyE(e);
  done(v);
  modal(`<div class="kicker">${VLN()} · Werbung</div><h1>Refused</h1><div class="result">${esc(p.name)} does not sign. The Vorlauf goes back to the registry with a note: <i>not suitable at present</i>.${tells ? `\n\nWorse: ${esc(pron(p))} talks. By the weekend half the building knows that the Ministry asked.` : `\n\n${esc(p.fn)} will keep quiet. Probably.`} ${chips(e)}</div><button class="next" id="nx">Close the file</button>`, m => { m.querySelector("#nx").onclick = closeModal; });
}
// de kandidaat praat erover: buren horen het, jouw IM's in hetzelfde huis worden zichtbaarder (X2c: risico)
function told(p, when, ch = 0.4) {
  if (R() >= ch) return false;
  addLog(p, "Told the neighbours the Ministry had asked");
  S.people.filter(q => q.status === "im" && q.home === p.home).forEach(q => { q.risk = clamp((q.risk || 8) + 6); });
  ownNote(`${p.name} told people the Ministry had approached ${pron(p) === "she" ? "her" : "him"}.`);
  if (when === "kontakt") inbox("im", `Talk in the building: ${p.name}`, `${p.fn} has been telling the neighbours about a ‘strange conversation’. Nothing definite. Enough for a neighbour to wonder.`, p.id);
  return true;
}

// ---------- Network-tab ----------
function vlHTML() {
  const list = vlOpen(); if (!list.length) return "";
  return `<div class="kicker dbsec">Vorläufe · ${list.length} of ${VL_MAX}</div><ul class="aufb">${list.map(v => { const p = P(v.pid); return p ? `<li><b>${esc(p.name)}</b> · ${esc(ST_L[v.st])}${v.st === "auf" ? ` (${akN(v)}/2)` : ""} · ${esc(when(v))}</li>` : ""; }).join("")}</ul>`;
}

export { VLN, VL_MAX, schedule as vlSchedule, busySet as vlBusy, vlOf, vlOpen, vlCanOpen, vlWhy, vlStart, vlItems, vlRow, vlGo, vlMonth, vlSweep, vlHTML, when as vlWhen };
