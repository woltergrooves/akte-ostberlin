# Q3/Q4 afronden · opzet (13 dec)

Stap 4 van de volgorde (besluit Sam 8 dec). Eerst nagelopen wat B3, B4, X1 en X2 al bouwden.

## Al gedaan (afvinken in ROADMAP)
- Q3 *Aanpassen aan het beurtmodel F3*: gedaan via X1 (kalender) en B3 (veertien momenten op datum).
- Q4 *Epiloog in 3D*: gedaan in B4 (leeszaal, rij voor de Behörde, café, eindscherm per figuur uit `e92`/`told92`).
- Q4 *November 1989, doos aan de hoofdlijn*: `v7`/`shred89` (4-11-89) beslist al over doos 1977/0412 (`folder89`).

## Nog open
Drie stukken, elk met een eigen bouwstap.

### Q3a · De lijst (7 oktober 1989, middag)
Nu: kaart `zeven` (lange lijst / korte lijst / weigeren), één tik. Wordt een **stapel kaartjes onder tijdsdruk**, zoals *Papers, Please*.
- Kessler belt om 16.00: voor vanavond rond de Gethsemanekirche wil de Bezirksverwaltung namen uit jouw wijk voor *Zuführung*. Inleveren om 17.00. Fuchs haalt de lijst op.
- Een stapel karteikaarten (6–9): de mensen uit jouw dossiers met de meeste pagina's (`S.people`, vrij, geen geheime IM), plus wie het verhaal raakt: **de vrijwilligers** (Grabowski en Mundt, als vol6 gespeeld), **een IM uit je eigen netwerk** (X2: zet je je eigen bron op de lijst als dekking?), **Jens' vriend** uit de jeugdgroep (nieuw, klein), en **Jens zelf** komt als laatste kaart, met een notitie van Fuchs in groen: „The son was seen at the church on the 2nd.“
- Per kaart drie stempels: **Zuführen** · **Beobachten** · **Streichen**. Elk kaartje: naam, adres, 2–3 regels uit het dossier (droog, uit de echte paginatelling en `log`).
- **Klok**: echte tijd, 75 seconden voor de hele stapel (in de fictie 16.00–17.00). Wat niet gestempeld is als de klok afloopt, vult Fuchs in: *Zuführen*. *Simple missions* (bestaande knop) = geen klok.
- Weigeren blijft: een knop *Leave the list blank* (zoals oude `refuse`), met dezelfde gevolgen (`flag refuse`, Gunst −25), maar Fuchs vult hem dan zelf in (alles *Zuführen*) tenzij je ook de kaartjes meeneemt (*Take the cards home*, Dekonspiration +).
- **Gevolgen**: per *Zuführen* `A.log` + pagina's + één regel in het eindscherm; in `candles89` zie je ze aan de kerk (regel met naam, `if` op `S.tunnel.list89`); stond Jens op de lijst, dan begint de avond met Fuchs' notitie; stond je eigen IM erop, dan risico en een regel op de volgende Treff (X2). In 1992 staat de lijst in je eigen dossier (`own92`: „a list in your hand, 7 October“).
- Historisch te checken: Zuführungen 7/8 oktober in Prenzlauer Berg (aantallen, wie voerde uit: VP/MfS), rol van een Kreisdienststelle bij lijsten, tijdstippen.

