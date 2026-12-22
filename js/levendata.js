// ===================== Spoor C · L1: ELKE RUN EEN ANDER LEVEN · de teksten (L1-OPZET.md) =====================
// Wat hier vast blijft (canon): je vader was spoorman (foto van 1938), je moeder leeft in Akte I, je broer is Thomas, je woont op
// Kollwitzstraße 12, je chef is Kessler. Wat per leven verschilt: wat er van je vader werd en wat dat voor je opent (ORIGIN), wie je
// in je eerste jaar opleidde (TRAINER) en wat je op vraag 19 van de vragenlijst wel of niet invulde (SECRET).
// Kaartjes: tekst ≤ 320 tekens (dan staat alles meteen op het kaartje). `l` = regel in de vragenlijst (Kaderakte), `st` = staat van het geheim.



export const ORIGIN = {
  worker: {
    t: "Railwayman's son", father: "Fireman on the locomotives, Deutsche Reichsbahn. Died in 1957, of his lungs.",
    d: "On the shop floor they knew him. People who work with their hands talk to you more easily.", rep: { bu: 6 }, talk: p => p.work === "fabriek" ? 10 : 0, you: "knew your father, or says so",
    end: "In the locomotive shed at Rummelsburg there is a locker with your surname on it. It was never yours. Somebody has scratched a question mark behind it.",
    cards: [
      { via: "gezin", title: "Your father's driver", who: "Otto Krenz, engine driver, retired", text: "An old man stops you outside the coal merchant's. Your father shovelled coal for him for nineteen years. ‘My grandson told a joke about the Plan at work, and now they want to see him. You work for some office or other. Your father would have had a word with somebody.’",
        choices: [
          { t: "Have a word", d: "One phone call to the works.", e: { c: 3, g: -2, bu: 3 }, l: "Had a word on behalf of Krenz, O., a former colleague of the father.", r: "The grandson gets away with an essay on the importance of the Plan. Krenz leaves a sack of briquettes outside your door and never mentions it." },
          { t: "‘I count things for the Council.’", d: "Nobody can help him there.", e: { c: -2, bu: -2 }, r: "‘Your father counted shovels,’ says Krenz. ‘But he always knew what they were for.’" },
          { t: "Ask him how the joke goes", d: "A joke is a report as well.", e: { xp: 6, g: 2, c: -4 }, r: "He tells it well. You laugh, and then you write it down with the grandson's name above it. It is the last joke anybody in his family tells you." },
        ] },
      { via: "dossier", title: "A name for the brigade", who: "Union committee, railway repair works", text: "A brigade at the repair works would like to carry your father's name. They need two pages about his life for the brigade diary. The union man asks, politely, whether there is anything that ought to be left out.",
        choices: [
          { t: "Write it as it was", d: "He swore at four governments.", e: { c: 3, bu: 3, d: 2 }, l: "Submitted a biography of the father which the union committee ‘could not use in full’.", r: "They print one page of the two. The second one goes round the canteen in carbon copies and is said to be the best thing in the diary." },
          { t: "Write what they expect", d: "Class-conscious from an early age.", e: { g: 3, c: -2 }, r: "The brigade gets its name and a pennant. You read the page once more and try to work out who the man in it was." },
          { t: "Ask them to choose someone else", d: "He hated speeches.", e: { fam: 2, g: -1 }, r: "They choose a cosmonaut. Your father would have nodded and gone back to his shovel." },
        ] },
      { via: "dossier", title: "Number four on the list", who: "Eingabe, railway depot", text: "A turner has written an Eingabe to the State Council. He has made a list of eleven men who worked in the same shed and died of the same cough. Your father is number four. Kessler has written on it: ‘Who is stirring this up?’",
        choices: [
          { t: "Give Kessler the turner", d: "He signed it himself, after all.", e: { g: 4, c: -6, bu: -3 }, r: "The turner is told that statistics are a matter for the State. He asks whether you are related to number four. That goes into the minutes as well." },
          { t: "Send it to the health inspectorate", d: "With your own signature.", e: { c: 5, d: 4, g: -2 }, l: "Forwarded an Eingabe outside the official channels. Personal motive presumed.", r: "Eight months later the shed gets a ventilator. It is loud, and it is switched on whenever somebody comes to inspect it." },
          { t: "Put it at the bottom of the pile", d: "Neither yes nor no.", e: { c: -2 }, r: "It lies there under the other papers. When the window is open you can see the corner of it move." },
        ] },
    ],
  },
  party: {
    t: "Comrade's son", father: "Railwayman. Member of the Communist Party since 1928. Hid his Party card in the coal cellar for twelve years. Died in 1959.",
    d: "Doors open for your surname. On the stairs people stop talking when they hear it.", rep: { bu: -6 }, e: { gunst: 8 }, talk: p => p.traits.includes("loyaal") ? 12 : (p.dis || 0) >= 20 ? -5 : 0, you: "knows whose son you are",
    end: "In 1990 your father's name came off a plaque in the stairwell of the Kreisleitung. A caretaker kept the four screws and sent them to you.",
    cards: [
      { via: "dossier", title: "The card in the coal cellar", who: "Genosse Dörre, Party secretary", text: "Genosse Dörre wants you to speak about your father at the next meeting. He has already written the speech for you. In his version your father led a resistance group. In your mother's version he kept the card because he couldn't bring himself to burn it.",
        choices: [
          { t: "Read Dörre's version", d: "It is a good speech.", e: { g: 4, c: -3 }, l: "Spoke at the Party meeting about the father's resistance group.", r: "There is applause, and somebody blows his nose. From now on your father led a resistance group. It says so in the minutes." },
          { t: "Tell it your mother's way", d: "One man, one card, much coal.", e: { c: 3, fam: 3, g: -1 }, r: "It is very quiet afterwards. An old comrade in the third row says that he had burnt his. Dörre moves on to the next item." },
          { t: "Ask to be excused", d: "A cold.", e: { g: -3, c: 1 }, r: "Dörre reads the speech out himself. He does it with more feeling than you would have." },
        ] },
      { via: "telefoon", title: "A man at the gate", who: "The guard at the entrance", text: "‘There's an old man here who says he was in the same Party group as your father. They expelled him in 1951, because he'd spent the war in England. He wants to be a member again before he dies, and he needs somebody to say he was never a traitor.’",
        choices: [
          { t: "Sign for him", d: "Your surname is worth something.", e: { c: 5, d: 3, g: -2 }, l: "Vouched for a former member expelled in 1951 (emigration to the West).", r: "The commission lets him back in, without giving a reason, just as it once threw him out. He pays his dues for all the years in between, in coins." },
          { t: "‘I'll look into it.’", d: "It is what one says.", e: { c: -3 }, r: "He thanks you and tells you where he lives. In winter the guard mentions that nobody has asked for you lately." },
          { t: "Order his file first", d: "See what they had against him.", e: { xp: 8, c: -1 }, r: "Four pages. The charge is that he was in London, and the evidence is that he admits it. It was written by a woman from the same Party group, whom your mother always used to greet." },
        ] },
      { via: "gezin", title: "What Grandfather would say", who: "Jens, at the kitchen table", text: "Jens needs something for the school exhibition on the resistance, and he has found your father's Party card in the sideboard. There is still coal dust in the fold. ‘What would Grandfather say if he saw it all now?’ he asks. He isn't being cheeky. He would like to know.",
        choices: [
          { t: "‘He would be proud.’", d: "It is the answer for the exhibition.", e: { g: 2, c: -3, fam: -2 }, r: "Jens writes it on the little card beside the exhibit. He writes it in inverted commas." },
          { t: "‘He would ask for it back.’", d: "Say it quietly.", e: { fam: 4, c: 4, d: 3 }, l: "Son repeated a remark of the grandfather's at school. Source: the class teacher.", r: "Jens laughs, and then he looks at you and stops. The next day he puts something else in the exhibition, a spoon." },
          { t: "Put the card away", d: "It isn't for display.", e: { fam: -1, c: 1 }, r: "You lock it in the desk. It has been hidden for a good part of its life, and it is used to that." },
        ] },
    ],
  },
  west: {
    t: "An uncle in Duisburg", father: "Railwayman, died in 1955. His brother Willi is a crane driver in Duisburg. ‘No contact’, in your own handwriting.",
    d: "Some Westgeld and coffee to start with, and an ear for people who get letters from over there. Kader has underlined your uncle in red.", rep: {}, e: { gunst: -3, dossier: 5 }, inv: { dm: 1, kaffee: 1 }, talk: p => p.traits.some(t => t === "westfam" || t === "ausreise") ? 12 : 0, you: "has somebody over there too",
    end: "In 1991 you went to Duisburg to see your uncle's grave. In his flat they had kept a shoebox: every parcel to you since 1961, with the date, and in brackets whether it had arrived.",
    cards: [
      { via: "dossier", title: "A parcel from Duisburg", who: "Abteilung M (postal control)", text: "Somebody from Abteilung M has put a parcel on your desk without a word. Coffee, a pair of lined gloves, a card from Uncle Willi. Last year you signed a paper saying that there was no contact. The string has been untied and tied again, more neatly than before.",
        choices: [
          { t: "Send it back", d: "‘Recipient refuses.’", e: { g: 4, fam: -4 }, l: "Returned a parcel from the uncle in Duisburg unopened.", r: "Kessler nods when he hears about it. Your mother asks whether Willi has forgotten her this year. You say that the post is slow." },
          { t: "Take it home", d: "The gloves are your mother's size.", e: { fam: 5, d: 4 }, r: "She wears the gloves in the kitchen, with the curtains closed. On the street she carries them in her bag." },
          { t: "Leave the coffee in the office", d: "And say where it comes from.", e: { g: 2, fam: -2, d: -2 }, r: "By Thursday the coffee is gone. The department agrees that the class enemy knows how to roast." },
        ] },
      { via: "telefoon", title: "A visit to a grave", who: "Kader und Schulung", text: "‘A Wilhelm from Duisburg has applied for a visit. Seventy-one years old, wants to see his brother's grave. We thought you would like to know, as it is your father's grave. And you know, of course, that an officer does not receive visitors from the West.’",
        choices: [
          { t: "Have it refused", d: "Without giving a reason.", e: { g: 4, c: -6, fam: -4 }, l: "Recommended that the uncle's application be refused.", r: "The form has a box for refusals. In spring there are fresh flowers on the grave all the same, ordered from Duisburg and brought by a florist in Pankow." },
          { t: "Let him come, and stay away", d: "You were on duty that day.", e: { c: 2, d: 2 }, r: "The cemetery gardener tells you about it later. An old man stood there for an hour and kept looking towards the gate." },
          { t: "Be there by chance", d: "One may water a grave.", e: { c: 5, fam: 5, d: 7 }, r: "You water the grave next to it. ‘You've got his ears,’ says the old man, to the flowers. Somebody at the gate changes the film in his camera." },
        ] },
      { via: "dossier", title: "The telegram", who: "Kader und Schulung", text: "Uncle Willi has died in Duisburg. The telegram was handed in on Monday and the funeral was on Friday. It reaches your desk on the Saturday, with the stamps of three departments and a note: ‘For information.’",
        choices: [
          { t: "Sign that you have read it", d: "That is all they want.", e: { g: 2, c: -3 }, r: "You sign. Under ‘Remarks’ there is a line, and you leave it empty." },
          { t: "Ask who held it back", d: "In writing.", e: { c: 3, g: -3, d: 4 }, l: "Enquired in writing about the handling of a private telegram.", r: "The reply takes six weeks. Nothing was held back. The telegram was processed." },
          { t: "Take it home to Katrin", d: "Somebody ought to say something.", e: { fam: 4, c: 1, d: 2 }, r: "Katrin makes coffee, the real sort. You drink it standing up, and neither of you says what for." },
        ] },
    ],
  },
  strike: {
    t: "The striker's son", father: "Signalman at Gesundbrunnen, in the West. In 1949 he would not cross the picket line, and the Reichsbahn dismissed him. Died in 1958.",
    d: "People who grumble trust you a little sooner. Kessler has your father's file as well as yours.", rep: { bu: 5 }, e: { dossier: 3 }, talk: p => (p.dis || 0) >= 20 && !p.traits.includes("loyaal") ? 8 : 0, you: "has heard about your father and 1949",
    end: "In 1990 the signal box at Gesundbrunnen was still standing. On the inside of the door, among other names, somebody had cut your father's, and ‘May 1949’.",
    cards: [
      { via: "dossier", title: "Striker, or only late", who: "Hauptmann Kessler", text: "Kessler has had your father's personnel file sent over from the Reichsbahn. He puts it on the table between you. ‘Dismissed 1949, absent from work during the UGO putsch.’ He looks up. ‘I have to write something about this. Was he on strike, or was he only late?’",
        choices: [
          { t: "‘He was on strike.’", d: "Five weeks of it.", e: { c: 4, g: -3, d: 2 }, l: "Confirmed that the father took part in the railway strike of 1949.", r: "Kessler writes it down. ‘You could have made it easier for both of us,’ he says. He doesn't sound angry about it." },
          { t: "‘He was late.’", d: "It isn't even a lie.", e: { g: 3, c: -4 }, l: "Stated that the father had been late for work.", r: "‘Five weeks late,’ says Kessler, and he writes: ‘Unpunctual.’ Your father set his watch by the wireless every morning of his life." },
          { t: "‘He was tired.’", d: "Let him choose the word.", e: { c: 1 }, r: "Kessler thinks about it. ‘There is no box for that,’ he says, and he closes the file again." },
        ] },
      { via: "telefoon", title: "A technical interruption", who: "Hauptmann der VP, on duty", text: "‘The night shift at the laundry has stopped work. They say it's nine degrees in there and they'll carry on when it's fifteen. It can't be a strike, comrade, because there are no strikes here. What do we call it? Your chief said you'd know how one talks to such people.’",
        choices: [
          { t: "Get the heating repaired", d: "And call it a repair.", e: { c: 4, bu: 4, g: -1 }, r: "A fitter comes at two in the morning. At four it is fifteen degrees and the machines are running. Nothing has happened, so there is nothing to report." },
          { t: "Find out who spoke first", d: "Somebody always does.", e: { g: 5, c: -6, bu: -4 }, r: "She is fifty-eight and has worked there since the war. She says that nobody spoke first. It was simply cold, and they all noticed at the same moment." },
          { t: "‘A technical interruption.’", d: "Dictate it to him.", e: { c: 2, d: 2 }, l: "Classified a work stoppage as a technical interruption.", r: "He repeats it slowly as he writes. ‘That's good,’ he says. ‘One could use that for a lot of things.’" },
        ] },
      { via: "dossier", title: "Platform, May 1949", who: "Deutsche Reichsbahn, archive", text: "The Reichsbahn is clearing out a cellar and sends over whatever concerns the Ministry. There is an envelope with your surname on it. Inside is a photograph of a platform full of men with their hands in their pockets. The third from the left is your father. He is laughing.",
        choices: [
          { t: "Keep the photograph", d: "The envelope can go back empty.", e: { c: 3, fam: 3, d: 3 }, r: "You had only known him in the photograph on the sideboard, in uniform, looking at something behind the camera. You put the two of them side by side." },
          { t: "File it", d: "It belongs to the case.", e: { g: 2, c: -2 }, r: "You number the faces from left to right, as you were taught. Under number three you write: ‘Known.’" },
          { t: "Ask who took it", d: "Somebody stood opposite them.", e: { xp: 6, c: 1 }, l: "Asked for the source of a photograph from 1949.", r: "The back says: ‘Taken by a colleague.’ So they already had somebody on the platform, and he had a steady hand." },
        ] },
    ],
  },
  parish: {
    t: "The boy from the choir", father: "Railwayman, died in 1952. Your mother sings alto in the choir of the Gethsemanekirche. You were confirmed there in 1955.",
    d: "People from the parish remember your voice, and they talk to you. The Party remembers it as well.", rep: { ki: 12 }, e: { gunst: -4 }, talk: p => p.traits.some(t => ["kerk", "vrede", "milieu"].includes(t)) || p.work === "kerk" ? 10 : 0, you: "remembers you from the Gethsemanekirche",
    end: "The Gethsemanekirche kept its choir lists. Yours ends in 1957. In the margin the choirmaster had written: ‘Voice broke. Will come back.’",
    cards: [
      { via: "telefoon", title: "Second row, alto", who: "Hauptmann Kessler", text: "‘Your mother was in the Gethsemanekirche on Sunday. Second row, on the left. Nobody minds an old woman singing, comrade. But the mother of an officer sings a good deal louder than other women, if you see what I mean.’",
        choices: [
          { t: "Ask her to stop", d: "For a while, at least.", e: { g: 4, fam: -7, ki: -2 }, l: "Mother has given up the church choir. Comrade spoke to her himself.", r: "She doesn't argue. On Sundays at ten she cleans the windows now, and she hums. It is the alto part, so you can't quite recognise the tune." },
          { t: "‘She has sung there since before the war.’", d: "And leave it at that.", e: { fam: 4, ki: 3, g: -4 }, r: "‘Then she knows the words,’ says Kessler. He hangs up without saying goodbye, which with him is a kind of goodbye." },
          { t: "Offer to ask who else sings", d: "If she's going there anyway.", e: { g: 4, c: -6, fam: -2, ki: -4 }, r: "Over supper you ask whether the choir is getting bigger. Your mother gives you all the names. She is so pleased that you are taking an interest." },
        ] },
      { via: "dossier", title: "Confirmed in 1955", who: "Parish office, Gethsemanekirche", text: "The parish is inviting everyone who was confirmed in 1955 to coffee and cake. The invitation came to your home address, by post, and it was opened on the way. Fourteen of you were confirmed that spring. You were the only one who later moved to the other side of the desk.",
        choices: [
          { t: "Go", d: "In a plain tie.", e: { ki: 5, c: 3, d: 5 }, l: "Attended a church function in a private capacity, according to himself.", r: "They have kept a chair free for you. Nobody asks what you do. Somebody passes you the sugar and says: ‘You always took three.’" },
          { t: "Decline, with regrets", d: "Duty calls.", e: { ki: -1 }, r: "The parish secretary writes back that there will be cake again next time. She doesn't ask you to send anything in return." },
          { t: "Hand the list to Kessler", d: "Thirteen names and addresses.", e: { g: 4, c: -6, ki: -5 }, r: "Kessler reads down the list and stops at your name. ‘You've crossed yourself out,’ he says. ‘In ink.’" },
        ] },
      { via: "dossier", title: "What a pity", who: "IM report, Gethsemanekirche", text: "An informer writes down a conversation after the service. An old woman from the choir had stood next to your mother for twenty years. ‘He had such a clear voice, that boy,’ she said. ‘What a pity.’ The informer has added: ‘Meaning unclear. Officer concerned?’",
        choices: [
          { t: "Cross out the paragraph", d: "It is not operationally relevant.", e: { d: 4, c: 1 }, r: "The carbon copy still has it. You ought to have known that. You helped to build the system." },
          { t: "Leave it in", d: "It is accurate.", e: { c: 3, g: -1 }, l: "Described as ‘a pity’ in a report from church circles.", r: "It is filed under your name. Among all the pages about your reliability it is the only one that sounds as if somebody had known you." },
          { t: "Find out who the old woman is", d: "Routine.", e: { xp: 5, c: -5, ki: -4 }, r: "She is eighty-three. When your man rings, she thinks that he has come about the hymn books, and she gives him a slice of cake." },
        ] },
    ],
  },
  pow: {
    lock: 2, t: "The man who came back in 1949", father: "Railwayman. Prisoner of war in the Soviet Union until 1949. ‘Good treatment’, in somebody else's handwriting. Died in 1960.",
    d: "Older people who have learned to say nothing recognise it in you. Kader has noted that your father never joined the friendship society.", rep: {}, e: { dossier: 3 }, talk: p => (p.by || 1962 - (p.age || 0)) <= 1925 ? 10 : 0, you: "was over there too, or waited for somebody who was",
    end: "In 1992 a letter came from Moscow, by way of the Red Cross: one index card about your father, in Cyrillic. Under ‘Conduct’ there was a single word, and you had to have it translated. It said: ‘Silent.’",
    cards: [
      { via: "dossier", title: "Twenty minutes on friendship", who: "Genosse Dörre, Party secretary", text: "Genosse Dörre needs a speaker for the evening of German-Soviet friendship. ‘Your father was there for five years. He must have told you things.’ Your father told you one thing: that they had been given tea. After that he never drank tea again. Dörre has put you down for twenty minutes.",
        choices: [
          { t: "Talk for twenty minutes", d: "About tea.", e: { g: 3, c: -3 }, l: "Spoke at the friendship evening about the father's years in the Soviet Union.", r: "You talk about tea, birch trees and the great distances. There is applause. Afterwards an old man with two fingers missing shakes your hand, and asks you which camp." },
          { t: "Say what he said", d: "It takes one minute.", e: { c: 4, g: -2, d: 2 }, r: "You tell them about the tea, and you sit down. It is so quiet that you can hear the samovar. Dörre thanks you for being brief." },
          { t: "Lend them a photograph", d: "Father in 1950, in a coat that is too big.", e: { fam: 2, g: -1 }, r: "They hang it between two tractors. Your mother goes to look at it, and asks whether she can have it back before the end of the evening." },
        ] },
      { via: "gezin", title: "Two hundred pages", who: "A visitor from Thuringia, at your door", text: "The old man at your door was in the same barrack as your father for three winters. He has written it all down, two hundred pages, and no publisher has answered him. ‘You work for some ministry or other,’ he says. ‘I thought you would know whom to give it to.’",
        choices: [
          { t: "Take it and file it", d: "That is the procedure.", e: { g: 4, c: -5 }, l: "Handed in a private manuscript about captivity. Source: a visitor.", r: "It is given a number, and the man is given a visit, a friendly one. They tell him that his memory isn't what it was. He agrees with them. He has agreed with people before." },
          { t: "Read it through the night", d: "He sleeps on the sofa.", e: { c: 3, fam: 1, d: 3 }, r: "Your father is on page ninety-one. He swaps his watch for a pair of boots, and then he gives the boots away. At home it was always said that he had lost the watch." },
          { t: "Tell him to bury it", d: "In a jar, in the garden.", e: { c: 2, d: 2 }, r: "‘That's what your father said,’ he says. ‘In forty-nine, on the train.’ He wraps it up again in the same newspaper." },
        ] },
      { via: "dossier", title: "Nine words", who: "IM report, a pensioners' club", text: "An informer writes from a pensioners' club. Somebody there said that your father had been right all along, in 1950, when he said: ‘You can tell how they are by the soup.’ The informer has given his surname, and would like to know who ‘they’ are.",
        choices: [
          { t: "Strike it out", d: "All nine of them.", e: { d: 3, c: 2 }, r: "You strike it out so thoroughly that the paper tears. Now there is a hole in the report, and a hole has to be explained." },
          { t: "Write: ‘The kitchen staff’", d: "It is an answer.", e: { c: 1, g: 1 }, l: "Clarified a remark of the late father's: it had referred to the kitchen staff.", r: "Kessler reads it and nods. ‘The soup,’ he says after a while, ‘was always bad here too.’ It is the most dangerous thing you have ever heard him say." },
          { t: "Open a card on the speaker", d: "He remembers too much.", e: { g: 3, c: -5, bu: -2 }, r: "He is eighty, and he remembers every word that anybody ever said to him. He offers your man a chair, and begins with 1943." },
        ] },
    ],
  },
  breslau: {
    lock: 4, t: "One suitcase from Breslau", father: "Railwayman in Breslau. In 1945 ‘resettled’, with a wife, two sons and one suitcase. Worked at the Ostbahnhof. Died in 1956.",
    d: "Many families in this country come from somewhere that they are not supposed to miss. They hear it when you say certain words.", rep: { bu: 2 }, talk: p => /^p\d/.test(p.id) && +p.id.slice(1) % 5 === 0 ? 12 : 0, you: "came across the Oder with one suitcase too",
    end: "In 1991 you went to Wrocław and found the street. A woman with a shopping net let you look in from the doorway. The stove was still there. ‘We came from Lwów,’ she said. ‘With one suitcase.’",
    cards: [
      { via: "dossier", title: "Sunday at the zoo", who: "Abteilung V, for information", text: "Once a year people from Silesia meet at the zoo in Leipzig, quite by chance, hundreds of them, in front of the elephants. There are no speeches. They want to see who is still alive. Kessler would like somebody to stroll about there. ‘You know how these people talk,’ he says.",
        choices: [
          { t: "Go, and listen", d: "It is a day out.", e: { g: 4, c: -4 }, l: "Deployed at a gathering of former resettlers. Six names.", r: "You write down six names, and what they miss. Mostly it is plums. At the gate a woman looks at you and says the name of your street." },
          { t: "Go, and talk", d: "The way one talks at home.", e: { c: 4, fam: 2, d: 4 }, r: "You find a man who had the bakery on your corner. He remembers your father's bicycle. For one afternoon you say certain words the way your mother says them." },
          { t: "‘I've forgotten how.’", d: "You were five.", e: { g: -1 }, r: "‘One doesn't forget that,’ says Kessler. He sends Lüdke, who comes from Magdeburg. Lüdke reports that they all talk about plums." },
        ] },
      { via: "telefoon", title: "Place of birth", who: "Kader und Schulung", text: "‘There is a mistake on your form, comrade. Under place of birth it says Breslau. There is no such place. There is Wrocław, in the People's Republic of Poland. But you aren't a Pole. So either you were born somewhere else, or you were born in a mistake. Which would you like?’",
        choices: [
          { t: "‘Write Wrocław.’", d: "It is on every map.", e: { g: 2, c: -1 }, l: "Place of birth corrected.", r: "It is typed out afresh. From now on you were born in a city where your mother could not have asked the way." },
          { t: "‘Write what it was called.’", d: "In brackets, if they must.", e: { c: 3, g: -2, d: 2 }, r: "He writes ‘Breslau (now Wrocław)’. A fortnight later somebody crosses out the brackets. A week after that, somebody crosses out what was in front of them." },
          { t: "‘Write Berlin.’", d: "Then it's over with.", e: { fam: -2, g: 1 }, r: "That is possible too, it turns out, and it takes two minutes. Your mother finds the new pass in your jacket. She reads it, and puts it back without a word." },
        ] },
      { via: "gezin", title: "The key", who: "Jens, at the kitchen table", text: "Jens has found a key in the sewing box, and it doesn't fit anything in the flat. Katrin looks at you. In January 1945 your mother locked the door in Breslau, because one does lock one's door, and she took the key with her. ‘What does it open?’ asks Jens.",
        choices: [
          { t: "‘A door in Poland.’", d: "It is the truth, more or less.", e: { c: 4, fam: 3 }, r: "‘Is the door still there?’ he asks. You say that you don't know. He hangs the key on the hook with the others, and nobody takes it down." },
          { t: "‘The old cellar.’", d: "Then he will stop asking.", e: { c: -3, fam: -1 }, r: "He tries it on every cellar in the building. You hear him going from door to door. It takes him a quarter of an hour, and he doesn't ask again." },
          { t: "Say nothing", d: "Katrin knows.", e: { fam: -1, c: 1 }, r: "‘It's Grandmother's,’ says Katrin, before the silence gets too long. She is good at that." },
        ] },
    ],
  },
};

