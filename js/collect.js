// ===================== Spoor D · W6d · verzamelen: het kioskje en de la thuis =====================
// Kioskje (spots.js „kiosk“, Kollwitzplatz): de *Mosaik* van de maand (komt op één dag binnen, anders alleen voor wie ze kent),
// ansichtkaarten per Akte (wat erop staat en wat niet) en ruilen met de jongens op de stoep. Gratis in tijd, één kaart per dag.
// Thuis: de la (s_drawer, interiors.js): Mosaik · Postcards · Badges · Jokes, plus je onderscheidingen. In 1992 kun je haar weggeven of verkopen.
// Lui in S.col = { mo: {beurt: 1}, card: {id: beurt}, bad: {id: beurt}, kv, d, cd, sw, read, end }, geen saveversie. Data: collectdata.js.
// Over spellen heen: localStorage akte-album-v1 (wat je ooit bezat; alleen als grijze naam in de la).
import { S, esc, save, turn, medal } from "./state.js";
import { TURNS, turnIndex } from "./data.js";
import { applyE, chips } from "./rules.js";
import { modal, closeModal, refresh } from "./ui.js";
import { dayLabel, famL } from "./clock.js";
import { homeEra } from "./home.js";
import { awayNow } from "./clash.js";
import { when } from "./media.js";
import { popup } from "./popup.js";
import { MEDALS, medals } from "./meta.js";
import { sfx } from "./audio.js";
import { witz, jokeText } from "./satiretv.js";
import { JOKES } from "./satiretvdata.js";
import { cardArt, coverArt, badgeArt } from "./collectart.js";
import * as D from "./collectdata.js";

export const col = () => { const c = S.col = S.col || {}; c.mo = c.mo || {}; c.card = c.card || {}; c.bad = c.bad || {}; c.kv = c.kv || 0; return c; };
const civ = () => !!(S.civ || S.ch >= 4);
const era = () => civ() ? 4 : (S.ch || 1);
const inT = x => (!x.from || S.t >= turnIndex(x.from)) && (!x.to || S.t <= turnIndex(x.to));
const hash = s => [...String(s)].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, S.seed || 7);
const ALB = "akte-album-v1";
const album = () => { try { return new Set(JSON.parse(localStorage.getItem(ALB) || "[]")); } catch (e) { return new Set(); } };
const ever = id => { const a = album(); if (!a.has(id)) { a.add(id); try { localStorage.setItem(ALB, JSON.stringify([...a])); } catch (e) { } } };
const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MI = { jan: 0, mrt: 2, apr: 3, mei: 4, jun: 5, jul: 6, aug: 7, sep: 8, okt: 9, nov: 10, nov4: 10, dec: 11 };

// ---------- de Mosaik van een maand ----------
export function issue(key) {
  const y = +key.slice(0, 4), m = MI[key.slice(5)], one = D.MOSAIK1[key];
  if (one) return { key, y, n: one[0], t: `No. ${one[0]} · ${one[1]}`, s: one[2], art: one[3], d: D.MOSAIK_NOTE1[key], lab: `${MON[m]} ${y}` };
  const r = D.MOSAIK2.find(x => y >= x[0] && y <= x[1]); if (!r) return null;
  return { key, y, n: m + 1, t: `${MON[m]} ${y}`, s: r[2], art: r[3], d: r[4], lab: `${MON[m]} ${y}` };
}
const moKey = () => turn().key === "1989-nov4" ? "1989-nov" : turn().key;   // twee beurten, één nummer
function arrival() { if (!S.days || !S.days.length) return -1; return hash("mo" + moKey()) % Math.min(4, S.days.length); }

