# AKTE · sporen (parallel werken)

Elk spoor schrijft alleen in zijn eigen blok. Zie `PLAN.md` → *Parallel werken* voor de regels. Projectkopie: `claude/akte-sporen.md`.

## Spoor A · Fundament
- Status: nog niet begonnen. Volgende fase: **6c controlechat** (zie `PLAN.md` → *Fase 6c*), plus voorbijgangers: iedereen aanspreekbaar (anoniem = korte regel over de wijk, soms roddel, niet in de kartotheek) én een merkje bij bewoners als je dichtbij bent.

## Spoor B · Verhaal
- Status (18 dec): **6c redactie, deel 1 (epiloog) klaar** op branch `B-6c` (niet in `main`): redacteur + historicus over `talks92.js`, 47 regels vervangen, 3 geschrapt; Behörde → officier van justitie bij Fuchs; zwarte balken, formulier en Kessler = Hauptmann in 1962 rechtgezet. Test `b1.mjs` CH=4 alle drie paden: geen fouten. Wacht op akkoord Sam voor live.
- Volgende fase: **6c redactie, deel 2: Akte I** (`talks.js`, `talks1.js`, `talksS1.js`, `schere*`, `lamp61`/`cross62`), daarna deel 3 Akte II, deel 4 Akte III + D2d (`net.js`, `vorlauf.js`, `netctl.js`). Werkwijze: `node tools/lines.mjs out <bestand>` → agents `ak-redacteur` + `ak-historicus` parallel, vervangregels in `<nr> <t|say|r> tekst`-formaat → `lines.mjs in` → `b1.mjs` alle paden.

## Spoor C · Stad
- Status: nog niet begonnen. Volgende fase: **6b X4e**: tram en S-Bahn als rit, Pankow (Majakowskiring, Schloss Schönhausen van buiten), Weißensee. Patroon: `X4-W1-OPZET.md` → *Stand X4c + X4d* (bouwfunctie met `kit()`, blok in `FAR`, `SIGHTS[dest]`, id in `AWAY` + minikaart).

## Spoor D · Media
- Status: wacht tot A of B rust.
