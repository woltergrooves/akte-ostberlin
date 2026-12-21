// ===================== Spoor D · W6a · televisie en radio thuis =====================
// Tik thuis op de televisie of de radio → wat er nu op is (per tijdvak, weekdag en dagdeel), per zender één regel.
// Oost: kijken met wie er thuis is (familieprogramma's: Gezin +1, één keer per week), Der schwarze Kanal (Gunst +1 per maand).
// West (vóór 1992 verboden): loopt via frei.westTune (één keer per dag, Geweten, kans dat het gehoord wordt).
// Lekt jouw operatie deze maand (satire.js), dan zie je het op de Westzender eerder dan Kessler het je voorlegt.
// 1992: alles mag, geen risico. Lui in S.media, geen saveversie. Data: mediadata.js.
import { S, esc, save, turn } from "./state.js";
import { applyE, chips } from "./rules.js";
import { modal, closeModal, refresh } from "./ui.js";
import { today, dayLabel, clockTod } from "./clock.js";
import { homeEra } from "./home.js";
import { awayNow } from "./clash.js";
import { westTune } from "./frei.js";
import { condOk, satBody, playPlan } from "./satiretv.js";   // W6d
import { NOTE_INV } from "./satiretvdata.js";
import * as D from "./mediadata.js";

export const media = () => { const m = S.media = S.media || {}; m.seen = m.seen || {}; m.leak = m.leak || {}; m.n = m.n || 0; return m; };
export const era = () => (S.civ || S.ch >= 4) ? 4 : (S.ch || 1);
const PART_OF = { morning: "morning", day: "day", dusk: "evening", evening: "evening", night: "night" };

// ---------- de dag: datum, weekdag, dagdeel ----------
export function when() {
  const dy = today(), y = turn().y;
  if (dy) { const [yy, mm, dd] = dy.d.split("-").map(Number), dt = new Date(yy, mm - 1, dd, 12);
    return { d: dy.d, wd: dt.getDay(), y, part: PART_OF[S.day.part] || PART_OF[clockTod()] || "evening", label: dayLabel(dy), week: Math.floor(dt.getTime() / 6048e5) }; }
  const wd = (S.t * 3 + 5) % 7; return { d: "t" + S.t, wd, y, part: "evening", label: turn().label, week: S.t * 5 };   // zonder klok
}
const pickR = (L, salt = 0) => { if (!L || !L.length) return ""; const w = when(), s = [...(w.d + salt)].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, (S.seed || 7)); return L[s % L.length]; };
const fits = (p, ch, w) => p.ch.includes(ch) && p.era.includes(era()) && (!p.wd || p.wd.includes(w.wd)) && (!p.part || p.part.includes(w.part)) && (!p.y0 || w.y >= p.y0) && (!p.y1 || w.y <= p.y1) && (!p.every || w.week % p.every === 0) && (!p.cond || condOk(p.cond));
const isWest = ch => D.WEST_CH.has(ch) && era() < 4;

// wat er nu op is: per zender hoogstens drie programma's, op tijd gesorteerd (de gids van vanavond)
const atN = a => /^\d/.test(a || "") ? parseFloat(a) : a === "late" ? 23 : 21;
export function listing(tv) {
  const w = when(), CH = (tv ? D.TV_CH : D.RADIO_CH)[era()] || [], out = [];
  for (const [id, name, sub] of CH) {
    const row = p => out.push({ ch: id, name, sub, p, west: isWest(id) });
    if (tv && (w.part === "morning" || w.part === "day")) { row({ id: "day:" + id, t: "Daytime", at: w.part === "morning" ? "morning" : "afternoon", k: "test", day: (era() === 4 && D.TV_DAY92[id]) || D.TV_DAY[id] }); continue; }
    let L = (tv ? D.TV_EVE : D.RADIO).filter(q => fits(q, id, w));
    if (!tv) L = L.slice(0, 1);   // radio: wat er nu loopt
    else L = L.sort((a, b) => atN(a.at) - atN(b.at)).slice(0, 3);
    if (tv && !L.length && w.part === "night" && !isWest(id) && era() < 4) L = [{ id: "end:" + id, t: "Sendeschluss", at: "late", k: "test", day: "Close-down. The test card, then nothing but the hiss." }];
    if (!L.length) L = [{ id: "gen:" + id, t: tv ? "Feature film" : "Music", at: "", k: tv ? "film" : "music" }];
    L.forEach(row);
  }
  return out;
}

