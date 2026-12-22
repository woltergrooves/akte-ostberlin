// ===================== BINNENRUIMTES, TREFF, KANTOOR, HANDBOEK =====================
import { chalHTML } from "./heat.js";   // L6
import { habit } from "./stijl.js";   // L4
import { relicListHTML } from "./relics.js";   // L3
import { HOLIDAYS, INCIDENTS, LINKS, NEEDS, NEWS_SRC, TURNS, monthOf } from "./data.js";
import { RADIO_INTRO, SAT_SRC } from "./satire.js";
import { radio as radioSound, sfx, stopRing } from "./audio.js";
import { playMinigame } from "./minigames.js";
import { MEDALS, MODS, medals } from "./meta.js";
import { CHRONICLE, RULES } from "./lexicon.js";
import { openBook } from "./book.js";
import { XP } from "./rpg.js";
import { updateCoach } from "./dienstbuch.js";
import { familyView } from "./kartei.js";
import { ACT, after, applyE, clueText, evidence, spend } from "./rules.js";
import { $, Bd, INV, P, R, S, STATUS_L, addLog, bugCap, churchy, clamp, completion, conf, discoverLinks, esc, free, invAdd, medal, pc, pron, pullThread, rand, save, setEvCtx, sk, trLabel, turn, world } from "./state.js";
import { HOL_T, clip, envFor, mgUI, newsHTML, overheardLine } from "./turn.js";
import { back, bar10, bindRows, buildingView, closeModal, closeSheet, flash, modal, refresh, setMode, sheet, toast } from "./ui.js";
import { gossip } from "./wijk.js";
import { netBadge, netView } from "./net.js";
import { homeEra, homeEvening, homeInfo, supperNow, tableFor } from "./home.js";
import { asservHTML, bindAsserv, homeFrei } from "./frei.js";
import { mediaHome } from "./media.js";
import { readPaper } from "./paper.js";
import { drawer } from "./collect.js";   // spoor D · W6d
import { pubTV } from "./satiretv.js";
import { counterGift, kaufQueue, kaufQueueOk } from "./short.js";
import { tapeDesk, tapeDue } from "./opstape.js";
import { famL } from "./clock.js";

