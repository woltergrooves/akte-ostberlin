# W6 · media (spoor D)

Projectkopie: `claude/akte-w6-opzet.md`. Spoor D raakt vooral eigen bestanden (`js/media*.js`); `world.js` niet.

## Doel
De media van de tijd als iets wat je zelf aanzet: wat er die avond op is, met wie je kijkt, en wat het kost als het van de andere kant komt. Echte formats per tijdvak (titel, zender, dag, ruwe tijd), met inhoud die het spel zelf maakt uit maand en stand. Geen songteksten, geen citaten van echte presentatoren.

## Fases
- **W6a · televisie en radio thuis** (gedaan, zie *Stand W6a*).
- **W6b · de krant**: *Neues Deutschland* (en *Berliner Zeitung*, *BZ am Abend*) op kantoor en thuis; je eigen operatie op pagina 6 als „waakzaamheid van de bevolking“; wat er níet in staat naast wat de Westzender zei; 1992 *Berliner Zeitung* en *Bild* met de Stasi-dossiers. Vervangt `newspaperTap` (`interior.js`) via een haakje.
- **W6c · Kino**: een avond in het Colosseum (Schönhauser Allee, al in de wijk) of het Kino International (KMA): echte films van het tijdvak (DEFA, Sovjet, een enkele uit het Westen), met wie je gaat, wie je ziet, en een verboden film (*Spur der Steine* 1966: in Akte II/III alleen als gerucht).

