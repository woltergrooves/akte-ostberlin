// ===================== Spoor A · fase Onderzoek (19 dec) =====================
// Uit claude/akte-ontwerpronde.md: A2 schaduwen met een doel, A3 bronsoorten + tegenstrijdig, B1 de map samenstellen
// (Eröffnungsbericht) + gevolgketen, B3 geurmonsters, B4 de vergelijkingstafel, B8 formulieren die terugkomen.
// *Zwei Wahrheiten* (zijmissie Akte II) staat in quest.js + talksO.js en gebruikt alles hierboven.
// Geen saveversie nodig: alle velden zijn lui (S.chain, S.jars, S.formBack, c.cmp, c.conf, p.known[t].src).
import { TRAITS, TYPEWRITERS, WORKPLACES, INCIDENTS, plusT } from "./data.js";
import { S, P, Bd, R, rand, esc, turn, addLog, inbox, trLabel, twOf, conf, rep, pron, obj, A } from "./state.js";
import { modal, closeModal, toast } from "./ui.js";
import { sfx } from "./audio.js";

// ---------- A3 · bronsoorten ----------
// known[t] = { s: zeker | vermoed | IM | talk | tegen, src?, im?, by?, a?, b? }
export const SRC = { own: "own observation", doc: "document", im: "IM report", talk: "gossip", sus: "suspicion", dog: "dog", conf: "confession", den: "a neighbour's letter" };
export function srcKind(k) {
  if (!k) return "sus";
  if (k.src) return k.src;
  return k.s === "IM" ? "im" : k.s === "talk" ? "talk" : k.s === "vermoed" ? "sus" : "own";
}
const who = id => { const p = P(id); return p ? (p.code ? `IM „${p.code}“` : p.name) : "?"; };
const srcWho = x => !x ? "?" : x.w ? x.w : x.k === "im" ? who(x.id) : x.k === "talk" ? "gossip" : x.k === "doc" ? (x.w || "a document") : (SRC[x.k] || x.k);
export function srcTag(k) {
  if (k.s === "tegen") return `<span class="tag red">contradicted: ${esc(srcWho(k.a))} says yes, ${esc(srcWho(k.b))} says no</span>`;
  if (k.s === "zeker") return `<span class="tag green">confirmed${k.src ? " · " + esc(k.w || SRC[k.src] || k.src) : ""}</span>`;
  if (k.s === "IM") return `<span class="tag amber">IM „${esc((P(k.im) || {}).code || "?")}“, unconfirmed${k.same ? " · same source as the gossip" : ""}</span>`;
  if (k.s === "talk") return `<span class="tag amber">${k.src === "den" ? esc(k.w || "a neighbour's letter") : "gossip"}, unconfirmed</span>`;
  if (k.s === "vermoed") return `<span class="tag amber">suspected · ${esc(SRC[srcKind(k)])}</span>`;
  return `<span class="tag amber">unconfirmed</span>`;
}
// twee bronnen botsen: het staat er nog, maar niet als vast
export function contra(p, t, a, b) { if (!p || conf(p, t)) return false; p.known[t] = { s: "tegen", a, b }; addLog(p, `Two sources disagree: ${trLabel(t)}`); return true; }
// waarneming lost tegenspraak op (rules.js observe)
export function resolveContra(p, lines) {
  Object.keys(p.known).forEach(t => { const k = p.known[t]; if (k.s !== "tegen") return;
    if (p.traits.includes(t)) { p.known[t] = { s: "zeker", src: "own" }; lines.push(`✓ ${trLabel(t)}. ${srcWho(k.a)} was right.`); const im = k.b && k.b.k === "im" && P(k.b.id); if (im) im.lies = (im.lies || 0) + 1; }
    else { delete p.known[t]; lines.push(`✗ Not true: „${trLabel(t)}“. ${srcWho(k.b)} was right.`); const im = k.a && k.a.k === "im" && P(k.a.id); if (im) im.lies = (im.lies || 0) + 1; } });
}
// turn.js imReportOne: soms spreekt een tweede IM een eerder IM-bericht tegen (alleen als het niet klopt, of als dit IM liegt)
export function imContra(im, target) {
  if (R() > 0.3) return null;
  const t = Object.keys(target.known).find(x => { const k = target.known[x]; return k.s === "IM" && k.im !== im.id && P(k.im) && TRAITS[x] && !TRAITS[x].tw; });
  if (!t) return null;
  const real = target.traits.includes(t), liar = R() * 100 > (im.honesty || 50);
  if (real && !liar) return null;
  contra(target, t, { k: "im", id: target.known[t].im }, { k: "im", id: im.id });
  return { t, line: `‘${target.fn}? ${trLabel(t)}? Who told you that? Not in my hearing, and I hear most things.’` };
}

