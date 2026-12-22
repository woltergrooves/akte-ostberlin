// ===================== X2a · HET IM-NETWERK (opzet in X2-OPZET.md) =====================
// Je netwerk is je eigen cast. De Treff is geen menu meer maar een afspraak op de kalender (dag, dagdeel, plek), een gesprek
// op die plek (talk.js; de oude Treff-acties zijn keuzes) en daarna een kort Treffbericht dat telt.
// S.net = { treffs: [{ im, d, part, place, st }], m: { held, missed, more, out } }   st: 0 open · 1 gehouden · -1 gemist · -2 vervallen
// Per IM (naast loyal/honesty/fear/lies/doubleAgent/held/need/lastTreff): cat, place, every (ritme in dagen), risk, rel, hist, since, lastD.
//   rel = jouw oordeel in het Treffbericht (open|rel|doubt), niet de echte betrouwbaarheid (dat blijft honesty, verborgen).
//   risk = Dekonspiration-risico (X2c geeft het gevolgen); inflated = keren dat je een bericht mooier maakte (X2c).
import { giftRow } from "./stijl.js";   // L4
import { isKeyDate, isOpen } from "./opening.js";
import { NEEDS, TURNS, makeRng } from "./data.js";
import { QUESTS } from "./quest.js";
import { INV, P, R, S, mpNote, deed, clamp, completion, discoverLinks, esc, free, gainXP, imCap, imCount, inbox, invAdd, pc, rand, save, sk, trLabel, turn } from "./state.js";
import { PARTS, PART_L, clockOn, dayLabel, spendTime, today } from "./clock.js";
import { XP } from "./rpg.js";
import { applyE, chips } from "./rules.js";
import { portrait, talk } from "./talk.js";
import { engaged, stage } from "./scene.js";
import { bar10, closeModal, closeSheet, modal, refresh, rerender, toast } from "./ui.js";
import { sfx } from "./audio.js";
import { residentFace } from "./figs.js";
import { imReportOne } from "./turn.js";
import { vlHTML, vlItems, vlMonth, vlRow } from "./vorlauf.js";
import { arcBeat, arcDone, castGreet, castMonth, catFor as catT, everAdd, files92HTML, needText } from "./netcast.js";
import { bindCtl, checkSweep, confrontNodes, ctlRows, exHTML, noteAssign, offNode, offOpt, riskLine, riskTick, seenRoll, treffEnd } from "./netctl.js";

// ---------- plekken ----------
// KW = konspirative Wohnung. Een bank in het park en een café zijn minder veilig (risico per Treff).
const PLACE = {
  linde: { n: "KW „Linde“", at: "Lychener Straße 40, third floor left", risk: 1, nar: "The safe flat smells of floor polish and of nobody living here. On the table stand two cups, and only one of them is clean." },
  bench: { n: "The bench", at: "Kollwitzplatz, the east side", risk: 3, nar: "A bench on Kollwitzplatz, a newspaper, and two people who pretend not to know each other. A pram goes past twice. The Ministry prefers a flat for this." },
  cafe: { n: "The café", at: "by the Hochbahn, Schönhauser Allee", risk: 4, nar: "You take a table at the back of the café. The waitress brings two coffees and does not come back. Overhead a train rumbles past, and anyone could be sitting at the next table." },
};
const placeOf = k => PLACE[k] || PLACE.linde;
// X2b: wat een IM wil, per tijdvak (de Intershop bestaat pas vanaf 1962)
const needL = k => k === "dm" && turn() && turn().ch === 1 ? "West marks" : (NEEDS[k] || needText(k) || "nothing you know of").split(",")[0];

// ---------- categorie per tijdvak (historicus controleert in X2d) ----------
// Akte I: GI (Geheimer Informator, tot 1968). Na Richtlinie 1/68 en 1/79: IMS (Sicherung van een terrein); IMB volgt in X2c.
const catFor = catT;   // X2d: netcast.js
const label = im => `${im.cat || catFor(S.t)} „${im.code}“`;

// figuur voor het portret en de scène
function figOf(p) {
  if (p.sex === "f") return p.age > 45 ? "fig_vrouw" : "fig_burgeres";
  if (p.work === "kerk") return "fig_dominee";
  if (p.work === "fabriek" || p.work === "bouw") return "fig_arbeider";
  return "fig_burger";
}

