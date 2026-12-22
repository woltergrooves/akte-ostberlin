// ===================== Q5 · vrijheid buiten het boekje =====================
// Dingen die je zelf doet, zonder opdracht en zonder regel in het dagplan (besluit Sam 20 dec: zelf ontdekken; een echt vroeg
// einde mag, na duidelijke waarschuwingen). Alles lui in S.frei, geen saveversie.
//  · thuis: West-radio en -tv (radio, televisie), de losse tegel achter de kachel (wat je mee naar huis nam), de koffer (vlucht)
//  · kantoor: het Asservaten-vak in het kistje (één in beslag genomen ding per maand)
//  · persoonskaart, onderaan „Off the record“: waarschuwen, een blad zoekmaken, op eigen gezag melden
//  · dienstreis West: een pocket in de jaszak (westreise.js → westBook)
// Gevolgen lopen via Verdenking (S.dossier): bij 45 en 75 een waarschuwing (Dörre, Kessler), bij 100 eindigt het spel (rules.checkOver).
// Een vluchtpoging eindigt het spel altijd: gelukt of niet.
import { habit, readyN, readyOpt } from "./stijl.js";   // L4
import { nbOf } from "./leven.js";
import { S, R, rand, esc, save, turn, inbox, addLog, free, trLabel } from "./state.js";
import { TRAITS, fakeable } from "./data.js";
import { applyE, chips } from "./rules.js";
import { modal, closeModal, refresh, toast } from "./ui.js";
import { remember } from "./geheugen.js";
import { homeEra } from "./home.js";
import { today } from "./clock.js";
import { ticketRoute } from "./relics.js";   // L3

export const frei = () => { const f = S.frei = S.frei || {}; f.radio = f.radio || { n: 0 }; f.stash = f.stash || []; f.prot = f.prot || {}; f.gap = f.gap || []; f.den = f.den || []; f.lent = f.lent || []; f.warned = f.warned || 0; return f; };
const on = () => !!S && !S.civ && !S.over;
const card = (kicker, h, text, opts, extra = "") => modal(`<div class="kicker">${esc(kicker)}</div><h1>${esc(h)}</h1><div class="result">${text}</div>${extra}<div class="choices">${opts.map((o, i) => `<button class="ch" data-i="${i}" ${o.dis ? "disabled" : ""}><b>${esc(o.t)}</b>${o.d ? `<span>${esc(o.d)}</span>` : ""}</button>`).join("")}</div>`,
  m => m.querySelectorAll("[data-i]").forEach(b => b.onclick = () => { const o = opts[+b.dataset.i]; closeModal(); o.go && o.go(); }), { lock: true });
const done = (h, text, e) => { if (e) applyE(e); warnCheck(); save(); refresh(); modal(`<h1>${esc(h)}</h1><div class="result">${text}</div>${e ? chips(e) : ""}<button class="next" id="nx">OK</button>`, m => m.querySelector("#nx").onclick = closeModal); };

