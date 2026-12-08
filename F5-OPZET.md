# AKTE · F5 opzet: missie-acties in 3D (7 dec 2026)

Doel: de zes stap-spellen die nu modale kaartjes met knoppen zijn, worden echte handelingen in de wijk of in een binnenruimte. Eén herbruikbaar systeem voor alle missies; de quest-motor (`qengine.js`) en de missiedata (`quest.js`) blijven hetzelfde. Een stap roept alleen een andere speler aan.

## Architectuur

- **Nieuwe module `js/ops.js`** (naast `hands.js`, `anim.js`): `createOps(ctx)` → `ops.run(kind, def, done)`.
- **`world.js` krijgt alleen een klein haakje** (geen splitsing): `world.opsCtx()` geeft `{ THREE, D (scene), cam, PL, walkers, person(fig), bGroups, BUILDINGS, CELL, onTick(fn), offTick(fn), hud (DOM-laag) }`. Eén regel in de render-lus roept de tick-lijst aan.
- **Uitkomst blijft gelijk**: elke actie levert precies wat de oude modal leverde (`S.tunnel.shadow[find] = "win"|"seen"|"lost"`, `heard`, `finds`, …). Daardoor werken briefing, maandrapport, Dienstbuch en eindes zonder aanpassing.
- **Terugval**: zonder WebGL, met de test-bot (`navigator.webdriver`) of met de instelling *Simple missions* draait het oude kaartje. De bot blijft dus groen.
- **HUD**: één smalle balk bovenin (meters, ondertitel, *Give up*), groot genoeg voor duimen op 390×844. Geen emoji's, huisstijl DDR × PS2.
- **Team (Abteilung VIII)** blijft: *Send a team* slaat de 3D-actie over, zoals nu.

## De zes acties

### 1. Schaduwen (`shadow`) — eerst bouwen
Gebruikt door: `postman`, `kid`, `fuchs`, `vols` (+ later *Moustache*).
- Het doelwit is een echte figuur die een route loopt langs de `legs` (elke leg = een stuk route tussen twee plekken uit `PLACES`). De legtekst verschijnt als ondertitel wanneer je dat punt bereikt.
- Jij loopt met de bestaande joystick. Twee meters:
  - **Sicht**: loopt leeg als je verder dan ±18 m bent of het doelwit achter een hoek is; leeg = *lost*.
  - **Verdacht**: loopt vol als je binnen ±6 m in zijn blikveld bent; vol = *seen*.
- **Sicherungsverhalten**: op vaste momenten blijft het doelwit staan, kijkt in een etalage of draait zich om. Wie dan stilstaat bij een etalage, kiosk of halte (dekkingszones, gele rand) blijft ongezien.
- **Vermomming**: één keer per missie hoed/jas wisselen (bestaande `wardrobe.js`), dat zakt de Verdacht-meter en maakt je even minder herkenbaar.
- Afloop: bestaande teksten `SHADOW[find].win/seen/lost`.

### 2. Afgeven en ophalen (`drop`, nieuw: `carry`)
Gebruikt door: `spandau`, `vol3b`, `vol4b`; later *Cocci*.
- Voorwerp zichtbaar in je hand (aan het handbot). Bij de plek tik je de bergplaats aan (onder de bank, achter de radiator, de vuilnisbak) in plaats van één knop.
- Bijna niemand mag kijken: voorbijgangers binnen 8 m met blik op jou → wachten.
- **Hond aan de lijn** (Cocci): volgt met vertraging, trekt naar bomen en lantaarnpalen; jij trekt terug. Gedeelde volgcode met schaduwen.

### 3. Afluisteren (`listen`)
Gebruikt door: `hufeisen` (T3), `banana`, `jury`, `count`; later *The pig*.
- In de Kneipe of kantine (binnenruimte `kneipe`) of bij de rij voor de Kaufhalle (wijk). Zinnen uit `LISTEN[find].lines` verschijnen als **tekstballonnen boven de juiste hoofden** en vervagen.
- Je kiest waar je zit of staat: dichterbij = hoorbaar, maar te lang staren maakt de spreker stil.
- Tik een ballon om hem in je notitieboek te zetten (max. 4 regels). Telt als nu: aantal `hit`-regels = `good`.

### 4. Zoeken (`search`)
Gebruikt door: `cellar`, `flat`, `paint`, `store`, `brandt`, `hoa`, `archive`, `folder`, `kdesk`.
- In de bestaande binnenruimtes: elke `spot` uit `SEARCH[find]` krijgt een 3D-plek (lade, kolenhoop, matras, kastje). Tikken = de hand pakt, het voorwerp beweegt.
- **Alles terugleggen**: bij een geheime huiszoeking moest de kamer er daarna precies zo uitzien. Eerst een foto van de kamer (één tik), en wat je verplaatst moet terug; laat je sporen achter, dan merkt de bewoner het later (gevolg in de missie). *Historicus-pass: werkwijze konspirative Wohnungsdurchsuchung controleren.*
- Na 20 s zonder vondst glimt één plek even (hulp, geen kaart).

