# EPILOOG · *The Reading Room* (1992) · writers' room, opzet

Hoofdlijn 2.0 (`HOOFDLIJN-2.md`), uitgewerkt voor de epiloog. Bouwt voort op `AKTE1-WR.md`, `AKTE2-WR.md` en `AKTE3-WR.md`. Scripts in `js/talks92.js` (nog niet geïmporteerd; bouwen pas na X1). Vervangt bij de bouw het grootste deel van de vaste eindtekst in `ending.js` (`fam`, `own`, `akte3Lines`): die regels komen voortaan uit de keuzes hieronder.

## Vraag, doel, climax
- **Vraag van de epiloog:** wat vertel je ze?
- **Boog van de speler:** in Akte I schreef je, in Akte II herschreef je, in Akte III werd over jou geschreven; nu **lees** je het, en lezen de anderen het ook. Jouw naam is het enige dat niet zwart is gemaakt: medewerkers van het MfS worden niet geanonimiseerd, derden wel.
- **Doel van de speler:** het verhaal van nr. 9 ligt niet meer in jouw handen. Je kunt alleen nog kiezen wat je erbij zegt.
- **Nieuw:** de **leeszaal** (3D): lange tafels, bruingele omslagen, kopieën met zwarte balken, een archivaris die de decknamen ontcijfert op een los briefje („request for the real names“). Wie wil, krijgt de naam achter „Fenster“.
- **Midden:** *Thomas reads* (mei 1992): je broer komt naar buiten met kopieën, en op één bladzijde staat jouw naam onbedekt.
- **Climax:** december 1992, de vijfde versie. De schrijver en jij, daarna Jens aan de keukentafel met de vraag van de epiloog.

## Historisch kader (historicus controleert)
- Stasi-Unterlagen-Gesetz in werking 29-12-1991; inzage vanaf 2-1-1992 bij de Bundesbeauftragte („the Gauck authority“). Wachttijden van maanden tot jaren; de eerste maanden vooral wie het eerst aanvroeg.
- Inzage = kopieën; namen van derden zwart; namen van hauptamtliche medewerkers en IM's niet. Decknamen ontcijferen op verzoek.
- Voormalige officieren: als *Betroffener* (OPK „Assel“, 1987–89) recht op inzage in wat over hen verzameld is.
- Leeszaal in Berlijn: plek niet bevestigd; geen straatnaam gebruiken (`ending.js` zegt Normannenstraße, aanpassen).
- Geen „puzzelaars“ in 1992 (handmatige reconstructie pas vanaf 1995): `akte3Lines` bij de bouw aanpassen.

## De acht momenten
Vijf maanden (jan, mei, aug, nov, dec), hoogstens twee momenten per maand (X1).

| # | Maand | Moment | Gesprek (`talks92.js`) | Handeling (3D) | Wat het bepaalt |
|---|---|---|---|---|---|
| 1 | 1992-jan | **The form** · het aanvraagformulier op de keukentafel; Katrin heeft het hare al ingevuld; Jens (16) | `form92` (Katrin, Jens) | het formulier invullen (bestaand `form`-spel) | `own92` = `applied`/`not`/`katrin` (zij vult het in voor jou); `jens89` keert terug |
| 2 | 1992-mei | **Thomas reads** (midden) · de trappen van de leeszaal; de rij met de Volunteers | `thomas92` (Thomas) | wachten in de rij (3D, aankomen) | `e92.thomas`; `cutNames61`, `thomas*84`, `thomasListed`/`thomasCovered`, `volLast` keren terug |
| 3 | 1992-mei | **One page** · het kind leest; de doos | `kid92` (het kind) | de doos halen (alleen bij `folder89 = home`) | `e92.kid`; `rep62t`/`rep62f`, `childTruth`/`Blame`/`Silent`, `kid3`, `folder89` |
| 4 | 1992-aug | **The kitchen** · Katrin heeft haar dossier gelezen: tweehonderd pagina's keuken | `katrin92` (Katrin) | — | `e92.katrin`; `essay*`, `saidTheirs88`/`saidRoutine88`, `socket88` (`v4`), bij keeper Katrin: ze heeft het niet aangevraagd |
| 5 | 1992-aug | **Risk assessment** · Fuchs, beveiligingsadviseur bij een verzekeraar, wil een verklaring | `fuchs92` (Fuchs) | — | `fuchs92` = `signed`/`refused`/`told`; `folder89 = fuchs` (hij heeft de doos), `v2`, `fuchsDirt`, `stood89` |
| 6 | 1992-nov | **Your file** · de leeszaal, je eigen omslag, het briefje met de echte naam | `own92` (archivaris) | bladeren (bestaand `tapes`/`search` in 1e persoon) | de vijfde versie zonder wat je verbrandde; Hoa, het Gouden Huisnummer, `reveal89`, `S.own.guess` |
| 7 | 1992-nov | **Spandau** · Kessler bij of zonder zijn zus | `kessler92` (Kessler, evt. Gisela) | — | `e92.kessler`; `kesslerBetrayed88`/`Shielded88`/`Warned88`, `debt*87`, `kesslerParcel` |
| 8 | 1992-dec | **The fifth version** (climax) · de schrijver; daarna Jens aan tafel: „What did you actually do?“ | `writer92` (vier varianten, Jens) | — | `told92` = `all`/`yours`/`read`/`later`; einde |

