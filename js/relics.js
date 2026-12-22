// ===================== L3 · WAT JE VAN HUIS MEENEEMT: vijf dingen, elk met iets wat niemand anders kan, en een nadeel =====================
// S.relic = [sleutel], S.relU = { sleutel: Akte waarin je het gebruikte } (één keer per Akte; het spoorwegbiljet één keer per leven).
// Knoppen staan op de personenkaart, onder *Off the record* (ui.js personView); het biljet zit in de koffer thuis (frei.js caseCard).
import { habit } from "./stijl.js";   // L4
import { S, P, addLog, clamp, esc, free, rand, save, svc, trLabel } from "./state.js";
import { TRAITS } from "./data.js";
import { applyE, chips } from "./rules.js";
import { TODS } from "./life.js";
import { closeModal, modal, refresh } from "./ui.js";
import { clockOn, spendHalf, today } from "./clock.js";
import { sfx } from "./audio.js";

export const RELICS = {
  party: { t: "Your grandfather's Party book", d: "Once in every Akte you can put it on the table, and get somebody out of Hohenschönhausen.", bad: "On the stairs people stop talking when they see you.", open: n => n >= 1, start: () => { S.rep.buurt = clamp(S.rep.buurt - 8); } },
  watch: { t: "Herr Pohl's stopwatch", d: "Once in every Akte you can time one person, and then you know their whole day.", bad: "He has bought a new one. He uses it on you.", open: (n, f) => n >= 2 || f.includes("keeper:pohl"), month: () => { S.dossier = clamp(S.dossier + 1); } },
  dymo: { t: "Kessler's Dymo gun", d: "Once in every Akte you can put somebody else's name on a file.", bad: "He has been looking for it since the spring.", open: (n, f) => n >= 2 || f.some(k => k.startsWith("box:")), start: () => { S.gunst = clamp(S.gunst - 4); S.dossier = clamp(S.dossier + 5); } },
  aunt: { t: "A telephone number at RIAS", d: "Once in every Akte you can have a name read out on Western radio. After that, nobody dares to arrest them.", bad: "The number is in your handwriting, and Kader knows your handwriting.", open: (n, f) => n >= 3 || f.includes("nineteen:aunt"), start: () => { S.dossier = clamp(S.dossier + 8); } },
  ticket: { t: "A railwayman's pass to Hamburg", d: "In Akte I and II there is always a way out, in the suitcase on top of the wardrobe. Once.", bad: "Somebody at home has seen it, and says nothing.", open: (n, f, e) => n >= 3 || e.some(k => ["overgelopen", "westen"].includes(k)), start: () => { S.gezin = clamp(S.gezin - 8); } },
};
const has = k => !!S && !S.civ && !S.over && (S.relic || []).includes(k), used = k => (S.relU || {})[k] === S.ch, use = k => { (S.relU = S.relU || {})[k] = S.ch; };
export function startRelics(l) { if (!l || !l.length) return; S.relic = l.filter(k => RELICS[k]).slice(0, 2); S.relU = {}; S.relic.forEach(k => RELICS[k].start && RELICS[k].start()); }
export function relicMonth() { if (!S || S.civ) return; (S.relic || []).forEach(k => RELICS[k] && RELICS[k].month && RELICS[k].month()); }
export function relicListHTML() { const l = (S.relic || []).filter(k => RELICS[k]); return l.length ? `<div class="kicker">From home</div><ul class="traits">${l.map(k => `<li><b>${esc(RELICS[k].t)}</b> <span class="muted small">· ${esc(RELICS[k].d)}${k !== "ticket" && used(k) ? " Used in this Akte." : (S.relU || {}).ticket && k === "ticket" ? " Used." : ""}</span></li>`).join("")}</ul>` : ""; }

