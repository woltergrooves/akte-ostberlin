// 6c · mysterietest: wie schrijft jouw dossier (Katrin, Kessler, Pohl, Gerd)?
// Leest alle gesprekken (TALKS*) en de zoek-/bandspellen uit quest.js en zoekt per mogelijke schrijver
// welke aanwijzingen er voor hem/haar komen, en of je ze altijd krijgt of kunt missen.
// Gebruik: node tools/mystery.mjs [--all]   (--all toont ook de gewone, niet-schrijver-afhankelijke regels niet; alleen extra details)
// Uitvoer: per schrijver een lijst + een oordeel. Exitcode 1 als een schrijver niet te raden is.
import { pathToFileURL } from "node:url";
const ROOT = new URL("../js/", import.meta.url);
const imp = m => import(new URL(m + ".js", ROOT));
const K = ["katrin", "kessler", "pohl", "gerd"];
const MAIN = ["talks", "talks1", "talks2", "talks3", "talks92"];          // hoofdlijn (vaste momenten)
const SIDE = ["talksS1", "talksS2", "talksS3", "talksL", "talksX2"];      // zijmissies, losse eindjes, vaste IM's
const q = await imp("quest");
const all = {};
for (const f of [...MAIN, ...SIDE]) { const m = await imp(f); const o = Object.values(m).find(v => v && typeof v === "object"); for (const id in o) all[id] = { s: o[id], f }; }

// nep-S: alleen wat de voorwaarden lezen. Vlaggen leeg = de „gewone“ speler.
const mkS = k => ({ own: { keeper: k, clues: [], guess: null }, flags: {}, tunnel: {}, bond: {}, notes: {}, nr9: {}, people: [], ch: 3, t: 0, seed: 0, rank: 1, gezin: 50, gunst: 50, rep: {}, quests: {} });
const ev = (f, S) => { if (typeof f !== "function") return f; try { return f(S); } catch (e) { return undefined; } };
const txt = (x, S) => { const v = ev(x, S); return v == null ? "" : typeof v === "object" ? (v.txt || v.t || JSON.stringify(v)) : String(v); };

// kan het gesprek eindigen zonder knoop n te passeren? Zo nee: n is verplicht (voor deze schrijver)
function graph(sc, S) {
  const N = sc.nodes || {}, E = {};
  for (const id in N) {
    const n = N[id], out = new Set(); let term = !!n.end;
    (n.opts || []).forEach(o => { if (o.if && !ev(o.if, S)) return; if (o.go) out.add(o.go); if (o.end || (!o.go)) term = true; });
    if (n.go) out.add(n.go); if (n.silent) out.add(n.silent);
    if (!out.size && !(n.opts || []).length) term = true;
    E[id] = { out: [...out].filter(x => N[x]), term };
  }
  const reach = (skip) => { const seen = new Set(), st = [sc.start]; if (sc.start === skip) return false; while (st.length) { const a = st.pop(); if (seen.has(a) || a === skip || !E[a]) continue; seen.add(a); if (E[a].term) return true; E[a].out.forEach(b => st.push(b)); } return false; };
  const live = new Set(); { const st = [sc.start]; while (st.length) { const a = st.pop(); if (live.has(a) || !E[a]) continue; live.add(a); E[a].out.forEach(b => st.push(b)); } }
  return { must: id => live.has(id) && !reach(id), live };
}