// ---------- waarschuwingen: twee, daarna is het aan jou ----------
// Q9: ook rules.checkOver roept dit aan, zodat elke bron van Verdenking waarschuwt (gesprekken deden dat niet). Wie in één klap over
// de 100 gaat zonder de laatste waarschuwing, krijgt die eerst: de hulp belooft er twee.
export function warnCheck() {
  if (!on()) return; const f = frei();
  if (S.dossier >= 100 && f.warned < 2) S.dossier = 90;
  if (S.dossier >= 75 && f.warned < 2) { f.warned = 2; S.freiDue = 2; }
  else if (S.dossier >= 45 && f.warned < 1) { f.warned = 1; S.freiDue = 1; }
}
export function freiCard() {
  const k = S.freiDue; if (!k) return; S.freiDue = 0; save();
  // Q9: wat hij bij de laatste waarschuwing beloofde (balance.js kesslerCovers)
  if (k === 3) return modal(`<div class="kicker">Kessler · seven in the morning</div><h1>The one thing</h1><div class="result">Two men from Hauptabteilung Kader und Schulung were waiting in the corridor, and now they are gone. Kessler is holding a receipt with your name on it.\n\n‘I told them you were acting on my instructions,’ he says. ‘It is in writing now, so from today it is true.’ He folds the receipt twice. ‘That was the one thing. There is no second one.’</div><p class="note"><b>Suspicion falls to ${S.dossier}</b>, Favour −25. At 100 nobody will stop them again.</p><button class="next" id="nx">Thank him</button>`, m => m.querySelector("#nx").onclick = closeModal, { lock: true });
  if (k === 1) return modal(`<div class="kicker">Parteiorganisation · a comradely word</div><h1>Dörre closes the door</h1><div class="result">‘Sit down, comrade. Nothing is written yet, and I would like it to stay that way.’ Dörre, the Party secretary of your unit, turns his pencil over twice before he goes on. ‘People have started to notice small things about you, and I have noticed that they notice.’\n\nHe does not say which things. He lets you count them yourself.</div><p class="note"><b>First warning.</b> Suspicion is at ${S.dossier}. What you do off the record adds to it. At 100 they come for you, and the game ends there.</p><button class="next" id="nx">‘Understood.’</button>`, m => m.querySelector("#nx").onclick = closeModal, { lock: true });
  modal(`<div class="kicker">Kessler · after hours</div><h1>One more thing</h1><div class="result">Kessler waits until the corridor is empty. ‘Hauptabteilung Kader und Schulung has asked for your file twice this month, and both times I sent it up as slowly as the rules allow. That is all I can do for you.’ He puts his cap on. ${S.lv === "strict" ? "‘There is nothing more I can sign for you, so give me nothing to sign.’" : "‘I can cover you once more, for one thing only, and I will not know which thing until it reaches my desk.’"}</div><p class="note"><b>Last warning.</b> Suspicion is at ${S.dossier}. At 100 the doorbell rings at five in the morning, and the game ends. Nobody will warn you again.</p><button class="next" id="nx">Say nothing</button>`, m => m.querySelector("#nx").onclick = closeModal, { lock: true });
}

// ---------- thuis: West-radio en -tv ----------
const WEST = { 1: "RIAS", 2: "RIAS", 3: "SFB" };
const HOMELINE = {
  m61: "Your mother does not look up from her darning. ‘Your father listened to London under a blanket,’ she says. ‘I still have the blanket.’",
  k62: "Katrin closes the window before she sits down beside you. Neither of you says the name of the station.",
  k76: "Katrin rocks the cot with one foot and listens with her eyes on the door. The baby sleeps through all of it.",
  k83: "Jens comes out of his room when he hears the jingle. He knows the tune of the station before the announcer names it.",
};
function westNews() { const T = turn(), w = (T.news || []).find(n => n[0] === "RIAS" || n[0] === "ARD"); return w ? w[1] : "The weather for both halves of the city, read as one forecast. Then dance music."; }
function eastNews() { const T = turn(), o = (T.news || []).find(n => n[0] === "AK" || n[0] === "ND"); return o ? o[1] : "Plan figures from the Bezirk, then the water levels of the Elbe."; }
// spoor D (W6a): media.js geeft een programma mee (show = { h, frame, body }) en hoort terug of het doorging (cb)
export function westTune(tv, show, cb) { return tune(tv, show, cb); }
function tune(tv, show, cb) {
  const f = frei(), e = homeEra(), d = today() && today().d;
  if (f.radio.d === d) { cb && cb(false); return done(tv ? "Television" : "The radio", `${show ? show.frame : ""}You have had the programmes from over there for today. Twice in one evening is a habit, and habits are what you look for in other people.`); }
  f.radio.d = d; f.radio.n++; habit("radio"); const first = f.radio.m !== S.t; f.radio.m = S.t;
  if (e === "k83" && f.radio.n >= 3) f.radio.jens = 1;
  const ev = { c: first ? 1 : 0 }; let risk = "";
  const p = 0.08 + (turn().key === "1961-sep" ? 0.1 : 0) + (S.homeBugs ? 0.12 : 0);
  if (R() < p) { ev.d = 3; risk = S.homeBugs ? "\n\nThe next morning the lamp in the hall hums for a second when you switch it on. It has never done that before." : "\n\nThe next morning Herr Pohl says on the stairs that the walls in this house carry the news very well."; }
  const blitz = turn().key === "1961-sep" ? "\n\nOn the roofs across the street the FDJ is turning aerials this week. They call the campaign ‘Blitz kontra NATO-Sender’, and the FDJ calls it a voluntary action." : "";
  cb && cb(true);
  if (show) return done(show.h, `${show.frame}<i>${esc(tv ? "You turn the sound down to a murmur first." : "You turn the dial a finger's width and keep your hand on it.")}</i>\n\n${esc(show.body)}\n\n${esc(HOMELINE[e] || "")}${esc(blitz)}${esc(risk)}`, ev);
  done(tv ? "Tagesschau, eight o'clock" : `${WEST[S.ch] || "RIAS"}, very quietly`, `<i>${esc(tv ? "The first programme from over there. The signature tune, a man in a tie." : "You turn the dial a finger's width and keep your hand on it.")}</i>\n\n${esc(westNews())}\n\n${esc(HOMELINE[e] || "")}${esc(blitz)}${esc(risk)}`, ev);
}
function radioHome(tv) {
  card(tv ? "At home · the television" : "At home · the radio", tv ? "The second aerial" : "The dial", esc(tv
    ? "The set is tuned to the first programme of East German television. Somebody has pointed the aerial a little to the west, and nobody in this flat admits to it. For a man in your service the Western channel is forbidden, at home as well."
    : "A Stern-Radio on the sideboard, tuned to Berliner Rundfunk. A finger's width to the left is the other Berlin. Half the house listens to it. For a man in your service it is forbidden, at home as well."), [
    { t: tv ? "Leave it on the DFF" : "Leave it where it is", d: "The news as it is meant to be heard.", go: () => done(tv ? "Aktuelle Kamera" : "Berliner Rundfunk", esc(eastNews())) },
    { t: tv ? "Switch over for the Tagesschau" : "Turn it to the other Berlin", d: "Quietly. Somebody may hear it all the same.", go: () => tune(tv) },
  ]);
}

