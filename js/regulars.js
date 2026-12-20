// ===================== Spoor C · plekken met een eigen karakter (19 dec) =====================
// Uit de ontwerpronde (punt J8): eerst de bestaande plekken onderscheidend maken, dan pas nieuwe. Per plek buiten de wijk:
//  1. een vaste figuur (de ‘regular’) die je over de Aktes heen terugziet en die onthoudt wat je de vorige keer deed (S.regs);
//  2. iemand uit je eigen cast die je daar niet verwacht (Thomas, Pohl, Gerd, de Volunteers): kost niets;
//  3. bewoners uit je eigen wijk, ver van huis (zoals op de Alex): kijken of groeten, telt als het ene ding van de uitstap.
// Haakjes: ubahn.arriveFar → placeTrip(dest, X); triplife.tripPts → regPts; triplife.tripTap → regTap. Geen saveversie (lui).
import { TRAITS } from "./data.js";
import { applyE, chips } from "./rules.js";
import { envFor } from "./turn.js";
import { P, Pron, S, addLog, conf, discoverLinks, esc, free, pron, save, trLabel, turn } from "./state.js";
import { closeModal, modal, personView, refresh, sheet } from "./ui.js";
import { dkey, hash, known, note, placeAt, who } from "./residents.js";
import { famL } from "./clock.js";
import { sfx } from "./audio.js";

const V = () => (S.ch >= 4 ? 5 : S.ch);
const F = f => !!(S.flags && S.flags[f]);
const mem = d => (S.regs = S.regs || {})[d] || (S.regs[d] = { n: 0, k: null, y: null });

