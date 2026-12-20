// ===================== Spoor C · W5 · DIENSTREIZEN NAAR WEST-BERLIJN =====================
// Een Vorgang-stap `k: "west"` (qengine.js) start de reis: Friedrichstraße (de hal, de controle, de tweede man), dan de
// Breitscheidplatz in 3D (zoo.js, world.setPlace), met de opdracht en wat je verder doet; terug via het station, of je blijft.
// Elke verleiding verhoogt S.west.risk (de tweede man schrijft het op); de nabespreking (talksW.js) leest S.west.
// Blijven = einde „westen“ (ending.js). De reis kost de rest van de dag (stap-veld time: 2). Saves: S.west, lui.
// Feiten en spelvrijheid: BRONNEN.md → *Spoor C · W5*.
import { ZX, buildZoo } from "./zoo.js";
import { KX, buildKreuzberg } from "./kreuzberg.js";
import { instance } from "./assets.js";
import { applyE, chips } from "./rules.js";
import { westBook, westControl } from "./frei.js";
import { S, esc, inbox, save, turn, world } from "./state.js";
import { closeModal, modal, refresh, setMode, toast } from "./ui.js";
import { sfx } from "./audio.js";

const W = () => S.west;
let X = null, CUR = null;   // X = 3D-plek, CUR = { id (Vorgang), st (stap) }
const y = () => turn().y;
const famW = () => S.ch >= 3 ? "Katrin and Jens" : "Katrin";
const TRIP = {
  w76: {
    second: "Zander", task: "station", taskL: "The colleague at Zoo",
    gate: "Friedrichstraße, seven in the morning, through the hall where people say goodbye. At the control a young officer of the Passkontrolle looks at your passport and the visa in it, then at your cap, which is too big, and then at Zander, who nods. On the platform the train for Zoo is already waiting, half empty, with a Reichsbahn conductor who looks at your uniform as if it were his.",
    arrive: "Bahnhof Zoo. The station belongs to your Reichsbahn, and the city outside does not. Zander says he will be at the kiosk at half past four, and then he is gone. You have until then.",
  },
  w87: {
    second: "Böttcher", task: "church", taskL: "The concert",
    gate: "Friedrichstraße, Saturday morning. Twenty-two singers in their best coats queue in the hall where people say goodbye, holding their scores like passports. Herr Böttcher counts them twice. At the control a young officer reads your name, looks up, and stamps your papers faster than anybody else's.",
    arrive: "Bahnhof Zoo, and then the short walk to the Breitscheidplatz. The choir rehearses in the church at two, and the concert is at five. Herr Böttcher counts the singers into the church and then looks at you, as if you were the twenty-third.",
  },
};

