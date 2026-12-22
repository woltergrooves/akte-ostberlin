// ===================== Hoofdlijn 2.0 · Epiloog 1992 · scripts writers' room (zie EPILOOG-WR.md) =====================
// Verhaal 3.0 (22 dec): herschreven volgens VERHAAL-3.md §1, §5 en §8. Omslagpunt = kid92; writer92 eindigt met de naam (nameSaid92).
// B4: geïmporteerd in rules.js. Formaat als talks1/2/3.js (`ends`, `nr9`).
// ctx levert {N} (voornaam kind), {D} (de dode), {R} (rang speler).
// Eindes per figuur in S.tunnel.e92 = { thomas, kid, katrin, kessler, writer }: forgave / not / never (writer: kind / ask / quiet).
import { ECHO, echo } from "./echo.js";   // L5
import { kidOf } from "./quest.js";
import { botched, done4, filled, found, heard } from "./acties.js";   // V4: uitkomst van de handeling vóór dit gesprek
const K = (...ks) => S => ks.includes(kidOf(S));
const keep = k => S => S.own?.keeper === k;
const nkeep = k => S => S.own?.keeper !== k;
const F = f => S => !!S.flags?.[f];
const nF = f => S => !S.flags?.[f];
const T = (k, v) => S => S.tunnel?.[k] === v;
const E = (who, v) => S => { ((S.tunnel ||= {}).e92 ||= {})[who] = v; };
// Welke bladzijde Thomas vond (de zwaarste telt): plan 1976 > weigering 1984 > lijst 1976 > rapport 1961 > nepplan 1976
const tPage = S => {
  const f = S.flags || {};
  return f.thomasPlan ? "plan" : f.thomasKept84 ? "kept" : f.thomasListed ? "list" : f.thomasNamed61 ? "named" : f.thomasSoft ? "soft" : null;
};
const TP = v => S => tPage(S) === v;
const hasPage = S => !!tPage(S);
const noPage = S => !tPage(S);
// V3 (22 dec): oude keuzes en zijsystemen die hier terugkomen. Skat: iemand van je vaste tafel (S.skat, weekend.js), als hij er nog is.
const skat92 = S => { const p = ((S.skat || {}).p || []).map(id => (S.people || []).find(q => q.id === id)).find(q => q && q.status !== "gevangen" && q.status !== "gevlucht"); return p ? p.name : ""; };
const sent61 = S => { const p = S.tunnel?.pic61; return p && p !== "none" && !S.flags?.film61out && !S.flags?.pic61kept ? p : null; };
// Is de doos 1977/0412 voor het kind te lezen?
// Keuze bij de schrijver (moment 8), via vlaggen op de opties
const W = S => S.flags?.writerKind92 ? "kind" : S.flags?.writerAsk92 ? "ask" : "quiet";
const boxRead = S => ["archive", "kid"].includes(S.tunnel?.folder89);

// ---------- Verhaal 3.0 (22 dec): hoogstens twee oude keuzes per gesprek; de zwaarste wint ----------
const dead = d => S => S.tunnel?.dead === d;
const her = S => S.tunnel?.dead === "Ilse Brenner";
const him = S => her(S) ? "her" : "him", his = S => her(S) ? "her" : "his";
const gone84 = F("thomasGone84"), stayed84 = nF("thomasGone84");
const top = (n, list) => (k => S => list.filter(([, f]) => f(S)).slice(0, n).some(([x]) => x === k));
// wie er in de rij staat (thomas92): één bekende
const inQueue = top(1, [["jail", S => !!echo(S, "jail", 1961, 1989)], ["lindner", F("lindnerStopped")], ["herta", F("hertaPraised62")], ["vol", S => !!S.tunnel?.volLast], ["skat", S => !!skat92(S)]]);
// wat Thomas naast de bladzijde met jouw naam nog vond
const tMore = top(1, [["times", F("timesFalse")], ["tram", F("thomasCrowd61")], ["beer", S => hasPage(S) && !!S.flags?.wenzelKept76], ["photo", S => hasPage(S) && sent61(S) === "crowd"]]);
const kidMore = top(1, [["im", F("kidIM77")], ["card", F("kidFiled76")], ["fuchs", T("kid3", "told")]]);
const katMore = top(1, [["telegram", F("telegramKessler62")], ["routine", F("saidRoutine88")], ["theirs", F("saidTheirs88")], ["essay", F("essayKatrin")], ["post", S => S.post12 != null], ["upstairs", () => true]]);
const five89 = S => !!(S.flags?.fiveTook89 || S.flags?.fiveFinish89 || S.flags?.fiveAsked89);
const fuMore = top(2, [["box", T("folder89", "fuchs")], ["five", five89], ["candle", F("stood89")], ["cards", F("cardsHome89")], ["kid", T("kid3", "told")], ["dirt", F("fuchsDirt")], ["vote", S => ["out", "speak"].includes(S.app?.did?.vote89)], ["thesis", T("v2", "refused")]]);
const ownMore = top(2, [["lindner", F("lindnerStayed")], ["loose", S => Object.values(S.loose || {}).some(x => x.s >= 2)], ["hoa", S => ["taken", "customer", "closed"].includes(S.tunnel?.hoa)], ["house", T("house", "gold")], ["vol", T("volLast", "kept")]]);
const keMore = top(2, [["signed", F("kesslerBetrayed88")], ["blame", F("childBlame")], ["orders", F("orders92")], ["debt", S => !!(S.flags?.debtPaid87 || S.flags?.debtCopy87 || S.flags?.debtRefused87)], ["sister", S => !!(S.flags?.kesslerShielded88 || S.flags?.kesslerWarned88)], ["gis", S => !!(S.flags?.gisCold88 || S.flags?.gisStruck88 || S.flags?.gisKept88 || S.flags?.gisTold88)], ["pros", F("fuchsReported92")]]);
const jeMore = top(2, [["hall", S => !!(S.flags?.jensStayed89 || S.flags?.jensBed89)], ["lied", F("liedJens92")], ["church", T("jens89", "stood")], ["quiet", S => W(S) === "quiet"]]);
const and = (...fs) => S => fs.every(f => f(S));

