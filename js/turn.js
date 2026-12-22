// ===================== SPELVERLOOP: hoofdstukken, beurt starten, briefing, maandtikken =====================
import { chalStart, heatMonth, heatStart } from "./heat.js";   // L6
import { imPlan, styleMonth } from "./stijl.js";   // L4
import { remember, denMonth, memLines } from "./geheugen.js";
import { fxMonth, fxLines } from "./fuchs.js";
import { TALKST } from "./talksT.js";
import { talk } from "./talk.js";
import { stage } from "./scene.js";
import { order26, pick26 } from "./abt26.js";
import { x5Lines2 } from "./quest.js";
import { imContra, researchMonth } from "./onderzoek.js";
import { CHAPTERS, FAKEABLE, fakeable, HOLIDAYS, NEWS_SRC, OVERHEARD, RANKS, SLOGANS, TRAITS, TURNS, YOU_BORN, applyEra, chapterStart, eraPerson, generatePeople, makeLinks, makeRng, monthOf, nextT, plusT, reviewT } from "./data.js";
import { LEAK_EVENT, SAT_SRC, makeClip } from "./satire.js";
import { sfx } from "./audio.js";
import { MINI, playMinigame } from "./minigames.js";
import { CHRONICLE } from "./lexicon.js";
import { assignLife, goalText, lifeTick, regular } from "./life.js";
import { ERRANDS, XP, XP_PER_POINT } from "./rpg.js";
import { KID, chooseKeeper, tunnelLines } from "./quest.js";
import { fallLines } from "./ending.js";
import { freiMonth } from "./frei.js";
import { handbook } from "./interior.js";
import { badgeCheck } from "./collect.js";   // spoor D · W6d
import { briefOrders, mainsInPlan, questsStart } from "./qengine.js";
import { applyE, maybeCase, queueEvents } from "./rules.js";
import { Bd, LH, P, Pron, QUOTA, R, S, addLog, clamp, discoverLinks, mkRefill, esc, free, gainXP, imCount, inbox, invAdd, lifePending, points, pron, rand, rank, rep, save, setS, showPromo, sk, svc, trLabel, turn, whereLabel } from "./state.js";
import { back, closeModal, modal, refresh, setMode, setWalkTurn } from "./ui.js";
import { openDienstbuch } from "./dienstbuch.js";
import { netBriefHTML, netMonth } from "./net.js";
import { castSeed, imCarry } from "./netcast.js";
import { PART_L, agendaHTML, clockOn, clockSeed, clockStart, clockTod, dayLabel, today } from "./clock.js";

import { looseLines, looseMonth } from "./loose.js";
import { shortLines, shortMonth } from "./short.js";
import { tapeMonth } from "./opstape.js";
import { appMonth, appLines } from "./apparat.js";
import { w4Lines, w4Start } from "./posten.js";
import { levenLines, logLife, pickSeed, startLife } from "./leven.js";
import { FILMS, chapterFilm, filmsOn } from "./prolog.js";
import { lvOf, settle, yearsConscience } from "./balance.js";
import { hunchMonth } from "./hunch.js";   // L2
import { applyCarry, keepCarry, reach } from "./startform.js";   // L3
import { relicMonth } from "./relics.js";

