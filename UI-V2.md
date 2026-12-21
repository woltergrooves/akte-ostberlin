# UI v2 · Aktenkammer hybrid (21 dec)

Ontwerp gemaakt met ChatGPT (DESIGN-HANDOFF.md, mockups, `assets/ui/`) en door Claude ingebouwd in `css/ui-v2.css`. Dat bestand wordt geladen ná `css/style.css`.

## Wat er veranderd is
- `css/ui-v2.css` (nieuw). Het ontwerp is vertaald naar de echte selectors van het spel.
- `assets/ui/` met de geleverde assets. Erbij gemaakt: `paper-grain.webp` en `room-grain.webp`, grijze varianten van de geleverde texturen. Die worden met `multiply` over de papierkleur van het tijdvak gelegd, zodat 1961 koel en 1992 helder papier krijgt. De beige `paper-fibre.webp` zelf zou elk tijdvak beige maken.
- `index.html`: één extra `<link>` naar `css/ui-v2.css`. IBM Plex Sans, IBM Plex Mono en Roboto Slab zijn toegevoegd aan de bestaande Google Fonts-link (SIL OFL).
- `js/ui.js` `refresh()`: één regel zet `body[data-era]` (1961 · 1976 · 1983 · 1992). Die regel bestaat alleen voor de CSS en verandert niets aan de spelregels.
- Geen andere markup, ids, classes of event-bindings veranderd.

## Wat ingebouwd is
- Vier tijdvakprofielen: papier, accentkleur, kamer- en balkkleur per tijdvak.
- Typografie: Plex Sans voor de interface, Plex Mono voor labels en data, Roboto Slab voor documentkoppen en gesprekstekst.
- De bovenbalk is een donker instrumentpaneel, met cijfers in mono.
- De onderbalk is vlak, met iconen uit `assets/ui`. Het actieve tabblad staat in de kleur van het tijdvak.
- Dienstbuch, kaartjes, pop-ups, strook, toast, Kaderakte en krant staan op getint papier. De Dienstbuch-tabs zijn mappentabs: het actieve tabblad is gevuld.
- Keuzes zijn papieren strookjes met een streep in de kleur van het tijdvak. Alleen de hoofdknop is rood.
- Het gesprek blijft een eigen schermvullend scherm: portret boven, een donker paneel met een lijn in de tijdvakkleur, de regel in Roboto Slab (niet meer in hoofdletters) en de keuzes als papier.
- Het titelscherm heeft een linoleumkaart met het silhouet van de stad (`title-east-berlin.svg`).
- Labels in 3D zijn papieren strookjes in mono.

## Ronde 2 (feedback op het ontwerp, 21 dec)
Alleen CSS, met `:has()` om de schermsoort te herkennen. Geen ids, classes of logica veranderd.
- **Gesprek als scène:**
  - portret groter (tot 440 px, op de iPad 520 px) en lichter, de figuur die niet praat gedimd;
  - naamstrook in de kleur van de figuur, met een schuine rand;
  - een licht leesvlak in de kleur van het tijdvak;
  - keuzes als groep onder het label *Your answer*.
- **Dienstbuch als dossiermap:**
  - omslag met textuur en een dossiernummer (per tijdvak een eigen band, in 1992 *BStU · Akteneinsicht*);
  - tabs die uit de map steken, het actieve tabblad vastgemaakt aan het blad;
  - het documentblad met een stapel eronder, een paperclip en een stempel (GEHEIM, in 1992 GEPRÜFT);
  - Vorgänge als losse vellen.
  - Andere sheets (kartotheek, persoonskaart, hulp) krijgen hetzelfde blad op de omslag.
- **Bovenbalk:**
  - de datum het grootst (Roboto Slab), het dagdeel als label;
  - de meters op één regel met de waarde;
  - Manpower, Results en Informers als een kleine strook eronder.