// ---------- de inhoud ----------
const westNews = () => { const n = (turn().news || []).find(x => x[0] === "RIAS" || x[0] === "ARD" || x[0] === "TV"); return n ? n[1] : "The weather for both halves of the city, read out as one forecast."; };
const eastNews = () => { const n = (turn().news || []).find(x => x[0] === "AK" || x[0] === "ND"); return n ? n[1] : pickR(D.AK_LEAD[Math.min(era(), 3)]); };
const clipNow = () => S.clips && S.clips[turn().key];
const leakNow = () => { const c = clipNow(); return c && c.leak ? c : null; };
const LEAK_TXT = "Then a report you did not expect: a street in Prenzlauer Berg, a neighbour with her face in shadow, a door you know. Nobody says your name. Nobody has to. Kessler will have the transcript in the morning, and now you know before he asks.";

function body(p, ch) {
  const e = era(), E = Math.min(e, 3);
  switch (p.id) {
    case "ak": { const q = S.quota || {}, loc = S.res > 0
        ? `In the capital, the newsreader adds, the vigilance of working people has prevented a provocation. No details are given.${q.res && S.res >= q.res ? " You know the details. They are in your out-tray." : ""}`
        : (S.house && S.house.won) ? "A house community in Prenzlauer Berg is praised for its window boxes. The camera shows a different house." : "Then the weather, and the water levels of the Elbe.";
      return `${eastNews()}\n\n${pickR(D.AK_LEAD[E], 1)}\n\n${loc}`; }
    case "kanal": return `The presenter shows ${pickR(D.KANAL[E])}. Then he explains, for twenty minutes, what you have just seen and why it is not true.\n\nIn the canteen tomorrow somebody will ask whether you watched it. It is better to say yes, and better still to have watched it.`;
    case "prisma": return `Tonight the consumer programme takes up ${pickR(D.PRISMA[E])}. A man from the HO promises improvements in the next quarter. The editors say they will follow it up, and the viewers' letters fill two postbags.`;
    case "polruf": return `Hauptmann Fuchs of the Kriminalpolizei investigates ${pickR(D.POLRUF.crime)}. The culprit ${pickR(D.POLRUF.twist, 2)}. It is solved in ninety minutes, with a confession and a cigarette.`;
    case "kessel": return `Tonight: ${pickR(D.KESSEL)}. Between the acts the presenter reads out greetings from brigades in Rostock, Suhl and Cottbus.`;
    case "sand": return `The Sandmann arrives in ${pickR(D.SANDV)}. In tonight's story ${pickR(e === 1 ? D.SANDS1 : D.SANDS, 3)}. Then he sprinkles his sand, and the screen says good night to every child in the Republic.`;
    case "sand92": return `The Sandmann arrives in ${pickR(D.SANDV)}. He survived the end of the DFF and is on ORB now. It is the only thing on any channel that looks exactly as it did.`;
    case "ddr2film": return pickR(["A Soviet war film with subtitles, two hours and twenty minutes long.", "A DEFA film about a young woman on a building site who argues with her brigade leader and is proved right.", "A Czech fairy tale with a princess and a very patient horse."]);
    case "sport": return e === 1 ? "The football results from the West, read out over pictures of mud and floodlights." : "The Bundesliga results, read over pictures of mud. Half the men in your street know the table by heart and would never say so at work.";
    case "wort": return "A pastor in a cardigan speaks for four minutes about patience. It is hard to argue with him, and you do not try.";
    case "linden": return "A quarrel on a staircase in Munich, about a dog and a bicycle. It is very like your own staircase, except that everybody says out loud what they think.";
    case "wetten": return `Tonight ${pickR(D.WETTEN)}. The studio audience in a city hall in the West applauds for a long time.`;
    case "kennz": return `A report on the GDR: ${westNews()}${leakNow() ? "" : " Then an interview with a man who left two years ago. He sits with his back to the camera."}`;
    case "dalli": return "Celebrities race against the clock to name things that are yellow. The host is so pleased with an answer that the studio laughs with him.";
    case "dallas": return "J. R. Ewing lies to his family, his brother and an oil minister, in that order. In Texas it works out for him.";
    case "tsch": case "heute": case "riasnews": return e === 4 ? pickR(D.NEWS92) : westNews();
    case "orb": return pickR(D.NEWS92, 4);
    case "preis": return pickR(D.RTL92);
    case "insul": return pickR(D.INSUL);
    case "schlager": return "The Sunday hit parade from the West, counted down from twenty. You know more of the tunes than you would admit.";
    case "dt64": case "dt64m": return `${pickR(D.DT64[e] || D.DT64[2])}.${e < 4 ? " By the rules at least sixty per cent of what is played should come from the East, and the presenter seems to be counting." : ""}`;
    case "mb": { const c = clipNow(); return c ? `${c.head}. ${c.sub}` : "A man with a soft voice reads the East Berlin weather report and laughs at the end of it."; }
    case "sfb": return `The evening programme: ${pickR(D.RIAS_MUSIC)}.`;
    case "brf": return eastNews();
  }
  if (p.inv) return satBody(p.id);   // W6d
  if (p.day) return p.day;
  return p.k === "film" ? "A film you saw last year, shown again. It has not improved." : "Music, then a man who reads out the time and the weather.";
}