// ---------- de stap ----------
export function westStep(id, st) {
  const T = TRIP[st.trip]; if (!T) return; CUR = { id, st };
  S.west = { trip: st.trip, risk: 0, did: {}, dm: 20, stay: false, task: false };
  save(); sfx.door && sfx.door(); world.fade(0.75);
  modal(`<div class="kicker">Friedrichstraße · ${esc(st.trip === "w76" ? "Dienstreise" : "Reisekader")}</div><h1>Over the border</h1><div class="result">${esc(T.gate)}</div>
    <button class="next" id="nx">${st.trip === "w76" ? "Get on the train to Zoo" : "Through the control"}</button>`, m => { m.querySelector("#nx").onclick = () => { closeModal(); arrive(); }; }, { lock: true });
}
function arrive() { placeZoo(); arriveCard(); }
function arriveCard() {
  modal(`<div class="kicker">West Berlin · ${esc(String(y()))}</div><h1>Bahnhof Zoo</h1><div class="result">${esc(TRIP[W().trip].arrive)}</div><button class="next" id="nx">Go out into the street</button>`, m => m.querySelector("#nx").onclick = closeModal, { lock: true });
}
const OUT_OK = () => ["zoo", "xwest"].includes(world.place());   // spoor C · W5b: Kreuzberg hoort bij dezelfde reis
function placeZoo() {
  const ctx = world.opsCtx(), v = S.ch >= 3 ? 3 : 2, key = "z" + v;
  if (!X || X.key !== JSON.stringify({ v })) { if (X) X.dispose(); X = buildZoo({ ...ctx, car: n => { const c = instance(ctx.M, n); if (!c) return null; c.scale.setScalar(0.5); return c; } }, { v }); }
  if (world.getMode() !== "district") setMode("district"); X.g.visible = true; world.setWalking(true);
  const [sx, sz] = X.spot.ubahn;
  world.setPlace({ id: "zoo", b: [ZX - 64, ZX + 44, -29.8, 12], boxes: X.boxes, at: [ZX + sx, sz + 1.2, 0], pitch: 0.12, pts: pts, tick: X.tick, env: X.env,
    leave: () => { X.g.visible = false; setTimeout(() => { if (S && S.west && !S.west.back && !S.west.stay && !S.over && !OUT_OK()) back(true); }, 60); } });
  world.fade(0); refresh();
}
function pts() {
  if (!X || !S.west) return []; const T = TRIP[W().trip], sp = X.spot, o = [];
  const at = (k, label) => sp[k] && o.push({ id: "west:" + k, x: ZX + sp[k][0], z: sp[k][1], r: 2.3, label });
  at("station", W().task ? "Bahnhof Zoo · the train back" : T.task === "station" ? T.taskL : "Bahnhof Zoo");
  if (T.task === "church") at("church", T.taskL); else at("church", "The church");
  at("kiosk", "The newspaper kiosk"); at("cafe", "The café on the corner"); at("fruit", "The fruit stall"); at("phone", "A telephone box"); at("center", "The Europa-Center");
  if (sp.ubahn) o.push({ id: "west:xgo", x: ZX + sp.ubahn[0] + 5, z: sp.ubahn[1] + 1.2, r: 2, label: "U-Bahn · to Kottbusser Tor" });   // spoor C · W5b
  return o;
}

