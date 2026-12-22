# Roadmap

Opgeschoond op 6 dec 2026, aangevuld 7 dec (fase F, W, L), bijgewerkt 18 dec (D2d, D3, X4c, X4d). Richting: `claude/akte-visie.md`. Schrijfregels: `claude/akte-schrijfbijbel.md`. Hoofdlijn Akte I: `claude/akte-tunnel-akte1.md`. Gecontroleerde feiten en bronnen: `BRONNEN.md`. Fundament: `claude/akte-fundament.md`. Stand van de branches: `claude/akte-handoff.md`.

Werkwijze: elke fase een eigen branch, daarna `--ff-only` in `main`. `main` is altijd speelbaar. Elke push naar `main` gaat live op Vercel (alleen de hoofdlink).

Volgorde: zie **Volgorde (besluit 8 dec)** hieronder. (Oud, 7 dec: F0 → F3 → F4 → F5 → G → Q3 → W → L → Q4–Q9.)

---

## Klaar (kort)

| Fase | Wat |
|---|---|
| 1, 1b | Korter spel, drie meters, PS2-look, eigen huisstijl (staal, Dymo, telex), Prenzlauer Berg |
| 2 | 19 low-poly `.glb`-modellen (meshopt), Node-werkplaats `tools/`, laadscherm |
| 3 | Engels, echte gebeurtenissen 1983–89, nieuws/feestdagen/leuzen, handboek *Allowed or not?* + *Chronicle*, tikbare voorbijgangers, binnenruimtes, prikbord met draden, IM's met loyaliteit, minigames, Daily Akte, geluid, RPG (XP, vaardigheden, verhoor, inventaris, reputatie) |
| 3F, 4 | Kaderakte, eerste-persoonshanden, camera, animaties, nieuwe grens (`border.js`) |
| 5a–5f | Lopen in 3D, betere graphics, West-Berlijn leeft, echte straten, satire uit het Westen, dag/nacht en weer, ramen en deuren, nieuwe start |
| 5g-1, 5g-2 | Gebeurtenissen als kaartje, personendossier als map |
| R1–R3b | NPC's per save anders (rollen), levende NPC's (`life.js`), echt stratenplan, stadsplan, vrije tijd |
| R4–R4c | Drie Aktes (1961–62, 1976–77, 1983–89), alles per tijd, eigen keuzes tussen de Aktes, interactieve vrije tijd |
| R5 | Echte namen op afstand, mol-mysterie IM „Rimbaud“, kortere menu's |
| Q0–Q2 | Quest-motor + Dienstbuch, Akte I en II hoofdlijn en zijlijnen |
| F1, F2 | Eén gids (strook = Dienstbuch), tutorial = missie T1 |
| F0, F3 | Testbot, save-versies, module-split; beurtmodel (briefing → vrij spelen → maandrapport) |

Details van de oude fases staan in de git-geschiedenis van dit bestand (commit `c1f3017`).

---

