// ===================== V4: ELKE HOOFDMISSIE EEN HANDELING (gegevens) =====================
// Alleen gegevens voor de bestaande bouwstenen: zoeken en luisteren (opsroom.js), formulier (opsform.js), sjouwen (opschore.js), foto (opsmeasure.js).
// quest.js voegt ze samen met SEARCH/LISTEN/FORMS/OPSDEF en zet de stappen in de Vorgänge; de uitkomst komt terug als regel met `if` in het gesprek erna.
// Uitkomst lezen: found("find", "plek") · heard("find") · filled("find", "label"?) · done4("klus"). Geen imports: quest.js en opsroom.js hangen hieraan.
const W = Math.PI / 2;
export const found = (f, k) => S => !!S.tunnel?.["f_" + f]?.includes(k);
export const heard = f => S => (S.tunnel?.heardQ?.[f] || 0) >= 2;
export const form4 = f => S => S.tunnel?.forms?.[f];
export const filled = (f, lab) => S => { const r = S.tunnel?.forms?.[f]; return !!r && (lab ? !(r.w || []).includes(lab) : r.right === r.n && !r.late); };
export const botched = (f, lab) => S => { const r = S.tunnel?.forms?.[f]; return !!r && !filled(f, lab)(S); };
export const done4 = k => S => S.tunnel?.chores?.[k] === "win";

