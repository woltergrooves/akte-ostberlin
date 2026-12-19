// ===================== W2a: THUIS (W2-X3-OPZET.md) =====================
// De eigen flat in de Kollwitzstraße per tijdvak, wat er op tafel staat, en het avondeten als kort gesprek.
// Wie aan tafel zit: 1961 tot de bruiloft je moeder · daarna Katrin · Akte II Katrin en Jens (baby, geb. nov. 1975)
// · Akte III Katrin en Jens · 1992 Katrin en Jens (16). Staat: S.homeL = { used: [ids] } (lui, geen saveversie).
import { monthOf } from "./data.js";
import { famL, clockOn, nextDay, today } from "./clock.js";
import { talk } from "./talk.js";
import { awayNow } from "./clash.js";
import { applyE, chips, openEvent } from "./rules.js";
import { IX, enterInterior } from "./interior.js";
import { sfx } from "./audio.js";
import { S, esc, save, turn } from "./state.js";
import { closeModal, closeSheet, modal, refresh, toast } from "./ui.js";
import { holdFor } from "./scene.js";
import { deskItems } from "./dienstbuch.js";

export function homeEra() {
  if (S.civ || S.ch >= 4) return "k92";
  if (S.ch === 3) return "k83";
  if (S.ch === 2) return "k76";
  return famL() === "your mother" ? "m61" : "k62";
}
const H = () => (S.homeL = (S.homeL && S.homeL.used) ? S.homeL : { used: [] });   // niet S.home: dat is de vlag van *Go home early* (rules.js)

// ---------- de tafel ----------
// items = wat de 3D-tafel toont (interiors.js `tableTop`), line = de eerste regel van het avondeten
export function tableFor() {
  const T = turn(), y = T.y, m = monthOf(T), dy = today(), md = dy ? dy.d.slice(5) : "", era = homeEra();
  if (awayNow()) return { items: ["plate1", "bread"], line: `${famL()} ${S.ch === 1 ? "is" : "are"} at her sister's in Köpenick. You eat standing up, at the window, and the bread is two days old.` };   // W2d
  if (S.gezin < 30) return era === "m61"
    ? { items: ["plate1", "pot"], line: "Your mother has gone to bed early. Your plate is on the stove, under another plate to keep it warm." }
    : { items: ["plate1", "bread"], line: "There is one plate on the table and a note beside it: ‘The bread is in the bread bin. K.’" };
  if (md === "12-24" || md === "12-25" || md === "12-26") {
    if (y <= 1962) return { items: ["plates", "fish", "candle", "bottle"], line: "It is carp for Christmas, as it is every year. The fish swam in the bathtub until yesterday." };
    if (y <= 1977) return { items: ["plates", "goose", "candle", "fruitO"], line: "There are Cuban oranges on the table. They are green on the outside and nobody minds." };
    if (y < 1989) return { items: ["plates", "goose", "candle", "cake"], line: "There is no parcel from the West under this tree. An officer's family is not encouraged to receive one." };
    return { items: ["plates", "goose", "candle", "fruitY"], line: "There are bananas on the Christmas table. Nobody remarks on them any more." };
  }
  if (md === "12-31") return { items: ["plates", "bottle", "cake"], line: "There are Pfannkuchen for New Year's Eve. One of them is filled with mustard, as a joke." };
  if (era === "m61") return m >= 11
    ? { items: ["plates", "pot", "bread"], line: "Your mother has made cabbage rolls. The kitchen smells of them, and the stairwell does as well." }
    : { items: ["plates", "pot", "bread"], line: "Supper is fried potatoes and a slice of brawn. Your mother eats standing up, as she always does." };
  if (era === "k62") return { items: ["plates", "bread", "sausage", "jar"], line: "It is Abendbrot: bread, Jagdwurst, a little cheese and a jar of Spreewald gherkins." };
  if (era === "k76") {
    if (y === 1977 && m >= 8) return { items: ["plates", "bread", "coffee"], line: "There is a new silver packet of coffee on the table. The label says it is fifty-one per cent coffee." };
    return { items: ["plates", "bread", "sausage", "bottleM"], line: "It is bread and Teewurst, and there is a bottle of milk for the baby on the table." };
  }
  if (era === "k83") return m === 10 && y === 1989
    ? { items: ["plates", "bread"], line: "Nobody has really cooked tonight. The radio is on, and all three of you are listening to it." }
    : { items: ["plates", "pot", "bottle"], line: "It is Jägerschnitzel with macaroni and tomato sauce. That is Jens's favourite, so somebody wants something." };
  return { items: ["plates", "pizza", "fruitY"], line: "There is a frozen pizza from the West and a bunch of bananas. Jens doesn't even look at the bananas any more." };
}

