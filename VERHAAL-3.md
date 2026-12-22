# AKTE · Verhaal 3.0 (22 dec 2026)

Wens Sam (22 dec): **herschrijf en verbeter het hele verhaal, beter en diepgaander, en zorg dat de hele game daarmee overeenkomt.** Met het hele team van agents. Geen testrondes.

## Wat vaststaat (niet aankomen)
- De geschiedenis en haar datums. Alles historisch juist (`BRONNEN.md`). Brits Engels.
- Het geraamte: één nacht (15 september 1962, nummer 9), één doos (1977/0412), één vraag (wie keek er naar jou?). Vier mogelijke schrijvers per leven: Katrin, Kessler, Pohl, Gerd. Eerlijk mysterie: elke hint geldt voor elke save, of heeft bij de anderen een even plausibele tegenhanger.
- De techniek: namen van gesprekken, knopen (`nodes`), `end`-sleutels, vlaggen, notities (`note.k`), `nr9`-sleutels, `if`-voorwaarden, `fx`. Oude saves en de rest van het spel lezen die. Tekst, volgorde van regels, extra knopen en extra opties mogen wel.
- Hele, gewone zinnen die je in één keer snapt (wens Sam, 16 dec). Geen raadsels, geen aforismen op elke regel. Kort op een telefoonscherm.

## Wat vrij is
- Alles wat een personage zegt, wil, verzwijgt en doet. Hoe een scène begint en eindigt. Wat een keuze kost. Wat terugkomt, en hoe.

---

# Verhaalbijbel 3.0

## 1. De kern: de verkeerde vraag
Dertig jaar vraagt het spel: *wie keek er naar mij?* In 1992 blijkt dat de verkeerde vraag. Die nacht waren er vijf mensen wakker, met een stopwatch, een camera, een sleutel, een lichtknop en een verrekijker. Niemand ging naar beneden, en niemand schreef op hoe de dode stierf of hoe hij heette.
- Gevoel per Akte: **I** erbij willen horen · **II** bang zijn dat het uitkomt · **III** achterdocht, ook thuis · **1992** eerst opluchting (je kent de schrijver), dan schaamte (je vroeg nooit naar de dode), dan iets kleins dat je nog wél kunt doen.
- **Jij** wilt onschuldig zijn, maar was er goed in en genoot ervan. Dat zeg je pas in 1992, tegen Jens.

## 2. De nacht (vaste feiten, in elke save)
- **Vrijdag 14 op zaterdag 15 september 1962.** Alles vóór middernacht is de 14e, alles erna de 15e. Rapport: zondag 16 september (dus „Friday night“, niet „last night“). In notities: ‘14.9.62, 23.10’, ‘14.9.62, 23.50’, ‘15.9.62, 00.20’, ‘15.9.62, 00.40’.
- 23.10 Katrin met de thermosfles · rond 23.20 trek jij het gordijn dicht en laat je een kier van een hand breed · 23.50 Pohl met de stopwatch, 22 minuten · 00.20 de traplamp, elf tellen (Gerd) · 00.40 Kessler met zijn eigen sleutel · **10 over 1: de schoten** · daarna ongeveer **vier minuten** waarin je iemand hoort, en niemand gaat. (De telefoon werkt tot 01.00; wie eerder belt, hoort ‘They go in at one. Not before.’)
- „Fenster“ (de schrijver) stopt om **00.40**. Zijn verslag gaat niet over de schoten. Dat is in elke save zo.
- **Veld acht** van jouw rapport vraagt de naam van de dode. Je laat het open. Niemand stuurt het ooit terug. **Veld negen** vraagt wanneer hij stierf; de dokter schreef ‘at once’, jij hoorde vier minuten.

## 3. De dode heeft een gezicht (zaaien in Akte I, in élke save alle vier)
Wie sterft, hangt af van de save (`S.tunnel.dead`). Alle vier zie je levend, in Akte I, in een gewoon moment. Later zegt een regel met `if: S => S.tunnel?.dead === "…"` wat jij je van hem of haar herinnert.
| Dode | Waar gezaaid | Het detail dat terugkomt |
|---|---|---|
| **Achim Lenz**, agent, later Unteroffizier aan de grens | `line61`: de agent bij de deur, negentien, heeft drie lucifers nodig. Hij noemt zijn naam: Lenz | drie lucifers |
| **Horst Wendt**, Kampfgruppe, vader van Monika | `moving61`: een man van de fabrieksmilitie draagt meubels, geeft de kanarie water uit de dop van zijn veldfles, heeft een foto van zijn dochtertjes bij zich. Naam: Wendt | de kanarie |
| **Ilse Brenner**, conductrice van tram 46 | `lunch61` (Pohls brief) en `pool61`: ze hield de tram voor je vast; daarom was hij te laat. Ze lachte erom | ze wachtte op je |
| **Bernd Kalinke**, student uit Wedding | `times62`, uit Thomas' mond: komt donderdags van de andere kant, houdt de lamp vast en fluit, zodat ze horen dat hij er nog is | het fluiten |

