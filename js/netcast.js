// ===================== X2d · het netwerk over de Aktes heen (opzet in X2-OPZET.md → Opzet X2d) =====================
// 1. Drie vaste IM's met een eigen boog: Kessler draagt er één over in de eerste maand van elke Akte (`castMonth`).
//    Drie Treffs per Akte zijn een eigen gesprek (`arcBeat` → talksX2.js); de rest is een gewone Treff.
// 2. Doorlopen bij een sprong: de geschiedenis van het IM beslist, niet het toeval (`imCarry`, vanuit turn.js enterChapter).
// 3. Categorie per tijdvak (`catFor`): GI · IMS/IMV (Richtlinie 1/68) · IMS/IMB (1/79).
// 4. 1992: wat je IM's achterlieten (`files92`, tab Network in de epiloog).
// Per IM nieuw: arc { ch, b } (volgende beat), handed (overgedragen), cast (id in CAST). S.net.ever = iedereen die ooit IM was.
import { popup } from "./popup.js";
import { TURNS } from "./data.js";
import { S, addLog, clamp, esc, inbox, svc, turn } from "./state.js";
import { TALKSX2 } from "./talksX2.js";

// ---------- categorie per tijdvak ----------
// Akte I: GI (Richtlinie 1/58). Akte II: Richtlinie 1/68, IMS; IMV wie op vijandige personen werkt. Akte III: 1/79, IMS; IMB.
const catFor = t => { const T = TURNS[t]; return !T || T.ch === 1 ? "GI" : "IMS"; };
const hostCat = ch => ch === 2 ? "IMV" : ch === 3 ? "IMB" : null;

// ---------- de vaste cast ----------
const CAST = {
  wendland: {
    ch: 1, code: "Schere", cat: "GI", since: 1957, fn: "Gertrud", ln: "Wendland", sex: "f", by: 1917, home: "lychener", work: "konsum",
    jobs: { 1: "hairdresser, her own salon", 2: "hairdresser, her own salon", 3: "retired hairdresser" }, traits: ["westfam"],
    need: "salon", needT: "her salon kept out of the PGH", place: "linde", every: 14, loyal: 45, honesty: 72,
    beats: [["1961-aug", "schere0"], ["1962-aug", "schere1"], ["1962-sep", "schere2"]],
    hand: "Leutnant Grabe has gone to the Verwaltung. His GI „Schere“ is yours now: Gertrud Wendland, hairdresser, Lychener Straße. Since 1957. ‘She reports on Tuesdays,’ says Kessler. ‘Find out why.’",
    greet: ["Three perms and a wash this week. One of the perms talked.", "The PGH man came for a trim. He measured the chairs with his eyes."],
  },
  hanke: {
    ch: 2, code: "Korken", cat: "IMS", since: 1974, fn: "Uwe", ln: "Hanke", sex: "m", by: 1946, home: "dimi", work: "cafe",
    jobs: { 2: "barman, Café Mosaik", 3: "barman, Café Mosaik" }, traits: ["zwart"],
    need: "kaffee", place: "linde", every: 21, loyal: 40, honesty: 55,
    beats: [["1976-apr", "korken0"], ["1976-nov", "korken1"], ["1977-okt", "korken2"]],
    hand: "Kessler hands you a thin file: IMS „Korken“, Uwe Hanke, barman at Café Mosaik. Since 1974. ‘I recruited him myself. I never had time for artists.’",
    greet: null,
  },
  heider: {
    ch: 3, code: "Lenz", cat: "IMB", since: 1982, fn: "Ralf", ln: "Heider", sex: "m", by: 1957, home: "greif", work: "cafe",
    jobs: { 3: "poet; stoker by day" }, traits: ["samizdat"],
    need: "print", needT: "a book with a publisher in the GDR", place: "linde", every: 21, loyal: 40, honesty: 60,
    beats: [["1983-mrt", "lenz0"], ["1987-nov", "lenz1"], ["1989-sep", "lenz2"]],
    hand: "A file from Abteilung XX of the Bezirksverwaltung, lent to the Kreisdienststelle: IMB „Lenz“, Ralf Heider, poet, stoker by day. Since 1982. Kessler: ‘He rhymes. Don't let it go to your head.’",
    greet: ["The anthology is ‘under consideration’. It has been under consideration since 1981.", "I heated a school all week. Forty tonnes of brown coal. Then I wrote. Then I came here."],
  },
};
const needText = k => (Object.values(CAST).find(c => c.need === k && c.needT) || {}).needT;
const castOf = p => p && CAST[p.id];