const faceP = p => p && p.id ? residentFace(p, S.ch) : undefined;   // 22 dec: zelfde gezicht als op straat

// ---------- gegevens ----------
function initIM(im, s) {
  const r = makeRng((s.seed || 1) + im.id.length * 97 + (im.code || "").length * 13);
  if (!im.cat) im.cat = catFor(s.t);
  if (!im.place) im.place = im.need === "silence" || im.need === "flat" ? "linde" : r() < 0.6 ? "linde" : r() < 0.6 ? "bench" : "cafe";
  if (!im.every) im.every = (im.loyal || 30) < 30 ? 14 : r() < 0.5 ? 21 : 28;   // ritme 2–4 weken
  if (im.risk == null) im.risk = 8;
  if (!im.rel) im.rel = "open";
  if (!im.hist) im.hist = [];
  if (im.since == null) im.since = s.t;
}
function netEnsure(s = S) {
  if (!s) return null;
  s.net = s.net || { treffs: [], m: {} };
  s.net.m = s.net.m || {};
  s.net.vl = s.net.vl || [];   // X2b: IM-Vorläufe (vorlauf.js)
  (s.people || []).filter(p => p.status === "im").forEach(im => initIM(im, s));
  return s.net;
}

// ---------- Treffs plannen (pure functie op een spelstand: ook voor de save-migratie) ----------
// Elk IM één Treff in de rest van de maand, twee bij een ritme van twee weken. Op een werkdag 's avonds, op een vrije dag
// overdag; nooit op het dagdeel van een vast moment, nooit twee Treffs tegelijk.
function planTreffs(s, ims) {
  const net = netEnsure(s), T = TURNS[s.t];
  if (!T || T.late || s.civ || s.noClock || !s.days || !s.days.length || !s.day) return;
  const r = makeRng((s.seed || 1) + s.t * 313 + 11 + (ims ? ims.length * 7 : 0));
  const busy = new Set(net.treffs.filter(x => !x.st).map(x => x.d + "|" + x.part));
  s.days.forEach(dy => (dy.q || []).forEach(id => { const d = QUESTS.find(q => q.id === id); busy.add(dy.d + "|" + ((d && d.part) || "morning")); }));
  const from = s.day.i + (s.day.part === "morning" ? 0 : 1), days = s.days.slice(from).filter(d => !isKeyDate(d.d));   // V1: geen Treff op een sleuteldag
  if (!days.length) return;
  (ims || s.people.filter(p => p.status === "im")).forEach(im => {
    const k = im.every <= 14 && days.length >= 4 ? 2 : 1;
    for (let j = 0; j < k; j++) {
      const lo = Math.floor(days.length * j / k), hi = Math.max(lo + 1, Math.floor(days.length * (j + 1) / k)), n = hi - lo, off = Math.floor(r() * n);
      for (let c = 0; c < n; c++) {
        const dy = days[lo + (c + off) % n]; if (!dy) continue;
        const part = (dy.free ? ["day", "evening"] : ["evening", "day"]).find(p => !busy.has(dy.d + "|" + p));
        if (!part) continue;
        busy.add(dy.d + "|" + part); net.treffs.push({ im: im.id, d: dy.d, part, place: im.place, st: 0 }); break;
      }
    }
  });
  net.treffs.sort((a, b) => (a.d + PARTS.indexOf(a.part)).localeCompare(b.d + PARTS.indexOf(b.part)));
}
// nieuwe maand (startTurn, na clockStart): wat nog openstond is gemist, dan opnieuw plannen
// V1: het eerste IM komt niet op de dag van de Muur maar een week later (opening.js OPEN.treff); clock.js roept dit bij elke nieuwe dag aan
export function castLate() {
  if (!S || S.civ || S.ch !== 1 || !clockOn() || !isOpen("treff") || !netEnsure()) return;
  const was = new Set(S.people.filter(p => p.status === "im").map(p => p.id)); castMonth();
  const nw = S.people.filter(p => p.status === "im" && !was.has(p.id)); if (nw.length) planTreffs(S, nw);
}
function netMonth() {
  const net = netEnsure(); if (!net) return;
  net.treffs.filter(x => !x.st).forEach(x => missTreff(x));
  // X2d: de categorie verandert bij de sprong (netcast.js imCarry), niet elke maand
  S.people.filter(p => p.status === "im" && !p.cat).forEach(im => { im.cat = catFor(S.t); });
  if (isOpen("treff")) castMonth();   // X2d: Kessler draagt het vaste IM van deze Akte over (V1: in Akte I pas op 21 augustus, zie castLate)
  checkSweep(true); riskTick();   // X2c: controles van vorige maand, risico-tik (waarschuwing of opgebrand)
  net.treffs = []; net.m = {};
  planTreffs(S);
  vlMonth();   // X2b: open Vorläufe krijgen een afspraak in de nieuwe maand
}
// een nieuw IM halverwege de maand krijgt meteen een eerste Treff
function netJoin(im) { if (!S) return; netEnsure(); everAdd(im); if (!S.days) return; initIM(im, S); if (clockOn() && !S.net.treffs.some(x => x.im === im.id && !x.st)) planTreffs(S, [im]); }

