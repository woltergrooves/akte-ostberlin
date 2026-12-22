// R5: het hoofdmysterie. Wie is IM „Rimbaud“?
// Fictieve mol (per save een andere bewoner, geboren 1948–1955), naar het echte voorbeeld van Sascha Anderson:
// in 1975 geworven, in de jaren 80 de spil van de Prenzlauer-Berg-scene, in 1986 naar West-Berlijn, in 1991 ontmaskerd.
// Aanwijzingen in alle drie de hoofdstukken; de onthulling volgt in het archief (epiloog, 1992).
// Echte namen alleen met echte feiten (Anderson, Biermann 1991), geen verzonnen uitspraken.

export const CODE = "Rimbaud";
export const mole = S => [...(S.people || []), ...(S.kids || [])].find(p => p.role === "mole");
export const molState = S => (S.mol = S.mol || { notes: [], list: [], guess: null, read: false });
export function molNote(S, y, t) { const m = molState(S); if (!m.notes.some(n => n.t === t)) m.notes.push({ y, t }); }
const he = p => p.sex === "f" ? "she" : "he", him = p => p.sex === "f" ? "her" : "him", He = p => p.sex === "f" ? "She" : "He";
const kidWord = p => p.sex === "f" ? "girl" : "boy";
const short = name => String(name).split(" ")[0];

