# X2 · Het IM-netwerk als kern-lus (opzet, 10 dec)

## Kern
Je netwerk is je eigen cast. Een handvol informanten die je werft, ontmoet, controleert en kwijtraakt, en die je over de drie Aktes meedraagt tot in de leeszaal van 1992. De Treff wordt een moment op de kalender met een gesprek op zijn plek, niet meer een menu.

## Wat er nu is (en vervalt of blijft)
- Blijft: `makeIM`, `imReports` (maandberichten), velden `loyal`, `honesty`, `fear`, `lies`, `doubleAgent`, `held`, `need`, `lastTreff`; tussenstuk-regels bij een Akte-sprong (`turn.js`).
- Vervalt: het Treff-menu in „Linde“ (`treffView`) en `ACT.recruit` als één knop. Hun acties komen terug als keuzes in gesprekken.

## De lus per maand
1. **Briefing**: welke IM's een Treff hebben staan (ritme 2–4 weken, historisch gebruikelijk) en waar.
2. **Treff op de kalender**: dag + dagdeel + plek (KW „Linde“ Lychener Straße 40, park, café, auto). Kost een dagdeel. Overslaan = loyaliteit omlaag.
3. **Het gesprek** (`talk.js`): het IM vertelt; jij kiest: betalen/belonen, drukken, doorvragen (controle), opdracht geven (op wie), opnemen (kompromat). Opties uit de oude acties.
4. **Treffbericht** (`opsform.js`, kort): jij schrijft het verslag; overdrijven of weglaten telt (Gunst nu, risico later).
5. **Maandrapport**: IM-berichten tellen mee in het Plan.

## Werven = een Vorgang (historisch: IM-Vorlauf)
Kandidaat (uit de kartotheek, met een hefboom: overtuiging, Westgeld/goederen, druk/kompromat, eenzaamheid, wraak) → Aufklärung (2–3 stappen: buren, Kaderakte, schaduwen) → Kontaktgespräch (gesprek, „neutraal“, legende) → Werbung (gesprek; Verpflichtungserklärung schriftelijk of mondeling; decknaam kiezen). Mislukken heeft gevolgen: de kandidaat praat erover (risico, Fuchs).

## Opbranden en ontmaskeren
- Verborgen **betrouwbaarheid**; zichtbaar via controle (berichten naast afluisteren of een tweede IM leggen).
- **Dekonspiration-risico** per IM: steeds dezelfde plek, gezien worden, buren die praten, de kerk die waarschuwt. Bij te hoog: ontmaskerd in de wijk, afgeschakeld, of weg (naar het Westen, Ausreiseantrag).
- Dubbelspel blijft, nu te ontdekken in het gesprek.

## Over de Aktes heen
- Categorie volgt het tijdvak: **GI** (Akte I), **IM** na Richtlinie 1/68 (Akte II), **IMS/IMB/IME** na Richtlinie 1/79 (Akte III). Historicus controleert.
- Bij een Akte-sprong per IM een regel (bestaat al) en wie blijft, blijft jouw IM met zijn geschiedenis.
- Epiloog 1992: je ziet in de leeszaal wat jouw IM's over anderen schreven (en wat ze over jou zeiden).

## Inhoud (writers' room)
- Per motief een kleine set Treff-scènes als sjablonen (`{N}`-ctx), zodat gegenereerde IM's niet allemaal hetzelfde zeggen.
- Plus vaste IM's met een eigen boog (voorstel: één per Akte).

## Gegevens en code (voorlopig)
- `S.net = { ims: [id], cand: {}, treffs: [] }`; per IM `risk`, `rel` (betrouwbaarheid), `cat`, `place`, `hist`.
- Nieuwe module `js/net.js` (ritme, Treffs plannen in `S.days`, risico-tik, categorie per tijdvak). Treffs als items in `dayPlan()`.
- Dienstbuch-tab **Network**: kaarten per IM (portret, decknaam, sinds, motief, laatste Treff, risico).
- `SAVE_V` 4 + `MIGRATE[3]`: bestaande IM's krijgen `risk`/`rel`/`cat`.

## Bouwvolgorde
- **X2a** gegevens, tab Network, Treffs op de kalender en als gesprek (oude acties als keuzes), Treffbericht.
- **X2b** werven als Vorgang (Vorlauf in vier stappen).
- **X2c** risico, controle, ontmaskering, afschakelen.
- **X2d** doorlopen over de Aktes, categorieën per tijdvak, IM-dossiers in 1992; vaste IM's met boog (writers' room + historicus).

