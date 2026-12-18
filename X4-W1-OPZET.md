# W1 + X4 · een levende wijk en meer stad (opzet, 15 dec)

Stap 5 van de volgorde (besluit Sam 8 dec). **Eerst W1, dan X4**: de bewoners, hun routes en het volgen te voet zijn bouwstenen die Mitte straks ook gebruikt.

## Wat er was
- Bewoners hebben al een dagritme (`p.day`, `life.js`), maar op straat liepen ze heen en weer over één stoep. Wat je zag, had niets met hun leven te maken.
- Werkende mensen gingen ook op zondag naar hun werk.
- „Follow“ op straat kostte 1 MP en was hetzelfde als *Observe*.

## W1 · een levende wijk
- **W1a · dagritmes die je kunt zien** (`js/residents.js`): van deur naar deur; zelf opmerken; te voet volgen; vaste cast op de bank en aan het raam.
- **W1b · de straat leeft**: gebeurtenissen per dag (levering en rij voor de Kaufhalle, verhuizing, kapotte auto, Subbotnik als iets waar je aan meedoet, het gouden huisnummer). Plus de loopgrens bij de Schönhauser Allee (x ±37) verruimen, zodat Konnopke en het Colosseum te voet bereikbaar zijn.
- **W1c · zelf ontdekken**: een gewoonte die niet klopt (steeds dezelfde vreemde deur, twee mensen die elkaar nooit groeten) wordt een zijklus zonder opdracht, in *Free time*.

## X4 · meer stad
- **X4a · de U-Bahn rijdt**: treinen op de Hochbahn, station Dimitroffstraße, instappen kost een dagdeel of minder.
- **X4b · Alexanderplatz** als eigen 3D-plek, per Akte anders (1961 kaal en in puin, 1976 nieuw, 1989 vol), met bewoners die er werken.
- **X4c** Friedrichshain, **X4d** Pankow tot Bornholmer Straße, daarna de Trabant.
- Historicus vóór de bouw: lijn en stations per jaar, wat er in 1961 op de Alex stond.

## Stand W1c (15 dec)
- Zeven losse eindjes: twee in Akte I, twee in Akte II, drie in Akte III. Twee keer zien (of volgen), dan zelf besluiten of je gaat kijken. Details in `HANDOFF.md` → *W1c*.

## Regels W1a
- **Vast per persoon**: wie wanneer vertrekt, hoort bij die persoon en dat dagdeel. Dezelfde persoon gaat elke werkdag als eerste. Daardoor is het te leren.
- Werkdag: ochtend → werk · middag = boodschap of pauze en terug · avond → vrije tijd · nacht → thuis of elders.
- Vrije dag: niemand naar het werk; kerk op zondagochtend, plein, ijs, thuis.
- **Opmerken is gratis**: zie je iemand ergens naar binnen gaan (binnen 13 m, vrij zicht), dan staat het in het dossier. Op een tweede dag dezelfde deur = gewoonte (+1 pagina, +1 XP).
- **Te voet volgen kost een dagdeel, geen MP** (X1: eigen tijd tegenover andermans tijd). Het gebruikt het schaduwsysteem van F5.1 met de echte route van die persoon. Ongezien tot de deur = gewoonte zeker, 3 pagina's en soms het geheim dat bij die deur hoort. Gezien = angst en weerstand. Eén keer per persoon per dag.
- De **Volunteers** op de bank geven één keer per dag een waarneming door; **Pohl** hangt uit het raam en weet hoe laat jij thuiskwam.

## Stand W1b (15 dec)
- Gebouwd zoals gepland, plus kolen, Pioniers en vlaggen tellen. Details in `HANDOFF.md` → *W1b*.
- Meedoen = een dagdeel en iets doen in 3D (vegen, sjouwen, duwen). Voorbijlopen is altijd gratis.
- De trap naar station Dimitroffstraße staat er al; X4a laat de trein rijden en je instappen.