- **Labels in 3D in drie niveaus:**
  - opdracht of keuze (`.quest`, `.hot`, `.sel`): opvallend;
  - herkenningspunt (`.lm`): gewoon;
  - de rest (`.nm`, `.street`, `.sm`, gewone gebouwen): klein en half doorzichtig.
- **Media, elk een eigen vorm:**
  - programmagids voor tv en radio als programmablad;
  - de tv als toestel in een donkere kamer;
  - de radio in walnoot en bakeliet;
  - de bioscoop als donkere zaal met een gedrukt programma;
  - de krant blijft het vel krantenpapier.
- **Hoofdstukkaart:** een dossieromslag met een band in de kleur van het tijdvak.
- **Niet gelukt in CSS:** tv-gids en radiogids zijn in de DOM gelijk (zelfde classes, alleen de tekst verschilt). Ze delen daarom de vorm van het programmablad. Apart maken kan alleen met een class in `media.js`.

## Niet te doen zonder markup of logica te veranderen (apart gemeld)
1. **Bovenbalk zoals in de mockup** (kop „AKTE / EAST BERLIN · jaar“, kloktijd „14:20“, één balk per tegel): de bovenbalk wordt in `renderHud` gebouwd met een andere indeling. Het spel kent geen kloktijd, alleen dagdelen. Kleur en typografie zijn wel overgenomen.
2. **Onderbalk Calendar · Talk · Dienstbuch · Map · Media**: het spel heeft vier knoppen met een eigen functie (Office · District · Dienstbuch · End the day). Andere knoppen betekent andere logica. De vier bestaande knoppen hebben de stijl en iconen gekregen.
3. **Dienstbuch-kop met „DIENSTBUCH · Ministerium für Staatssicherheit · GEHEIM“-stempel**: `.dbhead` heeft alleen een kicker en tabs. Een stempel kan alleen via CSS-`::after` met vaste tekst, en die klopt niet in 1992 (daar heet het een Notebook). Niet gedaan.
4. **Portret als volle band met bijsnijden** (`.portrait`): de portretten zijn twee figuren links en rechts die naar binnen schuiven (wie praat, staat vooraan). Dat is speluitleg. De opbouw (portret boven, tekst en keuzes onder) kwam al overeen.
5. **Typemachine-timing en een eigen fonttype per figuur**: dat zit in `talk.js` en is niet veranderd.

## Bewust anders dan het pakket
- **Naam en regel in de kleur van de figuur** (Hotline Miami-stijl, wens Sam van 8 dec), niet goud en wit zoals in de mockup. Het pakket laat dat open (`--character-color`).
- **Meters houden hun eigen kleur**: Gunst amber, Geweten groen, Verdenking rood. Eén accentkleur voor alle drie maakt ze tijdens het spelen niet meer te onderscheiden.
- **End the day is geen gevulde rode knop meer** (één rode hoofdknop per scherm), maar houdt een rode streep onderaan.
- **Titelscherm: het kantoor in 3D blijft erachter.** Het silhouet staat zwak op de kaart. Het pakket bedekte het hele scherm met een plat SVG-plaatje.
- **`ui-v2.css` uit het pakket niet letterlijk geladen**, om deze redenen:
  - Het gebruikte selectors die niet bestaan (`.portrait`, `.talk-name`, `.newspaper`, `.world-label`).
  - Het gaf `body` padding onder de vaste balken, waardoor de 3D-wijk zou verschuiven.
  - `#modal.k-talk { display:flex }` overschrijft de open- en dichtstand van het modal.
  - `*{box-sizing}` en de reduced-motion-regel zetten ook de dagovergang en de gesprekseffecten uit.
- De mockups voor wijk, kaart, media, rapport, pop-up, dagovergang, titel en Kaderakte zijn lege voorbeeldbladen zonder inhoud. Daar zijn de tokens en de typografie van het systeem toegepast.

## Testen
- `node tools/bot/uiset.mjs` en `node tools/bot/uiwalk.mjs`, op 390×844 en met `VW=820 VH=1180`.
- `sh tools/bot/all.sh`.