### Q4a · De shredder (9 november 1989, nacht)
Nu: kaart `muur` → `shredPicker` (vink 4–6 dossiers aan). Wordt een **shredder onder tijdsdruk** die aan de hoofdlijn en het netwerk hangt.
- Stapel mappen op tafel; de shredder heeft een **hittebalk**; elke map kost tijd (dikte = pagina's), foto's laten hem vastlopen (tikken om los te trekken, zoals in `shred89`). Te heet = tien seconden stil. Klok: 90 seconden echte tijd (23.40–00.40). *Simple missions* = oude keuzelijst.
- Mappen: **je eigen personeelsdossier**, **je netwerk** (actieve en oud-IM's uit X2, met de vaste IM van Akte III „Lenz“ voorop), de dikste **doelwitten**, en wat er van de hoofdlijn nog in huis is (de lijst van 7 oktober, als die bestaat; je rapport van 1962 als `folder89` = `archive`).
- **Gevolgen in 1992** (de echte koppeling): versnipperde IM-dossiers → tab *Informers* toont „file destroyed, 9 November 1989“ en de IM ontloopt ontmaskering; versnipperd eigen dossier → `own92` begint met de paar overgebleven bladen; versnipperde lijst → niemand leest hem ooit; doelwitten zoals nu (`ending.js`). Alles in `S.shredded`.
- *To Bornholmer Straße* blijft (collega's shredden half, nu zichtbaar per map); *Leave the files* blijft.
- Historisch te checken: shredden in een Kreisdienststelle op 9 november (begon het al vóór de Muur? grootschalig vooral nov–dec), hoe snel een kantoorshredder echt is, scheuren met de hand en de zakken (15 januari 1990).

### Q4b · Galerij van eindes en gevonden waarheden
Nu: `ENDINGS` (8 oude eindes, telling op het eindscherm en op het titelscherm). De 1992-eindes en de waarheden van de hoofdlijn tellen niet.
- **Archief** op het titelscherm (knop *The archive*), over alle runs heen (`localStorage`, naast `ENDS`):
  - **Eindes**: de oude acht + 1992 per figuur (Thomas, het kind, Katrin, Kessler: vergaf / niet / nooit), het eind van de schrijver (`writer`), wat je Jens vertelde (`told92`).
  - **Waarheden**: wie de schrijver was (vier mogelijke keepers, elk een eigen kaartje als je hem in een run vond), wie er op nr. 9 stierf, je rapport van 1962 (drie versies), de vier kinderen van 1977, wat er met doos 1977/0412 gebeurde (vijf), de lijst van 7 oktober.
  - Per gevonden waarheid één droge regel; niet-gevonden = „????“ met alleen het jaartal.
- Eindscherm 1992: teller *Endings* en *Truths found* uit het archief in plaats van de oude acht.
- Geen spoilers in de lege vakjes.

## Volgorde
Q3a → Q4a → Q4b. Per stap: tekst → dialoog + redacteur + historicus → bouwen → bot + eigen test → akkoord Sam → `main`.

## Aannames (geen vraag nodig)
- Echte-tijdklok bij beide, met *Simple missions* als uitweg (zelfde knop als bij de 3D-missies).
- Bestaande gevolgen van `zeven`/`muur` (Gunst, Geweten, `refuse`, `shred`, `walk`, `keep`) blijven; einde `nee` blijft bereikbaar.

## Stand Q3a (13 dec, branch `fase-Q34`)
- `js/list89.js`: `deck()` (5 dikste vrije dossiers, eigen IM met hoogste risico op plek 3, vrijwilligers als vol4/5/6 gespeeld, Jens als laatste met alleen Beobachten/Streichen), `listDesk(done)` (modal per kaart, klok 75 s via `setInterval`, geen klok bij *Simple missions* of `navigator.webdriver`; open kaarten → Fuchs: Zuführen, Jens: Beobachten), `apply()` (pagina's, log, `S.fates`, IM-risico −20/+10, `applyE` behalve als Fuchs de lijst deed, Nr. 9-regels), `listByOthers("fuchs"|"home")`.
- `S.tunnel.list89 = { by: you|late|fuchs|none, took, watch, struck, jens, im, e }`.
- Kaart `zeven` (events.js): *Work the cards* (`desk: "list89"`, hook in `showChoice` in `rules.js`) · *Pocket the cards* (vlag `cardsHome89`, geen lijst) · *Refuse* (vlag `refuse`, Fuchs doet de lijst: alles Zuführen). Einde `nee` blijft.
- `candles89`: regel „By the lorries, faces you stamped at four o'clock: {L}.“ (ctx `L` = `listNames` in `rules.js`) en „Fuchs wrote ‘with candle’…“ als Jens op Beobachten bleef.
- Redacteur + historicus verwerkt (Gorbi-roepen = 6 oktober, vrij in de vroege ochtend van 9 oktober, KD-lijst en IM-dekking = plausibele fictie); bronnen in `BRONNEN.md`.
- Test: `node tools/bot/list.mjs desk|home|refuse [take|watch|strike|mix]`, `CLOCK=1` voor de echte klok (Fuchs aan de deur); alles zonder fouten.
- Nog open voor Q4b/epiloog: de lijst in `own92` noemen; regel voor de vrijwilligers in het eindscherm (`S.fates.vols89`).

## Stand Q4a (14 dec, branch `fase-Q4`)
- `js/shredder.js`: `folders()` (Kessler's map over jou · max. 4 IM's, „Lenz“ voorop · de lijst van 7 oktober als die bestaat · doos 1977/0412 als `folder89 = archive` · 5 dikste doelwitten; tijd per map = 2 + pagina's/8 s, ×0,7 met `sorted`), `shredDesk(mode, done)`: werktafel met klok 90 s (23.40–00.40), hittebalk (+11/s bij voeren, −6/s stil; 100 = 10 s stil), foto's (doos, doelwitten ≥ 25 pp.) lopen vast op de helft (3× *Pull it free*), tijdens stilstand *Tear by hand* (+6% per tik, telt als gescheurd). Zonder klok (*Simple missions*/bot): keuzelijst (4 zakken, +2 met `sorted`). `walk` = collega's doen de helft (niet jouw map, niet de doos), zichtbaar per map.
- Uitkomst: `S.shredded` (ids, `own`, `list89`, `box`), `S.torn`, `p.shred89` (`you`/`colleagues`) bij IM's, `S.tunnel.shred89`, `folder89 = shred` (doos), `list89.shred` (fates van de opgepakten: nooit geweten wiens lijst). Hook: `shredPicker` in `rules.js` → `shredDesk`.
- 1992: `netcast.shredLines` (tab *Informers*: „file destroyed, 9 November 1989“; berichten staan nog in het dossier van het doelwit, tenzij dat ook door de machine ging → nooit ontmaskerd), eindscherm (versnipperd = nooit meer leesbaar, gescheurd = wacht in ±16.000 zakken; de lijst), `own92` (regel als Kessler's map weg is).
- Historicus verwerkt: shredders liepen al sinds begin november (BArch „November 1989“), Kaderakte ligt bij de Kaderabteilung van de BV (dus: Kessler's map over jou), alleen gescheurd papier is reconstrueerbaar (BArch Rekonstruktion, ±16.000 zakken), geen merk of seconden als feit; bronnen in `BRONNEN.md`.
- Test: `node tools/bot/shred.mjs shred|walk`, `CLOCK=1` = werktafel versneld ×6 (vastlopen + stilstand + scheuren); geen fouten.

## Stand Q4b (14 dec, branch `fase-Q4`)
- `js/archive.js`: `END92` (Thomas, het kind, Katrin, Kessler, „Fenster“ in persoon, Jens: 19) en `TRUTHS` (wie stierf op nr. 9, je rapport, het kind van 1977, wie je dossier bijhield, doos 1977/0412, de lijst, 9 november: 27); `record(S)` in `finish()`, `localStorage` `akte-truths-v1`; niet gevonden = „???? · jaartal“.
- Archief op het titelscherm toont beide groepen; titelregel en eindscherm 1992 tellen *Endings* (oude 8 + 1992) en *Truths found*.
- Test: `PORT=… node tools/bot/arc.mjs` (geen fouten).
