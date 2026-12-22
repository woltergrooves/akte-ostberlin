// ===================== X1: klok en kalender (dagen in de maand) =====================
// Een beurt blijft een maand: briefing → de dagen die ertoe doen → maandrapport. Binnen de maand loopt een kalender
// (echte datum + dagdeel). MP = wat anderen voor je doen; tijd = wat je zelf doet (missiestappen, avonden).
// S.days = [{ d: "1961-08-13", free, why: [..], q: [ids] }], S.day = { i, part, act, duty, tired, over }.
import { clashLate } from "./clash.js";
import { TURNS, nextT, monthOf, makeRng } from "./data.js";
import { QUESTS } from "./quest.js";
import { S, esc, mkRefill, save, turn } from "./state.js";
import { weekReport, weekTurn } from "./weekrep.js";
import { applyE, ev, openEvent } from "./rules.js";
import { STORY_ON } from "./dagen.js";
import { closeModal, closeSheet, confirmEnd, flash, modal, refresh, toast } from "./ui.js";
import { sfx } from "./audio.js";
import { dayCard } from "./daycard.js";
import { homeEvening } from "./home.js";
import { deskItems } from "./dienstbuch.js";
import { isOpen } from "./opening.js";
import { castLate } from "./net.js";

const PARTS = ["morning", "day", "evening", "night"];
const PART_L = { morning: "Morning", day: "Day", evening: "Evening", night: "Night" };
const LATE_L = { morning: "Late morning", day: "Late afternoon", evening: "Late evening" };   // spoor A: was „Morning (later)“, liep over de rang in de bovenbalk
const PART_TOD = { morning: "morning", day: "day", evening: "dusk", night: "night" };
const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
// late beurten zijn één dag; ze beginnen op het dagdeel van hun scène
const LATE_PART = { "1989-okt": "evening", "1989-nov4": "day", "1989-nov": "night" };
// maanden die pas later beginnen: augustus 1961 begint op de dertiende (de grens gaat dicht)
const START_D = { "1961-aug": 13 };
// B1: maanden die een paar dagen in de volgende maand doorlopen (alleen vaste momenten): de bruiloft op za 3 februari 1962
const SPILL_D = { "1962-jan": 3 };
const iso = (y, m, d) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const dateOf = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d, 12); };

