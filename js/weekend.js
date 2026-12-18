// ===================== W2c: SKAT EN EEN WEEKEND BUITEN (W2-X3-OPZET.md → W2c) =====================
// (1) Skat in de Kegelbahn „Gut Holz“: twee vaste spelers per Akte (gewone bewoners, ze komen in je kartotheek).
//     Hoogstens twee avonden per maand; kost de avond en Gezin −1. Drie Spiele: je ziet je hand, je reizt (passen of tot je waarde),
//     de uitkomst volgt uit je hand. Tussen de Spiele praten ze: een regel over een buur of over zichzelf (vermoeden).
//     Na afloop: *Write it up* (zeker, Geweten −1, vertrouwen −1) of *It stays at the table* (Geweten +1, vertrouwen +1: ze zeggen meer).
//     Staat: S.skat = { ch, p: [id, id], tr, n: { [S.t]: aantal }, pts }.
// (2) Een weekend buiten: op een vrije dag van mei t/m september, één keer per maand. Akte I/II de volkstuin in Pankow,
//     Akte III een geleende datsja aan een meer (van Kessler's zwager: een gunst), 1992 de volkstuin met een claim op de grond.
//     Kost ochtend en middag, Gezin +3 en Geweten +1, plus een kort gesprek. Staat: S.outW = { t, used: [ids] }.
import { monthOf } from "./data.js";
import { clockOn, famL, spendTime, today } from "./clock.js";
import { talk } from "./talk.js";
import { applyE, chips } from "./rules.js";
import { stage } from "./scene.js";
import { sfx } from "./audio.js";
import { P, S, conf, esc, free, inbox, rand, save, trLabel, turn } from "./state.js";
import { closeModal, closeSheet, modal, refresh } from "./ui.js";
import { clashLate } from "./clash.js";

const ym = () => { const T = turn(); return T.y * 100 + monthOf(T); };
const shuf = a => [...a].sort(() => Math.random() - 0.5);