// ---------- binnenruimtes ----------
let IX = null; function setIX(v) { IX = v; }   // { kind, bid }
const INSIDE = { kollwitz: "stairs", lychener: "stairs", greif: "stairs", dimi: "stairs", cafe: "kneipe", konsum: "kaufhalle" };
function enterInterior(kind, bid, extra) {
  closeSheet(); closeModal(); stopRing();
  IX = { kind, bid };
  const T = turn(), res = bid ? S.people.filter(p => p.home === bid) : [];
  const posters = postersFor(T);
  const data = { tod: envFor().tod, seed: S.seed % 1000 + S.t, winter: !!T.winter, people: res, platte: bid === "greif" || bid === "dimi", home: bid === "kollwitz", kw: bid === "lychener", bugged: !!(bid && S.bugs[bid]),
    search: kind === "flat" && !!S.homeBugs, alone: !!S.flags.alone, queue: S.civ ? 2 : S.buck ? 7 : 3, sign: S.civ ? "SONDERANGEBOT" : S.buck ? `HEUTE: ${S.buck.toUpperCase()}` : rand(["HEUTE: RONDO-KAFFEE", "OBST: LEIDER NICHT", "HEUTE: KETWURST"]),
    candle: T.key === "1989-feb", posters, note: !!S.case, rec: Object.keys(S.bugs).length > 0, ...(extra || {}) };
  if (kind === "flat" && bid === "kollwitz") { data.era = homeEra(); data.table = tableFor().items; data.tel = !!(S.short && S.short.tel && S.short.tel.got); }   // W2a
  world.enterInterior(kind, data); document.body.dataset.mode = "interior";
  $("#navOffice").classList.remove("on"); $("#navWijk").classList.remove("on");
  $("#leave").innerHTML = `← ${esc({ stairs: bid ? Bd(bid).name : "Stairwell", flat: "Back to the stairwell", kneipe: "Café Mosaik", kaufhalle: "Kaufhalle", kw: "Back to the stairwell", booth: "Phone box", litfass: "Litfaßsäule" }[kind] || "Back to the street")}<small>${kind === "flat" || kind === "kw" ? "leave" : "to the street"}</small>`;
  interiorBadges(); sfx.house(); updateCoach();
}
function interiorBadges() {
  if (!IX) return; const b = {};
  if (IX.kind === "flat" && S.homeBugs) { S.homeBugs.found.forEach(k => b[k] = "found"); }
  if (IX.kind === "kw") { const n = netBadge(); if (n) b.treff = n; }
  if (IX.kind === "kaufhalle" && S.buck && !S.used.buck) b.counter = "!";
  world.setInteriorBadges(b);
}
function leaveInterior() { if (!IX) return; const k = IX; IX = null; if ((k.kind === "flat" && k.bid) || k.kind === "kw") return enterInterior("stairs", k.kind === "flat" ? "kollwitz" : "lychener"); setMode("district"); if (k.bid) world.focus(k.bid); }
function postersFor(T) {
  const y = T.y, P2 = [];
  const yearP = { 1961: ["FÜR FRIEDEN\nUND SOZIALISMUS", "In the weeks after 13 August every wall carried the same message: the border protects the peace. Posters went up faster than the Wall itself."], 1962: ["DIENT DER\nREPUBLIK", "From January 1962 every young man served eighteen months in the Nationale Volksarmee. Posters made it look like an adventure."], 1976: ["IX. PARTEITAG\nDER SED", "The Party congress of May 1976 was the first in the new Palast der Republik. Honecker promised more flats and more consumer goods."], 1977: ["60 JAHRE\nROTER OKTOBER", "1977 was the 60th anniversary of the October Revolution. Every factory had a banner, every school a project."], 1983: ["KARL-MARX-\nJAHR 1983", "The state's big anniversary of the year: 100 years since Marx's death. Every school did a project on it."], 1984: ["35 JAHRE\nDDR", "The GDR was founded on 7 October 1949. Round anniversaries came with parades and new buildings."], 1985: ["40. JAHRESTAG\nDER BEFREIUNG", "8 May 1945, the end of the war in Europe, was celebrated in the GDR as the Day of Liberation by the Soviet Army."], 1986: ["XI. PARTEITAG\nDER SED", "Party congresses set the line for the next five years. Factories made pledges to ‘honour’ them with extra output."], 1987: ["750 JAHRE\nBERLIN", "In 1987 East and West Berlin both celebrated the city's 750th anniversary, each with their own programme. East Berlin restored the Nikolaiviertel for it."], 1988: ["SPRINGSTEEN\nWEISSENSEE\n19. JULI", "The FDJ brought Bruce Springsteen to East Berlin in July 1988. Officially a concert ‘for Nicaragua’."], 1989: T.key === "1989-mei" ? ["7. MAI\nKOMMUNAL-\nWAHLEN", "Elections in the GDR were a vote for one joint list. ‘Folding’ the ballot and dropping it in the box counted as a yes. Using the booth was suspicious."] : ["40 JAHRE\nDDR", "The 40th anniversary on 7 October 1989 was the last big state celebration. Gorbachev was the guest of honour."] };
  const yp = yearP[y] || (y >= 1990 ? ["KEINE\nGEWALT", "The slogan of the autumn of 1989. In 1992 it is still on walls and in windows, half torn off, like most things from that autumn."] : yearP[1989]); P2.push({ t: yp[0], s: "", bg: "#c42a1f", fg: "#f3ecd7", lab: "Poster: " + yp[0].split("\n")[0], info: yp[1] });
  if (y >= 1990) { P2.push({ t: "KINO\nCOLOSSEUM", s: "Schönhauser Allee\ntäglich", bg: "#2a4a7a", fg: "#efe9d8", lab: "Cinema", info: "The Colosseum on Schönhauser Allee still shows films. Most of them are American now, and the queue is shorter than it was for the DEFA premieres." }, { t: "SUCHE", s: "Arbeit, jede Art\nTel. abends", bg: "#efe9d8", fg: "#222", torn: true, lab: "Small ads", info: "Within two years of unification about a third of the jobs in the East were gone. The small ads changed from ‘swap’ to ‘wanted’." }); return P2; }   // controleronde: geen Dynamo-affiche en geen woningruil in 1992
  P2.push(rand([y < 1966 ? { t: "SC DYNAMO\nBERLIN", s: "Oberliga\nSonntag 14 Uhr", bg: "#e6dcc0", fg: "#7a1a2a", lab: "Football", info: "The sports club of the security organs. In 1966 its football section became BFC Dynamo, with Mielke as its patron." } : { t: "BFC DYNAMO\n–\nUNION", s: "Sportforum\nSonntag 14 Uhr", bg: "#e6dcc0", fg: "#1f4f86", lab: "Football", info: "BFC Dynamo was the club of the Ministry; Mielke was its patron. It won ten league titles in a row from 1979. Union fans in Köpenick sang against them." },
    { t: "ZIRKUS\nAEROS", s: "Am Plänterwald\nab Freitag", bg: "#d8b23e", fg: "#2a1d12", lab: "Circus", info: "State circuses toured the country. Tickets were cheap; the queue was long. Like everything." },
    { t: "KINO\nCOLOSSEUM", s: "Schönhauser Allee\nDEFA-Premiere", bg: "#2a4a7a", fg: "#efe9d8", lab: "Cinema", info: "The Colosseum on Schönhauser Allee was the big cinema of Prenzlauer Berg. DEFA, the state film studio, made around fifteen feature films a year." }]));
  P2.push({ t: "TAUSCHE", s: "2-Raum-Whg., Ofen\ngegen 3-Raum\nmit Bad", bg: "#efe9d8", fg: "#222", torn: true, lab: "Small ads", info: "Flats were allocated by the state. The only way to get a bigger one quickly was to swap. ‘Ofen’ meant coal heating, ‘Bad’ meant you did not have to wash at the kitchen sink." });
  return P2;
}
function onInterior(key) {
  if (!IX || !S || S.over) return; sfx.click(); const k = IX.kind, b = IX.bid ? Bd(IX.bid) : null;
  const info = (h, t, extra = "") => modal(`<h1>${esc(h)}</h1><div class="result">${t}</div>${extra}<button class="next" id="nx">OK</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); interiorBadges(); });
  if (S.civ) { const c = civInside(k, key); if (c) return info(c[0], esc(c[1]), c[2] ? `<p class="note">${esc(c[2])}</p>` : ""); }   // controleronde: 1992
  if (k === "stairs") {
    if (key === "letterboxes" || key === "doors") return sheet(el => buildingView(el, IX.bid));
    if (key === "junction") return ACT.bug(IX.bid);
    if (key === "home") return enterInterior("flat", "kollwitz");
    if (key === "kw") return enterInterior("kw", "lychener");
    if (key === "hausbuch") {
      if (S.used["hb" + IX.bid]) return info("Hausbuch", "You have already read this month's entries.");
      S.used["hb" + IX.bid] = 1;
      const c = S.people.filter(p => p.home === IX.bid && free(p) && p.traits.includes("westfam") && !conf(p, "westfam"));
      const p = rand(c);
      if (p) { p.known.westfam = { s: "zeker" }; p.pages += 2; discoverLinks(); save(); refresh(); return info("Hausbuch", `In blue ink, in the caretaker's careful hand:\n\n<span class="mono">‘Visitor: Gerda ${esc(p.ln || "K.")}, Köln (BRD). Four nights. With: ${esc(p.name)}.’</span>\n\n✓ ${esc(p.name)} has family in West Germany.`, `<p class="note">Every building kept a Hausbuch. Visitors staying several days had to be entered; Western visitors also had to report to the police.</p>`); }
      return info("Hausbuch", "Relatives from Leipzig and Cottbus. A cousin from Rostock, two nights. Nothing from the West.", `<p class="note">Every building kept a Hausbuch. Visitors staying several days had to be entered; Western visitors also had to report to the police.</p>`);
    }
  }
  if (k === "flat") {
    if (S.homeBugs && key.startsWith("s_")) return flatSearch(key);
    if (key === "table" && IX.bid === "kollwitz" && !S.homeBugs && supperNow()) return homeEvening();   // W2a: avondeten
    if (key === "table") return sheet(familyView);
    if (IX.bid === "kollwitz" && key === "s_paper" && readPaper("home")) return;   // spoor D · W6b: de krant thuis
    if (IX.bid === "kollwitz" && key === "s_drawer") return drawer();   // spoor D · W6d: de la
    if (IX.bid === "kollwitz" && mediaHome(key)) return;   // spoor D · W6a: tv en radio thuis
    if (IX.bid === "kollwitz" && homeFrei(key)) return;   // Q5: West-radio, de tegel, de koffer
    const hi = IX.bid === "kollwitz" && homeInfo(key); if (hi) return info({ s_pic: "The picture", s_oven: "Tiled stove", s_lamp: "Ceiling lamp", s_cot: "The cot", s_tv: "Television" }[key] || "At home", esc(hi));
    if (key === "s_radio") return radioTap();
    const FL = { s_oven: "The tiled stove is still warm. Every morning someone has to carry coal up from the cellar. Today it was Jens.", s_sofa: "The sofa where you sleep when you come home after two.", s_pic: "The Baltic at Ahlbeck. Your honeymoon, 1962.", s_phone: "Your own telephone line: a privilege. Most people in the building queue at the phone box.", s_socket: "A socket. Just a socket.", s_lamp: "A ceiling lamp from the Kaufhalle. Katrin hates it.", s_jens: `Jens's room. A poster of a band you don't know, a model of a Soviet MiG, a Bravo magazine under the mattress that somebody brought from the West. You leave it there.` };
    return info({ s_oven: "Tiled stove", s_sofa: "Sofa", s_pic: "The picture", s_phone: "Telephone", s_socket: "Socket", s_lamp: "Ceiling lamp", s_jens: "Jens's room" }[key] || "At home", esc(FL[key] || ""));
  }
  if (k === "kneipe") {
    if (key === "k_tv") return pubTV();   // spoor D · W6d: het toestel boven de tap
    if (key === "barman") { if (S.used.bar) return info("The barman", "‘Another one? No? Then I have nothing to tell you, comrade.’"); S.used.bar = 1; const g = gossip("barman"); save(); refresh(); return info("The barman", `He polishes a glass that is already clean.\n\n<span class="mono">${esc(g.line)}</span>${g.q ? `\n\n<i>Gossip, unconfirmed: ${esc(g.q.name)}.</i>` : ""}`); }
    if (key === "table1" || key === "table2") {
      if (S.used[key]) return info("At the table", "They have noticed you. The conversation is now about football.");
      if (!spend(1)) return; S.used[key] = 1;
      const c = S.people.filter(p => free(p) && (p.work === "cafe" || p.traits.some(t => ["samizdat", "punk", "milieu", "drank", "rias"].includes(t))) && p.traits.some(t => !conf(p, t)));
      const p = rand(c); let txt = "Talk about the weather and the Oberliga. Nothing.";
      if (p) { const t = rand(p.traits.filter(t => !conf(p, t))); p.known[t] = { s: "zeker" }; p.pages += 3; txt = `You order a Pilsner and listen.\n\n${esc(p.name)}: ${esc(overheardLine(t, p))}\n\n✓ ${esc(trLabel(t))}`; discoverLinks(); }
      save(); refresh(); return info("Listening in (1 MP)", txt);
    }
    if (key === "note") return info(turn().key === "1989-feb" ? "A note and a candle" : "Notice", turn().key === "1989-feb" ? "A handwritten name, a date: 5 February. A candle that someone keeps relighting.\n\nOfficially nothing happened at the Britzer Zweigkanal." : (S.ch === 1 ? "‘Room to let? No.’ ‘Searching: tyres for a P70, any condition.’ ‘Lost: grey cat, answers to Mieze.’" : S.ch === 2 ? "‘Room to let? No.’ ‘Searching: Trabant parts, 601, any condition.’ ‘Lost: brown cat, answers to Sigmund.’" : "‘Room to let? No.’ ‘Searching: Trabant parts, 601, any condition.’ ‘Lost: brown cat, answers to Gorbi.’"), turn().key === "1989-feb" ? `<button class="next ghost" id="hb2">Read in the Handbook</button>` : "");
    if (key === "wc") {
      if (S.used.wc) return info("The toilet", "You already checked the cistern.");
      S.used.wc = 1; const c = S.people.filter(p => free(p) && p.traits.includes("samizdat") && !conf(p, "samizdat"));
      if (c.length && R() < 0.6) { const p = rand(c); p.known.samizdat = { s: "zeker" }; p.pages += 4; discoverLinks(); save(); refresh(); return info("A dead drop", `Taped under the lid of the cistern: a plastic bag with six typed pages. The ribbon was nearly worn out. On the back, in pencil, an address: ${esc(Bd(p.home).name)}.\n\n✓ ${esc(p.name)} distributes banned literature.`); }
      return info("The toilet", "The cistern is empty. The lock doesn't work. You checked anyway.");
    }
  }
  if (k === "kaufhalle") {
    if (key === "shelves") return info("Shelves", esc(rand(S.ch === 1 ? ["Spreewald gherkins, Kathreiner malt coffee, three kinds of tinned fish. No oranges.", "Sauerkraut from the barrel, weighed out into your own bowl.", "Vita Cola, Margonwasser, a crate of empties nobody has collected."] : ["Mixed pickles, Spreewald gherkins, Rondo coffee. Three kinds of tinned fish. No oranges.", "A whole shelf of Bulgarian jam. Nothing else on it.", S.ch === 3 ? "Club Cola, Vita Cola, Margonwasser. Bread for 52 Pfennig: the price has not changed in thirty years." : "Club Cola, Vita Cola, Margonwasser. Bread for 52 Pfennig, as always."])), `<p class="note">${S.ch === 1 ? "Basic food was rationed until 1958 and heavily subsidised after. Anything special was ‘Bückware’, or came in a Westpaket." : "Basic food was heavily subsidised and cheap. Anything special was ‘Bückware’ or only available in the Delikat and Intershop shops."}</p>`);
    if (key === "queue" && kaufQueueOk()) return kaufQueue(S.buck);   // W2b: de rij speelbaar
    if (key === "till" || key === "queue") { if (S.used[key]) return info(key === "till" ? "The cashier" : "The queue", "Nobody wants to talk to you twice so soon."); S.used[key] = 1; const g = gossip(key); save(); refresh(); return info(key === "till" ? "The cashier" : "The queue", `${key === "queue" ? "Nobody knows what the queue is for. Everyone joins it anyway.\n\n" : ""}<span class="mono">${esc(g.line)}</span>${g.q ? `\n\n<i>Gossip, unconfirmed: ${esc(g.q.name)}.</i>` : ""}`); }
    if (key === "counter") {
      if (!S.buck) { const cg = !S.used.buck && counterGift(); if (cg) { S.used.buck = 1; refresh(); return info("Bückware", esc(cg)); } }   // W2b: Stammkunde
      if (!S.buck) return info("Under the counter", "‘We don't have anything under the counter, comrade.’ She says it as if she has said it a thousand times.");
      if (S.used.buck) return info("Under the counter", "You already got yours. The rest is for her regulars.");
      S.used.buck = 1; invAdd("buck"); save(); refresh(); return info("Bückware", `She looks left, looks right, and bends down. ‘For you: ${esc(S.buck)}.’\n\n+1 Bückware in your strongbox. A gift for an informer, or for home.`);
    }
    if (key === "sign") return info("Sign", S.buck ? `Today there is ${esc(S.buck)}. That explains the queue.` : "The sign promises coffee. The shelf does not.");
  }
  if (k === "kw") {
    if (key === "treff") return sheet(kwList);
    if (key === "ledger") return sheet(strongboxView);
    if (key === "window") return info("Window", S.fuchs >= 25 ? "Across the street a grey Wartburg has been parked for two hours, engine off. Fuchs's people? Or yours?" : "Lychener Straße. Children are playing with a ball against the firewall. Nobody looks up.");
    if (key === "tape") {   // X3b: de banden uitwerken (opstape.js)
      if (!Object.keys(S.bugs).length && !Object.keys(S.taps).length) return info("Tape recorder", "A Smaragd reel-to-reel. No bugs and no taps are running, so there are no tapes to listen to.");
      if (S.tape12 === S.t) return info("Tape recorder", "You have already typed up this month's reel. The next one comes when the month turns.");
      if (!tapeDue()) return info("Tape recorder", "The reels go to the listening post on working days. Today there is nobody to fetch them.");
      return tapeDesk();
    }
  }
  if (k === "booth") {
    if (key === "receiver") return boothCall();
    if (key === "phonebook") return info("Phone book", "Thin. Few households have their own phone; the waiting list is many years long. Most of the district makes its calls from here, with a queue outside.");
    if (key === "scratch") return info("Scratches", "Initials in a heart. Underneath, scratched with a key: a question about the Party, half rubbed out. Someone tried to remove it. Someone else made it deeper again.");
  }
  if (k === "litfass") {
    const ps = postersFor(turn());
    if (key.startsWith("poster")) { const p = ps[+key.slice(6)]; return info(p.lab.replace("Poster: ", ""), `<span class="mono">${esc(p.t.replace(/\n/g, " "))}</span>\n\n${esc(p.info)}`); }
    if (key === "note") {
      const c = S.case; if (!c) return info("A typed note", "Gone. Someone tore it down.");
      if (S.used.litnote) return info("A typed note", "You already took it.");
      S.used.litnote = 1; const hid = ["tw", "paper", "place"].find(x => !c.shown.includes(x));
      if (hid) c.shown.push(hid);
      save(); refresh(); return info("A typed note", `Pinned over a circus poster. The same words as your case: ‘${esc(INCIDENTS[c.tmpl].t)}’.\n\nNew clue: ${esc(clueText(c, hid || "tw"))}`, `<p class="note">The case file now shows this clue too.</p>`);
    }
  }
}
// Controleronde: binnen in 1992. Geen afluisteren, geen Hausbuch, geen Bückware, geen KW: wat er staat, en wat er veranderd is.
// [kop, tekst, noot] of null (dan geldt wat er altijd gold: de eigen flat, de brievenbussen, de telefooncel).
function civInside(k, key) {
  if (k === "stairs") {
    if (key === "junction") return ["Junction box", "The lid has been screwed back on with four new screws. Somebody was thorough, or somebody wanted to be sure."];
    if (key === "hausbuch") return ["Hausbuch", "The hook where the Hausbuch hung is empty. Nobody has asked where the book went."];
    if (key === "kw") return ["Third floor, left", "There is a doormat now, and a name by the bell that you don't know. The flat smells of somebody's supper. You stand on the landing a little longer than a stranger would."];
  }
  if (k === "kneipe") {
    if (key === "barman") return ["The barman", "He polishes a glass that is already clean. ‘What'll it be?’ He doesn't call anybody comrade any more, and he doesn't tell you anything either."];
    if (key === "table1" || key === "table2") return ["At the table", "They are talking about the rent, about the Treuhand, and about a cousin who has already been to Majorca. Nobody lowers their voice. You notice that you are still listening for the moment when they do."];
    if (key === "note") return ["Notice", "‘Room to let, 480 DM without heating.’ ‘Wanted: work, anything.’ ‘For sale: Trabant 601, runs. 300 DM or best offer.’"];
    if (key === "wc") return ["The toilet", "The cistern is empty and the lock has been mended. You checked anyway."];
  }
  if (k === "kaufhalle") {
    if (key === "shelves") return ["Shelves", rand(["Six kinds of yoghurt, four kinds of coffee, bananas by the crate. The Spreewald gherkins are back on the bottom shelf, after a year away.", "Everything is there, and everything has a price in D-Mark. An old woman is reading the price on a jar for the third time."]), "With the D-Mark, on 1 July 1990, Western goods filled the shelves almost overnight and most Eastern brands disappeared. Some of them came back."];
    if (key === "queue") return ["The queue", "The queue is four people long, and all four of them know what it is for."];
    if (key === "till") return ["The cashier", "She says the total, takes the note and counts the change into your hand. Nobody says anything under their breath."];
    if (key === "counter") return ["The counter", "There is nothing under the counter any more. It is all on top, with a price on it."];
    if (key === "sign") return ["Sign", "The sign says SONDERANGEBOT, special offer. It has said so every week this year."];
  }
  if (k === "booth" && key === "phonebook") return ["Phone book", "Still thin. Most households here are still waiting for a telephone, and the queue outside this box is the same queue."];
  return null;
}
function flatSearch(key) {
  const hb = S.homeBugs, L = { s_radio: "the radio", s_phone: "the telephone", s_socket: "the socket", s_lamp: "the ceiling lamp", s_pic: "the picture", s_oven: "the tiled stove", s_sofa: "the sofa" }[key];
  if (hb.found.includes(key)) return toast(`Already found: behind ${L}.`);
  if (!hb.spots.includes(key)) { if (!hb.searched.includes(key)) hb.searched.push(key); save(); sfx.click(); return toast(`Nothing behind ${L}.`); }
  hb.found.push(key); sfx.good(); save();
  const all = hb.spots.every(s => hb.found.includes(s)); if (all) medal("schweig");
  modal(`<div class="stamp">WANZE</div><h1>Found: ${esc(L)}</h1><div class="result">A microphone no bigger than a sugar cube, with a thin wire. Soviet make. You have installed hundreds of these. ${all ? "\n\nThat was the last one. You think." : "\n\nThere could be more."}</div>
    <div class="choices"><button class="ch" id="rm"><b>Remove it</b><span>Then they know that you know. (Rivalry Fuchs +8, suspicion +2)</span></button><button class="ch" id="lv"><b>Leave it and feed it</b><span>Talk loudly about loyalty at dinner. (Suspicion −5, conscience −1)</span></button></div>`, m => {
    m.querySelector("#rm").onclick = () => { closeModal(); applyE({ fu: 8, d: 2 }); save(); refresh(); interiorBadges(); };
    m.querySelector("#lv").onclick = () => { closeModal(); applyE({ d: -5, c: -1, fu: -3 }); save(); refresh(); interiorBadges(); };
  }, { lock: true });
}
function boothCall() {
  const cand = S.civ ? [] : S.people.filter(p => p.status === "vrij" && !p.secretIM && (evidence(p) || p.pages >= 15)).slice(0, 6);
  modal(`<div class="kicker">${S.civ ? "Phone box" : "20 Pfennig"}</div><h1>A call from the phone box</h1><div class="result">${S.civ ? "The line crackles the way it always did. Nobody is listening now, or nobody you would know." : "Nobody can trace a call from here. Probably."}</div>
    <div class="choices"><button class="ch" id="home" ${S.used.callHome ? "disabled" : ""}><b>Call home</b><span>‘I'll be late.’ Family +2.</span></button>
    ${cand.map(p => `<button class="ch" data-w="${p.id}" ${p.warned === S.t ? "disabled" : ""}><b>Warn ${esc(p.name)}, anonymously</b><span>‘Be careful. They are watching you.’ They become less defiant and harder to catch. Conscience +5, but it is a risk.</span></button>`).join("")}
    <button class="ch" id="no"><b>Hang up</b></button></div>`, m => {
    m.querySelector("#home").onclick = () => { S.used.callHome = 1; closeModal(); after(null, { fam: 2 }); toast(famL() === "your mother" ? "Your mother: ‘Again? I'll keep it warm.’" : "Katrin: ‘Again? Fine.’"); };
    m.querySelectorAll("[data-w]").forEach(b => b.onclick = () => { const p = P(b.dataset.w); p.warned = S.t; habit("tip", p); p.fear += 15; p.dis = Math.max(0, p.dis - 10); Object.keys(p.known).forEach(t => { if (p.known[t].s !== "zeker") delete p.known[t]; }); S.warned.push({ id: p.id, t: S.t }); addLog(p, "Received an anonymous warning call"); closeModal(); setEvCtx("an anonymous call from a phone box"); after(`<h1>Click</h1><div class="result">A short silence on the line. Then: ‘Who is this?’ You hang up.</div>`, { c: 5, d: R() < 0.5 - sk("geh") * 0.08 ? 4 : 0, ki: churchy(p) ? 3 : 0 }); setEvCtx(""); });
    m.querySelector("#no").onclick = closeModal;
  });
}

