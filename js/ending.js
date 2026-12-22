// ===================== EINDE =====================
import { chalEnd, heatOf } from "./heat.js";   // L6
import { levenEnd } from "./leven.js";
import { REAL_MOLE, mole, revealLine } from "./mole.js";
import { ARCHIVE } from "./meta.js";
import { record, tally } from "./archive.js";
import { echoEnd } from "./echo.js";   // L5
import { addCareer, careerHTML } from "./loopbaan.js";   // L2
import { SKILLS } from "./rpg.js";
import { KEEPERS, akte3Lines } from "./quest.js";
import { fillW } from "./rules.js";
import { ENDINGS, P, S, addEnding, clearSave, endings, esc, medal, obj, rank, sk, turn } from "./state.js";
import { KID, kidOf } from "./quest.js";
import { freiLines } from "./frei.js";
import { paperLines } from "./paper.js";
import { W4T, w4End, w4Fates } from "./posten.js";
import { kurLines } from "./kuriosa.js";
import { drawerLines } from "./collect.js";   // spoor D · W6d
import { b26HTML, bindB26 } from "./b26.js";

// B4: wat er tussen november 1989 en januari 1992 gebeurde (tussenstuk naar de epiloog). Eerder stond dit op het eindscherm.
const filesTxt = F => F.shred ? "On 15 January 1990 citizens storm the headquarters on Normannenstraße. Behind the doors: shredders, still warm, and sacks of torn paper. Yours among them."
  : F.keep ? "On 15 January 1990 citizens storm the headquarters. Your cupboard is intact. Everything in it is about to become readable."
    : F.walk ? "While you stood at Bornholmer Straße, your colleagues shredded half the night. Your files were still there when the citizens came in, in January 1990."
      : "";