export const TALKS92 = {
  // ── 1 · donderdag 2 januari 1992 · de keuken, Kollwitzstraße 12 · Katrin en Jens ──
  // Handeling: het formulier (bestaand `form`-spel, FORMS.antrag92). Uitkomst own92 = applied / not / katrin.
  form92: {
    cast: {
      katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff },
      jens: { n: "Jens", fig: "fig_burger", teen: true, key: 0xc8e6c9 },
    },
    ends: {
      applied: { e: { c: 2 }, fx: S => { (S.tunnel ||= {}).own92 = "applied"; }, r: "Under ‘Remarks’ you write out the full name of the Ministry. It doesn't fit in the box, so you carry on in the margin." },
      not:     { e: { c: -1 }, fx: S => { (S.tunnel ||= {}).own92 = "not"; }, r: "Your form stays in the kitchen, with the warranty for the fridge. Jens looks at the place where it was, and then he eats his breakfast." },
      katrin:  { e: { fam: 1 }, fx: S => { (S.tunnel ||= {}).own92 = "katrin"; }, r: "You sign where Katrin made her pencil cross, and she posts it on her way to work. You never see what she wrote under ‘Reason’." },
    },
    start: "radio",
    nodes: {
      radio: {
        lines: [
          { who: "nar", t: "Thursday, 2 January 1992, in your kitchen. The radio says that from today, anyone may apply to see their file." },
          { who: "nar", t: "On the oilcloth lie two application forms. Katrin has already filled hers in, in capital letters.", if: nkeep("katrin") },
          { who: "nar", t: "The form asks for your name, your birth name and your addresses. A line for a reason says ‘if applicable’.", if: nkeep("katrin") },
          { who: "nar", t: "On the oilcloth lie two application forms from the new authority. Neither of you has filled anything in.", if: keep("katrin") },
          { who: "katrin", t: "I'm not applying for mine. I know what's in it, because I typed half of it myself.", if: keep("katrin"), tone: "whisper" },
          { who: "nar", t: "Through the wall you can hear Pohl's radio. It's the same news again, only a little louder.", if: keep("pohl") },
          { who: "jens", t: "There's a list on the stairs, for people who want to go to the Records Authority together. Our floor is the only one where nobody has signed." },
          { who: "jens", t: "On the seventh of October you showed them your card, and they let me go. Will that be in your file, or in mine?", if: T("jens89", "found") },
          { who: "jens", t: "On the seventh of October you stood next to me at the church. Did somebody write that down as well?", if: T("jens89", "stood") },
          { who: "jens", t: "They let me out before the others, after somebody telephoned. Will his name be in your file?", if: T("jens89", "taken") },
          { who: "jens", t: "Are you in those files yourself, or were you only ever the one doing the writing?", if: S => !S.tunnel?.jens89 },
        ],
        clock: 14, silent: "pencil",
        opts: [
          { t: "Fill it in.", say: "Pass me the pen, Jens. I'll fill it in now.", end: "applied" },
          { v: "schweigen", t: "Put it in a drawer.", end: "not" },
          { v: "luegen", t: "Tell Jens it's paperwork.", say: "It's only paperwork, Jens. Eat your breakfast before it goes cold.", flag: "liedJens92", go: "pencil" },
        ],
      },
      pencil: {
        lines: [
          { who: "nar", t: "Katrin turns your form round and fills in your name and address. Under ‘Reason’ she writes one line and covers it with her hand." },
          { who: "nar", t: "Then she makes a small cross in pencil, at the place where you have to sign." },
          { who: "katrin", t: "Sign it or don't sign it. I'm posting mine at eight, on my way to work.", if: nkeep("katrin") },
          { who: "katrin", t: "You should read yours. At least one of us ought to know what's in a file.", if: keep("katrin") },
        ],
        clock: 10, silent: "drawer",
        opts: [
          { t: "Sign at the cross.", end: "katrin" },
          { v: "schweigen", t: "Leave it unsigned.", go: "drawer" },
        ],
      },
      drawer: {
        lines: [ { who: "nar", t: "She folds your form in three and pushes it behind the bread bin, where the unpaid bills go." } ],
        end: "not",
      },
    },
  },

  // ── 2 · mei 1992 · de trappen van de leeszaal · Thomas (MIDDEN) ──
  // Aankomen (3D): de rij, met de Volunteers bij volLast. Thomas komt naar buiten met kopieën; op één bladzijde staat jouw naam onbedekt.
  thomas92: {
    cast: {
      thomas: { n: "Thomas", fig: "fig_burger", key: 0xffc98a },
      grabowski: { n: "Frau Grabowski", fig: "fig_burgeres", key: 0xe0d8f0 },
    },
    ends: {
      forgave: { e: { c: 6, fam: 2 }, fx: S => { E("thomas", "forgave")(S); if (S.flags?.gerdGI) (S.bond ||= {}).gerd = (S.bond.gerd || 0) - 1; }, bond: { thomas: 2 }, r: "Thomas squares the copies before he puts them back in the bag. He asks which train you are taking, and then he waits while you find your ticket." },
      orders:  { e: { c: -6 }, flag: "orders92", fx: E("thomas", "not"), bond: { thomas: -3 }, r: "Thomas takes the S-Bahn home without you. From the bridge you can see him on the platform. He has the bag open on his knees again." },
      not:     { e: { c: -4 }, fx: E("thomas", "not"), bond: { thomas: -2 }, r: "Thomas takes the S-Bahn home without you. He holds the Kaiser's carrier bag on his knees, with both arms round it." },
      never:   { e: { c: -2 }, fx: E("thomas", "never"), r: "‘Nothing about you at all,’ Thomas says again at the S-Bahn. He sounds relieved. You ask him how his knee is." },
    },
    start: "queue",
    nodes: {
      queue: {
        lines: [
          { who: "nar", t: "May 1992. There is a queue on the pavement outside the Records Authority, and everyone in it wears a good coat." },
          { who: "nar", t: "Your old neighbours Frau Grabowski and Herr Mundt are third in the queue, with a flask and a folding stool.", if: inQueue("vol") },
          { who: "grabowski", t: "We watched this street for twenty-seven years, and they've nothing on us. Not a single page. We're going to complain.", if: inQueue("vol") },
          { who: "nar", t: "Frau Lindner from the parish choir comes down the steps with a thin envelope. ‘Twenty-two out, twenty-two back,’ she says as she passes. She has read your travel report.", if: inQueue("lindner") },
          { who: "nar", t: "Further back stands Herta Schulz, who used to have the keys to number nine. She holds up a sheet so that you can read it. The word is ‘reliable’, in your handwriting.", if: inQueue("herta") },
          { who: "nar", t: S => `${skat92(S)} is in the queue as well. You played Skat together for years. Neither of you raises a hand, because neither of you knows yet what it says in there.`, if: inQueue("skat") },
          { ...ECHO.queueJail(), if: inQueue("jail") },
          { who: "nar", t: "Across the road stands a van that says ‘Mahlow, Elektro’, with a ladder tied to the roof.", if: keep("gerd") },
          { who: "nar", t: "At half past eleven your brother Thomas comes out of the building with a carrier bag full of photocopies." },
        ], go: "steps",
      },
      steps: {
        lines: [
          { who: "thomas", t: "It's forty minutes from Kreuzberg to here. In eight years you sent me one postcard. Hello, brother.", if: gone84 },
          { who: "thomas", t: "They refused my application in eighty-four, because I was a ‘bearer of state secrets’. The secrets were a turbine. It's been scrapped.", if: S => F("thomasKept84")(S) && tPage(S) !== "kept" },
          { who: "thomas", t: "I could see you from the top of the steps. You were standing sideways, the way you always do when you're listening to other people.", if: heard("queue92") },
          { who: "nar", t: "He sits down on the bottom step, with the bag between his feet. You stay standing." },
          { who: "thomas", t: "Three hundred and twelve pages. I worked it out in there. That's one point six kilos of paper, about a man who went to work." },
          { who: "thomas", t: "They've blacked out the neighbours and the friends. The officers they leave exactly as they were.", tone: "cut", if: hasPage },
          { who: "nar", t: "He takes one sheet out of the bag and holds it up to you. His thumb is right beside the signature, so that you don't have to look. It is yours.", if: hasPage },
          // de bladzijde
          { who: "nar", t: "It is the plan of December 1976 that moved him from the drawing office to the test bay.", if: TP("plan"),
            nr9: { p: "thomas", k: "read92", t: "1992. Read your plan of 1976 in the reading room. Your name, not blacked out." } },
          { who: "thomas", t: "Seven years in the test bay. I thought it was because of my temper. I went round and apologised to people for it.", if: TP("plan") },
          { who: "nar", t: "It is his own application to leave, from 1984. In the margin it says ‘Not recommended’.", if: TP("kept"),
            nr9: { p: "thomas", k: "read92", t: "1992. Found ‘Not recommended’ on his application of 1984. Your initials." } },
          { who: "thomas", t: "You stood in my kitchen and told me that nobody would sign it. You didn't say that you were the one with the pen.", if: TP("kept") },
          { who: "nar", t: "It is the list from the turbine works, November 1976: the signatures for Biermann, typed out by you.", if: TP("list"),
            nr9: { p: "thomas", k: "read92", t: "1992. Found the list of 1976 in his file. Your name under it." } },
          { who: "thomas", t: "I'm fourth from the bottom. I've been trying to see whether you typed my name any differently from the others. You didn't.", if: TP("list") },
          { who: "nar", t: "It is a mood report from August 1961. ‘Student T., sympathetic to provocateurs.’", if: TP("named"),
            nr9: { p: "thomas", k: "read92", t: "1992. Found ‘Student T.’ in a report of 1961. Your name at the bottom." } },
          { who: "thomas", t: "Student T. I walked you to school every morning until you could do it on your own. Student T.", if: TP("named") },
          { who: "nar", t: "It is a plan from 1976 that puts three informers around him. The archivist could find no file for any of them.", if: TP("soft"),
            nr9: { p: "thomas", k: "read92", t: "1992. Found your plan of 1976, and three informers who never existed." } },
          { who: "thomas", t: "You made up three men, so that nobody would send a real one. I felt them anyway. For thirteen years I wondered which of my friends it was.", if: TP("soft") },
          { who: "nar", t: "There is a mood report from Kollwitzstraße, August 1961. It runs to two pages without a single name in it.", if: S => noPage(S) && F("cutNames61")(S) },
          { who: "thomas", t: "The archivist said this one had nothing in it to black out. She seemed almost grateful to you.", if: S => noPage(S) && F("cutNames61")(S) },
          // één ding erbij: het zwaarste
          { who: "thomas", t: "You once wrote ‘twenty-five minutes’ on a cigarette paper for me. The patrol log is in here. It says twenty-two.", if: tMore("times") },
          { who: "thomas", t: "I've carried those three minutes about with me for thirty years. What did you need them for?", if: tMore("times"), tone: "cut" },
          { who: "thomas", t: "There's a page from August sixty-one as well. You told a man in a light coat that I was waiting for a tram.", if: tMore("tram") },
          { who: "thomas", t: "He wrote underneath: ‘No tram stops here.’", if: tMore("tram") },
          { who: "nar", t: "There is also a report from the Café Mosaik, about one glass of beer. In the margin Hauptmann Wenzel has written: ‘Brother informed. Wishes it to be kept in.’", if: tMore("beer") },
          { who: "thomas", t: "It was one beer, and somebody asked you if it should go in. You could have said no. It wouldn't have cost you anything.", if: tMore("beer") },
          { who: "nar", t: "A photograph is clipped to the last page: 13 August 1961, a crowd looking up, and one young man looking at his watch.", if: tMore("photo") },
          { who: "thomas", t: "It's the only picture I have from that summer. I'd like to keep it. I only wish that I didn't know who was holding the camera.", if: tMore("photo") },
          // de vraag
          { who: "thomas", t: "I've stopped at page two hundred and three. The next one is about number nine. Is there anything you want to tell me before I turn over?", if: hasPage },
          { who: "thomas", t: "There's nothing in here from you. Not one line. I've been trying to decide whether I'm glad about that. Should I be?", if: noPage },
        ],
        clock: 14, silent: "wait",
        opts: [
          { t: "Tell him all of it.", say: "Don't turn over yet, Thomas. I'll tell you myself.", if: hasPage, go: "tell" },
          { t: "Tell him all of it.", say: "No. There's something that isn't in there, Thomas. I'll tell you myself.", if: noPage, go: "tell" },
          { v: "luegen", t: "Say you had orders.", say: "It came from above, Thomas. I only typed what I was told.", if: S => hasPage(S) && !S.flags?.wenzelKept76, go: "orders" },
          { t: "Let him read on.", if: hasPage, go: "read" },
          { v: "schweigen", t: "Say nothing.", if: noPage, go: "nothing" },
        ],
      },
      wait: {
        lines: [ { who: "nar", t: "A pigeon walks the whole length of the step. Thomas watches it, and then he looks up at you again." } ],
        opts: [
          { t: "Let him read on.", if: hasPage, go: "read" },
          { v: "schweigen", t: "Let it go.", if: noPage, go: "nothing" },
        ],
      },
      tell: {
        lines: [
          { who: "nar", t: "Thomas moves the bag to his other side, so that there is room for you on the step. You sit down." },
          { who: "nar", t: "You tell him about flat 3: the flask, the light on the stairs, the man with the key. Then you tell him what you heard after that, and for how long." },
          { who: "nar", t: "You tell him that you knew the right number of minutes when you wrote down the wrong one.", if: F("timesFalse") },
          { who: "nar", t: "You give him Gerd's name as well. He asks you to say it again, and you do.", if: F("gerdGI") },
          { who: "thomas", t: "I knew about the window. The whole street knew about the window. I wanted to see how far you would get.",
            nr9: { p: "thomas", k: "told92", t: "1992. You told him yourself, on the steps, before he read on." } },
          { who: "nar", t: "He folds the top of the carrier bag over, and then he folds it over again." },
          { who: "thomas", t: S => `I heard ${him(S)} that night, and I stayed where I was. I've counted it since. Four minutes.`, if: stayed84, tone: "whisper" },
          { who: "thomas", t: "I let you think that you were the only one. For thirty years. I found that quite convenient.", if: stayed84 },
          { who: "thomas", t: "I told you at the station that I stayed where I was as well. I've never told anybody else, not even over there.", if: gone84, tone: "whisper" },
          { who: "nar", t: "The queue moves forward by one place. Neither of you gets up." },
        ], end: "forgave",
      },
      orders: {
        lines: [
          { who: "thomas", t: "From above. And the three minutes, did those come from above too?", if: F("timesFalse") },
          { who: "thomas", t: "From above. I see. I had hoped that you'd at least say it was you.", if: nF("timesFalse") },
          { who: "thomas", t: S => `Nobody gave me any orders that night. I heard ${him(S)}, and I stayed where I was. Four minutes. I've counted it since.`, if: stayed84, tone: "cut" },
          { who: "thomas", t: "At the station I told you what I did that night. I didn't tell you that somebody had made me do it.", if: gone84, tone: "cut" },
          { who: "thomas", t: "I'll read the rest on the train, Herr Leutnant. Please don't come with me." },
        ], end: "orders",
      },
      read: {
        lines: [
          { who: "nar", t: "Thomas turns the page. He reads with one finger under the line, as he does with drawings." },
          { who: "thomas", t: "Page two hundred and four. Number nine, September sixty-two. Here you are, Herr Leutnant.", tone: "cut" },
          { who: "thomas", t: "I told {N} that there was a man at that window, but not who. I wanted you to say it yourself." },
        ],
        clock: 10, silent: "readon",
        opts: [
          { t: "Stop him. Tell it.", say: "Put it down, Thomas. I'll tell you the rest myself.", go: "tell" },
          { v: "schweigen", t: "Let him read.", go: "readon" },
        ],
      },
      readon: {
        lines: [
          { who: "nar", t: "He reads to the very end of the report. Then he puts the sheets back in order and stands up." },
          { who: "thomas", t: S => `I heard ${him(S)} that night, and I stayed where I was. I've counted it since. Four minutes.`, if: stayed84 },
          { who: "thomas", t: "That's my part. I've carried it down these steps to give it to you. I thought that you might have something for me.", if: stayed84 },
          { who: "thomas", t: "I gave you my part at the station, eight years ago. I thought that today you might give me yours.", if: gone84 },
        ],
        end: "not",
      },
      nothing: {
        lines: [
          { who: "nar", t: "You look at the queue. Thomas folds the carrier bag shut over the copies." },
          { who: "thomas", t: S => `Then I'll say something. I heard ${him(S)} that night, and I stayed where I was. Four minutes. I've counted it since.`, if: stayed84 },
          { who: "thomas", t: "That isn't in my file either. I looked for it.", if: stayed84 },
          { who: "thomas", t: "What I told you at the station isn't in here either. I looked for it. You never passed it on.", if: gone84 },
          { who: "nar", t: "He waits a little longer than he needs to. Then he does up his jacket." },
        ], end: "never",
      },
    },
  },

  // ── 3 · mei 1992 · het bankje bij de zandbak, Kollwitzplatz · het kind ──
  // Het kind las als naaste verwant (de dode). Wat er is, hangt af van folder89; handeling: de doos halen (alleen folder89 = home).
  kid92: {
    cast: { kid: { n: "{N}", fig: S => ["monika", "sabine"].includes(kidOf(S)) ? "fig_burgeres" : "fig_burger", key: 0xe8e0d0 } },
    ends: {
      forgave: { e: { c: 8 }, fx: E("kid", "forgave"), r: "{N} doesn't get up. The two of you watch a child fill a bucket with sand and empty it again. ‘I'll send you a copy,’ {N} says after a while." },
      not:     { e: { c: -4 }, fx: E("kid", "not"), r: "{N} puts your report back in the folder, behind the post-mortem, and closes it with both hands." },
      never:   { e: { c: -2 }, fx: E("kid", "never"), r: "When you look up, the bench is empty. Somebody else's child is filling a bucket with sand." },
      box:     { e: { c: 4 }, fx: S => { E("kid", S.flags?.rep62f ? "not" : "forgave")(S); (S.tunnel ||= {}).box92 = "kid"; }, r: "{N} carries the box away in both arms, very level. At the corner {N} stops to get a better hold of it, and goes on." },
    },
    start: "bench",
    nodes: {
      bench: {
        lines: [
          { who: "nar", t: "The bench by the sandpit on Kollwitzplatz. Monika Wendt, thirty-eight, holds a folder shut on her knee.", if: K("monika") },
          { who: "nar", t: "The bench by the sandpit on Kollwitzplatz. Peter Brenner, thirty-one, has a folder under his arm.", if: K("peterE", "peterW") },
          { who: "nar", t: "The bench by the sandpit on Kollwitzplatz. Sabine Lenz, twenty-nine, has brought a folder and a flask.", if: K("sabine") },
          { who: "kid", t: "I applied as next of kin of {D}. I had to state my reason, and I had to prove that {D} was dead." },
          // de doos
          { who: "kid", t: "They found the box under a desk in 1990. Somebody had pushed it square against the wall. Everything was still in it.", if: T("folder89", "archive") },
          { who: "kid", t: "I've had the box since November eighty-nine. It came in brown paper, marked ‘Printed matter’. I knew the handwriting.", if: T("folder89", "kid") },
          { who: "kid", t: "The index lists a box, 1977/0412. But the box isn't there, and nobody knows where it went.", if: T("folder89", "home") },
          { who: "kid", t: "The index lists a box, 1977/0412. Next to it someone wrote ‘Destroyed, 11.1989.’", if: T("folder89", "shred") },
          { who: "kid", t: "The index lists a box, 1977/0412. Next to it: ‘Removed, 11.1989. Signed for: illegible.’", if: T("folder89", "fuchs") },
          { who: "kid", t: "One carbon of your report survived, in somebody else's file. That's what I've got here.", if: S => !boxRead(S) },
          // eerder
          { who: "kid", t: "You told me about it once, on this bench. The flask, the light, ten past one, four minutes. It all matches. I checked it.", if: F("childTruth") },
          { who: "kid", t: "You told me on this bench that it was Kessler at the window. I believed you for years. Then I read whose name is on the report.", if: F("childBlame") },
          { who: "kid", t: "The last time we sat here I asked you, and you drank your coffee.", if: F("childSilent") },
          { who: "kid", t: "There's a second folder, with my own reports in it. Yours is the other signature on the first page. I've brought it, but I haven't opened it yet.", if: kidMore("im") },
          { who: "kid", t: "There was a card about me as well, under the name „Frage“. You opened it on the day I first came to you. I had only asked you a question.", if: kidMore("card") },
          { who: "kid", t: "In eighty-three you gave me Fuchs's name. I found him. He sells insurance now, and he was very polite.", if: kidMore("fuchs") },
          // het rapport: veld zeven, acht, negen
          { who: "nar", t: "{N} opens the folder, takes out your report, and turns it round so that you can read it." },
          { who: "kid", t: "Here you wrote ‘agents of the West’. When I was small I was afraid of them. I used to look for them on the stairs.", if: S => F("rep62f")(S) && kidOf(S) !== "peterW" },
          { who: "kid", t: "Here you wrote ‘agents of the West’. I grew up in the West. I asked my mother which of our neighbours it was.", if: S => F("rep62f")(S) && kidOf(S) === "peterW" },
          { who: "kid", t: "Here you wrote ‘present from 22.40’. It's the only line that says anybody was there at all.", if: F("rep62t") },
          { who: "kid", t: "Here you wrote ‘acting on information received’. I've tried to find out who informed you. There wasn't anybody, was there?", if: S => !S.flags?.rep62t && !S.flags?.rep62f },
          { who: "kid", t: "Field seven asks how many, and you typed ‘one (1)’. Field eight asks for the name. There's nothing in it." },
          { who: "kid", t: "In field nine you typed ‘at once’. The doctor typed that too, and he wasn't there.", if: F("diedOnce62") },
          { who: "kid", t: "In field nine you typed that it took some minutes. The doctor typed ‘at once’. Nobody ever asked you why that didn't match.", if: F("diedMin62") },
          { who: "kid", t: S => `Field nine asks when ${her(S) ? "she" : "he"} died. You left that open too, so I only have the doctor. He typed ‘at once’.`, if: F("diedOpen62") },
          // de vraag
          { who: "kid", t: "I know who was at the window. I didn't ask you to come here for that." },
          { who: "kid", t: S => `What I don't know is whether anybody went down to ${him(S)}.`, tone: "whisper" },
        ],
        clock: 16, silent: "gone",
        opts: [
          { t: "Say that nobody went.", say: "No. Nobody went down. I was at the window, and I stayed there.", go: "tell" },
          { t: "Give {N} the box.", say: "I've got the box. I've had it at home since 1989. It belongs to you.", if: T("folder89", "home"), go: "box" },
          { v: "luegen", t: "Say it was quick.", say: "It was over at once. There was nothing that anybody could have done.", if: nF("childTruth"), go: "lie" },
          { v: "luegen", t: "Say you didn't know.", say: "I thought that somebody had gone down. I only heard later that nobody did.", if: F("childTruth"), go: "lie2" },
          { v: "schweigen", t: "Say nothing.", go: "gone" },
        ],
      },
      tell: {
        lines: [
          { who: "nar", t: "{N} looks at the sandpit and nods, two or three times." },
          { who: "kid", t: "How long was it?", if: nF("childTruth") },
          { who: "you", t: "About four minutes.", if: nF("childTruth") },
          { who: "kid", t: S => `Did ${her(S) ? "she" : "he"} call for anybody?`, if: nF("childTruth") },
          { who: "kid", t: S => `I asked you then if ${her(S) ? "she" : "he"} called for anybody. You said that you didn't know, because you were writing down the time.`, if: F("childTruth") },
          { who: "nar", t: "You say that the answer is yes. You had hold of the curtain, and you held on to it until it was quiet." },
          { who: "kid", t: "And ‘agents of the West’? Say that part as well.", if: F("rep62f"), tone: "cut" },
          { who: "you", t: "There weren't any. I typed that because I knew they would sign it.", if: F("rep62f") },
          { who: "nar", t: "{N} takes a clean sheet of paper and writes it down, with the folder for a desk. It takes a long time.",
            nr9: { p: "child", k: "told92", t: "1992. You told {N}: four minutes, and nobody went down. {N} wrote it on a clean sheet of paper." } },
          { who: "kid", t: "I'll put the name at the top. It will say ‘{D}’, so that at least one page has the name on it." },
        ], end: "forgave",
      },
      box: {
        lines: [
          { who: "nar", t: "You have brought it with you, in a shopping bag. You put it on the bench between you. The string is still in Kessler's knot." },
          { who: "kid", t: "It was in your flat. I wrote to four offices about this box, and it was in your flat." },
          { who: "nar", t: "{N} unties the string, finds your report, and runs a finger down the numbers in the margin. Field eight is empty here too." },
          { who: "kid", t: "It isn't in here either, is it? Whether anybody went down." },
          { who: "you", t: "No. It isn't in there. Nobody went down." },
          { who: "kid", t: "‘Agents of the West.’ You had this at home, and you could read that sentence whenever you liked.", if: F("rep62f"), tone: "cut" },
          { who: "kid", t: "I'm going to write down what you just said. I'll put it in the box, and I'll send you a copy.", if: nF("rep62f") },
          { who: "nar", t: "{N} puts the lid back on and ties the string again, in a different knot.",
            nr9: { p: "child", k: "box92", t: "1992. You gave {N} box 1977/0412, and said what isn't in it: nobody went down." } },
        ], end: "box",
      },
      lie: {
        lines: [
          { who: "nar", t: "{N} doesn't write that down." },
          { who: "kid", t: "In field nine you typed something else. In field nine it took some minutes.", if: F("diedMin62"), tone: "cut" },
          { who: "kid", t: "I asked your brother the same thing, last week. He said that it was four minutes. He had counted them." },
          { who: "kid", t: "I'll keep yours with the others.",
            nr9: { p: "child", k: "lie92", t: "1992. ‘It was over at once.’ {N} had already asked Thomas, and files your version with the others." } },
        ], end: "not",
      },
      lie2: {
        lines: [
          { who: "nar", t: "{N} looks up at the houses on the other side of the square, as far as the third floor, and down again." },
          { who: "kid", t: "You told me that it was four minutes. You had a watch in your hand, and you could see the door." },
          { who: "kid", t: "I believed you the first time, because you didn't try to make it sound any better.",
            nr9: { p: "child", k: "lie92", t: "1992. ‘I thought that somebody had gone down.’ {N} had believed you in 1977, and files this with the rest." } },
        ], end: "not",
      },
      gone: {
        lines: [
          { who: "nar", t: "A tram goes by, and you both watch it. {N} waits until it has turned the corner, then puts the report back in the folder and stands up." },
          { who: "kid", t: "Then I'll leave that line open as well." },
        ], end: "never",
      },
    },
  },

  // ── 4 · augustus 1992 · de keuken · Katrin ──
  // Niet-keeper: zij las tweehonderd pagina's keuken (OPK „Assel“). Keeper Katrin: ze vroeg niets aan.
  katrin92: {
    cast: { katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff } },
    ends: {
      forgave: { e: { c: 4, fam: 3 }, fx: E("katrin", "forgave"), bond: { katrin: 1 }, r: "Katrin takes the old flask down from the shelf, fills it, and puts it on the table between you. She doesn't say what it is for. You sit there until it is empty." },
      not:     { e: { fam: -4 }, fx: E("katrin", "not"), bond: { katrin: -2 }, r: "Katrin takes the copies into the bedroom. In September she goes to stay with her sister in Leipzig, ‘for a while’." },
      never:   { e: { fam: 1, c: -2 }, fx: E("katrin", "never"), r: "She clears the table and lays it for supper. You talk about Jens's shoes. The old flask stands on the shelf over the sink, and neither of you looks at it." },
    },
    start: "table",
    nodes: {
      table: {
        lines: [
          // niet-keeper
          { who: "nar", t: "August. Katrin sits at the kitchen table with her copies, tied together with one of Jens's shoelaces.", if: nkeep("katrin") },
          { who: "katrin", t: "You read the top page while I was at the letterbox. I tie a shoelace with two loops, and you tie it with one.", if: S => nkeep("katrin")(S) && found("copies92", "letters")(S) && !found("copies92", "kitchen")(S) },
          { who: "katrin", t: "You've seen my list, I think. Three numbers. You could have asked me about them. I left it lying there long enough.", if: S => nkeep("katrin")(S) && found("copies92", "kitchen")(S) },
          { who: "katrin", t: "I've finished. It took me four afternoons. They listened from January eighty-eight to October eighty-nine, and I was at home for most of it.", if: nkeep("katrin") },
          { who: "katrin", t: "The first page is the telegram from Tante Gerda, for our wedding. I saw you give it to Kessler at the cloakroom. I always thought you'd mention it one day.", if: and(nkeep("katrin"), katMore("telegram")) },
          { who: "katrin", t: "On page forty-one you find the thing in the socket, and you tell me it's ‘a routine test’. They typed that with a question mark after it.", if: and(nkeep("katrin"), katMore("routine")) },
          { who: "katrin", t: "On page forty-one you find the thing in the socket, and you say, ‘It isn't mine. It's theirs.’ Somebody has underlined ‘theirs’ twice.", if: and(nkeep("katrin"), katMore("theirs")) },
          { who: "katrin", t: "My letter to Jens's old teacher, Frau Ziesche, is in there. Somebody at the school made a copy.", if: and(nkeep("katrin"), katMore("essay")) },
          { who: "katrin", t: "Every letter from Tante Gerda has a slip pinned to it that says ‘Stelle 12’. You used to come home smelling of glue. I thought it was the office.", if: and(nkeep("katrin"), katMore("post")) },
          ECHO.upstairs(and(nkeep("katrin"), katMore("upstairs"))),
          { who: "nar", t: "She unties the lace, looks for a page near the top of the pile, and lays her hand flat on it.", if: nkeep("katrin") },
          { who: "katrin", t: "On page nine I sing while I'm washing up, and they typed the words.", if: nkeep("katrin") },
          { who: "katrin", t: "When did you know that they were listening?", if: nkeep("katrin"), tone: "cut" },
          // keeper
          { who: "nar", t: "August. Katrin's application form is still behind the bread bin, and still unsigned. Tonight she has put it on the table.", if: keep("katrin") },
          { who: "katrin", t: "I'm not going to send it. When you read yours, don't tell me which pages. I'll know from your face.", if: keep("katrin") },
          { who: "katrin", t: "But there's one thing that you won't find in there. The photographs that came to your office, with no sender on them.", if: keep("katrin") },
          { who: "katrin", t: "I posted them myself. I stood at the letterbox at the end of our street with my hand inside it. Then I let go, and I went and bought bread.", if: keep("katrin"), tone: "whisper" },
          { who: "nar", t: "She smooths the form flat with the side of her hand. She doesn't look up.", if: keep("katrin") },
        ],
        clock: 14, silent: "quiet",
        opts: [
          { t: "Tell her when.", say: "In eighty-seven, when Fuchs got my chair. That's when I knew.", if: nkeep("katrin"), go: "when" },
          { v: "luegen", t: "Say you didn't know.", say: "I didn't know, Katrin. Not until I found it in the socket.", if: nkeep("katrin"), go: "lie" },
          { t: "Say since November.", say: "I know, Katrin. I've known it was you since that November.", if: keep("katrin"), go: "know" },
          { t: "Promise not to read it.", say: "I won't read mine. Then neither of us will know.", if: keep("katrin"), flag: "promisedKatrin92", go: "promise" },
        ],
      },
      when: {
        lines: [
          { who: "katrin", t: "Eighty-seven. Then you knew on page nine." },
          { who: "katrin", t: "You were standing behind me that evening, and you let me sing.", tone: "cut" },
          { who: "nar", t: "On the shelf over the sink stands the flask that she carried up to flat 3 in 1962." },
          { who: "katrin", t: "I've been trying to find out if anything in this kitchen was real. I thought it might say so somewhere." },
          { who: "katrin", t: "In two hundred and eleven pages they call me ‘the wife’. I looked for my name, and it isn't there." },
        ],
        clock: 14, silent: "quiet",
        opts: [
          { t: "Say her name.", say: "Katrin.", go: "name" },
          { t: "Say you don't know.", say: "I don't know if it was real. I was always listening to how it would sound to them.", go: "honest" },
        ],
      },
      name: {
        lines: [
          { who: "nar", t: "She waits to see if there is anything after it. There isn't." },
          { who: "katrin", t: "Yes. You haven't said it for a while, you know. You say ‘listen’, or you say ‘are you there’." },
          { who: "nar", t: "She takes page nine off the pile, folds it, and puts it in the pocket of her apron. The others she leaves lying there." },
        ], end: "forgave",
      },
      honest: {
        lines: [
          { who: "katrin", t: "So was I, after page forty-one. I used to choose what we had for supper by how it would sound." },
          { who: "nar", t: "She pushes the pile a little way across the table, until it is halfway between the two of you." },
          { who: "katrin", t: "I did like that song, though. I liked it before they typed it." },
        ], end: "forgave",
      },
      lie: {
        lines: [
          { who: "katrin", t: "On page nine you come in, and you stand behind me, and you don't say a word. They typed that too: ‘Husband present. Silent.’" },
          { who: "katrin", t: "Three pages later you turn the radio up. In all our years you had never once turned the radio up." },
          { who: "katrin", t: "You were standing behind me that evening, and you let me sing.", tone: "cut" },
          { who: "katrin", t: "In two hundred and eleven pages they call me ‘the wife’. I looked for my name, and it isn't there. And you tell me that you didn't know." },
          { who: "nar", t: "She ties the lace again, with two loops. She takes one cup out of the cupboard, and then she puts it back." },
        ], end: "not",
      },
      know: {
        lines: [
          { who: "katrin", t: "Three years. And every evening you've come in, and hung up your coat, and asked what there was for supper." },
          { who: "katrin", t: "I kept waiting for you to shout. I had an answer ready. It was quite a good one, but I've forgotten how it began." },
          { who: "nar", t: "On the shelf over the sink stands the flask that she carried up to flat 3 in 1962. She looks at it, and then at you." },
          { who: "katrin", t: "I did bring you that because you were cold. I'd like you to believe that. They hadn't asked me to." },
        ], end: "forgave",
      },
      promise: {
        lines: [
          { who: "katrin", t: "Then neither of us knows anything. We've had plenty of practice at that." },
          { who: "nar", t: "She puts the form back behind the bread bin. It takes her a moment, because it has started to curl at the edges." },
        ],
        end: "never",
      },
      quiet: {
        lines: [
          { who: "nar", t: "Katrin waits for an answer. Then she gets up and turns on the tap, although there is nothing in the sink.", if: nkeep("katrin") },
          { who: "nar", t: "Katrin waits for an answer. Then she puts the form back behind the bread bin and wipes the oilcloth where it was lying.", if: keep("katrin") },
        ], end: "never",
      },
    },
  },

  // ── 5 · augustus 1992 · een café in Schöneberg · Fuchs (beveiligingsadviseur) ──
  // Hij wil een verklaring. Bij folder89 = fuchs ligt de doos in de kluis van de verzekeraar.
  fuchs92: {
    cast: { fuchs: { n: "Fuchs", fig: "fig_burger", key: 0xf4f4f0 } },
    ends: {
      signed:  { e: { c: -6 }, fx: S => { (S.tunnel ||= {}).fuchs92 = "signed"; }, r: "Fuchs blots your signature with a paper napkin. Then he looks at the line for remarks, which is empty, and puts the sheet away." },
      refused: { e: { c: 3 }, fx: S => { (S.tunnel ||= {}).fuchs92 = "refused"; }, r: "Fuchs pays for both coffees. On the receipt he writes the date and your name, in pencil." },
      told:    { e: { c: 5 }, flag: "fuchsReported92", fx: S => { (S.tunnel ||= {}).fuchs92 = "told"; }, r: "In October the public prosecutor's office asks you to come in as a witness. Fuchs, you hear, has already been in twice." },
      box:     { e: { c: -3 }, fx: S => { const t = (S.tunnel ||= {}); t.fuchs92 = "box"; t.box92 = "you"; }, r: "You sign. A week later the box is on your doormat, in a carrier bag from a West department store. Nothing is missing. Fuchs has enclosed a list." },
    },
    start: "cafe",
    nodes: {
      cafe: {
        lines: [
          { who: "nar", t: "Fuchs, your old junior officer, is waiting in a café in Schöneberg. He stands up when you come in, and he has already ordered for you." },
          { who: "fuchs", t: "You've been sitting behind that pillar for ten minutes. I didn't like to disturb you. I recognised the silence.", if: heard("cafe92") },
          { who: "nar", t: "He puts a card on the table: ‘R. Fuchs. Risk assessment.’ It's an insurer you've seen on the side of buses." },
          { who: "fuchs", t: "We assess people. Who's reliable, who drinks, who has a brother in the West. Everything I know about it, I learned from your reports." },
          { who: "fuchs", t: "Your box is in our office safe, by the way. 1977/0412. It's fireproof. I could bring it to you.", if: fuMore("box") },
          { who: "fuchs", t: "I still have your sentence: ‘carried out his duties correctly’. There's no date on it. I've taken it to two interviews, and I read it on the way.", if: S => fuMore("five")(S) && !!S.flags?.fiveTook89 },
          { who: "fuchs", t: "I finished chapter five. At home, from memory. It still has four names in it, and I had hoped that you might look at it.", if: S => fuMore("five")(S) && !S.flags?.fiveTook89 && !!S.flags?.fiveFinish89 },
          { who: "fuchs", t: "You asked me once what I'd do when nobody needed chapters any more. You were the only one who asked. I've thought about it a good deal.", if: S => fuMore("five")(S) && !S.flags?.fiveTook89 && !S.flags?.fiveFinish89 },
          { who: "fuchs", t: "I saw you holding a candle on the seventh. I never told anyone. I thought that you would have told me, one day.", if: fuMore("candle") },
          { who: "fuchs", t: "On the seventh of October you took my address cards home with you, under your sandwiches. I wrote the list out again from memory. Every one of them.", if: fuMore("cards") },
          { who: "fuchs", t: "{N} rang my office twice. Very persistent. I do wonder who gave out my name.", if: fuMore("kid") },
          { who: "fuchs", t: "I know about the file you kept on me in eighty-eight. I made a copy before the shredder. It's very well observed.", if: fuMore("dirt") },
          { who: "fuchs", t: "Kleist sells the same policies as I do, in Köpenick. He said that seven hands went up in that meeting, and that he remembers all seven.", if: S => fuMore("vote")(S) && S.app?.did?.vote89 === "out" },
          { who: "fuchs", t: "Kleist teaches at a school in Köpenick now. He told me that you once spoke up for him in a Party meeting. He still sounds surprised.", if: S => fuMore("vote")(S) && S.app?.did?.vote89 === "speak" },
          { who: "fuchs", t: "You never signed off my thesis. I did send it to you twice.", if: fuMore("thesis") },
          { who: "nar", t: "He takes one typed sheet out of a folder and turns it round for you. He has laid a pen beside it, parallel to the edge." },
          { who: "fuchs", t: "My firm wants a declaration from my old superior: ‘Junior officer. Carried out instructions.’ It only needs your signature." },
          { who: "fuchs", t: "I've left a line at the bottom for remarks. In case you would like to add something. You don't have to." },
        ],
        clock: 14, silent: "assume",
        opts: [
          { t: "Sign it.", end: "signed" },
          { t: "Refuse.", say: "No, Fuchs. I won't sign it.", go: "refuse" },
          { t: "Repeat his own words.", say: "‘In all those years I never saw him not sign.’ That's what you told your client. Have a good look, then.", if: heard("cafe92"), go: "refuse" },
          { v: "melden", t: "Go to the prosecutor.", say: "I'll tell the public prosecutor what you did in eighty-nine.", go: "told" },
          { t: "Ask for the box.", say: "Bring me the box first. Then I'll sign.", if: T("folder89", "fuchs"), go: "box" },
        ],
      },
      assume: {
        lines: [
          { who: "nar", t: "Fuchs waits for a little while. Then he takes the pen back and writes something at the bottom of the sheet himself." },
          { who: "fuchs", t: "I've put ‘no objection’. I didn't want to leave that line empty.",
            nr9: { p: "fuchs", k: "sign92", t: "1992. You said nothing. Fuchs wrote ‘no objection’ under your name." } },
        ], end: "signed",
      },
      refuse: {
        lines: [
          { who: "nar", t: "Fuchs picks up the pen and puts the cap on it. It takes him two attempts." },
          { who: "fuchs", t: "I can get a signature anywhere. There are officers who would do it for the price of the coffee." },
          { who: "fuchs", t: "I'd have liked it to come from you. I had everything from you: the margins, the way you number things. You never said if I was any good." },
          { who: "nar", t: "He folds the sheet along the middle. The line for remarks is on the outside, and it is empty." },
        ],
        end: "refused",
      },
      told: {
        lines: [
          { who: "nar", t: "Fuchs stops smiling. Without it he looks about nineteen." },
          { who: "fuchs", t: "The prosecutor will want to talk to you as well. Everything I did in eighty-nine has a reference number, and the first ones are yours.", tone: "cut",
            nr9: { p: "fuchs", k: "told92", t: "1992. You said you would go to the prosecutor. ‘The first reference numbers are yours.’" } },
        ], end: "told",
      },
      box: {
        lines: [
          { who: "fuchs", t: "A signature for a box. Kessler would have done it like that too." },
          { who: "nar", t: "He holds the sheet steady for you with two fingers, next to the line for remarks. You sign, and you leave the line as it is.",
            nr9: { p: "fuchs", k: "sign92", t: "1992. You signed his declaration, for the box. A trade." } },
        ],
        end: "box",
      },
    },
  },

  // ── 6 · november 1992 · de leeszaal · je eigen dossier (alleen bij own92 = applied/katrin) ──
  // Niet aangevraagd: de derde doorslag komt per post, in de kopieën van een ander. Handeling: bladeren (tapes/search).
  own92: {
    cast: { arch: { n: "The archivist", fig: "fig_burgeres", key: 0xe6e6e6 } },
    ends: {
      read:   { e: { c: 2 }, fx: S => { (S.tunnel ||= {}).own92r = "read"; }, r: "You hand the folders back in the order you received them. The archivist checks them. You were always tidy." },
      folded: { e: { c: 0 }, fx: S => { (S.tunnel ||= {}).own92r = "folded"; }, r: "The slip stays in your inside pocket, folded once. Some days you can feel it there." },
      posted: { e: { c: 1 }, fx: S => { (S.tunnel ||= {}).own92r = "posted"; }, r: "At the bottom of the envelope there is a small slip with a real name on it. You read it at the kitchen table, and then you fold it again along the same line." },
      burned: { e: { c: -3 }, fx: S => { (S.tunnel ||= {}).own92r = "burned"; }, r: "The stove takes the copy in one breath. It is a photocopy, so somewhere there is a page that it was made from." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          // aangevraagd
          { who: "nar", t: "November. Eleven months in the queue, and the letter calls that quick. You go to the reading room.", if: S => S.tunnel?.own92 !== "not" },
          { who: "nar", t: "Long tables, green lamps, and a clock on the wall that runs three minutes slow.", if: S => S.tunnel?.own92 !== "not" },
          { who: "nar", t: "Your file is four folders with buff covers. One says „Assel“. One says nothing at all.", if: S => S.tunnel?.own92 !== "not" },
          { who: "arch", t: "Anyone who wasn't staff or an informer I've blacked out with a pen. Staff names stay in, and so does yours.", if: S => S.tunnel?.own92 !== "not" },
          { who: "nar", t: "One folder about you is missing. You fed it to the shredder yourself on 9 November 1989.", if: S => S.tunnel?.own92 !== "not" && (S.shredded || []).includes("own") },
          { who: "arch", t: "There's a lot of black in yours. You must have known a great many people.", if: S => S.tunnel?.own92 !== "not" },
          { who: "arch", t: "Your wife filled in the form, I think. Under ‘Reason’ she has written: ‘He never asks. So I am asking.’ We don't get that very often.", if: T("own92", "katrin") },
          ECHO.ownJail(), ECHO.ownFright(),
          // niet aangevraagd
          { who: "nar", t: "November. A brown envelope lies on your doormat. There is no sender and no letter, only one photocopy.", if: T("own92", "not") },
          { who: "nar", t: "It is a page from somebody else's file, full of somebody else's black bars. Your name is not blacked out.", if: T("own92", "not") },
        ],
        opts: [
          { t: "Open folder one.", if: S => S.tunnel?.own92 !== "not", go: "assel" },
          { t: "Read the copy.", if: T("own92", "not"), go: "carbon" },
          { t: "Burn it.", if: T("own92", "not"), end: "burned" },
        ],
      },
      assel: {
        lines: [
          { who: "nar", t: "You open OPK „Assel“, the file that Fuchs kept on you. It goes up to page 260. Every page has been stamped twice." },
          { who: "nar", t: "Page 88: ‘Confiscated a sewing machine. Exemplary.’ Someone has added in pencil: ‘Suspiciously?’", if: and(ownMore("hoa"), T("hoa", "taken")) },
          { who: "nar", t: "Page 88: ‘Subject wears trousers of unlicensed manufacture.’", if: and(ownMore("hoa"), T("hoa", "customer")) },
          { who: "nar", t: "Page 88: ‘Wrote “no findings” in a case with findings.’ Someone underlined it twice.", if: and(ownMore("hoa"), T("hoa", "closed")) },
          { who: "nar", t: "Page 102 is your own travel report from 1987: ‘Twenty-two out, twenty-one back.’ Beside it somebody has written: ‘He can count. So why didn't he look?’", if: ownMore("lindner") },
          { who: "nar", t: "The jury minutes from 1986 are copied in: ‘exemplary vigilance’. They're filed under character, not under evidence.", if: and(ownMore("house"), nkeep("pohl")) },
          { who: "nar", t: "The jury minutes from 1986 are copied in: ‘exemplary vigilance’. The small, careful handwriting in the margin is Pohl's.", if: and(ownMore("house"), keep("pohl")) },
          { who: "arch", t: "There's also an envelope without a reference number, with doors and habits and times of day. Nobody had ordered any of it from you. We don't know where to file it.", if: ownMore("loose") },
          { who: "arch", t: "Is that the volunteers' last report in your wallet, from the bench? May I copy it? We have nothing like it.", if: ownMore("vol") },
          { who: "nar", t: "The folder without a title is the thinnest. You leave it until last." },
        ], go: "carbon",
      },
      carbon: {
        lines: [
          { who: "nar", t: "A typed carbon copy, dated 16 September 1962. You know this page. You saw it at Frau Liebig's." },
          { who: "nar", t: "It says: ‘At 23.20 the subject drew the curtain by hand. The photographs will follow.’" },
          { who: "nar", t: "The photographs do follow, three pages on. They show you at the window, taken from the street.",
            if: S => S.tunnel?.folder89 === "archive" || S.tunnel?.box92 === "you" },
          { who: "nar", t: "Nothing follows. The box the photographs were in went through the shredder in November 1989.", if: T("folder89", "shred") },
          { who: "nar", t: "The photographs aren't here. {N} has them at home, together with the rest of the box.", if: S => S.tunnel?.folder89 === "kid" || S.tunnel?.box92 === "kid" },
          { who: "nar", t: "The photographs aren't here. They are in your own flat, where you put them in November 1989.", if: S => T("folder89", "home")(S) && !S.tunnel?.box92 },
          { who: "nar", t: "The photographs aren't here. Next to the reference someone wrote ‘Removed, 11.1989.’", if: S => T("folder89", "fuchs")(S) && !S.tunnel?.box92 },
          { who: "nar", t: "You promised Katrin that you wouldn't read your file. You read it standing up.", if: S => F("promisedKatrin92")(S) && S.tunnel?.own92 !== "not" },
          { who: "nar", t: "This time you read it to the end. ‘Report ends at 00.40. No further report was requested.’", tone: "cut" },
          { who: "nar", t: "The shots were at ten past one. You turn the page over. There is nothing on the back." },
          { who: "arch", t: "Four people were asked about you that week. Only one of them went on writing.", if: S => S.tunnel?.own92 !== "not" },
          { who: "nar", t: "Somebody noted in the margin at the time: ‘Four (4) persons approached. One (1) continues.’", if: T("own92", "not") },
          { who: "arch", t: "Your own report is clipped in behind it. I had nothing to black out in field eight. You'd left it empty.", if: S => S.tunnel?.own92 !== "not" },
          { who: "arch", t: "You asked for one real name, the one behind „Fenster“. The answer came back this morning.", if: S => S.tunnel?.own92 !== "not" },
          { who: "nar", t: "The archivist slides a small slip across the table to you. It is folded once.", if: S => S.tunnel?.own92 !== "not" },
        ],
        opts: [
          { t: "Open the slip.", if: S => S.tunnel?.own92 !== "not", go: "slip" },
          { v: "schweigen", t: "Leave it folded.", if: S => S.tunnel?.own92 !== "not", end: "folded" },
          { t: "Put it away.", if: T("own92", "not"), end: "posted" },
        ],
      },
      slip: {
        lines: [
          { who: "nar", t: "„Fenster“: registered 10.1961, Ministry typing pool. The name under it is Katrin's maiden name.", if: keep("katrin") },
          { who: "nar", t: "„Fenster“: registered 4.1960, Reichsbahn security. Erich Pohl, Kollwitzstraße 12, your neighbour.", if: keep("pohl") },
          { who: "nar", t: "„Fenster“: registered 9.1961. Gerd Mahlow, electrician. Below it: ‘Source reported orally.’", if: keep("gerd") },
          { who: "nar", t: "On the next line it says: ‘Basis of recruitment: conviction.’", if: S => !keep("kessler")(S) },
          { who: "arch", t: "They nearly all say that. It was the officer who filled it in.", if: S => !keep("kessler")(S) },
          { who: "nar", t: "„Fenster“: only a registration number from 1962, and no personal file. The handler is entered as Hauptmann Kessler.", if: keep("kessler") },
          { who: "arch", t: "There's nobody behind this one, only the officer who invented it. We see that now and then.", if: keep("kessler") },
          { who: "nar", t: "You already knew. You read the line twice anyway.", if: F("namedWriter89") },
          { who: "nar", t: "It is not the name you said on the landing in 1989. That person has read their file too, by now.", if: F("wrongWriter89") },
          { who: "arch", t: "That's what most people come for. Is there anything else that you would like to ask us?" },
          { who: "nar", t: "You look at field eight. Then you say no, thank you, and you fold the slip again along the same line.",
            nr9: { p: "fifth", k: "slip92", t: "1992. The archivist's slip: „Fenster“. A real name, in a clerk's hand." } },
        ], end: "read",
      },
    },
  },

  // ── 7 · november 1992 · Spandau · Kessler (en Gisela, tenzij kesslerBetrayed88) ──
  // Keeper Kessler: hij stelt het uit tot december (writer92).
  kessler92: {
    cast: { kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 } },
    ends: {
      forgave: { e: { c: 2, fam: -1 }, fx: E("kessler", "forgave"), bond: { kessler: 1 }, r: "Kessler wraps two slices of bread and sausage in greaseproof paper and gives them to you at the gate. You eat them on the S-Bahn, before Westkreuz." },
      not:     { e: { c: -1 }, fx: E("kessler", "not"), bond: { kessler: -1 }, r: "Kessler hands you your coat and shuts the door behind you. Not hard. Very precisely. Your cup is still half full." },
      never:   { e: { c: -1 }, fx: E("kessler", "never"), r: "You talk about pensions and roses for an hour. At the gate Kessler asks if there was anything else. You say no, and he nods." },
    },
    start: "gate",
    nodes: {
      gate: {
        lines: [
          { who: "nar", t: "Spandau, a row of small houses not far from his sister's. In Kessler's front garden stands one rose, cut back hard for the winter." },
          { who: "nar", t: "His sister Gisela serves Jacobs coffee in proper cups. Then she puts on her coat and leaves the two of you alone.", if: nF("kesslerBetrayed88") },
          { who: "nar", t: "Kessler opens the door himself. The table has been laid for one, and then quickly for two.", if: F("kesslerBetrayed88") },
          { who: "kessler", t: "You've had my hat down from the shelf. Keep the telegram. It was always yours. I only looked after it.", if: S => found("spandau92", "wardrobe")(S) && !!S.flags?.telegramKessler62 },
          { who: "kessler", t: "You've had my hat down from the shelf. You always put things back very well, and never quite perfectly.", if: S => found("spandau92", "wardrobe")(S) && !S.flags?.telegramKessler62 },
          { who: "kessler", t: "You've found the telephone directory. I never rang. I only wanted to know that I could.", if: S => found("spandau92", "books")(S) && !found("spandau92", "wardrobe")(S) },
          { who: "kessler", t: "They've capped my pension at seventy per cent of the average. The letter is very well drafted. I might have written it myself." },
          // hoogstens twee oude keuzes
          { who: "kessler", t: "You signed something in eighty-eight, two sentences about me. I've read them now. They were good sentences.", if: keMore("signed"), tone: "cut" },
          { who: "kessler", t: "{N} writes to me here, because you once gave out my name on a bench. I have three letters now. I can't answer them. They're meant for you.", if: keMore("blame") },
          { who: "kessler", t: "I hear you told your brother that it all came from above. I was above. You might have rung me first.", if: keMore("orders") },
          { who: "kessler", t: "The report on Gisela's visit went into my stove. It isn't in my file. I looked, and then I sat there for a while.", if: S => keMore("debt")(S) && !!S.flags?.debtPaid87 },
          { who: "kessler", t: "In my file there are four pages copied out by hand. Your hand. I'd know your sevens anywhere.", if: S => keMore("debt")(S) && !!S.flags?.debtCopy87 },
          { who: "kessler", t: "On my slip it says ‘Consulted:’ and then your name. That was correct. I'd have done the same.", if: S => keMore("debt")(S) && !!S.flags?.debtRefused87 },
          { who: "kessler", t: "Fuchs wanted two sentences about Gisela, and you didn't give them to him. She knows that. That's why there is cake.", if: S => keMore("sister")(S) && !!S.flags?.kesslerShielded88 },
          { who: "kessler", t: "You rang Gisela from a phone box, and she stopped coming. Now she comes here every Sunday, and complains about my curtains.", if: S => keMore("sister")(S) && !!S.flags?.kesslerWarned88 && !S.flags?.kesslerShielded88 },
          { who: "kessler", t: "Line seven, January eighty-eight. Gisela has read it now, in my file. ‘Visitor had a cold.’ She laughed for the first time in this house.", if: S => keMore("gis")(S) && !!S.flags?.gisCold88 },
          { who: "kessler", t: "In January eighty-eight there are six lines on your sheet. Gisela asked me what the seventh one was. I told her that it was about a hat.", if: S => keMore("gis")(S) && !!S.flags?.gisStruck88 },
          { who: "kessler", t: "Line seven is in my file, word for word. Gisela asked for a copy of it. It's in the kitchen drawer, with the recipes.", if: S => keMore("gis")(S) && !!(S.flags?.gisKept88 || S.flags?.gisTold88) },
          { who: "kessler", t: "Fuchs telephoned. He says that you've been to the public prosecutor. I told him that I would have checked your spelling for you.", if: keMore("pros") },
          { who: "kessler", t: "There's something I'll tell only you, not here and not in front of Gisela. In December I'll come to you.", if: keep("kessler"), tone: "whisper" },
          { who: "nar", t: "He turns his cup until the handle points straight at you." },
          { who: "kessler", t: "So, Genosse. Thomas, the child, your wife. What did you tell them? I'd like your report, please." },
        ],
        clock: 14, silent: "pension",
        opts: [
          { t: "Thank him.", say: "I came to thank you, Herr Major. For what you kept for me all those years.", go: "thanks" },
          { v: "nachfragen", t: "Ask about 00.40.", say: "You wrote 00.40 in my report. I've wondered about it for thirty years. Why did you do that?", go: "why" },
          { t: "Report to him.", go: "figures" },
        ],
      },
      thanks: {
        lines: [
          { who: "kessler", t: "Don't thank me. I kept a great many things. Yours was only the heaviest.",
            nr9: { p: "kessler", k: "sp92", t: "1992. Spandau. You thanked him. ‘Yours was only the heaviest.’" } },
          { who: "nar", t: "He gets up and straightens a picture that was already hanging straight. He stays there for a while, with his back to you." },
          { who: "kessler", t: "Have you eaten?" },
        ], end: "forgave",
      },
      why: {
        lines: [
          { who: "nar", t: "Kessler looks at the door. Then he takes a green pen out of his waistcoat and lays it on the tablecloth." },
          { who: "kessler", t: "I kept that folder for you, not on you. I've always told you that, and it was true." },
          { who: "kessler", t: "But with that time in it, the report had both of us in it. I knew that you would never dare to open it.", tone: "cut",
            nr9: { p: "kessler", k: "sp92", t: "1992. Spandau. You asked about 00.40. ‘With that time in it, the report had both of us in it.’" } },
          { who: "nar", t: "He says it kindly, in the voice that he used to send you home with." },
          { who: "kessler", t: "You had thirty years, a wife and a son. I'd call that a good result. Now drink your coffee." },
        ], end: "not",
      },
      figures: {
        lines: [
          { who: "nar", t: "You report. Thomas heard it from you, on the steps outside the archive.", if: T2("thomas", "forgave") },
          { who: "nar", t: "You report. Thomas read it in his own file, and he went home without you.", if: T2("thomas", "not") },
          { who: "nar", t: "You report. Thomas found nothing about you in his file, and you left it at that.", if: T2("thomas", "never") },
          { who: "nar", t: "{N} asked whether anybody went down that night. You said no, and {N} wrote it down.", if: T2("kid", "forgave") },
          { who: "nar", t: "{N} has your report, and there is a sentence in it that isn't true.", if: S => T2("kid", "not")(S) && !!S.flags?.rep62f },
          { who: "nar", t: "{N} asked whether anybody went down that night, and you gave an answer that isn't true.", if: S => T2("kid", "not")(S) && !S.flags?.rep62f },
          { who: "nar", t: "{N} asked whether anybody went down that night. You didn't answer.", if: T2("kid", "never") },
          { who: "nar", t: "Katrin has had the truth from you, at the kitchen table.", if: T2("katrin", "forgave") },
          { who: "nar", t: "Katrin is at her sister's in Leipzig, and she has taken the copies with her.", if: T2("katrin", "not") },
          { who: "nar", t: "Katrin has a pile of copies that you don't talk about.", if: S => T2("katrin", "never")(S) && S.own?.keeper !== "katrin" },
          { who: "nar", t: "Katrin has a form that she won't send, and you don't talk about that.", if: S => T2("katrin", "never")(S) && S.own?.keeper === "katrin" },
          { who: "kessler", t: "Better than most, worse than some. About average, I'd say, for this street." },
          { who: "kessler", t: "And did any of them ask about me?", tone: "whisper", if: nF("childBlame") },
          { who: "nar", t: "You say that they didn't. Kessler nods, and brushes some crumbs off the cloth into his hand.", if: nF("childBlame") },
          { who: "kessler", t: "And {N}? Does {N} still think that it was me at that window?", tone: "whisper", if: F("childBlame") },
          { who: "nar", t: "You say no. Kessler nods, and brushes some crumbs off the cloth into his hand.", if: F("childBlame") },
        ], end: "never",
      },
      pension: {
        lines: [
          { who: "nar", t: "Kessler pours you more coffee, although your cup is still full. He notices when it reaches the saucer." },
          { who: "kessler", t: "Have you eaten? There's bread in the kitchen. Gisela always buys too much." },
        ],
        end: "never",
      },
    },
  },

  // ── 8 · december 1992 · de vijfde versie (CLIMAX) · de schrijver, daarna Jens ──
  // Vier varianten. Eerst de schrijver (keuze via vlaggen writerKind92/writerAsk92, anders quiet → e92.writer in de ends), dan Jens: told92 = all / yours / read / later.
  writer92: {
    cast: {
      katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff },
      kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 },
      pohl: { n: "Herr Pohl", fig: "fig_burger", key: 0xd9cfa8 },
      gerd: { n: "Gerd", fig: "fig_arbeider", key: 0xffe0a0 },
      jens: { n: "Jens", fig: "fig_burger", teen: true, key: 0xc8e6c9 },
    },
    ends: {
      all:   { e: { c: 6, fam: 3 }, fx: S => { E("writer", W(S))(S); (S.tunnel ||= {}).told92 = "all"; if (S.own?.keeper === "katrin") (S.bond ||= {}).katrin = (S.bond.katrin || 0) - 1; }, r: "The last tram goes by, and Jens is still writing. When you get up to put the light out, he moves his chair, so that you can sit down again." },
      yours: { e: { c: -4, fam: 1 }, fx: S => { E("writer", W(S))(S); (S.tunnel ||= {}).told92 = "yours"; }, r: "Jens thanks you, and takes his exercise book to his own room. He writes quickly. You can hear the pen through the wall." },
      read:  { e: { c: 2, fam: -1 }, fx: S => { E("writer", W(S))(S); (S.tunnel ||= {}).told92 = "read"; }, r: "Jens reads until two in the morning. There is a line of light under his door. You hear him turn a page back, and then turn it back again." },
      later: { e: { fam: -2 }, fx: S => { E("writer", W(S))(S); (S.tunnel ||= {}).told92 = "later"; }, r: "Jens writes the date in the margin of the worksheet and underlines it. Then he turns off the kitchen light. You are still sitting there." },
    },
    start: "fifth",
    nodes: {
      // De naam van de schrijver viel in 1989 (door89). Hier alleen: waarom het verslag om 00.40 stopt, en één nieuwe daad.
      fifth: {
        lines: [
          { who: "nar", t: "In 1989 you didn't ask anything. This time nobody waits for you to ask.", if: T("reveal89", "quiet") },
          // Pohl: de trap, de stopwatch
          { who: "nar", t: "Herr Pohl is standing on the landing, holding a letter from the authority. It has been opened many times.", if: keep("pohl") },
          { who: "pohl", t: "They sent me copies. Eight hundred pages, nearly all of them written by me. And nine pages about me, after seventy-six years.", if: keep("pohl") },
          { who: "pohl", t: "What I wrote about you stops at twenty to one. I went indoors. In Moscow one learned when it was time to go indoors.", if: keep("pohl") },
          { who: "nar", t: "He takes his old stopwatch out of his waistcoat pocket. He holds it out to you, with the glass towards you.", if: keep("pohl") },
          { who: "pohl", t: "I started it when I heard the shots. That was only habit. I stopped it when it was quiet again. It says four minutes.", if: keep("pohl"), tone: "whisper" },
          { who: "pohl", t: "I never wrote that down. On the Monday I bought another watch.", if: keep("pohl"),
            nr9: { p: "fifth", k: "v92", t: "Pohl, 1992: a stopwatch, stopped at four minutes. ‘I never wrote that down.’" } },
          // Gerd: een ladder, Schönhauser Allee
          { who: "nar", t: "On Schönhauser Allee there is a new supermarket, not open yet. Gerd is up a ladder, in the overalls of a firm from the West.", if: keep("gerd") },
          { who: "gerd", t: "Same cable as ever, only new owners. Still nobody checks the fuse.", if: keep("gerd") },
          { who: "gerd", t: "What I told them about you stops at twenty to one. The man at the typewriter asked if there was anything else. I said no.", if: keep("gerd") },
          { who: "nar", t: "He climbs down, walks to the switch by the door, and puts the whole shop in the dark. Neither of you moves. Then the light comes back on.", if: keep("gerd") },
          { who: "gerd", t: "That was eleven seconds. After the shots it was a lot longer than that. I was on the stairs, and I had my hand on the switch.", if: keep("gerd"), tone: "whisper" },
          { who: "gerd", t: "Nobody ever asked me about it. So I'm telling you.", if: keep("gerd"),
            nr9: { p: "fifth", k: "v92", t: "Gerd, 1992: ‘The man asked if there was anything else. I said no.’" } },
          // Kessler: jouw overloop, de map „Sohn“
          { who: "nar", t: "December. Kessler is standing on your landing, in a West coat that doesn't suit him, with a folder under his arm.", if: keep("kessler") },
          { who: "kessler", t: "This is the file I kept on you. I wrote ‘Sohn’ on the cover, and I never registered it. The authority doesn't know that it exists.", if: keep("kessler") },
          { who: "kessler", t: "You'll see that it stops at twenty to one. That's when I put the camera in my coat and came up the stairs to you.", if: keep("kessler") },
          { who: "kessler", t: "I knew that our men were going into the cellar at one. There was a telephone in that room. I stood next to it for ten minutes, and then I went home.", if: keep("kessler"), tone: "whisper" },
          { who: "nar", t: "He takes a key out of his pocket, on a loop of string, and puts it on top of the folder. It is the key to flat 3.", if: keep("kessler"),
            nr9: { p: "fifth", k: "v92", t: "Kessler, 1992: ‘There was a telephone in that room. I stood next to it for ten minutes.’" } },
          // Katrin: de Erika
          { who: "nar", t: "A week before Christmas. Katrin takes the cover off the Erika for the first time since 1989.", if: keep("katrin") },
          { who: "katrin", t: "Sit down. What I wrote about you stops at twenty to one, and I never finished it. I'm going to do that now. With one carbon, for you.", if: keep("katrin") },
          { who: "katrin", t: "‘At 00.40 the source saw a man with a key go in. The source knew then that the subject was not alone, and went home.’", if: keep("katrin") },
          { who: "katrin", t: "‘At 01.10 the source was almost at her own front door. She heard shots. She did not turn round.’", if: keep("katrin"), tone: "whisper" },
          { who: "nar", t: "She types her own name under it, the first name and the last. Then she takes a pen and signs it as well.", if: keep("katrin"),
            nr9: { p: "fifth", k: "v92", t: "Katrin, 1992: ‘At 01.10 she heard shots. She did not turn round.’ Signed with her own name." } },
        ],
        clock: 16, silent: "wquiet",
        opts: [
          { t: "Take the stopwatch.", say: "Goodnight, Herr Pohl. I'll look after it.", if: keep("pohl"), flag: "writerKind92", go: "wkind" },
          { t: "Hold the ladder.", if: keep("gerd"), flag: "writerKind92", go: "wkind" },
          { t: "Take the folder.", if: keep("kessler"), flag: "writerKind92", go: "wkind" },
          { t: "Take the carbon.", if: keep("katrin"), flag: "writerKind92", go: "wkind" },
          { v: "nachfragen", t: "Ask about the photographs.", say: "All those photographs of me. Is there one of {D}?", flag: "writerAsk92", go: "wask" },
          { v: "schweigen", t: "Say nothing.", go: "wquiet" },
        ],
      },
      wkind: {
        lines: [
          { who: "pohl", t: "Goodnight. It is eleven minutes past nine. I only mention it. I shan't be writing it down.", if: keep("pohl") },
          { who: "gerd", t: "Hold it right there. Don't let go until I say so.", if: keep("gerd") },
          { who: "nar", t: "He doesn't say so for a long time. You don't let go.", if: keep("gerd") },
          { who: "kessler", t: "Good. Don't read it all at once. I didn't write it all at once either.", if: keep("kessler") },
          { who: "nar", t: "The carbon is still warm from the roller. Katrin watches you read it down to the last line. Then she puts the cover back on the machine.", if: keep("katrin") },
        ], go: "jens",
      },
      wask: {
        lines: [
          { who: "pohl", t: "No. I still had six pictures left on the film that night, and I didn't use one of them.", if: keep("pohl") },
          { who: "gerd", t: "I never had the camera. The man with the camera had driven home by then. I had a light, and I didn't put it on.", if: keep("gerd") },
          { who: "kessler", t: "No. They are all of you.", if: keep("kessler") },
          { who: "nar", t: "He sounds pleased to be able to tell you that. Then he feels for the banister.", if: keep("kessler") },
          { who: "katrin", t: "No. I only ever pointed it at you. A man had them printed for me, and I posted them to your office myself.", if: keep("katrin") },
          { who: "katrin", t: "Nobody asked me about anybody else. And I didn't bring it up.", if: keep("katrin") },
        ], go: "jens",
      },
      wquiet: {
        lines: [
          { who: "nar", t: "Gerd waits for a moment. Then he moves the ladder one lamp further on, and climbs up again.", if: keep("gerd") },
          { who: "nar", t: "Herr Pohl puts the stopwatch down on your doormat, very carefully, and goes back into his own flat.", if: keep("pohl") },
          { who: "nar", t: "Kessler leaves the folder and the key on the top stair. You hear him going down, one hand on the banister all the way.", if: keep("kessler") },
          { who: "nar", t: "Katrin leaves the sheet in the machine and the lamp on. She goes to bed without shutting the door.", if: keep("katrin") },
        ],
        go: "jens",
      },
      jens: {
        lines: [
          { who: "nar", t: "Later that evening your son Jens is at the kitchen table. He is seventeen. In front of him are a worksheet, ‘The GDR: a dictatorship?’, and an exercise book." },
          { who: "jens", t: "Herr Köppen says that we should ask at home. It's due on Friday." },
          { who: "jens", t: "You've filled in the line about your job. You pressed so hard that it came through on the other side.", if: filled("sheet92", "Occupation of a parent before 1990") },
          { who: "jens", t: "The line about your job isn't right. I've put it in brackets, in pencil, so that you can still change it.", if: botched("sheet92", "Occupation of a parent before 1990") },
          { who: "jens", t: "In November eighty-nine you let me sit in the hall and listen. I didn't understand half of it. I'd like to now.", if: S => jeMore("hall")(S) && !!S.flags?.jensStayed89 },
          { who: "jens", t: "In November eighty-nine you sent me to bed. I listened at the door, and I never told you.", if: S => jeMore("hall")(S) && !S.flags?.jensStayed89 },
          { who: "jens", t: "In January you told me that it was only paperwork. I looked at you when you said it.", if: jeMore("lied") },
          { who: "jens", t: "You came and stood next to me at the church. I've always counted that. I just wanted to say so first.", if: jeMore("church") },
          { who: "jens", t: "Mutti says that you never ask anybody anything. She says that I'll have to be the one who does it.", if: jeMore("quiet") },
          { who: "jens", t: "Mutti says that you sat at a window all night, before I was born. And that somebody died." },
          { who: "nar", t: "He turns the exercise book round. It is a clean page with one word at the top. The word is ‘Vati’." },
          { who: "jens", t: "I've written ‘Vati’ at the top, and I can't get any further." },
          { who: "jens", t: "Did you do anything, or did you only write it down?", tone: "cut" },
        ],
        clock: 18, silent: "later",
        opts: [
          { t: "Tell him all of it.", say: "Put your pen down for a minute, Jens. It starts in a cellar.", go: "all" },
          { v: "luegen", t: "Tell him your version.", say: "There was an incident at the border. I was on duty, and I wrote the report.", go: "yours" },
          { t: "Give him the photocopies.", say: "Wait here. I'll get you my file. You can read it for yourself.", if: S => S.tunnel?.own92 !== "not" || S.tunnel?.box92 === "you", go: "read" },
          { v: "schweigen", t: "Ask me in four years.", go: "later" },
        ],
      },
      all: {
        lines: [
          { who: "nar", t: "You start in the cellar of number nine, and you go on until long after ten past one. The tea goes cold. Upstairs somebody turns off a radio.",
            nr9: { p: "you", k: "told92", t: "1992. You told Jens all of it, from the cellar to the box." } },
          { who: "nar", t: "You show him a photograph from 13 August 1961 that was never in any file. You kept it back at the time, and you still can't tell him why.", if: S => !!S.flags?.pic61kept },
          { who: "jens", t: "Mutti was there? Then I'll have to ask her too. Tonight, before I stop daring to.", if: keep("katrin") },
          { who: "jens", t: "So you only wrote it down." },
          { who: "nar", t: "He says it carefully, and then he waits for you. You would only have to nod." },
        ],
        clock: 18, silent: "nod",
        opts: [
          { t: "Say you were good.", say: "I was good at it, Jens. That's the part I've never told anybody.", go: "good" },
          { v: "luegen", t: "Say you had to.", say: "Yes. I had to. There was nothing else that I could have done.", go: "had" },
        ],
      },
      good: {
        lines: [
          { who: "jens", t: "Good at what?" },
          { who: "you", t: "At watching. I could tell from a curtain who was at home. I used to walk back from work in the morning, and I was happy." },
          { who: "you", t: "I was happy that night as well. Until ten past one." },
          { who: "nar", t: "Jens looks at his own hands. He has your eyes. People have told him so ever since he was small." },
          { who: "jens", t: "I notice things too. I always know who's going to cry in our class. I don't tell anybody.", tone: "whisper" },
          { who: "nar", t: "You want to say something about that. You push the plate of bread across to him, and he takes a slice." },
        ], go: "field8",
      },
      had: {
        lines: [
          { who: "jens", t: "Did somebody say that you weren't allowed to go down?" },
          { who: "nar", t: "The tap drips twice before you answer." },
          { who: "you", t: "No. Nobody said that." },
        ], go: "field8",
      },
      nod: {
        lines: [
          { who: "nar", t: "You nod. Jens looks at you for a little longer. Then he bends the corner of the worksheet over, and bends it back again." },
        ], go: "field8",
      },
      field8: {
        lines: [
          { who: "nar", t: "Jens picks up his pen again, and runs the end of it down his notes until it stops at a gap." },
          { who: "jens", t: S => `You've told me about the window, the box and the carbon. What was ${his(S)} name?`, tone: "cut" },
          // wat jij je van de dode herinnert (gezaaid in Akte I)
          { who: "nar", t: "You remember a policeman of nineteen at a front door, and that he needed three matches to light one cigarette.", if: dead("Achim Lenz") },
          { who: "nar", t: "You remember a man from the factory militia with somebody else's furniture, giving a canary water out of the cap of his flask.", if: dead("Horst Wendt") },
          { who: "nar", t: "You remember a conductress who kept the 46 standing at the stop because you were running, and who laughed about it.", if: dead("Ilse Brenner") },
          { who: "nar", t: "You never saw him. You only know what Thomas told you: that he whistled down there, so that the others could hear he was still with them.", if: dead("Bernd Kalinke") },
        ],
        clock: 20, silent: "blank",
        opts: [
          { t: "Say the name.", say: "{D}.", flag: "nameSaid92", go: "spell" },
          { v: "schweigen", t: "Look at the worksheet.", go: "blank" },
        ],
      },
      blank: {
        lines: [
          { who: "nar", t: "At the top of the worksheet there is a line for the name of the person. It is about as long as field eight." },
          { who: "jens", t: "You know it. I can see that you know it.", tone: "whisper" },
        ],
        clock: 20, silent: "unsaid",
        opts: [
          { t: "Say the name.", say: "{D}.", flag: "nameSaid92", go: "spell" },
          { v: "luegen", t: "Send him to the report.", say: "It's in the report.", go: "unsaid" },
        ],
      },
      unsaid: {
        lines: [
          { who: "nar", t: "Jens waits a little longer than people usually do. Then he draws a line across the empty space with his ruler." },
        ],
        end: "all",
      },
      spell: {
        lines: [
          { who: "jens", t: "How do you spell that?" },
          { who: "nar", t: "You spell it for him, one letter at a time. Jens writes it down, at the top of the page, above ‘Vati’.",
            nr9: { p: "you", k: "field8", t: "1992. Field eight: {D}. You said it, and Jens wrote it down." } },
        ],
        end: "all",
      },
      yours: {
        lines: [
          { who: "nar", t: "It takes you four sentences. They are good sentences, and you have had them ready since 1962. Jens writes all of them down.",
            nr9: { p: "you", k: "told92", t: "1992. You told Jens the version in the report." } },
          { who: "jens", t: S => `And the one who died. What was ${his(S)} name?` },
          { who: "you", t: "It's in the report." },
          { who: "nar", t: "Jens nods, and writes: ‘Name: see report.’" },
        ],
        end: "yours",
      },
      read: {
        lines: [
          { who: "nar", t: "You put the photocopies on the oilcloth. Jens dries his hands on his trousers before he touches them.",
            nr9: { p: "you", k: "told92", t: "1992. You gave Jens the folders, and let him read." } },
          { who: "jens", t: S => `Somebody has typed ‘one (1)’ here. Is that the one who died? What was ${his(S)} name?` },
          { who: "you", t: "It's in the report." },
          { who: "nar", t: "Jens wets his finger, goes back to the first page, and starts to look for it." },
        ],
        end: "read",
      },
      later: {
        lines: [
          { who: "you", t: "Ask me again in four years, Jens. You'll be old enough by then.",
            nr9: { p: "you", k: "told92", t: "1992. ‘Ask me in four years.’ Jens wrote the date down." } },
          { who: "jens", t: S => `All right. Then just tell me one thing for Friday. The one who died. What was ${his(S)} name?` },
          { who: "you", t: "It's in the report." },
          { who: "jens", t: "I haven't got the report. I've only got you." },
        ],
        end: "later",
      },
    },
  },
};

// helper voor kessler92 (figures): e92-waarde
function T2(who, v) { return S => S.tunnel?.e92?.[who] === v; }