// --- X1b: feestdagen en weekend in de DDR (historicus: zie BRONNEN.md, X1) ---
// Paaszondag (Gregoriaans, anoniem algoritme)
function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
    h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
    mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, mo - 1, da, 12);
}
// Wettelijke feestdagen: Ostermontag, Christi Himmelfahrt en Buß- und Bettag vervielen in 1967 met de vijfdaagse week;
// 8 mei (Tag der Befreiung) gold 1950–1966 en opnieuw in 1985.
function holiday(dt) {
  const y = dt.getFullYear(), k = `${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
  const fix = { "01-01": "New Year's Day", "05-01": "1 May, the workers' holiday", "10-07": "Republic Day", "12-25": "Christmas Day", "12-26": "Second day of Christmas" };
  // B4: na 1990 de feestdagen van de Bondsrepubliek (Berlijn): 3 oktober, Paasmaandag, Hemelvaart, Buß- und Bettag
  if (y >= 1990) { fix["05-01"] = "1 May, Labour Day"; delete fix["10-07"]; fix["10-03"] = "Day of German Unity"; }
  if (fix[k]) return fix[k];
  if (y >= 1990 && dt.getMonth() === 10 && dt.getDay() === 3 && dt.getDate() >= 16 && dt.getDate() <= 22) return "Day of Repentance and Prayer";
  if (k === "05-08" && (y <= 1966 || y === 1985)) return "Day of Liberation";
  const E = easter(y), off = Math.round((dt - E) / 864e5);
  if (off === -2) return "Good Friday";
  if (off === 1 && (y <= 1966 || y >= 1990)) return "Easter Monday";
  if (off === 39 && (y <= 1966 || y >= 1990)) return "Ascension Day";
  if (off === 50) return "Whit Monday";
  return null;
}
// Vrije dag: zondag, feestdag, en zaterdag vanaf de doorgaande vijfdaagse week (28 aug. 1967). 1961–62 werkte je zaterdag.
function freeDay(dt) {
  if (holiday(dt)) return true;
  const w = dt.getDay(); if (w === 0) return true;
  return w === 6 && dt >= new Date(1967, 7, 28);
}

// --- de dagen die ertoe doen ---
// W1b: de Subbotnik. Maart/april (de jaarlijkse voorjaarsschoonmaak) op een zaterdag, nooit in het paasweekend;
// in 1961–62 een Aufbausonntag van het Nationales Aufbauwerk (zaterdag was toen een werkdag).
function subbotDay(t) {
  const T = TURNS[t]; if (!T || T.late || T.y >= 1990) return null;
  const m = monthOf(T), y = T.y, n = new Date(y, m, 0).getDate();
  if (y < 1970) { if (m !== 9) return null; for (let d = 17; d <= n; d++) if (new Date(y, m - 1, d, 12).getDay() === 0) return iso(y, m, d); return null; }
  if (m !== 3 && m !== 4) return null;
  for (let d = m === 3 ? n : 14; d > 0; d--) { const dt = new Date(y, m - 1, d, 12); if (dt.getDay() !== 6) continue; if (Math.abs(Math.round((easter(y) - dt) / 864e5)) <= 1) continue; return iso(y, m, d); }
  return null;
}
// pure functie op een spelstand (ook voor de save-migratie): vaste momenten (Vorgänge met `on`), feestdagen, de datum uit
// HOL_T, aangevuld met vrije en gewone dagen tot 6–8.
function monthDays(s, holT) {
  const T = TURNS[s.t]; if (!T) return [];
  const y = T.y, m = T.late ? MONL.findIndex(x => T.label.includes(x)) + 1 : monthOf(T);
  if (T.late) { const d = parseInt(T.label, 10); return [mkDay(y, m, d, ["The day itself"], [])]; }
  const n = new Date(y, m, 0).getDate(), r = makeRng(1 + s.t * 131 + 7) /* zelfde kalender in elk spel (wens Sam 18 dec) */, ym = iso(y, m, 1).slice(0, 8);
  const fixed = new Map(), add = (d, why, q) => { const f = fixed.get(d) || { why: [], q: [] }; if (why && !f.why.includes(why)) f.why.push(why); if (q) f.q.push(q); fixed.set(d, f); };
  QUESTS.filter(q => q.on && q.on.startsWith(ym) && s.quests && s.quests[q.id] && !s.quests[q.id].done).forEach(q => add(+q.on.slice(8), q.title, q.id));
  (s.queue || []).forEach(q => { if (q.on && q.on.startsWith(ym)) add(+q.on.slice(8)); });   // verhaalkaartjes op hun eigen dag (dagen.js); geen aankondiging
  for (let d = 1; d <= n; d++) { const h = holiday(new Date(y, m - 1, d, 12)); if (h) add(d, h); }
  { const sd = subbotDay(s.t); if (sd) add(+sd.slice(8), y < 1970 ? "Reconstruction Sunday" : "Subbotnik"); }   // W1b
  const ht = holT && holT[T.key]; if (ht && /^\d+ /.test(ht)) add(parseInt(ht, 10), ht.replace(/^[^:]*:\s*/, "").replace(/^./, c => c.toUpperCase()));
  const d0 = START_D[T.key] || 1, span = n - d0 + 1;
  const target = 6 + Math.floor(r() * 3), pick = new Set(fixed.keys());
  const free = d => freeDay(new Date(y, m - 1, d, 12));
  [...pick].forEach(d => { if (d < d0) pick.delete(d); });
  if (![...pick].some(free)) { const fr = []; for (let d = d0; d <= n; d++) if (free(d)) fr.push(d); if (fr.length) pick.add(fr[Math.floor(r() * fr.length)]); }
  if (d0 > 1) pick.add(d0);
  let guard = 0; while (pick.size < Math.min(target, span) && guard++ < 200) pick.add(d0 + Math.floor(r() * span));
  const out = [...pick].sort((a, b) => a - b).map(d => { const f = fixed.get(d) || { why: [], q: [] }; return mkDay(y, m, d, f.why, f.q); });
  const sp = SPILL_D[T.key];
  if (sp) {
    const y2 = m === 12 ? y + 1 : y, m2 = m === 12 ? 1 : m + 1, pre = iso(y2, m2, 1).slice(0, 8), ex = new Map();
    QUESTS.filter(q => q.on && q.on.startsWith(pre) && +q.on.slice(8) <= sp && s.quests && s.quests[q.id] && !s.quests[q.id].done)
      .forEach(q => { const d = +q.on.slice(8), f = ex.get(d) || { why: [], q: [] }; f.why.push(q.title); f.q.push(q.id); ex.set(d, f); });
    [...ex.keys()].sort((a, b) => a - b).forEach(d => out.push(mkDay(y2, m2, d, ex.get(d).why, ex.get(d).q)));
  }
  return out;
}
function mkDay(y, m, d, why, q) { const dt = new Date(y, m - 1, d, 12); return { d: iso(y, m, d), free: freeDay(dt), why: why || [], q: q || [] }; }
function startDay(s) { const T = TURNS[s.t]; return { i: 0, part: (T && LATE_PART[T.key]) || "morning", act: false, duty: false, tired: false, over: false }; }
// Wat je vooraf over een dag mag weten: feestdagen en nieuws wel, de titel van een missie pas als die begonnen is.
function whyOf(dy, gone) {
  const t = (dy.q || []).map(id => QUESTS.find(q => q.id === id)).filter(Boolean), known = t.filter(q => { const s = S.quests && S.quests[q.id]; return gone || (today() && dy.d <= today().d && s && (s.s > 0 || s.done)); }).map(q => q.title);
  const pub = dy.why.filter(w => !t.some(q => q.title === w));
  return known[0] || pub[0] || "";   // 22 dec (wens Sam): nooit aankondigen dat er iets gaat gebeuren
}
// nieuwe maand: in startTurn() na questsStart()
function clockStart(holT) {
  const T = turn(), late = T && T.late;
  if (!late) (S.queue || []).forEach(q => { const on = q.src === "story" && STORY_ON[ev(q).id]; if (on && on.startsWith(`${T.y}-${String(monthOf(T)).padStart(2, "0")}-`)) q.on = on; });
  S.days = monthDays(S, holT); S.day = startDay(S);
}
// na alles wat startTurn() klaarzet: wat geen eigen datum heeft, komt gespreid over de werkdagen binnen (niet alles op de eerste dag)
function dateDesk() {
  if (!clockOn() || S.days.length < 2) return;
  const work = S.days.filter(d => !d.free), W = work.length ? work : S.days, r = makeRng((S.seed || 1) + S.t * 613), at = f => W[Math.min(W.length - 1, Math.max(0, Math.floor(f * W.length)))].d;
  const loose = (S.queue || []).filter(q => !q.on && q.src !== "story" && q.src !== "quest"); loose.forEach((q, i) => { q.on = at((i + 0.25 + r() * 0.6) / (loose.length + 0.4)); });
  // bijopdrachten zonder datum: nooit twee op dezelfde dag als het kan; hoort er een verhaalkaartje bij, dan diens dag
  S.sideD = {}; const side = QUESTS.filter(d => { const s = S.quests && S.quests[d.id]; return s && !s.done && s.t === S.t && !s.s && d.kind === "side" && !d.on; });
  side.forEach((d, i) => { const q = d.story && (S.queue || []).find(q => q.src === "story" && ev(q).id === d.story); S.sideD[d.id] = q && q.on || at((i + r() * 0.7) / Math.max(side.length, 1) * 0.75); });
  // post: waarschuwingen en zaken liggen er de eerste dag, de rest druppelt binnen
  const slow = (S.inbox || []).filter(i => i.t === S.t && !i.read); let k = 0; slow.forEach(i => { i.on = i.k === "warn" || i.k === "case" ? S.days[0].d : at((k++ + r() * 0.5) / Math.max(slow.length, 1) * 0.8); });
}
// is dit kaartje van een latere dag?
const notDue = q => !!(q && q.on && clockOn() && !S.day.over && q.on > today().d);

// --- lezen ---
const clockOn = () => !!(S && !S.noClock && S.days && S.days.length && S.day);
const today = () => clockOn() ? S.days[S.day.i] : null;
function dayLabel(dy, long) { const dt = dateOf(dy.d); return `${WD[dt.getDay()]} ${dt.getDate()} ${long ? MONL[dt.getMonth()] : MON[dt.getMonth()]}`; }
const clockLabel = () => { const dy = today(); return dy ? `${dayLabel(dy)} ${dy.d.slice(0, 4)} · ${S.day.half ? (LATE_L[S.day.part] || PART_L[S.day.part]) : PART_L[S.day.part]}` : turn().label; };
const daysLeft = () => clockOn() ? S.days.length - 1 - S.day.i : 0;
const lastDay = () => clockOn() && (S.day.i >= S.days.length - 1 || S.day.over);
// dagdeel als tod voor envFor()/whereNow()
const clockTod = () => clockOn() ? PART_TOD[S.day.part] : null;
// weer per dag: zelfde zaad de hele dag
const clockSeed = () => { const dy = today(); return dy ? +dy.d.replace(/-/g, "") : 0; };

// --- tijd besteden ---
// n dagdelen; na de avond is de dag om (de nacht alleen met een reden: spendNight)
function spendTime(n = 1) {
  if (!clockOn() || S.day.over) return;
  S.day.half = false;
  for (let k = 0; k < n; k++) {
    if (S.day.part === "night") break;   // nooit vanzelf naar de volgende dag: dat doet alleen *End the day* (of een nachtstap)
    if (S.day.part === "evening") { S.day.part = "night"; continue; }   // de dag eindigt pas met *End the day*: wat er vanavond gebeurde (een rapport) handel je nog vandaag af
    S.day.part = PARTS[PARTS.indexOf(S.day.part) + 1];
  }
  save();
}
// W2/X3: een vakmanschap-klus kost een half dagdeel (besluit Sam 18 dec): de tweede helft maakt het dagdeel vol
function spendHalf() { if (!clockOn() || S.day.over) return; if (S.day.half) return spendTime(1); S.day.half = true; save(); }
// een nachtstap: de nacht gaat op, de ochtend erna ook (moe), behalve op een vrije dag
function spendNight() { if (!clockOn() || S.day.over) return; S.day.part = "night"; nextDay(true); save(); }
// dienst op een vrije dag (Bereitschaft): Gunst +, Gezin −, één keer per dag
function dutyCheck() {
  const dy = today(); if (S.civ || !dy || !dy.free || S.day.duty || !["morning", "day"].includes(S.day.part)) return;
  S.day.duty = true; applyE({ g: 1, fam: -2 });
  toast(`<b>${esc(dayLabel(dy))}</b> is a free day. You spend it on duty. Kessler notices. So does home.`);
}
// stap van een Vorgang: kost tijd (story/go niets, nacht de nacht, team niets)
// Wat kost tijd (wens Sam 18 dec: na een missie ging de dag steeds voorbij):
// · een Vorgang kost hoogstens één dagdeel per dag voor praten, kaartjes, typen en bellen (de eerste stap van die dag; de rest is gratis)
// · veldwerk (afluisteren, zoeken, schaduwen, afgeven, opmeten, foto, banden) kost een dagdeel per stap
// · een nacht kost de nacht; lopen en verhaal niets; een stap met `time` kost precies dat
const FIELD = new Set(["listen", "search", "shadow", "drop", "measure", "photo", "tapes", "follow", "chore", "play"]);
function stepTime(st, team, id) {
  if (!clockOn() || !st || team) return;
  if (st.k === "story" || st.k === "go") return;
  if (st.k === "night") return spendNight();
  if (st.time != null) { dutyCheck(); return spendTime(st.time); }
  if (!FIELD.has(st.k) && id) { const p = S.day.paid = S.day.paid || {}; if (p[id]) return; p[id] = 1; }
  dutyCheck(); spendTime(1);
}
// de overgang naar een andere dag: scheurkalender, met wat je vandaag al mag weten
const WDL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const leafOf = dy => { const dt = dateOf(dy.d); return { wd: WDL[dt.getDay()], n: dt.getDate(), mon: `${MONL[dt.getMonth()]} ${dt.getFullYear()}`, red: dt.getDay() === 0 }; };
function showDay(from, to) {
  const gap = Math.round((dateOf(to.d) - dateOf(from.d)) / 864e5), w = whyOf(to);
  dayCard(leafOf(from), leafOf(to), gap > 1 ? `${gap} days later` : "The next day", [w ? `${w}.` : to.free ? "A free day." : "A working day.", S.day.tired ? "You slept through the morning." : "", (n => n ? n === 1 ? "There is something in the post." : `There are ${n} things in the post.` : "")((S.inbox || []).filter(i => i.on === to.d && !i.read).length)]);
}
// 22 dec: wat later vandaag nog gebeurt (de speler weet het niet) en het eerste vaste moment dat nog komt
const datedOpen = () => clockOn() && !S.day.over ? QUESTS.filter(q => { const s = q.on && S.quests && S.quests[q.id]; return s && !s.done && S.days.some(d => d.d === q.on) && (q.on > today().d || q.on === today().d && PARTS.indexOf(q.part || "morning") > PARTS.indexOf(S.day.part)); }).sort((a, b) => a.on.localeCompare(b.on) || PARTS.indexOf(a.part || "morning") - PARTS.indexOf(b.part || "morning")) : [];
const laterToday = () => datedOpen().find(q => q.on === today().d) || null;
const nextDated = () => datedOpen()[0] || null;
function nextDay(tired) {
  { const l = !tired && laterToday(); if (l) { jumpTo(l.on, l.part); return; } }   // je wilde gaan slapen: dan klopt er iemand
  if (S.day.i >= S.days.length - 1) { S.day.over = true; S.day.part = "night"; return; }
  const was = today();
  S.day.i++; S.day.act = false; S.day.duty = false; S.day.half = false; S.day.paid = {}; S.home = false; S.talked = {};   // naar huis en praten: per dag
  const dy = today();
  weekTurn(was, dy); mkRefill();   // manpower per dag; een nieuwe week = de weekmelding
  S.day.tired = !!tired && !dy.free;
  S.day.part = S.day.tired ? "day" : "morning"; castLate();
  showDay(was, dy);
}
// X1c: een Vorgang met een vaste datum: de dag springt erheen (wat ertussen ligt, gaat voorbij)
function jumpTo(on, part) {
  if (!clockOn() || !on) return 0;
  const j = S.days.findIndex(d => d.d === on); if (j < 0) return 0;
  const p = part || "morning";
  if (j > S.day.i) { const n = j - S.day.i, was = today(); S.day.i = j; weekTurn(was, S.days[j]); mkRefill(); S.day.part = p; S.day.act = false; S.day.duty = false; S.day.tired = false; S.day.paid = {}; S.day.half = false; castLate(); save(); return n; }
  if (j === S.day.i && PARTS.indexOf(p) > PARTS.indexOf(S.day.part)) { S.day.part = p; save(); }
  return 0;
}
function questJump(d) {
  if (!d || !d.on || !clockOn()) return;
  const was = today(); jumpTo(d.on, d.part);
  if (today() !== was) showDay(was, today());
}
// datum voor in de Dienstbuch-regel van een Vorgang
function onLabel(d) { if (!d || !d.on) return ""; return `${dayLabel({ d: d.on })} · ${PART_L[d.part || "morning"]}`; }

// --- knoppen ---
// „End the day“: eerst wat wacht; een avond die nog vrij is, is een keuze (thuis of op kantoor)
function endDay() {
  if (!S || S.over) return;
  if (!clockOn() || lastDay()) return confirmEnd();
  // controleronde: alleen wat nu op je bureau ligt houdt de dag tegen. Een kaartje dat bij een Vorgang hoort (het telefoontje van
  // de 27e) wacht op zijn eigen dag; *End the day* maakte het vroeger open, weken te vroeg.
  { const w = deskItems(); if (w.length) { toast("Deal with the waiting matters first."); return openEvent(w[0]); } }
  { const l = laterToday(); if (l && l.part !== "night") { closeSheet(); questJump(l); save(); return refresh(); } }   // de dag loopt door tot het moment zelf; vanavond kan nog, dus geen keuze voor de avond
  const fam = famL(), civ = !!S.civ;
  const go = e => { closeModal(); closeSheet(); if (e) applyE(e); const on = () => { nextDay(false); sfx.paper && sfx.paper(); save(); refresh(); };
    const l = laterToday(); if (!l && S.days[S.day.i + 1]) weekTurn(today(), S.days[S.day.i + 1]);   // de week is om: eerst de opgave, dan pas het nieuwe blad
    return S.weekDue && !l ? weekReport(on) : on(); };
  if (S.day.part === "night") return go(null);
  const ev = S.day.part === "evening";
  modal(`<div class="kicker">${esc(clockLabel())}</div><h1>End the day</h1><div class="result">${!civ && S.mk && isOpen("mp") ? `<b>${S.mk} manpower</b> unused today. It does not carry over.\n\n` : ""}${ev ? "The evening is still yours." : civ ? "The rest of the day is yours. They all are, now." : "The rest of the day is still yours. Kessler leaves at six; nobody counts after that."}\n\nNext: <b>${esc(dayLabel(S.days[S.day.i + 1]))}</b>${whyOf(S.days[S.day.i + 1]) ? ` · ${esc(whyOf(S.days[S.day.i + 1]))}` : ""}.</div>
   <div class="choices"><button class="ch" id="home"><b>An evening at home</b><span>Supper with ${esc(fam)}. Family +2.</span></button>${civ ? `<button class="ch" id="late"><b>A beer at the corner</b><span>Nobody there asks what you used to do. Family −1.</span></button>` : `<button class="ch" id="late"><b>Stay late at the office</b><span>The light in your window is noticed. Favour +1, family −1.</span></button>`}<button class="ch" id="n"><b>Not yet</b></button></div>`,
    m => { m.querySelector("#home").onclick = () => homeEvening(); /* W2a */ m.querySelector("#late").onclick = () => { clashLate(); go(civ ? { fam: -1 } : { g: 1, fam: -1 }); }; m.querySelector("#n").onclick = closeModal; });
}
// met wie je thuis aan tafel zit: tot de bruiloft (3 februari 1962) je moeder, daarna Katrin, vanaf Akte II ook Jens
const famL = () => S.ch !== 1 ? "Katrin and Jens" : S.quests && S.quests.t4b && S.quests.t4b.done || turn().y === 1962 && monthOf(turn()) > 2 ? "Katrin" : "your mother";
function navEndHTML() {
  if (!clockOn() || lastDay()) { const T = turn(); return `End the month<small>to ${esc((TURNS[nextT(S.t)] || T).label)}</small>`; }
  return `End the day<small>next: ${esc(dayLabel(S.days[S.day.i + 1]))}</small>`;
}
// briefing: de maand als agenda-strook
function agendaHTML() {
  if (!clockOn()) return "";
  return `<div class="kicker dbsec">The days that matter</div><div class="agenda">${S.days.map((dy, k) => `<div class="ag${k === S.day.i ? " now" : ""}${dy.free ? " free" : ""}${k <= S.day.i && dy.q.length && whyOf(dy, k < S.day.i) ? " fix" : ""}"><b>${esc(dayLabel(dy))}</b><span>${esc(whyOf(dy, k < S.day.i) || (dy.free ? "Free day" : S.civ ? "Weekday" : "Working day"))}</span></div>`).join("")}</div>`;
}
// maandrapport: dagen die je niet gebruikte
function unusedDays() { if (!clockOn()) return 0; return S.day.over ? 0 : S.days.length - 1 - S.day.i; }

export { dateDesk, notDue, subbotDay, PARTS, PART_L, PART_TOD, LATE_PART, easter, holiday, freeDay, monthDays, startDay, clockStart, clockOn, today, dayLabel, clockLabel, daysLeft, lastDay, clockTod, clockSeed, spendTime, spendHalf, spendNight, dutyCheck, stepTime, nextDay, jumpTo, questJump, laterToday, nextDated, onLabel, endDay, navEndHTML, famL, whyOf, agendaHTML, unusedDays };