// ---------- kantoor: Asservate (in beslag genomen, wacht op vernietiging) ----------
const ASSERV = {
  1: [["single", "an Elvis Presley single, ‘Wooden Heart’"], ["nylons", "a pair of nylons in a West Berlin wrapper"], ["stern", "a copy of ‘Stern’ with the Wall on the cover"], ["choc", "two bars of Sarotti chocolate"]],
  2: [["lp", "a Rolling Stones LP, ‘Black and Blue’"], ["spiegel", "a copy of ‘Der Spiegel’"], ["jeans", "a pair of Levi's, never worn"], ["biermann", "a cassette marked ‘Köln, 13.11.’"]],
  3: [["orwell", "a paperback of Orwell's ‘1984’"], ["walkman", "a Walkman with a Depeche Mode cassette in it"], ["grenzfall", "six stapled pages called ‘Grenzfall’"], ["bravo", "three issues of ‘Bravo’"]],
};
function asservNow() {
  const L = (ASSERV[S.ch] || []).filter(x => !(x[0] === "biermann" && ["1976-apr", "1976-jul", "1976-nov"].includes(turn().key)) && !(x[0] === "grenzfall" && turn().y < 1986));
  return L.length ? L[S.t % L.length] : null;
}
export function asservHTML() {
  if (!on()) return ""; const f = frei(), a = asservNow(); if (!a) return "";
  const took = f.took === S.t;
  return `<div class="kicker">Asservate <small class="muted">· confiscated, waiting to be destroyed</small></div><p class="muted small">${took ? "The shelf is empty. The list still says one item." : `This month: ${esc(a[1])}. It is on a list, and the list is checked when somebody remembers to.`}</p>${took ? "" : `<div class="acts one"><button class="act" id="asvTake"><b>Put it in your briefcase</b><span>Nobody is looking. Somebody may count.</span></button></div>`}`;
}
export function bindAsserv(el, redraw) {
  const b = el.querySelector("#asvTake"); if (!b) return;
  b.onclick = () => { const f = frei(), a = asservNow(); f.took = S.t; f.stash.push({ k: a[0], n: a[1], t: S.t, src: "asv" }); habit("stash"); f.count = S.t; applyE({ c: -1 }); save(); refresh(); toast("It is in your briefcase. At home there is a loose tile behind the stove."); redraw && redraw(); };
}
// dienstreis West: een pocket in de jaszak (controle Friedrichstraße bij terugkomst)
export function westBook(v76) {
  const f = frei(); f.stash.push({ k: "book", n: v76 ? "a paperback of Biermann's ‘Die Drahtharfe’" : "a paperback of Orwell's ‘1984’", t: S.t, src: "west" }); f.ctrl = 1; save();
}
export function westControl() {   // westreise.back(): één keer, als er iets in de jaszak zit
  const f = frei(); if (!f.ctrl) return null; f.ctrl = 0;
  if (R() < 0.3) { const i = f.stash.findIndex(x => x.src === "west"); if (i >= 0) f.stash.splice(i, 1); applyE({ d: 8, g: -3 }); warnCheck(); save(); return "At the control in Friedrichstraße the customs officer asks you to open your coat. He reads the title, then your pass, then the title again. The book stays on his table, and your name goes on a form. (Suspicion +8, Favour −3)"; }
  return "At the control in Friedrichstraße the guard looks at your pass and not at your coat. The book is lies warm against your ribs all the way home.";
}

