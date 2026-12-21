// ===================== Spoor D · W6d · satire: verzonnen programma's, tv in de Kneipe, Flüsterwitze =====================
// De gids van W6a (mediadata.js, regels met inv: 1) vraagt hier de inhoud op (satBody) en of een programma mag (condOk).
// *Plan erfüllt!* speel je mee (playPlan). In het Café Mosaik hangt een toestel boven de tap (k_tv): kijken met de stamgasten,
// en daarna vertelt iemand een mop. Moppen die je bewaart staan in de la thuis (collect.js, tab *Jokes*).
// Lui in S.witz = { known: {id: beurt}, d: laatste dag, n, rep }, geen saveversie. Data: satiretvdata.js.
import { S, P, Bd, esc, save, turn, addLog, free } from "./state.js";
import { STREET_V, TURNS } from "./data.js";
import { applyE, chips } from "./rules.js";
import { modal, closeModal, refresh } from "./ui.js";
import { famL } from "./clock.js";
import { listing, when, _media } from "./media.js";
import { XP } from "./rpg.js";
import { sfx } from "./audio.js";
import * as D from "./satiretvdata.js";

export const witz = () => { const w = S.witz = S.witz || {}; w.known = w.known || {}; w.n = w.n || 0; return w; };
const civ = () => !!(S.civ || S.ch >= 4);
const era = () => civ() ? 4 : (S.ch || 1);
const pick = (L, salt = 0) => { if (!L || !L.length) return ""; const s = [...(when().d + salt)].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, (S.seed || 7)); return L[s % L.length]; };
const fill = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] == null ? "" : v[k]);
const street = () => pick(STREET_V.slice(1, 7), 5).replace(/str\.$/, "straße").replace(/ Str\.$/, " Straße");

// ---------- mag het programma vandaag? ----------
const lastArrest = () => { const a = S.wk && S.wk.arrest && S.wk.arrest[0]; return a ? P(a) : null; };
export function condOk(c) { return c === "arrest" ? !!lastArrest() : true; }

// ---------- de inhoud per programma ----------
export function satBody(id) {
  const E = Math.min(era(), 3);
  switch (id) {
    case "plan": return D.QUIZ[E].host;
    case "cook": { const [no, a, b, l] = pick(D.COOK[E], 1);
      return `Tonight the cook makes ${no}. ${no[0].toUpperCase() + no.slice(1)} needs one or two things that are not in the shops at the moment, so he uses ${a} and ${b}. ${l}${S.buck ? "\n\n" + fill(D.COOK_BUCK, { buck: String(S.buck) }) : ""}`; }
    case "abv": return `${fill(pick(D.ABV[E], 2), { street: street() })}\n\n${D.ABV.end}`;
    case "street": { const p = lastArrest(), b = p && Bd(p.home); return fill(D.STREET_REP, { street: b ? b.name.replace(/ \d+$/, "").replace("Plattenbau ", "").replace("Str.", "Straße") : "a street in Prenzlauer Berg", when: "the beginning of the month" }); }
    case "experts": return pick(D.EXPERTS[era()], 3);
    case "ads": return fill(pick(D.ADS_W[E], 4), { fam: famL() === "your mother" ? "Your mother" : "Katrin" });
  }
  return "";
}

// ---------- Plan erfüllt! · meespelen op de bank ----------
export function playPlan(frame, done) {
  const Q = D.QUIZ[Math.min(era(), 3)], [q1, a1] = pick(Q.make, 6), thing = pick(Q.shop, 7); let score = 0;
  const round = (n, q, opts, cb) => modal(`<div class="kicker">Plan erfüllt! · round ${n} of 3</div><h1>Play along</h1>${n === 1 ? frame : ""}<div class="result">${n === 1 ? esc(Q.host) + "\n\n" : ""}<b>${esc(q)}</b></div>
    <div class="choices">${opts.map((o, i) => `<button class="ch" data-q="${i}"><b>${esc(o)}</b></button>`).join("")}</div>`, m => m.querySelectorAll("[data-q]").forEach(b => b.onclick = () => { sfx.click(); cb(+b.dataset.q); }), { lock: true });
  const say = (n, t, next) => modal(`<div class="kicker">Plan erfüllt! · round ${n} of 3</div><h1>${score} ${score === 1 ? "point" : "points"}</h1><div class="result">${esc(t)}</div><button class="next" id="nx">${n < 3 ? "Next round" : "The final score"}</button>`, m => { m.querySelector("#nx").onclick = next; }, { lock: true });
  round(1, `How many ${q1}?`, a1, i => { if (i === 2) score++; say(1, i === 2 ? D.QUIZ_R.hi : D.QUIZ_R.lo,
    () => round(2, D.QUIZ_R.r2q, D.QUIZ_R.r2.map(x => x[0]), j => { const x = D.QUIZ_R.r2[j]; score += x[1]; say(2, x[2],
      () => round(3, fill(D.QUIZ_R.r3q, { thing }), D.QUIZ_R.r3.map(y => y[0]), k => { const y = D.QUIZ_R.r3[k]; score += y[1]; say(3, y[2], () => done(D.QUIZ_R.end[score], score)); })); })); });
}