// ---------- gemist ----------
function missTreff(tr) {
  const im = P(tr.im);
  if (!im || im.status !== "im") { tr.st = -2; return; }
  tr.st = -1; im.loyal = clamp((im.loyal || 30) - 8); im.risk = clamp((im.risk || 0) + 2); im.hist = im.hist || []; im.hist.push({ t: S.t, d: tr.d, k: "missed" });   // X2c: alleen wachten valt op
  S.net.m.missed = (S.net.m.missed || 0) + 1;
  inbox("im", `Treff missed: ${label(im)}`, `${im.fn} waited at ${placeOf(tr.place).n} for forty minutes. Then went home. (Loyalty −8)`, im.id);
}
// voorbij en niet gehouden = gemist (de strook en het Dienstbuch roepen dit aan)
function netSweep() {
  if (!S || !S.net || !clockOn()) return;
  checkSweep();   // X2c
  const dy = today(); if (!dy) return;
  const pi = PARTS.indexOf(S.day.part);
  S.net.treffs.forEach(tr => {
    if (tr.st) return;
    const im = P(tr.im); if (!im || im.status !== "im") { tr.st = -2; return; }
    if (S.day.over || tr.d < dy.d || (tr.d === dy.d && PARTS.indexOf(tr.part) < pi)) missTreff(tr);
  });
}
const treffsOn = d => S && S.net ? S.net.treffs.filter(x => x.d === d && !x.st && P(x.im) && P(x.im).status === "im") : [];
const nextTreff = im => S && S.net ? S.net.treffs.find(x => x.im === im.id && !x.st) : null;
const treffWhen = tr => tr ? `${dayLabel({ d: tr.d })} · ${PART_L[tr.part]} · ${placeOf(tr.place).n}` : "";

// ---------- dagplan (dienstbuch.js) ----------
function planItems(dy) { netSweep(); return [...treffsOn(dy.d).map(tr => ({ part: tr.part, k: "treff", im: tr.im })), ...vlItems(dy)]; }
function planRowTreff(it) {
  if (it.k === "vl") return vlRow(it);   // X2b
  const tr = treffsOn(today().d).find(x => x.im === it.im && x.part === it.part); const im = tr && P(tr.im);
  if (!im) return null;
  const pl = placeOf(tr.place);
  return { t: `Treff · ${label(im)}`, s: `${pl.n}, ${pl.at}. ${im.name} wants ${needL(im.need)}.`, go: () => treffGo(tr) };
}

// ---------- de Treff ----------
function sceneOf(tr, im) {
  const fig = figOf(im);
  if (tr.place === "bench") return "kplatz";
  if (tr.place === "cafe") return { ix: "op", op: { room: "cafe", figs: [{ fig, face: faceP(im), at: [-0.2, -1.3], ry: 0.2 }] } };
  return { ix: "op", op: { room: "flat", figs: [{ fig, face: faceP(im), at: [0.5, -1.0], ry: -0.3 }] } };
}
function treffGo(tr) {
  const im = P(tr.im); if (!im || im.status !== "im" || tr.st || engaged()) return;
  if (clockOn() && PARTS.indexOf(S.day.part) < PARTS.indexOf(tr.part)) S.day.part = tr.part;
  closeSheet(); closeModal();
  stage(sceneOf(tr, im), () => runTreff(tr, im));
}