// ---------- A2 · schaduwen met een doel ----------
// Na afloop één vraag over wat je zag. Fout = je schrijft het verkeerde op (vals spoor).
export const SHADOW_ASK = {
  postman: { q: "Where did the postman go in?", opts: [["The HO shop", 1], ["The Konsum", 0], ["The post office", 0]] },
  kid: { q: "Whose door did {N} knock at first?", opts: [["Herta Schulz's, the old caretaker", 1], ["Herr Pohl's", 0], ["The Volkspolizei on Knaackstraße", 0]] },
  fuchs: { q: "What did Fuchs buy at the kiosk?", opts: [["A Wochenpost", 1], ["Neues Deutschland", 0], ["Cigarettes", 0]] },
  vols: { q: "What were they looking at on platform B?", opts: [["Bananas", 1], ["The departures board", 0], ["A West German newspaper", 0]] },
};
export function shadowAsk(def, ctx, done) {
  const T = s => s.replace("{N}", (ctx && ctx.N) || "the child");
  const opts = [...def.opts].sort(() => R() - 0.5);
  modal(`<div class="kicker">Observation report</div><h1>${esc(T(def.q))}</h1><div class="result">You write the report standing at a counter, from memory. Nobody else was there to check it.</div>
    <div class="choices">${opts.map(([t], i) => `<button class="ch" data-i="${i}"><b>${esc(t)}</b></button>`).join("")}</div>`,
    m => m.querySelectorAll("[data-i]").forEach(b => b.onclick = () => { const o = opts[+b.dataset.i]; sfx.paper && sfx.paper(); closeModal(); done(!!o[1], o[0]); }), { lock: true });
}
// te voet volgen (residents.js): waar ging de ander naar binnen?
export function whereAsk(p, real, decoys, done) {
  const opts = [[real, 1], ...decoys.filter(d => d && d !== real).slice(0, 2).map(d => [d, 0])];
  shadowAsk({ q: `Where did ${p.fn} go in?`, opts }, null, done);
}

