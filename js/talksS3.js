// ===================== B5c · zijmissies Akte III als gesprekken (10 dec) · B5d · The cast =====================
// Formaat als talksS1/S2. Kaartjes houden hun `fx` (tw, qEnd) en krijgen `key`; e, flag en r staan hier in `ends`.
// vol4b (de potten in de kelder) en vol6b (hun laatste rapport) blijven kaartjes: uitkomst van afgeven/schaduwen, en het is hún tekst.
const tw = S => (S.tunnel = S.tunnel || {});
const hoa = v => S => tw(S).hoa === v;

export const TALKSS3 = {
  // ── Mach mit! · maart 1984 · trappenhuis Kollwitzstraße 12 ─────────────────────────
  krautz84: {
    cast: {
      krautz: { n: "Frau Krautz", fig: "fig_vrouw", key: 0xe8d0a0 },
      pohl: { n: "Herr Pohl", fig: "fig_burger", key: 0xd9cfa8 },
    },
    ends: {
      yes: { e: { fam: 2 }, r: "‘Wonderful,’ says Frau Krautz, and she ticks your name on her list. One floor below, Herr Pohl starts looking for green paint." },
      no:  { e: { c: -1 }, r: "‘Everybody works on Saturdays,’ says Frau Krautz. She moves your name to ‘Courtyard (weeding)’, and she does it in ink." },
    },
    start: "stairs",
    nodes: {
      stairs: {
        lines: [
          { who: "nar", t: "On the second landing your neighbour Frau Krautz is standing between you and your door. She has a clipboard, and a biro on a string." },
          { who: "krautz", t: "Good evening, Genosse. Our house is going to take part in the competition ‘Mach mit!’. We want to win the Golden House Number." },
          { who: "krautz", t: "We have to paint the stairs, plant something in the courtyard and keep the wall newspaper up to date." },
          { who: "krautz", t: "Number 14 won it last year. I ask you, number 14! Those people keep rabbits on the balcony." },
          { who: "krautz", t: "I've put you down for painting. We'll be doing the stairs in green, on Saturday at eight o'clock in the morning." },
        ],
        clock: 12, silent: "list",
        opts: [
          { v: "nachfragen", t: "Ask who volunteered you.", say: "Who put my name on that list?", go: "who" },
          { t: "Agree.", say: "Green, on Saturday at eight. I'll be there.", end: "yes" },
          { t: "Plead Saturday work.", say: "I'm afraid I work on Saturdays, Frau Krautz.", end: "no" },
        ],
      },
      list: {
        lines: [
          { who: "nar", t: "She turns the clipboard round so that you can read it. It lists every flat in the house, with every name and a job for each of them." },
          { who: "krautz", t: "The people in flat 3 have volunteered for the wall newspaper. They don't know that yet.", note: { k: "n84flat3", txt: "March 1984: flat 3 ‘volunteered’ for the wall newspaper. Nobody lives in flat 3." } },
        ], go: "who",
      },
      who: {
        lines: [
          { who: "krautz", t: "The house community did, and it was unanimous. You weren't at the meeting, so you couldn't vote against it." },
          { who: "pohl", t: "Did you say green? There hasn't been any green paint in the shops since 1979. I've written to the Reichsbahn about it twice." },
          { who: "krautz", t: "Then you can find us some, Herr Pohl. I've put you down for ‘Paint (finding)’." },
        ],
        opts: [
          { t: "Agree.", say: "All right, we'll paint it green, if we can find any.", end: "yes" },
          { t: "Plead Saturday work.", say: "I'm afraid I work on Saturdays.", end: "no" },
        ],
      },
    },
  },

  // ── Two-tone · zaterdag · het trappenhuis ─────────────────────────────────────────
  twotone84: {
    cast: { krautz: { n: "Frau Krautz", fig: "fig_vrouw", key: 0xe8d0a0 } },
    ends: {
      two: { e: { fam: 2 }, r: "‘Two-tone,’ says Frau Krautz, and she writes it on the form. Later the jury will call it ‘a bold contrast’." },
      rep: { e: { g: 2, c: -3 }, r: "The tin goes into a file, with a question mark after Frau Krautz's name. The white paint stays on the walls. She passes it twice a day." },
    },
    start: "look",
    nodes: {
      look: {
        lines: [
          { who: "nar", t: "The stairs have been painted. From the ground floor to the third they are railway green, and from there to the top they are very, very white." },
          { who: "nar", t: "On the top step stands an empty paint tin from West Germany. Its label is cleaner than anything printed in the East." },
          { who: "krautz", t: "Herr Pohl's green paint ran out at the third floor. Then this tin was suddenly standing here, and nobody knows who brought it." },
          { who: "krautz", t: "The jury could come any day now, and the stairs have two colours. What are we going to call that?" },
        ],
        clock: 12, silent: "tin",
        opts: [
          { t: "Call it two-tone.", say: "We'll call it two-tone. It's modern, and we did it on purpose.", end: "two" },
          { v: "notieren", t: "Pick up the tin.", say: "Whose paint tin is this, Frau Krautz?", go: "tin" },
        ],
      },
      tin: {
        lines: [
          { who: "nar", t: "It says ‘Alpinaweiß, ten litres’. There was an address on the lid, but somebody has scraped half of it off." },
          { who: "krautz", t: "It was just standing on the landing. A tin of paint doesn't have to say where it comes from." },
          { who: "nar", t: "She holds the clipboard with both hands. There is white paint under her thumbnail." },
          { who: "krautz", t: "We only wanted to be finished before the jury came, Genosse.", tone: "whisper" },
        ],
        opts: [
          { t: "Call it two-tone.", say: "All right, then we'll call it two-tone.", end: "two" },
          { v: "melden", t: "Report the Western paint.", say: "This paint comes from the West. I'll have to take the tin to my office.", end: "rep" },
        ],
      },
    },
  },

  // ── The jury · september 1986 · het trappenhuis ───────────────────────────────────
  jury86: {
    cast: {
      chair: { n: "The jury chairman", fig: "fig_burger", key: 0xc8d8c0 },
      krautz: { n: "Frau Krautz", fig: "fig_vrouw", key: 0xe8d0a0 },
    },
    ends: {
      hang: { e: { fam: 2, c: -1 }, r: "The Golden House Number is hung over the front door. Within a week somebody has scratched ‘Stasi’ under it, very small. Frau Krautz polishes carefully round it." },
      back: { e: { c: 3, g: -2 }, r: "There is no form for giving back a Golden House Number, so the district invents one, and number 14 gets the prize. Frau Krautz waits on the landing now until you have gone past." },
      who:  { e: { d: 2 }, r: "‘Somebody suggested it to us,’ says the chairman. He won't say who it was, but for a moment he looks at the Hausbuch, where every visitor is written down." },
    },
    start: "award",
    nodes: {
      award: {
        lines: [
          { who: "nar", t: "The jury has arrived: three men from the district council and the National Front. Frau Krautz is wearing her best coat." },
          { who: "chair", t: "The jury has decided to award the Golden House Number to Kollwitzstraße 12." },
          { who: "krautz", t: "Oh, I don't know what to say.", tone: "whisper" },
          { who: "chair", t: "We were impressed by the ‘bold contrast’ on the stairs, and by the ‘exemplary vigilance in the house community’." },
          { who: "nar", t: "When he says the word ‘vigilance’, he looks at you. Then Frau Krautz looks at you, and so does everybody else on the stairs." },
        ],
        clock: 12, silent: "cry",
        opts: [
          { t: "Hang it up.", say: "It belongs to the whole house. Hang it up.", end: "hang" },
          { v: "nachfragen", t: "Ask who wrote ‘vigilance’.", say: "Who told you to write ‘vigilance’?", end: "who" },
          { t: "Give it back.", say: "Please take it back. I haven't earned it.", go: "recount" },
        ],
      },
      cry: {
        lines: [
          { who: "nar", t: "Frau Krautz is crying onto her clipboard. The names of the whole house begin to run, and she dabs at them with her sleeve." },
          { who: "krautz", t: "I've lived here since 1951. Nobody has ever given this house anything.", tone: "whisper" },
        ],
        opts: [
          { t: "Hang it up.", say: "You should hang it up, Frau Krautz.", end: "hang" },
          { v: "nachfragen", t: "Ask who wrote ‘vigilance’.", say: "Who told you to write ‘vigilance’?", end: "who" },
        ],
      },
      recount: {
        lines: [
          { who: "chair", t: "You want to give it back? Nobody has ever given one back before." },
          { who: "krautz", t: "He's only joking. He works in an office, and they like to joke there. Please, tell them that you're joking." },
        ],
        opts: [
          { t: "Insist.", say: "I'm not joking. Take it back.", end: "back" },
          { t: "Hang it up.", say: "Of course I'm joking. Hang it up.", end: "hang" },
        ],
      },
    },
  },

  // ── A dog named Cocci · 5 maart 1985 · kantoor · de kopie ─────────────────────────
  copy85: {
    cast: { kes: { n: "Major Kessler", fig: "fig_stasi", key: 0xc8d4e0 } },
    ends: {
      feed: { e: {} },
      why:  { e: { c: 2, g: -1 } },
    },
    start: "desk",
    nodes: {
      desk: {
        lines: [
          { who: "nar", t: "A report has come in from the passport control at Bornholmer Straße, and Kessler wants you to type it out. There are photographs clipped to it." },
          { who: "kes", t: "On the night of the twenty-first a cocker spaniel fell off a viewing platform in West Berlin and landed on our side of the border." },
          { who: "kes", t: "The border troops picked it up and called a vet. At 13.29 on the same day they gave it back to the West." },
          { who: "kes", t: "That crossing is in our district, so the paperwork is ours as well. I need a clean copy of the report by three o'clock." },
          { who: "kes", t: "Berlin has telephoned three times about it since this morning. Nobody there asked how the dog was." },
        ],
        clock: 12, silent: "photos",
        opts: [
          { t: "Feed in the paper.", say: "Two sheets and one carbon. You'll have it by three.", end: "feed" },
          { v: "nachfragen", t: "Ask about the dog's file.", say: "Why does a dog need a file?", go: "why" },
        ],
      },
      photos: {
        lines: [
          { who: "nar", t: "You look at the photographs. They show a dog, a barrier and a man in a West Berlin police cap. Nobody in them is smiling." },
          { who: "kes", t: "They wrote down what happened to that dog minute by minute. All you have to do is type it out. Can you do that?" },
        ],
        opts: [{ t: "Feed in the paper.", say: "You'll have it by three.", end: "feed" }],
      },
      why: {
        lines: [
          { who: "kes", t: "It crossed the state border without any papers. If it were a man, you wouldn't ask me why he needs a file." },
          { who: "kes", t: "And there is one good thing about a dog. It will never ask us if it can read it." },
        ], end: "why",
      },
    },
  },

  // ── Kessler leest de reinschrift ──────────────────────────────────────────────────
  dog85: {
    cast: { kes: { n: "Major Kessler", fig: "fig_stasi", key: 0xc8d4e0 } },
    ends: {
      note: { e: { g: 1 }, r: "You write one line about it, without any adjectives. The photographs go into an envelope. The file doesn't say what became of the dog." },
      obst: { e: { g: 3, c: -2 }, r: "Kessler likes the word ‘hinder’ and signs the report. The photographs had been taken in any case." },
      omit: { e: { g: -1, c: 2 }, r: "Kessler sees that your report leaves out the policeman's request, and he does not mention it. The file on the dog is closed." },
    },
    start: "line",
    nodes: {
      line: {
        lines: [
          { who: "nar", t: "Kessler reads your report about the dog. He follows every line with his pencil." },
          { who: "kes", t: "You have where it fell and who picked it up, you have the vet, and you have the minute when they gave it back. Not one field is empty." },
          { who: "nar", t: "There his pencil stops for a moment. He doesn't look at you. Then he turns the page." },
          { who: "kes", t: "There is one line here that I can't sign as it stands. The West Berlin policeman asks us not to take any photographs next time." },
          { who: "kes", t: "He says that he is only ‘a simple police officer’, and that he doesn't speak for the government of West Berlin." },
          { who: "kes", t: "And he said ‘next time’. So he thinks that there will be more dogs." },
          { who: "kes", t: "I'll sign whatever you write about it. But remember that other people are going to read it after me." },
        ],
        clock: 14, silent: "wait",
        opts: [
          { t: "Note it, nothing else.", say: "He asked us something, so we write down that he asked it.", end: "note" },
          { t: "Call it obstruction.", say: "He tried to hinder our documentation. I'll write it like that.", end: "obst" },
          { t: "Leave it out.", say: "A policeman with an opinion isn't an incident. I'll leave it out.", end: "omit" },
        ],
      },
      wait: {
        lines: [
          { who: "nar", t: "Kessler waits for your answer. He taps with his pencil on the photograph of the dog." },
          { who: "kes", t: "It has to go out at three o'clock, Genosse. The motorcycle is already downstairs." },
        ],
        opts: [
          { t: "Note it, nothing else.", say: "I'll write one line about it.", end: "note" },
          { t: "Leave it out.", say: "I'll leave it out.", end: "omit" },
        ],
      },
    },
  },

  // ── Preserved · maart 1985 · Kollwitzplatz, de bank ───────────────────────────
  jar85: {
    cast: {
      grab: { n: "Frau Grabowski", fig: "fig_burgeres", key: 0xf0d8e8 },
      mundt: { n: "Herr Mundt", fig: "fig_burger", key: 0xc8e0d0 },
    },
    ends: {
      take:  { e: { xp: 3, c: -1 }, r: "Mundt stops his stopwatch. ‘That was twenty-three years and two months,’ he says. The jar is still warm from her handbag." },
      retired: { e: { c: 1 }, r: "‘Then he'll be easy to find,’ says Frau Grabowski. ‘There's nothing in Thuringia except trees.’" },
    },
    start: "jar",
    nodes: {
      jar: {
        lines: [
          { who: "nar", t: "Frau Grabowski and Herr Mundt, your two old Volunteers, sit on their bench, and their dachshund Lotte III sleeps under it. Frau Grabowski holds up a jam jar." },
          { who: "nar", t: "There is a yellow duster in it. The lid has been closed with a rubber ring and sticking plaster, so that no air can get in." },
          { who: "grab", t: "This is the smell of the postman that we were watching in 1962. He sat on this bench, and we wiped it with a duster after him." },
          { who: "mundt", t: "Your office does the same thing now, for the tracker dogs. My nephew works there. They have a whole shelf of jars with dusters in them." },
          { who: "grab", t: "But we did it first, with our own jar and our own duster. I would like you to write that down somewhere." },
        ],
        clock: 12, silent: "lotte",
        opts: [
          { t: "Take the jar.", say: "Thank you. I'll take the jar to the office.", go: "book" },
          { v: "nachfragen", t: "Ask how they kept it.", say: "Where have you kept it for twenty-three years?", go: "where" },
          { t: "Say the postman retired.", say: "That postman has retired. He stopped working in 1979.", end: "retired" },
        ],
      },
      lotte: {
        lines: [
          { who: "nar", t: "Lotte III wakes up and sniffs at the jar through the glass. Then she goes back to sleep." },
          { who: "grab", t: "She never knew him, of course. The dog who knew him has been dead for years." },
        ], go: "where",
      },
      where: {
        lines: [
          { who: "grab", t: "I kept it in my pantry, between the plum jam and the gherkins, and I put a label on it." },
          { who: "mundt", t: "We only moved it once, in 1971. There were a lot of gherkins that year." },
        ], go: "book",
      },
      // het ene moment dat niet grappig is (Verhaal 3.0): ook zij schreven die nacht een tijd op
      book: {
        lines: [
          { who: "nar", t: "Herr Mundt takes an old notebook out of his coat, in case you need the postman's times for the label. It is the one from 1962." },
          { who: "nar", t: "He turns one page too many, and then he doesn't turn it back. You read: ‘15.9.62. Ten past one.’ The line after it is empty.", tone: "calm",
            note: { k: "n85mundt", txt: "March 1985: Mundt's notebook from 1962 has an entry for 15.9.62, 01.10. A time, and an empty line after it." } },
          { who: "grab", t: "Lotte had to go out again that night, so we were down here. We both heard it, a long way off." },
          { who: "mundt", t: "I always write the time first. What it was comes after that, when somebody has told us." },
          { who: "grab", t: "We gave your office every page about the postman. Nobody ever asked us about this one." },
        ],
        opts: [
          { v: "nachfragen", t: "Tell him to write it.", say: "You know what you heard, Herr Mundt. Write it down.", go: "line" },
          { t: "Take the jar.", say: "I'll take the jar to the office and have it registered.", end: "take" },
        ],
      },
      line: {
        lines: [
          { who: "nar", t: "He holds the notebook out to you, open, with the pencil lying in the fold." },
          { who: "mundt", t: "We only heard it, Genosse. You'd have known what it was." },
          { who: "nar", t: "You look at the empty line. Then you give him back the pencil, and Frau Grabowski gives you the jar." },
        ], end: "take",
      },
    },
  },

  // ── Unter den Linden · 6 juni 1987, nacht · de Volkspolizei ───────────────────────
  linden87: {
    cast: {
      vopo: { n: "The duty officer", fig: "fig_vopo", key: 0xb8c8a8 },
      grab: { n: "Frau Grabowski", fig: "fig_burgeres", key: 0xf0d8e8 },
      mundt: { n: "Herr Mundt", fig: "fig_burger", key: 0xc8e0d0 },
    },
    ends: {
      sign:  { e: { c: 1 }, r: "At the door a boy with a mohican lets Frau Grabowski go first. She thanks him, and then she makes a note of what he looks like." },
      leave: { e: { g: 1, fam: -1 }, r: "They are released at six in the morning, in an excellent mood. Mundt has timed every arrest with his stopwatch. He sends you the figures by post." },
      ask:   { e: { xp: 3 }, r: "‘They shouted that the Wall must go,’ says Frau Grabowski. ‘All of them together.’ She says it a second time, rather loudly, and looks at the door." },
    },
    start: "desk",
    nodes: {
      desk: {
        lines: [
          { who: "nar", t: "It is past midnight, at Whitsun. The police have arrested young people who were listening to a concert beyond the Wall. The station is full of boys in leather." },
          { who: "nar", t: "At the end of the row sit your two Volunteers, with their dachshund. Frau Grabowski is eighty-nine, and Herr Mundt is ninety-one." },
          { who: "vopo", t: "They gave me your name, Genosse. They gave me your name before they gave me their own." },
          { who: "mundt", t: "We were only there to observe the young people. They were very loud, and the music from the West was even louder." },
          { who: "mundt", t: "I timed all the songs. Last night it was David Bowie with ‘Heroes’. It took six minutes and ten seconds, and I'd call it hostile.", note: { k: "n87heroes", txt: "Whitsun 1987, Unter den Linden: Mundt timed ‘Heroes’, heard from the West. Six minutes ten." } },
        ],
        clock: 14, silent: "bench",
        opts: [
          { t: "Sign them out.", say: "They belong to me. I'll sign, and you let them go.", end: "sign" },
          { v: "nachfragen", t: "Ask what they heard.", say: "What else did you hear out there?", end: "ask" },
          { t: "Leave them overnight.", say: "You can keep them here until the morning.", go: "night" },
        ],
      },
      bench: {
        lines: [
          { who: "nar", t: "You sit down with them on the bench. A boy with a safety pin through his ear gives his shoelace to Lotte III, and she eats it." },
          { who: "grab", t: "That boy is from Köpenick, and he's seventeen. He told me that himself, and I hadn't even asked him." },
          { who: "nar", t: "At the desk the duty officer stops typing. Then he types two more words." },
          { who: "grab", t: "I only meant that he has nice manners.", tone: "whisper" },
        ],
        opts: [
          { t: "Sign them out.", say: "I'll sign for them.", end: "sign" },
          { v: "nachfragen", t: "Ask what they heard.", say: "What were they singing?", end: "ask" },
        ],
      },
      night: {
        lines: [
          { who: "vopo", t: "Are you sure? You want me to keep two pensioners here overnight, with the punks?" },
          { who: "mundt", t: "That's excellent. Then we'll be able to observe them the whole night." },
        ], end: "leave",
      },
    },
  },

  // ── Two hundred pairs · september 1987 · kamer 412 ────────────────────────────────
  hoa87: {
    cast: { hoa: { n: "Nguyen Thi Hoa", fig: "fig_burgeres", key: 0xe8e0c0 } },
    ends: {
      take:     { e: { g: 3, c: -4 }, r: "Two men carry the sewing machine out of the room, and Hoa holds the door open for them. The finished trousers stay on the bed. Nobody has any orders about trousers." },
      customer: { e: { c: 2, fam: 1 }, r: "She takes your measurements and keeps them all in her head. The trousers fit you better than anything you own. Katrin asks you where they come from." },
      closed:   { e: { c: 3, g: -1 }, r: "You write ‘No findings’. At ten o'clock the machine starts up again. In October the neighbour who complained buys a pair of trousers as well." },
    },
    start: "back",
    nodes: {
      back: {
        lines: [
          { who: "nar", t: "A neighbour complained about noise at this hostel for Vietnamese workers. You let yourself into room 412 and find a sewing machine." },
          { who: "hoa", t: "Are you from the hostel office? No, I don't think so. The people from the hostel office knock." },
          { who: "hoa", t: "For four years I've worked at the clothing factory, and I sew the same seam all day. In the evening I make trousers here." },
          { who: "hoa", t: "I've made two hundred pairs since the spring. Your neighbours buy them from me, because they can't get them in the shops." },
        ],
        clock: 12, silent: "seam",
        opts: [
          { v: "nachfragen", t: "Ask what it's for.", say: "What do you need the money for?", go: "why" },
          { t: "Confiscate the machine.", say: "You can't trade without a licence. I'm taking the machine.", end: "take" },
          { t: "Close the complaint.", say: "It was only about noise. I'll write that there were no findings.", end: "closed" },
        ],
      },
      seam: {
        lines: [
          { who: "nar", t: "You don't say anything. She takes off her coat and sits down at the machine, but she doesn't switch it on." },
          { who: "hoa", t: "You can wait, if you like. I wait every day. I wait until the shop has something to sell." },
        ], go: "why",
      },
      why: {
        lines: [
          { who: "hoa", t: "My family in Hanoi needs bicycles, and I want to send some home. But the shops here tell us that there are none for us." },
          { who: "hoa", t: "When I go home, I may take one crate with me, and five bicycles fit in it. My crate isn't full yet." },
        ],
        opts: [
          { t: "Order a pair.", say: "Make me a pair as well. I'll pay a hundred marks in cash.", end: "customer" },
          { t: "Close the complaint.", say: "It was only about noise. I'll write that there were no findings.", end: "closed" },
          { t: "Confiscate the machine.", say: "I'm sorry, but I have to take the machine.", end: "take" },
        ],
      },
    },
  },

  // ── The rule · november 1988 · kamer 412 ──────────────────────────────────────────
  hoa88: {
    cast: { hoa: { n: "Nguyen Thi Hoa", fig: "fig_burgeres", key: 0xe8e0c0 } },
    ends: {
      home:   { e: { g: 3, c: -8 }, r: "She flies home from Schönefeld on a Tuesday. The crate with the bicycles follows by sea. She doesn't look back at you." },
      delay:  { e: { c: 6, d: 6 }, r: "Your memo needs three more signatures, and one of those people is away until March. By the time he is back, nobody wants to sign it any more." },
      church: { e: { c: 4, d: 4, g: -2 }, r: "Pastor Kühn finds a room for her above the parish hall. In January the factory stops asking where she is." },
    },
    start: "window",
    nodes: {
      window: {
        lines: [
          { who: "nar", t: "You are back in the hostel, in room 412. Hoa is standing at the window. She is expecting a child, and her coat hardly closes over it." },
          { who: "nar", if: hoa("taken"), t: "There are four marks on the lino where her sewing machine used to be. You took it away, and it is still in your evidence room." },
          { who: "nar", if: hoa("customer"), t: "You are wearing the trousers that she made for you. She looks at the seam and not at your face." },
          { who: "hoa", if: hoa("closed"), t: "Last year you wrote ‘no findings’ about me. I haven't forgotten it. I asked a friend to read it out to me." },
          { who: "hoa", t: "The director says that I can't have a child here. I have to take the plane home, or I have to go to the clinic. I can choose." },
          { who: "hoa", t: "He says that it's in the agreement. Two governments signed it, and neither of them asked me." },
          { who: "hoa", t: "You're a man who signs things. Please sign something for me.", tone: "cut" },
        ],
        clock: 15, silent: "wait",
        opts: [
          { t: "Confirm the departure.", say: "There is an agreement, and I have to keep to it.", end: "home" },
          { v: "luegen", t: "Lose the paperwork.", say: "Papers get lost sometimes. Yours are going to get lost.", end: "delay" },
          { t: "Send her to the church.", say: "Go to Pastor Kühn at the Zionskirche. He takes people in.", end: "church" },
        ],
      },
      wait: {
        lines: [
          { who: "nar", t: "She waits for your answer. A tram goes by in the street, and the window shakes until it has passed." },
          { who: "hoa", t: "At the factory they say that if you are silent, you have signed." },
        ],
        opts: [
          { t: "Confirm the departure.", say: "There is an agreement, and I have to keep to it.", end: "home" },
          { v: "luegen", t: "Lose the paperwork.", say: "Papers get lost sometimes. Yours are going to get lost.", end: "delay" },
          { t: "Send her to the church.", say: "Go to Pastor Kühn at the Zionskirche. He takes people in.", end: "church" },
        ],
      },
    },
  },

  // ── The other side · 19 september 1989 · Kollwitzplatz ────────────────────────────
  west89: {
    cast: {
      grab: { n: "Frau Grabowski", fig: "fig_burgeres", key: 0xf0d8e8 },
      mundt: { n: "Herr Mundt", fig: "fig_burger", key: 0xc8e0d0 },
    },
    ends: {
      luck: { e: { fam: 1 }, r: "‘We'll be very discreet,’ says Frau Grabowski, and she puts on the veil that she wore in 1962. Everybody in the street looks at it." },
      stay: { e: { c: 1 }, r: "Mundt hands you Lotte III's lead. ‘Then it's you,’ he says. Frau Grabowski shows you which corner to look at, and how often." },
    },
    start: "bench",
    nodes: {
      bench: {
        lines: [
          { who: "nar", t: "Frau Grabowski and Herr Mundt sit on their bench with a thermos flask and the stopwatch. Today they also carry a string bag and passports with visas for the West." },
          { who: "grab", t: "Herr Mundt has a cousin in Spandau. He has invited us every year since 1964, and we have never gone." },
          { who: "mundt", t: "We couldn't go, because somebody had to watch the square." },
          { who: "grab", t: "It's only for one day. We'd like to see what we've been missing, and we'll write you a report about it." },
        ],
        clock: 12, silent: "thermos",
        opts: [
          { t: "Wish them luck.", say: "Good luck, both of you. I'd like your report on Monday.", end: "luck" },
          { v: "nachfragen", t: "Ask why now.", say: "You've waited for twenty-five years. Why are you going now?", go: "why" },
          { t: "Ask who'll watch.", say: "And who is going to watch the square while you're away?", end: "stay" },
        ],
      },
      thermos: {
        lines: [
          { who: "nar", t: "Mundt pours coffee into two lids and gives you one of them. It is real coffee, and he doesn't tell you where he got it." },
          { who: "mundt", t: "This month thousands of people have run away across the Hungarian border. We are going to take the S-Bahn." },
        ], go: "why",
      },
      why: {
        lines: [
          { who: "grab", t: "Everybody is leaving for the West. We thought that somebody ought to go and see what it's like there first." },
          { who: "nar", t: "While she says it she looks at the corner by the letter box, as she does every few minutes." },
          { who: "grab", t: "I always thought that my boy would come round that corner one day and find nobody here. He went missing in 1945. He'd be sixty-seven." },
          { who: "mundt", t: "It's one day, I told her. We're both over ninety. If he has waited this long, he can wait until the evening." },
        ],
        opts: [
          { t: "Wish them luck.", say: "Then go and see it. But do come back.", end: "luck" },
          { t: "Offer to watch.", say: "Go. I'll sit here with the dog until this evening.", end: "stay" },
        ],
      },
    },
  },

  // ════════════════════ B5d · The cast · september 1983 ════════════════════
  // Echte zaak: camera in een gipsarm (1982); de dienst beloonde verstopideeën. Hier: het Neuererwesen van de Kreisdienststelle.
  // ideas83 kiest de verstopplek (tunnel.cast.hide), photo op Kollwitzplatz, review83 = de commissie (+ het rapport van de Volunteers).
  ideas83: {
    cast: { kes: { n: "Major Kessler", fig: "fig_stasi", key: 0xc8d4e0 } },
    ends: {
      cast: { e: { g: 1, fam: -1 }, fx: S => { (tw(S).cast = tw(S).cast || {}).hide = "cast"; }, r: "Kessler telephones the Poliklinik. On Monday they put your left arm in plaster, although nothing is wrong with it. By Tuesday it itches." },
      bag:  { e: {}, fx: S => { (tw(S).cast = tw(S).cast || {}).hide = "bag"; }, r: "Kessler takes a string bag out of his own drawer. ‘It's my wife's,’ he says. ‘I want it back, and she wants a cabbage in it.’" },
      can:  { e: { c: 1 }, fx: S => { (tw(S).cast = tw(S).cast || {}).hide = "can"; }, r: "The caretaker lends you a zinc watering can. He has never watered anything with it, and you aren't going to either." },
    },
    start: "circ",
    nodes: {
      circ: {
        lines: [
          { who: "nar", t: "Kessler comes into your office with a circular from headquarters. Four people have already signed it and passed it on, and he is the fifth." },
          { who: "kes", t: "It's about new ideas from the workforce. Headquarters wants every office to send in a suggestion, and that includes us. We have until the thirtieth." },
          { who: "kes", t: "They want to know how we can hide a camera in the street. The winner gets a prize, a certificate and a handshake." },
          { who: "kes", t: "Last year our colleagues in Leipzig hid a camera in a plaster cast. The man had really broken his arm." },
          { who: "kes", t: "Nobody in this office has broken his arm, at least not yet. So I need an idea from you, Genosse." },
        ],
        clock: 14, silent: "think",
        opts: [
          { t: "Propose a plaster cast.", say: "We'll use a plaster cast as well, but a better one than Leipzig's.", go: "castq" },
          { t: "Propose a shopping bag.", say: "We could use a shopping bag. Everybody carries one.", end: "bag" },
          { t: "Propose a watering can.", say: "We could hide it in a watering can.", go: "canq" },
        ],
      },
      think: {
        lines: [
          { who: "nar", t: "You can't think of anything. Kessler takes the form for suggestions out of his folder and pushes it across to you." },
          { who: "kes", t: "Somebody upstairs is keeping a list of the offices that have no ideas. We were on it last year." },
        ],
        opts: [
          { t: "Propose a shopping bag.", say: "Then we'll hide it in a shopping bag.", end: "bag" },
          { t: "Propose a plaster cast.", say: "Then we'll hide it in a plaster cast.", go: "castq" },
        ],
      },
      castq: {
        lines: [
          { who: "kes", t: "So you want to be better than Leipzig. And whose arm are you going to put it on?" },
          { who: "kes", t: "The Poliklinik will put anything in plaster if the form comes from us. They would even do you." },
        ],
        opts: [{ t: "Offer your arm.", say: "We'll use mine, the left one.", end: "cast" }, { t: "Take the bag instead.", say: "On reflection: a shopping bag.", end: "bag" }],
      },
      canq: {
        lines: [
          { who: "kes", t: "You want to carry a watering can through Prenzlauer Berg? There's nothing to water here." },
          { who: "kes", t: "Well, there is the cemetery. All right, do it. The dead won't tell anybody about your camera." },
        ], end: "can",
      },
    },
  },

  review83: {
    cast: {
      kes: { n: "Major Kessler", fig: "fig_stasi", key: 0xc8d4e0 },
      ots: { n: "Hauptmann Wenzel, OTS", fig: "fig_burger", key: 0xd0d0d8 },
    },
    ends: {
      submit: { e: { g: 2, xp: 3 }, flag: "castPrize", r: "You get a certificate, a handshake and three hundred marks. Six months later the technicians send round a circular in which the whole thing was their own idea." },
      volun:  { e: { c: 2, g: -1 }, r: "Under ‘field test’ Wenzel writes ‘detected by pensioners’. Your suggestion comes back to you with a paperclip on it." },
      withd:  { e: { c: 1 }, r: "You withdraw your idea. Kessler sends in Leipzig's plaster cast with a new date on it, and it wins a handshake." },
    },
    start: "table",
    nodes: {
      table: {
        lines: [
          { who: "nar", t: "You are in Kessler's office. Hauptmann Wenzel from the technical department has come to judge your hidden camera. He has your photograph in front of him." },
          { who: "ots", if: S => (tw(S).cast || {}).pics, t: "It's a sharp picture, and it's straight. It shows a pensioner on a bench, and she doesn't seem to have noticed anything." },
          { who: "ots", if: S => !(tw(S).cast || {}).pics, t: "All I can see is a grey shape. It might be a bench, or it might be the television tower." },
          { who: "ots", if: S => (tw(S).cast || {}).hide === "cast", t: "But your plaster cast is too clean. After a week nobody's cast is as clean as that. Please write that down." },
          { who: "ots", if: S => (tw(S).cast || {}).hide === "bag", t: "But you hid the camera in a string bag. I can see it through the string." },
          { who: "ots", if: S => (tw(S).cast || {}).hide === "can", t: "But you were carrying a watering can in September, in a square without any flowers." },
          { who: "kes", t: "And then there is this report. Somebody handed it in at the front desk at eleven o'clock. It's on lined paper, in two different handwritings." },
          { who: "nar", t: "You read: ‘One (1) man aged forty to fifty was photographing a bench. His camera was hidden, but he did it clumsily.’ It comes from your own two Volunteers.", note: { k: "n83cast", txt: "Sept. 1983: two pensioners from the bench reported your test photograph within the hour." } },
        ],
        clock: 15, silent: "kes",
        opts: [
          { t: "Submit it anyway.", say: "It was a field test, and it worked. Please submit it.", end: "submit" },
          { v: "melden", t: "Attach their report.", say: "Put the pensioners' report in with it. That's useful data.", end: "volun" },
          { t: "Withdraw the suggestion.", say: "I'd rather withdraw the suggestion.", end: "withd" },
        ],
      },
      kes: {
        lines: [
          { who: "kes", t: "So the newest technology of this Ministry was discovered by two pensioners and a dachshund." },
          { who: "kes", t: "Leipzig must never find out about this. You won't tell them, will you, Wenzel?" },
          { who: "ots", t: "Leipzig hears about everything, Major. That is what this Ministry is for." },
        ],
        opts: [
          { t: "Submit it anyway.", say: "Please submit it anyway.", end: "submit" },
          { t: "Withdraw the suggestion.", say: "I'd rather withdraw it.", end: "withd" },
        ],
      },
    },
  },
};