// ---------- wie je in je eerste jaar opleidde, vóór je bij Kessler kwam ----------
export const TRAINER = {
  rei: { n: "Hauptmann Otto Reimann", sk: "verh", l: "Interrogation", d: "He taught you to let a man finish his cigarette before you ask him anything.",
    card: { via: "gezin", title: "Reimann's best story", who: "Otto Reimann, retired", text: "Your first chief sits in the Café Mosaik most evenings now, and he tells the bar how he used to interrogate people. He gives names. He does the voices as well. The barman would like to know whom he should telephone about it.",
      choices: [
        { t: "Take him home", d: "Before he gets to 1953.", e: { c: 3, g: -1 }, r: "He lets you help him into his coat. ‘I always let them finish their cigarette,’ he says on the stairs. ‘You remember that, don't you? I was decent about it.’" },
        { t: "Report it", d: "He would have done the same.", e: { g: 4, c: -4 }, r: "They send him to a sanatorium in Thuringia for his nerves. He writes you a card: the food is good, and the walls are thin." },
        { t: "Sit down and listen", d: "To the end, for once.", e: { c: -1, xp: 10 }, r: "In the story every one of them confesses. You were there for three of them, and one of those had nothing to confess." },
      ] } },
  syd: { n: "Oberleutnant Paul Sydow", sk: "obs", l: "Observation", d: "He taught you to follow a man from in front.",
    card: { via: "dossier", title: "Three notebooks", who: "Paul Sydow, retired", text: "Your first chief has handed in three notebooks at the gate. He has been retired since 1970, but he has gone on working. For two years he has been following a man from Pappelallee: times, routes, purchases. The man buys rolls. Sydow asks to be told how the case is going.",
      choices: [
        { t: "Thank him officially", d: "On headed paper.", e: { c: 2, g: -1 }, r: "He frames the letter. The man from Pappelallee continues to be followed, and one day he starts to say good morning." },
        { t: "Tell him there is no case", d: "Somebody has to.", e: { c: -2 }, r: "‘That's what we always told them,’ he says, and he winks at you. The fourth notebook arrives in spring." },
        { t: "Read them", d: "He taught you, after all.", e: { xp: 12 }, r: "They are faultless. Two years of another man's life, without one mistake and without a single thing in it." },
      ] } },
  ban: { n: "Oberleutnant Kurt Banse", sk: "tech", l: "Technique", d: "He taught you to open a letter so that nobody would know, and to close it again so that even you could hardly tell.",
    card: { via: "telefoon", title: "The stamp collector", who: "Abteilung M (postal control)", text: "‘You trained under Banse, didn't you? He's been steaming the stamps off the Western letters for years and selling them to collectors. “Lost in transit”, he writes on the envelope. It's beautiful work. We only noticed because a collector complained about one.’",
      choices: [
        { t: "Put in a word for him", d: "He is two years from his pension.", e: { c: 3, g: -3 }, r: "He is moved to a department without letters. At Christmas he sends you a card. The stamp has been stuck on perfectly straight." },
        { t: "Stay out of it", d: "You hardly knew him.", e: { g: 1, c: -2 }, r: "He loses his rank and his album. The album is evidence now, and people come down from the third floor to look at it." },
        { t: "Ask to see the album", d: "Purely professionally.", e: { xp: 8, g: -1 }, r: "Eleven hundred stamps, sorted by year. It is the most complete record of the district's post that the Ministry possesses." },
      ] } },
  tie: { n: "Hauptmann Werner Tiede", sk: "ueb", l: "Persuasion", d: "He taught you that everybody is waiting to be asked.",
    card: { via: "gezin", title: "What Tiede promised", who: "A woman of about fifty, on the stairs", text: "A woman is waiting for you on the landing. In 1961 your first chief promised her a flat with a bathroom if she kept her ears open at work. She kept them open for fifteen years. Tiede is dead now, and she has brought his promise with her. It is on the back of a beer mat.",
      choices: [
        { t: "See to the flat", d: "A promise is a promise.", e: { c: 4, g: -3 }, r: "Two rooms in Lichtenberg, with a bath. She sends you the beer mat, cancelled, with two neat lines through it." },
        { t: "‘He had no authority to say that.’", d: "Which is true.", e: { g: 1, c: -5, bu: -2 }, r: "‘No,’ she says. ‘But he was so good at asking.’ She takes the beer mat back and puts it in her purse, behind the photographs." },
        { t: "Ask whether she'd carry on", d: "He would have.", e: { g: 3, c: -4 }, r: "She looks at you for a long time. ‘You've got his voice,’ she says, and she goes downstairs without holding on to the rail." },
      ] } },
};