// ---------- B4 · de vergelijkingstafel ----------
// Elke machine heeft één vaste fout (de soort) en een eigen tweede kenmerk (het lint, de hoofdletters).
const FEAT = [
  { k: "tw1", l: "‘e’ sits a hair above the line" },
  { k: "tw2", l: "‘t’ punches through the paper" },
  { k: "tw3", l: "‘o’ is filled in, clogged" },
  { k: "tw4", l: "‘a’ jumps up and down" },
  { k: "rib", l: "Ribbon worn pale in the middle" },
  { k: "cap", l: "Capitals struck twice" },
  { k: "gap", l: "Too much space after a comma" },
];
const hsh = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const extra = id => ["rib", "cap", "gap"][hsh(id + (S.seed || 0)) % 3];
function featsOf(tw, id) { return [tw, extra(id)].filter(Boolean); }
const SAMPLE = "Citizens of the district, read this before they take it away.";
function typed(fs, txt) {
  return esc(txt).replace(/e/g, fs.includes("tw1") ? '<i class="up">e</i>' : "e").replace(/t/g, fs.includes("tw2") ? '<i class="pt">t</i>' : "t")
    .replace(/o/g, fs.includes("tw3") ? '<i class="cl">o</i>' : "o").replace(/a/g, fs.includes("tw4") ? '<i class="jp">a</i>' : "a")
    .replace(/([A-Z])/g, fs.includes("cap") ? '<i class="ds">$1</i>' : "$1").replace(/,/g, fs.includes("gap") ? ",&nbsp;&nbsp;" : ",");
}
export function canCompare(p) { const c = S.case; const tw = twOf(p); return !!(c && c.shown.includes("tw") && tw && p.known[tw] && p.known[tw].s === "zeker"); }
export function compareTable(p, done) {
  const c = S.case; if (!c) return;
  c.cmp = c.cmp || {};
  const leaf = featsOf(c.tw, "leaf" + c.n), samp = featsOf(twOf(p), p.id), pick = new Set();
  const html = () => `<div class="kicker">Typeface section · comparison table</div><h1>${esc(p.name)}</h1>
    <div class="cmpt"><div><small>The leaflet</small><p class="tws${leaf.includes("rib") ? " pale" : ""}">${typed(leaf, SAMPLE)}</p></div>
    <div><small>Sample, ${esc(p.fn)}'s machine</small><p class="tws${samp.includes("rib") ? " pale" : ""}">${typed(samp, "The undersigned confirms the meter reading of the gas.")}</p></div></div>
    <p class="note">Tap what you see in <b>both</b>. Then decide.</p>
    <div class="fopts">${FEAT.map(f => `<button class="fchip${pick.has(f.k) ? " on" : ""}" data-f="${f.k}">${esc(f.l)}</button>`).join("")}</div>
    <div class="choices"><button class="ch" data-v="same"><b>Same machine</b><span>It goes in the file as a match.</span></button><button class="ch" data-v="diff"><b>Different machine</b><span>Cross ${esc(p.fn)} off.</span></button></div>`;
  const mount = m => {
    m.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { sfx.click(); const k = b.dataset.f; pick.has(k) ? pick.delete(k) : pick.add(k); b.classList.toggle("on", pick.has(k)); });
    m.querySelectorAll("[data-v]").forEach(b => b.onclick = () => {
      if (b.dataset.v === "same" && !pick.size) return toast("Mark at least one feature. Kessler will ask which one.");
      const shared = leaf.filter(x => samp.includes(x)), bad = [...pick].filter(x => !shared.includes(x)), good = [...pick].filter(x => shared.includes(x) && /^tw/.test(x));
      const v = b.dataset.v, right = (v === "same") === (c.tw === twOf(p));
      c.cmp[p.id] = { v, right, why: [...pick], bad, good: good.length };
      addLog(p, `Typeface compared at the table: ${v === "same" ? "match" : "no match"}`); sfx.stamp && sfx.stamp();
      closeModal(); done && done(c.cmp[p.id]);
    });
  };
  modal(html(), mount, { lock: true });
}
export function cmpLabel(c, p) {
  const x = c.cmp && c.cmp[p.id]; if (!x) return null;
  return x.v === "same" ? ["ok", `✓ you: same machine${x.bad.length ? " (marked a ribbon)" : ""}`] : ["no", "✗ you: different machine"];
}

// ---------- B3 · geurmonsters ----------
// Een doek van de stoel na een gesprek op de dienststelle, in een glazen pot, in de kelder (S.jars). De hond vergelijkt.
// Geruchskonserven: bij het MfS vanaf 1979 (historicus; de Volkspolizei eerder), dus vanaf Akte III. Geen bewijs voor de rechter.
export const scentOK = () => (turn() || {}).ch >= 3;
export function hasJar(p) { return !!(S.jars && S.jars[p.id]); }
export function takeJar(p, how) { S.jars = S.jars || {}; if (!S.jars[p.id]) { S.jars[p.id] = { t: S.t, how }; addLog(p, "Scent sample kept (jar, cellar)"); return true; } return false; }
export function dogTest(p) {
  const c = S.case; if (!c) return null;
  const guilty = p.id === c.culprit, err = 0.22 + (S.t - ((S.jars[p.id] || {}).t || S.t)) * 0.02;
  const react = R() < err ? !guilty : guilty;
  c.geur[p.id] = react; addLog(p, react ? "Scent comparison: the dog reacted" : "Scent comparison: no reaction");
  return react;
}