// ---------- insignes: verdiend ----------
const plan = () => { const q = S.quota || {}; return !!(q.res && S.res >= q.res); };
export function badgeCheck(quiet) {
  if (!S || !S.stats) return; const c = col(), H = S.house || {}, sp = S.spotN || {}, e = era();
  const got = { naw: e === 1 && ((H.pts || 0) > 0 || (H.won && H.won[1])), koll: e === 2 && plan(), bfc: e === 2 && sp.dynamo, haus: e === 3 && H.won && H.won[3], planet: e === 3 && sp.planet };
  Object.keys(got).forEach(id => { if (got[id] && c.bad[id] == null) { const b = findBadge(id); c.bad[id] = S.t; ever(id); if (!quiet) popup({ k: "badge", kicker: "For the drawer", title: b.t, sub: "It is in the drawer at home." }); } });
  setCheck();
}
const findBadge = id => Object.values(D.BADGES).flat().find(b => b.id === id);
const findCard = id => Object.values(D.CARDS).flat().find(b => b.id === id);
function setCheck() { const c = col(), e = Math.min(era(), 3); if (c["set" + e]) return;
  const cards = D.CARDS[e].filter(x => c.card[x.id] != null).length, need = D.CARDS[e].length - (e === 1 ? 1 : 0);
  if (cards >= need && D.BADGES[e].every(b => c.bad[b.id] != null)) { c["set" + e] = S.t; medal("sammler"); } }