## Besluiten Sam (10 dec)
- **Hoogstens 5 IM's tegelijk.** Werven boven de 5 kan pas als er een plek vrijkomt (afschakelen, verlies, sprong).
- **Treff = gesprek op de plek + kort Treffbericht** dat telt.
- **Eén vast IM met eigen boog per Akte** (drie in totaal), writers' room + historicus; daarnaast gegenereerde IM's met sjabloon-scènes per motief.
- **Opbranden = echt verlies**: een ontmaskerd IM ben je kwijt, met gevolgen in de wijk.

## Stand X2a (10 dec, branch `fase-X2`)
- `js/net.js`: `S.net = { treffs: [{ im, d, part, place, st }], m }` (st 0 open · 1 gehouden · −1 gemist · −2 vervallen). Per IM `cat` (GI in Akte I, IMS daarna; IMB volgt in X2c, historicus in X2d), `place` (`linde`/`bench`/`cafe`), `every` (14/21/28 dagen), `risk` (+1/+3/+4 per Treff, +1 bij steeds dezelfde plek; nog zonder gevolg), `rel` (jouw oordeel), `hist`, `since`, `inflated`.
- Planning: `netMonth()` in `startTurn` na `clockStart`: wat openstond is gemist, dan `planTreffs(S)` (één Treff per IM, twee bij ritme 14; werkdag avond, vrije dag overdag; nooit op het dagdeel van een vast moment). Nieuw IM halverwege: `netJoin` (in `makeIM`). Gemist = loyaliteit −8 + Post-bericht.
- Dagplan: `planItems(dy)` zet de Treffs van vandaag erin (hun dagdeel is bezet); op zijn dagdeel gaat een Treff voor (`nextPlan`).
- Treff: `treffGo` → scène (Linde = `op` flat met het IM, café = `op` cafe, bank = Kollwitzplatz) → gesprek (`talk.js`, cast `im`, stijl `im`): opening per motief (2 varianten), het bericht (`imReportOne` uit `turn.js`, met de klok komen berichten alleen nog op de Treff), keuze uit de oude acties (geven/beloven, Bückware, Drohen, Nachfragen, toekomst, cross-check 1 MP, opnemen), opdracht (op wie), afscheid → Treffbericht (as reported / make more of it: Gunst +2, `inflated` / leave it out: Geweten +2, Gunst −1; bron reliable: Gunst +1). Kost een dagdeel.
- Dienstbuch-tab **Network** (portret, decknaam, motief, loyaliteit, risico, bron, laatste/volgende Treff, *Go to the Treff*), regel in de briefing en het maandrapport. KW „Linde“ (tafel) toont het netwerk. Persoonskaart: volgende Treff + knop *Network*.
- **Hoogstens 5 IM's**: `imCap()` = min(rang, 5) in alle wervingspaden.
- `SAVE_V` 4, `MIGRATE[3]`: IM-velden + Treffs voor de rest van de maand.
- Test: `CH=2 node tools/bot/net.mjs [pad] [as|more|out]` (390×844, schermafdrukken /tmp/x2a): planning, tab, strook, Treff gespeeld, gemist, migratie 3→4, maandrapport. `sync.sh` exporteert nu `net`, `makeIM`, `migrate`, `P`, `openDienstbuch`.
- Nog niet (X2b–d): werven als Vorgang, gevolgen van risico/`inflated`/`rel`, ontmaskering, vaste IM's met boog, writers' room voor de Treff-teksten (nu een eerste set, geen ronde gedraaid), historicus voor GI/IMS.