// ---------- vraag 19: wat het Ministerium verder nog zou moeten weten ----------
// ask = wat alleen jij weet; hid1/told1 = Akte I (leeg gelaten / opgeschreven); hid2, hid3 = zolang de regel leeg is
const TELL = (S) => { S.leven.st = "told"; };
export const SECRET = {
  aunt: {
    not: ["west"], short: "An aunt in Hamburg",
    ask: "Your mother's sister Erna lives in Hamburg. She writes to you twice a year, care of the woman in the dairy.",
    form: "Aunt (mother's side) resident in Hamburg. Occasional letters.",
    hid: "In 1992 you read your own questionnaire. The line under question nineteen was still empty. Next to it somebody had written in pencil, in 1961: ‘Aunt, Hamburg. Is not telling us. Wait.’",
    told: "In 1992 you read your own questionnaire. Under question nineteen it said: ‘Aunt, Hamburg’, and behind it, in thirty years of different inks, the dates of all her letters. They had been a more faithful reader than you.",
    hid1: { via: "gezin", title: "Care of the dairy", who: "Frau Pinnow, the dairy", text: "Frau Pinnow hands you a letter under the cheese paper. It has a Hamburg postmark. ‘That's the last one I'm taking in for you,’ she says, and she looks past you at the queue. ‘They've started asking who gets post that isn't theirs.’",
      choices: [
        { t: "Burn it unread", d: "In the kitchen stove.", e: { fam: -2, c: -2, d: -1 }, r: "Your mother asks whether Erna has written. You tell her that the post is bad at the moment. The stove takes the thin paper at once." },
        { t: "Ask her for one more", d: "Twice a year. Who would notice?", e: { fam: 4, d: 4 }, r: "She sighs and puts a second quarter of butter on the scales. ‘Until Christmas,’ she says. She does it for another ten years." },
        { t: "Tell Kessler about it", d: "Better late than found out.", e: { g: -4, c: 2, d: -3 }, fx: TELL, l: "Subsequently declared an aunt in Hamburg.", r: "Kessler listens to the end. ‘I was wondering when you would come,’ he says, and he takes a sheet out of the drawer that has already been filled in." },
      ] },
    told1: { via: "telefoon", title: "The weather in Hamburg", who: "Hauptmann Kessler", text: "‘I've been thinking about your aunt. Write to her, comrade. Ask her how the weather is, and which ships are in the harbour just now. You would have written to her in any case.’",
      choices: [
        { t: "Write what he dictates", d: "She likes getting post.", e: { g: 5, c: -5, fam: -2 }, l: "Aunt used as a source on shipping, without her knowledge.", r: "She answers within a week, four pages, delighted. It rained. She counted the ships from the Landungsbrücken specially for you, and she drew the flags." },
        { t: "Write, and warn her", d: "She was a teacher. She can read.", e: { c: 4, d: 4 }, r: "You ask after an uncle who never existed. Her reply says that the harbour is empty and that he sends his regards." },
        { t: "‘We have lost touch.’", d: "As of today.", e: { g: -4, c: 2, fam: -1 }, r: "‘What a pity,’ says Kessler. ‘It arrived only this morning.’ He holds up an envelope, and you recognise the handwriting." },
      ] },
    hid2: { via: "dossier", title: "Recipient unknown", who: "Abteilung M (postal control)", text: "Abteilung M asks for your help. An elderly woman in Hamburg has been writing to a cover address in Prenzlauer Berg since 1959. The person who really gets the letters has never been identified. They would like an officer who knows the district. The recipient is you.",
      choices: [
        { t: "‘Recipient deceased.’", d: "Close the matter.", e: { d: 5, c: 1 }, l: "Closed an enquiry of Abteilung M (cover address, Hamburg): recipient deceased.", r: "You type ‘Recipient deceased’ and stamp it. The letters stop. For another year you still look under the cheese paper." },
        { t: "Give them Frau Pinnow", d: "She took them in, after all.", e: { g: 5, c: -12, bu: -4 }, r: "They fetch her from behind the counter. She could have said one sentence and doesn't. The dairy becomes a collection point for waste paper." },
        { t: "Report yourself", d: "Years too late.", e: { g: -8, d: 6, c: 6 }, fx: TELL, l: "Declared after many years: aunt in Hamburg, letters via a cover address.", r: "Kader takes a statement. It is longer than any you have ever taken yourself. At the end the man says: ‘And how is she?’" },
      ] },
    hid3: { via: "gezin", title: "A lady with a suitcase", who: "Erich Pohl, on the landing", text: "Herr Pohl is standing on the landing with the Hausbuch, and next to him is an old lady with a tartan suitcase. ‘Pensioner, from Hamburg, on a day visit,’ he reads out. ‘Purpose of visit: nephew.’ She looks at you. You had thought that she would be taller.",
      choices: [
        { t: "‘Come in, Aunt Erna.’", d: "Pohl is holding the pen.", e: { fam: 8, c: 6, d: 9 }, fx: TELL, l: "Received an aunt from Hamburg at home. Source: Hausbuch, Kollwitzstraße 12.", r: "She has brought coffee, and every photograph you ever sent her. She stays until the last train. ‘You write such short letters,’ she says." },
        { t: "‘There must be a mistake.’", d: "Say it kindly.", e: { c: -10, fam: -6, g: 1 }, r: "‘Yes,’ says the old lady after a moment. ‘I must have the wrong house.’ Pohl crosses out the entry with a ruler. She leaves the coffee on the stairs." },
        { t: "Walk her to the station", d: "Anyone may carry a suitcase.", e: { c: 2, fam: 1, d: 5 }, r: "You talk about the weather in Hamburg, all the way to the S-Bahn. On the steps she straightens your collar, quickly, as one does with a stranger's child." },
      ] },
  },
  silence: {
    not: [], short: "Two minutes in 1956",
    ask: "In the autumn of 1956, when you were sixteen, your class kept silent for two minutes for the dead in Budapest. It was your idea.",
    form: "Took part in two minutes' silence at school in 1956 (Hungary). Has since recognised it as a mistake.",
    hid: "In 1992 you read your own questionnaire. The line under question nineteen was still empty. Next to it somebody had written in pencil, in 1961: ‘Budapest, 1956. Keeps silent about it, too. Wait.’",
    told: "In 1992 you read your own questionnaire. Under question nineteen it said: ‘Two minutes' silence, 1956.’ Somebody had underlined it and written beside it: ‘Told us himself. Useful.’",
    hid1: { via: "dossier", title: "A reference", who: "District education office", text: "A trainee teacher has named you as a reference. You sat next to him at school for four years. Under ‘Special incidents’ he has written: ‘Autumn 1956, two minutes. Ask him.’ Now the office is asking you.",
      choices: [
        { t: "‘Nothing special happened.’", d: "Two minutes are not an incident.", e: { d: 3, c: 1 }, r: "He gets the post. At the start of term he sends you a card without any text on it. You take that to be a joke, and then you're no longer sure." },
        { t: "Give the reference, and a warning", d: "He should learn to leave lines empty.", e: { c: -3, d: 1 }, r: "He fills in the form again, correctly this time. From then on he crosses the street when he sees you. He has understood what you do." },
        { t: "Go to Kessler with it", d: "Before the office does.", e: { g: -4, c: 2, d: -3 }, fx: TELL, l: "Subsequently declared two minutes' silence at school in 1956.", r: "‘Two minutes?’ says Kessler. ‘I had heard five.’ He reaches into the drawer for a sheet that has already been filled in." },
      ] },
    told1: { via: "telefoon", title: "How it is done", who: "Hauptmann Kessler", text: "‘There is a class in Pankow that hasn't spoken during civics since the thirteenth of August. Not one word. The teacher is at the end of his tether. You started something like that yourself once, comrade. Go and have a look, and then tell me how it is done.’",
      choices: [
        { t: "Explain it to him", d: "Watch who looks round last.", e: { g: 5, c: -7 }, l: "Contributed his own experience to the investigation of a school class.", r: "It is always the one who doesn't look round at all. They find her within a quarter of an hour. She is sixteen, and she looks at you as if you had met before." },
        { t: "Tell the class to talk about football", d: "Loudly, and all the time.", e: { c: 5, d: 3, g: -1 }, r: "From Monday on there is no stopping them. The teacher reports a complete success. Kessler asks you what the league table has to do with civics." },
        { t: "‘They have colds.’", d: "All twenty-six of them.", e: { c: 2, g: -3 }, r: "‘An epidemic,’ says Kessler, and he writes the word down. ‘Then we'd better hope that it isn't catching.’" },
      ] },
    hid2: { via: "dossier", title: "The class register", who: "Headmaster of your old school", text: "Your old class teacher has retired. In his desk the headmaster has found the class register for autumn 1956. Beside your name there is a word in pencil: ‘Instigator?’ As the school lies in your district, the register has been sent to you, for checking.",
      choices: [
        { t: "Rub it out", d: "It is only pencil.", e: { d: 5, c: -1 }, r: "The word goes, but the paper is thinner there now. When you hold the page up to the light you can still read it, a little brighter than the rest." },
        { t: "Visit the old teacher", d: "He never handed it in.", e: { c: 4, d: 2 }, r: "‘I put a question mark,’ he says. ‘I thought that was the least I could do for you.’ He has never asked what you do for a living, and he doesn't ask now." },
        { t: "Hand it in as it is", d: "Twenty years late.", e: { g: -7, d: 5, c: 5 }, fx: TELL, l: "Declared after twenty years: initiated two minutes' silence at school in 1956.", r: "Kader enters it. The officer wants to know what you were thinking about during those two minutes. You find that you still know." },
      ] },
    hid3: { at: ["1989-feb"], via: "dossier", title: "Pupils who say nothing", who: "Hauptabteilung XX", text: "Pupils have been expelled from the Ossietzky school in Pankow for a poster against military parades. Older cases are being compared. One sheet is about a class that kept silent in 1956: ‘Instigator never identified. Would be aged about 48 today.’ It asks if the district knows anything.",
      choices: [
        { t: "‘Nothing known.’", d: "You have practice.", e: { d: 5, c: -2 }, r: "You sign it. It took two minutes, you notice. You had been looking at the clock." },
        { t: "‘He is sitting at this desk.’", d: "Write it in the margin.", e: { c: 9, d: 9, g: -8 }, fx: TELL, l: "Identified himself as the instigator of the silence of 1956.", r: "Nobody rings up. After a week the sheet comes back with a stamp: ‘Noted.’ It is the bravest thing you have ever done, and it has been filed." },
        { t: "Lose the sheet", d: "And ask Jens about his school.", e: { fam: 4, d: 3, c: 2 }, r: "Jens says that nobody in his class talks about it. He says it in a way that makes you put down your fork." },
      ] },
  },
  june: {
    not: [], short: "A stone in 1953",
    ask: "On 17 June 1953 you were thirteen, and you threw a stone at Potsdamer Platz. Somebody there was taking photographs.",
    form: "Was present at Potsdamer Platz on 17 June 1953, aged thirteen. Threw one (1) stone.",
    hid: "In 1992 you read your own questionnaire. The line under question nineteen was still empty. A small photograph was fastened to it with a paper clip: a boy in short trousers, his arm drawn back. The rust had been there for thirty years.",
    told: "In 1992 you read your own questionnaire. Under question nineteen it said: ‘One (1) stone, 1953.’ And in another hand: ‘Missed.’",
    hid1: { via: "dossier", title: "The ninth photograph", who: "Archive, Verwaltung Groß-Berlin", text: "The archive has lent you a box of photographs so that you can practise comparing faces: Potsdamer Platz, 17 June 1953. In the ninth one there is a boy in short trousers with his arm drawn back. You know those trousers. They had been your brother's.",
      choices: [
        { t: "Put it in your pocket", d: "There were forty in the box.", e: { d: 6, c: 1 }, r: "The archive asks for the missing photograph three times. You reply that there were thirty-nine. Every time, the letter says ‘forty’ a little more firmly." },
        { t: "Put it back", d: "Number nine, between eight and ten.", e: { d: 2 }, r: "You hand in the box. The archivist counts, looks at the pictures and then at you. ‘Children's faces are the hardest,’ she says." },
        { t: "Show it to Kessler", d: "Before somebody else compares it.", e: { g: -4, c: 2, d: -3 }, fx: TELL, l: "Recognised himself in a photograph of 17 June 1953.", r: "Kessler holds it at arm's length. ‘You could see that you'd never played handball,’ he says. He has the same picture in his drawer." },
      ] },
    told1: { via: "dossier", title: "The other boys", who: "Hauptmann Kessler", text: "Kessler has put the photograph from 1953 on the table. ‘That one there is you. Fine. You were a child, and you have told us about it.’ He pushes a pencil across to you. ‘There are five others in the picture. They were children as well. What were their names?’",
      choices: [
        { t: "Write down the names", d: "You still know all five.", e: { g: 5, c: -7 }, l: "Named five persons in a photograph of 17 June 1953.", r: "You write them in a column. Kessler compares it with his list. ‘Very good,’ he says. ‘I only had four.’" },
        { t: "Name the one who has left", d: "He's been in Bremen since 1957.", e: { g: 2, c: -2 }, r: "‘He can't do anything with that,’ says Kessler, ‘and neither can I.’ But he makes a note of who it was that you named." },
        { t: "‘I only knew the trousers.’", d: "Push the pencil back.", e: { c: 4, g: -4 }, r: "Kessler puts the pencil away. ‘You see,’ he says, ‘with you I never quite know whether that's stupidity or character.’" },
      ] },
    hid2: { at: ["1976-nov", "1976-dec", "1977-aug", "1977-okt"], via: "dossier", title: "Page fourteen", who: "Leutnant Matthes", text: "The Ministry's college has printed a brochure about the ‘fascist putsch attempt’ of 1953. On page fourteen there is a boy throwing a stone. The caption says: ‘Misguided youth.’ Matthes holds it up beside your face. ‘He throws the way you throw paper into the basket,’ he says.",
      choices: [
        { t: "Laugh", d: "Longer than he does.", e: { d: 4 }, r: "He laughs as well. From then on, whenever something misses the waste-paper basket, somebody says: ‘Misguided youth.’ You are always the first to laugh." },
        { t: "‘That's me.’", d: "Say it as if it were a joke.", e: { c: 5, d: 5, g: -5 }, fx: TELL, l: "Recognised as the ‘misguided youth’ on page fourteen of the training material.", r: "It takes him a while. Then he shuts the door and says: ‘All these years, and you let us print it?’ The second edition has a tank on page fourteen." },
        { t: "Collect the brochures", d: "‘Printing errors.’", e: { d: 3, g: -1, xp: 5 }, r: "You get hold of eleven of the six hundred. You read page fourteen eleven times. In every copy the stone is still in the air." },
      ] },
    hid3: { at: ["1984-jun", "1987-jun"], via: "gezin", title: "He looks like me", who: "Jens, in front of the television", text: "Western television is showing old film of 17 June. Officially the set isn't tuned to that channel. A boy in short trousers runs into the picture, throws something, and runs off again. ‘He looks like me,’ says Jens. Katrin looks at the screen, and then for a long time at you.",
      choices: [
        { t: "‘That is me.’", d: "There is nobody else in the room.", e: { fam: 9, c: 7, d: 4 }, fx: TELL, l: "Source close to the family: officer took part in the events of 17 June 1953.", r: "‘Did you hit anything?’ asks Jens. It is the first time in years that he has really wanted to know something about you." },
        { t: "‘Some hooligan.’", d: "And go and fetch the coal.", e: { c: -5, fam: -3 }, r: "When you come back up the set is off. ‘He had your ears,’ says Katrin, without raising her head from the darning." },
        { t: "Switch it off", d: "The walls are thin.", e: { fam: -2, d: -1 }, r: "The picture shrinks to a white dot. All three of you watch it until it has gone." },
      ] },
  },
  badge: {
    not: ["party"], short: "Your father's badge",
    ask: "Your father joined the Nazi Party in 1937. He told your mother that it was for the sake of his job. Nobody has ever asked you about it.",
    form: "Father: member of the NSDAP from 1937. Rank: none. Reason given: his job.",
    hid: "In 1992 you read your own questionnaire. The line under question nineteen was still empty. Next to it somebody had written in pencil, in 1961: ‘Father, 1937. The son doesn't say. Useful. Wait.’",
    told: "In 1992 you read your own questionnaire. Under question nineteen it said: ‘Father, NSDAP, 1937.’ Somebody had written behind it: ‘First one this year to tell us himself.’",
    hid1: { via: "gezin", title: "A tobacco tin", who: "Your mother, in the coal cellar", text: "Your mother has been clearing out the coal cellar. She puts a tobacco tin on the kitchen table and goes back to her potatoes. Inside, wrapped in a handkerchief, is a round enamel badge in red, white and black, with a pin at the back. ‘He never knew where to put it afterwards,’ she says.",
      choices: [
        { t: "Drop it in the Spree", d: "At night, from the Weidendammer Brücke.", e: { c: -1, d: 1 }, r: "It makes hardly any noise. A Volkspolizist asks whether you have lost something. ‘No,’ you say, and for once it is a complete statement." },
        { t: "Put it back in the cellar", d: "Behind the coal, where it was.", e: { fam: 2, d: 3 }, r: "Your mother nods. She has kept the handkerchief out, for the wash. It has your father's initials on it." },
        { t: "Take it to Kessler", d: "In the handkerchief.", e: { g: -4, c: 3, d: -3 }, fx: TELL, l: "Subsequently declared: father a member of the NSDAP from 1937.", r: "Kessler doesn't touch it. ‘Half the Reichsbahn was in it,’ he says, ‘and the other half has forgotten.’ The sheet in his drawer has already been filled in." },
      ] },
    told1: { via: "dossier", title: "The other half", who: "Hauptmann Kessler", text: "‘You wrote down the business with your father,’ says Kessler. ‘That was decent. Nobody else from his depot has done so.’ He puts a list of the workforce in front of you, thirty names, all of them still in service. ‘Whom did he sit with, in those days?’",
      choices: [
        { t: "Mark three names", d: "They came to the house.", e: { g: 5, c: -5, bu: -3 }, l: "Provided information on former NSDAP members at the depot.", r: "None of the three is dismissed. All three sign a declaration of commitment. Now you know what the list was for." },
        { t: "‘He sat by himself.’", d: "He did, towards the end.", e: { c: 4, g: -3 }, r: "‘A party of eight million,’ says Kessler, ‘and every one of them sat by himself.’ He folds up the list." },
        { t: "Mark the one who has died", d: "It can't hurt him.", e: { g: 1, c: -1 }, r: "Kessler looks at the cross for a while. ‘Reliable,’ he says. You're not sure which of you he means." },
      ] },
    hid2: { via: "dossier", title: "One surname matches", who: "Hauptabteilung IX/11", text: "The archive for the Nazi years, HA IX/11, has been through a set of railway files. A slip has been sent round: ‘Reichsbahndirektion Berlin, members of the NSDAP, 1937. One surname is the same as that of a serving officer. Please clarify.’ It has come to you, so that you can clarify it.",
      choices: [
        { t: "‘No relation.’", d: "It is a common enough name.", e: { d: 6, c: -3 }, l: "Stated that he was not related to a person listed by HA IX/11.", r: "You deny your father in one line, with a stamp. He would have understood, and that makes it no easier." },
        { t: "Clarify it", d: "A good many years late.", e: { g: -7, d: 4, c: 5 }, fx: TELL, l: "Declared after many years: father a member of the NSDAP from 1937.", r: "‘We're not interested in your father,’ says the man from Kader. ‘We're interested in the years in which you said nothing.’" },
        { t: "Ask to see the file", d: "Find out what's in it.", e: { xp: 6, d: 4, c: 1 }, r: "One card, one photograph, dues paid until March 1945. In the photograph he is younger than you are now, and he looks as if somebody had asked him to hold something for a moment." },
      ] },
    hid3: { at: ["1987-nov"], via: "telefoon", title: "A chapter about fathers", who: "Oberleutnant Fuchs", text: "‘My thesis had one more chapter, you know, and I left it out. It was about fathers. How many of our older comrades wrote “railwayman” on the form and thought that would do.’ Fuchs lets the line hum. ‘I only mention it because one reads such nice things about yours.’",
      choices: [
        { t: "‘Then write your chapter.’", d: "Call his bluff.", e: { c: 5, d: 7, fu: 10, g: -4 }, fx: TELL, l: "Father's membership of the NSDAP brought to notice by Oltn. Fuchs.", r: "It is on Kessler's desk by noon. Kessler reads it and hands it to you. ‘1937,’ he says. ‘I've known that since 1961. What does the boy want?’" },
        { t: "‘What do you want, Fuchs?’", d: "Everybody wants something.", e: { d: 3, c: -4, fu: -10 }, r: "He wants a case with your name on it as the second signature. It isn't much. He says so himself, and he will say it again." },
        { t: "Hang up", d: "Say nothing at all.", e: { d: 5, fu: 5 }, r: "He doesn't ring again. But whenever somebody mentions the Reichsbahn in a meeting, he looks across at you and smiles." },
      ] },
  },
};
export const Q19 = "19. Other circumstances of which the Ministry should be aware";