// ---------- informanten: Konspirative Wohnung „Linde“ ----------
// X2a: het oude Treff-menu (treffView) is weg. Treffs staan op de kalender en zijn gesprekken (net.js); de tafel hier
// toont het netwerk, met „Go to the Treff“ als er vandaag een is.
function kwList(el) { netView(el); }

// ---------- kantoor: prikbord, geldkistje, radio, krant ----------
function pinboardView(el) {
  const found = S.links.filter(l => l.found);
  // netwerken = groepen mensen die via gevonden draden aan elkaar hangen
  const adj = {}; found.forEach(l => { (adj[l.a] = adj[l.a] || []).push(l.b); (adj[l.b] = adj[l.b] || []).push(l.a); });
  const seen = new Set(), nets = [];
  Object.keys(adj).forEach(id => { if (seen.has(id)) return; const grp = [], st = [id]; seen.add(id); while (st.length) { const x = st.pop(); grp.push(x); adj[x].forEach(y => { if (!seen.has(y)) { seen.add(y); st.push(y); } }); } nets.push(grp); });
  nets.sort((a, b) => b.length - a.length);
  const open = found.filter(l => !l.pulled).length;
  const card = p => `<button class="pcard${p.complete ? " full" : ""}${!free(p) && p.status !== "im" ? " gone" : free(p) && evidence(p) ? " hot" : ""}" data-pid="${p.id}"><i class="pin"></i><b>${esc(p.fn)}<br>${esc(p.ln || "")}</b><small>${p.status === "im" ? `IM „${esc(p.code)}“` : !free(p) ? esc(STATUS_L[p.status] || p.status) : evidence(p) ? "can be arrested" : esc(Bd(p.home).name.split(" ")[0])}</small><em>${completion(p)}%</em></button>`;
  const row = l => { const a = P(l.a), b = P(l.b); return `<li class="thrrow"><span class="thr" style="background:${LINKS[l.k].col}"></span><span class="tx"><b>${esc(a.fn)}</b> ${esc(LINKS[l.k].l)} <b>${esc(b.fn)}</b>${(l.k === "affaire" || l.k === "schulden") ? ' <span class="tag amber">kompromat</span>' : ""}</span>${l.pulled ? '<span class="tag green">pulled</span>' : `<button class="mini" data-pull="${S.links.indexOf(l)}" ${S.mk < 1 ? "disabled" : ""}>Pull · 1 MP</button>`}</li>`; };
  const loose = S.people.filter(p => !p.secretIM && !adj[p.id] && Object.keys(p.known).length).sort((a, b) => completion(b) - completion(a)).slice(0, 9);
  el.innerHTML = `<div class="kicker">Pinboard · ${found.length} threads${open ? ` · <b>${open} not pulled</b>` : ""} · ${S.stats.complete || 0} files complete</div><h2>Connections</h2>
    <ul class="pinhelp"><li><b>Pull a thread</b> (1 MP): confirms what ties the two together. Often that is evidence.</li><li><b>Arrest one of them</b>: in interrogation they name everyone on their threads.</li><li><b>Affair or debt</b>: kompromat. Recruiting either of them is 12% more likely.</li></ul>
    ${nets.length ? nets.map((g, k) => { const ls = found.filter(l => g.includes(l.a)); return `<div class="net"><div class="kicker">Network ${k + 1} · ${g.length} people</div><div class="cards">${g.map(id => card(P(id))).join("")}</div><ul class="thrlist">${ls.map(row).join("")}</ul></div>`; }).join("") : `<p class="muted">No threads yet. Confirm traits (observe, bugs, informers) and threads appear by themselves.</p>`}
    ${loose.length ? `<div class="kicker">Files without threads</div><div class="cards">${loose.map(card).join("")}</div>` : ""}`;
  bindRows(el);
  el.querySelectorAll("[data-pull]").forEach(b => b.onclick = e => { e.stopPropagation(); pullThread(S.links[+b.dataset.pull]); });
}
function strongboxView(el) {
  world.setKassette(true); sfx.drawer();
  const ms = medals();
  el.innerHTML = `<div class="kicker">Strongbox · key on your keyring</div><h2>Strongbox</h2>
    <div class="kicker">Contents</div><ul class="traits">${Object.entries(INV).map(([k, [n, d]]) => `<li><b>${S.inv[k] || 0}×</b> ${esc(n)} <span class="muted small">· ${esc(d)}</span></li>`).join("")}</ul>
    <p class="muted small">Westgeld and coffee pay informers at a Treff (Konspirative Wohnung „Linde“, Lychener Straße 40), or buy a story on the street. New operative funds every January.</p>
    ${relicListHTML()}
    ${asservHTML()}
    <div class="kicker">Requisition · Abteilung 26 <small class="muted">· once a month, costs Favour</small></div>
    <div class="acts one">${REQ.map(q => { const ok = !S.used.req && q.ok(); return `<button class="act" data-rq="${q.k}" ${ok ? "" : "disabled"}><b>${esc(INV[q.k][0])} <em>Favour −${q.g}</em></b><span>${S.used.req ? "Already requisitioned this month." : esc(q.why())}</span></button>`; }).join("")}</div>
    <div class="kicker">What they may have on you</div><p class="who">Suspicion ${S.dossier}. ${S.dossier >= 60 ? "Personnel are asking questions." : S.dossier >= 35 ? "Somebody is keeping notes." : "Nothing you need to worry about. Yet."}${S.homeBugs && S.homeBugs.found.length < S.homeBugs.spots.length ? " Something is wrong at home." : ""}</p>
    <ul class="log">${S.ownLog.slice(-8).reverse().map(l => `<li>${esc(l)}</li>`).join("") || "<li>(nothing yet)</li>"}</ul>
    <div class="kicker">Decorations <small class="muted">· ${ms.length} of ${Object.keys(MEDALS).length}, over all games</small></div>
    <div class="medals">${Object.entries(MEDALS).map(([k, m]) => `<div class="md${ms.includes(k) ? "" : " off"}"><i style="background:${m.col}"></i><b>${ms.includes(k) ? esc(m.t) : "???"}</b><small>${esc(m.d)}</small></div>`).join("")}</div>
    <p class="muted small">Game no. ${S.seed % 100000}${S.mods.length ? " · " + S.mods.map(m => MODS[m].t).join(", ") : ""}</p>${chalHTML()}`;
  bindAsserv(el, () => strongboxView(el));
  el.querySelectorAll("[data-rq]").forEach(b => b.onclick = () => { const q = REQ.find(x => x.k === b.dataset.rq); if (S.used.req || !q.ok()) return; S.used.req = 1; invAdd(q.k); sfx.drawer(); after(`<h1>Requisitioned</h1><div class="result">A form in triplicate, a signature, a cardboard box. ${esc(INV[q.k][0])}: ${esc(INV[q.k][1])}.</div>`, { g: -q.g }); });
}
const REQ = [
  { k: "kas", g: 1, ok: () => true, why: () => "Record a Treff as kompromat, or replay an interrogation to catch your own mistake." },
  { k: "set", g: 5, ok: () => sk("tech") >= 1 && (S.inv.set || 0) < 3, why: () => sk("tech") < 1 ? "Needs Technique 1. The technicians don't hand sets to amateurs." : (S.inv.set || 0) >= 3 ? "Abteilung 26 has no more for you." : `One more bug or tap at a time (now ${bugCap()}).` },
  { k: "minox", g: 6, ok: () => S.rank >= 1 && !S.inv.minox, why: () => S.inv.minox ? "You already have one." : S.rank < 1 ? "For Oberleutnant and above." : "Every observation turns up at least two things." },
];
function radioTap() {
  const on = !world.__radio; world.__radio = on; world.setRadio(on); radioSound(on);
  if (!on) return toast("Radio off.");
  if (S.civ) return flash(`<h1>Radio</h1><div class="result">${turn().news && turn().news[0] ? esc(turn().news[0][1]) : "Music, then the traffic report. There is traffic now."}</div><p class="note">Tap the radio again to switch it off.</p>`);   // controleronde: 1992, geen verboden zender meer
  const T = turn(), w = T.news.find(n => n[0] === "RIAS" || n[0] === "ARD"), o = T.news.find(n => n[0] === "AK" || n[0] === "ND");
  const c = clip();
  if (c && !T.late) {
    let risk = "";
    if (!S.used.radio && S.fuchs >= 30 && R() < 0.25) { applyE({ d: 2 }); save(); refresh(); risk = `<p class="note">Fuchs walks past your open door, slows down and walks on. (Suspicion +2)</p>`; }
    S.used.radio = 1;
    return flash(`<h1>Radio Mauerblick</h1><div class="result"><span class="mono">88,8 MHz, West Berlin. You shouldn't, but everyone does.</span>\n\n‘${esc(rand(RADIO_INTRO))}’\n\n<b>${esc(c.head)}.</b> ${esc(c.sub)}${w ? `\n\n<i>Then the news, from RIAS:</i> ${esc(w[1])}` : ""}</div>${risk}<p class="note">Tap the radio again to switch it off.</p>`);
  }
  const line = w ? `<b>${esc(NEWS_SRC[w[0]])}</b> (you shouldn't, but everyone does): ${esc(w[1])}` : o ? `<b>Stimme der DDR:</b> ${esc(o[1])}` : `<b>DT64:</b> music, then the weather for Berlin. Cloudy.`;
  flash(`<h1>Radio</h1><div class="result">${line}</div><p class="note">Tap the radio again to switch it off.</p>`);
}
function newspaperTap() {
  if (readPaper("office")) return;   // spoor D · W6b: de krant (paper.js); hieronder de oude terugval
  const T = turn(), hol = HOL_T[T.key] || HOLIDAYS[monthOf(T)]; sfx.paper();
  modal(`<div class="kicker">${esc(T.label)} · on your desk</div><h1>Today's news</h1>${newsHTML(T) || "<p class='muted'>Plan figures, harvest figures, a delegation from Mozambique. Nothing you didn't know.</p>"}${hol ? `<div class="holi"><b>Calendar</b> ${esc(hol)}</div>` : ""}
    <p class="note">Neues Deutschland was the Party paper. What it left out was often more telling than what it printed. Everybody checked with West German TV in the evening.</p>
    <button class="next" id="nx">OK</button><button class="next ghost" id="hb">Handbook: what happened, what was allowed</button>`, m => { m.querySelector("#nx").onclick = closeModal; m.querySelector("#hb").onclick = () => handbook("kroniek", newspaperTap); });
}
// ---------- handboek: wat mocht wel/niet + kroniek ----------
function handbook(tab = "regels", back = null) {
  // het handboek is een eigen laag boven alles (js/book.js); de onderliggende modal blijft staan
  if (document.getElementById("book")) return;
  const upto = S && !S.over ? S.t : TURNS.length - 1;
  openBook({ start: tab === "kroniek" ? "kroniek" : "cover", upto, current: S && !S.over && turn() ? turn().key : null,
    RULES, CHRONICLE, TURNS, NEWS_SRC, CLIPS: (S && S.clips) || {}, SAT_SRC, esc, sound: () => sfx.paper() });
}


export { IX, setIX, INSIDE, enterInterior, interiorBadges, leaveInterior, postersFor, onInterior, flatSearch, boothCall, kwList, pinboardView, strongboxView, REQ, radioTap, newspaperTap, handbook };