const heavy = p => Object.keys(p.known || {}).filter(t => TRAITS[t] && ((TRAITS[t].sev || 0) > 0 || (TRAITS[t].dis || 0) >= 10)).sort((a, b) => (TRAITS[b].sev || 0) - (TRAITS[a].sev || 0));
const him = p => p.sex === "f" ? "her" : "him", he = p => p.sex === "f" ? "she" : "he", He = p => p.sex === "f" ? "She" : "He";
const plain = p => !p.family && !p.secretIM;
const others = p => S.people.filter(q => q !== p && plain(q) && q.status === "vrij" && /^p\d/.test(q.id) && !(q.known || {})[heavy(p)[0]]);
const DO = {
  party: { ok: p => p.status === "gevangen" && plain(p), t: "Your grandfather's Party book", d: p => `Put it on the table for ${him(p)}. The grandson of an old comrade gives his word.`,
    go: p => { p.status = "vrij"; p.fear = 40; p.dis = Math.max(0, (p.dis || 0) - 5); addLog(p, "Released on your word"); svc("start", `Vouched for ${p.name}.`);
      return [`The officer in Hohenschönhausen turns the book over and looks at the year: 1928. He is younger than the stamps in it. ‘For how many of them do you mean to do this, comrade?’ he asks. ‘For this one,’ you say.\n\n${p.name} is standing at the tram stop an hour later, with a paper bag, and doesn't know why.`, { g: -6, c: 5 }]; } },
  watch: { ok: p => free(p) && plain(p) && !!p.day, t: "Herr Pohl's stopwatch", d: p => `Follow ${him(p)} for one whole day, by the second. Half a part of the day.`,
    go: p => { const W = S.watch = S.watch || {}, d = clockOn() && today() ? today().d : `t${S.t}`; W[p.id] = {}; TODS.forEach(t => { W[p.id][t] = { to: p.day[t], days: [d], sure: true }; }); p.pages += 3; addLog(p, "Timed for a whole day"); spendHalf();
      return [`Front door, 6.52. Tram, 6.59. Bread, eleven minutes, because there is a queue. You write it all down in a school exercise book, and at the end of the day you know when ${p.fn} is where.\n\nYou also know that ${he(p)} stops on the bridge every evening for four minutes and looks at the trains. You don't know what to call that, so you write down the time.`, { xp: 4, c: -1 }]; } },
  dymo: { ok: p => p.status === "vrij" && plain(p) && heavy(p).length > 0 && others(p).length > 0, t: "Kessler's Dymo gun", d: p => `Move ‘${trLabel(heavy(p)[0])}’ to somebody else's file.`,
    go: p => { const t = heavy(p)[0], q = rand(others(p)), k = p.known[t]; delete p.known[t]; q.known[t] = { ...k, s: "zeker" }; p.pages = Math.max(0, p.pages - 3); q.pages += 3; addLog(p, "Reference number changed"); addLog(q, `Added from another file: ${trLabel(t)}`);
      return [`Eleven letters, white on black. You peel off one strip and press on another. It takes less than a minute.\n\nFrom now on it wasn't ${p.name}. It was ${q.name}, who lives round the corner and knows nothing about it. A file has to belong to somebody.`, { c: -5, d: 5 }]; } },
  aunt: { ok: p => free(p) && p.status === "vrij" && plain(p) && heavy(p).length > 0 && !p.safe, t: "The number at RIAS", d: p => `Have ${his(p)} name read out. Nobody will dare to arrest ${him(p)} after that, and neither will you.`,
    go: p => { p.safe = S.t; addLog(p, "Named on Western radio"); return [`You ring from a box in Pankow and say one name and one street. On Thursday evening, between the weather and the dance music, somebody in the other Berlin reads it out and mispronounces it.\n\nThe next morning Normannenstraße sends a telex: no measures against ${p.name} until further notice. ${He(p)} is famous now. It frightens ${him(p)} to death.`, { c: 4, d: 8, g: -2 }]; } },
};
function his(p) { return p.sex === "f" ? "her" : "his"; }
export function relicHTML(p) {
  const l = Object.keys(DO).filter(k => has(k) && !used(k) && DO[k].ok(p)); if (!l.length) return "";
  return `<details class="ibt fold" open><summary><span>From home</span></summary><p class="muted small">Once in this Akte.</p><div class="acts">${l.map(k => `<button class="act" data-rel="${k}"><b>${esc(DO[k].t)}</b><span>${esc(DO[k].d(p))}</span></button>`).join("")}</div></details>`;
}
export function bindRelic(el, p, redraw) {
  el.querySelectorAll("[data-rel]").forEach(b => b.onclick = () => { const k = b.dataset.rel; if (!has(k) || used(k) || !DO[k].ok(p)) return; use(k); if (k !== "watch") habit("vouch", p); sfx.paper(); const [txt, e] = DO[k].go(p); applyE(e); save(); refresh();
    modal(`<h1>${esc(RELICS[k].t)}</h1><div class="result">${esc(txt)}</div>${chips(e)}<button class="next" id="nx">OK</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); redraw && redraw(); }); });
}
// de koffer (frei.js): een weg naar buiten in maanden waarin er geen is
export const ticketRoute = () => has("ticket") && S.ch <= 2 && !(S.relU || {}).ticket ? { p: 35, relic: 1, h: "The night train to Hamburg", t: S.ch === 1
  ? "In the lid of the suitcase is the pass of a railwayman, Friedrichstraße to Hamburg-Altona, with a photograph that could be you if nobody looks for long. The staff of the night train go through a side door. Your colleagues stand at that door, and you know their shifts."
  : "In the lid of the suitcase is the pass of a railwayman, Friedrichstraße to Hamburg-Altona, valid until 1979. You have grown into the photograph. The staff of the night train go through a side door. Your colleagues stand at that door, and you know their shifts." } : null;
export const _do = DO;