// ---------- het kioskje ----------
export function kiosk() {
  const c = col(), w = when(), e = era(); badgeCheck(); sfx.paper();
  const shut = w.part === "night" || (w.wd === 0 && w.part !== "morning");
  const intro = e === 4 ? "The green kiosk has a new roof with the name of a cigarette on it. The same woman still sits inside, behind three times as many papers. She calls half of them ‘the colourful ones’ and does not read them."
    : e === 1 ? "A green wooden kiosk of the Deutsche Post, with a woman in fingerless gloves inside. Frau Noack sells newspapers, tram tickets and postcards, and she knows who reads what."
    : e === 2 ? "The green kiosk of the Deutsche Post. Frau Noack has a small stove in there now, and a shelf below the counter that customers can't see."
    : "The green kiosk of the Deutsche Post. Frau Noack has been sitting in it since before the Wall. The shelf below the counter has become longer, and the one above it shorter.";
  if (shut) return modal(`<div class="kicker">Kollwitzplatz</div><h1>The newspaper kiosk</h1><div class="result">${esc("The shutter is down. A card in the window says ‘Back soon’. It has a drawing pin in every corner, so she does not mean today.")}</div><button class="next" id="nx">Walk on</button>`, m => { m.querySelector("#nx").onclick = closeModal; });
  const I = issue(moKey()), have = !!(I && c.mo[I.key] != null), cards = D.CARDS[e].filter(x => inT(x) && c.card[x.id] == null), swap = swapNow(), buy = (D.BADGES[e] || []).find(b => b.how === "buy" && inT(b) && c.bad[b.id] == null);
  const today1 = c.cd === w.d, row = (id, t, d, off) => `<button class="ch" data-k="${id}" ${off ? "disabled" : ""}><b>${esc(t)}</b><span>${esc(d)}</span></button>`;
  modal(`<div class="kicker">Kollwitzplatz · ${esc(w.label)}</div><h1>The newspaper kiosk</h1><div class="result">${esc(intro)}</div><div class="choices">
    ${I ? row("mo", "Ask for the new Mosaik", have ? "You already have this month's issue." : e === 4 ? "It still exists, and nobody queues for it." : "The picture paper that every child in the Republic reads, and most fathers.", have) : ""}
    ${row("card", "Look at the postcards", today1 ? "You have already bought one today." : cards.length ? "Twenty pfennigs each. One for the drawer." : "You have all of these.", today1 || !cards.length)}
    ${buy ? row("buy", `Buy the pin: ${buy.t}`, "It is on a piece of card next to the till.") : ""}
    ${swap ? row("swap", "Talk to the children on the kerb", "They swap badges, and they are harder than any customs officer.", c.sw === w.d) : ""}</div><button class="next ghost" id="bk">Walk on</button>`, m => {
    m.querySelector("#bk").onclick = closeModal;
    m.querySelectorAll("[data-k]").forEach(b => b.onclick = () => ({ mo: () => askMosaik(I), card: () => rack(cards), buy: () => buyPin(buy), swap: () => swapCard(swap) })[b.dataset.k]());
  });
}
const known = w => { const c = col(); if (c.d !== w.d) { c.d = w.d; c.kv++; } };   // elke dag dat je iets koopt kent ze je beter
function res(h, t, e, art, btn = "Back to the kiosk", go = kiosk) {
  if (e && Object.keys(e).length) applyE(e); save(); refresh(); sfx.paper();
  modal(`<div class="kicker">The newspaper kiosk</div><h1>${esc(h)}</h1>${art ? `<div class="dw-big">${art}</div>` : ""}<div class="report">${esc(t)}</div>${e && Object.keys(e).length ? chips(e) : ""}<button class="next" id="nx">${esc(btn)}</button>`, m => { m.querySelector("#nx").onclick = () => { closeModal(); go && go(); }; }, { lock: true });
}
function takeIssue(I) { col().mo[I.key] = S.t; ever("mo:" + I.key); known(when()); }
function askMosaik(I) {
  const c = col(), w = when(), a = arrival(), i = S.day ? S.day.i : -1, art = coverArt(I.art, I.n), got = `${I.t}, from ${I.s}. ${I.d}`;
  if (era() === 4) { takeIssue(I); return res("Mosaik", `She takes it from the rack above the counter, where everybody can see it. ‘I've still got nine of those,’ she says. ‘Five years ago I would have had to hide them.’\n\n${got}`, {}, art); }
  if (a < 0 || (i === a && (w.part === "morning" || w.part === "day"))) { takeIssue(I); return res("Mosaik", `You have come on the right day. The bundle was cut open this morning, and there are two boys and a professor in front of you. You get the last one but three.\n\n${got}`, {}, art); }
  if (c.kv >= 4 && i > a) { takeIssue(I); return res("From under the counter", `Frau Noack looks left and right, and then she bends down. ‘I put one aside,’ she says. ‘You always say good morning.’ She has rolled it up inside a ${era() === 1 ? "Neues Deutschland" : "Wochenpost"}, like something from the pharmacy.\n\n${got}`, {}, art); }
  const early = i < a, dl = early && S.days[a] ? dayLabel(S.days[a]) : "";
  modal(`<div class="kicker">The newspaper kiosk</div><h1>${early ? "Not in yet" : "Sold out"}</h1><div class="result">${esc(early ? `‘The new Mosaik comes on ${dl},’ says Frau Noack. ‘In the morning. By the evening you can have a crossword.’` : `‘Gone by noon on ${S.days[a] ? dayLabel(S.days[a]) : "the first day"},’ says Frau Noack. ‘I get thirty, and there are thirty children in your house alone.’ She looks at the shelf below the counter, and then she looks away from it. She does that for people she does not know well.`)}</div>
    <div class="choices"><button class="ch" id="wait"><b>${early ? "Come back then" : "Say thank you"}</b><span>${early ? "It is free, if you are early." : "Buy something now and then, and she will get to know you."}</span></button>
    ${early ? "" : `<button class="ch" id="pass"><b>Show her your service pass</b><span>Conscience −2, Neighbourhood −2</span></button>`}</div>`, m => {
    m.querySelector("#wait").onclick = () => { closeModal(); kiosk(); };
    const p = m.querySelector("#pass"); if (p) p.onclick = () => { takeIssue(I); c.kv = 0; res("Mosaik", `She reads the pass, and then she reaches under the counter without a word. There was a name on the slip of paper that she takes off: ‘Peter, 2nd floor’. She throws the slip away.\n\n${got}`, { c: -2, bu: -2 }, art); };
  }, { lock: true });
}
function rack(L) {
  const e = era(), show = L.slice().sort((a, b) => hash(a.id + when().d) - hash(b.id + when().d)).slice(0, 3);
  modal(`<div class="kicker">The newspaper kiosk</div><h1>The postcard rack</h1><div class="result">${esc(e === 4 ? "The rack turns by itself now. It has a small motor." : "A wire rack that squeaks when you turn it. Everything on it has blue sky.")}</div><div class="dw-g two">${show.map(x => `<button class="dw-t" data-c="${x.id}">${cardArt(x.art, e)}<b>${esc(x.t)}</b></button>`).join("")}</div><button class="next ghost" id="bk">Not today</button>`, m => {
    m.querySelector("#bk").onclick = () => { closeModal(); kiosk(); };
    m.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { const x = findCard(b.dataset.c), c = col(), w = when(); c.card[x.id] = S.t; c.cd = w.d; ever(x.id); known(w); badgeCheck(); res(x.t, `${x.on}\n\n${x.off}`, {}, cardArt(x.art, e)); });
  }, { lock: true });
}
function buyPin(b) { const c = col(); c.bad[b.id] = S.t; ever(b.id); known(when()); badgeCheck(); res(b.t, b.d, {}, badgeArt(b.art)); }