// wie er thuis bij is
const FAM = {
  m61: { kids: "Your mother watches it to the end and says she only stayed for the music.", def: "Your mother darns a sock and looks up only for the weather." },
  k62: { kids: "Katrin watches it to the end and pretends that she is reading.", def: "Katrin sits beside you with her feet under her and says nothing until it is over." },
  k76: { kids: "The baby is asleep. Katrin watches it anyway, ‘for practice’.", def: "Katrin rocks the cot with one foot and watches with half an eye." },
  k83: { kids: "Jens is too old for it, he says, and sits on the arm of the sofa until the very end.", def: "Jens lies on the carpet and asks questions about everything that is not explained.", dt: "Jens turns it up the moment you leave the room, and turns it down when you come back." },
  k92: { kids: "Jens is sixteen and says he is only watching for the music.", def: "Katrin watches with you. Neither of you has to look at the door any more." },
};
function famLine(p) {
  if (awayNow()) return "Nobody else is home. You watch it alone, with the sound low out of habit.";
  const f = FAM[homeEra()] || FAM.k62;
  if (p.id === "dt64" || p.id === "dt64m") return f.dt || f.def;
  return (p.k === "kids" ? f.kids : f.def) || "";
}

// ---------- de kijker ----------
function frame(tv, row) {
  if (tv) return `<div class="tvset${row.west ? " west" : ""}"><div class="tvscr"><span class="tvbug">${esc(row.name)}</span><b class="tvid">${esc(row.p.t)}</b>${row.p.at ? `<span class="tvtime">${esc(row.p.at)}</span>` : ""}</div></div>`;
  const CH = D.RADIO_CH[era()] || [], i = CH.findIndex(c => c[0] === row.ch), x = 12 + 76 * (i < 0 ? 0 : i) / Math.max(1, CH.length - 1);
  return `<div class="rdial${row.west ? " west" : ""}"><div class="rscale"><i class="rneedle" style="left:${x.toFixed(0)}%"></i></div><b>${esc(row.name)}</b><small>${esc(row.sub)} · ${esc(row.p.t)}</small></div>`;
}
function watch(tv, row) {
  const m = media(), w = when(), p = row.p, key = (tv ? "tv:" : "r:") + w.d + ":" + w.part;
  const leak = leakNow() && row.west && ["tsch", "kennz", "riasnews", "mb", "heute"].includes(p.id);
  let txt = body(p, row.ch); if (leak) txt += "\n\n" + LEAK_TXT;
  if (row.west) {   // verboden zender: Q5-regels (één keer per dag, risico, Geweten)
    return westTune(tv, { h: `${row.p.t}${row.p.at ? ", " + row.p.at : ""}`, frame: frame(tv, row), body: txt + (p.inv ? "\n\n(" + NOTE_INV + ")" : "") }, ok => { if (ok) { m.seen[key] = p.id; m.n++; if (leak) m.leak[turn().key] = 1; save(); } });
  }
  if (m.seen[key] && (era() < 4 || m.seen[key] === p.id)) return show(`${tv ? "Television" : "The radio"}`, `${frame(tv, row)}<div class="result">You have already had ${esc(m.seen[key] === p.id ? p.t : "an evening of it")} this ${w.part}. The set ticks as it cools down.</div>`, null);
  m.seen[key] = p.id; m.n++;
  const e = {}; let note = "";
  if (p.fam && !(awayNow()) && m.wk !== w.week && era() <= 4) { m.wk = w.week; e.fam = 1; note = "An evening together. (Family +1, once a week)"; }
  if ((p.id === "dt64" || p.id === "dt64m") && homeEra() === "k83" && m.wk !== w.week) { m.wk = w.week; e.fam = 1; note = "You let him have the radio. (Family +1, once a week)"; }
  if (p.id === "kanal" && m.kanal !== S.t) { m.kanal = S.t; e.g = 1; note = "Kessler likes officers who can quote it. (Standing +1, once a month)"; }
  const has = Object.keys(e).length; if (has) applyE(e); save(); refresh();
  const end = extra => show(p.t, `${frame(tv, row)}<div class="result">${esc(extra || txt)}\n\n<i>${esc(famLine(p))}</i></div>${has ? chips(e) : ""}${note ? `<p class="note">${esc(note)}</p>` : ""}${p.inv ? `<p class="note">${esc(NOTE_INV)}</p>` : ""}`);
  if (p.play) return playPlan(frame(tv, row), end);
  end();
}
function show(h, html) { modal(`<h1>${esc(h)}</h1>${html}<button class="next" id="nx">Switch it off</button>`, mm => mm.querySelector("#nx").onclick = closeModal); }

