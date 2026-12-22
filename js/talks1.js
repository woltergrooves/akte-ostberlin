// ===================== Hoofdlijn 2.0 · Akte I · scripts writers' room (zie AKTE1-WR.md, VERHAAL-3.md) =====================
import { botched, done4, form4, filled, found, heard } from "./acties.js";   // V4: uitkomst van de handeling vóór dit gesprek
// Formaat als talks.js, plus `ends` en `nr9`. Verhaal 3.0 (22 dec 2026): de vier mogelijke doden worden hier levend gezaaid:
// Lenz (line61), Wendt (moving61), Ilse Brenner (lunch61 en pool61), Kalinke (times62).
// Hele zinnen, regels 60–140 tekens (WRITERS-ROOM.md). Opties ≤ 5 woorden, werkwoord voorop.

// V1: wat er op de foto staat die bij je rapport zat, of null als je hem niet hebt meegestuurd
const sent61 = S => { const p = S.tunnel?.pic61; return p && p !== "none" && !S.flags?.film61out && !S.flags?.pic61kept ? p : null; };
// Verhaal 3.0: wie er in de nacht van 15-9-62 sterft (hangt af van de save)
const died = n => S => S.tunnel?.dead === n;
const she = died("Ilse Brenner"), he = S => !she(S);
// night62k: elk einde sluit af met Katrin aan de deur en jouw hand aan het gordijn (23.20)
const CURTAIN = [
  { who: "katrin", t: "You've buttoned your jacket up wrongly. Never mind. Nobody can see you up here." },
  { who: "nar", t: "She puts the thermos flask on the windowsill and goes. You listen until the front door closes downstairs." },
  { who: "nar", t: "At about twenty past eleven you draw the curtain by hand. You leave a gap as wide as your hand, and you put your chair behind it." },
];

