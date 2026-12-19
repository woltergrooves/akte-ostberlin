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
      book:  { e: { xp: 3 }, flag: "schereBook", fx: S => lo(S, "wendland", 10), r: "She leaves the book with you until Tuesday. ‘Please don't fold the pages,’ she says. ‘My customers would notice.’" },
      typed: { e: { g: 1 }, flag: "schereTyped", fx: S => lo(S, "wendland", -6), r: "‘You want me to have a typewriter in a hair salon?’ she says. ‘People will think that I've joined the civil service.’" },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "This is Frau Wendland. She owns a hair salon and has been a GI, a secret informer, for years. She arrives two minutes early, which she calls punctual." },
          { who: "nar", t: "She puts the salon's appointment book on the table in front of you. It smells of setting lotion." },
          { who: "im", t: "The Leutnant before you was called Grabe. He drank his coffee black, and he came for my reports every Tuesday. Will you be coming on Tuesdays too?" },
          { who: "im", t: "I'll explain how it works. Red ink is a perm and green ink is a haircut. If there's a small cross, it means that the customer talked." },
          { who: "nar", t: "You find four crosses. Next to one of them, on the eleventh, she has written: ‘To her sister in Spandau, before Sunday’. Spandau is in the West." },
          { who: "nar", t: "Today is the twenty-second. That Sunday was the thirteenth, when they closed the border. The customer has been gone for days." },
          { who: "im", t: "I wrote that down on the Friday. But Leutnant Grabe only ever came to collect on Tuesdays." },
        ],
        opts: [
          { t: "Take the book.", say: "I'll take the book just as it is.", end: "book" },
          { t: "Ask for typed reports.", say: "From now on I'd like a typed report from you every week.", end: "typed" },
          { v: "nachfragen", t: "Ask what she wants.", say: "What did Leutnant Grabe promise you in return?", go: "want" },
        ],
      },
      want: {
        lines: [
          { who: "im", t: "That I can keep my salon. It's three chairs with my own name over the door. I don't want to be put into a cooperative." },
          { who: "im", t: "My husband went over to the West in 1958. Since then the salon is all the family I've got." },
          { who: "im", t: "Leutnant Grabe wrote that down somewhere. You'll have to ask him where." },
        ],
        opts: [
          { t: "Take the book.", say: "Then we'll keep things the way they were.", flag: "schereAsked", end: "book" },
          { t: "Ask for typed reports.", say: "I need typed reports. But I won't forget about your three chairs.", flag: "schereAsked", end: "typed" },
        ],
      },
    },
  },

  schere1: {
    cast: { im: { n: "Gertrud Wendland · GI „Schere“", fig: "fig_vrouw", key: 0xe8c8b0 } },
    ends: {
      name:  { e: { g: 2, c: -3 }, flag: "schereName", fx: S => { lo(S, "wendland", -15); fe(S, "wendland", 10); }, r: "She writes the name on the back of a price list and gives it to you. She is in such a hurry to leave that she forgets her umbrella." },
      kept:  { e: { c: 2, g: -1 }, flag: "schereKept", fx: S => lo(S, "wendland", 12), r: "Kessler asks you why the appointment book in your file has a page missing. ‘It was only two washes,’ you tell him. He writes that down." },
      melden: { e: { g: 3, c: -4 }, flag: "schereMeld", fx: S => { lo(S, "wendland", -20); fe(S, "wendland", 25); }, r: "Kessler reads your note. ‘She used nail scissors. That's a clever woman,’ he says, and then he asks you twice how well you know her." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Frau Wendland has brought you the appointment book again, but she keeps her coat on. There are only three crosses in it this time." },
          { who: "im", t: "Since that boy was shot in Zimmerstraße, nobody talks to me under the dryer any more. They only read their magazines." },
          { who: "nar", t: "One page is missing, from the eighth to the tenth. Somebody has cut it out with nail scissors, very close to the spine." },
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
          { who: "nar", t: "You say nothing and wait. She folds her gloves, and then she unfolds them again." },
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
          { who: "im", t: "She told me about it under the dryer, and she was crying. I'm not going to report a girl to you because she cried." },
        ],
        opts: [
          { v: "notieren", t: "Take the name.", say: "I need to know the name of the young man.", end: "name" },
          { t: "Leave the page.", say: "Then keep your page, Frau Wendland.", end: "kept" },
        ],
      },
    },
  },

  schere2: {
    cast: { im: { n: "Gertrud Wendland · GI „Schere“", fig: "fig_vrouw", key: 0xe8c8b0 } },
    ends: {
      promise: { e: { g: -2 }, flag: "scherePromise", fx: S => lo(S, "wendland", 20), r: "You telephone the district council. The man there owes Kessler a favour, so he agrees. Kessler finds out that you used it." },
      no:      { e: { c: -1 }, flag: "schereNo", fx: S => lo(S, "wendland", -25), r: "‘Then whose department is it?’ she says. ‘I gave your people every Tuesday I had.’" },
      lie:     { e: { c: -2 }, flag: "schereLie", fx: S => lo(S, "wendland", 8), r: "She thanks you warmly. You never make the telephone call. The next letter she gets from the council comes in a thinner envelope." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Frau Wendland hasn't brought the book tonight. She has brought a letter from the district council, folded into four." },
          { who: "im", t: "They write that the hairdressers' cooperative, ‘Modische Linie’, would be pleased to welcome my three chairs and my two dryers." },
          { who: "im", t: "They would be pleased to welcome them! As if my chairs had sent in an application." },
          { who: "im", if: S => fl(S, "schereName"), t: "I gave you the name of that girl's young man. They've sent him to a punishment unit up north. I did that for you." },
          { who: "im", if: S => fl(S, "schereKept") && !fl(S, "schereName"), t: "You once let me keep a page. Now I'm asking you to let me keep the rest of the book." },
          { who: "im", t: "I've been putting crosses in that book for five years. Grabe promised me that the salon would stay mine. I want to hear it from you as well." },
        ],
        opts: [
          { t: "Promise the salon.", say: "The salon stays yours, Frau Wendland. I'll see to it.", end: "promise" },
          { t: "Say it's not yours.", say: "I'm sorry, but craft cooperatives are not my department.", end: "no" },
          { v: "luegen", t: "Promise, then forget.", say: "I'll speak to them about it. You can leave it to me.", end: "lie" },
        ],
      },
    },
  },

  // ── Akte II · IMS „Korken“ · Uwe Hanke, barman, Café Mosaik ─────────────────────────
  korken0: {
    cast: { im: { n: "Uwe Hanke · IMS „Korken“", fig: "fig_burger", key: 0xc8d8e8 } },
    ends: {
      poem:  { e: { g: 1, c: -1 }, flag: "korkenPoem", fx: S => lo(S, "hanke", 5), r: "He recites the poem about the lighthouse very badly, and you write it down very neatly. That is the job." },
      names: { e: { xp: 3 }, flag: "korkenNames", fx: S => lo(S, "hanke", -3), r: "‘I can do names,’ says Hanke. ‘Names are easier. They don't have to rhyme.’" },
      leave: { e: { c: 2, g: -1 }, flag: "korkenLeave", fx: S => lo(S, "hanke", 8), r: "‘So there's a poet who doesn't get written down,’ says Hanke. ‘He'll be furious if he ever finds out.’" },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "This is Uwe Hanke, the barman from Café Mosaik. He is your informer „Korken“. Before he sits down, he wipes the table of the safe flat with his sleeve." },
          { who: "im", t: "Kessler told me that my new officer would be young. You aren't so young. You're only new." },
          { who: "im", t: "Let me tell you about Thursday. At table four I had two painters and a poet. They drank three Pfeffi, and nobody paid for them." },
          { who: "im", t: "The poet read out something about a lighthouse. Everybody in the room knew that it wasn't really about a lighthouse." },
        ],
        opts: [
          { v: "nachfragen", t: "Ask what it was.", say: "What was the lighthouse supposed to be, then?", go: "light" },
          { t: "Ask for names only.", say: "I only need the names, not the poetry.", end: "names" },
        ],
      },
      light: {
        lines: [
          { who: "im", t: "A slow man thinks a poem about a lighthouse means the Wall, and a quick man thinks it means the Party. Kessler is quick." },
          { who: "im", t: "The poem had twelve lines, and nobody clapped at the end. If you clap, somebody might write down that you did." },
        ],
        opts: [
          { v: "notieren", t: "Take down the poem.", say: "Please say the poem again, slowly.", end: "poem" },
          { t: "Leave the poet.", say: "Leave the poem out of it. I never heard about a lighthouse.", end: "leave" },
        ],
      },
    },
  },

  korken1: {
    cast: { im: { n: "Uwe Hanke · IMS „Korken“", fig: "fig_burger", key: 0xc8d8e8 } },
    ends: {
      all:    { e: { g: 2, c: -2 }, flag: "korkenAll", fx: S => { lo(S, "hanke", 6); }, r: "Twelve names go to headquarters. One of those twelve owes your barman sixty marks, but your report doesn't mention that." },
      strike: { e: { c: 2, g: -1 }, flag: "korkenStrike", fx: S => { lo(S, "hanke", -10); const p = imOf(S, "hanke"); if (p) p.honesty = Math.min(100, (p.honesty || 50) + 10); }, r: "You cross out the twelfth name. ‘Now he'll never pay me back,’ says Hanke, ‘and he'll never know how lucky he was.’" },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Hanke puts a beer mat on the table. He has written on both sides of it in pencil, in very small capitals." },
          { who: "im", t: "It was on Friday night, after the late news from the West. They sang Biermann's songs. They sang them quietly, but they knew every verse." },
          { who: "im", t: "I've written down twelve names for you. Those are the people who knew all the words." },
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
          { who: "im", t: "All right, he has owed me sixty marks since July. That isn't the reason. But it isn't quite not the reason, either." },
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
      jokes:  { e: { g: 2, c: -2 }, flag: "korkenJokes", r: "Your report goes to Berlin with eleven jokes about coffee in it, all numbered. Somebody there likes number seven so much that he files it twice." },
      jacobs: { e: { c: 1 }, flag: "korkenJacobs", fx: S => { lo(S, "hanke", 20); if (S.inv) S.inv.kaffee = Math.max(0, (S.inv.kaffee || 0) - 1); }, r: "He smells the packet before he puts it inside his coat. ‘This is the coffee from your office,’ he says. ‘I'd know it anywhere.’" },
      out:    { e: { c: 2, g: -1 }, flag: "korkenOut", fx: S => lo(S, "hanke", 5), r: "You write: ‘The mood is good. Questions of supply were discussed objectively.’ In a way both of those sentences are true." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Hanke has brought a paper bag. There are used coffee grounds in it, which he has dried on a newspaper." },
          { who: "im", t: "This is the new Kaffee-Mix. Half of it is coffee, and the other half is chicory, rye and sugar beet. My guests call it ‘Erichs Krönung’, after Honecker." },
          { who: "im", t: "You asked me to report on the mood in the café. Well, that is the mood." },
          { who: "im", if: S => fl(S, "korkenStrike"), t: "Kranz has paid me, by the way. He had forty marks, so I let him off the other twenty. Please don't write that down." },
          { who: "im", t: "In your office you drink real Jacobs coffee from the West. I can smell it on your coat." },
        ],
        opts: [
          { v: "notieren", t: "Write down the jokes.", say: "Tell me the jokes they make about it. I want to hear all of them.", end: "jokes" },
          { t: "Give him the Jacobs.", if: S => (S.inv && S.inv.kaffee) > 0, say: "Here, take this packet. It's from the strongbox.", end: "jacobs" },
          { t: "Leave the jokes out.", say: "Keep the jokes to yourself. I'll write that people were ‘objective’.", end: "out" },
        ],
      },
    },
  },

  // ── Akte III · IMB „Lenz“ · Ralf Heider, dichter, stoker ─────────────────────────
  lenz0: {
    cast: { im: { n: "Ralf Heider · IMB „Lenz“", fig: "fig_burger", key: 0xd8e8c8 } },
    ends: {
      list:   { e: { xp: 3 }, flag: "lenzList", fx: S => lo(S, "heider", -4), r: "He writes down twenty-two names from memory. One of them, in the middle of the list, is his own, and he has spelt it correctly." },
      others: { e: { xp: 1 }, flag: "lenzOthers", fx: S => lo(S, "heider", -4), r: "‘I know who one of them is,’ he says. ‘The other one writes better than I do, so I never wanted to find out.’" },
      poem:   { e: { c: 1 }, flag: "lenzRead", fx: S => lo(S, "heider", 15), r: "You read the poem twice. He works as a stoker, and he watches your eyes the way he would watch a pressure gauge." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "This is Ralf Heider, a poet who works as a stoker. He is your informer „Lenz“. He comes late, and he has brought you a poem instead of an apology." },
          { who: "im", t: "The officer before you always wanted names from me. So today I have some names for you, and a poem as well." },
          { who: "im", t: "On Saturday there was a reading in somebody's back room in Lychener Straße. Twenty-two people came to it." },
          { who: "im", t: "Three of those people were writing everything down for your office, and I was one of them. I'm the only one who can rhyme." },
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
      lie:   { e: { c: -2 }, flag: "lenzLie", fx: S => lo(S, "heider", 10), r: "‘Good,’ he says. ‘That's good.’ You can hear him say it twice more on his way down the stairs." },
      truth: { e: { c: 1, g: -1 }, flag: "lenzKnows", fx: S => { lo(S, "heider", -8); fe(S, "heider", 15); }, r: "‘So people in Berlin headquarters are reading my reports,’ he says. ‘Well, I always wanted to have more readers.’" },
      quiet: { e: { c: -1 }, flag: "lenzQuiet", fx: S => fe(S, "heider", 10), r: "He waits for an answer, and you don't give him one. Later he puts your silence into a poem. You find it in 1988." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Heider doesn't take off his gloves. He looks as if he hasn't slept, or he wants you to think that he hasn't." },
          { who: "im", t: "On Tuesday night your people went into the cellar of the Zionskirche. They took the printing machine away, and they arrested the people who were there." },
          { who: "im", t: "I once told you that the machine was in that cellar. It was only one sentence. Did you go in there because of my sentence?" },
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
          { who: "im", t: "You aren't answering me. I'll have to put that in my report, you know. You always put it in yours when I don't answer." },
        ], end: "quiet",
      },
    },
  },

  lenz2: {
    cast: { im: { n: "Ralf Heider · IMB „Lenz“", fig: "fig_burger", key: 0xd8e8c8 } },
    ends: {
      sign:   { e: { g: 2, c: -2 }, flag: "lenzSign", r: "He signs it the next evening, between a vet and a pastor. In your report you write that he did it ‘as instructed’." },
      stop:   { e: { c: 3, g: -2 }, flag: "lenzStop", r: "You write in his file that he is ‘no longer required’. By the next morning you have nobody left who can tell you what happens inside the Neues Forum." },
      choose: { e: { c: 1 }, flag: "lenzChoose", fx: S => lo(S, "heider", 6), r: "‘You're giving me a free choice,’ he says. ‘You, of all people.’ He laughs so loudly that the woman downstairs bangs on her ceiling." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Heider has a letter from a publisher in West Berlin, and he hasn't opened it yet. First he wants to ask you something." },
          { who: "im", t: "People are collecting signatures for the Neues Forum, the new opposition. Shall I sign it or not? You always tell me what to do." },
          { who: "im", t: "If I sign it, I belong to them, and if I don't, I belong to you. All I ever wanted was to see my poems printed." },
          { who: "im", if: S => fl(S, "lenzKnows"), t: "And I know that everything I say here goes to headquarters. So please give me an answer that headquarters can read." },
        ],
        opts: [
          { t: "Tell him to sign.", say: "Sign it, and then tell me who else has signed.", end: "sign" },
          { t: "Tell him to stop.", say: "Don't sign anything for me. You and I are finished.", end: "stop" },
          { t: "Let him choose.", say: "For once you can do whatever you like.", end: "choose" },
        ],
      },
    },
  },
};
