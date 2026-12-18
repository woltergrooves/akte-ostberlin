# AKTE · sporen (parallel werken)

Elk spoor schrijft alleen in zijn eigen blok. Zie `PLAN.md` → *Parallel werken* voor de regels. Projectkopie: `claude/akte-sporen.md`.

## Spoor A · Fundament
- **6c controlechat** (18 dec, branch `A-6c`, NIET in `main`, wacht op akkoord Sam):
  - **Mysterietest** `node tools/mystery.mjs [--all]`: leest alle gesprekken + zoek/bandspellen en geeft per schrijver (Katrin, Kessler, Pohl, Gerd) wat altijd komt en wat te missen is. Uitkomst: alle vier te raden; de drie typemachineproeven + de doorslag staan altijd op een verplichte knoop van de hoofdlijn. Enige gat: een proef kwam alleen in het notitieboek als je op *Notieren* tikte. **Opgelost**: notities met sleutel `s…` (proeven) worden nu altijd bewaard (*Sample kept*), `talk.js`.
  - **Speeltijdteller** `js/playtime.js` (onzichtbaar): `S.play[akte][soort]` in seconden + over alle spellen in `localStorage` `akte-play-v1`. Soorten: ops, talk, card, book, trip, inside, office, district. Telt niet bij verborgen tabblad, titelscherm, einde of 90 s niets aangeraakt. Console: `aktePlay()` / `aktePlay(true)`.
  - **Oude saves en overgangen** `node tools/bot/save6c.mjs old|jump|all`: per Akte saves v0/v2/v3 zonder latere velden → herladen, Continue, alle tabs, 2× End the day: OK. Overgang I→II→III→1992: keeper, notities en speeltijd blijven, rolletjes gaan leeg (`enterChapter`). Fout gevonden en hersteld: `loose.js` `going` crashte zonder `S.loose`.
  - **Bruiloftsjaar**: tussenstuk Akte II „Married Katrin in February 1962“ (was 1966), foto Ahlbeck „honeymoon, 1962“ in `interior.js` (was 1974).
  - **Fotolab** (`opsphoto.js`): je eigen scherpe missiefoto's (`castpic`, `m25ball`, `m25back`, elke fotostap) komen als rolletje in de donkere kamer (`S.films`, `filmIn` vanuit `qengine.questMeasure`); ontwikkelen = Lichtbild in de post, XP, Gunst +1. **De afdruk van 1962** (bureau-item, één keer, Akte II/III, alleen met `photoKept`, half dagdeel, `S.lab62`): vier details, je vergroot er twee; zaadje in elke save, bevestiging alleen bij de echte schrijver (licht = Gerd, knijperdeuk = Kessler, tram in het glas = Pohl, achterkant = doorslag met scheve/rechte „e“). Notities `n62p_*`.
  - **Skatspelers in de wijk** (`weekend.js` `skatHello`/`skatMate`): op straat met naam, groeten je naar hoe de tafel ging (nog niet gespeeld / vertrouwen / „Write it up“ → kijken weg).
  - **Voorbijgangers** (`js/passers.js`): onbekenden zeggen een regel over de wijk per tijdvak (I, II, III, 1992), soms een roddel over een echte bewoner (Westpakete, kerk, drank, Eingaben, werk; nooit strafbaar), niet in de kartotheek; kicker „gossip, not evidence“. Bewoners die je nog niet kent krijgen binnen 4 m een licht merkje met hun huis (`ui.js` `tag`, `world.js` label `nm unk`).
  - Test: `node tools/mystery.mjs` (MYSTERY OK), `node tools/bot/save6c.mjs` (SAVE6C OK), `node tools/bot/a6c.mjs` (A6C OK).
- Volgende fase na 6c: **kleine nazorg** (zie `PLAN.md`), daarna Q8 techniek.

## Spoor B · Verhaal
- Status (18 dec): **6c redactie, deel 1 (epiloog) klaar** op branch `B-6c` (niet in `main`): redacteur + historicus over `talks92.js`, 47 regels vervangen, 3 geschrapt; Behörde → officier van justitie bij Fuchs; zwarte balken, formulier en Kessler = Hauptmann in 1962 rechtgezet. Test `b1.mjs` CH=4 alle drie paden: geen fouten. Wacht op akkoord Sam voor live.
- Volgende fase: **6c redactie, deel 2: Akte I** (`talks.js`, `talks1.js`, `talksS1.js`, `schere*`, `lamp61`/`cross62`), daarna deel 3 Akte II, deel 4 Akte III + D2d (`net.js`, `vorlauf.js`, `netctl.js`). Werkwijze: `node tools/lines.mjs out <bestand>` → agents `ak-redacteur` + `ak-historicus` parallel, vervangregels in `<nr> <t|say|r> tekst`-formaat → `lines.mjs in` → `b1.mjs` alle paden.

## Spoor C · Stad
- Status: **6b X4e klaar op branch `C-6b`** (18 dec), wacht op akkoord Sam om live te zetten. Tram (halte in de wijk, tram stopt en wacht), S-Bahn via Schönhauser Allee, Pankow (Majakowskiring, Schloss Schönhausen van buiten, Panke), Weißensee (meer, Strandbad, kiosk, joodse begraafplaats). Details: `X4-W1-OPZET.md` → *Stand X4e*; bronnen `BRONNEN.md` → X4e. Nog geen redacteur-agent op de teksten.
- Volgende fase: **6b · de eigen Trabant** (zodra de wachtlijst uit W2b er een geeft, Akte III; rijden in de wijk en naar de plekken).

## Spoor D · Media
- Status: wacht tot A of B rust.
