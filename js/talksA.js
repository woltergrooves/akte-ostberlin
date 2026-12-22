// ===================== Spoor A · fase Apparaat · gesprekken (19 dec) =====================
// Partijvergaderingen, ruilhandel in resultaten en twee nieuwe collega's. Formaat zoals talksO.js;
// gevolgen in `ends` (fx = haken in apparat.js). Vaste collega's: Oberleutnant Lüdke (I–II), Genosse Dörre,
// partijsecretaris (I–III), Matthes (II–III, JHS 1976), Unterleutnant Kleist (III).
import { rel, appSet } from "./apparat.js";

const CK = { kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 } };
const LUE = { lue: { n: "Oberleutnant Lüdke", fig: "fig_burger", key: 0xe0c49a } };
const DOE = { doe: { n: "Genosse Dörre", fig: "fig_stasi", key: 0xd8d0c0 } };
const MAT = n => ({ mat: { n, fig: "fig_stasi", key: 0xdce4ec } });
const KLE = { kle: { n: "Unterleutnant Kleist", fig: "fig_burger", key: 0xe8d8c0 } };

export const TALKSA = {
  // ── 1961-sep · Mitgliederversammlung, Kritik und Selbstkritik ─────────────────────
  party61: {
    cast: { ...DOE, ...LUE, ...CK },
    ends: {
      self: { e: { g: 2, c: -2 }, fx: S => { appSet("party61", "self"); rel("doerre", 1); }, r: "Dörre writes for a long time. Afterwards Kessler holds the door for you and says nothing. He does not look at you." },
      paper: { e: {}, fx: S => { appSet("party61", "paper"); rel("luedke", 1); }, r: "The minutes record that you criticised your paperwork. Lüdke winks at you across the table as if you had won something together." },
      own: { e: { c: 2, g: -2, d: 2 }, fx: S => { appSet("party61", "own"); rel("doerre", -1); }, r: "Nobody looks at you for the rest of the meeting. Dörre underlines one sentence in the minutes, twice, with a ruler." },
      quiet: { e: { g: -1 }, fx: S => appSet("party61", "quiet"), r: "The minutes say: ‘The comrade had nothing to add.’ It is the shortest entry of the evening, and the only one Kessler reads twice." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "The Party organisation of the district office meets in the conference room at five. Comrade Dörre is its secretary." },
          { who: "nar", t: "There are twelve chairs and eleven comrades. Nobody mentions the twelfth chair, and nobody takes it away." },
          { who: "doe", t: "Item three on the agenda is criticism and self-criticism. The thirteenth of August showed us who stands firm and who merely stands about." },
          { who: "doe", t: "Comrade Lüdke has already criticised his own punctuality, at some length. Now it is your turn, Genosse." },
          { who: "lue", t: "Say something about your paperwork. Nobody in this building has ever been expelled for paperwork.", tone: "whisper" },
          { who: "doe", t: "Your brother has opinions about the measures of the thirteenth, and he says them in front of people. The collective would like to know how you see that." },
        ],
        clock: 14, silent: "silent",
        opts: [
          { t: "Criticise yourself over your brother.", say: "I have not done enough to correct my brother's views. I will speak to him, and I will report on it.", go: "self" },
          { t: "Criticise your paperwork.", say: "My reports are late and far too long. I criticise myself for that, and I will improve.", go: "paper" },
          { t: "Leave your brother out.", say: "My brother is a grown man. What he says is his business, not the business of this meeting.", go: "own" },
        ],
      },
      self: {
        lines: [
          { who: "doe", t: "Good. And what does he say, exactly? One sentence is enough. The minutes need an example." },
          { who: "nar", t: "You give him one sentence. At your kitchen table it had been half a joke. Dörre reads it back to you, and it isn't one any more." },
        ],
        end: "self",
      },
      paper: {
        lines: [
          { who: "doe", t: "Paperwork. That is what Comrade Lüdke says every year. Very well, we will note it." },
          { who: "nar", t: "He writes it down. Then he leaves two lines free underneath, and moves on to the next item." },
        ],
        end: "paper",
      },
      own: {
        lines: [
          { who: "doe", t: "‘His brother is his own business.’ That is how it will stand in the minutes, Genosse. I'll give you a moment, if you would like to change it." },
          { who: "nar", t: "You don't change it. Lüdke moves his chair a little, so that he is no longer sitting quite next to you." },
          { who: "kessler", t: "Noted, comrade secretary. Shall we move on to item four, the Sunday work rota?" },
        ],
        end: "own",
      },
      silent: {
        lines: [
          { who: "nar", t: "Dörre waits with his pen on the paper. The ink makes a small blot, and he looks at it with regret." },
          { who: "doe", t: "‘The comrade had nothing to add.’ Do I have that right, Genosse? Then we'll go on to item four." },
        ],
        end: "quiet",
      },
    },
  },

  // ── 1961-okt · Lüdke is één resultaat tekort, vlak voor de jaarbeoordeling ────────
  trade61: {
    cast: { ...LUE },
    ends: {
      give: { e: { res: -1 }, fx: S => { S.mkLater = (S.mkLater || 0) + 2; rel("luedke", 2); appSet("trade61", "give"); }, r: "Lüdke takes the folder and signs the closing report as if he had been on the case from the start. On Monday the apprentice's mother asks for Oberleutnant Lüdke." },
      take: { e: { res: 1 }, fx: S => { rel("luedke", -1); appSet("trade61", "take"); appSet("oweLuedke", 1); }, r: "He pushes his own folder across the desk: the Western aerial on Schönhauser Allee. ‘Yours, then. But I will remember which way this went.’" },
      no: { e: { c: 1 }, fx: S => { rel("luedke", -1); appSet("trade61", "no"); }, r: "Lüdke picks up his coffee beans and leaves. At the door he says, quite kindly, ‘You will be one short yourself one day, and you will remember this.’" },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Lüdke comes in without knocking, sits on the corner of your desk and puts down a paper bag of real coffee beans. He does not say where they came from." },
          { who: "lue", t: "The annual assessment is on Friday. My figures are one result short, and Kessler counts like a cashier at the HO." },
          { who: "lue", t: "You closed that leaflet business last month. Put my name on the closing report instead of yours, and two of my men work for you in November." },
          { who: "lue", t: "That apprentice's mother still comes to the front desk every Monday and asks for you. With my name on it, she'd ask for me." },
        ],
        clock: 14, silent: "silent",
        opts: [
          { t: "Give him the result.", say: "Take it. But I want those two men on the first of the month, not the fifteenth.", end: "give", if: S => S.res > 0 },
          { t: "Ask for one of his.", say: "Funny you should come in. I was going to ask you for one of yours.", go: "take" },
          { v: "nachfragen", t: "Refuse.", say: "The figures are the figures, Werner. I'm not putting your name on my work.", end: "no" },
        ],
      },
      take: {
        lines: [{ who: "lue", t: "You have nerve for a Leutnant, I will give you that. All right, then. One of mine, and you owe me for it." }],
        end: "take",
      },
      silent: {
        lines: [
          { who: "nar", t: "You move a folder from one side of your desk to the other. Lüdke watches it all the way across." },
          { who: "lue", t: "I see. My wife has already told her mother that I'll be a Hauptmann by the spring. But that isn't your problem." },
        ],
        end: "no",
      },
    },
  },

  // ── 1976-jul · Dienstbesprechung: Leutnant Matthes komt van de hogeschool ────────
  matthes76: {
    cast: { ...CK, ...MAT("Leutnant Matthes"), ...LUE },
    ends: {
      back: { e: { g: 1 }, fx: S => { rel("matthes", 2); rel("luedke", -1); }, r: "Matthes gives you a short nod across the table, one professional to another. Lüdke draws a small gallows on his notepad." },
      joke: { e: {}, fx: S => { rel("matthes", -1); rel("luedke", 1); }, r: "Half the table laughs. Matthes does not. He writes something down in the margin of his chart, in the green pencil." },
      ask: { e: { c: 1 }, fx: S => rel("matthes", 1), r: "Matthes thinks about it properly, which surprises you. ‘I hadn't put that on the chart,’ he says. He finds a place for it, very small, in the bottom corner." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Monday's Dienstbesprechung in Kessler's office. There is a new face at the end of the table, with a parting so straight that it looks drawn with a ruler." },
          { who: "kessler", t: "This is Leutnant Matthes, straight from the college at Potsdam-Eiche. He has very kindly drawn us a chart of the plan." },
          { who: "mat", t: "The office is at ninety-one per cent on informers and eighty-four on cases. Red is behind, blue is on target, and green is my proposal." },
          { who: "mat", t: "If we count every meeting with an informer as a separate operative activity, the cases column turns blue by October." },
          { who: "mat", t: "I have used the comrade's district as my example. His index cards are the tidiest in the building. I hope that he will support me." },
          { who: "lue", t: "And if we count every cup of coffee as a meeting, we will be heroes of labour by Christmas.", tone: "whisper" },
          { who: "kessler", t: "Comments, comrades? You have worked this district longer than the chart has existed." },
        ],
        clock: 12, silent: "quietM",
        opts: [
          { t: "Back the proposal.", say: "It is a sensible way to show work that is being done anyway. I would support it.", end: "back" },
          { t: "Repeat Lüdke's joke, out loud.", say: "If we count the coffee as well, we will make the plan by Christmas.", end: "joke" },
          { v: "nachfragen", t: "Ask about the informers.", say: "If we count the meetings, do the informers have to come more often? They have jobs and families too.", end: "ask" },
        ],
      },
      quietM: {
        lines: [
          { who: "nar", t: "Everybody looks at the chart. Matthes looks at you, and he turns the green pencil round and round in his fingers." },
          { who: "kessler", t: "Then Leutnant Matthes will write it up, with our colleague's district as the example, and we'll see what Berlin says." },
        ],
        end: "back",
      },
    },
  },

  // ── 1976-dec · Matthes wil een zaak in tweeën splitsen ────────────────────────────
  split76: {
    cast: MAT("Leutnant Matthes"),
    ends: {
      yes: { e: { res: 1, d: 1 }, fx: S => { rel("matthes", 2); appSet("split76", "yes"); }, r: "Two file numbers, one folder, and Matthes's name as the second officer on both. ‘Rationalisation,’ he says. It is a word from the college." },
      no: { e: { c: 1 }, fx: S => { rel("matthes", -1); appSet("split76", "no"); }, r: "Matthes takes it well, or looks as if he does. ‘Of course. A matter of style.’ He pulls his paper tabs out of the folder, one by one, and overlooks the last." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Matthes stands at your desk with your own folder in his hands, the one about the open letter and the names. He has put little paper tabs in it." },
          { who: "mat", t: "This is one case on paper, but it is really two. There is the letter, and there are the people who signed it." },
          { who: "mat", t: "I would open two operative cases, with two numbers and two results for the year. I would only ask to be named as second officer on both." },
          { who: "mat", t: "One of them has your surname. I would put him in the second folder, and then your signature needn't be on his page.", if: S => S.flags?.thomasListed },
          { who: "mat", t: "Your copy has twenty-five names, and the informer's has twenty-six. I have put a green tab on that page.", if: S => S.flags?.thomasCovered },
          { who: "mat", t: "Nothing in it is untrue, comrade. We would simply be counting more precisely than before." },
        ],
        clock: 12, silent: "no2",
        opts: [
          { t: "Split it.", say: "All right. Two numbers. You write the second opening report.", end: "yes" },
          { v: "nachfragen", t: "Ask who reads it.", say: "And who reads the second file, Matthes? The same three people who read the first?", go: "who" },
          { t: "Say no.", say: "One letter, one case. I'd rather be short than clever.", end: "no" },
        ],
      },
      who: {
        lines: [{ who: "mat", t: "Nobody reads the files, comrade. Berlin reads the figures. You know that as well as I do." }],
        opts: [
          { t: "Split it, then.", say: "Then split it. But I'll know.", end: "yes" },
          { t: "Say no.", say: "Then I'd rather the figure was smaller and true.", end: "no" },
        ],
      },
      no2: { lines: [
        { who: "nar", t: "Matthes waits. He straightens one of his tabs, and then the one behind it." },
        { who: "mat", t: "I'll leave it with you until the thirty-first, comrade. After that the year is closed, and nobody can help us any more." },
      ], end: "no" },
    },
  },

  // ── 1977-aug · Parteiverfahren tegen Lüdke ────────────────────────────────────────
  party77: {
    cast: { ...DOE, ...LUE, ...CK },
    ends: {
      out: { e: { g: 1, c: -3 }, fx: S => { rel("luedke", -3); rel("doerre", 1); appSet("vote77", "out"); }, r: "Six hands for expulsion, five against. Dörre counts them twice. Lüdke puts his Party book on the table, squares it with the edge, and walks out without his coat." },
      strict: { e: {}, fx: S => { rel("luedke", -1); appSet("vote77", "strict"); }, r: "A severe reprimand, ten votes to one. Lüdke shakes hands with everybody afterwards, you included, and his hand is wet." },
      speak: { e: { c: 2, g: -1 }, fx: S => { rel("luedke", 2); rel("doerre", -1); appSet("vote77", "speak"); }, r: "A reprimand, by six votes to five, the lightest penalty there is. In the corridor Lüdke says nothing at all. The next morning there is a bag of coffee beans in your drawer." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "An extraordinary meeting of the Party organisation, in the conference room at six. Lüdke sits at the end of the table, alone, with a glass of water that he does not touch." },
          { who: "doe", t: "On the sixth of August, Comrade Lüdke lost his service pass on the S-Bahn, after a retirement party at the Bezirksverwaltung." },
          { who: "doe", t: "A railwayman found it on the floor of the carriage at Pankow and gave it to the transport police. It was lying open, at the photograph." },
          { who: "lue", t: "I have no excuse, comrades. It was a hot evening and a long party. I criticise myself, without reservation." },
          { who: "nar", t: "He used to do this about his punctuality, and people smiled. Now he looks down the table until he finds you." },
          { who: "doe", t: "The penalties available are a reprimand, a severe reprimand, or expulsion from the Party. I can tell you that the vote will be close." },
          { who: "kessler", t: "He has given twenty-four years to this service. I would only ask the comrades to remember that before they vote." },
        ],
        clock: 15, silent: "abst",
        opts: [
          { t: "Vote for expulsion.", say: "A service pass on the floor of a train is not a small thing. I vote for expulsion.", end: "out" },
          { t: "Vote for a severe reprimand.", say: "A severe reprimand. That is serious enough, and it lets him go on working.", end: "strict" },
          { v: "melden", t: "Speak for him.", say: "The pass was handed back within the hour, and nothing was copied. I vote for a reprimand.", end: "speak" },
        ],
      },
      abst: {
        lines: [
          { who: "nar", t: "Your hands stay on the table. Lüdke looks at them, and then at his glass of water." },
          { who: "doe", t: "One abstention. Then I record a severe reprimand, as the majority wishes." },
        ],
        end: "strict",
      },
    },
  },

  // ── 1983-sep · Unterleutnant Kleist, in de kantine ────────────────────────────────
  kleist83: {
    cast: { ...KLE },
    ends: {
      tell: { e: { c: 1 }, fx: S => { rel("kleist", 2); appSet("kleistAunt", "told"); }, r: "Kleist goes pale, then pink. ‘I'll put it in writing tomorrow.’ He does, and his form comes back from the Kaderabteilung with a tick and no comment." },
      keep: { e: {}, fx: S => { rel("kleist", 1); appSet("kleistAunt", "kept"); }, r: "You finish your soup. Kleist talks about football for the rest of the lunch break, a little too fast." },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Kessler has given you a young officer, Unterleutnant Kleist, twenty-three, to learn the district. On his first day he follows you into the canteen." },
          { who: "kle", t: "I'm glad it's you, comrade. Everybody says you know every staircase in Prenzlauer Berg by its smell." },
          { who: "kle", t: "My mother lives in Köpenick. She sends her regards, and the jam is from her. It is quince, from her own tree." },
          { who: "kle", t: "Her sister in Hanover sends her a parcel every Christmas. Coffee, tights, that sort of thing. My mother just passes some of it on to me.", note: { k: "n83kleist", txt: "Kleist (Unterleutnant): his mother's sister in Hanover sends parcels every Christmas. Not declared?" } },
        ],
        clock: 12, silent: "keep",
        opts: [
          { v: "nachfragen", t: "Ask if it's declared.", say: "Did you put that aunt on your questionnaire? Every relative in the West has to go on it.", go: "file" },
          { v: "schweigen", t: "Say nothing and eat.", say: "The soup is getting cold. Eat it.", end: "keep" },
        ],
      },
      file: {
        lines: [
          { who: "kle", t: "She is my mother's sister. I didn't think an aunt counted as a contact. I have never even met her." },
          { who: "kle", t: "Does it count? Please tell me honestly, comrade. I've only been here a week." },
        ],
        opts: [
          { t: "Tell him to declare it.", say: "It counts. Declare it today, in writing, before somebody else does it for you.", end: "tell" },
          { t: "Tell him to forget it.", say: "Forget I asked. And don't eat that jam in the office.", end: "keep" },
        ],
      },
      keep: { lines: [{ who: "kle", t: "Of course. Sorry. I talk too much when I'm nervous, my mother says so too." }], end: "keep" },
    },
  },

  // ── 1986-dec · Matthes heeft er één te veel ───────────────────────────────────────
  trade86: {
    cast: MAT("Hauptmann Matthes"),
    ends: {
      take: { e: { res: 1 }, fx: S => { rel("matthes", 1); appSet("oweMatthes", 1); appSet("trade86", "take"); }, r: "Matthes slides the folder over. ‘You will be asked for something in return one day. Not by me, of course, and not soon.’" },
      kle: { e: { c: 1 }, fx: S => { rel("kleist", 2); rel("matthes", -1); appSet("trade86", "kle"); }, r: "Kleist gets the folder and a lecture about the Plan that lasts until lunch. He thanks you twice. Then he asks you what the man with the number plates was afraid of." },
      no: { e: {}, fx: S => appSet("trade86", "no"), r: "‘Then I shall have to be excellent,’ says Matthes, and sighs, ‘and next year Berlin will expect me to be excellent again.’" },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Matthes is a Hauptmann now, and he has a problem that most of the office would envy. He has finished the year two results over his plan." },
          { who: "mat", t: "If I report all of them, Berlin will raise my plan for next year by exactly that much. Over-fulfilment is a trap, comrade." },
          { who: "mat", t: "This one is a man who keeps changing his car's number plates. It is finished and signed. You can have it, if you want it." },
        ],
        clock: 12, silent: "no",
        opts: [
          { t: "Take it.", say: "I'll take it. Thank you, Matthes.", end: "take" },
          { v: "nachfragen", t: "Ask about the number plates.", say: "Why did he keep changing them?", go: "plates" },
          { t: "Send it to Kleist.", say: "Give it to Kleist. He needs it more than I do, and he'll remember who gave it.", end: "kle" },
          { t: "Make him report them all.", say: "Report all of them. Let Berlin worry about next year.", end: "no" },
        ],
      },
      plates: {
        lines: [
          { who: "mat", t: "He said that a car was following him. We looked into it. At that time nobody was." },
          { who: "mat", t: "After the second set of plates there was one, of course. He noticed it at once. It is all in the folder." },
          { who: "nar", t: "Matthes turns the folder so that you can read the last page. Two years and four months. He has underlined it in blue." },
        ],
        opts: [
          { t: "Take it.", say: "I'll take it. Thank you, Matthes.", end: "take" },
          { t: "Send it to Kleist.", say: "Give it to Kleist. He needs it more than I do, and he'll remember who gave it.", end: "kle" },
          { t: "Make him report them all.", say: "Report all of them. They're yours.", end: "no" },
        ],
      },
      no: { lines: [
        { who: "nar", t: "Matthes leaves the folder in the middle of your desk for a moment. Then he picks it up and wipes the place with his sleeve." },
        { who: "mat", t: "As you wish, comrade. I only thought of you because I have seen your figures for 1961. You know what it is like to be short." },
      ], end: "no" },
    },
  },

  // ── 1987-jun · Parteilehrjahr: Moskou en het behang ──────────────────────────────
  lehr87: {
    cast: { ...DOE, ...KLE },
    ends: {
      line: { e: { g: 1, c: -1 }, fx: S => { rel("kleist", -1); rel("doerre", 1); appSet("lehr87", "line"); }, r: "Dörre nods: correct and complete. Kleist writes your answer down word for word, as if he might need it as evidence one day." },
      read: { e: { c: 2, d: 1 }, fx: S => { rel("kleist", 2); rel("doerre", -1); appSet("lehr87", "read"); }, r: "Dörre does not write it down, which is a bad sign. After the seminar Kleist asks if he may borrow your copy of the speech. You do not own a copy." },
      paper: { e: {}, fx: S => { rel("kleist", 1); appSet("lehr87", "paper"); }, r: "Two comrades laugh, and Dörre lets them. The seminar ends early. On the way out, Kleist says, ‘I still don't know the answer.’" },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "Party education year, the last seminar before the summer. The subject on the card is ‘The Party's position on developments in the Soviet Union’." },
          { who: "doe", t: "Comrade Hager told Stern magazine in April that if your neighbour puts up new wallpaper, you need not do the same." },
          { who: "kle", t: "Comrade secretary, may I ask something? Comrade Gorbachev's January speech appeared in Neues Deutschland only as a summary. May we read the whole text?" },
          { who: "kle", t: "And if we may read it, may we also discuss it? Or do we only discuss the wallpaper?" },
          { who: "doe", t: "You are his superior, Genosse. Perhaps you would like to answer Comrade Kleist yourself." },
        ],
        clock: 14, silent: "quiet",
        opts: [
          { t: "Give the Party's answer.", say: "We discuss our own conditions, Comrade Kleist. Every country builds socialism in its own way, and ours is working.", end: "line" },
          { v: "nachfragen", t: "Allow the discussion.", say: "What the Party prints, the Party can discuss. Otherwise why print it at all?", end: "read" },
          { t: "Make a joke about wallpaper.", say: "In my flat the wallpaper is from 1962, comrades, and I'm not obliged to change that either.", end: "paper" },
        ],
      },
      quiet: { lines: [
        { who: "nar", t: "Kleist has his pen ready. He looks at you for so long that the others begin to look at him." },
        { who: "doe", t: "Then I will answer for you, Genosse. We discuss our own conditions here, and nobody else's. Write that down, Comrade Kleist." },
      ], end: "line" },
    },
  },

  // ── 1989-feb · Parteiverfahren tegen Kleist (Sputnik) ─────────────────────────────
  party89: {
    cast: { ...DOE, ...KLE, ...CK },
    ends: {
      out: { e: { g: 1, c: -4 }, fx: S => { rel("kleist", -4); appSet("vote89", "out"); }, r: "Expulsion, seven votes to four. Kleist hands over his Party book and then, after a moment, his service pass as well. He has understood what comes next before anyone has said it." },
      strict: { e: { c: -1 }, fx: S => { rel("kleist", -1); appSet("vote89", "strict"); }, r: "A severe reprimand and a transfer to the guard detail at the Bezirksverwaltung. Kleist thanks the comrades for their criticism, in a voice that does not belong to him." },
      speak: { e: { c: 3, g: -2, d: 2 }, fx: S => { rel("kleist", 3); rel("doerre", -2); appSet("vote89", "speak"); }, r: "A reprimand, six votes to five. In the corridor Kessler stops you. ‘You should have let me speak first,’ he says. ‘Now there are two of you in the minutes.’" },
    },
    start: "in",
    nodes: {
      in: {
        lines: [
          { who: "nar", t: "February, and the radiators in the conference room are cold again. Kleist sits at the end of the table, where Lüdke once sat." },
          { who: "doe", t: "At the December meeting Comrade Kleist said that removing Sputnik from the postal newspaper list was a mistake." },
          { who: "doe", t: "He also said that he had read the banned issue himself, at his mother's flat. He has repeated both statements in writing." },
          { who: "doe", t: "The file also contains an assessment of the comrade from 1984. It was written by you, Genosse, and you are sitting at this table.", if: S => S.app && S.app.kleistB },
          { who: "doe", t: "That assessment states that he has no contacts in the non-socialist abroad. Abteilung XII has found an aunt in Hanover.", if: S => S.app && S.app.kleistB && S.app.kleistB.lie },
          { who: "kle", t: "I said what I thought because the Party asked us to speak openly. I'm still a Communist, comrades. That hasn't changed." },
          { who: "nar", t: "He says it to the table. Then he looks up, at you, the way he did in the canteen when he asked you whether an aunt counted.", if: S => S.app?.did?.kleistAunt === "told" },
          { who: "kessler", t: "The superior officer may speak first, if he wishes." },
        ],
        clock: 16, silent: "abst",
        opts: [
          { t: "Vote for expulsion.", say: "An officer who reads banned magazines and says so in writing cannot stay. I vote for expulsion.", end: "out" },
          { t: "Vote for a severe reprimand.", say: "He has made a serious mistake, and he has admitted it. A severe reprimand.", end: "strict" },
          { v: "melden", t: "Speak for him.", say: "He asked a question in a Party meeting, where questions are supposed to be asked. I vote for a reprimand.", end: "speak" },
        ],
      },
      abst: { lines: [
        { who: "nar", t: "Dörre waits for exactly one minute, with his wristwatch in front of him. Kleist closes the top button of his collar." },
        { who: "doe", t: "The superior officer does not wish to speak. We vote on the severe reprimand." },
      ], end: "strict" },
    },
  },
};
