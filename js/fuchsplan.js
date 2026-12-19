// ===================== Spoor B · X5 · Fuchs handelt zelf: plan en pure functies (19 dec) =====================
// Zonder imports van ui/three, zodat tools/mystery.mjs en de gespreksbestanden (talks2.js, events.js) dit kunnen laden.
// De motor (sporen, dagplan, kaartjes) staat in fuchs.js.
// ---------- het plan van Akte II ----------
export const FPLAN = {
  2: [
    { id: "hinweis", prep: "1976-apr", at: "1976-jul",
      tr: { from: "Kessler's tray", t: "A letter from the EOS", x: "Kessler has left a letter in your tray with a paper clip and one word in red pencil: ‘Interesting.’\n\nIt is a ‘Hinweis’, which means a tip, from the FDJ secretary of the Heinrich Heine school. Frau Kämmerer, who teaches Russian, told her class that she had read Solzhenitsyn, and called it ‘instructive’.\n\nThe handwriting is very neat. The letter names your district street by street, as if the writer had walked it with a map. It is signed ‘R. F.’" },
      row: { t: "Something is not right", s: "A schoolboy is writing to the Ministry about a teacher, and Kessler likes it." },
      card: "Frau Kämmerer is twenty-six and has taught Russian at the Heine school for two years. The tip has her exact words in inverted commas, and nobody else from the class has written in.\n\nKessler wants it dealt with this month. Whoever deals with it decides what happens to her.",
      opts: [
        { k: "cover", t: "Take it over yourself", d: "One quiet word with the head teacher. Nothing goes on paper.", e: { c: 2, g: -1, fu: 3 }, r: "You talk to the head teacher in his office with the door shut. Frau Kämmerer gets a warning about her reading, given by a man who clearly wants to go home. She keeps her class." },
        { k: "kessler", t: "Give it back to Kessler", d: "It is his tray, and the writer is a stranger to you.", e: { g: 2, c: -2, fu: -2 }, r: "Kessler passes it to the school inspectorate. In September Frau Kämmerer teaches at a village school near Strausberg, and the FDJ secretary of the Heine school gets a book prize." },
        { k: "who", t: "Find out who R. F. is", d: "Half a part of the day at the school office.", half: true, e: { d: 1, fu: 2 }, r: "The school secretary is proud of him. ‘The best FDJ secretary we have ever had, top marks, his father is somebody.’ She does not give you his name. She gives you his initials again, as if they were a title." },
      ],
      run: { t: "Frau Kämmerer", x: "Frau Kämmerer, who taught Russian at the Heine school, has been moved to a village school near Strausberg. The FDJ secretary of the school has been given a book prize for vigilance.", e: { c: -1 } },
    },
    { id: "bench", prep: "1976-nov", at: "1976-dec",
      tr: { from: "Frau Grabowski, on the stairs", t: "A polite young man", x: "Frau Grabowski stops you on the stairs with her shopping net. ‘A young man was at the bench on Saturday, very polite, with an FDJ badge. He asked which window was yours, and what time you usually come home.’\n\n‘Mundt gave him the wrong window, out of habit. I told him nothing, of course. But he had a little notebook, and he wrote down the right window anyway.’" },
      row: { t: "Something is not right", s: "Somebody is writing down when you come home." },
      card: "Your window, your times, your way home. A notebook with ‘R. F.’ on the cover, if Frau Grabowski's eyes are as good as she says they are.\n\nNobody has given anyone an order to watch you. That is what makes it strange.",
      opts: [
        { k: "route", t: "Change your way home", d: "A different street and a different time for a month.", e: { fam: -1, fu: 2 }, r: "For a month you come home by the Knaackstraße, at a different time each day. Katrin asks why you are always late in such different ways." },
        { k: "bench", t: "Ask the Volunteers to watch him", d: "They watch everything anyway.", e: { d: 1 }, r: "Herr Mundt is delighted. ‘A surveillance of the surveillance,’ he says, and writes it in his book. The young man does not come back to the bench." },
        { k: "kessler", t: "Mention it to Kessler", d: "He should know who is asking about his officers.", e: { g: 1, fu: -1 }, r: "Kessler listens and says, ‘A boy with a notebook. We should all have been so keen at seventeen.’ He does not ask you to do anything about it." },
        { k: "let", t: "Let him write", d: "Your times are no secret. You go to work and you come home.", e: {}, r: "You let it go. On the following Saturday a young man walks once round the Kollwitzplatz, looks up at your window, and writes something down." },
      ],
      run: { t: "Your way home", x: "Herr Mundt reports that the young man with the FDJ badge has come back to the Kollwitzplatz twice, at exactly the time you usually come home. He did not sit down either time.", e: { d: 1 } },
    },
    { id: "abv", prep: "1977-aug", at: "1977-okt",
      tr: { from: "The ABV", t: "For the wall newspaper", x: "The ABV mentions it in passing, the way he mentions everything. ‘A young comrade came to see me, just out of the EOS and waiting for an interview at the Ministry. He was writing a piece about the Chekists of the district for his old school's wall newspaper. Very polite. I told him about you.’\n\n‘He wanted to know about 1962. I said I wasn't here in 1962, which is true. He wrote that down as well.’" },
      row: { t: "Something is not right", s: "A schoolboy is asking the ABV about you, and about 1962." },
      card: "A wall newspaper about the Chekists of Prenzlauer Berg, written by last year's FDJ secretary of the Heine school, who has just passed his Abitur. He has already asked the ABV, the Volunteers and the school office. You are, it seems, the main article.",
      opts: [
        { k: "write", t: "Write the piece yourself", d: "Three harmless paragraphs about vigilance, signed by you.", half: true, e: { g: 1, fu: 2 }, r: "You write three paragraphs about vigilance and send them to the school. A week later a thank-you card arrives in very neat handwriting. Nobody in the Ministry sends thank-you cards." },
        { k: "stop", t: "Tell the ABV to say nothing more", d: "About you, or about 1962.", e: { d: 2, fu: 3 }, r: "The ABV promises, and writes your request in his book. It is the first time that anyone has written down that you do not want 1962 asked about." },
        { k: "let", t: "Let him ask", d: "A wall newspaper is a wall newspaper.", e: {}, r: "You let him ask. The wall newspaper goes up in the school corridor in September, signed by its former FDJ secretary. Your name is not in it, but your street is, and the year." },
      ],
      run: { t: "The wall newspaper", x: "The wall newspaper of the Heine school, ‘Our Chekists’, goes up in the corridor in September. A copy is attached to its author's application to the Ministry.", e: { d: 1 } },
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
  if (d.abv === "write") o.push("He thanked you for your article, and quoted one sentence of it back to you.");
  else if (d.abv !== "stop") o.push("He asked you, very politely, about 1962.");
  if (d.hinweis === "kessler" || !d.hinweis) o.push("Kessler introduced him as ‘the boy from the Kämmerer business’.");
  return o.join(" ");
}
// tussenstuk 1977 → 1983 (turn.js enterChapter, n = 3)
export function fxLinesS(S, n) {
  if (n !== 3 || !S.fx) return [];
  const d = S.fx.did || {};
  const a = d.hinweis === "cover" ? "Frau Kämmerer still teaches Russian at the Heine school. She never found out why she kept her class." : "Frau Kämmerer teaches at a village school near Strausberg. She was never told who wrote the letter.";
  const b = d.bench === "route" ? "You still come home by the Knaackstraße now and then, out of a habit you never explained to Katrin." : d.bench === "bench" ? "Herr Mundt's book has a page headed ‘R. F.’ with four dates on it. He shows it to you once a year." : "";
  return [["Frau Kämmerer", a], ...(b ? [["Your way home", b]] : []), ["Rüdiger Fuchs", "Joined the Ministry in the autumn of 1977. By 1983 he is a young officer in your own Kreisdienststelle, the district he once wrote a wall newspaper about."]];
}