// ---------- wat je ziet als je thuis op iets tikt ----------
export function homeInfo(key) {
  const e = homeEra(), old = e === "m61" || e === "k62";
  return ({
    s_pic: old ? "A photograph of your father in his railway uniform. It was taken in 1938, and your mother dusts it every Saturday." : "The Baltic at Ahlbeck. You went there on your honeymoon in 1962.",
    s_oven: e === "m61" ? "The tiled stove is still warm. Every morning somebody carries coal up from the cellar, and this morning it was you." : e === "k83" ? "The tiled stove is still warm. Every morning somebody carries coal up from the cellar, and today it was Jens." : "The tiled stove is still warm. Every morning somebody carries coal up from the cellar, and today it was Katrin.",
    s_lamp: old ? "The ceiling lamp has a silk shade with a fringe. It belonged to your grandmother." : "A ceiling lamp from the Centrum department store. Katrin hates it.",
    s_cot: "Jens is asleep in the cot by the window. He sleeps through the trams and he wakes up when you come in.",
    s_tv: e === "k92" ? "The television has a remote control now. Jens keeps it in his pocket." : "The television is tuned to the first programme of the DFF. Somebody has moved the aerial, and you don't ask who.",
  })[key] || null;
}

// ---------- avondeten: één onderwerp per avond ----------
const MUM = { n: "Your mother", fig: "fig_burgeres", key: 0xf0e0c0 };
const KAT = { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff };
const JENS = { n: "Jens", fig: "fig_burger", key: 0xf8e0a0, kid: true };
const JENS92 = { n: "Jens", fig: "fig_burger", key: 0xf8e0a0, teen: true };
const ym = () => { const T = turn(); return T.y * 100 + monthOf(T); };
// elk onderwerp: { id, era, if?, cast, lines, opts:[{t, say?, v?, end}], ends: { key: { e, r } } }
const TOPICS = [
  // ── 1961, bij je moeder ──
  { id: "wall61", era: "m61", cast: { m: MUM }, lines: [
    { who: "m", t: "They have bricked up the windows on the Bernauer Straße. I saw it from the tram this morning." },
    { who: "m", t: "Tell me it is only for a while. You work for them, so you must know." }],
    opts: [{ t: "‘It protects the peace.’", say: "It is there to protect the peace, Mother.", end: "line" }, { t: "‘I know as much as you do.’", say: "I don't know any more about it than you do.", end: "honest" }, { t: "Tell her to eat.", say: "Your soup is getting cold.", end: "soup" }],
    ends: { line: { e: { fam: -1, c: -1 }, r: "She nods as if you had said something about the weather. Then she clears the plates away before you have finished." }, honest: { e: { fam: 1, c: 1 }, r: "She looks at you for a long time. ‘Then you know nothing at all,’ she says. It doesn't sound like a reproach." }, soup: { e: {}, r: "You both eat your soup. The tram goes past outside, and for a moment the spoons rattle in the drawer." } } },
  { id: "plate61", era: "m61", if: S => S.flags.thomasRep61, cast: { m: MUM }, lines: [
    { who: "nar", t: "There are three plates on the table. Thomas is in prison, and your mother has laid a place for him anyway." },
    { who: "m", t: "Don't look at me like that. If he comes back, he shouldn't find an empty table." }],
    opts: [{ t: "Clear his plate away.", end: "clear" }, { v: "schweigen", t: "Leave it where it is.", end: "leave" }],
    ends: { clear: { e: { fam: -2, c: -1 }, r: "You put the plate back in the cupboard. The next evening it is on the table again, and you leave it there." }, leave: { e: { fam: 1, c: 1 }, r: "Nobody says anything more. Afterwards your mother washes three plates, one of them clean." } } },
  { id: "coal61", era: "m61", cast: { m: MUM }, lines: [
    { who: "m", t: "The coal man came today, but he only brought half the order. He says the rest will come in November." },
    { who: "m", t: "You could ask somebody at your office. A place like that must have plenty of coal." }],
    opts: [{ t: "‘I'll ask.’", say: "I'll ask somebody tomorrow.", end: "ask" }, { t: "‘Everybody waits.’", say: "Everybody has to wait, so we wait as well.", end: "wait" }],
    ends: { ask: { e: { fam: 2, c: -1, g: -1 }, r: "Kessler arranges it with one phone call. The coal arrives on Thursday, and the neighbours watch it being carried upstairs." }, wait: { e: { c: 1 }, r: "Your mother puts on a second cardigan. ‘In the war we had less,’ she says, and she means it kindly." } } },
  { id: "cover61", era: "m61", cast: { m: MUM }, lines: [
    { who: "m", t: "The woman from the ground floor asked me today what exactly you do all day. I didn't know what to tell her." }],
    opts: [{ t: "‘Say I count things.’", say: "Tell her that I work for the Council and count things.", end: "count" }, { t: "‘Tell her to mind her business.’", end: "rude" }, { v: "melden", t: "Tell your mother the truth.", say: "I work for the Ministry for State Security, Mother.", end: "truth" }],
    ends: { count: { e: { fam: 1 }, r: "‘Counting,’ your mother repeats, and she nods. From then on she tells everybody that you count things for the Council." }, rude: { e: { fam: -1, bu: -1 }, r: "Your mother passes it on word for word. The woman from the ground floor stops saying good morning to you on the stairs." }, truth: { e: { fam: 1, d: 2, c: 1 }, r: "She already knew. ‘I only wanted to hear you say it,’ she says, and she cuts you another slice of bread." } } },

  // ── 1962, Katrin ──
  { id: "pool62", era: "k62", cast: { k: KAT }, lines: [
    { who: "k", t: "I typed twelve letters today, and every one of them began with ‘Dear Comrade’." },
    { who: "k", t: "Your desk has a window. Mine has a wall and a calendar from 1959." }],
    opts: [{ t: "‘Ask for a transfer.’", say: "Ask for a transfer. I could put in a word for you.", end: "word" }, { t: "‘Windows are overrated.’", say: "All you see from mine is the yard and the dustbins.", end: "joke" }],
    ends: { word: { e: { fam: 1, g: -1 }, r: "‘I don't want a word,’ Katrin says. ‘I want a window.’ But she is smiling while she says it." }, joke: { e: { fam: 2 }, r: "She laughs for the first time this week. Then she tells you which of the dustbins belongs to whom." } } },
  { id: "binz62", era: "k62", cast: { k: KAT }, lines: [
    { who: "k", t: "The union holiday commission at work has places in Binz for July. Names go on the list this month." }],
    opts: [{ t: "‘Put us down.’", say: "Put our names down. July is fine.", end: "yes" }, { t: "‘Work won't let me go.’", say: "They won't let me go in July. Nobody gets July off.", end: "no" }],
    ends: { yes: { e: { fam: 2 }, r: "Katrin fills in the form at the table and signs for both of you. You know that you will not be there in July." }, no: { e: { fam: -1, g: 1 }, r: "‘Then I'll go with my sister,’ Katrin says. She says it calmly, and she does exactly that." } } },
  { id: "late62", era: "k62", if: S => S.gezin < 45, cast: { k: KAT }, lines: [
    { who: "k", t: "You came home at four. I just wanted you to know that I can count." }],
    opts: [{ t: "‘It was work.’", say: "It was work. I can't say any more than that.", end: "work" }, { t: "‘I'm sorry.’", say: "I'm sorry. It won't happen again this week.", end: "sorry" }, { v: "schweigen", t: "Say nothing.", end: "quiet" }],
    ends: { work: { e: { fam: -1 }, r: "‘It always is,’ she says, and she pours your tea. She does not pour her own." }, sorry: { e: { fam: 2 }, r: "‘This week,’ Katrin repeats. ‘That's honest, at least.’ She leaves the light on in the hall the next night." }, quiet: { e: { fam: -2 }, r: "She waits for a moment, then she gets up and goes to bed. The plates stay on the table until the morning." } } },
  { id: "hall62", era: "k62", cast: { k: KAT }, lines: [
    { who: "k", t: "Your mother's sideboard is still in the hall. Every morning I walk round it on my way to the bathroom." }],
    opts: [{ t: "‘Sell it.’", say: "Sell it, then. Somebody in the house will want it.", end: "sell" }, { t: "‘Mother wants it kept.’", end: "keep" }],
    ends: { sell: { e: { fam: 1, bu: 1 }, r: "Herr Pohl buys it for twenty Marks. He tells the whole house that he got a bargain from the young couple." }, keep: { e: { fam: -1 }, r: "The sideboard stays where it is. Katrin starts to keep her shoes in it, which is a kind of truce." } } },

  // ── 1976–77, Katrin en de baby ──
  { id: "tooth76", era: "k76", cast: { k: KAT }, lines: [
    { who: "k", t: "Jens has got his first tooth. You would have seen it if you had been at home at six." }],
    opts: [{ t: "Go and look at him.", end: "look" }, { t: "‘I'll see it tomorrow.’", end: "later" }],
    ends: { look: { e: { fam: 2 }, r: "He is asleep with his mouth shut, so you see nothing at all. You stand by the cot for ten minutes anyway." }, later: { e: { fam: -1 }, r: "‘It isn't going anywhere,’ Katrin says. ‘Unlike some people.’" } } },
  { id: "creche76", era: "k76", cast: { k: KAT }, lines: [
    { who: "k", t: "The crèche round the corner has a place for Jens in March. We were number forty on the list last week." },
    { who: "k", t: "Somebody must have made a phone call. It wasn't me, so it must have been you." }],
    opts: [{ t: "‘It wasn't me.’", say: "It wasn't me. Perhaps the others moved away.", end: "deny" }, { t: "‘Take the place.’", say: "Does it matter who made the call? Take the place.", end: "take" }],
    ends: { deny: { e: { fam: 1, c: 1 }, r: "Katrin doesn't believe you, and she takes the place anyway. In the morning she pushes the pram past thirty-nine other prams." }, take: { e: { fam: 2, c: -2 }, r: "‘It matters to the other thirty-nine,’ Katrin says. Then she writes the date in her diary and underlines it twice." } } },
  { id: "bier76", era: "k76", if: () => ym() >= 197611 && ym() <= 197612, cast: { k: KAT }, lines: [
    { who: "k", t: "Everybody at work is talking about Biermann. I told them that I had never heard of him." },
    { who: "k", t: "In 1965 I copied out his poems by hand, as you know perfectly well. You made me burn them." }],
    opts: [{ t: "‘Good. Keep it that way.’", end: "good" }, { t: "‘You shouldn't have to lie.’", end: "lie" }],
    ends: { good: { e: { fam: -1, d: -1 }, r: "Katrin nods slowly. ‘I'll keep it that way,’ she says, ‘and you will know that I'm good at it.’" }, lie: { e: { fam: 1, c: 2, d: 1 }, r: "‘Then don't make me,’ she says. Neither of you says anything else, and the baby sleeps through all of it." } } },
  { id: "coffee77", era: "k76", if: () => ym() >= 197708, cast: { k: KAT }, lines: [
    { who: "k", t: "This is the new coffee. It says fifty-one per cent coffee on the packet." },
    { who: "k", t: "Nobody at the Kaufhalle could tell me what the other forty-nine per cent is made of." }],
    opts: [{ t: "Drink it.", end: "drink" }, { t: "‘Don't say that at work.’", end: "warn" }],
    ends: { drink: { e: { fam: 1 }, r: "It tastes of coffee and of something else. Katrin watches you finish the cup like a scientist." }, warn: { e: { fam: -1, c: -1 }, r: "‘I said it at work this morning,’ Katrin says. ‘Everybody laughed, including the Party secretary.’" } } },

  // ── 1983–89, Katrin en Jens ──
  { id: "parents83", era: "k83", cast: { k: KAT, j: JENS }, lines: [
    { who: "j", t: "Frau Hentschel says that everybody's father has to come to the parents' evening on Thursday." },
    { who: "k", t: "Last time you were in a meeting. I'm only mentioning it." }],
    opts: [{ t: "‘I'll be there.’", end: "go" }, { t: "‘Katrin can go instead.’", say: "Mum can go in my place.", end: "no" }],
    ends: { go: { e: { fam: 3, g: -1 }, r: "You sit on a chair made for an eight-year-old. Frau Hentschel says Jens is quiet and observant. You don't know whether that is praise." }, no: { e: { fam: -2 }, r: "Jens nods as if he had expected exactly that answer. He goes back to his homework and doesn't look up." } } },
  { id: "sero83", era: "k83", cast: { j: JENS }, lines: [
    { who: "j", t: "We have to collect old paper for SERO. The class with the most gets a pennant." },
    { who: "j", t: "Can I take the old newspapers from your office? You must have hundreds." }],
    opts: [{ t: "‘Office paper stays in the office.’", end: "no" }, { t: "Give him the newspapers from home.", end: "home" }],
    ends: { no: { e: { fam: -1 }, r: "‘Why?’ Jens asks. ‘Is it secret?’ You tell him that it is only newspaper, which makes it sound more secret." }, home: { e: { fam: 2 }, r: "Jens carries the newspapers downstairs himself. His class comes second, and he blames the other class's grandmothers." } } },
  { id: "tv83", era: "k83", cast: { k: KAT, j: JENS }, lines: [
    { who: "j", t: "Daniel's family watch West television every evening. They say the real news is at eight o'clock." },
    { who: "j", t: "Why can't we watch it? Everybody else in my class does." }],
    opts: [{ t: "‘Because we don't.’", end: "no" }, { t: "‘Because of my work.’", end: "work" }, { v: "nachfragen", t: "Ask what Daniel's father does.", end: "ask" }],
    ends: { no: { e: { fam: -1 }, r: "Jens accepts it the way he accepts the weather. Katrin looks at you over his head and says nothing." }, work: { e: { fam: 1, c: 1 }, r: "‘What is your work?’ Jens asks. Katrin says, ‘Eat your supper,’ and for once you are grateful to her." }, ask: { e: { fam: -3, c: -2, g: 1 }, r: "Jens tells you that Daniel's father drives a tram. Katrin puts her fork down and doesn't pick it up again." } } },
  { id: "quiet83", era: "k83", if: S => S.gezin < 40, cast: { k: KAT }, lines: [
    { who: "k", t: "Jens has stopped asking where you are in the evenings. I thought you should know that." }],
    opts: [{ t: "‘I'll talk to him.’", end: "talk" }, { v: "schweigen", t: "Say nothing.", end: "quiet" }],
    ends: { talk: { e: { fam: 2 }, r: "You knock on his door. He is reading, and he lets you sit on the end of the bed for a while." }, quiet: { e: { fam: -2, c: -1 }, r: "Katrin clears the table without a word. In Jens's room the light goes out at nine exactly." } } },
  { id: "hungary89", era: "k83", if: () => ym() >= 198909 && ym() <= 198910, cast: { k: KAT, j: JENS }, lines: [
    { who: "j", t: "Two children from my class have gone. Their families went to Hungary, and they didn't come back." },
    { who: "k", t: "Jens's desk partner has gone too. The teacher has told the class it is measles." }],
    opts: [{ t: "‘It is measles.’", end: "measles" }, { t: "‘They went to the West.’", end: "west" }],
    ends: { measles: { e: { fam: -2, c: -2 }, r: "Jens looks at you exactly the way Katrin does. You realise that he has learned it from her." }, west: { e: { fam: 2, c: 2 }, r: "‘Will they come back?’ Jens asks. You say you don't know. It is the first true thing he has heard all week." } } },

  // ── 1992 ──
  { id: "files92", era: "k92", cast: { j: JENS92 }, lines: [
    { who: "j", t: "At school they say that anybody can read their Stasi file now. Have I got one?" }],
    opts: [{ t: "‘No, you haven't.’", end: "no" }, { t: "‘Everyone has one.’", end: "all" }, { t: "‘Ask me when you're eighteen.’", end: "later" }],
    ends: { no: { e: { fam: 1 }, r: "‘How do you know?’ Jens asks. He doesn't wait for an answer, and he takes his plate to his room." }, all: { e: { fam: -1, c: 1 }, r: "‘Even you?’ Jens asks. Katrin answers for you: ‘Especially him.’" }, later: { e: { fam: -1 }, r: "‘Next year, then,’ Jens says. He writes the date on the calendar by the door, in pen." } } },
  { id: "office92", era: "k92", cast: { k: KAT }, lines: [
    { who: "k", t: "My office closes at the end of the month. In the letter they call it a restructuring." },
    { who: "k", t: "Then we will both be at home in the daytime. We haven't done that since 1962." }],
    opts: [{ t: "‘We'll manage.’", end: "manage" }, { t: "‘I'll find something.’", end: "find" }],
    ends: { manage: { e: { fam: 2 }, r: "‘We always have,’ Katrin says. It sounds less like comfort than like a list of evidence." }, find: { e: { fam: 1 }, r: "‘Something,’ she repeats. ‘Without references from your last employer.’ But she pours you more tea." } } },
  { id: "news92", era: "k92", cast: { k: KAT, j: JENS92 }, lines: [
    { who: "j", t: "The newspaper says another informer was a priest. Did you know any priests?" }],
    opts: [{ t: "‘A few.’", end: "few" }, { v: "schweigen", t: "Turn the page.", end: "page" }],
    ends: { few: { e: { fam: 1, c: 1 }, r: "Jens waits for more. When nothing comes, he goes back to the football results." }, page: { e: { fam: -1 }, r: "There is an advert for a car on the next page. Jens reads it aloud, to fill the silence." } } },
];

