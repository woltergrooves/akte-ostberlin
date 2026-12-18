// ===================== W2b: TEKORTEN ALS SPEL (W2-X3-OPZET.md) =====================
// De rij, Bückware, ruilen met buren, de Trabant-wachtlijst en de telefoonaanvraag.
// Staat S.short = { car: { y, m, due }, carGot, tel: { y, how, got }, wish: { ch, s, who, day, done, how }, vk, flash, qT } (lui, geen saveversie).
// Blijft over de Aktes heen (enterChapter laat het staan); `wish` hoort bij één Akte. Feiten en bronnen: BRONNEN.md → W2b.
import { monthOf } from "./data.js";
import { clockOn, famL, spendHalf, spendTime, today } from "./clock.js";
import { applyE, chips } from "./rules.js";
import { gossip } from "./wijk.js";
import { popup } from "./popup.js";
import { sfx } from "./audio.js";
import { P, S, addLog, esc, free, inbox, invAdd, save, turn } from "./state.js";
import { closeModal, closeSheet, modal, refresh } from "./ui.js";

const SH = () => (S.short = S.short || { vk: 0, flash: 0 });
const ym = () => { const T = turn(); return T.y * 100 + monthOf(T); };
const dayKey = () => S.t * 100 + (S.day ? S.day.i : 0);
const rnd = n => Math.floor(Math.random() * n);