// ---------- de gids ----------
export function mediaHome(key) {
  const tv = key === "s_tv"; if (key !== "s_tv" && key !== "s_radio") return false;
  const w = when(), L = listing(tv), civ = era() === 4;
  const intro = tv
    ? (civ ? "The aerial points wherever it likes now. There are more channels than the street has names, and a remote control Jens brought home from a market." : era() === 1 ? "A Rafena set with a screen the size of a postcard. Somebody has turned the aerial a little to the west, and nobody in this flat admits to it." : "The set on the sideboard. The aerial on the roof points a little to the west, like every aerial in the street.")
    : (civ ? "The Stern-Radio on the sideboard. Every station is allowed now, and half of them are new." : "The Stern-Radio on the sideboard, tuned to Berliner Rundfunk. A finger's width to the left is the other Berlin.");
  const rows = L.map((r, i) => `<button class="ch mrow${r.west ? " west" : ""}" data-i="${i}"><b><span class="mch">${esc(r.name)}</span> ${esc(r.p.at ? r.p.at + " · " : "")}${esc(r.p.t)}</b><span>${esc(r.west ? "From the West. Forbidden for a man in your service, at home as well." : r.sub)}</span></button>`).join("");
  modal(`<div class="kicker">At home · ${esc(w.label)} · ${esc(w.part)}</div><h1>${tv ? "On television" : "On the radio"}</h1><div class="result">${esc(intro)}</div><div class="choices">${rows}</div><button class="next ghost" id="mOff">Leave it off</button>`,
    m => { m.querySelectorAll("[data-i]").forEach(b => b.onclick = () => { const r = L[+b.dataset.i]; closeModal(); watch(tv, r); }); m.querySelector("#mOff").onclick = closeModal; }, { lock: true });
  return true;
}

// test- en hulpfuncties
export const _media = { body, listing, when, fits };