// ---------- B1 · de map samenstellen (Eröffnungsbericht) ----------
// Stukken met een gewicht; Kessler kijkt naar het eerste stuk (waar het op rust) en het totaal. Een vals stuk telt tegen.
function pieces(p, c) {
  const L = [];
  if (c.shown.includes("place") && p.home === c.home) L.push({ k: "place", t: `Registered at ${Bd(p.home).name}`, s: "doc", w: 1, ok: true });
  if (c.shown.includes("paper") && p.work === c.work) L.push({ k: "paper", t: `Works where the paper comes from: ${(WORKPLACES[p.work] || {}).name || "?"}`, s: "doc", w: 1, ok: true });
  const tw = twOf(p);
  if (c.shown.includes("tw") && tw && conf(p, tw)) L.push({ k: "tw", t: `Typeface sample: ${TRAITS[tw].l}`, s: "own", w: tw === c.tw ? 2 : -2, ok: tw === c.tw });
  const x = c.cmp && c.cmp[p.id];
  if (x) L.push({ k: "cmp", t: `Your comparison at the table: ${x.v === "same" ? "same machine" : "different machine"}${x.why.length ? ", marked: " + x.why.map(k => (FEAT.find(f => f.k === k) || {}).l).join("; ") : ""}`, s: "own", w: x.v === "same" ? (x.right ? (x.bad.length ? 2 : 3) : -2) : -1, ok: x.v === "same" && x.right, bad: x.bad.length });
  if (c.geur[p.id] !== undefined) L.push({ k: "dog", t: c.geur[p.id] ? "Scent comparison: the dog reacted" : "Scent comparison: no reaction", s: "dog", w: c.geur[p.id] ? 1 : -1, ok: c.geur[p.id] === (p.id === c.culprit) });
  if (c.conf && c.conf[p.id]) L.push({ k: "conf", t: "Statement at the interview: the leaflets", s: "conf", w: 3, ok: true });
  const ims = Object.keys(p.known).filter(t => p.known[t].s === "IM" && TRAITS[t] && (TRAITS[t].sev || 0) > 0);
  if (ims.length) L.push({ k: "im", t: `IM report: ${trLabel(ims[0]).toLowerCase()}`, s: "im", w: 1, ok: p.traits.includes(ims[0]) });
  const tk = Object.keys(p.known).filter(t => p.known[t].s === "talk");
  if (tk.length) L.push({ k: "talk", t: `Talk in the district: ${trLabel(tk[0]).toLowerCase()}`, s: "talk", w: 0, ok: p.traits.includes(tk[0]) });
  return L;
}
const WORD = [
  { k: "proven", t: "‘The suspect has been identified.’", d: "Kessler likes certainty. He also checks it." },
  { k: "probable", t: "‘The evidence points to the suspect.’", d: "Safer. A thinner file is allowed to say less." },
];
export function assembleFile(p, accuse) {
  const c = S.case; if (!c) return;
  const L = pieces(p, c), sel = [];
  let word = null;
  const draw = () => modal(`<div class="stampS">ERÖFFNUNGSBERICHT</div><div class="kicker">Case no. ${c.n} · the file on ${esc(p.name)}</div><h1>Assemble the file</h1>
    <div class="result">Kessler reads the first sheet properly and the rest by weight. Put what it rests on at the top. Three sheets at most.</div>
    <div class="dpile">${L.map((x, i) => { const n = sel.indexOf(i); return `<button class="dpc${n >= 0 ? " on" : ""}" data-i="${i}"><span class="dn">${n >= 0 ? n + 1 : ""}</span><span>${esc(x.t)}<small>${esc(SRC[x.s] || x.s)}</small></span></button>`; }).join("") || "<p class='muted'>There is nothing on your desk about this person yet.</p>"}</div>
    <div class="kicker">The first sentence</div><div class="fopts">${WORD.map(w => `<button class="fchip${word === w.k ? " on" : ""}" data-w="${w.k}">${esc(w.t)}</button>`).join("")}</div>
    <div class="choices"><button class="ch" id="sub" ${sel.length && word ? "" : "disabled"}><b>Put it on Kessler's desk</b><span>He decides today.</span></button><button class="ch" id="no"><b>Not yet</b><span>Keep working on it.</span></button></div>`,
    m => {
      m.querySelectorAll("[data-i]").forEach(b => b.onclick = () => { const i = +b.dataset.i, n = sel.indexOf(i); if (n >= 0) sel.splice(n, 1); else if (sel.length < 3) sel.push(i); sfx.paper && sfx.paper(); draw(); });
      m.querySelectorAll("[data-w]").forEach(b => b.onclick = () => { word = b.dataset.w; sfx.click(); draw(); });
      m.querySelector("#no").onclick = closeModal;
      m.querySelector("#sub").onclick = () => verdict(p, c, sel.map(i => L[i]), word, accuse);
    }, { lock: true });
  draw();
}
function verdict(p, c, sel, word, accuse) {
  const lead = sel[0], sum = sel.reduce((a, x) => a + x.w, 0), falseP = sel.filter(x => x.w < 0), need = word === "proven" ? 4 : 3;
  const kinds = new Set(sel.map(x => x.s));
  let why = "";
  if (falseP.length) why = `He holds up the sheet that says ‘${falseP[0].t.split(":")[0].toLowerCase()}’. ‘This sheet speaks for ${obj(p)}, comrade, not against. Why is it in the file?’`;
  else if (lead.w < 2) why = lead.s === "dog" ? "‘A dog. You open the file with a dog. Put the dog at the back, where dogs go.’" : lead.s === "talk" ? "‘Talk in the queue is not a first sheet. It is not even a last sheet.’" : "‘You start with an address. Half the district has an address.’";
  else if (sum < need) why = word === "proven" ? "‘Identified, you write. Then where is the rest of it? Write what you have, not what you want.’" : "‘Thin. Come back when it is heavier.’";
  else if (sel.some(x => x.bad)) why = "‘You marked the ribbon. Ribbons are changed every month. Initialled anyway, because the rest holds.’";
  const ok = !why || why.startsWith("‘You marked");
  c.ret = (c.ret || 0) + (ok ? 0 : 1);
  const extra = kinds.size === 1 && sel.length > 1 ? "\n\nHe taps the pile. ‘All of this from one kind of source. One source, three sheets.’" : "";
  modal(`<div class="kicker">Major Kessler · ${ok ? "approved" : "returned"}</div><h1>${ok ? "Initialled" : "Back on your desk"}</h1><div class="result">${esc(why || "He reads the first sheet twice and the others once. Then he initials the corner. ‘Close it.’")}${esc(extra)}</div>
    <button class="next" id="nx">${ok ? "Close the case" : "Back to work"}</button>`,
    m => m.querySelector("#nx").onclick = () => { closeModal(); if (ok) { c.file = { word, kinds: [...kinds], ok: sel.every(x => x.ok) }; accuse(p); } }, { lock: true });
}