## Wat er per figuur kan gebeuren (de eindes)
Eindes volgen uit de vier versies samen. Elk van vier figuren eindigt in één van drie toestanden, opgeslagen in `S.tunnel.e92`:

| Figuur | `forgave` | `not` | `never` (weet het nooit) |
|---|---|---|---|
| Thomas (2) | je vertelt het zelf vóór hij verder leest | hij leest het, jij ontkent of zwijgt | alleen mogelijk bij `cutNames61` en zonder `thomasListed`: er staat niets van jou in zijn dossier, en je zegt niets |
| Het kind (3) | je geeft het je rapport (of de doos) en zegt erbij wat ontbreekt | je geeft alleen het rapport, en het rapport was `rep62f` | je komt niet; het kind leest alleen wat er is |
| Katrin (4) | je zegt wat je wist van de capsule (of, bij keeper Katrin: je zegt dat je het weet) | je zegt „I didn't know“ terwijl je het wist | jij en zij praten niet over de tweehonderd pagina's |
| Kessler (7) | je bedankt hem / zegt niets over 1988 | je vraagt waarom; hij zegt „for you, not on you“ en sluit de deur | je gaat niet naar Spandau (moment overslaan = `never`) |

Het eindscherm toont per figuur één regel, plus één regel over de schrijver (uit `reveal89` en moment 8) en één over Jens (uit `told92`). Geen gratis goede uitkomst: vergeving kost altijd iets (Gewissen, de laatste illusie, een band met iemand anders).

## Terugkeer van oude keuzes (elk één keer, nooit uitgelegd)
- `cutNames61`: in Thomas' dossier staat het stemmingsrapport van augustus 1961 zonder namen. De archivaris hoefde niets zwart te maken. „She thanked you, in a way.“
- `thomasListed`/`thomasCovered` (1976), `thomasGone84`/`Kept84`/`Wait84`: welke bladzijde Thomas vond, en of hij uit het Westen komt.
- `volLast` + de Volunteers: Frau Grabowski en Herr Mundt staan met een thermosfles in de rij. Er is geen dossier over hen. Ze dienen een klacht in. Bij `volLast = kept` heb je hun laatste rapport in je portefeuille; de archivaris vraagt of ze het mag kopiëren.
- `rep62t`/`rep62f`, `report62Kept`, `photoKept`: wat het kind leest, en wat jij erbij kunt geven.
- `folder89`: `shred` = de doos is weg, de derde doorslag niet; `home` = je draagt hem zelf naar de leeszaal; `kid` = het kind las hem al in 1989 en brengt hem mee; `archive` = hij ligt in het dossier van het kind; `fuchs` = Fuchs heeft hem, in de kluis van de verzekeraar.
- Overal: „Photographs: to follow.“ (doorslag 16-9-62). Bij `shred` volgen ze nooit.
- `jens89`: Jens over 7 oktober (de pas, de kaars, het telefoontje).
- `essay*` (1983), `socket88`/`v4`, `saidTheirs88`/`saidRoutine88`: wat Katrin in haar dossier las over haar eigen keuken.
- `hoa`/`hoa2`: Fuchs' OPK noemt jouw keuze voor Hoa als belastend: „no findings“, de broek, of „exemplary“. Humor uit het systeem: je vriendelijkheid is bewijs.
- `house` (Gouden Huisnummer, 1986): „exemplary vigilance“ staat in je dossier; bij keeper Pohl in zijn handschrift.
- `kesslerBetrayed88`/`Shielded88`, `debtPaid87`/`Copy87`/`Refused87`: Kessler in Spandau.
- `v2` (scriptie), `fuchsDirt`, `stood89`: Fuchs in 1992.
- `reveal89` + `S.own.guess`/`namedWriter89`/`wrongWriter89`: hoe moment 8 begint. Bij `wrongWriter89` heeft de beschuldigde intussen zijn eigen dossier gelezen en weet dat jij het fout had.