## Stand W6a (20 dec, branch `D-W6a`)
- `js/media.js` (motor) en `js/mediadata.js` (programma's per tijdvak). Lui in `S.media`, geen saveversie.
- Tik thuis (eigen flat) op de **televisie** of de **radio** → gids van nu: per zender hoogstens drie programma's (radio: wat er loopt), per tijdvak, weekdag (`wd`) en dagdeel (`part`), met jaargrenzen (`y0`/`y1`) en ritme (`every`: alleen in elke n-de kalenderweek; Kessel Buntes, Wetten, Polizeiruf, Prisma, Dalli Dalli, Kennzeichen D zijn niet wekelijks). Overdag: testbeeld of schooltelevisie; 's nachts Oost: Sendeschluss.
- Zenders: Akte I DFF + ARD · Akte II/III DDR 1, DDR 2, ARD, ZDF · 1992 ARD, ZDF, ORB, RTL plus. Radio: Berliner Rundfunk, Radio DDR, Jugendstudio DT64, RIAS, SFB, Radio Mauerblick (fictief, bestond al).
- **Oost kijken**: familieprogramma's (`fam`: Sandmännchen, Kessel Buntes, Polizeiruf, Lindenstraße, Wetten, Dalli Dalli, Dallas, Der Preis ist heiß) geven Gezin +1, één keer per kalenderweek; DT64 met Jens (Akte III) ook. *Der schwarze Kanal* (maandag, tot 1989): Gunst +1, één keer per maand. Eén programma per dagdeel.
- **West** (vóór 1992 verboden): via `frei.westTune(tv, show, cb)` (Q5-regels: één keer per dag, Geweten +1 per maand, kans dat het gehoord wordt). **Lek**: staat jouw operatie deze maand in de satire (`S.clips[key].leak`), dan zie je het op Tagesschau/heute/Kennzeichen D/RIAS/Mauerblick (`S.media.leak[key]`).
- **1992**: alles mag, geen risico; nieuws over de Gauck-Behörde en de Treuhand, Sandmännchen op ORB.
- Inhoud gegenereerd: Aktuelle Kamera met jouw resultaten („vigilance of working people“), Der schwarze Kanal, Prisma, Polizeiruf (Hauptmann Fuchs), Kessel, Sandmann (voertuig + verhaal; Akte I eigen verhaaltjes), Wetten, DT64, Insulaner (RIAS-cabaret, Akte I).
- Haakjes: `interior.js` (eigen flat: `mediaHome(key)` vóór `homeFrei`), `frei.js` (`westTune`). CSS: blok *spoor D · W6a* onderaan `style.css` (tv-scherm, radioschaal).
- Historicus + redacteur (één sonnet-agent) verwerkt; bronnen en wat **niet** bevestigd is: `BRONNEN.md` → *Spoor D · W6a*.
- Test: `node tools/bot/media.mjs` (MEDIA OK, ook in `all.sh`).
- Regels voor nieuwe code: **nieuw programma** = één regel in `TV_EVE` of `RADIO` (`mediadata.js`) + een `case` in `body()` (`media.js`); **nieuwe zender** = regel in `TV_CH`/`RADIO_CH` (+ `WEST_CH` als hij verboden is).
- Niet gedaan: tv-beeld in 3D (raakt `interiors.js`/`world.js`; later in G), kantoorradio (`radioTap`) blijft zoals hij was.

## Stand W6b (21 dec, branch `D-W6b`)
- `js/paper.js` (motor) en `js/paperdata.js` (kranten, koppen, advertenties, pagina 6, 1992). Lui in `S.paper` (`cuts`, `cutT`, `tin`), geen saveversie.
- **Kantoor**: de krant op het bureau (`newspaperTap` in `interior.js` roept nu `readPaper("office")`; de oude tekst blijft als terugval): *Neues Deutschland* en de *Berliner Zeitung* (tabs). Pagina 1 = de ND-/AK-regel van de maand (`turn().news`), op een paar dagen een eigen kop vanaf de echte datum (`ND_MONTH`: 14-8-61, 25-1-62, 24-4-76, 19-5-76, 7-10-89), anders een kop per tijdvak. Feestdag en *Handbook* blijven.
- **Thuis**: nieuwe hotspot *Newspaper* (opgevouwen krant op de bank, `s_paper`, `interiors.js`): 's ochtends de *Berliner Zeitung*, 's avonds *BZ am Abend* met kleine advertenties (woningruil, onderdelen, kennismaking) en *Television tonight* uit de gids van W6a.
- **Pagina 6 · From the capital**: staat er deze maand iets van jou in `S.wk` (arrestatie, opgeloste zaak, verkeerde dader), dan staat het erin als „waakzaamheid van de bewoners“, met initiaal en leeftijd; bij een verkeerde dader weet alleen jij het. Anders een gewoon wijkberichtje. *Cut out page six*: één knipsel per maand (`S.paper.cuts`).
- **Not in the paper**: Zersetzung en microfoons staan er nooit in. Heb je deze maand naar de andere kant geluisterd (`frei.radio.m`) of je eigen lek gezien (`media.leak`), dan staat ernaast wat RIAS/ARD zei; anders: je weet niet wat er ontbreekt.
- **1992**: *Berliner Zeitung* (nieuwe eigenaars), *Berliner Kurier* (de oude BZ am Abend), *Bild* (Berlijnse editie) met de dossiers. Heb je knipsels: **de koektrommel** op de kleerkast: aan Katrin laten zien (Gezin −2, Geweten +3), verbranden (Geweten −2) of het deksel erop. Regel *Page six* op het eindscherm (`paperLines`).
- CSS: blok *spoor D · W6b* onderaan `style.css` (krantenpapier, kop, pagina 6 rood omlijnd, Bild).
- Test: `node tools/bot/paper.mjs` (PAPER OK, ook in `all.sh`).
- Regels voor nieuwe code: **nieuwe krant** = regel in `PAPERS[office|home][era]` + inhoud in `build()`; **nieuwe kop per maand** = regel in `ND_MONTH` (`[vanaf dag, kop]`); **nieuw soort eigen werk op pagina 6** = sleutel in `S.wk` (via `deed()`) + tekst in `P6` en een tak in `yourDeed()`.
- Niet gedaan: West-kranten op kantoor (dat is *Asservate*, Q5); de krant in 3D lezen.