// ---------- personen: in elke Akte aanwezig (vanaf 16), baan per tijdvak ----------
function castSeed(n) {
  const y = TURNS.find(T => T.ch === n && T.first) ? TURNS.find(T => T.ch === n && T.first).y : 1961;
  Object.entries(CAST).forEach(([id, c]) => {
    let p = S.people.find(q => q.id === id);
    if (!p && y - c.by >= 16 && n >= c.ch && n < 4) {
      p = { id, fn: c.fn, ln: c.ln, sex: c.sex, by: c.by, age: y - c.by, job: c.jobs[n] || c.jobs[c.ch], work: c.work, home: c.home, traits: [...c.traits], tr83: [...c.traits], job83: c.jobs[3] || c.jobs[c.ch],
        name: `${c.fn} ${c.ln}`, known: {}, status: "vrij", pages: 0, log: [], fear: 10, honesty: c.honesty, loyal: c.loyal, dis: 20, doubleAgent: false, cast: true };
      S.people.push(p);
    }
    if (p) { p.age = y - p.by; p.job = c.jobs[n] || p.job; }
  });
}

// ---------- overdracht in de eerste maand van een Akte ----------
function castMonth() {
  const T = turn(); if (!T || S.civ) return;
  S.net.castDone = S.net.castDone || {};
  Object.entries(CAST).forEach(([id, c]) => {
    if (c.ch !== T.ch || S.net.castDone[id]) return;
    const p = S.people.find(q => q.id === id); if (!p) return;
    S.net.castDone[id] = true;
    if (p.status !== "vrij") return;
    const ims = S.people.filter(q => q.status === "im").length;
    if (ims >= 5) { inbox("info", `${c.cat} „${c.code}“ goes elsewhere`, `Kessler had an informer for you: ${p.name}. ‘Five is enough for anybody,’ he says, and gives the file to Wenzel.`); return; }
    p.status = "im"; p.code = c.code; S.codes.push(c.code); p.lies = 0; p.need = c.need; p.loyal = c.loyal; p.honesty = c.honesty;
    p.cat = c.cat; p.place = c.place; p.every = c.every; p.handed = true; p.arc = { ch: c.ch, b: 0 }; p.lastTreff = S.t; p.since = S.t; p.risk = 10; p.rel = "open"; p.hist = [];
    p.pledge = "paper"; p.hist.push({ t: S.t, k: "handed", y: c.since });
    addLog(p, `Taken over as ${c.cat} „${c.code}“ (on file since ${c.since})`);
    svc("im", `Took over ${c.cat} „${c.code}“ (${p.name}).`);
    inbox("im", `Handed over: ${c.cat} „${c.code}“`, c.hand, p.id);
    everAdd(p);
    popup({ k: "im", kicker: "Handed over to you", title: `${c.cat} „${c.code}“`, sub: `${p.name} now reports to you.`, stamp: "Übernommen" });
  });
}
const everAdd = p => { if (!S.net) return; S.net.ever = S.net.ever || []; if (p && !S.net.ever.includes(p.id)) S.net.ever.push(p.id); };

// ---------- de boog: welke Treff is een eigen gesprek ----------
function arcBeat(im) {
  const c = castOf(im); if (!c || !im.arc || im.arc.ch !== turn().ch) return null;
  const b = c.beats[im.arc.b]; if (!b) return null;
  const now = TURNS[S.t] && TURNS[S.t].key; const ti = TURNS.findIndex(T => T.key === b[0]);
  if (ti < 0 || S.t < ti) return null;
  return { key: b[1], i: im.arc.b, script: TALKSX2[b[1]], now };
}
const arcDone = im => { if (im.arc) im.arc.b++; };
// de opening van een gewone Treff van een vast IM (net.js GREET)
const castGreet = im => { const c = castOf(im); return c && c.greet ? c.greet[(im.hist || []).length % c.greet.length] : null; };