## Stand X4a + X4b (16 dec)
- Gebouwd zoals gepland, op `fase-X4`. Een uitstap kost één dagdeel, geen MP; rondkijken op het perron is gratis. Details in `claude/akte-handoff.md` → *X4a + X4b*.
- X4c en X4d kunnen `world.setPlace` en het patroon van `alex.js`/`alexlife.js` hergebruiken.

## Stand X4c + X4d (18 dec)
- `js/kit3d.js`: gedeelde bouwstenen (gevel met lichtkaart, bord, blok, lantaarn, boom, U-ingang, voorbijgangers). `js/fhain.js` (x = 900) en `js/bornholm.js` (x = 1200) bouwen de plekken; `js/triplife.js` heeft `SIGHTS[dest][v]` en dezelfde regel als de Alex: één ding per uitstap.
- `ubahn.js`: station-kaart heeft drie bestemmingen (Alexanderplatz, *Change at Alexanderplatz for Strausberger Platz*, *One stop north, to Schönhauser Allee*). `DEST`, `FAR`, `rideFar`, `arriveFar`, `homeFar`, `AWAY`; afrekenen zoals bij de Alex (één dagdeel). `S.farN` telt per bestemming.
- Karl-Marx-Allee: v1 1961 (Stalinallee, het beeld tot 13/14 nov. 1961; in 1962 vers grind; bouwplaats naar de Alex) · v2 fontein (1967) · v3 tegels pas vanaf 1987 (`o.tiles`), parade-tribune alleen op 7-10-1989 · v5 1992. Geen stationsnamen Weberwiese/Frankfurter Tor en geen café-namen (niet bevestigd).
- Bornholmer Straße: slagboom, barakken, lichtmasten, toren (hout in 1961–62), Hinterlandmauer, spookstation met westelijke treinen die doorrijden; in 1961–62 geen West-Berlijnse auto's (pas vanaf 17-12-1963). 1992: lege strook, station weer open (22-12-1990), over de brug lopen.
- Test: `node tools/bot/trip.mjs 1961-sep 1976-jul 1989-okt 1992-mei` (`ALL=1` = elke keuze): *TRIP OK*.

## Stand X4e (18 dec, spoor C, branch `C-6b`)
- **Tram** (`js/tram.js`): halte met H-bord en bankje naast de Hochbahn (oostkant, noordstoep). Tik → *Wait for the tram to Pankow / Weißensee*; de tram uit `world.js` wordt geroepen (`world.opsCtx().tram`: `stop`, `call`, `hold`, `keep`), stopt bij de halte en wacht zolang je erbij staat; knop *Get on · …*. Wegelopen = je wacht niet meer.
- **S-Bahn**: vijfde knop op de U-Bahn-kaart, *One stop north, then the S-Bahn to Pankow*; de lijnbalk toont Bornholmer Straße doorgestreept tot 1991 (`skip`).
- `ubahn.js`: `FAR.pankow` (x = 1500, `pankow.js`) en `FAR.weissensee` (x = 1800, `weissensee.js`), `VIA` (u/t/s), `farGo(dest, via)`, `rideKey`, `HOME_T`, `AWAY` + minikaart-check in `map.js`. Lijnbalk met 2/3 haltes en tramkleur (`.ubl.n2/.n3/.tram/.x` in `style.css`).
- **Pankow**: Majakowskiring (villa's achter hekken; slagboom + wachthuisje alleen in Akte I), Schloss Schönhausen van buiten (DDR-vlag met wapen, Vopo's aan het hek, zwarte auto's in Akte II/III; 1992 hek open), de Panke. **Weißensee**: Berliner Allee met tram, park, meer (ijs in jan./feb.), Strandbad, kiosk, poort van de joodse begraafplaats. Sights in `triplife.js` (`RING`, `CASTLE`, `PANKE`, `LAKE`, `BATH`, `KIOSK`, `GRAVES`); keuzes mogen nu een functie zijn (`chs`, `lbl` op t/d/e).
- Test: `ALL=1 node tools/bot/tram.mjs 1961-sep 1976-jul 1987-jun 1992-mei` (`RUNS=weissensee:t,pankow:t,pankow:s`): *TRAM OK*. Ook `trip.mjs` en bot Akte I (2 beurten): geen fouten.