// ---------- B1 · gevolgketen: wat er na een rapport gebeurt, ook als je het goed bedoelde ----------
// rules.js accuse → chainStart(p, right, k). Elke maand één stap, in de post onder ‘District’.
export function chainStart(p, right, k) { (S.chain = S.chain || []).push({ pid: p.id, right, k, t: S.t, n: 0 }); }
const CH_TXT = {
  arrest: [
    p => p.work && `${WORKPLACES[p.work] ? WORKPLACES[p.work].name : "The works"} has been informed. ${p.fn}'s locker was emptied on Tuesday, and the union rep signed for the contents.`,
    p => `Somebody from ${Bd(p.home).name} asks at the Rat des Stadtbezirks where ${p.fn} is. They are told to wait for a letter.`,
    p => `On the stairs of ${Bd(p.home).name}, two people stop talking when you come up. They start again when you have passed.`,
  ],
  im: [
    p => `${p.fn} has started greeting you in the street. Too warmly. People notice the warmth.`,
    p => `In ${Bd(p.home).name} they have worked out that ${p.fn} came back too quickly. Nobody asks ${obj(p)} round any more.`,
  ],
  free: [
    p => p.work && `${WORKPLACES[p.work] ? WORKPLACES[p.work].name : "The works"} has moved ${p.fn} to the night shift. Nobody says why, and nobody needs to.`,
    p => `${p.fn} has asked for a transfer to another district. The application is with the housing office, which has asked you for your view, as usual.`,
  ],
};
export function chainMonth() {
  if (!S.chain || !S.chain.length) return;
  S.chain = S.chain.filter(x => {
    if (x.t >= S.t) return true;
    const p = P(x.pid); if (!p) return false;
    const L = CH_TXT[x.k] || CH_TXT.free; let line = null;
    while (x.n < L.length && !(line = L[x.n](p))) x.n++;
    if (!line) { if (!x.right && !x.said) { x.said = true; inbox("life", "Case closed, case open", `The leaflets have started again, on the same paper. ${p.name} was named for the last ones. ${p.name} cannot have written these.`, p.id); } return false; }
    x.n++; inbox("life", `What came of it · ${p.name}`, line, p.id); addLog(p, "After your report: " + line.split(".")[0]);
    if (x.n === L.length) rep("buurt", -2);
    return true;
  });
}

