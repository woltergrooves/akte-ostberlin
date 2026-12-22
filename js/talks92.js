// ===================== Hoofdlijn 2.0 · Epiloog 1992 · scripts writers' room (zie EPILOOG-WR.md) =====================
// B4: geïmporteerd in rules.js. Formaat als talks1/2/3.js (`ends`, `nr9`).
// ctx levert {N} (voornaam kind), {D} (de dode), {R} (rang speler).
// Eindes per figuur in S.tunnel.e92 = { thomas, kid, katrin, kessler, writer }: forgave / not / never (writer: kind / ask / quiet).
import { ECHO } from "./echo.js";   // L5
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
      not:     { e: { c: -1 }, fx: S => { (S.tunnel ||= {}).own92 = "not"; }, r: "Your form goes in the kitchen drawer, under the warranty for the fridge. Katrin posts hers on her way to work." },
      katrin:  { e: { fam: 1 }, fx: S => { (S.tunnel ||= {}).own92 = "katrin"; }, r: "You sign where Katrin made her pencil cross, and she posts it on her way to work. You never see what she wrote under ‘Reason’." },
    },
    start: "radio",
    nodes: {
      radio: {
        lines: [
          { who: "nar", t: "Thursday, 2 January 1992, in your kitchen. The radio says that from today, anyone may apply to see their file." },
          { who: "nar", t: "On the oilcloth lie two application forms. Katrin has already filled hers in, in capital letters.", if: nkeep("katrin") },
          { who: "nar", t: "The form asks for your name, your birth name and your addresses. A line for a reason says ‘if applicable’.", if: nkeep("katrin") },
          { who: "nar", t: "On the oilcloth lie two application forms from the new authority. Neither of you has touched them.", if: keep("katrin") },
          { who: "katrin", t: "I'm not applying for mine. I know what's in it, because I typed half of it myself.", if: keep("katrin"), tone: "whisper" },
          { who: "nar", t: "Through the wall you can hear Pohl's radio. It's the same news again, only a little louder.", if: keep("pohl") },
          { who: "jens", t: "There's a list on the stairs, for people who want to go to the Records Authority together. Nine flats have signed it. Ours is the only floor that's empty." },
          { who: "jens", t: "On the seventh of October you showed your service card to the police. Is that in your file as well?", if: T("jens89", "found") },
          { who: "jens", t: "On the seventh of October you stood next to me at the church. Is that in there as well?", if: T("jens89", "stood") },
          { who: "jens", t: "Somebody rang our bell for me at seven that morning. Will his name be in your file?", if: T("jens89", "taken") },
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
          { who: "nar", t: "Katrin turns your form round, fills in the address for you, and makes a small cross in pencil." },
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
        lines: [ { who: "nar", t: "She folds your form in three and puts it behind the bread bin. She does not put it in the bin." } ],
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
      forgave: { e: { c: 6, fam: 2 }, fx: S => { E("thomas", "forgave")(S); if (S.flags?.gerdGI) (S.bond ||= {}).gerd = (S.bond.gerd || 0) - 1; }, bond: { thomas: 2 }, r: "Thomas squares the copies neatly before he puts them back in the bag. ‘Next time,’ he says, ‘you buy the beer. West beer.’" },
      orders:  { e: { c: -6 }, flag: "orders92", fx: E("thomas", "not"), bond: { thomas: -3 }, r: "Thomas takes the S-Bahn home without you. ‘From above,’ he says at the barrier, to nobody, and laughs once." },
      not:     { e: { c: -4 }, fx: E("thomas", "not"), bond: { thomas: -2 }, r: "Thomas takes the S-Bahn home without you. He holds the Kaiser's carrier bag like evidence, which is exactly what it is." },
      never:   { e: { c: -2 }, fx: E("thomas", "never"), r: "At the S-Bahn Thomas says, almost disappointed, ‘Nothing about you at all. You must have been very good, or very bad.’" },
    },
    start: "queue",
    nodes: {
      queue: {
        lines: [
          { who: "nar", t: "May 1992. There is a queue on the pavement outside the Records Authority, and everyone in it wears a good coat." },
          { who: "nar", t: "Your old neighbours Frau Grabowski and Herr Mundt are third in the queue, with a flask and a folding stool.", if: S => !!S.tunnel?.volLast },
          { who: "grabowski", t: "We watched this street for twenty-seven years, and they've nothing on us. Not a single page.", if: S => !!S.tunnel?.volLast },
          { who: "grabowski", t: "So we're filing a complaint with the authority. In triplicate, of course. We know how it's done.", if: S => !!S.tunnel?.volLast },
          { who: "nar", t: "Frau Lindner from the parish choir comes down the steps with a thin envelope. ‘Twenty-two out, twenty-two back,’ she says as she passes you. She has read your travel report.", if: S => !!S.flags?.lindnerStopped },
          { who: "nar", t: "Further back stands Herta Schulz, who used to have the keys to number nine. She holds up a sheet of paper so that you can read it. The word is ‘reliable’, in your handwriting.", if: S => !!S.flags?.hertaPraised62 },
          { who: "nar", t: S => `${skat92(S)} is in the queue as well. You played Skat together for years. Neither of you raises a hand, because neither of you knows yet what it says in there.`, if: S => !!skat92(S) && !S.flags?.lindnerStopped && !S.flags?.hertaPraised62 },
          ECHO.queueJail(),
          { who: "nar", t: "Across the road stands a van that says ‘Mahlow, Elektro’, with a ladder tied to the roof.", if: keep("gerd") },
          { who: "nar", t: "At half past eleven your brother Thomas comes out of the building with a carrier bag full of photocopies." },
        ], go: "steps",
      },
      steps: {
        lines: [
          { who: "thomas", t: "It's forty minutes from Kreuzberg to here. In eight years you sent me one postcard. Hello, brother.", if: F("thomasGone84") },
          { who: "thomas", t: "They refused my application in eighty-four, because I was a ‘bearer of state secrets’. Very well argued, I thought.", if: F("thomasKept84") },
          { who: "thomas", t: "I could see you from the top of the steps. You were standing sideways, the way you always do when you're listening to other people.", if: heard("queue92") },
          { who: "thomas", t: "My file has three hundred and twelve pages. I'm told that's about average for an engineer.",
            if: S => !(S.flags?.thomasGone84 || S.flags?.thomasKept84 || S.flags?.thomasWait84) },
          { who: "thomas", t: "You waited years for that Trabant, and now you've come on the S-Bahn. People leave them at the kerb these days, with the key still in.", if: S => S.short?.carGot > 0 },
          { who: "thomas", t: "They put me near the front, because I need the file for my rehabilitation claim. So it took five months, not five years." },
          { who: "thomas", t: "Every name in it that isn't staff is blacked out. The neighbours, my colleagues, my friends. Black, black and black again." },
          { who: "thomas", t: "The officers' names they don't black out, though. Nor the informers'. Those they leave exactly as they found them.", tone: "cut", if: hasPage },
          // de bladzijde
          { who: "nar", t: "He shows you a plan from December 1976 that moves him from the drawing office to the test bay. It carries your signature.", if: TP("plan"),
            nr9: { p: "thomas", k: "read92", t: "1992. Read your plan of 1976 in the reading room. Your name, not blacked out." } },
          { who: "thomas", t: "Seven years in the test bay. And all that time I thought it was because of my temper.", if: TP("plan") },
          { who: "nar", t: "Next comes his exit application from 1984. In the margin someone wrote ‘Not recommended’, with your initials.", if: TP("kept"),
            nr9: { p: "thomas", k: "read92", t: "1992. Found ‘Not recommended’ on his application of 1984. Your initials." } },
          { who: "thomas", t: "Two words, and you initialled both of them. You never did waste a signature, did you?", if: TP("kept") },
          { who: "nar", t: "Then the list from the turbine works, November 1976: the signatures for Biermann, typed out by you.", if: TP("list"),
            nr9: { p: "thomas", k: "read92", t: "1992. Found the list of 1976 in his file. Your name under it." } },
          { who: "thomas", t: "I'm fourth from the bottom. You could at least have put us in alphabetical order.", if: TP("list") },
          { who: "nar", t: "Then a mood report from August 1961: ‘Student T., sympathetic to provocateurs.’ You wrote it.", if: TP("named"),
            nr9: { p: "thomas", k: "read92", t: "1992. Found ‘Student T.’ in a report of 1961. Your name at the bottom." } },
          { who: "thomas", t: "Student T. I was twenty-four that summer, and you made me sound younger than I was.", if: TP("named") },
          { who: "nar", t: "A plan from 1976 puts three informers around him. The archivist could find no file for any of them.", if: TP("soft"),
            nr9: { p: "thomas", k: "read92", t: "1992. Found your plan of 1976, and three informers who never existed." } },
          { who: "thomas", t: "Three informers, and not one of them was real. Who on earth is „Drechsler“? I'd like to meet him.", if: TP("soft") },
          { who: "nar", t: "There is a mood report from Kollwitzstraße, August 1961. It runs to two pages without a single name in it.", if: S => noPage(S) && F("cutNames61")(S) },
          { who: "thomas", t: "The archivist said this one had nothing in it to black out. She seemed almost grateful to you.", if: S => noPage(S) && F("cutNames61")(S) },
          // de vraag
          { who: "nar", t: "Then a report from the Café Mosaik, November 1976, about one glass of beer. In the margin Hauptmann Wenzel has written: ‘Brother informed. Wishes it to be kept in.’", if: S => hasPage(S) && !!S.flags?.wenzelKept76 },
          { who: "thomas", t: "One beer, and you wanted it kept in. So nobody above you had to think of that one.", if: S => hasPage(S) && !!S.flags?.wenzelKept76 },
          { who: "nar", t: "A photograph is clipped to the last page: 13 August 1961, a crowd looking up, and one young man looking at his watch.", if: S => hasPage(S) && sent61(S) === "crowd" },
          { who: "thomas", t: "That's a good picture of me. There isn't one of you, of course. You were holding the camera.", if: S => hasPage(S) && sent61(S) === "crowd" },
          { who: "thomas", t: "Before I read any further: how many of these did you actually mean? Round it to the nearest ten.", if: hasPage },
          { who: "thomas", t: "There is nothing from you in my file. Not one line. Should I feel insulted by that?", if: noPage },
        ],
        clock: 14, silent: "wait",
        opts: [
          { t: "Tell him all of it.", say: "Before you read any further, Thomas. Let me tell you myself.", go: "tell" },
          { v: "luegen", t: "Say you had orders.", say: "It came from above, Thomas. I only typed what I was told.", if: S => hasPage(S) && !S.flags?.wenzelKept76, go: "orders" },
          { t: "Let him read on.", if: hasPage, go: "read" },
          { v: "schweigen", t: "Say nothing.", if: noPage, go: "nothing" },
        ],
      },
      wait: {
        lines: [ { who: "nar", t: "He waits, and you wait. A pigeon walks the whole length of the step before anyone speaks.", if: hasPage } ],
        opts: [
          { t: "Let him read on.", if: hasPage, go: "read" },
          { v: "schweigen", t: "Let it go.", if: noPage, go: "nothing" },
        ],
      },
      tell: {
        lines: [
          { who: "thomas", t: "Go on, then, slowly. I'm an engineer, so I'll need the units as well." },
          { who: "nar", t: "You tell him about the cellar at number nine, the night of the tunnel, and what you wrote afterwards." },
          { who: "nar", t: "You give him Gerd's name as well, because keeping it back would only be another lie.", if: F("gerdGI") },
          { who: "thomas", t: "Sixty-two. I knew most of that already. I just knew it in the wrong order.",
            nr9: { p: "thomas", k: "told92", t: "1992. You told him yourself, on the steps, before he read on." } },
        ], end: "forgave",
      },
      orders: {
        lines: [
          { who: "thomas", t: "From above, yes. In this country everything came from above. Even the rain, I suppose." },
          { who: "thomas", t: "I'll read the rest on the train home. Please don't come with me." },
        ], end: "orders",
      },
      read: {
        lines: [
          { who: "nar", t: "Thomas sits down on the bottom step and reads on, page by page. You stay standing." },
          { who: "thomas", t: "Page two hundred and four, Herr Leutnant. Number nine, and here is your report.", tone: "cut" },
          { who: "thomas", t: "You were there, at that window, all night long. And you never once told me." },
        ],
        clock: 10, silent: "readon",
        opts: [
          { t: "Stop him. Tell it.", say: "Put it down, Thomas. I'll tell you the rest myself.", go: "tell" },
          { v: "schweigen", t: "Let him read.", go: "readon" },
        ],
      },
      readon: {
        lines: [ { who: "nar", t: "He reads to the very end of the folder. Then he puts the cap back on his pen." } ],
        end: "not",
      },
      nothing: {
        lines: [
          { who: "nar", t: "You say nothing at all. Thomas folds the carrier bag shut over the copies." },
          { who: "thomas", t: "Funny. I always thought you'd be in my file somewhere. I'd even prepared a speech for you." },
        ], end: "never",
      },
    },
  },

  // ── 3 · mei 1992 · het bankje bij de zandbak, Kollwitzplatz · het kind ──
  // Het kind las als naaste verwant (de dode). Wat er is, hangt af van folder89; handeling: de doos halen (alleen folder89 = home).
  kid92: {
    cast: { kid: { n: "{N}", fig: S => ["monika", "sabine"].includes(kidOf(S)) ? "fig_burgeres" : "fig_burger", key: 0xe8e0d0 } },
    ends: {
      forgave: { e: { c: 8 }, fx: E("kid", "forgave"), r: "{N} writes until the page is full, then turns it over. ‘I'll send you a copy,’ {N} says. ‘You know all about copies.’" },
      not:     { e: { c: -4 }, fx: E("kid", "not"), r: "{N} puts your report back in the folder, behind the post-mortem, and closes it with both hands." },
      never:   { e: { c: -2 }, fx: E("kid", "never"), r: "When you look up, the bench is empty. Somebody else's child is filling a bucket with sand." },
      box:     { e: { c: 4 }, fx: S => { E("kid", S.flags?.rep62f ? "not" : "forgave")(S); (S.tunnel ||= {}).box92 = "kid"; }, r: "{N} carries the box away like a cake, level, in both arms. At the corner {N} turns round once." },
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
          { who: "kid", t: "Box 1977/0412 was in there. Your report, the post-mortem, and photographs of a window.", if: T("folder89", "archive") },
          { who: "kid", t: "They found the box under a desk in 1990. Somebody had pushed it square against the wall.", if: T("folder89", "archive") },
          { who: "kid", t: "I've had the box since November eighty-nine. It came in brown paper, marked ‘Printed matter’.", if: T("folder89", "kid") },
          { who: "kid", t: "I've read it eleven times now. I brought it so that you'd know which pages I mean.", if: T("folder89", "kid") },
          { who: "kid", t: "The index lists a box, 1977/0412. But the box isn't there, and nobody knows where it went.", if: T("folder89", "home") },
          { who: "kid", t: "The index lists a box, 1977/0412. Next to it someone wrote ‘Destroyed, 11.1989.’", if: T("folder89", "shred") },
          { who: "kid", t: "The index lists a box, 1977/0412. Next to it: ‘Removed, 11.1989. Signed for: illegible.’", if: T("folder89", "fuchs") },
          { who: "kid", t: "One carbon of your report survived, in somebody else's file. At the bottom it says ‘Photographs: to follow.’",
            if: S => !boxRead(S), tone: "cut" },
          // het rapport
          { who: "kid", t: "Your report says you were ‘present from 22.40’. It's the only page that says anybody was there at all.", if: S => boxRead(S) && F("rep62t")(S) },
          { who: "kid", t: "Your report calls them ‘agents of the West’. {D} was never an agent of anything in this world.", if: S => boxRead(S) && F("rep62f")(S), tone: "cut" },
          { who: "kid", t: "Your report says ‘persons unknown’. I would rather have had a wrong name than no name at all.",
            if: S => boxRead(S) && !S.flags?.rep62t && !S.flags?.rep62f },
          // 1976, 1983
          { who: "kid", t: "In seventy-six you told me what happened, and it matches the file. I checked every single minute.", if: F("childTruth") },
          { who: "kid", t: "In seventy-seven you sent me to Kessler. I've written to him in Spandau, but he doesn't answer.", if: F("childBlame") },
          { who: "kid", t: "You never answered me back then. Now I have it in writing, and there's still no answer.", if: F("childSilent") },
          { who: "kid", t: "In eighty-three you gave me Fuchs's name. I found him. These days he sells insurance.", if: T("kid3", "told") },
          { who: "kid", t: "There was a card about me as well, under the name „Frage“. You opened it on the day I first came to you. I had only asked you a question.", if: S => !!S.flags?.kidFiled76 },
          { who: "kid", t: "And there's a second folder, with my own reports in it. Yours is the other signature on the first page. I've brought it with me, but I haven't opened it yet.", if: S => !!S.flags?.kidIM77 },
          { who: "kid", t: "I only wanted one page. How {D} died, and who was there. The rest I don't care about." },
          { who: "kid", t: "Who was standing at that window? That is the one thing no page in here says.", tone: "whisper" },
        ],
        clock: 16, silent: "gone",
        opts: [
          { t: "Tell {N} what you saw.", say: "I was at the window, from 22.40 onwards. I'll tell you what I saw.", go: "tell" },
          { t: "Fetch the box.", say: "Wait here for me. Give me half an hour.", if: T("folder89", "home"), go: "box" },
          { v: "luegen", t: "Say it's all there.", say: "It's all there in the report. I have nothing to add to it.", if: S => !S.flags?.kidIM77, go: "lie" },
          { v: "schweigen", t: "Say nothing.", go: "gone" },
        ],
      },
      tell: {
        lines: [
          { who: "nar", t: "You tell {N} the minutes, one by one. 22.40, the flask, the light, the shots, and the curtain." },
          { who: "kid", t: "And ‘agents of the West’? That phrase was yours. Say that part out loud as well.", if: F("rep62f"), tone: "cut" },
          { who: "kid", t: "None of that is written on any page in this folder." },
          { who: "kid", t: "It is now, because I'm writing it down. With a carbon, for once.",
            nr9: { p: "child", k: "told92", t: "1992. You told {N} what you saw from the window. {N} wrote it down." } },
        ], end: "forgave",
      },
      box: {
        lines: [
          { who: "nar", t: "The box is behind your boiler, under three winters of coal dust. You carry it down to the bench." },
          { who: "kid", t: "You kept it. All this time it was behind a boiler in your flat." },
          { who: "kid", t: "Then you knew exactly what you'd written. You knew it every winter, when you lit that boiler.", if: F("rep62f"), tone: "cut" },
          { who: "kid", t: "And the page about the window was in here, the whole time.", if: nF("rep62f"),
            nr9: { p: "child", k: "box92", t: "1992. You fetched box 1977/0412 from behind the boiler and gave it to {N}." } },
        ], end: "box",
      },
      lie: {
        lines: [
          { who: "kid", t: "Then the report is your version of that night. I'll keep it with all the others.",
            nr9: { p: "child", k: "lie92", t: "1992. ‘It's all in the report.’ {N} files your version with the others." } },
        ], end: "not",
      },
      gone: {
        lines: [
          { who: "nar", t: "{N} waits as long as it takes a tram to pass, then stands up and takes the folder." },
          { who: "kid", t: "I'll read it again tonight. Maybe one of the pages will have changed." },
        ], end: "never",
      },
    },
  },

  // ── 4 · augustus 1992 · de keuken · Katrin ──
  // Niet-keeper: zij las tweehonderd pagina's keuken (OPK „Assel“). Keeper Katrin: ze vroeg niets aan.
  katrin92: {
    cast: { katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff } },
    ends: {
      forgave: { e: { c: 4, fam: 3 }, fx: E("katrin", "forgave"), bond: { katrin: 1 }, r: "Katrin unties Jens's shoelace from the copies and puts it back in his shoe. That is all she does. It is quite a lot." },
      not:     { e: { fam: -4 }, fx: E("katrin", "not"), bond: { katrin: -2 }, r: "Katrin takes the copies into the bedroom. In September she goes to stay with her sister in Leipzig, ‘for a while’." },
      never:   { e: { fam: 1, c: -2 }, fx: E("katrin", "never"), r: "The copies go on top of the wardrobe, where the typewriter case used to stand. Nobody takes them down again." },
    },
    start: "table",
    nodes: {
      table: {
        lines: [
          // niet-keeper
          { who: "nar", t: "August. Katrin sits at the kitchen table with her copies, tied together with one of Jens's shoelaces.", if: nkeep("katrin") },
          { who: "katrin", t: "You read the top page while I was at the letterbox. I tie a shoelace with two loops, and you tie it with one.", if: S => nkeep("katrin")(S) && found("copies92", "letters")(S) },
          { who: "katrin", t: "You've seen my list, I think. Three numbers. I'll only ask you about one of them.", if: S => nkeep("katrin")(S) && found("copies92", "kitchen")(S) },
          { who: "katrin", t: "I spent eight months in the queue for these. They told me I'd been lucky.", if: nkeep("katrin") },
          { who: "katrin", t: "Two hundred and eleven pages about our kitchen. It took me four afternoons to read them.", if: nkeep("katrin") },
          { who: "katrin", t: "They listened from January eighty-eight to October eighty-nine. Every Sunday, and they noted the weather too.", if: nkeep("katrin") },
          { who: "katrin", t: "On page forty-one you find the bug in the socket. They wrote that down as well.", if: nkeep("katrin") },
          { who: "katrin", t: "You told me it was ‘a routine test’. They typed that too, with a question mark after it.", if: S => nkeep("katrin")(S) && F("saidRoutine88")(S) },
          { who: "katrin", t: "You said ‘theirs’, just that one word. Somebody underlined it twice.", if: S => nkeep("katrin")(S) && F("saidTheirs88")(S) },
          { who: "katrin", t: "My letter to Jens's old teacher, Frau Ziesche, is in there. Somebody at the school made a copy.", if: F("essayKatrin") },
          { who: "katrin", t: "The first page is the telegram from Tante Gerda, for our wedding. I saw you give it to Kessler at the cloakroom. I always thought you'd mention it one day.", if: S => nkeep("katrin")(S) && !!S.flags?.telegramKessler62 },
          { who: "katrin", t: "Every letter from Tante Gerda has a slip pinned to it that says ‘Stelle 12’. You used to come home smelling of glue. I thought it was the office.", if: S => nkeep("katrin")(S) && S.post12 != null },
          ECHO.upstairs(nkeep("katrin")),
          { who: "katrin", t: "What I want to know isn't in any of these pages. When did you know they were listening?", if: nkeep("katrin"), tone: "cut" },
          // keeper
          { who: "nar", t: "August. Katrin's application form is still behind the bread bin, and still unsigned.", if: keep("katrin") },
          { who: "katrin", t: "It's still unsigned, and it's still behind the bread bin. Please don't look at it.", if: keep("katrin") },
          { who: "katrin", t: "When you read your own file, don't tell me which pages. I'll know from your face.", if: keep("katrin") },
        ],
        clock: 14, silent: "quiet",
        opts: [
          { t: "Tell her when.", say: "In eighty-seven, when Fuchs got my chair. That's when I knew.", if: nkeep("katrin"), go: "when" },
          { v: "luegen", t: "Say you didn't know.", say: "I didn't know, Katrin. Not until page forty-one.", if: nkeep("katrin"), go: "lie" },
          { t: "Say since November.", say: "I know, Katrin. I've known about it since November.", if: keep("katrin"), go: "know" },
          { t: "Promise not to read it.", say: "I won't read mine. Then neither of us will know.", if: keep("katrin"), flag: "promisedKatrin92", go: "promise" },
        ],
      },
      when: {
        lines: [
          { who: "katrin", t: "Eighty-seven. And for two years you let us sit here and talk about the weather." },
          { who: "katrin", t: "Well. Some of that weather was very good, I'll give you that." },
        ], end: "forgave",
      },
      lie: {
        lines: [
          { who: "katrin", t: "That can't be right. On page twelve, early in eighty-eight, you turn the radio up in the kitchen." },
          { who: "katrin", t: "In all our years you never once turned the radio up. So you knew long before page forty-one.", tone: "cut" },
        ], end: "not",
      },
      know: {
        lines: [
          { who: "katrin", t: "Since November. Three years you've known, and you're still sitting here eating my soup." },
          { who: "katrin", t: "I'll take that as my answer. Now chew quietly, please." },
        ], end: "forgave",
      },
      promise: {
        lines: [ { who: "katrin", t: "Then neither of us knows anything. We're good at that by now. We've had plenty of practice." } ],
        end: "never",
      },
      quiet: {
        lines: [
          { who: "nar", t: "Katrin waits for an answer. Then she puts the tea towel back over the pile of copies.", if: nkeep("katrin") },
          { who: "nar", t: "Katrin waits for an answer. Then she puts the tea towel back over her form.", if: keep("katrin") },
        ], end: "never",
      },
    },
  },

  // ── 5 · augustus 1992 · een café in Schöneberg · Fuchs (beveiligingsadviseur) ──
  // Hij wil een verklaring. Bij folder89 = fuchs ligt de doos in de kluis van de verzekeraar.
  fuchs92: {
    cast: { fuchs: { n: "Fuchs", fig: "fig_burger", key: 0xf4f4f0 } },
    ends: {
      signed:  { e: { c: -6 }, fx: S => { (S.tunnel ||= {}).fuchs92 = "signed"; }, r: "Fuchs blots your signature with a paper napkin, and then he keeps the napkin as well." },
      refused: { e: { c: 3 }, fx: S => { (S.tunnel ||= {}).fuchs92 = "refused"; }, r: "Fuchs pays for both coffees. On the receipt he writes the date and your name, in pencil." },
      told:    { e: { c: 5 }, flag: "fuchsReported92", fx: S => { (S.tunnel ||= {}).fuchs92 = "told"; }, r: "In October the public prosecutor's office asks you to come in as a witness. Fuchs, you hear, has already been in twice." },
      box:     { e: { c: -3 }, fx: S => { const t = (S.tunnel ||= {}); t.fuchs92 = "box"; t.box92 = "you"; }, r: "You sign. A week later the box is on your doormat, in a carrier bag from a West department store. Nothing is missing. Fuchs counted it for you." },
    },
    start: "cafe",
    nodes: {
      cafe: {
        lines: [
          { who: "nar", t: "Fuchs, your old junior officer, waits in a café in Schöneberg. He pays in D-Mark without looking at the coins." },
          { who: "fuchs", t: "You've been sitting behind that pillar for ten minutes. I didn't see you. I recognised the silence.", if: heard("cafe92") },
          { who: "nar", t: "He puts a card on the table: ‘R. Fuchs. Risk assessment.’ It's an insurer you've seen on the side of buses." },
          { who: "fuchs", t: "We assess people here. Who's reliable, who drinks, who has a brother in the West. I had the training for it." },
          { who: "fuchs", t: "{N} rang my office twice. Very persistent. I do wonder who gave them my name.", if: T("kid3", "told") },
          { who: "fuchs", t: "You never signed off my thesis. I've forgiven you for that. I keep a list of what I forgive.", if: T("v2", "refused") },
          { who: "fuchs", t: "I still have your sentence: ‘carried out his duties correctly’. No date. It has got me through two interviews.", if: F("fiveTook89") },
          { who: "fuchs", t: "I finished chapter five, by the way. At home, from memory. It's only four names long, and I still can't get it down to one.", if: F("fiveFinish89") },
          { who: "fuchs", t: "You asked me once what I'd do when nobody needed chapters any more. Well, here I am. You were the only one who asked.", if: F("fiveAsked89") },
          { who: "fuchs", t: "I saw you holding a candle on the seventh. I never told anyone. That has a certain value now.", if: F("stood89") },
          { who: "fuchs", t: "I know about the file you kept on me in eighty-eight. I made a copy before the shredder.", if: F("fuchsDirt") },
          { who: "fuchs", t: "Your box is in our office safe, by the way. 1977/0412. It's fireproof. I could bring it to you.", if: T("folder89", "fuchs") },
          { who: "fuchs", t: "On the seventh of October you took my address cards home with you, under your sandwiches. I had to write the whole list out again from memory. I mention that at job interviews.", if: S => !!S.flags?.cardsHome89 },
          { who: "fuchs", t: "Kleist sells the same policies as I do, in Köpenick. I asked him if he remembered you. He said that seven hands went up in that meeting, and that he remembers all seven.", if: S => S.app?.did?.vote89 === "out" },
          { who: "fuchs", t: "Kleist teaches at a school in Köpenick now. He told me that you once spoke up for him in a Party meeting. He still sounds surprised.", if: S => S.app?.did?.vote89 === "speak" },
          { who: "fuchs", t: "My firm wants a declaration from my old superior: ‘Junior officer, carried out instructions.’" },
          { who: "fuchs", t: "I need your signature, as my superior at the time. It reads well. It's perfectly clean." },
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
          { who: "fuchs", t: "You say nothing. You always were the cautious one. I'll put ‘no objection’ then.",
            nr9: { p: "fuchs", k: "sign92", t: "1992. You said nothing. Fuchs wrote ‘no objection’ under your name." } },
        ], end: "signed",
      },
      refuse: {
        lines: [ { who: "fuchs", t: "What a pity. I'd written it so nicely. In my experience, somebody always signs in the end." } ],
        end: "refused",
      },
      told: {
        lines: [
          { who: "fuchs", t: "The prosecutor, yes. He'll want to talk to you as well. I assumed you'd thought of that.", tone: "cut",
            nr9: { p: "fuchs", k: "told92", t: "1992. You reported him to the prosecutor. He had assumed you would." } },
        ], end: "told",
      },
      box: {
        lines: [ { who: "fuchs", t: "So it's a trade: your signature for what's in my safe. How very seventy-seven of you.",
          nr9: { p: "fuchs", k: "sign92", t: "1992. You signed his declaration, for the box. A trade." } } ],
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
      posted: { e: { c: 1 }, fx: S => { (S.tunnel ||= {}).own92r = "posted"; }, r: "You take the slip home unopened. At the kitchen table you read it, then fold it again as if somebody might check." },
      burned: { e: { c: -3 }, fx: S => { (S.tunnel ||= {}).own92r = "burned"; }, r: "The stove takes the copy in one breath. Somewhere there is another copy. There always is." },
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
          { who: "nar", t: "Kessler's own folder on you is missing. You fed it to the shredder yourself on 9 November 1989.", if: S => S.tunnel?.own92 !== "not" && (S.shredded || []).includes("own") },
          { who: "arch", t: "There's a lot of black in yours. You must have known a great many people.", if: S => S.tunnel?.own92 !== "not" },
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
          { who: "nar", t: "OPK „Assel“, page 88: ‘Confiscated a sewing machine. Exemplary.’ Someone has added in pencil: ‘Suspiciously?’", if: T("hoa", "taken") },
          { who: "nar", t: "OPK „Assel“, page 88: ‘Subject wears trousers of unlicensed manufacture.’", if: T("hoa", "customer") },
          { who: "nar", t: "OPK „Assel“, page 88: ‘Wrote “no findings” in a case with findings.’ Someone underlined it twice.", if: T("hoa", "closed") },
          { who: "nar", t: "Page 102 is your own travel report from 1987: ‘Twenty-two out, twenty-one back.’ Beside it somebody has written: ‘He can count. So why didn't he look?’", if: S => !!S.flags?.lindnerStayed },
          { who: "nar", t: "The jury minutes from 1986 are copied in: ‘exemplary vigilance’. They're filed under character, not under evidence.", if: T("house", "gold") },
          { who: "nar", t: "In the margin of those minutes there is a small, careful handwriting. It is Pohl's.", if: S => T("house", "gold")(S) && keep("pohl")(S) },
          { who: "arch", t: "There's also an envelope without a reference number, with doors and habits and times of day. Nobody had ordered any of it from you. We don't know where to file it.", if: S => Object.values(S.loose || {}).some(x => x.s >= 2) },
          { who: "arch", t: "Is that the volunteers' last report in your wallet, from the bench? May I copy it? We have nothing like it.", if: T("volLast", "kept") },
        ], go: "carbon",
      },
      carbon: {
        lines: [
          { who: "nar", t: "A typed carbon copy, dated 16 September 1962. You know this page. You saw it at Frau Liebig's." },
          { who: "nar", t: "It says: ‘23.20 the subject draws the curtain by hand. Photographs: to follow.’" },
          { who: "nar", t: "The photographs do follow, three pages on. They show you at the window, taken from the street.",
            if: S => ["archive"].includes(S.tunnel?.folder89) || !!S.tunnel?.box92 },
          { who: "nar", t: "Nothing follows. The box the photographs were in went through the shredder in November 1989.", if: T("folder89", "shred"), tone: "cut" },
          { who: "nar", t: "The photographs aren't here. {N} has them at home, still wrapped in brown paper.", if: T("folder89", "kid") },
          { who: "nar", t: "The photographs aren't here. They're behind the boiler in your own flat.", if: S => T("folder89", "home")(S) && !S.tunnel?.box92 },
          { who: "nar", t: "The photographs aren't here. Next to the reference someone wrote ‘Removed, 11.1989.’", if: S => T("folder89", "fuchs")(S) && !S.tunnel?.box92 },
          { who: "nar", t: "You promised Katrin you wouldn't read your file. You read it standing up.", if: S => F("promisedKatrin92")(S) && S.tunnel?.own92 !== "not" },
          { who: "arch", t: "We give out real names on request, but one at a time, please. We once had a man who wanted forty.", if: S => S.tunnel?.own92 !== "not" },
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
          { who: "nar", t: "„Fenster“: only a registration number from 1962, and no personal file. The handler is entered as Hauptmann Kessler.", if: keep("kessler") },
          { who: "arch", t: "There's nobody behind this one, only a handler. We see that now and then.", if: keep("kessler") },
          { who: "nar", t: "You already knew. You read the line twice anyway, in case it changed.", if: F("namedWriter89") },
          { who: "nar", t: "It is not the name you said on the landing in 1989. That person has read their file too, by now.", if: F("wrongWriter89") },
          { who: "nar", t: "You fold the slip again, carefully, along the same line.",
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
      forgave: { e: { c: 2, fam: -1 }, fx: E("kessler", "forgave"), bond: { kessler: 1 }, r: "Kessler sees you to the gate and cuts the rose for you, although you didn't want it. You carry it home on the S-Bahn." },
      not:     { e: { c: -1 }, fx: E("kessler", "not"), bond: { kessler: -1 }, r: "‘For you, not on you,’ Kessler says, and shuts the door. Not hard. Very precisely." },
      never:   { e: { c: -1 }, fx: E("kessler", "never"), r: "You and Kessler talk about pensions and roses for an hour. Neither of you mentions sixty-two. You are both good at that." },
    },
    start: "gate",
    nodes: {
      gate: {
        lines: [
          { who: "nar", t: "Spandau, a terraced street two streets from his sister's. In Kessler's front garden, one rose, cut back hard." },
          { who: "nar", t: "Gisela opens the door and serves Jacobs coffee in proper cups. Then she leaves you two alone, loudly.", if: nF("kesslerBetrayed88") },
          { who: "nar", t: "Kessler opens the door himself. The table has been laid for one, then quickly for two.", if: F("kesslerBetrayed88") },
          { who: "kessler", t: "You've had my hat down from the shelf. Keep the telegram. It was always yours. I only looked after it.", if: S => found("spandau92", "wardrobe")(S) && !!S.flags?.telegramKessler62 },
          { who: "kessler", t: "You've had my hat down from the shelf. You always put things back very well, and never quite perfectly.", if: S => found("spandau92", "wardrobe")(S) && !S.flags?.telegramKessler62 },
          { who: "kessler", t: "You've found the telephone directory. I never rang. I only wanted to know that I could.", if: S => found("spandau92", "books")(S) && !found("spandau92", "wardrobe")(S) },
          { who: "kessler", t: "They've capped my pension at seventy per cent of the average. I was the system here, locally." },
          { who: "kessler", t: "You've been to the reading room, I hear. Was it well lit? I always said we needed better lamps." },
          { who: "kessler", t: "You signed something in eighty-eight, two sentences about me. I've read them now. They were good sentences.", if: F("kesslerBetrayed88"), tone: "cut" },
          { who: "kessler", t: "Fuchs wanted two sentences about Gisela, and you didn't give them to him. She knows that.", if: F("kesslerShielded88") },
          { who: "kessler", t: "You rang her from a phone box, and Gisela stopped coming. Now she comes here every Sunday.", if: F("kesslerWarned88") },
          { who: "kessler", t: "Line seven, January eighty-eight. She's read it now, in my file. ‘Visitor had a cold.’ She laughed for the first time in this house.", if: F("gisCold88") },
          { who: "kessler", t: "In January eighty-eight there are six lines on your sheet. She asked me what the seventh one was. I told her that it was about a hat.", if: F("gisStruck88") },
          { who: "kessler", t: "Line seven is in my file, word for word. She has asked for a copy of it. It's in the kitchen drawer, with the recipes.", if: S => !!(S.flags?.gisKept88 || S.flags?.gisTold88) },
          { who: "kessler", t: "The report on her visit went into my stove. It isn't in my file. I looked.", if: F("debtPaid87") },
          { who: "kessler", t: "In my file there are four pages copied out by hand. Your hand. I'd know your sevens anywhere.", if: F("debtCopy87") },
          { who: "kessler", t: "On my slip it says ‘Consulted:’ and then your name. That was correct. I'd have done the same.", if: F("debtRefused87") },
          { who: "kessler", t: "I hear you told your brother that it all came from above. I was above. You might have rung me first.", if: S => !!S.flags?.orders92 },
          { who: "kessler", t: "Fuchs telephoned. He says that you've been to the public prosecutor. I told him that I would have checked your spelling for you.", if: S => !!S.flags?.fuchsReported92 },
          { who: "kessler", t: "There's something I'll tell only you, not here and not in front of Gisela. In December I'll come to you.", if: keep("kessler"), tone: "whisper" },
          { who: "kessler", t: "So. What did you tell them? Thomas, the child, your wife. I'd like the figures, please." },
        ],
        clock: 14, silent: "pension",
        opts: [
          { t: "Thank him.", say: "Thank you, Herr Major. For what you kept for me all those years.", go: "thanks" },
          { v: "nachfragen", t: "Ask him why.", say: "Why did you keep it? Tell me the real reason.", go: "why" },
          { t: "Give him the figures.", go: "figures" },
        ],
      },
      thanks: {
        lines: [
          { who: "kessler", t: "Don't thank me. I kept a great many things. Yours was only the heaviest.",
            nr9: { p: "kessler", k: "sp92", t: "1992. Spandau. You thanked him. ‘Yours was only the heaviest.’" } },
        ], end: "forgave",
      },
      why: {
        lines: [
          { who: "kessler", t: "For you, not on you. Now finish your coffee. It's Jacobs, because Gisela buys nothing else.", tone: "cut", if: nF("kesslerBetrayed88"),
            nr9: { p: "kessler", k: "sp92", t: "1992. Spandau. You asked why. ‘For you, not on you.’" } },
          { who: "kessler", t: "For you, not on you. Now finish your coffee. I make it myself these days.", tone: "cut", if: F("kesslerBetrayed88"),
            nr9: { p: "kessler", k: "sp92", t: "1992. Spandau. You asked why. ‘For you, not on you.’" } },
        ], end: "not",
      },
      figures: {
        lines: [
          { who: "nar", t: "You tell Kessler that you told Thomas yourself, on the steps outside the archive.", if: T2("thomas", "forgave") },
          { who: "nar", t: "You tell Kessler that Thomas read it in his own file, before you could say a word.", if: T2("thomas", "not") },
          { who: "nar", t: "You tell Kessler that Thomas found nothing about you in his file, so you told him nothing.", if: T2("thomas", "never") },
          { who: "nar", t: "You tell Kessler that you told the child yourself, on the bench at Kollwitzplatz.", if: T2("kid", "forgave") },
          { who: "nar", t: "You tell Kessler that the child has your report now, in a folder, and has read it.", if: T2("kid", "not") },
          { who: "nar", t: "You tell Kessler that the child is still waiting for an answer from you.", if: T2("kid", "never") },
          { who: "nar", t: "You tell Kessler that you told Katrin yourself, at the kitchen table.", if: T2("katrin", "forgave") },
          { who: "nar", t: "You tell Kessler that Katrin read it in her own file, in four afternoons.", if: T2("katrin", "not") },
          { who: "nar", t: "You tell Kessler that Katrin keeps her copies on top of the wardrobe.", if: T2("katrin", "never") },
          { who: "kessler", t: "Better than most, worse than some. About average, I'd say, for this street." },
        ], end: "never",
      },
      pension: {
        lines: [ { who: "kessler", t: "You say nothing. Good, I trained you for that. More coffee?" } ],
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
      all:   { e: { c: 6, fam: 3 }, fx: S => { E("writer", W(S))(S); (S.tunnel ||= {}).told92 = "all"; if (S.own?.keeper === "katrin") (S.bond ||= {}).katrin = (S.bond.katrin || 0) - 1; }, r: "You tell Jens everything, from the window to the box. It takes until the last tram. He doesn't write anything down." },
      yours: { e: { c: -4, fam: 1 }, fx: S => { E("writer", W(S))(S); (S.tunnel ||= {}).told92 = "yours"; }, r: "You tell Jens the version in the report. He listens politely. He has heard better ones at school." },
      read:  { e: { c: 2, fam: -1 }, fx: S => { E("writer", W(S))(S); (S.tunnel ||= {}).told92 = "read"; }, r: "You put the photocopies of your file on the table. ‘Read them first, then ask.’ Jens reads until two, and his light is still on at dawn." },
      later: { e: { fam: -2 }, fx: S => { E("writer", W(S))(S); (S.tunnel ||= {}).told92 = "later"; }, r: "‘Ask me again in four years,’ you say. Jens writes the date in the margin of the worksheet and underlines it." },
    },
    start: "fifth",
    nodes: {
      fifth: {
        lines: [
          // Pohl: de trap, de brief van de dienst
          { who: "nar", t: "On the landing stands Pohl, holding a letter from the authority. It has been opened many times.", if: keep("pohl") },
          { who: "pohl", t: "I applied as a former informer, and they sent me copies. Eight hundred pages, nearly all of them written by me.", if: keep("pohl") },
          { who: "pohl", t: "And nine pages about me, after seventy-six years. Even the Reichsbahn kept more on me than that.", if: keep("pohl"), tone: "cut" },
          { who: "pohl", t: "The tram was late that night. I typed ‘draws the curtain by hand.’ And you did draw it.", if: keep("pohl"),
            nr9: { p: "fifth", k: "v92", t: "Pohl, 1992: ‘Eight hundred pages by me. Nine about me.’" } },
          // Gerd: een ladder, Schönhauser Allee
          { who: "nar", t: "On Schönhauser Allee there's a new supermarket. Gerd is up a ladder in a West firm's overalls.", if: keep("gerd") },
          { who: "gerd", t: "Same cable as ever, only new owners. And still nobody ever checks the fuse.", if: keep("gerd") },
          { who: "gerd", t: "I read my file. They had me down as ‘reliable, limited’. That's fair enough, I'd say.", if: keep("gerd") },
          { who: "gerd", t: "In sixty-two I did the talking and a man did the typing. I never held a camera. I held the light.", if: keep("gerd"),
            nr9: { p: "fifth", k: "v92", t: "Gerd, 1992: ‘I never held a camera. I held the light.’" } },
          // Kessler: jouw overloop, de map „Sohn“
          { who: "nar", t: "December. Kessler stands on your landing, in a West coat that doesn't suit him.", if: keep("kessler") },
          { who: "kessler", t: "This is the file I kept on you, as thick as a hymn book. I called it ‘Sohn’ and never registered it.", if: keep("kessler") },
          { who: "kessler", t: "„Fenster“ was me. A number without a person. I stood in a doorway across the street with a camera.", if: keep("kessler"),
            nr9: { p: "fifth", k: "v92", t: "Kessler, 1992: ‘„Fenster“ was me. A number, no person.’" } },
          { who: "kessler", t: "The authority hasn't got this file. Nobody has it. Now you have it.", if: keep("kessler") },
          // Katrin: de Erika, kerstweek
          { who: "nar", t: "Christmas week. Katrin takes the cover off the Erika for the first time since 1989.", if: keep("katrin") },
          { who: "katrin", t: "Sit down. I'll type it once, properly, the way I should have done. With one carbon, for you.", if: keep("katrin") },
          { who: "nar", t: "She types for six minutes. Every ‘e’ sits a hair above the line.", if: keep("katrin") },
          { who: "katrin", t: "‘The subject draws the curtain by hand.’ You did. I was glad, because then I didn't have to look.", if: keep("katrin"),
            nr9: { p: "fifth", k: "v92", t: "Katrin, 1992: ‘You drew the curtain. I was glad. I didn't have to look.’" } },
          // reveal89
          { who: "nar", t: "In 1989 you never asked who took the photographs. Since then, nobody has asked you anything either.", if: T("reveal89", "quiet") },
        ],
        clock: 16, silent: "wquiet",
        opts: [
          { t: "Say goodnight.", say: "Goodnight, Herr Pohl. Sleep well.", if: keep("pohl"), flag: "writerKind92", go: "wkind" },
          { t: "Hold the ladder.", if: keep("gerd"), flag: "writerKind92", go: "wkind" },
          { t: "Take the folder.", if: keep("kessler"), flag: "writerKind92", go: "wkind" },
          { t: "Take the carbon.", if: keep("katrin"), flag: "writerKind92", go: "wkind" },
          { v: "nachfragen", t: "Ask about the photographs.", say: "The photographs. Who actually took them?", flag: "writerAsk92", go: "wask" },
          { v: "schweigen", t: "Say nothing.", go: "wquiet" },
        ],
      },
      wkind: {
        lines: [
          { who: "pohl", t: "Goodnight. You were the only one in this house who ever said that. I wrote that down too.", if: keep("pohl") },
          { who: "gerd", t: "Hold it right there. Don't let go until I say so.", if: keep("gerd") },
          { who: "nar", t: "He doesn't say so for a long time. You don't let go.", if: keep("gerd") },
          { who: "kessler", t: "Good. Don't read it all at once. I didn't write it all at once either.", if: keep("kessler") },
          { who: "nar", t: "The carbon is still warm from the roller. You fold it once and keep it.", if: keep("katrin") },
        ], go: "jens",
      },
      wask: {
        lines: [
          { who: "pohl", t: "I did. Wolfen film, nine by thirteen. I kept the negatives in the bread bin.", if: keep("pohl") },
          { who: "gerd", t: "My handler kept a camera in his car. Ask him. He's in an old people's home in Pankow now.", if: keep("gerd") },
          { who: "kessler", t: "I did, from a doorway across the street. Then I posted the prints to myself, by registered post.", if: keep("kessler") },
          { who: "katrin", t: "In September sixty-two a man gave me a camera. I gave it back to him with one film in it.", if: keep("katrin") },
          { who: "katrin", t: "I never asked what was on that film. Now I know. It was you, at the window.", if: keep("katrin") },
        ], go: "jens",
      },
      wquiet: {
        lines: [ { who: "nar", t: "You say nothing. Somewhere in the house a tap runs for a long time." } ],
        go: "jens",
      },
      jens: {
        lines: [
          { who: "nar", t: "Later. Jens sits at the kitchen table with a worksheet from school: ‘The GDR: a dictatorship?’" },
          { who: "jens", t: "You stood next to me at the church on the seventh. That's the one thing I'm sure of.", if: T("jens89", "stood") },
          { who: "jens", t: "You've filled in the line about your job. You pressed so hard that it came through on the other side.", if: filled("sheet92", "Occupation of a parent before 1990") },
          { who: "jens", t: "You left the line about your job empty, or you wrote something that isn't true. I'd put it in pencil brackets, so that you'd see it.", if: botched("sheet92", "Occupation of a parent before 1990") },
          { who: "jens", t: "Herr Brandes says we should ask at home. The worksheet is due on Friday." },
          { who: "jens", t: "In November eighty-nine you let me sit in the hall and listen. I didn't understand half of it. I'd like to now.", if: F("jensStayed89") },
          { who: "jens", t: "In November eighty-nine you sent me to bed. I listened at the door anyway. I always did.", if: F("jensBed89") },
          { who: "jens", t: "In January you told me it was only paperwork. It's quite a lot of paperwork, isn't it.", if: F("liedJens92") },
          { who: "jens", t: "Mutti says you didn't ask anybody anything, the whole autumn. Is that true?", if: S => W(S) === "quiet" },
          { who: "jens", t: "You asked who took the photos. Did you ever ask who was in them?", if: S => W(S) === "ask" },
          { who: "jens", t: "Before I was born, you sat at a window all night. Mutti says I should ask you. So I'm asking." },
          { who: "jens", t: "What did you actually do, back then?", tone: "cut" },
        ],
        clock: 18, silent: "later",
        opts: [
          { t: "Tell him all of it.", say: "Sit down, Jens. It starts in a cellar.", go: "all" },
          { v: "luegen", t: "Tell him your version.", say: "There was an incident at the border. I wrote the report.", go: "yours" },
          { t: "Give him the photocopies.", if: S => S.tunnel?.own92 !== "not" || !!S.tunnel?.box92, go: "read" },
          { v: "schweigen", t: "Ask me in four years.", go: "later" },
        ],
      },
      all: {
        lines: [
          { who: "nar", t: "You start with the cellar at number nine. Jens puts his pen down at the very first number.",
            nr9: { p: "you", k: "told92", t: "1992. You told Jens all of it, from the cellar to the box." } },
          { who: "jens", t: "Mutti knew about this? Then I'll ask her too. Tonight.", if: keep("katrin") },
          { who: "nar", t: "You also give him an old photograph that was never in any file. It is from 13 August 1961. You kept it back at the time, and you still can't say why.", if: S => !!S.flags?.pic61kept },
          { who: "jens", t: "Who got the third carbon? There's always a third, isn't there." },
          { who: "nar", t: "You slide the photocopies across the oilcloth. For once the third copy ends up in the right hands." },
        ],
        end: "all",
      },
      yours: {
        lines: [ { who: "jens", t: "Right. I suppose that's exactly what it says in the report.",
          nr9: { p: "you", k: "told92", t: "1992. You told Jens the version in the report." } } ],
        end: "yours",
      },
      read: {
        lines: [ { who: "jens", t: "All of it? Is there a part I shouldn't read?",
          nr9: { p: "you", k: "told92", t: "1992. You gave Jens the folders. ‘Read it. Then ask.’" } } ],
        end: "read",
      },
      later: {
        lines: [ { who: "jens", t: "Four years, then. Fine. I'll write the date down.",
          nr9: { p: "you", k: "told92", t: "1992. ‘Ask me in four years.’ Jens wrote the date down." } } ],
        end: "later",
      },
    },
  },
};

// helper voor kessler92 (figures): e92-waarde
function T2(who, v) { return S => S.tunnel?.e92?.[who] === v; }