// ---------- 1 · de vaste figuren ----------
// text(v, m): m = wat je de vorige keer deed (m.k) en in welk jaar (m.y). ch: twee keuzes; k = wat ze onthouden.
const REGS = {
  fhain: {
    at: [-11.8, 11.4], ry: Math.PI, fig: "fig_burgeres", name: "Frau Dorn", label: "Frau Dorn, the bookseller",
    text: (v, m) => [
      v === 1 ? "A young assistant is putting bookmarks into the crime novels on the bottom shelf, each with a name on it. Her name is Ilse Dorn, and she says that every customer here reads crime novels, because in them the police are always cleverer than everybody else."
      : v === 2 ? "Frau Dorn runs the crime shelf now, and she keeps a drawer under the counter for regular customers. In this shop the drawer is called ‘the reserve’, as if it were an army."
      : v === 3 ? "Frau Dorn has grey in her hair and a list of waiting customers that is longer than the shelf. When a new title comes in, she rings the first three on her list and tells them that the book they have waited for has finally come in."
      : "The shop has a new owner from Munich. Frau Dorn still works here, on probation, and she arranges the West German paperbacks in the window as carefully as she once arranged the classics.",
      m.k === "rec" ? `She remembers you from ${m.y}. ‘You were the one who wanted a book with no murder in it,’ she says. ‘I still haven't found you one.’`
      : m.k === "who" ? `She remembers you from ${m.y}, and she is polite to you in a way that takes a lot of effort. She doesn't ask what you are looking for.` : "",
    ].filter(Boolean).join("\n\n"),
    ch: [
      { k: "rec", t: "Ask what she would recommend", d: "Family +2, Conscience +1.", e: { fam: 2, c: 1 }, r: () => `She gives you a crime novel with a red cover and says the ending is better than the beginning, which is unusual. ${famL() === "your mother" ? "Your mother" : "Katrin"} reads it in two evenings and says that Frau Dorn was right.` },
      { k: "who", t: "Ask who reserves what", d: "Favour +1, Conscience −2.", e: { g: 1, c: -2, xp: 2 }, r: () => "She shows you the drawer because you ask her to. Every book in it has a slip with a name, and the names are in her handwriting. You write down four of them. She watches you do it and says nothing, and afterwards she closes the drawer more gently than she opened it." },
    ],
  },
  bornholm: {
    at: [-46, 3.2], ry: -Math.PI / 2, fig: "fig_arbeider", name: "Herr Kaminski", label: "Herr Kaminski, with a wheelbarrow",
    text: (v, m) => [
      v === 1 ? "An old man is pushing a wheelbarrow full of apples away from the railway. His name is Herr Kaminski, and his allotment is the last one in the row by the new fence. ‘They say the last row is going,’ he says. ‘The apples are coming with me.’"
      : v === 2 ? "Herr Kaminski still has an allotment, three rows further back than he used to. On a clear day he can see his old apple tree on the other side of the fence. It is still producing, he says, but for nobody."
      : v === 3 ? "Herr Kaminski is over eighty now, and his grandson pushes the wheelbarrow. He grows tomatoes behind the inner wall and waves to the soldier in the watchtower every morning. The soldier never waves back, but he is always a different soldier."
      : "Herr Kaminski has walked into the old border strip with a spade. Somewhere under the raked sand there was once an apple tree, and he is trying to find out where.",
      m.k === "help" ? `He knows you from ${m.y}. ‘You carried the apples,’ he says. ‘Nobody else in a good coat ever did.’`
      : m.k === "ask" ? `He knows you from ${m.y}. ‘You were the one asking about the soldiers,’ he says, and he moves the wheelbarrow between you and him.` : "",
    ].filter(Boolean).join("\n\n"),
    ch: [
      { k: "help", t: () => V() === 5 ? "Help him dig" : "Help him push", d: "Conscience +2.", e: { c: 2 }, r: () => V() === 5 ? "You dig with him for an hour and find a brick, a bottle, a cartridge case and finally a root. ‘That's her,’ says Herr Kaminski, and he sits down on the sand." : "You push the wheelbarrow to the end of the street. Herr Kaminski gives you three apples for your trouble, and they are the best apples you have eaten this year." },
      { k: "ask", t: "Ask about the soldiers", d: () => V() === 5 ? "Conscience −1." : "Favour +1, Conscience −2.", e: () => V() === 5 ? { c: -1 } : { g: 1, c: -2, xp: 2 }, r: () => V() === 5 ? "‘They've gone,’ he says. ‘They went home like everybody else. What else did you want to know?’ You find that you don't know." : "He tells you when the guards change and which of them smokes on duty. You write it down. Then you wonder who wants to know that, apart from people like you." },
    ],
  },
  pankow: {
    at: [14, -2.4], ry: Math.PI / 2, fig: "fig_burger", name: "Herr Bonk", label: "Herr Bonk, the park keeper",
    text: (v, m) => [
      v === 1 ? "The park keeper, Herr Bonk, is raking the gravel in front of the Schloss. The President who lived here has died, and now the Council of State meets in the building. ‘More cars,’ says Herr Bonk, ‘and the same gravel.’"
      : v === 2 ? "Herr Bonk rakes the gravel twice on days when a state guest is staying at the Schloss. He can tell you which country they come from by the cars, and how important they are by the number of times he has to rake."
      : v === 3 ? "Herr Bonk is near retirement. He says that he has raked for presidents and councils, and that every one of them walked on the grass."
      : "Herr Bonk is retired, but he still comes to the park every morning. In the winter of eighty-nine and ninety the Round Table met in the Schloss, and he says that it was the first time anybody had asked him the way to the toilets politely.",
      m.k === "walk" ? `He remembers you from ${m.y}. ‘You're the one who walked round the pond with me,’ he says. ‘Twice, if I remember.’`
      : m.k === "cars" ? `He remembers you from ${m.y}, and he remembers what you asked him. This time he tells you about the weather.` : "",
    ].filter(Boolean).join("\n\n"),
    ch: [
      { k: "walk", t: "Walk round the pond with him", d: "Conscience +2.", e: { c: 2 }, r: () => "He shows you where the herons nest, which bench is warm in the morning and which tree is older than the Schloss. He does not say a word about the cars. That is the kindest thing anybody has done for you this month." },
      { k: "cars", t: () => V() === 5 ? "Ask about the Round Table" : "Ask who came last week", d: () => V() === 5 ? "Conscience +1." : "Favour +1, Conscience −1.", e: () => V() === 5 ? { c: 1 } : { g: 1, c: -1, xp: 2 }, r: () => V() === 5 ? "‘They sat at a round table so that nobody was at the head of it,’ he says. ‘Then they argued about who should sit next to the door.’" : "He tells you about three black cars, a flag he didn't know and a man who fed the ducks with a whole roll. You put it all in your notebook. The ducks are the only part that anybody will believe." },
    ],
  },
  weissensee: {
    at: [6, 10.4], ry: Math.PI, fig: "fig_burger", name: "Herr Schimmel", label: "Herr Schimmel, on his bench",
    text: (v, m) => [
      v === 1 ? "An old man in a hat sits on the same bench every Sunday and reads Neues Deutschland from the back. His name is Herr Schimmel, and he used to teach mathematics. ‘The sports page is the only page where you can check the figures,’ he says."
      : v === 2 ? "Herr Schimmel is on his bench with his newspaper, open at the football. He supports Union, which plays in Köpenick, and he is not very polite about the other Berlin club, the one that belongs to the Ministry."
      : v === 3 && ["1989-aug", "1989-sep", "1989-okt", "1989-nov4", "1989-nov"].includes(turn().key) ? "Herr Schimmel is in a good mood. The Ministry's club won the league ten times in a row, and this year Dresden has finally beaten them. ‘Even the referees needed a holiday,’ he says, not quietly enough."
      : v === 3 ? "Herr Schimmel's club has never been champion. The Ministry's club has won the league every year since 1979. ‘The referees must be very tired by now,’ says Herr Schimmel, not quietly enough."
      : "Herr Schimmel reads a West Berlin tabloid now, still from the back. The Ministry's club has a new name, and it is losing. ‘I waited ten years for this,’ he says, ‘and it's not as nice as I expected.’",
      m.k === "foot" ? `He remembers you from ${m.y}. ‘You were the one who knew the Union team,’ he says, and he moves up on the bench.`
      : m.k === "ref" ? `He remembers you from ${m.y}. He folds his newspaper so that you cannot see which page he was reading.` : "",
    ].filter(Boolean).join("\n\n"),
    ch: [
      { k: "foot", t: "Talk football with him", d: "Conscience +1, District +1.", e: { c: 1, bu: 1 }, r: () => V() === 1 ? "You talk about the Oberschöneweide team for half an hour. You know less than he does, and you let him tell you everything again. When you leave he shakes your hand as if you had signed something." : "You talk about Union for half an hour. You know less than he does, and you let him tell you everything again. When you leave he says ‘Eisern’, which is what Union people say, and you say it back without thinking." },
      { k: "ref", t: "Note what he says", d: () => V() === 5 ? "Conscience −1." : "Favour +1, Conscience −2.", e: () => V() === 5 ? { c: -1 } : { g: 1, c: -2, xp: 2 }, r: () => V() === 5 ? "You catch yourself writing it down, out of habit, on the back of a tram ticket. Then you throw the ticket into the lake. A duck looks at it with interest." : V() <= 2 ? "‘A remark about the Ministry's club,’ you write, ‘which can be understood as a remark about the Ministry.’ You are fairly sure that Herr Schimmel would find it funny." : "‘A remark about the referees,’ you write, ‘which can be understood as a remark about the Ministry.’ You are fairly sure that Herr Schimmel would find it funny." },
    ],
  },
  mitte: {   // G3 (20 dec): de garderobejuffrouw van de Staatsoper (historicus: heropend 4-9-1955, „Deutsche Staatsoper“ in de DDR-tijd)
    at: [18.2, 13.4], ry: Math.PI, fig: "fig_burgeres", name: "Frau Kühnel", label: "Frau Kühnel, at the side door of the opera",
    text: (v, m) => [
      v === 1 ? "A young woman in a black overall is smoking at the side door of the Staatsoper. Her name is Hanne Kühnel, and she runs the cloakroom. Until August, she says, a few of the coats came from the other side of the city. Since then those hooks stay empty, and the tips are smaller."
      : v === 2 ? "Frau Kühnel still runs the cloakroom of the Staatsoper, and she knows the regulars by their coats. She says that the important people always collect their coats last, so that the whole foyer can watch them being fetched."
      : v === 3 ? "Frau Kühnel has run the cloakroom for more than twenty years. The diplomats' coats have labels from shops in the West, she says, and the diplomats always check their pockets twice. She has stopped finding either thing interesting."
      : "Frau Kühnel has kept her job at the Staatsoper, although the house has a new director. She says the coats are exactly the same as before. Only the tips are in Deutschmarks now, and people give fewer of them.",
      m.k === "rec" ? `She remembers you from ${m.y}. ‘You asked about the music and not about the people,’ she says. ‘That doesn't happen very often at my counter.’`
      : m.k === "who" ? `She remembers you from ${m.y}. She puts out her cigarette and says that she has to go back to her counter now, although the interval is a long way off.` : "",
    ].filter(Boolean).join("\n\n"),
    ch: [
      { k: "rec", t: "Ask what is worth seeing", d: "Family +2, Conscience +1.", e: { fam: 2, c: 1 }, r: () => `She tells you which evening to come and which seats to ask for, and she writes the date on the back of a cloakroom token for you. ${famL() === "your mother" ? "Your mother" : "Katrin"} keeps the token in her purse for weeks.` },
      { k: "who", t: () => V() === 5 ? "Ask who used to come" : "Ask whose coats stay longest", d: () => V() === 5 ? "Conscience −1." : "Favour +1, Conscience −2.", e: () => V() === 5 ? { c: -1 } : { g: 1, c: -2, xp: 2 },
        r: () => V() === 5 ? "She tells you two names from the old days, then stops in the middle of a third one. ‘You don't need to know that any more,’ she says, ‘and neither do I.’" : "She tells you, because you ask her in the tone that people like you use. You write down three names and the numbers of their tokens. She watches you put the notebook away, and she doesn't light another cigarette." },
    ],
  },
};