## De vijfde versie (moment 6 en 8)
- In je eigen dossier (als je het aanvroeg) of via de kopieën van een ander (als je het niet aanvroeg: de derde doorslag belandt bij Thomas of het kind).
- Ontcijferd: **IM „Fenster“**. Per keeper: Katrin (geworven oktober 1961, typekamer), Pohl (Reichsbahn-beveiliging, 1960), Gerd (na Keibelstraße 1961; ‘Source reported orally’), Kessler (**geen persoon**: registratienummer van 1962, geen persoonsdossier, handler Kessler; een bron die hij uitvond om zijn eigen blik in het archief te kunnen zetten).
- Bij consistentie: `ending.js` noemt nu „Heide“, „Lerche“, „Sicherung“. Canon voortaan: **„Fenster“** in elke save (de latere decknamen mogen blijven als heregistratie, maar het briefje van de archivaris noemt „Fenster“).

## Nr. 9 in de epiloog
Elke pagina krijgt één slotregel uit 1992:
- **You**: wat je las (6) en wat je Jens vertelde (8).
- **Thomas**: de bladzijde met jouw naam (2).
- **The child**: de ene pagina (3).
- **Kessler**: Spandau (7).
- **Fuchs**: de verklaring (5).
- **— (de vijfde)**: het briefje met de echte naam (6) en wat de schrijver in december zegt (8).

## Taal en tijd (1992)
- D-Mark sinds 1-7-1990; BVG weer voor heel Berlijn; telefoon nog vaak geen eigen lijn in Prenzlauer Berg; Trabant naast Golf; westerse supermarkten; „Wessi“/„Ossi“. Geen mobiele telefoons in het spel.
- Speler: ontslagen sinds 1990, ‘ehemaliger Hauptmann’. Kessler: ±70, Spandau. Fuchs: ±33, pak, visitekaartje. Thomas: 55. Katrin: 51. Jens: 16, in december 17 (geb. nov. 1975). Pohl: 76. Gerd: 54. Het kind: Monika 38, Peter 31, Sabine 29.
- Echte personen alleen als achtergrond (de wet, de Bundesbeauftragte als instelling), zonder grap en zonder uitspraken.