// ===================== SPELVERLOOP =====================
// Plan: met manpower per dag vraagt Kessler de helft meer resultaten (1 → 2, 2 → 3, 3 → 5, 4 → 6)
const planRes = n => lvOf(S).plan(n);   // Q9: de factor hangt van de moeilijkheid af (gewoon: 1,5)
// R4: vaste data die in een bepaalde maand anders zijn dan het feestdagenlijstje
const HOL_T = { "1961-aug": "13 August: the sector border is closed", "1962-aug": "13 August: one year of the ‘Antifascist Protection Wall’", "1976-apr": "23 April: the Palast der Republik opens" };
const NUMW = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen"];
// R4: een hoofdstuk beginnen. quiet = nieuw spel (geen tijdsprong). Geeft de regels voor het tussenstuk terug.
function enterChapter(n, quiet) {
  if (!quiet) { keepCarry(n); reach(n); }   // L3
  const C = CHAPTERS[n - 1], y = C.y0, r = makeRng(S.seed + n * 977), lines = [];
  const before = new Set(S.people.map(p => p.id));
  applyEra(n); S.films = []; S.watch = {}; S.fol = {}; S.volTip = null; S.str = null; S.strN = {}; S.alexN = 0; delete S.trip; if (S.house) S.house.pts = 0;   // W1a: nieuwe Akte, nieuwe gewoonten
  const all = [...S.people, ...(S.kids || [])];
  all.forEach(p => { p.age = y - p.by; });
  if (!quiet) {
    const jy = y - Math.round((y - TURNS[S.t - 1].y) * (0.3 + r() * 0.5));   // ergens in de sprong
    S.people.forEach(p => {
      const story = !p.id.startsWith("p"), was = p.status;
      if (p.family) return;
      if (was === "gevangen") {
        if (!story && r() < 0.5) { p.status = "uitgereisd"; addLog(p, `Bought free by Bonn in ${jy}`); lines.push([p.name, `Bought free by Bonn in ${jy}. Lives in Hamburg now.`]); }
        else { p.status = "vrij"; p.fear = 45; p.dis = Math.min(95, p.dis + 10); addLog(p, `Released in ${jy}`); lines.push([p.name, `Released in ${jy}. Came home thinner, and quieter.`]); }
      } else if (was === "zersetzt") { p.status = "vrij"; p.fear = 30; if (story || p.pages >= 10) lines.push([p.name, "Picked up the pieces, slowly. Never found out who broke them."]); }
      else if (was === "im") { const l = imCarry(p, n, jy, y, r); if (l) lines.push(l); } else if (was === "gevlucht" && story) lines.push([p.name, "In the West."]);   // X2d: bij een IM beslist de geschiedenis
      p.fear = Math.round((p.fear || 0) * 0.3); p.hide = 0; p.suspected = false; p.betrayed = undefined; p.caught = false;
    });
  }
  S.people = all.filter(p => p.family || p.age >= 16);
  S.kids = all.filter(p => !S.people.includes(p));
  S.people.forEach(p => eraPerson(p, n, r));
  castSeed(n);   // X2d: de vaste IM's (netcast.js), vóór assignLife
  if (!quiet) {
    const grown = S.people.filter(p => !before.has(p.id));
    grown.filter(p => !p.id.startsWith("p") && !p.cast).forEach(p => lines.push([p.name, `${p.age} now, ${p.job.split(" — ")[0]}. ${p.id === "brandt" && S.flags.brandtAerial ? "The boy from the courtyard in 1961." : p.id === "anna" ? "A baby when the Wall went up." : p.id === "micha" ? "Born after the Wall." : "A child the last time you looked."}`]));
    const g2 = grown.filter(p => p.id.startsWith("p")).length; if (g2) lines.push(["The district", `${g2} new faces: children in ${TURNS[S.t - 1].y}, adults now.`]);
    S.t = chapterStart(n);
  }
  S.ch = n;
  // jij: rang, gezin
  if (S.rank < C.rank) { S.rank = C.rank; S.xp = Math.max(S.xp, RANKS[C.rank].xp); }
  if (!quiet && n === 4) lines.splice(0, lines.length, ...fallLines(S));   // B4: 1990–91 in plaats van „wat werd er van ze“
  if (!quiet && n !== 4) lines.unshift(["You", n === 2 ? `${RANKS[S.rank].id}, ${y - YOU_BORN}. Married Katrin in February 1962. Jens was born in November 1975.` : `${RANKS[S.rank].id}, ${y - YOU_BORN}. Jens is seven. ${S.flags.thomasPlan ? "Thomas tests turbines in the test bay at Bergmann-Borsig, since 1977." : S.flags.thomasRecuse ? "Thomas lost his drawing board in 1977. Someone else wrote the plan." : "Thomas still draws turbines at Bergmann-Borsig."}${S.flags.thomasRep61 ? " He never asks about 1961." : ""}`]);
  if (!quiet) lines.push(...shortLines(n));   // W2b: wachtlijsten, telefoon, de wens van thuis
  if (!quiet) lines.push(...appLines(n));   // spoor A · Apparaat: wat er van je collega's werd
  if (!quiet) lines.splice(2, 0, ...levenLines(n));   // spoor C · L1
  if (!quiet) lines.push(...w4Lines(n));   // spoor C · W4
  if (!quiet) lines.push(...memLines(n));   // spoor A · Wijk: wie nog oversteekt
  if (!quiet && n === 3) lines.push(...x5Lines2(S), ...fxLines(n));   // spoor B · X5 Akte II: Pohl, Kessler, R. F.
  if (!quiet && n === 2) lines.splice(1, 0, ...tunnelLines(S));   // Q1: wat er van de tunnelnacht werd
  if (!quiet && n === 2 && S.tunnel && S.tunnel.report62) lines.push(["Kessler", "Major now. The grey folder from September 1962 is still in his bottom drawer. The lock hasn't worked since 1971."]);
  else if (!quiet && n === 2 && S.flags.tunnelTip) lines.push(["Kessler", "Major now. He still keeps a report from September 1962 in his bottom drawer."]);
  // Q2: wat er van het kind en van Thomas werd, voor Akte III
  if (!quiet && n === 3 && S.tunnel && S.tunnel.kid) { const k = KID[S.tunnel.kid], e = S.tunnel.kidEnd; lines.push([k.who.split(",")[0], { freed: "Finished his apprenticeship. Asked once more, in 1980, who rang Keibelstraße that night.", court: "Lost his place at the EOS. Works nights at the gasworks.", im: "Still reporting. Never about you, as far as you know.", ban: "Has not been back since 1977. The flowers still come by post.", free: "Still comes over twice a year, as far as the sign.", moved: "Types invoices in Lichtenberg. Married, two children, no card.", read: "Left the Ministry in 1979, quietly, for a job in a library.", line: "Studies history in Leipzig. Her essay is still pinned up at the school.", pin: "A Pioneer leader now. Keeps the photograph of you on her wall.", none: "Stopped asking. Or stopped asking you.", signed: "Still typing at the Ministry. Types nothing about you, as far as you know." }[e] || "You lost track. Or chose to."]); }
  if (!quiet && n !== 4) lines.splice(Math.min(3, lines.length), 0, ...looseLines(n).slice(0, 2));   // W1c
  // nieuwe start van het bureau
  Object.assign(S, { bugs: {}, taps: {}, case: null, queue: [], later: [], errands: [], homeBugs: null, quota: { res: planRes((QUOTA[y] || { res: 0 }).res) + mainsInPlan(), ims: (QUOTA[y] || { ims: 0 }).ims }, res: 0, mkNext: 0, used: {}, talked: {}, warned: [] });
  if (!quiet) { S.gunst = clamp(55 + (S.gunst - 50) / 3); S.dossier = clamp(S.dossier * 0.5); S.onrust = 18; S.gezin = Math.max(S.gezin, n === 2 ? 65 : 55); if (n !== 4) S.geweten = clamp(yearsConscience(S.geweten)); S.planUp = 0; }
  if (C.civ) { S.civ = true; S.mk = 0; S.gunst = 50; S.onrust = 0; S.shredded = S.shredded || []; }   // B4: geen dienst meer
  else S.civ = false;
  Object.keys(S.flags).filter(k => k.startsWith("_")).forEach(k => delete S.flags[k]);
  assignLife(S.people, S.links, S.seed, n);
  S.life = { st: Object.fromEntries(S.people.map(p => [p.id, p.status])), pg: {}, plea: {}, fired: {}, taken: (S.life && S.life.taken) || {}, pend: [], buzz: [] };
  setWalkTurn(-1);
  return lines.slice(0, S.leven ? 9 : 8);
}
// R4: de jaren tussen de hoofdstukken kiest de speler zelf
const YEARS_BETWEEN = {
  2: [
    { t: "Study law at the Ministry's college", d: "Potsdam-Eiche, evenings and weekends. Favour +, experience +.", e: { g: 6, xp: 60 }, flag: "yrsStudy", svc: "Studied at the Ministry's college in Potsdam-Eiche (1960s).", r: "Four years of evening classes in Potsdam. You can quote the criminal code of 1968 by heart." },
    { t: "Ask for the quiet desk", d: "Home by six, Sundays free. Family +, favour −.", e: { fam: 15, g: -5 }, flag: "yrsFamily", svc: "Asked for a quieter post for some years.", r: "Ten quiet years. You know the name of every teacher Katrin ever had. Kessler stopped inviting you to his Skat evenings." },
    { t: "Keep a private notebook", d: "Everything you are told to forget. Conscience +, suspicion +.", e: { c: 8, d: 6 }, flag: "yrsNotebook", svc: "—", r: "A school exercise book, hidden behind the boiler. By 1976 there are three of them." },
  ],
  3: [
    { t: "Become Kessler's right hand", d: "His reports, his evenings, his enemies. Favour +, conscience −.", e: { g: 8, xp: 40, c: -4 }, flag: "yrsKessler", svc: "Seconded to Major Kessler's staff (1978–1982).", r: "Four years at Kessler's elbow. You learned how he thinks. He learned how you do." },
    { t: "Keep Thomas out of trouble", d: "A word here, a file there. Family +, suspicion +.", e: { fam: 8, c: 3, d: 6 }, flag: "yrsThomas", svc: "—", r: "Twice his name came across your desk. Twice it went no further. He never asked how." },
    { t: "Look away more often", d: "Minimal reports, minimal trouble. Conscience +, favour −.", e: { c: 6, g: -5 }, flag: "yrsAway", svc: "Assessments 1978–1982: ‘lacks initiative’.", r: "Your reports got shorter. So did the sentences of the people in them, now and then." },
  ],
};
// R4: tussenstuk tussen twee hoofdstukken: einde, wat werd er van ze, titelkaart. Kort.
function interlude(n, done) {
  const P0 = CHAPTERS[n - 2], C = CHAPTERS[n - 1], last = TURNS[S.t - 1], gap = C.y0 - last.y;
  const close = { 1: "The wire becomes concrete, and the concrete becomes normal.", 2: "Biermann sings in the West now. In the East, people learn to whisper better.", 3: "The Wall is open. The Ministry is not, for much longer. Nor is the country." }[P0.n] || "";
  const lines = enterChapter(n); save();
  sfx.type && sfx.type(6);
  const card = (html, btn, next) => modal(`<div class="chap">${html}</div><button class="next" id="nx">${btn}</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); next(); }, { lock: true });
  // jouw eigen verhaal: wat deed jij in de jaren ertussen?
  const YRS = YEARS_BETWEEN[n] || [];
  const pickYears = next => modal(`<div class="chap"><div class="kicker">${last.y + 1}–${C.y0 - 1}</div><h1>The years between</h1><p>What did you do with them?</p></div><div class="choices">${YRS.map((y, k) => `<button class="ch" data-y="${k}"><b>${esc(y.t)}</b><span>${esc(y.d)}</span></button>`).join("")}</div>`,
    m => m.querySelectorAll("[data-y]").forEach(b => b.onclick = () => { const y = YRS[+b.dataset.y]; S.flags[y.flag] = true; applyE(y.e); if (y.svc !== "—") svc("start", y.svc); lines.splice(1, 0, ["Those years", y.r]); save(); closeModal(); next(); }), { lock: true });
  // Verhaal 3.0: de sprong is een gesprek (talksT.js); de end-sleutel is de vlag uit YRS. Lukt dat niet, dan het oude lijstje.
  const T0 = TALKST[{ 2: "gap62", 3: "gap77", 4: "gap89" }[n]], room = { 2: { ix: "flat" }, 3: { ix: "op", op: { room: "gym", figs: [] } }, 4: { ix: "stairs" } }[n];
  const scene = next => { closeModal(); stage(room, () => talk(T0, { ctx: {}, done: (key, sum) => {
    const y = YRS.find(k => k.flag === key); if (y) { S.flags[y.flag] = true; applyE(y.e); if (y.svc !== "—") svc("start", y.svc); lines.splice(1, 0, ["Those years", y.r]); } else applyE(sum || {});
    save(); if (n === 4) setMode("district"); next(); } })); };
  const pick = T0 && !S.free ? scene : YRS.length ? pickYears : next => next();
  card(`<div class="kicker">End of Akte ${P0.roman} · ${esc(last.label)}</div><h1>${esc(P0.title)}</h1><p>${esc(close)}</p>`, `${NUMW[gap] || gap} years later →`, () => pick(() =>
    card(`<div class="kicker">${C.y0} · ${C.civ ? "the years between" : "what became of them"}</div>${lines.map(([a, b]) => `<div class="ep-item"><b>${esc(a)}</b><p>${esc(b)}</p></div>`).join("")}`, "Continue →", () =>
      FILMS[n] && filmsOn() ? chapterFilm(n, done) : card(`<div class="kicker">${C.label || `Akte ${C.roman}`} · ${C.years}</div><h1>${esc(C.title)}</h1><p>${esc(C.line)}</p>`, "Begin", done))));
}

function newGame(mods = [], ch = 1, o = {}) {
  const seed = pickSeed(R, !!o.free);   // L1: een ander leven dan de vorige keer (leven.js)
  setS({
    tut: ch === 1 && (!navigator.webdriver || /[?&]tutorial/.test(location.search)) ? { on: 1, seen: {} } : null,   // einweisung.js; niet in de tests
    mods, lv: o.lv || "service", ...(o.free ? { free: true } : {}), links: [], inv: { dm: 1, kaffee: 1, buck: 0, kas: 1, minox: 0, set: 0 }, xp: 0, spent: 0, sk: { obs: 0, verh: 0, ueb: 0, tech: 0, geh: 0 }, rep: { buurt: 50, kerk: 40 }, errands: [], promo: 0, warned: [], ownLog: [], homeBugs: null, talked: {}, used: {}, shredded: [],
    seed, t: 0, gunst: 50, geweten: 70, onrust: 18, dossier: 5, gezin: 60, fuchs: 0, rank: 0, mk: 0, mkNext: 0, res: 0, resTotal: 0,
    people: generatePeople(seed), bugs: {}, taps: {}, inbox: [], queue: [], case: null, caseN: 0, wrongs: [], flags: {}, fates: {}, fired: {},
    quota: null, later: [], home: false, stats: { arrests: 0, recruits: 0, zersetzung: 0, solved: 0, wrong: 0, observe: 0, complete: 0 }, codes: [], over: null,
  });
  S.links = makeLinks(S.people, seed);
  S.kids = []; S.t = chapterStart(ch); S.ch = ch; heatStart(ch); chalStart(o.chal, ch);   // L6
  if (mods.includes("hase")) { S.rank = 1; S.xp = RANKS[1].xp; S.spent = Math.floor(S.xp / XP_PER_POINT); }
  enterChapter(ch, true); startLife(o);
  S.service = []; svc("start", ch === 1 ? `Assigned to the MfS district office, Prenzlauer Berg, as ${RANKS[S.rank].id}.` : `Assigned to the Kreisdienststelle Prenzlauer Berg as ${RANKS[S.rank].id}.`);
  S.quests = {}; S.tunnel = {}; if (ch === 2 || ch === 3) applyCarry(ch); if (o.post) S.start = { post: o.post };   // L3
  S.own = { keeper: S.free ? null : chooseKeeper(S), clues: [], guess: null }; S.track = null; logLife();
  startTurn();
}

// Q9: herladen (of een weggegooid tabblad op de telefoon) tussen twee maanden, tijdens de film of het tussenstuk: de maand was al
// opgeschoven maar nog niet begonnen, en het spel ging verder zonder opdrachten. *Continue* maakt het nu af.
function resumeTurn() {
  if (!S || S.over || S.begun === undefined || S.begun === S.t || !turn()) return false;
  if (S.ch !== turn().ch) interlude(turn().ch, () => { startTurn(); if (!S.civ) setMode("office"); }); else startTurn();
  return true;
}
function startTurn() {
  const T = turn(); S.begun = S.t;   // Q9: zie resumeTurn
  if (S.civ) S.quota = S.quota || { res: 0, ims: 0 };
  else if (T.first || !S.quota) { const q = QUOTA[T.y]; S.quota = { res: planRes(q.res) + mainsInPlan() + (S.planUp || 0) + (S.mods.includes("kessler") ? 1 : 0), ims: q.ims + (S.mods.includes("hase") ? 1 : 0) }; S.res = 0; if (S.t > 0 && !S.mods.includes("arm")) { invAdd("dm", 2); inbox("info", "Operative funds", `Kessler signs off the operative funds for the new plan: 100 DM in two envelopes, for informers. They are in your strongbox.`); } }
  S.mlog = [];
  if (S.t > 0 && S.t !== chapterStart(T.ch) && !S.civ) settle(S);   // Q9: de maand bezinkt (balance.js), vóór S.mp leeg gaat
  freiMonth(); S.mp = null; if (S.mkLater) { S.mkNext = (S.mkNext || 0) + S.mkLater; S.mkLater = 0; } mkRefill(); S.weekDue = null; S.home = false;   // manpower per dag: de eerste dag van de maand
  S.used = {}; S.talked = {}; S.flags._arrested = null;   // Q9: stond achter een opmerking op dezelfde regel en liep sinds 20 dec niet (één keer overwerk per spel, steeds dezelfde arrestatie in de teaser)
  S.buck = S.civ ? null : R() < 0.4 ? rand(["bananas", "tinned pineapple", "Spreewald gherkins in a jar", "Nordhäuser tights", "a Westpaket-size bag of coffee"]) : null;
  S.later = S.later.filter(l => { if (l.t <= S.t) { runLater(l.id); return false; } return true; });
  S.errands = S.errands.filter(x => { if (x.due >= S.t) return true; const p = P(x.pid); if (p) { p.dis = Math.min(95, p.dis + 5); remember(p, "forgot"); addLog(p, "Asked you a favour. You never came back to it."); inbox("info", "A favour forgotten", `${p.name} asked you for ${ERRANDS[x.k].t.toLowerCase()}. You never got round to it. The building knows. (District −4)`, p.id); } rep("buurt", -4); return false; });
  const before = { onrust: S.onrust };
  const chFirst = S.t === chapterStart(T.ch);
  if (S.t > 0 && !chFirst && !S.civ) { drift(); imTick(); imReports(); bugReports(); tapReports(); fuchsTick(); homeBugTick(); flights(); lifeTick(S, LH).slice(1).forEach(l => inbox("life", "Street talk", l)); maybeCase(); discoverLinks(); }
  if (S.civ) { questsStart(); clockStart(HOL_T); save(); refresh(); if (S.t > 0) briefing(before); return; }   // B4: 1992
  lifePending(); queueEvents(); questsStart(); clockStart(HOL_T); badgeCheck(); netMonth(); looseMonth(); shortMonth(); tapeMonth(); satTick(); researchMonth(); appMonth(); hunchMonth(); relicMonth(); w4Start(); styleMonth(); heatMonth(); denMonth(); if (!S.free) fxMonth();
  save(); refresh();
  if (S.t > 0 && !chFirst) briefing(before);
}

// ---------- fase 5d: satire uit het Westen ----------
function satTick() {
  const T = turn(); S.clips = S.clips || {}; S.sat = S.sat || {};
  const wk = S.wk || {}; S.wk = {};
  const sl = SLOGANS[T.y]; 
  const c = makeClip(wk, { P, B: Bd, seed: S.seed, t: S.t, year: T.y, key: T.key, buck: S.buck, slogan: sl ? sl.join(" ").replace(/- /g, "") : "", sat: S.sat, rnd: R });
  S.clips[T.key] = c;
  if (c.leak && S.t > 0 && !T.late) { S.queue.push({ src: "sat", ctx: { text: `${LEAK_EVENT.text.replace("{thing}", c.src === "MB" ? "a typed transcript of a West Berlin radio station, Mauerblick" : "a clipping from a West Berlin rag, Der Mauerspecht").replace("{where}", c.src === "MB" ? "On the air" : "In print")}\n\n${c.src === "MB" ? "On the air" : "The headline"}: „${c.head}“` } }); S.sat.leaks = (S.sat.leaks || 0) + 1; if (c.pid) { const p = P(c.pid); if (p) addLog(p, "Written up in Der Mauerspecht (West Berlin)"); } }
}
const clip = () => S && S.clips && turn() ? S.clips[turn().key] : null;
function clipHTML(c, big) {
  return `<div class="clip${big ? " big" : ""}"><div class="mast">${c.src === "MB" ? "RADIO MAUERBLICK · 88,8" : "DER MAUERSPECHT"}<small>${c.src === "MB" ? "transcript" : "West Berlin · satirical weekly · 1,20 DM"}</small></div><h3>${esc(c.head)}</h3><p>${esc(c.sub)}</p>${c.joke ? `<p class="joke"><b>${c.src === "MB" ? "A listener from the East writes" : "Whispered over there this week"}:</b> ${esc(c.joke)}</p>` : ""}</div>`;
}
function clipTap() {
  const c = clip(); if (!c) return; sfx.paper();
  const how = c.leak ? "It is about your operation. Somebody talked. Kessler has the same clipping, and he has underlined it." : c.src === "MB" ? "A typed transcript from Abteilung M, who listen to the West so you don't have to. Distribution: all officers, ‘for information’." : rand(["Abteilung M fished it out of a letter to Hamburg. A copy for every officer in the district, ‘for information’.", (S.flags.fuchsMet ? "Someone left it on your desk. Fuchs, probably. Or someone who wants you to think it was Fuchs." : "Someone left it on your desk. Nobody admits to it."), "It came in a Westpaket, wrapped around a jar of instant coffee. The coffee went to the canteen."]);
  modal(`<div class="kicker">${esc(turn().label)} · on your desk</div>${clipHTML(c, true)}<p class="note">${esc(how)}</p><button class="next" id="nx">Put it in the drawer</button>`, m => m.querySelector("#nx").onclick = closeModal);
}

// ---------- fase 5: dagdeel en weer per beurt (vast per run en beurt) ----------
const TOD_L = { morning: "Morning", day: "Afternoon", dusk: "Evening", night: "Night" };
const WX_L = { clear: "clear", cloudy: "overcast", rain: "rain", fog: "fog", snow: "snow" };
function envFor() {
  const ck0 = clockOn() ? today() : null;
  const T = turn(), r = makeRng((S.seed || 1) + S.t * 977);
  const spec = { "1989-okt": ["dusk", "cloudy"], "1989-nov4": ["day", "cloudy"], "1989-nov": ["night", "clear"] }[T.key];
  if (T.key === "1961-aug" && ck0 && ck0.d === "1961-08-13") return { tod: clockTod(), weather: "clear" };   // R1: die zondag was droog en zomers
  if (spec) return { tod: clockTod() || spec[0], weather: spec[1] };
  // X1b: met de klok volgt het dagdeel de kalender en is het weer vast per dag
  const ck = clockOn(), r2 = ck ? makeRng((S.seed || 1) + clockSeed()) : r;
  const tod = ck ? clockTod() : ["morning", "day", "day", "dusk", "night"][Math.floor(r() * 5)];
  const mo = monthOf(T);
  const tbl = T.winter ? [["snow", 0.4], ["cloudy", 0.3], ["fog", 0.2], ["clear", 0.1]] : mo >= 6 && mo <= 8 ? [["clear", 0.55], ["cloudy", 0.2], ["rain", 0.25]] : [["clear", 0.3], ["cloudy", 0.3], ["rain", 0.25], ["fog", 0.15]];
  let x = r2(), weather = tbl[tbl.length - 1][0]; for (const [w, p] of tbl) { if (x < p) { weather = w; break; } x -= p; }
  return { tod, weather };
}
const envLabel = () => { const e = envFor(), dy = today(); return dy ? `${dayLabel(dy)} · ${PART_L[S.day.part]} · ${WX_L[e.weather]}` : `${TOD_L[e.tod]} · ${WX_L[e.weather]}`; };

// ---------- maandoverzicht ----------
function monthsToReview() { const r = reviewT(S.t); let n = 1; if (r < 0) return null; for (let i = S.t; i < r; i = nextT(i)) n++; return n; }
function briefing(before) {
  if (S.civ) return civBriefing();
  if (S.promo) return showPromo(() => briefing(before));
  const T = turn(); const items = S.inbox.filter(i => i.t === S.t);
  const cnt = k => items.filter(i => i.k === k).length;
  const li = [];
  if (cnt("im")) li.push(`<b>${cnt("im")} report${cnt("im") > 1 ? "s" : ""}</b> from your informers ${cnt("im") > 1 ? "are" : "is"} waiting under <b>Post</b>.`);
  if (cnt("bug")) li.push(`<b>${cnt("bug")} bugged conversation${cnt("bug") > 1 ? "s" : ""}</b> waiting under <b>Post</b>.`);
  items.filter(i => i.k === "case").forEach(i => li.push(`<b>New case:</b> ${esc(i.title.replace("Case: ", ""))}. Find the culprit within two months.`));
  items.filter(i => i.k === "warn" || i.k === "info").forEach(i => li.push(`<b>${esc(i.title)}</b> <span class="muted">· under Post</span>`));   // controleronde: een kale titel zei niet waar je het vindt
  if (S.life && S.life.buzz.length) li.unshift(`<b>In the district:</b> ${esc(S.life.buzz[0])}${S.life.buzz.length > 1 ? ` <span class="muted">(+${S.life.buzz.length - 1} more under Post)</span>` : ""}`);
  if (cnt("life")) li.push(`<b>${cnt("life")} item${cnt("life") > 1 ? "s" : ""} from the district</b> under <b>Post</b>.`);
  if (!cnt("im") && !cnt("bug") && !cnt("life") && !clockOn()) li.push(`<span class="muted">No new information. Recruit informers or order bugs.</span>`);   // met de kalender komen berichten op de Treff: deze regel klopte dan niet meer
  
  if (S.flags._sp && points() > 0) { delete S.flags._sp; li.unshift(`<b>${points()} skill point${points() > 1 ? "s" : ""}</b> to spend. Tap your rank at the top.`); }
  const due = S.errands.filter(x => x.due === S.t); if (due.length) li.push(`<b>Last chance:</b> ${due.map(x => esc(P(x.pid).name)).join(", ")} still ${due.length > 1 ? "wait" : "waits"} for the favour you promised.`);
  const mr = monthsToReview(); const q = S.quota;
  const hol = HOL_T[T.key] || HOLIDAYS[monthOf(T)], ov = overtimeKind();
  const auf = briefOrders();
  sfx.telex(12);
  modal(`<div class="kicker">New month</div><h1>${esc(T.label)}</h1>${auf.h}${agendaHTML()}${netBriefHTML()}
   ${newsHTML(T)}${clip() ? `<div class="news sat"><div class="nw"><span class="nsrc west">${esc(SAT_SRC[clip().src])}</span>${esc(clip().head)}${clip().leak ? ' <span class="leak">your operation</span>' : ""}</div></div>` : ""}<div class="holi"><b>Outside</b> ${esc(envLabel())}${hol ? ` · ${esc(hol)}` : ""}</div>
   <ul class="brief">${li.slice(0, 3).map(x => `<li>${x}</li>`).join("")}${mr ? `<li>The Plan, until the assessment (in ${mr} month${mr > 1 ? "s" : ""}): <b>${S.res}/${q.res}</b> results · <b>${imPlan()}/${q.ims}</b> informers</li>` : ""}<li><b>${S.mk} manpower</b> a day. What you do not use is gone by morning.</li></ul>
   ${ov ? `<button class="ch ot" id="ot"><b>Überstunden: ${esc(MINI[ov].t)}</b><span>Optional. Success: +1 manpower today.</span></button>` : ""}
   <button class="next" id="nx">${auf.n ? "Open the Dienstbuch" : "Get to work"}</button>${CHRONICLE[T.key] ? `<button class="next ghost" id="hb">What happened? (Handbook)</button>` : ""}`, m => {
    m.querySelector("#nx").onclick = () => { closeModal(); S.lapsedNow = null; save(); setMode("office"); if (auf.n) openDienstbuch("auftrag"); };
    const hb = m.querySelector("#hb"); if (hb) hb.onclick = () => handbook("kroniek", () => briefing(before));
    const o = m.querySelector("#ot"); if (o) o.onclick = () => overtime(ov, () => briefing(before));
  }, { lock: true });
}

// B4: de maand in 1992. Geen Plan, geen MP, geen Kessler: alleen de krant, de kalender en wat er deze maand speelt.
function civBriefing() {
  const T = turn(), auf = briefOrders();
  sfx.paper && sfx.paper();
  modal(`<div class="kicker">1992 · Kollwitzstraße 12</div><h1>${esc(T.label)}</h1>${auf.h}${agendaHTML()}${newsHTML(T)}<div class="holi"><b>Outside</b> ${esc(envLabel())}</div>
   <button class="next" id="nx">${auf.n ? "Open the notebook" : "Begin"}</button>`, m => {
    m.querySelector("#nx").onclick = () => { closeModal(); S.lapsedNow = null; save(); setMode("district"); if (auf.n) openDienstbuch("auftrag"); };
  }, { lock: true });
}
function newsHTML(T) {
  if (!T.news || !T.news.length) return "";
  return `<div class="news">${T.news.slice(0, 2).map(([src, t]) => `<div class="nw"><span class="nsrc ${src === "RIAS" || src === "ARD" ? "west" : ""}">${esc(NEWS_SRC[src] || src)}</span>${esc(t)}</div>`).join("")}</div>`;
}
// Überstunden: om de beurt een korte minigame voor 1 extra MP
function overtimeKind() { if (S.t < 2 || S.used.ot || turn().late) return null; return ["darkroom", "tape", "letter"][S.t % 3]; }
function overtime(kind, back) {
  S.used.ot = true; save();
  const opts = kind === "tape" ? { text: "we will see each other on Sunday the coffee was good the children are tired the stove is broken again", keys: rand([["Hungary", "form", "parcel"], ["Hamburg", "border", "lake"], ["leaflet", "stencil", "church"]]) } : kind === "letter" ? { to: rand(S.people.filter(p => free(p))).name, addr: "Berlin 1055" } : { seed: S.t * 7 + 3 };
  playMinigame(kind, mgUI, { ...opts, reward: "+1 manpower today if you succeed" }, res => {
    if (res.ok) { S.mk++; save(); refresh(); }
    modal(`<h1>${res.ok ? "Good work" : "Never mind"}</h1><div class="result">${res.ok ? "Kessler notices you stayed late. One more man for you today." : "Nobody noticed. Back to your desk."}</div><button class="next" id="nx">Continue</button>`, m => m.querySelector("#nx").onclick = () => back(), { lock: true });
  });
}
const mgUI = { modal: (h, m, o) => modal(h, m, o), closeModal: () => closeModal(), sfx };

function runLater(id) {
  if (id === "anna-leave") { const a = P("anna"); if (a && (a.status === "vrij")) { a.status = "uitgereisd"; inbox("info", "Exit approved", "Anna Weiss has left the GDR. Her flat in Greifswalder Straße has already been reallocated.", "anna"); } }
}

function drift() {
  const y = turn().y; const yd = { 1961: 0.8, 1962: 0.2, 1976: 0.3, 1977: 0.5, 1983: 0, 1984: 0.2, 1985: 0.3, 1986: 0.5, 1987: 0.9, 1988: 1.8, 1989: 3.6 }[y] ?? 0.3;
  let sum = 0, n = 0;
  S.people.forEach(p => {
    if (!free(p)) return;
    if (y >= 1988 && p.dis > 15 && p.status === "vrij") p.dis = Math.min(95, p.dis + (y === 1989 ? 4 : 2));
    p.fear = Math.max(0, p.fear - 3);
    sum += p.status === "zersetzt" ? 0 : p.dis; n++;
  });
  const avg = sum / Math.max(1, n);
  S.onrust = clamp(S.onrust + (avg / 12 + yd - 1.3) * 1.3);
}

function imTick() {
  S.people.filter(p => p.status === "im").forEach(im => {
    if (S.t - (im.lastTreff ?? S.t) > 3) im.loyal = Math.max(0, (im.loyal || 30) - (im.held ? 3 : 6));
    if ((im.loyal || 0) < 12 && !im.doubleAgent && !im.held && R() < 0.2) { im.doubleAgent = true; addLog(im, "Started talking to the other side"); }
  });
}
function homeBugTick() {
  const hb = S.homeBugs; if (!hb) return; const left = hb.spots.filter(s => !hb.found.includes(s)).length;
  if (left) { S.dossier = clamp(S.dossier + left); S.fuchs = clamp(S.fuchs + 1); }
}
// X2a: één bericht van één IM. Met de klok aan vertelt het IM dit op de Treff (net.js); zonder klok komt het per maand.
// Geeft { head, txt, tid, line } terug (line = wat het IM zegt), of null.
function imReportOne(im) {
  let target = im.assign ? P(im.assign) : null; im.assign = null;
  if (!target || !free(target)) {
    const c = S.people.filter(q => q !== im && free(q) && (q.home === im.home || (q.work && q.work === im.work)));
    target = rand(c); if (!target) return null;
  }
  target.pages += 2;
  const head = `IM „${im.code}“ on ${target.name}`, out = (txt, line) => { inbox("im", head, txt, target.id); return { head, txt, tid: target.id, line: line || txt }; };
  if (im.doubleAgent) return out(`‘Nothing unusual. ${target.fn} is a quiet citizen, goes to bed early.’`);
  if (target.hide > S.t) return out(`‘${target.fn} has gone careful. Somebody must have said something.’`);
  const cx = imContra(im, target); if (cx) return out(`Disputes an earlier report: ${trLabel(cx.t)}. Two sources, two answers.`, cx.line);   // A3
  if (R() * 100 < im.honesty * (0.7 + (im.loyal || 30) / 300)) {
    if (target.goal && !target.goal.seen && target.goal.k !== "quiet" && R() < 0.3) { target.goal.seen = true; return out(`‘What ${target.fn} really wants: ${goalText(target, P).replace(/^./, c => c.toLowerCase()).replace(/\.$/, "")}.’`); }
    const unk = target.traits.filter(t => !target.known[t]);
    if (!unk.length) return out("‘No new details.’", `‘${target.fn}? Nothing new. Same as last time.’`);
    const t = rand(unk); target.known[t] = { s: "IM", im: im.id }; gainXP(XP.report);
    const r = out(`Reports: ${trLabel(t)}.`, `‘${target.fn}. ${trLabel(t)}. I'm sure of it.’`);
    if (im.extra) { im.extra = 0; const t2 = rand(target.traits.filter(x => !target.known[x])); if (t2) { target.known[t2] = { s: "IM", im: im.id }; inbox("im", head + " (under pressure)", `Also reports: ${trLabel(t2)}.`, target.id); r.line += ` ‘And: ${trLabel(t2).toLowerCase()}.’`; } }
    return r;
  }
  const opts = fakeable(S.ch).filter(t => !target.traits.includes(t) && !target.known[t]);
  const t = rand(opts); if (!t) return null;
  target.known[t] = { s: "IM", im: im.id };
  return out(`Reports: ${trLabel(t)}.`, `‘${target.fn}. ${trLabel(t)}. I'm sure of it.’`);
}
function imReports() {
  if (clockOn()) return;   // X2a: met de kalender komen berichten op de Treff
  S.people.filter(p => p.status === "im").forEach(im => imReportOne(im));
}

