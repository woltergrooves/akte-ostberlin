// ===================== L4 · SPEELSTIJLEN, GEWOONTES EN WAT EEN IM MEEBRENGT =====================
// habit(soort) telt wat je doet, per Akte (haken in state.js deed, frei.js, interior.js, qengine.js, relics.js). Daaruit volgt een stijl:
//   car = carrière (arrestaties, werving, volle rapporten) · prot = beschermer (waarschuwen, weglaten) · out = overloper (West-radio, tegel, koffer)
// Een duidelijke stijl levert één kaartje per Akte op (stijldata.js); neem je het aan, dan krijg je die manier van werken (S.stijl.perk). Eén tegelijk.
// Gewoontes: een patroon dat te vaak terugkomt, valt Kessler, Dörre of Fuchs op (habitCard). Beloof je beterschap en doe je het binnen
// twee maanden weer, dan telt het dubbel.
// Staat (lui): S.stijl = { n: {akte: {car,prot,out}}, h: {akte: {soort: aantal}}, perk, card: {}, said: {akte: []}, due, oath: {k, t} }, p.paper, S.frei.prep
import { GIFTS, HABITS, STYLE } from "./stijldata.js";
import { P, R, S, addLog, churchy, clamp, conf, discoverLinks, esc, imCount, inbox, linksOf, rand, save, svc, trLabel, turn } from "./state.js";
import { TRAITS, makeRng, plusT } from "./data.js";
import { applyE, chips, evidence } from "./rules.js";
import { closeModal, modal, refresh } from "./ui.js";
import { sfx } from "./audio.js";

const W = { arrest: ["car", 3], zers: ["car", 3], recruit: ["car", 1], den: ["car", 2], solved: ["car", 1], report: ["car", 0.5], pad: ["car", 1], deal: ["car", 1],
  tip: ["prot", 3], page: ["prot", 2], omit: ["prot", 2], vouch: ["prot", 3], radio: ["out", 1.5], stash: ["out", 2], ready: ["out", 2], suitcase: ["out", 1] };
const st = () => { const s = S.stijl = S.stijl || {}; for (const k of ["n", "h", "card", "said"]) s[k] = s[k] || {}; s.n[S.ch] = s.n[S.ch] || { car: 0, prot: 0, out: 0 }; s.h[S.ch] = s.h[S.ch] || {}; s.said[S.ch] = s.said[S.ch] || []; return s; };
export function habit(k, p) {
  if (!S || S.civ || S.over || !W[k]) return; const s = st(), [c, w] = W[k]; s.n[S.ch][c] += w; s.h[S.ch][k] = (s.h[S.ch][k] || 0) + 1;
  if (p && churchy(p) && c === "prot") s.h[S.ch].church = (s.h[S.ch].church || 0) + 1;
  const o = s.oath; if (o && (o.k === k || (o.k === "church" && p && churchy(p) && c === "prot")) && S.t <= o.t) { s.oath = null; applyE({ d: 8 }); inbox("warn", "You had said it would be different", `${HABITS[o.k].who(S)} has noticed that it isn't. He doesn't mention it to you. He mentions it to somebody else. (Suspicion +8)`); }
}
export function styleOf() { if (!S || !S.stijl) return null; const n = st().n[S.ch], l = Object.entries(n).sort((a, b) => b[1] - a[1]); return l[0][1] >= 8 && l[0][1] >= l[1][1] + 3 ? l[0][0] : null; }
export const perk = k => !!S && !S.civ && !S.over && !!S.stijl && S.stijl.perk === k;
// het kaartje bij je stijl (rules.js queueEvents, alleen als deze maand geen ander kaartje heeft)
export function styleDraw() {
  const c = styleOf(); if (!c || S.stijl.card[S.ch] || (c === "out" && S.ch === 2 && !(S.relic || []).includes("ticket")) || S.stijl.perk === c) return null;
  const id = `stijl:${c}:${S.ch === 3 ? 3 : 1}`; if (S.fired[id]) return null; S.stijl.card[S.ch] = 1; S.fired[id] = true; return id;
}


