// ===================== SPELSTAAT + HELPERS =====================
// S en world zijn live exports: andere modules lezen ze direct, maar wijzigen ze alleen via setS()/setWorld().
import { chalDeed } from "./heat.js";   // L6
import { habit } from "./stijl.js";   // L4
import { BUILDINGS, LINKS, NEEDS, RANKS, TRAITS, TURNS, nextT, plusT, reviewT, turnIndex } from "./data.js";
import { molNote } from "./mole.js";
import { sfx } from "./audio.js";
import { MEDALS, award } from "./meta.js";
import { watchRows } from "./residents.js";
import { LIFE_EVENTS, TODS, TOD_WORD, goalText, whereNow } from "./life.js";
import { spotById } from "./spots.js";
import { XP, XP_PER_POINT } from "./rpg.js";
import { QUESTS } from "./quest.js";
import { STORY } from "./events.js";
import { applyE, spend } from "./rules.js";
import { HOL_T, envFor } from "./turn.js";
import { monthDays, startDay } from "./clock.js";
import { netEnsure, netJoin, planTreffs } from "./net.js";
import { closeModal, modal, refresh, rerender, toast } from "./ui.js";
import { burnIM, switchOff } from "./netctl.js";
import { popup } from "./popup.js";
import { lvOf, stepOf } from "./balance.js";
import { originRow, originTalk } from "./leven.js";


const SAVE = "akte-save-v9", ENDS = "akte-endings-v2";
const QUOTA = { 1961: { res: 1, ims: 1 }, 1962: { res: 2, ims: 1 }, 1976: { res: 2, ims: 1 }, 1977: { res: 2, ims: 2 }, 1983: { res: 2, ims: 1 }, 1985: { res: 2, ims: 2 }, 1987: { res: 3, ims: 3 }, 1988: { res: 2, ims: 3 }, 1989: { res: 3, ims: 3 } };
const CODES = ["Rose", "Kranich", "Falke", "Tulpe", "Sonne", "Igel", "Birke", "Anker", "Kompass", "Feder", "Linde", "Pinsel", "Rabe", "Kerze", "Glocke", "Adler", "Uhr", "Heide", "Ostsee", "Stein", "Mohn", "Wolke", "Fichte", "Brücke", "Ahorn", "Taube", "Spiegel", "Distel"];
const ENDINGS = { overgelopen: "Defected", gearresteerd: "A file of your own", overgeplaatst: "Bitterfeld", nee: "The man who said no", major: "Genosse Major", kantoor: "A small job", werk: "‘I was doing my job’", naam: "A name in everyone's file", westen: "Bahnhof Zoo", bron: "Your own cover name", slagboom: "The man at the barrier", brieven: "Delivered late", tafel: "One table, two writers", paginas: "More pages than anyone", alleen: "A table for one" };
const ZERS = ["Their post arrives opened, with something missing every time.", "Colleagues receive anonymous letters full of half-truths.", "Furniture in the flat has been moved when they come home. Nothing is stolen.", "The car tyres are flat every week. Again and again.", "Friends are told there is an informer in the group. Suspicion falls on exactly the wrong person."];

