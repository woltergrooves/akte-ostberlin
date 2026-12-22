// ===================== Spoor C · W4 · de tweede loopbaan (21 dec) =====================
// Drie zijwegen (W4-OPZET.md): Abteilung M (post), de Passkontrolle in de Bornholmer Straße, en zelf berichten schrijven.
// Los van de hoofdlijn en van de vraag wie IM „Fenster“ was: hier staan geen sporen van de schrijver.
// Alle namen zijn verzonnen; de dienstdoende Oberstleutnant van 9 november krijgt geen naam en geen citaat.

const K = { kessler: { n: "Kessler", fig: "fig_stasi", key: 0xf3e6c4 } };
const M = { som: { n: "Oberleutnant Sommerfeld", fig: "fig_burgeres", key: 0xd8d0b0, faceId: "w4som" } };
const P = { thi: { n: "Hauptmann Thieme", fig: "fig_stasi", key: 0xb8c4c0, faceId: "w4thi" } };
const RAD = { rad: { n: "Herr Rademacher", fig: "fig_burger", key: 0xb8c8e0, faceId: "w4rad" } };
const V = { vol: { n: "Major Vollmer", fig: "fig_burger", key: 0xd8d8c8, faceId: "w4vol" } };
const w4 = S => S.w4 || {};