// ---------- zoeken ----------
export const SEARCH4 = {
  rucksack61: { title: "The kitchen, after he has gone", kicker: "Kollwitzstraße 12 · after midnight", need: 2, noNote: true, done: "Put out the light",
    intro: "Thomas has gone down the stairs. The room still smells of his wet coat, and you have a few minutes before anybody asks why your light is on. Tap what you want to look at.",
    spots: [
      { k: "letters", t: "The table", find: "A sheet of squared paper under your cup, covered in sums: the width of the water, its temperature, minutes. He has worked everything out for two people." },
      { k: "books", t: "The bookshelf", find: "There is a gap where his book on soil mechanics used to be. In the gap lies one West mark, and he has never in his life forgotten money." },
      { k: "wardrobe", t: "The top of the wardrobe", nil: "Your father's cardboard suitcase, with its strap. Nobody has moved it. You check the strap all the same." },
      { k: "mat", t: "The floor by the door", nil: "Yesterday's post, with a wet footprint on the top letter. It is already drying. By the morning nobody could swear to it." },
    ] },
  riedel61: { title: "Frau Riedel's flat", kicker: "Bernauer Straße · third floor", need: 2, noNote: true, done: "Take out the form",
    intro: "Fifty years in two rooms, and the lorry leaves at ten. The form wants to know what is in here before it wants to know who. Tap what you want to look at.",
    spots: [
      { k: "kitchen", t: "The kitchen", find: "The green tiled stove is still warm, and on it stands a pot of soup for three days. Nobody had told her that it would be today." },
      { k: "wardrobe", t: "The wardrobe", find: "Behind the winter coats: a packed bag and a new washing line, eleven metres long. You look at the line, and then you look at the window." },
      { k: "books", t: "The shelf", nil: "A hymn book, a cookery book and twenty years of the parish newsletter. Under ‘Furniture’ you write: one shelf." },
      { k: "letters", t: "The post on the table", nil: "A card from the housing office with the wrong date on it. They have crossed it out and written in another wrong date." },
    ] },
  bell62: { title: "The right fuse", kicker: "Kollwitzstraße 12 · the hall", need: 1, noNote: true, done: "Tell him it is off",
    intro: "Gerd wants the current switched off before he touches a wire. ‘Otherwise I'm the first one your bell rings for.’ Find the fuse. Tap what you want to look at.",
    spots: [
      { k: "jbox", t: "The fuse box", find: "Four fuses. When you unscrew the third, the light in your hall goes out, and so does the radio in the flat below. You leave it out and say nothing." },
      { k: "kitchen", t: "The kitchen", nil: "Candles, matches and a tin of Muckefuck. Katrin has typed a label for the tin." },
      { k: "socket", t: "The socket", nil: "Dead. It was dead when you moved in, and it is on nobody's list." },
      { k: "wardrobe", t: "The wardrobe", nil: "Your uniform, brushed. Katrin's dress for the third of February hangs next to it in brown paper." },
    ] },
  register76: { title: "The registry", kicker: "Kreisdienststelle · the registry", need: 2, noNote: true, done: "Give the drawer back",
    intro: "Somebody is asking about September 1962. You would like to know what the paper says before you say anything yourself. Tap what you want to look at.",
    spots: [
      { k: "report", t: "The index card", find: S => `The card for ${S.tunnel?.dead || "Ilse Brenner"}. ‘Died September 1962, Bernauer Straße.’ Under ‘Next of kin’ somebody has typed two words: one child.` },
      { k: "list", t: "The lending slip", find: "The folder on number nine has been lent out once, in September 1962. Under ‘Returned’ there is nothing. The signature is a K. in green ink." },
      { k: "photos", t: "The sleeve for photographs", nil: "An empty sleeve. It has been empty long enough to go yellow round the edges." },
      { k: "string", t: "The box itself", nil: "Everything from that week that was too small for a folder: a bus ticket, a button, a receipt for sand. No names on any of it." },
    ] },
  lychener76: { title: "Thomas's kitchen", kicker: "Lychener Straße 40 · fourth floor", need: 2, noNote: true, done: "Hear him on the stairs",
    intro: "The door is open. ‘Sit down, I'm only taking the ashes out,’ Thomas calls from two floors below. You have as long as it takes to empty a bucket. Tap what you want to look at.",
    spots: [
      { k: "letters", t: "The table", find: "The letter for Biermann, the top copy, with a ring from a coffee cup on it. Under the last name somebody has ruled four more lines, in case." },
      { k: "books", t: "The bookshelf", find: "Between two books on turbines stands his exercise book from 1961. In the margin of the last page he has written: ‘Ask the little one first.’" },
      { k: "kitchen", t: "The sink", nil: "Two cups and a third cup. The third one is still warm." },
      { k: "wardrobe", t: "The wardrobe", nil: "On top lies a rucksack with a broken strap. He has never thrown it away and never had it mended." },
    ] },
  kcab77: { title: "The open safe", kicker: "Kessler's office · seven in the evening", need: 1, noNote: true, done: "Step back from the desk",
    intro: "Kessler has been called to the telephone at the end of the corridor. He has left the safe open, which he never does, unless he wants to. Tap what you want to look at.",
    spots: [
      { k: "report", t: "The row of envelopes", find: "Brown envelopes with names in pencil, in alphabetical order. You find your own at once. It is the third from the end, and it is as thick as a hand." },
      { k: "list", t: "The blotter", find: "A year of green ink, all of it backwards. You hold it up to the lamp. Your name is there twice, next to a date in September 1962." },
      { k: "bottle", t: "The bottle", nil: "Nordhäuser, two thirds full. He has made a small pencil mark on the label at the level where he left it." },
      { k: "calendar", t: "The calendar", nil: "Every Friday has a small ‘L.’ on it, for lunch. One Friday in July 1976 is underlined." },
    ] },
  desk83: { title: "The front desk", kicker: "Kreisdienststelle · after lunch", need: 1, noNote: true, done: "Close the books",
    intro: "The message says that somebody from Potsdam has been asking about 1962. Whoever he is, he will have had to sign for it. Tap what you want to look at.",
    spots: [
      { k: "report", t: "The visitors' book", find: "‘Leutnant R. Fuchs, Potsdam. In 09.10, out 12.55.’ Under ‘Purpose of visit’ he has written, in a very tidy hand: ‘Literature.’" },
      { k: "list", t: "The request slips", find: "A slip for box 1977/0412, returned the same day: ‘Signature of the officer concerned is missing.’ The officer concerned is you." },
      { k: "skat", t: "The duty officer's drawer", nil: "Skat cards, a bread roll and the key to the bicycle shed. The security of the building is in good hands." },
      { k: "bottle", t: "The bottle on the shelf", nil: "Glue. It says so on the label, and for once the label is right." },
    ] },
  bag83: { title: "Before they come upstairs", kicker: "Kollwitzstraße 12 · the flat", need: 2, noNote: true, done: "Sit down at the table",
    intro: "Katrin and Jens are still down in the courtyard. His school bag hangs on the chair. The note from the teacher says ‘drawing’, and you would like to see the others first. Tap what you want to look at.",
    spots: [
      { k: "letters", t: "The drawing book", find: "Eleven drawings of the same man at the same window. In every one of them he is looking out, and in none of them is anybody looking at him." },
      { k: "wardrobe", t: "The top of the wardrobe", find: "Your old binoculars are not in their case. You find them in the next room, under Jens's pillow, wrapped in a vest." },
      { k: "books", t: "The bookshelf", nil: "His atlas is open at Berlin. The western half of the city is a pale patch with no streets in it, as on every map that you can buy here." },
      { k: "kitchen", t: "The kitchen", nil: "Three plates are out already. Katrin has given you the chair that faces the door." },
    ] },
  cup87: { title: "Your own cupboard", kicker: "Your office · before lunch", need: 1, noNote: true, done: "Lock it again",
    intro: "In the corridor they say that Fuchs has asked for a list of all the filing cabinets. You have half an hour before lunch with Kessler, and a cupboard you haven't tidied since 1976. Tap what you want to look at.",
    spots: [
      { k: "report", t: "The bottom of the pile", find: "Three carbon copies that you should have destroyed eleven years ago. You had forgotten them. Fuchs would not have." },
      { k: "key", t: "The tin with the paper clips", find: "Under the paper clips lies a small brass key on a loop of string. Kessler gave it to you in August 1961, for Fridays and for emergencies." },
      { k: "bottle", t: "The bottle", nil: "Nordhäuser, a present for your twenty-fifth year of service. It has never been opened, and it has a file number." },
      { k: "pm", t: "The grey folder", nil: "Instructions for the case of a fire. On page two it says that the instructions are to be saved first." },
    ] },
  fdesk89: { title: "Fuchs's desk", kicker: "Kreisdienststelle · a quarter past eight", need: 2, noNote: true, done: "Go back into the corridor",
    intro: "The photocopier is at the other end of the corridor, and it takes nine seconds for each sheet. Fuchs has left his lamp on. Tap what you want to look at.",
    spots: [
      { k: "report", t: "The pile of typed pages", find: "‘Chapter five: persons awake.’ Thirty-one pages. The last one stops in the middle of a line, and he has never in his life stopped in the middle of a line." },
      { k: "list", t: "The black shift book", find: "A railwayman's shift book for the year 1962, with a paper clip at September. It belongs to Herr Pohl. The paper clip belongs to the Ministry." },
      { k: "key", t: "The tin", nil: "Paper clips, sorted by size. There are three sizes." },
      { k: "calendar", t: "The calendar", nil: "This week he has written ‘rang Berlin’ on three days. Next to each of them stands a small, neat dash." },
    ] },
  copies92: { title: "The pile on the table", kicker: "Kollwitzstraße 12 · the kitchen", need: 1, noNote: true, done: "Put everything back",
    intro: "Katrin has gone down to the letterbox. Her file lies on the kitchen table, two hundred pages, tied up with one of Jens's shoelaces. She hasn't said that you may, and she hasn't said that you may not. Tap what you want to look at.",
    spots: [
      { k: "letters", t: "The top page", find: "You untie the lace and read one page. It is about the price of butter, and about what Katrin said about the price of butter. You tie the lace again." },
      { k: "kitchen", t: "Her pencil and the list", find: "A short list in her neat handwriting: ‘41. 57. 103.’ Under it, underlined once: ‘Ask him.’" },
      { k: "wardrobe", t: "The top of the wardrobe", nil: "The case of the Erika. It is lighter than it should be, because the typewriter isn't in it." },
      { k: "books", t: "The bookshelf", nil: "The dictionary is lying on its side. She has been looking up ‘Vorgang’, although she typed the word for thirty years." },
    ] },
  spandau92: { title: "Kessler's living room", kicker: "Spandau · Sunday afternoon", need: 1, noNote: true, done: "Sit down again",
    intro: "Kessler has gone out to the front garden to look for his secateurs. You are alone with his furniture, and you were both trained for this. Tap what you want to look at.",
    spots: [
      { k: "wardrobe", t: "The hat on the shelf", find: S => S.flags?.telegramKessler62 ? "His hat from 1962. You turn it over. In the lining, folded in four, there is still a telegram: ‘From Hanover, with love.’" : "His hat from 1962. You turn it over. In the lining there is a cloakroom ticket from the registry office in Prenzlauer Berg." },
      { k: "books", t: "The bookcase", find: "Eleven books about roses, and no Lenin. At the end of the row stands the East Berlin telephone directory for 1989, with a strip of paper at your page." },
      { k: "phone", t: "The telephone", nil: "It has push buttons. He has written the number for the fire brigade on a strip of paper, in green ink." },
      { k: "letters", t: "The post", nil: "Four letters from the pension office. He has filed them by date and numbered them, and has answered none of them." },
    ] },
};
// kamers: dezelfde voorwerpen als in opsroom.js; geheim (`restore`) = eerst een foto, daarna alles terugleggen
export const flat = (o = {}) => ({ room: "flat", restore: 0, props: [
  { k: "wardrobe", type: "wardrobe", at: [1.95, 1.0], ry: -W }, { k: "books", type: "books", at: [-2.1, -0.2], ry: W }, { k: "letters", type: "letters", at: [0.15, -0.35] }, { k: "kitchen", type: "kitchen", at: [1.4, -1.85] }], ...o });
