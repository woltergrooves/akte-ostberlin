// ===================== Hoofdlijn 2.0 · Epiloog 1992 · scripts writers' room (zie EPILOOG-WR.md) =====================
// B4: geïmporteerd in rules.js. Formaat als talks1/2/3.js (`ends`, `nr9`).
// ctx levert {N} (voornaam kind), {D} (de dode), {R} (rang speler).
// Eindes per figuur in S.tunnel.e92 = { thomas, kid, katrin, kessler, writer }: forgave / not / never (writer: kind / ask / quiet).
import { kidOf } from "./quest.js";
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
      applied: { e: { c: 2 }, fx: S => { (S.tunnel ||= {}).own92 = "applied"; }, r: "Under ‘Remarks’ you write out the Ministry's name in full. It doesn't fit. You use the margin." },
      not:     { e: { c: -1 }, fx: S => { (S.tunnel ||= {}).own92 = "not"; }, r: "The form goes in the drawer with the warranty for the fridge. Katrin posts hers on the way to work." },
      katrin:  { e: { fam: 1 }, fx: S => { (S.tunnel ||= {}).own92 = "katrin"; }, r: "You sign where her pencil cross is. She posts it on her way to work. You never see what she wrote under ‘Reason’." },
    },
    start: "radio",
    nodes: {
      radio: {
        lines: [
          { who: "nar", t: "Thursday, 2 January. The radio: from today, anyone in the files may read them." },
          { who: "nar", t: "On the oilcloth, two application forms. Katrin's is filled in, in capitals.", if: nkeep("katrin") },
          { who: "nar", t: "Field nine: ‘Former employer’. Field ten: ‘Reason for application’. Four lines.", if: nkeep("katrin") },
          { who: "nar", t: "On the oilcloth, two application forms. Both blank.", if: keep("katrin") },
          { who: "katrin", t: "I'm not applying. I know what's in mine. I chose the words.", if: keep("katrin"), tone: "whisper" },
          { who: "nar", t: "Through the wall, Pohl's radio. The same news again, a little louder.", if: keep("pohl") },
          { who: "jens", t: "You showed them your card on the seventh of October. Will they black that out?", if: T("jens89", "found") },
          { who: "jens", t: "You stood next to me on the seventh of October. Is that in there?", if: T("jens89", "stood") },
          { who: "jens", t: "Somebody rang for me at seven that morning. Will his name be in there?", if: T("jens89", "taken") },
          { who: "jens", t: "Are you in them, or do you only do the writing?", if: S => !S.tunnel?.jens89 },
        ],
        clock: 14, silent: "pencil",
        opts: [
          { t: "Fill it in.", say: "Pass me the pen.", end: "applied" },
          { v: "schweigen", t: "Put it in a drawer.", end: "not" },
          { v: "luegen", t: "Tell Jens it's paperwork.", say: "It's paperwork, Jens. Eat your breakfast.", flag: "liedJens92", go: "pencil" },
        ],
      },
      pencil: {
        lines: [
          { who: "nar", t: "Katrin turns your form round, fills in the address, and makes a cross in pencil." },
          { who: "katrin", t: "Sign or don't. I'm posting mine at eight.", if: nkeep("katrin") },
          { who: "katrin", t: "You should read yours. One of us should know what's in a file.", if: keep("katrin") },
        ],
        clock: 10, silent: "drawer",
        opts: [
          { t: "Sign at the cross.", end: "katrin" },
          { v: "schweigen", t: "Leave it unsigned.", go: "drawer" },
        ],
      },
      drawer: {
        lines: [ { who: "nar", t: "She folds your form in three and puts it behind the bread bin. Not in the bin." } ],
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
      forgave: { e: { c: 6, fam: 2 }, fx: S => { E("thomas", "forgave")(S); if (S.flags?.gerdGI) (S.bond ||= {}).gerd = (S.bond.gerd || 0) - 1; }, bond: { thomas: 2 }, r: "He squares the copies before he puts them back in the bag. ‘Next time,’ he says, ‘you buy the beer. West beer.’" },
      orders:  { e: { c: -6 }, flag: "orders92", fx: E("thomas", "not"), bond: { thomas: -3 }, r: "He takes the S-Bahn without you. ‘From above,’ he says at the barrier, to nobody, and laughs once." },
      not:     { e: { c: -4 }, fx: E("thomas", "not"), bond: { thomas: -2 }, r: "He takes the S-Bahn without you. The carrier bag says Kaiser's. He holds it like evidence, which it is." },
      never:   { e: { c: -2 }, fx: E("thomas", "never"), r: "‘Nothing about you,’ he says at the S-Bahn, almost disappointed. ‘You must have been very good, or very bad.’" },
    },
    start: "queue",
    nodes: {
      queue: {
        lines: [
          { who: "nar", t: "May. A queue on the pavement outside the Records Authority, in good coats." },
          { who: "nar", t: "Third in line: Frau Grabowski and Herr Mundt, a flask and a folding stool.", if: S => !!S.tunnel?.volLast },
          { who: "grabowski", t: "Twenty-seven years we watched this street. They've nothing on us. Not one page.", if: S => !!S.tunnel?.volLast },
          { who: "grabowski", t: "We're filing a complaint. In triplicate. We know how.", if: S => !!S.tunnel?.volLast },
          { who: "nar", t: "Across the road, a van: ‘Mahlow, Elektro’. A ladder on the roof.", if: keep("gerd") },
          { who: "nar", t: "At half past eleven Thomas comes out with a carrier bag of photocopies." },
        ], go: "steps",
      },
      steps: {
        lines: [
          { who: "thomas", t: "Kreuzberg to here, forty minutes. Eight years, one postcard. Hello.", if: F("thomasGone84") },
          { who: "thomas", t: "They refused me in eighty-four. ‘Bearer of state secrets.’ Very well argued.", if: F("thomasKept84") },
          { who: "thomas", t: "Five years for one form, then two hours for this one. Progress has a slope.", if: F("thomasWait84") },
          { who: "thomas", t: "Three hundred and twelve pages. I'm told that's average for an engineer.",
            if: S => !(S.flags?.thomasGone84 || S.flags?.thomasKept84 || S.flags?.thomasWait84) },
          { who: "thomas", t: "Priority, they said. ‘Persecuted.’ Five months, not five years." },
          { who: "thomas", t: "Every name is blacked out. Neighbours, colleagues, Gerd. Black, black, black." },
          { who: "thomas", t: "Not the officers, though. Officers they leave as found.", tone: "cut", if: hasPage },
          // de bladzijde
          { who: "nar", t: "A measures plan, December 1976. Test bay instead of drawing office. Your signature.", if: TP("plan"),
            nr9: { p: "thomas", k: "read92", t: "1992. Read your plan of 1976 in the reading room. Your name, not blacked out." } },
          { who: "thomas", t: "Test bay. Seven years. I thought it was my temper.", if: TP("plan") },
          { who: "nar", t: "His application, 1984. In the margin: ‘Not recommended.’ Your initials.", if: TP("kept"),
            nr9: { p: "thomas", k: "read92", t: "1992. Found ‘Not recommended’ on his application of 1984. Your initials." } },
          { who: "thomas", t: "Two words, both initialled. You never wasted a signature.", if: TP("kept") },
          { who: "nar", t: "The list from the turbine works, November 1976. Under it, typed, your name.", if: TP("list"),
            nr9: { p: "thomas", k: "read92", t: "1992. Found the list of 1976 in his file. Your name under it." } },
          { who: "thomas", t: "Fourth from the bottom. You could at least have done it alphabetically.", if: TP("list") },
          { who: "nar", t: "A mood report, August 1961. ‘Student T., sympathetic to provocateurs.’ Yours.", if: TP("named"),
            nr9: { p: "thomas", k: "read92", t: "1992. Found ‘Student T.’ in a report of 1961. Your name at the bottom." } },
          { who: "thomas", t: "Student T. I was twenty-four. You made me sound younger.", if: TP("named") },
          { who: "nar", t: "A plan, 1976: three informers around him. The archivist found no files for any.", if: TP("soft"),
            nr9: { p: "thomas", k: "read92", t: "1992. Found your plan of 1976, and three informers who never existed." } },
          { who: "thomas", t: "Three informers, none of them real. Who's „Drechsler“? I'd like to meet him.", if: TP("soft") },
          { who: "nar", t: "August 1961, a mood report from Kollwitzstraße. Two pages. Not one name in it.", if: S => noPage(S) && F("cutNames61")(S) },
          { who: "thomas", t: "The archivist said this one had nothing to black out. She seemed grateful.", if: S => noPage(S) && F("cutNames61")(S) },
          // de vraag
          { who: "thomas", t: "Before I read on: how many of these did you mean? Round to the nearest ten.", if: hasPage },
          { who: "thomas", t: "There's nothing from you in here. Not a line. Should I be insulted?", if: noPage },
        ],
        clock: 14, silent: "wait",
        opts: [
          { t: "Tell him all of it.", say: "Before you read on. Let me tell you.", go: "tell" },
          { v: "luegen", t: "Say you had orders.", say: "It came from above. I typed it.", if: hasPage, go: "orders" },
          { t: "Let him read on.", if: hasPage, go: "read" },
          { v: "schweigen", t: "Say nothing.", if: noPage, go: "nothing" },
        ],
      },
      wait: {
        lines: [ { who: "nar", t: "He waits. You wait. A pigeon walks the whole length of the step.", if: hasPage } ],
        opts: [
          { t: "Let him read on.", if: hasPage, go: "read" },
          { v: "schweigen", t: "Let it go.", if: noPage, go: "nothing" },
        ],
      },
      tell: {
        lines: [
          { who: "thomas", t: "Go on. Slowly. I'm an engineer, I need the units." },
          { who: "nar", t: "You tell him about the cellar at number nine, the night, and what you wrote." },
          { who: "nar", t: "You give him Gerd's name as well. Keeping it back would be a lie.", if: F("gerdGI") },
          { who: "thomas", t: "Sixty-two. I knew most of it. I knew it in the wrong order.",
            nr9: { p: "thomas", k: "told92", t: "1992. You told him yourself, on the steps, before he read on." } },
        ], end: "forgave",
      },
      orders: {
        lines: [
          { who: "thomas", t: "From above. Yes. Everything came from above, in this country. Even the rain." },
          { who: "thomas", t: "I'll read the rest on the train. Don't come." },
        ], end: "orders",
      },
      read: {
        lines: [
          { who: "nar", t: "He sits on the bottom step and reads on. You stand. Page by page." },
          { who: "thomas", t: "Page two hundred and four, Herr Leutnant. Number nine. Your report.", tone: "cut" },
          { who: "thomas", t: "You were there. All night. You never said." },
        ],
        clock: 10, silent: "readon",
        opts: [
          { t: "Stop him. Tell it.", say: "Put it down. I'll tell you the rest myself.", go: "tell" },
          { v: "schweigen", t: "Let him read.", go: "readon" },
        ],
      },
      readon: {
        lines: [ { who: "nar", t: "He reads to the end of the folder. Then he puts the lid back on his pen." } ],
        end: "not",
      },
      nothing: {
        lines: [
          { who: "nar", t: "You say nothing. He folds the carrier bag shut." },
          { who: "thomas", t: "Funny. I always thought you'd be in it. I'd prepared a speech." },
        ], end: "never",
      },
    },
  },

  // ── 3 · mei 1992 · het bankje bij de zandbak, Kollwitzplatz · het kind ──
  // Het kind las als naaste verwant (de dode). Wat er is, hangt af van folder89; handeling: de doos halen (alleen folder89 = home).
  kid92: {
    cast: { kid: { n: "{N}", fig: S => ["monika", "sabine"].includes(kidOf(S)) ? "fig_burgeres" : "fig_burger", key: 0xe8e0d0 } },
    ends: {
      forgave: { e: { c: 8 }, fx: E("kid", "forgave"), r: "{N} writes until the page is full, then turns it over. ‘I'll send you a copy,’ {N} says. ‘You know about copies.’" },
      not:     { e: { c: -4 }, fx: E("kid", "not"), r: "{N} puts your report back in the folder, behind the post-mortem, and closes it with both hands." },
      never:   { e: { c: -2 }, fx: E("kid", "never"), r: "The bench is empty by the time you look up. Somebody's child is filling a bucket with sand." },
      box:     { e: { c: 4 }, fx: S => { E("kid", S.flags?.rep62f ? "not" : "forgave")(S); (S.tunnel ||= {}).box92 = "kid"; }, r: "{N} carries it away like a cake, level, both arms. At the corner {N} turns round once." },
    },
    start: "bench",
    nodes: {
      bench: {
        lines: [
          { who: "nar", t: "The bench by the sandpit. Monika Wendt, thirty-eight, a folder held shut on her knee.", if: K("monika") },
          { who: "nar", t: "The bench by the sandpit. Peter Brenner, thirty-one, a folder under his arm.", if: K("peterE", "peterW") },
          { who: "nar", t: "The bench by the sandpit. Sabine Lenz, twenty-nine, a folder and a flask.", if: K("sabine") },
          { who: "kid", t: "I applied as next of kin, for the dead. I had to give a reason, and pay." },
          // de doos
          { who: "kid", t: "Box 1977/0412 was in it. Your report. The post-mortem. Photographs of a window.", if: T("folder89", "archive") },
          { who: "kid", t: "They found it under a desk in 1990. Somebody had squared it to the wall.", if: T("folder89", "archive") },
          { who: "kid", t: "I've had it since November eighty-nine. Brown paper. ‘Printed matter.’", if: T("folder89", "kid") },
          { who: "kid", t: "I've read it eleven times. I brought it so you'd know which pages.", if: T("folder89", "kid") },
          { who: "kid", t: "The index lists a box: 1977/0412. The box isn't there. Nobody knows where.", if: T("folder89", "home") },
          { who: "kid", t: "The index lists a box: 1977/0412. ‘Destroyed, 11.1989.’", if: T("folder89", "shred") },
          { who: "kid", t: "The index lists a box: 1977/0412. ‘Removed, 11.1989. Signed for: illegible.’", if: T("folder89", "fuchs") },
          { who: "kid", t: "One carbon survived, in somebody else's file. ‘Photographs: to follow.’ They didn't.",
            if: S => !boxRead(S), tone: "cut" },
          // het rapport
          { who: "kid", t: "Your report says ‘present from 22.40’. The only page that says anybody was.", if: S => boxRead(S) && F("rep62t")(S) },
          { who: "kid", t: "Your report says ‘agents of the West’. {D} was not an agent of anything.", if: S => boxRead(S) && F("rep62f")(S), tone: "cut" },
          { who: "kid", t: "Your report says ‘persons unknown’. I'd have preferred a wrong name to none.",
            if: S => boxRead(S) && !S.flags?.rep62t && !S.flags?.rep62f },
          // 1976, 1983
          { who: "kid", t: "You told me, in seventy-six. It matches. I checked every minute.", if: F("childTruth") },
          { who: "kid", t: "In seventy-seven you sent me to Kessler. I've written to Spandau. He doesn't answer.", if: F("childBlame") },
          { who: "kid", t: "You never answered me. Now I have it in writing, and still no answer.", if: F("childSilent") },
          { who: "kid", t: "You gave me Fuchs's name in eighty-three. I found him. He sells insurance now.", if: T("kid3", "told") },
          { who: "kid", t: "I wanted one page. How {D} died. Who was there. The rest I don't care about." },
          { who: "kid", t: "Who was at the window. No page says.", tone: "whisper" },
        ],
        clock: 16, silent: "gone",
        opts: [
          { t: "Tell {N} what you saw.", say: "I was at the window, from 22.40. I'll tell you.", go: "tell" },
          { t: "Fetch the box.", say: "Wait here. Half an hour.", if: T("folder89", "home"), go: "box" },
          { v: "luegen", t: "Say it's all there.", say: "It's all in the report. I've nothing to add.", go: "lie" },
          { v: "schweigen", t: "Say nothing.", go: "gone" },
        ],
      },
      tell: {
        lines: [
          { who: "nar", t: "You tell {N} the minutes. 22.40. The flask. The light. The shots. The curtain." },
          { who: "kid", t: "And ‘agents of the West’? That was you. Say that too.", if: F("rep62f"), tone: "cut" },
          { who: "kid", t: "That's not on any page." },
          { who: "kid", t: "Now it is. I'm writing it down. With a carbon, for once.",
            nr9: { p: "child", k: "told92", t: "1992. You told {N} what you saw from the window. {N} wrote it down." } },
        ], end: "forgave",
      },
      box: {
        lines: [
          { who: "nar", t: "Behind the boiler, three winters of coal dust. You carry it down to the bench." },
          { who: "kid", t: "You kept it. All this time, behind a boiler." },
          { who: "kid", t: "Then you knew what you'd written. Every winter.", if: F("rep62f"), tone: "cut" },
          { who: "kid", t: "And the page about the window was in it. All this time.", if: nF("rep62f"),
            nr9: { p: "child", k: "box92", t: "1992. You fetched box 1977/0412 from behind the boiler and gave it to {N}." } },
        ], end: "box",
      },
      lie: {
        lines: [
          { who: "kid", t: "Then the report is your version. I'll keep it with the others.",
            nr9: { p: "child", k: "lie92", t: "1992. ‘It's all in the report.’ {N} files your version with the others." } },
        ], end: "not",
      },
      gone: {
        lines: [
          { who: "nar", t: "{N} waits the length of a tram, then stands and takes the folder." },
          { who: "kid", t: "I'll read it again. Maybe the page changes." },
        ], end: "never",
      },
    },
  },

  // ── 4 · augustus 1992 · de keuken · Katrin ──
  // Niet-keeper: zij las tweehonderd pagina's keuken (OPK „Assel“). Keeper Katrin: ze vroeg niets aan.
  katrin92: {
    cast: { katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff } },
    ends: {
      forgave: { e: { c: 4, fam: 3 }, fx: E("katrin", "forgave"), bond: { katrin: 1 }, r: "She unties Jens's shoelace from the copies and puts it back in his shoe. That is all. It is quite a lot." },
      not:     { e: { fam: -4 }, fx: E("katrin", "not"), bond: { katrin: -2 }, r: "Katrin takes the copies to the bedroom. In September she sleeps at her sister's in Leipzig, ‘for a while’." },
      never:   { e: { fam: 1, c: -2 }, fx: E("katrin", "never"), r: "The copies go on top of the wardrobe, where the typewriter case used to stand. Nobody takes them down." },
    },
    start: "table",
    nodes: {
      table: {
        lines: [
          // niet-keeper
          { who: "nar", t: "August. Katrin at the kitchen table, copies tied with one of Jens's shoelaces.", if: nkeep("katrin") },
          { who: "katrin", t: "Eight months in the queue. They said I was lucky.", if: nkeep("katrin") },
          { who: "katrin", t: "Two hundred and eleven pages. Our kitchen. I read it in four afternoons.", if: nkeep("katrin") },
          { who: "katrin", t: "January eighty-eight to October eighty-nine. Every Sunday. The weather too.", if: nkeep("katrin") },
          { who: "katrin", t: "Page forty-one. You found the bug in the socket.", if: nkeep("katrin") },
          { who: "katrin", t: "You said ‘a routine test’. They typed that too. With a question mark.", if: S => nkeep("katrin")(S) && F("saidRoutine88")(S) },
          { who: "katrin", t: "You said ‘theirs’. One word. They underlined it.", if: S => nkeep("katrin")(S) && F("saidTheirs88")(S) },
          { who: "katrin", t: "My letter to Frau Ziesche is in it. Somebody at the school made a copy.", if: F("essayKatrin") },
          { who: "katrin", t: "What I want to know isn't in any of it. When did you know?", if: nkeep("katrin"), tone: "cut" },
          // keeper
          { who: "nar", t: "August. Katrin's form is still behind the bread bin, unsigned.", if: keep("katrin") },
          { who: "katrin", t: "Still unsigned. Still behind the bread bin. Don't look at it.", if: keep("katrin") },
          { who: "katrin", t: "When you read yours, don't tell me which pages. I'll know by your face.", if: keep("katrin") },
        ],
        clock: 14, silent: "quiet",
        opts: [
          { t: "Tell her when.", say: "Eighty-seven. Fuchs was in my chair. I knew then.", if: nkeep("katrin"), go: "when" },
          { v: "luegen", t: "Say you didn't know.", say: "I didn't know. Not until page forty-one.", if: nkeep("katrin"), go: "lie" },
          { t: "Say you know.", say: "I know, Katrin. I've known since November.", if: keep("katrin"), go: "know" },
          { t: "Promise not to read it.", say: "I won't read it. Then neither of us knows.", if: keep("katrin"), flag: "promisedKatrin92", go: "promise" },
        ],
      },
      when: {
        lines: [
          { who: "katrin", t: "Eighty-seven. And you let us talk about the weather for two years." },
          { who: "katrin", t: "Well. It was very good weather, some of it." },
        ], end: "forgave",
      },
      lie: {
        lines: [
          { who: "katrin", t: "Page forty-one is a Sunday. Page twelve is a Wednesday, in eighty-eight." },
          { who: "katrin", t: "On page twelve you turn the radio up. You never turned the radio up.", tone: "cut" },
        ], end: "not",
      },
      know: {
        lines: [
          { who: "katrin", t: "Since November. Three years, and you're still eating my soup." },
          { who: "katrin", t: "I'll take that as an answer. Chew quietly." },
        ], end: "forgave",
      },
      promise: {
        lines: [ { who: "katrin", t: "Then neither of us knows. We're good at that. We've had practice." } ],
        end: "never",
      },
      quiet: {
        lines: [
          { who: "nar", t: "She waits. Then she puts the tea towel back over the pile.", if: nkeep("katrin") },
          { who: "nar", t: "She waits. Then she puts the tea towel back over the form.", if: keep("katrin") },
        ], end: "never",
      },
    },
  },

  // ── 5 · augustus 1992 · een café in Schöneberg · Fuchs (beveiligingsadviseur) ──
  // Hij wil een verklaring. Bij folder89 = fuchs ligt de doos in de kluis van de verzekeraar.
  fuchs92: {
    cast: { fuchs: { n: "Fuchs", fig: "fig_burger", key: 0xf4f4f0 } },
    ends: {
      signed:  { e: { c: -6 }, fx: S => { (S.tunnel ||= {}).fuchs92 = "signed"; }, r: "He blots your signature with a paper napkin, which he then also keeps." },
      refused: { e: { c: 3 }, fx: S => { (S.tunnel ||= {}).fuchs92 = "refused"; }, r: "He pays for both coffees. On the receipt, in pencil, he writes the date and your name." },
      told:    { e: { c: 5 }, flag: "fuchsReported92", fx: S => { (S.tunnel ||= {}).fuchs92 = "told"; }, r: "In October a letter from the authority asks you to come in, as a witness. Fuchs, you hear, has already been in. Twice." },
      box:     { e: { c: -3 }, fx: S => { const t = (S.tunnel ||= {}); t.fuchs92 = "box"; t.box92 = "you"; }, r: "You sign. A week later the box is on your mat, in a carrier bag from a West department store. Nothing missing. He counted for you." },
    },
    start: "cafe",
    nodes: {
      cafe: {
        lines: [
          { who: "nar", t: "Schöneberg. A café with a view of a car park. Fuchs pays in D-Mark without looking." },
          { who: "nar", t: "A card on the table: ‘R. Fuchs. Risk assessment.’ An insurer you've seen on buses." },
          { who: "fuchs", t: "We assess people. Who's reliable, who drinks, who has a brother. I had training." },
          { who: "fuchs", t: "{N} rang my office twice. Persistent. I wonder who gave them my name.", if: T("kid3", "told") },
          { who: "fuchs", t: "You never signed for my thesis. I've forgiven you. I keep a list of what I forgive.", if: T("v2", "refused") },
          { who: "fuchs", t: "I saw you with a candle on the seventh. I never told anyone. That has a value now.", if: F("stood89") },
          { who: "fuchs", t: "I know what you kept on me in eighty-eight. I kept a copy of the copy.", if: F("fuchsDirt") },
          { who: "fuchs", t: "Your box is in our safe, by the way. 1977/0412. Fireproof. I could bring it.", if: T("folder89", "fuchs") },
          { who: "fuchs", t: "The firm wants a superior's declaration. ‘Junior officer, carried out instructions.’" },
          { who: "fuchs", t: "Your signature, as my superior. It reads well. It's clean." },
        ],
        clock: 14, silent: "assume",
        opts: [
          { t: "Sign it.", end: "signed" },
          { t: "Refuse.", say: "No.", go: "refuse" },
          { v: "melden", t: "Tell the authority.", say: "I'll tell the authority where you work.", go: "told" },
          { t: "Ask for the box.", say: "Bring the box. Then I'll sign.", if: T("folder89", "fuchs"), go: "box" },
        ],
      },
      assume: {
        lines: [
          { who: "fuchs", t: "Silence. You always were the cautious one. I'll put ‘no objection’.",
            nr9: { p: "fuchs", k: "sign92", t: "1992. You said nothing. Fuchs wrote ‘no objection’ under your name." } },
        ], end: "signed",
      },
      refuse: {
        lines: [ { who: "fuchs", t: "Pity. I'd written it so nicely. In my experience somebody always signs." } ],
        end: "refused",
      },
      told: {
        lines: [
          { who: "fuchs", t: "The authority. Yes. They'll want to see you too. I'd assumed you'd thought of that.", tone: "cut",
            nr9: { p: "fuchs", k: "told92", t: "1992. You reported him to the authority. He had assumed you would." } },
        ], end: "told",
      },
      box: {
        lines: [ { who: "fuchs", t: "A trade. Your signature, my carrier bag. How very seventy-seven of you.",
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
      read:   { e: { c: 2 }, fx: S => { (S.tunnel ||= {}).own92r = "read"; }, r: "You hand the folders back in the order you got them. The archivist checks. You were always tidy." },
      folded: { e: { c: 0 }, fx: S => { (S.tunnel ||= {}).own92r = "folded"; }, r: "The slip stays in your inside pocket, folded once. Some days you can feel it." },
      posted: { e: { c: 1 }, fx: S => { (S.tunnel ||= {}).own92r = "posted"; }, r: "You read it at the kitchen table. Then you put it in the envelope again, as if somebody might check." },
      burned: { e: { c: -3 }, fx: S => { (S.tunnel ||= {}).own92r = "burned"; }, r: "The stove takes it in one breath. Somewhere there is another copy. There always is." },
    },
    start: "open",
    nodes: {
      open: {
        lines: [
          // aangevraagd
          { who: "nar", t: "November. Eleven months in the queue; the letter calls that quick. The reading room.", if: S => S.tunnel?.own92 !== "not" },
          { who: "nar", t: "Long tables, green lamps, a clock three minutes slow.", if: S => S.tunnel?.own92 !== "not" },
          { who: "nar", t: "Your file: four folders, buff covers. One says „Assel“. One says nothing at all.", if: S => S.tunnel?.own92 !== "not" },
          { who: "arch", t: "Your own name we leave in. You were staff. Everyone else I've done with a pen.", if: S => S.tunnel?.own92 !== "not" },
          { who: "nar", t: "Kessler's folder on you is not among them. You fed it to the machine yourself, 9 November. These were never kept in your office.", if: S => S.tunnel?.own92 !== "not" && (S.shredded || []).includes("own") },
          { who: "arch", t: "There's a lot of black in yours. You knew a lot of people.", if: S => S.tunnel?.own92 !== "not" },
          // niet aangevraagd
          { who: "nar", t: "November. A brown envelope on the mat. No sender, no letter. One photocopy.", if: T("own92", "not") },
          { who: "nar", t: "Somebody else's file, somebody else's black bars. Your name, not blacked out.", if: T("own92", "not") },
        ],
        opts: [
          { t: "Open folder one.", if: S => S.tunnel?.own92 !== "not", go: "assel" },
          { t: "Read the copy.", if: T("own92", "not"), go: "carbon" },
          { t: "Burn it.", if: T("own92", "not"), end: "burned" },
        ],
      },
      assel: {
        lines: [
          { who: "nar", t: "OPK „Assel“, p. 88: ‘Confiscated a sewing machine. Exemplary.’ In pencil: ‘Suspiciously?’", if: T("hoa", "taken") },
          { who: "nar", t: "OPK „Assel“, page 88: ‘Subject wears trousers of unlicensed manufacture.’", if: T("hoa", "customer") },
          { who: "nar", t: "OPK „Assel“, page 88: ‘Wrote “no findings” in a case with findings.’ Underlined twice.", if: T("hoa", "closed") },
          { who: "nar", t: "Jury minutes, 1986, copied in: ‘exemplary vigilance’. Under character, not evidence.", if: T("house", "gold") },
          { who: "nar", t: "In the margin of the minutes, a small, careful hand. Pohl's.", if: S => T("house", "gold")(S) && keep("pohl")(S) },
          { who: "arch", t: "Is that a report in your wallet? The volunteers'? May I copy it? We've nothing like it.", if: T("volLast", "kept") },
        ], go: "carbon",
      },
      carbon: {
        lines: [
          { who: "nar", t: "A carbon, typed, 16 September 1962. You know it. You saw it at Liebig's." },
          { who: "nar", t: "‘23.20 the subject draws the curtain by hand. Photographs: to follow.’" },
          { who: "nar", t: "The photographs follow, three pages on. You, at the window, from the street.",
            if: S => ["archive"].includes(S.tunnel?.folder89) || !!S.tunnel?.box92 },
          { who: "nar", t: "Nothing follows. The box they were in went to strips in November 1989.", if: T("folder89", "shred"), tone: "cut" },
          { who: "nar", t: "The photographs aren't here. {N} has them, in brown paper.", if: T("folder89", "kid") },
          { who: "nar", t: "The photographs aren't here. They're behind your boiler.", if: S => T("folder89", "home")(S) && !S.tunnel?.box92 },
          { who: "nar", t: "The photographs aren't here. ‘Removed, 11.1989.’", if: S => T("folder89", "fuchs")(S) && !S.tunnel?.box92 },
          { who: "nar", t: "You promised Katrin you wouldn't read it. You read it standing up.", if: S => F("promisedKatrin92")(S) && S.tunnel?.own92 !== "not" },
          { who: "arch", t: "Real names on request. One at a time, please. We had a man who wanted forty.", if: S => S.tunnel?.own92 !== "not" },
          { who: "arch", t: "You asked for one real name: „Fenster“. It came back this morning.", if: S => S.tunnel?.own92 !== "not" },
          { who: "nar", t: "She slides a slip across the table, folded once.", if: S => S.tunnel?.own92 !== "not" },
        ],
        opts: [
          { t: "Open the slip.", if: S => S.tunnel?.own92 !== "not", go: "slip" },
          { v: "schweigen", t: "Leave it folded.", if: S => S.tunnel?.own92 !== "not", end: "folded" },
          { t: "Put it away.", if: T("own92", "not"), end: "posted" },
        ],
      },
      slip: {
        lines: [
          { who: "nar", t: "„Fenster“: registered 10.1961, Ministry typing pool. Katrin's maiden name.", if: keep("katrin") },
          { who: "nar", t: "„Fenster“: registered 4.1960, Reichsbahn security. Erich Pohl, Kollwitzstraße 12.", if: keep("pohl") },
          { who: "nar", t: "„Fenster“: registered 9.1961. Gerd Mahlow, electrician. ‘Source reported orally.’", if: keep("gerd") },
          { who: "nar", t: "„Fenster“: registration number, 1962. No personal file. Handler: Maj. Kessler.", if: keep("kessler") },
          { who: "arch", t: "There's nobody behind it. Only a handler. We see that now and then.", if: keep("kessler") },
          { who: "nar", t: "You knew. You read the line twice anyway, in case it changed.", if: F("namedWriter89") },
          { who: "nar", t: "Not the name you said on the landing in 1989. That one has read their file too.", if: F("wrongWriter89") },
          { who: "nar", t: "You fold the slip again, along the same line.",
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
      forgave: { e: { c: 2, fam: -1 }, fx: E("kessler", "forgave"), bond: { kessler: 1 }, r: "He sees you to the gate and cuts the rose for you, which you didn't want. You carry it home on the S-Bahn." },
      not:     { e: { c: -1 }, fx: E("kessler", "not"), bond: { kessler: -1 }, r: "‘For you, not on you,’ he says, and shuts the door. Not hard. Very precisely." },
      never:   { e: { c: -1 }, fx: E("kessler", "never"), r: "You talk about pensions and roses for an hour. Neither of you says sixty-two. You are both good at it." },
    },
    start: "gate",
    nodes: {
      gate: {
        lines: [
          { who: "nar", t: "Spandau. A terraced street two streets from his sister. One rose, cut back hard." },
          { who: "nar", t: "Gisela opens the door. Jacobs, in proper cups. She leaves you two alone, audibly.", if: nF("kesslerBetrayed88") },
          { who: "nar", t: "He opens the door himself. The table is laid for one, then for two.", if: F("kesslerBetrayed88") },
          { who: "kessler", t: "They've capped my pension. Seventy per cent of an average. I was the system, locally." },
          { who: "kessler", t: "You've been to the reading room. Was it well lit? I always said we needed lamps." },
          { who: "kessler", t: "You signed, in eighty-eight. Two sentences. I've read them now. Good sentences.", if: F("kesslerBetrayed88"), tone: "cut" },
          { who: "kessler", t: "Fuchs wanted two sentences about Gisela. You didn't give them. She knows.", if: F("kesslerShielded88") },
          { who: "kessler", t: "You rang from a phone box. Gisela stopped coming. Now she comes every Sunday.", if: F("kesslerWarned88") },
          { who: "kessler", t: "The report on her visit went in my stove. It isn't in my file. I looked.", if: F("debtPaid87") },
          { who: "kessler", t: "Four pages, copied by hand, in my file. Your hand. I know your sevens.", if: F("debtCopy87") },
          { who: "kessler", t: "‘Consulted:’ and your name, on my slip. It was correct. I'd have done it.", if: F("debtRefused87") },
          { who: "kessler", t: "Not here. Not in front of Gisela. December. I'll come to you.", if: keep("kessler"), tone: "whisper" },
          { who: "kessler", t: "So. What did you tell them? Thomas, the child, your wife. I'd like the figures." },
        ],
        clock: 14, silent: "pension",
        opts: [
          { t: "Thank him.", say: "Thank you. For keeping it.", go: "thanks" },
          { v: "nachfragen", t: "Ask him why.", say: "Why did you keep it? Really.", go: "why" },
          { t: "Give him the figures.", go: "figures" },
        ],
      },
      thanks: {
        lines: [
          { who: "kessler", t: "Don't. I kept a great many things. Yours was only the heaviest.",
            nr9: { p: "kessler", k: "sp92", t: "1992. Spandau. You thanked him. ‘Yours was only the heaviest.’" } },
        ], end: "forgave",
      },
      why: {
        lines: [
          { who: "kessler", t: "For you, not on you. Finish your coffee. It's Jacobs. Gisela buys nothing else.", tone: "cut", if: nF("kesslerBetrayed88"),
            nr9: { p: "kessler", k: "sp92", t: "1992. Spandau. You asked why. ‘For you, not on you.’" } },
          { who: "kessler", t: "For you, not on you. Finish your coffee. I make it myself now.", tone: "cut", if: F("kesslerBetrayed88"),
            nr9: { p: "kessler", k: "sp92", t: "1992. Spandau. You asked why. ‘For you, not on you.’" } },
        ], end: "not",
      },
      figures: {
        lines: [
          { who: "nar", t: "Thomas: told.", if: T2("thomas", "forgave") },
          { who: "nar", t: "Thomas: read it himself.", if: T2("thomas", "not") },
          { who: "nar", t: "Thomas: nothing to read.", if: T2("thomas", "never") },
          { who: "nar", t: "The child: told.", if: T2("kid", "forgave") },
          { who: "nar", t: "The child: has the report.", if: T2("kid", "not") },
          { who: "nar", t: "The child: still waiting.", if: T2("kid", "never") },
          { who: "nar", t: "Katrin: told.", if: T2("katrin", "forgave") },
          { who: "nar", t: "Katrin: read it herself.", if: T2("katrin", "not") },
          { who: "nar", t: "Katrin: the copies are on the wardrobe.", if: T2("katrin", "never") },
          { who: "kessler", t: "Better than most. Worse than some. About average, for this street." },
        ], end: "never",
      },
      pension: {
        lines: [ { who: "kessler", t: "You say nothing. Good. I trained you for that. More coffee?" } ],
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
      all:   { e: { c: 6, fam: 3 }, fx: S => { E("writer", W(S))(S); (S.tunnel ||= {}).told92 = "all"; if (S.own?.keeper === "katrin") (S.bond ||= {}).katrin = (S.bond.katrin || 0) - 1; }, r: "You tell him from the window to the box. It takes until the last tram. He doesn't write anything down." },
      yours: { e: { c: -4, fam: 1 }, fx: S => { E("writer", W(S))(S); (S.tunnel ||= {}).told92 = "yours"; }, r: "You tell him the version in the report. He listens politely. He has heard better ones, at school." },
      read:  { e: { c: 2, fam: -1 }, fx: S => { E("writer", W(S))(S); (S.tunnel ||= {}).told92 = "read"; }, r: "You put the folders on the table. ‘Read it. Then ask.’ He reads until two. In the morning the light is still on." },
      later: { e: { fam: -2 }, fx: S => { E("writer", W(S))(S); (S.tunnel ||= {}).told92 = "later"; }, r: "‘In four years,’ you say. He writes the date on the worksheet, in the margin, and underlines it." },
    },
    start: "fifth",
    nodes: {
      fifth: {
        lines: [
          // Pohl: de trap, de brief van de dienst
          { who: "nar", t: "The landing. Pohl with a letter from the authority, opened many times.", if: keep("pohl") },
          { who: "pohl", t: "I applied as a person concerned. They sent my own file. Eight hundred pages by me.", if: keep("pohl") },
          { who: "pohl", t: "Nine about me. Seventy-six years. Even the Reichsbahn kept more.", if: keep("pohl"), tone: "cut" },
          { who: "pohl", t: "The tram was late that night. I typed: ‘draws the curtain by hand.’ You did.", if: keep("pohl"),
            nr9: { p: "fifth", k: "v92", t: "Pohl, 1992: ‘Eight hundred pages by me. Nine about me.’" } },
          // Gerd: een ladder, Schönhauser Allee
          { who: "nar", t: "Schönhauser Allee, a new supermarket. Gerd up a ladder in a West firm's overalls.", if: keep("gerd") },
          { who: "gerd", t: "Same cable. New owners. Nobody ever checks the fuse.", if: keep("gerd") },
          { who: "gerd", t: "I read mine. They had me down as ‘reliable, limited’. Fair.", if: keep("gerd") },
          { who: "gerd", t: "In sixty-two I talked and a man typed. I never held a camera. I held the light.", if: keep("gerd"),
            nr9: { p: "fifth", k: "v92", t: "Gerd, 1992: ‘I never held a camera. I held the light.’" } },
          { who: "gerd", t: "I sent you to Liebig. Wrong order, right cable.", if: S => keep("gerd")(S) && F("gerdTold88")(S) },
          // Kessler: jouw overloop, de map „Sohn“
          { who: "nar", t: "December. Kessler on your landing in a West coat that doesn't suit him.", if: keep("kessler") },
          { who: "kessler", t: "Thick as a hymn book. ‘Sohn.’ Never registered. Never in any building but mine.", if: keep("kessler") },
          { who: "kessler", t: "„Fenster“ was me. A number, no person. I stood in a doorway with a camera.", if: keep("kessler"),
            nr9: { p: "fifth", k: "v92", t: "Kessler, 1992: ‘„Fenster“ was me. A number, no person.’" } },
          { who: "kessler", t: "The authority hasn't got this. Nobody has. Now you have.", if: keep("kessler") },
          // Katrin: de Erika, kerstweek
          { who: "nar", t: "Christmas week. Katrin takes the cover off the Erika for the first time since 1989.", if: keep("katrin") },
          { who: "katrin", t: "Sit. I'll type it once, properly, the way I should have. One carbon. Yours.", if: keep("katrin") },
          { who: "nar", t: "She types for six minutes. Every ‘e’ sits a hair above the line.", if: keep("katrin") },
          { who: "katrin", t: "‘The subject draws the curtain by hand.’ You did. I was glad. I didn't have to look.", if: keep("katrin"),
            nr9: { p: "fifth", k: "v92", t: "Katrin, 1992: ‘You drew the curtain. I was glad. I didn't have to look.’" } },
          // reveal89
          { who: "nar", t: "In 1989 you asked nothing. Nobody has asked you to, since.", if: T("reveal89", "quiet") },
          { who: "nar", t: "You heard all of it in 1989. Now it's on paper, which is different.", if: T("reveal89", "all") },
        ],
        clock: 16, silent: "wquiet",
        opts: [
          { t: "Say goodnight.", say: "Goodnight, Herr Pohl.", if: keep("pohl"), flag: "writerKind92", go: "wkind" },
          { t: "Hold the ladder.", if: keep("gerd"), flag: "writerKind92", go: "wkind" },
          { t: "Take the folder.", if: keep("kessler"), flag: "writerKind92", go: "wkind" },
          { t: "Take the carbon.", if: keep("katrin"), flag: "writerKind92", go: "wkind" },
          { v: "nachfragen", t: "Ask about the photographs.", say: "The photographs. Who took them?", flag: "writerAsk92", go: "wask" },
          { v: "schweigen", t: "Say nothing.", go: "wquiet" },
        ],
      },
      wkind: {
        lines: [
          { who: "pohl", t: "Goodnight. You were the only one who ever said it. I wrote that down too.", if: keep("pohl") },
          { who: "gerd", t: "Hold it there. Don't let go till I say.", if: keep("gerd") },
          { who: "nar", t: "He doesn't say, for a long time. You don't let go.", if: keep("gerd") },
          { who: "kessler", t: "Good. Don't read it all at once. I didn't write it all at once.", if: keep("kessler") },
          { who: "nar", t: "The carbon is still warm from the roller. You fold it once.", if: keep("katrin") },
        ], go: "jens",
      },
      wask: {
        lines: [
          { who: "pohl", t: "Me. Wolfen, nine by thirteen. I kept the negatives. In the bread bin.", if: keep("pohl") },
          { who: "gerd", t: "My handler kept a camera in his car. Ask him. He's in a home in Pankow.", if: keep("gerd") },
          { who: "kessler", t: "I did. From a doorway. Then I posted them to myself, registered.", if: keep("kessler") },
          { who: "katrin", t: "A man gave me a camera in September sixty-two. I gave it back with one film.", if: keep("katrin") },
          { who: "katrin", t: "I never asked what was on it. Now I know. It was you.", if: keep("katrin") },
        ], go: "jens",
      },
      wquiet: {
        lines: [ { who: "nar", t: "You say nothing. Somewhere a tap runs for a long time." } ],
        go: "jens",
      },
      jens: {
        lines: [
          { who: "nar", t: "Later. Jens at the kitchen table, seventeen, a worksheet: ‘The GDR: a dictatorship?’" },
          { who: "jens", t: "You stood next to me on the seventh. That's the one thing I'm sure of.", if: T("jens89", "stood") },
          { who: "jens", t: "Herr Brandes says: ask at home. Worksheet due Friday." },
          { who: "jens", t: "In January you said it was paperwork. It's quite a lot of paperwork.", if: F("liedJens92") },
          { who: "jens", t: "Mutti says you asked nobody anything, all autumn. Is that true?", if: S => W(S) === "quiet" },
          { who: "jens", t: "You asked who took the photos. Did you ask who was in them?", if: S => W(S) === "ask" },
          { who: "jens", t: "You sat at a window all night, before I was born. Mutti says ask you. So." },
          { who: "jens", t: "What did you actually do?", tone: "cut" },
        ],
        clock: 18, silent: "later",
        opts: [
          { t: "Tell him all of it.", say: "Sit down. It starts in a cellar.", go: "all" },
          { v: "luegen", t: "Tell him your version.", say: "There was an incident. I wrote the report.", go: "yours" },
          { t: "Give him the folders.", if: S => S.tunnel?.own92 !== "not" || !!S.tunnel?.box92, go: "read" },
          { v: "schweigen", t: "Ask me in four years.", go: "later" },
        ],
      },
      all: {
        lines: [
          { who: "nar", t: "You start with the cellar. He puts the pen down at the first number.",
            nr9: { p: "you", k: "told92", t: "1992. You told Jens all of it, from the cellar to the box." } },
          { who: "jens", t: "Mutti knew? Then I'll ask her too. Tonight.", if: keep("katrin") },
          { who: "jens", t: "Who got the third carbon? There's always a third." },
          { who: "nar", t: "You push your copy across the oilcloth. Now he has one." },
        ],
        end: "all",
      },
      yours: {
        lines: [ { who: "jens", t: "Right. That's what it says in the report, I suppose.",
          nr9: { p: "you", k: "told92", t: "1992. You told Jens the version in the report." } } ],
        end: "yours",
      },
      read: {
        lines: [ { who: "jens", t: "All of it? Is there a part I shouldn't read?",
          nr9: { p: "you", k: "told92", t: "1992. You gave Jens the folders. ‘Read it. Then ask.’" } } ],
        end: "read",
      },
      later: {
        lines: [ { who: "jens", t: "Four years. Fine.",
          nr9: { p: "you", k: "told92", t: "1992. ‘Ask me in four years.’ Jens wrote the date down." } } ],
        end: "later",
      },
    },
  },
};

// helper voor kessler92 (figures): e92-waarde
function T2(who, v) { return S => S.tunnel?.e92?.[who] === v; }