## 4. De mensen
- **Kessler** noemt bezit bescherming. Opdracht eerst, de reden nooit. Boos = beleefder. Liefde = hij stuurt je naar huis, of vraagt: ‘Have you eaten?’ (lunch61 → report62, waar hij zélf niet eet → tears88 → nov. 1989: een boterham op zijn lege bureau, ‘Eat something. K.’). Waarom die 00.40 (kessler92): ‘With that time in it, the report had both of us in it. I knew you would never dare to open it.’ „For you, not on you“ mag alleen in `box77` en `kessler92`.
- **Thomas** is niet zuiver. Hij groef een tunnel naar het Westen en woont in 1976 nog in de Lychener Straße. Hij hoorde de dode ook: ‘I heard him that night, and I stayed where I was. I've counted it since. Four minutes.’ (`exit84` op het station als hij vertrekt; anders `thomas92`). In `tenth76` wordt hij één keer echt kwaad, zonder grap. Bij de dood of de Ilse-save: pas him/her aan met `if`.
- **Katrin** wil niet weten, en houdt precies bij wat ze niet wil weten. Boos = praktisch. Liefde = ze doet iets en meldt het niet. `iron76`: ‘I climbed three flights with that flask to see if it was a woman. I'd have preferred a woman.’ `katrin92`: ‘In two hundred and eleven pages they call me ‘the wife’. I looked for my name, and it isn't there.’
- **Pohl** wil gezien worden; zijn precisie kostte ooit iemand. `row89`: ‘In 1937 they asked me where a colleague had been on a Tuesday. I knew exactly. I was very proud of that.’ In Akte I blijft Moskou een halve zin.
- **Gerd** praat over handen en dingen. Zijn leugen: „I never ask them what it's for.“ `stairs62`: hij is net iemand kwijt; eerst vraagt hij wie het is, dan pas de vijf mark. `fuse88`: ‘Eleven seconds meant that the street was clear. I gave the signal, and it wasn't clear.’
- **Fuchs** zoekt een leermeester, geen macht. Verzorgde zinnen, dank vooraf. Boos = het compliment valt weg. Hij is de enige die alles las: `shred89`: ‘I'm the only one who read all fifty-three pages. I know his blood group. You left out his name.’ Zijn „so restful / so lovely“ hoogstens twee keer in het hele spel.
- **Het kind** zegt één bladzijde te willen en wil weten of iemand het de moeite vond om de trap af te gaan. Rechte vragen, nooit wijs. `kid92`: ‘I know who was at the window. What I don't know is whether anybody went down to him.’
- **Jens** heeft jouw ogen en is daar bang voor. 1983 trots op de verrekijker, 1989 beschaamd (‘Ronny was standing next to me. You only showed the card for two.’), 1992 vraagt hij niet of het waar is maar of hij nog van je mag houden, en dat zegt hij niet.
- **Herta Schulz**: huis, sleutel, plicht. Niet geestig.
- **Verteller**: ziet en hoort. Trekt geen conclusies, wint geen grappen, blijft bij een voorwerp of een hand.

## 5. Dragende draden (niets uitleggen, alleen laten terugkomen)
| Draad | Gezaaid | Gedraaid | Geoogst |
|---|---|---|---|
| Veld acht, de open naam | `report62` | `counter76`, `drawer76`, `shred89` | `kid92`, `writer92` |
| Na 00.40 niets | `night62x`, `report62` | `liebig88`: ‘The last line is 00.40. The shots came after that, and there isn't a word about them.’ | `own92`: ‘Report ends at 00.40. No further report was requested.’ → `writer92`: waarom de schrijver stopte |
| Elf tellen, vijf mark | `wedding62`, `bell62`, `stairs62` | `tenth76`, `wiring76`, `fuse88` | `door89`/`writer92` (Gerd) |
| De thermosfles | `night62k` | `iron76`, `bench77` | `katrin92`: hij staat er nog |
| Tram 46 | `lunch61` | `book76`, `pohl77` | `row89`: ‘The 46 was exactly on time this morning. There was hardly anybody left to get on it.’ |
| Het gordijn | `night62k` (jij trekt het dicht) | `report62`, Brauer: ‘Berlin already has a paper about Friday night. It says that you drew your curtain at twenty past eleven. Who could have seen that?’ | `liebig88`, `own92` |

**Waarom de schrijver stopte** (nieuw in `writer92`, niet in `door89` verklappen): Katrin ging naar huis en keek niet om. Pohl wist sinds Moskou wanneer je naar binnen gaat. Gerd vertelde het niet, en niemand vroeg ernaar. Kessler had het kunnen tegenhouden.