// ---------- 2 · je eigen cast, waar je ze niet verwacht ----------
const CAMEO = {
  fhain: { at: [20.6, 10.8], ry: Math.PI, fig: "fig_burger", who: "thomas", label: "Thomas, at a window table", if: () => V() <= 2 || (V() === 3 && !F("thomasGone84")),
    text: () => V() === 1 ? "Your brother Thomas is in the café with a coffee and a napkin, drawing the arcade. ‘They built this palace for the workers,’ he says, ‘and forgot to fix the tiles. One of them nearly killed me last week.’"
      : "Thomas is sitting alone at a window table, reading the Berliner Zeitung from the back. He sees you, and decides to finish the article before he looks up again.",
    hi: () => V() === 1 ? "You sit with him for ten minutes. He shows you the drawing and explains why the tiles fall off. You understand half of it, and he lets you pay." : "He folds the paper and asks about Jens. You talk about Jens for a quarter of an hour, and about nothing else, very carefully.", e: { fam: 1 } },
  bornholm: { at: [-52, -3.3], ry: Math.PI / 2, fig: "fig_burger", who: "pohl", label: "Herr Pohl, with a notebook", if: () => V() >= 2,
    text: () => V() === 2 ? "Herr Pohl, your neighbour, is standing at the railing near the bridge with a notebook, counting the West Berlin S-Bahn trains that run through the closed station below. ‘Those are our trains, you know,’ he says. ‘The Reichsbahn runs them, even over there. And they're punctual.’"
      : V() === 3 && turn().y < 1984 ? "Herr Pohl is at the railing near the bridge with his notebook, counting the West Berlin S-Bahn trains that run through the closed station below. ‘Those are our trains, you know,’ he says. ‘The Reichsbahn runs them, even over there. And they're punctual.’"
      : V() === 3 ? "Herr Pohl is at the railing with his notebook again, watching the trains below. Since January the West Berlin S-Bahn has belonged to their own transport company, and Pohl has not forgiven them. ‘Two minutes late,’ he says. ‘That would never have happened under us.’"
      : "Herr Pohl is coming out of the reopened station with a ticket in his hand. He has ridden through Bornholmer Straße eleven times today, just because it stops now. ‘It stops,’ he tells you. ‘I've written to them to say thank you.’",
    hi: () => "You stand with him for a while and count trains. He shows you his notebook: years of times, in his small, neat handwriting. You are not sure which of you finds that more interesting.", e: { c: 1 } },
  pankow: { at: [-18, 2.6], ry: 0, fig: "fig_arbeider", who: "gerd", label: "Gerd, up a ladder", if: () => V() === 2 || V() === 3,
    text: () => "Gerd Mahlow, the electrician, is up a ladder at a street lamp on the Majakowskiring. ‘Even the lamps where important people used to live go out,’ he says. ‘They just get repaired faster.’",
    hi: () => "You hold the ladder for him without being asked. He finishes the lamp, comes down and says ‘Thank you’, which is more than he usually says to you in a year.", e: { c: 1 } },
  weissensee: { at: [-12, 9.8], ry: Math.PI, fig: "fig_vrouw", two: [-10.8, 10.4, "fig_burger"], who: "vols", label: "The Volunteers, on their Sunday outing", if: () => V() <= 3,
    text: () => `Frau Grabowski and Herr Mundt, the two pensioners who watch everything on Kollwitzplatz, are walking round the lake with ${S.ch === 1 ? "Lotte" : S.ch === 2 ? "Lotte II" : "Lotte III"} on a lead. They are practising on the ducks, and Mundt has his stopwatch out.`,
    hi: () => "‘Comrade!’ says Frau Grabowski, loudly enough for the whole lake. ‘We are off duty.’ Mundt shows you his notes on the ducks: one of them crossed the lake three times in an hour, which he finds suspicious.", e: { c: 1, bu: 1 } },
};