// ---------- de rij ----------
// goods = wat er binnenkomt („bananas“). done(res) met res = { got, e, text }. Kost geen tijd zelf: de aanroeper rekent af.
const Q_EV = {
  push: () => ({ t: "A man in a leather jacket steps into the queue two places in front of you. He nods at somebody as if they had been at school together.", ch: [
    { t: "Say something", fx: q => { q.e.bu += 1; return "‘Excuse me, the queue starts back there.’ He looks at you for a long moment, then walks to the back. The woman in front of you smiles for the first time today."; } },
    { t: "Let it go", fx: q => { q.ahead += 1; return "Nobody says anything. In this queue, saying nothing counts as a decision, and everybody has made it."; } }] }),
  hold: () => ({ t: "The woman in front of you asks you to keep her place. Her husband is at the bus stop, and he is the one with the money.", ch: [
    { t: "Keep her place", fx: q => { q.ahead += 1; q.e.bu += 1; return "She comes back with her husband ten minutes later. Now there are two of them in front of you, and they both thank you."; } },
    { t: "Say you can't promise anything", fx: q => { q.e.bu -= 1; return "She stays where she is. Her husband does not come, and she tells the woman behind you why."; } }] }),
  what: () => ({ t: "A man joins the queue behind you and asks what it is for. He has his string bag out already.", ch: [
    { t: "Tell him", fx: q => `‘${q.g[0].toUpperCase() + q.g.slice(1)},’ you say. He nods as if he had known all along, and he stays.` },
    { t: "Shrug", fx: () => "‘No idea,’ you say. He nods and stays anyway. In ten minutes he will be explaining the queue to the next man." }] }),
  friend: () => ({ t: `Frau ${pick(["Lange", "Kühn", "Seidel", "Pietsch"])} from your building is six places ahead. She waves you forward to stand beside her.`, ch: [
    { t: "Join her", fx: q => { q.ahead = Math.max(1, q.ahead - 5); q.e.bu -= 1; return "The five people between you give you a look as you go past. Frau " + q.friendN + " talks about her hip the whole time."; } },
    { t: "Stay where you are", fx: q => { q.e.bu += 1; return "You wave back and stay where you are. The man behind you says, quietly, that there are still decent people about."; } }] }),
  ration: () => ({ t: "Word comes down the queue from the door. The saleswoman is selling one each now, not two.", ch: [
    { t: "Pass it on", fx: q => { q.stock += 3; return "You pass it on to the man behind you. He passes it on, and by the end of the queue it has become ‘one each, and only for regulars’."; } }] }),
  drop: () => ({ t: "There is a crash from inside the shop. A crate has gone over in the storeroom, and somebody is swearing.", ch: [
    { t: "Wait", fx: q => { q.stock -= 2; return "Two of them could not be saved. The saleswoman holds one up at the door so that everybody can see it was not her fault."; } },
    { t: "Give up and go", fx: q => { q.left = true; return "You leave the queue. The man behind you steps into your place before you have quite left it."; } }] }),
  low: () => ({ t: "Someone at the front calls back down the queue. There are not many left.", ch: [
    { t: "Stay", fx: () => "You stay. Nobody near you leaves either. They have all stood too long now to go home with nothing." },
    { t: "Go home", fx: q => { q.left = true; return "You go home. On the way you meet three people walking fast in the direction you have just come from."; } }] }),
};
const pick = a => a[rnd(a.length)];
function queueGame(g, done) {
  const sh = SH(), q = { over: false, g, ahead: 11, stock: 10 + rnd(5), e: { fam: 0, bu: 0, c: 0 }, said: [], left: false, flash: false, friendN: "" };
  const pool = ["push", "hold", "what", "friend", "ration", "drop"].sort(() => Math.random() - 0.5).slice(0, 3).concat("low");
  let i = 0;
  const show = (last) => {
    if (q.left || q.flash || i >= pool.length) return end();
    const ev = Q_EV[pool[i]](); if (pool[i] === "friend") q.friendN = ev.t.match(/Frau (\w+)/)[1];
    modal(`<div class="stamp">${esc(g.toUpperCase())}</div><div class="kicker">The queue · ${q.ahead} ${q.ahead === 1 ? "person" : "people"} in front of you</div><h1>In the queue</h1>
      ${last ? `<p class="muted">${esc(last)}</p>` : ""}<div class="result">${esc(ev.t)}</div><div class="choices">
      ${ev.ch.map((c, k) => `<button class="ch" data-k="${k}"><b>${esc(c.t)}</b></button>`).join("")}
      <button class="ch" data-k="card"><b>Show your card</b><span>Nobody will stop you. Everybody will see.</span></button></div>`, m => {
      m.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
        if (q.over) return; sfx.click();
        if (b.dataset.k === "card") { q.flash = true; q.e.c -= 3; q.e.bu -= 2; sh.flash = (sh.flash || 0) + 1; sh.vk = Math.max(0, (sh.vk || 0) - 1); i++; return show(); }
        const line = ev.ch[+b.dataset.k].fx(q); const mv = 2 + rnd(2); q.ahead = Math.max(0, q.ahead - mv); i++; show(line);
      });
    }, { lock: true });
  };
  const end = () => {
    if (q.over) return; q.over = true;
    const got = q.flash || (!q.left && q.stock >= q.ahead + 1), stayed = !q.left && !q.flash;
    if (got) invAdd("buck");
    if (stayed) { sh.vk = Math.min(3, (sh.vk || 0) + 1); q.e.bu += 1; }
    if (got && !q.flash) q.e.fam += 3;
    const e = Object.fromEntries(Object.entries(q.e).filter(([, v]) => v));
    const text = q.flash
      ? `You show your card at the door and walk past the whole queue. The saleswoman puts ${g} on the counter without asking how many you want. Behind you, forty people know your face now.\n\n+1 Bückware in your strongbox.`
      : q.left ? "You go home without anything. You have spent an hour of your own time, and you know a little more about your neighbours."
        : got ? `At the counter there are still a few left. The saleswoman puts ${g} into your string bag and looks at you for a second longer than usual. She will remember your face.\n\n+1 Bückware in your strongbox.\n\nAnd a queue talks. ${gossip().line}`
          : `Two people before you reach the counter, the saleswoman turns the sign round. ‘All gone,’ she says, and she looks as if she means it personally. She will remember your face.\n\nAnd a queue talks. ${gossip().line}`;
    save(); closeModal(); done && done({ got, e, text, flash: q.flash });
  };
  show();
}
// resultaat als los kaartje (Kaufhalle)
function queueResult(res, kicker) {
  applyE(res.e); if (clockOn()) spendTime(1); save(); refresh();
  modal(`<div class="kicker">${esc(kicker)}</div><h1>${res.got ? "Your turn" : "Sold out"}</h1><div class="result">${esc(res.text)}</div>${chips(res.e)}<button class="next" id="nx">OK</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); refresh(); }, { lock: true });
}
function kaufQueue(g) { SH().qT = S.t; queueGame(g, res => queueResult(res, S.ch === 1 ? "The Konsum" : "The Kaufhalle")); }
const kaufQueueOk = () => !!S.buck && SH().qT !== S.t;
// Bückware: Stammkunde vanaf vk 2 — één keer per maand iets onder de toonbank, ook zonder levering
function counterGift() {
  const sh = SH(); if ((sh.vk || 0) < 2 || sh.cT === S.t) return null;
  sh.cT = S.t; invAdd("buck"); save();
  const y = turn().y, g = y < 1970 ? pick(["a tin of pineapple", "a jar of Spreewald gherkins", "real butter, a whole pound"]) : y < 1983 ? pick(["a tin of pineapple", "Esda tights", "a packet of Rondo coffee"]) : pick(["a tin of pineapple", "a pair of Exquisit shoes", "Hungarian salami"]);
  return `She looks left, looks right, and bends down. ‘I put this aside for you,’ she says: ${g}. Regulars get things that never reach the shelf.\n\n+1 Bückware in your strongbox.`;
}

// ---------- ruilen: één wens per Akte ----------
// A heeft het, wil X; B heeft X, wil Y; C heeft Y, wil iets uit je kistje (koffie, Bückware, Westgeld).
const WISH = {
  1: { want: "wallpaper for the bedroom", line: () => famL() === "your mother" ? "Your mother wants the bedroom papered before Katrin moves in. There is no wallpaper in any shop in Prenzlauer Berg." : "Katrin wants the bedroom papered. There is no wallpaper in any shop in Prenzlauer Berg.",
    steps: [
      { has: "four rolls of wallpaper", wants: "roofing felt", t: "{A} has four rolls of wallpaper left over from a sister's flat. {A} will part with them, but only for roofing felt, because the shed on the allotment has been leaking since spring." },
      { has: "roofing felt", wants: "Perlon stockings", t: "{B} has a brother-in-law on a building site, and some roofing felt has come his way. In exchange {B} wants Perlon stockings, the good kind, from the West." },
      { has: "Perlon stockings", wants: "coffee", t: "{C} gets a parcel from an aunt in Hanover every Christmas. There are two pairs of stockings in the drawer, still in the packet, and {C} would like real coffee for them." }],
    done: "On Saturday the stockings go to {B}, the roofing felt goes to {A}'s allotment, and four rolls of wallpaper come up your stairs. The paste you make yourself, from flour and water." },
  2: { want: "tiles for the bathroom", line: () => "Katrin wants the bathroom tiled before the baby can crawl. The building materials depot has had no tiles since last year.",
    steps: [
      { has: "two boxes of tiles", wants: "an exhaust pipe for the Trabant", t: "{A} works at the building materials depot, where two boxes of white tiles never reached the shelves. {A} would let them go for a new exhaust pipe for the family Trabant." },
      { has: "an exhaust pipe", wants: "a crèche place", t: "{B} mends cars in the courtyard at weekends and has a spare exhaust pipe. What {B} needs is a crèche place near home for a little daughter, because the nearest crèche is full." },
      { has: "a word at the crèche", wants: "coffee", t: "{C} knows the head of the crèche in Wörther Straße. Nothing can be promised, {C} says, but it could be talked about over a cup of real coffee." }],
    done: "The coffee goes to {C}, the little girl starts at the crèche on Monday, the exhaust goes under {A}'s Trabant, and the tiles come home in Jens's pram. Katrin does the grouting herself." },
  3: { want: "a bicycle for Jens", line: () => "Jens wants a Diamant bicycle for his birthday. Every child in his class wants one, and the shop has a list.",
    steps: [
      { has: "a Diamant bicycle", wants: "colour film", t: "{A} has a nephew's Diamant bicycle in the cellar. The nephew moved to Rostock last year and won't need it. {A} would swap it for colour film for the camera." },
      { has: "colour film", wants: "spark plugs", t: "{B} works at the photo lab and can find colour film. {B} has been looking for spark plugs for the family Wartburg since the summer." },
      { has: "spark plugs", wants: "West money", t: "{C} has a box of spark plugs in the garage. {C} wants West marks for the Intershop, or something from the West that nobody can get here." }],
    done: "The spark plugs go into {B}'s Wartburg, the colour film goes to {A}, and the Diamant comes up from the cellar. Jens rides it round the courtyard until it is dark." },
};
const PAY = { kaffee: "Give the West coffee", buck: "Give the Bückware", dm: "Give West money" };
function wishOf() {
  const sh = SH(); if (S.civ || S.ch >= 4 || !WISH[S.ch]) return null;
  if (!sh.wish || sh.wish.ch !== S.ch) {
    const c = S.people.filter(p => free(p) && !p.family && !p.secretIM && p.id.startsWith("p") && p.status !== "im" && p.age >= 25).sort((a, b) => (a.home === "kollwitz" ? 0 : 1) - (b.home === "kollwitz" ? 0 : 1) || a.id.localeCompare(b.id));
    if (c.length < 3) return null;
    const k = (S.seed || 1) % Math.max(1, c.length - 2);
    sh.wish = { ch: S.ch, s: 0, who: [c[k].id, c[k + 1].id, c[k + 2].id], day: -1, done: false };
  }
  return sh.wish;
}
const wishTxt = (t, w) => t.replace(/\{([ABC])\}/g, (_, L) => (P(w.who["ABC".indexOf(L)]) || { name: "A neighbour" }).name);
const wishFree = () => { const w = wishOf(); return w && !w.done && w.day !== dayKey(); };
function wishRow() {
  if (!wishFree()) return null; const w = wishOf(), W = WISH[S.ch];
  return { t: `At home: ${W.want}`, s: w.s === 0 ? W.line() : `Next: ${wishTxt(W.steps[w.s].t, w).split(".")[0]}. It takes half of this part of the day.`, go: () => { closeSheet(); wishVisit(); } };
}
function wishVisit() {
  const w = wishOf(); if (!w || w.done) return; const W = WISH[S.ch], st = W.steps[w.s], p = P(w.who[w.s]);
  const last = w.s === W.steps.length - 1;
  const pays = last ? Object.keys(PAY).filter(k => (S.inv[k] || 0) > 0) : [];
  modal(`<div class="kicker">Ruilen · ${esc(W.want)} · ${w.s + 1} of ${W.steps.length}</div><h1>${esc(p ? p.name : "A neighbour")}</h1>
    ${w.s === 0 ? `<p class="muted">${esc(W.line())}</p>` : ""}<div class="result">${esc(wishTxt(st.t, w))}</div><div class="choices">
    ${last ? pays.map(k => `<button class="ch" data-a="pay" data-k="${k}"><b>${PAY[k]}</b><span>From your strongbox. That is what it is for.</span></button>`).join("") || `<p class="muted">You have nothing in your strongbox that ${esc(p ? p.name.split(" ")[0] : "they")} wants. A queue, a Westpaket, an informer's gift: something will turn up.</p>`
      : `<button class="ch" data-a="ask"><b>Ask around for ${esc(st.wants)}</b><span>Somebody always knows somebody.</span></button>`}
    <button class="ch" data-a="rank"><b>Remind them who you are</b><span>It works at once. They will not forget it.</span></button>
    <button class="ch" data-a="no"><b>Leave it for now</b></button></div>`, m => {
    m.querySelectorAll("[data-a]").forEach(b => b.onclick = () => {
      const a = b.dataset.a; sfx.click(); closeModal(); if (a === "no") return refresh();
      w.day = dayKey(); spendHalf();
      if (a === "ask") { w.s++; save(); refresh(); return note("Ruilen", `${p ? p.name : "Your neighbour"} writes down what you are looking for on the back of a tram ticket. ‘Ask ${(P(w.who[w.s]) || { name: "the people downstairs" }).name},’ comes the answer two days later.`, { xp: 1 }); }
      if (a === "rank") { if (p) { p.fear = Math.min(100, (p.fear || 0) + 15); addLog(p, "Gave you something because of your card"); } return finishWish("rank", { c: -3, fam: 4, bu: -2 }, `${p ? p.name : "Your neighbour"} looks at the card for a long time and then goes down to the cellar. What you wanted is on your doorstep by the evening.\n\nThere is no note with it. From now on ${p ? p.name.split(" ")[0] : "your neighbour"} looks away on the stairs.`); }
      if (a === "pay") { invAdd(b.dataset.k, -1); return finishWish("swap", { fam: 6, bu: 2, xp: 2 }, wishTxt(W.done, w)); }
    });
  }, { lock: true });
}
function finishWish(how, e, text) {
  const w = wishOf(); w.done = true; w.how = how; applyE(e); save(); refresh(); sfx.paper && sfx.paper();
  modal(`<div class="kicker">Ruilen · ${esc(WISH[S.ch].want)}</div><h1>${how === "rank" ? "Done, quickly" : "Done"}</h1><div class="result">${esc(text)}</div>${chips(e)}<button class="next" id="nx">OK</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); refresh(); }, { lock: true });
}
function note(h, t, e) { if (e) applyE(e); save(); refresh(); modal(`<div class="kicker">${esc(h)}</div><div class="result">${esc(t)}</div>${chips(e)}<button class="next" id="nx">OK</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); refresh(); }); }

// ---------- de Trabant-wachtlijst ----------
// Wachttijd per tijdvak (BRONNEN.md → W2b): begin jaren zestig enkele jaren, later steeds langer, eind jaren tachtig 12–17 jaar.
const WAIT = y => y < 1965 ? 4 : y < 1975 ? 9 : y < 1985 ? 12 : 14;   // modelwaarden, zie BRONNEN.md
function carSign() {
  const sh = SH(), T = turn(), m = monthOf(T); if (sh.car || S.civ || S.ch >= 4) return;
  const w = WAIT(T.y), due = (T.y + w) * 100 + m;
  modal(`<div class="kicker">IFA-Vertrieb · Anmeldung</div><h1>A car</h1><div class="result">${esc(T.y < 1965
    ? "The woman at the IFA counter writes your name into a ledger and gives you a stamped card with a number on it. ‘A few years,’ she says. ‘Nobody can say how many.’"
    : T.y < 1980 ? "The woman at the counter takes your form and stamps it. ‘Trabant, Limousine,’ she reads out. ‘You will get a postcard. Don't ring us, and don't move house without telling us.’"
      : "The woman at the counter stamps your form without reading it. ‘Twelve years at least,’ she says, ‘and no, I cannot promise a colour.’ Behind you a man is putting his newborn son's name down.")}</div>
    <div class="choices"><button class="ch" id="ys"><b>Put your name down</b><span>The card goes into your strongbox. The years start now.</span></button><button class="ch" id="no"><b>Not yet</b></button></div>`, mm => {
    mm.querySelector("#ys").onclick = () => { sh.car = { y: T.y, m, due }; save(); closeModal(); refresh(); popup({ k: "quest", kicker: "Waiting list", title: "Trabant", sub: `Registered ${T.label}. Delivery: some time around ${Math.floor(due / 100)}.` }); };
    mm.querySelector("#no").onclick = () => { closeModal(); refresh(); };
  });
}
function carCheck() {
  const sh = SH(); if (!sh.car || sh.carGot || S.civ) return;
  if (ym() >= sh.car.due) { sh.carGot = turn().y; inbox("life", "A postcard from IFA", `‘Your vehicle is ready for collection.’ Registration from ${sh.car.y}. You have three weeks to pay and to collect it, or your place goes to the next name on the list.\n\nThe car is yours. Where you can drive it is another matter.`); popup({ k: "done", kicker: "Waiting list", title: "The Trabant is ready", sub: `After ${turn().y - sh.car.y} years.` }); }
}

// ---------- de telefoon (Akte I) ----------
function telApply() {
  const sh = SH(); if (sh.tel || S.ch !== 1 || S.civ) return;
  modal(`<div class="kicker">Deutsche Post · Fernmeldeamt</div><h1>A telephone</h1><div class="result">The form asks why you need a telephone at home. There is a box for the reason and a box for the signature of your employer. The clerk says the waiting list for Prenzlauer Berg is long.</div>
    <div class="choices"><button class="ch" id="list"><b>Apply as a private person</b><span>‘Private.’ Then you wait like everybody else.</span></button><button class="ch" id="kes"><b>Ask Kessler to sign it</b><span>‘Official need.’ It will be quick, and then Kessler has your number.</span></button></div>`, m => {
    m.querySelector("#list").onclick = () => { sh.tel = { y: turn().y, how: "list" }; closeModal(); note("A telephone", "The clerk files your form in a drawer that is already full. ‘You will hear from us,’ she says. On the stairs you meet a woman who applied in 1956.", { c: 1 }); };
    m.querySelector("#kes").onclick = () => { sh.tel = { y: turn().y, how: "kessler", got: true }; closeModal(); note("A telephone", "Kessler signs without reading it. ‘An officer must be reachable,’ he says. Two men from the Fernmeldeamt come on Thursday and put a black telephone in your hall. The neighbours watch the cable go up the stairs.", { g: 1, c: -1 }); };
  });
}

// ---------- per maand (turn.js startTurn) ----------
function shortMonth() {
  if (!S || S.civ) return; const sh = SH(); carCheck();
  if (sh.tel && sh.tel.how === "kessler" && S.ch === 1 && Math.random() < 0.35) { inbox("life", "The telephone", "Kessler rang at twenty to eleven last night. He wanted to know whether you had read the telex from Berlin. You had. He rang off without saying goodnight."); S.gezin = Math.max(0, S.gezin - 1); }
}
// regels voor het tussenstuk (turn.js enterChapter): n = de nieuwe Akte
function shortLines(n) {
  const sh = S.short, out = []; if (!sh) return out;
  const y0 = { 2: 1976, 3: 1983, 4: 1992 }[n];
  if (sh.car && !sh.carGot) {
    const dy = Math.floor(sh.car.due / 100);
    if (n === 4 && dy >= 1990) { sh.carGot = -1; out.push(["The Trabant", `The postcard came in 1990, after ${1990 - sh.car.y} years on the list. By then nobody wanted a two-stroke any more.`]); }
    else if (dy < y0) { sh.carGot = dy; out.push(["The Trabant", `The postcard from IFA came in ${dy}, ${dy - sh.car.y} years after you put your name down. ${n === 4 ? "In 1990 you sold it for next to nothing to a man who wanted it for the parts." : "It is parked in Kollwitzstraße. It starts in winter, mostly."}`]); }
  }
  if (n === 2) {
    const t = sh.tel;
    out.push(["The telephone", !t ? "The telephone came in 1970. An officer of your rank has to be reachable, Kessler said, and that settled it." : t.how === "list" ? `The telephone came in 1969, ${1969 - t.y} years after the form.` : "It has been in the hall since 1962. Kessler still rings it on Sundays."]);
  }
  if (sh.wish && sh.wish.ch === n - 1 && sh.wish.done) out.push(["At home", { 1: "The wallpaper in the bedroom is still the same. Katrin says it is time for a change, and then nobody changes it.", 2: "The bathroom tiles have lasted. One of them cracked in 1979, and there was no tile to replace it.", 3: "Jens's Diamant stood in the cellar for years. Somebody stole it in 1991." }[n - 1]]);
  return out;
}

// ---------- Your file › Family › Household (kartei.js familyView) ----------
function shortHTML() {
  if (S.civ || S.ch >= 4) return "";
  const sh = SH(), w = wishOf(), W = WISH[S.ch], rows = [];
  if (w) rows.push(`<div class="row"><b>${esc(W.want[0].toUpperCase() + W.want.slice(1))}</b> <span class="muted small">${w.done ? (w.how === "rank" ? "done, with your card" : "done") : `swap ${w.s + 1} of ${W.steps.length}`}</span></div>${!w.done && w.day !== dayKey() ? `<button class="act" id="shWish"><b>${w.s ? "The next swap" : "Ask around"}</b><span>Half a part of the day</span></button>` : ""}`);
  rows.push(sh.car ? `<div class="row"><b>Trabant</b> <span class="muted small">${sh.carGot ? `yours since ${sh.carGot}` : `on the list since ${sh.car.y} · around ${Math.floor(sh.car.due / 100)}`}</span></div>` : `<button class="act" id="shCar"><b>Put your name down for a car</b><span>IFA-Vertrieb · it takes years</span></button>`);
  if (S.ch === 1) rows.push(sh.tel ? `<div class="row"><b>Telephone</b> <span class="muted small">${sh.tel.got ? "in the hall" : `applied for in ${sh.tel.y}`}</span></div>` : `<button class="act" id="shTel"><b>Apply for a telephone</b><span>Deutsche Post · Fernmeldeamt</span></button>`);
  rows.push(`<div class="row"><b>The saleswoman</b> <span class="muted small">${["doesn't know you", "knows your face", "a regular", "keeps things for you"][Math.min(3, sh.vk || 0)]}</span></div>`);
  return `<h3>Household</h3>${rows.join("")}`;
}
function bindShort(el) {
  const b = (id, f) => { const x = el.querySelector("#" + id); if (x) x.onclick = () => { closeSheet(); f(); }; };
  b("shWish", wishVisit); b("shCar", carSign); b("shTel", telApply);
}
const shortItem = () => (today() && clockOn()) ? wishRow() : null;

export { queueGame, queueResult, kaufQueue, kaufQueueOk, counterGift, wishOf, wishRow, wishVisit, carSign, carCheck, telApply, shortMonth, shortLines, shortHTML, bindShort, shortItem, WISH, WAIT };