## 6. Eerlijk mysterie
- 1961: de „e“ is in elke save **niet te beoordelen**. Olympia: ‘The ribbon is so worn that you can hardly read the small letters.’ Optima: ‘The ribbon is so new that the ink has filled in every small letter.’ Zelfde `note.k` (n61olympia, n61optima), voor elke save gelijk. De echte proeven komen in 1983–88.
- Een regel die alleen bij de echte schrijver verschijnt, krijgt bij de anderen een even zware tegenhanger.
- Per Akte schuift de verdenking één keer, gelijk in elke save: **I** Brauer en het gordijn · **II** `drawer76`: ‘The postmark is from the post office at the end of your own street.’ · **III** `liebig88`: ‘Four visitors, and you know all four.’ · **1992** `own92`: ‘Four people were asked about you that week. Only one of them went on writing.’
- De foto's kwamen met de gewone post, zonder afzender (niet „registered“). Katrin (als schrijver) zegt in 1992: ‘I posted them myself.’
- `door89` geeft de naam van de schrijver en één onaangename reden. `writer92` herhaalt dat niet, maar geeft de reden van het zwijgen en gaat dan naar Jens.

## 7. Keuzes
- Elk verraad heeft een reden die je begrijpt. Elke goede daad heeft een prijs, liefst voor een ander. De speler moet even twijfelen.
- Voorbeelden: `line61` verraad redt de vrouw (‘I'll give you his name. But call your two men back from that door first.’) · `padlock62` niet werven = haar brieven gaan naar de ABV · `times62` valse tijden: ‘With wrong ones he'll be caught in the cellar, alive.’ · `spandau76` iemand kijkt mee; niet melden kan jou opbreken · `bench77` de waarheid noemt ook Thomas en Gerd · `alex77` hij eruit, dan een ander erin · `exit84` ‘If it goes any higher, they won't refuse you. They'll arrest you.’ · `sister88` ‘If you sign that, I'll close your file. Your son is in it now, and he's twelve.’ · `tally89` ‘If you write ninety-seven, Berlin will want ninety-seven names. Herr Pohl saw who used the booth.’
- Zwaarste oogst die nu ontbreekt: `timesFalse` in `exit84` én `thomas92`: ‘You gave me twenty-five minutes in 1962. The patrol came back after twenty-two. I've thought about those three minutes ever since.’
- Vergeving kost iets. Bij „forgave“ krijg je geen absolutie maar iemand die blijft zitten.

## 8. Het einde (`writer92`, knoop `all`)
Jens: ‘You've told me about the window, the box and the carbon. What was his name?’ (of *her*) — ‘In 1962 you left field eight open. Now you say it: {D}. Jens picks up his pen and writes it down.’ Bij de andere eindes stelt Jens dezelfde vraag, en zeg jij dat het in het rapport staat. De speler weet dat dat niet zo is.

## 9. Regels voor wie schrijft
1. Vóór elke scène: wie wil wat, wie heeft de macht, op welke regel kantelt die. Er moet iets veranderd zijn als de scène uit is.
2. Hoogstens één geestige regel per gesprek, en nooit als slotregel. Humor uit een mens die iets anders bedoelt, of uit het formulier. Nooit van een slachtoffer, een kind of de verteller.
3. Verboden: ‘I'm not asking X. I'm only telling you Y’, ‘You're not saying anything’ en elk commentaar op zwijgen (iemand dóet dan iets), spreuken, uitleg van een symbool, drie dingen op een rij voor het ritme, „not X but Y“, een slotzin die de les geeft.
4. Tellen heeft eigenaars: Pohl minuten, Thomas gewichten, Gerd seconden, Fuchs bladzijden. Verder telt niemand hardop.
5. Hoogstens twee oude keuzes per gesprek vóór de eerste optie; de zwaarste wint. Geen jaartal uit de mond van een personage als een voorwerp of gebaar kan. Bestaande `if`-regels mogen weg of samen, maar de zwaarste gevolgen moeten merkbaar blijven.
6. Grote momenten spelen in regels, niet in `r`. `r` toont één gevolg, hoogstens twee zinnen, ±170 tekens.
7. Hele, gewone zinnen, meestal 7–18 woorden, hoogstens 170 tekens. Bij binnenkomst: waar ben je, wie is dit. Opties hoogstens 5 woorden, werkwoord voorop.
8. Niet alles hoeft weg. Wat al werkt, blijft staan: scherper maken is beter dan anders maken.
9. Lees hardop met de namen afgedekt. Weet je nog wie het is?

## 10. Techniek (hard)
- Behoud: gespreksnamen, `start`, alle bestaande `ends`-sleutels, `flag`, `note.k`, `nr9.p/k`, `wit`, `ask`, `fx`, `bond`-sleutels, `cast`-sleutels, en de aanroepen `found()`, `heard()`, `filled()`, `botched()`, `done4()` minstens één keer per gesprek waar ze nu staan. Knopen mogen hernoemd of toegevoegd worden, als elke `go` en `silent` bestaat en elk pad op een `end` uitkomt.
- Elke `end` blijft bereikbaar. Een gesprek heeft hoogstens ±45 regels in alle knopen samen, tenzij het er nu al meer heeft.
- Nieuwe vlaggen (vrij te gebruiken): `diedOnce62`, `diedMin62`, `diedOpen62` (veld negen), `nameSaid92`.
- {N} het kind, {D} de dode, {R} jouw rang. Geslacht van de dode: alleen Ilse Brenner is een vrouw.
- Regievelden (`cam`, `ev`, `tone`, `look`, `on`, `enter`, `exit`, `focus`) blijven bij de regel die ze dragen, of verhuizen mee.
