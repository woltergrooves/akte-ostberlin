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