## Stand X2b (13 dec, branch `fase-X2`)
- `js/vorlauf.js`: `S.net.vl = [{ pid, st, ak, warm, spook, legend, next: { d, part }, miss, since, ch, lev, code }]`, st `auf → kontakt → werb → signed|refused|closed|lapsed`. Kop per tijdvak: `VLN()` = GI-Vorlauf (Akte I) / IM-Vorlauf.
- Openen: persoonskaart *Open a Vorlauf* (met klok; zonder klok blijft *Recruit as IM*). Hoogstens 2 tegelijk (`VL_MAX`) en alleen als er plek is (`imCap`). Wie deze Akte weigerde of bij een andere eenheid staat, niet opnieuw (`vlNo`).
- Afspraken (`schedule`): zelfde dagdelen als de Treffs, nooit tegelijk met een Treff of vast moment. Aufklärung ochtend/dag, Kontakt en Werbung 's avonds (vrije dag overdag). Dagplan-item `k: "vl"` (net `planItems` → `vlItems`, `planRowTreff` → `vlRow`); gaat voor op zijn dagdeel zoals een Treff. Nieuwe maand: `vlMonth` (in `netMonth`).
- Aufklärung: 2 van 4 (Abteilung XII: geblokkeerd bij `secretIM`/mol/HA XX → Vorlauf dicht; ABV: een spoor + houding; Kaderakte: betrouwbaarheid `v.hon`; observatie 1 MP: het zwaarste geheim). Elk kost een dagdeel.
- Kontaktgespräch (`talk.js`, cast `c`): legende Rat des Stadtbezirks / Volkspolizei (kantoor) of open (hun keuken). Keuzes zetten `warm`/`spook`; leugen volhouden = vooraf gerolde kans; kan uitlekken (`told`).
- Werbung (KW „Linde“): hefboom kiezen met kans (bekend geheim = druk, plicht/vrede = overtuiging, wat ze willen = materieel), bonus uit Aufklärung/warm/spook; decknaam (3 vrije + *Let them choose*; niet „Linde“), dan schriftelijk (eigen hand, decknaam eronder) of handdruk (minder risico, minder loyaal). `makeIM` + `cat`, `pledge`, `lev`, `need` uit de hefboom. Weigeren: dis/fear omhoog, kans dat het uitlekt (IM's in hetzelfde huis risico +6, eigen dossier).
- Gemist: Aufklärung schuift door; Kontakt/Werbung missen = koeler, twee keer = vervallen (Post-bericht).
- `net.js`: `needL()` (in Akte I „West marks“ i.p.v. Intershop, ook in de Treff-opening).
- Test: `CH=1|2|3 node tools/bot/vl.mjs [pad] [housing|police|open]` (390×844, /tmp/x2b): openen, 2× Aufklärung, Kontakt, Werbung (getekend/geweigerd), vervallen, maandwissel; geen fouten. `net.mjs` en bot Akte I/II (`PLAN=1 DAYS=1 KEEP=1 TEAM=1 SKIPSIDE=1 IMS=2`) zonder fouten.
- Writers' room: dialoog + redacteur + historicus verwerkt (zie `BRONNEN.md`).
- Nog niet (X2c–d): gevolgen van risico, controle, ontmaskering/afschakelen; vaste IM's met boog; dossiers 1992.

## Stand X2c (13 dec, branch `fase-X2`)
- `js/netctl.js` (aangeroepen uit `net.js`). Per IM nieuw: `chk {res, t, by}`, `imEnd {t, k: off|burned|handed, d}` + `exIM`, `dk` (laatste waarschuwing), `dkIgnored`, `turned`, `hostN`. Geen saveversie nodig (alles lui).
- **Gezien worden** (`seenRoll`, in `runTreff`): kans KW 4% · bank 15% · café 22% (+5% bij risico ≥ 40) → risico +8, regel in de opening. IM zegt het zelf bij risico ≥ 45 (`riskLine`). Gemiste Treff: risico +2.
- **Maandtik** (`riskTick` in `netMonth`, vóór het plannen): KW −3, anders −1; verdacht (`suspected`) +6; buren met dis ≥ 50 of kerk +2 (max +4); 1988–89 +3. Risico ≥ 60 → kaartje *Seen* (`LIFE_EVENTS.dekon`, life-wachtrij; hoogstens om de twee maanden): *Lie low* (KW, ritme 28, risico −20, 1 MP) · *Switch them off* · *Carry on* (Gunst +1, `dkIgnored`). Risico ≥ 85, of ≥ 70 na *Carry on* (50%): **opgebrand** (`burnIM`): status vrij, Treffs vervallen, Gunst −3, buren dis +6 en voorzichtig, IM's in hetzelfde huis risico +10, vanaf 1976 40% Ausreiseantrag, fate-regel, wandelaar-tekst in `wijk.js`. `spitzel` (life.js) zet risico +25; *Protect* −30; *Burn them* = `burnIM(…, "dropped")`.
- **Aangedikt**: `inflated ≥ 2` → per maand 12% × inflated: memo van Auswertung (Akte I–II) of de AKG van de Bezirk (Akte III), Gunst −3.
- **Überprüfung** (`checkModal`, Network): tweede IM (gratis, risico +3, juist met kans = diens eerlijkheid; dubbelagent 30%) of observatie van de BV, Abteilung VIII (1 MP, altijd juist). Uitslag na twee dagen (`checkSweep` in `netSweep`/`netMonth`) als Post: betrouwbaar / deels / onbetrouwbaar / dubbelspel (`known.dubbel`). Jij noemde de bron „reliable“ en ze is het niet: Gunst −2. Observatie + aangedikte berichten: Gunst −2, `inflated` = 0.
- **Afschakelen** (`switchOffModal`, Network-knop of *‘This is our last meeting.’* op de Treff): Abschlussbericht met reden (no longer reliable / too exposed / no longer needed); Gunst ±1 naar gelang de waarheid; loyaal IM gekwetst; zonder handtekening en lage loyaliteit 25% dat het praat.
- **Dubbelspel** (`confrontNodes`): bekend dubbelspel geeft op de Treff *‘We know who else you talk to.’* → omdraaien (blijft, desinformatie, angst +30) · afschakelen · overgeven aan HA II (`handOver`: gevangen, Gunst +3, Geweten −6; Abteilung IX; vóór 1963 uitwisseling i.p.v. Freikauf).
- **IMB** (Akte III): twee opdrachten op vijandig-negatieve personen (dis ≥ 50 of kerk) → categorie IMB. Network: *Meet at* (plek wisselen), *Check the source*, *Switch off*; lijst *Former informers*.
- Test: `CH=1|2|3 node tools/bot/ctl.mjs` (390×844, /tmp/x2c): controle VIII en tweede IM, knoppen, plek, Abschlussbericht, kaartje *Seen* + *Lie low*, opgebrand, Treff-confrontatie → HA II, Treff → afschakelen, oud-IM's; geen fouten. Bot Akte I en II `PLAN=1 DAYS=1 KEEP=1 TEAM=1 SKIPSIDE=1 IMS=3` zonder fouten.
- Writers' room: dialoog + historicus verwerkt (KD had geen Abt. VIII en geen AKG; GI in Akte I; Freikauf pas vanaf 1963); bronnen in `BRONNEN.md`.
- Nog niet (X2d): doorlopen over de Aktes met geschiedenis, drie vaste IM's met boog, IM-dossiers in 1992 (ook oud-IM's en opgebrande).