// ---------- tikken ----------
const spend = (k, dm, r = 1) => { const w = W(); w.did[k] = true; w.dm = Math.max(0, w.dm - dm); w.risk += r; save(); };
function card(kicker, title, text, opts) {
  sfx.click();
  modal(`<div class="kicker">${esc(kicker)}</div><h1>${esc(title)}</h1><div class="result">${esc(text)}</div>${opts.length ? `<div class="choices">${opts.map((c, i) => `<button class="ch" data-c="${i}"${c.dis ? " disabled" : ""}><b>${esc(c.t)}</b><span>${esc(c.d || "")}</span></button>`).join("")}</div>` : ""}<button class="next${opts.length ? " ghost" : ""}" id="nx">Walk on</button>`, m => {
    m.querySelector("#nx").onclick = closeModal;
    m.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { const c = opts[+b.dataset.c]; const x = c.go(); if (!x) return; applyE(x.e || {}); save(); refresh();
      modal(`<div class="kicker">${esc(kicker)}</div><h1>${esc(c.t)}</h1><div class="result">${esc(x.r)}</div>${chips(x.e)}<button class="next" id="nx">OK</button>`, mm => mm.querySelector("#nx").onclick = () => { closeModal(); refresh(); }, { lock: true }); });
  });
}
const DM = () => `You have ${W().dm} Deutschmarks left of the twenty.`;
export function westTap(id) {
  if (!id.startsWith("west:")) return false; if (!S.west) return true; const k = id.slice(5), w = W(), T = TRIP[w.trip], v76 = w.trip === "w76";
  if (k.startsWith("x")) return xTap(k);   // spoor C · W5b: Kreuzberg
  if (k === "station") { if (T.task === "station" && !w.task) return task76(); return goBack(); }
  if (k === "church") { if (T.task === "church" && !w.task) return concert87(); return card("Breitscheidplatz", "The church", v76 ? "The broken tower stands between the new church and the new bell tower like an old man between two policemen. People sit on the steps and eat ice cream in its shadow." : "The concert is over and the church is empty again. A woman in an apron sweeps up the programmes, and one of them has your name on it, in capitals.", []); }
  if (k === "kiosk") return card("Breitscheidplatz", "The kiosk", v76 ? "Forty newspapers hang on pegs like washing. Three of them have your country on the front page, and none of them would recognise it." : "The papers hang on pegs, and half of them have Gorbachev on the front. One headline asks whether the Wall will still be there in the year 2000.", [
    { t: "Buy a newspaper", d: "One mark. " + DM(), dis: w.did.kiosk || w.dm < 1, go: () => { spend("kiosk", 1); return { e: { c: 1 }, r: v76 ? "You read it on a bench, every page, even the advertisements. Then you fold it very small and leave it on the bench, because it cannot go back with you." : "You read about your own city in a foreign paper, and it is like hearing your own voice on a tape. You leave it on the bench for the next person." }; } },
    { t: "A paperback for the coat pocket", d: "Three marks. It has to come through the control with you. " + DM(), dis: w.did.book || w.dm < 3, go: () => { spend("book", 3, 2); westBook(v76); return { e: { c: 2 }, r: "It is thin enough for the inside pocket. The woman at the kiosk wraps it in nothing at all, because here a book is only a book. You stand with it against your chest and feel your own heart knocking on the cover." }; } },
    { t: "Just read the headlines", d: "Free, and nobody can write it down.", go: () => ({ e: {}, r: "You read the headlines from the pavement, the way you read files upside down on other people's desks. The kiosk man knows that look and lets you." }) },
  ]);
  if (k === "cafe") return card("Kurfürstendamm", "The café on the corner", "A waiter in a white jacket carries a tray with six cakes on it as if it were nothing. At the tables on the pavement people are reading and smoking and looking at nobody in particular.", [
    { t: "Sit down for a coffee", d: "Four marks with the cake. " + DM(), dis: w.did.cafe || w.dm < 4, go: () => { spend("cafe", 4); return { e: { c: 2 }, r: "The coffee comes in a pot, with a little jug of cream and a biscuit nobody asked for. Nobody looks at you. You realise that you have been waiting for somebody to look at you since Friedrichstraße." }; } },
  ]);
  if (k === "fruit") return card("Breitscheidplatz", "The fruit stall", "Bananas, oranges, lemons, and something green and hairy that the sign calls a kiwi. The man behind the stall says ‘bitte schön’ to everybody, even to the people who don't buy anything.", [
    { t: "Buy bananas for home", d: "Two marks, and a carrier bag. " + DM(), dis: w.did.fruit || w.dm < 2, go: () => { spend("fruit", 2, 2); return { e: { fam: 3 }, r: `You carry them in a plastic carrier bag with a name printed on it, which is a kind of advertisement. ${famW()} will ask where they came from, and you will say ‘from work’, which is true.` }; } },
  ]);
  if (k === "phone") {
    const thomas = S.flags.thomasGone84 && y() >= 1984;
    return card("Breitscheidplatz", "A telephone box", thomas ? "A yellow box with a telephone book on a chain. Your brother's number is not in it, but you know it by heart, because he wrote it on the back of a postcard in 1984." : "A yellow box with a telephone book on a chain. Somewhere in that book there are people who used to live in your street.", [
      thomas ? { t: "Ring Thomas", d: "Coins. The second man may be watching.", dis: w.did.phone, go: () => { spend("phone", 1, 3); S.flags.rangThomas87 = 1; return { e: { c: 4, fam: 2, d: 2 }, r: "He answers on the second ring. For a moment neither of you says anything, and then he says your name in the voice he had when you were both boys. You talk about nothing for eight minutes, and when the coins run out you are both still laughing." }; } }
        : { t: "Look up the old names", d: "Free. Nobody can see what you read.", dis: w.did.phone, go: () => { w.did.phone = true; save(); return { e: { c: 1 }, r: "You find three names from your own district, people who left before 1961. One of them has a dentist's practice in Steglitz. You don't write any of it down, and you remember all of it." }; } },
    ]);
  }
  if (k === "center") return card("Tauentzienstraße", "The Europa-Center", v76 ? "Twenty storeys of glass, with a star on the roof that turns all night. Inside there are shops on three floors, an ice rink and a fountain, and everything is lit as if electricity cost nothing." : "The star still turns on the roof. Inside there is a shop that sells only watches and another that sells only video cassettes, and a boy plays on an arcade machine that bleeps.", [
    { t: "Walk through it once", d: "Free. Look, don't touch.", go: () => { w.did.center = true; w.risk += 1; save(); return { e: { c: -1 }, r: "You walk in at one end and out at the other, and it takes you forty minutes. You bought nothing. Afterwards you cannot remember a single thing you saw, only that there was so much of it." }; } },
  ]);
  return true;
}
// ---------- spoor C · W5b: met de U-Bahn naar Kreuzberg, de Muur van de andere kant ----------
let KB = null;
function goX() {
  const ctx = world.opsCtx(), v = S.ch >= 3 ? 3 : 2;
  if (!KB || KB.v !== v) { if (KB) KB.dispose(); KB = buildKreuzberg({ ...ctx, car: () => null }, { v }); }
  W().risk += 2; W().did.xberg = true; save(); world.fade(0.75);
  KB.g.visible = true;
  world.setPlace({ id: "xwest", b: [KX - 50, KX + 48, -3.8, 7.2], boxes: KB.boxes, at: [KX - 44, -2.6, Math.PI / 2], pitch: 0.12, pts: xpts, tick: KB.tick, env: KB.env,
    leave: () => { KB.g.visible = false; setTimeout(() => { if (S && S.west && !S.west.back && !S.west.stay && !S.over && !OUT_OK()) back(true); }, 60); } });
  world.fade(0); refresh();
  toast(`<b>Kottbusser Tor.</b> ${esc(W().trip === "w76" ? "Zander did not see you go down the stairs. You think." : "Herr Böttcher was counting the altos. You think.")}`, 4200);
}
function xpts() {
  if (!KB || !S.west) return []; const sp = KB.spot, o = [];
  const at = (k, label) => sp[k] && o.push({ id: "west:x" + k, x: KX + sp[k][0], z: sp[k][1], r: 2.3, label });
  at("wall", "The Wall, from this side"); at("platform", "The viewing platform"); at("grocer", "The greengrocer"); at("pub", "The pub"); at("kiosk", "The Imbiss");
  o.push({ id: "west:xback", x: KX + sp.ubahn[0], z: sp.ubahn[1], r: 2, label: "U-Bahn · back to Zoo" });
  return o;
}
function xTap(k) {
  const w = W(), v76 = w.trip === "w76";
  if (k === "xgo") return card("Bahnhof Zoo", "The U-Bahn to Kreuzberg", `Eight stops on the U-Bahn take you to Kottbusser Tor, where the Wall ends the street. ${v76 ? "Zander" : "Herr Böttcher"} will notice that you were gone. He notices everything; it is his job.`, [
    { t: "Go to Kreuzberg", d: "The second man will write it down.", go: () => { closeModal(); goX(); return null; } }]);
  if (k === "xback") { world.fade(0.75); placeZoo(); toast("<b>Bahnhof Zoo.</b> Back where you are supposed to be.", 3200); return true; }
  if (k === "xwall") return card("Kreuzberg", "The Wall, from this side", v76
    ? "From this side the Wall is just a wall: grey slabs, a pipe along the top, and a few words in paint. A sign says you are leaving the American sector. Beyond it lies the side you crossed from this morning."
    : "From this side the Wall is painted from top to bottom: colours, names, slogans, a joke you understand and several you don't. Children play football against it. A sign tells you that you are leaving the American sector.", [
    { t: "Stand and look at it", d: "Free.", go: () => { w.did.xwall = true; save(); return { e: { c: 2 }, r: "On your side the Wall is a frontier, with a strip and a tower and an order to shoot. On this side it is the end of the street, and a ball bounces off it every few seconds." }; } },
    { t: "Copy what is written on it", d: "For the file. The second man may see.", dis: w.did.xcopy, go: () => { spend("xcopy", 0, 1); return { e: { xp: 2, c: -1 }, r: "You copy six slogans into your notebook, with the place and the time. Somebody in Berlin will be pleased with it. It is the most useless thing you have ever written down." }; } },
  ]);
  if (k === "xplatform") return card("Kreuzberg", "The viewing platform", "Wooden steps up to a small platform at the height of the Wall. Tourists climb it to look into the East. A man with a camera comes down and says ‘Nothing to see’, in English.", [
    { t: "Climb up and look", d: "The second man may see. Conscience +3.", dis: w.did.xplat, go: () => { spend("xplat", 0, 2); return { e: { c: 3, d: 1 }, r: "You look over the Wall into your own country: the sand, the lamps, the tower, a soldier with binoculars. He is looking at the platform, and for a moment he is looking at you. You come down before he can write anything." }; } },
  ]);
  if (k === "xgrocer") return card("Kreuzberg", "The greengrocer", `A Turkish greengrocer with his crates out on the pavement: peppers, aubergines, lemons, and things you have no word for. ${v76 ? "He greets you in Berlin dialect, and you answer in ministry German." : "His son weighs the lemons, and his father does the sums in his head."}`, [
    { t: "Buy something for home", d: "Two marks. " + DM(), dis: w.did.xgrocer || w.dm < 2, go: () => { spend("xgrocer", 2, 1); return { e: { fam: 2 }, r: "Three lemons in a paper bag. At the control in Friedrichstraße the guard looks at them for a long time, and then lets them through." }; } },
  ]);
  if (k === "xpub") return card("Kreuzberg", "Zum Goldenen Hahn", "A long bar, a jukebox, a dog under a table, and men who have been drinking here since before the Wall. Someone says ‘from over there’ when you come in, not quite unkindly.", [
    { t: "One beer at the bar", d: "Two marks. " + DM(), dis: w.did.xpub || w.dm < 2, go: () => { spend("xpub", 2, 2); return { e: { c: 1 }, r: "One beer, and a conversation about football with a man who wants to know what you do over there. You say ‘railway’. He nods, as if that explained something." }; } },
  ]);
  if (k === "xkiosk") return card("Kreuzberg", "The Imbiss", "A Turkish snack bar selling meat sliced from a turning spit, in flatbread with salad, for four marks.", [
    { t: "Eat one standing up", d: "Four marks. " + DM(), dis: w.did.xkiosk || w.dm < 4, go: () => { spend("xkiosk", 4, 1); return { e: { c: 1 }, r: "It is too big to eat with dignity, and nobody here is trying to. You eat it at the counter, and you think that Jens would like it." }; } },
  ]);
  return true;
}

