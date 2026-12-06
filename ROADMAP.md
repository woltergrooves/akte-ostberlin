# Roadmap

We werken in fases. Elke fase krijgt een eigen branch (`fase-N`) en wordt daarna samengevoegd in `main`. `main` is altijd speelbaar.

## ✅ Fase 1: Korter, simpeler, moderner

- [x] Speelduur ingekort: van 31 naar 15 beurten (voorjaar, zomer, herfst)
- [x] Minder meters: Gunst, Geweten, Verdenking (Onrust en Gezin werken op de achtergrond)
- [x] Minder acties: observeren, werven, waarschuwen, arresteren en microfoons
- [x] Werven met één knop, met de kans in procenten
- [x] Resultaten als korte melding, kortere uitleg en beurtoverzicht
- [x] PS2-graphics: rendering op lage resolutie (±460p), 15-bit kleur met ordered dither, Lambert-shading met facetten, pixelige texturen, harde schaduwen, low-poly mensen
- [x] Op GitHub gezet

## ✅ Fase 1b: Eigen stijl en Oost-Berlijn

- [x] Eigen huisstijl: stalen HUD met LED-meters, Dymo-labels, telexstroken, dossierpapier (Oswald, VT323, Plex)
- [x] Geen emoji's of generieke 'app'-look meer
- [x] De wijk als echt Prenzlauer Berg: dichte Altbau-blokken met roet, winkeltjes, brandmuren met reclame
- [x] Plattenbau WBS 70 met loggia's, dakleus, spandoek
- [x] Kinderkopjes, Peitschenleuchten, litfaßzuilen, telefooncel, Tatra-tram, vlaggen, smog

---

## ✅ Fase 2: Echte 3D-modellen (asset-pipeline)

De belangrijkste blokjes zijn vervangen door echte low-poly modellen. Lukt het laden niet, dan valt het spel terug op de oude blokjes.

**Werkwijze**
- [x] Map `assets/models/` met 17 `.glb`-bestanden, ingeladen met three.js `GLTFLoader` (`js/assets.js`)
- [x] Werkplaats in Node in plaats van Blender: `tools/build-models.mjs` (eigen modellen, three.js → glTF Transform) en `tools/build-figures.mjs` (Quaternius samenvoegen, herkleuren, decimeren met meshopt)
- [x] PS2-budget: rekwisieten 180–1.000 driehoeken, tram 1.600, personages 2.400. Geen texturen nodig: vertexkleuren met Lambert-facetten
- [x] Compressie met meshopt + quantisatie: alle modellen samen ±375 kB
- [x] `CREDITS.md` met bron en licentie per model
- [x] Laadscherm met voortgangsbalk (LED-balk op staal)

**Bronnen**