## Opzet X2d (13 dec, branch `fase-X2`)
**1. Doorlopen over de Aktes.** Bij een sprong (`enterChapter`) beslist niet meer het toeval maar de geschiedenis van het IM (`imCarry` in `js/netcast.js`): blijft bij loyaliteit ≥ 40, risico < 60, leeftijd < 65 en geen *Carry on* na een waarschuwing; anders gestopt („the file was closed, not destroyed“) met `imEnd { k: "stopped" }`. Wie blijft: risico × 0,3, een `hist`-regel `years` (± aantal Treffs in de sprong), nieuwe categorie met regel (GI → herregistratie na Richtlinie 1/68; IMS/IMV → 1/79). Naar 1992: iedereen afgeschakeld in 1989–90 (`imEnd { k: "dissolved" }`).
**2. Categorie per tijdvak.** Akte I GI · Akte II IMS, IMV bij opdrachten op vijandige personen (Richtlinie 1/68) · Akte III IMS, IMB (1/79). Handdruk zonder handtekening vanaf Akte II = GMS? (historicus).
**3. Drie vaste IM's met boog** (één per Akte, Kessler draagt ze over in de eerste maand; telt mee in de 5):
- Akte I · **Gertrud Wendland**, Friseurmeisterin, eigen salon Lychener Straße (geb. 1917), **GI „Schere“** sinds 1957 (Leutnant Grabe, nu bij de Verwaltung). Hefboom: man in 1958 naar het Westen; zij houdt haar salon buiten de PGH. Beats: `schere0` (1961-aug, het afsprakenboek met kruisjes; het bericht dat te laat kwam) · `schere1` (1962-aug, een weggeknipte pagina: een meisje wier vriend bij de grens dient) · `schere2` (1962-sep, de PGH wil haar stoelen).
- Akte II · **Uwe Hanke**, barman in Café Mosaik (geb. 1946), **IMS „Korken“** sinds 1974 (Kessler). Hefboom: zwarte handel in West-drank. Beats: `korken0` (1976-apr, de vuurtoren) · `korken1` (1976-nov, Biermann: bierviltje met twaalf namen, de twaalfde uit wraak) · `korken2` (1977-okt, Kaffee-Mix, „Erichs Krönung“).
- Akte III · **Ralf Heider**, dichter en stoker (geb. 1957), **IMB „Lenz“** sinds 1982 (Abt. XX van de BV, uitgeleend aan de KD). Hefboom: een boek bij een DDR-uitgeverij. Beats: `lenz0` (1983-mrt, lezing, „drie van ons schreven mee“) · `lenz1` (1987-nov, inval Umwelt-Bibliothek) · `lenz2` (1989-sep, de lijst van het Neues Forum).
Beat = de eerste gehouden Treff in of na de beat-maand; daarna Treffbericht zoals altijd. Overige Treffs gewoon. Keuzes = vlaggen, terug in de volgende beat, de sprong en 1992.
**4. 1992: wat je IM's achterlieten.** Tab Network in 1992 (*Your informers*): per (oud-)IM decknaam, categorieën, jaren, Treffs, op wie, hoe het eindigde, en wat er in 1992 gebeurt (inzage door wie ze bespiedden; vaste IM's met eigen regel uit hun vlaggen). Framing: wat je hoort en leest in 1992, niet hun dossiers zelf (een oud-officier krijgt die niet).

