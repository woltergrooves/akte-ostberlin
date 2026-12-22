// ===================== X2d · drie vaste IM's met een eigen boog (opzet in X2-OPZET.md → Opzet X2d) =====================
// Eén per Akte, overgedragen door Kessler in de eerste maand. Drie Treffs per Akte zijn een eigen gesprek (beats in netcast.js);
// de andere Treffs lopen zoals bij elk IM. Formaat als talksS*: cast `im` (stijl van het netwerk), `ends` met flag/e/fx/r.
// Keuzes komen terug: in de volgende beat, bij de sprong naar de volgende Akte (netcast.js `jump`) en in 1992 (`fate92`).
const fl = (S, k) => !!(S.flags && S.flags[k]);
const imOf = (S, id) => S.people.find(p => p.id === id);
const lo = (S, id, d) => { const p = imOf(S, id); if (p) p.loyal = Math.max(0, Math.min(100, (p.loyal || 30) + d)); };
const fe = (S, id, d) => { const p = imOf(S, id); if (p) p.fear = Math.max(0, (p.fear || 0) + d); };

export const TALKSX2 = {
  // ── Akte I · GI „Schere“ · Gertrud Wendland, Friseurmeisterin, Lychener Straße ─────────────────────────
  schere0: {
    cast: { im: { n: "Gertrud Wendland · GI „Schere“", fig: "fig_vrouw", key: 0xe8c8b0 } },
    ends: {
      book:  { e: { xp: 3 }, flag: "schereBook", fx: S => lo(S, "wendland", 10), r: "She leaves the book with you until Tuesday, and she has nothing to write in until then. ‘Please don't fold the pages,’ she says." },
      typed: { e: { g: 1 }, flag: "schereTyped", fx: S => lo(S, "wendland", -6), r: "‘A typewriter, in a hair salon,’ she says. The first report is one page long, without a mistake in it and without a single cross." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "This is Frau Wendland. She owns a hair salon and has been a GI, a secret informer, for years. She has put on lipstick for this." },
          { who: "nar", t: "She puts the salon's appointment book on the table in front of you. It smells of setting lotion." },
          { who: "im", t: "The Leutnant before you was called Grabe. He drank his coffee black, and he came for my reports every Tuesday. Will you be coming on Tuesdays too?" },
          { who: "im", t: "Red ink is a perm and green ink is a haircut. If there's a small cross, the customer talked." },
          { who: "nar", t: "You find four crosses. Next to one of them, on the eleventh, she has written: ‘To her sister in Spandau, before Sunday’. Spandau is in the West." },
          { who: "nar", t: "Today is the twenty-second. That Sunday was the thirteenth, when they closed the border. The customer has been gone for days." },
          { who: "im", t: "I wrote that down on the Friday. But Leutnant Grabe only ever came to collect on Tuesdays. Would it have made any difference?" },
        ],
        opts: [
          { t: "Take the book.", say: "I'll take the book just as it is.", end: "book" },
          { t: "Ask for typed reports.", say: "From now on I'd like a typed report from you every week.", end: "typed" },
          { v: "nachfragen", t: "Ask what she wants.", say: "What did Leutnant Grabe promise you for all this?", go: "want" },
        ],
      },
      want: {
        lines: [
          { who: "im", t: "That I can keep my salon. It's three chairs, with my own name over the door. I don't want to be put into a cooperative." },
          { who: "im", t: "The middle chair sinks when you sit in it. My husband was going to mend it the week he left." },
          { who: "nar", t: "He went over to the West in 1958. She looks at your hands for a moment." },
          { who: "im", t: "Leutnant Grabe always sat in that one, and never said a word about it. Are you any good at mending things?" },
        ],
        opts: [
          { t: "Take the book.", say: "Not very. But we'll keep things the way they were.", flag: "schereAsked", end: "book" },
          { t: "Ask for typed reports.", say: "No, I'm not. And from now on I need typed reports.", flag: "schereAsked", end: "typed" },
        ],
      },
    },
  },

  schere1: {
    cast: { im: { n: "Gertrud Wendland · GI „Schere“", fig: "fig_vrouw", key: 0xe8c8b0 } },
    ends: {
      name:  { e: { g: 2, c: -3 }, flag: "schereName", fx: S => { lo(S, "wendland", -15); fe(S, "wendland", 10); }, r: "She writes the name on the back of a price list and pushes it across with one finger. When she has gone, her umbrella is still hanging on the chair." },
      kept:  { e: { c: 2, g: -1 }, flag: "schereKept", fx: S => lo(S, "wendland", 12), r: "Kessler asks you why the appointment book has a page missing. ‘It was only two washes,’ you tell him, and he writes that down next to your name." },
      melden: { e: { g: 3, c: -4 }, flag: "schereMeld", fx: S => { lo(S, "wendland", -20); fe(S, "wendland", 25); }, r: "Kessler reads your note. ‘Nail scissors,’ he says, and he asks you twice how well you know her. The next time she sits down opposite you, she doesn't take off her coat." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Frau Wendland has brought you the appointment book again, but she keeps her coat on. There are only three crosses in it this time." },
          { who: "im", t: "Since that boy was shot in Zimmerstraße, nobody talks under the dryer any more. They hold up their magazines, and nobody turns the page." },
          { who: "nar", t: "One page is missing, the one for the beginning of the week. Somebody has cut it out with nail scissors, very close to the spine." },
          { who: "im", t: "There was nothing interesting on that page. It was only two washes and a set." },
        ],
        clock: 14, silent: "quiet",
        opts: [
          { v: "nachfragen", t: "Ask about the page.", say: "Who was on the page that you cut out?", go: "page" },
          { t: "Let it go.", say: "If it was only two washes and a set, then that's fine.", end: "kept" },
          { v: "melden", t: "Report the cut page.", say: "I'll have to mention the missing page in my report.", end: "melden" },
        ],
      },
      quiet: {
        lines: [
          { who: "nar", t: "You leave the book open at the cut. She folds her gloves, and then she unfolds them again." },
          { who: "im", t: "All right. It was a girl. Her mother has been coming to me every Friday since 1948.", tone: "whisper" },
        ], go: "page2",
      },
      page: {
        lines: [
          { who: "im", t: "It was a girl. Her mother has been coming to me every Friday since 1948." },
        ], go: "page2",
      },
      page2: {
        lines: [
          { who: "im", t: "Her young man is a guard at the border. He told her that they left that boy lying there for almost an hour." },
          { who: "im", t: "She told me about it under the dryer, and she was crying. I turned the dryer up, so that the others wouldn't hear her." },
          { who: "im", t: "What did you do that evening, when you heard about it?" },
          { who: "nar", t: "She really wants to know. She waits for your answer with the gloves in her lap." },
        ],
        opts: [
          { v: "notieren", t: "Take the name.", say: "That isn't the question. I need the name of the young man.", end: "name" },
          { t: "Leave the page.", say: "I went home. Keep your page, Frau Wendland.", end: "kept" },
        ],
      },
    },
  },

  schere2: {
    cast: { im: { n: "Gertrud Wendland · GI „Schere“", fig: "fig_vrouw", key: 0xe8c8b0 } },
    ends: {
      promise: { e: { g: -2 }, flag: "scherePromise", fx: S => lo(S, "wendland", 20), r: "You telephone the district council. The man there owes Kessler a favour, so he agrees. Kessler had been saving that favour for something else." },
      no:      { e: { c: -1 }, flag: "schereNo", fx: S => lo(S, "wendland", -25), r: "She folds the letter into four again. ‘I gave your people every Tuesday I had,’ she says. She leaves without asking when you want to see her next." },
      lie:     { e: { c: -2 }, flag: "schereLie", fx: S => lo(S, "wendland", 8), r: "You never make the telephone call. The next letter from the council comes in a thinner envelope, and she brings it to you unopened, because you had promised." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Frau Wendland hasn't brought the book tonight. She has brought a letter from the district council, folded into four." },
          { who: "im", t: "They write that the hairdressers' cooperative, ‘Modische Linie’, would be pleased to welcome my three chairs and my two dryers." },
          { who: "im", t: "They came to measure. The man sat down in the middle chair, and it sank, and he wrote that down as well." },
          { who: "im", if: S => fl(S, "schereName"), t: "I gave you the name of that girl's young man. They've sent him to a punishment unit up north. I did that for you." },
          { who: "im", if: S => fl(S, "schereKept") && !fl(S, "schereName"), t: "You once let me keep a page. Now I'm asking you to let me keep the rest of the book." },
          { who: "im", t: "Grabe promised me that the salon would stay mine. I put crosses in that book for five years because of it. Do you promise it too?" },
        ],
        opts: [
          { t: "Promise the salon.", say: "The salon stays yours, Frau Wendland. I'll see to it.", go: "promise" },
          { t: "Say it's not yours.", say: "I'm sorry, but craft cooperatives are not my department.", end: "no" },
          { v: "luegen", t: "Promise, then forget.", say: "I'll speak to them about it. You can leave it to me.", go: "lie" },
        ],
      },
      promise: {
        lines: [
          { who: "im", t: "Would you write that on the back of the letter, please? Leutnant Grabe only ever said it." },
          { who: "nar", t: "You write one line and sign it. She reads it twice, and lays it in her handbag on top of her keys." },
        ],
        end: "promise",
      },
      lie: {
        lines: [
          { who: "im", t: "I was going to ask you to write it down. But I can see that I don't need to." },
          { who: "nar", t: "She takes your hand in both of hers. They are rough from the setting lotion." },
        ],
        end: "lie",
      },
    },
  },

  // ── Akte II · IMS „Korken“ · Uwe Hanke, barman, Café Mosaik ─────────────────────────
  korken0: {
    cast: { im: { n: "Uwe Hanke · IMS „Korken“", fig: "fig_burger", key: 0xc8d8e8 } },
    ends: {
      poem:  { e: { g: 1, c: -1 }, flag: "korkenPoem", fx: S => lo(S, "hanke", 5), r: "He knows it by heart. He recites it with his eyes shut, and you write it down very neatly, and when you ask for the poet's name he takes a long time to open them." },
      names: { e: { xp: 3 }, flag: "korkenNames", fx: S => lo(S, "hanke", -3), r: "‘I can do names,’ says Hanke. He gives you all three, with what they still owe him, and he doesn't mention the lighthouse again." },
      leave: { e: { c: 2, g: -1 }, flag: "korkenLeave", fx: S => lo(S, "hanke", 8), r: "Your report has two painters in it, three Pfeffi and no poem. Kessler asks what the third man at the table did for a living." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "This is Uwe Hanke, the barman from Café Mosaik. He is your informer „Korken“. Before he sits down, he wipes the table of the safe flat with his sleeve." },
          { who: "im", t: "In 1974 Kessler found more bottles in my cellar than I had receipts for. He asked me if I was a good listener, and I've been one ever since." },
          { who: "im", t: "On Thursday I had two painters and a poet at table four. They drank three Pfeffi, and nobody paid for them." },
          { who: "im", t: "The poet read out something about a lighthouse. Everybody in the room knew that it wasn't really about a lighthouse." },
        ],
        opts: [
          { v: "nachfragen", t: "Ask what it was.", say: "What was the lighthouse supposed to be, then?", go: "light" },
          { t: "Ask for names only.", say: "I only need the names, not the poetry.", end: "names" },
        ],
      },
      light: {
        lines: [
          { who: "im", t: "Some people thought it was the Wall, and some thought it was the Party. I thought about my father, who worked on the boats." },
          { who: "im", t: "Nobody clapped at the end. If you clap, somebody might write down that you did. I'd have liked to clap." },
          { who: "im", t: "Do you ever read poems, comrade? At home, I mean, when you don't have to?" },
        ],
        opts: [
          { v: "notieren", t: "Take down the poem.", say: "Only when I have to. Please say it for me again, slowly.", end: "poem" },
          { t: "Leave the poet.", say: "Not often enough. Leave the poem out of it, Herr Hanke.", end: "leave" },
        ],
      },
    },
  },

  korken1: {
    cast: { im: { n: "Uwe Hanke · IMS „Korken“", fig: "fig_burger", key: 0xc8d8e8 } },
    ends: {
      all:    { e: { g: 2, c: -2 }, flag: "korkenAll", fx: S => { lo(S, "hanke", 6); }, r: "Twelve names go to headquarters. By December table four is empty, and Hanke wipes it every evening all the same." },
      strike: { e: { c: 2, g: -1 }, flag: "korkenStrike", fx: S => { lo(S, "hanke", -10); const p = imOf(S, "hanke"); if (p) p.honesty = Math.min(100, (p.honesty || 50) + 10); }, r: "You cross out the twelfth name. Hanke looks relieved, and then annoyed that you have seen it. Berlin rings to ask what was under the ink." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Hanke puts a beer mat on the table. He has written on both sides of it in pencil, in very small capitals." },
          { who: "im", t: "It was on Friday night, after the late news from the West. They sang Biermann's songs. They sang them quietly, and I turned the tap off so that it wouldn't drip." },
          { who: "im", t: "I've written down twelve names for you. Those are the ones who knew every verse." },
          { who: "nar", t: "You notice that the twelfth name was written with a different pencil, and pressed much harder: ‘Jochen Kranz, painter’." },
        ],
        opts: [
          { v: "nachfragen", t: "Ask about Kranz.", say: "You wrote Kranz down with a different pencil. Why?", go: "kranz" },
          { t: "Take all twelve.", say: "Good work. I'll take all twelve names.", end: "all" },
        ],
      },
      kranz: {
        lines: [
          { who: "im", t: "He sang louder than anybody else in the room. You can ask anyone who was there." },
          { who: "nar", t: "The only people who were there are the other eleven on this beer mat." },
          { who: "im", t: "All right. He has owed me sixty marks since July, and he never looks at me when he orders." },
          { who: "im", t: "Has nobody ever treated you like the furniture? What did you do about it?" },
        ],
        opts: [
          { t: "Take all twelve.", say: "Then I'll take all twelve of them.", flag: "korkenKnew", end: "all" },
          { t: "Strike the last name.", say: "I'll take eleven. You can collect your own debts.", end: "strike" },
        ],
      },
    },
  },

  korken2: {
    cast: { im: { n: "Uwe Hanke · IMS „Korken“", fig: "fig_burger", key: 0xc8d8e8 } },
    ends: {
      jokes:  { e: { g: 2, c: -2 }, flag: "korkenJokes", r: "Your report goes to Berlin with eleven jokes about coffee in it, all numbered. Somebody there files number seven twice. Hanke asks you every time whether they laughed." },
      jacobs: { e: { c: 1 }, flag: "korkenJacobs", fx: S => { lo(S, "hanke", 20); if (S.inv) S.inv.kaffee = Math.max(0, (S.inv.kaffee || 0) - 1); }, r: "He holds the packet to his nose for a long time before he puts it inside his coat. ‘This isn't for the café,’ he says. ‘This is for my mother.’" },
      out:    { e: { c: 2, g: -1 }, flag: "korkenOut", fx: S => lo(S, "hanke", 5), r: "You write: ‘The mood is good. Questions of supply were discussed objectively.’ Kessler reads it with a cup of the same coffee in his hand, and puts the cup down." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Hanke has brought a paper bag. There are used coffee grounds in it, which he has dried on a newspaper." },
          { who: "im", t: "This is the new Kaffee-Mix. Half of it is coffee, and the other half is chicory, rye and sugar beet. My guests call it ‘Erichs Krönung’, after Honecker." },
          { who: "im", t: "You asked me to report on the mood in the café. Well, that is the mood." },
          { who: "im", if: S => fl(S, "korkenStrike"), t: "Kranz has paid me, by the way. He had forty marks, so I let him off the other twenty. Please don't write that down." },
          { who: "im", t: "At your office you drink real Jacobs from the West. I can smell it on your coat. Is it as good as I remember?" },
        ],
        opts: [
          { v: "notieren", t: "Write down the jokes.", say: "I'm the one who asks. Tell me the jokes they make about it, all of them.", end: "jokes" },
          { t: "Give him the Jacobs.", if: S => (S.inv && S.inv.kaffee) > 0, say: "Find out for yourself. Here, take this packet.", end: "jacobs" },
          { t: "Leave the jokes out.", say: "Keep the jokes to yourself. I'll write that people were ‘objective’.", end: "out" },
        ],
      },
    },
  },

  // ── Akte III · IMB „Lenz“ · Ralf Heider, dichter, stoker ─────────────────────────
  lenz0: {
    cast: { im: { n: "Ralf Heider · IMB „Lenz“", fig: "fig_burger", key: 0xd8e8c8 } },
    ends: {
      list:   { e: { xp: 3 }, flag: "lenzList", fx: S => lo(S, "heider", -4), r: "He writes down twenty-two names from memory, with his own in the middle. The poem lies on the table all the while, and he takes it home with him again." },
      others: { e: { xp: 1 }, flag: "lenzOthers", fx: S => lo(S, "heider", -4), r: "‘I know one of them,’ he says. ‘The other one writes better than I do, so I never wanted to find out.’ He asks you not to tell him if you do." },
      poem:   { e: { c: 1 }, flag: "lenzRead", fx: S => lo(S, "heider", 15), r: "You read it twice, and he watches your eyes the way he would watch a pressure gauge. For the names you have to ask him three times." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "This is Ralf Heider, a poet who works as a stoker. He is your informer „Lenz“. He comes late, and he has brought you a poem instead of an apology." },
          { who: "im", t: "The officer before you only ever wanted names. I gave him a poem every time as well. Do you know if he read them?" },
          { who: "im", t: "On Saturday there was a reading in somebody's back room in Lychener Straße. Twenty-two people came to it." },
          { who: "im", t: "Three of those people were writing everything down for your office, and I was one of them. I read last, and they had stopped listening by then." },
        ],
        opts: [
          { v: "nachfragen", t: "Ask who the others are.", say: "Who are the other two?", end: "others" },
          { t: "Ask for the guest list.", say: "I need all twenty-two names, with their addresses.", end: "list" },
          { t: "Read the poem.", say: "Let me read the poem first.", end: "poem" },
        ],
      },
    },
  },

  lenz1: {
    cast: { im: { n: "Ralf Heider · IMB „Lenz“", fig: "fig_burger", key: 0xd8e8c8 } },
    ends: {
      lie:   { e: { c: -2 }, flag: "lenzLie", fx: S => lo(S, "heider", 10), r: "‘Good,’ he says. ‘That's good.’ You hear him say it again on the stairs, and he goes down them very slowly." },
      truth: { e: { c: 1, g: -1 }, flag: "lenzKnows", fx: S => { lo(S, "heider", -8); fe(S, "heider", 15); }, r: "‘So somebody up there reads what I write,’ he says. He has wanted that all his life. He puts his hat on and forgets to arrange the next meeting." },
      quiet: { e: { c: -1 }, flag: "lenzQuiet", fx: S => fe(S, "heider", 10), r: "He leaves without his cigarettes. In 1988 you find a poem of his about two men at a table, and you know the table." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Heider doesn't take off his gloves. He looks as if he hasn't slept, or he wants you to think that he hasn't." },
          { who: "im", t: "On Tuesday night your people went into the cellar of the Zionskirche. They took the printing machine away, and they arrested the people who were there." },
          { who: "im", t: "I once told you that the machine was in that cellar. It was only one sentence. Did you go in there because of my sentence?" },
          { who: "im", t: "They made me tea down there, you know. I told you that as well." },
          { who: "im", if: S => fl(S, "lenzRead"), t: "You once read a poem of mine twice, because you wanted to understand it. So look at my face now, and read that." },
        ],
        clock: 12, silent: "sil",
        opts: [
          { v: "luegen", t: "Say it wasn't him.", say: "It had nothing to do with you.", end: "lie" },
          { t: "Tell him it was Berlin.", say: "It wasn't this office that did it. The order came from headquarters.", end: "truth" },
        ],
      },
      sil: {
        lines: [
          { who: "nar", t: "You straighten the ashtray. Heider takes off one glove, looks at the coal dust under his nails, and puts the glove back on." },
          { who: "im", t: "Then I'll go on thinking that it was me." },
        ], end: "quiet",
      },
    },
  },

  lenz2: {
    cast: { im: { n: "Ralf Heider · IMB „Lenz“", fig: "fig_burger", key: 0xd8e8c8 } },
    ends: {
      sign:   { e: { g: 2, c: -2 }, flag: "lenzSign", r: "He signs it the next evening, between a vet and a pastor, who shakes his hand. In your report you write that he did it ‘as instructed’." },
      stop:   { e: { c: 3, g: -2 }, flag: "lenzStop", r: "You write in his file that he is ‘no longer required’. He stands in the doorway for a while, as if there had to be something more to sign." },
      choose: { e: { c: 1 }, flag: "lenzChoose", fx: S => lo(S, "heider", 6), r: "‘You're giving me a free choice,’ he says. ‘You, of all people.’ He laughs until he has to sit down again, and then he asks you what you would do." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Heider puts a letter on the table, from a publisher in West Berlin. It is quite worn at the corners, and he hasn't opened it." },
          { who: "im", t: "I've been carrying it around for three days. Is it a real answer, or did your office arrange it for me?" },
          { who: "nar", t: "You don't know. He sees that you don't know, and he puts the letter away again." },
          { who: "im", t: "They're collecting signatures for the Neues Forum, the new opposition. Shall I sign it or not? You always tell me what to do." },
          { who: "im", t: "If I sign, they'll trust me. They shouldn't. All I ever wanted was to see my poems printed." },
          { who: "im", if: S => fl(S, "lenzKnows"), t: "And I know that everything I say here goes to headquarters. So please give me an answer that headquarters can read." },
        ],
        opts: [
          { t: "Tell him to sign.", say: "Sign it, and then tell me who else has signed.", end: "sign" },
          { t: "Tell him to stop.", say: "Don't sign anything for me. You and I are finished.", end: "stop" },
          { t: "Let him choose.", say: "I can't tell you this time. Do whatever you like.", end: "choose" },
        ],
      },
    },
  },
};