// ---------- bij een sprong: wie blijft? (turn.js enterChapter) ----------
const RE_68 = "Re-registered in 1968 under Richtlinie 1/68";
const RE_79 = "re-registered in 1980 under Richtlinie 1/79";
// vaste regels voor de cast, uit hun vlaggen
const JUMP = {
  wendland: {
    2: (f, p) => f.scherePromise && (p.loyal || 0) >= 25 ? { stay: true, l: "Salon Wendland stayed private. Somebody at the Rat saw to it, every few years. Still Tuesdays, still crosses, in IMS „Schere“ now." }
      : f.schereLie ? { stay: false, y: 1963, l: "The PGH took her chairs in 1963. She never came to a Treff again. The file says: ‘contact broken off by the IM’." }
      : f.schereNo ? { stay: false, y: 1964, l: "Joined the PGH in 1963 and asked to be released. Closed in 1964: ‘no longer suitable’. She still cuts hair, in somebody else's salon." }
      : null,
    3: f => ({ stay: false, y: 1979, l: f.scherePromise ? "Closed the salon and retired in 1979. Her last report: which customers would miss her. The file was put on a shelf." : "Retired in 1979. Her last report: who in the cooperative used the good scissors. The file was put on a shelf." }),
  },
  hanke: {
    3: (f, p) => f.korkenJacobs || (p.loyal || 0) >= 50 ? { stay: true, l: `Still IMS „Korken“, behind the same bar. ${RE_79.replace(/^r/, "R")}. The poets at table four were not born when he started.` }
      : { stay: false, y: 1980, l: "Took over a bar in Lichtenberg in 1980 and stopped coming. Nobody asked him why. The beer mats are still in his file." },
  },
};
function imCarry(p, n, jy, y0, r) {
  const c = castOf(p), f = S.flags || {};
  const fixed = c && JUMP[p.id] && JUMP[p.id][n] ? JUMP[p.id][n](f, p) : null;
  const age = y0 - (p.by || y0 - 40);
  const story = !p.id.startsWith("p") && !c;
  let stay = fixed ? fixed.stay : !story && (p.loyal || 0) >= 40 && (p.risk || 0) < 60 && !p.dkIgnored && age < 65 && r() < 0.75;
  if (n === 4) stay = false;
  const code = p.code, was = p.cat || (n - 1 === 1 ? "GI" : "IMS");
  if (!stay) {
    p.status = "vrij"; p.exIM = code; p.imEnd = { t: S.t, k: n === 4 ? "dissolved" : "stopped", y: n === 4 ? 1989 : (fixed && fixed.y) || jy };
    p.arc = null;
    addLog(p, n === 4 ? `Switched off as ${was} „${code}“ in December 1989` : `Stopped reporting as ${was} „${code}“ in ${jy}`);
    return n === 4 ? null : [p.name, fixed ? fixed.l : age >= 65 ? `Retired in ${jy}, and stopped reporting with it. The file on ${was} „${code}“ was closed, not destroyed.` : `Stopped reporting in ${jy}. The file on ${was} „${code}“ was closed, not destroyed.`];
  }
  // blijft: geschiedenis, nieuwe categorie, het risico zakt
  const gap = y0 - (TURNS[S.t - 1] ? TURNS[S.t - 1].y : y0);
  const n0 = Math.round(gap * 365 / (p.every || 21) * 0.8);
  (p.hist = p.hist || []).push({ t: S.t, k: "years", y: y0 - gap, y1: y0, n: n0 });
  p.risk = Math.round((p.risk || 0) * 0.3); p.inflated = 0; p.chk = null; p.dk = null; p.dkIgnored = false; p.arc = null;
  const nc = n === 2 ? (p.cat === "GI" ? "IMS" : p.cat) : (p.cat === "IMV" ? "IMB" : p.cat === "GI" ? "IMS" : p.cat || "IMS");
  const re = n === 2 ? RE_68 : RE_79;
  p.cat = nc; p.catH = [...(p.catH || [was]), nc];
  addLog(p, `${re[0].toUpperCase() + re.slice(1)}: ${nc} „${code}“`);
  return [p.name, fixed ? fixed.l : `Still ${nc} „${code}“. ${re[0].toUpperCase() + re.slice(1)}. About ${n0} Treffs since, most of them in the same flat.`];
}

