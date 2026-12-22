// ===================== Spoor A · fase Onderzoek · Zwei Wahrheiten (Akte II, november 1976) =====================
// Twee IM's van Hauptmann Wenzel (griep) over dezelfde leraar, Bernd Ahlers, en de avond van woensdag 17 november 1976.
// IMS „Tresen“ (serveerster Café Mosaik): hij las de open brief voor en zamelde namen in. IM „Buche“ (hospita, Lychener 40):
// hij was de hele avond thuis. Allebei een halve waarheid. Het ABV-rapport is geen derde bron: de ABV hoorde het van „Tresen“.
// Formaat zoals talksS*.js; gevolgen in `ends` (fx = onderzoek.js-haken via A).
import { ahlers, zweiEnd } from "./onderzoek.js";

const fl = k => S => !!(S.flags && S.flags[k]);

export const TALKSO = {
  // ── 1 · twee rapporten · kantoor ─────────────────────────────────────────────────
  zwei76a: {
    cast: { kes: { n: "Major Kessler", fig: "fig_stasi", key: 0xc8d4e0 } },
    ends: {
      go: { e: {}, fx: S => ahlers(S), r: "You will ask Abteilung XII for the card first, then the waitress, then the landlady. Wenzel's flu will last a week." },
      one: { e: { g: 1, c: -1 }, fx: S => { ahlers(S); zweiEnd(S, "tre", true); }, r: "Kessler nods. ‘Then write it up like that. Wenzel will be pleased, and so will his waitress.’" },
    },
    start: "desk",
    nodes: {
      desk: {
        lines: [
          { who: "nar", t: "Kessler has two typed sheets on his desk, side by side. A single paperclip is lying between them." },
          { who: "kes", t: "Hauptmann Wenzel has the flu, so his informers are yours until Christmas. Both of these came in on Monday." },
          { who: "kes", t: "It is about Wednesday the seventeenth, the day after Biermann's expulsion. A teacher at the EOS, Bernd Ahlers, aged twenty-nine, is involved." },
          { who: "kes", t: "IMS „Tresen“ is a waitress at the Mosaik. She says he read the letter aloud there and collected names for it." },
          { who: "kes", t: "IM „Buche“ is his landlady. She says he was at home all evening, typing his lesson plans, and went to bed at midnight." },
          { who: "kes", t: "He teaches German to sixteen-year-olds. If it was the way the waitress says, he won't be teaching it after Christmas." },
          { who: "kes", t: "One of them is wrong, and Wenzel trusts them both. I want one status report, a Sachstandsbericht, by the end of the month, not two." },
        ],
        clock: 14, silent: "quiet",
        opts: [
          { v: "nachfragen", t: "Say you will check both.", say: "I'll talk to them both before I write anything down.", go: "check" },
          { t: "Offer to pick one now.", say: "The waitress was there and the landlady wasn't. I'll go with the waitress.", end: "one" },
        ],
      },
      quiet: {
        lines: [
          { who: "nar", t: "Kessler pushes the two sheets together until the edges meet, and puts the paperclip on them." },
          { who: "kes", t: "I can send them up like this. Then somebody in Berlin will choose one, and he has never seen either of these women." },
        ],
        opts: [{ t: "Say you will check both.", say: "Then I'll talk to them both.", go: "check" }],
      },
      check: {
        lines: [
          { who: "kes", t: "Good. Ask Abteilung XII for his card first, so that we know which Ahlers we are talking about. There are several." },
          { who: "kes", t: "And be careful with Wenzel's people. They are used to him, and he believes everything they tell him." },
        ], end: "go",
      },
    },
  },

  // ── 2 · Café Mosaik · aan de bar, middag ─────────────────────────────────────────
  zwei76b: {
    cast: { tre: { n: "Gisela Lenk", fig: "fig_vrouw", key: 0xf0c8a8 } },
    ends: { done: { e: {}, r: "You pay for one coffee. Her story is word for word the one on Kessler's desk." }, doneT: { e: {}, fx: S => { S.flags.zwT = true; S.flags.zwAbv = true; }, r: "One coffee, sixty pfennigs. On the way out you look back from the door: the pillar hides the corner table completely." } },
    start: "bar",
    nodes: {
      bar: {
        lines: [
          { who: "nar", t: "Café Mosaik at three in the afternoon. Two students share one coffee, and the waitress is polishing a glass that was already clean." },
          { who: "tre", t: "You're Wenzel's replacement. He said you'd come. He also said you'd order something, so please do, or people will look." },
          { who: "tre", t: "It's all in my report. The teacher stood up at the corner table, read the whole letter out, and passed a sheet round for names." },
        ],
        clock: 12, silent: "silent",
        opts: [
          { v: "nachfragen", t: "Ask where she was standing.", say: "Where were you standing when he read it out?", go: "till" },
          { t: "Thank her and pay.", say: "Thank you. That's very clear. A coffee, please, and the bill.", end: "done" },
        ],
      },
      silent: {
        lines: [
          { who: "nar", t: "You say nothing and drink the coffee. She polishes the glass a little faster, then puts it down." },
          { who: "tre", t: "All right. I was at the till. I could see the corner table, but not who was talking at it." },
        ], go: "till2",
      },
      till: {
        lines: [
          { who: "tre", t: "At the till. You can see the corner table from there, but there's a pillar in the way when people stand up." },
        ], go: "till2",
      },
      till2: {
        lines: [
          { who: "tre", t: "The one in the brown corduroy jacket, that's the teacher. He was at the table. Somebody at the table was reading." },
          { who: "tre", t: "He left at half past nine. I know, because I gave him his coat and he didn't tip.", note: { k: "n76zwT", txt: "Nov. 1976, Mosaik: Ahlers at the table where the letter was read; reader not seen. Left at 21.30." } },
          { who: "tre", t: "I told the ABV the same thing, by the way. He comes in for a schnapps on Thursdays and asks what's new." },
        ],
        opts: [
          { v: "nachfragen", t: "Ask about the names.", say: "And the sheet of names? Did you see him write on it?", go: "names" },
          { t: "Thank her and pay.", say: "Thank you. A coffee, please, and the bill.", end: "doneT" },
        ],
      },
      names: {
        lines: [
          { who: "tre", t: "I saw a sheet going round. It might have been names, or it might have been the bill. It was a long evening." },
          { who: "tre", t: "Wenzel likes a report with something in it. He got me the early shift, because of my boy. I'd like to keep the early shift." },
          { who: "nar", t: "She takes your cup, although it is still half full, and wipes the bar where it stood." },
        ], end: "doneT",
      },
    },
  },

  // ── 3 · Lychener Straße 40 · de keuken van de hospita ───────────────────────────────
  zwei76c: {
    cast: { bu: { n: "Frau Gans", fig: "fig_burgeres", key: 0xe0d8c8 } },
    ends: { done: { e: {}, r: "You hear only about lesson plans until midnight. Frau Gans shows you out and locks the door twice behind you." }, doneB: { e: {}, flag: "zwB", r: "Five carbons in an envelope, and the envelope in your coat. Frau Gans asks you not to tell Bernd. You don't promise anything." } },
    start: "door",
    nodes: {
      door: {
        lines: [
          { who: "nar", t: "Frau Gans lets you into her kitchen and closes the door to the corridor. Her sub-tenant's room is at the end of it." },
          { who: "bu", t: "Bernd is a good boy, and he pays on the first of the month. I wrote it all down for Herr Wenzel, like I always do." },
          { who: "bu", t: "He was in all evening, typing his lesson plans. Clack, clack, clack, until midnight. Then the light went out." },
        ],
        clock: 12, silent: "pause",
        opts: [
          { v: "nachfragen", t: "Ask where she was herself.", say: "And you, Frau Gans? Were you at home the whole evening as well?", go: "sister" },
          { t: "Thank her and leave.", say: "Thank you, Frau Gans. That's all I need.", end: "done" },
        ],
      },
      pause: {
        lines: [
          { who: "nar", t: "You let the kitchen clock do the talking. After a while Frau Gans starts wiping a table that is already dry." },
          { who: "bu", t: "Well. I was at my sister's in Weißensee until the last tram. I came in just before ten." },
        ], go: "carbon",
      },
      sister: {
        lines: [
          { who: "bu", t: "Me? I was at my sister's in Weißensee until the last tram. I came in just before ten, a few minutes after him." },
        ], go: "carbon",
      },
      carbon: {
        lines: [
          { who: "bu", t: "He was typing when I came in, and he was still typing at midnight. I heard it through the wall." },
          { who: "bu", t: "This morning I emptied his wastepaper basket. Carbon paper, five sheets, all used. I kept them, for Herr Wenzel." },
          { who: "nar", t: "She takes them out of the bread bin. Held up to the window, the carbons show a letter in reverse: ‘…we ask that the measure be reconsidered…’.", note: { k: "n76zwB", txt: "Nov. 1976, Lychener 40: Ahlers home just before 22.00, typed until midnight. Five used carbons: copies of the letter." } },
          { who: "bu", t: "I didn't put that in my report. Lesson plans, I wrote. It's nearly true, isn't it? He's a teacher." },
          { who: "bu", t: "He brings up my coal, you know. He's never once let me carry it. And then I sit here and write him down." },
        ], end: "doneB",
      },
    },
  },

  // ── 4 · de Sachstandsbericht · kantoor ────────────────────────────────────────────
  zwei76d: {
    cast: { kes: { n: "Major Kessler", fig: "fig_stasi", key: 0xc8d4e0 } },
    ends: {
      tre: { e: { g: 2, c: -3 }, fx: S => zweiEnd(S, "tre"), r: "‘Read aloud and collected signatures.’ Kessler initials it and sends a copy to Abteilung XX. By Christmas the EOS has a new teacher of German." },
      bu: { e: { g: -1, c: 1 }, fx: S => zweiEnd(S, "bu"), r: "‘Was at home all evening.’ Kessler reads it, then reads Wenzel's waitress again, and puts the two sheets in one folder. ‘Closed. For now.’" },
      both: { e: { g: 1, c: -1, xp: 6 }, fx: S => zweiEnd(S, "both"), r: "You give him two times and five carbons. Kessler reads the page twice. ‘Five copies,’ he says. ‘Then I'll need five more names.’ He initials it." },
    },
    start: "desk",
    nodes: {
      desk: {
        lines: [
          { who: "nar", t: "Kessler has added a third sheet to the pile, from the ABV of the Lychener Straße: the teacher was ‘seen reading aloud’." },
          { who: "kes", t: "Three sources now, comrade. The waitress, the ABV, and the landlady against them. Two against one. That's a majority." },
        ],
        clock: 14, silent: "pick",
        opts: [
          { v: "nachfragen", t: "Name the ABV's source.", if: fl("zwAbv"), say: "The ABV drinks his schnapps at the Mosaik on Thursdays. He heard it from the waitress. That's one source.", go: "one", flag: "zwOne" },
          { t: "Write the report.", say: "I have spoken to both of them. This is what I have.", go: "pick" },
        ],
      },
      one: {
        lines: [
          { who: "kes", t: "One source, written down twice. I would have sent that to Berlin as a majority. Then it's one against one. Write what you can prove." },
        ], go: "pick",
      },
      pick: {
        lines: [{ who: "kes", t: "So which is it? I don't want three versions. I want the one that will still be true next year." }],
        opts: [
          { t: "The waitress's version.", say: "He read the letter out in the Mosaik and collected signatures for it.", end: "tre" },
          { t: "The landlady's version.", say: "He was at home all evening, typing his lesson plans. There's nothing in it.", end: "bu" },
          { t: "Both halves.", if: S => fl("zwT")(S) && fl("zwB")(S), say: "He listened at the Mosaik until half past nine. Then he went home and typed five copies of the letter.", end: "both" },
        ],
      },
    },
  },
};