export const MOLE_STORY = {
  // ---------- Akte I: een kind op de trap ----------
  "1962-sepb": [{
    id: "molStairs", via: "gezin", title: "Notes from the stairs", who: "Your stairwell, Sunday morning",
    cond: S => { const m = mole(S); return m && m.age >= 6 && m.age <= 15; },
    dyn: (S, A) => { const m = mole(S), b = A.bd(m.home); return { pid: m.id, text: `A ${kidWord(m)} of ${m.age} is waiting on your landing with a school exercise book. ‘${m.fn}. From ${b ? b.name : "round the corner"}.’\n\nIn the book, in neat columns: who in ${his(m)} building listens to RIAS, and when. ‘For the Republic,’ ${he(m)} says.` }; },
    text: "",
    choices: [
      { t: "Take it, and say thank you", e: { c: -5, g: 2 }, fx: (S, A, ctx) => root(S, A, ctx, "thanked"), r: "The child runs down the stairs two at a time. Children remember who was pleased with them." },
      { t: "Pass the name upstairs", e: { c: -8, g: 4 }, fx: (S, A, ctx) => root(S, A, ctx, "passed"), r: "A colleague writes the name on an index card. ‘Bright one. We'll keep an eye on that one.’ The card goes into a drawer." },
      { t: "Tear it up", e: { c: 4, g: -2 }, fx: (S, A, ctx) => root(S, A, ctx, "torn"), r: "‘Children don't do this,’ you say. The child looks at you as if you had failed an exam." },
    ]
  }],
  // ---------- Akte II: HA XX opent een gesprek (Anderson werd in 1975 geworven) ----------
  "1977-augb": [{
    id: "molFile", via: "dossier", title: "A file for HA XX", who: "Hauptabteilung XX/7 — culture",
    cond: S => { const m = mole(S); return m && (S.people || []).includes(m); },
    dyn: (S, A) => { const m = mole(S), st = molState(S); return { pid: m.id, text: `HA XX wants everything you hold on a person born in ${m.by} who signed for Biermann last November. Only a registration number, no name. ‘We would like to open a conversation.’${st.root === "passed" ? "\n\nClipped to the request: an index card from 1962." : ""}` }; },
    text: "",
    choices: [
      { t: "Send the full file", e: { g: 3, c: -3 }, fx: (S, A, ctx) => filed(S, A, ctx, "full"), r: "It comes back three weeks later. One page is missing: the one about the person's best friend." },
      { t: "Send a thin file", e: { c: 3, d: 4 }, fx: (S, A, ctx) => filed(S, A, ctx, "thin"), r: "Two harmless pages. HA XX opens the conversation anyway. It just takes them longer." },
      { t: "Ask who it is", e: { g: -1, xp: 5 }, fx: (S, A, ctx) => filed(S, A, ctx, "asked"), r: "‘{J}. That's all you need, comrade.’ The line goes dead." },
    ]
  }],
  // ---------- Akte III: een lezing in een achterhuis ----------
  "1984-junb": [{
    id: "molReading", was: "1984-sep", via: "dossier", title: "A reading in a back courtyard", who: "Copy from HA XX — ‘for information’",
    cond: S => { const m = mole(S); return m && m.status === "vrij"; },
    dyn: (S, A) => {
      const m = mole(S), st = molState(S);
      const pool = S.people.filter(p => p !== m && p.status === "vrij" && !p.family && !p.secretIM && p.age >= 20 && p.age <= 50).sort(() => A.rand([1, -1]));
      st.list = [m, ...pool.slice(0, 4)].sort((a, b) => a.ln.localeCompare(b.ln)).map(p => p.id);
      const names = st.list.map(id => A.p(id).name).join(", ");
      molNote(S, 1984, `Rimbaud's reading report names five people: ${names}. One of them is Rimbaud.`);
      return { pid: m.id, text: `IM „${CODE}“ reports on a poetry reading: candles, twenty people, a typed magazine. Rimbaud names five of them: ${names}.\n\nInformers name themselves too. It keeps the cover.` };
    },
    text: "",
    choices: [
      { t: "File it", e: {}, r: "Rimbaud writes well. Better than most of the poets." },
      { t: "Ask who left early", d: "1 MP", e: { mk: -1, xp: 5 }, fx: (S, A) => { const st = molState(S), m = mole(S); const out = st.list.filter(id => id !== m.id).sort(() => A.rand([1, -1])).slice(0, 2); st.list = st.list.filter(id => !out.includes(id)); molNote(S, 1984, `Left the reading early, so not Rimbaud: ${out.map(id => A.p(id).name).join(" and ")}.`); }, r: "The Vopo on the corner remembers two who left early, together. Rimbaud stayed to the end. Rimbaud always does." },
      { t: "Ask Kessler", e: { g: -2 }, r: "‘HA XX's best horse. Don't go looking in their stable.’" },
    ]
  }],
  // ---------- Akte III: post uit het Westen (Anderson verhuisde in 1986 naar West-Berlijn) ----------
  "1986-sepb": [{
    id: "molWest", via: "dossier", title: "Postmarked Kreuzberg", who: "Copy from HA XX — ‘for information’",
    cond: S => { const m = mole(S); return m && m.status === "vrij"; },
    text: "This month Rimbaud reports from West Berlin: a reading in Kreuzberg, who from the East was there, which journalists asked what. Someone from your district had a travel permit last week.",
    more: () => "RIAS the same week: the poet Sascha Anderson, a central figure of the Prenzlauer Berg scene, now lives in West Berlin.",
    choices: [
      { t: "Check the travel permits", d: "1 MP", e: { mk: -1, xp: 5 }, fx: (S, A) => { const m = mole(S); const o = A.rand(S.people.filter(p => p !== m && p.status === "vrij" && !p.family && p.age >= 20)); const two = [m, o].filter(Boolean).sort((a, b) => a.ln.localeCompare(b.ln)); molNote(S, 1986, `Travel permits for West Berlin, September 1986: ${two.map(p => p.name).join(" and ")}.`); S.flags._molPermits = two.map(p => p.name).join(" and "); }, r: "Two permits from the district: {P}. Both ‘urgent family matters’." },
      { t: "Leave it", e: {}, r: "Over there they think Rimbaud is a poet. In a way, Rimbaud is." },
    ]
  }],
  // ---------- 4 november 1989: het dossier, nu of nooit ----------
  "1989-nov4b": [{
    id: "molShred", via: "dossier", title: "Rimbaud's file", who: "Normannenstraße — HA XX archive",
    cond: S => !!mole(S),
    text: "HA XX is clearing its cabinets before anyone else can. A colleague from the culture desk owes you a favour. For one night, Rimbaud's file could sit in your briefcase.",
    choices: [
      { t: "Read it tonight", e: { d: 10, c: -2 }, fx: S => { molState(S).read = true; const m = mole(S); m.known.mol = { s: "zeker" }; }, r: "Rimbaud: {M}. Twelve years of reports, in a neat hand. At three in the morning you stop reading." },
      { t: "Let it go into the sack", e: { c: 2 }, r: "Some things you only want to know when everyone can know them." },
    ]
  }],
};
function his(p) { return p.sex === "f" ? "her" : "his"; }
function root(S, A, ctx, how) {
  const st = molState(S), m = mole(S); st.root = how;
  molNote(S, 1962, `A child on your stairs, ${m.fn}, ${m.age}, with a notebook about the neighbours. ${{ thanked: "You said thank you.", passed: "You passed the name on.", torn: "You tore it up." }[how]}`);
}
function filed(S, A, ctx, how) {
  const st = molState(S), m = mole(S); st.filed = how;
  const job = (m.job || "").split(" — ")[0], J = `A ${m.sex === "f" ? "woman" : "man"}, ${job}`;
  S.flags._molJob = J;
  molNote(S, 1977, `HA XX recruits someone born in ${m.by} who signed for Biermann.${how === "asked" ? " " + J + "." : ""}`);
}
export const molSub = (S, s) => String(s).replace(/\{J\}/g, S.flags._molJob || "").replace(/\{P\}/g, S.flags._molPermits || "two names").replace(/\{M\}/g, mole(S) ? mole(S).name : "");