## Fase F: het fundament (zie `claude/akte-fundament.md`)
- **F0 — LIVE (7 dec, `main` 8001ded).** Testbot in de repo (`tools/bot/`), saves met versienummer en omzetting (`SAVE_V`, `MIGRATE`), game.js gesplitst in modules (`state`, `turn`, `rules`, `ending`, `qengine`, `dienstbuch`, `ui`, `kartei`, `wijk`, `interior`, `map`; `game.js` alleen nog boot). `world.js` bewust niet gesplitst.
- **F3 — LIVE (7 dec, `main` 8b9bc57).** Maand = briefing → vrij spelen → maandrapport. Zijmissies lopen door binnen dezelfde Akte (hoogstens 3 maanden, `once` voor datumgebonden). Maandrapport: *Report it* / *Leave it out*, Plan telt hoofdmissies mee. Manpower-teams (Abteilung VIII). `SAVE_V` 2.
- **F4 · Dienstbuch als hub — LIVE (7 dec, `main` c4a784b).** Tabs *Auftrag* · *Neben* (met ingeklapt *Erledigt*) · *Akten* (Card index, Case, IM-bord) · *Post* (inbox) · *Your file* (Who writes, Targets, Family, Kaderakte). Kantoor-hotspots openen het juiste tabblad; nav zonder *Card index* (4 knoppen); badge telt ook ongelezen post. Getest Akte I, II, III.
- **F5** — missie-acties in 3D (`js/ops.js`, opzet `F5-OPZET.md`) + grappige zijmissies op echte gevallen.
  - **F5.1 schaduwen — LIVE (7 dec, `main` 4f0145e).** `postman` in 3D (route Kollwitzplatz → Knaackstr. → Sredzkistr. → Rykestr. → Wörther Str. → Prenzlauer Allee → Kaufhalle), meters *Sight*/*Suspicion*, omkijken + dekkingszones, hoed → pet. `kid`, `fuchs`, `vols` nog kaartje (route buiten de speelwijk of nog niet uitgezet).
  - **F5.2 afgeven + hond — LIVE (7 dec, `main` 8c29907).** `spandau` en `vol3b` in 3D op het Kollwitzplatz (ABV, bergplaatsen tikken, zitten en lezen, Lotte II haalt de koffie); hond aan de lijn klaar voor *Cocci*; `vol4b` kaartje. Plein heeft nu poortjes en echte banken.
  - **F5.3 afluisteren — gebouwd (7 dec, `fase-F5`).** Alle vier (`hufeisen`, `banana`, `jury`, `count`) binnen in eerste persoon (`js/opsroom.js`): tekstballonnen boven de juiste hoofden, ver = onverstaanbaar, staren = de spreker zwijgt, notitieboek max. 4. Gymzaal nieuw.
  - **F5.4 zoeken — gebouwd (7 dec, `fase-F5`).** Alle negen SEARCH-plekken als 3D-kamers met verplaatsbare voorwerpen (`interiors.js` kind `op`). Geheime huiszoeking: eerst een foto, alles terugleggen; sporen → `S.tunnel.traces[find]` Hint na 20 s. **Gevolg geschreven (7 dec, `fase-traces`)**: het vervolgkaartje van elke geheime huiszoeking (t5, u2, vol2c, brandt, v2, v4) krijgt een regel (iemand merkt het) en een extra prijs op elke keuze; historicus-pass gedaan.
  - **F5.5 opmeten + foto — gebouwd (7 dec, `fase-F5`).** `measure` (lint vasthouden, lopen, aflezen op de cm) en `photo` (zoeker, stilstaan = scherp, *Lichtbild*-onderschrift) in `js/opsmeasure.js`; nog geen missie.
  - **Maandrapport** (wens Sam 7 dec): keuze per Vorgang duidelijk zichtbaar (■/□, in-place, scrollstand blijft) + samenvatting (opdracht + wat je deed, `S.quests[id].log`).
  - **F5.6 formulier op tijd (branch `fase-F56`, 8 dec)**: `js/opsform.js` (protocol als DOM-laag, klok loopt, velden kiezen uit notities, droge terechtwijzing per fout veld, beoordeling *In order / Corrections required / Returned / Late*). Eerste missie: *A dog named Cocci* (III · 1985-mrt, `once`), historicus-pass gedaan.
  - Nog: *25 metres*, *The cast*. Tunnelnacht en vaste cast later (W1), overige echte gevallen in W3.

## Hoofdlijn 2.0 (8 dec, zie `HOOFDLIJN-2.md`)
- **D1 · gespreksmotor — gebouwd (8 dec, `fase-D1`).** `js/talk.js` (portretten PS2-low-poly uit de figuren, letter-voor-letter tekst met kleur/beweging/tik per figuur, tonen calm/shake/whisper/cut, keuzes met werkwoorden, klok = zwijgen, *Notieren* → `S.notes` + Dienstbuch *Your file › Notebook*, band `S.bond`). Scripts in `js/talks.js`. Proefscènes: *Your brother at midnight* (`thomas61`) en *Under the lamp* (`t2gerd`). Historicus-pass gedaan.
- [x] **Writers' room — compleet (9 dec, branch `fase-WR1`)**: hoofdlijn 2.0 als gesprekken in scriptformaat, met agent-team (`.claude/agents/ak-*`, briefing `WRITERS-ROOM.md`). Akte I (`AKTE1-WR.md`, `js/talks1.js`, 12 momenten), Akte II (`AKTE2-WR.md`, `js/talks2.js`, 12), Akte III (`AKTE3-WR.md`, `js/talks3.js`, 14), epiloog 1992 *The Reading Room* (`EPILOOG-WR.md`, `js/talks92.js`, 8 momenten: formulier, Thomas, het kind, Katrin, Fuchs, je eigen dossier, Spandau, de vijfde versie + Jens). Alleen tekst, nog niet geïmporteerd; bouwen na X1.
- [x] **N9 (9 dec, `fase-N9`)**: tabblad „Nr. 9“ in het Dienstbuch (zes pagina's + getuigenlijst) en de scriptvelden `ends`, `nr9`, `wit`, `ask` in `talk.js`. Test `tools/bot/nr9.mjs`.
- [x] **B1 · Akte I gebouwd (10 dec, branch `fase-B1`, nog niet in `main`)**: B1a 1961, B1b 1962 (bruiloft, hangslot, tijden, de nacht met vier bezoekers + getuigen, trap, rapport), **B1c** gesprekken op hun plek (`js/scene.js`: thuis = flat, kantoor, plek = straat, eigen kamers via `op`-interieur), **dagplan** (wens Sam 10 dec: geen lege dagen, niet alles in de ochtend; `dienstbuch.js` `dayPlan`/`nextPlan`).
- [x] **B2 · Akte II als gesprekken (10 dec, `fase-B1`)**: `talks2.js` in de kaartjes, nieuw *Eingaben* (`u5b`).
- [x] **B1d**: Akte I + II getest, akkoord Sam → `main` (LIVE 10 dec, 64956ee).
- [x] **B3 · Akte III als gesprekken (10 dec, `fase-B3`)**: `talks3.js` in de kaartjes, veertien momenten; nieuw `v1b`, `v2a`, `v3b`, `v4b`, `v5b`, `v8`. Akkoord Sam → `main`.
- [x] **B3b (10 dec)**: gymzaal-camera, Jens als kind, Gethsemanekirche + Weißer See als buitenplek, zoeken in de menigte (*Candles*), strook *Side by side* in Nr. 9.
- [x] **B4 · epiloog 1992 (10 dec, `fase-B4`)**: hoofdstuk 4 (*The Reading Room*, vijf maanden, civ-modus zonder dienst), acht momenten `ep1`–`ep8` op hun plek (rij voor de Behörde, leeszaal, café, Spandau), formulier `antrag92`, zoeken `box92`/`reading`, Jens als tiener, tussenstuk 1989–91 en eindscherm uit `e92`/`told92`. Details: `EPILOOG-WR.md` → *Stand B4*. **De hoofdlijn is van begin tot eind speelbaar.**
- [x] **B5 · zijmissies als gesprekken**: *The cast* en de andere zijmissies (Volunteers, Gouden Huisnummer, Hoa, …) van kaartjes naar gesprekken op hun plek; `canary` en *Moving day* samenvoegen.
  - [x] B5a · Akte I (Muckefuck, Sunday, Adenauer, Volunteers 1; canary in *Moving day*), 10 dec
  - [x] B5b · Akte II (telefoon, bananen ×2, Brandt, koffie, *25 metres* ×2; spandau was al een gesprek), 10 dec
  - [x] B5c · Akte III (Gouden Huisnummer ×3, *Cocci* ×2, potje, Unter den Linden, Hoa ×2, Westen; vol4b/vol6b blijven kaartjes), 10 dec
  - [x] B5d · *The cast* (Neuererwesen 1983: gipsarm / boodschappennet / gieter, veldtest met de camera op Kollwitzplatz, de commissie + het rapport van de Volunteers), 10 dec

## Nu eerst: D2 · gesprekken in hele zinnen (wens Sam, 16 dec)
- [x] D2a · Akte I (LIVE 16 dec)
- [x] D2b · Akte II (LIVE 16 dec)
- [x] D2c · Akte III (LIVE 16 dec)
- [x] U1 · bovenbalk, strook zonder spoilers, pop-ups, de Muur per beurt, `line61` (LIVE 16 dec)
- [x] D2d · 1992 en de vaste Treff-teksten (LIVE 18 dec)
- [x] D3 · spanningsronde (LIVE 18 dec): elk hoofdgesprek krijgt een inzet en een keuze die pijn doet (begin: `midnight61`, `gerd62`, `times62`, `tenth76`, `exit84`)

## Volgorde (besluit 8 dec, de logische route)
Regels: (1) eerst afmaken wat half af is, (2) eerst structuur, dan de inhoud die erop rust, (3) uiterlijk en balans pas als er niets meer verschuift. `main` blijft altijd speelbaar.
1. **F5 afmaken**: F5.6 (*Cocci*) naar `main`, *25 metres*, *The cast*.
2. **X1 · Dagen in de maand**: het tijdmodel. Alles wat daarna komt (missies, IM's, thuis) hangt eraan; later omgooien kost dubbel werk.
3. **X2 · Het IM-netwerk als kern-lus**: het systeem waar hoofd- en zijmissies op leunen.
4. **Q3 + Q4 · Akte III, finale en epiloog** op het nieuwe tijdmodel: het spel is dan van begin tot eind af (±6–8 uur).
5. **X4 + W1 · Meer stad en een levende wijk**: wijken, tram/S-Bahn, bewoners met dagritmes.
6. **W2 + X3 · Eigen leven en vakmanschap**: thuis, Kneipe, tekorten; post, microfoons, fotolab.
7. **X5 + W3 · Inhoud**: langere hoofdlijn per Akte, twintig echte gevallen.
8. **W6 · Media**: tv, radio, krant, Kino.
9. **G · Graphics** over de hele (dan grotere) stad. G1/G2 zijn klein en globaal en mogen eerder als er tussendoor ruimte is.
10. **W4 + W5 · Rollen, eindes, het Westen**, daarna **L · lange adem**.
11. **Q5–Q9**, balans als allerlaatste.

## Fase X: grote game, 20–30 uur (8 dec)
Doel: 20–30 uur door systemen die zelf uren opleveren, niet door opvulling. Regel: elk uur iets nieuws om mee te spelen, niets verplicht om te grinden. Historicus-pass per onderdeel.
Ruwe verdeling bij 25 uur: hoofdlijn 8 · zijmissies 6 · systemen 6 · stad, vrije tijd, media 5.

### X1 · Dagen in de maand
- [x] **Opzet + besluiten Sam (9 dec)**: `X1-OPZET.md`. Bouw in X1a/X1b/X1c.
- [x] **X1a · klok en kalender (9 dec, branch `fase-X1`)**: `js/clock.js`; 6–8 dagen die ertoe doen per maand, HUD „Sun 13 Aug 1961 · Morning“, agenda-strook in de briefing, *End the day* (avond thuis of op kantoor), `SAVE_V` 3 + `MIGRATE[2]`.
- [x] **X1b · wereld volgt de klok**: `envFor()` uit het dagdeel, weer per dag, nacht kost de ochtend, weekend en feestdagen per tijdvak (zaterdag vrij vanaf 28-8-1967), Feierabend-plekken pas na het werk of op een vrije dag, één per dag.
- [x] **X1c · afspraken op data**: `on`/`part` op alle hoofdmissies en `once`-zijmissies; de dag springt erheen; elke stap kost een dagdeel (team = 0); dienst op een vrije dag = Gunst +1, Gezin −2; maandrapport „Days left unused“.

### X2 · Het IM-netwerk
- [x] **Opzet + besluiten Sam (10 dec)**: `X2-OPZET.md`. Bouw in X2a (Treffs op de kalender als gesprek + Treffbericht, tab Network) · X2b (werven als Vorgang) · X2c (risico, controle, ontmaskering) · X2d (over de Aktes, categorieën GI/IM/IMS, drie vaste IM's, dossiers 1992).
- [x] **X2a (10 dec, branch `fase-X2`)**: `js/net.js`; Treffs op de kalender (ritme 2–4 weken, dag + dagdeel + plek: KW „Linde“, bank Kollwitzplatz, café), gesprek op de plek met de oude Treff-acties als keuzes, kort Treffbericht (bericht zoals gezegd / mooier / weglaten; oordeel over de bron), tab Network, hoogstens 5 IM's, `SAVE_V` 4. Oude `treffView` weg.
- [x] **X2b (13 dec, branch `fase-X2`)**: `js/vorlauf.js`; werven als Vorlauf (GI-Vorlauf in Akte I, IM-Vorlauf daarna): persoonskaart *Open a Vorlauf* (max 2 tegelijk) → Aufklärung (2 van 4: Abteilung XII, ABV, Kaderakte, observatie 1 MP) → Kontaktgespräch (legende: Rat des Stadtbezirks, Volkspolizei, of open) → Werbung in KW „Linde“ (hefboom kiezen, decknaam, schriftelijk of handdruk). Afspraken in het dagplan; twee keer een gesprek missen = vervallen; weigeren kan uitlekken. Writers' room (dialoog, redacteur) + historicus verwerkt.
- [x] **X2c (13 dec, branch `fase-X2`)**: `js/netctl.js`; risico krijgt gevolgen: gezien worden op de Treff (bank/café vaker), maandtik (KW koelt af, buren/kerk/1988–89 verhogen), kaartje *Seen* bij ≥ 60 (Lie low / Switch them off / Carry on), opgebrand bij ≥ 85 (echt verlies, huis gewaarschuwd, kans op Ausreiseantrag). Überprüfung via een tweede IM (zo goed als die bron) of observatie van de BV (1 MP), raakt ook je eigen „reliable“ en aangedikte berichten; Auswertung/AKG leest aangedikte Treffberichte na. Afschakelen met Abschlussbericht (Network of op de Treff). Dubbelspel: confrontatie op de Treff (omdraaien / afschakelen / overgeven aan HA II). IMB in Akte III. Oud-IM's in Network. Dialoog + historicus verwerkt.
- [x] **X2d (13 dec, branch `fase-X2`)**: `js/netcast.js` + `js/talksX2.js`; drie vaste IM's met eigen boog (GI „Schere“ 1961–62, IMS „Korken“ 1976–77, IMB „Lenz“ 1983–89), elk drie Treff-gesprekken met keuzes die terugkomen; doorlopen over de Aktes uit de geschiedenis van het IM (herregistratie 1968/1980); IMV in Akte II; tab *Informers* in 1992. Writers' room + historicus verwerkt. Details: `X2-OPZET.md` → *Stand X2d*.
- [x] Treffs (plek, tijd, konspirative Wohnung), betrouwbaarheid, opbranden, ontmaskering. Het netwerk loopt door over de drie Aktes. (X2a–X2d)

### X3 · Vakmanschap als 3D-minigames
- [x] **X3a · Post openstomen (18 dec, `fase-W2a`)**: Stelle 12, één keer per maand, half dagdeel; stomen, lezen (Abschrift), dichtplakken (`js/opspost.js`). Opzet `W2-X3-OPZET.md`.
- [x] Banden uitwerken (X3b, 18 dec).
- [x] **X3c · Fotolab en vermomming (18 dec, `fase-W2c`)**: donkere kamer (bureau-item, half dagdeel) en cursus bij de Maskenbildnerin van Abt. VIII (Akte II/III, minder opvallen bij schaduwen) (`js/opsphoto.js`).
- [x] **W2c + W2d (18 dec, `fase-W2c`)**: Skat in de „Gut Holz“, een dag in de volkstuin of datsja (`js/weekend.js`); thuis botsen (`js/clash.js`).
- [x] Abteilung 26 aansturen: bellen met Frau Liebig, waar moeten ze op letten (`js/abt26.js`, 22 dec). Zelf plaatsen blijft geparkeerd.

### X4 · Meer stad
- [x] **X4a · U-Bahn (16 dec, `fase-X4`)**: rijdende treinen, perron, rit voor één dagdeel (`js/ubahn.js`).
- [x] **X4b · Alexanderplatz (16 dec, `fase-X4`)**: eigen 3D-plek in vijf versies, 20 plekken met keuzes, bewoners die er werken (`js/alex.js`, `js/alexlife.js`).
- [x] **X4c · Karl-Marx-Allee (18 dec)**: lijn A + E naar Strausberger Platz; de Allee in vier versies (1961 Stalinallee met het beeld, 1976–77 met de fontein, 1983–89 met afvallende tegels en de parade van 7 oktober 1989, 1992), plekken met keuzes (`js/fhain.js`, `js/triplife.js`, `js/kit3d.js`).
- [x] **X4d · Bornholmer Straße (18 dec)**: één halte noord, te voet tot de slagboom; spookstation in de sleuf, de brug, de toren; in 1992 open en lopend over de Bösebrücke (`js/bornholm.js`).
- [x] De eigen Trabant, tram en S-Bahn als rit, Pankow (Majakowskiring, Schloss Schönhausen). (`trabant.js`, `pankow.js`)
- [x] Mitte/Alex, Friedrichshain, Pankow tot Bornholmer Straße; tram en S-Bahn, later je eigen Trabant. De stad verandert per Akte. Eerst één wijk (Mitte), dan de rest. (X4b–X4f)

### X5 · Langere hoofdlijn
- [x] Meer hoofdstukken per Akte, gevolgen die doorlopen tussen de Aktes, vaste personages met eigen bogen. (Akte I en II 19 dec, Akte III 22 dec)
- [x] **X5 opzet + Akte I (19 dec)**: `X5-OPZET.md`; Akte I +3 hoofdmomenten (*The tanks*, *The doorbell*, *Forty-six*, `talksX5.js`). Volgende: Akte II met *Fuchs handelt zelf*.

## Fase G: graphics (wens Sam, 7 dec), plek: stap 9 van de volgorde
Besluit: **three.js blijft** (Unity/Unreal/Godot draaien slecht of niet in Safari op iPhone; Babylon/PlayCanvas = alles herbouwen voor weinig winst). Winst halen uit licht, nabewerking en betere `.glb`-modellen. Per stap: screenshots vóór/na op vaste plekken (kantoor, Kollwitzplatz, Bernauer Straße, nacht/regen), bot I/II/III, en meten op 390×844.

- [x] **G1 + G2 LIVE (20 dec)**: lucht als lichtbron (`light.js`), TL/gloeilamp binnen, filmlook per Akte (`look.js`). Details `SPOREN.md` → spoor C.
- **G1 · Licht** (grootste winst, klein werk): HDRI-omgeving (Poly Haven, CC0) per dagdeel, ACES-tonemapping, nette sRGB-kleuren, zachtere schaduwen die de speler volgen. Binnenruimtes eigen lichtsetting (TL in het kantoor, gloeilamp thuis).
- **G2 · Nabewerking per Akte**: filmkorrel, vignet, kleurfilter als ORWO-film (1961 koel en hard, 1976 warm en verbleekt, 1989 grauw). Eén pass in de bestaande `postMat`, geen extra kosten.
- [x] **G3 LIVE (20 dec)**: Poly Haven (CC0) + eigen low-poly, per tijdvak en seizoen, historicus vooraf; zie `G3-OPZET.md`. Oorspronkelijk plan: **G3 · Straatmeubilair en voorwerpen** (`.glb`, CC0: Quaternius, Kenney; Sketchfab alleen met passende licentie): lantaarnpalen, bankjes, kiosk, Litfaßsäule, telefooncel, kartotheekkast, bandrecorder, RFT-televisie, Ikarus-bus. **Historicus-pass**: niets wat er in dat jaar niet stond.
- [x] **G4 · Figuren** (20 dec, `js/figs.js`): eigen figuren voor Kessler, Fuchs, Katrin, Thomas; postbode in Deutsche Post-uniform, Vopo, Pioniere per Akte; eigen hoofden op alle voetgangers. Basis Quaternius + `wardrobe.js` + `faces.js`.
- [x] **G5 · Gevels** (20 dec, `js/facades.js`): Altbau met grauwe pleister en kogelgaten van 1945, Plattenbau (WBS 70) met naden en loggia's in 3D; per Akte meer verval; Husemannstraße 1984–86 in de steigers, hersteld vanaf juni 1987; 1992 graffiti, schotels, steigers. Details `SPOREN.md` → spoor C.
- **G6 · Prestaties**: textures als KTX2, minder draw calls (samenvoegen), budget per scène; instelling *Graphics: high / low* voor oudere iPhones.

Volgorde: G1 + G2 samen (één stap), dan G3, G4, G5; G6 loopt mee bij elke stap.

---

## Nu: van scènes naar questlines

### Q3 Akte III hoofdlijn en zijlijnen (klaar)
- [x] V1–V7, zijlijnen Volunteers 4–6, Golden house number, Contract workers, bandopnames (`tapes`), epiloog.
- [x] Jouw rapport typen aan het eind van een maand (F3, maandrapport).
- [x] Morele keuzes onder tijdsdruk (*Papers, Please*) bij 7 oktober en 9 november 1989. Opzet `Q34-OPZET.md`. **Q3a** (7 oktober, de lijst): LIVE (14 dec, `main` 56d3284). **Q4a** (de shredder): LIVE (15 dec).
- [x] Aanpassen aan het beurtmodel F3 (via X1 en B3).

### Q4 Finale en epiloog
- [x] November 1989: de shredder (Q4a, LIVE 15 dec).
- [x] **Epiloog in 3D** (B4): leeszaal van het archief, 1992. Script klaar (`EPILOOG-WR.md`, `js/talks92.js`, writers' room 9 dec); 3D-leeszaal, rij op de trappen en het eindscherm per figuur nog bouwen.
- [x] Galerij van eindes en gevonden waarheden (**Q4b**, LIVE 15 dec).

---

## Fase W: de wereld groter (wens Sam, 7 dec)
Doel: meer om zelf te doen, buiten de missies om, zoals in GTA, maar alles per Akte historisch juist (historicus-pass per onderdeel, bronnen in `BRONNEN.md`). Humor droog, absurd en satirisch, nooit ten koste van slachtoffers.

### W1 · Een levende wijk
- [x] **W1a · dagritmes die je kunt zien (15 dec, LIVE)**: `js/residents.js`; bewoners lopen van deur naar deur volgens hun dagritme (vast vertrek per persoon, pauze-boodschap, vrije dagen), zelf opmerken (twee dagen dezelfde deur = gewoonte), te voet volgen (dagdeel, geen MP, 3D-schaduwen op de echte route), de Volunteers op hun bank en Pohl aan het raam. Opzet: `X4-W1-OPZET.md`.
- [x] **W1b · de straat leeft (15 dec, LIVE)**: acht soorten straatgebeurtenissen (`js/streetlife.js`), vier klusjes in 3D (`js/opschore.js`), de keuring en het gouden huisnummer, loopgrens tot over de Schönhauser Allee.
- [x] **W1c · losse eindjes (16 dec, LIVE)**: zeven gewoontes die niet kloppen, zelf te ontdekken, met gesprek en gevolg (`js/loose.js`, `js/talksL.js`).
- [x] Bewoners met dagritmes die je kunt leren, zichtbaar in 3D (wie met wie praat: W1c).
- [x] Zelf iets ontdekken zonder opdracht (W1c, `js/loose.js`; Q5, `js/frei.js`).
- [x] De vaste cast in de straat (Volunteers op hun bank, de teckel, Pohl aan het raam; gouden huisnummer in W1b).
- [x] Straatgebeurtenissen: een rij voor de winkel als er iets binnenkomt, Subbotnik, een verhuizing, een kapotte Trabant.

### W2 · Je eigen leven
- [x] **W2a · Thuis (18 dec, `fase-W2a`)**: de flat per tijdvak (moeder → Katrin → Katrin en Jens), de tafel per maand, avondeten als kort gesprek (`js/home.js`).
- [x] De Kneipe, de datsja, de volkstuin; Skat met vaste spelers. (W2c)
- [x] Tekorten als spel: ruilen, aansluiten in de rij, *Bückware*, de Trabant-wachtlijst (jaren), de telefoonaanvraag (W2b, 18 dec).
- [x] Werk en thuis drukken op elkaar (W2d, `js/clash.js`).

### W3 · Echte gevallen, tweede ronde
- [x] De tien uit `claude/akte-zijmissies-echt.md` (vier in F5/X3, de rest hier) en vier nieuwe: `js/echt.js` (22 dec, LIVE).

### W4 · Rollen en eindes
- [x] Tweede loopbaan: Abteilung M (post openen), de grens (Passkontrolle), of zelf IM worden. **LIVE 21 dec** (`W4-OPZET.md`)
- [x] Meer eindes uit dossier, familie, rang en wie over jou schreef.

### W5 · Het Westen
- [x] Dienstreizen naar West-Berlijn als missie (eigen sfeer, eigen risico, terugkomen of niet). (W5, `westreise.js`)

### W6 · Media zoals in GTA (televisie, radio, krant)
- [x] **Televisie thuis en in de Kneipe**, per Akte de echte zenders en formats, met gegenereerde afleveringen die per beurt anders zijn en reageren op wat jij deed:
  - DFF (Oost): *Aktuelle Kamera* (planvervulling, oogstcijfers, delegaties), *Der schwarze Kanal* (het Westen „ontmaskerd“), *Ein Kessel Buntes*, *Polizeiruf 110*, *Unser Sandmännchen*, *Tele-BZ*.
  - Westfernsehen (ARD/ZDF, in Berlijn te ontvangen): *Tagesschau*, reclame, het weer. Kijken is niet verboden, wel opvallend: de antenne op het dak wijst naar het Westen.
  - Afleveringen = fictieve inhoud in echte formats (fictieve namen, echte stijl); in het handboek staat wat echt is.
- [x] **Gegenereerde satire (wens Sam, 7 dec), zoals de parodiezenders in GTA.** Regel: zenders en programma's mogen verzonnen zijn (zoals Radio Mauerblick en Der Mauerspecht al zijn), maar waar ze over gaan klopt met de tijd (tekorten, Plan, Muur, Westpaket, Jugendweihe …) en de toon ook. Elke maand nieuw, uit bouwstenen: nieuws van de beurt, wat jij deed, mensen uit je wijk. Ideeën:
  - Oost (DFF-stijl): *Plan erfüllt!* (spelshow: raad het productiecijfer; het officiële getal stond al vast), *Kochen mit dem, was da ist* (kookshow met wat er die maand in de winkel lag), *Unser ABV* (sitcom over de wijkagent die alles weet en niets mag zeggen), reportage „voorbeeldige wijk“ (jouw straat, net na jouw arrestatie).
  - West: praatprogramma met „Oost-deskundigen“ die er nooit geweest zijn; reclame voor wat jij niet kunt kopen (Pohl hoort het door de muur).
  - Moppen: echte DDR-fluistermoppen (*Flüsterwitze*), met bron.
  - Alles fictief gemarkeerd in het handboek; historicus-pass op de onderwerpen, niet op de verzonnen titels.
- [x] **Radio**: DT64, Radio DDR, RIAS en SFB uit het Westen; muziek en presentatoren per Akte (zonder echte songteksten).
- [x] **Krant**: *Neues Deutschland* en *Berliner Zeitung* met de nieuwsregels per beurt; je eigen operatie soms als drie regels op pagina 6.
- [x] Kino: een echte film van die tijd kijken (wens 6 dec). **W6c LIVE 21 dec**: `js/kino.js`, Colosseum + Kino International.
- [x] Verzamelbaar: *Mosaik*-strips, ansichtkaarten, insignes, je eigen medailles. **W6d LIVE 21 dec** (geen Ampelmännchen-kaarten: dat souvenir bestaat pas sinds 1996).

---

## Fase L: lange adem (roguelite, wens Sam, 7 dec)
Doel: lang leuk blijven doordat elke run een ander leven is, een mysterie over runs heen, en gevolgen die terugkomen. **Harde regel: de geschiedenis is vast** (Muur, Biermann, 7 oktober, 9 november). Alleen jouw leven en de mensen om je heen zijn per run anders. Geen „dood en opnieuw“: een run eindigt met een einde (overplaatsing, arrestatie, overlopen, 1989) en dat einde telt mee.

### L1 · Elke run een ander leven (LIVE 21 dec, `L1-OPZET.md`)
- [x] Willekeurige start: achtergrond (arbeiderskind, partijfamilie, oom in het Westen …), familie, eerste chef, een eigen geheim (tante in Hamburg, een vroeg gedicht). Opent andere deuren en wantrouwen.
- [x] Willekeurige cast als kern: mol, wie over jou schrijft, wie in de tunnel sterft, welke buren IM zijn (deels al zo).
- [x] Stapel gebeurtenissen en zijmissies per maand: je trekt er een paar, geen twee jaren gelijk.
- [x] Geen terugdraaien binnen een run (maandrapport en arrestaties blijven staan).

### L2 · Het archief als meta-spel (LIVE 22 dec)
- [x] Na elke run de leeszaal (1992, Q4): wat je ontdekt, gaat op een bord met waarheden over alle runs heen (*Outer Wilds*, *Obra Dinn*). Pas na 5–10 runs het hele plaatje.
- [x] Een ontdekte waarheid gaat mee als „vermoeden“ dat je in de volgende run kunt testen.
- [x] Eindscherm: je loopbaan samengevat in DDR-ambtenarentaal.

### L3 · Ontgrendelen (LIVE 22 dec)
- [x] Nieuwe achtergronden, rollen (Abteilung M, grens, IM; zie W4) en startpunten (beginnen in Akte II of III).
- [x] Eigenschappen als relikwieën, elk met een nadeel (*Darkest Dungeon*): partijboek van je vader, een Westtante, Kesslers Dymo-tang …
- [x] Kaderakte over runs heen: rangen geven een paar extra startkeuzes, geen kracht.

### L4 · Builds en het spel dat jou kent (LIVE 22 dec)
- [x] Speelstijlen: carrière-officier (Plan, rang), beschermer (weglaten, waarschuwen, verdenking managen), overloper (contact in het Westen, weg vóór november 1989).
- [x] IM's als „deck“: elk IM een eigen effect en risico.
- [x] Kessler en Fuchs onthouden je gewoontes („Je laat altijd de kerk weg“); te herkenbaar patroon = verdenking.

### L5 · Gevolgen over jaren (LIVE 22 dec)
- [x] Wie je in 1962 liet lopen of liet oppakken, komt in 1976 of 1989 terug (bij de demonstratie, in het archief).
- [x] Koppeling Berlin Metro Life (Q7): iemand die je verraadde, leest in 2026 je naam (`js/b26.js`, 20 dec).
- [x] Epiloog 1990–1992: Gauck-Behörde, buren lezen hun dossier, een sollicitatie waar iemand je naam herkent.

### L6 · Moeilijkheid en uitdagingen (LIVE 22 dec)
- [x] Heat-niveaus zoals *Hades* (strengere chef, minder manpower, Fuchs eerder op je spoor); hogere niveaus geven nieuwe eindes of archiefstukken. Bouwt voort op de bestaande `mods`.
- [x] Uitdagingen: 1961–1989 zonder arrestatie; elk Plan alleen met verzonnen cijfers; Katrin merkt nooit iets.
- [x] Daily Akte uitbreiden: één echt geval per dag, voor iedereen gelijk, met een korte uitslag.
- Anders gebouwd dan hierboven staat: hogere zwaarte opent zes archiefstukken (geen nieuwe eindes); „elk Plan met verzonnen cijfers“ = elk Plan gehaald met minstens één verzonnen resultaat; het partijboek (L3) is van je grootvader, omdat je vader per leven verschilt, en de Westtante werd een nummer bij RIAS.

### Verhaal 3.0 (LIVE 22 dec)
- [x] Nieuwe bijbel `VERHAAL-3.md`: één kernvraag, canon van de nacht, vier doden met een gezicht vooraf.
- [x] Alle gesprekken van de hoofdlijn herschreven (Akte I, II, III, 1992), plus de bogen, collega's, volunteers en Einsätze.
- [x] Drie nieuwe scènes tussen de Aktes; gebeurtenissen, missieteksten, nachtverslag, eindscherm en bord gelijkgetrokken.
- [x] Eindredactie door drie lezers op alle gesprekken.
- [ ] Eén keer helemaal uitspelen (niet getest, wens Sam).

### Verschlusssachen · zeven kurieuze gevallen (LIVE 22 dec)
- [x] Lipsi, luidsprekeroorlog, Skatgericht, het Cubaanse eiland, de gebarentaal, het computerspel, het verkleedfeest: elk met een eigen spelvorm (`js/kurspel.js`, `js/kuriosa.js`).
- [x] Vitrine in december 1992: de kaartjes verbeteren, en de envelop zonder naam.
- [x] Vijf nieuwe echte gevallen voor de Daily Akte (31 in totaal).
- [ ] Uitspelen (niet getest, wens Sam).

### Knopgeluid, de goede dag en nieuwe films (LIVE 22 dec)
- [x] Zachte tik in plaats van de stempelklap; kaartjes, bijopdrachten en post op hun eigen datum; nieuwe film voor een arrestatie en voor 9 november.

### M1 · Naloop van fase L (voorstel, 22 dec)
- [ ] Wat Sam op zijn iPhone en iPad tegenkomt.
- [ ] Balans: de negen voorwaarden, 12 strepen, start in Akte II en III, hoeveelheid post door gewoontes en IM's.
- [ ] Tweede lezer over de nieuwe teksten en de 31 echte gevallen.

---

### Q5 Vrijheid buiten het boekje
- [x] (20 dec, `js/frei.js`) Zelf handelen zonder opdracht: West-radio, smokkelen, iemand beschermen, verraden, overlopen. De geschiedenis blijft vast als ankerpunten. (Overlapt met W1–W5.)

### Q6 Gezichten, stemmen, geluid
- [x] (20 dec, `js/faces.js`) Eigen low-poly hoofden voor ±35 castleden, ouder per Akte (grijs, dunner haar, bril, rimpels); in portretten en in de 3D-scènes van gesprekken.
- [x] (20 dec) Gebrabbel per figuur (standaard) + browserstem voor Kessler, Thomas, Katrin, Fuchs en Pohl (Help › Voices).
- [x] (20 dec, `js/music.js`) Muziek per Akte (koper · folk/jazz · synthesizer · klokjes 1992 · puls bij 3D-acties · titel), omgeving per plek (wijk, kantoor, binnen), voetstappen, menugeluiden. Help › Music.
- [x] Gezichten ook op de wandelaars in de wijk (`residentFace`, `anonFace` in `figs.js`, 22 dec nagekeken). Een eigen stem per bijfiguur is er niet; het gebrabbel verschilt per figuur.

### Q7 Koppeling Berlin Metro Life
- [x] Kant Akte (20 dec): eindscherm *Berlin, 2026* (archief Lichtenberg, U5 Magdalenenstraße, U8 onder de Alex) + save-code, formaat in `KOPPELING.md`.
- [ ] Kant Berlin Metro Life: code inlezen bij het archief, dezelfde mensen in 2026, spookstations op de U8 (niet in dit spoor; besluit Sam 20 dec).

### Q8 Techniek
- [x] Prestaties op oudere iPhones (G6), PWA met app-icoon (19 dec). Niet gemeten op een echt toestel.
- [x] (G3, G4) Modellen: kartotheekkast, bandrecorder, televisie (RFT), radio, Kessler/Fuchs/Katrin/Jens als eigen figuren, Ikarus-bus.
- [x] (19 dec, nagekeken 22 dec) Nazorg: Brandt is vaak de mol (pool 28–35 jaar te klein), Hochbahn zonder treinen, labels stadsplan overlappen bij ver uitzoomen, tram van bovenaf controleren, Trabant-boodschap niet era-gebonden.
- [x] (opgelost in `hands.js`) Map-hotspot op het bureau: handanimatie `openFile` kan blijven hangen (gezien in de headless test); F4 heeft een vangnet van 1,6 s, oorzaak nog uitzoeken.

### Q9 Balans (als laatste)
- [x] Moeilijkheid, kansen, meters, XP-tempo, aantal MP per beurt (21 dec, `js/balance.js`, gemeten met `tools/bot/balans.mjs`).
- [x] Moeilijkheidsgraden (*Quiet posting / Normal duty / Under observation*) en een vrije modus zonder hoofdlijn (*Free service*).

---

## Geparkeerd
- 1950-modus (Aufbau 1950–1983): gebouwd en op 4 dec teruggedraaid, commits `736a35a`, `ca4936a`, `7e1674b`.
- Zelf microfoons plaatsen: past niet bij een bureau-officier; Abteilung 26 aansturen via de telefoon.
- Multiplayer (7 dec): past niet bij de kern. Eventueel later: einde vergelijken met andere spelers, of je eindsave als dossier in het spel van een ander.

## Sporen 19 dec middag (live)
- [x] **A · Apparaat**: collega's Lüdke/Dörre/Matthes/Kleist, Dienstbesprechung, partijvergaderingen en Parteiverfahren, ruilen van resultaten, *Der Bericht*, Beurteilungen (`apparat.js`, `talksA.js`).
- [x] **B · X5 Akte I** (zie X5).
- [x] **C · W5b**: Kreuzberg en de Muur van de westkant (`kreuzberg.js`), 1992 vrij naar Zoo en Kreuzberg.

## Fase E · kwaliteit (21 dec)
- [x] E1 keuring · [x] E2 regie en openingsfilms · [x] E3 interface als voorwerpen · [x] E4 uitrol per Akte, woning · [x] E5 graphics en stadsplan
- [x] E6 vervalt (Sam test zelf): speeltest op de iPhone (snelheid, leesbaarheid, geluid, balans)
- [x] E7 binnenruimtes en verre plekken op hetzelfde niveau (22 dec; ook grenspoorten, stadsplan en wijkkaart)