// ---------- (1) Skat ----------
// 6c: de vaste spelers zijn ook gewoon buren; op straat groeten ze je als Skatbroeder (of juist niet meer)
export function skatMate(p) { const s = SK(); return !!(s && p && s.p.includes(p.id)); }
export function skatHello(p) {
  const s = SK(); if (!s || !s.p.includes(p.id)) return null;
  const n = (s.n && Object.values(s.n).reduce((a, b) => a + b, 0)) || 0;
  if (!n) return `${p.fn} nods at you. ‘They say you play. Some evening at the Gut Holz, if you like. One pfennig a point.’`;
  if ((s.tr || 0) < 0) return `${p.fn} sees you and looks at a shop window. Since the last evening at the Gut Holz, nothing is said on the street.`;
  if ((s.tr || 0) >= 2) return `${p.fn} stops for a moment. ‘You owe me eleven pfennig from last time. I've written it down, like you lot do.’ ${p.fn} laughs, and so do you.`;
  return rand([`${p.fn} raises a hand. ‘Are we playing this month? Bring small change, and no Grand without four.’`, `‘Your luck is holding,’ says ${p.fn} in passing. ‘You'll lose it all next time.’`]);
}
// wat er aan de Skattafel over iemand gezegd wordt ({N} = de naam van die persoon)
const TALKL = {
  drank: "{N} was at the Kaufhalle at nine this morning, buying a bottle of Goldbrand. At nine, I tell you.",
  schulden: "{N} owes money to half the house. {He} asked me for fifty marks, and I'm not even {his} friend.",
  affaire: "{N}'s {spouse} works nights, and the light in the stairwell goes on at eleven every Tuesday. Work it out.",
  westfam: "{N} gets a parcel from Hamburg every Christmas. Real coffee, and tights for the whole family.",
  zwart: "If you want West marks, ask {N}. Four of ours for one of theirs, and no questions.",
  rias: "{N} has the aerial pointed west. You can see it from the yard; it isn't even subtle.",
  kerk: "{N} is at the Zionskirche every Sunday now. Since when does anybody go to church on purpose?",
  ausreise: "{N} has stopped going to the union meetings. That's how it starts, with the ones who want to leave.",
  klager: "{N} has written to the Staatsrat again. About the roof, the fourteenth time. They know {his} handwriting in Pankow.",
  vlucht: "{N} asked me how deep the Baltic is near Rügen. I said deep enough, and {he} didn't laugh.",
  kindstudie: "{N}'s eldest wants to study medicine. So now the whole family is very keen on the May Day parade.",
  grenzg: "{N} used to work in Wedding until August. {He} still has a West Berlin season ticket in {his} wallet.",
  biermann: "{N} has a tape of the Cologne concert. {He} plays it in the bathroom with the taps running.",
  punk: "{N} goes to the punk concerts in the church hall. {He} came back with a safety pin through {his} ear.",
  vrede: "{N} had a patch on {his} anorak at work. Swords into something. The foreman cut it off with scissors.",
  milieu: "{N} carries paper into the church cellar. Reams of it. Who needs that much paper to pray?",
  samizdat: "{N} lends out books that aren't in any shop. You give them back in a newspaper, wrapped.",
};
const SELF = {
  drank: "Don't tell my wife, but this is my fourth. The doctor says three is a lot, and the doctor drinks five.",
  schulden: "Lend me twenty till Friday? No? Then I'll have to win it off you, won't I.",
  westfam: "My sister in Bielefeld wants us to visit. As if they'd let me go, at my age and with my job.",
  zwart: "Anybody need a part for a Trabant? I know a man. Not a man you'd want to meet, but a man.",
  ausreise: "I'll tell you one thing. If I were thirty years younger, I wouldn't be sitting here.",
  kerk: "I'm only going to church for the organ. The pastor can say what he likes, I don't listen.",
};
const CHAT = [
  "The Kegelbahn is booked by the brigade on Thursday. They throw like they work: slowly, and on overtime.",
  "Ober, three more! And a Korn for the one who has to pay.",
  "The Pilsner is warm again. They say the cooling unit is in the Plan for next year.",
  "Union, Dynamo, Hertha: it's all the same to me. I watch the referee: he's the only one with a future.",
];
const VAL = { "♣": 12, "♠": 11, "♥": 10, "♦": 9 };
const BIDS = [18, 20, 22, 23, 24, 27, 30, 33, 35, 36, 40, 44, 45, 46, 48, 50, 54, 55, 59, 60];
const NOUT = ["the clubs jack", "the spades jack", "the hearts jack", "the diamonds jack"];
function hand() {
  const jacks = [0, 1, 2, 3].map(() => Math.random() < 0.3);
  const top = jacks[0] ? jacks.findIndex(j => !j) : jacks.findIndex(j => j);   // mit/ohne
  const spitzen = top < 0 ? 4 : top;
  const suit = ["♣", "♠", "♥", "♦"][Math.floor(Math.random() * 4)], len = 3 + Math.floor(Math.random() * 4), aces = Math.floor(Math.random() * 3);
  const val = (spitzen + 1) * VAL[suit], str = jacks.filter(Boolean).length * 1.4 + len * 0.9 + aces * 0.8 + (jacks[0] ? 0.8 : 0);
  const desc = `${jacks.some(Boolean) ? jacks.map((j, i) => j ? NOUT[i] : null).filter(Boolean).join(", ") : "no jacks at all"}; ${len} ${suit === "♣" ? "clubs" : suit === "♠" ? "spades" : suit === "♥" ? "hearts" : "diamonds"}, ${aces ? `${aces} ace${aces > 1 ? "s" : ""} besides` : "no other aces"}.`;
  return { jacks, spitzen, mit: !!jacks[0], suit, len, aces, val, str, desc };
}
const SK = () => { const s = S.skat; if (s && s.ch === (S.ch >= 4 ? 3 : S.ch)) return s; return null; };
function players() {
  const ch = S.ch >= 4 ? 3 : S.ch;
  let s = S.skat;
  if (s && s.ch === ch && s.p.every(id => P(id))) return s;
  const pool = shuf((S.people || []).filter(p => free(p) && p.status !== "im" && p.sex !== "f"));
  if (pool.length < 2) return null;
  S.skat = s = { ch, p: [pool[0].id, pool[1].id], tr: 0, n: {}, pts: (s && s.pts) || 0 };
  pool.slice(0, 2).forEach(p => { p.pages = Math.max(1, p.pages || 0); });
  return s;
}
export function skatDue() {
  if (!S || !clockOn() || S.day.part !== "evening" || S.day.over) return false;
  const s = SK() || (S.people && S.people.length ? {} : null); if (!s) return false;
  const n = (S.skat && S.skat.n && S.skat.n[S.t]) || 0; if (n >= 2) return false;
  return !S.skat || S.skat.last !== (today() && today().d);
}
export function skatRow() {
  if (!skatDue()) return null;
  const s = players(); if (!s) return null;
  const a = P(s.p[0]), b = P(s.p[1]);
  return { t: "Skat at the ‘Gut Holz’", s: `${a.name} and ${b.name} need a third man. An evening out costs you the evening, and family −1.`, go: () => { closeSheet(); skatEvening(); } };
}
// wat er gezegd kan worden: over een andere bewoner (vermoeden) of over een speler zelf
function rumours(s) {
  const out = [], pl = s.p.map(P);
  pl.forEach(p => (p.traits || []).forEach(t => { if (SELF[t] && !conf(p, t)) out.push({ who: p, about: p, t, line: SELF[t] }); }));
  (S.people || []).filter(p => !s.p.includes(p.id) && free(p) && p.status !== "im").forEach(p => (p.traits || []).forEach(t => {
    if (!TALKL[t] || conf(p, t)) return;
    if ((t === "punk" && S.ch < 3) || (t === "vrede" && ym() < 198111) || (t === "milieu" && ym() < 198609) || (t === "biermann" && ym() < 197611) || (t === "grenzg" && S.ch !== 1)) return;
    out.push({ who: pl[out.length % 2], about: p, t, line: TALKL[t].replace(/\{N\}/g, p.name).replace(/\{He\}/g, p.sex === "f" ? "She" : "He").replace(/\{he\}/g, p.sex === "f" ? "she" : "he").replace(/\{his\}/g, p.sex === "f" ? "her" : "his").replace(/\{spouse\}/g, p.sex === "f" ? "husband" : "wife") });
  }));
  return shuf(out);
}
export function skatEvening(done) {
  const s = players(); if (!s) return;
  const pl = s.p.map(P), R = rumours(s), heard = [], games = [];
  let g = 0;
  stage({ ix: "op", op: { room: "cafe", figs: [{ fig: "fig_burger", at: [-0.7, -0.9], ry: 0.4 }, { fig: "fig_burger", at: [0.7, -0.9], ry: -0.4 }] } }, () => round());
  const round = () => {
    if (g >= 3) return fin();
    const h = hand(), cards = R.splice(0, s.tr > 0 && g === 1 ? 2 : 1);   // wie de tafel vertrouwt, hoort meer
    heard.push(...cards);
    const talkL = cards.length ? cards.map(c => `${esc(c.who.name)}: ‘${esc(c.line)}’`).join("\n\n") : `${esc(pl[g % 2].name)}: ‘${esc(CHAT[(S.t + g) % CHAT.length])}’`;
    const max = BIDS.filter(b => b <= h.val).pop() || 0, opp = 18 + [0, 2, 4, 5, 6, 9, 12][Math.floor(Math.random() * 7)];
    modal(`<div class="stamp">SKAT</div><div class="kicker">Game ${g + 1} of 3 · Kegelbahn „Gut Holz“</div><h1>Your hand</h1>
      <div class="result">${talkL}\n\nYou pick up your cards: ${esc(h.desc)} ${h.mit ? `With ${h.spitzen}` : `Without ${h.spitzen}`}, play ${h.spitzen + 1}: you can bid up to ${h.val}.</div>
      <div class="choices"><button class="ch" id="pass"><b>Pass</b><span>Let one of them play it.</span></button>${max >= 18 ? `<button class="ch" id="bid"><b>Bid up to ${max}</b><span>If they go higher, you let them have it.</span></button>` : ""}<button class="ch" id="push"><b>Bid ${Math.max(max, opp) + (max >= opp ? 0 : 3)} and play it</b><span>More than your hand is worth, perhaps.</span></button></div>`,
      m => {
        const play = bid => { const need = bid > h.val ? 9.5 : 7.2, win = h.str + Math.random() * 3.2 >= need, v = Math.max(bid, h.val);
          const pts = win ? v : -2 * v; s.pts = (s.pts || 0) + pts; games.push(pts); sfx.paper();
          tell(win ? `You play ${h.suit === "♣" ? "clubs" : h.suit === "♠" ? "spades" : h.suit === "♥" ? "hearts" : "diamonds"} and take ${61 + Math.floor(Math.random() * 30)} points. ${esc(pl[1].name)} writes ${v} on the beer mat and sighs.` : `It goes wrong in the fourth trick. ${esc(pl[0].name)} writes minus ${2 * v} on the beer mat, slowly, so that everybody can watch.`); };
        m.querySelector("#pass").onclick = () => { games.push(0); tell(`${esc(pl[g % 2].name)} plays it ${Math.random() < 0.6 ? "and wins" : "and loses, and blames the cards"}. You keep the score.`); };
        if (m.querySelector("#bid")) m.querySelector("#bid").onclick = () => opp > max ? (games.push(0), tell(`${esc(pl[0].name)} says ${opp}. You pass, and he plays it.`)) : play(max);
        m.querySelector("#push").onclick = () => play(Math.max(max, opp) + (max >= opp ? 0 : 3));
      });
  };
  const tell = t => modal(`<div class="kicker">Game ${g + 1} of 3</div><h1>${games[games.length - 1] > 0 ? "Won" : games[games.length - 1] < 0 ? "Lost" : "Passed"}</h1><div class="result">${t}</div><button class="next" id="nx">Deal again</button>`,
    m => m.querySelector("#nx").onclick = () => { g++; round(); });
  const fin = () => {
    const tot = games.reduce((a, b) => a + b, 0);
    s.n = s.n || {}; s.n[S.t] = (s.n[S.t] || 0) + 1; s.last = today() && today().d;
    heard.forEach(c => { const p = c.about; p.known[c.t] = p.known[c.t] || { s: "vermoed" }; p.pages = Math.max(1, (p.pages || 0) + 1); });
    const base = { fam: -1, xp: 1 }; spendTime(1); clashLate(); save(); refresh();
    const H = heard.length ? `What you heard tonight:\n${heard.map(c => `· ${esc(c.about.name)}: ${esc(trLabel(c.t))} (suspected)`).join("\n")}` : "Nobody said anything you could put in a file. It was only Skat.";
    modal(`<div class="kicker">Skat · ${tot >= 0 ? "+" : ""}${tot} on the beer mat</div><h1>Closing time</h1><div class="result">${tot > 0 ? `You go home ${(tot * 0.01).toFixed(2).replace(".", ",")} Mark richer: a pfennig a point, as always.` : tot < 0 ? `You pay ${(-tot * 0.01).toFixed(2).replace(".", ",")} Mark: a pfennig a point. ${esc(pl[1].name)} buys you a Korn with it, to be fair.` : "Nobody wins, nobody pays. The landlord turns the chairs onto the tables around you."}\n\n${H}</div>
      <div class="choices">${heard.length ? `<button class="ch" id="w"><b>Write it up</b><span>Tomorrow morning, in your own hand. Conscience −1; they will notice who is listening.</span></button><button class="ch" id="k"><b>It stays at the table</b><span>Skat is Skat. Conscience +1; next time they say more.</span></button>` : `<button class="ch" id="k"><b>Home</b></button>`}</div>`,
      m => {
        const end = e => { const E = { ...base, ...e, fam: base.fam }; applyE(E); save(); refresh(); modal(`<div class="kicker">${esc(famL())}</div><h1>Home late</h1><div class="result">${famL() === "your mother" ? "Your mother has left the light on in the hall. She is asleep, or pretending to be." : "Katrin is asleep. Your side of the bed is cold, and the alarm is set for six."}</div>${chips(E)}<button class="next" id="nx">Good night</button>`, mm => mm.querySelector("#nx").onclick = () => { closeModal(); done && done(); }); };
        if (m.querySelector("#w")) m.querySelector("#w").onclick = () => { heard.forEach(c => { c.about.known[c.t] = { s: "zeker" }; c.about.pages += 1; inbox("info", `Skat: ${c.about.name}`, `Heard at the Skat table in the ‘Gut Holz’:\n‘${c.line}’\n\n✓ ${trLabel(c.t)}`, c.about.id); }); s.tr = Math.max(-2, (s.tr || 0) - 1); end({ c: -1, g: heard.length ? 1 : 0 }); };
        m.querySelector("#k").onclick = () => { if (heard.length) s.tr = Math.min(2, (s.tr || 0) + 1); end(heard.length ? { c: 1 } : {}); };
      });
  };
}