// ---------- 3 · bewoners uit je wijk, ver van huis ----------
const FOLK_AT = { fhain: [[0, 5.5], [-20, 1.4]], bornholm: [[-62, 3.2], [-20, 3.2]], pankow: [[-50, -2.6], [4, 2.6]], weissensee: [[-20, -3], [26, 13.6]] };
const DEST_I = { fhain: 0, bornholm: 1, pankow: 2, weissensee: 3 };
function farFolk(dest) {
  if (!S || S.civ) return [];
  const tod = envFor().tod;
  return S.people.filter(p => (free(p) || p.status === "im") && !p.family && !p.secretIM && placeAt(p, tod) === "ubahn" && hash(p.id + dkey() + "far") % 4 === DEST_I[dest]).slice(0, 2);
}
const FIG = p => p.sex === "f" ? (p.age > 45 ? "fig_vrouw" : "fig_burgeres") : hash(p.id) % 2 ? "fig_arbeider" : "fig_burger";
const SCENE = {
  fhain: "{P} is walking slowly along the arcade, looking into the shop windows one after another, as if the Allee were a long corridor in a museum.",
  bornholm: "{P} is standing at the corner, looking up Bornholmer Straße towards the bridge, the way people look at the sea.",
  pankow: "{P} is sitting on a bench by the Panke with a paper bag of rolls, feeding most of them to the ducks.",
  weissensee: "{P} is walking round the lake with {his} coat open, on {his} own, in no hurry at all.",
};
const T = (s, p) => s.replaceAll("{P}", known(p) ? p.fn : Pron(p)).replaceAll("{p}", known(p) ? p.fn : pron(p)).replaceAll("{he}", pron(p)).replaceAll("{his}", p.sex === "f" ? "her" : "his");