export const TALKS1 = {
  // ── 1 · 13 augustus 1961 · Bernauer Straße · Thomas ─────────────────────────────
  // Wil: Thomas wil één minuut voor de vrouw. Kantelt op de naam die je wel of niet geeft. Zaad: Achim Lenz (drie lucifers).
  line61: {
    cast: { thomas: { n: "Thomas", fig: "fig_burger", key: 0xffc98a } },
    ends: {
      rep:   { e: { g: 3, c: -6 }, flag: "thomasNamed61", r: "In your own report it says: ‘Student T., sympathetic to provocateurs.’ You leave out that he is your brother, because the form has no box for brothers." },
      home:  { e: { fam: 2, d: 1 }, r: "The suitcase stays where it is on the pavement. The man in the light coat has heard the word ‘mother’, and he is smiling." },
      stand: { e: { c: 4, d: 4 }, flag: "thomasCrowd61", r: "The man in the light coat has asked for your service number and written it down. On the tram home neither you nor Thomas says a word." },
    },
    start: "line",
    nodes: {
      line: {
        lines: [
          { who: "nar", t: "It is Sunday morning. Since last night there has been barbed wire right across Berlin. Here the houses are in the East, but the pavement in front of them is in the West.", cam: "poi:house" },
          { who: "nar", t: "A young policeman of about nineteen is guarding the front door. One step further, and he would be in the West himself. He needs three matches to light one cigarette.", cam: "poi:cop" },
          { who: "nar", t: "Three floors above his head a woman is letting her suitcase down on a washing line.", cam: "poi:window" },
          { who: "thomas", t: "Don't look up like that, little brother. If you look up, he'll look up too.", tone: "whisper" },
          { who: "nar", t: "It is your brother Thomas. He doesn't take his eyes off the policeman.", cam: "poi:cop" },
          { who: "thomas", t: "She needs four minutes to get it down, and he turns round every three. I've been timing him. It isn't going to work.", tone: "shake", look: "away" },
          { who: "thomas", t: "And you've just taken her picture. I saw you do it. Whose album is that going into?", if: S => S.tunnel?.pic61 === "window" },
          { who: "thomas", t: "You took his picture and not hers. Was that kindness, or did you miss?", if: S => S.tunnel?.pic61 === "door" },
          { who: "thomas", t: "I'm in your picture now, aren't I? Thirty people are looking up, and one idiot is looking at his watch.", if: S => S.tunnel?.pic61 === "crowd" },
        ],
        clock: 12, silent: "quiet",
        opts: [
          { t: "Distract the policeman.", say: "Stay where you are. I'll go and talk to him.", e: { c: 3, d: 2 }, bond: { thomas: 2 }, flag: "helped61", go: "distract" },
          { v: "nachfragen", t: "Ask why he's here.", say: "What are you doing here? You're supposed to be with your FDJ group.", go: "here" },
          { v: "drohen", t: "Order him home.", say: "Go home, Thomas. That's an order.", e: { c: -2 }, bond: { thomas: -1 }, go: "threat" },
        ],
      },
      quiet: {
        lines: [
          { who: "nar", t: "You look down at the pavement. Thomas lowers his wrist a little, so that you can see the watch as well." },
        ], go: "here",
      },
      distract: {
        lines: [
          { who: "nar", t: "You show the policeman your card and ask him for a light. ‘Lenz,’ he says, although you only asked for a match. His hand is shaking.", cam: "poi:cop", ev: "lower" },
          { who: "nar", t: "Behind his back the suitcase comes down a whole floor. When you return, Thomas looks at you as if he had never met you before.", cam: "poi:case" },
          { who: "thomas", t: "You've just helped her. What are you going to write about that in your report?" },
        ], go: "rope",
      },
      here: {
        lines: [
          { who: "thomas", t: "I was with them. This morning they put us in front of the Brandenburg Gate, behind the factory militia, and told us to look determined." },
          { who: "thomas", t: "I looked determined for an hour, and then I simply walked away. Nobody stopped me. You could still walk away from things this morning.", note: { k: "n61fdj", txt: "Thomas, 13 Aug 1961: left his FDJ group at the Brandenburg Gate. Walked off. ‘Nobody stopped me.’" } },
          { who: "thomas", t: "Now it's my turn to ask. Who are you today? Are you my brother, or are you the Herr Leutnant?", tone: "cut" },
        ],
        clock: 10, silent: "rope",
        opts: [
          { t: "‘Your brother.’", say: "I'm your brother. That's why I'm telling you to be careful. We're standing in the West.", bond: { thomas: 1 }, go: "rope" },
          { t: "‘I'm on duty.’", say: "I'm on duty, Thomas. Please don't make it difficult for me.", e: { g: 1 }, bond: { thomas: -1 }, go: "duty" },
          { t: "Open the camera.", say: "Watch this. I'm opening the back of the camera.", if: S => !!S.tunnel?.pic61 && S.tunnel.pic61 !== "none", e: { c: 3, d: 1 }, bond: { thomas: 2 }, flag: "film61out", go: "film" },
        ],
      },
      film: {
        lines: [
          { who: "nar", t: "You open the back of the camera and hold it up to the sun. A film needs less than a second for that." },
          { who: "thomas", t: "That was the property of the people, little brother.", tone: "whisper" },
          { who: "nar", t: "He is nearly smiling. He hasn't looked at you like that since you signed up." },
        ], go: "rope",
      },
      duty: {
        lines: [
          { who: "thomas", t: "You've had that card in your pocket for a few months, and I've been your brother for twenty-one years. But all right, I'll remember it." },
        ], go: "rope",
      },
      threat: {
        lines: [
          { who: "thomas", t: "Yes, Herr Leutnant! At once, Herr Leutnant!", tone: "cut" },
          { who: "nar", t: "He says it so loudly that the people next to you move away. Nobody wants to stand beside a Leutnant today." },
          { who: "thomas", t: "Did you see that? One word from me, and you're all alone in the middle of a crowd." },
        ], go: "rope",
      },
      rope: {
        lines: [
          { who: "nar", t: "Then the washing line jerks. The suitcase hits the drainpipe and bursts open, and a child's shoe falls on the pavement, right in front of the policeman.", tone: "cut", cam: "poi:shoe", ev: "drop" },
          { who: "nar", t: "He looks up and sees the woman. ‘Lenz! The door!’ somebody shouts from the corner, and two men start to run.", cam: "poi:men", ev: "see" },
          { who: "thomas", t: "They need twenty seconds to that door, or twenty-five if they hold on to their caps. If somebody leans against it, they need a minute.", note: { k: "n61sums", txt: "Thomas times everything. From the corner to the door: ‘twenty seconds, twenty-five if they hold on to their caps’." } },
          { who: "thomas", t: "In one minute she can be out of a ground-floor window and in the West. I'm going over there now. You only have to not see me.", tone: "whisper" },
          { who: "nar", t: "He is already walking. Beside you stands a man in a light coat, with a notebook just like yours. ‘That young man over there,’ he says. ‘Do you know him, Genosse?’", tone: "shake", cam: "mcu", on: "coat", enter: "coat", exit: "thomas", focus: "coat" },
        ],
        clock: 14, silent: "ropeSilent",
        opts: [
          { v: "melden", t: "Offer his name.", say: "I'll give you his name. But call your two men back from that door first.", go: "trade" },
          { v: "luegen", t: "Say you don't know him.", say: "I've never seen him before. I think he's waiting for a tram.", go: "lean" },
          { t: "Call Thomas back.", say: "Thomas! Come home. Mother has made soup.", go: "called" },
        ],
      },
      ropeSilent: {
        lines: [
          { who: "nar", t: "You turn a page in your notebook, although there is nothing on it yet. The man in the light coat waits, and then he writes something down in his." },
        ], go: "lean",
      },
      trade: {
        lines: [
          { who: "nar", t: "The man in the light coat lifts two fingers. In front of the house the two men stop running.", cam: "mcu", on: "coat" },
          { who: "you", t: "He's a student of engineering. His first name is Thomas." },
          { who: "nar", t: "The woman climbs out of a ground-floor window with one shoe in her hand. Thomas stands with his back against the door and can't understand why nobody comes.", cam: "poi:house" },
        ], end: "rep",
      },
      lean: {
        lines: [
          { who: "nar", t: "For one minute your brother leans against that front door like a man waiting for a tram. Then they push him aside.", cam: "poi:cop" },
          { who: "nar", t: "On the ground floor a curtain is hanging out over the window sill. On the far side of the street somebody begins to clap.", cam: "poi:house" },
        ], end: "stand",
      },
      called: {
        lines: [
          { who: "nar", t: "Thomas stops halfway to the door and stares at you. He is on the western pavement, and nobody is holding him. Then he goes home, for soup." },
          { who: "nar", t: "The two men reach the house. You can hear their boots on the stairs, all the way up to the third floor.", cam: "poi:window" },
        ], end: "home",
      },
    },
  },

  // ── 2 · augustus 1961 · Kreisdienststelle · Kessler ─────────────────────────────
  // Na line61. Kessler wil weten wat hij aan je heeft, en geeft je een sleutel. Zaad: Ilse Brenner (Pohls brief).
  // De „e“ van Olympia en Optima is in elke save niet te beoordelen (bijbel §6); de echte proeven komen in 1983–88.
  lunch61: {
    cast: { kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 } },
    ends: {
      names: { e: { c: 3, g: -1 }, flag: "cutNames61", r: "Your report is two pages long and has no names in it. The next day Berlin telephones to ask for them. Kessler says that there weren't any." },
      adj:   { e: { g: 2 }, flag: "cutAdj61", r: "Your report is two pages long, with forty names and not one adjective. Kessler signs it without reading the names. Somebody in Berlin will read them." },
    },
    start: "desk",
    nodes: {
      desk: {
        lines: [
          { who: "nar", t: "You are in the office of your chief, Hauptmann Kessler. He is reading your report about Bernauer Straße standing up, at the window." },
          { who: "kessler", t: "Your cover sheet was right in every box. I read it twice, because I'm not used to that.", if: filled("mood61") },
          { who: "kessler", t: "Under ‘Mood’ you've put the wrong word. The right word was ‘waiting’. I had that from three other people.", if: botched("mood61", "Mood") },
          { who: "kessler", t: "You've written four pages. Berlin reads two of them before lunch, and after lunch it reads nothing at all." },
          { who: "kessler", t: "There are forty names in here. Did you ask yourself what happens to forty names once they've left this room?", if: S => !S.flags?.thomasNamed61 },
          { who: "kessler", t: "And here it says: ‘Student T., sympathetic to provocateurs.’ You've only given me an initial.", if: S => S.flags?.thomasNamed61 },
          { who: "kessler", t: "The comrade in the light coat gave me the rest of the name. I would like to hear it from you.", tone: "calm", if: S => S.flags?.thomasNamed61 },
          // V1: de foto van 13 augustus, als je die hebt meegestuurd
          { who: "kessler", t: "The photograph is good. We counted the windows and went up. The flat was empty, and the bed was still made.", if: S => sent61(S) === "window" },
          { who: "kessler", t: "And you have photographed our own policeman. Lenz is his name. He looks frightened, so he has been given a different door.", if: S => sent61(S) === "door" },
          { who: "kessler", t: "In your photograph thirty people are looking up, and one young man is looking at his watch. He interests me more than the suitcase.", if: S => sent61(S) === "crowd" },
          { who: "kessler", t: "You signed for the camera on Sunday, and you brought it back empty. That happens. It happens to everybody once.", if: S => !!S.tunnel?.pic61 && !sent61(S) },
        ],
        clock: 9, silent: "nameSilent",
        opts: [
          { t: "Accept two pages.", say: "Two pages, Genosse Hauptmann. I understand.", if: S => !S.flags?.thomasNamed61, go: "key" },
          { t: "Admit he's your brother.", if: S => S.flags?.thomasNamed61, say: "He's my brother, Genosse Hauptmann.", bond: { kessler: 1 }, flag: "toldKessler61",
            nr9: { p: "kessler", k: "brother", t: "1961. Knows Thomas is your brother. You told him yourself." }, go: "named" },
          { v: "luegen", t: "Call him a cousin.", if: S => S.flags?.thomasNamed61, say: "He's only a distant cousin. We never speak to each other.", e: { c: -2 }, flag: "liedKessler61",
            nr9: { p: "kessler", k: "cousin", t: "1961. Was told ‘cousin’. Wrote something on his blotter." }, go: "cousin" },
        ],
      },
      nameSilent: {
        lines: [
          { who: "nar", t: "You straighten the edge of a file on his desk. He watches your hand, and folds the page so that the line about Student T. disappears into the crease.", if: S => S.flags?.thomasNamed61 },
          { who: "kessler", t: "Two pages, then. That's settled.", if: S => !S.flags?.thomasNamed61 },
        ], go: "key",
      },
      named: {
        lines: [
          { who: "nar", t: "He puts the report down on the desk. It is the first time this morning that he has looked at you and not at the paper." },
          { who: "kessler", t: "I'm glad that I have that from you. Keep him out of your next report, and I'll see to it that he stays out of this one." },
        ], go: "key",
      },
      cousin: {
        lines: [
          { who: "kessler", t: "A distant cousin. The comrade in the light coat says that he has your nose." },
          { who: "nar", t: "He writes something small on his blotter, and then he turns the blotter over so that you can't read it." },
        ], go: "key",
      },
      key: {
        lines: [
          { who: "nar", t: "He unlocks the bottom drawer of his desk. Next to a bottle of Nordhäuser lies a spare key to the drawer, on a loop of string. He puts it in your hand.",
            note: { k: "n61key", txt: "Kessler, Aug 1961: gave you the key to his bottom drawer. ‘Fridays and emergencies.’" } },
          { who: "kessler", t: "It opens this drawer, on Fridays and in emergencies. I don't give it to people whom I have to worry about." },
          { who: "nar", t: "Then he takes a pencil and writes a time at the top of your report: 16.20. You had left that box empty.",
            note: { k: "n61time", txt: "Kessler, Aug 1961, pencilled ‘16.20’ on your report. ‘Berlin likes a time.’" } },
          { who: "kessler", t: "Berlin likes to see a time in a report. It doesn't much matter which time, as long as it's exact." },
          { who: "kessler", t: "And this has come about you. A Herr Pohl writes that the 46 was eleven minutes late, because the conductress held it for a man who was running." },
          { who: "nar", t: "That was you. She kept one hand on the bell cord, and she laughed when you fell in through the door. The letter gives her name: Brenner, Ilse." },
          { who: "nar", t: "It was typed on an old Olympia from before the war. The ribbon is so worn that you can hardly read the small letters.",
            note: { k: "n61olympia", txt: "Pohl's letter to the Kreisdienststelle, typed on an old Olympia. The ribbon is so worn that you can hardly read the small letters." } },
          { who: "kessler", t: "Sit down at my typewriter, yours has no ribbon. Have you eaten?" },
          { who: "nar", t: "He puts half of his own bread next to his typewriter, an Optima. The ribbon is so new that the ink has filled in every small letter.",
            note: { k: "n61optima", txt: "Kessler's Optima. The ribbon is so new that the ink has filled in every small letter." } },
          { who: "kessler", t: "You can give Berlin these people's names, or the adjectives that describe them. There isn't room for both." },
        ],
        clock: 12, silent: "adjSilent",
        opts: [
          { t: "Cut the names.", say: "Then I'll take out the names. I'll write about the street and not about the people.", end: "names" },
          { t: "Cut the adjectives.", say: "Then I'll take out the adjectives.", end: "adj" },
        ],
      },
      adjSilent: {
        lines: [
          { who: "kessler", t: "Then take out the adjectives. Berlin files people by name, and I have to give them something." },
        ], end: "adj",
      },
    },
  },

  // ── 4 · 24 september 1961 · ontruiming Bernauer Straße · Frau Riedel, Gerd ──────────
  // 3D: vrachtwagens, meubels. Jij hebt het formulier. De keuze bepaalt wie er in flat 3 komt te wonen.
  // ‘Hostile’ houdt haar ver van het raam van jouw collega's. Zaad: Horst Wendt (de kanarie).
  moving61: {
    cast: {
      riedel: { n: "Frau Riedel", fig: "fig_vrouw", key: 0xe8d8f0 },
      vp: { n: "Wachtmeister", fig: "fig_vopo", key: 0xc8d8b0 },
      gerd: { n: "Gerd", fig: "fig_arbeider", key: 0xffe0a0 },
      ziegler: { n: "Frau Ziegler", fig: "fig_burgeres", key: 0xf0e0c8 },
      wendt: { n: "Wendt", fig: "fig_arbeider", key: 0xe0d0a8 },
    },
    ends: {
      pos:   { e: { d: 2, c: 2 }, flag: "riedelFlat3", r: "She gets flat 3, opposite number nine, and on Sundays she can walk to the cemetery. In October your office sends a man round with a second chair for her window." },
      hos:   { e: { g: 3, c: -3 }, flag: "riedelHostile", r: "She gets one room in Weißensee, by the gasworks. Nobody from your office will ever sit in it. Flat 3 stays empty, and its window stays dark." },
      blank: { e: { g: -2 }, flag: "riedelBlank", r: "The form comes back with ‘Attitude?’ on it in Kessler's green ink. By then she has moved in with her niece, and flat 3 stays empty." },
    },
    start: "form",
    nodes: {
      form: {
        lines: [
          { who: "nar", t: "It is 24 September. Everybody in Bernauer Straße who could reach the West by jumping out of a window has to move. There are two lorries for forty-one households." },
          { who: "nar", t: "You have a form to fill in for each of them. It asks for their name, their rooms, their furniture and their political attitude." },
          { who: "riedel", t: "My name is Martha Riedel, and I've lived here since 1911. You can put that down before anything else." },
          { who: "vp", t: "The lorry leaves at ten o'clock, Grandmother. It'll leave with your sideboard or without it." },
          { who: "riedel", t: "You've been in my wardrobe, young man. That line is for the washing. I have a great deal of washing.", if: found("riedel61", "wardrobe") },
          { who: "riedel", t: "You've seen the soup. It was meant to last until Wednesday. Do sit down and have some, there's no sense in moving soup.", if: found("riedel61", "kitchen") },
          { who: "riedel", t: "They say that the stove has to stay behind." },
          { who: "nar", t: "She puts her hand flat on the green tiles and leaves it there." },
        ],
        clock: 12, silent: "lorry",
        opts: [
          { v: "nachfragen", t: "Ask about the stove.", say: "Where did the stove come from, Frau Riedel?", go: "stove" },
          { t: "Carry the sideboard.", say: "Take the other end of the sideboard, Wachtmeister. We'll carry it down.", bond: { riedel: 1 }, go: "carry" },
          { v: "drohen", t: "Hurry her along.", say: "The lorry leaves at ten, Frau Riedel, and you have to be on it.", e: { c: -2 }, go: "lorry" },
        ],
      },
      stove: {
        lines: [
          { who: "riedel", t: "My husband built it with his own hands in 1926. He chose the green tiles himself." },
          { who: "riedel", t: "He put one tile in upside down. I saw it on the first evening, and I never told him." },
          { who: "riedel", t: "When I stand here, I can see the cemetery through the kitchen window. That's where he is now.", tone: "whisper" },
        ], go: "ziegler",
      },
      carry: {
        lines: [
          { who: "nar", t: "Students in blue FDJ shirts are carrying the wardrobes. You and the policeman take the sideboard down three floors on a strap." },
          { who: "riedel", t: "Mind the left-hand door. It comes open on the stairs. My husband always meant to see to that." },
        ], go: "ziegler",
      },
      lorry: {
        lines: [
          { who: "riedel", t: "They gave me ten minutes to pack in 1945 as well. I know how it's done." },
          { who: "nar", t: "She takes the clock off the wall and stops it with one finger, so that it won't strike on the lorry." },
        ], go: "ziegler",
      },
      // B5a: de kanarie (was zijmissie `canary`), op hetzelfde trottoir
      ziegler: {
        lines: [
          { who: "nar", t: "A second lorry is standing on the pavement. An old woman is sitting in the back of it with a canary in a cage on her knees." },
          { who: "ziegler", t: "I'm Frau Ziegler, from the ground floor. I've got a room in Treptow now, and the window looks out on a wall. I've seen enough walls this summer." },
          { who: "nar", t: "A man from the factory militia lifts her armchair up to her. Then he unscrews the cap of his field flask, fills it with water and holds it to the bars." },
          { who: "wendt", t: "Wendt, from the factory militia. My girls want one of these for Christmas. He's not used to all this noise, that's all." },
          { who: "nar", t: "He shows her a photograph of two small girls, and wipes it on his sleeve before he puts it back. The canary doesn't sing, but it drinks." },
        ],
        opts: [
          { t: "Carry her mattress.", say: "Let me carry that mattress for you, Frau Ziegler.", e: { c: 2, fam: 1 }, go: "z1" },
          { v: "notieren", t: "Note the remark.", say: "Would you say that about the walls again, Frau Ziegler? I need it for the form.", e: { g: 2, c: -4 }, flag: "zieglerNoted", go: "z2" },
          { t: "Give the driver cigarettes.", say: "Have a cigarette. And please take the corners gently.", e: { c: 1, d: 1 }, go: "z3" },
        ],
      },
      z1: { lines: [{ who: "ziegler", t: "Thank you. My bed stood by the window, you know. It stood there from 1921 until this morning." }], go: "light" },
      z2: { lines: [{ who: "nar", t: "You write: ‘Hostile remark by an elderly citizen during resettlement.’ Wendt looks at your pencil, and screws the cap back on his flask." }], go: "light" },
      z3: { lines: [{ who: "nar", t: "The driver lights one and nods. As the lorry pulls away from the kerb, the canary begins to sing." }], go: "light" },
      light: {
        lines: [
          { who: "nar", t: "Back in the hall, a man in a work jacket is standing at the meter cupboard with a pair of pliers in his hand." },
          { who: "gerd", t: "You're Thomas's brother. I'm cutting off the power at ten. They gave me a list of house numbers, and I never ask them what it's for.", if: S => S.flags?.gerdMet61 || S.tunnel?.gerdMet },
          { who: "gerd", t: "I'm cutting off the power at ten. They gave me a list of house numbers, and I never ask them what it's for.", if: S => !(S.flags?.gerdMet61 || S.tunnel?.gerdMet),
            note: { k: "n61meter", txt: "24.9.61: an electrician cut the power at the Riedel house. Hands smelling of solder." } },
          { who: "vp", t: "I've got two places left for her. One is a room in Weißensee, by the gasworks. The other is flat 3, opposite number nine." },
          { who: "vp", t: "Flat 3 is only for reliable people. Your office wants a chair at that window, so she'd have one of you in her kitchen half the week." },
          { who: "riedel", t: "From flat 3 I could still walk to the cemetery. I'd like that. I wouldn't like the rest of it." },
        ],
        clock: 14, silent: "blankSilent",
        opts: [
          { v: "luegen", t: "Write ‘positive’.", say: "I'll put down ‘positive’. You've been very cooperative, Frau Riedel.", end: "pos" },
          { v: "melden", t: "Write ‘hostile’.", say: "I'm writing ‘hostile’, Frau Riedel. Weißensee is a long way from my office.", end: "hos" },
          { t: "Leave it blank.", say: "I'll leave that box empty. Somebody else can fill it in.", end: "blank" },
        ],
      },
      blankSilent: {
        lines: [
          { who: "nar", t: "You screw the cap back on your pen. Frau Riedel watches you do it, and then she goes to fetch her coat." },
        ], end: "blank",
      },
    },
  },

  // ── 5 · oktober 1961 · Zum Hufeisen, sluitingstijd · Thomas ──────────────────────────
  // Na het afluisteren (3D). Eindigt op de drie keuzes van t3.
  hufeisen61: {
    cast: { thomas: { n: "Thomas", fig: "fig_burger", key: 0xffc98a } },
    ends: {
      file: { e: { g: 6, c: -8 }, flag: "kellerFile", r: "You open a file on the three men. It gets a number, and it gets the name of an insect that lives under stones: „Kellerassel“, the woodlouse." },
      club: { e: { g: -2, d: 4 }, flag: "kellerHid", r: "You write: ‘Social gathering of technical students, no hostile content.’ It is the first time that you have put a lie in a file." },
      warn: { e: { fam: 3, c: 2, d: 6 }, flag: "kellerWarned", r: "‘Then we won't meet on Thursdays any more,’ says Thomas. ‘We'll make it Fridays.’ He thinks this is funny, and you don't." },
    },
    start: "door",
    nodes: {
      door: {
        lines: [
          { who: "nar", t: "The pub is closing and it is raining. You are standing under the awning of the shoe shop across the road." },
          { who: "nar", t: "Three men come out together. Two of them go off to the left. The third one crosses the road and comes straight towards you." },
          { who: "thomas", t: "Does the Ministry pay you extra when it rains?" },
          { who: "thomas", t: "You were sitting behind the partition tonight. I could hear your shoes. They squeak, and they always have." },
        ],
        clock: 10, silent: "rain",
        opts: [
          { v: "luegen", t: "Deny it.", say: "I was only walking past. I live round the corner.", bond: { thomas: -1 }, go: "deny" },
          { v: "nachfragen", t: "Ask about the sand.", say: "Why would anybody need to know how much sand weighs?", go: "sand" },
          { t: "Admit it.", say: "Yes, I was there. I heard all three of you.", bond: { thomas: 1 }, go: "admit" },
        ],
      },
      rain: {
        lines: [
          { who: "nar", t: "The water is running off the awning on to your shoulder. Thomas takes you by the sleeve and pulls you in towards the shop window." },
        ], go: "sand",
      },
      deny: {
        lines: [
          { who: "thomas", t: "You live in Kollwitzstraße, and this is Dimitroffstraße. You've been walking past this pub for an hour and a half.", tone: "calm" },
          { who: "thomas", t: "I never know whether you're a good liar or a bad one. Tonight you're a bad one." },
        ], go: "sand",
      },
      admit: {
        lines: [
          { who: "thomas", t: "Good. Then you know which one of us was laughing." },
          { who: "nar", t: "He shakes the rain out of his hair, the way he did when you were boys and Mother shouted at him for it." },
        ], go: "sand",
      },
      sand: {
        lines: [
          { who: "thomas", t: "Dry sand weighs 1.6 tonnes per cubic metre. If it's wet, it's closer to two.",
            note: { k: "n61sand", txt: "Thomas, Oct 1961: ‘Sand weighs one point six tonnes a cubic metre. Wet, nearer two.’" } },
          { who: "thomas", t: "And a coal sack holds forty kilos of it, if the man who has to carry it is stupid enough." },
          { who: "thomas", t: "It's only a sum. We got it as homework at the faculty, and you're welcome to check it." },
          { who: "thomas", t: "So you have one cubic metre of dry sand, and forty kilos in each sack. How many sacks do you need?", tone: "calm" },
        ],
        clock: 12, silent: "noSum",
        opts: [
          { t: "Say forty.", say: "Forty sacks.", bond: { thomas: 1 }, go: "forty" },
          { t: "Say four hundred.", say: "Four hundred sacks.", go: "wrong" },
          { v: "schweigen", t: "Refuse the sum.", go: "noSum" },
        ],
      },
      forty: {
        lines: [
          { who: "thomas", t: "Forty is right. You were always quicker than me. So now you know how many trips one man would need.",
            note: { k: "n61trips", txt: "Thomas's sum, Oct 1961: forty sacks a cubic metre. You worked it out for him." } },
        ], go: "choice",
      },
      wrong: {
        lines: [
          { who: "thomas", t: "Four hundred. Then write down that it can't be done. I'd be very grateful to you." },
        ], go: "choice",
      },
      noSum: {
        lines: [
          { who: "thomas", t: "You don't want to do my homework. Then go home and do your own.", tone: "cut" },
        ], go: "choice",
      },
      choice: {
        lines: [
          { who: "nar", t: "The report that sent you here is on Kessler's desk. If you don't write this up, somebody else will, and he won't know whose brother Thomas is." },
          { who: "nar", t: "Thomas has turned up his collar, but he doesn't go. He is waiting to hear what you will do about tonight." },
        ],
        clock: 14, silent: "silentEnd",
        opts: [
          { v: "melden", t: "Open a file.", say: "You meet on Thursdays in the back room. I'll have to write that up.", bond: { thomas: -2 }, end: "file" },
          { v: "luegen", t: "Call it a drinking club.", say: "I saw three engineers drinking beer. That's all I heard, too.", end: "club" },
          { t: "Warn him.", say: "Not Thursdays. Not there. Not ever, Thomas.", bond: { thomas: 1 },
            nr9: { p: "thomas", k: "warned", t: "1961. You warned him off the back room. He moved it to Fridays." }, end: "warn" },
        ],
      },
      silentEnd: {
        lines: [
          { who: "thomas", t: "Go and see Mother on Sunday. She asks me about you, and I never know what to say." },
          { who: "nar", t: "He walks off into the rain. You still have to write something about tonight." },
        ],
        opts: [
          { v: "melden", t: "Open a file.", end: "file" },
          { v: "luegen", t: "Call it a drinking club.", end: "club" },
        ],
      },
    },
  },

  // ── 6 · 27 oktober 1961 · café aan de Schönhauser Allee · Katrin ─────────────────────
  // Je hebt toestemming gevraagd om met haar te trouwen (verplicht voor MfS-medewerkers). Zij weet het nog niet.
  // Zaad: Ilse Brenner, conductrice van de 46.
  pool61: {
    cast: { katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff } },
    ends: {
      told: { e: { fam: 3 }, bond: { katrin: 1 }, flag: "katrinTold61", r: "She says yes the way she types: very fast, and then she goes back to check it. ‘Next time, ask me before you ask the Ministry,’ she says." },
      wait: { e: {}, flag: "katrinWaits61", r: "‘They're still checking,’ she repeats, as if it were the name of an illness. ‘Then I shall do some checking as well.’" },
      lied: { e: { fam: -2, c: -2 }, flag: "katrinLied61", r: "‘The Konsum,’ she says. ‘Of course it was.’ She finishes her coffee. For the rest of the week she doesn't ask about your shifts again." },
      still: { e: { fam: -1 }, flag: "katrinQuiet61", r: "She pays for both coffees, which she has never done before. But when you are outside, she takes your arm all the same." },
    },
    start: "menu",
    nodes: {
      menu: {
        lines: [
          { who: "nar", t: "You are sitting in a café on Schönhauser Allee with your girlfriend Katrin. At the next table somebody says that the Americans have sent tanks to the border." },
          { who: "nar", t: "Nobody looks up. Katrin is correcting the menu with a pencil, because it says ‘Schnitzl’." },
          { who: "katrin", t: "If they can't spell it, they can't cook it either.", note: { k: "n61pencil", txt: "Katrin corrects spelling in pencil. Menus, letters. Even yours." } },
          { who: "katrin", t: "I watched you through the window for five minutes before I came in. You were writing on your cuff. Nobody orders coffee with that face.", if: heard("pool61") },
          { who: "katrin", t: "I came on the 46. Ilse Brenner was on it, the conductress who held the tram for you. She sends her regards to the man who runs." },
          { who: "katrin", t: "They've given her a written warning for that. She laughed about it. She's got a baby at her mother's in Pankow, and still she laughs." },
          { who: "katrin", t: "What are your shifts next week? I'd like to know on which evenings I should be annoyed with you." },
        ],
        clock: 10, silent: "shifts",
        opts: [
          { t: "Tell her your shifts.", say: "I'm on early from Monday to Wednesday and late on Thursday. I don't know about Friday yet.", flag: "katrinShifts61", go: "pool" },
          { v: "nachfragen", t: "Ask why she asks.", say: "Why do you always want to know that?", go: "why" },
        ],
      },
      shifts: {
        lines: [
          { who: "nar", t: "You move the sugar bowl to the other side of the table. Katrin waits, and then she moves it back." },
        ], go: "pool",
      },
      why: {
        lines: [
          { who: "katrin", t: "Because I'd like to cook for two on the evenings when there are two of us. That's all. It isn't an interrogation." },
        ], go: "pool",
      },
      pool: {
        lines: [
          { who: "katrin", t: "A man came to see us in the typing pool on Tuesday. He was very polite, and he wore a grey coat." },
          { who: "katrin", t: "He knew the address of my aunt in Hanover, and I hadn't given it to him.", tone: "calm",
            note: { k: "n61grey", txt: "Katrin, Oct 1961: a man in a grey coat came to the typing pool. He knew her aunt's address in Hanover." } },
          { who: "katrin", t: "Then he asked about you. He wanted to know whether you drink, and after that whether I do." },
          { who: "nar", t: "She has put the pencil down, exactly parallel to the edge of the menu." },
          { who: "katrin", t: "I gave him a chair and a cup of coffee. Since Tuesday I've been wondering who sent him, and I think you know." },
        ],
        clock: 14, silent: "quiet",
        opts: [
          { t: "Tell her: you applied.", say: "I've applied for permission to marry you. They check everybody's family first.", go: "applied" },
          { v: "luegen", t: "Blame the Konsum.", say: "He was probably from the Konsum. They check everybody these days.", end: "lied" },
          { v: "schweigen", t: "Stir your coffee.", end: "still" },
        ],
      },
      applied: {
        lines: [
          { who: "katrin", t: "You've applied to marry me. But you applied to them, and not to me." },
          { who: "katrin", t: "The man in the grey coat said that some girls stop writing to Hanover before they marry. He said it very kindly. So it's you, or it's Tante Gerda's letters." },
          { who: "katrin", t: "And what did the Ministry say?", tone: "shake" },
        ],
        clock: 10, silent: "quiet",
        opts: [
          { t: "Say it said yes.", say: "They said yes. So now I'm asking you.", end: "told" },
          { t: "Say: not yet.", say: "They haven't said anything yet. They're still checking.", end: "wait" },
        ],
      },
      quiet: {
        lines: [
          { who: "katrin", t: "All right. You can tell me when you've finished stirring that coffee." },
        ], end: "still",
      },
    },
  },
  // ══════════════════════════════════════ 1962 ══════════════════════════════════════

  // ── 7 · januari 1962 · jouw keuken · Thomas (of Gerd zelf, als Thomas in Rummelsburg zit) ──────
  // Wehrpflichtgesetz 24.1.62. Eindigt op de drie keuzes van t4 (gerdOwes / gerdServed / gerdGI).
  gerd62: {
    cast: {
      thomas: { n: "Thomas", fig: "fig_burger", key: 0xffc98a },
      gerd: { n: "Gerd", fig: "fig_arbeider", key: 0xffe0a0 },
      katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff },
    },
    ends: {
      sign: { e: { fam: 3, d: 5 }, flag: "gerdOwes", r: "Gerd doesn't thank you, and he doesn't send a message. But one morning in March there is a sack of coal briquettes outside your door." },
      law:  { e: { g: 3, fam: -4 }, flag: "gerdServed", r: "The army calls Gerd up in the autumn and sends him home again by Christmas. Nobody tells you who lifted his mother out of bed in between." },
      gi:   { e: { g: 6, c: -10 }, flag: "gerdGI", r: "He signs the paper at your kitchen table and chooses a cover name: „Sicherung“. ‘It means a fuse,’ he says, and he doesn't laugh." },
    },
    start: "table",
    nodes: {
      table: {
        lines: [
          { who: "nar", t: "It is late January, and you are in your kitchen. For the last few days there has been a new law: every young man now has to serve in the army." },
          { who: "nar", t: "Katrin is at the other end of the table, typing the guest list for your wedding on the third of February. She types very fast and listens to everything." },
          // Thomas vrij
          { who: "nar", t: "Thomas is sitting at your table with his coat on, because the stove is out. He has drawn a better stove on the oilcloth.", if: S => !S.flags?.thomasRep61 },
          { who: "thomas", t: "They're calling up every man between eighteen and twenty-six, for eighteen months. My friend Gerd is twenty-three.", if: S => !S.flags?.thomasRep61 },
          { who: "thomas", t: "His mother can't get out of bed by herself, and he's the only one who can lift her. If he goes, she's alone.", if: S => !S.flags?.thomasRep61 },
          { who: "thomas", t: "You had his name on a list today, didn't you? There's ink on your thumb, the purple kind.", if: S => !!form4("muster62")(S) && !S.flags?.thomasRep61 },
          { who: "thomas", t: "You could speak to the district council for him. It would only take one word from you.", tone: "calm", if: S => !S.flags?.thomasRep61 },
          // Thomas in Rummelsburg: Gerd komt zelf
          { who: "nar", t: "Gerd Mahlow is standing in your doorway. He is holding his cap in both hands.", if: S => S.flags?.thomasRep61 },
          { who: "gerd", t: "Thomas would have come himself, but he's still in prison. He has four more months to go.", if: S => S.flags?.thomasRep61 },
          { who: "gerd", t: "It's about the army. My mother can't get up by herself, so I lift her out of bed every morning and back in every night.", if: S => S.flags?.thomasRep61 },
          { who: "gerd", t: "You'll have had my name on a list today. There's ink on your thumb, the purple kind.", if: S => !!form4("muster62")(S) && !!S.flags?.thomasRep61 },
          { who: "gerd", t: "If you spoke to the district council for me, they'd let me stay at home.", if: S => S.flags?.thomasRep61 },
        ],
        clock: 12, silent: "quiet",
        opts: [
          { v: "nachfragen", t: "Ask about his mother.", say: "What is wrong with his mother?", go: "mother" },
          { v: "nachfragen", t: "Ask why you.", say: "Why are you asking me? I'm not family.", go: "whyMe" },
        ],
      },
      quiet: {
        lines: [
          { who: "nar", t: "You rub the ink on your thumb with the corner of a tea towel. It doesn't come off." },
        ], go: "mother",
      },
      mother: {
        lines: [
          { who: "thomas", t: "It's her legs. They've been bad since the winter of 1947. You can ask at the Poliklinik if you don't believe me.", if: S => !S.flags?.thomasRep61 },
          { who: "thomas", t: "She weighs sixty-five kilos, and they live on the third floor without a lift. He carries her twice a day.", if: S => !S.flags?.thomasRep61,
            note: { k: "n62mother", txt: "Jan 1962: Gerd Mahlow's mother is bedridden. He carries her. Thomas asks for a deferment." } },
          { who: "gerd", t: "It's her legs. They've been bad since the winter of 1947. The Poliklinik has given me a paper about it.", if: S => S.flags?.thomasRep61,
            note: { k: "n62mother", txt: "Jan 1962: Gerd Mahlow's mother is bedridden. He came himself to ask for a deferment." } },
          { who: "nar", t: "Gerd takes the paper out of his cap. It has been folded and unfolded so often that it is coming apart at the creases.", if: S => S.flags?.thomasRep61 },
        ], go: "ask",
      },
      whyMe: {
        lines: [
          { who: "thomas", t: "Because you're the only person we know who has an official stamp. And you don't have to lie for him. You only have to sign.", if: S => !S.flags?.thomasRep61 },
          { who: "gerd", t: "Thomas told me you'd say no. Then he thought about it, and he told me you'd say yes.", if: S => S.flags?.thomasRep61 },
          { who: "gerd", t: "He writes that I should lift her with my legs and not with my back. He worries about that, in there.", if: S => S.flags?.thomasRep61 },
        ], go: "ask",
      },
      ask: {
        lines: [
          { who: "nar", t: "The form is already on the table. Box seven asks for the grounds for the request. Box eight asks for the grounds for those grounds." },
          { who: "nar", t: "Box nine is for the person who confirms the hardship. It is still empty, and it could be you." },
          { who: "nar", t: "You wrote it on the list yourself this afternoon, under ‘Remarks’: sole carer of his mother. So the office already knows that it is true.", if: filled("muster62", "Mahlow, G.: remarks") },
          { who: "gerd", t: "If your people want something from me in return, I've got two good hands. They only have to ask.", if: S => S.flags?.thomasRep61 },
          { who: "thomas", t: "If your people want something from him in return, they'll ask him for it. They always do.", if: S => !S.flags?.thomasRep61 },
          { who: "nar", t: "At the end of the table the typing has stopped. Katrin has her hands in her lap and is looking at the form." },
          { who: "katrin", t: "Before you pick up that pen, tell me if it's a favour or a trade. On Saturday I'm marrying the man who picks it up.", tone: "calm" },
        ],
        clock: 14, silent: "lawSilent",
        opts: [
          { t: "Sign the box.", say: "Give me the pen.", bond: { thomas: 1, gerd: 1 },
            nr9: { p: "you", k: "gerd62", t: "1962. Signed for Gerd's deferment. Your name on his form." }, go: "signK" },
          { v: "melden", t: "Cite the law.", say: "It's eighteen months, the same as for everybody else.", bond: { thomas: -1 }, go: "lawK" },
          { v: "drohen", t: "Offer a trade.", say: "He gets his deferment. In return he helps us now and then.", e: { c: -2 }, bond: { thomas: -2, katrin: -1 }, go: "giK" },
        ],
      },
      signK: {
        lines: [
          { who: "nar", t: "You write your name in box nine. Forms with an officer's name on them have a way of reaching Kessler's desk on a Monday morning." },
          { who: "katrin", t: "Then it's a favour, and I'm glad. Gerd is on the guest list already." },
          { who: "nar", t: "She goes back to her machine. After a minute she gets up again and lights the stove, although there is hardly any coal." },
        ], end: "sign",
      },
      lawK: {
        lines: [
          { who: "nar", t: "Somebody folds up the form and takes it off the table. Then Katrin starts typing again, a little more slowly than before." },
          { who: "katrin", t: "You're right, it is the law. I just didn't know that you were a man who says so at his own kitchen table." },
        ], end: "law",
      },
      giK: {
        lines: [
          { who: "nar", t: "Katrin pulls the sheet out of her typewriter, although the guest list is only half finished." },
          { who: "katrin", t: "So it's a trade. I'll start the guest list again tomorrow, and I'll ask you which of our guests have a price.", tone: "cut" },
        ], end: "gi",
      },
      lawSilent: {
        lines: [
          { who: "nar", t: "You don't pick up the pen. The form lies on the table between you until somebody takes it away again." },
        ], end: "law",
      },
    },
  },

  // ── 8 · zaterdag 3 februari 1962 · Standesamt Prenzlauer Berg · ensemble ─────────────────
  // Eén conflict: het telegram uit Hannover ligt op tafel. De vier kandidaten komen er alle vier langs, elk met een zaadje.
  // Thomas is getuige, of (thomasRep61) een lege stoel.
  wedding62: {
    cast: {
      katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff },
      kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 },
      pohl: { n: "Herr Pohl", fig: "fig_burger", key: 0xd9cfa8 },
      gerd: { n: "Gerd", fig: "fig_arbeider", key: 0xffe0a0 },
      thomas: { n: "Thomas", fig: "fig_burger", key: 0xffc98a },
    },
    ends: {
      read:   { e: { fam: 3, g: -2 }, flag: "telegramRead62", r: "On Monday there is a carbon copy on your desk: a list of everybody who was in the room when a telegram from the West was read aloud. Your name is at the top." },
      katrin: { e: { fam: 2, c: 1 }, bond: { katrin: 1 }, flag: "telegramKatrin62", r: "Katrin keeps the telegram in her typewriter case. On Monday Kessler asks you whether your wife always reads out her own post." },
      pocket: { e: { g: 3, fam: -3 }, bond: { katrin: -1 }, flag: "telegramKessler62", r: "In the tram Katrin holds your hand and looks out of the window. At home she writes to thank her aunt for a telegram that nobody has read to her." },
    },
    start: "after",
    nodes: {
      after: {
        lines: [
          { who: "nar", t: "It is Saturday, 3 February 1962. You and Katrin have been married for four minutes. The registry office has a plaster bust, a rubber plant and eleven chairs." },
          { who: "katrin", t: "He's written my mother's maiden name in the register without the H. You had it right on the form. I've corrected it for him, in ink.", if: filled("standesamt62", "Maiden name of the bride's mother") },
          { who: "katrin", t: "You wrote my mother's maiden name without the H, and he copied it into the register. I've corrected it for both of you, in ink.", if: botched("standesamt62", "Maiden name of the bride's mother") },
          { who: "thomas", t: "Fourteen guests and eleven chairs. I've given mine to Mother. A witness is allowed to stand.", if: S => !S.flags?.thomasRep61 },
          { who: "nar", t: "Thomas should have been your witness, but he is in prison. Your mother has put her handbag on his empty chair.", if: S => S.flags?.thomasRep61 },
          { who: "nar", t: "The registrar has three telegrams for the bridal couple. Two are from Pankow. The third is from Hanover, in the West, and he slides it under the others." },
          { who: "nar", t: "It is the custom to read them aloud. He looks for his glasses for a long time, and he looks at you." },
          { who: "katrin", t: "That one's from Tante Gerda. She couldn't come, so I want to hear it.", tone: "whisper" },
        ], go: "pohl",
      },
      pohl: {
        lines: [
          { who: "pohl", t: "Pohl, from your house, ground floor left. I signed for the one from Hanover this morning, because nobody was at home. It was not stuck down very well." },
          { who: "nar", t: "He has brought you an alarm clock, wrapped in last summer's railway timetable. ‘Because you were late on the eleventh and on the sixteenth,’ he says.",
            note: { k: "n62clock", txt: "Wedding, Feb 1962: Pohl's present, an alarm clock, wrapped in a Reichsbahn timetable. He knew when you'd been late." } },
        ], go: "gerd",
      },
      gerd: {
        lines: [
          { who: "nar", t: "Then the ceiling light goes out. When it comes back on, Thomas's friend Gerd is standing on a chair with a hairpin between his teeth." },
          { who: "gerd", t: "It's only a loose contact. It was out for eleven seconds.",
            note: { k: "n62light", txt: "Wedding, Feb 1962: Gerd fixed the light with a hairpin. ‘Eleven seconds, it was out.’" } },
          { who: "gerd", t: "Thomas owes me five marks, by the way. He bet me that your office would call you away before the cake." },
          { who: "gerd", t: "And thank you for signing my form.", if: S => S.flags?.gerdOwes },
          { who: "nar", t: "He says nothing about your form. He climbs down from the chair on the side where you aren't standing.", if: S => S.flags?.gerdGI },
          { who: "nar", t: "On the registrar's table the telegram from Hanover is now lying on top." },
        ], go: "kessler",
      },
      kessler: {
        lines: [
          { who: "nar", t: "Your chief, Kessler, is standing by the door in civilian clothes, with his hat in his hand. Nobody saw him come in." },
          { who: "kessler", t: "My compliments to the bride. And please give my regards to your aunt. Podbielskistraße is such a lovely street.",
            note: { k: "n62aunt", txt: "Wedding, Feb 1962: Kessler named the street of Katrin's aunt in Hanover. Katrin never told him." } },
          { who: "katrin", t: "I never told you which street my aunt lives in.", tone: "cut" },
          { who: "kessler", t: "Nobody ever tells me anything, Frau Katrin. That's why I have to read so much.", tone: "calm" },
        ], go: "telegram",
      },
      telegram: {
        lines: [
          { who: "katrin", t: "I typed the guest list with three carbon copies, and since Tuesday one of them has been missing. I've looked twice.", tone: "whisper",
            note: { k: "n62carbon", txt: "Wedding, Feb 1962: Katrin typed the guest list herself, with three carbons." } },
          { who: "nar", t: "The registrar has found his glasses. He holds the telegram from Hanover out to you, at arm's length." },
          { who: "kessler", t: "If it's read out, somebody in this room will write it down tonight. If I look after it for you, nobody needs to.", tone: "whisper" },
        ],
        clock: 12, silent: "pocketSilent",
        opts: [
          { t: "Read it aloud.", say: "‘From Hanover, with love.’ Thank you very much, Tante Gerda!", go: "readOut" },
          { t: "Give it to Katrin.", say: "It's from your aunt, so you should read it.", go: "herVoice" },
          { v: "melden", t: "Pocket it for Kessler.", say: "I'll read that one later.", go: "cloakroom" },
        ],
      },
      readOut: {
        lines: [
          { who: "nar", t: "For a moment the only sound is the radiator. Then your mother begins to clap, and the others join in one by one." },
          { who: "nar", t: "Kessler claps as well. He goes on for a little longer than everybody else, and he is looking round to see who has stopped." },
        ], end: "read",
      },
      herVoice: {
        lines: [
          { who: "nar", t: "Katrin reads it out in the voice that she uses for dictation: ‘From Hanover, with love.’ At the last word the voice gives way." },
          { who: "nar", t: "She folds the telegram and puts it in her glove. She doesn't look at Kessler, and she doesn't let go of your arm." },
        ], end: "katrin",
      },
      cloakroom: {
        lines: [
          { who: "nar", t: "The registrar reads out the two from Pankow. Katrin waits for the third one, and then she thanks him." },
          { who: "nar", t: "At the cloakroom you give the telegram to Kessler, and he slips it into the lining of his hat. Behind you Katrin has stopped buttoning her coat." },
        ], end: "pocket",
      },
      pocketSilent: {
        lines: [
          { who: "nar", t: "The registrar's hand stays in the air. Then he clears his throat and reads out the two from Pankow, and Katrin thanks him." },
          { who: "nar", t: "At the cloakroom Kessler is holding the telegram from Hanover. He slips it into the lining of his hat, and he nods to you. Katrin has seen the nod." },
        ], end: "pocket",
      },
    },
  },

  // ── 9 · augustus 1962 · nr. 9, keldergang · Herta Schulz ───────────────────────────────
  // Na het telefoontje over Fechter. Vóór het doorzoeken (3D, bestaat: search nr9/cellar).
  // Wie haar niet werft, stuurt haar lijst naar de ABV.
  padlock62: {
    cast: { herta: { n: "Herta Schulz", fig: "fig_burgeres", key: 0xe0c8b0 } },
    ends: {
      gi:     { e: { g: 8, c: -10 }, flag: "hertaIM61", r: "She signs the paper on the lid of a coal bin and chooses the cover name „Schlüssel“, the key. The ABV gets nothing more from her. You get everything." },
      key:    { e: { g: 2, c: -1 }, flag: "hertaKey62", r: "She lends you the bolt-cutters. ‘Do bring them back,’ she says. ‘They belong to the building.’ On Friday her list of nights goes to the ABV." },
      out:    { e: { c: 2, d: 2, g: -2 }, flag: "hertaOut62", r: "On Friday the ABV comes for her list. She tells him that she has burned it, and he writes down who told her to." },
      praise: { e: { g: 4, c: -3 }, flag: "hertaPraised62", r: "You write ‘reliable’ in her file. That week she buys a second exercise book for the nights, out of her own money." },
      forget: { e: { c: 3, d: 4, g: -3 }, flag: "hertaForget62", r: "She starts sweeping again. Her broom goes past the door of cellar nine twice. In September she sends her list to the ABV, because somebody has to have it." },
    },
    start: "lock",
    nodes: {
      lock: {
        lines: [
          { who: "nar", t: "You are in the cellar of number nine. Three days ago a young man was shot at the border in Zimmerstraße. Down here there is a single light bulb." },
          { who: "nar", t: "Somebody has put a new padlock on the door of coal cellar nine. It is made of brass, it comes from the West, and the hasp has been oiled." },
          { who: "herta", t: "I'm Frau Schulz, the caretaker. I have a key to every door in this building, except for that one." },
          { who: "herta", t: "I wrote to your office about it on Thursday, and now you've come. Thank you.", if: S => S.flags?.hertaIM61 },
          { who: "herta", t: "So somebody wrote to you about it. It wasn't me. I would have come to you and said it.", if: S => !S.flags?.hertaIM61 },
          { who: "herta", t: "There are twelve cellars here, and I have a card for each of them. No family belongs to cellar nine. That flat has been empty since last August." },
          { who: "herta", t: "And at night I can hear it under my bed. It sounds as if somebody is scraping.", tone: "whisper",
            note: { k: "n62mole", txt: "Aug 1962, nr. 9: new Western padlock on coal cellar 9 (empty flat). Herta hears digging at night." } },
        ],
        clock: 12, silent: "sweep",
        opts: [
          { v: "nachfragen", t: "Ask who has keys.", say: "Who else has a key to this passage?", go: "keys" },
          { v: "nachfragen", t: "Ask about the letter.", say: "What did the letter look like?", if: S => !S.flags?.hertaIM61, go: "letter" },
          { v: "nachfragen", t: "Ask what she heard.", say: "On which nights was that, and what did you hear exactly?", if: S => S.flags?.hertaIM61, go: "heard" },
        ],
      },
      sweep: {
        lines: [
          { who: "nar", t: "You hold the padlock up to the light bulb. Frau Schulz takes her broom and sweeps the place where you have just been standing." },
        ], go: "keys",
      },
      letter: {
        lines: [
          { who: "herta", t: "A comrade from the Volkspolizei showed me the envelope this morning. He asked me whether I knew the writing." },
          { who: "herta", t: "It was in pencil, all in capital letters. I told him that nobody in this house writes like that, and he put it away again.",
            note: { k: "n62anon", txt: "Aug 1962: anonymous letter about cellar 9. Pencil, block capitals." } },
        ], go: "keys",
      },
      heard: {
        lines: [
          { who: "herta", t: "It's on Tuesdays and Thursdays, after the last tram has gone. First I hear scraping, and then somebody puts down a bucket." },
          { who: "herta", t: "I've written it all down twice, once for you and once for myself.",
            note: { k: "n62heard", txt: "Aug 1962: GI „Schlüssel“ hears digging under nr. 9 on Tuesdays and Thursdays, after the last tram." } },
        ], go: "keys",
      },
      keys: {
        lines: [
          { who: "herta", t: "I've got one, and so has the housing administration. And then there's the man who looks after the electricity." },
          { who: "herta", t: "He always came to read the meters on Thursdays. Since this year he's been coming on Tuesdays as well." },
        ], go: "ask",
      },
      ask: {
        lines: [
          { who: "nar", t: "Out of her apron she takes a sheet of paper, folded in four. She has put down every night on which she heard something, with the hour." },
          { who: "herta", t: "The ABV, our policeman for the street, wants this list by Friday. I can give it to him, or I can give it to you. I can't keep it." },
          { who: "herta", t: "There are families in this house. If something is going on down here, I'm the one who should have known.", tone: "whisper" },
        ],
        clock: 14, silent: "keySilent",
        opts: [
          { v: "melden", t: "Recruit her.", say: "Give it to me, Frau Schulz, and only to me. Every week from now on.", if: S => !S.flags?.hertaIM61, end: "gi" },
          { t: "Ask for bolt-cutters.", say: "I only need your bolt-cutters, Frau Schulz.", if: S => !S.flags?.hertaIM61, end: "key" },
          { t: "Tell her to burn it.", say: "It's only a padlock, Frau Schulz. Put that paper in the boiler and go to bed.", if: S => !S.flags?.hertaIM61, end: "out" },
          { t: "Praise her report.", say: "You did exactly the right thing. Please keep writing to us, and only to us.", if: S => S.flags?.hertaIM61, end: "praise" },
          { v: "luegen", t: "Call it a mistake.", say: "It's a mix-up at the housing administration. You can forget about it.", if: S => S.flags?.hertaIM61, end: "forget" },
        ],
      },
      keySilent: {
        lines: [
          { who: "nar", t: "You go and fetch the bolt-cutters from behind the boiler. She notices that you already knew where they were." },
        ], end: "key",
      },
    },
  },

  // ── 10 · eind augustus 1962 · jouw flat · Thomas ───────────────────────────────────────
  // Na het doorzoeken. Eindigt op de drie keuzes van t5 (timesTrue / none / timesFalse).
  // Thomas wil jouw handschrift als bewijs én als onderpand; hij zegt alleen het eerste. Zaad: Bernd Kalinke (het fluiten).
  times62: {
    cast: {
      thomas: { n: "Thomas", fig: "fig_burger", key: 0xffc98a },
      katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff },
    },
    ends: {
      true:  { e: { c: 6, d: 10 }, flag: "timesTrue", r: "Thomas waits by the front door until the patrol has passed, and then he goes. The paper goes with him, with the date on it and your handwriting." },
      none:  { e: { fam: -5, g: 2 }, flag: "timesNone", r: "He leaves the door open when he goes. Katrin comes out in her dressing gown and shuts it, and she turns the key twice." },
      false: { e: { g: 8, c: -12, fam: -6 }, flag: "timesFalse", r: "In the morning you tell Kessler what you wrote down for your brother. On the night Thomas trusts them, Kessler's men will be waiting." },
    },
    start: "calm",
    nodes: {
      calm: {
        lines: [
          { who: "nar", t: "It is late in the evening. Your brother Thomas is standing at your kitchen window. He is very calm, and that worries you more than if he were angry." },
          { who: "nar", t: "He has lost weight since they locked him up in Rummelsburg. His jacket looks as if he had borrowed it from a bigger man.", if: S => S.flags?.thomasRep61 },
          { who: "thomas", t: "I was in there for eight months. I still can't sit down with my back to a door.", if: S => S.flags?.thomasRep61 },
          { who: "thomas", t: "Did you hear about the boy in Zimmerstraße? RIAS says he lay there for fifty minutes. Our radio says that he broke the law." },
          { who: "thomas", t: "Nobody went to help him, not from our side and not from theirs. They were all waiting for somebody to give the order." },
          { who: "thomas", t: "Somebody has been in the cellar at number nine. Everything down there has been moved by about an inch.", if: S => S.tunnel?.traces?.cellar },
          { who: "thomas", t: "Whoever it was must have got coal dust on his shoes. Yours are very clean tonight.", tone: "cut", if: S => S.tunnel?.traces?.cellar },
          { who: "thomas", t: "I came here to ask you for something, and you won't like it." },
        ],
        clock: 10, silent: "need",
        opts: [
          { v: "luegen", t: "Ask what cellar.", say: "Which cellar are you talking about?", if: S => S.tunnel?.traces?.cellar, bond: { thomas: -1 }, go: "need" },
          { v: "nachfragen", t: "Ask what he wants.", say: "You didn't come here to talk about the radio.", go: "need" },
          { t: "Pour him a drink.", say: "Sit down. I still have some of Kessler's schnapps.", bond: { thomas: 1 }, go: "drink" },
        ],
      },
      drink: {
        lines: [
          { who: "thomas", t: "So this is your chief's Nordhäuser. Then I'll drink to his health, and I'll take my time over it." },
        ], go: "need",
      },
      need: {
        lines: [
          { who: "thomas", t: "I need to know when the patrols pass behind number nine. I don't want to see any plans. I only need the times." },
          { who: "thomas", t: "We still meet on Thursdays, if you were wondering. Fridays weren't any good for moving the sand.", if: S => S.flags?.kellerWarned },
          { who: "thomas", t: "You've had the log on your desk, haven't you? You looked at the clock just now, and not at me.", if: filled("patrol62", "First round after the relief") },
          { who: "thomas", t: "There are two men with one torch. Do they come past every twenty minutes, or every twenty-five?",
            note: { k: "n62patrol", txt: "Aug 1962: Thomas asked for the patrol times behind nr. 9. ‘Twenty minutes, or twenty-five?’" } },
          { who: "thomas", t: "There's a student from Wedding, Bernd Kalinke. On Thursdays he comes through from the other side, holds the lamp for us and whistles." },
          { who: "thomas", t: "He whistles so that we can hear he's still there. He's got somebody on this side, but he won't tell us her name. You'd like him." },
          { who: "nar", t: "He puts a cigarette paper and a pencil on the table, on your side of it." },
          { who: "thomas", t: "Write the times down in your own hand. Then I'll know that they're true." },
          { who: "nar", t: "He looks at the pencil while he says it. As a boy he always did that when he had told Mother only half of something." },
          { who: "nar", t: "The bedroom door is open a few centimetres. Katrin is standing behind it in her dressing gown." },
          { who: "katrin", t: "If that paper is ever found, it was written at my kitchen table. I'd like you both to remember that.", tone: "calm" },
          { who: "nar", t: "With the right times he may get through, or he may be shot in the yard. With wrong ones he'll be caught in the cellar, alive." },
        ],
        clock: 14, silent: "noSilent",
        opts: [
          { t: "Write the real times.", say: "They come past every twenty-two minutes, and they have one torch. The tall one smokes.", bond: { thomas: 1 },
            nr9: { p: "thomas", k: "times", t: "1962. You gave him the patrol times. The real ones." }, go: "wrote" },
          { v: "schweigen", t: "Refuse.", say: "No, Thomas. I can't give you that.", bond: { thomas: -1 }, go: "noSilent" },
          { v: "luegen", t: "Write false times.", say: "They come past every twenty-five minutes. You can set your watch by them.",
            nr9: { p: "thomas", k: "times", t: "1962. You gave him patrol times, in your own hand, on a cigarette paper." }, go: "wroteFalse" },
        ],
      },
      wrote: {
        lines: [
          { who: "nar", t: "You write it down, with the date. You press so hard that the pencil goes through the paper in one place." },
          { who: "thomas", t: "Twenty-two. I'd worked it out as twenty-one and a half." },
          { who: "nar", t: "He could learn one number by heart and burn the paper. He folds it very small, and puts it behind the photograph of your mother in his wallet." },
        ], end: "true",
      },
      wroteFalse: {
        lines: [
          { who: "nar", t: "You write ‘every 25 minutes’, and you put the date next to it. Your hand is quite steady." },
          { who: "thomas", t: "Thank you, little brother. I'll never ask you for anything again.", tone: "whisper" },
          { who: "nar", t: "He holds your shoulder for a moment, as he did on your first day at school. The bedroom door closes without a sound." },
        ], end: "false",
      },
      noSilent: {
        lines: [
          { who: "nar", t: "You put the pencil down, exactly in the middle of the table." },
          { who: "thomas", t: "Then give me back the paper. I can still smoke it." },
        ], end: "none",
      },
    },
  },

  // ── 11 · vrijdag 14 op zaterdag 15 september 1962 · flat 3 · de nacht (3D) ─────────────
  // Vier korte scènes binnen de nacht-stap, op vaste tijden, in elke save. Elk zet een getuige
  // op de lijst van „Nr. 9“ (`wit`, nieuw veld → S.nr9.wit). Geen gesprek kiest het pad of de uitkomst:
  // dat doet de nacht zelf. 23.10 Katrin · 23.50 Pohl (straat) · 00.20 licht nr. 9 (Gerd, geen gesprek,
  // wel `wit: "gerd"`) · 00.40 Kessler. Vóór middernacht is het de 14e, daarna de 15e.
  night62k: {
    cast: {
      katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff },
      riedel: { n: "Frau Riedel", fig: "fig_vrouw", key: 0xe8d8f0 },
    },
    ends: {
      true:   { e: { fam: 1 }, wit: "katrin" },
      lie:    { e: {}, bond: { katrin: -1 }, flag: "katrinLied62", wit: "katrin" },
      silent: { e: {}, wit: "katrin" },
    },
    start: "door",
    nodes: {
      door: {
        lines: [
          { who: "nar", t: "It is 23.10. Somebody gives two short knocks on the door of flat 3. It is Katrin, your wife, out of breath from the stairs, with a thermos flask." },
          { who: "katrin", t: "I've brought you some hot Muckefuck. I had to ask downstairs which of these windows was yours.",
            note: { k: "n62thermos", txt: "14.9.62, 23.10: Katrin brought a thermos to flat 3. She asked ‘downstairs’ which window." } },
          { who: "nar", t: "She looks round the room. She looks at the chair, at the one cup and at the bed, and then she puts the flask down." },
          { who: "riedel", t: "There's a clean cup in the kitchen, dear. It was my husband's, and he won't mind.", if: S => S.flags?.riedelFlat3 },
          { who: "katrin", t: "Your mother has sent a boy round to us twice tonight to ask where you are. I told her that you were in a meeting." },
          { who: "katrin", t: "You can see the front door of number nine from here. I noticed that just now.",
            note: { k: "n62door", txt: "14.9.62: Katrin, at the window of flat 3, said she could see the door of nr. 9. She had looked." } },
          { who: "katrin", t: "How long will you be?" },
        ],
        clock: 10, silent: "kSilent",
        opts: [
          { t: "Say: till morning.", say: "I'll be here until the morning. Go home and get some sleep.", go: "till" },
          { v: "luegen", t: "Say: an hour.", say: "I'll be another hour. Then I'll come home.", go: "hour" },
        ],
      },
      till: {
        lines: [
          { who: "katrin", t: "Until the morning. Then I'll leave the chain off." },
          ...CURTAIN,
        ], end: "true",
      },
      hour: {
        lines: [
          { who: "katrin", t: "An hour. Then I'll wait up for you." },
          ...CURTAIN,
        ], end: "lie",
      },
      kSilent: {
        lines: [
          { who: "nar", t: "You look at the street. Katrin unscrews the flask, fills the cup and puts it where you can reach it without turning round." },
          ...CURTAIN,
        ], end: "silent",
      },
    },
  },

  night62p: {
    cast: { pohl: { n: "Herr Pohl", fig: "fig_burger", key: 0xd9cfa8 } },
    ends: {
      wave: { e: { g: -1 }, flag: "pohlWaved62", wit: "pohl" },
      hide: { e: {}, wit: "pohl" },
    },
    start: "street",
    nodes: {
      street: {
        lines: [
          { who: "nar", t: "It is 23.50. Down in the street a man in a hat is walking along very upright. He keeps well away from the border wire." },
          { who: "nar", t: "It is your neighbour, Herr Pohl. He is holding his stopwatch up to the light of a street lamp." },
          { who: "pohl", t: "The patrol has just gone by. It took them twenty-two minutes to come round. I only measure it out of interest." },
          { who: "nar", t: "There is nobody near him. But he says it loudly, and he says it in the direction of your window." },
          { who: "pohl", t: "On the railway they'd have lost their jobs for that. We were never allowed more than two minutes either way.",
            note: { k: "n62watch", txt: "14.9.62, 23.50: Pohl in the street below flat 3 with a stopwatch. ‘The patrol. Twenty-two minutes.’" } },
          { who: "pohl", t: "Twenty-two, and not twenty-five. If anybody has been given the other figure, somebody ought to tell him tonight.", if: S => S.flags?.timesFalse },
          { who: "nar", t: "Then he looks up at the gap in your curtain. The room behind it is dark, so he can't be sure that anybody is standing there." },
        ],
        clock: 8, silent: "hide",
        opts: [
          { t: "Step back from the glass.", go: "hide" },
          { t: "Wave him home.", go: "wave" },
        ],
      },
      hide: {
        lines: [ { who: "nar", t: "You step back from the glass. He clicks his stopwatch and walks on. After twelve paces you can't see him any more." } ],
        end: "hide",
      },
      wave: {
        lines: [ { who: "nar", t: "You put your hand through the gap and wave to him to go home. He lifts his hat politely to the dark window, and looks at his watch." } ],
        end: "wave",
      },
    },
  },

  night62x: {
    cast: { kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 } },
    ends: {
      quiet: { e: {}, wit: "kessler" },
      tell:  { e: { g: 2 }, bond: { kessler: 1 }, flag: "kesslerTold62", wit: "kessler" },
      ask:   { e: { d: 2 }, wit: "kessler" },
    },
    start: "key",
    nodes: {
      key: {
        lines: [
          { who: "nar", t: "It is 00.40. This time nobody knocks. You hear a key turning in the lock behind you." },
          { who: "nar", t: "It is Kessler, with his coat still on. He has his own key to flat 3, on a loop of string like the key to his drawer.",
            note: { k: "n62key", txt: "15.9.62, 00.40: Kessler let himself into flat 3 with his own key." } },
          { who: "kessler", t: "Don't get up. I happened to be passing by." },
          { who: "nar", t: "He comes and stands behind your chair. He looks at the gap in the curtain, and then through it, at the front door of number nine." },
          { who: "kessler", t: "I see your wife has been here with coffee. She makes it very well, considering that it isn't coffee.", if: S => !S.flags?.riedelFlat3 },
          { who: "kessler", t: "Good evening, Frau Riedel. Please don't get up for me either.", if: S => S.flags?.riedelFlat3 },
          { who: "nar", t: "He lays his hand on the thermos flask for a moment, as if it were a forehead." },
        ],
        clock: 12, silent: "quiet",
        opts: [
          { v: "melden", t: "Tell him.", say: "There were lights on in number nine until midnight. I'll put what I saw in my report.", go: "tell" },
          { v: "nachfragen", t: "Ask why he came.", say: "Why have you come here tonight, Genosse Hauptmann?", go: "ask" },
        ],
      },
      quiet: {
        lines: [
          { who: "nar", t: "You keep your eyes on the door of number nine, and so does he. At ten to one he leaves as quietly as he came." },
          { who: "nar", t: "On the stairs he coughs once, quite loudly, so that everybody in the house can hear that he is leaving." },
        ], end: "quiet",
      },
      tell: {
        lines: [
          { who: "kessler", t: "Do write down what you saw. But don't write down that I was here to ask you about it.",
            note: { k: "n62told", txt: "15.9.62, 00.40: you told Kessler what you saw. He said not to write that he asked." } },
          { who: "nar", t: "He leaves at ten to one. He doesn't lock the door behind him, although he has the key in his hand." },
        ], end: "tell",
      },
      ask: {
        lines: [
          { who: "kessler", t: "I couldn't sleep. I never sleep on the night before a report has to be written." },
          { who: "nar", t: "He looks at the telephone on the windowsill, and then at you. At ten to one he goes, and he tells you to button up your jacket." },
        ], end: "ask",
      },
    },
  },

  // ── 11b · de trap van nr. 9 · Gerd (na de inval) ───────────────────────────────────
  // Vervangt de kaart t6stairs (gerdPassed / gerdHeld). Om 00.20 brandde het licht in het trappenhuis elf tellen.
  // Hij wil weten wie er dood is; jij zegt het niet. Pas daarna de vijf mark, en hij schaamt zich.
  stairs62: {
    cast: { gerd: { n: "Gerd", fig: "fig_arbeider", key: 0xffe0a0 } },
    ends: {
      passed: { e: { c: 4, d: 6 }, bond: { gerd: 1 }, flag: "gerdPassed", r: "He goes down the stairs no faster than usual. At the front door he turns round as if he wants to thank you. Then he thinks better of it." },
      held:   { e: { g: 4, c: -6 }, bond: { gerd: -1 }, flag: "gerdHeld", r: "In the prison at Hohenschönhausen somebody tells Gerd that he can go home because you spoke up for him. You never did." },
    },
    start: "stairs",
    nodes: {
      stairs: {
        lines: [
          { who: "nar", t: "You are in the stairwell of number nine, and the light is off. It smells of cordite. On the landing above you somebody is breathing." },
          { who: "nar", t: "It is Gerd, your brother's friend. He is sitting on the stairs with a screwdriver in his top pocket. The only way out of the building is past you." },
          { who: "gerd", t: "I heard it from up here. There's somebody dead. Is it Thomas?", tone: "whisper" },
          { who: "nar", t: "You shake your head. He breathes out, and wipes his face with his sleeve." },
          { who: "gerd", t: "Who is it, then?" },
          { who: "nar", t: "You switch off your torch. For a while the two of you stay where you are in the dark." },
          { who: "gerd", t: "At twenty past twelve I switched on the stair light for eleven seconds. I could see your window from here. I thought you were asleep.",
            note: { k: "n62eleven", txt: "15.9.62: the stair light of nr. 9 burned eleven seconds at 00.20. Gerd's signal. He saw your window." } },
          { who: "gerd", t: "You signed that form for me. If you hadn't, I'd be in a barracks now, and nowhere near this house.", if: S => S.flags?.gerdOwes },
          { who: "gerd", t: "You've got me in your files. I could have told you about tonight, and I didn't. You can write that down as well.", if: S => S.flags?.gerdGI },
        ],
        clock: 12, silent: "marks",
        opts: [
          { v: "nachfragen", t: "Ask about the fuse.", say: "Why did nobody in the house notice the light?", go: "fuse" },
          { t: "Ask what he wants.", say: "What do you want from me, Gerd?", go: "marks" },
          { v: "drohen", t: "Hands on the wall.", say: "Put your hands against the wall, Gerd.", go: "wall" },
        ],
      },
      fuse: {
        lines: [
          { who: "gerd", t: "It's on a separate fuse. Nobody ever checks a separate fuse." },
          { who: "nar", t: "He looks at his hands while he says it, first at the backs and then at the palms." },
        ], go: "marks",
      },
      marks: {
        lines: [
          { who: "gerd", t: "There's something stupid. We had a bet about tonight, five marks. Thomas said that if you found one of us, you'd call out." },
          { who: "gerd", t: "I said that you'd let me go past. I'm ashamed that I'm thinking about it now." },
        ],
        clock: 12, silent: "pass",
        opts: [
          { t: "Turn your back.", go: "pass" },
          { v: "drohen", t: "Hands on the wall.", say: "Put your hands against the wall, Gerd.", go: "wall" },
        ],
      },
      pass: {
        lines: [ { who: "nar", t: "You turn to the fuse box and study it very carefully. You notice that it has a new cover. Behind you somebody goes by." } ],
        end: "passed",
      },
      wall: {
        lines: [
          { who: "nar", t: "He gets up and puts both hands flat on the wall. Then he takes the screwdriver out of his pocket himself and holds it out to you, handle first." },
          { who: "gerd", t: "Somebody will have to go to my mother at six. She can't get up by herself." },
        ], end: "held",
      },
    },
  },

  // ── 12 · zondag 16 september 1962 · Kreisdienststelle · Kessler ────────────────────────
  // Typemachine (handeling), dan Kessler. Eindigt op de drie versies van t6b (report62 true/edited/false).
  // Omslagpunt van Akte I: Brauer en het gordijn (iemand heeft jou gezien), veld zeven (één), veld acht (de naam, blijft
  // open) en veld negen (wanneer hij stierf: vlaggen diedOnce62 / diedMin62 / diedOpen62).
  // Haak: Kessler potlood „00.40“ in jouw rapport, in elke save. Kessler eet niet (vgl. lunch61).
  // Daarna thuis: t6case (Katrins koffer) blijft een kaart.
  report62: {
    cast: { kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 }, brauer: { n: "Leutnant Brauer", fig: "fig_stasi", key: 0xc8d8c0 } },
    ends: {
      true:   { e: { c: 4, d: 8 }, r: "Kessler underlines the word ‘present’. ‘Now you should forget about it. I won't.’ He puts the report in a grey folder with no name on it." },
      edited: { e: { g: 5, c: -4 }, r: "Kessler puts his initials under your name. ‘Now you should forget about it. I won't.’ He puts the report in a grey folder with no name on it." },
      false:  { e: { g: 8, c: -8 }, r: "‘Very good,’ Kessler says without looking up. ‘Now you should forget about it. I won't.’ He puts the report in a grey folder with no name on it." },
    },
    // D3 ronde 2 (19 dec): een derde die meekijkt (de koerier uit Berlijn) en een vraag die pijn doet, vóór het typen.
    start: "courier",
    nodes: {
      courier: {
        lines: [
          { who: "nar", t: "It is Sunday morning at the district office. A young lieutenant from headquarters sits on the chair by the door, with his briefcase on his knees." },
          { who: "kessler", t: "This is Leutnant Brauer from Hauptabteilung IX, the investigators at headquarters. He'll take your report back with him, and he'll wait while you write it." },
          { who: "nar", t: "Somebody has brought Kessler a Bockwurst from the canteen. It is steaming on his desk, and he is standing at the window with his back to it." },
          { who: "brauer", t: "Just one question before you start, comrade. On Friday night, was anybody else from this office in the building with you?" },
          { who: "nar", t: "Kessler goes on looking at the street. At 00.40 he was standing behind your chair in flat 3." },
        ],
        clock: 12, silent: "nobody",
        opts: [
          { t: "Say nobody else.", say: "No. Only the undersigned was there, from 22.40 until the end.", bond: { kessler: 1 }, flag: "brauerLie62", go: "nobody" },
          { t: "Name Kessler.", say: "Hauptmann Kessler came up to flat 3 at twenty to one.", bond: { kessler: -2 }, flag: "brauerKessler62",
            nr9: { p: "kessler", k: "brauer", t: "1962. You told the courier from headquarters that Kessler was in flat 3 at 00.40." }, go: "named" },
          { v: "nachfragen", t: "Ask why he's asking.", say: "Why does Berlin want to know who was in the building?", go: "why" },
        ],
      },
      why: {
        lines: [
          { who: "brauer", t: "Because somebody was shot, and Berlin wants to know whose report it was first." },
          { who: "kessler", t: "Answer the comrade, please. His driver is coming at twelve." },
        ],
        opts: [
          { t: "Say nobody else.", say: "Nobody else. Only the undersigned.", bond: { kessler: 1 }, flag: "brauerLie62", go: "nobody" },
          { t: "Name Kessler.", say: "Hauptmann Kessler was there at twenty to one.", bond: { kessler: -2 }, flag: "brauerKessler62",
            nr9: { p: "kessler", k: "brauer", t: "1962. You told the courier from headquarters that Kessler was in flat 3 at 00.40." }, go: "named" },
        ],
      },
      nobody: {
        lines: [
          { who: "brauer", t: "Only you. Good, that makes it simpler for everybody. One name is much less work for my typists." },
          { who: "nar", t: "Kessler moves the plate with the Bockwurst a little to one side, to make room for his hand. He doesn't look at you." },
        ], go: "curtain",
      },
      named: {
        lines: [
          { who: "brauer", t: "Hauptmann Kessler, at twenty to one. Thank you. I'll put that in my own report, not in yours." },
          { who: "nar", t: "Kessler moves the plate with the Bockwurst to the far end of the desk. Then he wipes his fingers on a handkerchief, although he hasn't touched it." },
          { who: "kessler", t: "Leutnant Brauer is very thorough. That is why they send him, and we are grateful for it." },
        ], go: "curtain",
      },
      curtain: {
        lines: [
          { who: "nar", t: "Brauer has already stood up. Then he opens his briefcase again and takes out a single sheet, and holds it so that you can only see the back." },
          { who: "brauer", t: "Berlin already has a paper about Friday night. It says that you drew your curtain at twenty past eleven. Who could have seen that?" },
          { who: "nar", t: "You haven't told anybody about a curtain. You have written it down nowhere.", tone: "cut" },
        ],
        clock: 12, silent: "leaves",
        opts: [
          { v: "nachfragen", t: "Ask who wrote it.", say: "Who wrote that paper?", go: "whose" },
          { t: "Say you don't know.", say: "I don't know. The street was dark.", go: "leaves" },
        ],
      },
      whose: {
        lines: [
          { who: "brauer", t: "I only carry it, comrade. There is no name on it that I could give you." },
        ], go: "leaves",
      },
      leaves: {
        lines: [
          { who: "nar", t: "He puts the sheet away and goes downstairs to see about his car. Kessler has turned round from the window. He is looking at your hands." },
        ], go: "ribbon",
      },
      ribbon: {
        lines: [
          { who: "nar", t: "You put in a new ribbon and three sheets of carbon paper. Kessler draws up a chair and sits down where he can see the page." },
          { who: "kessler", t: "Two pages. Write down who it was, what happened and when. Don't write down why." },
          { who: "nar", t: "The form is headed: OV „Kellerassel“, incident at number 9. In field seven, ‘Casualties’, you type: one (1). Your finger stays on the key." },
          { who: "nar", t: "Field eight asks for the name of the dead." },
          // wat jij je van hem of haar herinnert (gezaaid in line61, moving61, lunch61/pool61, times62)
          { who: "nar", t: "You know it. Last August he was guarding a front door in Bernauer Straße, and he needed three matches to light one cigarette.", if: died("Achim Lenz") },
          { who: "nar", t: "You know it. He told it to you himself, on the pavement in Bernauer Straße, while a canary was drinking out of the cap of his flask.", if: died("Horst Wendt") },
          { who: "nar", t: "You know it. It was in a letter once, because she had held the tram for a man who was running. She kept her hand on the bell cord and laughed.", if: she },
          { who: "nar", t: "Nobody has a name for him yet. But you think of a student who holds the lamp on Thursdays, and whistles so that the others can hear him.", if: died("Bernd Kalinke") },
          { who: "nar", t: "You leave field eight open. First you need an opening sentence.",
            nr9: { p: "you", k: "eight", t: "1962. Field eight of your report, the name of the dead: left open." } },
        ],
        clock: 16, silent: "useful",
        opts: [
          { t: "Type ‘present’.", say: "The undersigned was present from 22.40 and observed…", flag: "rep62t",
            nr9: { p: "you", k: "report", t: "1962. Your report: ‘present from 22.40’. The truth, as far as it goes." }, go: "true" },
          { t: "Type ‘information received’.", say: "Acting on information received, the undersigned…",
            nr9: { p: "you", k: "report", t: "1962. Your report: ‘acting on information received’. Nobody asked from whom." }, go: "edited" },
          { v: "luegen", t: "Type ‘agents of the West’.", say: "Agents of the West attempted a provocation…", flag: "rep62f",
            nr9: { p: "you", k: "report", t: "1962. Your report: ‘agents of the West’. What Berlin wanted." }, go: "false" },
        ],
      },
      useful: {
        lines: [ { who: "kessler", t: "If you can't think of a beginning, I'll give you one. Write: ‘Acting on information received.’",
          nr9: { p: "you", k: "report", t: "1962. Your report: ‘acting on information received’. Kessler's first line." } } ],
        go: "edited",
      },
      true: {
        lines: [
          { who: "kessler", t: "‘The undersigned was present from 22.40.’ So you've written that you were there yourself." },
          { who: "kessler", t: "Most men would write that they had been informed. It keeps them a little further away from the cellar." },
        ], go: "nine",
      },
      edited: {
        lines: [
          { who: "kessler", t: "You've written ‘information received’. Berlin is going to ask me from whom." },
          { who: "kessler", t: "I'll tell them it came from a reliable source. That means you. Congratulations." },
        ], go: "nine",
      },
      false: {
        lines: [
          { who: "kessler", t: "‘Agents of the West.’ They'll sign that in Berlin without reading the second page." },
          { who: "nar", t: "He reads the sentence over your shoulder a second time. You can hear him breathing through his nose." },
        ], go: "nine",
      },
      nine: {
        lines: [
          { who: "nar", t: "You type for an hour. The shots were at ten past one. After that you could hear him for about four minutes, and nobody went down to him.", if: he },
          { who: "nar", t: "You type for an hour. The shots were at ten past one. After that you could hear her for about four minutes, and nobody went down to her.", if: she },
          { who: "nar", t: "Field nine asks when he died. The doctor wrote ‘at once’. You were nearer than the doctor.", if: he },
          { who: "nar", t: "Field nine asks when she died. The doctor wrote ‘at once’. You were nearer than the doctor.", if: she },
        ],
        opts: [
          { t: "Type ‘at once’.", flag: "diedOnce62", e: { g: 1, c: -2 },
            nr9: { p: "you", k: "nine", t: "1962. Field nine of your report, time of death: ‘at once’. You had heard about four minutes." }, go: "nineOnce" },
          { t: "Type the minutes.", flag: "diedMin62", e: { c: 2, d: 2 },
            nr9: { p: "you", k: "nine", t: "1962. Field nine of your report, time of death: ‘approximately four minutes after the shots’." }, go: "nineMin" },
          { t: "Leave it open.", flag: "diedOpen62",
            nr9: { p: "you", k: "nine", t: "1962. Field nine of your report, time of death: left open." }, go: "nineOpen" },
        ],
      },
      nineOnce: {
        lines: [
          { who: "nar", t: "You type: at once. The two words fit into the box exactly." },
          { who: "kessler", t: "That is what the family will be told as well. It's the kinder way." },
        ], go: "pencil",
      },
      nineMin: {
        lines: [
          { who: "nar", t: "You type: approximately four minutes after the shots. The keys are very loud in the empty building." },
          { who: "kessler", t: "Then somebody in Berlin will ask who was listening for four minutes. I hope that he never asks you." },
        ], go: "pencil",
      },
      nineOpen: {
        lines: [
          { who: "nar", t: "Now there are two empty boxes on the page, one above the other." },
          { who: "kessler", t: "Berlin will fill in that one for you. They have the doctor's note." },
        ], go: "pencil",
      },
      pencil: {
        lines: [
          { who: "nar", t: "Kessler pulls the sheet out of the machine himself. He reads your report twice, which he never does. Then he takes a pencil out of his pocket." },
          { who: "nar", t: "You have kept him out of it. Nowhere in the report does it say that he was in flat 3 on Friday night, just as he asked.", if: S => S.flags?.kesslerTold62 && !S.flags?.brauerKessler62 },
          { who: "nar", t: "You have typed ‘The Dienststelle was informed’. Next to that he now writes a time: 00.40.",
            nr9: { p: "kessler", k: "0040", t: "1962. 00.40: his time, in your report. He has not said why." },
            note: { k: "n62time", txt: "16.9.62: Kessler pencilled ‘00.40’ into your report. The minute he let himself into flat 3." } },
          { who: "nar", t: "You never put a time there. And 00.40 was the minute when he let himself into flat 3.", tone: "cut" },
          { who: "nar", t: "You told Brauer that nobody else was there. With that time in it, your own report says something different.", if: S => S.flags?.brauerLie62 },
          { who: "kessler", t: "Twenty to one. You told the lieutenant, so now the report says the same.", if: S => S.flags?.brauerKessler62 },
          { who: "kessler", t: "Berlin likes to see a time in a report. This one is as good as any other." },
          // Eerlijk mysterie: in elke save een kantlijn over iets wat hij niet van jou kan hebben
          { who: "nar", t: "In the margin he has also written, very small: ‘Window 23.15 to 23.40?’ You never reported that, and at that hour he wasn't there yet.", if: S => S.own?.keeper === "kessler",
            note: { k: "n62margin", txt: "16.9.62: Kessler's margin note on your report: ‘Window 23.15 to 23.40?’ You never wrote it. He arrived at 00.40." } },
          { who: "nar", t: "In the margin he has also written, very small: ‘Stopwatch, 23.50?’ You never reported that, and at that hour he wasn't there yet.", if: S => S.own?.keeper !== "kessler",
            note: { k: "n62margin", txt: "16.9.62: Kessler's margin note on your report: ‘Stopwatch, 23.50?’ You never wrote it. He arrived at 00.40." } },
        ],
        clock: 12, silent: "sign",
        opts: [
          { v: "nachfragen", t: "Ask about 00.40.", say: "I didn't put a time there. Why did you write 00.40?", bond: { kessler: -1 }, go: "ask" },
          { t: "Sign it.", say: "Where do I have to sign?", bond: { kessler: 1 }, go: "sign" },
        ],
      },
      ask: {
        lines: [
          { who: "kessler", t: "It's only pencil. If Berlin doesn't like it, they can rub it out." },
          { who: "nar", t: "He lays the pencil down and turns the report round, so that you can reach the line for the signature." },
        ], go: "sign",
      },
      sign: {
        lines: [
          { who: "nar", t: "You sign all three copies. The top one goes to Berlin with Leutnant Brauer, and the second one goes into the file." },
          { who: "nar", t: "Kessler folds the third copy in four and puts it in the inside pocket of his jacket. He doesn't say what it is for.",
            note: { k: "n62third", txt: "16.9.62: Kessler kept the third carbon of your report. Inside pocket." } },
          { who: "kessler", t: "Now go home. Your wife hasn't slept since Friday either, and she wasn't even on duty." },
          { who: "nar", t: "Field eight was still open when you signed. Nobody will ever send the report back to you because of it." },
        ],
        // versie onthouden via vlag uit de eerste keuze (zwijgen = de bruikbare versie)
        opts: [
          { t: "Go home.", if: S => S.flags?.rep62t, end: "true" },
          { t: "Go home.", if: S => S.flags?.rep62f, end: "false" },
          { t: "Go home.", if: S => !S.flags?.rep62t && !S.flags?.rep62f, end: "edited" },
        ],
      },
    },
  },
};