export const desk = (keys, o = {}) => { const P = { report: { at: [-0.95, -1.3], col: 0xe8e0c8 }, pm: { at: [-0.45, -1.45], col: 0x8a8a82 }, skat: { at: [0.05, -1.25], s: [0.15, 0.03, 0.2], col: 0xf0ece0 }, list: { at: [-0.42, -1.2], s: [0.3, 0.02, 0.22], col: 0xd8d0b8 }, key: { at: [0.05, -1.45], s: [0.12, 0.06, 0.08], col: 0xb8a878 } };
  return { room: "office", restore: 0, props: [{ k: "_desk", type: "desk", at: [-0.5, -1.35] }, { k: "_side", type: "small", at: [-1.9, 0.3], ry: W, s: [1.2, 0.8, 0.45], col: 0x4a3622 },
    ...keys.map(k => k === "bottle" ? { k, type: "bottle", at: [-1.9, -0.1], y: 0.8 } : k === "calendar" ? { k, type: "calendar", at: [1.5, -1.97] } : { k, type: "small", y: 0.79, ...P[k] })], ...o }; };
export const ROOMS4 = {
  rucksack61: { room: "flat", seed: 1, tod: "night", restore: 0, props: [{ k: "wardrobe", type: "wardrobe", at: [1.95, 1.0], ry: -W }, { k: "books", type: "books", at: [-2.1, -0.2], ry: W }, { k: "letters", type: "letters", at: [1.2, -1.2] }, { k: "mat", type: "mat", at: [0.3, 0.2] }] },
  riedel61: flat({ seed: 1 }), lychener76: flat({ seed: 2 }), bag83: flat({ seed: 0, tod: "evening" }), copies92: flat({ seed: 0, tod: "evening" }),   // seed = behang: 1 streep (jaren 50/60), 2 ringen (70), 0 bloemen (80)
  bell62: { room: "flat", seed: 1, tod: "evening", restore: 0, props: [{ k: "jbox", type: "jbox", at: [0.5, -2.05] }, { k: "kitchen", type: "kitchen", at: [1.4, -1.85] }, { k: "socket", type: "socket", at: [-1.5, -2.05] }, { k: "wardrobe", type: "wardrobe", at: [1.95, 1.0], ry: -W }] },
  spandau92: { room: "flat", seed: 0, restore: 0, props: [{ k: "wardrobe", type: "wardrobe", at: [1.95, 1.0], ry: -W }, { k: "books", type: "books", at: [-2.1, -0.2], ry: W }, { k: "phone", type: "phone", at: [1.7, -0.9] }, { k: "letters", type: "letters", at: [0.15, -0.35] }] },
  register76: { room: "archive", restore: 0, props: [
    { k: "report", type: "small", at: [-0.25, -0.6], y: 0.79, s: [0.15, 0.01, 0.1], col: 0xe8e0c8 }, { k: "list", type: "small", at: [0.25, -0.8], y: 0.79, s: [0.1, 0.01, 0.15], col: 0xc8b890 }, { k: "photos", type: "small", at: [0.7, -0.45], y: 0.79, s: [0.3, 0.01, 0.2], col: 0xd8c890 }, { k: "string", type: "grey", at: [1.4, 0.8] }],
    figs: [{ fig: "fig_burgeres", at: [1.7, -1.6], ry: -0.6 }] },
  kcab77: desk(["report", "list", "bottle", "calendar"], { restore: 1, tod: "evening" }), desk83: desk(["report", "list", "skat", "bottle"]), cup87: desk(["report", "pm", "key", "bottle"]), fdesk89: desk(["report", "list", "key", "calendar"], { restore: 1, tod: "evening" }),
};