// openingszinnen per motief (twee per motief, gekozen per IM); geen tijdvak-gebonden details
const GREET = {
  dm: [() => turn().ch === 1 ? "‘My daughter wants real jeans from over there, in the West. You can't buy those with our money.’" : "‘My daughter wants real jeans from the Intershop. You can't buy those with our money, only with Westgeld.’", "‘I counted my savings again last night, and I'm still short. In real money, I mean, not ours.’"],
  kaffee: ["‘My sister-in-law gets real coffee sent from Hamburg. She makes a point of drinking it whenever I visit.’", "‘You can smell the coffee on people with relatives in the West. I never thought I'd envy a smell.’"],
  flat: ["‘There are four of us in two rooms. My son sleeps in the hall, and at fourteen he's longer than the hall is.’", "‘The housing office says the wait is eleven years. I said I'd be dead by then. They said then it would go faster.’"],
  study: ["‘My daughter's marks are good, but not her marks for social activity. She doesn't sing loudly enough at the flag ceremony.’", "‘My son wants to study medicine. At the school they told me medicine wants the son of a worker.’"],
  silence: ["‘You still have that paper I signed, I suppose. It's in a drawer somewhere, isn't it.’", "‘I've done everything you asked of me. I'd like to know when it will finally be enough.’"],
};
const BYE = {
  hi: ["‘Same time in a fortnight, then? Or whenever you say, of course.’", "‘Thank you for today. I really do mean that.’"],
  mid: ["‘I'll leave first. You count to a hundred before you follow.’", "‘We don't take the same tram home. I know, I know.’"],
  lo: ["‘Is that all for today? Then I'll be going.’", "‘You'll call me when you need me. You always do.’"],
};