// ---------- gewoontes die opvallen ----------
function habitMonth() {
  const s = st(), h = s.h[S.ch]; if (s.due) return;
  const n = { omit: h.omit, tip: (h.tip || 0) + (h.page || 0), church: h.church, radio: h.radio, pad: h.pad, arrest: h.arrest };
  const k = Object.keys(HABITS).find(x => (n[x] || 0) >= HABITS[x].n && !s.said[S.ch].includes(x)); if (k) { s.said[S.ch].push(k); s.due = k; }
}
export const habitDue = () => !!(S && !S.civ && S.stijl && S.stijl.due);
export function habitCard() {
  const s = st(), k = s.due, H = HABITS[k]; s.due = null; save(); if (!H) return; const who = H.who(S); sfx.paper();
  modal(`<div class="kicker">${esc(who)} · ${esc(turn().label)}</div><h1>${esc(H.t)}</h1><div class="result">${esc(H.x(S))}</div>
    <div class="choices"><button class="ch" data-o="1"><b>Do it differently for a while</b><span>Two months. He will be watching.</span></button><button class="ch" data-o="0"><b>${H.d ? "Let him think what he likes" : "‘Then they are ready in time.’"}</b><span>${H.d ? "It is what you do." : "It saves everybody a quarter of an hour."}</span></button></div>`,
    m => m.querySelectorAll("[data-o]").forEach(b => b.onclick = () => {
      const yes = b.dataset.o === "1", e = yes ? {} : H.d ? { d: H.d } : { bu: H.bu, g: 1 }; if (yes) s.oath = { k, t: plusT(S.t, 2) }; applyE(e); save(); refresh();
      modal(`<div class="kicker">${esc(who)}</div><div class="result">${esc(yes ? "He nods. He takes a pencil out of his breast pocket, and then he puts it back again, without having written anything." : H.d ? "He nods, and writes one word on a slip of paper. You can't read it from where you are standing. He holds it so that you can see that you can't." : "‘That's one way of looking at it,’ says Kessler. On the stairs a door closes as you pass, and then the next one.")}</div>${chips(e)}<button class="next" id="nx">OK</button>`, x => x.querySelector("#nx").onclick = () => { closeModal(); refresh(); }, { lock: true });
    }), { lock: true });
}