export const TALKSW4 = {
  // ── de Abordnung: twee keer aangeboden (1976 en 1984) ─────────────────────────────
  w4offer: {
    cast: { ...K },
    ends: {
      m: { e: { g: 1 }, r: "Kessler signs the form. From next month you spend one morning a month in the back rooms of the sorting office, with Abteilung M. Officially you are ‘learning about paper’." },
      pke: { e: { g: 1 }, r: "Kessler signs the form. From next month you stand one shift a month at the crossing in Bornholmer Straße, in the uniform of the border troops. You don't belong to the border troops, and nobody is supposed to notice." },
      stay: { e: { fam: 1 }, r: "Kessler tears the form in half and writes his shopping on the back. ‘Good,’ he says. ‘Then I don't have to explain to anybody where you are.’" },
    },
    start: S => S.ch === 3 ? "in84" : "in76",
    nodes: {
      in76: { lines: [
        { who: "nar", t: "Kessler has a form on his desk that he has clearly already read twice, and he turns it round so that you can read it too." },
        { who: "kessler", t: "Two other departments are short of people. Each of them wants one reliable officer from us, for one shift a month." },
        { who: "kessler", t: "I am supposed to volunteer somebody. I would rather you volunteered yourself, because that looks better in both our files." },
      ], go: "what" },
      in84: { lines: [
        { who: "nar", t: "Kessler pushes a form across the desk. You have seen the same form before, in 1976. Only the date and the paper are different." },
        { who: "kessler", t: "They are asking for people again. The whole country wants to leave, so somebody has to read its letters and check its passports." },
        { who: "kessler", t: "It is one shift a month, on top of your own work. You can say no. People have said no to worse things and kept their desks." },
      ], go: "what" },
      what: { lines: [
        { who: "kessler", t: "Abteilung M looks at the post. You sit in a warm room and sort envelopes, and nobody ever learns that you exist." },
        { who: "kessler", t: "Passport control is at the crossing in Bornholmer Straße. It is cold there, and people look you in the face while you check their papers." },
      ], opts: [
        { t: "Choose Abteilung M.", say: "I'll take the letters. I would rather read people than have to look at them.", end: "m" },
        { t: "Choose the crossing.", say: "I'll take Bornholmer Straße. If I send somebody back, I want to see who it is.", end: "pke" },
        { t: "Stay at your desk.", say: "I have enough people of my own to look after. Please send somebody else.", end: "stay" },
      ] },
    },
  },

  // ── Abteilung M, Akte II: de zus in Wedding ───────────────────────────────────────
  w4m1: {
    cast: { ...M },
    ends: {
      pass: { e: { c: 4, d: 3 }, flag: "w4PagelPass", r: "The letter goes back on the belt with ten thousand others. Sommerfeld writes ‘no operational interest’ in the book, and you sign your name beneath it." },
      hold: { e: { g: 2, c: -4 }, flag: "w4PagelHold", r: "The letter goes into a grey box with a number. Frau Pagel will wait for an answer, and then she will write again, and that letter will have the same handwriting." },
      note: { e: { c: 1, xp: 2 }, flag: "w4PagelNote", r: "You copy the address into your own notebook and put the letter in the box. Now one more person knows where it should have gone." },
    },
    start: "in",
    nodes: {
      in: { lines: [
        { who: "nar", t: "A back room in the sorting office, half past five in the morning. Oberleutnant Sommerfeld of Abteilung M has kept one envelope for you." },
        { who: "som", t: "This is Frau Pagel from Raumerstraße. She is seventy-four and can't manage the stairs any more, so she writes to her sister in Wedding on the first of every month." },
        { who: "som", t: "Her handwriting has the same slope as the hand on a leaflet from the spring. So everything she writes goes into the box until somebody has compared them." },
        { who: "you", t: "And has anybody compared them?" },
        { who: "som", t: "The handwriting expert has been on a course since May. We have seven of her letters now, and her sister hasn't received one of them." },
        { who: "nar", t: "The envelope has already been opened. You read: ‘Dear Lene, I have thought about it, and I believe it was what I said about your hat.’" },
        { who: "nar", t: "‘If it was the hat, then I am sorry. It suited you. Please write to me, even if it is only to say that you are still angry.’" },
        { who: "som", t: "Last month she thought that it was the birthday card. Is it the belt or the box, comrade? The van leaves at half past seven." },
      ], opts: [
        { v: "schweigen", t: "Let the letter go.", say: "Please put it back on the belt, comrade. I can't see anything in it that would interest us.", end: "pass" },
        { v: "melden", t: "Keep to the rule.", say: "A rule is a rule until the expert comes back. Put it with the other seven.", end: "hold" },
        { v: "notieren", t: "Copy down the address.", say: "Put it in the box, but let me write down the address of the sister first.", end: "note" },
      ] },
    },
  },
  // ── Abteilung M, Akte III (1989): de zak ─────────────────────────────────────────
  w4m2: {
    cast: { ...M },
    ends: {
      home: { e: { d: 5, c: 6 }, flag: "w4Sack", r: "You carry out a mail sack in the boot of an office car, under a blanket and a case of beer. At home it goes behind the coal, and you tell Katrin that it is old newspapers." },
      burn: { e: { g: 2, c: -6 }, flag: "w4Burn", r: "The boiler man opens the door without a word. Letters burn badly in bundles, so you untie them, and that is how you learn how many of them begin with ‘Dear Mother’." },
      post: { e: { d: 7, c: 9 }, flag: "w4Posted", r: "On the way home you stop at eleven letter boxes. For a week letters arrive that are up to thirteen years old, and the post office receives a great many complaints about the delay." },
    },
    start: "in",
    nodes: {
      in: { lines: [
        { who: "nar", t: "The same back room at the sorting office, 1989. There are three more machines in it, and Sommerfeld has grey hair and a cough from the steam." },
        { who: "som", t: "The cupboard has to be empty by the end of the month. In all my years here nobody has ever given me an order and forgotten to say why." },
        { who: "nar", t: "She unlocks a steel cupboard. On the lower shelf lies a mail sack, tied shut, with a label from 1976." },
        { who: "nar", t: "The bundle on top says ‘Pagel, Raumerstraße’. You remember a hat.", if: S => !!(S.flags?.w4PagelPass || S.flags?.w4PagelHold || S.flags?.w4PagelNote) },
        { who: "som", t: "These were held back for comparison. Nobody ever compared them, and after a year you can't deliver a letter without explaining it." },
        { who: "som", t: "There are four hundred and twelve of them. I counted them once at Christmas. I have to sign that they were destroyed, and I would like somebody else to carry them." },
      ], go: "ask" },
      ask: { lines: [
        { who: "som", t: "I will sign the form now, and then I will make coffee. That takes me ten minutes, and I never look at the cupboard while I do it." },
      ], opts: [
        { t: "Take the sack home.", say: "Make the coffee strong. I will carry the sack down to the car.", end: "home" },
        { t: "Post every letter.", say: "They have stamps on them. Somebody paid for these letters to arrive.", end: "post" },
        { v: "melden", t: "Burn it, as ordered.", say: "Show me where the boiler room is. Then it is done, and you have signed for something true.", end: "burn" },
      ] },
    },
  },

  // ── Passkontrolle, Akte II: Herr Rademacher ──────────────────────────────────────
  w4p1: {
    cast: { ...P, ...RAD },
    ends: {
      in: { e: { c: 4, d: 4 }, flag: "w4RadIn", r: "You stamp the visa. Rademacher walks past the barrier into the East with his cake held in front of him like a tray of glasses. Thieme looks at the clock and writes nothing down, and you see him decide it." },
      back: { e: { g: 2, c: -3 }, flag: "w4RadBack", r: "He doesn't argue. He asks whether the cake could go through without him, and Thieme says that a cake needs a customs form. Rademacher walks back over the bridge with it." },
      cake: { e: { c: 2, d: 1 }, flag: "w4RadCake", r: "After your shift you take the cake to Schönfließer Straße. An old woman opens the door, and you say that her son has been delayed and that the cake is from him. She looks at your uniform for longer than at the cake." },
    },
    start: "in",
    nodes: {
      in: { lines: [
        { who: "nar", t: "The crossing at Bornholmer Straße, a Sunday morning. You sit in the booth in a border-troops jacket that is too tight across the shoulders." },
        { who: "thi", t: "The next one is Rademacher, from Wedding. He comes every month to visit his mother in Schönfließer Straße, four hundred metres from here." },
        { who: "rad", t: "Good morning. Here is my identity card, here is the permit, and this is a cake. She is eighty today. There is a card in the box, you'll want to read it." },
        { who: "nar", t: "You read the card: ‘Dear Mutti, this is only the small tin. For your eighty-first I'll bring you the big one. Your Heinz.’" },
        { who: "nar", t: "All his papers are right. But since last night his name has been on the search list, with one word beside it: ‘Einreisesperre’. No entry." },
        { who: "you", t: "Does the list say why he is barred?" },
        { who: "thi", t: "The list never says why. If it did, people would start to have opinions about it, and then we would need a second list." },
      ], opts: [
        { v: "schweigen", t: "Stamp it anyway.", say: "Everything is in order, Herr Rademacher. Here is your visa, and I hope that your mother enjoys the cake.", end: "in" },
        { v: "melden", t: "Send him back.", say: "I'm sorry, Herr Rademacher. You are not permitted to enter today, and I can't tell you the reason.", end: "back" },
        { t: "Keep only the cake.", say: "You can't come in today. But if you leave the cake here with me, it will arrive.", end: "cake" },
      ] },
    },
  },
  // ── Passkontrolle, Akte III: Rademacher, tien jaar later ─────────────────────────
  w4p2: {
    cast: { ...P, ...RAD },
    ends: {
      in: { e: { c: 6, d: 7 }, flag: "w4RadIn2", r: "He is back at the barrier at five to two in the morning, five minutes before his visa runs out. He says only: ‘I was in time.’ He shakes your hand through the gap under the glass, which is not allowed either." },
      word: { e: { c: 1, d: 2 }, flag: "w4RadWord", r: "At six you ring the ward in Friedrichshain and tell a nurse that the old lady's son is waiting at the bridge. She asks who is calling. ‘The bridge,’ you say." },
      back: { e: { g: 2, c: -6 }, flag: "w4RadBack2", r: "He nods as if you had told him the time. Then he stays at the white line for almost an hour, looking at the houses, until a guard asks him to do it from his own side." },
    },
    start: S => (S.flags || {}).w4RadIn || (S.flags || {}).w4RadBack || (S.flags || {}).w4RadCake ? "again" : "first",
    nodes: {
      again: { lines: [
        { who: "nar", t: "Bornholmer Straße, late in the afternoon. The man in front of your booth has less hair than in the seventies, and this time he has brought no cake." },
        { who: "rad", t: "Rademacher, from Wedding. You won't remember me. I promised my mother the big cake tin for her eighty-first, and I never got it across this bridge." },
      ], go: "ill" },
      first: { lines: [
        { who: "nar", t: "Bornholmer Straße, late in the afternoon. A man in his fifties puts his papers under the glass, and his hands are not quite steady." },
        { who: "rad", t: "My name is Rademacher, I come from Wedding. My mother lives in Schönfließer Straße, four hundred metres from here." },
      ], go: "ill" },
      ill: { lines: [
        { who: "rad", t: "She is in hospital in Friedrichshain. The doctor rang me this morning and said that I should come today, not at the weekend." },
        { who: "nar", t: "His name is on the search list. The word beside it is ‘Einreisesperre’, and somebody has typed it out again every year since 1976." },
        { who: "thi", t: "I know what you are going to ask me. I have already telephoned. The department that barred him was dissolved five years ago." },
        { who: "you", t: "Then who can lift the ban?" },
        { who: "thi", t: "The department that barred him." },
      ], opts: [
        { t: "Let him in.", say: "You have until two in the morning, Herr Rademacher. Please be back at this window before then.", end: "in" },
        { t: "Pass on a message.", say: "I can't let you in. But tell me the ward and the name, and I will ring them myself.", end: "word" },
        { v: "melden", t: "Send him back.", say: "I'm sorry. The entry ban still stands, and there is nobody left who can cancel it.", end: "back" },
      ] },
    },
  },
  // ── Passkontrolle, 9 november 1989 ────────────────────────────────────────────────
  w4p89: {
    cast: { ...P, frau: { n: "Young woman", fig: "fig_vrouw", key: 0xe0c0b0, faceId: "w4frau" }, man: { n: "Man in a parka", fig: "fig_arbeider", key: 0xb8c0a8, faceId: "w4man" }, ...RAD },
    ends: {
      lift: { e: { c: 6, fam: 4 }, flag: "w4Lift", r: "You put your shoulder under the barrier next to Thieme's. It is much lighter than it looks, because it has a counterweight. For twenty-eight years one man could have lifted it alone." },
      booth: { e: { c: -2, g: 1 }, flag: "w4Booth", r: "You stay in the booth with the date stamp in your hand. Several people stop and hold out their identity cards to you, from habit. You stamp them all, on the empty page, with the right date." },
      cross: { e: { c: 3, fam: 6 }, flag: "w4Cross", r: "You hang the jacket on the chair and walk across with the others. A stranger gives you sparkling wine and asks where you are from. ‘From the booth,’ you say, and he hugs you." },
    },
    start: "in",
    nodes: {
      in: { lines: [
        { who: "nar", t: "Bornholmer Straße, half past eight in the evening. A hundred people are standing in front of the barrier, and nobody has told you why." },
        { who: "man", t: "It was on television. We can travel at once, without delay. So here we are, at once, and you are the delay." },
        { who: "thi", t: "The Oberstleutnant is telephoning. He has been telephoning since seven, and nobody at the other end wants to have heard the question." },
        { who: "nar", t: "By nine the crowd fills Bornholmer Straße as far back as you can see. People are calling: ‘Open the gate! We'll come back!’" },
        { who: "thi", t: "Now there is an order. We let the loudest ones out, one at a time, to take off the pressure. The stamp goes here, half across the photograph." },
        { who: "nar", t: "A stamp there makes the identity card invalid. The people in the queue are laughing, because nobody has told them that they can't come back." },
      ], opts: [
        { v: "melden", t: "Stamp the photographs.", say: "Next, please. Hold your card flat against the glass, so that I can reach the photograph.", flag: "w4Stamp", go: "back" },
        { t: "Stamp the empty page.", say: "Next, please. I'm putting it on the empty page. Leave the photograph as it is.", flag: "w4Beside", go: "back" },
        { t: "Tell them quietly.", say: "Listen to me. With this stamp they won't let you back in. Think about it before you go through.", flag: "w4Told", go: "back" },
      ] },
      back: { lines: [
        { who: "nar", t: "Towards eleven the first ones come back over the bridge. They only wanted to have a look. A young woman pushes her card under the glass." },
        { who: "frau", t: "We were only over there for twenty minutes. Our two children are asleep at home, and we told the neighbour that we'd be back before midnight." },
        { who: "nar", t: "The stamp is across her photograph. It isn't yours; it comes from the next booth. According to the order she no longer lives in this country." },
      ], opts: [
        { t: "Let her go home.", say: "Go home to your children. I haven't seen any stamp, and you haven't seen me.", flag: "w4Mother", go: "open" },
        { t: "Fetch the officer in charge.", say: "Wait here, please. I will fetch the officer in charge, and you will tell him exactly what you have told me.", flag: "w4Fetch", go: "fetch" },
        { v: "melden", t: "Say what the order says.", say: "You have left the GDR. I am not permitted to let you back in.", flag: "w4Refuse", go: "refuse" },
      ] },
      fetch: { lines: [{ who: "nar", t: "The Oberstleutnant listens to her for less than a minute. He tells her to go home, and from then on everybody who comes back is let in." }], go: "open" },
      refuse: { lines: [
        { who: "nar", t: "She doesn't shout. She holds on to the edge of the window with both hands and starts to cry, and the people behind her go quiet." },
        { who: "nar", t: "Then the Oberstleutnant comes over, looks at the card and lets her in. From now on, he says, everybody who comes back is let in. He doesn't look at you." },
      ], go: "open" },
      open: { lines: [
        { who: "nar", t: "At half past eleven there are thousands. The fence is bending, and the men at the barrier have pistols on their belts and are afraid of what they could do with them." },
        { who: "nar", t: "The Oberstleutnant puts down the telephone. He gives the order to open everything, and nobody above him has given it to him." },
        { who: "thi", t: "I need one more man at the barrier. Are you coming, or are you going to sit there with your stamp?" },
      ], opts: [
        { t: "Lift the barrier.", say: "I'm coming. Which end do you want?", end: "lift" },
        { t: "Stay in the booth.", say: "Somebody has to stay at the window. There is always somebody who wants a stamp.", end: "booth" },
        { t: "Take off the jacket.", say: "Lift it with somebody else. I'm going across.", end: "cross" },
      ] },
    },
  },

  // ── Gunst 0: de Bereich Disziplinar ──────────────────────────────────────────────
  w4disz: {
    cast: { ...V },
    ends: {
      yes: { e: { g: 22, c: -4, d: 4 }, flag: "w4IM", r: "Vollmer writes the cover name on a card and blows on the ink. You keep your desk, your rank and your keys. Once a month you will tell him what your colleagues say when they think that nobody is writing." },
      no: { e: { c: 6 }, flag: "w4DiszNo", r: "Vollmer closes the folder without any sign of anger. ‘That is a respectable answer,’ he says. ‘I'm told that Bitterfeld isn't so bad when the wind comes from the west.’" },
    },
    start: "in",
    nodes: {
      in: { lines: [
        { who: "nar", t: "A flat in Dunckerstraße with net curtains and a tray of cups. You know it well: you have met your own informers here. Today you are sitting in their chair." },
        { who: "vol", t: "Vollmer, Cadres and Training, disciplinary section. Please help yourself to a peppermint. People are always surprised how easy this is." },
        { who: "vol", t: "Major Kessler has written that he can no longer use you. He needed a page and a half for it. The transfer to Bitterfeld is typed, and it only needs a date." },
        { who: "vol", t: "But I need somebody in your building. My section looks after the comrades, you see, and nobody ever tells me anything about them." },
        { who: "you", t: "You want me to inform on my own colleagues." },
        { who: "vol", t: "I want you to talk to me once a month. Officially an officer can't be an informer, so there is no form for it. I will have to use the back of another one." },
      ], opts: [
        { t: "Ask what it would cost.", say: "And if I say yes, what exactly would I have to give you?", go: "cost" },
        { v: "drohen", t: "Refuse.", say: "I have sat on your side of this table for years. I know what happens to the person on this side.", end: "no" },
      ] },
      cost: { lines: [
        { who: "vol", t: "Small things: who drinks, who complains, who has a cousin in Hanover. You know the kind of thing, because you have asked other people for it for years." },
        { who: "vol", t: "You will need a cover name. Most people choose something that they would like to be. I advise against that, because one day somebody will read it." },
      ], opts: [
        { t: "„Lineal“", say: "Write „Lineal“. A ruler has no opinions; it only shows where the line is.", flag: "w4nL", end: "yes" },
        { t: "„Nachtdienst“", say: "Write „Nachtdienst“. That is what I will say at home when they ask me where I've been.", flag: "w4nN", end: "yes" },
        { t: "„Bitterfeld“", say: "Write „Bitterfeld“. Then I won't forget why I am sitting here.", flag: "w4nB", end: "yes" },
        { t: "Get up and leave.", say: "Give the transfer a date, comrade Major. I would rather smell the sulphur.", end: "no" },
      ] },
    },
  },
  // ── jouw Treffs: Kessler, een collega, jijzelf ───────────────────────────────────
  w4im1: {
    cast: { ...V },
    ends: {
      true: { e: { g: 2, c: -4 }, bond: { kessler: -2 }, flag: "w4KesTold", r: "Vollmer's report is one page long and quite accurate. On Monday Kessler's bottle is gone from the bottom drawer, and he looks at every one of you for exactly the same length of time." },
      small: { e: { g: 1 }, flag: "w4KesSmall", r: "Vollmer writes down a whole paragraph about carbon paper. ‘That is more useful than you think,’ he says, and you can't tell whether he is being kind." },
      praise: { e: { c: 2, d: 3 }, bond: { kessler: 1 }, flag: "w4KesPraise", r: "Vollmer puts down his pencil. ‘I have a drawer full of praise,’ he says. ‘People always praise the man they are afraid of. Please try again next month.’" },
    },
    start: "in",
    nodes: { in: { lines: [
      { who: "nar", t: "The flat in Dunckerstraße. Vollmer has put out two cups and laid a pencil exactly parallel to the edge of the table." },
      { who: "vol", t: "Let us begin with Major Kessler. How does he speak about Berlin when Berlin isn't listening?" },
      { who: "nar", t: "You think of the bottle of Nordhäuser in his bottom drawer, and of the sentence that he says every time he pours one." },
      { who: "vol", t: "He was very thorough about you, you know. He even mentioned your son. I would only like to have the other half of the picture." },
      { who: "nar", t: "He pours your tea, and he pushes the sugar across to you before you have looked for it." },
    ], opts: [
      { v: "melden", t: "Tell him about the bottle.", say: "He drinks at four o'clock. Then he says that Berlin reads nothing after lunch, so nothing after lunch can be wrong.", end: "true" },
      { t: "Tell him something small.", say: "He counts the carbon paper. He can be very hard on people who use a sheet only once.", end: "small" },
      { v: "luegen", t: "Praise him.", say: "Major Kessler speaks about Berlin with the greatest respect, at any time of the day.", end: "praise" },
    ] } },
  },
  w4im2: {
    cast: { ...V },
    ends: {
      true: { e: { g: 3, c: -6 }, flag: "w4ColTold", r: "Two weeks later {C} is called to Cadres for a talk and comes back without a word. He has always shared his sandwiches with you. The next day he puts half of one on your desk, as usual." },
      warn: { e: { c: 5, d: 5 }, flag: "w4ColWarn", r: "You tell Vollmer that you have noticed nothing. In the corridor you tell {C} that somebody is asking about the canteen. He understands at once, and from then on he talks about football." },
      invent: { e: { g: 1, c: -3, d: 2 }, flag: "w4ColInvent", r: "Vollmer likes the story about the stamp collection. A month later it is in {C}'s file as ‘contacts with collectors abroad’, and somebody is told to look into it." },
    },
    start: "in",
    nodes: { in: { lines: [
      { who: "nar", t: "Dunckerstraße again. Vollmer has brought peppermints and a photograph from last year's works outing. He taps on one of the faces." },
      { who: "vol", t: "This is {C}. He sits two doors away from you. He has been asking in the canteen what people earn in the West." },
      { who: "nar", t: "It is true. He asked you as well, over a sandwich, and he laughed when he asked it." },
      { who: "vol", t: "It was probably a joke. I only need to know from you whether he laughed before he asked, or afterwards." },
    ], opts: [
      { v: "melden", t: "Tell him the truth.", say: "He asked me too. He laughed afterwards, but he waited for the answer first.", end: "true" },
      { v: "schweigen", t: "Say you noticed nothing.", say: "I didn't notice anything. In the canteen we mostly talk about the canteen.", end: "warn" },
      { v: "luegen", t: "Invent something harmless.", say: "He is only interested in stamps, comrade Major. He wants to know what they cost over there.", end: "invent" },
    ] } },
  },
  w4im3: {
    cast: { ...V },
    ends: {
      true: { e: { c: 4, d: 6 }, flag: "w4SelfTrue", r: "Vollmer writes it all down in your own words and turns the page round for you to sign. You sign with your cover name, and he files it under ‘second source’." },
      praise: { e: { g: 3, d: -4, c: -2 }, flag: "w4SelfPraise", r: "The assessment is excellent. It is initialled in three places, and in the spring you are praised for something that you said about yourself in the third person." },
      pohl: { e: { d: -2, c: 1 }, flag: "w4SelfDull", r: "You describe a man who comes home, carries up his coal and goes to bed. Vollmer reads it through and sighs. ‘What a dull person,’ he says. ‘I almost feel sorry for him.’" },
    },
    start: "in",
    nodes: { in: { lines: [
      { who: "nar", t: "Vollmer looks uncomfortable today. He has a new folder in front of him, and he has turned it so that you can't read the name." },
      { who: "vol", t: "There is an officer who is under observation because he was almost dismissed. He lives in Kollwitzstraße, at number twelve." },
      { who: "you", t: "Comrade Major, I live in Kollwitzstraße, at number twelve." },
      { who: "vol", t: "Yes. That is why I am asking you. The regulation wants two sources, and I have only one. That is the man who reads the gas meter." },
      { who: "nar", t: "He reads it out to you: ‘The officer offers me a chair. He himself remains standing until I have left the flat.’" },
      { who: "vol", t: "That is all that he has written in two years. You are closer to him. Please tell me, quite objectively: what kind of man is he?" },
    ], opts: [
      { t: "Tell the truth about him.", say: "He does his work well, and he has stopped asking what it is for. I don't think that he sleeps much.", end: "true" },
      { v: "luegen", t: "Praise him.", say: "He is a model comrade. I could not name one fault, and I see him every morning in the mirror.", end: "praise" },
      { t: "Make him dull.", say: "He comes home at seven, he brings up the coal, and he goes to bed. There is nothing to report.", end: "pohl" },
    ] } },
  },

  // ── 1992: één gesprek per zijweg ─────────────────────────────────────────────────
  w4m92: {
    cast: { niece: { n: "Frau Kolbe", fig: "fig_burgeres", key: 0xe0c8b0, faceId: "w4kolbe" } },
    ends: {
      tell: { e: { c: 6 }, flag: "w4M92told", r: "She doesn't throw you out. She asks you to read one of the letters aloud, because her aunt's handwriting is so small, and you read it to the end." },
      leave: { e: { c: 1 }, flag: "w4M92left", r: "You say that you worked for the post office, which has been true for one morning a month. She thanks you and gives you ten marks for your trouble, and you can't find a way to refuse it." },
    },
    start: "in",
    nodes: { in: { lines: [
      { who: "nar", t: "Wedding, a third floor. You have carried a bundle of letters up the stairs, tied with post-office string. The label says ‘Pagel, Raumerstraße’." },
      { who: "niece", t: "Pagel was my aunt in the East. My mother waited for a letter from her for years. She was sure that it was because of the hat." },
      { who: "niece", t: "It was a green one. My aunt laughed at it once at Christmas, and my mother laughed back, and then no more letters came." },
      { who: "nar", t: "There are nineteen letters, from 1976 and 1977. In every one of them she asks if her sister is angry. Both women died in 1985." },
      { who: "niece", t: "Where do these come from, after all this time? Who are you?" },
    ], opts: [
      { t: "Say who you are.", say: "I was with the State Security. These were in our cupboard, and I was one of the people with a key.", end: "tell" },
      { v: "luegen", t: "Say the post was slow.", say: "I'm from the post office. They turned up when a cupboard was cleared out.", end: "leave" },
    ] } },
  },
  w4p92: {
    cast: { ...RAD },
    ends: {
      sit: { e: { c: 4 }, flag: "w4P92sat", r: "You drink a coffee together in the station café. He pays for his own and you pay for yours. When he leaves he gives you his address in Wedding. It is four hundred metres from the bridge, on the other side." },
      go: { e: {}, flag: "w4P92went", r: "You say that he must be thinking of somebody else. He looks at you a moment longer, as you used to look at people, from the photograph to the face and back again. ‘No,’ he says. ‘I'm not.’" },
    },
    start: S => { const F = S.flags || {}; return F.w4RadIn2 || F.w4RadWord ? "kind" : F.w4RadBack2 ? "hard" : "plain"; },
    nodes: {
      kind: { lines: [
        { who: "nar", t: "The platform at Schönhauser Allee. A man of about sixty lowers his newspaper and looks at your face, and then at your ears." },
        { who: "rad", t: "Bornholmer Straße, the second booth. I am Rademacher. I didn't recognise you at first without the glass." },
        { who: "rad", t: "My mother died two days later. I have often thought that you must have got into trouble because of me." },
      ], go: "q" },
      hard: { lines: [
        { who: "nar", t: "The platform at Schönhauser Allee. A man of about sixty lowers his newspaper and looks at your face, and then at your ears." },
        { who: "rad", t: "Bornholmer Straße, the second booth. My mother died that same night. I would like to know if you had a choice, or if you only told me that you hadn't." },
      ], go: "q" },
      plain: { lines: [
        { who: "nar", t: "The platform at Schönhauser Allee. A man of about sixty lowers his newspaper and looks at your face, and then at your ears." },
        { who: "rad", t: "Bornholmer Straße, the second booth. You stamped my visa for years. I always wondered what you people did all day after we had gone through." },
      ], go: "q" },
      q: { lines: [{ who: "nar", t: "The train comes in. Neither of you gets on it." }], opts: [
        { t: "Answer him.", say: "I had a choice every time. I noticed it more on some days than on others. Do you have time for a coffee?", end: "sit" },
        { v: "luegen", t: "Say he is mistaken.", say: "You must be thinking of somebody else. I worked in an office.", end: "go" },
      ] },
    },
  },
  w4i92: {
    cast: { ...V },
    ends: {
      keep: { e: { c: 3 }, flag: "w4I92keep", r: "You put the cards into your inside pocket. In the archive there will never be anything under your cover name, and you will be the only person who knows what is missing." },
      send: { e: { c: 6 }, flag: "w4I92send", r: "You post the cards to the authority for the Stasi records with a covering letter, and you sign it with both names. It takes you four attempts to put them in the right order." },
    },
    start: "in",
    nodes: { in: { lines: [
      { who: "nar", t: "A ring at the door. Vollmer is standing on the landing in a light raincoat. He sells insurance now, and he has kept the peppermints." },
      { who: "vol", t: "I'm visiting my old sources. It is only polite. Most of them don't ask me in, and I can understand that." },
      { who: "vol", t: "These are your cards. They were in my private desk, so nobody has them. I thought that you would prefer to decide for yourself." },
      { who: "nar", t: "They are written in pencil, one card for every visit to Dunckerstraße. On the top one your cover name is spelled wrongly." },
    ], opts: [
      { t: "Keep the cards.", say: "Give them to me. I know where they belong, and it isn't in a reading room.", end: "keep" },
      { t: "Send them to the archive.", say: "They belong with the others. I have read what people wrote about me. Somebody should be able to read this.", end: "send" },
    ] } },
  },
};