function runTreff(tr, im) {
  const arc = arcBeat(im); if (arc && arc.script) return runArc(tr, im, arc);   // X2d: vast IM, eigen gesprek
  const pl = placeOf(tr.place), N = im.fn, ix = (im.id.charCodeAt(1) || 0) % 2;
  const rep = imReportOne(im);
  const item = { dm: "dm", kaffee: "kaffee" }[im.need], have = item ? S.inv[item] || 0 : 0;
  const cProbe = pc(35 + sk("verh") * 10 + (im.fear || 0) / 4), cWin = pc(40 + sk("ueb") * 10 - (im.lies || 0) * 5);
  const probeOk = R() * 100 < cProbe, winOk = R() * 100 < cWin;
  const claims = []; S.people.forEach(q => Object.entries(q.known).forEach(([t, k]) => { if (k.s === "IM" && k.im === im.id) claims.push([q, t]); }));
  const missedLast = (im.hist || []).slice(-1)[0] && im.hist.slice(-1)[0].k === "missed";
  let how = "none";
  const seen = seenRoll(tr, im), worry = riskLine(im), conf = confrontNodes(im);   // X2c
  const n = (k, lines, extra) => ({ lines, go: "task", ...extra });
  // keuzes (de oude Treff-acties)
  const opts = [];
  if (item && have) opts.push({ t: `Give ${INV[item][0]}`, d: "pay", go: "r_pay", fx: () => { how = "pay"; invAdd(item, -1); im.loyal = clamp((im.loyal || 0) + 25); im.honesty = Math.min(100, im.honesty + 10); } });
  else if (im.need === "flat" || im.need === "study") opts.push({ t: "‘I'll see what I can do.’", d: "promise", go: "r_promise", e: { g: -3 }, fx: () => { how = "promise"; im.loyal = clamp((im.loyal || 0) + 30); } });
  else if (im.need === "silence") opts.push({ t: "‘The paper stays where it is.’", d: "promise", go: "r_silence", fx: () => { how = "promise"; im.loyal = clamp((im.loyal || 0) + 15); im.fear = (im.fear || 0) + 5; } });
  if (S.inv.buck) opts.push({ t: "Give Bückware", go: "r_buck", fx: () => { how = "buck"; invAdd("buck", -1); im.loyal = clamp((im.loyal || 0) + 10); } });
  opts.push({ t: "Mention the Kaderakte", v: "drohen", go: "r_press", e: { c: -3 }, fx: () => { how = "press"; im.fear = (im.fear || 0) + 20; im.loyal = clamp((im.loyal || 0) - 10); im.honesty = Math.max(10, im.honesty - 8); im.extra = 1; } });
  opts.push({ t: `Ask for the details · ${cProbe}%`, v: "nachfragen", go: probeOk ? "r_probe" : "r_probe_no", fx: () => { how = "probe"; probeFx(im, probeOk); } });
  opts.push({ t: `Talk about the future · ${cWin}%`, go: winOk ? "r_win" : "r_win_no", fx: () => { how = "win"; if (winOk) { im.loyal = clamp((im.loyal || 0) + 18); im.honesty = Math.min(100, im.honesty + 5); gainXP(XP.talk); } } });
  if (claims.length && S.mk >= 1) opts.push({ t: "Cross-check their reports · 1 MP", v: "nachfragen", go: "r_check", fx: () => { how = "check"; S.mk = Math.max(0, S.mk - 1); mpNote(1); deed("check"); } });
  if (conf) opts.unshift(conf.opt);
  if (S.inv.kas && !im.held) opts.push({ t: "Switch on the recorder", go: "r_rec", e: { c: -2 }, fx: () => { how = "rec"; invAdd("kas", -1); im.held = true; } });

  // cross-check: vooraf uitrekenen wat er klopt (het toepassen gebeurt pas bij de keuze)
  const chk = claims.map(([q, t]) => [q, t, q.traits.includes(t)]);
  const chkLines = chk.slice(0, 3).map(([q, t, ok]) => ({ who: "nar", t: ok ? `✓ ${q.name}: ${trLabel(t)}. It holds.` : `✗ ${q.name}: ‘${trLabel(t)}’. Nobody else has heard of it.` }));
  if (im.doubleAgent) chkLines.push({ who: "nar", t: "And the answers come too quickly and too smoothly, as if they had been rehearsed for someone else as well." });
  const checkFx = () => { chk.forEach(([q, t, ok]) => { if (ok) q.known[t] = { s: "zeker" }; else { delete q.known[t]; im.lies = (im.lies || 0) + 1; } }); if (im.doubleAgent && R() < 0.6) im.known.dubbel = { s: "zeker" }; discoverLinks(); };

  // opdracht: op wie? (buren of collega's die je nog niet kent)
  const targets = S.people.filter(q => q !== im && free(q) && !q.family && (q.home === im.home || (q.work && q.work === im.work))).sort((a, b) => completion(a) - completion(b)).slice(0, 3);
  const bye = BYE[(im.loyal || 0) >= 60 ? "hi" : (im.loyal || 0) >= 30 ? "mid" : "lo"];

  const T = {
    cast: { im: { n: `${im.name} · ${label(im)}`, fig: figOf(im), face: faceP(im) } },
    start: "open",
    nodes: {
      open: { lines: [{ who: "nar", t: pl.nar }, ...(seen ? [{ who: "nar", t: seen }] : []), ...(worry ? [{ who: "im", t: worry }] : []), ...(missedLast ? [{ who: "im", t: "‘Last time I waited forty minutes for you. I thought something had happened. To me, I mean.’" }] : []), { who: "im", t: castGreet(im) ? `‘${castGreet(im)}’` : (g => typeof g === "function" ? g() : g)((GREET[im.need] || GREET.silence)[ix]) }], go: "rep" },
      rep: { lines: [rep ? { who: "im", t: rep.line } : { who: "im", t: "‘I've got nothing for you this time. People are careful at the moment, or they're careful around me.’" }, ...(im.doubleAgent ? [{ who: "nar", t: `${N} answers before you have even finished asking the question.` }] : [])], opts: opts.map(o => ({ t: o.t, v: o.v, go: o.go, e: o.e, fx: o.fx })) },
      r_pay: n(0, [{ who: "im", t: "‘Thank you. Thank you very much.’" }, { who: "nar", t: `${N} puts it away without looking at it. The thanks sound sincere.` }]),
      r_promise: n(0, [{ who: "im", t: "‘You can really do that for us? Really?’" }, { who: "nar", t: "Now you must keep your word. Somebody in the housing section at the Rat des Stadtbezirks owes Kessler a favour. Kessler will ask what the favour was spent on." }]),
      r_silence: n(0, [{ who: "im", t: "‘Where it is. Yes, I understand.’" }, { who: "nar", t: `${N} hears the threat in your promise as well. That is what it was there for.` }]),
      r_buck: n(0, [{ who: "im", t: "‘My children have never seen one of these in their lives.’" }, { who: "nar", t: `${N} puts it into the string bag, under the newspaper.` }]),
      r_press: n(0, [{ who: "you", t: "‘It would be a pity for your file, I mean. Files are long, and they outlive people.’" }, { who: "im", t: "‘I'll bring you more next time. I promise. Much more.’", tone: "shake" }]),
      r_probe: n(0, [{ who: "you", t: "‘Which day was that, and what time? Who else was there?’" }, { who: "nar", t: im.doubleAgent && !im.known.dubbel ? "The dates don't fit. You push, and it comes out: they have been talking to the other side as well." : `${N} answers every question. The details hold, or at least they hold together.` }]),
      r_probe_no: n(0, [{ who: "you", t: "‘Which day was that, and what time? Who else was there?’" }, { who: "im", t: "‘Don't you trust me? After everything I've done for you?’" }, { who: "nar", t: `${N} looks at the clock on the wall. Loyalty does not like being questioned.` }]),
      r_win: n(0, [{ who: "nar", t: `You talk about the children, a holiday on the Black Sea, and the Republic in twenty years. ${N} leaves smiling.` }]),
      r_win_no: n(0, [{ who: "nar", t: `${N} nods politely at the future. It is obvious that ${im.sex === "f" ? "she" : "he"} doesn't believe a word of it.` }]),
      r_check: n(0, [{ who: "nar", t: "You lay the reports next to what the bugs and the other sources say." }, ...chkLines]),
      r_rec: n(0, [{ who: "nar", t: "The recorder in your bag hums quietly. The neighbours, the money, a cousin in the Party: it is all on tape now. You already hold the signed pledge in the safe, so the tape is a second lock on the same door. Taping a source is Kessler's habit, not the Ministry's, and you have picked it up." }]),
      task: { lines: [{ who: "nar", t: `Before ${N} leaves, you decide who to watch next.` }], opts: [
        ...targets.map(q => ({ t: `Keep an eye on ${q.name}`, v: "melden", go: "bye", fx: () => { im.assign = q.id; noteAssign(im, q); } })),
        { t: "‘Keep your ears open.’", go: "bye" },
        offOpt,
      ] },
      end_off: offNode(im),
      ...(conf ? conf.nodes : {}),
      bye: { lines: [{ who: "im", t: bye[ix] }], end: "done" },
    },
  };
  // fx van de cross-check pas bij de keuze
  const ck = T.nodes.rep.opts.find(o => o.go === "r_check"); if (ck) { const f = ck.fx; ck.fx = s => { f(s); checkFx(); }; }
  let fin = false;
  talk(T, { done: (key, e) => { if (fin) return; fin = true; if (e && Object.keys(e).length) applyE(e); if (treffEnd(key, tr, im)) return; treffReport(tr, im, rep, how); } });
}
// X2d: een beat van een vast IM. Eerst de plek, dan hun eigen gesprek, dan het Treffbericht zoals altijd.
function runArc(tr, im, arc) {
  const seen = seenRoll(tr, im), pl = placeOf(tr.place);
  const sc = { ...arc.script, nodes: { ...arc.script.nodes, _in: { lines: [{ who: "nar", t: pl.nar }, ...(seen ? [{ who: "nar", t: seen }] : [])], go: arc.script.start } }, start: "_in" };
  let fin = false;
  talk(sc, { done: (key, e, said, en) => {
    if (fin) return; fin = true; arcDone(im);
    if (e && Object.keys(e).length) applyE(e);
    const r = en && en.r;
    treffReport(tr, im, r ? { txt: r, line: r } : null, "arc");
  } });
}
function probeFx(im, ok) {
  if (!ok) { im.loyal = clamp((im.loyal || 0) - 5); return; }
  im.honesty = Math.min(100, im.honesty + 5); gainXP(XP.talk);
  if (im.doubleAgent && !im.known.dubbel) { im.known.dubbel = { s: "zeker" }; return; }
  const cl = []; S.people.forEach(q => Object.entries(q.known).forEach(([t, k]) => { if (k.s === "IM" && k.im === im.id) cl.push([q, t]); }));
  if (cl.length) { const [q, t] = rand(cl); if (q.traits.includes(t)) q.known[t] = { s: "zeker" }; else { delete q.known[t]; im.lies = (im.lies || 0) + 1; } discoverLinks(); }
}