| Bron | Wat | Licentie | Gebruik voor |
|---|---|---|---|
| [Quaternius](https://quaternius.com) | Low-poly packs (mensen, steden, voertuigen) + Universal Animation Library | CC0, geen naamsvermelding nodig | Basis voor voetgangers en animaties |
| [Kenney](https://kenney.nl) | Game-ready props (meubels, straat, auto's) | CC0 | Kantoormeubels, straatmeubilair |
| [Poly Haven](https://polyhaven.com) / [ambientCG](https://ambientcg.com) | Texturen (baksteen, beton, pleister, linoleum) | CC0 | Gevels, vloeren (verkleinen tot PS2-formaat) |
| [Poly Pizza](https://poly.pizza) | Archief van Google Poly | Meestal CC-BY (naamsvermelding) | Losse rekwisieten |
| [Sketchfab](https://sketchfab.com) | Grootste aanbod, ook DDR-specifiek | Wisselend, per model checken | Trabant, Wartburg, tram |
| [itch.io (tag PSX)](https://itch.io/game-assets/tag-psx) | Kant-en-klare PS1/PS2-stijl packs | Per pack (vaak gratis of een paar euro) | Handen, telefooncel, kantoorspullen |
| [Mixamo](https://www.mixamo.com) | Automatisch riggen + duizenden animaties | Gratis met Adobe-account, royaltyvrij in games | Lopen, praten, arresteren |
| [CGTrader](https://www.cgtrader.com) | Betaalde, specifieke modellen | Royalty Free (let op 'Editorial only') | Trabant 601 met interieur (±$16) |

**Modellenlijst**

*Kantoor*
- [x] Bakelieten telefoon (W63-stijl) met losse hoorn en kiesschijf (nodes `Handset`, `Dial`)
- [x] Typemachine (Erika/Robotron, wagen en papier los), bureaulamp, stempel en stempelkussen, asbak
- [ ] Kartotheekkast met lades die opengaan, archiefdozen, dossiermappen
- [x] Koffiekop
- [ ] Radio (RFT), bandrecorder (voor afgeluisterde gesprekken)
- [ ] Bureaustoel, kapstok met leren jas, rolluik, plafondlamp

*Wijk*
- [x] Trabant 601, Wartburg 353 (lak per auto in een andere kleur)
- [ ] Trabant 601 Kombi, Barkas B1000-busje, Ikarus-bus
- [x] Tatra KT4D-tram met stroomafnemer (rijdraad hangt nu op de juiste hoogte)
- [ ] Altbau-gevels met erkers, balkons en binnenplaatsen
- [ ] WBS 70-Plattenbau in modulaire delen
- [ ] Peitschenleuchte, litfaßzuil, telefooncel, kiosk, Ampelmännchen-stoplicht, kolenkelderluik
- [ ] Muur (Grenzmauer 75) met wachttoren, Fernsehturm

*Personages*
- [x] 8 basisfiguren (arbeider, oude vrouw, punk, dominee, Vopo, Stasi-man in leren jas, burger, burgeres) met skelet; armen en benen bewegen al mee bij het lopen
- [ ] Kessler, Fuchs, Katrin en Jens als eigen modellen

## Fase 3: Tempo, geschiedenis, sfeer en RPG

**Fixes**
- [x] Opdrachten verdwijnen na één beslissing (getest: tweede poging doet niets)
- [x] Postvak in overzichtelijker: opdrachten bovenaan, nieuw apart, soort als Dymo-label, eerste regel met uitklappen, oudere beurten ingeklapt
- [x] Kartotheek overzichtelijk: zoeken (ook op werkplek/adres), filters met tellers (Verdacht, IM's, Onderzoek, Onbekend, Weg), laden per adres of dikste dossiers eerst, verdenkingsmeter per kaart
- [x] iPhone: invoervelden 16px (Safari zoomt niet meer in), kop van het sheet schuift niet meer over de inhoud
- [x] Hele game vertaald naar het Engels (interface, verhaal, data, 3D-labels); Duitse periodetermen blijven

**Tempo en geschiedenis**
- [x] Langzamer: begin in maart 1983, 32 beurten (vier per jaar, vijf in 1987, zeven in 1989); nieuwe jaardoelen; save-key `akte-save-v4`
- [x] Echte gebeurtenissen met gecontroleerde datums, 9 nieuwe verhaalscènes; losse pamfletten pas vanaf het jaar waarin ze passen

  Gecontroleerd (17 nov 2026): Schwerter zu Pflugscharen in Wittenberg, 24-9-1983 (evangelisch.de) · arrestatie Bohley en Poppe, 12-12-1983, zes weken vast (jugendopposition.de, dissidenten.eu) · uitreisgolf 1984, ±40.000 (germanhistorydocs.org) · Ständige Vertretung gesloten 27-6 t/m 31-7-1984 (bpb.de) · Gorbatsjov gekozen 11-3-1985 (bpb.de) · Tsjernobyl 26-4-1986, ND drukt TASS-melding (bpb.de, freitag.de) · Umwelt-Bibliothek geopend 2-9-1986 (germanhistorydocs.org) · Concert for Berlin 6–8-6-1987 (museum-digital.de) · Honecker in de BRD 7–11-9-1987, Olof-Palme-mars 1–18-9 (bundesarchiv.de) · skinheads in de Zionskirche 17-10-1987, ±30 man (stasi-mediathek.de) · Aktion „Falle“ 24/25-11-1987 (stasi-mediathek.de) · Liebknecht-Luxemburg-demo 17-1-1988 (bundesarchiv.de) · Springsteen Weißensee 19-7-1988, 160.000 kaarten (l-iz.de) · Sputnik geschrapt 18/19-11-1988 (stasi-mediathek.de) · Chris Gueffroy 5-2-1989, rouwadvertentie 21-2 (chronik-der-mauer.de) · verkiezingen 7-5-1989, 98,85% (bundestag.de) · Hongaarse grens: afbraak vanaf 2-5, picknick 19-8, open 11-9-1989 · Neues Forum 9/10-9-1989 (bpb.de) · Alexanderplatz 4-11-1989, ADN-gebouw, live op tv (dhm.de, germanhistorydocs.org) · Bornholmer Straße open ±23.30 uur, 9-11-1989

**DDR-sfeer (3C, 17 nov)**
- [x] Nieuws per beurt (`NEWS` in `data.js`): *Neues Deutschland*, *Aktuelle Kamera*, RIAS/ARD. In de briefing, op de krant op het bureau en op de radio (RFT op de kast, aan/uit met ruis)
- [x] Feestdagen per maand (`HOLIDAYS`) in briefing en krant; spandoek met leuze per jaar (`SLOGANS`)
- [x] Wijk: kolenkachelrook uit alle Altbau-schoorstenen in de winter, rij voor de Kaufhalle (lang bij Bückware), Intershop-paviljoen, Subbotnik in maart/april, FDJ-blauwhemden en extra vlaggen op 1 mei en 7 oktober, pioniers in juni
- [x] **Handboek** (boek op het bureau, ?-knop, briefing, titelscherm): *Allowed or not?* (wat mocht wel/niet, met wetsartikelen §106, §213, §215, §219, §220, §249) en *Chronicle* (achtergrond per beurt, alleen tot de huidige beurt). `js/lexicon.js`

  Nieuws gecontroleerd (17 nov 2026): SM-70 weg eind 1984 (bpb.de, chronik-der-mauer.de) · Tiedge 19-8-1985 (bpb.de) · Honecker in Polen dec. 1985 (SED-documenten 1985) · Vijfjarenplan 27-11-1986, 1.064.000 woningen (GBl. DDR I nr. 36/1986) · kerkpers 1988 meest gecensureerd (communicatio-socialis.de) · Honecker–Leich 3-3-1988, ND ingekort (gospelstudies/RCL) · Ossietzky-school 30-9-1988 (stasi-mediathek.de) · overige uit algemene kronieken (Karl-Marx-/Lutherjaar 1983, Strauß-krediet 29-6-1983, KAL 007 1-9-1983, Pershing 22-11-1983, Olympische boycot 10-5-1984, Honecker-bezoek afgezegd 4-9-1984, Nicholson 24-3-1985, Glienicker Brücke 11-6-1985, cultuurakkoord 6-5-1986, 750 jaar Berlijn, Reagan 12-6-1987, amnestie en afschaffing doodstraf juli 1987, Gorbatsjov 2-11-1987, Lenné-driehoek 1-7-1988, Honecker ‘50 en 100 jaar’ jan. 1989, Tiananmen-steun Volkskammer 8-6-1989, Fackelzug 6-10-1989, Praagse treinen, Honecker af 18-10-1989, Schabowski 9-11-1989)

**Interactieve wereld (3D, 17 nov)**
- [x] Tik op voorbijgangers: 32 lopers gekoppeld aan bewoners (`assignWalkers`), kaartje met praatje (roddel, onbevestigd), West-koffie (ware roddel), volgen (= observeren), dossier
- [x] Binnenruimtes als kleine 3D-scènes (`js/interiors.js`): trappenhuis (brievenbussen, Hausbuch, verdeelkast = microfoons), eigen flat, Café Mosaik (tafels afluisteren, barman, dode brievenbus), Kaufhalle (rij, Bückware), Konspirative Wohnung „Linde“ (Treffs), telefooncel (anoniem waarschuwen), litfaßzuil (affiches per jaar met uitleg, getypt briefje = extra aanwijzing)
- [x] Kantoor: radio, krant, geldkistje (inventaris, eigen dossier, onderscheidingen), prikbord, handboek. Labels ontwarren zichzelf

**Ideeën (17 nov, uit `claude/akte-ideeen.md`)**
- [x] Cliffhanger aan het eind van elke beurt (`teaser()`, eigen `tease` per scène, "Zugriff 05:00" na een arrestatie)
- [x] Prikbord met draden: verborgen verbanden per run (`makeLinks`), 2–4 geheimen per bewoner, percentage per dossier, stempel VOLLSTÄNDIG (+2 gunst)
- [x] Uitgestelde gevolgen: 9 scènes op vlaggen van eerder (Brandt, Anna, Herta, Lena, Kühn, het lek, Micha op de Alex, anonieme waarschuwing)
- [x] Informanten met loyaliteit, angst en behoefte; loyaliteit zakt zonder Treff; betalen, onder druk zetten, kruiscontrole op leugens; dubbelagenten
- [x] Fuchs: microfoons in je eigen flat zoeken (weghalen of laten zitten); eigen dossier groeit mee (`ownLog`)
- [x] Gezin raakt betrokken: Jens bij het concert, Katrins handtekening, drie jaar NVA
- [x] Run-seed, archief met 8 documenten (één per einde), onderscheidingen over runs heen, startvoorwaarden (Strenger Kessler, Kurze Leine, Alter Hase)
- [x] Daily Akte: dagelijkse puzzel, voor iedereen gelijk, deelbaar als telexstrook (`js/daily.js`)
- [x] Geluid (WebAudio, `js/audio.js`): stempel, telex, typemachine, telefoonbel, radio; trillen; LED's knipperen bij verandering. Uit te zetten in Help
- [x] Promotieceremonie met schouderstukken; minigames brief openstomen, bandrecorder, doka (`js/minigames.js`) als Überstunden (+1 MP), bij postcontrole en in de KW
- [x] November 1989: kies welke dossiers je vernietigt; bepaalt de epiloog en je eigen dossier in 1992

**RPG (fase 3E, 18 nov)**
- [x] Ervaringspunten (XP) uit observaties, rapporten, zaken, complete dossiers, werving, gunsten en de jaarbeoordeling; bevordering via XP, vijfde rang Oberstleutnant
- [x] Vaardigheden (Observatie, Verhoor, Overtuigen, Techniek, Geheimhouding), elke 40 XP een punt, in de Kaderakte (tik op je rang)
- [x] Gesprekskeuzes met vaardigheidscheck in procenten op straat en bij een Treff
- [x] Verhoor-minigame: vind de leugen in iemands verhaal (tegen een andere bewering of het dossier)
- [x] Inventaris: cassettes, Minox, afluistersets via Requisitie (kost gunst); omkopen met Westgeld
- [x] Reputatie (MfS, buurt, kerk, gezin) en bijmissies (gunsten) per bewoner

**Publicatie**
- [x] Vercel-project `akte-ostberlin`, gekoppeld aan GitHub: elke push naar `main` gaat live op de hoofdlink (geen previews)

## Fase 3F: Kaderakte (18 nov)

- [x] Kaderakte als volledig scherm (tik op je rang): personalia met pasfoto en schouderstukken, XP-balk, tabbladen Overzicht · Vaardigheden · Staat van dienst · Gunsten & uitrusting, grote knop onderaan „Back to duty“
- [x] Staat van dienst: plaatsing, bevorderingen, IM's, arrestaties, Zersetzung, zaken, jaarbeoordelingen, onderscheidingen en gunsten per beurt (`S.service`)
- [x] Beoordeling door Kessler in de akte, reputatiebalken hersteld

## Fase 4: Animaties (18 nov)

**Eerste-persoonshanden in het kantoor** (eigen low-poly handen als starre delen, `js/hands.js`)
- [x] Hoorn van de telefoon oppakken en tegen het oor houden als hij gaat (en neerleggen als het gesprek klaar is)
- [x] Dossier van de stapel pakken en openslaan
- [x] Stempel op een dossier zetten bij een beslissing ("GENEHMIGT", "ABGELEHNT")
- [x] Typen op de typemachine bij Afsluiten, met een papier dat eruit wordt getrokken
- [x] Kartotheeklade schuift open
- [x] Sigaret roken, koffie drinken (idle-animaties na ±16 s niets doen)

**Camera**
- [x] Rondkijken in het kantoor (slepen; veert terug)
- [x] Overgang kantoor → wijk: camera vliegt door het raam naar buiten
- [x] Inzoomen op een gebouw als je erop tikt

**Wijk**
- [x] Voetgangers met loop-, sta- en praatanimaties (eigen keyframe-clips op het Quaternius-skelet, `js/anim.js`), blijven soms even staan, draaien zich naar je toe als je ze aanspreekt
- [x] Rij voor de Kaufhalle staat, Subbotnik veegt, menigte juicht en rent
- [ ] Deuren en ramen die opengaan, lichten die 's avonds aangaan
- [x] Korte filmpjes: Wartburg die om 5 uur 's ochtends voorrijdt bij een arrestatie, de Muur die opengaat op 9 november

**Wijkscherm opgeknapt**
- [x] Geen witte leegte meer: stad rondom tot in de mist (samengevoegde blokken, straatraster op de grond), West-Berlijn achter de Muur
- [x] Nieuwe grens: Hinterlandmauer, signaalhek, lichttrasse, Kolonnenweg, Kfz-graben, Tschechenigel, wachttorens BT-11, Grenzmauer 75 met buisrand en graffiti aan de westkant (`js/border.js`)
- [x] Auto's en voetgangers gaan niet meer door de Muur: straten lopen dood op de Hinterlandmauer, auto's keren in een boog, voetgangers keren om
- [x] Camera kan niet meer de leegte in schuiven

**Techniek**
- [x] three.js `AnimationMixer` met overgangen tussen clips
- [ ] Eén `.glb` per personage met meerdere animaties (nu: clips in code; Quaternius UAL niet gebruikt)

## ✅ Fase 5a: Lopen en betere graphics (21 nov)

**Lopen**
- [x] Wijk op straatniveau: eigen figuur (leren jas), achtervolgcamera zoals in GTA San Andreas
- [x] Keuze bij „District“: Map (overzicht) of 3D · Walk; laatste keuze onthouden (`akte-view` in localStorage), wisselen kan ook met de knop rechtsboven
- [x] Besturing: zwevende joystick links (ver duwen = rennen), slepen rechts = camera; desktop WASD/pijltjes + Shift, muis slepen
- [x] Botsingen met gebouwen, bomen, lantaarns, hekken; camera schuift naar voren bij muren; auto's, tram en voetgangers stoppen voor je
- [x] Actieknop: „Enter …“, „Talk“, telefooncel, Litfaßsäule
- [x] Binnenruimtes beloopbaar in eerste persoon (joystick/slepen; zolang je niets doet, blijft het vaste camerabeeld)
- [x] 9 november: je loopt mee met de menigte naar de Muur

**Graphics**
- [x] Render tot ±760p met 4× MSAA, gefilterde textures met mipmaps (geen pixelbrij meer), zachte schaduwen (PCF, 2048) die de speler volgen
- [x] Nabewerking: zachte gloed zoals de 'trails' van SA, lichte kleurfilter, fijne dither
- [x] Lucht met verloop, zon en wolken; mist past bij de horizon
- [x] Altbau-gevels opnieuw: kozijnen, kroonstukken, gordijnen, bloembakken, rustica-plint, voordeuren en winkels; 3D-vensterbanken, kroonlijsten, balkonhekken (samengevoegd tot een paar meshes)
- [x] Plattenbau-gevels in 512 px met loggia's en waslijnen
- [x] Kinderkopjes en Berliner Gehweg in hoge resolutie, granieten stoepranden, putdeksels
- [x] Bomen met bladkaarten, kale takken in de winter; gloed rond de lantaarns
- [x] Figuren met gladde belichting (normalen berekend)

## ✅ Fase 5b: West-Berlijn leeft + straten (3 dec)

- [x] Feest aan de overkant: dakfeest met dansers, neon op de daken, kermis met reuzenrad en draaimolen, biertuin en Kneipe, lichtbundels, luchtschip, vuurwerk
- [x] Gedempte discomuziek uit het Westen, harder naarmate je dichter bij de Muur bent
- [x] Straten: goot, zebrapaden, plassen, olievlekken, Plumpen, straatnaambordjes, verkeersborden, prullenbakken, paaltjes
- [x] Braakliggende kavels: brandmuur, schuur, kolenhoop, onkruid, hek

## Fase 5c: Modellen en wereld nog mooier

- [x] Echte straten in plaats van stegen: twee rijstroken met middenstreep, brede stoepen, bomenrijen (3 dec)
- [x] Handboek als echt boek: omslag, inhoudsopgave, hoofdstukken, stempels, kroniek per jaar met knipsels, bladeren (3 dec)

- [x] Auto's en tram met meer detail: wielkasten, banden met profiel, wieldoppen, chroomlijsten, ruitenwissers, kentekens met tekst (DDR „IA 12-34“, West „B-AB 123“), lijnbord 46 op de tram (3 dec)
- [x] Nieuwe voertuigen: Trabant 601 Universal (Kombi) en Barkas B1000 (3 dec)
- [x] Figuren met meer variatie: petten, hoeden, hoofddoeken, knotjes, bontmutsen in de winter, aktetassen, boodschappennetjes en Dederon-tassen (3 dec)
- [x] Gevels: winkels met gestreepte markies (twee soorten etalage), hofpoorten met omlijsting, portieken met treden en pilasters (3 dec)
- [x] Bomen met boomspiegel en hekje, 40 geparkeerde auto's in straten zonder doorgaand verkeer (3 dec)

## Fase 5d: Satire uit het Westen (wens Sam, 3 dec)

- [x] `js/satire.js`: „Der Mauerspecht“ (satireblad) en „Radio Mauerblick 88,8“ geven elke beurt een droge kop over Oost-Berlijn (per jaar, Kaufhalle-waar, leuzen) (3 dec)
- [x] Reageert op jouw daden van de vorige beurt (arrestatie, Zersetzung, verkeerde dader, microfoons, IM's, veel observaties). Lekt het, dan belt Kessler: „How did this leak?“ met drie keuzes (Fuchs de schuld, lekjacht via Abt. M, de waarheid → verdenking) (3 dec)
- [x] Radio in het kantoor = Mauerblick (risico als Fuchs ≥ 30), knipsel op het bureau, in het maandoverzicht en in de kroniek van het handboek (3 dec)
- [x] Extra (wens Sam): bewijs weegt naar ernst. §106 (verboden lectuur) of §213 (vluchtplannen) alleen al genoeg om te arresteren; lichte zaken (punk, Schwerter zu Pflugscharen) tellen 1; kerk, RIAS en Eingaben zijn geen misdrijf. Labels in het dossier (3 dec)
- [x] „STRENG GEHEIM“ → „TOP SECRET“, „PRIVAT“ → „PRIVATE“ (las als Nederlands) (3 dec)

## Fase 5e: Eerder beginnen (geparkeerd)

- Een 1950-modus (Aufbau 1950–1983 met doorlopende kalender) is op 3 dec gebouwd en op 4 dec op verzoek van Sam weer helemaal weggehaald (revert). Code staat nog in de geschiedenis: commits `736a35a`, `ca4936a`, `7e1674b`.
- [ ] Open wens: echte RPG-vrijheid (zelf buiten het boekje gaan: West-radio, smokkelen, eigen netwerk, verraden, overlopen)

## Fase 5: De wijk leeft (4 dec)

- [x] Dag en nacht per beurt: ochtend, middag, avond of nacht (vast per run en beurt; 7 okt 1989 avond, 9 nov 1989 nacht). Zonnestand, lucht, mist, nachtfilter, straatlantaarns en lampkoppen gloeien, uitzicht uit het kantoorraam wordt donker (`world.setSky`, `envFor()` in game.js)
- [x] Weer per beurt naar seizoen: helder, bewolkt, regen (streepjes + geluid), mist (dicht in de loopmodus), sneeuw in de winter. In de briefing: „Outside: Evening · rain“
- [x] Bij regen en 's nachts minder mensen op straat en een kortere rij voor de Kaufhalle
- [x] Bewoners met naam: in de loopmodus krijgt wie in je kartotheek staat een naamkaartje als je dichtbij komt (rood als er genoeg bewijs is; IM's met codenaam). Tik = praten/dossier
- [x] Gebouwen tonen wat je weet: naast microfoons en IM's nu ook het aantal verdachten met genoeg bewijs („2 susp.“)
- [x] **Prikbord nuttig en overzichtelijk (wens Sam, 4 dec)**: draden gegroepeerd in netwerken (kurk per netwerk, kaartjes met % en status, rood = kan gearresteerd worden), elke draad als regel. *Draad trekken* (1 MP) bevestigt wat de twee verbindt (vaak bewijs) en vindt soms nog een strafbaar kenmerk. Arrestatie = de gevangene noemt in het verhoor iedereen aan zijn draden (bewijs + angst +20). Draad met affaire/schulden = kompromat (+12% werven)
- [x] Ramen die 's avonds aan- en uitgaan (InstancedMesh, ~20–40% licht, MfS-gebouw 60%, blauw TV-flakkeren), voordeuren in 3D die opengaan als je ervoor staat (warm trappenhuislicht 's avonds, kraakgeluid)

## ✅ Fase 5f: Start van een save (wens Sam, 4 dec)

- [x] Intro zegt wie je bent: Leutnant, 34, bureau-officier in de Kreisdienststelle, woont Kollwitzstraße 12 met Katrin en Jens (7), chef Kessler
- [x] Bureaurol: mankracht = je observatieteam, bugs *bestel* je bij Abteilung 26 (geen ‘Plant bugs’ meer)
- [x] Fuchs wordt pas genoemd na kennismaking (maart 1987): knipsel-tekst en lek-keuze achter `fuchsMet`

## Fase 5g: Minder menu, meer spel (wens Sam, 4 dec) — BEZIG

Keuzes Sam (4 dec): eerst telefoon + gebeurtenissen; mix (voorwerp als ingang, dan een klein papieren kaartje); max. 1–2 zinnen; niets extra.
- [x] **5g-1 Gebeurtenissen als kaartje** (4 dec): geen schermvullend venster meer maar een kaartje onderin, het kantoor blijft zichtbaar. Telefoon = telexstrook met knipperende lamp, rapport = papiertje met paperclip, thuis = briefje op lijntjespapier. Tekst max. 2 zinnen (`brief()`, of `short`/`rs` in events.js), rest achter ‘Full text’. Keuzes als korte knoppen naast elkaar, zonder uitleg. Resultaat: 2 zinnen + chips, knop ‘Hang up’
- [x] **5g-2 Personendossier als map** (4 dec): `personView` opent als manilla map op het bureau (`#sheet.folder`, tab met achternaam + aktenummer, pasfoto-silhouet met paperclip, velden Lives/Works/Attitude/File, stempel). Advies 1 zin, knopteksten kort. Nieuwe regel ‘Background’ (`vitaOf()` in data.js, `VITA`/`VITA_FIXED`) per geboortejaar; oudste generatie gebaseerd op Hoyer, *Beyond the Wall* h. 1 (KJVD, kampen 1933, Moskou, Hotel Lux, Karl-Liebknecht-Schule, Grote Terreur), in eigen woorden.
- [ ] 5g-3 Files/Family-lijsten (`S.queue` per via) en `resultSheet` als kaartjes.

Sam: ‘Het is nu vooral menu en teksten, en de menu's zijn net een website.’
- [ ] Menu's en sheets vervangen door voorwerpen in de wereld: dossiermap die openslaat op het bureau, kaartenbak met fiches, telefoon/telex voor gebeurtenissen, typemachine voor besluiten
- [ ] Veel minder tekst: korte regels, keuzes als gestempelde formulieren/kaartjes, geen lange alinea's
- [ ] HUD kleiner en ‘in de wereld’ (meters als wijzers/stempels), onderbalk niet meer als website-navigatie
- [ ] Daarbij nalopen: alles wat de speler nog niet kan weten pas tonen als hij het kent

## Herontwerp „Akte I–III“ (wens Sam, 4 dec) — VOLGENDE

Sam vindt alle ideeën goed. Volgorde:

- [x] **R1 NPC's per save anders** (4 dec). Verhaalpersonages hebben vaste naam/baan/karakter (`core`, `temper`), geheimen worden per seed geloot uit een eigen `pool`. Rollenpot `ROLES` (data.js, `assignRoles`): *watcher* (IM „Lerche“ op jou: Pohl of een andere oudere buur, `secretIM`), *mole* (IM van HA XX in de oppositie; harde acties → telefoontje „Hands off“, ook te ontdekken via observeren of de scène), *flight* (vlucht op eigen beurt `flightAt`, hint via tap/microfoon/IM, kan mislukken), *double* (wordt hij IM, dan dubbelagent), *writer* (schrijft de pamfletten, 60% dader van zaken). Verhaalscènes krijgen per rol een extra alinea + keuze (`ROLE_TWIST`, eigen varianten in `ROLE_SCENES`); buurman-scène heeft 3 varianten. Teksten met Pohl gebruiken `{W}`-placeholders (`fillW`). Epiloog onthult mol en pamflettenschrijver. Save-key `akte-save-v7`.
- [x] **R2 Levende NPC's** (4 dec). Nieuwe module `js/life.js`. *Dagritme*: elke bewoner heeft `p.day` {morning, day, dusk, night} → gebouw (werk, Kaufhalle, café, kerk, minnaar); `whereNow` houdt bange en zersetzte mensen binnen. Microfoons horen ook vaste bezoekers (`regular`); voorbijgangers in 3D zijn alleen wie nu buiten is; gebouwkaart toont „Here now“; dossier toont „Daily life“ (nu / ritme / wens). *Eigen doel* `p.goal` {k, tgt, prog, seen}: flee, exit, love, child, rise, publish, protect, flat, quiet; verhaalpersonages vast (Kühn en Richter beschermen Micha of een jong gemeentelid, Herta → kind naar de EOS, Anna → uitreis, Jutta/Micha → samizdat, Brandt → flat, Lena beschermt Anna). Doelen lopen zelf door (`lifeTick`), bevriezen bij angst ≥70, en eindigen in gevolgen: verklikbrieven, nieuwe samizdat-nummers (onrust), promotie, verhuizing naar een leeg (verzegeld) flat, samenwonen, uitreis. *Reacties*: arrestatie/Zersetzung → angst en dwarsheid in huis, werk en draden; beschermers waarschuwen (`p.hide`: microfoon/tap/IM leveren dan niets); onder grote angst verraadt iemand een ander; buren kalken SPITZEL op de deur van een IM. Vijf nieuwe scènes (`LIFE_EVENTS`: plea, denouncer, candle, eos, spitzel), max. één per beurt (`S.life.pend`). 3D: verzegelde ramen (papieren kruis, rood zegel) per vertrokken bewoner, ook ’s nachts donker. Restpunt R1 opgelost: `{sec:id}` in scèneteksten = een écht geheim. Save-key `akte-save-v8`.
- [x] **R3 Nieuwe kaart** (4 dec). Eén schematisch maar echt stratenplan voor 2D en 3D (`STREET_V`, `STREET_V_NORTH`, `STREET_H`, `vName` in data.js; -z = noord, de Muur/Bernauer Straße onderaan): Schönhauser Allee, Husemann-/Kollwitz-/Knaack-/Rykestraße, Prenzlauer Allee, Winsstr., Marienburger Str., Greifswalder Str., Storkower Str.; noord van de Dimitroffstraße Lychener/Schliemann/Duncker; oost-west Stargarder, Dimitroff (tram), Sredzki, Wörther, Belforter, Metzer. Straatnaambordjes in 3D volgen dit plan. Gebouwen verplaatst naar logische plekken (Kollwitzstraße 12 aan de Kollwitzplatz, Lychener Str. noord van de Dimitroffstr., Zionskirche bij de Muur, Poliklinik aan de Prenzlauer Allee). Herkenningspunten (`LANDMARKS`, `js/landmarks.js`): Kollwitzplatz met Kollwitz-beeld, Wasserturm, Jahn-Sportpark met lichtmasten, Thälmann-Park met planetarium (bouwplaats tot okt. 1987), U-Bahn-Hochbahn met station Dimitroffstraße. **Stadsplan** (`js/plan.js`, `drawPlan`): 2D-kaart in DDR-stijl (VEB Tourist, West-Berlijn leeg), slepen/knijpen/zoomen, filters (Informers, Suspects, Bugs, Who is where), tik = gebouw/plek; ook op de kaart aan de kantoormuur. **Minikaart** linksboven in de loopmodus (draait mee, noordpijl, tik = stadsplan). **Vrije tijd** (`js/spots.js`, één „Feierabend“ per beurt, geen MP): Konnopke's Imbiss, Kino Colosseum (DEFA-film per jaar), Kegelbahn „Gut Holz“, Eisdiele (niet in de winter), BFC Dynamo (niet tijdens de verbouwing 1986–87), Zeiss-Großplanetarium (vanaf okt. 1987). Bewoners hebben deze plekken in hun avondritme, dus je komt er mensen tegen (roddel, observatie, nieuwe draden).
- [x] **R3b Kaart interactiever** (wens Sam, 4 dec): District = van bovenaf met straatnamen, vrijetijdspinnen en filterbalk; stadsplan als kaartlaag over de 3D-wijk recht van boven (of op papier); minikaart groter, tik = van bovenaf; „Walk there“ met baken en pijl op de minikaart.
- [x] **R4 Drie hoofdstukken** (6 dec). 41 beurten: *Akte I · The Wall* 1961–62 (6 beurten: 13 augustus, Bernauer Straße, antennes/Checkpoint Charlie, dienstplicht, Fechter, tunnel), *Akte II · The Songwriter* 1976–77 (6: Palast der Republik + flat, Helsinki-uitreis Lena, Biermann, handtekeningenlijst Kühn, Kaffee-Mix Pohl, Alexanderplatz 7-10-1977 Brandt), *Akte III · The Fall* 1983–89 (29; 1983-jun, 1985-jun, 1988-apr samengevoegd). `CHAPTERS`, `chapterOf`, `chapterStart`, `ch`/`end` op TURNS (data.js). Jij: geboren 1940 (21 → 36 → 43), rang minimaal Oberleutnant/Hauptmann per hoofdstuk; Jens geboren nov. 1975, Thomas ouder (geb. 1937). Leeftijd per hoofdstukjaar (`p.by`); wie jonger is dan 16 staat in `S.kids` en doet nog niet mee. Kenmerken per tijd (`eraPerson`: geen punk/vrede/milieu vóór 1980, *Grenzgänger* in 1961, *Biermann-tapes* in 1976), banen per tijd, wensen per tijd (`assignLife(…, era)`; in 1961 vluchten = draad of tunnel). **Tussenstuk** (`interlude`): einde hoofdstuk, ‘wat werd er van ze’ (max. 8 regels: vrijgelaten of door Bonn vrijgekocht, IM gestopt of nog actief, kinderen die volwassen zijn) en titelkaart. Keuzes tellen door via vlaggen en `more` (bijv. de antenne van Brandts vader in 1961, Thomas bij het kanaal in 1961, OV „Kanzel“ sinds 1962). 3D per tijd: Plattenbauten zijn in 1961 (Greifswalder) en tot 1983 (Dimitroffstr.) nog Altbau, Muur van 1961 = holle blokken met prikkeldraad en houten uitkijkpost, gasfabriek i.p.v. Thälmann-Park. Nieuw spel: kies Akte I, II of III. Kortere intro (2 kaartjes). Save-key `akte-save-v9`.
- [x] **R4b Alles per Akte + eigen verhaal + interactieve vrije tijd** (6 dec): alleen starten in Akte I; wijk, auto's, straatleven, West-muziek, affiches, stadsplan, Kaderakte, Family-scherm en handboek-kroniek kloppen per tijd; zelf kiezen hoe je Katrin ontmoet en wat je doet in de jaren tussen de Aktes; Kino met echte korte film, sterrenshow, kegel-minigame, afluister-minigame. Gele wijzer naar het doel van bovenaf.
- [x] **R4c Nazorg** (6 dec): oude Reko-tram tot en met Akte II (KT4D pas in Akte III), westkant Muur kaal in 1976 (graffiti vanaf Akte III), zwarte W48-telefoon in 1961. Extra scènes: Mielke-telex en Ulbricht-citaat (1961), Kessler-brief naar Spandau (1962, loopt door tot de epiloog), Thomas in Rummelsburg of zijn diploma (1962), Havemann in Grünheide (1976), Fuchs als kandidaat (1977, loopt door naar 1987). Briefing en tutorial korter.
- [x] **R5 Echte namen, op afstand + mol-mysterie** (6 dec): Ulbricht (juni 1961), Mielke (telex 1961, handdruk 1986 bij gunst ≥55, vraag 31-8-1989, Volkskammer 13-11-1989), Markus Wolf/HV A (1985), Havemann (1976), Honecker (jan. 1989). Hoofdmysterie: wie is IM „Rimbaud“ (`js/mole.js`)? Per save een andere bewoner (geboren 1948–1955), naar het echte geval Sascha Anderson. Aanwijzingen: kind op de trap (1962), HA XX vraagt het dossier (1977), lezing in een achterhuis (1984), reisvergunning West-Berlijn (1986), HA XX-blokkade (ook bij een lokvogel), grijze Lada, dossier lezen op 4-11-1989. Bord + gok in Files, onthulling in de epiloog met het echte verhaal (Biermann, Büchnerprijs 1991). Menu's ingekort (dossierkaart, Files, Kaderakte).
- [ ] **R6 Bandopnames doorzoeken** (*Her Story*-stijl): transcripties van microfoons zoeken op trefwoord. Morele keuzes onder tijdsdruk (*Papers, Please*). Eigen verhaallijn: Fuchs graaft in jouw dossier, broer Thomas in de oppositie, cliffhanger per hoofdstuk.
- [ ] **R7 Koppeling Berlin Metro Life** (aparte repo's, geen samenvoeging): archief in Lichtenberg (U5 Magdalenenstraße) als poort naar Akte, dezelfde personen 35 jaar later (Micha als portier bij Ost) via een kleine save-code, spookstations op de U8 als sfeer. Jaartal wisselt alleen via die poort.

## Fase 6: Nieuwe spelonderdelen (later, deels opgenomen in R6)

- [x] **Verhoor**: zoek de tegenstrijdigheid in iemands verhaal (fase 3E, als Befragung)
- [ ] **Bandrecorder**: luister afgeluisterde gesprekken terug op een spoelenrecorder, spoel heen en weer en markeer verdachte zinnen
- [ ] **Brieven openstomen** (Abteilung M): stoom een envelop open, lees hem, plak hem terug zonder sporen. Te lang = de ontvanger merkt het.
- [ ] **Schaduwen**: volg iemand door de wijk zonder gezien te worden
- [ ] ~~Microfoon plaatsen zelf~~ past niet bij een bureau-officier (wens Sam): hooguit Abteilung 26 aansturen via de telefoon
- [ ] **Doka**: ontwikkel observatiefoto's en herken gezichten
- [ ] **Konspirative Wohnung**: geheime afspraken met je informanten. Betaal ze met koffie of Westgeld en houd ze loyaal.
- [ ] **Jouw rapport**: aan het eind van een beurt typ je je rapport. Wat je weglaat beschermt mensen, maar verhoogt de verdenking tegen jou.
- [ ] **Thuis**: een eigen 3D-scène in je flat met Katrin en Jens
- [ ] **Nieuws**: radio en krant met echte gebeurtenissen (Gorbatsjov, Hongarije, Leipzig)
- [ ] **Epiloog in 3D**: in 1992 lees je in de leeszaal van het Stasi-archief je eigen dossier

## Fase 7: Geluid en sfeer

- [ ] Geluid: typemachine, telefoon, radio, regen, tram, voetstappen
- [ ] Muziek per jaar (1985 kil, 1989 opwindend)
- [ ] Trillen bij belangrijke momenten (iPhone)

## Fase 8: Meer verhaal

- [ ] Rivaal Fuchs krijgt een eigen verhaallijn
- [ ] Meer eindes en een galerij van ontdekte eindes
- [ ] Moeilijkheidsgraden en een vrije modus zonder verhaal

## Fase 9: Afwerking

- [ ] Balans (moeilijkheid, kansen)
- [ ] Speelbaar via GitHub Pages en als app-icoon op het beginscherm (PWA)
- [ ] Prestaties op oudere iPhones