export function fallLines(S) {
  const F = S.flags || {}, L = [];
  L.push(["You", `Dismissed in 1990 with everyone else in the building: ‘ehemaliger ${rank().id}’, fifty. Since 1991 your pension is capped by law. Jens is sixteen now.`]);
  L.push(["13 November 1989", "Minister Mielke has to answer to the Volkskammer. ‘Ich liebe doch alle, alle Menschen,’ he says. The chamber laughs out loud. You hear it on the radio, and don't laugh."]);
  const f = filesTxt(F); if (f) L.push(["The files", f]);
  if (F.kesslerLetter) L.push(["Kessler", "Moves to Spandau in 1991, two streets from his sister."]);
  L.push(["29 December 1991", "The Stasi Records Act comes into force. From 2 January anyone may ask to read what was written about them. Anyone includes you."]);
  return L;
}
// B4: het einde van de epiloog: één regel per figuur (S.tunnel.e92), de schrijver en Jens (EPILOOG-WR.md)
function epiLines(S) {
  const t = S.tunnel || {}, e = t.e92 || {}, F = S.flags || {}, L = [], k = KID[kidOf(S)], kn = k.N, kp = (S.own || {}).keeper;
  const kidName = k.who.split(",")[0];
  const TH = { forgave: "Rings on your birthday, and talks about the weather in his street. The second year he rings on an ordinary Tuesday.",
    not: "Sends Jens a card every Christmas, addressed to Jens alone. Katrin puts it on the shelf where you can see it.",
    never: "Never found your name in his file, and told you so with relief. You changed the subject." };
  const KD = { forgave: `${kn} sends you a copy, as promised: one page in ${kn}'s own words, to be filed behind your report. It begins with a name.`,
    not: `${kn} applies for the post-mortem again, and gets it. It says ‘at once’. ${kn} doesn't write to you about that.`,
    never: `${kn} read what there was, and stopped asking. Your report was the longest document in the box.` };
  const KA = { forgave: "Stays. In the spring she sings in the kitchen again, and stops, and then goes on.",
    not: "Comes back from Leipzig at Christmas, for Jens. She rings the bell, although she still has her key.",
    never: kp === "katrin" ? "She gives the Erika to Jens, who needs a typewriter for school. Every ‘e’ in his essays sits a hair above the line." : "The copies stay on top of the wardrobe. She dusts round them." };
  const KE = { forgave: "Grows roses in Spandau until his knees stop him. Every June you get a postcard of the citadel. In the last one he asks whether you are eating properly.",
    not: "You don't see him again. When the authority writes to ask about him, you send back an empty sheet with your signature.",
    never: "You see him twice more, and you talk about pensions and roses. At the gate he always asks whether there was anything else." };
  if (e.thomas) L.push(["Thomas", TH[e.thomas]]);
  if (e.kid) L.push([kidName, KD[e.kid]]);
  if (e.katrin) L.push(["Katrin", KA[e.katrin]]);
  L.push(["Kessler", KE[e.kessler || "never"]]);
  const who = { pohl: "Herr Pohl, from the flat below", gerd: "Gerd Mahlow, who held the light", kessler: "Kessler himself, behind a number that belonged to nobody", katrin: "Katrin, at the typing pool" }[kp];
  const W = { kind: `IM „Fenster“ was ${who}. When it was offered to you in December, you took it, and you still have it.`,
    ask: `IM „Fenster“ was ${who}. You asked about the photographs. You got an answer, and you have been turning it over since.`,
    quiet: `IM „Fenster“ was ${who}. You never asked why. The name is in the file for anybody who applies.` };
  if (who) L.push(["IM „Fenster“", W[e.writer || "quiet"] + (S.own && S.own.guess && S.own.guess !== kp ? ` In 1989 you had been sure it was ${KEEPERS[S.own.guess]}.` : "")]);
  const J = { all: F.nameSaid92 ? "Hands in the worksheet on Friday, two pages over the limit. ‘Who is this?’ Herr Köppen asks about the name at the top. Jens tells him." : "Hands in the worksheet on Friday, two pages over the limit. Under ‘Name’ there is a line drawn with a ruler. Herr Köppen gives it a two.",
    yours: "Hands in your version and gets a two. In 1996 he applies to see your file himself, and doesn't tell you.",
    read: "Reads until two in the morning. At breakfast he asks what happened after twenty to one.",
    later: "‘In four years,’ you said. In 1996 Jens is twenty, and comes to collect." };
  if (t.told92) L.push(["Jens", J[t.told92]]);
  if (t.dead) L.push(F.nameSaid92 ? [t.dead, `Died at number 9, Bernauer Straße, on 15 September 1962, between ten past and a quarter past one. The name is in a school exercise book now, in blue ink.`] : ["Field eight", "The box for the name of the dead is still empty. It is on page two of your report, for anybody who applies."]);   // Verhaal 3.0
  return L;
}
import { closeModal, modal, showTitle } from "./ui.js";