### 5. Opmeten en fotograferen (nieuw: `measure`, `photo`)
Gebruikt door: *25 metres*, *Cocci*, *The cast*; eerder ook bruikbaar in de tunnel-lijn.
- **Camera**: zoeker over het beeld; het onderwerp moet in het kader en scherp (even stilhouden). De foto komt als *Lichtbild* met onderschrift in de Akte.
- **Meetlint**: tik twee punten op de grond, de afstand verschijnt op de centimeter. Stasi-precisie als grap: het rapport wil 25,00 m, niet „ongeveer 25“.

### 6. Formulier op tijd (nieuw: `form`)
Gebruikt door: *Cocci* (overdracht Bornholmer Straße minuut voor minuut), rapporten.
- DOM-laag (geen 3D): een protocol met velden, de klok loopt (gecomprimeerde minuten). Waarden kies je uit wat je in de missie zag (tijden, kenteken, ras, kleur).
- Fouten geven geen game-over maar een droge terechtwijzing en een slechtere beoordeling in het maandrapport.

### Later in F5
- De tunnelnacht (`night`) vanuit het raam van flat 3 met echte silhouetten.
- Vaste cast zichtbaar in de wijk (The Volunteers op hun bank, de teckel, het gouden huisnummer).
- De zijmissies op echte gevallen (`claude/akte-zijmissies-echt.md`), elk pas na de historicus-pass.

## Bouwvolgorde (één actie per stap, elk getest)
1. Haakje in `world.js` + `ops.js`-skelet + HUD + terugval. **Schaduwen** (`postman` als eerste test).
2. Afgeven/ophalen + hond (hergebruikt de volgcode).
3. Afluisteren.
4. Zoeken (met terugleggen).
5. Opmeten en fotograferen.
6. Formulier op tijd.

Per stap: bot Akte I/II/III zonder fouten (terugval), plus een Playwright-rooktest op 390×844 die de 3D-actie zelf speelt (ops heeft een testhaak `__akg.ops.cheat()`), en een screenshot.

## Besluiten (7 dec)
De twee open vragen kwamen zonder antwoord terug; gebouwd met deze aannames (makkelijk om te draaien):
1. **De eerste poging telt** (geen *Try again*); *Give up* = *lost*.
2. ***Simple missions* blijft** als instelling (hulpscherm, knop *Missions: on the street (3D) / simple cards*, `localStorage akte-simple-missions`).

## Stand F5.1 (schaduwen, `fase-F5`)
- `world.js`: `opsTicks` + één regel in de render-lus; `world.opsCtx()` = `{ THREE, D, cam, PL, player, walkers, person, bGroups, BUILDINGS, CELL, pushOut, onTick, offTick, live(), sight(ax,az,bx,bz) }`.
- `js/ops.js`: `ops3D()` (terugval), `hasOp(kind, find)`, `createOps(ctx)` → `run/active/cheat/state`. Routes in `ROUTES` (nu alleen `postman`); dekkingszones automatisch 8 m vóór elk omkijkpunt. `wardrobe.js` exporteert `wear()`.
- `qengine.js`: `opsFor()` + `opsNow()`; `questShadow` speelt 3D als er een route is, anders het kaartje.
- Test: `tools/bot/ops.mjs` (390×844, sessionStorage `akte-ops-force=1`, `__akg.ops.cheat("auto", 4)`), schermafdrukken `$AKT/ops-*.png`.
- Nog te doen voor schaduwen: routes voor `kid`/`fuchs` (Hochbahn ligt buiten de loopgrens x ±37), `vols` blijft kaartje (Friedrichstraße ligt buiten de wijk).