## Stand X2d (13 dec, branch `fase-X2`)
- `js/netcast.js` + `js/talksX2.js`. **Vaste cast**: `CAST` (wendland/hanke/heider: persoon, decknaam, categorie, sinds, hefboom, beats, overdrachtsbericht, eigen openingen). `castSeed(n)` in `enterChapter` (vóór `assignLife`) zet ze vanaf 16 in de wijk (geen invloed op de RNG van `generatePeople`); `castMonth()` in `netMonth` draagt in de eerste maand van hun Akte over (telt mee in de 5; vol = „goes to Wenzel“). `arcBeat` in `runTreff`: eerste gehouden Treff in/na de beat-maand speelt het eigen gesprek (`runArc`: plek-regel, gezien worden, script, dan het Treffbericht met de `r` als tekst). Beats: Schere 1961-aug/1962-aug/1962-sep · Korken 1976-apr/1976-nov/1977-okt · Lenz 1983-mrt/1987-nov/1989-sep. Keuzes = vlaggen (`schere*`, `korken*`, `lenz*`), terug in de volgende beat, de sprong (`JUMP`) en 1992 (`FATE92`).
- **Doorlopen** (`imCarry` vanuit `enterChapter`, vervangt het toeval): vaste cast via `JUMP` uit hun vlaggen; anderen blijven bij loyaliteit ≥ 40, risico < 60, geen genegeerde waarschuwing, leeftijd < 65 (75%). Wie blijft: `hist` `years` (± Treffs in de sprong), risico × 0,3, herregistratie (GI → IMS in 1968; IMV → IMB in 1980; `catH`). Wie stopt: `imEnd { k: stopped, y }`. Naar 1992: iedereen `dissolved` (december 1989). Geen „child the last time you looked“ voor de cast.
- **Categorie**: GI (I) · IMS, IMV bij twee opdrachten op vijandige personen (II, 1/68) · IMS, IMB (III, 1/79) (`hostCat`). GMS niet gebouwd (historicus: niet als regel te bevestigen).
- **1992**: tab *Informers* in de civ-modus (`files92HTML`): per (oud-)IM decknaam, categorieën, ± Treffs, einde, en wat 1992 erover vertelt (cast uit vlaggen; anderen uit hun opdracht: „X read their file in May…“). `S.net.ever` (via `netJoin`).
- Test: `node tools/bot/cast.mjs [0|1|2]` (390×844, /tmp/x2d): overdracht, negen beats, gewone Treff erna, sprongen I→II→III→1992, tab Informers; geen fouten. `sync.sh` exporteert nu `cast`, `enterChapter`, `startTurn`.
- Writers' room: dialoog + redacteur + historicus verwerkt (Schwedt → „a punishment unit“, Lenz via BV Abt. XX en sinds 1982, „Stasi records authority“, Fechter „nearly an hour“, korken2 naar oktober); bronnen in `BRONNEN.md`.
- Let op: saves die al midden in Akte II/III zitten, krijgen hun vaste IM pas bij de volgende Akte (de persoon bestaat nog niet).