// ---------- thuis: de losse tegel achter de kachel ----------
function stashCard() {
  const f = frei(), e = homeEra();
  if (!f.stash.length) return false;
  const it = f.stash[0], fam = e === "m61" ? "your mother" : e === "k83" ? "Katrin and Jens" : "Katrin";
  const house = S.people.filter(q => q.home === "kollwitz" && free(q) && q.status === "vrij" && !q.family);
  card("At home · behind the stove", "The loose tile", esc(`Behind the third tile from the wall there is room for a hand. In it: ${f.stash.map(x => x.n).join("; ")}.\n\nYou are holding ${it.n}.`), [
    { t: `Give it to ${fam}`, d: "Family +3. It will be seen, heard or worn.", go: () => { f.stash.shift(); done("At the table", esc(e === "m61" ? "Your mother turns it over twice and asks no question at all. She puts it in the drawer with the good tablecloth, and that is where it stays." : e === "k83" ? "Jens looks at it, then at you, then at his mother. ‘Where is it from?’ he asks. ‘From work,’ you say, and all three of you hear how that sounds." : "Katrin holds it for a long moment. ‘I won't ask,’ she says. She does not ask, and she does not give it back."), { fam: 3, d: R() < 0.2 ? 2 : 0 }); } },
    { t: "Pass it down the stairs", d: house.length ? "Leave it at a neighbour's door. They will know who." : "Nobody in the house you could give it to.", dis: !house.length, go: () => { const p = rand(house); f.stash.shift(); remember(p, "favour"); addLog(p, "Found something on the doormat"); f.lent.push({ pid: p.id, t: S.t }); done("On the doormat", esc(`You leave it outside the door of ${p.name}, wrapped in yesterday's Neues Deutschland. The next day they hold the front door open for you a second longer than they need to.`), { c: 2 }); } },
    { t: "Burn it in the stove", d: "Then it was never here.", go: () => { f.stash.shift(); done("The stove", "It burns badly and smells for an hour. You open the window, and you tell nobody why."); } },
    { t: "Put it back", go: () => { } },
  ]);
  return true;
}