// ---------- ruilen ----------
function swapNow() {
  if (era() === 4) return null; const w = when(); if (w.part !== "day" && !(w.part === "morning" && (w.wd === 0 || w.wd === 6))) return null;   // na school
  const c = col(), L = (D.BADGES[era()] || []).filter(b => b.how === "swap" && inT(b) && c.bad[b.id] == null); if (!L.length) return null;
  const open = L.filter(b => !b.secret); return open.length ? open[hash("sw" + turn().key) % open.length] : L[0];
}
function swapCard(b) {
  const c = col(), e = era(), mos = Object.keys(c.mo).filter(k => c.mo[k] !== "x"), cards = Object.keys(c.card).filter(id => (D.CARDS[e] || []).some(x => x.id === id));
  const kid = e === 1 ? "A boy with scabbed knees" : e === 2 ? "A girl with a satchel and a very hard face" : b.secret ? "A boy of about fifteen" : "A boy with a sticker album";
  const say = b.secret ? `${kid} waits until the others have gone. He does not take it out of his pocket. He lets you feel that there is a piece of cloth in there. ‘It's not for wearing,’ he says. ‘It's for having.’`
    : `${kid} opens a tobacco tin. Inside there is a pin on cotton wool: ‘${b.t}’. ‘What have you got?’`;
  const last = mos[mos.length - 1], lc = cards[cards.length - 1];
  const give = (what, rem) => { rem(); c.bad[b.id] = S.t; c.sw = when().d; ever(b.id); badgeCheck(); res(b.t, `You hand over ${what}. ${b.secret ? "He looks at the corners, and then he looks at your shoes. He is gone before you have closed your hand." : "It is examined on both sides, held up to the light, and accepted."}\n\n${b.d}`, b.secret ? { c: 1, d: 2 } : {}, badgeArt(b.art)); };
  modal(`<div class="kicker">On the kerb by the kiosk</div><h1>A swap</h1><div class="dw-big">${b.secret ? "" : badgeArt(b.art)}</div><div class="result">${esc(say)}</div><div class="choices">
    ${last ? `<button class="ch" id="gm"><b>Offer your Mosaik</b><span>${esc(issue(last).lab)}. It leaves the drawer for good.</span></button>` : ""}
    ${lc ? `<button class="ch" id="gc"><b>Offer a postcard</b><span>${esc(findCard(lc).t)}. You can buy it again.</span></button>` : ""}
    ${last || lc ? "" : `<p class="note">You have nothing they want. They take a Mosaik or a postcard, and they do not take money.</p>`}</div><button class="next ghost" id="bk">Not today</button>`, m => {
    m.querySelector("#bk").onclick = () => { closeModal(); kiosk(); };
    const g = m.querySelector("#gm"); if (g) g.onclick = () => give("the magazine", () => { c.mo[last] = "x"; });
    const h = m.querySelector("#gc"); if (h) h.onclick = () => give("the card", () => { delete c.card[lc]; });
  }, { lock: true });
}