const SUP_CAST = { m61: { m: MUM }, k62: { k: KAT }, k76: { k: KAT }, k83: { k: KAT, j: JENS }, k92: { k: KAT, j: JENS92 } };
function pick() {
  const era = homeEra(), h = H(), ok = TOPICS.filter(t => t.era === era && (!t.if || t.if(S)));
  let fresh = ok.filter(t => !h.used.includes(t.id));
  if (!fresh.length) { const last = h.used[h.used.length - 1]; h.used = h.used.filter(id => !ok.some(t => t.id === id)); fresh = ok.filter(t => t.id !== last); }
  return fresh.length ? fresh[(S.day && S.day.i || 0) % fresh.length] : null;
}
export function supperScript(tp) {
  const tb = tableFor();
  return { cast: { ...SUP_CAST[homeEra()], ...tp.cast }, ends: tp.ends, start: "in",
    nodes: { in: { lines: [{ who: "nar", t: tb.line }, ...tp.lines], opts: tp.opts } } };
}

// het avondeten; done() na het resultaat (de dag gaat dan voorbij)
export function supper(done) {
  const tp = awayNow() ? null : pick();
  const fin = (e, r) => {
    const E = { ...(e || {}) }; E.fam = (E.fam || 0) + 2;
    applyE(E); save(); refresh();
    modal(`<div class="kicker">Supper with ${esc(famL())}</div><h1>An evening at home</h1><div class="result">${esc(r || "Nobody says very much. That is also a kind of evening.")}</div>${chips(E)}<button class="next" id="nx">Good night</button>`,
      m => { let once = false; m.querySelector("#nx").onclick = () => { if (once) return; once = true; closeModal(); done && done(); }; });
  };
  if (!tp) return fin({}, awayNow() ? tableFor().line : "");
  H().used.push(tp.id); save();
  talk(supperScript(tp), { done: (key, eSum) => { const en = tp.ends[key] || {}; fin(eSum && Object.keys(eSum).length ? eSum : en.e, en.r); } });
}

// End the day → „An evening at home“: naar de flat, eten, dan de volgende dag
export function homeEvening() {
  closeModal(); closeSheet();
  { const w = deskItems(); if (w.length) { toast("Deal with the waiting matters first."); return openEvent(w[0]); } }   // geen rapport van gisteren (controleronde: alleen wat nu op je bureau ligt)
  const end = () => { nextDay(false); sfx.paper && sfx.paper(); save(); refresh(); };
  if (!(IX && IX.kind === "flat" && IX.bid === "kollwitz")) enterInterior("flat", "kollwitz", { supper: true });
  holdFor(500, () => supper(end));   // controleronde: was een losse timer; een tweede tik in die halve seconde begon een tweede avondeten
}
// thuis 's avonds op de tafel tikken = avondeten (eindigt de dag)
export const supperNow = () => clockOn() && S.day.part === "evening" && !S.day.over;
