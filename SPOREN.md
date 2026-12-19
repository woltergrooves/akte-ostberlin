# AKTE · sporen (parallel werken)

**Werkwijze (wens Sam 19 dec): een spoorchat doet een hele fase in één keer, niet in delen; is de fase klaar en is er ruimte, dan meteen door met de volgende fase van hetzelfde spoor.** Elk spoor schrijft alleen in zijn eigen blok. Zie `PLAN.md` → *Parallel werken* voor de regels. Projectkopie: `claude/akte-sporen.md`.

## Spoor A · Fundament
- **6c controlechat LIVE** (19 dec, `main` b8d2dce, Vercel READY, samen met B-6c en C-6b):
  - **Mysterietest** `node tools/mystery.mjs [--all]`: leest alle gesprekken + zoek/bandspellen en geeft per schrijver (Katrin, Kessler, Pohl, Gerd) wat altijd komt en wat te missen is. Uitkomst: alle vier te raden; de drie typemachineproeven + de doorslag staan altijd op een verplichte knoop van de hoofdlijn. Enige gat: een proef kwam alleen in het notitieboek als je op *Notieren* tikte. **Opgelost**: notities met sleutel `s…` (proeven) worden nu altijd bewaard (*Sample kept*), `talk.js`.
  - **Speeltijdteller** `js/playtime.js` (onzichtbaar): `S.play[akte][soort]` in seconden + over alle spellen in `localStorage` `akte-play-v1`. Soorten: ops, talk, card, book, trip, inside, office, district. Telt niet bij verborgen tabblad, titelscherm, einde of 90 s niets aangeraakt. Console: `aktePlay()` / `aktePlay(true)`.
  - **Oude saves en overgangen** `node tools/bot/save6c.mjs old|jump|all`: per Akte saves v0/v2/v3 zonder latere velden → herladen, Continue, alle tabs, 2× End the day: OK. Overgang I→II→III→1992: keeper, notities en speeltijd blijven, rolletjes gaan leeg (`enterChapter`). Fout gevonden en hersteld: `loose.js` `going` crashte zonder `S.loose`.
  - **Bruiloftsjaar**: tussenstuk Akte II „Married Katrin in February 1962“ (was 1966), foto Ahlbeck „honeymoon, 1962“ in `interior.js` (was 1974).
  - **Fotolab** (`opsphoto.js`): je eigen scherpe missiefoto's (`castpic`, `m25ball`, `m25back`, elke fotostap) komen als rolletje in de donkere kamer (`S.films`, `filmIn` vanuit `qengine.questMeasure`); ontwikkelen = Lichtbild in de post, XP, Gunst +1. **De afdruk van 1962** (bureau-item, één keer, Akte II/III, alleen met `photoKept`, half dagdeel, `S.lab62`): vier details, je vergroot er twee; zaadje in elke save, bevestiging alleen bij de echte schrijver (licht = Gerd, knijperdeuk = Kessler, tram in het glas = Pohl, achterkant = doorslag met scheve/rechte „e“). Notities `n62p_*`.
  - **Skatspelers in de wijk** (`weekend.js` `skatHello`/`skatMate`): op straat met naam, groeten je naar hoe de tafel ging (nog niet gespeeld / vertrouwen / „Write it up“ → kijken weg).
  - **Voorbijgangers** (`js/passers.js`): onbekenden zeggen een regel over de wijk per tijdvak (I, II, III, 1992), soms een roddel over een echte bewoner (Westpakete, kerk, drank, Eingaben, werk; nooit strafbaar), niet in de kartotheek; kicker „gossip, not evidence“. Bewoners die je nog niet kent krijgen binnen 4 m een licht merkje met hun huis (`ui.js` `tag`, `world.js` label `nm unk`).
  - Test: `node tools/mystery.mjs` (MYSTERY OK), `node tools/bot/save6c.mjs` (SAVE6C OK), `node tools/bot/a6c.mjs` (A6C OK).