// ---------- plaatsen, tikpunten, tikken ----------
let HERE = { dest: null, X: null, list: [] };
const put = (X, i, at, ry, fig) => X.put ? X.put(i, at[0], at[1], ry, fig) : null;
export function placeTrip(dest, X) {
  if (HERE.X && HERE.X.unput) HERE.X.unput(HERE.list.map(h => h.s).filter(Boolean));
  HERE = { dest, X, list: [] };
  if (!X || !X.put) return;
  const R = REGS[dest], C = CAMEO[dest]; let i = 40;
  if (R) HERE.list.push({ id: `reg:${dest}`, at: R.at, s: put(X, i++, R.at, R.ry, R.fig), label: () => R.label });
  if (C && C.if()) { HERE.list.push({ id: `cam:${dest}`, at: C.at, s: put(X, i++, C.at, C.ry, C.fig), label: () => C.label }); if (C.two) HERE.list.push({ s: put(X, i++, C.two, C.ry, C.two[2]) }); }
  farFolk(dest).forEach((p, k) => { const at = FOLK_AT[dest][k]; HERE.list.push({ id: `far:${dest}:${p.id}`, at, s: put(X, i++, at, 0, FIG(p)), label: () => known(p) ? p.name : "Somebody from your district" }); });
}
export function regPts(dest, ox) {
  if (HERE.dest !== dest) return [];
  return HERE.list.filter(h => h.id).map(h => ({ id: h.id, x: ox + h.at[0], z: h.at[1], r: 1.7, pri: 0.4, label: h.label() }));
}
const lbl = x => typeof x === "function" ? x() : x;
export function regTap(id, nameOf, used, USED, done) {
  const [k, dest, pid] = id.split(":");
  if (k === "reg") { const R = REGS[dest], m = mem(dest), no = used(); sfx.click();
    modal(`<div class="kicker">${esc(nameOf(dest))} · a regular</div><h1>${esc(R.name)}</h1><div class="result">${esc(R.text(V(), m))}</div>
      ${no ? `<p class="note">${esc(USED())}</p>` : `<div class="choices">${R.ch.map((c, i) => `<button class="ch" data-c="${i}"><b>${esc(lbl(c.t))}</b><span>${esc(lbl(c.d))}</span></button>`).join("")}</div>`}<button class="next${no ? "" : " ghost"}" id="nx">Walk on</button>`, mo => {
      mo.querySelector("#nx").onclick = closeModal;
      mo.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { const c = R.ch[+b.dataset.c]; m.n++; m.k = c.k; m.y = turn().y; done(nameOf(dest), R.name, { r: c.r(), e: lbl(c.e) }); });
    });
    return true; }
  if (k === "cam") { const C = CAMEO[dest]; sfx.click();
    modal(`<div class="kicker">${esc(nameOf(dest))} · somebody you know</div><h1>${esc(C.label.split(",")[0])}</h1><div class="result">${esc(C.text())}</div>
      <div class="choices"><button class="ch" id="hi"><b>Stop and say hello</b><span>It costs nothing. You have the time.</span></button></div><button class="next ghost" id="nx">Walk on</button>`, mo => {
      mo.querySelector("#nx").onclick = closeModal;
      mo.querySelector("#hi").onclick = () => { const seen = (S.cameo = S.cameo || {}), key = `${C.who}:${dest}:${turn().key}`; const e = seen[key] ? {} : C.e; seen[key] = 1; applyE(e); save(); refresh(); sfx.paper();
        modal(`<div class="kicker">${esc(nameOf(dest))}</div><h1>${esc(C.label.split(",")[0])}</h1><div class="result">${esc(C.hi())}</div>${chips(e)}<button class="next" id="nx">OK</button>`, m2 => m2.querySelector("#nx").onclick = () => { closeModal(); refresh(); }, { lock: true }); };
    });
    return true; }
  if (k === "far") { const p = P(pid); if (!p) return true; const no = used(), tod = envFor().tod; sfx.click();
    modal(`<div class="kicker">${esc(nameOf(dest))} · from your own district</div><h1>${esc(who(p))}</h1><div class="result">${esc(T(SCENE[dest], p))}</div>
      ${no ? `<p class="note">${esc(USED())}</p>` : `<div class="choices"><button class="ch" id="w"><b>Watch from a distance</b><span>No manpower. People are careless where nobody knows them.</span></button><button class="ch" id="h"><b>Go over and say hello</b><span>As a neighbour, a long way from home.</span></button></div>`}<button class="next${no ? "" : " ghost"}" id="nx">Walk on</button>`, mo => {
      mo.querySelector("#nx").onclick = closeModal; if (no) return;
      mo.querySelector("#w").onclick = () => { const c = p.traits.find(t => TRAITS[t] && !TRAITS[t].tw && !conf(p, t)), hit = c && hash(p.id + dkey() + dest) % 100 < 50; p.pages += 2; note(p, tod, "ubahn", true); addLog(p, `Watched at ${nameOf(dest)}`); if (hit) { p.known[c] = { s: "zeker", src: "own" }; discoverLinks(); }
        done(nameOf(dest), "From a distance", { r: T(hit ? "After a while somebody joins {p}, and they walk on together, talking with their heads down. In your own street {he} would never walk like that. Far from home, people forget which of their faces they have put on." : "Nothing happens. {P} has come all this way to do nothing, slowly, where nobody knows {him}. You write down the time, and then you feel faintly ashamed of the time.".replaceAll("{him}", p.sex === "f" ? "her" : "him"), p) + (hit ? `\n\n✓ ${p.name}: ${trLabel(c)}` : ""), e: { xp: hit ? 4 : 2 }, pid: p.id }); };
      mo.querySelector("#h").onclick = () => { const l = (p.dis || 0) < 35; p.dis = Math.max(0, (p.dis || 0) - (l ? 4 : 0)); p.pages += 1; addLog(p, `Met by chance at ${nameOf(dest)}`);
        done(nameOf(dest), "A neighbour", { r: T(l ? "{P} is surprised, and then glad. Two people from the same street who meet this far from home are nearly friends, and {he} tells you the best way back." : "{P} greets you before you can greet {him}, and explains at once why {he} is here, for how long, and by which tram {he} is going home. Nobody asked.".replaceAll("{him}", p.sex === "f" ? "her" : "him"), p), e: l ? { bu: 2, c: 1 } : { c: -2, xp: 2 }, pid: p.id }); };
    });
    return true; }
  return false;
}
export { REGS, CAMEO };