function overheardLine(t, p) {
  if (TRAITS[t] && TRAITS[t].tw) { const lbl = TRAITS[t].l; return `(long clatter of a typewriter) Technical service: ${lbl.toLowerCase()}.`; }
  return rand(OVERHEARD[t] || ["(inaudible)"]);
}
function reveal(p, t, how) { p.known[t] = { s: "zeker" }; return `${how}: ${p.name} — ${trLabel(t)}`; }

function bugReports() {
  const o26 = order26(); if (o26 === "lose") { if (Object.keys(S.bugs).length + Object.keys(S.taps).length) inbox("bug", "A missing tape", "‘This month's tape has unfortunately been recorded over. Abteilung 26 regrets the loss. Fifty minutes of dance music are enclosed for your information.’"); return; }
  Object.keys(S.bugs).forEach(bid => {
    const ppl = S.people.filter(p => regular(p, bid) && (free(p) || p.status === "im"));
    const cand = ppl.filter(p => !(p.hide > S.t) && pick26(p.traits).some(t => !p.known[t] || p.known[t].s !== "zeker"));
    const lines = [];
    for (let k = 0; k < 2; k++) {
      const p = rand(cand); if (!p) break;
      const t = rand(pick26(p.traits).filter(t => !p.known[t] || p.known[t].s !== "zeker")); if (!t) continue;
      p.known[t] = { s: "zeker" }; p.pages += 3; gainXP(XP.report);
      lines.push(`${p.name}: ${overheardLine(t, p)}\n→ ${trLabel(t)}`);
    }
    const hid = ppl.filter(p => p.hide > S.t); if (hid.length && R() < 0.5) lines.push(`${hid[0].name}: ‘Not here. Not in this room.’ (silence)\n→ ${hid[0].fn} has been warned.`);
    const vis = ppl.filter(p => p.home !== bid && p.work !== bid && p.goal && !p.goal.seen && p.goal.k !== "quiet");
    if (vis.length && R() < 0.4) { const v = rand(vis); v.goal.seen = true; lines.push(`${v.name} (comes here ${whereLabel(v, bid)}): talks about what ${pron(v)} wants.\n→ ${goalText(v, P)}`); }
    if (lines.length) inbox("bug", `Bugged: ${Bd(bid).name}`, lines.join("\n\n"));
    if (ppl.some(p => p.dis > 50 && p.status === "vrij") && R() < 0.09 * (1 - sk("tech") * 0.15)) {
      delete S.bugs[bid]; S.onrust = clamp(S.onrust + 4);
      inbox("warn", "Bug discovered!", `One of your bugs has been found in ${Bd(bid).name}. The story spreads through the district like wildfire.`);
    }
  });
}
function tapReports() {
  if (order26() === "lose") return;
  Object.keys(S.taps).forEach(pid => {
    const p = P(pid); if (!p || !free(p)) { delete S.taps[pid]; return; }
    const pref = ["westfam", "ausreise", "affaire", "zwart", "schulden", "vlucht", "samizdat"];
    const unk = pick26(p.traits).filter(t => !p.known[t] || p.known[t].s !== "zeker");
    if (p.hide > S.t) { inbox("bug", `Phone tap: ${p.name}`, "Talks about the weather. Only the weather, for twenty minutes, as if somebody were listening.\n→ Warned. By whom?", p.id); return; }
    const t = unk.find(t => pref.includes(t)) || rand(unk);
    const gl = p.goal && !p.goal.seen && p.goal.k !== "quiet" ? (p.goal.seen = true, `\n\nAnd, late at night: ${goalText(p, P)}`) : "";
    if (t || gl) { p.pages += 3; inbox("bug", `Phone tap: ${p.name}`, `${t ? `${overheardLine(t, p)}\n→ ${reveal(p, t, "Confirmed")}` : "Nothing new about the secrets."}${gl}`, p.id); }
  });
}
function fuchsTick() {
  if (!S.flags.fuchsMet || turn().y < 1988) return;
  if (S.fuchs >= 50 && R() < 0.3 - sk("geh") * 0.04) { S.dossier = clamp(S.dossier + 5); inbox("warn", "Fuchs", "Oberleutnant Fuchs has written an internal memo about you. You hear it from the secretary. (Suspicion +5)"); }
  else if (S.fuchs >= 25 && S.res > 0 && R() < 0.2) { S.res--; inbox("warn", "Fuchs", "Fuchs presented one of your results to Kessler as his own. (Results −1)"); }
}
const ESCAPES = [
  ["hidden in the boot of a West German car at Checkpoint Charlie", "was found in the boot of a West German car at Checkpoint Charlie"],
  ["through the forest at the Czech–Bavarian border, on foot, at night", "was picked up by Czech border guards a kilometre from Bavaria"],
  ["in a home-made diving suit, through the Spree", "was pulled out of the Spree by the border troops, half frozen"],
];
// R1: de vluchteling (rol) gaat op een eigen moment, tenzij jij het eerder merkt
function roleFlight() {
  S.people.filter(p => p.role === "flight" && p.status === "vrij").forEach(p => {
    const at = p.flightAt ?? 999;
    if (S.t < at && nextT(S.t) >= at && (S.taps[p.id] || S.bugs[p.home] || S.people.some(q => q.status === "im" && q.home === p.home))) inbox("bug", `Overheard: ${p.name}`, `‘Saturday, then. Bring nothing that rattles. And don't tell your mother.’\n→ ${p.fn} is about to go. You have one month.`, p.id);
    if (S.t < at) return;
    if (p.fear >= 50 && !p.flightDelay) { p.flightDelay = 1; p.flightAt = plusT(S.t, 3); addLog(p, "Postponed an escape: too scared"); return; }
    p.flightAt = 999;
    const [ok, bad] = ESCAPES[(S.seed + p.age) % ESCAPES.length];
    if (turn().y >= 1989 || R() < 0.55) { p.status = "gevlucht"; addLog(p, "Fled to the West"); S.fates[p.id] = S.fates[p.id] || `Got out ${ok}. Sent your office a postcard from West Berlin in 1990. No text, just a picture of the Wall from the other side.`; inbox("info", "Gone", `${p.name} did not turn up for work on Monday. A week later a postcard arrives from West Berlin, unsigned. ${Pron(p)} got out ${ok}.`, p.id); applyE({ g: p.pages >= 15 ? -4 : -1 }); }
    else { p.status = "gevangen"; addLog(p, "Caught attempting to flee"); S.fates[p.id] = S.fates[p.id] || `Tried to escape and ${bad}. Two years in Bautzen, then bought free by Bonn in 1988.`; inbox("info", "Caught at the border", `${p.name} ${bad}. Taken to Hohenschönhausen. The case lands on your desk anyway.`, p.id); }
  });
}
function flights() {
  roleFlight();
  const T = turn(); if (!T.flight) return;
  S.people.filter(p => p.status === "vrij" && !p.family && !p.secretIM && p.role !== "mole" && (p.traits.includes("vlucht") || p.traits.includes("ausreise")) && p.dis > 20).forEach(p => {
    if (R() < 0.4) { p.status = "gevlucht"; addLog(p, "Fled via Hungary"); inbox("info", "Fled", `${p.name} (${p.job}) has fled to the West via Hungary. The flat is empty, the radio is still on.`, p.id); }
  });
}


export { HOL_T, NUMW, enterChapter, YEARS_BETWEEN, interlude, newGame, startTurn, resumeTurn, satTick, clip, clipHTML, clipTap, TOD_L, WX_L, envFor, envLabel, monthsToReview, briefing, newsHTML, overtimeKind, overtime, mgUI, runLater, drift, imTick, homeBugTick, imReports, imReportOne, overheardLine, reveal, bugReports, tapReports, fuchsTick, ESCAPES, roleFlight, flights };