- **Kleine nazorg + Q8 techniek** (19 dec, branch `A-nazorg-q8`, wacht op akkoord Sam):
  - **Routes in 3D** `kid` (zandbak → Knaackstraße → Herta's deur → Dimitroffstraße onder de Hochbahn → Lychener Straße 40) en `fuchs` (Kreisdienststelle → Greifswalder → Dimitroffstraße → Lychener 40), `ROUTES` in `ops.js`; figuur van het kind per save (`KID[kidOf(S)].fig`, `qengine`). Staptekst kid: geen „water tower“ meer (die ligt de andere kant op).
  - **Brandt minder vaak de mol** (`data.js` `assignRoles`): was ±28% van de spellen, nu ±4–8% (vaste figuren alleen met 10% kans in de pool). Oude saves veranderen niet.
  - **Stadsplan** (`plan.js`): labels die over een eerder label vallen worden overgeslagen; ver uitgezoomd (`v.s < 3,2`) alleen de hoofdstraten; knoppen +/− begrensd (1,5–14).
  - **Trabant-brief** (`events.js` „trabant“): hangt nu aan de wachtlijst uit W2b (alleen wie op de lijst staat, ≥ 4 jaar, 1986–89), noemt de echte wachttijd en zet `S.short.carGot` (nodig voor spoor C).
  - **Handanimaties** (`hands.js` `tween`): vangnet op de wandklok (1,5× de duur + 0,4 s). `openFile` en de andere bureau-animaties kunnen niet meer blijven hangen als er geen kantoorframe komt.
  - **Q8 · PWA**: `manifest.webmanifest`, iconen in `assets/icons/` (map met rode streep, „AKTE“), `apple-touch-icon`, `sw.js` (code en pagina eerst van het netwerk, modellen/three.js/lettertypes uit de kopie; niet in de test-bot). Titel nu „Akte: East Berlin 1961–1992“.
  - **Q8 · oudere toestellen** (`js/perf.js`): lichte stand (`LITE`): minder pixels (520 i.p.v. 760 regels), schaduwkaart 1024, geen MSAA, ±420 i.p.v. 900 figuren op de Alex. Aan via *Help › Graphics*, vanzelf bij oud iOS (< 16) of weinig kernen/geheugen, of als de wijk twee keer 5 s onder 20 fps blijft (`akte-lite` = `auto`). Oud Safari (vóór 16.4) krijgt `es-module-shims` voor de importmap; zonder WebGL 2 zegt het laadscherm het meteen.
  - Niet gedaan: *tram van bovenaf* (in de schermafdruk van boven geen fout gezien, tram niet in beeld gekregen); test op een echte iPhone (kan hier niet).
  - Test: `node tools/bot/q8.mjs` (Q8 OK), `ops.mjs kid|fuchs` (*Unseen*), `mystery.mjs`, `a6c.mjs`, `save6c.mjs`, `res.mjs` CH=2 (test kiest nu een wandelaar met ≥ 25 m te gaan), `alex.mjs 1989-nov4 1961-sep`, bot Akte I (2) en III (1) `PLAN=1 DAYS=1 KEEP=1 TEAM=1 SKIPSIDE=1`: geen fouten. Al op `main` (niet van deze fase): `alex.mjs` meldt „office: night“ na de rit (tijdmodel van 18 dec).
- Volgende fase spoor A: **Q5 vrijheid buiten het boekje** of wat Sam kiest (zie `PLAN.md`).

## Spoor B · Verhaal
- Status (18 dec): **6c redactie, deel 1 (epiloog) LIVE** (19 dec, `main` b8d2dce): redacteur + historicus over `talks92.js`, 47 regels vervangen, 3 geschrapt; Behörde → officier van justitie bij Fuchs; zwarte balken, formulier en Kessler = Hauptmann in 1962 rechtgezet. Test `b1.mjs` CH=4 alle drie paden: geen fouten.
- **6c redactie, deel 2: de rest** (19 dec, branch `B-6c2`, wacht op akkoord Sam): redacteur + historicus (sonnet) over heel Akte I, II en III (`talks.js`, `talks1.js`, `talksS1.js`, `talks2.js`, `talksS2.js`, `talks3.js`, `talksS3.js`), de vaste IM's en losse eindjes (`talksX2.js`, `talksL.js`), het netwerk (`net.js`, `vorlauf.js`, `netctl.js`) en de X4e-teksten (`triplife.js`). ±75 regels vervangen, niets aan knopen, vlaggen of eindes.
  - Feiten rechtgezet: geen „socialist family“ op de bruiloft van 1962 (Familiengesetzbuch 1965/66); de Volunteers waken in 1977 vijftien jaar; fontein Strausberger Platz = koperen ring (Kühn, 1966); geen Westkenteken bij Bornholmer Straße in Akte I; Ronde Tafel in Schloss Niederschönhausen; station Bornholmer Straße heropend 22-12-1990; „een van de grootste“ joodse begraafplaatsen; „shelter“ i.p.v. houten dak aan de arcade.
  - Redactie: Duits-als-Engels weg („I put a mark on you“ → „I bet on you“), vage zinnen concreet, lange resultaatteksten ingekort, Volunteers bij naam genoemd, Katrin typt (niet „marks for handwriting“), Kaffee-Mix (cichorei, rogge, suikerbiet).
  - Doorslag „Fenster“ (`liebig88`): 23.20 staat nu als „Earlier, at 23.20“ (stond ná 00.40 in de tijdsvolgorde).
  - Bewust niet overgenomen: Kesslers „my sister“ in `talks2` (veranderde betekenis), „I kept it“ in `door89` (Kessler blijft dubbelzinnig).
  - Bronnen: `BRONNEN.md` → *6c redactie, deel 2*.
  - Test: `b1.mjs` Akte I, II, III (hoofd- en zijmissies, alle drie paden), `cast.mjs` 0/1/2, `net.mjs`, `vl.mjs`, `ctl.mjs`, `loose.mjs`, `trip.mjs` (ALL), `tram.mjs`: geen fouten.
- Volgende fase spoor B: **D3 ronde 2** (spanning in `report62`, `turbine76`, `door89`), daarna X5-opzet.

## Spoor C · Stad
- Status: **6b X4e LIVE** (19 dec, `main` b8d2dce). Tram (halte in de wijk, tram stopt en wacht), S-Bahn via Schönhauser Allee, Pankow (Majakowskiring, Schloss Schönhausen van buiten, Panke), Weißensee (meer, Strandbad, kiosk, joodse begraafplaats). Details: `X4-W1-OPZET.md` → *Stand X4e*; bronnen `BRONNEN.md` → X4e. Nog geen redacteur-agent op de teksten.
- Volgende fase: **6b · de eigen Trabant** (zodra de wachtlijst uit W2b er een geeft, Akte III; rijden in de wijk en naar de plekken), daarna meteen **W5 dienstreizen naar West-Berlijn**.

## Spoor D · Media
- Status: wacht tot A of B rust.
