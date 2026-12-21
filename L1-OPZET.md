# L1 · Elke run een ander leven (spoor C, 21 dec)

Harde regel: de geschiedenis en de hoofdlijn liggen vast. Alleen jouw leven en de mensen om je heen verschillen per run.

## Wat vast blijft (canon)
Je vader was spoorman (foto van 1938), je moeder leeft in Akte I, Thomas is je broer, je woont op Kollwitzstraße 12, Kessler is je chef. „Eerste chef“ uit de ROADMAP is daarom wie je in je eerste jaar **opleidde**, vóór Kessler.

## Wat per leven verschilt
- **Herkomst** (`ORIGIN`, 5): Railwayman's son · Comrade's son · An uncle in Duisburg · The striker's son · The boy from the choir. Andere beginstand, andere mensen praten makkelijker (of stroever), één kaartje per Akte, een slotregel.
- **Opleider** (`TRAINER`, 4): Reimann (verhoor), Sydow (observatie), Banse (techniek), Tiede (overreden). Eén gratis vaardigheid; hij komt in Akte II terug.
- **Vraag 19** (`SECRET`, 4): een tante in Hamburg · twee minuten stilte in 1956 · een steen in 1953 · het speldje van je vader. Eerste scherm van een nieuw spel: *Write it down* (Gunst −4, Kessler maakt er in Akte I één keer gebruik van, daarna rust) of *Leave the line empty* (komt in elke Akte terug, telkens duurder om nog op te biechten).
- **Buren** (`nb`, 1–3): berichten al voor de Kriminalpolizei of een andere afdeling. Merkbaar via Abteilung XII (Vorlauf), bij een arrestatie (Gunst −4), bij waarschuwen (*Off the record*), en op het eindscherm.
- **Stapel zijmissies** (`PILE`): per Akte 1 / 2 / 2 groepen in de la; wat in de la lag, komt het volgende leven zeker. Altijd minstens één reis naar het Westen. *Adenauer* en *The telephone* kunnen een maand schuiven. De rest heeft een datum in de tekst en schuift niet.
- **Stapel kaartjes** (`DECK`, `plan`): 10 losse kaartjes voor Akte I en II (die hadden er geen), hoogstens één per maand. In Akte III gaan de bestaande losse kaartjes die je vorige keer niet zag voor.
- **Schrijver, mol, tunnelkant**: `pickSeed` zoekt een zaadje waarbij herkomst, opleider, geheim, schrijver en tunnelkant (even/oneven) anders zijn dan in het vorige leven.

## Niets terugdraaien
Ingezette manpower, het maandrapport, de lopende zaak en de jaarbeoordeling zijn meteen bewaard; na herladen krijg je ze niet opnieuw.

## Techniek
`js/leven.js` + `js/levendata.js`. `S.leven` (oude saves hebben hem niet: daar verandert niets), geen saveversie. `akte-lives-v1` in `localStorage`: laatste zes levens (zaadje, herkomst, geheim, opleider, schrijver, la, geziene kaartjes); bruikbaar voor L2.
- Nieuw los kaartje = blok in `DECK[1|2]` met `at` (maanden), tekst ≤ 320 tekens, drie keuzes. `l` = regel in de vragenlijst.
- Nieuwe herkomst = blok in `ORIGIN` met drie kaartjes; past een geheim er niet bij: `not` in `SECRET`.
- Een zijmissie uit de stapel kunnen halen = groep in `PILE`; `dueFrom(d)` is overal de begindatum, niet `d.from`.
- Test: `node tools/bot/leven.mjs` (100 levens, alle 45 kaartjes met alle keuzes, alle maanden, oude save).