// HA XX blokkeert: bij de mol én bij een lokvogel (een contact van de HV A). Zegt niet waarom.
export function blockNote(S, p, y) { molNote(S, y, `HA XX: hands off ${p.name}.`); }

// het bord in Files
export function boardHTML(S, esc) {
  const st = molState(S), m = mole(S), adults = S.people.filter(p => !p.family && p.age >= 18).sort((a, b) => a.ln.localeCompare(b.ln));
  return `<div class="kicker">Open question</div><h2>Who is IM „${CODE}“?</h2>
  <p class="muted small">HA XX's best informer in your district's scene. Not yours. Name ${st.read ? "known" : "unknown"}.</p>
  ${st.read && m ? `<div class="box red"><div class="clue">You read the file: <b>${esc(m.name)}</b>.</div></div>` : ""}
  <div class="kicker">What you noticed</div>
  <ul class="log">${st.notes.map(n => `<li><b>${n.y}</b> ${esc(n.t)}</li>`).join("") || "<li class='muted'>Nothing yet.</li>"}</ul>
  <label class="sel">Your guess: <select id="molGuess"><option value="">— nobody yet —</option>${adults.map(p => `<option value="${p.id}"${st.guess === p.id ? " selected" : ""}>${esc(p.name)}</option>`).join("")}</select></label>
  <p class="muted small">The truth is in the archive. In 1992.</p>`;
}

// epiloog: de onthulling
export function revealLine(S, P) {
  const st = molState(S), m = mole(S); if (!m) return null;
  const g = st.guess && P(st.guess);
  const parts = [`Was IM „${CODE}“ of Hauptabteilung XX for twelve years.`];
  if (st.root) parts.push({ thanked: "The child on your stairs in 1962, the one you thanked.", passed: "The child on your stairs in 1962. Your colleague kept the card.", torn: "The child on your stairs in 1962. You tore up the notebook; HA XX found the child anyway." }[st.root]);
  if (st.filed === "full") parts.push("The approach in 1977 was built on the file you sent.");
  else if (st.filed === "thin") parts.push("Your thin file in 1977 slowed them by a year. No more.");
  parts.push(st.read ? "You read it in 1989, and kept quiet." : g ? (g === m ? "You had guessed it. You were right." : `You had guessed ${g.name}. Wrong.`) : "You never put a name to it.");
  return [m.name, parts.join(" ")];
}
// het echte voorbeeld, in het archief van 1992
export const REAL_MOLE = "The real Prenzlauer Berg had its Rimbaud. In October 1991, accepting the Büchner Prize in Darmstadt, Wolf Biermann named the poet Sascha Anderson, the scene's ‘culture minister’, as a Stasi informer. The files showed he had reported since 1975, under names like „David Menzer“, also after his move to West Berlin.";
