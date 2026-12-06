# Roadmap

Opgeschoond op 6 dec 2026. Richting: `claude/akte-visie.md`. Schrijfregels: `claude/akte-schrijfbijbel.md`. Hoofdlijn Akte I: `claude/akte-tunnel-akte1.md`. Gecontroleerde feiten en bronnen: `BRONNEN.md`.

Werkwijze: elke fase een eigen branch, daarna `--ff-only` in `main`. `main` is altijd speelbaar. Elke push naar `main` gaat live op Vercel (alleen de hoofdlink).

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

Details van de oude fases staan in de git-geschiedenis van dit bestand (commit `c1f3017`).

---

## Nu: van scènes naar questlines

### Q0 Fundament: Dienstbuch en quest-motor — KLAAR (7 dec 2026)
- [ ] Quest-motor: `QUESTS` met stappen, voorwaarden, vlaggen, doel in de wereld (gebouw, persoon, tijdstip) en afloop. Oude `STORY`-scènes worden stappen van een quest.
- [ ] **Dienstbuch** op het bureau: tabbladen *Auftrag* / *Nebenvorgänge* / *Erledigt*; één Vorgang volgen = gele wijzer + minikaart (`world.pointer`).
- [ ] 3D-acties als queststap: *ga naar*, *volg* (schaduwen zonder gezien te worden), *luister af* (bestaande minigame), *zoek* (voorwerp in een binnenruimte), *geef af* (dode brievenbus, envelop).
- [ ] 5g-3: Files/Family en `resultSheet` als kaartjes.
- [ ] „Eigen dossier“-bord in je kantoorla: aanwijzingen over wie over jou schrijft (`S.own`), alleen wat je echt gezien hebt.

### Q1 Proefstuk: Akte I „Akte Tunnel“ — KLAAR (7 dec 2026)
- [ ] Hoofdlijn Akte I bouwen volgens `claude/akte-tunnel-akte1.md` (6 quests, tunnelnacht, dode per save, vier dossierkandidaten met aanwijzingen).
- [ ] Nieuwe personages: Gerd Mahlow, Ilse Brenner, Bernd Kalinke, Uffz. Achim Lenz (fictief, met vaste stem en geheimen per seed).
- [ ] Terminologie Akte I: GI/GHI/GM in plaats van IM; Grepo/Grenztruppen; overige punten uit de historicus-pass.
- [ ] Thomas' straf in 1961 naar acht maanden, bezoekuur naar januari 1962 (zodat hij in 1962 in de tunnelgroep kan zitten).
- [ ] Twee serieuze en twee grappige zijlijnen voor Akte I (opzet eerst, zelfde werkwijze).
- [ ] Speltest: drie runs met verschillende seeds, check de criteria uit de visie.

### Q2 Akte II hoofdlijn en zijlijnen
- [ ] Het kind van de dode zoekt de waarheid; Thomas en de Biermann-petitie (broer of staat).
- [ ] Dossierkandidaten: tweede ronde aanwijzingen.
- [ ] Mol „Rimbaud“ omzetten naar een zijlijn in het Dienstbuch.
- [ ] Zijlijnen Akte II (o.a. Kessler en zijn zus, Kaffee-Mix, Brandts flat).

### Q3 Akte III hoofdlijn en zijlijnen
- [ ] Fuchs vindt het tunneldossier van 1962; wat erin staat, hangt af van wat jij toen schreef.
- [ ] **Bandopnames doorzoeken** (*Her Story*): transcripties op trefwoord, ook voor het eigen dossier en de mol.
- [ ] **Jouw rapport typen** aan het eind van een beurt: wat je weglaat, beschermt mensen en verhoogt de verdenking.
- [ ] Morele keuzes onder tijdsdruk (*Papers, Please*) bij 7 oktober en 9 november 1989.
- [ ] Zijlijnen Akte III.

### Q4 Finale en epiloog
- [ ] November 1989: welke dossiers vernietig je (bestaat, koppelen aan de hoofdlijn).
- [ ] **Epiloog in 3D**: leeszaal van het archief, 1992. Je leest wat er over je geschreven is, en door wie. Onthullingsscène per dossierkandidaat.
- [ ] Galerij van eindes en gevonden waarheden.

### Q5 Vrijheid buiten het boekje
- [ ] Zelf handelen zonder opdracht: West-radio, smokkelen, iemand beschermen, verraden, overlopen. De geschiedenis blijft vast als ankerpunten.

### Q6 Gezichten, stemmen, geluid
- [ ] Portretten in één stijl voor de hoofdpersonages, ouder per Akte.
- [ ] Een paar ingesproken zinnen of goede TTS (Kessler, Thomas, Katrin, Fuchs, Pohl eerst).
- [ ] Muziek per Akte (1961 kil koper, 1976 folk en jazz, 1989 synthesizer); geluid tram, regen, voetstappen.
- [ ] Thuis als eigen 3D-scène (Katrin, Thomas, later Jens).

### Q7 Koppeling Berlin Metro Life
- [ ] Archief Lichtenberg (U5 Magdalenenstraße) als poort, dezelfde mensen 35 jaar later via een save-code, spookstations op de U8.

### Q8 Techniek
- [ ] Prestaties op oudere iPhones, PWA met app-icoon.
- [ ] Modellen: kartotheekkast, bandrecorder, Kessler/Fuchs/Katrin/Jens als eigen figuren, Ikarus-bus.
- [ ] Nazorg: Brandt is vaak de mol (pool 28–35 jaar te klein), Hochbahn zonder treinen, labels stadsplan overlappen bij ver uitzoomen, tram van bovenaf controleren.

### Q9 Balans (als laatste)
- [ ] Moeilijkheid, kansen, meters, XP-tempo, aantal MP per beurt.
- [ ] Moeilijkheidsgraden en een vrije modus zonder verhaal.
- [ ] Pas na Q1–Q4: balanceren op een spel dat nog verandert, is dubbel werk.

---

## Geparkeerd
- 1950-modus (Aufbau 1950–1983): gebouwd en op 4 dec teruggedraaid, commits `736a35a`, `ca4936a`, `7e1674b`.
- Zelf microfoons plaatsen: past niet bij een bureau-officier; Abteilung 26 aansturen via de telefoon.