// ---------- thuis: de koffer (vlucht) ----------
const ROUTE = {
  "1961-aug": { p: 60, h: "The wire", t: "The wire at the sector border is a few days old, and in places it is only knee-high. On the fifteenth a Bereitschaftspolizist jumped it at the corner of Bernauer Straße, in uniform, and a photographer was there. Since then the posts stand in pairs." },
  "1961-sep": { p: 40, h: "A window in Bernauer Straße", t: "The houses in Bernauer Straße stand in the East and their pavement lies in the West. The doors and the ground-floor windows are bricked up now. The upper floors are not, and the fire brigade over there holds out a sheet. Not everybody lands on it." },
  "1961-okt": { p: 20, h: "The last windows", t: "They have been clearing the border houses one by one, and each window is bricked up as soon as its flat is empty. You know which stairwells are still open, because the lists cross your desk." },
  "1962-jan": { p: 25, h: "A borrowed passport", t: "Students from the other side bring foreign passports through Friedrichstraße for people who look a little like the photograph. Your service knows the trick and is learning the faces. You will need Westgeld for the clothes and the fare, and it has to be soon.", dm: 1 },
  "1989-aug": { p: 45, h: "Lake Balaton", t: "A holiday in Hungary, with Kessler's signature on the leave form. From the lake it is a night's drive to the Austrian border. The Hungarians have cut their own fence, but their guards still send some people back, and your people are on the camping sites taking number plates." },
  "1989-sep": { p: 75, h: "The Hungarian border", t: "Since the night of the tenth the Hungarians let everybody from the GDR through to Austria. Thousands have gone in days. A man with your Dienstausweis first has to get out of the country without anybody asking where he is going." },
  "1989-okt": { p: 15, h: "The closed road south", t: "On the third they stopped travel to Czechoslovakia without a visa, and that was the road to Prague and to Hungary. The trains from Prague roll through Dresden with the blinds down, and at the station people try to climb aboard. What is left is the green border in the Erzgebirge, at night." },
  "1989-nov4": { p: 85, h: "Through Czechoslovakia", t: "Since the third of November anybody can cross into Czechoslovakia and on to Bavaria with nothing but an identity card. The trains are full. Nobody at the border is looking for anybody any more, except perhaps for people like you." },
};
const END = {
  ok: {
    1: (fam) => ["On the other side", `You do not remember the last ten metres. In the West a policeman gives you a cigarette, and at Marienfelde men from three services ask you the same questions for a month. In East Berlin a court sentences you in your absence, for desertion. ${fam ? "" : "Your mother is questioned for two days and keeps the flat. Katrin does not answer your letter. "}You work in a printing shop in Wedding, and on Sundays you climb the wooden platform in Bernauer Straße and look east over the roofs. Thomas is still on the other side of it.`],
    2: (fam) => ["Hamburg-Altona", fam ? "Katrin sits in the staff compartment with the baby on her lap and a cleaner's bucket between her feet. Nobody looks at a woman with a bucket. In Hamburg you give yourself up to a policeman, who has to look up what to do with you. Men from three services question you for five weeks. In East Berlin a court sentences you in your absence, for desertion. You find work in a railway workshop, and every evening at ten you hear the night train leave for Berlin." : "You carry a lantern from Friedrichstraße to Hamburg, and nobody asks you what it is for. There you give yourself up to a policeman, who has to look up what to do with you. In East Berlin a court sentences you in your absence, for desertion. Katrin is questioned for three days and moves to her sister's with the baby. You find work in a railway workshop, and every evening at ten you hear the night train leave for Berlin."],
    3: (fam) => ["Out", fam ? "Katrin drives and Jens sleeps on the back seat between the bags. In the reception camp at Gießen you write down everything you know, and it takes them three weeks to read it. In East Berlin you are charged with desertion, and before the trial there is no country left to hold it. You watch the ninth of November on a television in a camp canteen, among people who have no idea who you were." : "You go alone, with one bag. In the reception camp at Gießen you write down everything you know, and it takes them three weeks to read it. Katrin is questioned twice and then left alone, because by then there are bigger worries. You watch the ninth of November on a television in a camp canteen. Jens rings you in December, and for a long time he says nothing."],
  },
  bad: {
    1: () => ["Now you are the file", "They are waiting where you thought nobody would stand, because you taught two of them where to stand. A court needs one morning. For an officer of the Ministry it is not Republikflucht, it is desertion. You count the next eight years in Bautzen II, and your name is taken out of every list you ever signed."],
    2: () => ["Now you are the file", "The colleague at the side door has your photograph in his pocket. He was given it on Tuesday. He asks you, very politely, to put down the lantern. For an officer of the Ministry it is not Republikflucht, it is desertion, and the court needs one morning. In Bautzen II you are given a number and a blanket. Katrin has to sign for your civilian clothes, and she has to sign twice, because there is a carbon."],
    3: () => ["Now you are the file", "They stop you before the border, politely, with your own leave form in their hands. In Hohenschönhausen they ask you the questions you asked other people, in the order you would have asked them. In the building people remember a rumour from 1981 about a Hauptmann of the HV A. Then the country changes, and in December nobody can find the man who holds your file. You walk out in the clothes you came in."],
  },
};
function caseCard() {
  const f = frei(), r = ROUTE[turn().key] || ticketRoute(), e = homeEra(), hasFam = e !== "m61";
  if (!r) return card("At home · on top of the wardrobe", "The suitcase", esc(S.ch === 1 ? "Your father's cardboard suitcase, with a strap. Every way out you can think of is already in a report, and you have read the reports. You lift it down, and you put it back." : turn().key === "1989-nov" ? "The suitcase from Ahlbeck. Since the ninth you could carry it across Bornholmer Straße in daylight, and nobody would ask what was in it. You leave it where it is." : `The suitcase from the honeymoon at Ahlbeck. From here there is no way out that is not a border, and you know how those are kept. A man like you gets across only if the Service sends him itself.${S.ch === 3 ? " In the building there is a rumour about a Hauptmann of the HV A in 1981. Nobody tells it twice." : ""}`), [readyOpt(done), { t: "Put it back" }].filter(Boolean));
  let p = r.p + readyN() * 7 - (S.dossier >= 50 ? 15 : 0) - (S.homeBugs ? 20 : 0) - (S.fuchs >= 40 ? 10 : 0) - (S.ch === 3 && S.gunst < 40 ? 15 : 0);
  const noDm = r.dm && !((S.inv.dm || 0) >= r.dm);
  const go = (fam) => { const q = Math.max(5, Math.min(90, p - (fam ? 10 : 0))); card("There is no way back from this", fam ? "Tonight, all of you" : "Tonight, alone", esc(`${r.t}\n\nYou reckon your chances at about ${q} in 100. If it fails they take you, and if it works you are gone.`), [
      { t: "Go", d: "The game ends tonight, one way or the other.", go: () => { if (r.dm) S.inv.dm -= r.dm; if (r.relic) (S.relU = S.relU || {}).ticket = S.ch; const ok = R() * 100 < q; const T = (ok ? END.ok : END.bad)[S.ch](fam); f.end = { id: ok ? "overgelopen" : "gearresteerd", h: T[0], t: T[1] }; f.fled = { ok, fam, key: turn().key }; save(); import("./ending.js").then(m => m.finish(f.end.id)); } },
      { t: "Not tonight", d: "Put the suitcase back.", go: () => { } }], `<p class="note"><b>This cannot be undone.</b> Whatever happens, your service ends here and so does the game.</p>`); };
  const famOk = hasFam && S.gezin >= 50;
  card("At home · on top of the wardrobe", r.h, esc(`${S.ch === 1 ? "Your father's cardboard suitcase, with a strap." : "The suitcase from the honeymoon at Ahlbeck."} You lift it down and it weighs nothing.\n\n${r.t}${S.ch === 3 ? "\n\nIn the building there is a rumour about a Hauptmann of the HV A in 1981. Nobody tells it twice." : ""}`), [
    { t: "Go alone", d: noDm ? "You need Westgeld for the passport." : hasFam ? "They will be questioned. They will stay." : "Your mother stays behind.", dis: noDm, go: () => go(false) },
    ...(hasFam ? [{ t: e === "k83" ? "Take Katrin and Jens" : "Ask Katrin to come", d: famOk ? "Slower, and three faces instead of one." : "She would not come. Not as things are between you.", dis: !famOk || noDm, go: () => go(true) }] : []),
    ...[readyOpt(done)].filter(Boolean), { t: "Put it back", d: "Nobody saw you lift it down.", go: () => { } },
  ], `<p class="note">A flight ends the game, whether it works or not.</p>`);
}