// ---------- het Treffbericht (kort; telt) ----------
const FIELDS = [
  { id: "info", label: "Information received", opts: [["as", "As reported"], ["more", "Make more of it"], ["out", "Leave it out"]] },
  { id: "rel", label: "Assessment of the source", opts: [["rel", "Reliable"], ["open", "Not yet verified"], ["doubt", "Doubtful"]] },
];
function treffReport(tr, im, rep, how) {
  const pick = { info: rep ? "as" : null, rel: "open" };
  const fields = FIELDS.filter(f => f.id !== "info" || rep);
  modal(`<div class="kicker">Treffbericht · ${esc(dayLabel({ d: tr.d }))} · ${esc(placeOf(tr.place).n)}</div><h1>${esc(label(im))}</h1>
    <div class="report">One page. Kessler reads the first line and the last. ${how === "arc" && rep ? `<i>${esc(rep.txt)}</i>` : rep ? `What ${esc(im.fn)} said: <i>${esc(rep.txt)}</i>` : `${esc(im.fn)} brought nothing.`}</div>
    <div class="fform">${fields.map(f => `<div class="ffield"><div class="flab">${esc(f.label)}</div><div class="fopts">${f.opts.map(([v, l]) => `<button class="fchip${pick[f.id] === v ? " on" : ""}" data-f="${f.id}" data-v="${v}">${esc(l)}</button>`).join("")}</div></div>`).join("")}</div>
    <p class="note" id="tbn"></p>
    <button class="next" id="nx">Sign the Treffbericht</button>`, m => {
    const note = () => { m.querySelector("#tbn").textContent = pick.info === "more" ? "Kessler likes a report with something in it. Somebody may check it one day." : pick.info === "out" ? `It stays between you and ${im.fn}. And whoever else was listening.` : pick.rel === "rel" && !im.lies ? "Vouching costs nothing. Until it does." : ""; };
    m.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { sfx.click(); pick[b.dataset.f] = b.dataset.v; m.querySelectorAll(`[data-f="${b.dataset.f}"]`).forEach(x => x.classList.toggle("on", x === b)); note(); });
    note();
    m.querySelector("#nx").onclick = () => { closeModal(); fileTreff(tr, im, rep, how, pick); };
  }, { lock: true });
}
function fileTreff(tr, im, rep, how, pick) {
  const e = { xp: 0 }; const net = netEnsure();
  if (pick.info === "more") { e.g = 2; im.inflated = (im.inflated || 0) + 1; net.m.more = (net.m.more || 0) + 1; }
  if (pick.info === "out") { e.c = 2; e.g = -1; if (rep && rep.tid && P(rep.tid)) P(rep.tid).pages = Math.max(0, P(rep.tid).pages - 2); net.m.out = (net.m.out || 0) + 1; }
  if (pick.rel === "rel") e.g = (e.g || 0) + 1;
  im.rel = pick.rel;
  tr.st = 1; im.lastTreff = S.t; im.lastD = tr.d;
  const same = (im.hist || []).filter(h => h.k === "held" && h.p === tr.place).length;
  im.risk = clamp((im.risk || 0) + placeOf(tr.place).risk + (same >= 2 ? 1 : 0));
  im.hist.push({ t: S.t, d: tr.d, k: "held", p: tr.place, a: how, i: pick.info || "none" });
  net.m.held = (net.m.held || 0) + 1; deed("treff");
  delete e.xp; applyE(e); gainXP(XP.report);
  sfx.stamp && sfx.stamp();
  if (clockOn()) spendTime(1);
  save(); refresh(); rerender();
  toast(`Treffbericht filed: ${esc(label(im))}.${chips(e) ? " " + chips(e) : ""}`);
}

