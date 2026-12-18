# W2 + X3 · je eigen leven en vakmanschap (opzet, 18 dec)

Doel: het leven naast het werk, en het werk zelf als iets wat je met je handen doet. Projectkopie `claude/akte-w2-x3-opzet.md`.

## Besluiten Sam (18 dec)
- **Thuis eerst** (W2a), daarna tekorten (W2b), Kneipe/datsja (W2c), botsen (W2d).
- **Een vakmanschap-klus kost een half dagdeel** (twee klussen per dagdeel). Nieuw in de klok: `S.day.half`.
- Deze chat: opzet + **W2a** + **X3a**.

## Volgorde
| Fase | Wat | Status |
|---|---|---|
| W2a | Thuis als 3D-scène per Akte, avondeten als kort gesprek, de tafel zegt iets over de maand | deze chat |
| X3a | Post openstomen (Stelle 12) | deze chat |
| W2b | Tekorten als spel: rij, Bückware, ruilen, Trabant-wachtlijst, telefoonaanvraag (lopen over de Aktes) | gebouwd (18 dec) |
| X3b | Banden uitwerken: luisteren, typen, wat je weglaat | gebouwd (18 dec) |
| X3c | Fotolab en vermomming | volgende |
| W2c | Kneipe, datsja, volkstuin; Skat met vaste spelers | volgende |
| W2d | Werk en thuis botsen: Gezin en Geweten krijgen gevolgen | |

## W2a · thuis (`js/home.js`)
- **Wie aan tafel**: 1961 tot de bruiloft je moeder · daarna Katrin · Akte II Katrin en Jens als baby (geb. nov. 1975) in de wieg · Akte III Katrin en Jens (kind) · 1992 Katrin en Jens (16). `famL()` blijft de bron voor de naam.
- **De flat per tijdvak**: alleen bij de eigen flat (`data.home`), niet bij flat 3. 1961–62 zonder telefoon en tv, kanten kleedje, foto van je vader; Akte II wieg bij het raam, telefoon; Akte III tv, de deur van Jens' kamer, foto Ahlbeck 1974; 1992 dezelfde kamer met een westerse tv-gids.
- **De tafel**: `tableFor()` per maand en tijdvak (feestdagen, Kaffee-Mix vanaf aug. 1977, bananen met Kerstmis, Westpaket). Zichtbaar als borden/schaal/fles in 3D en als eerste regel van het gesprek. Gezin laag = koud eten, één bord.
- **Avondeten**: *An evening at home* (End the day, dagplan `eve`) gaat nu naar de flat en opent een kort gesprek (`supper()`): één onderwerp per avond uit een pool per tijdvak, 2–3 keuzes, gevolgen klein (Gezin, Geweten, soms Verdenking). Basis Gezin +2 blijft. Onderwerpen worden niet herhaald (`S.home.used`). Tikken op de tafel thuis 's avonds = ook avondeten.
- Geen saveversie nodig (`S.home` lui).

## X3a · post openstomen (`js/opspost.js`)
- **Historisch kader** (bronnen in `BRONNEN.md` → X3a): Abteilung M had eigen kamers („Stelle 12“) in de Briefverteilämter; daar werd gesorteerd op Fahndungslisten; een koerier bracht de selectie naar MfS-gebouwen, waar brieven met hete stoom werden geopend (koude stoom voor inlagen). Westgeld werd eruit gehaald. De auftraggebende Diensteinheit kreeg sendungen of kopieën. **Spelvrijheid**: jij gaat zelf naar Stelle 12 om de brieven op jouw Fahndungsauftrag te bekijken, en de Abt. M-man laat je ze zelf openen. Dat openen in Stelle 12 gebeurde, en door een KD-officier, is niet bevestigd; zo staat het ook in `BRONNEN.md`.
- **Wanneer**: één keer per maand, vanaf de tweede dag, als bureau-item in de ochtend (*Stelle 12*), zolang er iemand in je kartotheek staat met iets wat per post gaat. Kost een half dagdeel.
- **Spel** (60 s echte klok, „the post leaves at noon“), drie brieven: (1) **stomen**: knop vasthouden, de klep komt los, het papier wordt nat; te vroeg trekken = scheur, te lang = de inkt loopt; (2) **lezen**: tik hoogstens twee regels voor de Abschrift; een regel met een eigenschap onthult die (zoals een band); (3) **dichtplakken**. Schade = de ontvanger merkt het (Gunst −1, de persoon wordt voorzichtig). Akte III: Westgeld in de brief → *For Abteilung M* of *Leave it in*.
- Zonder klok (*Simple missions*, bot): keuzelijst per brief.