const R = Object.fromEntries(K.map(k => [k, []]));
for (const id in all) {
  const { s: sc, f } = all[id]; if (!sc.nodes) continue;
  const G = Object.fromEntries(K.map(k => [k, graph(sc, mkS(k))]));
  for (const nid in sc.nodes) (sc.nodes[nid].lines || []).forEach((ln, i) => {
    const vis = Object.fromEntries(K.map(k => [k, ln.if ? !!ev(ln.if, mkS(k)) : true]));
    const tx = Object.fromEntries(K.map(k => [k, txt(ln.t, mkS(k)) + " ‖ " + txt(ln.note && ln.note.txt, mkS(k))]));
    const varies = K.some(a => K.some(b => vis[a] !== vis[b] || (vis[a] && vis[b] && tx[a] !== tx[b])));
    if (!varies) return;
    K.forEach(k => { if (!vis[k] || !G[k].live.has(nid)) return;
      R[k].push({ src: `${f}:${id}.${nid}`, main: MAIN.includes(f), must: G[k].must(nid), tap: !!ln.note, note: ln.note && ln.note.k, t: txt(ln.note ? ln.note.txt : ln.t, mkS(k)).slice(0, 110) }); });
  });
}
// zoeken en banden: plekken/items waarvan de tekst per schrijver anders is
const steps = {}; q.QUESTS.forEach(d => (d.steps || []).forEach(st => { if (st.k === "search" || st.k === "tapes") steps[st.k + ":" + st.find] = { main: d.kind === "main", opt: !!st.opt, cond: !!st.if, q: d.id }; }));
const scan = (kind, defs, list, get) => { for (const id in defs) { const d = defs[id], L = list(d) || [], st = steps[kind + ":" + id]; if (!st) continue;
  L.forEach(it => { const tx = Object.fromEntries(K.map(k => [k, txt(get(it), mkS(k))])); if (!K.some(a => tx[a] !== tx[K[0]])) return;
    K.forEach(k => R[k].push({ src: `${kind}:${id}.${it.k || it.id}`, main: st.main && !st.opt, must: L.length <= (d.need || L.length), tap: false, pick: `${d.need} of ${L.length}`, own: it.clue && it.clue[1] === k, t: tx[k].slice(0, 110) })); }); } };
scan("search", q.SEARCH, d => d.spots, it => it.find);
scan("tapes", q.TAPES, d => d.items, it => it.txt);

// oordeel: de typemachineproeven beslissen (Katrin Erika 1983, Kessler Optima 1987, Pohl Olympia 1988; alle drie schoon = Gerd)
const SAMPLE = { katrin: "s83erika", kessler: "s87optima", pohl: "s88olympia" };
let bad = 0;
for (const k of K) {
  const L = R[k], sure = L.filter(x => x.main && x.must), miss = L.filter(x => !(x.main && x.must));
  const smp = Object.values(SAMPLE).map(n => L.find(x => x.note === n));
  const sOK = smp.every(x => x && x.main && x.must);
  const own = L.filter(x => x.own || (SAMPLE[k] && x.note === SAMPLE[k] && /a hair above/.test(x.t)) || (k === "gerd" && /^s\d/.test(x.note || "") && /on the line/.test(x.t)));
  console.log(`\n=== ${q.KEEPERS[k]} ===`);
  console.log(`  altijd (hoofdlijn, verplichte knoop): ${sure.length}   te missen: ${miss.length}`);
  sure.forEach(x => console.log(`   + ${x.src}${x.tap ? " [Notieren]" : ""}  ${x.t}`));
  if (process.argv.includes("--all")) miss.forEach(x => console.log(`   ? ${x.src}${x.pick ? " [" + x.pick + "]" : ""}${x.main ? "" : " [zij]"}${x.tap ? " [Notieren]" : ""}  ${x.t}`));
  console.log(`  proeven op een verplichte knoop: ${sOK ? "ja (alle drie)" : "NEE: " + Object.values(SAMPLE).filter((n, i) => !(smp[i] && smp[i].must)).join(", ")}`);
  console.log(`  wijst naar ${q.KEEPERS[k]}: ${own.length} regels (${own.filter(x => x.main && x.must).length} zeker)`);
  const ok = sOK && (k === "gerd" ? true : own.some(x => x.main && x.must));
  console.log(`  oordeel: ${ok ? "TE RADEN" : "NIET ZEKER TE RADEN"}${sOK ? " (proeven s… worden sinds 6c altijd bewaard; tab Nr. 9 › Side by side)" : ""}`);
  if (!ok) bad++;
}
console.log(bad ? `\nMYSTERY: ${bad} schrijver(s) niet zeker te raden` : "\nMYSTERY OK");
process.exit(bad ? 1 : 0);