// ---------- losse kaartjes voor Akte I en II (Akte III heeft de stapel in events.js) ----------
// at = de maanden waarin het kan; per leven worden er een paar getrokken, liefst andere dan de vorige keer
export const DECK = {
  1: [
    { id: "gPotato", at: ["1961-sep", "1961-okt"], via: "dossier", title: "Potatoes", who: "Party organisation of the department", text: "On Sunday the department is going to the country to help with the potato harvest. Eighteen officers, two lorries, rubber boots to be brought along. Officially you are a brigade from the Council. The farmers have been told not to ask any questions.",
      choices: [
        { t: "Go along and dig", d: "Fresh air.", e: { g: 2, fam: -2, xp: 4 }, r: "By noon the farmers know exactly who you are. ‘Council people complain about their backs,’ says one of them. ‘You lot keep looking at who is standing next to you.’" },
        { t: "Report sick", d: "Your back.", e: { g: -2, fam: 3 }, r: "You spend Sunday with your mother. On Monday there is a sack of potatoes on your desk, with a note from Kessler: ‘Get well soon.’" },
        { t: "Dig, and listen to the farmers", d: "The collective is one year old.", e: { g: 3, c: -3, xp: 6 }, r: "They say little, and all of it is about the weather. You write down three pages of weather. Kessler underlines ‘frost’." },
      ] },
    { id: "gLoud", at: ["1961-sep", "1961-okt"], via: "telefoon", title: "Two loudspeakers", who: "ABV, Bernauer Straße", text: "‘Over there they've got loudspeaker vans, and now we've got some as well. Theirs reads out the news and ours plays marches so nobody can hear it. It goes on until midnight, comrade. A woman on the second floor says that she doesn't mind who wins, she has the early shift.’",
      choices: [
        { t: "Have ours turned down", d: "After ten, at least.", e: { bu: 4, c: 2, g: -2 }, r: "For one night you can hear every word from the other side. It is the weather report, and the whole street listens with great attention." },
        { t: "Have ours turned up", d: "It is a matter of principle.", e: { g: 3, bu: -4 }, r: "A window pane cracks in number eleven. The report says: ‘As a result of provocation from the West.’" },
        { t: "Note who opens the window", d: "And for which side.", e: { xp: 6, g: 2, c: -3 }, r: "Fourteen windows, all of them open. You ask the ABV on which side people are listening. ‘On the third floor,’ he says. ‘You hear both of them best up there.’" },
      ] },
    { id: "gStalin", at: ["1962-jan"], via: "dossier", title: "Eleven thousand envelopes", who: "Administration and supplies", text: "Since November the Stalinallee has been called Karl-Marx-Allee. The office still has eleven thousand envelopes with the old name on them. A citizen has sent one back, corrected in red pencil and given a mark: three minus. Supplies asks what is to be done.",
      choices: [
        { t: "Have them all overstamped", d: "By hand. Two men, one week.", e: { mk: -1, g: 2 }, r: "On four hundred envelopes the stamp is upside down. For a few weeks you are writing to people from the Allee of Karl Marx, standing on his head." },
        { t: "Use them up internally", d: "Nobody need see them.", e: { c: 1 }, r: "Until spring the departments send each other post from a street that no longer exists. Nothing goes astray." },
        { t: "Find the teacher", d: "Red pencil, three minus. It must be one.", e: { g: 3, c: -4, xp: 5 }, r: "He is seventy-four and taught geography. ‘I would have given a two,’ he says, ‘but the handwriting was so poor.’" },
      ] },
    { id: "gBalloon", at: ["1962-jan", "1962-aug"], via: "gezin", title: "A balloon in the courtyard", who: "The children of Kollwitzstraße 12", text: "A red balloon is hanging in the chestnut tree in the courtyard, and there is a postcard on the string. ‘To whoever finds this: please write back. Class 4b, Wedding.’ Wedding is a kilometre and a half away. The children have found out who you are, and they want to know if they may.",
      choices: [
        { t: "Let them write", d: "And look the other way.", e: { c: 4, bu: 4, d: 3 }, r: "They write about the chestnut tree. The card goes off on the same balloon, with the same wind, and lands two courtyards further on." },
        { t: "Confiscate the balloon", d: "It crossed the border illegally.", e: { g: 2, bu: -3, c: -2 }, r: "It has to go into the store as evidence. By Friday it is lying in its box, small and wrinkled, with a number on it." },
        { t: "Answer it yourself", d: "One sentence.", e: { c: 3, d: 4 }, r: "You write: ‘It has arrived.’ Then you think about whom you could give it to for posting, and it stays in your drawer." },
      ] },
    { id: "gButter", at: ["1962-aug"], via: "dossier", title: "A rhyme about butter", who: "GI report, Konsum", text: "A four-line poem about the butter has been going round in the queue outside the Konsum. The informer didn't dare write it down. He reports only that it rhymes, that the Chairman of the State Council appears in the third line, and that everybody laughed except him.",
      choices: [
        { t: "Ask for the text", d: "Without it there is no case.", e: { xp: 5, g: 1 }, r: "He writes it on a slip of paper and folds it eight times. It is good. You have to hold a file in front of your face." },
        { t: "Close it: ‘no text available’", d: "Which is correct.", e: { c: 3, g: -1 }, r: "A week later you hear it in your own canteen, with a fifth line." },
        { t: "Ask who laughed the loudest", d: "That is usually the author.", e: { g: 3, c: -4, bu: -3 }, r: "It was the shop manageress. She says that she laughs about everything to do with butter, and has done so since July." },
      ] },
  ],
  2: [
    { id: "gMedal", at: ["1976-jul"], via: "dossier", title: "Gold per head", who: "Wall newspaper, Kaufhalle", text: "The Olympic Games in Montreal are on, and the staff of the Kaufhalle have made a wall newspaper about them. On the left, gold medals per head of population: we are far ahead. On the right, in the same careful lettering, somebody has added: ‘Tomatoes per head of population’.",
      choices: [
        { t: "Have the right half removed", d: "The left can stay.", e: { g: 2, bu: -2 }, r: "Now there is a pale rectangle next to the medals. People stand in front of it and talk about tomatoes." },
        { t: "Have tomatoes delivered", d: "Statistics can be corrected.", e: { c: 2, bu: 5, mk: -1 }, r: "Forty crates come on Thursday. The right-hand column is brought up to date, with a little gold star." },
        { t: "Compare the lettering", d: "Somebody has a steady hand.", e: { xp: 6, g: 2, c: -3 }, r: "It is the same hand on both sides. She did the left half during working hours and the right half in her break. She thinks that this makes a difference." },
      ] },
    { id: "gLamps", at: ["1976-jul", "1976-nov"], via: "dossier", title: "A joke, to be classified", who: "IM report, a birthday party", text: "At a birthday party somebody called the new Palast der Republik ‘Erich's lamp shop’. The informer asks how he should classify the remark. It isn't against the Palast, he writes, and it isn't against the lamps. But everybody knew which Erich.",
      choices: [
        { t: "‘Harmless.’", d: "There really are a lot of lamps.", e: { c: 3, g: -1 }, r: "The informer is relieved. It had been his own birthday party." },
        { t: "‘Defamation of the State.’", d: "Paragraph 220.", e: { g: 3, c: -5 }, r: "The file is given a number. In the statement the witnesses have to repeat the joke eleven times, and the typist asks for a break." },
        { t: "Pass it on to Kessler", d: "Let him classify it.", e: { g: 1 }, r: "It goes from desk to desk, always upwards and always for classification. In spring it comes back with a note: ‘Known here.’" },
      ] },
    { id: "gAngel", at: ["1976-dec"], via: "dossier", title: "Year-end figure, winged", who: "Eingabe from a pensioner", text: "A pensioner complains to the State Council. In a shop in Schönhauser Allee she found an angel labelled ‘Year-end figure, winged’. She would like to know who is responsible for the word. The shop says that it comes from above. Above says that it knows nothing about it.",
      choices: [
        { t: "Look for the author", d: "Somebody typed it.", e: { mk: -1, xp: 8 }, r: "After three weeks the trail ends with a clerk who had meant it as a joke. Nobody had laughed, so it was printed." },
        { t: "Buy the angel", d: "It is December.", e: { fam: 4, c: 1 }, r: "Katrin hangs it on the tree. You leave the label on. Jens, who is one, tries to eat it." },
        { t: "Reply on official paper", d: "‘The article is an angel.’", e: { bu: 4, g: -2 }, r: "She frames your letter. It is, she tells everyone, the first time that the State has admitted it." },
      ] },
    { id: "gLift", at: ["1977-aug"], via: "telefoon", title: "The lift collective", who: "House committee, Greifswalder Straße", text: "‘Our lift got stuck on Tuesday, with nine people in it, for four hours. They've been meeting ever since, comrade. Every Tuesday, in the drying room. There's cake. We don't know what it is. It isn't the Party and it isn't the church. Is that allowed?’",
      choices: [
        { t: "Go along on Tuesday", d: "Bring something.", e: { bu: 4, c: 2, fam: -2 }, r: "They talk about the lift. Then they talk about everything else. At half past nine somebody says that the best thing was that nobody could leave." },
        { t: "Have them registered", d: "As a hobby group.", e: { g: 2, bu: -2 }, r: "They need a chairman, a treasurer and an annual plan. After the second meeting only the treasurer still comes." },
        { t: "Have the lift repaired", d: "That was the cause, after all.", e: { mk: -1, bu: 2 }, r: "It has been running perfectly ever since. On Tuesdays, though, between seven and nine, it is remarkably often out of order." },
      ] },
    { id: "gInter", at: ["1977-okt"], via: "dossier", title: "Not a constant companion", who: "Circular to all departments", text: "The General Secretary has said that the Intershops are not a constant companion of socialism. The department now wants to know who goes shopping there. Two men stood outside for a week and wrote down car numbers. The list is on your desk. Six of the cars belong to the Ministry.",
      choices: [
        { t: "Leave out the six", d: "They are colleagues.", e: { g: 3, c: -2 }, r: "Six men in the car park greet you with great warmth. One of them asks what brand you smoke." },
        { t: "Hand in the whole list", d: "It was a clear order.", e: { c: 3, g: -4, d: 2 }, r: "It is returned to you as ‘incomplete’. You add a seventh, the car of the man who sent it back." },
        { t: "Ask one of the six to get coffee", d: "Since he's going anyway.", e: { fam: 3, c: -2 }, fx: S => { S.inv.kaffee = (S.inv.kaffee || 0) + 1; }, r: "He puts the packet in your drawer without a word. It is how colleagues say that they have understood each other." },
      ] },
  ],
};