// ---------- thuis: de la ----------
const TABS = [["mo", "Mosaik"], ["card", "Postcards"], ["bad", "Badges"], ["joke", "Jokes"]];
const counts = () => { const c = col(); return { mo: Object.values(c.mo).filter(x => x !== "x").length, card: Object.keys(c.card).length, bad: Object.keys(c.bad).length, joke: Object.keys(witz().known).length }; };
export const drawerN = () => { const n = counts(); return n.mo + n.card + n.bad + n.joke; };
export function drawer(tab) {
  const c = col(), n = counts(), e = era(), alb = album(); badgeCheck(); sfx.paper();
  tab = tab || (TABS.find(t => n[t[0]]) || TABS[0])[0];
  if (c.end) return modal(`<div class="kicker">At home</div><h1>The drawer</h1><div class="result">${esc(c.end === "jens" ? "The drawer is empty. Jens has it all in his room, in a shoebox with your name on it." : "The drawer is empty. There is a drawing pin in it, and a bit of cotton wool.")}</div><button class="next" id="nx">Close it</button>`, m => { m.querySelector("#nx").onclick = closeModal; });
  const tile = (id, t, art, on) => on ? `<button class="dw-t" data-o="${id}">${art}<b>${esc(t)}</b></button>` : `<div class="dw-t off"><i></i><b>${alb.has(id) ? esc(t) : "?"}</b></div>`;
  let body = "";
  if (tab === "mo") { const keys = Object.keys(c.mo).filter(k => c.mo[k] !== "x"); body = keys.length ? `<div class="dw-g">${keys.map(k => { const I = issue(k); return tile("mo:" + k, I.lab, coverArt(I.art, I.n), true); }).join("")}</div>` : `<p class="note">No picture papers yet. They come to the kiosk on Kollwitzplatz once a month, and they are gone by noon.</p>`; }
  if (tab === "card" || tab === "bad") { const X = tab === "card" ? D.CARDS : D.BADGES, own = tab === "card" ? c.card : c.bad;
    body = Object.keys(X).filter(k => +k <= e && (+k === e || X[k].some(x => own[x.id] != null || alb.has(x.id)))).reverse().map(k => `<div class="dw-h">${{ 1: "1961–62", 2: "1976–77", 3: "1983–89", 4: "1992" }[k]} <small>${X[k].filter(x => own[x.id] != null).length}/${X[k].length}</small></div><div class="dw-g${tab === "card" ? " two" : ""}">${X[k].map(x => tile(x.id, x.t, tab === "card" ? cardArt(x.art, +k) : badgeArt(x.art), own[x.id] != null)).join("")}</div>`).join("");
    if (tab === "bad") { const hints = (D.BADGES[e] || []).filter(b => b.hint && c.bad[b.id] == null).map(b => b.hint), ms = medals(); if (hints.length) body += `<p class="note">Some badges can't be swapped. ${esc(hints.join(" "))}</p>`; if (ms.length) body += `<div class="dw-h">Your own decorations</div><div class="dw-m">${ms.filter(i => MEDALS[i]).map(i => `<span><i style="background:${MEDALS[i].col}"></i>${esc(MEDALS[i].t)}</span>`).join("")}</div>`; } }
  if (tab === "joke") { const w = witz(), L = JOKES.filter(j => w.known[j.id] != null); body = `${L.length ? `<div class="dw-j">${L.map(j => `<div><b>${esc(j.h)}</b><p>${esc(jokeText(j, TURNS[w.known[j.id]] ? TURNS[w.known[j.id]].y : turn().y))}</p></div>`).join("")}</div>` : `<p class="note">An empty school exercise book. In the evenings people tell each other things under the television in the Café Mosaik.</p>`}<p class="note">${L.length ? "People really told these jokes. In the 1950s they could cost you years in prison, and the last sentence that is known came as late as 1972. Later the West German secret service collected them as well, and sent a selection to the Chancellery in Bonn." : ""}</p>`; }
  const canRead = tab === "mo" && n.mo && !civ() && c.read !== S.t && !awayNow() && homeEra() !== "k76";
  modal(`<div class="kicker">At home · the drawer under the radio</div><h1>The drawer</h1><div class="pp-tabs">${TABS.map(t => `<button class="pp-tab${t[0] === tab ? " on" : ""}" data-tab="${t[0]}">${t[1]} ${n[t[0]]}</button>`).join("")}</div>${body}
    <div class="choices">${canRead ? `<button class="ch" id="rd"><b>${homeEra() === "k83" ? "Read the new one with Jens" : `Leave one on the table for ${famL() === "your mother" ? "your mother" : "Katrin"}`}</b><span>Family +1, once a month</span></button>` : ""}
    ${civ() && drawerN() >= 3 ? `<button class="ch" id="fin"><b>Decide what to do with it</b><span>People are paying for this now.</span></button>` : ""}</div><button class="next" id="nx">Close it</button>`, m => {
    m.querySelector("#nx").onclick = closeModal;
    m.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => drawer(b.dataset.tab));
    m.querySelectorAll("[data-o]").forEach(b => b.onclick = () => detail(b.dataset.o, tab));
    const r = m.querySelector("#rd"); if (r) r.onclick = () => { c.read = S.t; res("Mosaik", homeEra() === "k83" ? "Jens reads the speeches aloud and does a different voice for each of the three. You are given the villain. You turn out to be rather good at it." : famL() === "your mother" ? "In the morning it is lying next to the bread bin, open at the last page. Your mother says that she only moved it to wipe the table." : "Katrin reads it standing at the stove, with the spoon in the other hand. The soup boils over on page eleven.", { fam: 1 }, null, "Close the drawer", null); };
    const f = m.querySelector("#fin"); if (f) f.onclick = finale;
  });
}
function detail(id, tab) {
  const mo = id.startsWith("mo:"), I = mo ? issue(id.slice(3)) : null, x = mo ? null : tab === "card" ? findCard(id) : findBadge(id);
  const k = mo ? 0 : +Object.keys(tab === "card" ? D.CARDS : D.BADGES).find(q => (tab === "card" ? D.CARDS : D.BADGES)[q].includes(x));
  modal(`<div class="kicker">The drawer</div><h1>${esc(mo ? I.t : x.t)}</h1><div class="dw-big">${mo ? coverArt(I.art, I.n) : tab === "card" ? cardArt(x.art, k) : badgeArt(x.art)}</div><div class="result">${esc(mo ? `From ${I.s}. ${I.d}` : tab === "card" ? `${x.on}\n\n${x.off}` : x.d)}</div><button class="next" id="nx">Put it back</button>`, m => { m.querySelector("#nx").onclick = () => drawer(tab); });
}