// ---------- luisteren ----------
export const LISTEN4 = {
  pool61: { kicker: "Schönhauser Allee · the café", title: "Before she comes", intro: "Katrin is ten minutes late. At the other tables they are talking about Friedrichstraße. Tap what matters.",
    lines: [{ t: "‘My brother-in-law counted them. Ten of theirs, ten of ours.’", hit: true }, { t: "‘If it starts, go down into the U-Bahn. That's what it's for.’", hit: true }, { t: "‘They haven't let my nephew out of barracks since Wednesday.’", hit: true }, { t: "‘They ought to let the old people across before it begins.’", hit: true },
      { t: "‘Is that real cream?’ ‘It's white, madam.’" }, { t: "‘One Schnitzl, twice.’" }, { t: "‘He proposed on the tram. Between two stops.’" }, { t: "‘Shut that door, it's October!’" }] },
  hall88: { kicker: "Friedrichstraße station · the restaurant", title: "The last hour", intro: "Everybody here is waiting for a train that only one of them may take. You are half an hour early. Tap what matters.",
    lines: [{ t: "‘Don't come out to the doors with me. I can't do it twice.’", hit: true }, { t: "‘Go to counter four. The girl there is kind.’", hit: true }, { t: "‘At Easter, then. If they stamp it.’", hit: true }, { t: "‘That man has been reading the same page since six.’", hit: true },
      { t: "‘Two coffees and a Bockwurst.’" }, { t: "‘The Stollen was dry, but don't tell her.’" }, { t: "‘Is this chair taken?’" }, { t: "‘They've put the clock right!’" }] },
  queue92: { kicker: "Records Authority · the queue", title: "Ten o'clock, forty people", intro: "Everybody in this queue is about to read something. Until then they talk to strangers. You are a stranger. Tap what matters.",
    lines: [{ t: "‘Mine has eleven pages. I'm almost offended.’", hit: true }, { t: "‘It was the man we went on holiday with. Every summer.’", hit: true }, { t: "‘They tell you the real names if you ask. I'm not sure that I'll ask.’", hit: true }, { t: "‘One of them still lives in our building. He holds the door for me.’", hit: true },
      { t: "‘Is this the queue for pensions?’" }, { t: "‘Who brought a folding stool? That's clever.’" }, { t: "‘They've got a drinks machine inside. One mark fifty!’" }, { t: "‘My feet were in better shape for the banana queues.’" }] },
  cafe92: { kicker: "Schöneberg · a café", title: "Behind the pillar", intro: "Fuchs is early as well. He is sitting with a client, with his back to you. Tap what matters.",
    lines: [{ t: "‘We never say ‘file’ here. We say ‘profile’.’", hit: true }, { t: "‘Two years' training in Potsdam. Over here they pay extra for that.’", hit: true }, { t: "‘I'm meeting a former superior. An old gentleman. Very reliable.’", hit: true }, { t: "‘He'll sign. In all those years I never saw him not sign.’", hit: true },
      { t: "‘Is this one decaffeinated?’" }, { t: "‘Two slices of the cheesecake, please.’" }, { t: "‘They've put the parking up to two marks.’" }, { t: "‘She moved to Hamburg, for the weather!’" }] },
};
export const EARS4 = {
  pool61: { base: "op", op: { room: "cafe", figs: [] }, start: [0.1, 1.55, 0.0],
    sp: [{ k: "t", fig: "fig_arbeider", at: [-0.85, -1.15], ry: 0.7 }, { k: "t", fig: "fig_burger", at: [0.5, -1.25], ry: -0.7 }, { k: "o", fig: "fig_vrouw", at: [1.75, 0.0], ry: -1.4 }, { k: "o", fig: "fig_burgeres", at: [-1.75, 0.55], ry: 1.4 }] },
  hall88: { base: "op", op: { room: "cafe", figs: [] }, start: [0.1, 1.55, 0.0],
    sp: [{ k: "t", fig: "fig_vrouw", at: [-0.85, -1.15], ry: 0.7 }, { k: "t", fig: "fig_burger", at: [0.5, -1.25], ry: -0.7 }, { k: "o", fig: "fig_arbeider", at: [1.75, 0.0], ry: -1.4 }, { k: "o", fig: "fig_burgeres", at: [-1.75, 0.55], ry: 1.4 }] },
  queue92: { base: "op", op: { room: "authority", figs: [] }, start: [0.0, 1.7, 0.0],
    sp: [{ k: "t", fig: "fig_vrouw", at: [-1.2, -0.9], ry: 0.6 }, { k: "t", fig: "fig_burger", at: [0.55, -0.9], ry: -0.5 }, { k: "t", fig: "fig_burgeres", at: [-0.35, -1.45], ry: 0.1 }, { k: "o", fig: "fig_arbeider", at: [-1.7, 0.1], ry: 1.1 }, { k: "o", fig: "fig_burger", at: [1.6, -1.4], ry: -0.4 }] },
  cafe92: { base: "op", op: { room: "cafe", figs: [] }, start: [0.6, 1.55, 0.1],
    sp: [{ k: "t", fig: "fig_burger", at: [-0.85, -1.15], ry: 2.4 }, { k: "o", fig: "fig_burgeres", at: [0.5, -1.25], ry: -0.7 }, { k: "o", fig: "fig_vrouw", at: [1.75, 0.0], ry: -1.4 }] },
};