## Status (9 dec)
- Opzet: klaar.
- Scripts (momenten 1–8) in `js/talks92.js`: `form92`, `thomas92`, `kid92`, `katrin92`, `fuchs92`, `own92`, `kessler92`, `writer92`. Ronde 1 (5 agents), redacteur en historicus verwerkt; bronnen in `BRONNEN.md`. **Epiloog compleet; writers' room compleet.**
  - Formaat: `fx` alleen op `ends`; keuzes onderweg als `flag` op de optie (vastgelegd in `WRITERS-ROOM.md`). Keuze bij de schrijver via `writerKind92`/`writerAsk92` (anders quiet), `e92.writer` gezet in de ends van `writer92`.
  - Vergeving kost iets: Gerds naam aan Thomas (`gerdGI`, band Gerd −1), Jens vraagt het ook aan Katrin (keeper Katrin, band −1), het kind wil „agents of the West“ ook horen (`rep62f`). `thomas92` heeft nu `orders` (eigen einde, `orders92`) en in `read` nog een laatste kans (*Stop him. Tell it.*). Fuchs' doos kost een handtekening.
  - Terugkeer: `liedJens92` en de schrijverskeuze bij Jens; `promisedKatrin92` in `own92`; setup Pohl (radio door de muur) en Gerd (busje ‘Mahlow, Elektro’); derde doorslag gaat naar Jens (`writer92.all`).
  - Historicus: geen Normannenstraße (leeszaal-plek onbevestigd); wachttijden met voorrang („Persecuted“, vijf maanden; Katrin acht, jij elf); Pohl krijgt zijn eigen IM-dossier (§16): ‘Eight hundred pages by me. Nine about me.’; pensioen begrensd (70 %); kind betaalt en geeft een reden (§15); echte namen één per keer.
  - Open voor de bouw: `e92`/`told92` op het eindscherm (vervangt `fam`/`own` in `ending.js`); `ending.js` byK-decknamen → „Fenster“; `akte3Lines` zonder „puzzlers“ (pas 1995); formulier `FORMS.antrag92`; Jens' figuur.

## Stand B4 (10 dec, gebouwd, branch `fase-B4`)
- **Hoofdstuk 4** in `data.js`: `CHAPTERS[3]` (`label: "Epilogue"`, `civ: true`), vijf beurten `1992-jan/mei/aug/nov/dec` (laatste `end`), nieuws per maand (bron `TV` = ARD). `1989-nov` heeft nu `end: true`: na 9 november eerst de rest van de maand, dan het tussenstuk (`fallLines` in `ending.js`: jij in 1990, Mielke 13-11-89, de dossiers 15-1-90, Kessler naar Spandau, de wet 29-12-91) en dan 1992. De Muur-kaart roept `endTurn()` aan in plaats van `finish()`; alleen „fled“ eindigt meteen.
- **Civ-modus** (`S.civ`): geen Plan/MP/maandrapport/jaarbeoordeling, geen kantoor (knop weg, start in de wijk), HUD = Conscience + Family, geen operatieve knoppen op personen/gebouwen, eigen briefing (`civBriefing` in `turn.js`), dagplan-ochtend = *A morning at home*, *End the day* = thuis of *A beer at the corner*, geen dienst op vrije dagen, feestdagen van de Bondsrepubliek vanaf 1990 (`clock.js`), affiche „KEINE GEWALT“ (`interior.js`), `checkOver` doet niets.
- **Vorgänge `ep1`–`ep8`** (`quest.js`, lijn *The Reading Room*): 2-1 ochtend thuis (`form92` → formulier `FORMS.antrag92` alleen bij `own92 = applied`), 12-5 de rij voor de Behörde (`thomas92`, buitenplek `authority`), 23-5 Kollwitzplatz (`kid92`; eerst zoeken `box92` thuis bij `folder89 = home`), 11-8 avond thuis (`katrin92`), 20-8 café Schöneberg (`fuchs92`, kamer `cafe`), 11-11 de leeszaal (zoeken `reading` in kamer `reading`, dan `own92`; bij `own92 = not` thuis), 22-11 Spandau (`kessler92`, Gisela erbij tenzij `kesslerBetrayed88`), 16-12 avond (`writer92`, plek per keeper).
- Stapveld **`if`** (`qStepOf` slaat een stap stil over als het niet klopt); kaartveld **`scene`** mag een functie van S zijn; formulier met `civ: true` geeft geen Gunst.
- **Jens**: cast-veld `teen: true` (1,64 m, hoofd ×1,08, eigen portret).
- **Eindscherm** (`ending.js`, `S.ch === 4`): `epiLines` (Thomas, het kind, Katrin, Kessler, IM „Fenster“ met de keeper en `e92.writer`, Jens uit `told92`), eigen dossier uit `own92r`; `fam`/`files`/`real` niet meer (staan in het tussenstuk). Decknamen overal „Fenster“; `akte3Lines` zonder „puzzlers“, doos volgt `box92`.