// de opdracht 1976: de envelop
function task76() {
  const w = W();
  card("Bahnhof Zoo · the Reichsbahn office", "The colleague at Zoo", "The colleague is a heavy man with a Reichsbahn badge and a West Berlin accent, because the Reichsbahn employs West Berliners at its own station. He gives you a brown envelope, sealed, and says that the rosters are inside and that the rest is not his business.", [
    { t: "Put it in your coat", d: "Sealed is sealed.", go: () => { w.task = true; save(); return { e: { g: 1 }, r: "The envelope sits against your ribs for the rest of the day. It is heavier than rosters ought to be, and you don't think about it, very carefully." }; } },
    { t: "Open it in the washroom", d: "Steam and a fingernail. You know how.", go: () => { w.task = true; w.opened = true; save(); return { e: { c: 2, d: 2, xp: 2 }, r: "Rosters, as promised: names of West Berlin railwaymen, shifts, and beside some names a pencilled cross. You glue it shut again with soap and spit, which is not how they taught you at Stelle 12." }; } },
  ]);
}
// de opdracht 1987: het concert en Frau Lindner
function concert87() {
  const w = W();
  card("Kaiser-Wilhelm-Gedächtniskirche", "The concert", "The church is blue inside, as if the light came through water. The choir sings Bach in front of six hundred people who stand up afterwards and clap for a long time. When the choir files out, Frau Lindner, the second soprano, stays at the end of the pew. A young woman is waiting for her by the door, and it is her daughter.", [
    { t: "Look the other way", d: "You count to twenty-one.", go: () => { w.task = true; w.lindner = "let"; save(); return { e: { c: 6, d: 4 }, r: "You study the bell tower for a long time. When you look back, the pew is empty and the door is closing. Herr Böttcher counts the choir on the steps, gets to twenty-one, and looks at you." }; } },
    { t: "Walk her to the train", d: "Kindly, by the arm.", go: () => { w.task = true; w.lindner = "stop"; save(); return { e: { c: -8, g: 2 }, r: "You take her arm as if she were feeling faint, and she lets you, because there is nothing else to do. Her daughter follows you as far as the station and stops at the barrier, where the West ends for her." }; } },
  ]);
}
// terug
function goBack() {
  const w = W(), T = TRIP[w.trip];
  if (!w.task) return card("Bahnhof Zoo", "Not yet", w.trip === "w76" ? "Zander will ask about the envelope before he asks about anything else. The colleague is in the Reichsbahn office at the end of the concourse." : "The concert is at five. Herr Böttcher has asked you twice to be in the church when it starts.", []);
  sfx.click();
  modal(`<div class="kicker">Bahnhof Zoo · ${esc(T.second)} is waiting</div><h1>The train back</h1><div class="result">${esc(w.trip === "w76" ? "Zander stands by the kiosk with a newspaper he has not read. The train to Friedrichstraße goes in twelve minutes. The city behind you is still lit up, and it will be lit up tomorrow without you." : "The choir stands on the platform in two rows, as if it were going to sing again. Herr Böttcher counts. The train to Friedrichstraße goes in twelve minutes.")}</div>
    <div class="choices"><button class="ch" id="go"><b>Get on the train</b><span>Friedrichstraße, home, ${esc(famW())}.</span></button><button class="ch" id="stay"><b>Stay</b><span>Walk out of the station and don't come back.</span></button></div>`, m => {
    m.querySelector("#go").onclick = () => { closeModal(); back(false); };
    m.querySelector("#stay").onclick = () => stayAsk();
  }, { lock: true });
}
function stayAsk() {
  modal(`<div class="kicker">Bahnhof Zoo</div><h1>Are you sure?</h1><div class="result">${esc(`If you walk out of this station, you will never see Prenzlauer Berg again as the person you were this morning. ${famW()} will have visitors on Monday. Your name will be in other people's files for the rest of your life.`)}</div>
    <div class="choices"><button class="ch" id="stay"><b>Walk out</b><span>This ends the game.</span></button><button class="ch" id="go"><b>Get on the train</b><span>Nobody saw you hesitate. Almost nobody.</span></button></div>`, m => {
    m.querySelector("#go").onclick = () => { closeModal(); W().risk += 2; back(false); };
    m.querySelector("#stay").onclick = () => { closeModal(); W().stay = true; save(); world.setPlace(null); import("./ending.js").then(e => e.finish("westen")); };
  }, { lock: true });
}
function back(silent) {
  const w = W(); if (!w || w.back) return; w.back = true; save();
  if (world.place() === "zoo") world.setPlace(null);
  refresh();
  if (!silent) toast(`<b>Friedrichstraße.</b> ${esc(w.trip === "w76" ? "The guard at the control does not look at your cap this time." : "Twenty-two coats, or twenty-one, go through the control in silence.")}`, 4200);
  { const fc = westControl(); if (fc) { toast(esc(fc), 7000); inbox("life", "Friedrichstraße, the control", fc); refresh(); } }   // Q5: de pocket in de jaszak
  const c = CUR; CUR = null;
  if (c) import("./qengine.js").then(q => { q.qAdvance(c.id); q.qRunAuto(); });
}