// ---------- Dienstbuch-tab Network ----------
const RISK_L = r => r >= 60 ? "high" : r >= 30 ? "raised" : "low";
const REL_L = { open: "not yet verified", rel: "reliable (your word)", doubt: "doubtful (your word)" };
const netBadge = () => S && S.net && clockOn() && today() ? treffsOn(today().d).length : 0;
function netView(el) {
  netEnsure();
  if (S.civ) { el.innerHTML = files92HTML(); return; }   // X2d: 1992
  netSweep();
  const ims = S.people.filter(p => p.status === "im");
  const dy = clockOn() ? today() : null;
  const lastH = im => (im.hist || []).filter(h => h.k === "held").slice(-1)[0];
  el.innerHTML = `<p class="who">Your informers: ${ims.length} of ${imCap()}. Five is as many as one officer can meet properly. An IM you do not meet stops telling you things. One you meet too often, in the same place, gets seen.</p>
    ${ims.map(im => { const nt = nextTreff(im), lh = lastH(im); return `<div class="imcard"><img alt="" data-port="${im.id}"><div class="imc">
      <div class="kicker">${esc(label(im))} · since ${esc((TURNS[im.since] || turn()).label)}</div><b>${esc(im.name)}</b> <small>${esc(im.job || "")}</small>
      <div class="imrow"><small>Wants</small> ${esc(needL(im.need))}</div>
      ${giftRow(im)}
      <div class="imrow"><small>Loyalty</small> ${bar10(im.loyal || 0)}</div>
      <div class="imrow"><small>Risk</small> <span class="imrisk r-${RISK_L(im.risk || 0)}">${RISK_L(im.risk || 0)}</span> <small class="muted">· ${esc(placeOf(im.place).n)}</small></div>
      <div class="imrow"><small>Source</small> ${esc(im.known && im.known.dubbel ? "double game exposed" : im.lies ? `${im.lies} lie${im.lies > 1 ? "s" : ""} caught` : REL_L[im.rel] || REL_L.open)}</div>
      <div class="imrow"><small>Last Treff</small> ${lh ? esc(dayLabel({ d: lh.d }) + " " + lh.d.slice(0, 4)) : "—"}</div>
      <div class="imrow"><small>Next Treff</small> ${nt ? `<b>${esc(treffWhen(nt))}</b>` : `<span class="muted">${clockOn() ? "not this month" : "—"}</span>`}</div>
      ${ctlRows(im)}
      ${nt && dy && nt.d === dy.d ? `<button class="act dbrow" data-meet="${S.net.treffs.indexOf(nt)}"><b>Go to the Treff</b><span>${esc(PART_L[nt.part])} · ${esc(placeOf(nt.place).at)}</span></button>` : ""}
    </div></div>`; }).join("") || `<p class="muted">You have no informers yet.</p>`}
    ${vlHTML()}
    ${exHTML()}
    ${S.net.treffs.length ? `<div class="kicker dbsec">Treffs this month</div><ul class="aufb">${S.net.treffs.map(tr => { const im = P(tr.im); return im ? `<li class="${tr.st ? "muted" : ""}"><b>${esc(dayLabel({ d: tr.d }))} · ${esc(PART_L[tr.part])}</b> ${esc(label(im))}, ${esc(placeOf(tr.place).n)}${tr.st === 1 ? " · held" : tr.st === -1 ? " · missed" : tr.st === -2 ? " · cancelled" : ""}</li>` : ""; }).join("")}</ul>` : ""}`;
  el.querySelectorAll("[data-port]").forEach(img => { const im = P(img.dataset.port); const src = im ? portrait({ fig: figOf(im), ry: 0.35, n: im.name, face: faceP(im) }) : ""; if (src) img.src = src; else img.remove(); });
  el.querySelectorAll("[data-meet]").forEach(b => b.onclick = () => treffGo(S.net.treffs[+b.dataset.meet]));
  bindCtl(el, () => netView(el));   // X2c: plek, controle, afschakelen
}

// ---------- briefing en maandrapport ----------
function netBriefHTML() {
  if (!S.net || !S.net.treffs.length) return "";
  const list = S.net.treffs.filter(x => !x.st && P(x.im)).slice(0, 5);
  return list.length ? `<div class="kicker dbsec">Treffs</div><ul class="brief">${list.map(tr => `<li><b>${esc(label(P(tr.im)))}</b> · ${esc(treffWhen(tr))}</li>`).join("")}</ul>` : "";
}
function netRepHTML() {
  const m = S.net && S.net.m; if (!m || !(m.held || m.missed)) return "";
  return `<p class="note">Treffs: <b>${m.held || 0}</b> held${m.missed ? `, <b>${m.missed}</b> missed` : ""}${m.more ? ` · ${m.more} report${m.more > 1 ? "s" : ""} made more of` : ""}${m.out ? ` · ${m.out} left out` : ""}.</p>`;
}

export { runArc, needL, PLACE, catFor, label as imLabel, figOf, faceP, initIM, netEnsure, planTreffs, netMonth, netJoin, netSweep, treffsOn, nextTreff, treffWhen, planItems, planRowTreff, treffGo, netView, netBadge, netBriefHTML, netRepHTML };