// thuis (interior.js): geeft true als de tik hier is afgehandeld
export function homeFrei(key) {
  if (!on()) return false;
  if (key === "s_radio") { radioHome(false); return true; }
  if (key === "s_tv") { radioHome(true); return true; }
  if (key === "s_oven") return stashCard();
  if (key === "s_case") { caseCard(); return true; }
  return false;
}

// ---------- persoonskaart: „Off the record“ ----------
const heavy = p => Object.keys(p.known || {}).filter(t => TRAITS[t] && ((TRAITS[t].sev || 0) > 0 || (TRAITS[t].dis || 0) >= 10) && p.known[t].s !== "tegen").sort((a, b) => (TRAITS[b].sev || 0) - (TRAITS[a].sev || 0));
export function offRecordHTML(p) {
  if (!on() || !free(p) || p.status !== "vrij" || p.family || p.secretIM) return "";
  const f = frei(), h = heavy(p), did = f.prot[p.id] || {};
  const fake = fakeable(S.ch).find(t => !p.known[t]);
  const row = (id, t, d, dis) => `<button class="act" data-fr="${id}" ${dis ? "disabled" : ""}><b>${t} <em>free</em></b><span>${d}</span></button>`;
  return `<details class="ibt fold"><summary><span>Off the record</span></summary><p class="muted small">Nothing here is in the Dienstbuch, and nobody has asked you to do any of it.</p><div class="acts">
    ${row("word", "A word on the stairs", did.word ? "You have said it once. Twice is a pattern." : h.length ? "Tell them, in passing, that somebody is reading along." : "You know nothing they would need warning about.", did.word || !h.length)}
    ${row("page", "Mislay a page", did.page ? "One page is an accident." : h.length ? `Take ‘${esc(trLabel(h[0]))}’ out of the file.` : "There is nothing in the file worth losing.", did.page || !h.length)}
    ${row("den", "Report on your own account", did.den ? "Your name is already on one Vermerk about them." : fake ? `Write a Vermerk: ‘${esc(trLabel(fake))}’. No source but you.` : "There is nothing left to add.", did.den || !fake)}
  </div></details>`;
}
export function bindOffRecord(el, p, redraw) {
  el.querySelectorAll("[data-fr]").forEach(b => b.onclick = () => {
    const f = frei(), k = b.dataset.fr, did = f.prot[p.id] = f.prot[p.id] || {}, h = heavy(p);
    if (k === "word") {
      did.word = 1; habit("tip", p); const snitch = p.role === "mole" || p.haxx || p.status === "im" || !!nbOf(p);   // L1: ook wie voor een ander bericht
      remember(p, "favour"); p.wary = true; addLog(p, "A word on the stairs (not on file)");
      if (snitch) return done("A word on the stairs", esc(`${p.name} listens without moving a muscle and thanks you very correctly. Two days later the conversation is on somebody's desk, in better sentences than you used.`), { c: 3, d: 12 });
      const seen = R() < 0.12;
      done("A word on the stairs", esc(`You say it between the second floor and the first, without stopping: that letters are sometimes read twice. ${p.name} goes on down the stairs as if you had mentioned the weather. After that their post gets very dull.${seen ? "\n\nHerr Pohl's door closes a moment after you pass it." : ""}`), { c: 3, d: seen ? 4 : 0 });
    } else if (k === "page") {
      did.page = 1; habit("page", p); const t = h[0]; f.gap.push({ pid: p.id, tr: t, k: p.known[t], t: S.t }); delete p.known[t]; p.pages = Math.max(0, (p.pages || 0) - 4); addLog(p, "A page is missing from the file");
      done("Mislay a page", esc(`The page goes into your briefcase between two newspapers, and at home into the stove. In your file ${p.name} is now a little less interesting. Abteilung XII keeps its own index cards, and those do not burn.`), { c: 2 });
    } else if (k === "den") {
      const t = fakeable(S.ch).find(x => !p.known[x]); did.den = 1; habit("den"); const truth = (p.traits || []).includes(t);
      p.known[t] = { s: "zeker", src: "own", w: "your own Vermerk" }; p.pages = (p.pages || 0) + 3; remember(p, "denT"); f.den.push({ pid: p.id, tr: t, t: S.t, truth }); addLog(p, "Vermerk on your own account");
      done("A Vermerk", esc(`Half a page, typed by you, with no source named: ${trLabel(t)}. Kessler initials it without a question, because it has your signature. ${p.name} does not know yet.`), { g: 3, c: -6 });
    }
    redraw && redraw();
  });
}