// ---------- de drie manieren van werken ----------
const sev = p => Object.keys(p.known || {}).filter(t => TRAITS[t] && (TRAITS[t].sev || 0) > 0);
const plain = p => !p.family && !p.secretIM;
function named(p) {   // over wie hij iets vertelt: eerst een bekende, anders iemand uit hetzelfde huis
  const un = q => q && q !== p && plain(q) && q.status === "vrij" && q.traits.some(t => TRAITS[t] && !TRAITS[t].tw && !conf(q, t));
  return linksOf(p).map(l => P(l.a === p.id ? l.b : l.a)).find(un) || S.people.filter(q => q.home === p.home).find(un) || null;
}
export const paperN = () => S && S.people ? S.people.filter(p => p.paper != null && p.status === "vrij").length : 0;
export const imPlan = () => imCount() + paperN();   // wat Kessler telt
const HOW = {
  deal: { on: p => perk("car") && p.status === "vrij" && plain(p) && evidence(p) && !!named(p), dis: () => S.used.deal, t: "Close the file for a name", d: () => S.used.deal ? "Once a month is enough." : "What you have on them disappears. What they know about somebody else doesn't.",
    go: p => { S.used.deal = 1; habit("deal"); const q = named(p), t = q.traits.find(x => TRAITS[x] && !TRAITS[x].tw && !conf(q, x)); sev(p).forEach(x => delete p.known[x]); p.caught = false; p.dis = Math.min(95, p.dis + 5); q.known[t] = { s: "zeker", src: "own", w: `${p.name}, in your office` }; q.pages += 4; addLog(p, "Case closed in exchange for information"); addLog(q, "Named by somebody whose case was closed"); discoverLinks();
      return [`${p.name} looks at the file, and at the empty space on the desk next to it. It takes less than a minute.\n\n${q.name}: ${trLabel(t)}.\n\nThen ${p.sex === "f" ? "she" : "he"} asks whether that was all. You say that it was, and the file goes into the bottom drawer. On the way out ${p.sex === "f" ? "she" : "he"} holds the door for you, in your own office.`, { c: -4, g: 1, xp: 4 }]; } },
  paper: { on: p => perk("prot") && p.status === "vrij" && plain(p) && p.paper == null, dis: () => paperN() >= 2, t: "Put them on your books", d: () => paperN() >= 2 ? "Two silent informers are a coincidence. Three are not." : "Nobody can arrest them, and they count for the Plan. They will never report a word, and they don't know about it.",
    go: p => { p.paper = S.t; addLog(p, "On your books as an informer (never asked)"); svc("im", `${p.name} registered as a contact.`);
      return [`You fill in the form yourself, and the signature as well. It takes you four attempts to write ${p.fn}'s name the way ${p.fn} would.\n\nFrom now on ${p.name} is ‘reliable, but has little to report’. If you were asked, you would say that such people exist. You would even be right.`, { c: 3, d: 2 }]; } },
  strike: { on: p => p.paper != null && p.status === "vrij", dis: () => false, t: "Take them off your books", d: () => "One sheet of paper less.", go: p => { p.paper = null; addLog(p, "Taken off your books"); return ["You write ‘unsuitable’ and the date. It is the kindest word that you have a form for.", {}]; } },
};
export function styleHTML(p) {
  const l = Object.keys(HOW).filter(k => S && !S.civ && HOW[k].on(p)); if (!l.length) return "";
  return `<details class="ibt fold" open><summary><span>Your way of working</span></summary><div class="acts">${l.map(k => `<button class="act" data-st="${k}" ${HOW[k].dis(p) ? "disabled" : ""}><b>${esc(HOW[k].t)}</b><span>${esc(HOW[k].d(p))}</span></button>`).join("")}</div></details>`;
}
export function bindStyle(el, p, redraw) {
  el.querySelectorAll("[data-st]").forEach(b => b.onclick = () => { const H = HOW[b.dataset.st]; if (!H.on(p) || H.dis(p)) return; sfx.paper(); const [txt, e] = H.go(p); applyE(e); save(); refresh();
    modal(`<h1>${esc(p.name)}</h1><div class="result">${esc(txt)}</div>${chips(e)}<button class="next" id="nx">OK</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); redraw && redraw(); }); });
}
// de koffer (frei.js caseCard): voorbereiden
const READY = [["money", "You sew Westgeld into the lining, with your mother's thimble. You prick yourself twice, and there is a small red dot on the lining now that only you know about."], ["shoes", "A pair of shoes with plain soles, bought in Köpenick, where nobody knows you. You wear them round the kitchen for one evening, so that they don't look new."], ["photographs", "Photographs without a stamp on the back. The photographer asks what they are for. ‘For the family,’ you say, and he takes a little more trouble."]];
export const readyN = () => ((S.frei || {}).prep || {}).n || 0;
export function readyOpt(done) {
  if (!perk("out") || S.ch === 2 && !(S.relic || []).includes("ticket")) return null; const q = S.frei.prep = S.frei.prep || { n: 0, t: -1 }, r = READY[q.n]; if (!r) return null;
  return { t: "Get something ready", d: q.t === S.t ? "Something every month would be noticed at the till." : `Next: ${r[0]}. The chances get better, and there is more to find.`, dis: q.t === S.t, go: () => { q.n++; q.t = S.t; habit("ready"); done("The suitcase", esc(r[1]), { d: 2 }); } };
}

// ---------- IM's: wat ze meebrengen ----------
export function giftOf(im) { if (!im.gift) { const r = makeRng((S.seed || 1) + im.id.length * 131 + [...String(im.id + im.name)].reduce((a, c) => a + c.charCodeAt(0), 0) * 7); r(); r(); im.gift = Object.keys(GIFTS)[Math.floor(r() * Object.keys(GIFTS).length)]; } return im.gift; }
export function giftRow(im) { const g = GIFTS[giftOf(im)]; return `<div class="imrow"><small>Brings</small> <span><b>${esc(g.t)}.</b> ${esc(g.d)} <span class="muted">${esc(g.bad)}</span></span></div>`; }
const cand = f => rand(S.people.filter(p => plain(p) && p.status === "vrij" && p.role !== "mole" && f(p)));
const hid = p => p.traits.filter(t => TRAITS[t] && !TRAITS[t].tw && !p.known[t]);
const GO = {
  queue: im => { const p = cand(q => hid(q).length); if (!p) return; const t = rand(hid(p)); p.known[t] = { s: "talk" }; im.risk = clamp((im.risk || 0) + 3); return [`Overheard in a queue: ${p.name}, ${trLabel(t)}. Unconfirmed.`]; },
  carbon: im => { const p = cand(q => churchy(q) && hid(q).length) || cand(q => hid(q).length); if (!p) return; const t = rand(hid(p)); p.known[t] = { s: "zeker" }; p.pages += 2; S.fuchs = clamp(S.fuchs + 2); return [`A sheet of carbon paper, still legible in the mirror. ${p.name}: ${trLabel(t)}.${S.ch === 3 ? " One corner is missing. Fuchs has the corner." : ""}`]; },
  keys: im => { const p = cand(q => q.home === im.home && hid(q).length) || cand(q => hid(q).length); if (!p) return; const t = rand(hid(p)); p.known[t] = { s: "zeker" }; const e = R() < 0.4 ? { bu: -3 } : {}; return [`The key was under the mat, where keys are. ${p.name}: ${trLabel(t)}.${e.bu ? " Somebody on the landing saw the door close." : ""}`, e]; },
  story: im => { const p = cand(() => true); if (!p) return; p.pages += 5; const un = hid(p), lie = R() < 0.5 || !un.length, t = lie ? Object.keys(TRAITS).find(x => !TRAITS[x].tw && !p.traits.includes(x) && !p.known[x] && (TRAITS[x].dis || 0) > 0) : rand(un); if (!t) return; p.known[t] = { s: "talk" }; return [`Five pages about ${p.name}, and there are doves in them. The point, if there is one: ${trLabel(t)}. Unconfirmed.`]; },
  jealous: im => { const o = rand(S.people.filter(q => q.status === "im" && q !== im)); if (!o) return; o.loyal = clamp((o.loyal || 30) - 4); return [`About „${o.code}“: ${o.doubleAgent ? "‘He says goodnight to you and good evening to somebody else.’" : (o.honesty ?? 60) < 45 ? "‘Half of what he tells you, he thought of on the way.’" : "‘He tells you the truth. I've checked. It's very dull.’"} „${o.code}“ has noticed that somebody is asking.`]; },
  thread: im => { const l = rand(S.links.filter(x => !x.found && P(x.a) && P(x.b) && P(x.a).status === "vrij" && P(x.b).status === "vrij")); if (!l) return; l.found = true; S.dossier = clamp(S.dossier + 1); return [`${P(l.a).name} and ${P(l.b).name} know each other better than either of them says. There is a thread on your pinboard. ‘And whom do you see on Sundays?’ asks „${im.code}“.`]; },
  kind: im => { const e = { bu: 2 }; if (R() < 0.3) { const p = cand(q => sev(q).length); if (p) { delete p.known[sev(p)[0]]; return [`The street is friendlier this month. ${p.name} is friendly as well, and careful: somebody has told ${p.sex === "f" ? "her" : "him"} something, and what you had there is no longer true.`, e]; } } return ["The street is friendlier this month. People stop when they see you, and one of them asks after your family.", e]; },
  young: im => { im.loyal = clamp((im.loyal || 30) + 4); return ["A school exercise book, both sides, with a ruler. On the last page is a question: how old does one have to be, to do what you do?", { c: -1 }]; },
};
export function giftMonth() {   // hoogstens twee per maand, elk IM om de beurt
  const l = S.people.filter(p => p.status === "im" && !p.held && (p.since ?? S.t) < S.t); let n = 0;
  l.sort((a, b) => (a.giftT ?? -1) - (b.giftT ?? -1)).forEach(im => { if (n >= 2 || R() > 0.55) return; const x = GO[giftOf(im)](im); if (!x) return; n++; im.giftT = S.t; if (x[1]) applyE(x[1]); inbox("im", `„${im.code}“: ${GIFTS[im.gift].t.toLowerCase()}`, x[0], im.id); });
}

// ---------- maandtik (turn.js startTurn) ----------
export function styleMonth() {
  if (!S || S.civ) return; habitMonth(); giftMonth();
  S.people.filter(p => p.paper != null && p.paper < S.t && p.status === "vrij").forEach(p => { if (R() > (S.fuchs >= 40 ? 0.16 : 0.08)) return; p.paper = null; applyE({ d: 9 }); inbox("warn", "An informer who has nothing to say", `${S.ch === 3 ? "Fuchs" : "Somebody from the Bezirksverwaltung"} wanted to read what ${p.name} has reported to you. There is a cover, a form and a signature, and after that there is nothing. ‘A quiet source,’ you said. He weighed the file in his hand and gave it back. (Suspicion +9)`, p.id); });
  const q = S.frei && S.frei.prep; if (q && q.n && (S.homeBugs || S.dossier >= 60) && R() < 0.25) { q.n = 0; applyE({ d: 6 }); inbox("warn", "The suitcase", "The suitcase is standing on top of the wardrobe as always, only the other way round. It is empty. Whoever emptied it has mended the lining. (Suspicion +6)"); }
}
export function styleKaderHTML() {   // Kaderakte › Assessments
  const c = styleOf(), k = S.stijl && S.stijl.perk; if (!c && !k) return "";
  return `<h3>How you work</h3>${c ? `<p class="kquote">‘${esc(STYLE[c].you)}’</p>` : ""}${k ? `<p class="kmuted">${esc(STYLE[k].perk)}</p>` : ""}`;
}
export const _g = { GO, HOW, habitMonth };