// ===================== EINDE =====================
function finish(cause) {
  const F = S.flags, g = S.geweten;
  let id = cause;
  if (!id && !(S.w4 && S.w4.im) && F.refuse && g >= 50) id = "nee";
  if (!id) id = w4End();   // spoor C · W4: de tweede loopbaan, thuis en het eigen dossier
  if (!id) id = F.refuse && g >= 50 ? "nee" : (S.rank >= 3 && g < 45) ? "major" : g >= 60 ? "kantoor" : g >= 30 ? "werk" : "naam";
  S.over = id; addEnding(id); clearSave();
  const T = {
    overgelopen: ["Defected", "In September 1989 you and your family are in a reception camp in Passau. You tell West German intelligence everything you know. In East Berlin you are sentenced in absentia for ‘Fahnenflucht’, desertion. Two months later the Wall falls, and it no longer matters. Or perhaps it matters more."],
    gearresteerd: ["Now you are the file", "At five in the morning the doorbell rings. Two colleagues you know from the canteen. ‘Kommen Sie bitte mit.’ In Hohenschönhausen they ask you the same questions you asked others. They know everything. Of course they know everything."],
    overgeplaatst: ["Bitterfeld", "Kessler has you transferred to security at a chemical combine in Bitterfeld. The air stinks of sulphur. You check lorries until the Wall falls, and after that nobody at all."],
    nee: ["The man who said no", "After 1990 you become a witness for the commission investigating the Stasi. Your refusal of 7 October is there in black and white in Kessler's notes. It doesn't make everything right. But it counts."],
    major: ["Genosse Major", "You made it: Major, your own department, your own driver. For one year. In 1990 you are out on the street with two thousand other officers. You fight a court case over your pension until 1999. You win."],
    kantoor: ["A small job", "After reunification you are dismissed, like everyone from the Ministry. For years you work as an attendant in a car park. Sometimes someone recognises you. Usually they just nod."],
    werk: ["‘I was doing my job’", "You say it often, after 1990. At birthday parties, to your children, to yourself. The more often you say it, the less it sounds like an answer."],
    // spoor C · W5: op een dienstreis in West-Berlijn gebleven
    westen: ["Bahnhof Zoo", S.west && S.west.trip === "w87"
      ? "You walk out of Bahnhof Zoo while the choir is still being counted, and at a police station in Charlottenburg you say the sentence you have read in so many files. The Federal Intelligence Service questions you for three weeks in a house in the country. In East Berlin you are sentenced in absentia. Katrin is questioned for two days and keeps her job, and Jens is not allowed to study. Two years later the Wall falls, and in December 1989 you stand at the barrier at Friedrichstraße, on the wrong side, and wait for your son."
      : "You walk out of Bahnhof Zoo in a Reichsbahn uniform and keep walking until you find a police station. For three weeks men from three different services ask you the same questions. In East Berlin you are sentenced in absentia, and Katrin moves to her mother's with the baby. You get a flat in Wedding with a view of the Wall from the other side. For thirteen years you look across it at night, at the lights of the district where you used to live."],
    naam: ["A name in everyone's file", "When the files were opened, your name was in hundreds of folders. People you had never met knew exactly who you were. You move to a city where nobody knows you."],
  }[id] || (W4T[id] && W4T[id]());
  const flee = !!(S.frei && S.frei.end && S.frei.end.id === id);
  if (flee) { T[0] = S.frei.end.h; T[1] = S.frei.end.t; }   // Q5: een vlucht heeft zijn eigen slot
  const epi = S.ch === 4;   // B4: einde na de epiloog 1992
  const files = epi ? "" : F.shred ? "On 15 January 1990 citizens storm the headquarters on Normannenstraße. They find sacks of paper everywhere. The fine strips from the machines can never be read again. The torn pages can: about 16,000 bags, pieced together slowly, by hand and later by computer."
    : F.keep ? "On 15 January 1990 citizens storm the headquarters. Your cupboard is intact. Thanks to files like yours, from 1992 people can read what happened to their lives."
      : F.walk ? "While you stood at Bornholmer Straße, your colleagues shredded half the night. Your files were still there when the citizens came in, in January 1990."
        : "";
  if (!cause || cause === "nee") { medal("treue"); if (g >= 70) medal("rein"); }
  const ownShred = S.shredded.includes("own");
  // Q2: het eigen dossier volgt de keeper (Q1), niet langer altijd IM „Lerche“
  const kp = S.own && S.own.keeper, pages = 60 + S.dossier * 3, wn = fillW("{Wn}");
  const byK = {
    pohl: `Informer: IM „Fenster“: ${wn}, your neighbour. Every week: when you came home, who visited, whether you drank.${F.pohl ? " You had suspected it. That doesn't make it any less cold." : ""}`,
    katrin: `Informer: IM „Fenster“. Every week since 1961: when you came home, what you said in your sleep, how your clothes smelled. The spelling in the margins has been corrected in pencil.`,
    kessler: `The official file is thin: assessments, promotions, ‘reliable’. The other one was never registered. It lay in Kessler's desk for twenty-eight years, with the word ‘Sohn’ written on the cover.`,
    gerd: `Informer: IM „Fenster“. Reports from 1961 to 1989, spoken by him and typed by his officer. On the first page, in the margin: ‘Bet: which mark.’`,
  };
  const minor = kp && kp !== "pohl" && wn ? ` And a neighbour, ${wn}, who wrote down when you came home. Small things.` : "";
  const own = epi ? ({ read: "In November 1992 you read your own file in the reading room and handed it back in the right order.", folded: "In November 1992 you read your own file. The archivist's slip is still in your inside pocket, folded once.", posted: "In November 1992 an envelope with a slip in it. You read it at the kitchen table and put it back, as if somebody might check.", burned: "In November 1992 a slip with a real name on it. The stove took it in one breath." }[(S.tunnel || {}).own92r] || "In 1992 you could have read your own file.") : (ownShred ? `In 1992 you request your own file. A few pages are left: you shredded the rest yourself, that night in November. But not everything about you was filed in your own office. ` : `In 1992 you request your own file. ${pages} pages. `) + (byK[kp] || byK.pohl) + (kp === "pohl" || !kp ? "" : minor) + " Even the Stasi did not trust the Stasi.";
  const yrs = [F.yrsNotebook ? "The three exercise books from behind the boiler are in the archive now, donated by you in 1991." : "", F.yrsThomas ? "Thomas found out in 1992 why his name never got further than your desk." : "", F.yrsKessler ? "Kessler's files mention you on almost every page, as ‘reliable’." : ""].filter(Boolean).join(" ");
  const fam = epi ? "" : S.ch === 1 ? (S.flags.katrinHow ? "Katrin waited a year, then married a teacher from Pankow. In 1992 she sends you a card. It says nothing at all." : "You never married. Your mother kept a photo of you in uniform on the dresser until she died.") : F.alone ? "Katrin never came back from Rostock. Jens phones at Christmas." : S.gezin >= 60 ? "Katrin and Jens are still there. In 1996, when he is twenty, Jens asks what you actually did. This time you tell him." : S.gezin >= 30 ? "Katrin stays. At home, nobody talks about the eighties." : "Katrin files for divorce in 1991. ‘I read my own file,’ she says. ‘You weren't in it. But you could have stopped it.’";
  // R5: echte uitspraak (13-11-1989), alleen als je het einde van Akte III haalt
  const real = !epi && S.ch === 3 && cause !== "gearresteerd" && cause !== "overgeplaatst" ? "On 13 November Minister Mielke has to answer to the Volkskammer. ‘Ich liebe doch alle, alle Menschen,’ he says. The chamber laughs out loud. You hear it on the radio, and don't laugh." + (S.flags.kesslerLetter ? " Kessler moves to Spandau in 1991, two streets from his sister." : "") : "";
  const repTxt = [S.rep.kerk >= 60 ? "In 1991 Pastor Kühn writes to the commission. ‘He warned us more than once,’ the letter says. It is not the whole truth. It is part of it." : S.rep.kerk < 20 ? "In 1990 the congregation pins a list to the church door. Your name is on it." : "",
    S.rep.buurt >= 65 ? "In Kollwitzstraße people still greet you. Some of them have read their files." : S.rep.buurt < 20 ? "Someone sprays one word on your front door in Kollwitzstraße. You paint over it. It comes back." : ""].filter(Boolean).join("\n\n");
  // lotgevallen
  const lines = [];
  const seen = new Set();
  // Q4a: versnipperd of met de hand gescheurd (alleen gescheurd papier is te reconstrueren); IM's staan in de tab Informers
  const torn = S.torn || [];
  S.shredded.filter(id => id !== "own").forEach(id => { const p = P(id); if (!p) return; seen.add(id);
    if (p.shred89) { lines.push([`${p.name} (IM „${p.exIM || p.code}“)`, `The file on „${p.exIM || p.code}“ went into a sack on 9 November 1989. The reports were still in other people's files.`]); return; }
    lines.push([p.name, torn.includes(id) ? `Requested their file in 1992. You had torn it by hand in November 1989. Somewhere in about 16,000 bags it is waiting to be pieced together. ${p.name.split(" ")[0]} is still waiting too.` : `Requested their file in 1992. It had gone through a shredder in November 1989. Strips that fine are never read again. ${p.name.split(" ")[0]} never learned who had reported on them.`]); });
  if (S.shredded.includes("list89")) lines.push(["The list of 7 October", "Went through the machine on 9 November, four pages. Nobody who was on it ever read whose hand it was in."]);
  // R1: wat de geheime rollen achteraf bleken
  // R5: de onthulling van IM „Rimbaud“ staat bovenaan
  if (S.own && S.own.keeper && !epi) lines.unshift(["Your own file", `In 1992 you read it in the reading room. The hand behind it was ${KEEPERS[S.own.keeper]}’s.${S.own.guess ? (S.own.guess === S.own.keeper ? " You had known for years." : ` You had been sure it was ${KEEPERS[S.own.guess]}.`) : ""}`]);
  if (!epi && S.tunnel && S.tunnel.dead) lines.unshift([S.tunnel.dead, `Died at number 9, September 1962. Your report of that night is in a grey folder: ${{ true: "the truth", edited: "the useful version", false: "what Berlin wanted" }[S.tunnel.report62] || "never written"}.`]);
  if (S.ch >= 3) lines.splice(Math.min(lines.length, 2), 0, ...akte3Lines(S));
  if (epi) lines.unshift(...epiLines(S));
  lines.push(...levenEnd());   // L1
  lines.push(...echoEnd());   // L5
  lines.push(...w4Fates());   // W4
  freiLines().forEach(x => lines.push(["Off the record", x]));
  kurLines().forEach(x => lines.push(x));   // de vitrine in kamer 9
  drawerLines().forEach(x => lines.push(["The drawer", x]));
  paperLines().forEach(x => lines.push(["Page six", x]));   // W6b   // Q5   // Q3: de grijze map, Hoa, de vrijwilligers
  const mr = S.ch >= 2 ? revealLine(S, P) : null; if (mr) { lines.unshift(mr); const m = mole(S); if (m) seen.add(m.id); }
  Object.entries(S.fates).forEach(([pid, txt]) => { const p = P(pid); if (p && !seen.has(pid)) { lines.push([p.name, txt]); seen.add(pid); } });
  S.wrongs.forEach(w => { const p = P(w.innocent); if (p && !seen.has(p.id)) { lines.push([p.name, `Was named in ${w.month} for something ${P(w.culprit).name} had done. ${p.status === "gevangen" ? "Spent months in prison for nothing." : "For years did not understand why everything went wrong."}`]); seen.add(p.id); } });
  S.people.filter(p => p.role === "writer" && !seen.has(p.id) && p.status === "vrij").forEach(p => { seen.add(p.id); lines.push([p.name, `Stood up at a meeting in the Gethsemanekirche in 1990 and admitted to typing the pamphlets that kept your office busy for years. Nobody had ever caught ${obj(p)}.`]); });
  S.people.filter(p => !seen.has(p.id) && !p.secretIM && (p.pages >= 12 || p.status !== "vrij")).sort((a, b) => b.pages - a.pages).slice(0, 12).forEach(p => {
    const txt = { gevangen: `Was held in Hohenschönhausen, then in Bautzen. Rehabilitated in 1990. File: ${p.pages} pages.`, zersetzt: `Lost friends, work and self-confidence without knowing why. Only understood in 1992, on page ${Math.max(3, p.pages - 10)} of ${p.pages}.`, im: `Was IM „${p.code}“. Exposed after 1992 by neighbours reading their own files.`, gevlucht: "Fled via Hungary in 1989 and only came back in 1991 to clear the flat.", uitgereisd: "Was allowed to leave. Only came back to visit after 1990.", vrij: `In 1992 read a file of ${p.pages} pages about themselves.` }[p.status] || "";
    lines.push([p.name, txt]);
  });
  const fresh = record(S); const chal = chalEnd(id); addCareer(S, id, { heat: heatOf(S.mods), done: S.ch >= 3 && !["gearresteerd", "overgeplaatst"].includes(id), ...(chal ? { chal: S.chal.k } : {}) });   // Q4b/L2: eindes en waarheden op het bord, de loopbaan in het lijstje
  const found = endings(), ar = tally();
  const st = S.stats;
  modal(`<div class="stamp">${id === "gearresteerd" ? "VERHAFTET" : "AKTE GEÖFFNET"}</div>
    <div class="kicker">${cause === "gearresteerd" || cause === "overgeplaatst" ? esc(turn().label) : "Epilogue · Stasi Records Act, 1992"}</div>
    <h1>${esc(T[0])}</h1>
    <div class="result">${esc(T[1])}${files ? "\n\n" + esc(files) : ""}\n\n${esc(own)}${yrs ? "\n\n" + esc(yrs) : ""}${fam && !flee ? "\n\n" + esc(fam) : ""}${repTxt && !flee ? "\n\n" + esc(repTxt) : ""}${real && !flee ? "\n\n" + esc(real) : ""}${real && !flee && mole(S) ? "\n\n" + esc(REAL_MOLE) : ""}</div>
    ${careerHTML(S, id)}
    ${fresh.length ? `<div class="newtb"><div class="kicker">New on the board</div>${fresh.map(([a, b]) => `<p>${a ? `<b>${esc(a)}.</b> ` : ""}${esc(b)}</p>`).join("")}</div>` : ""}
    <div class="kicker" style="margin-top:8px">What became of them</div>
    ${lines.map(([n, t]) => `<div class="ep-item"><b>${esc(n)}</b><p>${esc(t)}</p></div>`).join("")}
    ${b26HTML(S, T[0])}
    ${chal ? `<div class="ep-item"><b>${esc(chal)}</b><p>From 1961 to 1989, and nobody can say how. There is a decoration for it in the drawer, and a name for it in no regulation.</p></div>` : ""}
    <div class="ep-item"><b>Your service record</b><p>Rank ${esc(rank().id)} · ${S.xp} XP · ${Object.keys(SKILLS).map(k => `${SKILLS[k].short} ${sk(k)}`).join(" ")} · conscience ${S.geweten} · ${S.stats.errands || 0} favours done · ${st.recruits} IMs recruited · ${st.arrests} arrests · ${st.zersetzung}× Zersetzung · ${st.solved + st.wrong} cases ‘solved’, ${st.wrong} of them with the wrong culprit</p></div>
    <div class="ep-item"><b>Pinboard</b><p>${S.links.filter(l => l.found).length} of ${S.links.length} connections found · ${S.stats.complete || 0} files complete</p></div>
    ${epi ? `<div class="ep-item arch"><b>The archive</b><p>Endings ${ar.ends} of ${ar.endsN} · Truths found ${ar.truths} of ${ar.truthsN}. They hang on the board, on the title screen.</p></div>` : `<div class="ep-item"><b>Endings found: ${found.length} of ${Object.keys(ENDINGS).length}</b><p>${Object.entries(ENDINGS).map(([k, v]) => found.includes(k) ? `✓ ${esc(v)}` : "? ???").join(" · ")}</p></div>`}
    ${ARCHIVE[found.length - 1] ? `<div class="ep-item arch"><b>New in the archive: ${esc(ARCHIVE[found.length - 1][0])}</b><p>${esc(ARCHIVE[found.length - 1][1])}</p></div>` : ""}
    <p class="note"><i>In 1989 the Stasi had some 91,000 full-time staff and almost 190,000 informers. Since 1992 more than three million people have asked to see their files.</i></p>
    <button class="next" id="nx">Play again</button>`,
    m => { bindB26(m); m.querySelector("#nx").onclick = () => { closeModal(); showTitle(); }; }, { lock: true, wide: true });
}


export { finish };