// ---------- 1992: wat je IM's achterlieten ----------
const MON = ["January", "February", "March", "April", "May", "June"];
const FATE92 = {
  wendland: f => [
    "Died in 1986. The salon is a boutique now, with jeans in the window.",
    f.schereBook ? "Her appointment books went into the files of the customers she crossed. This year some of them read them. The crosses needed no explanation." : "Her typed reports are in the files of the customers she named. This year some of them read them. The spelling is perfect.",
    f.schereName ? "One reader was a woman who was a girl in 1962. Her young man was sent north to a punishment unit. Now she knows whose scissors." : f.schereKept ? "One page is missing from 1962, cut close to the spine. Nobody has asked about it." : "",
  ],
  hanke: f => [
    f.korkenAll ? "Jochen Kranz read his file in the spring: a beer mat, twelve names, his own in a different pencil. He went to Café Mosaik to pay back the sixty marks. It had been sold." : f.korkenStrike ? "Eleven people read about a Friday in 1976. Jochen Kranz did not: he is not in it. He still owes Hanke twenty marks." : "The regulars of 1976 read their files this spring. Their drinks are in it, table by table.",
    f.korkenJokes ? "Eleven jokes about Kaffee-Mix, numbered, turned up in a newspaper in May, from a file in Berlin. Number seven was printed in bold." : "",
    "Hanke has his own bar in Friedrichshain now. Over the taps hangs a cork on a string. Nobody asks.",
  ],
  heider: f => [
    f.lenzSign ? "His friends read their files from January. He signed with them in 1989. He wrote for you from 1982." : f.lenzStop ? "Switched off in September 1989, by you, ‘no longer required’. Exposed in March anyway. The file was closed, not destroyed." : "He signed the Neues Forum list in 1989, or he didn't. In March his friends found out it no longer mattered.",
    f.lenzRead ? "Thirty-one of his poems are in the file, with an officer's initials in the margin. Yours." : "",
    "A small press in Hamburg printed his poems this autumn. The reviews were about something else.",
  ],
};
const END92 = { stopped: "Stopped", off: "Switched off", burned: "Exposed", handed: "Handed to Hauptabteilung II", dissolved: "Switched off in December 1989", dropped: "Dropped" };
function fateGeneric(p, i) {
  const tg = (p.assign && S.people.find(q => q.id === p.assign)) || null;
  const k = p.imEnd && p.imEnd.k;
  if (k === "burned") return `The house knew already. In ${MON[i % 6]} it got it in writing.`;
  if (tg) return `${tg.name} read ${tg.sex === "f" ? "her" : "his"} file in ${MON[i % 6]}. „${p.exIM || p.code}“ on page after page. It took two weeks to put a name to „${p.exIM || p.code}“.`;
  return (i % 2) ? "Nobody has asked for those pages yet. They are on a shelf at the Stasi records authority, between other people's." : "Moved away in 1990. The file stayed.";
}
// Q4a: zijn eigen dossier is weg; zijn berichten staan nog in de dossiers van anderen, tenzij die ook door de machine gingen
function shredLines(p) {
  const code = p.exIM || p.code, sh = S.shredded || [], torn = (S.torn || []).includes(p.id);
  const tg = (p.assign && S.people.find(q => q.id === p.assign)) || null;
  const first = p.shred89 === "colleagues" ? `A colleague put the file on „${code}“ through the machine while you were at Bornholmer Straße.` : torn ? `You tore the file on „${code}“ by hand on 9 November. Torn paper can be pieced together. It is in a bag, waiting its turn.` : `The file on „${code}“ went through the machine on 9 November. Strips that fine were never pieced back together.`;
  if (tg && sh.includes(tg.id)) return [first, `${tg.name}'s file went into the same sack. Nobody ever put a name to „${code}“.`];
  if (tg) return [first, `The reports didn't. They were in ${tg.name}'s file too, page after page. It took ${tg.sex === "f" ? "her" : "him"} two weeks to put a name to „${code}“.`];
  return [first, castOf(p) ? "The reports were in other people's files. Burn the file, and they are still in forty others." : "The reports were in other people's files. So far nobody has gone looking for this one."];
}
function files92() {
  const ids = (S.net && S.net.ever) || [];
  const all = S.people.filter(p => ids.includes(p.id) || p.exIM || p.imEnd || p.status === "im");
  const f = S.flags || {};
  return all.map((p, i) => {
    const c = castOf(p), held = (p.hist || []).filter(h => h.k === "held").length + (p.hist || []).filter(h => h.k === "years").reduce((a, h) => a + (h.n || 0), 0);
    const cats = (p.catH || [p.cat || "IM"]).filter((x, j, a) => a.indexOf(x) === j).join(" → ");
    const end = p.imEnd ? `${END92[p.imEnd.k] || p.imEnd.k}${p.imEnd.y && p.imEnd.k !== "dissolved" ? `, ${p.imEnd.y}` : ""}` : END92.dissolved;
    let lines = c ? FATE92[p.id](f).filter(Boolean) : [fateGeneric(p, i)];
    if (p.shred89) lines = [...shredLines(p), ...(c ? lines.slice(-1) : [])];   // Q4a: het IM-dossier ging door de shredder
    return { p, code: p.exIM || p.code, cats, held, end: p.shred89 ? `${end} · file destroyed, 9 November 1989` : end, lines };
  });
}
function files92HTML() {
  const L = files92();
  return `<p class="who">The informers you ran, as 1992 tells it. You don't get their files. The people they wrote about do.</p>
    ${L.map(x => `<div class="imcard"><div class="imc"><div class="kicker">„${esc(x.code)}“ · ${esc(x.cats)}</div><b>${esc(x.p.name)}</b>
      <div class="imrow"><small>Treffs</small> about ${x.held}</div><div class="imrow"><small>Ended</small> ${esc(x.end)}</div>
      ${x.lines.map(l => `<p class="note">${esc(l)}</p>`).join("")}</div></div>`).join("") || `<p class="muted">You never ran an informer. Somebody else's are in your file.</p>`}`;
}

export { CAST, catFor, hostCat, needText, castOf, castSeed, castMonth, everAdd, arcBeat, arcDone, castGreet, imCarry, files92, files92HTML };