// ---------- moppen ----------
const LEAD = y => y < 1971 ? ["Ulbricht", "Walter"] : ["Honecker", "Erich"];
export function jokeText(j, y = turn().y) { const [L, Ln] = LEAD(y); return fill(j.t, { L, Ln }); }
export const jokesNow = () => D.JOKES.filter(j => turn().y >= j.y0 && turn().y <= j.y1);
function newJoke() { const w = witz(), L = jokesNow().filter(j => w.known[j.id] == null); return L.length ? pick(L, w.n) : null; }

// ---------- het toestel in het Café Mosaik ----------
const KIND = p => p.inv && p.k !== "crime" ? "show" : p.k === "news" || p.k === "talk" ? "news" : ["sat", "show", "crime", "film", "kids"].includes(p.k) ? p.k : "film";
export function pubTV() {
  const w = when(), wz = witz();
  const card = (h, t, b = "OK") => modal(`<div class="kicker">Café Mosaik · the set above the bar</div><h1>${esc(h)}</h1><div class="result">${esc(t)}</div><button class="next" id="nx">${b}</button>`, m => { m.querySelector("#nx").onclick = closeModal; });
  if (w.part === "morning" || w.part === "day") return card("The test card", civ() ? "A shopping programme without the sound. The barman says that it keeps him company." : "The set above the bar shows the test card. Two men are watching it. They say that it is better than yesterday's.");
  if (wz.d === w.d) return card("The set above the bar", "You have watched your programme for tonight. The table by the door has moved on to football.");
  let L = listing(true).filter(r => !r.west && !/^(day|gen|end):/.test(r.p.id) && r.p.id !== "street"); if (!L.length) return card("Close-down", "The barman has switched the set off and put a cloth over it, as one does with a parrot.");
  L = L.sort((a, b) => (b.p.inv ? 1 : 0) - (a.p.inv ? 1 : 0)).slice(0, 3);
  modal(`<div class="kicker">Café Mosaik · ${esc(w.label)}</div><h1>The set above the bar</h1><div class="result">${esc(civ() ? "The barman has forty channels now, and he hands you the remote control as if it were the bill." : (era() === 1 ? "The barman keeps the set on the one programme that the East has." : "The barman keeps the set on the first programme, or the second.") + " He has customers like you. He asks what the gentleman would like to see, and the whole bar waits for the answer.")}</div>
    <div class="choices">${L.map((r, i) => `<button class="ch mrow" data-i="${i}"><b><span class="mch">${esc(r.name)}</span> ${esc(r.p.t)}</b><span>${esc(r.p.at || r.sub)}</span></button>`).join("")}</div><button class="next ghost" id="bk">Finish your beer and go</button>`, m => {
    m.querySelector("#bk").onclick = closeModal;
    m.querySelectorAll("[data-i]").forEach(b => b.onclick = () => pubWatch(L[+b.dataset.i]));
  });
}
function pubWatch(r) {
  const w = when(), wz = witz(), p = r.p; wz.d = w.d; save(); sfx.click();
  const say = pick(D.PUB_SAY[civ() ? "free" : KIND(p)], 8), txt = p.id === "plan" ? `${satBody("plan")} The first question is about shoes, or potatoes. The whole bar answers before the contestants do, and the whole bar says the highest number.` : _media.body(p, r.ch);
  modal(`<div class="kicker">Café Mosaik · ${esc(r.name)}</div><h1>${esc(p.t)}</h1><div class="result">${esc(txt)}\n\n<i>${esc(say)}</i></div>${p.inv ? `<p class="note">${esc(D.NOTE_INV)}</p>` : ""}<button class="next" id="nx">Order another</button>`, m => { m.querySelector("#nx").onclick = tellJoke; }, { lock: true });
}
function teller() {   // iemand uit de buurt die hier komt
  const c = S.people.filter(p => free(p) && !p.family && !p.secretIM && (p.work === "cafe" || (p.day && Object.values(p.day).includes("cafe")) || p.traits.some(t => ["milieu", "drank", "rias", "punk"].includes(t))));
  return c.length ? pick(c, 9) : null;
}
function tellJoke() {
  const j = newJoke(), wz = witz();
  if (!j) { closeModal(); return modal(`<div class="kicker">Café Mosaik</div><h1>Last orders</h1><div class="result">${esc(civ() ? "Somebody starts a joke about the old days, and somebody else finishes it. Everybody has heard them all by now." : "Somebody starts a joke, sees you, and turns it into a story about his aunt. You know how it ends all the same. You have heard them all.")}</div><button class="next" id="nx">Home</button>`, m => { m.querySelector("#nx").onclick = closeModal; }); }
  const p = civ() ? null : teller(), who = p ? p.name : civ() ? "The barman" : "A man you don't know", T = jokeText(j);
  const go = (k, e, r) => { wz.n++; if (k !== "deny") wz.known[j.id] = S.t; if (k === "note") { wz.rep = (wz.rep || 0) + 1; if (p) { p.pages += 1; addLog(p, "Told a joke about the state in the Café Mosaik"); } } applyE(e); save(); refresh(); sfx.paper();
    modal(`<div class="kicker">Café Mosaik</div><h1>${esc(j.h)}</h1><div class="report">${esc(r)}</div>${chips(e)}<button class="next" id="nx">Home</button>`, m => { m.querySelector("#nx").onclick = closeModal; }, { lock: true }); };
  const back = Object.keys(wz.known).map(id => D.JOKES.find(x => x.id === id)).filter(x => x && x.id !== j.id && turn().y <= x.y1 && turn().y >= x.y0);
  const O = civ() ? [["laugh", "Laugh", "It is allowed now. Conscience +1", () => go("laugh", { c: 1 }, "You laugh with the others. It is a smaller laugh than the ones people used to swallow. The barman says that since it is allowed, nobody has made up a really good one.")]]
    : [["laugh", "Laugh with them", "Conscience +1, Suspicion +1", () => go("laugh", { c: 1, d: 1 }, `You laugh. For a second the table is quiet, and then ${who === "A man you don't know" ? "the man" : who} laughs as well, a little too loudly. At home you write the joke in a school exercise book, and you put the book at the bottom of the drawer.`)],
      ...(back.length ? [["back", "Tell one yourself", "Neighbourhood +2, Suspicion +2", () => go("back", { bu: 2, d: 2 }, `You tell them the one about ${back[0].h[0].toLowerCase() + back[0].h.slice(1)}. Nobody laughs at first. They are working out whether it is a trap. Then the barman snorts into his cloth, and the next round is on the house.`)]] : []),
      ["note", "Write down who told it", "Favour +2, Conscience −2, Neighbourhood −1", () => go("note", { g: 2, c: -2, bu: -1, xp: XP.talk }, `${p ? `You write it down on the tram: the place, the time, ${p.name}, and the joke, word for word.` : "You write it down on the tram: the place, the time, a description, and the joke, word for word."} The typist who copies your report has to stop twice. She says that it is hay fever.`)],
      ["deny", "Study your beer mat", "Nothing happens. That is the point.", () => go("deny", {}, "You read what it says on the beer mat until they have finished laughing. It says ‘Berliner Pilsner’. By the time you get home you have forgotten the joke, or that is what you would tell anybody who asked.")]];
  modal(`<div class="kicker">Café Mosaik · quietly</div><h1>${esc(j.h)}</h1><div class="result">${esc(`${who} looks over ${p ? (p.sex === "f" ? "her" : "his") : "his"} shoulder, ${civ() ? "out of habit" : "sees you, and decides to tell it anyway"}:\n\n${T}`)}</div>
    <div class="choices">${O.map(([k, t, d]) => `<button class="ch" data-j="${k}"><b>${esc(t)}</b><span>${esc(d)}</span></button>`).join("")}</div>`, m => { m.querySelectorAll("[data-j]").forEach(b => b.onclick = () => O.find(x => x[0] === b.dataset.j)[3]()); }, { lock: true });
}
export const _sat = { pick, newJoke, tellJoke, teller };
