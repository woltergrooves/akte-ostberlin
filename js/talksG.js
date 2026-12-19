// ===================== Spoor A · fase Wijk · gesprekken (19 dec) =====================
// A1: je eigen maandrapport komt terug. Akte II: Leutnant Matthes leest een rapport van jou uit Akte I voor
// (hij tekent een grafiek van de rapporten van de dienststelle). Akte III: Fuchs citeert je in voetnoot twaalf
// van zijn Diplomarbeit (hoofdstuk vier gaat over jou). ctx: {M} maand, {Q} het citaat, {T} de Vorgang.
// De begin-knoop hangt af van wat er in je rapporten staat (S.flags._repk: pad | gap | rep).
import { rel } from "./apparat.js";

const MAT = { mat: { n: "Leutnant Matthes", fig: "fig_stasi", key: 0xdce4ec } };
const FU = { fu: { n: "Leutnant Fuchs", fig: "fig_stasi", key: 0xc8d8b0 } };
const st = S => (S.flags && S.flags._repk) || "rep";

export const TALKSG = {
  // ── 1976-nov · Matthes heeft je rapporten van 1961–62 uit het archief ─────────────
  reps76: {
    cast: { ...MAT },
    ends: {
      stand: { e: { g: 1, d: 2 }, fx: S => rel("matthes", -1), r: "Matthes writes ‘confirmed by the author’ in the margin and puts your folder on the archive trolley." },
      own: { e: { c: 2, d: 3 }, fx: S => rel("matthes", 1), r: "Matthes thanks you for your frankness and writes it down, every word. In March the chart goes to the college in Potsdam with your column in red." },
      offer: { e: { g: 1 }, fx: S => rel("matthes", 1), r: "Matthes accepts your offer and goes back to his chart. For the rest of the year he sends you his reports to read before Kessler does." },
      quiet: { e: { d: 1 }, fx: S => rel("matthes", -1), r: "Matthes waits, then writes something short in the margin. He closes the folder gently and says nothing more." },
    },
    start: st,
    nodes: {
      pad: {
        lines: [
          { who: "nar", t: "Matthes has a folder from the archive on his desk, and a chart in three colours on the wall behind him." },
          { who: "mat", t: "I am comparing this office's reports over fifteen years, counting results, words and sources for each month." },
          { who: "mat", t: "Here is your monthly report for {M}, in your own handwriting. This is the last line." },
          { who: "mat", t: "{Q}" },
          { who: "mat", t: "My question is very simple, comrade. Did that conversation ever take place?" },
        ],
        clock: 14, silent: "silent",
        opts: [
          { t: "Say that it took place.", say: "It took place. I wrote it up from memory, as the report says.", end: "stand" },
          { t: "Say that everybody padded a report now and then.", say: "I needed one more result that month. Everyone in this office padded a report now and then, and Kessler knew.", go: "own" },
        ],
      },
      gap: {
        lines: [
          { who: "nar", t: "Matthes has a folder from the archive on his desk, and a chart in three colours on the wall behind him." },
          { who: "mat", t: "I am comparing the reports of this office over fifteen years. One of yours is interesting because of what is missing from it." },
          { who: "mat", t: "In {M} your report says: {Q} But the register shows that „{T}“ was closed that same month." },
          { who: "mat", t: "A closed Vorgang that never reached the monthly report. Where did it go, comrade?" },
        ],
        clock: 14, silent: "silent",
        opts: [
          { t: "Say that Kessler had it by word of mouth.", say: "Major Kessler had it from me by word of mouth. Some things were not put in writing.", end: "stand" },
          { t: "Say that you left it out on purpose.", say: "I left it out on purpose. At the time that seemed the right thing to do.", go: "own" },
          { t: "Offer to write the missing report now.", say: "It was an oversight. I can write the missing page for you this week.", end: "offer" },
        ],
      },
      rep: {
        lines: [
          { who: "nar", t: "Matthes has a folder from the archive on his desk, and a chart in three colours on the wall behind him." },
          { who: "mat", t: "I am comparing this office's reports over fifteen years, counting results, words and sources for each month." },
          { who: "mat", t: "In {M} your report says: {Q}" },
          { who: "mat", t: "One line for a whole Vorgang puts you in the bottom row of my chart, for words per result." },
        ],
        clock: 14, silent: "silent",
        opts: [
          { t: "Say that short reports get read.", say: "Short reports get read, comrade. Long reports get filed.", end: "stand" },
          { t: "Offer to write longer ones.", say: "If the Leutnant wants more words, I can give him more words.", end: "offer" },
        ],
      },
      own: {
        lines: [
          { who: "mat", t: "That is very honest of you. Honesty is a column on my chart as well, comrade, though it is a short column." },
        ],
        end: "own",
      },
      silent: {
        lines: [{ who: "mat", t: "No answer is also a data point. I have a symbol for it on the chart, a small grey circle." }],
        end: "quiet",
      },
    },
  },

  // ── 1984-sep · Fuchs, Diplomarbeit, hoofdstuk vier, voetnoot twaalf ──────────────
  reps84: {
    cast: { ...FU },
    ends: {
      leave: { e: { fu: 2, g: 1 }, flag: "repLeave84", r: "Fuchs puts a small tick beside the footnote. ‘Accurate. That is all a footnote needs to be.’ The thesis is bound in November, in grey cloth." },
      out: { e: { fu: 5 }, flag: "repOut84", r: "Fuchs smiles and shakes his head. ‘Names are what make it science.’ The footnote stays. In the bound copy it has your initials and the month." },
      truth: { e: { c: 2, d: 3, fu: 2 }, flag: "repTruth84", nr9: { p: "fuchs", k: "reps84", t: "1984. Footnote twelve quotes my monthly report of {M}. I told him what really happened. He wrote that down as well." }, r: "Fuchs writes while you talk, in pencil, without looking up. The next version of footnote twelve is twice as long, and it is in your own words." },
      quiet: { e: { fu: 3 }, flag: "repLeave84", r: "Fuchs waits, then puts a small tick beside the footnote. ‘Accurate, then.’ He thanks you for your time as if you had given him something." },
    },
    start: st,
    nodes: {
      pad: {
        lines: [
          { who: "nar", t: "Fuchs puts a carbon of his thesis on your desk, open at chapter four. One footnote is marked with a paper clip." },
          { who: "fu", t: "Chapter four is about how an officer reports on his district. I needed an example, and you write such a clear hand." },
          { who: "fu", t: "Footnote twelve quotes your monthly report for {M}. The last line reads: {Q}" },
          { who: "fu", t: "I asked at Abteilung XII. Nobody in the district registered a conversation in any pub that month." },
          { who: "fu", t: "So I call it ‘a creative approach to the Plan’. Is that fair, do you think?" },
        ],
        clock: 14, silent: "silent",
        opts: [
          { t: "Tell him to leave it as it is.", say: "It is accurate. Leave it as it is.", end: "leave" },
          { t: "Ask him to take your name out.", say: "Take my name out of it. Call me ‘an officer’, like everyone else in your thesis.", end: "out" },
          { t: "Tell him why the figures were short.", say: "The figures were short because I left out something real. I put an invented pub conversation in its place.", end: "truth" },
        ],
      },
      gap: {
        lines: [
          { who: "nar", t: "Fuchs puts a carbon of his thesis on your desk, open at chapter four. One footnote is marked with a paper clip." },
          { who: "fu", t: "Chapter four is about how an officer reports on his district. Mostly it is about what he leaves out." },
          { who: "fu", t: "Footnote twelve. Your monthly report for {M}: {Q}" },
          { who: "fu", t: "But that month „{T}“ was closed, and you closed it. I have the register. Your report does not mention it." },
          { who: "fu", t: "I call it ‘selective reporting’. That is a neutral term. Is it fair?" },
        ],
        clock: 14, silent: "silent",
        opts: [
          { t: "Tell him to leave it as it is.", say: "It is accurate. Leave it as it is.", end: "leave" },
          { t: "Ask him to take your name out.", say: "Take my name out of it. Call me ‘an officer’, like everyone else in your thesis.", end: "out" },
          { t: "Tell him why you left it out.", say: "I left it out because of what was in it. That is the whole reason.", end: "truth" },
        ],
      },
      rep: {
        lines: [
          { who: "nar", t: "Fuchs puts a carbon of his thesis on your desk, open at chapter four. One footnote is marked with a paper clip." },
          { who: "fu", t: "Chapter four is about how an officer reports on his district. I chose you because you write so little." },
          { who: "fu", t: "Footnote twelve. Your monthly report for {M}: {Q}" },
          { who: "fu", t: "Details attached, and the details are two pages. The real work is never in your report. It is always in the attachment." },
          { who: "fu", t: "In the thesis I call this ‘the economy of the signature’: you sign little and attach a great deal. Is that fair?" },
        ],
        clock: 14, silent: "silent",
        opts: [
          { t: "Tell him to leave it as it is.", say: "It is accurate. Leave it as it is.", end: "leave" },
          { t: "Ask him to take your name out.", say: "Take my name out of it. Call me ‘an officer’, like everyone else in your thesis.", end: "out" },
          { t: "Tell him what the attachment left out.", say: "The attachment is not the whole story either. Nothing in that folder is.", end: "truth" },
        ],
      },
      silent: {
        lines: [{ who: "fu", t: "You don't have to answer. The footnote doesn't need you to agree with it." }],
        end: "quiet",
      },
    },
  },
};