// ---------- 1992: wat doe je ermee ----------
const pl = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
function finale() {
  const c = col(), n = counts(), tot = drawerN(), dm = n.mo * 4 + n.card + n.bad * 3;
  modal(`<div class="kicker">1992 · the drawer under the radio</div><h1>What it is worth</h1><div class="result">${esc(`A dealer has put up tables where the Wall used to be, and he buys this sort of thing by the kilo. He has offered you ${dm} D-Mark for the lot: ${pl(n.mo, "picture paper")}, ${pl(n.card, "postcard")} and ${pl(n.bad, "badge")}.${n.joke ? " He does not want the exercise book. ‘Jokes are finished,’ he says." : ""}`)}</div><div class="choices">
    <button class="ch" data-f="sell"><b>Sell it</b><span>${dm} D-Mark. Conscience −1</span></button><button class="ch" data-f="jens"><b>Give it to Jens</b><span>Family +3</span></button><button class="ch" data-f="keep"><b>Keep it</b><span>Not everything has to be decided this year.</span></button></div>`, m => m.querySelectorAll("[data-f]").forEach(b => b.onclick = () => {
    const k = b.dataset.f; if (k !== "keep") { c.end = k; c.endN = tot; }
    res("The drawer", { sell: `He counts the badges into one box and the cards into another. By the time you have put the money away he has already written a price on the first pin. It is more than he paid for all of them.`,
      jens: "Jens is sixteen and says that he is too old for it. In the evening his light is still on at one o'clock. The next day he asks you what the Seven-Year Plan was, and what came after it.",
      keep: "You push the drawer shut. It sticks a little on the left, as it has since 1961." }[k], k === "sell" ? { c: -1 } : k === "jens" ? { fam: 3 } : {}, null, "OK", null);
  }), { lock: true });
}
export function drawerLines() {   // eindscherm
  if (!S.col && !S.witz) return []; const n = drawerN(), c = col(), w = witz(), L = [];
  if (c.end) L.push(c.end === "sell" ? `You sold the ${c.endN} things in the drawer in 1992 to a dealer who did not ask where they came from.` : `Jens has the ${c.endN} things from the drawer. He is the only one of his friends who knows what they are.`);
  else if (n >= 3) L.push(`There were ${n} things in the drawer under the radio at the end.`);
  if (w.rep) L.push(`You reported ${w.rep} ${w.rep === 1 ? "person" : "people"} for a joke. The jokes are in the file, word for word.`);
  return L;
}
export const _col = { arrival, swapNow, issue, counts, setCheck };