## W2b · tekorten (`js/short.js`)
- Staat `S.short = { car, tel, wish, vk, flash }` (lui, geen saveversie); blijft over de Aktes heen (niet leeg in `enterChapter`), behalve `wish` (per Akte).
- **De rij** (`queueGame`): bij de levering op straat (W1b, keuze *Join the queue*) en bij de rij in de Kaufhalle als er Bückware is. Je staat op plek 12, vijf momenten met een keuze (iemand dringt voor, een plek vasthouden, „twee per persoon“, wat is dit voor rij, het raakt op). Altijd mogelijk: *Show your card* (naar voren, Geweten −3, Buurt −2). Op = op. Kost een dagdeel.
- **Bückware** (`S.short.vk`, 0–3): wie eerlijk in de rij staat, wordt Stammkunde; vanaf 2 heeft de verkoopster elke maand iets onder de toonbank voor jou, ook als er geen levering is.
- **Ruilen** (`WISH[ch]`): per Akte één wens voor thuis (I behang voor de slaapkamer, II tegels voor de badkamer, III een fiets voor Jens). Een keten van drie buren (X heeft het, wil Y; Y wil Z; Z wil iets uit je kistje). Elk bezoek kost een half dagdeel; als regel in het dagplan op vrije dagen en 's avonds, en in *Your file › Family › Household*. Overal kan *Remind them who you are* (snel klaar, Geweten −3, die buur is bang). Klaar = Gezin +6, Buurt +2, een regel thuis.
- **Trabant-wachtlijst** (elke Akte, één keer): je naam bij de IFA-verkoop; levering na jaren (wachttijd per tijdvak, historicus). Valt die in een sprong: regel in het tussenstuk; valt die in een Akte: briefkaart in de inbox (`S.short.carGot`, voor de latere fase *De eigen Trabant*). 1992: wat er van de aanmelding werd.
- **Telefoon** (alleen Akte I): de gewone weg (wachtlijst; tussenstuk „came in 1969“) of Kessler tekent voor dienstelijk belang (telefoon komt nog in Akte I, zichtbaar in de flat; Kessler belt soms 's avonds: Gezin −1).

## X3b · banden uitwerken (`js/opstape.js`)
- **Wanneer**: één keer per maand, werkdag, bureau-item *The tapes* (na Stelle 12), zolang er een wants (`S.bugs`) of een getapte lijn (`S.taps`) loopt; ook de bandrecorder in KW „Linde“. Kost een half dagdeel. Vervangt het oude woordspel.
- **Spel** (75 s echte klok, „Kessler wants it by one“): zes fragmenten van de band, met ruis (▒▒) over woorden. Per fragment: *Rewind* (ruis weg, kost tijd) · *Type it* · *Leave it out*; bij een dubbelzinnige zin ook *Make it clearer* (aandikken). Soorten: ruis/alledaags, één regel met een eigenschap (getypt zonder ruis = bevestigd; met ruis = vermoed), iets privés (typen = kompromat, Geweten −1; weglaten = Geweten +1), één dubbelzinnige zin, en één regel over jou („the man on the third floor works for the firm“).
- **Gevolg**: aangedikt of jezelf weggelaten → `S.tapePad`; de maand erna kan de Auswertung de band naast je Abschrift leggen (Gunst −3, Verdenking +3). Zonder klok: keuzelijst per fragment.

## Later in W2/X3
- W2b–d en X3b–c: eigen opzet-paragraaf bij de start van die fase.

## Stand X3c + W2c + W2d (18 dec, branch `fase-W2c`)
- **X3c** `js/opsphoto.js`. *The darkroom* (bureau-item na Stelle 12 en de banden, één keer per maand, vanaf dag 3, half dagdeel, `S.lab12`): drie negatieven van mensen in je kartotheek met een zichtbare eigenschap (`SHOT`, met jaargrenzen), 50 s klok: *Rock the tray* (vasthouden, dichtheid) → *Into the fixer* (goed 0,62–0,9 / dun / zwart) → kies het detail onder de vergroter (juist + goed = zeker, dun = vermoeden, zwart = niets; twee zwart = Gunst −1). *A course at Abteilung VIII* (Akte II en III één keer, ochtend, hele dagdeel): drie Legenden × vier keuzes bij de Maskenbildnerin → `S.disg.lvl` 1–3. In `ops.js` schaduwen: stijging ×(1 − 0,12·lvl), *Change hat* langer en sterker (`disgK`).
- **W2c** `js/weekend.js` (let op: `leisure.js` is de oude Kino/Kegel-module). *Skat at the ‘Gut Holz’* ('s avonds, max. 2 per maand, `S.skat`): twee vaste spelers per Akte (komen in de kartotheek), drie Spiele met echte Reizwerte (mit/ohne × kleurwaarde; verliezen = dubbel), een pfennig per punt; tussendoor roddel → vermoeden; na afloop *Write it up* (zeker + inbox, Geweten −1, vertrouwen −1) of *It stays at the table* (Geweten +1, volgende keer meer). Kost de avond, Gezin −1, telt als late avond. *A weekend day* (vrije dag mei–sep, één keer per maand, `S.outW`): volkstuin in Pankow (Akte I/II, 1992; nieuwe buitenplek `garden` in `interiors.js`) of geleende datsja aan het meer (Akte III, `lake`), kort gesprek, Gezin +3, Geweten +1.
- **W2d** `js/clash.js`. 's Avonds hoogstens één keer per maand (vanaf dag 3) wacht er iemand thuis (dagplan-regel vóór de rest): `broken` (belofte van vorige maand + ≥ 2 late avonden: Skat of *Stay late*, `clashLate`), `away` (Gezin < 15: Katrin naar haar zus in Köpenick, die maand eet je alleen, `awayNow`; volgende maand *Home again* Gezin +8), `quarrel` (Gezin < 40; belofte), `ask` (Verdenking ≥ 30 of veel late avonden), `school` (Akte III, Geweten ≥ 55: Jens zei het in de les), `sleep` (Geweten < 30). Speelt in de flat, kost de avond, dan de volgende dag.
- Ook: kantoorcamera houdt genoeg hoogte (iPad: krant en knipsel weer in beeld); pop-up „New Auftrag“ kwam in de eerste maand steeds terug (`S.popQ` met `S.t` = 0), en een pop-up komt na een gesprek alleen terug als je hem nauwelijks zag.
- Test: `CH=1|2|3 [CLOCK=1] node tools/bot/life2.mjs` (schermafdrukken /tmp/w2c, *LIFE2 OK*).
