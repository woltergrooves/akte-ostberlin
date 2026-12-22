// ===================== Spoor B · X5 · Fuchs handelt zelf: plan en pure functies (19 dec) =====================
// Zonder imports van ui/three, zodat tools/mystery.mjs en de gespreksbestanden (talks2.js, events.js) dit kunnen laden.
// De motor (sporen, dagplan, kaartjes) staat in fuchs.js.
// ---------- het plan van Akte II ----------
export const FPLAN = {
  2: [
    { id: "hinweis", prep: "1976-apr", at: "1976-jul",
      tr: { from: "Kessler's tray", t: "A letter from the EOS", x: "Kessler has left a letter in your tray with a paper clip and one word in red pencil: ‘Interesting.’\n\nIt is a ‘Hinweis’, which means a tip, from the FDJ secretary of the Heinrich Heine school. Frau Kämmerer, who teaches Russian, told her class that she had read Solzhenitsyn, and called it ‘instructive’.\n\nThe handwriting is very neat. The letter names your district street by street, as if the writer had walked it with a map. The last line is: ‘I should be grateful to hear whether this was of use.’ It is signed ‘R. F.’" },
      row: { t: "Something is not right", s: "A schoolboy is writing to the Ministry about a teacher, and Kessler likes it." },
      card: "Frau Kämmerer is twenty-six and has taught Russian at the Heine school for two years. The tip has her exact words in inverted commas, and nobody else from the class has written in.\n\nKessler wants it dealt with this month. Whoever deals with it decides what happens to her. The writer has enclosed an envelope for the reply, with a stamp on it.",
      opts: [
        { k: "cover", t: "Take it over yourself", d: "One quiet word with the head teacher. Nothing goes on paper.", e: { c: 2, g: -1, fu: 3 }, r: "You talk to the head teacher in his office with the door shut. Frau Kämmerer gets a warning and keeps her class. The head teacher has written your name in his diary, and the stamped envelope is still in your drawer." },
        { k: "kessler", t: "Give it back to Kessler", d: "It is his tray, and the writer is a stranger to you.", e: { g: 2, c: -2, fu: -2 }, r: "Kessler passes it to the school inspectorate. In September Frau Kämmerer teaches at a village school near Strausberg. The FDJ secretary of the Heine school gets a book prize, and he writes to ask who recommended him." },
        { k: "who", t: "Find out who R. F. is", d: "Half a part of the day at the school office.", half: true, e: { d: 1, fu: 2 }, r: "The school secretary is proud of him. ‘Top marks, and always the first to arrive.’ She doesn't give you his name. But by the next break he knows that somebody from the Ministry has asked for him, and he is seen running down the corridor." },
      ],
      run: { t: "Frau Kämmerer", x: "Frau Kämmerer, who taught Russian at the Heine school, has been moved to a village school near Strausberg. The FDJ secretary of the school has been given a book prize for vigilance.", e: { c: -1 } },
    },
    { id: "bench", prep: "1976-nov", at: "1976-dec",
      tr: { from: "Frau Grabowski, on the stairs", t: "A polite young man", x: "Frau Grabowski stops you on the stairs with her shopping net. ‘A young man was at the bench on Saturday, very polite, with an FDJ badge. He asked which window was yours, and what time you usually come home.’\n\n‘Mundt gave him the wrong window, out of habit. I told him nothing, of course. But he had a little notebook, and he wrote down the right window anyway.’" },
      row: { t: "Something is not right", s: "Somebody is writing down when you come home." },
      card: "Your window, your times, your way home. A notebook with ‘R. F.’ on the cover, if Frau Grabowski's eyes are as good as she says they are.\n\nNobody has given anyone an order to watch you. He stood by the bench for two hours in November, without gloves, and he said thank you when he left.",
      opts: [
        { k: "route", t: "Change your way home", d: "A different street and a different time for a month.", e: { fam: -1, fu: 2 }, r: "For a month you come home by the Knaackstraße, at a different time each day. Katrin asks why you are always late in such different ways, and in the third week she stops keeping your supper warm." },
        { k: "bench", t: "Ask the Volunteers to watch him", d: "They watch everything anyway.", e: { d: 1 }, r: "Herr Mundt is delighted, and starts a new page in his book. The young man doesn't come back to the bench. Now your window is in two notebooks, and Herr Mundt shows his to people." },
        { k: "kessler", t: "Mention it to Kessler", d: "He should know who is asking about his officers.", e: { g: 1, fu: -1 }, r: "Kessler listens and says, ‘A boy with a notebook. I could use one like that.’ He asks you what the boy looks like, and he writes it down." },
        { k: "let", t: "Let him write", d: "Your times are no secret. You go to work and you come home.", e: {}, r: "On the following Saturday a young man walks once round the Kollwitzplatz and stops below your window. You are standing at it with Jens on your arm. He lifts his cap to you before he writes it down." },
      ],
      run: { t: "Your way home", x: "Herr Mundt reports that the young man with the FDJ badge has come back to the Kollwitzplatz twice, at exactly the time you usually come home. The second time he said good evening to Herr Mundt, and asked whether you were ill.", e: { d: 1 } },
    },
    { id: "abv", prep: "1977-aug", at: "1977-okt",
      tr: { from: "The ABV", t: "For the wall newspaper", x: "The ABV mentions it in passing, the way he mentions everything. ‘A young comrade came to see me, just out of the EOS and waiting for an interview at the Ministry. He was writing a piece about the Chekists of the district for his old school's wall newspaper. Very polite. I told him about you, and he asked me twice whether you were a strict man to work for.’\n\n‘He wanted to know about 1962. I said I wasn't here in 1962, which is true. He wrote that down as well.’" },
      row: { t: "Something is not right", s: "A schoolboy is asking the ABV about you, and about 1962." },
      card: "A wall newspaper about the Chekists of Prenzlauer Berg, written by last year's FDJ secretary of the Heine school, who has just passed his Abitur. He has already asked the ABV, the Volunteers and the school office. You are, it seems, the main article. There is a draft with the ABV, and on it somebody has written very neatly: ‘For the comrade to correct, if he has time.’",
      opts: [
        { k: "write", t: "Write the piece yourself", d: "Three harmless paragraphs about vigilance, signed by you.", half: true, e: { g: 1, fu: 2 }, r: "You write three paragraphs about vigilance and sign them. A week later a card arrives in very neat handwriting: ‘Paragraph two was especially helpful. I have kept the original.’ So now he has your signature." },
        { k: "stop", t: "Tell the ABV to say nothing more", d: "About you, or about 1962.", e: { d: 2, fu: 3 }, r: "The ABV promises, and writes your request in his book, with the date. He has never had to write down before that there is something you don't want asked." },
        { k: "let", t: "Let him ask", d: "A wall newspaper is a wall newspaper.", e: {}, r: "The wall newspaper goes up in the school corridor, signed by its former FDJ secretary. Your name is not in it, but your street is, and the year. On the day it goes up he stands next to it for the whole of the long break." },
      ],
      run: { t: "The wall newspaper", x: "The wall newspaper of the Heine school, ‘Our Chekists’, has gone up in the corridor. A copy is attached to its author's application to the Ministry.", e: { d: 1 } },
    },
  ],
  // X5 Akte III (22 dec): de scriptie (v2), voetnoot twaalf (reps84) en de OPK van 1988 (v4) staan al in de hoofdlijn; dit zijn de zetten ertussen.
  3: [
    { id: "frage", who: "Leutnant Fuchs", prep: "1985-mrt", at: "1986-sep",
      tr: { from: "Courier from Potsdam", t: "Forty questions", x: "An envelope from the college in Potsdam-Eiche. ‘For teaching purposes: a questionnaire for Officer X. Answers may be brief.’ There are forty questions, typed without a single mistake.\n\nNumber one is ‘How long did you stand at the window?’ Number forty is ‘Would you do it again?’ The covering note is signed ‘R. F.’" },
      row: { t: "Something is not right", s: "Potsdam has forty questions for an officer who has no name. The envelope has yours on it." },
      card: "It is for teaching purposes. Whatever you answer, a room full of young men will copy it down. Under number forty the writer has left half a page empty, in case you need more room.",
      opts: [
        { k: "answer", t: "Answer all forty", d: "Briefly, as requested.", half: true, e: { g: 1, d: 3, fu: -4 }, r: "You answer all forty questions in one afternoon, thirty-one of them with ‘yes’ or ‘no’. A card comes back by return of post: ‘Number nineteen was especially instructive.’ You didn't keep a copy, and you can't remember what number nineteen was." },
        { k: "blank", t: "Send it back blank", d: "Officer X has no name, so he has no post either.", e: { fu: 4, c: 1 }, r: "You write ‘Not known at this address’ on the envelope. Three weeks later it is back, with a new stamp and one line by hand: ‘I quite understand. Perhaps another time.’" },
        { k: "kessler", t: "Let Kessler answer", d: "He has always wanted to be asked.", e: { g: 1, fu: 2 }, r: "Kessler fills it in at lunch, in green ink. To the question ‘How long did you stand at the window?’ he has written: ‘Until I sent him home.’ That isn't true. You put it in the post all the same, and now it is in the seminar's files." },
      ],
      run: { t: "The questionnaire", x: "You never answered the questionnaire from Potsdam, so the seminar has answered it for you. The most common answer to number forty was ‘yes’. Somebody has put a small question mark next to it, in pencil, and sent you the sheet.", e: { d: 2 } },
    },
    { id: "klasse", who: "Oberleutnant Fuchs", prep: "1987-jun", at: "1987-sep",
      tr: { from: "Jens's school", t: "A new friend of the class", x: "A note from Jens's teacher, for the parents of the whole class. ‘We are glad to say that a comrade from the security organs has offered to be a friend of our class. In September he will come and talk about vigilance. He has asked for a list of the pupils and what their parents do.’\n\nHe has left his name with the school secretary. She has written down ‘R. F.’" },
      row: { t: "Something is not right", s: "Fuchs has made friends with a class of eleven-year-olds. It is your son's class." },
      card: "There is nothing wrong with it on paper. Factories do it, and so does the fire brigade. He only wants to sit in a classroom for an hour and see which boy puts up his hand. He has asked whether the parents will be there.",
      opts: [
        { k: "self", t: "Offer to do the talk yourself", d: "The class can only have one friend.", half: true, e: { fam: 1, fu: 5 }, r: "You talk to the class about road safety for an hour, and Jens looks at his desk all the way through. Fuchs sits at the back on a chair made for an eleven-year-old, and takes notes." },
        { k: "jens", t: "Talk to Jens", d: "He should know who is coming, and what not to say.", e: { fam: 2, c: 1, d: 1 }, r: "Jens listens, and then he asks whether this is a secret or a rule. You say that it's a bit of both. He goes to his room, and comes back to ask whether his mother knows." },
        { k: "kessler", t: "Mention it to Kessler", d: "Officers' families are left alone. That is supposed to be a rule.", e: { g: -1, fu: -3 }, r: "Kessler rings the school himself. The talk is cancelled ‘for operational reasons’. Fuchs sends the class a football all the same, with a card: ‘From a friend.’ Jens asks you who the friend is." },
      ],
      run: { t: "The friend of the class", x: "Fuchs has given his talk about vigilance to Jens's class. He asked who had a telephone at home, and who answered it. Jens didn't put up his hand. Fuchs thanked him for that by name.", e: { fam: -1, d: 2 } },
    },
    { id: "zeiten", who: "Oberleutnant Fuchs", prep: "1987-sep", at: "1987-nov",
      tr: { from: "Abteilung VIII", t: "A bill for four hours", x: "The surveillance department has sent you a sheet by mistake. ‘Object: a meeting with an informer, Tuesday, 16.00 to 20.00. Two men, one car. Requested by: R. F.’\n\nThe meeting was yours. So was the informer." },
      row: { t: "Something is not right", s: "Two men in a car have been watching your informer, and they were not yours." },
      card: "Somebody has told Abteilung VIII when and where you meet your people. If they sit there often enough, your people will notice them.\n\nAbteilung VIII doesn't send bills to the wrong desk. Somebody has written your room number on the envelope, very neatly.",
      opts: [
        { k: "move", t: "Change every meeting", d: "New days and new benches, for a month.", half: true, e: { d: -1, fu: 3 }, r: "For a month nobody meets you where they expect to, and twice nobody meets you at all. One of your people thinks that you have dropped them, and doesn't ring again." },
        { k: "sign", t: "Sign the sheet and send it back", d: "‘Seen and approved.’ It was your meeting, after all.", e: { g: 1, fu: 6 }, r: "Abteilung VIII is pleased to have a signature at last. From now on you get a copy of every sheet, two days late. At the bottom of the third one Fuchs has written in pencil: ‘Is the layout clear enough?’" },
        { k: "let", t: "Leave it", d: "Let them sit there. The car isn't heated.", e: {}, r: "You leave it. On the next three Tuesdays there is a grey Wartburg opposite the bench, and your informer asks you whether it is one of yours. You say yes, and he moves to the far end of the bench." },
      ],
      run: { t: "The grey Wartburg", x: "An informer has asked you to be more careful. For three weeks the same grey Wartburg has been parked opposite the bench. He took down the number for you.", e: { d: 3 } },
    },
    { id: "leser", who: "Oberleutnant Fuchs", prep: "1989-feb", at: "1989-mei",
      tr: { from: "The canteen", t: "A list of readers", x: "On the noticeboard in the canteen, between the menu and the football pools, hangs a sheet of paper. ‘Comrades who used to subscribe to the magazine Sputnik are asked to enter their names, so that they can be informed about the reasons for its removal. R. F.’\n\nSo far there are two names on it. One of them is ‘E. Honecker’, in somebody's left hand." },
      row: { t: "Something is not right", s: "Fuchs is collecting the names of everybody here who read a Soviet magazine." },
      card: "Until November you were supposed to read it. Now you are supposed to be glad that it has gone. Katrin has a whole shelf of it at home.",
      opts: [
        { k: "enter", t: "Enter your name", d: "You did read it. Everybody knows that.", e: { c: 3, d: 4 }, r: "You write your name under the other two, in ink. By Friday there are fourteen names on the list. Fuchs takes it down, and copies one of them into his notebook. It is yours." },
        { k: "take", t: "Take the sheet down", d: "It covers up Thursday's menu.", e: { c: 1, d: 2, fu: 4 }, r: "You put it into your pocket with the drawing pins. The next morning there is a new sheet, with the same two names on it, copied out very neatly. Below them it says: ‘The first sheet may be returned to me in confidence.’" },
        { k: "let", t: "Eat your lunch", d: "It is Thursday. There is Soljanka.", e: {}, r: "You eat your soup with your back to the noticeboard. So does everybody else. Fuchs is sitting under his list with three empty chairs, and he has already finished." },
      ],
      run: { t: "The informing of the readers", x: "Fuchs has informed the former readers of Sputnik about the reasons for its removal. It took nine minutes. Nobody asked a question. He had prepared the answers, and he has pinned them up next to the menu.", e: { d: 1 } },
    },
    { id: "mass", who: "Oberleutnant Fuchs", prep: "1989-mei", at: "1989-sep",
      tr: { from: "The caretaker", t: "Three metres forty", x: "The caretaker of the Kreisdienststelle stops you at the stairs. ‘Your office is three metres forty by five metres ten,’ he says. ‘I had to hold the other end of the tape. The comrade Oberleutnant wanted to know whether a second bookcase would fit.’\n\nHe gives you the slip of paper that Fuchs dropped. In the corner it says ‘R. F.’, and next to it, very small: ‘curtains?’" },
      row: { t: "Something is not right", s: "Fuchs has measured your office. He would like a second bookcase." },
      card: "Your desk is drawn on the slip, exactly where it stands. Opposite it, facing yours, he has drawn a second one.",
      opts: [
        { k: "case", t: "Order the bookcase yourself", d: "If there is going to be one, it can be yours.", e: { g: 1, fu: 4 }, r: "You fill in the form for a bookcase. Delivery time: eighteen months. Fuchs carries the form upstairs for you himself. He asks which half of the bookcase would be his." },
        { k: "give", t: "Give him the slip back", d: "‘You dropped this.’", e: { fu: -4, c: 1 }, r: "Fuchs goes red, which you have never seen before. ‘I thought it might save us both the corridor,’ he says. The next morning his door is shut, and it stays shut all week." },
        { k: "let", t: "Say nothing", d: "It is a small office. He's welcome to it.", e: {}, r: "You put the slip into your desk drawer. All that week Fuchs says good morning to you, and then waits for a moment, in case there is something else." },
      ],
      run: { t: "The second bookcase", x: "A bookcase has been delivered to your office by mistake. It fits exactly. Fuchs has put one folder on it, right at the edge, and left the rest to you.", e: { d: 1 } },
    },
  ],
};
export const seenTrS = (S, m) => { const id = S.fx && S.fx.tr[m.id]; if (!id) return false; const it = (S.inbox || []).find(i => i.id === id); return !it || it.read; };
// ---------- gevolgen ----------
// box77: wist je al van R. F.?  (talks2.js, regel met `if`)
export const fxKnew = S => !!S.fx && (Object.keys(S.fx.did || {}).length > 0 || (FPLAN[2] || []).some(m => S.fx.tr[m.id] && seenTrS(S, m)));
// fuchs77 (events.js, „A candidate“): wat hij in het gesprek wist
export function fxInterview(S) {
  const d = (S.fx && S.fx.did) || {};
  const o = [];
  if (d.bench !== "route") o.push("He knew which window was yours, and at what time you come home.");
  if (d.abv === "write") o.push("He thanked you for your article, and he knew the second paragraph by heart.");
  else if (d.abv !== "stop") o.push("He asked you, very politely, about 1962.");
  if (d.hinweis === "kessler" || !d.hinweis) o.push("Kessler introduced him as ‘the boy from the Kämmerer business’.");
  if (d.hinweis === "who") o.push("He asked whether it was you who had enquired about him at his school. He had hoped so.");
  return o.join(" ");
}
// tussenstuk 1977 → 1983 (turn.js enterChapter, n = 3)
export function fxLinesS(S, n) {
  if (n !== 3 || !S.fx) return [];
  const d = S.fx.did || {};
  const a = d.hinweis === "cover" ? "Frau Kämmerer still teaches Russian at the Heine school. She has never mentioned a book in front of a class again." : "Frau Kämmerer teaches at a village school near Strausberg. She was never told who wrote the letter.";
  const b = d.bench === "route" ? "You still come home by the Knaackstraße now and then, out of a habit you never explained to Katrin." : d.bench === "bench" ? "Herr Mundt's book has a page headed ‘R. F.’ with four dates on it. He shows it to you once a year, and to other people as well." : "";
  return [["Frau Kämmerer", a], ...(b ? [["Your way home", b]] : []), ["Rüdiger Fuchs", "Joined the Ministry in the autumn of 1977. Since 1980 he has been studying at its college in Potsdam-Eiche, and he writes a thank-you card after every lecture."]];
}