// ---------- (2) een weekend buiten ----------
const KAT = { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff };
const MUM = { n: "Your mother", fig: "fig_burgeres", key: 0xf0e0c0 };
const NB = { n: "Herr Lindner", fig: "fig_burger", key: 0xe0d0a0 };
const JENS = { n: "Jens", fig: "fig_burger", key: 0xf8e0a0, kid: true };
const PLACE = {
  1: { n: "The allotment", w: "Kleingartenkolonie ‘Feierabend’, Pankow", s: "Your mother's allotment: a shed, two rows of beans and a cherry tree that belongs to everybody." },
  2: { n: "The allotment", w: "Kleingartenkolonie ‘Feierabend’, Pankow", s: "The same allotment, yours and Katrin's now. The pram stands in the shade of the cherry tree." },
  3: { n: "The dacha", w: "A wooden dacha by a lake east of the city", s: "Kessler's brother-in-law lends it to you for the weekend. A favour is a favour, and you both know what that means." },
  4: { n: "The allotment", w: "Kleingartenkolonie ‘Feierabend’, Pankow", s: "The allotment is still there. So is the cherry tree, and so is a letter about who owns the land." },
};
const OUTT = [
  { id: "plan61", ch: 1, cast: { m: MUM, l: NB }, lines: [
    { who: "l", t: "The committee wants every plot to grow for the Plan this year. Two rows of something useful, and no more roses." },
    { who: "m", t: "My roses were here before the Plan was. They will be here after it as well." }],
    opts: [{ t: "Plant the beans.", end: "beans" }, { t: "Side with your mother.", end: "roses" }],
    ends: { beans: { e: { c: -1, bu: 1 }, r: "You dig two rows for beans where the roses were. Your mother doesn't speak to you until the tram home." }, roses: { e: { c: 1, fam: 1 }, r: "Herr Lindner writes something in his notebook. The roses flower in June, and nobody comes to count them." } } },
  { id: "rabbit76", ch: 2, cast: { k: KAT, l: NB }, lines: [
    { who: "l", t: "I sell my rabbits to the state buying point for twelve marks each. In the shop the same rabbit costs eight." },
    { who: "l", t: "So I buy them back at the shop and sell them again. It is not a crime. It is the Plan, working very hard." }],
    opts: [{ t: "‘That's fraud.’", end: "fraud" }, { t: "Laugh.", end: "laugh" }, { v: "notieren", t: "Ask how often he does it.", end: "note" }],
    ends: { fraud: { e: { c: -1, bu: -1 }, r: "‘Fraud is when somebody loses,’ Lindner says. ‘Tell me who loses.’ You can't, and he knows it." }, laugh: { e: { fam: 1, bu: 1 }, r: "Katrin laughs too. That evening there is rabbit for supper, and nobody asks which shop it came from." }, note: { e: { c: -2, g: 1 }, r: "‘Every Saturday,’ he says, proud of it. Later he sees your face and doesn't say good morning any more." } } },
  { id: "pram76", ch: 2, cast: { k: KAT }, lines: [
    { who: "k", t: "Jens slept for three hours under the cherry tree. He never sleeps like that in the flat." },
    { who: "k", t: "We could come every weekend, if you didn't have to work on Saturdays as well." }],
    opts: [{ t: "‘Every weekend, then.’", end: "yes" }, { t: "‘You know I can't promise that.’", end: "no" }],
    ends: { yes: { e: { fam: 2 }, flag: "promiseOut", r: "Katrin writes it on the shed door in chalk: ‘Every weekend.’ It stays there until it rains." }, no: { e: { c: 1 }, r: "‘I know,’ Katrin says. ‘That's why I asked you here, and not at home.’" } } },
  { id: "dacha83", ch: 3, cast: { k: KAT, j: JENS }, lines: [
    { who: "j", t: "Whose house is this? Why can we only come when somebody says we can?" },
    { who: "k", t: "Answer him. I'd like to know as well." }],
    opts: [{ t: "‘A friend lends it to us.’", end: "friend" }, { t: "‘It goes with the job.’", end: "job" }],
    ends: { friend: { e: { fam: 1, c: -1 }, r: "Jens accepts it. Katrin doesn't; she looks at the guest book, where every name is written in the same handwriting." }, job: { e: { fam: -1, c: 1 }, r: "‘Then it's not a holiday,’ Jens says. He goes down to the lake on his own and skims stones until supper." } } },
  { id: "lake87", ch: 3, cast: { k: KAT }, lines: [
    { who: "k", t: "There's a man in the next garden who watches us through the hedge. He has done it all day." },
    { who: "k", t: "Is he one of yours, or are we one of his?" }],
    opts: [{ t: "Go and talk to him.", end: "talk" }, { v: "schweigen", t: "Close the curtains.", end: "close" }],
    ends: { talk: { e: { fam: 1 }, r: "He is a retired teacher who watches birds. He shows you a nuthatch and you don't know where to look." }, close: { e: { fam: -1, c: -1 }, r: "You draw the curtains in the middle of the afternoon. Katrin opens them again without a word." } } },
  { id: "claim92", ch: 4, cast: { k: KAT, l: NB }, lines: [
    { who: "l", t: "A man from Hamburg says the land belonged to his grandfather. He has a lawyer, and the lawyer has a folder." },
    { who: "l", t: "You used to be good with folders, I'm told. What would you do?" }],
    opts: [{ t: "‘Read his folder first.’", end: "read" }, { t: "‘Nothing. It isn't mine any more.’", end: "none" }],
    ends: { read: { e: { c: 1 }, r: "You read it in the shed, with the door open for the light. Half of it is about 1938, and you put it down for a while." }, none: { e: { fam: 1 }, r: "Lindner nods. ‘That's what I'd say too,’ he says, ‘if I'd been you.’ He doesn't explain what he means." } } },
];
export function outDue() {
  if (!S || !clockOn() || S.day.over) return false;
  const dy = today(), m = monthOf(turn()); if (!dy || !dy.free || m < 5 || m > 9 || !["morning", "day"].includes(S.day.part)) return false;
  return !(S.outW && S.outW.t === S.t);
}
export function outRow() {
  if (!outDue()) return null;
  const pl = PLACE[Math.min(4, S.ch)];
  return { t: `A weekend day: ${pl.n.toLowerCase().replace("the ", "the ")}`, s: `${pl.w}. With ${famL()}; it costs you the day. Family +3.`, go: () => { closeSheet(); outDay(); } };
}
export function outDay(done) {
  const ch = Math.min(4, S.ch), pl = PLACE[ch], W = (S.outW = S.outW && S.outW.used ? S.outW : { used: [] });
  W.t = S.t;
  const ok = OUTT.filter(t => t.ch === ch), tp = ok.find(t => !W.used.includes(t.id)) || ok[0];
  const fin = (e, r) => { const E = { ...(e || {}) }; E.fam = (E.fam || 0) + 3; E.c = (E.c || 0) + 1; applyE(E); spendTime(S.day.part === "morning" ? 2 : 1); save(); refresh();
    modal(`<div class="kicker">${esc(pl.w)}</div><h1>${esc(pl.n)}</h1><div class="result">${esc(r || "")}</div>${chips(E)}<button class="next" id="nx">Back to town</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); done && done(); }); };
  if (!tp) return fin({}, pl.s);
  W.used.push(tp.id); save();
  const fig = Object.values(tp.cast).slice(0, 2).map((c, i) => ({ fig: c.fig, at: [i ? 0.6 : -0.5, -0.95], ry: i ? -0.3 : 0.35, kid: c.kid }));
  const script = { cast: tp.cast, ends: tp.ends, start: "in", nodes: { in: { lines: [{ who: "nar", t: pl.s }, ...tp.lines], opts: tp.opts } } };
  stage({ ix: "op", op: { room: ch === 3 ? "lake" : "garden", figs: fig } }, () =>
    talk(script, { done: (key, eSum) => { const en = tp.ends[key] || {}; closeModal(); fin(eSum && Object.keys(eSum).length ? eSum : en.e, en.r); } }));
}
