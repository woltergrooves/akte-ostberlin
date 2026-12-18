# AKTE. Ost-Berlin 1961–1992

Een Stasi-simulator in de browser, gemaakt voor iPhone en iPad (Safari). Je bent officier bij de Kreisdienststelle Prenzlauer Berg en houdt één wijk rond de Kollwitzstraße in de gaten, van de bouw van de Muur in 1961 tot de val in 1989. In de epiloog van 1992 lees je je eigen dossier en zie je wat er van iedereen geworden is.

Fictieve personen, echte geschiedenis. Alles wat over de DDR gezegd wordt, is gecontroleerd. De bronnen staan in [BRONNEN.md](BRONNEN.md).

**Spelen:** https://akte-ostberlin.vercel.app (Vercel; elke push naar `main` gaat live). Het spel is in het Engels (Britse spelling), met Duitse termen uit die tijd.

## Het verhaal

Eén nacht, één doos, één vraag. In de nacht van 15 september 1962 gaat er iets mis met een tunnel onder de Bernauer Straße. Je broer Thomas zit erin. Iemand schrijft daarover een rapport, en dat rapport (doos 1977/0412) volgt je dertig jaar lang. Wie keek er naar jou?

- **Akte I** (1961–1962): de Muur, je broer, de tunnel en de nacht.
- **Akte II** (1976–1977): wat heb je gedaan? Het kind, de foto's, de Alexanderplatz op 7 oktober 1977.
- **Akte III** (1983–1989): wie kijkt er naar jou? IM „Fenster“, Gethsemanekirche, de shredder.
- **Epiloog 1992**: de leeszaal van de Gauck-Behörde. Wat vertel je ze?

Elke Akte heeft hoofdmomenten als gesprekken met keuzes die tellen. Daarnaast zijn er zijmissies gebaseerd op echte, vaak absurde DDR-gevallen.

## Hoe het speelt

- **De maand**: briefing → zes tot acht dagen die ertoe doen (ochtend, middag, avond, nacht) → maandrapport. De kalender loopt met echte data, feestdagen en weekenden per tijdvak.
- **Dienstbuch**: opdrachten, zijmissies, dossiers, post, je eigen Akte en het tabblad „Nr. 9“ (de vijf versies van die nacht).
- **Gesprekken**: portretten in PS2-low-poly, bewegende tekst, een klok, en werkwoorden als *Notieren*, *Schweigen* en *Lügen*.
- **3D-acties**: schaduwen, afluisteren, geheim huiszoeken, afgeven, fotograferen, formulieren, de lijst van 7 oktober en de shredder.
- **IM-netwerk**: werven via een Vorlauf, Treffs op de kalender, Treffberichte, risico en ontmaskering. Drie vaste informanten met een eigen boog.
- **Een levende wijk**: bewoners met een dagritme, gebeurtenissen op straat, losse eindjes die niemand je opdraagt, en de Muur die per jaar verandert.
- **De stad in**: met de U-Bahn vanaf station Dimitroffstraße naar de **Alexanderplatz**, naar de **Karl-Marx-Allee** (in 1961 nog Stalinallee) en naar de grensovergang **Bornholmer Straße**. Elke plek ziet er per tijdvak anders uit.
- **Meters**: Gunst, Geweten, Gezin en Verdenking. Veel eindes, per figuur in 1992.

## Lokaal draaien

ES-modules werken niet via `file://`, dus gebruik een webserver:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

three.js r160 komt via een importmap van jsDelivr. Er is geen build-stap.

## Projectstructuur (hoofdlijnen)

```
index.html            laadt js/game.js (three.js via importmap)
css/style.css         huisstijl DDR × PS2
js/state.js           staat, saves en migraties (SAVE_V)
js/turn.js            hoofdstukken, beurten, briefing
js/clock.js           dagen en dagdelen in de maand
js/rules.js           gebeurtenissen, acties, maandeinde
js/qengine.js         quest-motor (Vorgänge, stappen, 3D-acties, maandrapport)
js/talk.js            gespreksmotor; scripts in talks*.js
js/dienstbuch.js      Dienstbuch, dagplan, strook
js/net.js, vorlauf.js, netctl.js, netcast.js   IM-netwerk
js/residents.js, streetlife.js, loose.js       de levende wijk
js/ubahn.js           U-Bahn en uitstapjes
js/alex.js, fhain.js, bornholm.js, kit3d.js    plekken in de stad (3D)
js/alexlife.js, triplife.js                    wat je daar doet
js/world.js           de 3D-wereld (kantoor, wijk, binnenruimtes)
assets/models/        3D-modellen (.glb), zie CREDITS.md
tools/bot/            testbot en losse tests (Playwright)
.claude/agents/       de writers' room (zeven agents)
```

## Documenten

- [PLAN.md](PLAN.md): het volledige plan tot het spel af is.
- [ROADMAP.md](ROADMAP.md): fases en volgorde.
- [HANDOFF.md](HANDOFF.md): stand van zaken en werkwijze voor de volgende sessie.
- [WRITERS-ROOM.md](WRITERS-ROOM.md): canon, cast, stemmen en schrijfregels. Per Akte: `AKTE1-WR.md`, `AKTE2-WR.md`, `AKTE3-WR.md`, `EPILOOG-WR.md`.
- [HOOFDLIJN-2.md](HOOFDLIJN-2.md): de rode draad.
- Opzetten per fase: `F5-OPZET.md`, `25M-OPZET.md`, `X1-OPZET.md`, `X2-OPZET.md`, `Q34-OPZET.md`, `X4-W1-OPZET.md`.
- [BRONNEN.md](BRONNEN.md) en [CREDITS.md](CREDITS.md).

## Testen

```bash
cd tools && npm i
sh bot/sync.sh                                   # testkopie in /tmp/akt/site
python3 -m http.server 8765 --directory /tmp/akt/site &
PLAN=1 DAYS=1 KEEP=1 TEAM=1 SKIPSIDE=1 node bot/run.mjs 9 1   # Akte I helemaal door
node bot/trip.mjs 1961-sep 1976-jul 1989-okt 1992-mei       # uitstapjes
```

Zie `HANDOFF.md` → *Werkwijze* voor alle losse tests.