## Stand F5.2 (afgeven + hond, `fase-F5`)
- `js/ops.js`: `DROPS` (nu `spandau`, `vol3b`), `drop(def, done)`, `lead(def, done)`, `makeDog(THREE, col)`, gedeelde volgcode `stepTo`/`walkPath`. `hasOp("drop", ev)`; `vol4b` (kelder van het kantoor, buiten de wijk) blijft kaartje.
- Afgeven: voorwerp in de rechterhand (`wardrobe.js`: `parcel`, `packet`, `jar`, `HELD`). Labels boven de bergplaatsen (tikken) + duimknop rechtsonder voor de dichtstbijzijnde plek. Verkeerde plek = droge opmerking. Neerleggen kan alleen als niemand kijkt: de **ABV** loopt om het hek en kijkt op de hoeken naar binnen (11 m), voorbijgangers 8 m; meter *Eyes on you*.
- `spandau`: Kesslers zuster zit op de westbank; jij gaat naast haar zitten, daarna het kaartje (keuzes ongewijzigd). `vol3b`: koffie onder de oostbank, dan zitten en *Neues Deutschland* lezen (klok 11.00–11.05); Lotte II steekt de Sredzkistraße over, snuffelt, neemt het pak mee naar de Volunteers. Opstaan = de hond wacht.
- **Hond aan de lijn** (`lead`, voor *Cocci*): volgt 1,3 m achter over jouw spoor, trekt naar bomen en lantaarnpalen (cilinders 1,4–3,8 m uit de scène), lijn max. 2,4 m, knop *Tug*, meter *Lead*. Nog geen missie; eerst *Cocci* schrijven + historicus-pass.
- Wereld: `PL.pose`/`PL.y` (zitten) in `world.js`; `sit`-clip in `anim.js`; Kollwitzplatz kreeg twee poortjes in het hek (zuid x −18,4, noord x −20,0), echte banken langs het hek met rugleuning en prullenbakken (`landmarks.js`). Vroeger was het plein dicht.
- *Give up* bij afgeven = gewoon het kaartje (geen „lost“: afgeven had nooit een faalstand).
- Test: `node tools/bot/ops.mjs spandau|vol3b|lead` (env `SHOTS=n` = elke n s een schermafdruk).

## Stand F5.6 (formulier, branch `fase-F56`, 8 dec)
- `js/opsform.js`: `form(def, done)` als modal; klok (`start`, `mins`, `sec` echte seconden per minuut) plakt bovenaan; velden als chips (`data-f`/`data-v`); bij tijd op = *Late*. `done({ right, n, late, wrong })`.
- `quest.js`: `FORMS` (nu `cocci`); stap `{ k: "form", find, office, hk: "form" }`. `qengine.questForm`: Gunst +3 en XP bij alles goed, +1 bij hoogstens 2 fout, −2 bij meer fout of te laat; `S.tunnel.forms[find]`; regel in het maandrapport via `qNote`.
- *A dog named Cocci* (III · 1985-mrt, `once`): kopie van het PKE-protocol op je bureau → Reinschrift op tijd → Kessler en de foto-opmerking (3 keuzes). **Geen `lead`/`photo`**: de speler was er historisch niet bij en Bornholmer Straße ligt buiten de wijk; `lead` blijft vrij voor een andere hondenmissie (bv. The Volunteers).
- Test: `node tools/bot/form.mjs cocci` met `MODE=right|wrong|late`; `run.mjs` kreeg `TRACK=<id>` (Akte III, 9 beurten: cocci klaar, geen fouten).

## Stand F5.3–F5.5 (`fase-F5`, 7 dec)
- **Wereld**: `world.opsCtx()` kreeg `M`, `room()`, `roomLive()`, `enterRoom(kind, data)` (bewaart de vorige ruimte), `leaveRoom()` (geeft de vorige modus terug), `roomStart(x, z, yaw)`, `roomCols()`, `fp()`, `ground(cx, cy)`. In de binnen-tak van de render-lus draaien nu ook de ops-ticks.
- **`interiors.js`**: `figure` geëxporteerd; nieuw kind `op` = generieke kamer (`OPROOM`: cellar, office, store, flat, archive, dorm, gym) met verplaatsbare voorwerpen (`PROP`: elk `{ g, part, move, top }`). `IN.props` geeft ze aan ops.
- **`js/opsroom.js`**: `ROOMS` (indeling per SEARCH-find, `restore` = geheime huiszoeking), `EARS` (basisruimte + sprekers per LISTEN-find, `t` = hit-regels, `o` = praatjes), `listen()`, `search()`. Uitkomst = die van het kaartje (`S.tunnel.heard/heardQ`, `finds`, `f_<find>`). Nieuw: `S.tunnel.traces[find]`.
- **`js/opsmeasure.js`**: `measure()` en `photo()` (wijk). Nog geen missie; testen met `ops.mjs measure|photo`.
- **`qengine.js`**: `searchSpot()` (gedeeld door kaartje en 3D), `opsRoom()`, `opsBack()`, `qNote()` (logregels voor het maandrapport), `repSum()`.
- Bron werkwijze foto bij huiszoeking: Bundesarchiv MfS-Lexikon *Durchsuchung, konspirative* (Lichtbild van een doorzochte kamer, BV Halle 1978); Stasi-lesmateriaal BV Neubrandenburg Abt. VIII Nr. 108 (1978).
- Test: `node tools/bot/ops.mjs listen:<find>|search:<find>|measure|photo` (env `K` = tempo piloot, `SHOTS`).