// ---------- B8 · formulieren die terugkomen ----------
// qengine.questForm: elk fout veld met `back` komt twee maanden later terug als brief van Abteilung XII.
export function formBack(F, wrong, id) {
  const back = F.fields.filter(f => f.back && wrong.includes(f.label));
  if (!back.length) return;
  (S.formBack = S.formBack || []).push({ t: plusT(S.t, 2), id, f: back.map(f => f.back), title: F.title });
}
export function formMonth() {
  if (!S.formBack || !S.formBack.length) return;
  S.formBack = S.formBack.filter(x => {
    if (x.t > S.t) return true;
    x.f.forEach(b => { inbox("info", b.h || "Abteilung XII · query", b.t); if (b.fx) b.fx(S); });
    return false;
  });
}
export function researchMonth() { chainMonth(); formMonth(); }

// ---------- Zwei Wahrheiten (zijmissie Akte II, talksO.js) ----------
// Bernd Ahlers, leraar aan de EOS, onderhuurder bij Frau Gans in de Lychener Straße 40. Komt in de kartotheek bij de start.
export function ahlers(S) {
  let p = S.people.find(q => q.id === "ahlers");
  if (!p) { p = { id: "ahlers", fn: "Bernd", ln: "Ahlers", name: "Bernd Ahlers", sex: "m", by: 1947, age: 29, job: "teacher of German and history", work: "school", home: "lychener",
    traits: ["biermann"], known: {}, status: "vrij", pages: 4, log: [], fear: 10, honesty: 60, loyal: 20, dis: 35, doubleAgent: false, cast: true };
    S.people.push(p); addLog(p, "Two reports from Hauptmann Wenzel's informers"); }
  if (!p.known.biermann) p.known.biermann = { s: "tegen", a: { k: "im", w: "IMS „Tresen“" }, b: { k: "im", w: "IM „Buche“" } };
  return p;
}
export function zweiEnd(S, k, short) {
  const p = ahlers(S); S.tunnel.zwei = { k, one: !!S.flags.zwOne, short: !!short };
  if (k === "bu") { delete p.known.biermann; addLog(p, "Sachstandsbericht: at home all evening"); return; }
  p.known.biermann = { s: "zeker", src: "doc", w: k === "both" ? "your Sachstandsbericht: two times, five carbons" : "your Sachstandsbericht: read aloud, signatures" };
  p.pages += k === "both" ? 6 : 8; addLog(p, k === "both" ? "Sachstandsbericht: listened at the Mosaik, typed copies at home" : "Sachstandsbericht: read the letter aloud, collected signatures");
  chainStart(p, k === "both", k === "tre" ? "zwtre" : "zwboth");
  if (short) A.qEnd("zwei");
}
CH_TXT.zwtre = [
  p => `The EOS has given ${p.name} ‘leave for health reasons’ until the end of term. His pupils have been told he has the flu, like Hauptmann Wenzel.`,
  p => `Abteilung XX has opened a file on ${p.name}. Nobody has asked to see the sheet of names. It was never found, because it may have been the bill.`,
  p => `${p.name} works in a brickworks in Zehdenick now. His landlady, Frau Gans, has stopped writing reports. Wenzel cannot think why.`,
];
CH_TXT.zwboth = [
  p => `The EOS has moved ${p.name} from history to sport. The headmaster called it a favour. In 1976, it was one.`,
  p => `Five copies of the letter were found in five letterboxes in the Lychener Straße. All five went to Abteilung XX. ${p.fn} was not arrested.`,
];
