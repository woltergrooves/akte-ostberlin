// ===================== Hoofdlijn 2.0 · Akte I · scripts writers' room (zie AKTE1-WR.md) =====================
import { botched, done4, form4, filled, found, heard } from "./acties.js";   // V4: uitkomst van de handeling vóór dit gesprek
// Concept: nog niet geïmporteerd. Formaat als talks.js, plus `ends` (concept voor het kaartje) en `nr9`.
// Hele zinnen, regels 60–140 tekens (WRITERS-ROOM.md). Opties ≤ 5 woorden, werkwoord voorop.

// V1: wat er op de foto staat die bij je rapport zat, of null als je hem niet hebt meegestuurd
const sent61 = S => { const p = S.tunnel?.pic61; return p && p !== "none" && !S.flags?.film61out && !S.flags?.pic61kept ? p : null; };

export const TALKS1 = {
  // ── 1 · 13 augustus 1961 · Bernauer Straße · Thomas ─────────────────────────────
  line61: {
    cast: { thomas: { n: "Thomas", fig: "fig_burger", key: 0xffc98a } },
    ends: {
      rep:   { e: { g: 3, c: -6 }, flag: "thomasNamed61", r: "The man in the light coat writes it down and thanks you. Thomas is too far away to hear it. In your own report it says: ‘Student T., sympathetic to provocateurs.’ You leave out that he is your brother, because the form has no box for brothers." },
      home:  { e: { fam: 2, d: 1 }, r: "Thomas stops halfway to the door and stares at you. Then he goes, and he looks back twice. The suitcase reaches the pavement without him. The man in the light coat has heard the word ‘mother’, and he is smiling." },
      stand: { e: { c: 4, d: 4 }, flag: "thomasCrowd61", r: "For one minute your brother leans against that front door like a man waiting for a tram. By the time they push him aside, the suitcase is on the pavement and somebody in the West is applauding. On the tram home neither of you says a word." },
    },
    start: "line",
    nodes: {
      line: {
        lines: [
          { who: "nar", t: "It is Sunday morning. Since last night there has been barbed wire right across Berlin. Here the houses are in the East, but the pavement in front of them is in the West.", cam: "poi:house" },
          { who: "nar", t: "A policeman is guarding the front door, so that nobody can walk out. Three floors above his head a woman is letting her suitcase down on a washing line.", cam: "poi:window" },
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
          { who: "thomas", t: "You're not saying anything. You never do, when it matters." },
        ], go: "here",
      },
      distract: {
        lines: [
          { who: "nar", t: "You show the policeman your card and ask him for a light. He is about nineteen. His hand is shaking so much that he needs three matches.", cam: "poi:cop", ev: "lower" },
          { who: "nar", t: "Behind his back the suitcase comes down a whole floor. When you return, Thomas looks at you as if he had never met you before.", cam: "poi:case" },
          { who: "thomas", t: "You've just helped her. I saw you do it. What are you going to write about that in your report?" },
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
          { t: "‘Your brother.’", say: "I'm your brother. That's why I'm telling you to be careful.", bond: { thomas: 1 }, go: "rope" },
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
          { who: "thomas", t: "You've had that uniform for a few months, and I've been your brother for twenty-one years. But all right, I'll remember it." },
        ], go: "rope",
      },
      threat: {
        lines: [
          { who: "thomas", t: "Yes, Herr Leutnant! At once, Herr Leutnant!", tone: "cut" },
          { who: "nar", t: "He says it so loudly that the people next to you move away. Nobody wants to stand beside a Leutnant today." },
          { who: "thomas", t: "Did you see that? One word from me, and you're all alone in the middle of a crowd. Is that what you wanted to be?" },
        ], go: "rope",
      },
      rope: {
        lines: [
          { who: "nar", t: "Then the washing line jerks. The suitcase hits the drainpipe and bursts open, and a child's shoe falls on the pavement, right in front of the policeman.", tone: "cut", cam: "poi:shoe", ev: "drop" },
          { who: "nar", t: "He looks up and sees the woman. He shouts for the two men on the corner, and they start to run.", cam: "poi:men", ev: "see" },
          { who: "thomas", t: "They need twenty seconds to that door, or twenty-five if they hold on to their caps. If somebody leans against it, they need a minute.", note: { k: "n61sums", txt: "Thomas times everything. From the corner to the door: ‘twenty seconds, twenty-five if they hold on to their caps’." } },
          { who: "thomas", t: "One minute is enough for her. I'm going over there now. You don't have to help me. You only have to not see me.", tone: "whisper" },
          { who: "nar", t: "He is already walking. Beside you stands a man in a light coat, with a notebook just like yours. ‘That young man over there,’ he says. ‘Do you know him, Genosse?’", tone: "shake", cam: "mcu", on: "coat", enter: "coat", exit: "thomas", focus: "coat" },
        ],
        clock: 14, silent: "ropeSilent",
        opts: [
          { v: "melden", t: "Tell him who it is.", say: "He's a student, Genosse. His name begins with a T.", end: "rep" },
          { v: "luegen", t: "Say you don't know him.", say: "I've never seen him before. I think he's waiting for a tram.", end: "stand" },
          { t: "Call Thomas back.", say: "Thomas! Come home. Mother has made soup.", end: "home" },
        ],
      },
      ropeSilent: {
        lines: [
          { who: "nar", t: "You don't answer him. The man in the light coat waits for a moment, and then he writes something down all the same." },
        ], end: "stand",
      },
    },
  },

  // ── 2 · augustus 1961 · Kreisdienststelle · Kessler ─────────────────────────────
  // Na line61. Twee keuzes: wat je over de naam zegt (als Thomas erin staat), en wat je schrapt.
  lunch61: {
    cast: { kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 } },
    ends: {
      names: { e: { c: 3, g: -1 }, flag: "cutNames61", r: "Your report is two pages long and has no names in it. Kessler signs it. ‘Now Berlin will think that the whole street is one man,’ he says." },
      adj:   { e: { g: 2 }, flag: "cutAdj61", r: "Your report is two pages long, with forty names and not one adjective. Kessler signs it without reading the names. Somebody in Berlin will read them." },
    },
    start: "desk",
    nodes: {
      desk: {
        lines: [
          { who: "nar", t: "Your chief, Hauptmann Kessler, reads your report standing up, the way other men read a menu." },
          { who: "kessler", t: "Your cover sheet was right in every box. I read it twice, because I'm not used to that.", if: filled("mood61") },
          { who: "kessler", t: "Under ‘Mood’ you've put the wrong word. They were waiting. I had that from three other people.", if: botched("mood61", "Mood") },
          { who: "kessler", t: "You've written four pages. The people in Berlin only read two before they go to lunch." },
          { who: "kessler", t: "So make sure they can finish it before lunch. After lunch they don't read anything at all." },
          { who: "kessler", t: "There are forty names in here, and twice as many adjectives. This is a report, not a speech at a wedding.", if: S => !S.flags?.thomasNamed61 },
          { who: "kessler", t: "And here it says: ‘Student T., sympathetic to provocateurs.’ You've only given me an initial.", if: S => S.flags?.thomasNamed61 },
          { who: "kessler", t: "It's your own initial as well, I notice. I don't mind a coincidence, as long as it's in writing.", tone: "calm", if: S => S.flags?.thomasNamed61 },
          // V1: de foto van 13 augustus, als je die hebt meegestuurd
          { who: "kessler", t: "The photograph is good. We counted the windows and went up. The flat was empty, and the bed was still made.", if: S => sent61(S) === "window" },
          { who: "kessler", t: "And you have photographed our own policeman. He looks frightened. He has been given a different door, a long way from here.", if: S => sent61(S) === "door" },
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
          { who: "kessler", t: "You're not answering. Then I'll go on assuming what I assumed. Please don't make me do it twice.", if: S => S.flags?.thomasNamed61 },
          { who: "kessler", t: "You have nothing to add. Good. A short report has no room for anybody's explanations.", if: S => !S.flags?.thomasNamed61 },
          { who: "nar", t: "He folds the page in such a way that the line about Student T. disappears into the crease.", if: S => S.flags?.thomasNamed61 },
        ], go: "key",
      },
      named: {
        lines: [
          { who: "kessler", t: "So he's your brother. I'm glad you told me. It's better than if I had found out by myself." },
          { who: "kessler", t: "Keep him out of your next report, and I'll see to it that he stays out of this one." },
        ], go: "key",
      },
      cousin: {
        lines: [
          { who: "kessler", t: "He's your cousin, you say. Then I expect he has the same nose as you." },
          { who: "nar", t: "He writes something small on his blotter, and then turns the blotter over so that you can't read it." },
        ], go: "key",
      },
      key: {
        lines: [
          { who: "nar", t: "He opens the bottom drawer of his desk. There is a bottle of Nordhäuser in it, lying on its back like a patient." },
          { who: "kessler", t: "This drawer is always locked. I'm giving you a key to it, for Fridays and for emergencies." },
          { who: "kessler", t: "Most of our emergencies happen on a Friday. Nobody has ever found out why." },
          { who: "nar", t: "He gives you a small brass key on a loop of string.", note: { k: "n61key", txt: "Kessler, Aug 1961: gave you the key to his bottom drawer. ‘Fridays and emergencies.’" } },
          { who: "nar", t: "Then he picks up your report again and pencils a time on the first page: 16.20.",
            note: { k: "n61time", txt: "Kessler, Aug 1961, pencilled ‘16.20’ on your report. ‘Berlin likes a time.’" } },
          { who: "kessler", t: "Berlin likes to see a time in a report. It doesn't much matter which time, as long as it's exact." },
          { who: "nar", t: "In the margin he has also written ‘Tuesday?’ That is odd, because you never reported anything about a Tuesday.", if: S => S.own?.keeper === "kessler" },
          { who: "kessler", t: "By the way, we've had a letter from a Herr Pohl. He says the number 46 tram was eleven minutes late, and that you were on it." },
          { who: "nar", t: "He shows you the letter. It was typed on an old Olympia from before the war, and every small ‘e’ sits a little above the line.", if: S => S.own?.keeper === "pohl",
            note: { k: "n61olympia", txt: "Pohl's letter to the Kreisdienststelle, typed on an Olympia: the small e jumps above the line." } },
          { who: "nar", t: "He shows you the letter. It was typed on an old Olympia from before the war. The letters are heavy and perfectly straight.", if: S => S.own?.keeper !== "pohl",
            note: { k: "n61olympia", txt: "Pohl's letter to the Kreisdienststelle, typed on an Olympia: heavy, straight type." } },
          { who: "kessler", t: "He writes to everybody. At the tram company they keep a separate drawer just for his letters." },
          { who: "kessler", t: "Now, make two pages out of this. You can use my typewriter, because yours has no ribbon." },
          { who: "nar", t: "You sit down at his Optima. When you type, you notice that the small ‘e’ sits a hair above the line.", if: S => S.own?.keeper === "kessler",
            note: { k: "n61optima", txt: "Kessler's Optima: the small e sits a hair above the line." } },
          { who: "nar", t: "You sit down at his Optima. It is loud and clean, and every letter lands exactly where it should.", if: S => S.own?.keeper !== "kessler",
            note: { k: "n61optima", txt: "Kessler's Optima: clean type, nothing out of line." } },
          { who: "kessler", t: "You can give Berlin the names or you can give them the adjectives. There isn't room for both." },
        ],
        clock: 12, silent: "adjSilent",
        opts: [
          { t: "Cut the names.", say: "Then I'll take out the names. I'll write about the street and not about the people.", end: "names" },
          { t: "Cut the adjectives.", say: "Then I'll take out the adjectives. Berlin can make up its own.", end: "adj" },
        ],
      },
      adjSilent: {
        lines: [
          { who: "kessler", t: "If you can't decide, take out the adjectives. Berlin files people by name. Adjectives are for the newspapers." },
        ], end: "adj",
      },
    },
  },

  // ── 4 · 24 september 1961 · ontruiming Bernauer Straße · Frau Riedel, Gerd ──────────
  // 3D: vrachtwagens, meubels. Jij hebt het formulier. De keuze bepaalt wie er in flat 3 komt te wonen.
  moving61: {
    cast: {
      riedel: { n: "Frau Riedel", fig: "fig_vrouw", key: 0xe8d8f0 },
      vp: { n: "Wachtmeister", fig: "fig_vopo", key: 0xc8d8b0 },
      gerd: { n: "Gerd", fig: "fig_arbeider", key: 0xffe0a0 },
      ziegler: { n: "Frau Ziegler", fig: "fig_burgeres", key: 0xf0e0c8 },
    },
    ends: {
      pos:   { e: { d: 2, c: 2 }, flag: "riedelFlat3", r: "‘Attitude: positive.’ She is given flat 3, across the road from number nine. From there she can see your window very well." },
      hos:   { e: { g: 3, c: -3 }, flag: "riedelHostile", r: "‘Attitude: hostile.’ She is sent to a single room in Weißensee. Flat 3, across from number nine, was meant for her. It stays empty, and its window stays dark." },
      blank: { e: { g: -2 }, flag: "riedelBlank", r: "Kessler sends the form back to you with ‘Attitude?’ written on it in green ink. By then she has moved in with her niece. The flat that was meant for her, flat 3, stays empty." },
    },
    start: "form",
    nodes: {
      form: {
        lines: [
          { who: "nar", t: "It is 24 September. Everybody in Bernauer Straße who can reach the West by jumping out of a window has to move. There are two lorries for forty-one households." },
          { who: "nar", t: "You have a form to fill in for each of them. It asks for their name, their rooms, their furniture and their political attitude." },
          { who: "riedel", t: "My name is Martha Riedel, and I've lived here since 1911. You can put that down before anything else." },
          { who: "vp", t: "The lorry leaves at ten o'clock, Grandmother. It'll leave with your sideboard or without it." },
          { who: "riedel", t: "You've been in my wardrobe, young man. That line is for the washing. I have a great deal of washing.", if: found("riedel61", "wardrobe") },
          { who: "riedel", t: "You've seen the soup. It was meant to last until Wednesday. Do sit down and have some, there's no sense in moving soup.", if: found("riedel61", "kitchen") },
          { who: "riedel", t: "And the stove has to stay behind? Then I'm staying here with the stove." },
        ],
        clock: 12, silent: "lorry",
        opts: [
          { v: "nachfragen", t: "Ask about the stove.", say: "What is so special about the stove, Frau Riedel?", go: "stove" },
          { t: "Carry the sideboard.", say: "Take the other end of the sideboard, Wachtmeister. We'll carry it down.", bond: { riedel: 1 }, go: "carry" },
          { v: "drohen", t: "Hurry her along.", say: "The lorry leaves at ten, Frau Riedel, and you have to be on it.", e: { c: -2 }, go: "lorry" },
        ],
      },
      stove: {
        lines: [
          { who: "riedel", t: "My husband built it with his own hands in 1926. He chose the green tiles himself." },
          { who: "riedel", t: "When I stood at it, I could see the cemetery through the kitchen window. That's where he is now.", tone: "whisper" },
          { who: "riedel", t: "They say I might be sent to Weißensee. I'd be looking out at a gasworks there." },
        ], go: "ziegler",
      },
      carry: {
        lines: [
          { who: "nar", t: "Students in blue FDJ shirts are carrying the wardrobes. You and the policeman take the sideboard down three floors on a strap." },
          { who: "vp", t: "Do count the sideboards, Genosse. Somebody is bound to ask us how many there were." },
        ], go: "ziegler",
      },
      lorry: {
        lines: [
          { who: "riedel", t: "At ten o'clock. Yes, I heard him." },
          { who: "riedel", t: "They gave me ten minutes to pack in 1945 as well. I know how it's done." },
        ], go: "ziegler",
      },
      // B5a: de kanarie (was zijmissie `canary`), op hetzelfde trottoir
      ziegler: {
        lines: [
          { who: "nar", t: "A second lorry is standing on the pavement. An old woman is sitting in the back of it with a birdcage on her knees." },
          { who: "ziegler", t: "I'm Frau Ziegler, from the ground floor. I've lived here for forty years, and now they've given me a room in Treptow." },
          { who: "ziegler", t: "They told me the window looks out on a wall. It's a different wall, at least." },
          { who: "nar", t: "There is a canary in the cage. It usually sings all day, she says, but this morning it won't." },
        ],
        opts: [
          { t: "Carry her mattress.", say: "Let me carry that mattress for you, Frau Ziegler.", e: { c: 2, fam: 1 }, go: "z1" },
          { v: "notieren", t: "Note the remark.", say: "Would you say that again, Frau Ziegler? I need it for the form.", e: { g: 2, c: -4 }, flag: "zieglerNoted", go: "z2" },
          { t: "Give the driver cigarettes.", say: "Have a cigarette. And please take the corners gently.", e: { c: 1, d: 1 }, go: "z3" },
        ],
      },
      z1: { lines: [{ who: "ziegler", t: "Thank you. My bed stood by the window, you know. It stood there from 1921 until this morning." }], go: "light" },
      z2: { lines: [{ who: "nar", t: "You write: ‘Hostile remark by an elderly citizen during resettlement.’ It is only three lines, but the card will be kept longer than she will live." }], go: "light" },
      z3: { lines: [{ who: "nar", t: "The driver lights one and nods. As the lorry pulls away from the kerb, the canary begins to sing." }], go: "light" },
      light: {
        lines: [
          { who: "nar", t: "Back in the hall, a man in a work jacket is standing at the meter cupboard with a pair of pliers in his hand." },
          { who: "gerd", t: "I'm cutting off the power at ten. If she still wants to argue after that, she can do it in the dark." },
          { who: "gerd", t: "Oh, you're Thomas's brother. We only ever seem to meet where it's dark.", if: S => S.flags?.gerdMet61 },
          { who: "gerd", t: "People stop arguing once the lights are out. It works in every house.", if: S => !S.flags?.gerdMet61,
            note: { k: "n61meter", txt: "24.9.61: an electrician cut the power at the Riedel house. Hands smelling of solder." } },
          { who: "riedel", t: "The Krauses got a flat with a view. They'd been given a very good attitude on their form, too." },
          { who: "vp", t: "Only reliable people are allowed to live this close to the border. What you write in that box decides whether she is one of them." },
        ],
        clock: 14, silent: "blankSilent",
        opts: [
          { v: "luegen", t: "Write ‘positive’.", say: "I'll put down ‘positive’. You've been very cooperative, Frau Riedel.", end: "pos" },
          { v: "melden", t: "Write ‘hostile’.", say: "I have to write down what I see, Frau Riedel.", end: "hos" },
          { t: "Leave it blank.", say: "I'll leave that box empty. Somebody else can fill it in.", end: "blank" },
        ],
      },
      blankSilent: {
        lines: [
          { who: "riedel", t: "You haven't written anything in the box. Well, I suppose that's an attitude too." },
        ], end: "blank",
      },
    },
  },

  // ── 5 · oktober 1961 · Zum Hufeisen, sluitingstijd · Thomas ──────────────────────────
  // Na het afluisteren (3D). Eindigt op de drie keuzes van t3.
  hufeisen61: {
    cast: { thomas: { n: "Thomas", fig: "fig_burger", key: 0xffc98a } },
    ends: {
      file: { e: { g: 6, c: -8 }, flag: "kellerFile", r: "You open a file on the three men. It gets a number, and it gets the name of an insect: „Kellerassel“, the woodlouse. Kessler likes it. ‘They live under stones,’ he says." },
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
          { who: "thomas", t: "You're not saying anything, as usual. Then I'll have to do your half of the conversation as well." },
        ], go: "sand",
      },
      deny: {
        lines: [
          { who: "thomas", t: "You live in Kollwitzstraße, and this is Dimitroffstraße.", tone: "calm" },
          { who: "thomas", t: "Besides, you've been walking past this pub for an hour and a half." },
          { who: "thomas", t: "I never know whether you're a good liar or a bad one. Tonight you're a bad one." },
        ], go: "sand",
      },
      admit: {
        lines: [
          { who: "thomas", t: "That was a straight answer. You should write that down, because it doesn't happen often." },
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
          { who: "thomas", t: "Four hundred! Do write that down. Nobody is afraid of conspirators who can't count." },
        ], go: "choice",
      },
      noSum: {
        lines: [
          { who: "thomas", t: "You don't want to do my homework. Then go home and do your own.", tone: "cut" },
        ], go: "choice",
      },
      choice: {
        lines: [
          { who: "nar", t: "The rain drips from the awning between the two of you. He waits to hear what you are going to do about tonight." },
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
          { who: "thomas", t: "You won't tell me. Then I'll expect the worst, and perhaps you'll surprise me." },
          { who: "nar", t: "He turns up his collar and walks away. You still have to write something about tonight." },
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
          { who: "katrin", t: "I watched you through the window for five minutes before I came in. You were writing on your cuff. Nobody orders coffee with that face.", if: heard("pool61") },
          { who: "katrin", t: "If they can't spell it, they can't cook it either. I've never known that to be wrong.", note: { k: "n61pencil", txt: "Katrin corrects spelling in pencil. Menus, letters. Even yours." } },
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
          { who: "katrin", t: "So it's a secret. Then I'll be annoyed with you all week, just to be safe." },
        ], go: "pool",
      },
      why: {
        lines: [
          { who: "katrin", t: "Because you never tell me anything. One of us ought to own a calendar." },
        ], go: "pool",
      },
      pool: {
        lines: [
          { who: "katrin", t: "A man came to see us in the typing pool on Tuesday. He was very polite, and he wore a grey coat." },
          { who: "katrin", t: "He knew the address of my aunt in Hanover, and I hadn't given it to him.", tone: "calm",
            note: { k: "n61grey", txt: "Katrin, Oct 1961: a man in a grey coat came to the typing pool. He knew her aunt's address in Hanover." } },
          { who: "katrin", t: "Then he asked about you. He wanted to know whether you drink, and after that whether I do." },
          { who: "katrin", t: "I'm not asking you who sent him. I only want you to know that I can work it out." },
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
      law:  { e: { g: 3, fam: -4 }, flag: "gerdServed", r: "The army examines Gerd in spring and calls him up in autumn. By Christmas they have sent him home again. Some say it was his back and some say his heart, but nobody tells you." },
      gi:   { e: { g: 6, c: -10 }, flag: "gerdGI", r: "He signs the paper at your kitchen table and chooses a cover name: ‘Sicherung’. ‘It means a fuse,’ he says, and he doesn't laugh." },
    },
    start: "table",
    nodes: {
      table: {
        lines: [
          { who: "nar", t: "It is late January, and you are in your kitchen. For the last four days there has been a new law: every young man now has to serve in the army." },
          { who: "nar", t: "Katrin is at the other end of the table, typing the guest list for your wedding on the third of February. She types very fast and listens to everything." },
          // Thomas vrij
          { who: "nar", t: "Thomas is sitting at your table with his coat on, because the stove is out. He has drawn a better stove on the oilcloth.", if: S => !S.flags?.thomasRep61 },
          { who: "thomas", t: "They're calling up every man between eighteen and twenty-six, for eighteen months.", if: S => !S.flags?.thomasRep61 },
          { who: "thomas", t: "My friend Gerd is twenty-three, so he's right in the middle of it. Gerd is always right in the middle of it.", if: S => !S.flags?.thomasRep61 },
          { who: "thomas", t: "His mother can't get out of bed by herself, and he's the only one who can lift her. If he goes, she's alone.", if: S => !S.flags?.thomasRep61 },
          { who: "thomas", t: "You had his name on a list today, didn't you? There's ink on your thumb, the purple kind.", if: S => !!form4("muster62")(S) && !S.flags?.thomasRep61 },
          { who: "thomas", t: "You could speak to the district council for him. It would only take one word from you.", tone: "calm", if: S => !S.flags?.thomasRep61 },
          // Thomas in Rummelsburg: Gerd komt zelf
          { who: "nar", t: "Gerd Mahlow is standing in your doorway. He is holding his cap in both hands.", if: S => S.flags?.thomasRep61 },
          { who: "gerd", t: "Thomas would have come himself, but he's still in prison. He has four more months to go.", if: S => S.flags?.thomasRep61 },
          { who: "gerd", t: "It's about the army. My mother can't get up by herself, so I lift her out of bed every morning and back in every night.", if: S => S.flags?.thomasRep61 },
          { who: "gerd", t: "You'll have had my name on a list today. There's ink on your thumb, the purple kind.", if: S => !!form4("muster62")(S) && !!S.flags?.thomasRep61 },
          { who: "gerd", t: "If you spoke to the district council for me, they'd let me stay at home. That's all I'm asking.", if: S => S.flags?.thomasRep61 },
        ],
        clock: 12, silent: "quiet",
        opts: [
          { v: "nachfragen", t: "Ask about his mother.", say: "What is wrong with his mother?", go: "mother" },
          { v: "nachfragen", t: "Ask why you.", say: "Why are you asking me? I'm not family.", go: "whyMe" },
        ],
      },
      quiet: {
        lines: [
          { who: "thomas", t: "You're working out what it would cost you. Go on, then, but do it out loud.", if: S => !S.flags?.thomasRep61 },
          { who: "gerd", t: "Take your time. My mother isn't going anywhere.", if: S => S.flags?.thomasRep61 },
        ], go: "mother",
      },
      mother: {
        lines: [
          { who: "thomas", t: "It's her legs. They've been bad since the winter of 1947. You can ask at the Poliklinik if you don't believe me.", if: S => !S.flags?.thomasRep61 },
          { who: "thomas", t: "She weighs sixty-five kilos, and they live on the third floor without a lift. He carries her twice a day.", if: S => !S.flags?.thomasRep61,
            note: { k: "n62mother", txt: "Jan 1962: Gerd Mahlow's mother is bedridden. He carries her. Thomas asks for a deferment." } },
          { who: "gerd", t: "It's her legs. They've been bad since the winter of 1947. The Poliklinik has given me a paper about it.", if: S => S.flags?.thomasRep61,
            note: { k: "n62mother", txt: "Jan 1962: Gerd Mahlow's mother is bedridden. He came himself to ask for a deferment." } },
        ], go: "ask",
      },
      whyMe: {
        lines: [
          { who: "thomas", t: "Because you're the only person we know who has an official stamp.", if: S => !S.flags?.thomasRep61 },
          { who: "thomas", t: "Don't look at me like that. I'm not asking you to lie for him. I'm only asking you to sign.", if: S => !S.flags?.thomasRep61 },
          { who: "gerd", t: "Thomas told me you'd say no. Then he thought about it, and he told me you'd say yes.", if: S => S.flags?.thomasRep61 },
          { who: "gerd", t: "In the end he said I should just ask you. He's usually right about these things.", if: S => S.flags?.thomasRep61 },
        ], go: "ask",
      },
      ask: {
        lines: [
          { who: "nar", t: "The form is already on the table. It is called ‘Request for deferment’, and it has a box for the person who confirms the hardship." },
          { who: "nar", t: "Box seven asks for the grounds for the request. Box eight asks for the grounds for those grounds." },
          { who: "nar", t: "Box nine is for the person who confirms the hardship. It is still empty, and it could be you." },
          { who: "gerd", t: "If your people want something from me in return, I've got two good hands. They only have to ask.", if: S => S.flags?.thomasRep61 },
          { who: "thomas", t: "If your people want something from him in return, they'll ask him for it. They always do.", if: S => !S.flags?.thomasRep61 },
          { who: "nar", t: "At the end of the table the typing has stopped. Katrin has her hands in her lap and is looking at the form, not at you." },
          { who: "nar", t: "You wrote it on the list yourself this afternoon, under ‘Remarks’: sole carer of his mother. So the office already knows that it is true.", if: filled("muster62", "Mahlow, G.: remarks") },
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
          { who: "katrin", t: "Then it's a favour, and I'm glad. Gerd is on the guest list already, so he'll have to bring us a proper present." },
        ], end: "sign",
      },
      lawK: {
        lines: [
          { who: "nar", t: "Nobody says anything for a while. Then Katrin starts typing again, a little more slowly than before." },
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
  // Na de ceremonie (3D: cadeaus openen). Alle vier de kandidaten in één kamer, elk een zaadje.
  // Thomas is getuige, of (thomasRep61) een lege stoel en een brief via de censor.
  wedding62: {
    cast: {
      katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff },
      kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 },
      pohl: { n: "Herr Pohl", fig: "fig_burger", key: 0xd9cfa8 },
      gerd: { n: "Gerd", fig: "fig_arbeider", key: 0xffe0a0 },
      thomas: { n: "Thomas", fig: "fig_burger", key: 0xffc98a },
    },
    ends: {
      read:   { e: { fam: 3, g: -2 }, flag: "telegramRead62", r: "You read it out: ‘From Hanover, with love.’ At first nobody dares to clap, and then everybody does. Kessler claps the longest." },
      katrin: { e: { fam: 2, c: 1 }, bond: { katrin: 1 }, flag: "telegramKatrin62", r: "Katrin reads it aloud herself, in the voice she uses for dictation. Then she corrects the spelling of ‘congratulations’ with her pencil." },
      pocket: { e: { g: 3, fam: -3 }, bond: { katrin: -1 }, flag: "telegramKessler62", r: "At the cloakroom you give the telegram to Kessler, and he slips it into the lining of his hat. Katrin has seen it. She doesn't say so." },
    },
    start: "after",
    nodes: {
      after: {
        lines: [
          { who: "nar", t: "It is early February, and you and Katrin have just been married. The registry office has a rubber plant, a plaster bust and eleven chairs." },
          { who: "nar", t: "The registrar read out the official passage about building socialism together twice, because he lost his place." },
          { who: "katrin", t: "He also misspelled my mother's maiden name in the register. I've corrected it for him, and this time I did it in ink." },
          { who: "katrin", t: "You had it right on the form, with the H. He copied it out wrongly all the same.", if: filled("standesamt62", "Maiden name of the bride's mother") },
          { who: "katrin", t: "You had it wrong on the form as well, so I can't even blame him. We've been married for four minutes.", if: botched("standesamt62", "Maiden name of the bride's mother") },
          { who: "katrin", t: "I typed the guest list myself, with three carbon copies. One was for us, and one was for the registry office…",
            note: { k: "n62carbon", txt: "Wedding, Feb 1962: Katrin typed the guest list herself, with three carbons." } },
          { who: "katrin", t: "…and the third one isn't where I left it. I've looked twice. Somebody must have taken it." },
          { who: "thomas", t: "Your witness is here and reporting for duty. There are fourteen guests and eleven chairs. Somebody must have planned that centrally.", if: S => !S.flags?.thomasRep61 },
          { who: "nar", t: "Thomas should have been your witness, but he is in prison. Your mother has put her handbag on his empty chair.", if: S => S.flags?.thomasRep61 },
          { who: "nar", t: "The registrar apologises to you. The form has no line for a witness who couldn't come.", if: S => S.flags?.thomasRep61 },
        ], go: "pohl",
      },
      pohl: {
        lines: [
          { who: "pohl", t: "My name is Pohl. I live in your house, at number twelve, on the ground floor left. The bride knows me already." },
          { who: "pohl", t: "I've brought you an alarm clock, a Ruhla. I thought it might help, because you were late on the eleventh, on the sixteenth, and again today." },
          { who: "nar", t: "He has wrapped it in last summer's railway timetable. The pages about the S-Bahn have been folded down at the corners.",
            note: { k: "n62clock", txt: "Wedding, Feb 1962: Pohl's present, an alarm clock, wrapped in a Reichsbahn timetable. He knew when you'd been late." } },
          { who: "pohl", t: "Do keep the wrapping paper. A timetable never goes out of date. It is only the trains that run late." },
        ], go: "gerd",
      },
      gerd: {
        lines: [
          { who: "nar", t: "The ceiling light flickers and goes out. When it comes back on, Gerd is standing on a chair with a hairpin between his teeth." },
          { who: "gerd", t: "It's only a loose contact. Every registry office has one. But nobody should have to get married in the dark." },
          { who: "gerd", t: "It was out for eleven seconds. That's long enough for somebody to change their mind.",
            note: { k: "n62light", txt: "Wedding, Feb 1962: Gerd fixed the light with a hairpin. ‘Eleven seconds, it was out.’" } },
          { who: "gerd", t: "And thank you for signing my form.", if: S => S.flags?.gerdOwes },
          { who: "nar", t: "He climbs down from the chair. He doesn't look at you once the whole time.", if: S => S.flags?.gerdGI },
        ], go: "kessler",
      },
      kessler: {
        lines: [
          { who: "nar", t: "Kessler arrives late. He is in civilian clothes, but he wears them as if they were a uniform." },
          { who: "kessler", t: "My compliments to the bride. I shall have to learn your new name. I've read the old one often enough." },
          { who: "kessler", t: "I've brought you a set of stainless steel cutlery. One knife is missing, but I've already sent in the form for it." },
          { who: "kessler", t: "And please give my regards to your aunt in Hanover. Podbielskistraße is such a lovely street.",
            note: { k: "n62aunt", txt: "Wedding, Feb 1962: Kessler named the street of Katrin's aunt in Hanover. Katrin never told him." } },
          { who: "katrin", t: "I never told you which street my aunt lives in.", tone: "cut" },
          { who: "kessler", t: "Nobody ever tells me anything, Frau Katrin. That's why I have to read so much.", tone: "calm" },
        ], go: "telegram",
      },
      telegram: {
        lines: [
          { who: "nar", t: "The registrar holds up three telegrams for the bridal couple. Two of them are from Pankow, and one is from Hanover." },
          { who: "nar", t: "It is the custom to read them aloud. But Hanover is in the West, and your chief is standing next to you." },
          { who: "kessler", t: "You go ahead and read whatever you like. I'm only here as a guest.", tone: "calm" },
          { who: "katrin", t: "That one is from my aunt. She'll have spelled ‘congratulations’ wrong, because she always does." },
        ],
        clock: 12, silent: "pocketSilent",
        opts: [
          { t: "Read it aloud.", say: "‘From Hanover, with love.’ Thank you very much, Tante Gerda!", end: "read" },
          { t: "Give it to Katrin.", say: "It's from your aunt, so you should read it.", end: "katrin" },
          { v: "melden", t: "Pocket it for Kessler.", say: "I'll read that one later.", end: "pocket" },
        ],
      },
      pocketSilent: {
        lines: [
          { who: "nar", t: "You say nothing. The registrar puts the telegram from Hanover at the bottom of the pile and reads out the other two." },
          { who: "nar", t: "Later, in the cloakroom, you find it in your coat pocket. You can't remember putting it there." },
        ], end: "pocket",
      },
    },
  },

  // ── 9 · augustus 1962 · nr. 9, keldergang · Herta Schulz ───────────────────────────────
  // Na het telefoontje over Fechter. Vóór het doorzoeken (3D, bestaat: search nr9/cellar).
  padlock62: {
    cast: { herta: { n: "Herta Schulz", fig: "fig_burgeres", key: 0xe0c8b0 } },
    ends: {
      gi:     { e: { g: 8, c: -10 }, flag: "hertaIM61", r: "She signs the paper on the lid of a coal bin and chooses the cover name ‘Schlüssel’, the key. Then she asks if she may keep the pencil." },
      key:    { e: { g: 2, c: -1 }, flag: "hertaKey62", r: "She fetches the bolt-cutters from behind the boiler. ‘Do bring them back,’ she says. ‘They belong to the building.’" },
      out:    { e: { c: 2, d: 2, g: -2 }, flag: "hertaOut62", r: "‘Then I haven't seen anything,’ she says. ‘I'm good at that. I've had a lot of practice.’" },
      praise: { e: { g: 4, c: -3 }, flag: "hertaPraised62", r: "She turns pink with pleasure. You write ‘reliable’ in her file. One day she will find out that you did." },
      forget: { e: { c: 3, d: 4, g: -3 }, flag: "hertaForget62", r: "‘Forget what?’ she says, and she is already sweeping again. Her broom goes past the door of cellar nine twice." },
    },
    start: "lock",
    nodes: {
      lock: {
        lines: [
          { who: "nar", t: "You are in the cellar of number nine. Three days ago a young man was shot at the border in Zimmerstraße. Down here there is a single light bulb." },
          { who: "nar", t: "Somebody has put a new padlock on the door of coal cellar nine. It is made of brass, it comes from the West, and the hasp has been oiled." },
          { who: "herta", t: "I'm Frau Schulz, the caretaker. I have a key to every door in this building, except for that one." },
          { who: "herta", t: "I wrote to your office about it, and now you've come. That's exactly how it ought to work.", if: S => S.flags?.hertaIM61 },
          { who: "herta", t: "So somebody wrote to you about it. It wasn't me, because I don't write letters.", if: S => !S.flags?.hertaIM61 },
          { who: "herta", t: "There are twelve cellars here, and I have a form for each of them. The form for cellar nine is filled in, but no family belongs to it." },
          { who: "herta", t: "And at night I can hear it under my bed. It sounds as if somebody is scraping.", tone: "whisper",
            note: { k: "n62mole", txt: "Aug 1962, nr. 9: new Western padlock on coal cellar 9 (empty flat). Herta hears digging at night." } },
        ],
        clock: 12, silent: "sweep",
        opts: [
          { v: "nachfragen", t: "Ask who has keys.", say: "Who else has a key to this passage?", go: "keys" },
          { v: "nachfragen", t: "Ask about the letter.", say: "What did it say in the letter?", if: S => !S.flags?.hertaIM61, go: "letter" },
          { v: "nachfragen", t: "Ask what she heard.", say: "On which nights was that, and what did you hear exactly?", if: S => S.flags?.hertaIM61, go: "heard" },
        ],
      },
      sweep: {
        lines: [
          { who: "herta", t: "You need to think. Then I'll do some sweeping. I always sweep when people are thinking." },
        ], go: "keys",
      },
      letter: {
        lines: [
          { who: "herta", t: "How should I know? It was sent to you and not to me. They only showed me the envelope." },
          { who: "herta", t: "It was written in pencil, in capital letters, like a child would do it. Or like somebody who doesn't want his handwriting to be known.",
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
          { who: "nar", t: "She has about forty keys on a ring. She goes through them with her thumb while she waits for you to decide." },
          { who: "herta", t: "You'll have to tell me what to do if I hear it again. Last time they told me it was moles.", if: S => !S.flags?.hertaIM61 },
          { who: "herta", t: "Should I write it down again? Or was it enough that I did it once?", if: S => S.flags?.hertaIM61 },
        ],
        clock: 14, silent: "keySilent",
        opts: [
          { v: "melden", t: "Recruit her.", say: "Please write it down every night from now on, and give it to us.", if: S => !S.flags?.hertaIM61, end: "gi" },
          { t: "Ask for bolt-cutters.", say: "I only need your bolt-cutters, Frau Schulz.", if: S => !S.flags?.hertaIM61, end: "key" },
          { t: "Tell her to forget it.", say: "It's only a padlock, Frau Schulz. You should go to bed.", if: S => !S.flags?.hertaIM61, end: "out" },
          { t: "Praise her report.", say: "You did exactly the right thing. Please keep writing to us.", if: S => S.flags?.hertaIM61, end: "praise" },
          { v: "luegen", t: "Call it a mistake.", say: "It's a mix-up at the housing administration. You can forget about it.", if: S => S.flags?.hertaIM61, end: "forget" },
        ],
      },
      keySilent: {
        lines: [
          { who: "nar", t: "You say nothing and fetch the bolt-cutters from behind the boiler. She notices that you already knew where they were." },
        ], end: "key",
      },
    },
  },

  // ── 10 · eind augustus 1962 · jouw flat · Thomas ───────────────────────────────────────
  // Na het doorzoeken. Eindigt op de drie keuzes van t5 (timesTrue / none / timesFalse).
  times62: {
    cast: {
      thomas: { n: "Thomas", fig: "fig_burger", key: 0xffc98a },
      katrin: { n: "Katrin", fig: "fig_vrouw", key: 0xd6f0ff },
    },
    ends: {
      true:  { e: { c: 6, d: 10 }, flag: "timesTrue", r: "Thomas learns the times by heart, and then he eats the cigarette paper with your handwriting on it. ‘An old habit,’ he says, although you have never seen him do it before." },
      none:  { e: { fam: -5, g: 2 }, flag: "timesNone", r: "‘Then you were never here tonight,’ Thomas says, although it is your own flat. He leaves the door open when he goes, and Katrin comes and shuts it." },
      false: { e: { g: 8, c: -12, fam: -6 }, flag: "timesFalse", r: "Thomas thanks you, and he really means it. The times on the paper are in your handwriting, and they are wrong. On the night he trusts them, Kessler's men will be waiting." },
    },
    start: "calm",
    nodes: {
      calm: {
        lines: [
          { who: "nar", t: "Thomas is standing at your window. He is very calm, and that worries you more than if he were angry." },
          { who: "nar", t: "He has lost weight since they locked him up in Rummelsburg. His jacket looks as if he had borrowed it from a bigger man.", if: S => S.flags?.thomasRep61 },
          { who: "thomas", t: "I was in there for eight months. I still can't sit down with my back to a door.", if: S => S.flags?.thomasRep61 },
          { who: "thomas", t: "Did you hear about the boy in Zimmerstraße? RIAS says he lay there for fifty minutes. Our radio says that he broke the law." },
          { who: "thomas", t: "Nobody went to help him, not from our side and not from theirs. They were all waiting for somebody to give the order." },
          { who: "thomas", t: "Somebody has been in the cellar at number nine. Everything down there has been moved by about an inch.", if: S => S.tunnel?.traces?.cellar },
          { who: "thomas", t: "Whoever it was must have got coal dust on his shoes. Yours are very clean tonight.", tone: "cut", if: S => S.tunnel?.traces?.cellar },
          { who: "thomas", t: "I came here to ask you for something tonight, and you won't like it." },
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
          { who: "thomas", t: "You know it already. I can see you looking at it, somewhere behind your eyes. You've had the log on your desk.", if: filled("patrol62", "First round after the relief") },
          { who: "thomas", t: "There are two men with one torch. Do they come past every twenty minutes, or every twenty-five? That's all I need.",
            note: { k: "n62patrol", txt: "Aug 1962: Thomas asked for the patrol times behind nr. 9. ‘Twenty minutes, or twenty-five?’" } },
          { who: "nar", t: "He puts a cigarette paper and a pencil on the table in front of you, not in front of himself." },
          { who: "thomas", t: "Write them down for me, in your own hand. A man doesn't write a lie that could put him in prison. That's how I'll know they're true." },
          { who: "nar", t: "The bedroom door is open a few centimetres. Katrin is standing behind it in her dressing gown. Thomas has seen her too, and he doesn't lower his voice." },
          { who: "katrin", t: "Don't mind me. I only came out for a glass of water, and I'm in no hurry.", tone: "calm" },
          { who: "katrin", t: "If that paper is ever found, it was written at my kitchen table. I'd just like you both to remember that." },
          { who: "thomas", t: "You're allowed to say no. But if you do, then never ask me anything again.", tone: "calm" },
        ],
        clock: 14, silent: "noSilent",
        opts: [
          { t: "Write the real times.", say: "They come past every twenty-two minutes, and they have one torch. The tall one smokes.", bond: { thomas: 1 },
            nr9: { p: "thomas", k: "times", t: "1962. You gave him the patrol times. The real ones." }, end: "true" },
          { v: "schweigen", t: "Refuse.", say: "No, Thomas. I can't give you that.", bond: { thomas: -1 }, end: "none" },
          { v: "luegen", t: "Write false times.", say: "They come past every twenty-five minutes. You can set your watch by them.",
            nr9: { p: "thomas", k: "times", t: "1962. You gave him patrol times. He wrote them on a cigarette paper." }, end: "false" },
        ],
      },
      noSilent: {
        lines: [
          { who: "thomas", t: "You've been silent for forty-one seconds. I think I'll have to take that as a no." },
        ], end: "none",
      },
    },
  },

  // ── 11 · zaterdag 15 september 1962 · flat 3 · de nacht (3D) ─────────────────────────
  // Vier korte scènes binnen de nacht-stap, op vaste tijden, in elke save. Elk zet een getuige
  // op de lijst van „Nr. 9“ (`wit`, nieuw veld → S.nr9.wit). Geen gesprek kiest het pad of de uitkomst:
  // dat doet de nacht zelf. 23.10 Katrin · 23.50 Pohl (straat) · 00.20 licht nr. 9 (Gerd, geen gesprek,
  // wel `wit: "gerd"`) · 00.40 Kessler.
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
          { who: "nar", t: "It is 23.10. Somebody gives two short knocks on the door and then stops. Only Katrin gives up that quickly." },
          { who: "katrin", t: "I've brought you some hot Muckefuck. I had to ask downstairs which of these windows was yours.",
            note: { k: "n62thermos", txt: "15.9.62, 23.10: Katrin brought a thermos to flat 3. She asked ‘downstairs’ which window." } },
          { who: "katrin", t: "Your mother has sent a boy round to us twice tonight to ask where you are. I told her that you were in a meeting." },
          { who: "riedel", t: "There's a clean cup in the kitchen, dear. It was my husband's, and he won't mind.", if: S => S.flags?.riedelFlat3 },
          { who: "katrin", t: "You can see the front door of number nine from here. I looked, just now. I'm not going to ask you why you're watching it.", if: S => S.own?.keeper === "katrin",
            note: { k: "n62door", txt: "15.9.62: Katrin, at the window of flat 3, said she could see the door of nr. 9. She had looked." } },
          { who: "katrin", t: "How long are you going to stay? I'm not asking you what you're doing here. I only want to know how long." },
        ],
        clock: 10, silent: "kSilent",
        opts: [
          { t: "Say: till morning.", say: "I'll be here until the morning. Go home and get some sleep.", end: "true" },
          { v: "luegen", t: "Say: an hour.", say: "I'll be another hour. Then I'll come home.", end: "lie" },
        ],
      },
      kSilent: {
        lines: [
          { who: "katrin", t: "You don't want to say. Then I'll count on the whole night.", tone: "calm" },
          { who: "nar", t: "She puts the thermos flask on the windowsill and goes. At six in the morning it will still be standing there." },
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
            note: { k: "n62watch", txt: "15.9.62, 23.50: Pohl in the street below flat 3 with a stopwatch. ‘The patrol. Twenty-two minutes.’" } },
          { who: "pohl", t: "It's twenty-two minutes, and not twenty-five. If somebody has been given the other figure, he has been given the wrong one.", if: S => S.flags?.timesFalse },
          { who: "nar", t: "Then he looks up at your window. Your room is dark, so he can't be sure that anybody is standing there." },
        ],
        clock: 8, silent: "hide",
        opts: [
          { t: "Step back from the glass.", end: "hide" },
          { t: "Wave him home.", go: "wave" },
        ],
      },
      hide: {
        lines: [ { who: "nar", t: "You step back from the glass. He clicks his stopwatch and walks on. After twelve paces you can't see him any more." } ],
        end: "hide",
      },
      wave: {
        lines: [ { who: "nar", t: "You wave to him to go home. He lifts his hat politely to the dark window." } ],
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
          { who: "nar", t: "It is Kessler, with his coat still on. He has his own key to flat 3, on a loop of string just like yours.",
            note: { k: "n62key", txt: "15.9.62, 00.40: Kessler let himself into flat 3 with his own key." } },
          { who: "kessler", t: "Don't get up. I happened to be passing by. I know, nobody ever just passes by here." },
          { who: "nar", t: "He comes and stands behind your chair, and he looks at the same front door that you are looking at." },
          { who: "kessler", t: "I see your wife has been here with coffee. She makes it very well, considering that it isn't coffee.", if: S => !S.flags?.riedelFlat3 },
          { who: "kessler", t: "Good evening, Frau Riedel. Please don't get up for me either.", if: S => S.flags?.riedelFlat3 },
        ],
        clock: 12, silent: "quiet",
        opts: [
          { v: "melden", t: "Tell him.", say: "There were lights on in number nine until midnight. I'll put what I saw in my report.", go: "tell" },
          { v: "nachfragen", t: "Ask why he came.", say: "Why have you come here tonight, Genosse Hauptmann?", go: "ask" },
        ],
      },
      quiet: {
        lines: [
          { who: "nar", t: "You say nothing, and he doesn't say anything either. At ten to one he leaves as quietly as he came." },
          { who: "nar", t: "On the stairs he coughs once, quite loudly, so that everybody in the house can hear that he is leaving." },
        ], end: "quiet",
      },
      tell: {
        lines: [
          { who: "kessler", t: "Do write down what you saw. But don't write down that I was here to ask you about it.",
            note: { k: "n62told", txt: "15.9.62, 00.40: you told Kessler what you saw. He said not to write that he asked." } },
          { who: "nar", t: "He leaves at ten to one. He doesn't lock the door behind him, although he has the key." },
        ], end: "tell",
      },
      ask: {
        lines: [
          { who: "kessler", t: "I couldn't sleep. I never sleep on the night before a report has to be finished." },
          { who: "kessler", t: "I mean your report, of course. I don't write any reports myself. I only sign them." },
        ], end: "ask",
      },
    },
  },

  // ── 11b · de trap van nr. 9 · Gerd (na de inval) ───────────────────────────────────
  // Vervangt de kaart t6stairs (gerdPassed / gerdHeld). Om 00.20 brandde het licht in het trappenhuis elf tellen.
  stairs62: {
    cast: { gerd: { n: "Gerd", fig: "fig_arbeider", key: 0xffe0a0 } },
    ends: {
      passed: { e: { c: 4, d: 6 }, bond: { gerd: 1 }, flag: "gerdPassed", r: "He goes down the stairs no faster than usual. At the front door he turns round as if he wants to thank you. Then he thinks better of it." },
      held:   { e: { g: 4, c: -6 }, bond: { gerd: -1 }, flag: "gerdHeld", r: "Two days later Gerd is back at home. At the prison in Hohenschönhausen somebody told him that you had put in a word for him. You hadn't." },
    },
    start: "stairs",
    nodes: {
      stairs: {
        lines: [
          { who: "nar", t: "You are on the stairs of number nine, and the light is off. On the landing above you somebody is breathing." },
          { who: "nar", t: "It is Gerd, with a screwdriver in his top pocket. The only way out of the building is past you." },
          { who: "gerd", t: "Well, there you are. Now we'll find out which one of us has lost five marks." },
          { who: "gerd", t: "You signed that form for me, and now you've caught me on the stairs. Does that make us even?", if: S => S.flags?.gerdOwes },
          { who: "gerd", t: "You have me in your files as ‘Sicherung’. It's only a fuse. Nobody thinks of it until it blows.", if: S => S.flags?.gerdGI },
          { who: "gerd", t: "At twenty past twelve I switched on the stair light for eleven seconds. You were counting. I could see you at your window.",
            note: { k: "n62eleven", txt: "15.9.62: the stair light of nr. 9 burned eleven seconds at 00.20. Gerd's signal. He saw your window." } },
          { who: "gerd", t: "I used a separate fuse for it. Nobody ever checks a separate fuse. Nobody except you, as it turns out." },
        ],
        clock: 10, silent: "pass",
        opts: [
          { v: "nachfragen", t: "Ask about the bet.", say: "Which five marks? Did you have a bet on me?", go: "bet" },
          { v: "drohen", t: "Hands on the wall.", say: "Put your hands against the wall, Gerd.", end: "held" },
        ],
      },
      bet: {
        lines: [
          { who: "gerd", t: "I had a bet with a friend. If you let me go past, he has to pay me five marks, and he has to pay it in Westmarks." },
        ],
        clock: 10, silent: "pass",
        opts: [
          { t: "Study the fuse box.", go: "pass" },
          { v: "drohen", t: "Hands on the wall.", say: "Put your hands against the wall, Gerd.", end: "held" },
        ],
      },
      pass: {
        lines: [ { who: "nar", t: "You turn to the fuse box and study it very carefully. You notice that it has a new cover. Behind you somebody goes by." } ],
        end: "passed",
      },
    },
  },

  // ── 12 · zondag 16 september 1962 · Kreisdienststelle · Kessler ────────────────────────
  // Typemachine (handeling), dan Kessler. Eindigt op de drie versies van t6b (report62 true/edited/false).
  // Haak: Kessler potlood „00.40“ in jouw rapport, in elke save. Bevestiging alleen als Kessler de schrijver is.
  // Daarna thuis: t6case (Katrins koffer) blijft een kaart.
  report62: {
    cast: { kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 }, brauer: { n: "Leutnant Brauer", fig: "fig_stasi", key: 0xc8d8c0 } },
    ends: {
      true:   { e: { c: 4, d: 8 }, r: "‘Present,’ he reads, and he underlines the word lightly. ‘Now you should forget about it. I won't.’ He puts the report in a grey folder with no name on it." },
      edited: { e: { g: 5, c: -4 }, r: "He initials the report, and then he initials his own initials. ‘Now you should forget about it. I won't.’ He puts it in a grey folder with no name on it." },
      false:  { e: { g: 8, c: -8 }, r: "‘Very good,’ he says without looking up. ‘Now you should forget about it. I won't.’ He puts the report in a grey folder with no name on it." },
    },
    // D3 ronde 2 (19 dec): een derde die meekijkt (de koerier uit Berlijn) en een vraag die pijn doet, vóór het typen.
    start: "courier",
    nodes: {
      courier: {
        lines: [
          { who: "nar", t: "It is Sunday morning in the Kreisdienststelle. A young lieutenant from Berlin sits on the chair by the door, with his briefcase on his knees." },
          { who: "kessler", t: "This is Leutnant Brauer from Hauptabteilung IX, our investigators in Berlin. He will take your report back with him, and he will wait while you write it." },
          { who: "brauer", t: "Just one question before you start, comrade. Was anybody else from this office in the building on Bernauer Straße last night?" },
          { who: "nar", t: "Kessler is looking out of the window. He does not turn round, and he does not help you. At 00.40 he was in flat 3." },
        ],
        clock: 12, silent: "nobody",
        opts: [
          { t: "Say nobody else.", say: "No. Only the undersigned was there, from 22.40 until the end.", bond: { kessler: 1 }, flag: "brauerLie62", go: "nobody" },
          { t: "Name Kessler.", say: "Hauptmann Kessler came up to flat 3 at twenty to one.", bond: { kessler: -2 }, flag: "brauerKessler62",
            nr9: { p: "kessler", k: "brauer", t: "1962. You told Berlin's courier that Kessler was in flat 3 at 00.40." }, go: "named" },
          { v: "nachfragen", t: "Ask why he wants to know.", say: "Why does Berlin want to know who was in the building?", go: "why" },
        ],
      },
      nobody: {
        lines: [
          { who: "brauer", t: "Only you. Good, that makes it simpler for everybody. Berlin likes a report with one name in it." },
          { who: "nar", t: "Kessler takes a bite of his Bockwurst. You cannot tell whether he heard you, and you know that he did." },
        ], go: "ribbon",
      },
      named: {
        lines: [
          { who: "brauer", t: "Hauptmann Kessler, at twenty to one. Thank you. I'll put that in my own report, not in yours." },
          { who: "nar", t: "Kessler finishes his Bockwurst slowly. Then he wipes his fingers on a handkerchief, one finger at a time." },
          { who: "kessler", t: "Leutnant Brauer is very thorough. That is why they send him. Now write your report, comrade." },
        ], go: "ribbon",
      },
      why: {
        lines: [
          { who: "brauer", t: "Because somebody was shot, and Berlin wants to know whose report it was first." },
          { who: "kessler", t: "Answer the comrade, please. His car to the station is at twelve." },
        ],
        opts: [
          { t: "Say nobody else.", say: "Nobody else. Only the undersigned.", bond: { kessler: 1 }, flag: "brauerLie62", go: "nobody" },
          { t: "Name Kessler.", say: "Hauptmann Kessler was there at twenty to one.", bond: { kessler: -2 }, flag: "brauerKessler62",
            nr9: { p: "kessler", k: "brauer", t: "1962. You told Berlin's courier that Kessler was in flat 3 at 00.40." }, go: "named" },
        ],
      },
      ribbon: {
        lines: [
          { who: "nar", t: "Now the report about last night. You have put in a new ribbon and three sheets of carbon paper. Kessler stands at the window, eating a Bockwurst." },
          { who: "kessler", t: "Make it two pages. The people in Berlin are having their Sunday lunch at the office today, because of us." },
          { who: "kessler", t: "Write down who it was, what happened and when. Don't write down why. The Party will see to that, because the Party has the time." },
          { who: "nar", t: "The form is headed: OV „Kellerassel“, incident at number 9. In field seven, ‘Casualties’, you type: one (1)." },
          { who: "nar", t: "Field eight asks for the name of the dead. You leave it open for now. First you need an opening sentence." },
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
        ], go: "pencil",
      },
      edited: {
        lines: [
          { who: "kessler", t: "You've written ‘information received’. From whom did you receive it? No, don't tell me. Berlin is going to ask me that." },
          { who: "kessler", t: "I'll tell them it came from a reliable source. That means you. Congratulations." },
        ], go: "pencil",
      },
      false: {
        lines: [
          { who: "kessler", t: "‘Agents of the West.’ Neues Deutschland will have copied that out by Monday." },
          { who: "kessler", t: "Very good. They'll sign that in Berlin before they go to lunch." },
        ], go: "pencil",
      },
      pencil: {
        lines: [
          { who: "nar", t: "Leutnant Brauer has gone downstairs to ask the duty officer for a car to the station. Kessler waits until the door has closed behind him.", if: S => S.flags?.brauerLie62 || S.flags?.brauerKessler62 },
          { who: "nar", t: "He reads your report twice, which he never does. Then he takes a pencil out of his pocket." },
          { who: "nar", t: "You have kept him out of it. Nowhere in the report does it say that Kessler was in flat 3 last night, just as he asked.", if: S => S.flags?.kesslerTold62 },
          { who: "nar", t: "You have typed ‘The Dienststelle was informed’. Next to that he now writes a time: 00.40.",
            nr9: { p: "kessler", k: "0040", t: "1962. 00.40: his time, in your report. He has not said why." },
            note: { k: "n62time", txt: "16.9.62: Kessler pencilled ‘00.40’ into your report. The minute he let himself into flat 3." } },
          { who: "nar", t: "You never put a time there. And 00.40 was the minute when he let himself into flat 3.", tone: "cut" },
          { who: "nar", t: "You told Brauer that nobody else was there. Kessler's pencilled time now contradicts you, and he knows it.", if: S => S.flags?.brauerLie62 },
          { who: "kessler", t: "Twenty to one. The lieutenant told me what you said, so now the report says the same.", if: S => S.flags?.brauerKessler62 },
          { who: "kessler", t: "Berlin likes to see a time in a report. This one is as good as any other. Perhaps it's even better." },
          { who: "nar", t: "In the margin he has also written, very small: ‘Window 23.15 to 23.40?’ You never reported that, and at that hour he wasn't there yet.", if: S => S.own?.keeper === "kessler",
            note: { k: "n62margin", txt: "16.9.62: Kessler's margin note on your report: ‘Window 23.15 to 23.40?’ You never wrote it. He arrived at 00.40." } },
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
          { who: "kessler", t: "But they won't do that. Berlin wants this business to be finished. So please sign it." },
        ], go: "sign",
      },
      sign: {
        lines: [
          { who: "nar", t: "You sign all three copies. The top one goes to Berlin, and the second one goes into the file." },
          { who: "nar", t: "He folds the third copy in four and puts it in the inside pocket of his jacket. He doesn't say what it is for.",
            note: { k: "n62third", txt: "16.9.62: Kessler kept the third carbon of your report. Inside pocket." } },
          { who: "kessler", t: "Now go home. Your wife has been awake all night as well, and she wasn't even on duty." },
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
