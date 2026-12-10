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