let S = null, world = null; function setS(v) { S = v; } function setWorld(v) { world = v; }
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const R = Math.random;
const rand = a => a && a.length ? a[Math.floor(R() * a.length)] : undefined;
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, Math.round(v)));
const P = id => S.people.find(p => p.id === id);
const Bd = id => BUILDINGS.find(b => b.id === id);
const rank = () => RANKS[S.rank];
const turn = () => TURNS[S.t];
const free = q => q.status === "vrij" || q.status === "zersetzt";
const imCount = () => S.people.filter(p => p.status === "im").length;
// X2 (besluit Sam 10 dec): hoogstens 5 IM's tegelijk, ook als de rang meer toestaat
const IM_MAX = 5;
const imCap = () => Math.min(rank().ims, IM_MAX);
const pool = () => Object.keys(S.bugs).length + Object.keys(S.taps).length;
const pron = p => p.sex === "f" ? "she" : "he";
const Pron = p => p.sex === "f" ? "She" : "He";
const obj = p => p.sex === "f" ? "her" : "him";
const STATUS_L = { vrij: "free", im: "IM", gevangen: "imprisoned", zersetzt: "zersetzt", gevlucht: "fled", uitgereisd: "emigrated", overgeplaatst: "transferred" };
const trLabel = t => t === "dubbel" ? "Secretly in contact with the opposition (double agent!)" : t === "mol" ? "An IM of Hauptabteilung XX: one of ours, inside the opposition" : (TRAITS[t] ? TRAITS[t].l : t);
const twOf = p => p.traits.find(t => TRAITS[t] && TRAITS[t].tw);

function uid() { return Math.random().toString(36).slice(2, 9); }
const INV = { dm: ["Westgeld", "50 DM in an envelope"], kaffee: ["Jacobs Krönung", "a packet of West coffee"], buck: ["Bückware", "a tin of pineapple from under the counter"],
  kas: ["Cassette", "an ORWO C60: record a Treff or replay an interrogation"], minox: ["Minox camera", "every observation turns up at least two things"], set: ["Bugging set", "one more bug or phone tap at the same time"] };