// ---------- formulieren (label van een veld = wat er bij een fout in S.tunnel.forms[id].w komt) ----------
export const FORMS4 = {
  mood61: { kicker: "Stimmungsbericht · cover sheet", title: "The mood, in four boxes", what: "Cover sheet, mood report",
    intro: "Berlin wants a cover sheet for every report, with one word in every box. Your notebook from Sunday lies open next to it. The courier leaves at ten.",
    start: 9 * 60 + 40, mins: 20, sec: 5,
    notes: ["10.15, corner of Bernauer Straße: about thirty people on the opposite pavement.", "11.00: about sixty. Nobody shouts. One whistle, answered by nobody.", "11.30: the police clear the corner. About twenty are left, and they go on looking up.", "Arrests: none that I saw."],
    fields: [
      { id: "max", label: "Highest number of persons", opts: ["20", "30", "60", "300"], ok: 2, no: "Sixty, at eleven. You wrote it down yourself." },
      { id: "slog", label: "Hostile slogans", opts: ["None", "Isolated", "Organised"], ok: 0, no: "One whistle is not a slogan, although somebody in Berlin may disagree." },
      { id: "arr", label: "Arrests observed", opts: ["None", "1", "Not stated"], ok: 0, no: "None. It says so in your notebook, in the last line." },
      { id: "mood", label: "Mood", opts: ["Approving", "Waiting", "Hostile"], ok: 1, no: "Nobody approved and nobody shouted. They were waiting. You stood next to them." },
    ],
    good: "Four boxes, four words. The courier puts it in his bag without looking at it.", bad: "The registry sends it back with a red tick next to the wrong box, and then sends it on to Berlin anyway.", late: "The courier has gone. Your sheet travels with the kitchen van." },
  tanks61: { kicker: "Friedrichstraße · situation sheet", title: "What we know, by eight o'clock", what: "Situation sheet, Friedrichstraße",
    intro: "Before he drives you there, Kessler wants the situation on one sheet. The night duty has left its notes on your desk.",
    start: 7 * 60 + 20, mins: 25, sec: 5,
    notes: ["27 October, evening: ten Soviet tanks have driven up to the crossing. Opposite them stand ten American tanks.", "Distance between the front tanks, paced out on the pavement: about a hundred metres.", "04.00: engines still running on both sides. Nobody has got out.", "Asked the comrades at the barrier what the Americans intend. Answer: ‘No idea. Do you know?’"],
    fields: [
      { id: "sov", label: "Soviet tanks at the crossing", opts: ["6", "10", "30"], ok: 1, no: "Ten. The rumour in the canteen says thirty. The canteen is not a source." },
      { id: "us", label: "American tanks", opts: ["3", "10", "20"], ok: 1, no: "Ten. As many as on this side, which is the whole problem." },
      { id: "dist", label: "Distance", opts: ["10 m", "100 m", "1 km"], ok: 1, no: "About a hundred metres. Somebody paced it out for you in the middle of the night." },
      { id: "int", label: "Intentions of the adversary", opts: ["Attack", "Withdrawal", "Not known"], ok: 2, no: "Nobody knows. It is the only box on the sheet that nobody likes to fill in truthfully." },
    ],
    good: "Kessler reads it on his feet, folds it once and puts it in his inside pocket.", bad: "Kessler reads it on his feet and takes out his green pen.", late: "The Wartburg is already sounding its horn in the yard. You hand him the sheet through the car window." },
  muster62: { kicker: "Conscription law · 24 January 1962", title: "Kollwitzstraße, men from 18 to 26", what: "List of men liable for service",
    intro: "The recruiting office wants a list from every street. The residents' register gives you the names. The recruiting office doesn't ask for remarks, but there is a column for them.",
    start: 13 * 60, mins: 25, sec: 5,
    notes: ["Kern, Dieter, born 1933. Baker. Two children.", "Albrecht, Jürgen, born 1942. Apprentice at the tram depot.", "Mahlow, Gerd, born 1938. Electrician. Lives with his mother, who is bedridden. No other relatives.", "Eighteen to twenty-six, eighteen months. No exceptions without a form."],
    fields: [
      { id: "kern", label: "Kern, D.", opts: ["Liable", "Too old"], ok: 1, no: "Born in 1933. He is too old for it, for the first time in his life." },
      { id: "alb", label: "Albrecht, J.", opts: ["Liable", "Too young"], ok: 0, no: "He is nineteen or about to be twenty. That is exactly what they are looking for." },
      { id: "mah", label: "Mahlow, G.", opts: ["Liable", "Too old"], ok: 0, no: "Twenty-three. Right in the middle." },
      { id: "rem", label: "Mahlow, G.: remarks", opts: ["(none)", "Sole carer of his mother", "Unreliable"], ok: 1, no: "It is on his card. You would only have had to copy it out." },
    ],
    good: "The list goes off with the afternoon post. It is the shortest list you have ever typed, and the names are all from your own street.", bad: "The recruiting office rings back with a question, and you can hear a pencil waiting at the other end.", late: "The list goes off the next morning. The army can wait a night. It has waited since 1945." },
  standesamt62: { kicker: "Standesamt Prenzlauer Berg", title: "Two people, one form", what: "Marriage form", civ: true,
    intro: "The registrar needs the form before he can begin. Katrin reads it to you across the table, and you write. Eleven chairs scrape behind you.",
    start: 10 * 60 + 45, mins: 15, sec: 6,
    notes: ["Katrin: ‘Typist. Not secretary. A secretary has her own telephone.’", "Katrin: ‘My mother was a Lehnert. L, E, H, N, E, R, T. People always leave out the H.’", "You, according to your identity card: employee of the Ministry of the Interior.", "The calendar on the wall: Saturday, 3 February 1962."],
    fields: [
      { id: "date", label: "Date", opts: ["2 February", "3 February", "4 February"], ok: 1, no: "The third. You will be expected to remember it." },
      { id: "job", label: "Occupation of the bride", opts: ["Secretary", "Typist", "Housewife"], ok: 1, no: "Typist. She told you why, and she will tell you again." },
      { id: "mum", label: "Maiden name of the bride's mother", opts: ["Lenert", "Lehnert", "Lehnerdt", "Lennart"], ok: 1, no: "Lehnert, with an H. She spelt it out for you." },
      { id: "you", label: "Occupation of the groom", opts: ["Engineer", "Employee, Ministry of the Interior", "(left blank)"], ok: 1, no: "It has to match your identity card, whatever you think of your identity card." },
    ],
    good: "The registrar holds the form at arm's length and says that he has seldom seen such a tidy bridegroom.", bad: "The registrar corrects it in front of everybody, with a scratchy pen.", late: "The registrar looks at the clock. There is another couple at eleven thirty." },
  patrol62: { kicker: "Border strip, sector 4 · duty log", title: "How often do they pass?", what: "Extract from the patrol log",
    intro: "Kessler wants to know whether the patrol behind number nine keeps to its times. The log has come over from the border police, in pencil.",
    start: 18 * 60 + 30, mins: 25, sec: 5,
    notes: ["Monday. Passed the rear of no. 9 at 21.10, 21.32, 21.54 and 22.16.", "Two men, one torch. The second torch has been on order since May.", "Relief at midnight. The first round after the relief always starts ten minutes late.", "Tuesday: as Monday. Wednesday: as Tuesday."],
    fields: [
      { id: "gap", label: "Interval between two rounds", opts: ["20 minutes", "22 minutes", "25 minutes"], ok: 1, no: "Twenty-two minutes. You could set a clock by them, and somebody probably has." },
      { id: "last", label: "Last round before midnight", opts: ["23.22", "23.44", "23.55"], ok: 1, no: "23.44. Every twenty-two minutes from ten past nine." },
      { id: "first", label: "First round after the relief", opts: ["00.06", "00.16", "00.26"], ok: 1, no: "00.16. Six minutes past, and then ten minutes late. That is half an hour with nobody there." },
      { id: "men", label: "Strength", opts: ["1 man", "2 men, 1 torch", "2 men, 2 torches"], ok: 1, no: "Two men and one torch. The other torch exists on paper." },
    ],
    good: "Half an hour with nobody there, every night, on both sides of twelve. You read the line again and lock the sheet in your drawer.", bad: "It isn't quite right, but nobody except you is ever going to read it. You lock the sheet in your drawer.", late: "The messenger wants the log back. You lock your sheet in the drawer." },
  turbine76: { kicker: "OPK „Turbine“ · opening sheet", title: "Who is who?", what: "Opening sheet, OPK „Turbine“",
    intro: "Every new folder begins with the same sheet. Kessler's secretary has put it on your typewriter, with the notes next to it. She didn't look at you while she did it.",
    start: 13 * 60, mins: 25, sec: 5,
    notes: ["Subject: engineer, born 1937, VEB Bergmann-Borsig, drawing office.", "Signed the artists' letter in November. Fourth name from the bottom.", "No contacts in the West on file. No previous convictions.", "Regulation: the officer states his relationship to the subject. The space may not be left empty."],
    fields: [
      { id: "yr", label: "Year of birth", opts: ["1935", "1937", "1940"], ok: 1, no: "1937. You have been to his birthday thirty-six times." },
      { id: "dep", label: "Department", opts: ["Test bay", "Drawing office", "Personnel"], ok: 1, no: "The drawing office. For the time being." },
      { id: "why", label: "Reason for opening", opts: ["Contacts in the West", "Signed an open letter", "Planned escape"], ok: 1, no: "He signed a letter. In neat capitals, so that nobody could misread it." },
      { id: "rel", label: "Relationship to the officer", opts: ["None", "Known by sight", "Brother"], ok: 2, no: "It is one word, and everybody in the building knows it." },
    ],
    good: "The sheet is complete. It is the first thing in the folder, and it will be the first thing that anybody ever reads.", bad: "The secretary takes the sheet away and brings it back. She has put a small pencil cross where something is wrong.", late: "The secretary needs the typewriter. She takes the sheet as it is." },
  eingabe77: { kicker: "Eingabe · cover sheet", title: "To the Council of Ministers", what: "Cover sheet for Herr Pohl", civ: true,
    intro: "Herr Pohl has pushed the cover sheet under your door, with his notes and a sharpened pencil. ‘Only the boxes, Nachbar. I shall do the sentences.’",
    start: 18 * 60, mins: 20, sec: 5,
    notes: ["Kaffee-Mix, in the shops since this summer: 51 per cent coffee. The rest is rye, peas and chicory.", "The 46 on Tuesday: eight minutes late. (Thursday: punctual. To be mentioned as well, for the sake of fairness.)", "To the Council of Ministers. The Konsum is not responsible for anything; I have it in writing.", "Greeting: socialist. Not ‘kind’."],
    fields: [
      { id: "to", label: "Addressed to", opts: ["The Konsum", "The Council of Ministers", "The Berliner Zeitung"], ok: 1, no: "The Council of Ministers. The Konsum has already explained that it is not responsible." },
      { id: "cof", label: "Share of coffee in the coffee", opts: ["41 per cent", "51 per cent", "75 per cent"], ok: 1, no: "Fifty-one. The majority, as Herr Pohl says, is on the side of the coffee." },
      { id: "tram", label: "Second subject: the 46, Tuesday", opts: ["5 minutes late", "8 minutes late", "11 minutes late"], ok: 1, no: "Eight. Eleven was in 1961." },
      { id: "gr", label: "Closing formula", opts: ["With kind regards", "With socialist greetings", "Yours faithfully"], ok: 1, no: "He has underlined it twice. He got an answer once, and it was the wrong formula." },
    ],
    good: "Herr Pohl holds the sheet up to the light in the stairwell and nods, the way he nods at a punctual train.", bad: "Herr Pohl corrects it on the landing, with a ruler.", late: "Herr Pohl rings your bell. Two short, one long. He would like his pencil back." },
  alex77: { kicker: "Volkspolizei · lists 1 to 4", title: "Detained on Republic Day", what: "Check of the detention lists",
    intro: "Four carbon copies from the police, typed during the night. Kessler wants to know who on them is ours, meaning who lives in the district.",
    start: 8 * 60, mins: 25, sec: 5,
    notes: ["List 1: Sommer, K., 19, Lychener Straße 8. Detained 20.40, released 02.15.", "List 2: Voss, H., 17, Köpenick. Detained 21.30. Parents informed.", "List 3: Adler, P., 22, Kollwitzstraße 40. Detained 21.05, released 20.50.", "List 4: ‘Male, about 16, refuses to give his name. Sings.’"],
    fields: [
      { id: "n", label: "Residents of the district", opts: ["1", "2", "3"], ok: 1, no: "Two: Lychener Straße and Kollwitzstraße. Köpenick has its own office, and its own Monday." },
      { id: "young", label: "Youngest person with a name", opts: ["Sommer", "Voss", "Adler"], ok: 1, no: "Voss is seventeen. The boy who sings is younger, but he hasn't got a name." },
      { id: "err", label: "Error in the lists", opts: ["List 1", "List 2", "List 3"], ok: 2, no: "List 3. He was released a quarter of an hour before he was detained." },
      { id: "off", label: "Offence, according to the lists", opts: ["Rowdyism", "Insulting the state", "(not stated)"], ok: 2, no: "It isn't stated anywhere. Four lists, and nobody has written down what for." },
    ],
    good: "Two names, one error and no offence. You type it on half a page.", bad: "Kessler's secretary brings it back. Somebody has been released before he was detained, and it wasn't noticed.", late: "Kessler takes the lists out of the typewriter himself. He is in a hurry today." },
  light88: { kicker: "KWV · repair slip", title: "The light on the landing", what: "Repair slip for the housing office", civ: true,
    intro: "The electrician isn't allowed to open the meter cupboard until a tenant has filled in the slip. Herr Pohl has already filled in three. This one is yours.",
    start: 18 * 60 + 30, mins: 15, sec: 6,
    notes: ["Herr Pohl, sheet 1: ‘Landing, second floor. The light goes on and does not stay on, or it does not go on.’", "Herr Pohl, sheet 2: ‘It is not the bulb. I have changed the bulb. (Receipt enclosed.)’", "Herr Pohl, sheet 3: ‘On Thursday two (2) men from the Post were at the meter cupboard. The Post does not deal with light.’", "One slip, two carbon copies."],
    fields: [
      { id: "what", label: "Fault", opts: ["Bulb", "Timer or fuse", "Not known"], ok: 1, no: "It isn't the bulb. There is a receipt to prove it." },
      { id: "cop", label: "Copies", opts: ["1", "2", "3"], ok: 1, no: "Two carbon copies. The third one is a private hobby of Herr Pohl's." },
      { id: "who", label: "Access to the cupboard last week", opts: ["Nobody", "Two men from the Post", "Not known"], ok: 1, no: "Herr Pohl wrote it down, with the number in brackets. You left it out, and you know why." },
    ],
    good: "Three boxes. The second carbon copy is for the electrician, and he puts it in his top pocket without reading it.", bad: "The electrician reads the slip, looks at you, and opens the cupboard anyway.", late: "The electrician has already opened the cupboard. He signs the slip himself, on your behalf." },
  gisela88: { kicker: "Passkontrolle · counter slips", title: "One visitor, two years", what: "Extract: visitor K., Gisela",
    intro: "Fuchs wants to talk about a woman from Spandau. You would rather know the facts before he tells you them. The registry is closed on Sundays, but the duty clerk has a key and nothing to read.",
    start: 12 * 60, mins: 25, sec: 5,
    notes: ["22.12.86. K., Gisela, West Berlin-Spandau. Purpose: brother. Goods: Stollen, 1.", "19.4.87. K., Gisela. Purpose: brother. Goods: eggs, 12.", "20.12.87. K., Gisela. Purpose: brother. Goods: Stollen, 1.", "3.4.88. K., Gisela. Purpose: brother. Goods: eggs, 12. In the margin: ‘Contact reported? —’"],
    fields: [
      { id: "n", label: "Visits", opts: ["2", "4", "8"], ok: 1, no: "Four. Two Christmases and two Easters." },
      { id: "p", label: "Purpose", opts: ["Business", "Brother", "Tourism"], ok: 1, no: "Brother. It says so four times." },
      { id: "g", label: "Goods, in total", opts: ["1 Stollen, 24 eggs", "2 Stollen, 24 eggs", "2 Stollen, 12 eggs"], ok: 1, no: "Two Stollen and twenty-four eggs. Somebody at the crossing counted them." },
      { id: "rep", label: "Contact reported by the officer", opts: ["Yes", "No", "No entry"], ok: 2, no: "There is only a dash. ‘No’ would be an accusation, and somebody has left that to you." },
    ],
    good: "Four visits and one dash. You put the slips back in the right order.", bad: "You put the slips back. The clerk counts them and gives you one of them again.", late: "The clerk wants his lunch. It is Sunday for him as well." },
  sheet92: { kicker: "Worksheet · history, for Friday", title: "‘The GDR: a dictatorship?’", what: "Jens's worksheet, first half", civ: true,
    intro: "Jens has left his worksheet on the kitchen table. The first half is only facts. He has filled in nothing, and the leaflet from school lies next to it.",
    start: 17 * 60, mins: 20, sec: 5,
    notes: ["Leaflet: ‘The GDR was founded on 7 October 1949.’", "Leaflet: ‘In the night of 12 to 13 August 1961 the border in Berlin was closed.’", "Leaflet: ‘On 9 November 1989 the Wall was opened.’", "In Jens's handwriting, next to the last line: ‘ask V. himself’."],
    fields: [
      { id: "f", label: "Founding of the GDR", opts: ["1945", "1949", "1961"], ok: 1, no: "1949. You were nine. You had a flag." },
      { id: "w", label: "Closing of the border in Berlin", opts: ["17 June 1953", "13 August 1961", "3 October 1990"], ok: 1, no: "13 August 1961. You were there. You had a camera." },
      { id: "o", label: "Opening of the Wall", opts: ["7 October 1989", "9 November 1989", "3 October 1990"], ok: 1, no: "9 November 1989. You remember where you were standing." },
      { id: "job", label: "Occupation of a parent before 1990", opts: ["Civil servant", "Officer, Ministry for State Security", "(left blank)"], ok: 1, no: "The box is long enough for the whole name. You counted." },
    ],
    good: "Four lines in blue ink. It is the first form for years on which you haven't left anything out.", bad: "You read it through again. Jens will see at once which line you hesitated over.", late: "You hear his key in the lock and put the pen down." },
};