// ---------- maandtik (turn.startTurn) ----------
export function freiMonth() {
  if (!on() || !S.frei) return; const f = frei(), e = {};
  // de Asservaten-lijst wordt nageteld
  if (f.count != null && f.count < S.t) { if (R() < 0.3) { e.d = (e.d || 0) + 5; inbox("dienst", "Asservate: the list is one short", "The evidence shelf was counted on the first of the month. One item on the list is not on the shelf. Everybody with a key has been asked to think about it. You have a key.") ; } f.count = null; }
  // een blad dat zoek is: Abteilung XII heeft een eigen kaart
  f.gap = f.gap.filter(g => { if (g.t >= S.t) return true; const p = S.people.find(q => q.id === g.pid); if (p && R() < 0.3) { p.known[g.tr] = g.k || { s: "zeker" }; e.d = (e.d || 0) + 6; inbox("dienst", "Abteilung XII: card and file disagree", `The central index holds an entry on ${p.name} that your file no longer contains. The page has been restored from the Bezirk's duplicate. Abteilung XII asks, for its records, how a page leaves a file.`, p.id); } return false; });
  // wat je onder de tegel bewaart, als er meegeluisterd of gezocht wordt
  if (f.stash.length && (S.homeBugs || S.dossier >= 60) && R() < 0.35) { const n = f.stash.length; f.stash = []; e.d = (e.d || 0) + 5 * n; inbox("dienst", "The tile behind the stove", "When you come home the third tile sits straight for the first time in years. The space behind it is empty and has been dusted. Nothing else in the flat has been touched, and that is the message."); }
  // een buur die iets op de mat vond, praat
  f.lent = f.lent.filter(l => { if (l.t >= S.t) return true; const p = S.people.find(q => q.id === l.pid); if (p && R() < 0.15) { e.d = (e.d || 0) + 4; inbox("dienst", "Talk in the house", `${p.name} has told somebody in the queue about a present on the doormat, and who must have left it. It was meant kindly. The ABV wrote it down kindly.`, p.id); } return false; });
  // wat er van je Vermerk kwam
  f.den.forEach(d => { if (d.told || d.t >= S.t) return; d.told = 1; const p = S.people.find(q => q.id === d.pid); if (!p) return; inbox("dienst", `What came of it: ${p.name}`, d.truth ? `Your Vermerk on ${p.name} has been confirmed by a second source. A Vorgang has been opened under another officer's name. Your half page is the first sheet in it.` : `Nobody has confirmed your Vermerk on ${p.name}, and nobody has to. ${p.name} was called in to the Kaderabteilung at work and came out without the promotion. On the stairs they greet you as before, because they do not know.`, p.id); });
  // Jens en het deuntje
  if (f.radio.jens === 1 && R() < 0.4) { f.radio.jens = 2; e.d = (e.d || 0) + 3; e.fam = (e.fam || 0) - 2; inbox("gezin", "A question at school", "Jens's teacher asked the class what they see on the screen just before the evening news at home. Jens described the Western clock, in detail, and then noticed the room had gone quiet. Katrin has been asked to come in on Thursday."); }
  if (Object.keys(e).length) { applyE(e); warnCheck(); }
}

// ---------- tussenstuk / eindscherm ----------
export function freiLines() {
  if (!S.frei) return []; const f = frei(), o = [], nm = id => { const p = S.people.find(q => q.id === id); return p ? p.name : null; };
  const w = Object.keys(f.prot).filter(id => f.prot[id].word).map(nm).filter(Boolean), d = f.den.map(x => nm(x.pid)).filter(Boolean);
  if (w.length) o.push(`${w[0]}${w.length > 1 ? ` and ${w.length - 1} other${w.length > 2 ? "s" : ""}` : ""} never learned who spoke to them on the stairs. It is not in any file, so it cannot be proved, not even by you.`);
  if (d.length) o.push(`Your Vermerk on ${d[0]} is still in the archive, with your signature and no source.${d.length > 1 ? ` So are ${d.length - 1} more.` : ""}`);
  return o;
}