// ---------- RPG (fase 3E) ----------
const sk = k => (S.sk && S.sk[k]) || 0;
const points = () => Math.floor(S.xp / XP_PER_POINT) - S.spent;
const bugCap = () => rank().bugs + (S.inv.set || 0) + (sk("tech") >= 3 ? 1 : 0);
const pc = v => Math.max(5, Math.min(95, Math.round(v)));
function rep(k, n) { if (k === "gezin") S.gezin = clamp(S.gezin + n); else if (k === "mfs") S.gunst = clamp(S.gunst + n); else S.rep[k] = clamp(S.rep[k] + stepOf(S, k, n)); }
const repV = k => k === "gezin" ? S.gezin : k === "mfs" ? S.gunst : S.rep[k];
const churchy = p => p.traits.some(t => ["kerk", "vrede", "milieu"].includes(t)) || p.work === "kerk";
function gainXP(n) {
  if (!n || !S || S.civ) return;   // controleronde: in 1992 is er geen dienst meer: geen XP, geen bevordering, geen punten
  const before = points(); S.xp += n;
  while (S.rank < RANKS.length - 1 && S.xp >= RANKS[S.rank + 1].xp) { S.rank++; S.promo = (S.promo || 0) + 1; svc("promo", `Promoted to ${RANKS[S.rank].id}.`); }
  if (points() > before) { S.flags._sp = true; popup({ k: "skill", kicker: "Kaderakte", title: "New skill point", sub: "Tap your rank at the top to spend it." }); }
}
// kans bij een gesprek: basis + vaardigheid + reputatie − angst/wrok
function talkChance(p, skill, base = 40) { return pc(base + lvOf(S).ch + originTalk(p) + sk(skill) * 9 + (S.rep.buurt - 50) / 4 + (churchy(p) ? (S.rep.kerk - 50) / 4 : 0) + (p.owes ? 15 : 0) - (p.fear || 0) / 5 - p.dis / 4 - ((S.mods || []).includes("stumm") ? 12 : 0)); }
function showPromo(next) {
  S.promo = 0; sfx.fanfare(); if (S.rank >= 3) medal("major"); save(); refresh();
  modal(`<div class="promo"><div class="epau"><i></i><i></i><i></i></div><div class="ptxt"><div class="dymo">Beförderung</div><b>${esc(rank().id)}</b><small>Kessler pins the new shoulder boards on you himself.</small></div></div>
    <div class="result">‘Experience counts, comrade. They are talking about you at Normannenstraße.’\n\nFrom tomorrow: ${dayMk()} manpower a day, room for ${rank().ims} IMs and ${rank().bugs} bugging sets.</div><button class="next" id="nx">Continue</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); if (next) next(); }, { lock: true });
}
function invAdd(k, n = 1) { S.inv[k] = Math.max(0, (S.inv[k] || 0) + n); }
function medal(id) { if (S && MEDALS[id] && !(S.service || []).some(x => x.k === "medal" && x.txt === MEDALS[id].t)) svc("medal", MEDALS[id].t); if (award(id)) { popup({ k: "medal", kicker: "Decoration", title: MEDALS[id].t, stamp: "Verliehen" }); } }
// ---------- verbanden en dossiercompleetheid (prikbord) ----------
const conf = (p, t) => p.known[t] && p.known[t].s === "zeker";
const linksOf = p => S.links.filter(l => (l.a === p.id || l.b === p.id) && P(l.a) && P(l.b));   // R4: alleen wie er in dit hoofdstuk is
function discoverLinks() {
  let n = 0;
  S.links.forEach(l => {
    if (l.found) return; const a = P(l.a), b = P(l.b); if (!a || !b) return;
    const ca = a.traits.includes(l.k) && conf(a, l.k), cb = b.traits.includes(l.k) && conf(b, l.k);
    let hit = ca && cb;
    [[a, ca], [b, cb]].forEach(([p, c]) => { if (!hit && c && !l.roll[p.id]) { l.roll[p.id] = 1; if (R() < 0.6) hit = true; } });
    if (hit) { l.found = true; n++; a.pages += 2; b.pages += 2; gainXP(XP.link); inbox("info", "New connection", `${a.name} ${LINKS[l.k].l} ${b.name}. A thread on your pinboard.`, a.id); }
  });
  if (n) { sfx.telex(4); if (S.links.filter(l => l.found).length >= 12) medal("faden"); }
  S.people.forEach(p => { if (!p.complete && !p.secretIM && completion(p) >= 100) { p.complete = true; S.stats.complete = (S.stats.complete || 0) + 1; p.pages += 5; applyE({ g: 2 }); gainXP(XP.complete); inbox("info", "File complete", `The file on ${p.name} is complete: VOLLSTÄNDIG. Kessler likes thick, finished files. (Favour +2, +${XP.complete} XP)`, p.id); if (S.stats.complete >= 5) medal("kartei"); } });
}
function secrets(p) { return p.traits.length + linksOf(p).length; }
// ---------- prikbord nuttig (4 dec): draden trekken, netwerk oprollen, kompromat ----------
// Welke kenmerken een draad bewijst: bij schulden/zwart hoort ook de geldschieter of de man met Westfamilie.
const THREAD_T = { schulden: ["schulden", "zwart", "westfam"], zwart: ["zwart", "westfam"], westfam: ["westfam", "zwart"] };
const THREAD_N = { affaire: "affair", schulden: "debts", zwart: "West marks", samizdat: "banned books", milieu: "environmental group", kerk: "Kühn's circle", punk: "band", westfam: "Westpakete" };
const threadTraits = l => THREAD_T[l.k] || [l.k];
const other = (l, p) => P(l.a === p.id ? l.b : l.a);
// bevestigt wat de draad bewijst bij beide uiteinden; geeft regels terug
function proveThread(l) {
  const out = [];
  [P(l.a), P(l.b)].forEach(q => { if (!q) return; threadTraits(l).forEach(t => { if (q.traits.includes(t) && !conf(q, t)) { q.known[t] = { s: "zeker" }; q.pages += 3; out.push(`${q.name}: ${trLabel(t)}`); } }); });
  return out;
}
function pullThread(l) {
  if (l.pulled || !spend(1)) return;
  l.pulled = true; const lines = proveThread(l);
  // wie aan een draad trekt, vindt soms nog iets: één verborgen strafbaar kenmerk bij een van beiden
  const q = rand([P(l.a), P(l.b)].filter(Boolean)), hid = q.traits.filter(t => !conf(q, t) && TRAITS[t] && TRAITS[t].sev);
  if (hid.length && R() < 0.4 + sk("obs") * 0.05) { const t = rand(hid); q.known[t] = { s: "zeker" }; q.pages += 3; lines.push(`${q.name}: ${trLabel(t)} (found on the way)`); }
  gainXP(XP.link); sfx.stamp(); discoverLinks(); save(); refresh();
  modal(`<div class="kicker">Pinboard · thread pulled</div><h1>${esc(P(l.a).fn)} and ${esc(P(l.b).fn)}</h1><div class="result">${esc(P(l.a).name)} ${esc(LINKS[l.k].l)} ${esc(P(l.b).name)}.\n\n${lines.length ? "Confirmed:\n" + lines.map(x => "✓ " + x).join("\n") : "Nothing new: you already knew what this thread proves."}</div><button class="next" id="ok">Back to the board</button>`, m => m.querySelector("#ok").onclick = () => { closeModal(); rerender(); });
}
// na een arrestatie noemt de gevangene in het verhoor iedereen aan zijn draden
function rollUp(p) {
  const named = [];
  linksOf(p).forEach(l => {
    const o = other(l, p); if (!o || !free(o) || o.secretIM || o.status === "im") return;
    const was = l.found; l.found = true; l.pulled = true;
    const got = proveThread(l).filter(x => x.startsWith(o.name)); o.fear = Math.min(100, (o.fear || 0) + 20);
    if (got.length || !was) named.push(`${o.name} (${THREAD_N[l.k] || l.k})`);
  });
  if (named.length) { addLog(p, `In interrogation named: ${named.join(", ")}`); inbox("info", "Interrogation", `In Hohenschönhausen ${p.name} talks. Names: ${named.join("; ")}. The threads are on your pinboard, the evidence in their files.`, p.id); discoverLinks(); }
  return named;
}
const kompromat = p => linksOf(p).some(l => l.found && (l.k === "affaire" || l.k === "schulden"));

function completion(p) { const tot = secrets(p); if (!tot) return 100; const k = p.traits.filter(t => conf(p, t)).length + linksOf(p).filter(l => l.found).length; return Math.round(k / tot * 100); }
// ---------- eigen dossier: wat ze over jou hebben ----------
let evCtx = ""; function setEvCtx(v) { evCtx = v; }
// staat van dienst (fase 3F): mijlpalen voor de Kaderakte
function svc(k, txt) { if (!S) return; if (!S.service) S.service = []; S.service.push({ t: S.t, k, txt }); if (S.service.length > 120) S.service.shift(); }
function ownNote(txt) { S.ownLog.push(`${turn().label}: ${txt}`); if (S.ownLog.length > 40) S.ownLog.shift(); }
function addLog(p, text) { if (p) p.log.push(`${turn().label}: ${text}`); }
function deed(k, x) { if (!S) return; habit(k, k === "arrest" ? P(x) : null); chalDeed(k); S.wk = S.wk || {}; if (x === undefined) { if (!Array.isArray(S.wk[k])) S.wk[k] = (S.wk[k] || 0) + 1; } else (S.wk[k] = Array.isArray(S.wk[k]) ? S.wk[k] : []).push(x); const m = mpState(); m.dw[k] = (m.dw[k] || 0) + 1; m.dm[k] = (m.dm[k] || 0) + 1; }
// ---------- Manpower per dag (wens Sam 19 dec: drie per maand was te weinig) ----------
// Elke speeldag krijg je je mensen terug (dayMk: Leutnant 2, Oberleutnant 3, Hauptmann 3, Major 4); wat je niet inzet, vervalt.
// S.mp houdt bij wat er beschikbaar was en wat je inzette, per week (weekmelding) en per maand (maandrapport); dw/dm = wat je deed.
const dayMk = () => !S || S.civ ? 0 : S.noClock ? rank().mk : Math.max(1, Math.ceil(rank().mk * 0.6) + lvOf(S).mk - (S.mods && S.mods.includes("leine") ? 1 : 0));
function mpState() { const m = S.mp = S.mp || {}; for (const k of ["av", "used", "wAv", "wUsed", "pad"]) m[k] = m[k] || 0; m.dw = m.dw || {}; m.dm = m.dm || {}; return m; }
function mpNote(n) { if (!S || !n) return; const m = mpState(); m.used += n; m.wUsed += n; }
function mkRefill() { if (!S) return; if (S.civ) { S.mk = 0; return; } const n = Math.max(1, dayMk() + (S.mkNext || 0)); S.mkNext = 0; S.mk = n; const m = mpState(); m.av += n; m.wAv += n; }
const curDay = () => S && !S.noClock && S.days && S.day && S.days[S.day.i] ? S.days[S.day.i].d : null;
// post die er al ligt (dagen.js / clock.js dateDesk): `on` = de dag waarop het binnenkomt
const mail = () => { const d = curDay(); return (S.inbox || []).filter(i => !i.on || !d || i.t < S.t || S.day.over || i.on <= d); };
function inbox(k, title, text, pid) { S.inbox.unshift({ id: uid(), k, title, text, pid, t: S.t, read: false, on: curDay() }); if (S.inbox.length > 60) S.inbox.length = 60; }
function nextCode() { const c = CODES.find(c => !S.codes.includes(c)) || "X-" + S.codes.length; S.codes.push(c); return c; }
function makeIM(p, code) { if (!p) return; p.status = "im"; p.code = code || nextCode(); if (code) S.codes.push(code); p.lies = 0; S.stats.recruits++; deed("recruit"); const gi = turn() && turn().ch === 1 ? "GI" : "IM"; addLog(p, `Recruited as ${gi} „${p.code}“`); svc("im", `${p.name} signs as ${gi} „${p.code}“.`);
  p.need = p.need || rand(Object.keys(NEEDS)); p.loyal = Math.max(20, p.loyal || 30); p.lastTreff = S.t; netJoin(p); popup({ k: "im", kicker: "New informer", title: `${gi} „${p.code}“`, sub: `${p.name} now reports to you.`, stamp: "Verpflichtet" }); if (imCount() >= 6) medal("netz"); }

const A = {
  p: P, people: () => S.people, rand,
  pages: (id, n) => { const p = P(id); if (p) p.pages += n; },
  // R1: geheimen zijn per save anders; klopt het verwachte geheim niet, dan komt een ander écht geheim boven
  know: (id, t) => { const p = P(id); if (!p) return; if (!p.traits.includes(t)) { const un = p.traits.filter(x => !p.known[x] && TRAITS[x] && !TRAITS[x].tw); t = un.find(x => (TRAITS[x].dis || 0) > 0) || un[0]; } if (t) p.known[t] = { s: "zeker" }; },
  log: (id, txt) => addLog(P(id), txt),
  setStatus: (id, st) => { const p = P(id); if (p) { p.status = st; if (st === "gevangen") { S.stats.arrests++; chalDeed("arrest"); } } },
  makeIM: (id, code) => makeIM(P(id), code),
  burnIM: (id, why) => burnIM(P(id), why), switchOff: (id, why) => switchOff(P(id), why, true),   // X2c
  spawnIM: (code, work) => { const c = S.people.filter(p => p.work === work && p.status === "vrij" && !p.family && !p.secretIM && p.id.startsWith("p")); const p = rand(c); if (p) makeIM(p, code.replace("-2", "")); },
  workers: w => S.people.filter(p => p.work === w),
  bd: Bd, recruitRoom: () => imCount() < imCap(), year: () => turn().y,
  later: (n, id) => S.later.push({ t: plusT(S.t, n), id }),
  molNote: t => molNote(S, turn().y, t),
  qEnd: id => { const s = S.quests && S.quests[id]; if (s && !s.done) { s.done = true; s.at = S.t; s.short = true; if (S.track === id) S.track = null; } },
  plantHomeBugs: () => { if (S.homeBugs) return; const sp = ["s_radio", "s_phone", "s_socket", "s_lamp", "s_pic", "s_oven", "s_sofa"].sort(() => R() - 0.5); S.homeBugs = { spots: sp.slice(0, 2), found: [], searched: [], since: S.t }; },
};

// R2: dagritme in woorden
const placeName = id => id === "street" ? "out and about" : Bd(id) ? Bd(id).name : spotById(id) ? spotById(id).name : "—";
const TOD_IN = { morning: "in the mornings", day: "in the afternoons", dusk: "in the evenings", night: "at night" };
function whereLabel(p, bid) { const t = TODS.filter(t => p.day && p.day[t] === bid); return t.length ? t.map(x => TOD_IN[x]).join(" and ") : "now and then"; }
function routineText(p) { if (!p.day) return ""; return TODS.map(t => { const w = p.day[t]; return `${TOD_WORD[t]}: ${w === p.home ? "home" : placeName(w)}`; }).join(" · "); }
function lifeRows(p) {
  if (p.family || p.secretIM || !p.day) return "";
  const knows = p.pages >= 5 || p.status === "im" || p.owes;
  const tod = envFor().tod, now = whereNow(p, tod);
  let h = "";
  if (free(p) || p.status === "im") h += `<dt>Now</dt><dd>${knows ? esc(now === p.home ? "at home" : placeName(now)) : "unknown"}${(p.fear || 0) >= 60 ? " <span class=\"tag amber\">afraid</span>" : ""}${p.hide > S.t ? " <span class=\"tag amber\">warned</span>" : ""}</dd>`;
  if (knows) h += `<dt>Routine</dt><dd>${TODS.map(t => `${TOD_WORD[t]}: <b>${esc(p.day[t] === p.home ? "home" : placeName(p.day[t]))}</b>`).join("<br>")}</dd>`;
  h += watchRows(p) + originRow(p);
  if (p.goal && p.goal.k !== "quiet") h += `<dt>Wants</dt><dd>${p.goal.seen ? esc(goalText(p, P)) + (p.goal.frozen ? " <span class=\"tag amber\">on hold: too afraid</span>" : ` <span class="cbar"><i style="width:${Math.min(100, p.goal.prog)}%"></i></span>`) : `<span class="muted">unknown · observe, tap or ask an IM</span>`}</dd>`;
  return h;
}
// R2: helpers voor life.js
const LH = {
  P, Bd, free, rand, R, inbox: (...a) => inbox(...a), addLog, applyE, Pron, pron, obj,
  get t() { return S.t; }, plus: n => plusT(S.t, n), get year() { return turn().y; },
  queue(id, ctx) {
    if (S.queue.some(q => q.src === "life")) { S.life.pend.push({ id, ctx }); return; }
    const e = LIFE_EVENTS[id], c = e.dyn(S, A, ctx), p = P(c.pid); if (p) c.Z = Pron(p);
    S.queue.push({ src: "life", id, ctx: c });
  },
};
function lifePending() { if (!S.life || !S.life.pend.length || S.queue.some(q => q.src === "life")) return; const x = S.life.pend.shift(); const p = P(x.ctx.pid); if (p && (free(p) || p.status === "im")) LH.queue(x.id, x.ctx); }

// ---------- opslaan ----------
// F0: saves krijgen een versienummer; oude saves worden stap voor stap omgezet (MIGRATE[n] zet n → n+1)
const SAVE_V = 7;
const MIGRATE = {
  // 0 → 1: T1 werd in F2 de tutorial (5 nieuwe stappen). Een lopende T1 van vóór F2 begint opnieuw bij stap 1.
  0: s => { const q = s.quests && s.quests.t1; if (q && !q.done) { q.s = 0; if (s.queue) s.queue = s.queue.filter(x => !(x.src === "quest" && x.qid === "t1")); } },
  // 1 → 2 (F3): maandlog voor het rapport; het Plan telt voortaan de hoofdmissies van het jaar mee (vanaf nu tot de beoordeling)
  1: s => { s.mlog = s.mlog || []; s.lapsedNow = null; const T = TURNS[s.t]; if (!T || !s.quota) return;
    const rv = TURNS.findIndex((t, i) => i >= s.t && t.y === T.y && t.review); if (rv < 0) return;
    s.quota.res += QUESTS.filter(d => { const i = turnIndex(d.from); return d.kind === "main" && i >= s.t && i <= rv && TURNS[i] && TURNS[i].y === T.y; }).length; },
  // 2 → 3 (X1): kalender; een lopende maand begint op de eerste dag die ertoe doet
  2: s => { if (!TURNS[s.t]) return; s.days = monthDays(s, HOL_T); s.day = startDay(s); },
  // 3 → 4 (X2a): IM-netwerk; bestaande IM's krijgen categorie, plek, ritme, risico; de rest van de maand krijgt Treffs
  3: s => { netEnsure(s); if (TURNS[s.t] && s.days) planTreffs(s); },
  // 4 → 5 (Q9): nieuwe XP-schaal (was één punt per 40 XP). Rang en vaardigheden blijven; open punten blijven open.
  4: s => { if (!Number.isFinite(s.xp)) return; const open = Math.max(0, Math.floor(s.xp / 40) - (s.spent || 0)); s.spent = Math.floor(s.xp / XP_PER_POINT) - Math.min(open, 5); s.lv = s.lv || "service"; },
  // 5 → 6 (V2): Akte III van 29 naar 17 maanden. Beurtnummers blijven gelijk (maanden met `skip`), dus alleen wat verhuisde vraagt werk:
  // een scène die later kwam te staan en die je al zag, komt niet terug; een scène die eerder kwam te staan en die je zou missen, ligt er nu.
  5: s => {
    const T = TURNS[s.t]; if (!T || T.ch !== 3 || (s.ch && s.ch !== 3)) return;
    s.seen5 = [];
    // wat nog in de rij ligt, opzoeken op zijn nieuwe plaats (of weg, als de scène vervallen is)
    const OLD = { "1983-sep": "embleem", "1984-sep": "kuehn", "1984-sepb": "molReading", "1985-mrtb": "lena", "1985-sep": "thomas", "1985-dec": "jens", "1986-meib": "balaton", "1986-mrtb": "mielke86", "1986-sepb": "molWest", "1987-okt": "skins", "1988-nov": "sputnik", "1989-aug": "hongarije" };
    const spot = id => { for (const [key, L] of Object.entries(STORY)) { const idx = L.findIndex(e => e.id === id); if (idx >= 0) return { key, idx }; } };
    s.queue = (s.queue || []).map(q => q.src !== "story" ? q : OLD[q.key] ? { ...q, ...spot(OLD[q.key]) } : q).filter(q => q.src !== "story" || (STORY[q.key] && STORY[q.key][q.idx]));
    for (const [key, L] of Object.entries(STORY)) L.forEach((e, idx) => {
      const k = turnIndex(key.replace(/(?<=\w)b$/, "")), at = TURNS[k] ? k : turnIndex(key), old = e.was ? turnIndex(e.was) : at;
      if (e.was && old <= s.t && at > s.t) s.seen5.push(e.id);
      if (e.was && old > s.t && at <= s.t && !e.cond) s.queue.push({ src: "story", key, idx });
    });
    if (s.quests && !s.quests.vol4 && s.t >= turnIndex("1985-mrt") && s.t < turnIndex("1985-sep")) (s.sideWait = s.sideWait || []).push("vol4");
    // de kaartjes van dit leven (leven.js) die op een vervallen maand lagen, schuiven door naar een vrije maand
    const P = s.leven && s.leven.plan; if (P) for (let i = s.t + 1; i < TURNS.length && TURNS[i].ch === 3; i++) { const id = P[TURNS[i].key]; if (!id || !TURNS[i].skip) continue; delete P[TURNS[i].key]; for (let n = nextT(i); TURNS[n] && TURNS[n].ch === 3 && !TURNS[n].late; n = nextT(n)) if (!P[TURNS[n].key]) { P[TURNS[n].key] = id; break; } }
    // het Plan loopt nu soms over twee jaren: tel de hoofdmissies tot de beoordeling die er nu is
    if (s.quota && reviewT(s.t) < 0 && !TURNS.some((t, i) => i > s.t && t.y === T.y && t.first)) s.quota.res = Math.min(s.quota.res, s.res || 0);
  },
  // 6 → 7 (V4): elke hoofdmissie kreeg er een stap bij. Wie daar al voorbij was, schuift een plaats op.
  6: s => { const AT = { t1b: 0, t2: 1, t2b: 0, t3b: 0, t4: 0, t4b: 0, t5b: 0, x5k: 0, x5b: 0, x5p: 0, u1: 1, u3: 2, u4: 0, u5: 0, u5b: 0, x5r: 0, x5d: 0, u6: 1, v1: 1, v1b: 0, v2a: 0, v3b: 0, v4b: 0, v5b: 0, ep2: 0, ep4: 0, ep5: 0, ep7: 0, ep8: 0 }; for (const id in AT) { const q = s.quests && s.quests[id]; if (q && !q.done && q.s > AT[id]) q.s++; } },
};
function migrate(s) {
  if (!s || typeof s !== "object") return null;
  let v = s.v || 0; if (v > SAVE_V) return s;   // nieuwer dan deze code: niet aanraken
  while (v < SAVE_V) { try { if (MIGRATE[v]) MIGRATE[v](s); } catch (e) { console.warn("save-migratie", v, e); } v++; }
  s.v = SAVE_V;
  // vangnet: een open Vorgang mag nooit voorbij zijn laatste stap staan
  if (s.quests) for (const [id, q] of Object.entries(s.quests)) { const d = QUESTS.find(x => x.id === id); if (!d) continue; if (!q.done && q.s >= d.steps.length) { q.done = true; q.at = s.t; } }
  return s;
}
function save() { try { if (S) S.v = SAVE_V; localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) { } }
function load() { try { const s = localStorage.getItem(SAVE); return s ? migrate(JSON.parse(s)) : null; } catch (e) { return null; } }
const FRESH = "akte-fresh";
function clearSave() { try { localStorage.removeItem(SAVE); } catch (e) { } }
function endings() { try { return JSON.parse(localStorage.getItem(ENDS) || "[]"); } catch (e) { return []; } }
function addEnding(id) { try { const e = endings(); if (!e.includes(id)) e.push(id); localStorage.setItem(ENDS, JSON.stringify(e)); } catch (e) { } }


export { dayMk, mpState, mpNote, mkRefill, IM_MAX, imCap, SAVE, ENDS, QUOTA, CODES, ENDINGS, ZERS, S, world, setS, setWorld, $, esc, R, rand, clamp, P, Bd, rank, turn, free, imCount, pool, pron, Pron, obj, STATUS_L, trLabel, twOf, uid, INV, sk, points, bugCap, pc, rep, repV, churchy, gainXP, talkChance, showPromo, invAdd, medal, conf, linksOf, discoverLinks, secrets, THREAD_T, THREAD_N, threadTraits, other, proveThread, pullThread, rollUp, kompromat, completion, evCtx, setEvCtx, svc, ownNote, addLog, deed, inbox, mail, nextCode, makeIM, A, placeName, TOD_IN, whereLabel, routineText, lifeRows, LH, lifePending, SAVE_V, MIGRATE, migrate, save, load, FRESH, clearSave, endings, addEnding };