// ---------- foto en sjouwen ----------
export const OPSDEF4 = {
  bench77: { kind: "photo", pick: 1, key: "pic77", kicker: "Kollwitzplatz · one picture for yourself", stage: "leeg", eye: true, min: 1.2, max: 14, start: [-19.4, -5.0], look: [-17.2, -1.0],
    who: { man: { c: { n: "A man with a newspaper", fig: "fig_burger" }, at: [-16.9, -0.7], ry: -1.4 }, vopo: { c: { n: "The beat policeman", fig: "fig_vopo" }, at: [-21.7, -3.0], ry: 0.5 }, woman: { c: { n: "A woman at the sandpit", fig: "fig_vrouw" }, at: [-17.7, -1.9], ry: -0.2 } },
    subjects: [
      { k: "man", at: [-16.9, -0.7], h: 1.2, label: "The man with the newspaper", say: "It is yesterday's paper, and he hasn't turned the page since you came." },
      { k: "vopo", at: [-21.7, -3.0], h: 1.2, label: "The beat policeman", say: "He has stopped to tie his shoelace. He is wearing boots." },
      { k: "woman", at: [-17.7, -1.9], h: 1.2, label: "The woman at the sandpit", say: "She is watching a child who isn't there. Or it has gone home already." },
    ],
    intro: "You are ten minutes early. If anybody is watching this bench, he is here already. You have one picture left. Look round, stand still until it is sharp, and press the shutter.",
    card: "You are ten minutes early. If anybody is watching this bench, he is here already. By the fence stands a man with a newspaper, the beat policeman is tying his shoelace, and a woman is looking at the empty sandpit. You have one picture left." },
};
export const CHORES = {
  beer62: { mode: "carry", kicker: "Kollwitzstraße 12 · the birthday", mlab: "Courtyard", verb: "Take a crate", verb2: "Put it down", from: [-27.0, 2.75], to: [-30.2, 2.35], n: 4, pile: "crate", hold: "crate", holdCol: 0x8a6a3a, start: [-25.6, 3.0], toL: "The gate, left of the front door.", fromL: "The crates are by the kerb.",
    intro: "The beer has come, and the driver only delivers to the kerb. Four crates, as far as the gate.", end: "That was the last one. Somebody claps.", says: ["‘One,’ says Herr Pohl from the window, although it is his birthday.", "‘Mind the plum cake!’ calls Herta Schulz. The plum cake is a long way off.", "‘Three,’ says Herr Pohl. ‘It says four on the receipt.’"],
    card: "The beer has come, and the driver only delivers to the kerb. Four crates have to go into the courtyard." },
  coal76: { mode: "carry", kicker: "Kollwitzstraße 12 · winter coal", mlab: "Cellar", verb: "Fill the bucket", verb2: "Tip it down", from: [-27.0, 2.75], to: [-30.2, 2.35], n: 4, pile: "coal", hold: "bucket", start: [-25.6, 3.0], toL: "The cellar window, left of the door.", fromL: "From the heap by the kerb.",
    intro: "Herr Pohl is sixty, and his coal is lying on the pavement. He hasn't asked anybody. He has only put out a second bucket.", end: "The rest he carries up himself. He insists on it.", says: ["‘In 1962 it was better coal,’ says Herr Pohl. ‘Less of it, but better.’", "‘You needn't fill it to the top, Nachbar. Nobody checks.’ He checks.", "‘Three. My own record is eleven, but I was a younger man.’"],
    card: "Herr Pohl is sixty, and his coal is lying on the pavement. He hasn't asked anybody. He has only put out a second bucket." },
  paper89: { mode: "carry", kicker: "Kollwitzstraße 12 · before the rain", mlab: "Hallway", verb: "Take a parcel", verb2: "Put it down", from: [-27.0, 2.75], to: [-30.2, 2.35], n: 4, pile: "crate", hold: "crate", holdCol: 0xb09a6a, start: [-25.6, 3.0], toL: "Through the gate, into the dry.", fromL: "The parcels are by the kerb.",
    intro: "Four parcels of paper, tied with railway string. Herr Pohl has got them down the stairs by himself, and he hasn't got them back up again.", end: "That was the last one. The first drops are falling on the place where it stood.", says: ["‘Thirty-five years,’ says Herr Pohl. ‘It weighs less than I thought.’", "The string is tied in knots that you have to be taught.", "‘You may stop at two, Nachbar. Two is quite enough.’"],
    card: "Four parcels of paper stand on the pavement, tied with railway string, and it is going to rain. Herr Pohl has got them down the stairs by himself, and he hasn't got them back up again." },
  boxes84: { mode: "carry", kicker: "Lychener Straße 40 · books", mlab: "Handcart", verb: "Take a box", verb2: "Put it on the cart", from: [-28.7, -16.0], to: [-25.6, -16.2], n: 4, pile: "crate", hold: "crate", holdCol: 0xa88a5a, start: [-26.9, -16.3], toL: "The handcart, towards the corner.", fromL: "The boxes are by the front door.",
    intro: "Thomas is selling his books. The dealer has parked his handcart at the corner and is reading. Four boxes, and Jens holds the door.", end: "The dealer counts the boxes, and then the money. He takes longer over the money.", says: ["‘Is Onkel Thomas giving all of them away?’ asks Jens.", "‘Steam tables, 1938,’ says the dealer. ‘Those I'll take for nothing.’", "On the third box it says SOIL MECHANICS, in neat capitals."],
    card: "Thomas is selling his books. The dealer has parked his handcart at the corner. Four boxes, and Jens holds the door." },
};
