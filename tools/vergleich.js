#!/usr/bin/env node
/* =====================================================================
   Vergleichsaufnahmen für den Anatomie-Atlas (index.html) mit Körper, Herz, Niere und Nephron

   Prüft, ob die Modelle nach einer Änderung genauso aussehen und
   funktionieren wie vorher. Es gibt keine Einzelseiten mehr: Körper, Herz, Niere und
   Nephron werden im Atlas aufgenommen (index.html ohne Adresse, #herz, #niere, #niere/nephron).

     node tools/vergleich.js aufnehmen <ziel> [--quelle <ordner>] [--nur koerper|herz|niere|nephron|lunge|alveole|leber|laeppchen|magen|darm|zotte|gehirn|neuron|parkinson|skelett|knochen|atlas[:kontext]]
     node tools/vergleich.js vergleichen <vorher> <nachher>

   Die Seiten laufen in headless Chromium (Playwright) mit virtueller Zeit:
   Uhr, Timer und Animationsframes laufen nur auf Befehl weiter, Math.random
   ist fest initialisiert. Bei unverändertem Verhalten sind die Bilder
   deshalb bytegleich (auf demselben Rechner). Aufgenommen werden feste
   Ansichten (Desktop, Handy, lokal per file://), alle Exporte (GLB, STL)
   und bei Körper, Herz, Niere, Nephron, Lunge und Alveole der AR-Ablauf: WebXR mit nachgebildetem Gerät und
   AR Quick Look (USDZ). Herz-Kontext szenarien: Krankheitsbilder (3D, Schema, GLB);
   Niere-Kontexte szenarien und szenarien-handy: Krankheitsbilder und Medikamente (Harnstau, Stenose, Ramipril, Ibuprofen, GLB).
   Alveole-Kontexte szenarien und szenarien-handy: Krankheitsbilder und Medikamente (Reiter, Karte, je Eintrag 3D und Schema, Werte in erg.gas); Lunge-Kontext szenarien:
   Asthmaanfall, COPD und Salbutamol in 3D (verengte Bronchien, überblähte Lunge).
   In den Modellen koerper, herz, niere und nephron ist der Zurück-Knopf des Atlas ausgeblendet; die
   virtuelle Zeit steht, solange das Organ nachgeladen wird (Bilder sind so unabhängig
   von der Ladezeit und bytegleich zu denen der früheren Einzelseiten).

   Modell koerper (index.html ohne Adresse, Startansicht): desktop (Ganzkörper, die Ausschnitte
   #cam1 bis #cam5, Systemschalter, Auswahl mit Infokarte, ohne Beschriftung, Seitentext), handy,
   datei (file://), webxr, quicklook (AR wie bei Herz und Nephron; Haut, größer; AR ohne Beschriftung)
   und abbau; keine Exporte GLB/STL (hat der Körper nicht). Der Körper
   lädt das Herz-Skript und die Form-Bausteine der Niere und der Lunge im Hintergrund nach; das Nachladen läuft wie bei herz/nephron in echter Zeit.

   Modell niere (index.html#niere): Frontalschnitt der linken Niere, vordere Hälfte abhebbar. Kontexte desktop (Übersicht,
   Seitentext, Exporte GLB statisch, GLB animiert (Strömung) und STL, die Ausschnitte #cam1 bis #cam3, geschlossen, Durchsicht,
   aufgeschnitten, ohne Beschriftung, Info; am Ende die Bilder stroemung (3 s Strömung) und pause (Knopf #bPlay; die zwei Bilder
   „pause“ im Abstand von 1000 ms müssen gleich aussehen, nur ansehen; danach die Lupe an der Papille „lupe“ und „lupe-ohne-adh“ (Chip #lpChips, Knopf #bLupe),
   die Hilfekarte „hilfekarte“ (Reiter, erste Karte) und das Üben „ueben“ (Reiter, Knopf #bQuiz, Beenden #qStop)), handy (am Ende die Lupe „lupe“), datei (file://), webxr (Deckel und
   Knopf #arPause: Beschriftung „Weiter“/„Pause“ steht in erg.ar.pause), quicklook (AR wie beim Nephron; Deckel) und abbau;
   dazu schema (Desktop: Knopf #bSchema, Bilder schema, schema-harnstau, schema-stenose, dann Antippen der Rinde im Schema → schema-info, Schließen #bSchemaX)
   und schema-handy (Schema, Schließen, Harnstau einschalten, Schema wieder öffnen → schema-harnstau).

   Modell nephron (index.html#niere/nephron): Kontext desktop endet mit dem Schema (schema, schema-hyperglykaemie, schema-torasemid), dann die Hilfekarte
   „hilfekarte“ (Reiter „Hilfekarten“, erste Karte in #paneHelp; Karte #hcard) und das Üben „ueben“ (Reiter, Knopf #bQuiz, Beenden #qStop); handy endet nach dem Schema
   mit „hilfekarte“ (Schema vorher mit #bSchemaX zu).

   Modell lunge (index.html#lunge): beide Lungenflügel mit Lappen, Atemwegen, Gefäßen, Rippenfell, Zwerchfell und Brustkorb. Kontexte desktop
   (Übersicht, Seitentext, die Ausschnitte #cam1 bis #cam3 (Bronchialbaum, Hilus und Gefäße, Zwerchfell und Pleura), Durchsicht, ohne Brustkorb,
   ohne Beschriftung, Info; am Ende Atmung: Reiter, Zwerchfell voll, Schema (#bSchema), Ruheatmung, angestrengte Atmung, durchsichtige Rippen mit Druckzahlen,
   Zeitlupe und Pause (#bPlay; die zwei Bilder „schema-pause“ im Abstand von 1000 ms müssen gleich aussehen; die Werte von LungeApp.atmung() stehen in erg.atmung
   und werden von `vergleichen` verglichen); danach die 3D-Lunge, die mitatmet (Schema zu, Ruheatmung „3d-einatmen“, angestrengte Atmung „3d-stress“, Rippen
   durchsichtig), die Hilfekarte („hilfekarte“, „probier“ = „Probier das aus“) und das Üben („ueben“)), handy (Übersicht, Bronchialbaum, Info, am Ende Reiter Atmung
   mit offenem Schema, dann die atmende 3D-Lunge „3d-atmung“), datei (file://) und abbau. Am Ende von desktop steht „auswahl-lappen“ (rechter Unterlappen
   an einem festen Punkt angetippt, Infokarte mit „Alveole hier ansehen“), danach die Lupe Pleuraspalt („lupe“ nach #bLupe, „lupe-pneumothorax“ nach dem Schalter, dann #bLupeX);
   handy endet mit „lupe“. Danach die Exporte (desktop): GLB statisch, GLB animiert (eine Periode der Ruheatmung, 4,2 s: Morph-Ziele und Spuren) und STL (geschlossene Körper, ohne
   Rippenfell, Gefäße und Zwischenrippenmuskeln), dann „nach-export“ (die Atmung läuft weiter). Kontext webxr (AR-Start schaltet die Ruheatmung ein, platziert, Atmen, Knopf #arPause mit
   Beschriftungen in erg.ar.pause, ohne Beschriftung der Strukturen) und quicklook (USDZ ohne Rippenfell-Hülle und Teilchen).
   Der Vergleich des Atmungs-Schemas mit dem Original-Modell (Ebene 1) ist ein eigenes Werkzeug: tools/nachweis.js (Vorlage: tools/originale/).

   Modell alveole (index.html#lunge/alveole): Alveolarsäckchen stark vergrößert mit Bronchiolus, Alveolargang, einer aufgeschnittenen Alveole, Kapillarnetz und den
   Gefäßen. Kontexte desktop (Übersicht, Seitentext, die Ausschnitte #cam1 bis #cam3 (Alveole, Kapillarnetz, Bronchiolus), geschlossen (#bZu), Durchsicht, aufgeschnitten
   ohne Beschriftung, Info; am Ende Gasaustausch: Reiter, 3D nach 3 s (Gasteilchen im Blut und in der Alveole), Schema (#bSchema), nur CO₂, Blutfluss Stopp, schnell mit Atempause,
   Freier Modus, Zeitlupe und Pause (#bPlay; die zwei Bilder „schema-pause“ im Abstand von 1000 ms müssen gleich aussehen; die Werte von AlveoleApp.gas() stehen in erg.gas),
   Hilfekarte, „Probier das aus“ und Üben; danach die Lupe Blut-Luft-Schranke: „lupe“ nach #bLupe, „lupe-oedem“ nach dem Schalter Lungenödem, dann #bLupeX), handy (Übersicht, Info; am Ende Schema, 3D und „lupe“), datei (file://) und abbau; noch ohne Exporte und AR; die Messwerte des Abbaus
   enthalten zusätzlich alveoleApp. Das Schema gegen das Original prüft nicht vergleich.js, sondern nachweis.js (alveole). Am Ende von desktop die Exporte (GLB statisch, GLB animiert mit der
   Atembewegung des Säckchens, STL) und „nach-export"; Kontexte webxr (Knopf #arOffen und #arPause, stark vergrößert) und quicklook (USDZ ohne Teilchen).

   Kontext abbau (Körper, Herz, Niere und Nephron): Organ aufbauen, abbauen, mitten im Aufbau
   abbrechen, neu aufbauen und bedienen, wieder abbauen (Kern.organStarten /
   Kern.organBeenden). Gemessen werden nach jedem Abbau Speicher, Szene, DOM und
   Listener (window, document, #cv); die drei Messungen müssen gleich sein. Die
   Bilder dieses Kontexts haben keine Referenz, sie sind nur anzusehen.

   Modell atlas (index.html): Die Kontexte uebergaenge (Körper, Kamerafahrt und Herz über die Infokarte,
   Zurück-Knopf des Browsers mit Rückfahrt, Wechsel, leere Adresse; Messwerte m1 und m2 müssen gleich sein)
   und fehler (unbekannte Adresse, Ladefehler, „Zum Körper“, Neuversuch, am Ende Ladefehler der Herz-CSS
   nach der Kamerafahrt) haben kein Gegenstück und sind nur anzusehen. Zusätzlich wird der Endzustand nach
   Übergängen geprüft (Standbild #uebergang verborgen, keine inline-opacity/pointer-events auf den Kindern
   von #organ, body und Canvas): bei m1/m2 von uebergaenge, im Kontext uebergaenge-niere (Fahrt zur Niere,
   Standbild, Rückfahrt, Nephron und zurück zur Niere, Fahrt in das Nephron an einer angetippten Stelle der Rinde und zurück) und in fehler (Standbild nach Fahrt mit Ladefehler verborgen). Der Kontext uebergaenge-lunge (Körper → Lunge mit Kamerafahrt, Browser-Zurück mit Rückfahrt, Adresse #lunge, Zurück-Knopf „← Körper“) prüft den Endzustand ebenso, uebergaenge-lunge-handy zeigt dieselbe Fahrt auf dem Handy (Bilder fahrt-lunge und lunge). Der Kontext uebergaenge-alveole (#lunge → Knopf „Alveole“ mit Kamerafahrt, Bild fahrt-alveole, Alveole, Zurück-Knopf „← Lunge“, Browser-Zurück mit Rückfahrt, dann einen Lappen antippen und „Alveole hier ansehen“ (fahrt-alveole-punkt), Alveole, Zurück-Knopf des Atlas; Endzustand wie oben, Ergebnis in erg.uebergaengeAlveole) und uebergaenge-alveole-handy (Bilder fahrt-alveole und alveole auf dem Handy) prüfen die Zoomstufe Lunge → Alveole. Die Kontexte weiterleitung und weiterleitung-datei (file://) prüfen die
   alten Adressen nephron.html, atlas.html#herz, atlas.html und index.html#nephron (im Atlas auf
   #niere/nephron umgeleitet; wird frisch geladen, auch wenn davor index.html offen war): Ziel-Adresse muss stimmen,
   das Organ bzw. der Körper muss bereit sein. Erwartete Fehlermeldungen des Kontexts fehler werden
   gesondert gezählt. Mit --nur wird in ein vorhandenes Ziel hineingemischt.
   Kontexte, die nur in <vorher> stehen und im Werkzeug nicht mehr vorkommen (z. B. die
   früheren atlas-herz-desktop usw.), meldet `vergleichen` als entfallen.
   Bei jedem abweichenden Bild nennt `vergleichen` neben der Zahl der geänderten Pixel den Bereich der
   Unterschiede: das umschließende Rechteck aller geänderten Pixel in Bildpixeln (x und y einschließlich,
   z. B. „Bereich x 519–1182, y 18–98“). So lässt sich einordnen, ob die Abweichung im erwarteten Bereich
   liegt (z. B. nur in der Werkzeugleiste). Bei anderer Bildgröße gibt es keinen Bereich.

   Modell leber (index.html#leber): Leber von vorn mit vier Lappen, Gallenblase, Pfortader, Leberarterie, Lebervenen, Gallenwegen, Zwölffingerdarm und Zwerchfell. Kontexte desktop (Übersicht,
   Seitentext, die Ausschnitte #cam1 bis #cam3 „unterseite“, „leberpforte“, „gallenwege“, Durchsicht, ohne Beschriftung, Info; dann die Strömung: „stroemung“ nach 1,5 s, Pause (#bPlay; die zwei Bilder
   „pause“ im Abstand von 1500 ms müssen gleich aussehen), „nach-dem-essen“ (#bEssen, nach 3 s) und „durchsicht-stroemung“; die Werte von LeberApp.stroemung() stehen in erg.stroemung und werden von
   `vergleichen` verglichen; Schema (#bSchema, erst nüchtern, dann nach dem Essen, Antippen des rechten Lappens → „schema-info“); Hilfekarten („hilfekarte“, erste Karte); Üben „ueben“ (Strukturen
   finden, #bQuiz, die Aufgabe hängt vom festen Zufallsstrom ab) und Wege verfolgen (#bWege: „wege-start“, nach zwei richtigen Stationen über LeberApp.tippe „wege-zwei“, nach zwei Fehlern „wege-leuchtet“)),
   am Ende von desktop die Krankheitsbilder und Medikamente (Reiter, Zeile; „zirrhose“, „zirrhose-karte-zu“ (Karte eingeklappt), „fettleber“, „hepatitis“, „gallenstein“ (Ausschnitt Gallenwege),
   „paracetamol“, „lactulose“, „spironolacton“, „szenario-aus“; die Wirkgrößen LeberApp.szw() stehen in erg.szw und werden von `vergleichen` verglichen) und die Lupe an der Papille („lupe-nuechtern“,
   „lupe-essen“ (Chip data-m="1"), „lupe-stein“ (mit Gallenstein), „lupe-zu“), handy (Übersicht, Info, Schema, Hilfekarte, Wege-Start, am Ende „zirrhose“ und „lupe“), datei (file://; danach die Exporte:
   GLB statisch, GLB animiert (Strömung von Blut und Galle) und STL, dann GLB statisch und animiert mit Zirrhose im Dateinamen; Name, Größe und die Meldung mit Objekten und Dateigröße stehen in erg.exporte)
   und abbau (Ausschnitt wechseln, Infokarte offen lassen); webxr (AR: Start, hinstellen, größer, Pause/Weiter in erg.ar.pause, beenden) und quicklook (USDZ). Atlas-Kontexte uebergaenge-leber (Körper,
   Leber über die Infokarte mit Kamerafahrt „fahrt-leber“, Leber, Browser-Zurück mit Rückfahrt „rueckfahrt-leber“; dann die Adresse #leber direkt, Zurück-Knopf „← Körper“; Endzustand in
   erg.uebergaengeLeber) und uebergaenge-leber-handy („fahrt-leber“, „leber“).

   Modell magen (index.html#magen): Magen von vorn mit Mageneingang, Magengrund, Magenkörper, Magenvorhof, Pförtner, Schleimhaut, Muskulatur, Speiseröhre, Zwölffingerdarm, Magengefäßen, Vagusnerv und
   Zwerchfell. Kontexte desktop (Übersicht, Seitentext, die Ausschnitte #cam1 bis #cam3 „innenansicht“, „mageneingang“, „pfoertner“, Durchsicht, ohne Beschriftung, Info; dann die Strömung: „stroemung“
   nach 1,5 s, Pause (#bPlay; die zwei Bilder „pause“ im Abstand von 1500 ms müssen gleich aussehen), „nach-dem-essen“ (#bEssen, nach 8 s: Füllung und Wellen eingeschwungen),
   „durchsicht-stroemung“ und „nur-fett“ (Stoffe-Schalter); die Werte von MagenApp.stroemung() stehen in erg.stroemung und werden von `vergleichen` verglichen; Schema (#bSchema, erst nüchtern, dann
   nach dem Essen); Hilfekarten („hilfekarte“ = erste Karte, „hilfekarte-pflege“ = vierte, „hilfekarte-modell“ = fünfte); Üben „ueben“ (Strukturen finden, #bQuiz, die Aufgabe hängt vom festen Zufallsstrom ab)
   und Wege verfolgen (#bWege: „wege-start“, nach zwei richtigen Stationen über MagenApp.tippe „wege-zwei“, nach zwei Fehlern „wege-leuchtet“, „wege-eins-fertig“, „wege-zwei-mitte“ (Weg 2 nach Vagusnerv und
   Schleimhaut), „wege-alle-fertig“ („Alle drei Wege geschafft.“; Stand in erg.wege), „wege-beendet“); am Ende die Krankheitsbilder und Medikamente (Reiter, je Eintrag ein Bild: „gastritis“, „gastritis-karte-zu“,
   „geschwuer“ und „pantoprazol“ in der Innenansicht, „reflux“ im Ausschnitt Mageneingang nach dem Essen, „nsar“, „mcp“; „szenario-aus“; Wirkgrößen MagenApp.szw() in erg.szw; dann die Lupe: „lupe-nuechtern“, „lupe-nach-dem-essen“ (Chip),
   „lupe-gastritis“, „lupe-geschwuer“, „lupe-nsar“, „lupe-pantoprazol“, „lupe-belegzelle-pantoprazol“, „lupe-belegzelle“ (Antippen über MagenApp.lupeBelegzelle, nach dem Essen), „lupe-zurueck“)), handy (Übersicht, Info, Innenansicht,
   Schema, Hilfekarte, Üben, Wege-Start, „geschwuer“ in der Innenansicht, „lupe“, „lupe-belegzelle“), datei (file://; die Exporte GLB statisch, GLB animiert, STL, danach mit Magengeschwür in der Innenansicht; Name, Größe und Meldung in erg.exporte),
   webxr (AR wie bei der Leber: Start, hinstellen, größer, Pause/Weiter in erg.ar.pause, beenden), quicklook (USDZ) und abbau (Ausschnitt wechseln, Infokarte offen lassen). Atlas-Kontexte uebergaenge-magen (Körper, Magen über die Infokarte „Magen öffnen“ mit Kamerafahrt „fahrt-magen“, Magen,
   Browser-Zurück mit Rückfahrt „rueckfahrt-magen“; dann die Adresse #magen direkt, Zurück-Knopf „← Körper“; Endzustand in erg.uebergaengeMagen) und uebergaenge-magen-handy („fahrt-magen“, „magen“).

   Modell darm (index.html#darm): Darm von vorn (Zwölffingerdarm, Dünndarm, Dickdarm, Mastdarm, Gekröse, Darmgefäße). Kontexte desktop (Übersicht, Seitentext, die Ausschnitte #cam1 bis #cam4
   „zwoelffingerdarm“, „duenndarm“, „blinddarm“, „mastdarm“, Durchsicht, ohne Beschriftung, Info; dann die Strömung: „stroemung“ nach 1,5 s, Pause (#bPlay; die zwei Bilder „pause“ im Abstand von
   1500 ms müssen gleich aussehen), „nach-dem-essen“ (#bEssen, nach 12 s), „durchsicht-stroemung“, Ausschnitt Zwölffingerdarm und Dünndarm nach dem Essen („zwoelffingerdarm-essen“, „duenndarm-essen“),
   „nur-fett“ (Stoffe-Schalter); die Werte von DarmApp.stroemung() stehen in erg.stroemung und werden von `vergleichen` verglichen; Schema (#bSchema, erst nüchtern, dann nach dem Essen); Hilfekarten
   („hilfekarte“, „hilfekarte-pflege“, „hilfekarte-modell“), Üben „ueben“ (Strukturen finden, hängt vom festen Zufallsstrom ab) und Wege verfolgen („wege-start“, nach zwei richtigen Stationen über
   DarmApp.tippe „wege-zwei“, nach zwei Fehlern „wege-leuchtet“, „wege-eins-fertig“, „wege-zwei-mitte“ (Weg 2 nach der Papille), „wege-alle-fertig“ (nach drei von vier Wegen, daher keine Abschlusszeile; Stand in erg.wege),
   „wege-beendet“; „hilfekarte-modell“ ist die sechste Karte; am Ende neu: „hilfekarte-aufnahme“, „wege-fett-start“, „wege-fett-fertig“ (Weg 4 „Weg des Fetts“, „Alle vier Wege geschafft.“; Stand in erg.wegeFett),
   bei Pause und fester Uhr (DarmApp.uhr(t) setzt die Uhr; erg.stroemung.imGefaess = Teilchen in den Gefäßen) „gefaesse-durchsicht“ (30 s nach dem Essen), „gefaesse-fett“ (nur Fett, 45 s), „stuhl-after“ (Ausschnitt Mastdarm, 140 s),
   „schema-gefaesse“ (45 s), „info-lymphe“), handy (Übersicht, Info, Dünndarm, Schema, Hilfekarte, Üben, Wege-Start, am Ende „schema-gefaesse“), datei (file://) und abbau (Ausschnitt wechseln, Infokarte offen lassen); keine Exporte, kein AR. Atlas-Kontexte
   uebergaenge-darm (Körper, Dünndarm wählen, Infokarte „Darm öffnen“, Kamerafahrt „fahrt-darm“, Darm, Browser-Zurück mit Rückfahrt „rueckfahrt-darm“; dann die Adresse #darm direkt, Zurück-Knopf
   „← Körper“; Endzustand in erg.uebergaengeDarm) und uebergaenge-darm-handy („fahrt-darm“, „darm“).
   Modell parkinson (index.html#gehirn/parkinson): desktop (Übersicht, Reiter, 13 Einstellungen, Symptomwerte aller Arten, zweimal pause), handy, datei, abbau. Atlas: uebergaenge-parkinson.
   Modell neuron (index.html#gehirn/neuron): desktop (Übersicht, Seitentext, Ausschnitte, Durchsicht, ohne Beschriftung, ohne Umgebung, Info, Reiter „Reiz“ und „Myelin & MS“, Strömung an festen
   Zeiten und zweimal pause, Üben, MS leicht/mittel/schwer, beide Medikamente, Schlaganfall bedroht/abgestorben/gesund), handy (Auswahl), datei, abbau. Atlas: uebergaenge-neuron (Gehirn → Knopf
   „Neuron“ → Browser-Zurück; dann mit Verschluss der A. cerebri media rechts hin und mit „← Gehirn“ zurück; Endzustand in erg.uebergaengeNeuron) und uebergaenge-neuron-handy.
   Modell zotte (index.html#darm/zotte): desktop (Übersicht, Seitentext, zotte-innen, oberflaeche, krypten, durchsicht, ohne-beschriftung, info; dann die Strömung: stroemung, zweimal pause (müssen gleich sein), nach-dem-essen (12 s), durchsicht-stroemung, nur-fett – Werte von ZotteApp.stroemung() in erg.stroemung –, Schema nüchtern und nach dem Essen, Hilfekarten, Üben, Wege verfolgen mit wege-start, wege-zwei, wege-leuchtet, wege-alle-fertig und erg.wege), handy (dazu schema, hilfekarte, wege-start), datei, abbau; Atlas-Kontexte uebergaenge-zotte (Darm, Knopf „Zotte“ mit
   Kamerafahrt „fahrt-zotte“, Zotte, Zurück-Knopf „← Darm“, Browser-Zurück mit Rückfahrt „rueckfahrt-darm“; dann den Leerdarm antippen, „Dünndarmzotte hier ansehen“ „fahrt-zotte-punkt“, Zurück-Knopf des Atlas;
   Endzustand in erg.uebergaengeZotte) und uebergaenge-zotte-handy („fahrt-zotte“, „zotte“).

   Modell laeppchen (index.html#leber/laeppchen): ein Leberläppchen mit Zentralvene, Zellbalken, Sinusoiden, Gallenkanälchen, Kupffer-Zellen, Ästen an den Ecken, Sammelvene und den Nachbarläppchen als
   Glas. Kontexte desktop (Übersicht, Seitentext, die Ausschnitte #cam1 bis #cam3 „periportalfeld“, „zentralvene“, „sinusoid“, Durchsicht, ohne Beschriftung, Info; dann die Strömung: „stroemung“ nach
   1,5 s, Pause (#bPlay; die zwei Bilder „pause“ im Abstand von 1500 ms müssen gleich aussehen), „nach-dem-essen“ (#bEssen, nach 3 s: Zellen heller, Zucker biegt in die Zellen ab) und „stoffe-aus“ (die
   drei Schalter unter „Stoffe“ aus); die Werte von LaeppchenApp.stroemung() stehen in erg.stroemung; Schema (#bSchema, erst nüchtern, dann nach dem Essen, Antippen der Zentralvene → „schema-info“);
   Hilfekarten („hilfekarte“), Üben „ueben“ (Strukturen finden, hängt vom festen Zufallsstrom ab) und Wege verfolgen („wege-start“, nach zwei richtigen Stationen über LaeppchenApp.tippe „wege-zwei“, nach
   zwei Fehlern „wege-leuchtet“); am Ende die Krankheitsbilder und Medikamente („zirrhose“, „fettleber“, „hepatitis“ (Ausschnitt Periportalfeld), „gallenstein“, „paracetamol“, „lactulose“, „spironolacton“,
   „szenario-aus“; Wirkgrößen LaeppchenApp.szw() in erg.szw) und die Lupe am Sinusoid („lupe-gesund“, „lupe-zirrhose“ (Chip data-z="1"), „lupe-aus-krankheitsbild“ (Zirrhose gewählt: die Lupe beginnt mit
   „Zirrhose“), „lupe-zu“)), handy (Übersicht, Info, Schema, Hilfekarte, Wege-Start, am Ende „zirrhose“ und „lupe“), datei (file://; danach die Exporte wie bei der Leber, 100-fach vergrößert), abbau, webxr und
   quicklook wie bei der Leber. Atlas-Kontexte uebergaenge-laeppchen (Leber, Knopf „Läppchen“
   mit Kamerafahrt „fahrt-laeppchen“, Läppchen, Zurück-Knopf „← Leber“, Browser-Zurück mit Rückfahrt „rueckfahrt-leber“; dann einen Lappen an einem festen Punkt antippen, „Leberläppchen hier ansehen“
   („fahrt-laeppchen-punkt“, „laeppchen-von-leber“), Zurück-Knopf des Atlas zurück zur Leber „leber-von-laeppchen“; Endzustand in erg.uebergaengeLaeppchen) und uebergaenge-laeppchen-handy („fahrt-laeppchen“, „laeppchen“).

   Web-App (Service Worker sw.js, core/offline.js; alle ohne Referenz, nur über http, Kontexte in Atlas):
   offline (Speicher des Service Workers = DATEIEN der sw.js, Name anatomie-<VERSION>; dann ohne Netz
   neu laden: Körper, Herz, Nephron und Niere müssen bereit sein; Bilder nur anzusehen), update (neue Version der
   sw.js wird unterschoben: Hinweis #atlasUpdateBox, Kreuz, erneutes Laden, Klick auf „neu laden“ und
   Speicher der neuen Version; Warten in echter Zeit), update-handy (Lage des Hinweises auf dem Handy)
   und offline-datei (file://: keine Anmeldung, kein Hinweis, keine Konsolenfehler). Außerdem prüft
   `aufnehmen` einmal tools/version.js (Version in sw.js aktuell, Liste vollständig); Ergebnis erg.version.
   Fehlt sw.js in der Quelle (alter Stand), werden diese Kontexte übersprungen.
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), crypto = require('crypto');
const { execSync } = require('child_process');

function ladePlaywright() {
  try { return require('playwright'); } catch (e) { /* global installiert? */ }
  try { return require(path.join(execSync('npm root -g', { encoding: 'utf8' }).trim(), 'playwright')); } catch (e) { /* fehlt */ }
  console.error('Playwright fehlt: npm install -g playwright && npx playwright install chromium');
  process.exit(2);
}
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
/* WebGL über SwiftShader; DOM und SVG in Software rastern, ohne Teil-Raster und erst nach allen
   Compositor-Stufen zeichnen – sonst schwanken einzelne Kantenpixel von Lauf zu Lauf */
const CHROMIUM_ARGS = ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-rasterization',
  '--disable-partial-raster', '--run-all-compositor-stages-before-draw', '--disable-checker-imaging',
  '--disable-threaded-animation', '--disable-threaded-scrolling', '--disable-new-content-rendering-timeout'];
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

/* =====================================================================
   1. Im Browser (vor allen Skripten der Seite)
   ===================================================================== */
/* Virtuelle Zeit: Date, performance.now, Timer und requestAnimationFrame
   laufen nur über __zeit.weiter(ms, frameMs). Frames fallen auf Vielfache
   von frameMs, Timer dazwischen in zeitlicher Reihenfolge. */
function initZeit(opt) {
  const R = { setTimeout: window.setTimeout.bind(window), Date: window.Date };
  let now = 0, seq = 0;
  const timers = new Map(), frames = new Map();
  function FakeDate(...a) {
    if (!new.target) return new R.Date(opt.epoch + now).toString();
    return a.length ? new R.Date(...a) : new R.Date(opt.epoch + now);
  }
  FakeDate.prototype = R.Date.prototype;
  FakeDate.now = () => opt.epoch + now; FakeDate.parse = R.Date.parse; FakeDate.UTC = R.Date.UTC;
  window.Date = FakeDate;
  performance.now = () => now;
  window.setTimeout = (fn, ms, ...args) => { const id = ++seq; timers.set(id, { at: now + Math.max(0, Number(ms) || 0), fn, args }); return id; };
  window.setInterval = (fn, ms, ...args) => { const iv = Math.max(1, Number(ms) || 0), id = ++seq; timers.set(id, { at: now + iv, fn, args, iv }); return id; };
  window.clearTimeout = window.clearInterval = (id) => { timers.delete(id); };
  window.requestAnimationFrame = (fn) => { const id = ++seq; frames.set(id, fn); return id; };
  window.cancelAnimationFrame = (id) => { frames.delete(id); };
  /* echte Pause: Promise-Ketten der Seite laufen zu Ende, bevor der nächste Timer kommt */
  const pause = () => new Promise((r) => { const ch = new MessageChannel(); ch.port1.onmessage = () => r(); ch.port2.postMessage(0); });
  const rufe = (fn, args) => { try { if (typeof fn === 'function') fn(...args); else (0, eval)(String(fn)); } catch (e) { R.setTimeout(() => { throw e; }); } };
  async function timerBis(t) {
    for (;;) {
      let best = null, bid = 0;
      for (const [id, tm] of timers) if (tm.at <= t && (!best || tm.at < best.at || (tm.at === best.at && id < bid))) { best = tm; bid = id; }
      if (!best) return;
      now = Math.max(now, best.at);
      if (best.iv) best.at += best.iv; else timers.delete(bid);
      rufe(best.fn, best.args);
      await pause();
    }
  }
  window.__zeit = {
    get now() { return now; },
    async weiter(ms, frameMs) {
      const end = now + ms;
      for (;;) {
        const nf = (Math.floor(now / frameMs) + 1) * frameMs;
        if (nf > end) { await timerBis(end); now = end; return; }
        await timerBis(nf); now = nf;
        const cbs = [...frames.values()]; frames.clear();
        for (const fn of cbs) rufe(fn, [now]);
        await pause();
      }
    }
  };
  /* fester Zufall (mulberry32) */
  let s = opt.seed | 0;
  Math.random = function () { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  /* gleiche Rechenkerne auf jedem Rechner (das Herz wählt danach die Netzfeinheit) */
  Object.defineProperty(Navigator.prototype, 'hardwareConcurrency', { get: () => opt.kerne, configurable: true });
}

/* Laufende Ladevorgänge zählen (Skripte und Stylesheets, die die Seite einfügt). Die virtuelle Zeit rückt erst vor,
   wenn nichts mehr lädt (siehe weiter): sonst hinge die Zahl der Schritte, z. B. während ein Organ im Aufbau
   Kern.formLaden abwartet, von der echten Ladezeit ab, und Teilchen stünden in einer anderen Phase. */
function initLaden() {
  window.__laedt = 0;
  const beobachte = (n) => {
    if (n.__gezaehlt || !((n.tagName === 'SCRIPT' && n.src) || (n.tagName === 'LINK' && n.rel === 'stylesheet'))) return;
    n.__gezaehlt = true; n.__offen = true; window.__laedt++;
    n.__fertig = () => { if (!n.__offen) return; n.__offen = false; window.__laedt--; };
    n.addEventListener('load', n.__fertig); n.addEventListener('error', n.__fertig);
  };
  /* vor dem Laden wieder entfernt (z. B. Organ-CSS bei schnellem Wechsel): kein load-Ereignis mehr, also abzählen */
  new MutationObserver((ms) => { for (const m of ms) { for (const n of m.addedNodes) beobachte(n); for (const n of m.removedNodes) if (n.__offen && !n.isConnected) n.__fertig(); } })
    .observe(document, { childList: true, subtree: true });
}

/* Downloads abfangen: Blob-Links, die per a.click() ausgelöst werden */
function initDownloads() {
  const blobs = new Map(), create = URL.createObjectURL, click = HTMLAnchorElement.prototype.click;
  window.__downloads = [];
  URL.createObjectURL = function (o) { const u = create.call(URL, o); if (o instanceof Blob) blobs.set(u, o); return u; };
  HTMLAnchorElement.prototype.click = function () {
    const href = (this.getAttribute('href') || '').split('#')[0];
    if (blobs.has(href)) { window.__downloads.push({ name: this.download || '', rel: this.rel || '', blob: blobs.get(href) }); return; }
    return click.call(this);
  };
}

/* Listener zählen (nur Kontext abbau): add/removeEventListener auf window, document und #cv.
   Wie im Browser gilt ein Listener je (Typ, Handler, capture) nur einmal; AbortSignal und once
   werden nicht nachgebildet. __listener() liefert je Ziel die Anzahl je Typ. */
function initListener() {
  const ziele = { window: new Set(), document: new Set(), cv: new Set() };
  const ids = new WeakMap(); let nr = 0;
  const ziel = (o) => o === window ? 'window' : o === document ? 'document' : (o instanceof HTMLCanvasElement && o.id === 'cv') ? 'cv' : null;
  const schluessel = (typ, h, opt) => {
    if (h === null || (typeof h !== 'function' && typeof h !== 'object')) return null;
    if (!ids.has(h)) ids.set(h, ++nr);
    return typ + '|' + ids.get(h) + '|' + !!(opt && typeof opt === 'object' ? opt.capture : opt);
  };
  const add = EventTarget.prototype.addEventListener, rem = EventTarget.prototype.removeEventListener;
  EventTarget.prototype.addEventListener = function (typ, h, opt) {
    const z = ziel(this), k = z && schluessel(String(typ), h, opt);
    if (k) ziele[z].add(k);
    return add.call(this, typ, h, opt);
  };
  EventTarget.prototype.removeEventListener = function (typ, h, opt) {
    const z = ziel(this), k = z && schluessel(String(typ), h, opt);
    if (k) ziele[z].delete(k);
    return rem.call(this, typ, h, opt);
  };
  window.__listener = () => {
    const r = {};
    for (const z of Object.keys(ziele)) { r[z] = {}; for (const k of [...ziele[z]].sort()) { const typ = k.split('|')[0]; r[z][typ] = (r[z][typ] || 0) + 1; } }
    return r;
  };
}

/* AR Quick Look: der Browser gibt vor, rel="ar" zu kennen (wie Safari auf iPhone/iPad) */
function initQuickLook() {
  const sup = DOMTokenList.prototype.supports;
  DOMTokenList.prototype.supports = function (t) { return t === 'ar' ? true : sup.call(this, t); };
}

/* Atlas: Zurück-Knopf ausblenden, damit Bilder und Seitentext mit der Einzelseite vergleichbar sind */
function initAtlasZurueckAus() {
  /* Konstruierbares Stylesheet statt <style>-Element: die Content-Security-Policy der Seite erlaubt keine <style>-Elemente */
  const s = new CSSStyleSheet();
  s.replaceSync('#atlasZurueck{display:none !important}');
  document.adoptedStyleSheets = [s];
}

/* WebXR: nachgebildetes AR-Gerät. Kamera 0,9 m vor einer Tischfläche,
   jeder Hit-Test trifft die Fläche; gerendert wird in die normale Leinwand. */
function initWebXR() {
  const eye = [0, 0.30, 0.15], ziel = [0, 0.17, -0.75], hit = [0, 0, -0.75];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
  const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const z = nrm(sub(eye, ziel)), x = nrm(crs([0, 1, 0], z)), y = crs(z, x);
  const VIEW = new Float32Array([x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, eye[0], eye[1], eye[2], 1]);
  const HIT = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, hit[0], hit[1], hit[2], 1]);
  function proj(n, f) {
    const t = 1 / Math.tan(27.5 * Math.PI / 180), a = window.innerWidth / window.innerHeight;
    return new Float32Array([t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]);
  }
  class Sitzung extends EventTarget {
    constructor() {
      super();
      this.renderState = { baseLayer: null, depthNear: 0.1, depthFar: 1000 };
      this.inputSources = []; this.environmentBlendMode = 'alpha-blend'; this.visibilityState = 'visible';
      this.domOverlayState = { type: 'screen' }; this.beendet = false;
    }
    updateRenderState(s) { Object.assign(this.renderState, s); }
    requestReferenceSpace(type) { return Promise.resolve({ type }); }
    requestHitTestSource() { return Promise.resolve({ cancel() {} }); }
    requestAnimationFrame(cb) {
      const s = this;
      return window.requestAnimationFrame((t) => {
        if (s.beendet) return;
        const P = proj(s.renderState.depthNear, s.renderState.depthFar);
        cb(t, {
          session: s,
          getViewerPose() { return { transform: { matrix: VIEW }, views: [{ eye: 'none', transform: { matrix: VIEW }, projectionMatrix: P }] }; },
          getHitTestResults() { return [{ getPose() { return { transform: { matrix: HIT } }; } }]; },
          getPose() { return null; }
        });
      });
    }
    cancelAnimationFrame(id) { window.cancelAnimationFrame(id); }
    end() { if (!this.beendet) { this.beendet = true; this.dispatchEvent(new Event('end')); } return Promise.resolve(); }
  }
  const xr = {
    isSessionSupported: (mode) => Promise.resolve(mode === 'immersive-ar'),
    requestSession(mode, init) {
      init = init || {};
      window.__xrAnfrage = {
        modus: mode, benoetigt: init.requiredFeatures || [], optional: init.optionalFeatures || [],
        overlay: init.domOverlay && init.domOverlay.root ? init.domOverlay.root.id : null,
        nutzergeste: !!(navigator.userActivation && navigator.userActivation.isActive)
      };
      window.__xrSitzung = new Sitzung();
      return Promise.resolve(window.__xrSitzung);
    },
    addEventListener() {}, removeEventListener() {}
  };
  Object.defineProperty(navigator, 'xr', { get: () => xr, configurable: true });
  window.XRWebGLLayer = class {
    constructor(s, gl) { this.gl = gl; this.framebuffer = null; }
    get framebufferWidth() { return this.gl.drawingBufferWidth; }
    get framebufferHeight() { return this.gl.drawingBufferHeight; }
    getViewport() { return { x: 0, y: 0, width: this.gl.drawingBufferWidth, height: this.gl.drawingBufferHeight }; }
  };
  for (const C of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) if (C) C.prototype.makeXRCompatible = () => Promise.resolve();
}

/* =====================================================================
   2. Abläufe je Modell
   ===================================================================== */
const DESKTOP = { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 };
const HANDY = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };

/* Kontext abbau: gemeinsamer Ablauf; bedienung(t) bedient das neu aufgebaute Organ (Modell-spezifisch) */
async function abbauAblauf(t, name, bedienung) {
  await t.weiter(1500);
  if (!(await t.js(() => typeof Kern !== 'undefined' && typeof Kern.organStarten === 'function' && typeof Kern.organBeenden === 'function'))) {
    t.erg.abbau = { m1: 'nicht vorhanden', gleich: null };
    process.stdout.write('  abbau ' + name + ': nicht vorhanden\n');
    return;
  }
  /* Messwerte: Speicher, Szene (nur Rahmen-Objekte), DOM und Listener */
  const messen = () => t.js((n) => {
    const R = Kern.Rahmen, info = R.renderer.info, kinder = (id) => { const e = document.getElementById(id); return e ? e.childNodes.length : null; };
    const m = {
      geometrien: info.memory.geometries, texturen: info.memory.textures, programme: info.programs.length,
      szene: R.szene.children.map((c) => c.type + (c.name ? ':' + c.name : '')),
      organ: kinder('organ'), labels: kinder('labels'), leaders: kinder('leaders'),
      bodyKinder: document.body.childElementCount, bodyKlasse: document.body.className,
      herzApp: typeof window.HerzApp !== 'undefined', koerperApp: typeof window.KoerperApp !== 'undefined', niereApp: typeof window.NiereApp !== 'undefined', listener: window.__listener()
    };
    if (n === 'lunge') m.lungeApp = typeof window.LungeApp !== 'undefined';   /* nur beim Modell lunge (die Messwerte der übrigen bleiben gleich) */
    if (n === 'alveole') m.alveoleApp = typeof window.AlveoleApp !== 'undefined';   /* nur beim Modell alveole */
    if (n === 'leber') m.leberApp = typeof window.LeberApp !== 'undefined';   /* nur beim Modell leber */
    if (n === 'laeppchen') m.laeppchenApp = typeof window.LaeppchenApp !== 'undefined';   /* nur beim Modell laeppchen */
    if (n === 'magen') m.magenApp = typeof window.MagenApp !== 'undefined';   /* nur beim Modell magen */
    if (n === 'darm') m.darmApp = typeof window.DarmApp !== 'undefined';   /* nur beim Modell darm */
    if (n === 'zotte') m.zotteApp = typeof window.ZotteApp !== 'undefined';   /* nur beim Modell zotte */
    if (n === 'parkinson') m.parkinsonApp = typeof window.ParkinsonApp !== 'undefined';   /* nur beim Modell parkinson */
    if (n === 'neuron') m.neuronApp = typeof window.NeuronApp !== 'undefined';   /* nur beim Modell neuron */
    return m;
  }, name);
  const beenden = () => t.js(() => Kern.organBeenden());
  await beenden(); const m1 = await messen();
  await t.js((n) => { Kern.organStarten(n); }, name); await t.weiter(50); await beenden(); await t.weiter(2000); const m2 = await messen();
  await t.js((n) => { window.__organFertig = false; Kern.organStarten(n).then(() => { window.__organFertig = true; }); }, name);
  const t0 = Date.now();
  while (!(await t.js(() => window.__organFertig))) {
    if (Date.now() - t0 > 300000) throw new Error('Organ wurde nach dem Neuaufbau nicht fertig');
    await t.weiter(50);
  }
  await t.weiter(1500); await t.bild('neuaufbau');
  await bedienung(t);
  await beenden(); await t.weiter(500); const m3 = await messen();
  const felder = [];
  for (const k of Object.keys(m1)) if (JSON.stringify(m1[k]) !== JSON.stringify(m2[k]) || JSON.stringify(m1[k]) !== JSON.stringify(m3[k])) felder.push(k);
  t.erg.abbau = { m1, m2, m3, gleich: !felder.length };
  process.stdout.write('  abbau ' + name + ': ' + (felder.length ? 'ABWEICHUNG in ' + felder.join(', ') : 'gleich') + '\n');
  if (felder.length) for (const k of felder) process.stdout.write('    ' + k + ': ' + JSON.stringify([m1[k], m2[k], m3[k]]) + '\n');
}

/* Krankheitsbilder und Medikamente von Darm und Zotte (C2a): je Eintrag sofort setzen (Prüf-Schnittstelle, App.szenario), Karte einklappen, Bild; die Strömung steht still (Pause) */
const DARM_SZ = ['durchfall', 'verstopfung', 'zoeliakie', 'divertikulitis', 'crohn', 'colitis', 'trinkloesung', 'loperamid', 'macrogol', 'budesonidCrohn', 'budesonidColitis'];
async function szenarienBilder(t, app, ids, vor) {
  for (const id of ids) {
    await t.js((x) => window[x[0]].szenario(x[1]), [app, id]); await t.weiter(2500);
    await t.js(() => { const b = document.getElementById('bCardMin'); if (b && b.textContent !== '+') b.click(); }); await t.weiter(600);
    await t.bild((vor || 'sz-') + id);
  }
}
const MODELLE = {
  koerper: {
    datei: 'index.html',
    bereit: () => !!(window.KoerperApp && window.KoerperApp.ready),
    kontexte: {
      desktop: { opt: DESKTOP, async ablauf(t) {
        const sys = (id, m) => t.klick('#sys-' + id + ' .seg button[data-m="' + m + '"]');
        const waehle = (id) => t.js((i) => window.KoerperApp.waehle(i), id);
        await t.weiter(1500); await t.bild('uebersicht'); await t.text();
        for (const [i, name] of [[1, 'kopf-hals'], [2, 'brustkorb'], [3, 'bauch'], [4, 'becken'], [5, 'ruecken']]) {
          await t.klick('#cam' + i); await t.weiter(900); await t.bild(name);
        }
        await t.klick('#cam0'); await t.weiter(900);
        await sys('skelett', 'aus'); await t.weiter(600); await t.bild('skelett-aus'); await t.klick('#bAlle');
        await sys('verdauung', 'glas'); await t.weiter(600); await t.bild('verdauung-glas'); await t.klick('#bAlle');
        await sys('haut', 'aus'); await t.weiter(600); await t.bild('haut-aus'); await t.klick('#bAlle');
        await waehle('herz'); await t.weiter(600); await t.bild('auswahl-herz');
        await waehle('leber'); await t.weiter(600); await t.bild('auswahl-leber');
        await waehle(null); await t.klick('#bLab'); await t.weiter(600); await t.bild('ohne-beschriftung');
      } },
      handy: { opt: HANDY, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
        await t.klick('#cam3'); await t.weiter(900); await t.bild('bauch');
        await t.klick('#cam0'); await t.js(() => window.KoerperApp.waehle('herz')); await t.weiter(900); await t.bild('auswahl-herz');
      } },
      datei: { opt: DESKTOP, lokal: true, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
      } },
      webxr: { opt: DESKTOP, init: [initWebXR], async ablauf(t) {
        await t.weiter(1500);
        await t.klick('#bAR'); await t.weiter(600); await t.bild('start');
        await t.js(() => window.__xrSitzung.dispatchEvent(new Event('select'))); await t.weiter(900); await t.bild('platziert');
        await t.klick('#arHaut'); await t.weiter(1400); await t.bild('ohne-haut');
        await t.klick('#arBig'); await t.klick('#arBig'); await t.klick('#arBig'); await t.weiter(900); await t.bild('groesser');
        await t.klick('#arEnd'); await t.weiter(900); await t.bild('beendet');
        t.erg.ar.webxr = await t.js(() => window.__xrAnfrage || null);
      } },
      quicklook: { opt: DESKTOP, init: [initQuickLook], async ablauf(t) {
        await t.weiter(1500);
        await t.export('#bAR', 'ar-quicklook-usdz', 200); await t.bild('vorbereitet');
      } },
      abbau: { opt: DESKTOP, init: [initListener], ablauf: (t) => abbauAblauf(t, 'koerper', async (t) => {
        await t.klick('#cam3'); await t.weiter(900); await t.bild('bauch');
        await t.klick('#cam0'); await t.js(() => window.KoerperApp.waehle('leber')); await t.weiter(600); await t.bild('auswahl-leber');
        await t.klick('#bCls'); await t.weiter(300);
      }) }
    }
  },
  herz: {
    datei: 'index.html',
    bereit: () => !!(window.HerzApp && window.HerzApp.ready),
    kontexte: {
      desktop: { opt: DESKTOP, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht'); await t.text();
        await t.export('#bGlbS', 'glb-statisch'); await t.export('#bGlbA', 'glb-animiert'); await t.export('#bStl', 'stl');
        await t.ruhe(6000);
        await t.klick('#cam1'); await t.weiter(900); await t.bild('klappen');
        await t.klick('#cam2'); await t.weiter(900); await t.bild('rechtes-herz');
        await t.klick('#cam3'); await t.weiter(900); await t.bild('linkes-herz');
        await t.klick('#cam0'); await t.klick('#bClosed'); await t.weiter(1400); await t.bild('geschlossen');
        await t.klick('#bSee'); await t.weiter(600); await t.bild('geschlossen-durchsicht');
        await t.klick('#bSee'); await t.klick('#bOpen'); await t.klick('#bLab'); await t.weiter(1400); await t.bild('ohne-beschriftung');
        await t.klick('#bLab'); await t.klick('#row-lv'); await t.weiter(900); await t.bild('info-linke-kammer');
        await t.klick('#bCls'); await t.klick('#bSchema'); await t.weiter(900); await t.bild('schema');
        await t.klick('#bSchemaX'); await t.klick('#bLupe'); await t.weiter(900); await t.bild('lupe');
        await t.klick('#bLupeX'); await t.klick('#bErr'); await t.weiter(900); await t.bild('erregung');
        await t.klick('#bErr'); await t.taste('Escape'); await t.klick('#fLu'); await t.weiter(900); await t.bild('lungenkreislauf');
        await t.klick('#fAll'); await t.klick('#bHand'); await t.klick('#hV'); await t.weiter(900); await t.bild('handbetrieb');
        await t.klick('#bAuto'); await t.klick('#wkS'); await t.weiter(900); await t.bild('aorta-starr');
        await t.klick('#wkE'); await t.taste('Escape');
        await t.klick('#rail .tabs .tab:text-is("Hilfekarten")'); await t.klick('#rail .dis[data-card] >> nth=0'); await t.weiter(600); await t.bild('hilfekarte');
        await t.klick('#rail .tabs .tab:text-is("\u00dcben")'); await t.klick('#bQuiz'); await t.weiter(600); await t.bild('ueben');
        await t.klick('#qStop'); await t.klick('#rail .tabs .tab:text-is("Strukturen")');
        await t.klick('#bAR'); await t.weiter(300); await t.bild('ar-ohne-geraet');
      } },
      handy: { opt: HANDY, async ablauf(t) {          /* ohne Ausschnitt-Knöpfe: die blendet das Handy-Layout aus */
        await t.weiter(1500); await t.bild('uebersicht');
        await t.klick('#bClosed'); await t.weiter(1400); await t.bild('geschlossen');
        await t.klick('#bOpen'); await t.klick('#bSchema'); await t.weiter(1400); await t.bild('schema');
        await t.klick('#bSchemaX'); await t.klick('#bLupe'); await t.weiter(900); await t.bild('lupe');
        await t.klick('#bLupeX'); await t.klick('#row-lv'); await t.weiter(900); await t.bild('info-linke-kammer');
      } },
      szenarien: { opt: DESKTOP, async ablauf(t) {     /* Krankheitsbilder: 3D und Schema je Eintrag, dazu animierter GLB-Export (Linksherzinsuffizienz) */
        await t.weiter(1500); await t.klick('#rail .tabs .tab:text-is("Krankheiten")');
        for (const [name, datei] of [['Linksherzinsuffizienz', 'linksherzinsuffizienz'], ['Rechtsherzinsuffizienz', 'rechtsherzinsuffizienz'], ['Globalinsuffizienz', 'globalinsuffizienz']]) {
          const zeile = '#rail .dis:has(b:text-is("' + name + '"))';
          await t.klick(zeile); await t.weiter(4000); await t.bild(datei);
          await t.klick('#bSchema'); await t.weiter(900); await t.bild(datei + '-schema'); await t.klick('#bSchemaX');
          await t.klick(zeile); await t.weiter(1500);
        }
        await t.klick('#rail .dis:has(b:text-is("Linksherzinsuffizienz"))'); await t.weiter(1500);
        await t.export('#bGlbA', 'glb-animiert-lhi');
        await t.klick('#rail .dis:has(b:text-is("Linksherzinsuffizienz"))'); await t.weiter(1500);
        /* Aortenklappenstenose: Ausschnitt Klappen in der Systole (Zeit fest) */
        await t.klick('#rail .dis:has(b:text-is("Aortenklappenstenose"))'); await t.weiter(4000);
        await t.klick('#cam1'); await t.weiter(2900); await t.bild('aortenklappenstenose-klappen');
        await t.klick('#cam0'); await t.klick('#rail .dis:has(b:text-is("Aortenklappenstenose"))'); await t.weiter(1500);
        /* Vorhofflimmern: 3D und Erregung */
        await t.klick('#rail .dis:has(b:text-is("Vorhofflimmern"))'); await t.weiter(4000); await t.bild('vorhofflimmern');
        await t.klick('#bErr'); await t.weiter(900); await t.bild('vorhofflimmern-erregung'); await t.klick('#bErr');
        await t.klick('#rail .dis:has(b:text-is("Vorhofflimmern"))'); await t.weiter(1500);
        /* Herzinfarkt: geschlossen, geöffnet, EKG mit ST-Hebung; danach Rückkehr zu den Originalfarben */
        const mi = '#rail .dis:has(b:text-is("Herzinfarkt (Vorderwand)"))';
        await t.klick(mi); await t.klick('#bClosed'); await t.weiter(4000); await t.bild('vorderwandinfarkt');
        await t.klick('#bOpen'); await t.weiter(1400); await t.bild('vorderwandinfarkt-offen');
        await t.klick('#bErr'); await t.weiter(900); await t.bild('vorderwandinfarkt-ekg'); await t.klick('#bErr');
        await t.klick(mi); await t.weiter(1500);
        await t.klick('#bClosed'); await t.weiter(1400); await t.bild('nach-infarkt-geschlossen');
        await t.klick('#bOpen'); await t.weiter(1400);
        /* Medikamente: Metoprolol und Glyceroltrinitrat, danach zurück zu den Krankheiten */
        await t.klick('#rail .tabs .tab:text-is("Medikamente")');
        for (const [name, datei] of [['Beloc-Zok® (Metoprolol)', 'metoprolol'], ['Nitrolingual® (Glyceroltrinitrat)', 'glyceroltrinitrat']]) {
          const zeile = '#rail .dis:has(b:text-is("' + name + '"))';
          await t.klick(zeile); await t.weiter(4000); await t.bild(datei);
          await t.klick(zeile); await t.weiter(1500);
        }
        await t.klick('#rail .tabs .tab:text-is("Krankheiten")');
      } },
      datei: { opt: DESKTOP, lokal: true, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
      } },
      webxr: { opt: DESKTOP, init: [initWebXR], async ablauf(t) {
        await t.weiter(1500);
        await t.klick('#bAR'); await t.weiter(600); await t.bild('start');
        await t.js(() => window.__xrSitzung.dispatchEvent(new Event('select'))); await t.weiter(900); await t.bild('platziert');
        await t.klick('#arOpen'); await t.weiter(1400); await t.bild('geschlossen');
        await t.klick('#arEnd'); await t.weiter(900); await t.bild('beendet');
        t.erg.ar.webxr = await t.js(() => window.__xrAnfrage || null);
      } },
      quicklook: { opt: DESKTOP, init: [initQuickLook], async ablauf(t) {
        await t.weiter(1500);
        await t.export('#bAR', 'ar-quicklook-usdz', 200); await t.bild('vorbereitet');
      } },
      abbau: { opt: DESKTOP, init: [initListener], ablauf: (t) => abbauAblauf(t, 'herz', async (t) => {
        await t.klick('#cam1'); await t.weiter(900); await t.bild('klappen');
        await t.klick('#cam0'); await t.klick('#rail .tabs .tab:text-is("Krankheiten")'); await t.klick('#rail .dis:has(b:text-is("Linksherzinsuffizienz"))'); await t.weiter(4000); await t.bild('linksherzinsuffizienz');
        await t.klick('#rail .dis:has(b:text-is("Linksherzinsuffizienz"))'); await t.weiter(1500);
        await t.klick('#bLupe'); await t.weiter(900); await t.bild('lupe');
        await t.klick('#bLupeX'); await t.weiter(300);
      }) }
    }
  },
  niere: {
    datei: 'index.html',
    bereit: () => !!(window.NiereApp && window.NiereApp.ready),
    kontexte: {
      desktop: { opt: DESKTOP, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht'); await t.text();
        await t.export('#bGlbS', 'glb-statisch'); await t.export('#bGlbA', 'glb-animiert'); await t.export('#bStl', 'stl');
        await t.ruhe(6000);
        await t.klick('#cam1'); await t.weiter(900); await t.bild('rinde-mark');
        await t.klick('#cam2'); await t.weiter(900); await t.bild('nierenbecken');
        await t.klick('#cam3'); await t.weiter(900); await t.bild('hilus');
        await t.klick('#cam0'); await t.klick('#bZu'); await t.weiter(1400); await t.bild('geschlossen');
        await t.klick('#bSee'); await t.weiter(600); await t.bild('geschlossen-durchsicht');
        await t.klick('#bSee'); await t.klick('#bOffen'); await t.weiter(1400); await t.bild('aufgeschnitten');
        await t.klick('#bLab'); await t.weiter(600); await t.bild('ohne-beschriftung');
        await t.klick('#bLab'); await t.klick('#paneStruct .row >> nth=0'); await t.weiter(600); await t.bild('info');
        await t.js(() => window.NiereApp.waehle('rinde', [2.76, -2.12, -1.29])); await t.weiter(600); await t.bild('auswahl-rinde');   /* Rinde angetippt (fester Punkt über der unteren seitlichen Pyramide): Infokarte mit dem Knopf „Nephron hier ansehen“ */
        /* Strömung (neue Bilder am Ende, damit die Nummern der übrigen gleich bleiben) */
        await t.klick('#bCls'); await t.weiter(3000); await t.bild('stroemung');
        await t.klick('#bPlay'); await t.weiter(500); await t.bild('pause'); await t.weiter(1000); await t.bild('pause');   /* beide Bilder müssen gleich aussehen */
        await t.klick('#bPlay');
        /* Lupe (Papille), Hilfekarten und Üben (neue Bilder am Ende) */
        await t.klick('#bLupe'); await t.weiter(900); await t.bild('lupe');
        await t.klick('#lpChips button[data-adh="0"]'); await t.weiter(1500); await t.bild('lupe-ohne-adh');
        await t.klick('#bLupeX'); await t.weiter(300);
        await t.klick('#rail .tabs .tab:text-is("Hilfekarten")'); await t.klick('#paneHelp .dis >> nth=0'); await t.weiter(600); await t.bild('hilfekarte');
        await t.klick('#rail .tabs .tab:text-is("\u00dcben")'); await t.klick('#bQuiz'); await t.weiter(600); await t.bild('ueben');
        await t.klick('#qStop'); await t.weiter(300);
        await t.klick('#bNephron'); await t.bisAdresse('#niere/nephron'); await t.bild('nephron-per-knopf');   /* Knopf „Nephron“ in der Werkzeugleiste: Kamerafahrt zur Standardstelle (obere Polpyramide) */
        /* zurück (Niere startet gedreht im Nahbild, Rückfahrt), dann „Nephron hier ansehen“ an der angetippten Stelle: Bild mitten in der Fahrt (Niere gedreht, Nephron blendet ein) */
        await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, 'nephron', 'nephron'); await t.zurueck(); await t.echt(100); await t.warteAuf(ATLAS_BEREIT('niere'), 'niere'); await t.weiter(2200);
        await t.js(() => window.NiereApp.waehle('rinde', [2.76, -2.12, -1.29])); await t.weiter(300); await t.klick('#iOpen'); await t.weiter(600); await t.bild('fahrt-nephron-mitte'); await t.bisAdresse('#niere/nephron'); await t.bild('nephron-per-rinde');
      } },
      handy: { opt: HANDY, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
        await t.klick('#cam2'); await t.weiter(900); await t.bild('nierenbecken');
        await t.klick('#cam0'); await t.klick('#paneStruct .row >> nth=0'); await t.weiter(600); await t.bild('info');
        await t.klick('#bLupe'); await t.weiter(900); await t.bild('lupe');   /* Lupe an der Papille, neues Bild am Ende */
        await t.klick('#bLupeX'); await t.weiter(300);
        await t.klick('#bNephron'); await t.bisAdresse('#niere/nephron'); await t.bild('nephron-per-knopf');   /* Knopf „Nephron“: Kamerafahrt zur Standardstelle */
      } },
      szenarien: { opt: DESKTOP, async ablauf(t) {     /* Krankheitsbilder und Medikamente: Bild 4 s nach dem Einschalten, dazu ein zweiter Ausschnitt; animierter GLB (Harnstau) */
        const zeile = (name) => '#rail .dis:has(b:text-is("' + name + '"))';
        await t.weiter(1500); await t.klick('#rail .tabs .tab:text-is("Krankheiten")');
        await t.klick(zeile('Harnstau durch Nierenstein')); await t.weiter(4000); await t.bild('harnstau');
        await t.klick('#cam2'); await t.weiter(900); await t.bild('harnstau-nierenbecken');
        await t.klick('#cam0'); await t.export('#bGlbA', 'glb-animiert-harnstau');
        await t.klick(zeile('Harnstau durch Nierenstein')); await t.weiter(3500);
        await t.klick(zeile('Nierenarterienstenose')); await t.weiter(4000); await t.bild('nierenarterienstenose');
        await t.klick('#cam3'); await t.weiter(900); await t.bild('nierenarterienstenose-hilus');
        await t.klick('#cam0'); await t.klick(zeile('Nierenarterienstenose')); await t.weiter(1500);
        await t.klick('#rail .tabs .tab:text-is("Medikamente")');
        for (const [name, datei] of [['Delix® (Ramipril)', 'ramipril'], ['Ibuprofen (NSAR)', 'ibuprofen']]) {
          await t.klick(zeile(name)); await t.weiter(4000); await t.bild(datei);
          await t.klick(zeile(name)); await t.weiter(1500);
        }
        await t.klick('#rail .tabs .tab:text-is("Krankheiten")'); await t.weiter(300); await t.bild('zurueck');   /* alles wieder neutral */
      } },
      'szenarien-handy': { opt: HANDY, async ablauf(t) {
        await t.weiter(1500); await t.klick('#rail .tabs .tab:text-is("Krankheiten")');
        await t.klick('#rail .dis:has(b:text-is("Harnstau durch Nierenstein"))'); await t.weiter(4000); await t.bild('harnstau-eingeklappt');   /* Handy: die Karte beginnt eingeklappt */
        await t.klick('#bCardMin'); await t.weiter(900); await t.bild('harnstau');
      } },
      schema: { opt: DESKTOP, async ablauf(t) {        /* Schema der Niere: normal, Harnstau, Nierenarterienstenose, Antippen der Rinde (Infokarte) */
        const zeile = (name) => '#rail .dis:has(b:text-is("' + name + '"))';
        await t.weiter(1500); await t.klick('#bSchema'); await t.weiter(1500); await t.bild('schema');
        await t.klick('#rail .tabs .tab:text-is("Krankheiten")');
        await t.klick(zeile('Harnstau durch Nierenstein')); await t.weiter(4000); await t.bild('schema-harnstau');
        await t.klick(zeile('Harnstau durch Nierenstein')); await t.weiter(3500);
        await t.klick(zeile('Nierenarterienstenose')); await t.weiter(4000); await t.bild('schema-stenose');
        /* Antippen: auf der Linie 45 % der Höhe von rechts nach innen die erste Stelle suchen, an der die Rinde liegt (feste Lage im Bild) */
        const klickRinde = await t.js(() => {
          const el = document.querySelector('#schemaBox [data-info="rinde"]'), b = el.getBoundingClientRect(), y = b.top + b.height * 0.45;
          const info = (x) => { const e = document.elementFromPoint(x, y), s = e && e.closest ? e.closest('.sz') : null; return s ? s.getAttribute('data-info') : null; };
          for (let x = Math.floor(b.right) - 2; x > b.left; x--) {
            if (info(x) === 'rinde' && info(x - 4) === 'rinde' && info(x + 4) === 'rinde') {
              document.elementFromPoint(x - 2, y).dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: x - 2, clientY: y }));
              return true;
            }
          }
          return false;
        });
        if (!klickRinde) throw new Error('Rinde im Schema nicht gefunden');
        await t.weiter(600); await t.bild('schema-info');
        await t.klick('#bSchemaX');
      } },
      'schema-handy': { opt: HANDY, async ablauf(t) {  /* Schema auf dem Handy, dann mit Harnstau (Karte eingeklappt) */
        await t.weiter(1500); await t.klick('#bSchema'); await t.weiter(1500); await t.bild('schema');
        await t.klick('#bSchemaX');
        await t.klick('#rail .tabs .tab:text-is("Krankheiten")');
        await t.klick('#rail .dis:has(b:text-is("Harnstau durch Nierenstein"))'); await t.weiter(4000);
        await t.klick('#bSchema'); await t.weiter(1500); await t.bild('schema-harnstau');
      } },
      datei: { opt: DESKTOP, lokal: true, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
      } },
      webxr: { opt: DESKTOP, init: [initWebXR], async ablauf(t) {
        await t.weiter(1500);
        await t.klick('#bAR'); await t.weiter(600); await t.bild('start');
        await t.js(() => window.__xrSitzung.dispatchEvent(new Event('select'))); await t.weiter(900); await t.bild('platziert');
        await t.klick('#arOffen'); await t.weiter(1400); await t.bild('geschlossen');
        const pause = [];   /* Knopf Pause/Weiter in AR: Beschriftung nach dem ersten und zweiten Klick */
        await t.klick('#arPause'); await t.weiter(500); pause.push(await t.js(() => document.getElementById('arPause').textContent));
        await t.klick('#arPause'); await t.weiter(500); pause.push(await t.js(() => document.getElementById('arPause').textContent));
        t.erg.ar.pause = pause;
        await t.klick('#arEnd'); await t.weiter(900); await t.bild('beendet');
        t.erg.ar.webxr = await t.js(() => window.__xrAnfrage || null);
      } },
      quicklook: { opt: DESKTOP, init: [initQuickLook], async ablauf(t) {
        await t.weiter(1500);
        await t.export('#bAR', 'ar-quicklook-usdz', 200); await t.bild('vorbereitet');
      } },
      abbau: { opt: DESKTOP, init: [initListener], ablauf: (t) => abbauAblauf(t, 'niere', async (t) => {
        await t.klick('#cam1'); await t.weiter(900); await t.bild('rinde-mark');
        await t.klick('#cam0'); await t.klick('#bZu'); await t.weiter(1400); await t.bild('geschlossen');
        await t.klick('#bOffen'); await t.weiter(300);
        await t.klick('#bLupe'); await t.weiter(900); await t.bild('lupe');   /* Lupe bleibt offen: der Abbau muss Ring, Linie und Panel wegräumen */
      }) }
    }
  },
  lunge: {
    datei: 'index.html',
    bereit: () => !!(window.LungeApp && window.LungeApp.ready),
    kontexte: {
      desktop: { opt: DESKTOP, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht'); await t.text();
        await t.klick('#cam1'); await t.weiter(900); await t.bild('bronchialbaum');
        await t.klick('#cam2'); await t.weiter(900); await t.bild('hilus');
        await t.klick('#cam3'); await t.weiter(900); await t.bild('zwerchfell-pleura');
        await t.klick('#cam0'); await t.klick('#bSee'); await t.weiter(600); await t.bild('durchsicht');
        await t.klick('#bSee'); await t.klick('#bBrust'); await t.weiter(600); await t.bild('ohne-brustkorb');
        await t.klick('#bBrust'); await t.klick('#bLab'); await t.weiter(600); await t.bild('ohne-beschriftung');
        await t.klick('#bLab'); await t.klick('#paneStruct .row >> nth=0'); await t.weiter(600); await t.bild('info');
        /* Atmung (neue Bilder am Ende, damit die Nummern der übrigen gleich bleiben): Reiter, Regler, Schema; nach den Schema-Bildern die Werte von LungeApp.atmung() in erg.atmung */
        const werte = async (name) => { (t.erg.atmung || (t.erg.atmung = {}))[t.kname + '-' + name] = await t.js(() => window.LungeApp.atmung()); };
        await t.klick('#rail .tabs .tab:text-is("Atmung")'); await t.weiter(300); await t.bild('atmung');
        await t.klick('#paneAtmung button[data-set="zwerch"][data-wert="100"]'); await t.weiter(2500); await t.bild('zwerchfell-voll');
        await t.klick('#bSchema'); await t.weiter(300); await t.bild('schema-zwerchfell-voll'); await werte('schema-zwerchfell-voll');
        await t.klick('#loEntspannen'); await t.weiter(3000);
        await t.klick('#loDemoRuhe'); await t.weiter(1000); await t.bild('schema-ruhe-einatmen'); await werte('schema-ruhe-einatmen');
        await t.weiter(1900); await t.bild('schema-ruhe-ausatmen'); await werte('schema-ruhe-ausatmen');
        await t.klick('#loDemoStress'); await t.weiter(1500); await t.bild('schema-stress'); await werte('schema-stress');
        await t.klick('#loRippenWahl button[data-rippen="kontur"]'); await t.klick('#loZahlen'); await t.weiter(500); await t.bild('schema-durchsichtig-zahlen'); await werte('schema-durchsichtig-zahlen');
        await t.klick('#loTempoWahl button[data-tempo="0.25"]'); await t.weiter(800); await t.bild('schema-zeitlupe'); await werte('schema-zeitlupe');
        await t.klick('#bPlay'); await t.weiter(500); await t.bild('schema-pause'); await werte('schema-pause-1');
        await t.weiter(1000); await t.bild('schema-pause'); await werte('schema-pause-2');   /* beide Bilder müssen gleich aussehen, die Werte ebenso */
        /* die 3D-Lunge atmet mit (neue Bilder am Ende): Schema zu, Pause aus, Tempo normal, Rippen sichtbar, dann Ruheatmung und angestrengte Atmung in 3D; Hilfekarte, „Probier das aus“ und Üben */
        await t.klick('#bCls'); await t.klick('#bSchemaX'); await t.klick('#bPlay'); await t.klick('#loTempoWahl button[data-tempo="1"]'); await t.klick('#loRippenWahl button[data-rippen="voll"]');
        await t.klick('#loDemoRuhe'); await t.weiter(1200); await t.bild('3d-einatmen'); await werte('3d-einatmen');
        await t.klick('#loDemoStress'); await t.weiter(1600); await t.bild('3d-stress'); await werte('3d-stress');
        await t.klick('#loRippenWahl button[data-rippen="kontur"]'); await t.weiter(300); await t.bild('3d-rippen-durchsichtig'); await werte('3d-rippen-durchsichtig');
        await t.klick('#rail .tabs .tab:text-is("Hilfekarten")'); await t.klick('#paneHelp .dis >> nth=0'); await t.weiter(300); await t.bild('hilfekarte');
        await t.klick('#paneHelp .dis >> nth=7'); await t.weiter(300); await t.bild('probier');
        await t.klick('#rail .tabs .tab:text-is("Üben")'); await t.klick('#bQuiz'); await t.weiter(300); await t.bild('ueben'); await t.klick('#qStop');
        /* Zoomstufe (neues Bild am Ende): rechten Unterlappen an einem festen Punkt antippen, die Infokarte zeigt „Alveole hier ansehen“ */
        await t.js(() => window.LungeApp.waehle('unterlappenR', [-5.5, -8.2, -4.0])); await t.weiter(300); await t.bild('auswahl-lappen');
        /* Lupe Pleuraspalt (neue Bilder am Ende): Knopf #bLupe (die Infokarte weicht), Schalter Pneumothorax (Luft im Spalt, Lunge zieht sich zusammen), Schließen #bLupeX */
        await t.klick('#bLupe'); await t.weiter(900); await t.bild('lupe');
        await t.klick('#lpChips button[data-pt="1"]'); await t.weiter(2000); await t.bild('lupe-pneumothorax');
        await t.klick('#bLupeX');
        /* Exporte (neu, am Ende): Rippen wieder voll, Ruheatmung; GLB statisch (sichtbarer Zustand), GLB animiert (eine Periode der Ruheatmung, 4,2 s) und STL (geschlossene Körper) */
        await t.klick('#rail .tabs .tab:text-is("Atmung")'); await t.klick('#loRippenWahl button[data-rippen="voll"]'); await t.klick('#loDemoRuhe'); await t.weiter(600);
        await t.export('#bGlbS', 'glb-statisch'); await t.export('#bGlbA', 'glb-animiert'); await t.export('#bStl', 'stl');
        await t.weiter(600); await t.bild('nach-export');   /* die Atmung läuft nach dem Aufzeichnen weiter */
      } },
      handy: { opt: HANDY, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
        await t.klick('#cam1'); await t.weiter(900); await t.bild('bronchialbaum');
        await t.klick('#cam0'); await t.klick('#paneStruct .row >> nth=0'); await t.weiter(600); await t.bild('info');
        /* Atmung (neues Bild am Ende): Reiter Atmung, Schema offen, Ruheatmung; die Leiste bleibt bedienbar */
        await t.klick('#rail .tabs .tab:text-is("Atmung")'); await t.klick('#bSchema'); await t.klick('#loDemoRuhe'); await t.weiter(1000); await t.bild('schema');
        (t.erg.atmung || (t.erg.atmung = {}))[t.kname + '-schema'] = await t.js(() => window.LungeApp.atmung());
        await t.klick('#bSchemaX'); await t.klick('#bCls'); await t.weiter(300); await t.bild('3d-atmung');   /* Schema zu, Infokarte zu: die 3D-Lunge atmet mit */
        await t.klick('#bLupe'); await t.weiter(900); await t.bild('lupe');   /* Lupe Pleuraspalt (neues Bild am Ende): oben, die Werkzeugleiste bleibt frei */
      } },
      szenarien: { opt: DESKTOP, timeout: 60000, async ablauf(t) {     /* Krankheitsbilder und Medikamente: 3D 1,5 s nach dem Einschalten (Bronchien enger, Lunge überbläht), Karte unten links */
        const zeile = (name) => '#rail .dis:not([data-card]):has(b:text-is("' + name + '"))';   /* ohne die Hilfekarten (gleiche Namen) */
        await t.weiter(1500); await t.klick('#rail .tabs .tab:text-is("Krankheitsbilder")');
        for (const [name, datei] of [['Asthmaanfall', 'asthma'], ['COPD', 'copd']]) {
          await t.klick(zeile(name)); await t.weiter(1500); await t.bild(datei);
          await t.klick('#cam1'); await t.weiter(900); await t.bild(datei + '-bronchialbaum'); await t.klick('#cam0'); await t.weiter(900);   /* Ausschnitt Bronchialbaum: die verengten Bronchien */
          await t.klick(zeile(name)); await t.weiter(1500);
        }
        await t.klick('#rail .tabs .tab:text-is("Medikamente")');
        await t.klick(zeile('Salbutamol beim Asthmaanfall (z. B. Sultanol®)')); await t.weiter(1500); await t.bild('salbutamol');
        await t.klick('#cam1'); await t.weiter(900); await t.bild('salbutamol-bronchialbaum'); await t.klick('#cam0'); await t.weiter(900);
        await t.klick(zeile('Salbutamol beim Asthmaanfall (z. B. Sultanol®)')); await t.weiter(1500); await t.bild('zurueck');   /* alles wieder neutral */
        await t.klick('#cam1'); await t.weiter(900); await t.bild('zurueck-bronchialbaum');
      } },
      datei: { opt: DESKTOP, lokal: true, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
      } },
      webxr: { opt: DESKTOP, init: [initWebXR], async ablauf(t) {   /* AR: der Start schaltet die Ruheatmung ein; Pause/Weiter hält sie an */
        await t.weiter(1500);
        await t.klick('#bAR'); await t.weiter(600); await t.bild('start');
        await t.js(() => window.__xrSitzung.dispatchEvent(new Event('select'))); await t.weiter(900); await t.bild('platziert');
        await t.weiter(1200); await t.bild('einatmen');
        const pause = [];   /* Knopf Pause/Weiter in AR: Beschriftung nach dem ersten und zweiten Klick */
        await t.klick('#arPause'); await t.weiter(500); pause.push(await t.js(() => document.getElementById('arPause').textContent)); await t.bild('pause');
        await t.klick('#arPause'); await t.weiter(500); pause.push(await t.js(() => document.getElementById('arPause').textContent));
        t.erg.ar.pause = pause;
        await t.klick('#arEnd'); await t.weiter(900); await t.bild('beendet');
        t.erg.ar.webxr = await t.js(() => window.__xrAnfrage || null);
      } },
      quicklook: { opt: DESKTOP, init: [initQuickLook], async ablauf(t) {
        await t.weiter(1500);
        await t.export('#bAR', 'ar-quicklook-usdz', 200); await t.bild('vorbereitet');
      } },
      abbau: { opt: DESKTOP, init: [initListener], ablauf: (t) => abbauAblauf(t, 'lunge', async (t) => {
        await t.klick('#cam1'); await t.weiter(900); await t.bild('bronchialbaum');
        await t.klick('#cam0'); await t.klick('#paneStruct .row >> nth=0'); await t.weiter(600); await t.bild('info');   /* Infokarte bleibt offen: der Abbau muss sie wegräumen */
      }) }
    }
  },
  alveole: {
    datei: 'index.html',
    bereit: () => !!(window.AlveoleApp && window.AlveoleApp.ready),
    kontexte: {
      desktop: { opt: DESKTOP, timeout: 60000, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht'); await t.text();
        await t.klick('#cam1'); await t.weiter(900); await t.bild('alveole');
        await t.klick('#cam2'); await t.weiter(900); await t.bild('kapillarnetz');
        await t.klick('#cam3'); await t.weiter(900); await t.bild('bronchiolus');
        await t.klick('#cam0'); await t.klick('#bZu'); await t.weiter(600); await t.bild('geschlossen');
        await t.klick('#bSee'); await t.weiter(600); await t.bild('durchsicht');
        await t.klick('#bSee'); await t.klick('#bOffen'); await t.klick('#bLab'); await t.weiter(600); await t.bild('ohne-beschriftung');
        await t.klick('#bLab'); await t.klick('#paneStruct .row >> nth=0'); await t.weiter(600); await t.bild('info');
        /* Gasaustausch (neue Bilder am Ende, damit die Nummern der übrigen gleich bleiben): Reiter, 3D mit Blutkörperchen und Gasteilchen, Schema (#bSchema), Gas, Blutfluss,
           Atemtiefe, Freier Modus, Tempo und Pause (#bPlay); nach den Schema-Bildern die Werte von AlveoleApp.gas() in erg.gas */
        const werte = async (name) => { (t.erg.gas || (t.erg.gas = {}))[t.kname + '-' + name] = await t.js(() => window.AlveoleApp.gas()); };
        const regler = (id, v) => t.js(([i, w]) => { const e = document.getElementById(i); e.value = w; e.dispatchEvent(new Event('input', { bubbles: true })); }, [id, v]);
        await t.klick('#bCls'); await t.klick('#rail .tabs .tab:text-is("Gasaustausch")'); await t.weiter(300); await t.bild('gasaustausch');
        await t.weiter(3000); await t.bild('3d-gasaustausch');
        await t.klick('#bSchema'); await t.weiter(300); await t.bild('schema'); await werte('schema');
        await t.klick('#laGasWahl button[data-gas="co2"]'); await t.weiter(1500); await t.bild('schema-co2'); await werte('schema-co2');
        await t.klick('#laGasWahl button[data-gas="beide"]');
        await t.klick('#paneGas button[data-set="fluss"][data-wert="0"]'); await t.weiter(3000); await t.bild('schema-stopp'); await werte('schema-stopp');
        await t.klick('#paneGas button[data-set="fluss"][data-wert="100"]'); await regler('laTiefe', 0); await t.weiter(4000); await t.bild('schema-atempause'); await werte('schema-atempause');
        await t.klick('#laFreiAn'); await t.weiter(1500); await t.bild('schema-frei'); await werte('schema-frei');
        await t.klick('#laTempoWahl button[data-tempo="0.25"]'); await t.weiter(800);
        await t.klick('#bPlay'); await t.weiter(500); await t.bild('schema-pause'); await werte('schema-pause-1');
        await t.weiter(1000); await t.bild('schema-pause'); await werte('schema-pause-2');   /* beide Bilder müssen gleich aussehen, die Werte ebenso */
        await t.klick('#bPlay'); await t.klick('#bSchemaX'); await t.weiter(300);
        await t.klick('#rail .tabs .tab:text-is("Hilfekarten")'); await t.klick('#paneHelp .dis >> nth=0'); await t.weiter(300); await t.bild('hilfekarte');
        await t.klick('#paneHelp .dis >> nth=10'); await t.weiter(300); await t.bild('probier');
        await t.klick('#rail .tabs .tab:text-is("Üben")'); await t.klick('#bQuiz'); await t.weiter(300); await t.bild('ueben'); await t.klick('#qStop');
        await t.klick('#cam1'); await t.weiter(3000); await t.bild('3d-austausch-nah');   /* Ausschnitt Alveole bei laufendem Gasaustausch: Punkte im Netz, Austausch an der aufgeschnittenen Alveole */
        /* Lupe Blut-Luft-Schranke (neue Bilder am Ende): Knopf #bLupe, Schalter Lungenödem (Flüssigkeit, dickere Schranke, weniger Teilchen), Schließen #bLupeX */
        await t.klick('#bLupe'); await t.weiter(1500); await t.bild('lupe');
        await t.klick('#lpChips button[data-oe="1"]'); await t.weiter(2000); await t.bild('lupe-oedem');
        await t.klick('#bLupeX');
        /* Exporte (neu, am Ende): GLB statisch, GLB animiert (eine Atemperiode des Säckchens) und STL */
        await t.klick('#cam0'); await t.weiter(900);
        await t.export('#bGlbS', 'glb-statisch'); await t.export('#bGlbA', 'glb-animiert'); await t.export('#bStl', 'stl');
        await t.weiter(600); await t.bild('nach-export');
      } },
      handy: { opt: HANDY, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
        await t.klick('#paneStruct .row >> nth=0'); await t.weiter(600); await t.bild('info');
        /* Gasaustausch (neue Bilder am Ende): Reiter, Schema offen; die Leiste bleibt bedienbar; dann Schema zu: 3D mit Blutkörperchen und Gasteilchen */
        await t.klick('#bCls'); await t.klick('#rail .tabs .tab:text-is("Gasaustausch")'); await t.klick('#bSchema'); await t.weiter(1500); await t.bild('schema');
        (t.erg.gas || (t.erg.gas = {}))[t.kname + '-schema'] = await t.js(() => window.AlveoleApp.gas());
        await t.klick('#bSchemaX'); await t.weiter(300); await t.bild('3d-gasaustausch');
        await t.klick('#bLupe'); await t.weiter(1500); await t.bild('lupe');   /* Lupe Blut-Luft-Schranke (neues Bild am Ende): oben, die Werkzeugleiste bleibt frei */
      } },
      szenarien: { opt: DESKTOP, timeout: 90000, async ablauf(t) {     /* Krankheitsbilder und Medikamente: je Eintrag 3D und Schema (Werte in erg.gas) nach 4 s (Cheyne-Stokes 15 s, Naloxon 6 s, dann noch 8 s) */
        const zeile = (name) => '#rail .dis:not([data-card]):has(b:text-is("' + name + '"))';   /* ohne die Hilfekarten (gleiche Namen) */
        const gruppen = [['Krankheitsbilder', [['Hyperventilation', 'hyper', 4000], ['Hypoventilation', 'hypo', 4000], ['Asthmaanfall', 'asthma', 4000], ['COPD', 'copd', 4000],
            ['Respiratorische Azidose', 'azidose', 4000], ['Cheyne-Stokes-Atmung', 'cheyne', 15000]]],
          ['Medikamente', [['Salbutamol beim Asthmaanfall (z. B. Sultanol®)', 'salbutamol', 4000], ['Sauerstoffgabe bei COPD', 'sauerstoff', 4000], ['Naloxon bei Opiat-Hypoventilation', 'naloxon', 6000]]]];
        await t.weiter(1500);
        for (const [tab, eintraege] of gruppen) {
          await t.klick('#rail .tabs .tab:text-is("' + tab + '")');
          for (const [name, datei, ms] of eintraege) {
            await t.klick(zeile(name)); await t.weiter(ms); await t.bild(datei);
            await t.klick('#bSchema'); await t.weiter(300); await t.bild(datei + '-schema');
            (t.erg.gas || (t.erg.gas = {}))[t.kname + '-' + datei] = await t.js(() => window.AlveoleApp.gas());
            if (datei === 'naloxon') {   /* Tempo „langsam“ (½×): 4 s Simulationszeit = 8 s; nach den 6 s steht noch die Hypoventilation, danach Tiefe und Frequenz auf Ruhewerten */
              await t.weiter(8000); await t.bild(datei + '-schema-spaeter');
              (t.erg.gas || (t.erg.gas = {}))[t.kname + '-' + datei + '-spaeter'] = await t.js(() => window.AlveoleApp.gas());
            }
            await t.klick('#bSchemaX'); await t.klick(zeile(name)); await t.weiter(1500);
          }
        }
      } },
      'szenarien-handy': { opt: HANDY, async ablauf(t) {
        await t.weiter(1500); await t.klick('#rail .tabs .tab:text-is("Krankheitsbilder")');
        await t.klick('#paneDis .dis:has(b:text-is("Asthmaanfall"))'); await t.weiter(4000); await t.bild('asthma-eingeklappt');   /* Handy: die Karte beginnt eingeklappt */
        await t.klick('#bCardMin'); await t.weiter(900); await t.bild('asthma');
        await t.klick('#bCardMin'); await t.klick('#bSchema'); await t.weiter(300); await t.bild('asthma-schema');
        (t.erg.gas || (t.erg.gas = {}))[t.kname + '-asthma'] = await t.js(() => window.AlveoleApp.gas());
      } },
      datei: { opt: DESKTOP, lokal: true, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
      } },
      webxr: { opt: DESKTOP, init: [initWebXR], async ablauf(t) {   /* AR: stark vergrößert; der Gasaustausch läuft weiter, Pause/Weiter hält ihn an */
        await t.weiter(1500);
        await t.klick('#bAR'); await t.weiter(600); await t.bild('start');
        await t.js(() => window.__xrSitzung.dispatchEvent(new Event('select'))); await t.weiter(900); await t.bild('platziert');
        await t.klick('#arOffen'); await t.weiter(1400); await t.bild('geschlossen');
        const pause = [];   /* Knopf Pause/Weiter in AR: Beschriftung nach dem ersten und zweiten Klick */
        await t.klick('#arPause'); await t.weiter(500); pause.push(await t.js(() => document.getElementById('arPause').textContent));
        await t.klick('#arPause'); await t.weiter(500); pause.push(await t.js(() => document.getElementById('arPause').textContent));
        t.erg.ar.pause = pause;
        await t.klick('#arEnd'); await t.weiter(900); await t.bild('beendet');
        t.erg.ar.webxr = await t.js(() => window.__xrAnfrage || null);
      } },
      quicklook: { opt: DESKTOP, init: [initQuickLook], async ablauf(t) {
        await t.weiter(1500);
        await t.export('#bAR', 'ar-quicklook-usdz', 200); await t.bild('vorbereitet');
      } },
      abbau: { opt: DESKTOP, init: [initListener], ablauf: (t) => abbauAblauf(t, 'alveole', async (t) => {
        await t.klick('#cam1'); await t.weiter(900); await t.bild('alveole');
        await t.klick('#cam0'); await t.klick('#paneStruct .row >> nth=0'); await t.weiter(600); await t.bild('info');   /* Infokarte bleibt offen: der Abbau muss sie wegräumen */
        await t.klick('#rail .tabs .tab:text-is("Gasaustausch")'); await t.klick('#bSchema'); await t.weiter(600); await t.bild('schema');   /* Schema bleibt offen: der Abbau muss es samt Klasse schema wegräumen */
      }) }
    }
  },
  nephron: {
    datei: 'index.html',
    bereit: () => document.getElementById('boot').classList.contains('gone'),
    kontexte: {
      desktop: { opt: DESKTOP, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht'); await t.text();
        await t.export('#bGlbS', 'glb-statisch'); await t.export('#bGlbA', 'glb-animiert'); await t.export('#bStl', 'stl');
        await t.ruhe(6000);
        await t.klick('#cam1'); await t.weiter(900); await t.bild('nierenkoerperchen');
        await t.klick('#cam2'); await t.weiter(900); await t.bild('henle-schleife');
        await t.klick('#cam3'); await t.weiter(900); await t.bild('sammelrohr');
        await t.klick('#cam0'); await t.klick('#bSee'); await t.weiter(900); await t.bild('undurchsichtig');
        await t.klick('#bSee'); await t.klick('#bLab'); await t.weiter(600); await t.bild('ohne-beschriftung');
        await t.klick('#bLab'); await t.klick('#paneStruct .row >> nth=0'); await t.weiter(600); await t.bild('info');
        await t.klick('#bCls'); await t.klick('#bLupe'); await t.weiter(900); await t.bild('lupe');
        await t.klick('#lpChips button[data-sec="glom"]'); await t.weiter(900); await t.bild('lupe-glomerulus');
        await t.klick('#bLupeX'); await t.klick('#rail .tabs .tab >> nth=1'); await t.klick('#paneDis .dis >> nth=0'); await t.weiter(1500); await t.bild('hyperglykaemie');
        await t.klick('#rail .tabs .tab >> nth=2'); await t.klick('#paneMed .dis >> nth=0'); await t.weiter(1500); await t.bild('torasemid');
        await t.klick('#bLupe'); await t.weiter(900); await t.bild('torasemid-lupe');
        /* Schema (flaches Bild mit denselben Teilchen): Lupe zu, Torasemid aus; neutral, dann Hyperglykämie, dann Torasemid; Schema zu */
        await t.klick('#bLupe'); await t.klick('#paneMed .dis >> nth=0'); await t.klick('#bSchema'); await t.weiter(1500); await t.bild('schema');
        await t.klick('#rail .tabs .tab >> nth=1'); await t.klick('#paneDis .dis >> nth=0'); await t.weiter(1500); await t.bild('schema-hyperglykaemie');
        await t.klick('#rail .tabs .tab >> nth=2'); await t.klick('#paneMed .dis >> nth=0'); await t.weiter(1500); await t.bild('schema-torasemid');
        await t.klick('#bSchemaX');
        /* Hilfekarten und Üben (neue Bilder am Ende) */
        await t.klick('#rail .tabs .tab:text-is("Hilfekarten")'); await t.klick('#paneHelp .dis >> nth=0'); await t.weiter(600); await t.bild('hilfekarte');
        await t.klick('#rail .tabs .tab:text-is("\u00dcben")'); await t.klick('#bQuiz'); await t.weiter(600); await t.bild('ueben');
        await t.klick('#qStop'); await t.weiter(300);
      } },
      handy: { opt: HANDY, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
        await t.klick('#cam1'); await t.weiter(900); await t.bild('nierenkoerperchen');
        await t.klick('#cam0'); await t.klick('#bLupe'); await t.weiter(900); await t.bild('lupe');
        await t.klick('#bLupeX'); await t.klick('#bSchema'); await t.weiter(1500); await t.bild('schema');   /* Lupe-Fenster deckt die Werkzeugleiste: mit × schließen; Schema zu: Seite wird danach verworfen */
        await t.klick('#bSchemaX'); await t.klick('#rail .tabs .tab:text-is("Hilfekarten")'); await t.klick('#paneHelp .dis >> nth=0'); await t.weiter(600); await t.bild('hilfekarte');   /* Schema zu: die Leiste ist wieder da */
      } },
      datei: { opt: DESKTOP, lokal: true, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
      } },
      webxr: { opt: DESKTOP, init: [initWebXR], async ablauf(t) {
        await t.weiter(1500);
        await t.klick('#bAR'); await t.weiter(600); await t.bild('start');
        await t.js(() => window.__xrSitzung.dispatchEvent(new Event('select'))); await t.weiter(900); await t.bild('platziert');
        await t.klick('#arSee'); await t.weiter(1400); await t.bild('undurchsichtig');
        await t.klick('#arEnd'); await t.weiter(900); await t.bild('beendet');
        t.erg.ar.webxr = await t.js(() => window.__xrAnfrage || null);
      } },
      quicklook: { opt: DESKTOP, init: [initQuickLook], async ablauf(t) {
        await t.weiter(1500);
        await t.export('#bAR', 'ar-quicklook-usdz', 200); await t.bild('vorbereitet');
      } },
      abbau: { opt: DESKTOP, init: [initListener], ablauf: (t) => abbauAblauf(t, 'nephron', async (t) => {
        await t.klick('#cam1'); await t.weiter(900); await t.bild('nierenkoerperchen');
        await t.klick('#cam0'); await t.klick('#rail .tabs .tab >> nth=1'); await t.klick('#paneDis .dis >> nth=0'); await t.weiter(1500); await t.bild('hyperglykaemie');
        await t.klick('#bLupe'); await t.weiter(900); await t.bild('lupe');
        await t.klick('#bLupeX'); await t.weiter(300);
      }) }
    }
  },
  leber: {
    datei: 'index.html',
    bereit: () => !!(window.LeberApp && window.LeberApp.ready),
    kontexte: {
      desktop: { opt: DESKTOP, timeout: 90000, async ablauf(t) {
        const werte = async (name) => { (t.erg.stroemung || (t.erg.stroemung = {}))[t.kname + '-' + name] = await t.js(() => window.LeberApp.stroemung()); };
        await t.weiter(1500); await t.bild('uebersicht'); await t.text();
        await t.klick('#cam1'); await t.weiter(900); await t.bild('unterseite');
        await t.klick('#cam2'); await t.weiter(900); await t.bild('leberpforte');
        await t.klick('#cam3'); await t.weiter(900); await t.bild('gallenwege');
        await t.klick('#cam0'); await t.klick('#bSee'); await t.weiter(600); await t.bild('durchsicht');
        await t.klick('#bSee'); await t.klick('#bLab'); await t.weiter(600); await t.bild('ohne-beschriftung');
        await t.klick('#bLab'); await t.klick('#paneStruct .row >> nth=0'); await t.weiter(600); await t.bild('info');
        /* Strömung: Info zu, 1,5 s; Pause (die zwei Bilder müssen gleich aussehen), nach dem Essen, Durchsicht */
        await t.klick('#bCls'); await t.weiter(1500); await t.bild('stroemung'); await werte('stroemung');
        await t.klick('#bPlay'); await t.weiter(500); await t.bild('pause'); await werte('pause'); await t.weiter(1500); await t.bild('pause');
        await t.klick('#bPlay'); await t.klick('#bEssen'); await t.weiter(3000); await t.bild('nach-dem-essen'); await werte('nach-dem-essen');
        await t.klick('#bSee'); await t.weiter(600); await t.bild('durchsicht-stroemung'); await werte('durchsicht-stroemung');
        /* Schema: erst nüchtern, dann nach dem Essen, Antippen des rechten Lappens (Infokarte); Schema zu, wieder nüchtern, Durchsicht aus */
        await t.klick('#bNuechtern'); await t.klick('#bSchema'); await t.weiter(2500); await t.bild('schema');
        await t.klick('#bEssen'); await t.weiter(3000); await t.bild('schema-nach-dem-essen');
        await t.js(() => document.querySelector('#schemaBox .sz[data-info="lappenR"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))); await t.weiter(600);   /* mehrere Treffer-Pfade je Struktur: Klick auf den ersten */ await t.bild('schema-info');
        await t.klick('#bSchemaX'); await t.klick('#bCls'); await t.klick('#bNuechtern'); await t.klick('#bSee'); await t.weiter(3000);   /* die Einblendung der Mahlzeit verschwindet, bevor die Karten aufgehen */
        /* Hilfekarten und Üben (Strukturen finden, Wege verfolgen; Antworten über LeberApp.tippe) */
        await t.klick('#rail .tabs .tab:text-is("Hilfekarten")'); await t.klick('#paneHelp .dis >> nth=0'); await t.weiter(600); await t.bild('hilfekarte');
        await t.klick('#rail .tabs .tab:text-is("Üben")'); await t.klick('#bQuiz'); await t.weiter(600); await t.bild('ueben'); await t.klick('#qStop'); await t.weiter(300);
        await t.klick('#bWege'); await t.weiter(600); await t.bild('wege-start');
        await t.js(() => { window.LeberApp.tippe('pfortader'); window.LeberApp.tippe('lappenR'); }); await t.weiter(300); await t.bild('wege-zwei');
        await t.js(() => { window.LeberApp.tippe('arterie'); window.LeberApp.tippe('arterie'); }); await t.weiter(300); await t.bild('wege-leuchtet');
        await t.klick('#bWege'); await t.weiter(300);
        /* Krankheitsbilder, Medikamente und Lupe (neue Bilder am Ende, damit die Nummern der übrigen gleich bleiben); die Wirkgrößen LeberApp.szw() stehen in erg.szw */
        const EINTRAEGE = [['Krankheitsbilder', 'Leberzirrhose mit Pfortaderhochdruck', 'zirrhose'], ['Krankheitsbilder', 'Fettleber', 'fettleber'], ['Krankheitsbilder', 'Virushepatitis', 'hepatitis'],
          ['Krankheitsbilder', 'Gallenstein mit Gelbsucht', 'gallenstein'], ['Medikamente', 'Paracetamol – Überdosis (z. B. ben-u-ron®)', 'paracetamol'],
          ['Medikamente', 'Lactulose bei Leberzirrhose (z. B. Bifiteral®)', 'lactulose'], ['Medikamente', 'Spironolacton bei Bauchwasser (z. B. Aldactone®)', 'spironolacton']];
        const schalte = async (tab, name, ms) => { await t.klick('#rail .tabs .tab:text-is("' + tab + '")'); await t.klick('#rail .dis:has(b:text-is("' + name + '"))'); await t.weiter(ms); };
        const szw = async (name) => { (t.erg.szw || (t.erg.szw = {}))[t.kname + '-' + name] = await t.js(() => window.LeberApp.szw()); };
        for (const [tab, name, bild] of EINTRAEGE) {
          await schalte(tab, name, 4000);
          if (bild === 'gallenstein') { await t.klick('#cam3'); await t.weiter(900); }   /* Ausschnitt Gallenwege: Stein im Hauptgallengang */
          await t.bild(bild); await szw(bild);
          if (bild === 'zirrhose') { await t.klick('#bCardMin'); await t.weiter(300); await t.bild('zirrhose-karte-zu'); await t.klick('#bCardMin'); await t.weiter(300); }
          if (bild === 'gallenstein') await t.klick('#cam0');
          await schalte(tab, name, 1500);
        }
        await t.weiter(1500); await t.bild('szenario-aus'); await szw('szenario-aus');
        /* Lupe an der Papille: nüchtern, nach dem Essen, mit Gallenstein, geschlossen */
        await t.klick('#bLupe'); await t.weiter(900); await t.bild('lupe-nuechtern');
        await t.klick('#lpChips button[data-m="1"]'); await t.weiter(2000); await t.bild('lupe-essen');
        await t.klick('#bLupeX'); await t.weiter(300);
        await t.js(() => window.LeberApp.szenario('gallenstein')); await t.weiter(4000);   /* über die Prüf-Schnittstelle: die Leiste ist nach der Lupe weitergescrollt */
        await t.klick('#bLupe'); await t.weiter(1500); await t.bild('lupe-stein');
        await t.klick('#bLupeX'); await t.weiter(600); await t.bild('lupe-zu');
        await t.js(() => window.LeberApp.szenario(null)); await t.weiter(1500);
      } },
      handy: { opt: HANDY, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
        await t.klick('#paneStruct .row >> nth=0'); await t.weiter(600); await t.bild('info');
        await t.klick('#bCls'); await t.klick('#bSchema'); await t.weiter(1500); await t.bild('schema'); await t.klick('#bSchemaX'); await t.weiter(300);
        await t.klick('#rail .tabs .tab:text-is("Hilfekarten")'); await t.klick('#paneHelp .dis >> nth=0'); await t.weiter(600); await t.bild('hilfekarte');
        await t.klick('#rail .tabs .tab:text-is("Üben")'); await t.klick('#bWege'); await t.weiter(600); await t.bild('wege-start');
        /* Krankheitsbild und Lupe (neue Bilder am Ende) */
        await t.klick('#bWege'); await t.weiter(300);
        await t.klick('#rail .tabs .tab:text-is("Krankheitsbilder")'); await t.klick('#rail .dis:has(b:text-is("Leberzirrhose mit Pfortaderhochdruck"))'); await t.weiter(4000); await t.bild('zirrhose');
        await t.klick('#rail .dis:has(b:text-is("Leberzirrhose mit Pfortaderhochdruck"))'); await t.weiter(1500);
        await t.klick('#bLupe'); await t.weiter(900); await t.bild('lupe');
      } },
      datei: { opt: DESKTOP, lokal: true, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
        /* Export per file:// (nach dem Bild, damit es unverändert bleibt): Name, Größe und Meldung (Objekte, Dateigröße) stehen in erg.exporte; dann mit Krankheitsbild im Dateinamen */
        await t.export('#bGlbS', 'glb-statisch'); await t.export('#bGlbA', 'glb-animiert'); await t.export('#bStl', 'stl');
        await t.js(() => window.LeberApp.szenario('zirrhose')); await t.weiter(2500);
        await t.export('#bGlbS', 'glb-statisch-zirrhose'); await t.export('#bGlbA', 'glb-animiert-zirrhose');
      } },
      webxr: { opt: DESKTOP, init: [initWebXR], async ablauf(t) {   /* AR: Start, hinstellen, größer, Pause/Weiter, beenden */
        await t.weiter(1500);
        await t.klick('#bAR'); await t.weiter(600); await t.bild('start');
        await t.js(() => window.__xrSitzung.dispatchEvent(new Event('select'))); await t.weiter(900); await t.bild('platziert');
        await t.klick('#arBig'); await t.klick('#arBig'); await t.weiter(900); await t.bild('groesser');
        const pause = [];   /* Knopf Pause/Weiter in AR: Beschriftung nach dem ersten und zweiten Klick */
        await t.klick('#arPause'); await t.weiter(500); pause.push(await t.js(() => document.getElementById('arPause').textContent));
        await t.klick('#arPause'); await t.weiter(500); pause.push(await t.js(() => document.getElementById('arPause').textContent));
        t.erg.ar.pause = pause;
        await t.klick('#arEnd'); await t.weiter(900); await t.bild('beendet');
        t.erg.ar.webxr = await t.js(() => window.__xrAnfrage || null);
      } },
      quicklook: { opt: DESKTOP, init: [initQuickLook], async ablauf(t) {
        await t.weiter(1500);
        await t.export('#bAR', 'ar-quicklook-usdz', 200); await t.bild('vorbereitet');
      } },
      abbau: { opt: DESKTOP, init: [initListener], ablauf: (t) => abbauAblauf(t, 'leber', async (t) => {
        await t.klick('#cam1'); await t.weiter(900); await t.bild('unterseite');
        await t.klick('#cam0'); await t.klick('#paneStruct .row >> nth=0'); await t.weiter(600); await t.bild('info');   /* Infokarte bleibt offen: der Abbau muss sie wegräumen */
      }) }
    }
  },
  laeppchen: {
    datei: 'index.html',
    bereit: () => !!(window.LaeppchenApp && window.LaeppchenApp.ready),
    kontexte: {
      desktop: { opt: DESKTOP, timeout: 90000, async ablauf(t) {
        const werte = async (name) => { (t.erg.stroemung || (t.erg.stroemung = {}))[t.kname + '-' + name] = await t.js(() => window.LaeppchenApp.stroemung()); };
        await t.weiter(1500); await t.bild('uebersicht'); await t.text();
        await t.klick('#cam1'); await t.weiter(900); await t.bild('periportalfeld');
        await t.klick('#cam2'); await t.weiter(900); await t.bild('zentralvene');
        await t.klick('#cam3'); await t.weiter(900); await t.bild('sinusoid');
        await t.klick('#cam0'); await t.klick('#bSee'); await t.weiter(600); await t.bild('durchsicht');
        await t.klick('#bSee'); await t.klick('#bLab'); await t.weiter(600); await t.bild('ohne-beschriftung');
        await t.klick('#bLab'); await t.klick('#paneStruct .row >> nth=0'); await t.weiter(600); await t.bild('info');
        /* Strömung: Info zu, 1,5 s; Pause (die zwei Bilder müssen gleich aussehen), nach dem Essen, Stoffe aus */
        await t.klick('#bCls'); await t.weiter(1500); await t.bild('stroemung'); await werte('stroemung');
        await t.klick('#bPlay'); await t.weiter(500); await t.bild('pause'); await werte('pause'); await t.weiter(1500); await t.bild('pause');
        await t.klick('#bPlay'); await t.klick('#bEssen'); await t.weiter(3000); await t.bild('nach-dem-essen'); await werte('nach-dem-essen');
        for (const id of ['#bZucker', '#bAmmoniak', '#bBilirubin']) await t.klick(id);
        await t.weiter(600); await t.bild('stoffe-aus'); await werte('stoffe-aus');
        for (const id of ['#bZucker', '#bAmmoniak', '#bBilirubin']) await t.klick(id);
        /* Schema: erst nüchtern, dann nach dem Essen, Antippen der Zentralvene (Infokarte); Schema zu, wieder nüchtern */
        await t.klick('#bNuechtern'); await t.klick('#bSchema'); await t.weiter(2500); await t.bild('schema');
        await t.klick('#bEssen'); await t.weiter(3000); await t.bild('schema-nach-dem-essen');
        await t.js(() => document.querySelector('#schemaBox .sz[data-info="zentralvene"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))); await t.weiter(600); await t.bild('schema-info');
        await t.klick('#bSchemaX'); await t.klick('#bCls'); await t.klick('#bNuechtern'); await t.weiter(3000);   /* die Einblendung der Mahlzeit verschwindet, bevor die Karten aufgehen */
        /* Hilfekarten und Üben (Strukturen finden, Wege verfolgen; Antworten über LaeppchenApp.tippe) */
        await t.klick('#rail .tabs .tab:text-is("Hilfekarten")'); await t.klick('#paneHelp .dis >> nth=0'); await t.weiter(600); await t.bild('hilfekarte');
        await t.klick('#rail .tabs .tab:text-is("Üben")'); await t.klick('#bQuiz'); await t.weiter(600); await t.bild('ueben'); await t.klick('#qStop'); await t.weiter(300);
        await t.klick('#bWege'); await t.weiter(600); await t.bild('wege-start');
        await t.js(() => { window.LaeppchenApp.tippe('pfortaderast'); window.LaeppchenApp.tippe('sinusoide'); }); await t.weiter(300); await t.bild('wege-zwei');
        await t.js(() => { window.LaeppchenApp.tippe('gallengang'); window.LaeppchenApp.tippe('gallengang'); }); await t.weiter(300); await t.bild('wege-leuchtet');
        await t.klick('#bWege'); await t.weiter(300);
        /* Krankheitsbilder, Medikamente und Lupe (neue Bilder am Ende, damit die Nummern der übrigen gleich bleiben); die Wirkgrößen LaeppchenApp.szw() stehen in erg.szw */
        const EINTRAEGE = [['Krankheitsbilder', 'Leberzirrhose mit Pfortaderhochdruck', 'zirrhose'], ['Krankheitsbilder', 'Fettleber', 'fettleber'], ['Krankheitsbilder', 'Virushepatitis', 'hepatitis'],
          ['Krankheitsbilder', 'Gallenstein mit Gelbsucht', 'gallenstein'], ['Medikamente', 'Paracetamol – Überdosis (z. B. ben-u-ron®)', 'paracetamol'],
          ['Medikamente', 'Lactulose bei Leberzirrhose (z. B. Bifiteral®)', 'lactulose'], ['Medikamente', 'Spironolacton bei Bauchwasser (z. B. Aldactone®)', 'spironolacton']];
        const schalte = async (tab, name, ms) => { await t.klick('#rail .tabs .tab:text-is("' + tab + '")'); await t.klick('#rail .dis:has(b:text-is("' + name + '"))'); await t.weiter(ms); };
        const szw = async (name) => { (t.erg.szw || (t.erg.szw = {}))[t.kname + '-' + name] = await t.js(() => window.LaeppchenApp.szw()); };
        for (const [tab, name, bild] of EINTRAEGE) {
          await schalte(tab, name, 4000);
          if (bild === 'hepatitis') { await t.klick('#cam1'); await t.weiter(900); }   /* Ausschnitt Periportalfeld: Abwehrzellen um die Glisson-Trias */
          await t.bild(bild); await szw(bild);
          if (bild === 'hepatitis') await t.klick('#cam0');
          await schalte(tab, name, 1500);
        }
        await t.weiter(1500); await t.bild('szenario-aus'); await szw('szenario-aus');
        /* Lupe am Sinusoid: gesund, Zirrhose (Chip), mit gewähltem Krankheitsbild (die Lupe beginnt mit „Zirrhose“), geschlossen */
        await t.klick('#bLupe'); await t.weiter(900); await t.bild('lupe-gesund');
        await t.klick('#lpChips button[data-z="1"]'); await t.weiter(2000); await t.bild('lupe-zirrhose');
        await t.klick('#bLupeX'); await t.weiter(300);
        await t.js(() => window.LaeppchenApp.szenario('zirrhose')); await t.weiter(4000);   /* über die Prüf-Schnittstelle: die Leiste ist nach der Lupe weitergescrollt */
        await t.klick('#bLupe'); await t.weiter(1500); await t.bild('lupe-aus-krankheitsbild');
        await t.klick('#bLupeX'); await t.weiter(600); await t.bild('lupe-zu');
        await t.js(() => window.LaeppchenApp.szenario(null)); await t.weiter(1500);
      } },
      handy: { opt: HANDY, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
        await t.klick('#paneStruct .row >> nth=0'); await t.weiter(600); await t.bild('info');
        await t.klick('#bCls'); await t.klick('#bSchema'); await t.weiter(1500); await t.bild('schema'); await t.klick('#bSchemaX'); await t.weiter(300);
        await t.klick('#rail .tabs .tab:text-is("Hilfekarten")'); await t.klick('#paneHelp .dis >> nth=0'); await t.weiter(600); await t.bild('hilfekarte');
        await t.klick('#rail .tabs .tab:text-is("Üben")'); await t.klick('#bWege'); await t.weiter(600); await t.bild('wege-start');
        /* Krankheitsbild und Lupe (neue Bilder am Ende) */
        await t.klick('#bWege'); await t.weiter(300);
        await t.klick('#rail .tabs .tab:text-is("Krankheitsbilder")'); await t.klick('#rail .dis:has(b:text-is("Leberzirrhose mit Pfortaderhochdruck"))'); await t.weiter(4000); await t.bild('zirrhose');
        await t.klick('#rail .dis:has(b:text-is("Leberzirrhose mit Pfortaderhochdruck"))'); await t.weiter(1500);
        await t.klick('#bLupe'); await t.weiter(900); await t.bild('lupe');
      } },
      datei: { opt: DESKTOP, lokal: true, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
        /* Export per file:// (nach dem Bild, damit es unverändert bleibt): Name, Größe und Meldung (Objekte, Dateigröße) stehen in erg.exporte; dann mit Krankheitsbild im Dateinamen */
        await t.export('#bGlbS', 'glb-statisch'); await t.export('#bGlbA', 'glb-animiert'); await t.export('#bStl', 'stl');
        await t.js(() => window.LaeppchenApp.szenario('zirrhose')); await t.weiter(2500);
        await t.export('#bGlbS', 'glb-statisch-zirrhose'); await t.export('#bGlbA', 'glb-animiert-zirrhose');
      } },
      webxr: { opt: DESKTOP, init: [initWebXR], async ablauf(t) {   /* AR: Start, hinstellen, größer, Pause/Weiter, beenden */
        await t.weiter(1500);
        await t.klick('#bAR'); await t.weiter(600); await t.bild('start');
        await t.js(() => window.__xrSitzung.dispatchEvent(new Event('select'))); await t.weiter(900); await t.bild('platziert');
        await t.klick('#arBig'); await t.klick('#arBig'); await t.weiter(900); await t.bild('groesser');
        const pause = [];   /* Knopf Pause/Weiter in AR: Beschriftung nach dem ersten und zweiten Klick */
        await t.klick('#arPause'); await t.weiter(500); pause.push(await t.js(() => document.getElementById('arPause').textContent));
        await t.klick('#arPause'); await t.weiter(500); pause.push(await t.js(() => document.getElementById('arPause').textContent));
        t.erg.ar.pause = pause;
        await t.klick('#arEnd'); await t.weiter(900); await t.bild('beendet');
        t.erg.ar.webxr = await t.js(() => window.__xrAnfrage || null);
      } },
      quicklook: { opt: DESKTOP, init: [initQuickLook], async ablauf(t) {
        await t.weiter(1500);
        await t.export('#bAR', 'ar-quicklook-usdz', 200); await t.bild('vorbereitet');
      } },
      abbau: { opt: DESKTOP, init: [initListener], ablauf: (t) => abbauAblauf(t, 'laeppchen', async (t) => {
        await t.klick('#cam1'); await t.weiter(900); await t.bild('periportalfeld');
        await t.klick('#cam0'); await t.klick('#paneStruct .row >> nth=0'); await t.weiter(600); await t.bild('info');   /* Infokarte bleibt offen: der Abbau muss sie wegräumen */
      }) }
    }
  },
  magen: {
    datei: 'index.html',
    bereit: () => !!(window.MagenApp && window.MagenApp.ready),
    kontexte: {
      desktop: { opt: DESKTOP, timeout: 150000, async ablauf(t) {
        const werte = async (name) => { (t.erg.stroemung || (t.erg.stroemung = {}))[t.kname + '-' + name] = await t.js(() => window.MagenApp.stroemung()); };
        await t.weiter(1500); await t.bild('uebersicht'); await t.text();
        await t.klick('#cam1'); await t.weiter(900); await t.bild('innenansicht');
        await t.klick('#cam2'); await t.weiter(900); await t.bild('mageneingang');
        await t.klick('#cam3'); await t.weiter(900); await t.bild('pfoertner');
        await t.klick('#cam0'); await t.klick('#bSee'); await t.weiter(600); await t.bild('durchsicht');
        await t.klick('#bSee'); await t.klick('#bLab'); await t.weiter(600); await t.bild('ohne-beschriftung');
        await t.klick('#bLab'); await t.klick('#paneStruct .row >> nth=0'); await t.weiter(600); await t.bild('info');
        /* Strömung: Info zu, 1,5 s; Pause (die zwei Bilder müssen gleich aussehen), nach dem Essen (8 s: Füllung und Wellen sind eingeschwungen), Durchsicht, nur Fett */
        await t.klick('#bCls'); await t.weiter(1500); await t.bild('stroemung'); await werte('stroemung');
        await t.klick('#bPlay'); await t.weiter(500); await t.bild('pause'); await werte('pause'); await t.weiter(1500); await t.bild('pause');
        await t.klick('#bPlay'); await t.klick('#bEssen'); await t.weiter(8000); await t.bild('nach-dem-essen'); await werte('nach-dem-essen');
        await t.klick('#bSee'); await t.weiter(600); await t.bild('durchsicht-stroemung'); await werte('durchsicht-stroemung');
        for (const id of ['#bKh', '#bEiw', '#bWasser']) await t.klick(id);
        await t.weiter(600); await t.bild('nur-fett'); await werte('nur-fett');
        for (const id of ['#bKh', '#bEiw', '#bWasser']) await t.klick(id);
        /* Schema: erst nüchtern, dann nach dem Essen; Schema zu, wieder nüchtern, Durchsicht aus */
        await t.klick('#bNuechtern'); await t.klick('#bSchema'); await t.weiter(2500); await t.bild('schema');
        await t.klick('#bEssen'); await t.weiter(3000); await t.bild('schema-nach-dem-essen');
        await t.klick('#bSchemaX'); await t.klick('#bNuechtern'); await t.klick('#bSee'); await t.weiter(6000);   /* die Einblendung der Mahlzeit (5,6 s) verschwindet, bevor die Karten aufgehen */
        /* Hilfekarten und Üben (Strukturen finden, Wege verfolgen; Antworten über MagenApp.tippe) */
        await t.klick('#rail .tabs .tab:text-is("Hilfekarten")'); await t.klick('#paneHelp .dis >> nth=0'); await t.weiter(600); await t.bild('hilfekarte');
        await t.klick('#paneHelp .dis >> nth=3'); await t.weiter(600); await t.bild('hilfekarte-pflege');
        await t.klick('#paneHelp .dis >> nth=4'); await t.weiter(600); await t.bild('hilfekarte-modell');
        await t.klick('#rail .tabs .tab:text-is("Üben")'); await t.klick('#bQuiz'); await t.weiter(900); await t.bild('ueben'); await t.klick('#qStop'); await t.weiter(900);
        await t.klick('#bWege'); await t.weiter(900); await t.bild('wege-start');
        await t.js(() => { window.MagenApp.tippe('speiseroehre'); window.MagenApp.tippe('mageneingang'); }); await t.weiter(300); await t.bild('wege-zwei');
        await t.js(() => { window.MagenApp.tippe('pfoertner'); window.MagenApp.tippe('pfoertner'); }); await t.weiter(300); await t.bild('wege-leuchtet');
        await t.js(() => { for (const id of ['magenvorhof', 'pfoertner', 'zwoelffinger']) window.MagenApp.tippe(id); }); await t.weiter(300); await t.bild('wege-eins-fertig');
        await t.klick('#qNext'); await t.js(() => { for (const id of ['vagus', 'schleimhaut']) window.MagenApp.tippe(id); }); await t.weiter(600); await t.bild('wege-zwei-mitte');
        await t.js(() => { for (const id of ['magenkoerper', 'magenvorhof', 'pfoertner']) window.MagenApp.tippe(id); });
        await t.klick('#qNext'); await t.js(() => { for (const id of ['arterien', 'magenkoerper', 'venen', 'pfortader']) window.MagenApp.tippe(id); }); await t.weiter(600); await t.bild('wege-alle-fertig');
        t.erg.wege = await t.js(() => window.MagenApp.wege());
        await t.klick('#bWege'); await t.weiter(900); await t.bild('wege-beendet');
        /* Krankheitsbilder und Medikamente (neue Bilder am Ende, damit die Nummern der übrigen gleich bleiben); die Wirkgrößen MagenApp.szw() stehen in erg.szw. Das Geschwür und Pantoprazol in der
           Innenansicht (#cam1), Reflux im Ausschnitt Mageneingang (#cam2) nach dem Essen, Metoclopramid stellt selbst auf „nach dem Essen“ */
        const EINTRAEGE = [['Krankheitsbilder', 'Magenschleimhautentzündung (Gastritis)', 'gastritis', '#cam1'], ['Krankheitsbilder', 'Magengeschwür (Ulkus)', 'geschwuer', '#cam1'],
          ['Krankheitsbilder', 'Refluxkrankheit', 'reflux', '#cam2'], ['Medikamente', 'Pantoprazol beim Magengeschwür (z. B. Pantozol®)', 'pantoprazol', '#cam1'],
          ['Medikamente', 'Ibuprofen und Diclofenac – Schaden am Magen (NSAR)', 'nsar', '#cam1'], ['Medikamente', 'Metoclopramid bei Übelkeit (z. B. Paspertin®)', 'mcp', '#cam0']];
        const schalte = async (tab, name, ms) => { await t.klick('#rail .tabs .tab:text-is("' + tab + '")'); await t.klick('#rail .dis:has(b:text-is("' + name + '"))'); await t.weiter(ms); };
        const szw = async (name) => { (t.erg.szw || (t.erg.szw = {}))[t.kname + '-' + name] = await t.js(() => window.MagenApp.szw()); };
        for (const [tab, name, bild, cam] of EINTRAEGE) {
          await t.klick(cam); await t.weiter(900);
          if (bild === 'reflux') await t.klick('#bEssen');
          await schalte(tab, name, 4000);
          await t.bild(bild); await szw(bild);
          if (bild === 'gastritis') { await t.klick('#bCardMin'); await t.weiter(300); await t.bild('gastritis-karte-zu'); await t.klick('#bCardMin'); await t.weiter(300); }
          await schalte(tab, name, 1500);
          if (bild === 'reflux' || bild === 'mcp') await t.klick('#bNuechtern');
        }
        await t.klick('#cam0'); await t.weiter(1500); await t.bild('szenario-aus'); await szw('szenario-aus');
        /* Lupe (Magendrüse, Belegzelle; neue Bilder am Ende): nüchtern, nach dem Essen (Chip), dann mit Krankheitsbild bzw. Medikament (erst wählen, dann öffnen: die Wahl schließt die Lupe),
           die Belegzelle über MagenApp.lupeBelegzelle (statt Pixelkoordinaten), mit Pantoprazol, zurück zur Drüse */
        await t.klick('#bLupe'); await t.weiter(1500); await t.bild('lupe-nuechtern');
        await t.klick('#lpChips button[data-m="1"]'); await t.weiter(3000); await t.bild('lupe-nach-dem-essen');
        await t.klick('#bLupeX'); await t.weiter(300);
        for (const [tab, name, bild] of [['Krankheitsbilder', 'Magenschleimhautentzündung (Gastritis)', 'lupe-gastritis'], ['Krankheitsbilder', 'Magengeschwür (Ulkus)', 'lupe-geschwuer'],
          ['Medikamente', 'Ibuprofen und Diclofenac – Schaden am Magen (NSAR)', 'lupe-nsar'], ['Medikamente', 'Pantoprazol beim Magengeschwür (z. B. Pantozol®)', 'lupe-pantoprazol']]) {
          await schalte(tab, name, 4000); await t.klick('#bLupe'); await t.weiter(1500); await t.bild(bild); await t.klick('#bLupeX'); await t.weiter(300);
          if (bild !== 'lupe-pantoprazol') await schalte(tab, name, 1500);
        }
        await t.klick('#bLupe'); await t.weiter(1500); await t.js(() => window.MagenApp.lupeBelegzelle(true)); await t.weiter(2500); await t.bild('lupe-belegzelle-pantoprazol');
        await t.klick('#bLupeX'); await t.weiter(300); await schalte('Medikamente', 'Pantoprazol beim Magengeschwür (z. B. Pantozol®)', 1500);
        await t.klick('#bLupe'); await t.weiter(1500); await t.js(() => window.MagenApp.lupeBelegzelle(true)); await t.weiter(2500); await t.bild('lupe-belegzelle');
        await t.klick('#lpZurueck'); await t.weiter(900); await t.bild('lupe-zurueck');
        await t.klick('#bLupeX'); await t.weiter(600);
      } },
      handy: { opt: HANDY, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
        await t.klick('#paneStruct .row >> nth=0'); await t.weiter(600); await t.bild('info');
        await t.klick('#bCls'); await t.klick('#cam1'); await t.weiter(900); await t.bild('innenansicht'); await t.klick('#cam0'); await t.weiter(900);
        await t.klick('#bSchema'); await t.weiter(1500); await t.bild('schema'); await t.klick('#bSchemaX'); await t.weiter(300);
        await t.klick('#rail .tabs .tab:text-is("Hilfekarten")'); await t.klick('#paneHelp .dis >> nth=0'); await t.weiter(600); await t.bild('hilfekarte');
        await t.klick('#rail .tabs .tab:text-is("Üben")'); await t.klick('#bQuiz'); await t.weiter(900); await t.bild('ueben'); await t.klick('#qStop'); await t.weiter(900);
        await t.klick('#bWege'); await t.weiter(900); await t.bild('wege-start');
        await t.klick('#bWege'); await t.weiter(300);
        /* Krankheitsbild (neues Bild am Ende): das Geschwür in der Innenansicht, die Karte beginnt eingeklappt */
        await t.klick('#cam1'); await t.weiter(900);
        await t.klick('#rail .tabs .tab:text-is("Krankheitsbilder")'); await t.klick('#rail .dis:has(b:text-is("Magengeschwür (Ulkus)"))'); await t.weiter(4000); await t.bild('geschwuer');
        await t.klick('#rail .dis:has(b:text-is("Magengeschwür (Ulkus)"))'); await t.weiter(1500);
        /* Lupe (neue Bilder am Ende): Drüse, Belegzelle */
        await t.klick('#bLupe'); await t.weiter(1500); await t.bild('lupe');
        await t.js(() => window.MagenApp.lupeBelegzelle(true)); await t.weiter(1500); await t.bild('lupe-belegzelle');
      } },
      datei: { opt: DESKTOP, lokal: true, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
        /* Export per file:// (nach dem Bild, damit es unverändert bleibt): Name, Größe und Meldung (Objekte, Dateigröße) stehen in erg.exporte; dann mit Magengeschwür in der Innenansicht (Krater in den Daten) */
        await t.export('#bGlbS', 'glb-statisch'); await t.export('#bGlbA', 'glb-animiert'); await t.export('#bStl', 'stl');
        await t.js(() => window.MagenApp.szenario('geschwuer')); await t.klick('#cam1'); await t.weiter(3000);
        await t.export('#bGlbS', 'glb-statisch-geschwuer'); await t.export('#bGlbA', 'glb-animiert-geschwuer'); await t.export('#bStl', 'stl-geschwuer');
      } },
      webxr: { opt: DESKTOP, init: [initWebXR], async ablauf(t) {   /* AR: Start, hinstellen, größer, Pause/Weiter, beenden */
        await t.weiter(1500);
        await t.klick('#bAR'); await t.weiter(600); await t.bild('start');
        await t.js(() => window.__xrSitzung.dispatchEvent(new Event('select'))); await t.weiter(900); await t.bild('platziert');
        await t.klick('#arBig'); await t.klick('#arBig'); await t.weiter(900); await t.bild('groesser');
        const pause = [];   /* Knopf Pause/Weiter in AR: Beschriftung nach dem ersten und zweiten Klick */
        await t.klick('#arPause'); await t.weiter(500); pause.push(await t.js(() => document.getElementById('arPause').textContent));
        await t.klick('#arPause'); await t.weiter(500); pause.push(await t.js(() => document.getElementById('arPause').textContent));
        t.erg.ar.pause = pause;
        await t.klick('#arEnd'); await t.weiter(900); await t.bild('beendet');
        t.erg.ar.webxr = await t.js(() => window.__xrAnfrage || null);
      } },
      quicklook: { opt: DESKTOP, init: [initQuickLook], async ablauf(t) {
        await t.weiter(1500);
        await t.export('#bAR', 'ar-quicklook-usdz', 200); await t.bild('vorbereitet');
      } },
      abbau: { opt: DESKTOP, init: [initListener], ablauf: (t) => abbauAblauf(t, 'magen', async (t) => {
        await t.klick('#cam1'); await t.weiter(900); await t.bild('innenansicht');
        await t.klick('#cam0'); await t.klick('#paneStruct .row >> nth=0'); await t.weiter(600); await t.bild('info');   /* Infokarte bleibt offen: der Abbau muss sie wegräumen */
      }) }
    }
  },
  darm: {
    datei: 'index.html',
    bereit: () => !!(window.DarmApp && window.DarmApp.ready),
    kontexte: {
      desktop: { opt: DESKTOP, timeout: 120000, async ablauf(t) {
        const werte = async (name) => { (t.erg.stroemung || (t.erg.stroemung = {}))[t.kname + '-' + name] = await t.js(() => window.DarmApp.stroemung()); };
        await t.weiter(1500); await t.bild('uebersicht'); await t.text();
        await t.klick('#cam1'); await t.weiter(900); await t.bild('zwoelffingerdarm');
        await t.klick('#cam2'); await t.weiter(900); await t.bild('duenndarm');
        await t.klick('#cam3'); await t.weiter(900); await t.bild('blinddarm');
        await t.klick('#cam4'); await t.weiter(900); await t.bild('mastdarm');
        await t.klick('#cam0'); await t.klick('#bSee'); await t.weiter(600); await t.bild('durchsicht');
        await t.klick('#bSee'); await t.klick('#bLab'); await t.weiter(600); await t.bild('ohne-beschriftung');
        await t.klick('#bLab'); await t.klick('#rail .row >> nth=0'); await t.weiter(600); await t.bild('info');
        /* Strömung: Info zu, 1,5 s; Pause (die zwei Bilder müssen gleich aussehen), nach dem Essen (12 s), Durchsicht, Ausschnitte, nur Fett */
        await t.klick('#bCls'); await t.weiter(1500); await t.bild('stroemung'); await werte('stroemung');
        await t.klick('#bPlay'); await t.weiter(500); await t.bild('pause'); await werte('pause'); await t.weiter(1500); await t.bild('pause');
        await t.klick('#bPlay'); await t.klick('#bEssen'); await t.weiter(12000); await t.bild('nach-dem-essen'); await werte('nach-dem-essen');
        await t.klick('#bSee'); await t.weiter(600); await t.bild('durchsicht-stroemung'); await werte('durchsicht-stroemung');
        await t.klick('#bSee'); await t.klick('#cam1'); await t.weiter(1500); await t.bild('zwoelffingerdarm-essen'); await werte('zwoelffingerdarm-essen');
        await t.klick('#cam2'); await t.weiter(1500); await t.bild('duenndarm-essen'); await werte('duenndarm-essen');
        await t.klick('#cam0'); await t.klick('#bSee');
        for (const id of ['#bKh', '#bEiw', '#bWasser']) await t.klick(id);
        await t.weiter(600); await t.bild('nur-fett'); await werte('nur-fett');
        for (const id of ['#bKh', '#bEiw', '#bWasser']) await t.klick(id);
        await t.klick('#bSee');
        /* Schema: erst nüchtern, dann nach dem Essen */
        await t.klick('#bNuechtern'); await t.klick('#bSchema'); await t.weiter(2500); await t.bild('schema');
        await t.klick('#bEssen'); await t.weiter(3000); await t.bild('schema-nach-dem-essen');
        await t.klick('#bSchemaX'); await t.klick('#bNuechtern'); await t.weiter(6000);   /* die Einblendung der Mahlzeit verschwindet, bevor die Karten aufgehen */
        /* Hilfekarten und Üben (Strukturen finden, Wege verfolgen; Antworten über DarmApp.tippe) */
        await t.klick('#rail .tabs .tab:text-is("Hilfekarten")'); await t.klick('#paneHelp .dis >> nth=0'); await t.weiter(600); await t.bild('hilfekarte');
        await t.klick('#paneHelp .dis >> nth=3'); await t.weiter(600); await t.bild('hilfekarte-pflege');
        await t.klick('#paneHelp .dis >> nth=5'); await t.weiter(600); await t.bild('hilfekarte-modell');   /* die fünfte Karte „Aufnahme ins Blut“ steht an Index 4, „So liest du das Modell“ an Index 5 */
        await t.klick('#rail .tabs .tab:text-is("Üben")'); await t.klick('#bQuiz'); await t.weiter(900); await t.bild('ueben'); await t.klick('#qStop'); await t.weiter(900);
        await t.klick('#bWege'); await t.weiter(900); await t.bild('wege-start');
        await t.js(() => { window.DarmApp.tippe('zwoelffinger'); window.DarmApp.tippe('leerdarm'); }); await t.weiter(300); await t.bild('wege-zwei');
        await t.js(() => { window.DarmApp.tippe('quer'); window.DarmApp.tippe('quer'); }); await t.weiter(300); await t.bild('wege-leuchtet');
        await t.js(() => { for (const id of ['bauhin', 'aufsteigend', 'quer', 'absteigend', 'sigma', 'mastdarm', 'after']) window.DarmApp.tippe(id); }); await t.weiter(300); await t.bild('wege-eins-fertig');
        await t.klick('#qNext'); await t.js(() => { window.DarmApp.tippe('papille'); }); await t.weiter(900); await t.bild('wege-zwei-mitte');
        await t.js(() => { for (const id of ['zwoelffinger', 'leerdarm', 'krummdarm']) window.DarmApp.tippe(id); });
        await t.klick('#qNext'); await t.js(() => { for (const id of ['arterien', 'leerdarm', 'venen', 'pfortader']) window.DarmApp.tippe(id); }); await t.weiter(600); await t.bild('wege-alle-fertig');
        t.erg.wege = await t.js(() => window.DarmApp.wege());
        await t.klick('#bWege'); await t.weiter(900); await t.bild('wege-beendet');
        /* neu (Aufnahme ins Blut): Hilfekarte „aufnahme“, vierter Weg „Weg des Fetts“, Gefäße mit fester Uhr (Pause), Stuhl, Schema, Info Lymphe; nur am Ende, damit die Bilder davor ihre Namen behalten */
        const uhrNach = async (s) => { await t.js((s) => { const a = window.DarmApp; a.uhr(a.uhr() - a.stroemung().te + s); }, s); await t.weiter(800); };   /* Uhr: s Sekunden seit dem Wechsel zu „nach dem Essen“ */
        await t.klick('#rail .tabs .tab:text-is("Hilfekarten")'); await t.klick('#paneHelp .dis >> nth=4'); await t.weiter(600); await t.bild('hilfekarte-aufnahme');
        await t.klick('#rail .tabs .tab:text-is("Üben")'); await t.klick('#bWege'); await t.weiter(900);
        for (let i = 0; i < 3; i++) { await t.klick('#qNext'); await t.weiter(300); }
        await t.weiter(600); await t.bild('wege-fett-start');
        await t.js(() => { for (const id of ['leerdarm', 'lymphe', 'zisterne', 'milchbrustgang']) window.DarmApp.tippe(id); }); await t.weiter(600); await t.bild('wege-fett-fertig');
        t.erg.wegeFett = await t.js(() => window.DarmApp.wege());
        await t.klick('#bWege'); await t.weiter(900);
        await t.klick('#bPlay'); await t.klick('#bEssen'); await t.weiter(2500);   /* Pause: die Uhr steht, die Bilder hängen nicht von der Ladezeit ab */
        await uhrNach(30); await t.klick('#bSee'); await t.weiter(600); await t.bild('gefaesse-durchsicht'); await werte('gefaesse-durchsicht');
        await uhrNach(0); for (const id of ['#bKh', '#bEiw', '#bWasser']) await t.klick(id);
        await uhrNach(45); await t.bild('gefaesse-fett'); await werte('gefaesse-fett');
        for (const id of ['#bKh', '#bEiw', '#bWasser']) await t.klick(id);
        await t.klick('#cam4'); await uhrNach(140); await t.weiter(900); await t.bild('stuhl-after'); await werte('stuhl-after');
        await t.klick('#cam0'); await t.klick('#bSee'); await uhrNach(45);
        await t.klick('#bSchema'); await t.weiter(2500); await t.bild('schema-gefaesse'); await t.klick('#bSchemaX'); await t.weiter(300);
        await t.klick('#rail .tabs .tab:text-is("Strukturen")'); await t.js(() => window.DarmApp.waehle('lymphe')); await t.weiter(600); await t.bild('info-lymphe'); await t.klick('#bCls');
        /* C2a: alle elf Krankheitsbilder und Medikamente in der Übersicht (Durchsicht setzt die App selbst), zuletzt ausschalten */
        await t.klick('#cam0'); await szenarienBilder(t, 'DarmApp', DARM_SZ);
        await t.js(() => window.DarmApp.szenario(null)); await t.weiter(2500); await t.bild('sz-aus');
      } },
      handy: { opt: HANDY, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
        (t.erg.stroemung || (t.erg.stroemung = {}))[t.kname + '-uebersicht'] = await t.js(() => window.DarmApp.stroemung());
        await t.klick('#rail .row >> nth=0'); await t.weiter(600); await t.bild('info');
        await t.klick('#bCls'); await t.klick('#cam2'); await t.weiter(900); await t.bild('duenndarm'); await t.klick('#cam0'); await t.weiter(900);
        await t.klick('#bSchema'); await t.weiter(1500); await t.bild('schema'); await t.klick('#bSchemaX'); await t.weiter(300);
        await t.klick('#rail .tabs .tab:text-is("Hilfekarten")'); await t.klick('#paneHelp .dis >> nth=0'); await t.weiter(600); await t.bild('hilfekarte');
        await t.klick('#rail .tabs .tab:text-is("Üben")'); await t.klick('#bQuiz'); await t.weiter(900); await t.bild('ueben'); await t.klick('#qStop'); await t.weiter(900);
        await t.klick('#bWege'); await t.weiter(900); await t.bild('wege-start');
        await t.klick('#bWege'); await t.weiter(300);
        /* neu: Schema mit den Bahnen DARMVENEN/LYMPHE (nach dem Essen, Pause, Uhr 45 s nach dem Wechsel) */
        await t.klick('#bPlay'); await t.klick('#bEssen'); await t.weiter(2500);
        await t.js(() => { const a = window.DarmApp; a.uhr(a.uhr() - a.stroemung().te + 45); }); await t.weiter(800);
        await t.klick('#bSchema'); await t.weiter(2500); await t.bild('schema-gefaesse'); await t.klick('#bSchemaX'); await t.weiter(300);
        await szenarienBilder(t, 'DarmApp', ['durchfall', 'crohn']);   /* C2a */
        await t.js(() => window.DarmApp.szenario(null)); await t.weiter(2500);
      } },
      datei: { opt: DESKTOP, lokal: true, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
      } },
      abbau: { opt: DESKTOP, init: [initListener], ablauf: (t) => abbauAblauf(t, 'darm', async (t) => {
        await t.klick('#cam2'); await t.weiter(900); await t.bild('duenndarm');
        await t.klick('#cam0'); await t.klick('#rail .row >> nth=0'); await t.weiter(600); await t.bild('info');   /* Infokarte bleibt offen: der Abbau muss sie wegräumen */
      }) }
    }
  },
  zotte: {
    datei: 'index.html',
    bereit: () => !!(window.ZotteApp && window.ZotteApp.ready),
    kontexte: {
      desktop: { opt: DESKTOP, timeout: 120000, async ablauf(t) {
        const werte = async (name) => { (t.erg.stroemung || (t.erg.stroemung = {}))[t.kname + '-' + name] = await t.js(() => window.ZotteApp.stroemung()); };
        await t.weiter(1500); await t.bild('uebersicht'); await t.text();
        await t.klick('#cam1'); await t.weiter(900); await t.bild('zotte-innen');
        await t.klick('#cam2'); await t.weiter(900); await t.bild('oberflaeche');
        await t.klick('#cam3'); await t.weiter(900); await t.bild('krypten');
        await t.klick('#cam1'); await t.klick('#bSee'); await t.weiter(600); await t.bild('durchsicht');
        await t.klick('#bSee'); await t.klick('#cam0'); await t.klick('#bLab'); await t.weiter(900); await t.bild('ohne-beschriftung');
        await t.klick('#bLab'); await t.klick('#rail .row >> nth=6'); await t.weiter(600); await t.bild('info');   /* Zentrales Lymphgefäß */
        /* Strömung (Zotte innen): Info zu, 1,5 s; Pause (die zwei Bilder müssen gleich aussehen), nach dem Essen (12 s), Durchsicht, nur Fett */
        await t.klick('#bCls'); await t.klick('#cam1'); await t.weiter(1500); await t.bild('stroemung'); await werte('stroemung');
        await t.klick('#bPlay'); await t.weiter(500); await t.bild('pause'); await werte('pause'); await t.weiter(1500); await t.bild('pause');
        await t.klick('#bPlay'); await t.klick('#bEssen'); await t.weiter(12000); await t.bild('nach-dem-essen'); await werte('nach-dem-essen');
        await t.klick('#bSee'); await t.weiter(600); await t.bild('durchsicht-stroemung'); await werte('durchsicht-stroemung'); await t.klick('#bSee');
        for (const id of ['#bZucker', '#bAmino', '#bWasser']) await t.klick(id);
        await t.weiter(600); await t.bild('nur-fett'); await werte('nur-fett');
        for (const id of ['#bZucker', '#bAmino', '#bWasser']) await t.klick(id);
        /* Schema: erst nüchtern, dann nach dem Essen; Schema zu, wieder nüchtern */
        await t.klick('#bNuechtern'); await t.klick('#bSchema'); await t.weiter(2500); await t.bild('schema');
        await t.klick('#bEssen'); await t.weiter(3000); await t.bild('schema-nach-dem-essen');
        await t.klick('#bSchemaX'); await t.klick('#bNuechtern'); await t.weiter(6000);   /* die Einblendung der Mahlzeit verschwindet, bevor die Karten aufgehen */
        /* Hilfekarten und Üben (Strukturen finden, Wege verfolgen; Antworten über ZotteApp.tippe) */
        await t.klick('#rail .tabs .tab:text-is("Hilfekarten")'); await t.klick('#paneHelp .dis >> nth=0'); await t.weiter(600); await t.bild('hilfekarte');
        await t.klick('#paneHelp .dis >> nth=3'); await t.weiter(600); await t.bild('hilfekarte-pflege');
        await t.klick('#paneHelp .dis >> nth=4'); await t.weiter(600); await t.bild('hilfekarte-modell');
        await t.klick('#rail .tabs .tab:text-is("Üben")'); await t.klick('#bQuiz'); await t.weiter(900); await t.bild('ueben'); await t.klick('#qStop'); await t.weiter(900);
        await t.klick('#bWege'); await t.weiter(900); await t.bild('wege-start');
        await t.js(() => { window.ZotteApp.tippe('buerstensaum'); window.ZotteApp.tippe('saumzellen'); }); await t.weiter(900); await t.bild('wege-zwei');
        await t.js(() => { window.ZotteApp.tippe('kapillarnetz'); window.ZotteApp.tippe('arteriole'); }); await t.weiter(300); await t.bild('wege-leuchtet');
        await t.js(() => { for (const id of ['kapillarnetz', 'venole']) window.ZotteApp.tippe(id); }); await t.weiter(300); await t.bild('wege-eins-fertig');
        await t.klick('#qNext'); await t.js(() => { for (const id of ['buerstensaum', 'saumzellen', 'lymphgefaess']) window.ZotteApp.tippe(id); });
        await t.klick('#qNext'); await t.js(() => { for (const id of ['arteriole', 'kapillarnetz', 'venole']) window.ZotteApp.tippe(id); }); await t.weiter(600); await t.bild('wege-alle-fertig');
        t.erg.wege = await t.js(() => window.ZotteApp.wege());
        await t.klick('#bWege'); await t.weiter(900); await t.bild('wege-beendet');
        /* C2a: Krankheitsbilder und Medikamente in der Zotte (Strömung angehalten); Übersicht, Zöliakie auch im Ausschnitt Krypten, die übrigen in Zotte innen; zuletzt ausschalten */
        await t.klick('#bPlay'); await t.klick('#cam0');
        await szenarienBilder(t, 'ZotteApp', ['durchfall', 'zoeliakie']);
        await t.klick('#cam3'); await szenarienBilder(t, 'ZotteApp', ['zoeliakie'], 'sz-krypten-');
        await t.klick('#cam1'); await szenarienBilder(t, 'ZotteApp', ['trinkloesung', 'crohn', 'budesonidCrohn', 'verstopfung']);
        await t.js(() => window.ZotteApp.szenario(null)); await t.weiter(2500); await t.bild('sz-aus');
      } },
      handy: { opt: HANDY, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
        await t.klick('#cam1'); await t.weiter(900); await t.bild('zotte-innen');
        await t.klick('#rail .row >> nth=6'); await t.weiter(600); await t.bild('info');
        await t.klick('#bCls'); await t.klick('#bSchema'); await t.weiter(1500); await t.bild('schema'); await t.klick('#bSchemaX'); await t.weiter(300);
        await t.klick('#rail .tabs .tab:text-is("Hilfekarten")'); await t.klick('#paneHelp .dis >> nth=0'); await t.weiter(600); await t.bild('hilfekarte');
        await t.klick('#rail .tabs .tab:text-is("Üben")'); await t.klick('#bWege'); await t.weiter(900); await t.bild('wege-start');
        await t.klick('#bWege'); await t.weiter(300);
        await t.klick('#cam0'); await szenarienBilder(t, 'ZotteApp', ['zoeliakie']);   /* C2a */
        await t.js(() => window.ZotteApp.szenario(null)); await t.weiter(2500);
      } },
      datei: { opt: DESKTOP, lokal: true, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
      } },
      abbau: { opt: DESKTOP, init: [initListener], ablauf: (t) => abbauAblauf(t, 'zotte', async (t) => {
        await t.klick('#cam1'); await t.weiter(900); await t.bild('zotte-innen');
        await t.klick('#cam0'); await t.klick('#rail .row >> nth=6'); await t.weiter(600); await t.bild('info');   /* Infokarte bleibt offen: der Abbau muss sie wegräumen */
      }) }
    }
  },
  neuron: {
    datei: 'index.html',
    bereit: () => !!(window.NeuronApp && window.NeuronApp.ready),
    kontexte: {
      desktop: { opt: DESKTOP, timeout: 120000, async ablauf(t) {
        const reiter = (n) => t.klick('#rail .tabs .tab:text-is("' + n + '")');
        const werte = async (name) => { (t.erg.sim || (t.erg.sim = {}))[t.kname + '-' + name] = await t.js(() => window.NeuronApp.sim()); };
        await t.weiter(1500); await t.bild('uebersicht'); await t.text();
        for (const [i, n] of [[1, 'zellkoerper'], [2, 'axon'], [3, 'endknopf']]) { await t.klick('#cam' + i); await t.weiter(900); await t.bild(n); }
        await t.klick('#cam0'); await t.klick('#bSee'); await t.weiter(900); await t.bild('durchsicht'); await t.klick('#bSee');
        await t.klick('#bLab'); await t.weiter(900); await t.bild('ohne-beschriftung'); await t.klick('#bLab');
        await t.klick('#bUmg'); await t.weiter(900); await t.bild('ohne-umgebung'); await t.klick('#bUmg');
        await t.klick('#rail .row >> nth=12'); await t.weiter(600); await t.bild('info'); await t.klick('#bCls');   /* Kapillare */
        await reiter('Reiz'); await t.weiter(600); await t.bild('reiz');
        await reiter('Myelin & MS'); await t.weiter(600); await t.bild('myelin');
        await t.weiter(3000); await t.bild('stroemung'); await werte('stroemung');
        await t.klick('#bPlay'); await t.weiter(500); await t.bild('pause'); await werte('pause'); await t.weiter(1500); await t.bild('pause');
        await t.klick('#bPlay');
        await reiter('Üben'); await t.klick('#bQuiz'); await t.weiter(900); await t.bild('ueben'); await t.klick('#qStop'); await t.weiter(900);
        await t.klick('#bWege'); await t.js(() => { window.NeuronApp.tippe('dendriten'); window.NeuronApp.tippe('zellkoerper'); }); await t.weiter(900); await t.bild('wege-zwei');
        await t.klick('#bWege'); await t.weiter(900); await t.klick('#cam0');
        for (const n of [1, 2, 3]) { await t.js((x) => { window.NeuronApp.setze('ms', x); window.NeuronApp.stand(8); }, n); await t.weiter(1200); await t.bild('ms' + n); await werte('ms' + n); }
        await t.js(() => window.NeuronApp.setze('ms', 0));
        for (const id of ['methylpred', 'ocrelizumab']) { await t.js((x) => { window.NeuronApp.szenario(x); window.NeuronApp.stand(8); }, id); await t.weiter(2500); await t.bild('sz-' + id); }
        await t.js(() => { window.NeuronApp.szenario('schlaganfall'); window.NeuronApp.stand(5); }); await t.weiter(2500); await t.bild('schlag-bedroht');
        await t.js(() => { window.NeuronApp.schlaganfall(2); window.NeuronApp.stand(5); }); await t.weiter(2500); await t.bild('schlag-abgestorben');
        await t.js(() => { window.NeuronApp.schlaganfall(0); window.NeuronApp.stand(5); }); await t.weiter(2500); await t.bild('schlag-gesund');
        await t.js(() => window.NeuronApp.szenario(null)); await t.weiter(2500); await t.bild('sz-aus');
      } },
      handy: { opt: HANDY, timeout: 120000, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
        await t.klick('#cam1'); await t.weiter(900); await t.bild('zellkoerper');
        await t.klick('#rail .row >> nth=12'); await t.weiter(600); await t.bild('info'); await t.klick('#bCls');
        await t.klick('#cam0'); await t.klick('#rail .tabs .tab:text-is("Reiz")'); await t.weiter(600); await t.bild('reiz');
        await t.klick('#rail .tabs .tab:text-is("Üben")'); await t.klick('#bWege'); await t.weiter(900); await t.bild('wege-start'); await t.klick('#bWege'); await t.weiter(600);
        await t.js(() => { window.NeuronApp.szenario('schlaganfall'); window.NeuronApp.stand(5); }); await t.weiter(2500); await t.bild('schlag-bedroht');
        await t.js(() => { window.NeuronApp.szenario('ms'); window.NeuronApp.stand(8); }); await t.weiter(2500); await t.bild('sz-ms');
        await t.js(() => window.NeuronApp.szenario(null)); await t.weiter(2500);
      } },
      datei: { opt: DESKTOP, lokal: true, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
      } },
      schema: { opt: DESKTOP, timeout: 120000, async ablauf(t) {   /* Schema: Lupe, Wirkort, Wettlauf, Fragen */
        const app = (f, x) => t.js(f, x), reiter = (n) => t.klick('#rail .tabs .tab:text-is("' + n + '")');
        for (const [ort, zeit] of [['e1', 1.3], ['hillock', 1.05], ['axon', 1.5], ['node', 1.6], ['synapse', 2.2]]) { await app((x) => { window.NeuronApp.schema('lupe', x[0]); window.NeuronApp.stand(x[1]); }, [ort, zeit]); await t.weiter(1200); await t.bild('lupe-' + ort); }
        await app(() => { window.NeuronApp.setze('ms', 2); window.NeuronApp.schema('lupe', 'axon'); window.NeuronApp.stand(1.5); }); await t.weiter(2500); await t.bild('lupe-ms');
        await reiter('Myelin & MS'); for (const n of [1, 2]) { await app((x) => window.NeuronApp.schema('rennen', [x, 9]), n); await t.weiter(300); await t.bild('wettlauf' + n); }
        await app(() => { window.NeuronApp.setze('ms', 0); window.NeuronApp.setze('btx', true); window.NeuronApp.schema('lupe', 'node'); window.NeuronApp.stand(4); }); await reiter('Stoffe'); await t.weiter(2500); await t.bild('stoffe');
        await app(() => window.NeuronApp.setze('btx', false)); await reiter('Ionen'); await t.weiter(600); await t.bild('ionen');
        await reiter('Krankheitsbilder');
        for (const id of ['depression', 'alzheimer', 'schmerz', 'mirtazapin', 'risperidon', 'lorazepam', 'lithium', 'clomethiazol', 'atomoxetin', 'memantin', 'morphin']) { await app((x) => { window.NeuronApp.szenario(x); window.NeuronApp.stand(7.4); }, id); await t.weiter(2500); await t.bild('wirkort-' + id); }
        await t.klick('#schMittel button >> nth=0'); await t.weiter(2500); await t.bild('wirkort-ohne-mittel');
        await t.klick('#schZu'); await app(() => window.NeuronApp.szenario(null)); await reiter('Üben'); await t.klick('.chk button >> nth=1'); await t.weiter(2500); await t.bild('fragen');
        for (const [ort, zeit] of [['synapse', 1.9], ['h1', 0.4]]) { await app((x) => { window.NeuronApp.setze('syn', { H1: x[0] === 'h1' }); window.NeuronApp.schema('lupe', x[0]); window.NeuronApp.stand(x[1]); }, [ort, zeit]); await t.weiter(100); await t.bild('signal-' + ort); }   /* ankommendes Signal vor dem Öffnen der Calciumkanäle */
      } },
      'schema-handy': { opt: HANDY, timeout: 120000, async ablauf(t) {
        await t.js(() => { window.NeuronApp.schema('lupe', 'node'); window.NeuronApp.stand(1.6); }); await t.weiter(1200); await t.bild('lupe-node');
        for (const id of ['bipolar', 'clomethiazol', 'ibuprofen']) { await t.js((x) => { window.NeuronApp.szenario(x); window.NeuronApp.stand(7.4); }, id); await t.weiter(2500); await t.bild('wirkort-' + id); }
        await t.klick('#schZu'); await t.weiter(900); await t.bild('schema-zu');
      } },
      abbau: { opt: DESKTOP, init: [initListener], ablauf: (t) => abbauAblauf(t, 'neuron', async (t) => {
        await t.klick('#cam1'); await t.weiter(900); await t.bild('zellkoerper');
        await t.klick('#cam0'); await t.klick('#rail .row >> nth=12'); await t.weiter(600); await t.bild('info');   /* Infokarte bleibt offen: der Abbau muss sie wegräumen */
      }) }
    }
  },
  parkinson: {
    datei: 'index.html',
    bereit: () => !!(window.ParkinsonApp && window.ParkinsonApp.ready),
    kontexte: {
      desktop: { opt: DESKTOP, timeout: 120000, async ablauf(t) {
        const tab = async (k) => { await t.klick('#pk [data-tab="' + k + '"]'); };
        await t.weiter(1500); await t.bild('uebersicht'); await t.text();
        for (const k of ['medis', 'symp', 'karten', 'ueben']) { await tab(k); await t.weiter(300); await t.bild('reiter-' + k); }
        for (const k of ['mittel', 'kreis', 'frueh', 'spaet', 'tremor', 'greifen', 'takt', 'endplatte', 'ldopa', 'agonist', 'medi', 'off', 'krise']) { await t.js((x) => window.ParkinsonApp.zeige(x), k); await t.weiter(1500); await t.bild('zeige-' + k); }
        t.erg.arten = await t.js(() => { const A = window.ParkinsonApp, o = {}; for (const a of Kern.Formen.parkinson.ARTEN) { A.art(a.id); o[a.id] = JSON.parse(JSON.stringify(A.werte().s)); } return o; });
        await t.js(() => { window.ParkinsonApp.zeige('gesund'); }); await t.klick('#pk-btnPause'); await t.weiter(500); await t.bild('pause'); await t.weiter(500); await t.bild('pause-2');
      } },
      handy: { opt: HANDY, timeout: 120000, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
        for (const k of ['mittel', 'tremor', 'ldopa']) { await t.js((x) => window.ParkinsonApp.zeige(x), k); await t.weiter(1500); await t.bild('zeige-' + k); }
        await t.klick('#pk [data-tab="ueben"]'); await t.weiter(300); await t.bild('ueben');
      } },
      datei: { opt: DESKTOP, lokal: true, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
      } },
      abbau: { opt: DESKTOP, init: [initListener], ablauf: (t) => abbauAblauf(t, 'parkinson', async (t) => {
        await t.js(() => window.ParkinsonApp.zeige('ldopa')); await t.weiter(1500); await t.bild('synapse');
      }) }
    }
  },
  skelett: {
    datei: 'index.html',
    bereit: () => !!(window.SkelettApp && window.SkelettApp.ready),
    kontexte: {
      desktop: { opt: DESKTOP, timeout: 120000, async ablauf(t) {
        const reiter = async (k) => { await t.klick('#rail .tab[data-tab="' + k + '"]'); };
        await t.weiter(1500); await t.bild('uebersicht'); await t.text();
        for (let i = 1; i < 6; i++) { await t.klick('#cam' + i); await t.weiter(1500); await t.bild('ausschnitt-' + i); }
        await t.klick('#cam0'); for (const v of ['seite', 'hinten', 'oben']) { await t.klick('#tools [data-view="' + v + '"]'); await t.weiter(1500); await t.bild('von-' + v); }
        await t.klick('#cam0'); await t.weiter(1500);
        await t.klick('.rgrid button >> nth=5'); await t.weiter(1800); await t.bild('region-hand');
        await t.klick('#rListe .row >> nth=2'); await t.weiter(1800); await t.bild('mondbein'); await t.klick('#iKn button >> nth=1'); await t.weiter(1500); await t.bild('nur-dieser');
        await reiter(1);
        for (let i = 0; i < 6; i++) { await t.klick('.tb >> nth=' + i); await t.weiter(1800); await t.bild('art-' + i); }
        await t.klick('#bAll'); await t.weiter(1500); await t.bild('alle-arten'); await t.klick('#bAll');
        await reiter(2); await t.klick('.dis[data-card="druck"]'); await t.weiter(1500); await t.bild('hilfe');
        await reiter(3); await t.klick('#bQuiz'); await t.weiter(1500); await t.bild('ueben'); await t.klick('#bQuiz'); await t.weiter(1500);
        t.erg.teile = await t.js(() => window.SkelettApp.teile());
      } },
      handy: { opt: HANDY, timeout: 120000, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
        await t.klick('#cam4'); await t.weiter(1500); await t.bild('hand');
        await t.js(() => window.SkelettApp.waehle('kniescheibe_l', true)); await t.weiter(1800); await t.bild('kniescheibe');
        await t.klick('#rail .tab[data-tab="1"]'); await t.klick('.tb >> nth=2'); await t.weiter(1800); await t.bild('platte');
        await t.klick('#rail .tab[data-tab="3"]'); await t.klick('#bQuiz'); await t.weiter(1500); await t.bild('ueben');
      } },
      datei: { opt: DESKTOP, lokal: true, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
      } },
      abbau: { opt: DESKTOP, init: [initListener], ablauf: (t) => abbauAblauf(t, 'skelett', async (t) => {
        await t.klick('#rail .tab[data-tab="1"]'); await t.klick('.tb >> nth=0'); await t.weiter(1800); await t.bild('roehrenknochen');
      }) }
    }
  },
  knochen: {
    datei: 'index.html',
    bereit: () => !!(window.KnochenApp && window.KnochenApp.ready),
    kontexte: {
      desktop: { opt: DESKTOP, timeout: 120000, async ablauf(t) {
        const reiter = async (k) => { await t.klick('#rail .tab[data-tab="' + k + '"]'); }, schicht = async (m, id) => {
          await t.klick('#mZeile [data-m="' + m + '"]'); await t.weiter(1500); await t.js((id) => window.KnochenApp.schicht(id), id); await t.weiter(1500); await t.bild(m + '-' + id);
        };
        await t.weiter(1500); await t.bild('uebersicht'); await t.text();
        for (const m of ['osteon', 'platt', 'kurz', 'unregel', 'sesam', 'luft']) { await t.klick('#mZeile [data-m="' + m + '"]'); await t.weiter(1500); await t.bild(m); }
        await schicht('luft', 'ostium'); await schicht('luft', 'luft'); await schicht('osteon', 'volk'); await schicht('sesam', 'band');
        await t.klick('#rail .row[data-s="band"]'); await t.weiter(600); await t.bild('ausgeblendet'); await t.klick('#rail .row[data-s="band"]');
        await schicht('roehre', 'komp'); await t.klick('#iKn button >> nth=0'); await t.weiter(2500); await t.bild('osteon-aus-kompakta');
        await t.js(() => window.KnochenApp.schicht('lam1')); await t.weiter(600); await t.klick('#iKn button >> nth=0'); await t.weiter(2500); await t.bild('zurueck-zum-roehrenknochen');
        await reiter(1); for (const k of ['umbau', 'mark', 'belastung', 'modell']) { await t.klick('.dis[data-card="' + k + '"]'); await t.weiter(1200); await t.bild('hilfe-' + k); }
        await reiter(2); await t.klick('#bQuiz'); await t.weiter(1500); await t.bild('ueben'); await t.klick('#bQuiz'); await t.weiter(1500);
        t.erg.texte = await t.js(() => window.KnochenApp.texte()); t.erg.fragen = await t.js(() => window.KnochenApp.fragen());
      } },
      handy: { opt: HANDY, timeout: 120000, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
        for (const m of ['osteon', 'sesam']) { await t.klick('#mZeile [data-m="' + m + '"]'); await t.weiter(1500); await t.bild(m); }
        await t.klick('#mZeile [data-m="roehre"]'); await t.weiter(1500); await t.js(() => window.KnochenApp.schicht('komp')); await t.weiter(900); await t.bild('kompakta');
        await t.klick('#rail .tab[data-tab="1"]'); await t.klick('.dis[data-card="mark"]'); await t.weiter(1500); await t.bild('hilfe');
        await t.klick('#rail .tab[data-tab="2"]'); await t.klick('#bQuiz'); await t.weiter(1500); await t.bild('ueben');
      } },
      datei: { opt: DESKTOP, lokal: true, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
      } },
      abbau: { opt: DESKTOP, init: [initListener], ablauf: (t) => abbauAblauf(t, 'knochen', async (t) => {
        await t.klick('#mZeile [data-m="platt"]'); await t.weiter(1500); await t.js(() => window.KnochenApp.schicht('diploe')); await t.weiter(1200); await t.bild('diploe');
      }) }
    }
  },
  gehirn: {
    datei: 'index.html',
    bereit: () => !!(window.GehirnApp && window.GehirnApp.ready),
    kontexte: {
      desktop: { opt: DESKTOP, timeout: 120000, async ablauf(t) {
        const reiter = async (id) => { await t.klick('#rail [data-tab="' + id + '"]'); };
        await t.weiter(1500); await t.bild('uebersicht'); await t.text();
        for (const id of ['camlinks', 'camoben', 'camunten', 'caminnen']) { await t.klick('#' + id); await t.weiter(900); await t.bild(id); }
        await t.klick('#camrechts'); await reiter('tabAnsicht');
        for (const v of ['lappen', 'areale', 'versorgung']) { await t.klick('#farbe [data-v="' + v + '"]'); await t.weiter(900); await t.bild('farbe-' + v); }
        await t.klick('#farbe [data-v="natur"]');
        for (const v of ['horizontal', 'frontal', 'sagittal']) { await t.klick('#schnitt [data-v="' + v + '"]'); await t.weiter(900); await t.bild('schnitt-' + v); }
        await t.klick('#schnitt [data-v="aus"]'); await t.klick('#auseinander'); await t.weiter(1200); await t.bild('zerlegt');
        await t.klick('#reset'); await t.klick('#innen'); await t.weiter(900); await t.bild('innere-strukturen');
        await t.klick('#reset'); await reiter('tabSym'); await t.klick('#symListe button >> nth=0'); await t.weiter(9000); await t.bild('wernicke');
        t.erg.betroffen = await t.js(() => window.GehirnApp.betroffen());
        await reiter('tabTh'); for (const id of ['#thCT', '#thLyse', '#thTE']) await t.klick(id);
        await t.js(() => window.GehirnApp.zeitSchritt(90)); await t.weiter(900); await t.bild('behandelt');
        await reiter('tabAnsicht'); await t.klick('#reset'); await reiter('tabAufg'); await t.weiter(900); await t.bild('aufgaben'); await reiter('tabHilfe'); await t.weiter(300); await t.bild('hilfe');
      } },
      handy: { opt: HANDY, timeout: 120000, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
        await t.klick('#rail [data-tab="tabSym"]'); await t.klick('#symListe button >> nth=0'); await t.weiter(9000); await t.bild('wernicke');
        await t.klick('#rail [data-tab="tabBefund"]'); await t.weiter(300); await t.bild('befund');
      } },
      datei: { opt: DESKTOP, lokal: true, async ablauf(t) {
        await t.weiter(1500); await t.bild('uebersicht');
      } },
      /* Parkinson im 3D-Gehirn: Regler, Pause, Verlauf, Blick von vorn, davor und danach derselbe Schlaganfall */
      parkinson: { opt: DESKTOP, timeout: 120000, async ablauf(t) {
        await t.weiter(1500); await t.klick('#rail [data-tab="tabSA"]');
        await t.js(() => { const A = window.GehirnApp; A.ausloesen('isch', A.stelle('A. cerebri media M1', 'L', 0.5)); A.zeitSchritt(60); A.gehe('links'); const g = document.getElementById('antikoag'); g.click(); g.click(); });   /* zweimal: Befund zur neuen Uhrzeit */
        await t.weiter(1500); await t.js(() => window.GehirnApp.stand(0)); await t.weiter(300); await t.bild('schlaganfall');
        await t.klick('#krankheit [data-v="parkinson"]'); await t.weiter(1500); await t.bild('gesund'); await t.text(); t.erg.parkinson = [];
        for (const n of [70, 45, 20, 0]) { await t.js((x) => window.GehirnApp.parkinson.wert(x), n); await t.weiter(600); await t.bild('zellen-' + n); t.erg.parkinson.push(await t.js(() => window.GehirnApp.parkinson.stand())); }
        await t.js(() => window.GehirnApp.parkinson.wert(100)); await t.weiter(500); await t.bild('pause'); await t.weiter(500); await t.bild('pause-2');
        await t.klick('#pkVerlauf'); await t.weiter(6000); await t.bild('verlauf'); await t.klick('#pkVerlauf'); await t.klick('#camvorn'); await t.weiter(1500); await t.bild('vorn');
        await t.klick('#krankheit [data-v="schlaganfall"]'); await t.weiter(1500); await t.bild('schlaganfall-wieder');
      } },
      'parkinson-handy': { opt: HANDY, timeout: 120000, async ablauf(t) {
        await t.weiter(1500); await t.klick('#rail [data-tab="tabSA"]'); await t.klick('#krankheit [data-v="parkinson"]'); await t.weiter(1500); await t.bild('gesund');
        await t.js(() => window.GehirnApp.parkinson.wert(30)); await t.weiter(600); await t.bild('zellen-30');
      } },
      abbau: { opt: DESKTOP, init: [initListener], ablauf: (t) => abbauAblauf(t, 'gehirn', async (t) => {
        await t.klick('#rail [data-tab="tabAnsicht"]'); await t.klick('#schnitt [data-v="horizontal"]'); await t.weiter(900); await t.bild('schnitt');
      }) }
    }
  }
};

/* Adresse je Modell im Atlas (Teil von index.html ab #): koerper ohne Adresse, nephron gestuft unter der Niere */
const ATLAS_ADRESSE = { koerper: '', herz: '#herz', niere: '#niere', nephron: '#niere/nephron', lunge: '#lunge', alveole: '#lunge/alveole', leber: '#leber', laeppchen: '#leber/laeppchen', magen: '#magen', darm: '#darm', zotte: '#darm/zotte', gehirn: '#gehirn', neuron: '#gehirn/neuron', parkinson: '#gehirn/parkinson', skelett: '#skelett', knochen: '#skelett/knochen' };
/* Bereitschaft im Atlas; koerper läuft auf index.html (leere Adresse), herz, niere und nephron auf #herz / #niere / #niere/nephron */
const ATLAS_BEREIT = (organ) => ({
  koerper: () => !!(window.KoerperApp && window.KoerperApp.ready) && document.getElementById('boot').classList.contains('gone'),
  herz: () => !!(window.HerzApp && window.HerzApp.ready) && document.getElementById('boot').classList.contains('gone'),
  niere: () => !!(window.NiereApp && window.NiereApp.ready) && document.getElementById('boot').classList.contains('gone'),
  lunge: () => !!(window.LungeApp && window.LungeApp.ready) && document.getElementById('boot').classList.contains('gone'),
  alveole: () => !!(window.AlveoleApp && window.AlveoleApp.ready) && document.getElementById('boot').classList.contains('gone'),
  leber: () => !!(window.LeberApp && window.LeberApp.ready) && document.getElementById('boot').classList.contains('gone'),
  laeppchen: () => !!(window.LaeppchenApp && window.LaeppchenApp.ready) && document.getElementById('boot').classList.contains('gone'),
  magen: () => !!(window.MagenApp && window.MagenApp.ready) && document.getElementById('boot').classList.contains('gone'),
  darm: () => !!(window.DarmApp && window.DarmApp.ready) && document.getElementById('boot').classList.contains('gone'),
  skelett: () => !!(window.SkelettApp && window.SkelettApp.ready) && document.getElementById('boot').classList.contains('gone'),
  knochen: () => !!(window.KnochenApp && window.KnochenApp.ready) && document.getElementById('boot').classList.contains('gone'),
  gehirn: () => !!(window.GehirnApp && window.GehirnApp.ready) && document.getElementById('boot').classList.contains('gone'),
  zotte: () => !!(window.ZotteApp && window.ZotteApp.ready) && document.getElementById('boot').classList.contains('gone'),
  parkinson: () => !!(window.ParkinsonApp && window.ParkinsonApp.ready) && document.getElementById('boot').classList.contains('gone'),
  neuron: () => !!(window.NeuronApp && window.NeuronApp.ready) && document.getElementById('boot').classList.contains('gone'),
  nephron: () => document.getElementById('boot').classList.contains('gone') && !!Kern.Organe.nephron && document.getElementById('organ').childElementCount > 0
})[organ];
const ATLAS_ORGAN_FERTIG = (n) => document.getElementById('boot').classList.contains('gone') && document.getElementById('organ').className === 'organ-' + n && document.getElementById('organ').childElementCount > 0;
const ATLAS_FEHLER = () => !document.getElementById('atlasFehler').hidden;
/* Schnelltest für jedes Organ-Modell (tools/betroffen.js wählt ihn für nicht betroffene Modelle): laden, ein Bild,
   Seitentext; Konsole, Ladefehler und Abbrüche zählen wie bei jedem Kontext */
for (const M of Object.values(MODELLE)) M.kontexte.kurz = { opt: DESKTOP, timeout: 90000, async ablauf(t) { await t.weiter(1500); await t.bild('uebersicht'); await t.text(); } };
for (const organ of ['koerper', 'herz', 'niere', 'nephron', 'lunge', 'alveole', 'leber', 'laeppchen', 'magen', 'darm', 'zotte', 'gehirn', 'neuron', 'parkinson', 'skelett', 'knochen']) {
  MODELLE[organ].bereit = ATLAS_BEREIT(organ);
  for (const K of Object.values(MODELLE[organ].kontexte)) { K.adresse = ATLAS_ADRESSE[organ]; K.organ = organ; K.init = (K.init || []).concat([initAtlasZurueckAus]); }
}
MODELLE.atlas = { datei: 'index.html', kontexte: {} };
/* Endzustand nach einem Übergang (im Browser): Standbild verborgen und ohne Breite, keine inline-Styles auf Organ-Kindern und Canvas */
const ATLAS_ENDZUSTAND = () => {
  const u = document.getElementById('uebergang'), o = document.getElementById('organ'), c = document.querySelector('canvas');
  return {
    standbild: !u || (u.hidden && u.getBoundingClientRect().width === 0) ? 'verborgen' : 'sichtbar',
    inlineStile: [...o.children].filter((e) => e.style.opacity !== '' || e.style.pointerEvents !== '').length,
    bodyPE: document.body.style.pointerEvents, canvasPE: c ? c.style.pointerEvents : ''
  };
};
const ATLAS_ENDZUSTAND_OK = (z) => z.standbild === 'verborgen' && z.inlineStile === 0 && z.bodyPE === '' && z.canvasPE === '';
/* Kontext uebergaenge: Körper, Herz über die Infokarte, Zurück-Knopf des Browsers (Rückfahrt zur Ganzkörperansicht), Wechsel zwischen den Organen; Messwerte vorher/nachher */
MODELLE.atlas.kontexte.uebergaenge = { opt: DESKTOP, init: [initListener], bereit: () => !!(window.KoerperApp && window.KoerperApp.ready) && document.getElementById('boot').classList.contains('gone'), async ablauf(t) {
  const messen = () => t.js(() => {
    const R = Kern.Rahmen, kinder = (id) => { const e = document.getElementById(id); return e ? e.childNodes.length : null; };
    return {
      geometrien: R ? R.renderer.info.memory.geometries : null, texturen: R ? R.renderer.info.memory.textures : null,
      programme: R ? R.renderer.info.programs.length : null, szene: R ? R.szene.children.map((c) => c.type + (c.name ? ':' + c.name : '')) : null,
      organ: kinder('organ'), organKlasse: document.getElementById('organ').className, labels: kinder('labels'), leaders: kinder('leaders'),
      bodyKinder: [...document.body.children].filter((e) => e.tagName !== 'SCRIPT').length, bodyKlasse: document.body.className,
      titel: document.title, cssLinks: [...document.querySelectorAll('link[data-organ]')].map((l) => l.getAttribute('data-organ')),
      listener: window.__listener()
    };
  }).then(async (m) => Object.assign(m, { endzustand: await t.js(ATLAS_ENDZUSTAND) }));
  const organ = async (n) => { await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, n, n); };
  await t.weiter(500); await t.bild('koerper');
  await t.js(() => window.KoerperApp.waehle('herz')); await t.weiter(300); await t.klick('#iOpen'); await t.weiter(600); await t.bild('fahrt-herz'); await t.bisAdresse('#herz'); await organ('herz'); await t.weiter(1500); await t.bild('herz');
  await t.zurueck(); await organ('koerper'); await t.weiter(1000); await t.bild('rueckfahrt'); await t.weiter(1200); await t.bild('koerper-zurueck');
  const m1 = await messen();
  await t.js(() => { location.hash = 'niere/nephron'; }); await organ('nephron'); await t.weiter(1500); await t.bild('nephron');
  await t.js(() => { location.hash = 'herz'; }); await organ('herz'); await t.bild('herz-nach-nephron');
  await t.js(() => { location.hash = 'niere/nephron'; location.hash = 'herz'; }); await organ('herz'); await t.bild('herz-schnell');
  await t.js(() => { location.hash = ''; }); await organ('koerper'); await t.weiter(2200);
  const m2 = await messen();
  const felder = Object.keys(m1).filter((k) => JSON.stringify(m1[k]) !== JSON.stringify(m2[k]));
  const endOk = ATLAS_ENDZUSTAND_OK(m1.endzustand) && ATLAS_ENDZUSTAND_OK(m2.endzustand);
  t.erg.uebergaenge = { m1, m2, gleich: !felder.length, endzustandOk: endOk };
  process.stdout.write('  uebergaenge: ' + (felder.length ? 'ABWEICHUNG in ' + felder.join(', ') : 'gleich') + (endOk ? '' : ' – ABWEICHUNG Endzustand: ' + JSON.stringify([m1.endzustand, m2.endzustand])) + '\n');
  for (const k of felder) process.stdout.write('    ' + k + ': ' + JSON.stringify([m1[k], m2[k]]) + '\n');
} };
/* Kontext uebergaenge-niere: Körper, Niere wählen, Kamerafahrt, Standbild beim Aufbau der Niere, Rückfahrt; dann Nephron über die Adresse
   (Zurück-Knopf „← Niere“) und mit dem Zurück-Knopf des Atlas zurück zur Niere; dann das Nephron an einer angetippten Stelle der Rinde (Knopf
   „Nephron hier ansehen“, Kamerafahrt mit Drehung der Niere, Nephron, Browser-Zurück mit Rückfahrt der Niere); Endzustand prüfen */
MODELLE.atlas.kontexte['uebergaenge-niere'] = { opt: DESKTOP, init: [initListener], bereit: () => !!(window.KoerperApp && window.KoerperApp.ready) && document.getElementById('boot').classList.contains('gone'), async ablauf(t) {
  const organ = async (n) => { await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, n, n); };
  await t.weiter(500);
  await t.js(() => window.KoerperApp.waehle('nieren')); await t.weiter(300); await t.klick('#iOpen'); await t.weiter(600); await t.bild('fahrt-niere'); await t.bisAdresse('#niere');
  await organ('niere'); await t.bild('standbild');
  await t.weiter(1500); await t.bild('niere');
  await t.zurueck(); await organ('koerper'); await t.weiter(1000); await t.bild('rueckfahrt'); await t.weiter(1200); await t.bild('koerper-zurueck');
  const z1 = await t.js(ATLAS_ENDZUSTAND);
  await t.js(() => { location.hash = 'niere/nephron'; }); await organ('nephron'); await t.weiter(1500); await t.bild('nephron');   /* Zurück-Knopf zeigt „← Niere“ */
  await t.klick('#atlasZurueck'); await organ('niere'); await t.weiter(1500); await t.bild('niere-von-nephron');
  await t.weiter(1500);   /* Rückfahrt der Niere ist zu Ende */
  const z2 = await t.js(ATLAS_ENDZUSTAND);
  /* Zoomstufe: Rinde antippen (fester Punkt), „Nephron hier ansehen“ (Kamerafahrt in das Nephron), Nephron, Browser-Zurück (Niere startet gedreht im Nahbild, Rückfahrt) */
  await t.js(() => window.NiereApp.waehle('rinde', [2.76, -2.12, -1.29])); await t.weiter(300); await t.klick('#iOpen'); await t.weiter(600); await t.bild('fahrt-nephron'); await t.bisAdresse('#niere/nephron');
  await organ('nephron'); await t.bild('standbild-nephron');
  await t.weiter(1500); await t.bild('nephron-von-niere');
  await t.zurueck(); await organ('niere'); await t.weiter(1000); await t.bild('rueckfahrt-niere'); await t.weiter(1200); await t.bild('niere-zurueck');
  const z3 = await t.js(ATLAS_ENDZUSTAND);
  const ok = ATLAS_ENDZUSTAND_OK(z1) && ATLAS_ENDZUSTAND_OK(z2) && ATLAS_ENDZUSTAND_OK(z3);
  t.erg.uebergaengeNiere = { endzustand: [z1, z2, z3], ok };
  process.stdout.write('  uebergaenge-niere: ' + (ok ? 'Endzustand gleich (Standbild weg, keine inline-Styles)' : 'ABWEICHUNG Endzustand: ' + JSON.stringify([z1, z2, z3])) + '\n');
} };
/* Kontext uebergaenge-lunge: Körper, Lunge wählen, Kamerafahrt (Bild mitten in der Fahrt), Lunge, Browser-Zurück mit Rückfahrt; dann die Adresse #lunge direkt
   und der Zurück-Knopf des Atlas („← Körper“); Endzustand prüfen. uebergaenge-lunge-handy: dieselbe Fahrt auf dem Handy (Bilder fahrt-lunge und lunge) */
const ATLAS_LUNGE_BEREIT = () => !!(window.KoerperApp && window.KoerperApp.ready) && document.getElementById('boot').classList.contains('gone');
MODELLE.atlas.kontexte['uebergaenge-lunge'] = { opt: DESKTOP, init: [initListener], bereit: ATLAS_LUNGE_BEREIT, async ablauf(t) {
  const organ = async (n) => { await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, n, n); };
  await t.weiter(500);
  await t.js(() => window.KoerperApp.waehle('lunge')); await t.weiter(300); await t.klick('#iOpen'); await t.weiter(600); await t.bild('fahrt-lunge'); await t.bisAdresse('#lunge');
  await organ('lunge'); await t.weiter(1500); await t.bild('lunge');
  await t.zurueck(); await organ('koerper'); await t.weiter(1000); await t.bild('rueckfahrt-lunge'); await t.weiter(1200); await t.bild('koerper-zurueck');
  const z1 = await t.js(ATLAS_ENDZUSTAND);
  await t.js(() => { location.hash = 'lunge'; }); await organ('lunge'); await t.weiter(1500); await t.bild('lunge-adresse');   /* Zurück-Knopf zeigt „← Körper“ */
  const knopf = await t.js(() => document.getElementById('atlasZurueck').textContent.trim());
  await t.klick('#atlasZurueck'); await organ('koerper'); await t.weiter(1500); await t.bild('koerper-von-lunge');
  await t.weiter(1500);   /* Rückfahrt zu Ende */
  const z2 = await t.js(ATLAS_ENDZUSTAND);
  const ok = ATLAS_ENDZUSTAND_OK(z1) && ATLAS_ENDZUSTAND_OK(z2) && /Körper/.test(knopf);
  t.erg.uebergaengeLunge = { endzustand: [z1, z2], knopf, ok };
  process.stdout.write('  uebergaenge-lunge: ' + (ok ? 'Endzustand gleich (Standbild weg, keine inline-Styles), Zurück-Knopf „' + knopf + '“' : 'ABWEICHUNG Endzustand: ' + JSON.stringify([z1, z2, knopf])) + '\n');
} };
/* Kontext uebergaenge-alveole: die Lunge (Adresse #lunge, das Saeckchen ist im Hintergrund gebaut), Knopf „Alveole“ (Kamerafahrt, Bild mitten in der Fahrt), Alveole (Adresse
   #lunge/alveole, Zurück-Knopf „← Lunge“), Browser-Zurück (Lunge startet gedreht im Nahbild, Rückfahrt); dann einen Lappen an einem festen Punkt antippen, „Alveole hier ansehen“
   (Fahrt zu dem Endast), Alveole, Zurück-Knopf des Atlas zurück zur Lunge; Endzustand prüfen. uebergaenge-alveole-handy: Knopf „Alveole“ auf dem Handy (Bilder fahrt-alveole und alveole) */
const ATLAS_LUNGE_ALVEOLE_BEREIT = () => document.getElementById('boot').classList.contains('gone') && document.getElementById('organ').className === 'organ-lunge' && !!(window.LungeApp && window.LungeApp.ready && window.LungeApp.alveoleBereit());
MODELLE.atlas.kontexte['uebergaenge-alveole'] = { opt: DESKTOP, adresse: '#lunge', init: [initListener], bereit: ATLAS_LUNGE_ALVEOLE_BEREIT, async ablauf(t) {
  const organ = async (n) => { await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, n, n); };
  await t.weiter(500); await t.bild('lunge');
  await t.klick('#bAlveole'); await t.weiter(600); await t.bild('fahrt-alveole'); await t.bisAdresse('#lunge/alveole');
  await organ('alveole'); await t.bild('standbild');
  await t.weiter(1500); await t.bild('alveole');
  const knopf = await t.js(() => document.getElementById('atlasZurueck').textContent.trim());   /* „← Lunge“ */
  await t.zurueck(); await organ('lunge'); await t.weiter(1000); await t.bild('rueckfahrt-lunge'); await t.weiter(1200); await t.bild('lunge-zurueck');
  const z1 = await t.js(ATLAS_ENDZUSTAND);
  await t.warteAuf(ATLAS_LUNGE_ALVEOLE_BEREIT);
  /* Zoomstufe: rechten Unterlappen antippen (fester Punkt), „Alveole hier ansehen“, Alveole, Zurück-Knopf des Atlas */
  await t.js(() => window.LungeApp.waehle('unterlappenR', [-5.5, -8.2, -4.0])); await t.weiter(300); await t.klick('#iOpen'); await t.weiter(600); await t.bild('fahrt-alveole-punkt'); await t.bisAdresse('#lunge/alveole');
  await organ('alveole'); await t.weiter(1500); await t.bild('alveole-von-lunge');
  await t.klick('#atlasZurueck'); await organ('lunge'); await t.weiter(1000); await t.bild('rueckfahrt-lunge-punkt'); await t.weiter(1200); await t.bild('lunge-von-alveole');
  const z2 = await t.js(ATLAS_ENDZUSTAND);
  const ok = ATLAS_ENDZUSTAND_OK(z1) && ATLAS_ENDZUSTAND_OK(z2) && /Lunge/.test(knopf);
  t.erg.uebergaengeAlveole = { endzustand: [z1, z2], knopf, ok };
  process.stdout.write('  uebergaenge-alveole: ' + (ok ? 'Endzustand gleich (Standbild weg, keine inline-Styles), Zurück-Knopf „' + knopf + '“' : 'ABWEICHUNG Endzustand: ' + JSON.stringify([z1, z2, knopf])) + '\n');
} };
MODELLE.atlas.kontexte['uebergaenge-alveole-handy'] = { opt: HANDY, adresse: '#lunge', init: [initListener], bereit: ATLAS_LUNGE_ALVEOLE_BEREIT, async ablauf(t) {
  const organ = async (n) => { await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, n, n); };
  await t.weiter(500);
  await t.klick('#bAlveole'); await t.weiter(600); await t.bild('fahrt-alveole'); await t.bisAdresse('#lunge/alveole');
  await organ('alveole'); await t.weiter(1500); await t.bild('alveole');
} };
MODELLE.atlas.kontexte['uebergaenge-lunge-handy'] = { opt: HANDY, init: [initListener], bereit: ATLAS_LUNGE_BEREIT, async ablauf(t) {
  const organ = async (n) => { await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, n, n); };
  await t.weiter(500);
  await t.js(() => window.KoerperApp.waehle('lunge')); await t.weiter(300); await t.klick('#iOpen'); await t.weiter(600); await t.bild('fahrt-lunge'); await t.bisAdresse('#lunge');
  await organ('lunge'); await t.weiter(1500); await t.bild('lunge');
} };
/* Kontext uebergaenge-leber: Körper, Leber wählen, Kamerafahrt (Bild mitten in der Fahrt), Leber, Browser-Zurück mit Rückfahrt; dann die Adresse #leber direkt und der Zurück-Knopf des Atlas
   („← Körper“); Endzustand prüfen. uebergaenge-leber-handy: dieselbe Fahrt auf dem Handy (Bilder fahrt-leber und leber) */
MODELLE.atlas.kontexte['uebergaenge-leber'] = { opt: DESKTOP, init: [initListener], bereit: ATLAS_LUNGE_BEREIT, async ablauf(t) {
  const organ = async (n) => { await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, n, n); };
  await t.weiter(500);
  await t.js(() => window.KoerperApp.waehle('leber')); await t.weiter(300); await t.klick('#iOpen'); await t.weiter(600); await t.bild('fahrt-leber'); await t.bisAdresse('#leber');
  await organ('leber'); await t.weiter(1500); await t.bild('leber');
  await t.zurueck(); await organ('koerper'); await t.weiter(1000); await t.bild('rueckfahrt-leber'); await t.weiter(1200); await t.bild('koerper-zurueck');
  const z1 = await t.js(ATLAS_ENDZUSTAND);
  await t.js(() => { location.hash = 'leber'; }); await organ('leber'); await t.weiter(1500); await t.bild('leber-adresse');   /* Zurück-Knopf zeigt „← Körper“ */
  const knopf = await t.js(() => document.getElementById('atlasZurueck').textContent.trim());
  await t.klick('#atlasZurueck'); await organ('koerper'); await t.weiter(1500); await t.bild('koerper-von-leber');
  await t.weiter(1500);   /* Rückfahrt zu Ende */
  const z2 = await t.js(ATLAS_ENDZUSTAND);
  const ok = ATLAS_ENDZUSTAND_OK(z1) && ATLAS_ENDZUSTAND_OK(z2) && /Körper/.test(knopf);
  t.erg.uebergaengeLeber = { endzustand: [z1, z2], knopf, ok };
  process.stdout.write('  uebergaenge-leber: ' + (ok ? 'Endzustand gleich (Standbild weg, keine inline-Styles), Zurück-Knopf „' + knopf + '“' : 'ABWEICHUNG Endzustand: ' + JSON.stringify([z1, z2, knopf])) + '\n');
} };
MODELLE.atlas.kontexte['uebergaenge-leber-handy'] = { opt: HANDY, init: [initListener], bereit: ATLAS_LUNGE_BEREIT, async ablauf(t) {
  const organ = async (n) => { await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, n, n); };
  await t.weiter(500);
  await t.js(() => window.KoerperApp.waehle('leber')); await t.weiter(300); await t.klick('#iOpen'); await t.weiter(600); await t.bild('fahrt-leber'); await t.bisAdresse('#leber');
  await organ('leber'); await t.weiter(1500); await t.bild('leber');
} };
/* Kontext uebergaenge-laeppchen: die Leber (Adresse #leber, das Läppchen-Modul ist im Hintergrund geladen), Knopf „Läppchen“ (Kamerafahrt, Bild mitten in der Fahrt), Läppchen (Adresse
   #leber/laeppchen, Zurück-Knopf „← Leber“), Browser-Zurück (Rückfahrt zur Leber); dann einen Lappen an einem festen Punkt antippen (der erste Endast des rechten Lappens), „Leberläppchen hier
   ansehen“ (Fahrt zu dem Endast), Läppchen, Zurück-Knopf des Atlas zurück zur Leber; Endzustand prüfen. uebergaenge-laeppchen-handy: Knopf „Läppchen“ auf dem Handy (Bilder fahrt-laeppchen und laeppchen) */
const ATLAS_LEBER_LAEPPCHEN_BEREIT = () => document.getElementById('boot').classList.contains('gone') && document.getElementById('organ').className === 'organ-leber' && !!(window.LeberApp && window.LeberApp.ready) && !!Kern.Organe.laeppchen;
MODELLE.atlas.kontexte['uebergaenge-laeppchen'] = { opt: DESKTOP, adresse: '#leber', init: [initListener], bereit: ATLAS_LEBER_LAEPPCHEN_BEREIT, async ablauf(t) {
  const organ = async (n) => { await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, n, n); };
  await t.weiter(500); await t.bild('leber');
  await t.klick('#bLaeppchen'); await t.weiter(600); await t.bild('fahrt-laeppchen'); await t.bisAdresse('#leber/laeppchen');
  await organ('laeppchen'); await t.bild('standbild');
  await t.weiter(1500); await t.bild('laeppchen');
  const knopf = await t.js(() => document.getElementById('atlasZurueck').textContent.trim());   /* „← Leber“ */
  await t.zurueck(); await organ('leber'); await t.weiter(1000); await t.bild('rueckfahrt-leber'); await t.weiter(1200); await t.bild('leber-zurueck');
  const z1 = await t.js(ATLAS_ENDZUSTAND);
  await t.warteAuf(ATLAS_LEBER_LAEPPCHEN_BEREIT);
  /* Zoomstufe: rechten Lappen an einem festen Punkt antippen (Punkt im Raum der Szene = Körper-Koordinaten minus Mitte der Leber), „Leberläppchen hier ansehen“, Läppchen, Zurück-Knopf des Atlas */
  await t.js(() => { const e = window.LeberApp.endpunkte().filter((q) => q.lappen === 'lappenR')[0]; window.LeberApp.waehle('lappenR', new THREE.Vector3(e.p[0] + 2, e.p[1] - 107, e.p[2])); });
  await t.weiter(300); await t.klick('#iOpen'); await t.weiter(600); await t.bild('fahrt-laeppchen-punkt'); await t.bisAdresse('#leber/laeppchen');
  await organ('laeppchen'); await t.weiter(1500); await t.bild('laeppchen-von-leber');
  await t.klick('#atlasZurueck'); await organ('leber'); await t.weiter(1000); await t.bild('rueckfahrt-leber-punkt'); await t.weiter(1200); await t.bild('leber-von-laeppchen');
  const z2 = await t.js(ATLAS_ENDZUSTAND);
  const ok = ATLAS_ENDZUSTAND_OK(z1) && ATLAS_ENDZUSTAND_OK(z2) && /Leber/.test(knopf);
  t.erg.uebergaengeLaeppchen = { endzustand: [z1, z2], knopf, ok };
  process.stdout.write('  uebergaenge-laeppchen: ' + (ok ? 'Endzustand gleich (Standbild weg, keine inline-Styles), Zurück-Knopf „' + knopf + '“' : 'ABWEICHUNG Endzustand: ' + JSON.stringify([z1, z2, knopf])) + '\n');
} };
MODELLE.atlas.kontexte['uebergaenge-laeppchen-handy'] = { opt: HANDY, adresse: '#leber', init: [initListener], bereit: ATLAS_LEBER_LAEPPCHEN_BEREIT, async ablauf(t) {
  const organ = async (n) => { await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, n, n); };
  await t.weiter(500);
  await t.klick('#bLaeppchen'); await t.weiter(600); await t.bild('fahrt-laeppchen'); await t.bisAdresse('#leber/laeppchen');
  await organ('laeppchen'); await t.weiter(1500); await t.bild('laeppchen');
} };
/* Kontext uebergaenge-magen: Körper, Magen wählen (Infokarte, „Magen öffnen“), Kamerafahrt (Bild mitten in der Fahrt), Magen, Browser-Zurück mit Rückfahrt; dann die Adresse #magen direkt und der Zurück-Knopf
   des Atlas („← Körper“); Endzustand prüfen. uebergaenge-magen-handy: dieselbe Fahrt auf dem Handy (Bilder fahrt-magen und magen) */
MODELLE.atlas.kontexte['uebergaenge-magen'] = { opt: DESKTOP, init: [initListener], bereit: ATLAS_LUNGE_BEREIT, async ablauf(t) {
  const organ = async (n) => { await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, n, n); };
  await t.weiter(500);
  await t.js(() => window.KoerperApp.waehle('magen')); await t.weiter(300); await t.bild('info-magen'); await t.klick('#iOpen'); await t.weiter(600); await t.bild('fahrt-magen'); await t.bisAdresse('#magen');
  await organ('magen'); await t.weiter(1500); await t.bild('magen');
  await t.zurueck(); await organ('koerper'); await t.weiter(1000); await t.bild('rueckfahrt-magen'); await t.weiter(1200); await t.bild('koerper-zurueck');
  const z1 = await t.js(ATLAS_ENDZUSTAND);
  await t.js(() => { location.hash = 'magen'; }); await organ('magen'); await t.weiter(1500); await t.bild('magen-adresse');   /* Zurück-Knopf zeigt „← Körper“ */
  const knopf = await t.js(() => document.getElementById('atlasZurueck').textContent.trim());
  await t.klick('#atlasZurueck'); await organ('koerper'); await t.weiter(1500); await t.bild('koerper-von-magen');
  await t.weiter(1500);   /* Rückfahrt zu Ende */
  const z2 = await t.js(ATLAS_ENDZUSTAND);
  const ok = ATLAS_ENDZUSTAND_OK(z1) && ATLAS_ENDZUSTAND_OK(z2) && /Körper/.test(knopf);
  t.erg.uebergaengeMagen = { endzustand: [z1, z2], knopf, ok };
  process.stdout.write('  uebergaenge-magen: ' + (ok ? 'Endzustand gleich (Standbild weg, keine inline-Styles), Zurück-Knopf „' + knopf + '“' : 'ABWEICHUNG Endzustand: ' + JSON.stringify([z1, z2, knopf])) + '\n');
} };
MODELLE.atlas.kontexte['uebergaenge-magen-handy'] = { opt: HANDY, init: [initListener], bereit: ATLAS_LUNGE_BEREIT, async ablauf(t) {
  const organ = async (n) => { await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, n, n); };
  await t.weiter(500);
  await t.js(() => window.KoerperApp.waehle('magen')); await t.weiter(300); await t.klick('#iOpen'); await t.weiter(600); await t.bild('fahrt-magen'); await t.bisAdresse('#magen');
  await organ('magen'); await t.weiter(1500); await t.bild('magen');
} };
/* Kontexte uebergaenge-skelett und -handy: Körper, Becken wählen, „Skelett öffnen“ mit Kamerafahrt (Arme senken sich, Schädel wird undurchsichtig), Browser-Zurück mit Rückfahrt; Endzustand prüfen */
const ATLAS_SKELETT_BEREIT = () => !!(window.KoerperApp && window.KoerperApp.ready) && document.getElementById('boot').classList.contains('gone');
MODELLE.atlas.kontexte['uebergaenge-skelett'] = { opt: DESKTOP, init: [initListener], bereit: ATLAS_SKELETT_BEREIT, async ablauf(t) {
  const organ = async (n) => { await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, n, n); };
  await t.weiter(500);
  await t.js(() => window.KoerperApp.waehle('becken')); await t.weiter(300); await t.bild('info-becken'); await t.klick('#iOpen'); await t.weiter(600); await t.bild('fahrt-skelett'); await t.bisAdresse('#skelett');
  await organ('skelett'); await t.weiter(1500); await t.bild('skelett');
  await t.zurueck(); await organ('koerper'); await t.weiter(1000); await t.bild('rueckfahrt-skelett'); await t.weiter(1200); await t.bild('koerper-zurueck');
  const z = await t.js(ATLAS_ENDZUSTAND), ok = ATLAS_ENDZUSTAND_OK(z);
  t.erg.uebergaengeSkelett = { endzustand: z, ok };
  process.stdout.write('  uebergaenge-skelett: ' + (ok ? 'Endzustand gleich' : 'ABWEICHUNG Endzustand: ' + JSON.stringify(z)) + '\n');
} };
MODELLE.atlas.kontexte['uebergaenge-skelett-handy'] = { opt: HANDY, init: [initListener], bereit: ATLAS_SKELETT_BEREIT, async ablauf(t) {
  const organ = async (n) => { await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, n, n); };
  await t.weiter(500);
  await t.js(() => window.KoerperApp.waehle('becken')); await t.weiter(300); await t.bild('info-becken'); await t.klick('#iOpen'); await t.weiter(600); await t.bild('fahrt-skelett'); await t.bisAdresse('#skelett');
  await organ('skelett'); await t.weiter(1500); await t.bild('skelett');
  await t.zurueck(); await organ('koerper'); await t.weiter(1000); await t.bild('rueckfahrt-skelett'); await t.weiter(1200); await t.bild('koerper-zurueck');
  const z = await t.js(ATLAS_ENDZUSTAND), ok = ATLAS_ENDZUSTAND_OK(z);
  t.erg.uebergaengeSkelett = { endzustand: z, ok };
  process.stdout.write('  uebergaenge-skelett-handy: ' + (ok ? 'Endzustand gleich' : 'ABWEICHUNG Endzustand: ' + JSON.stringify(z)) + '\n');
} };
/* Kontexte uebergaenge-knochen und -handy: Skelett (Schnittmodelle im Hintergrund geladen), Knopf „Knochenaufbau“ mit Kamerafahrt zum Oberschenkel, Browser-Zurück mit Rückfahrt; dann Kniescheibe wählen,
   „Aufbau ansehen“, Zurück-Knopf des Atlas; am Desktop zuletzt die Fahrten der übrigen Schnittmodelle (je ein Bild unterwegs, Endbild und Startbild der Ansicht); Endzustand prüfen */
const ATLAS_SKELETT_KNOCHEN_BEREIT = () => document.getElementById('boot').classList.contains('gone') && document.getElementById('organ').className === 'organ-skelett' && !!(window.SkelettApp && window.SkelettApp.ready && window.SkelettApp.aufbauStand() > 0);
for (const [name, opt] of [['uebergaenge-knochen', DESKTOP], ['uebergaenge-knochen-handy', HANDY]]) MODELLE.atlas.kontexte[name] = { opt, timeout: 180000, adresse: '#skelett', init: [initListener], bereit: ATLAS_SKELETT_KNOCHEN_BEREIT, async ablauf(t) {
  const organ = async (n) => { await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, n, n); };
  await t.weiter(500); await t.bild('skelett');
  await t.klick('#bAufbau'); await t.weiter(900); await t.bild('fahrt-knochen'); await t.bisAdresse('#skelett/knochen');
  await organ('knochen'); await t.bild('standbild'); await t.weiter(1500); await t.bild('knochen');
  const knopf = await t.js(() => document.getElementById('atlasZurueck').textContent.trim());   /* „← Skelett“ */
  await t.zurueck(); await organ('skelett'); await t.weiter(1000); await t.bild('rueckfahrt-skelett'); await t.weiter(1500); await t.bild('skelett-zurueck');
  const z = [await t.js(ATLAS_ENDZUSTAND)];
  const hinUndZurueck = async (id, stelle, bild) => {
    await t.warteAuf(ATLAS_SKELETT_KNOCHEN_BEREIT); await t.js((id) => window.SkelettApp.waehle(id), id); await t.weiter(300); await t.klick('#iKn button >> nth=' + stelle); await t.weiter(1000); await t.bild('fahrt-' + bild); await t.bisAdresse('#skelett/knochen');
    await organ('knochen'); await t.weiter(1500); await t.bild(bild); await t.klick('#atlasZurueck'); await organ('skelett'); await t.weiter(2500); z.push(await t.js(ATLAS_ENDZUSTAND));
  };
  await hinUndZurueck('kniescheibe_l', 3, 'kniescheibe');
  if (opt === DESKTOP) { await hinUndZurueck('handwurzel_kopfbein_l', 3, 'kopfbein'); await hinUndZurueck('wirbel_L3', 3, 'wirbel'); await hinUndZurueck('schaedel', 3, 'schaedeldach'); await hinUndZurueck('schaedel', 4, 'oberkiefer'); }
  const ok = z.every(ATLAS_ENDZUSTAND_OK) && /Skelett/.test(knopf);
  t.erg.uebergaengeKnochen = { endzustand: z, knopf, ok };
  process.stdout.write('  ' + name + ': ' + (ok ? 'Endzustand gleich, Zurück-Knopf „' + knopf + '“' : 'ABWEICHUNG Endzustand: ' + JSON.stringify([z, knopf])) + '\n');
} };
/* Kontext uebergaenge-gehirn: Körper, Gehirn wählen, „Gehirn öffnen“ mit Kamerafahrt, Browser-Zurück mit Rückfahrt; Endzustand prüfen */
MODELLE.atlas.kontexte['uebergaenge-gehirn'] = { opt: DESKTOP, init: [initListener], bereit: ATLAS_LUNGE_BEREIT, async ablauf(t) {
  const organ = async (n) => { await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, n, n); };
  await t.weiter(500);
  await t.js(() => window.KoerperApp.waehle('gehirn')); await t.weiter(300); await t.bild('info-gehirn'); await t.klick('#iOpen'); await t.weiter(600); await t.bild('fahrt-gehirn'); await t.bisAdresse('#gehirn');
  await organ('gehirn'); await t.weiter(1500); await t.bild('gehirn');
  await t.zurueck(); await organ('koerper'); await t.weiter(1000); await t.bild('rueckfahrt-gehirn'); await t.weiter(1200); await t.bild('koerper-zurueck');
  const z = await t.js(ATLAS_ENDZUSTAND), ok = ATLAS_ENDZUSTAND_OK(z);
  t.erg.uebergaengeGehirn = { endzustand: z, ok };
  process.stdout.write('  uebergaenge-gehirn: ' + (ok ? 'Endzustand gleich' : 'ABWEICHUNG Endzustand: ' + JSON.stringify(z)) + '\n');
} };
/* Kontext uebergaenge-darm: Körper, Dünndarm wählen (Infokarte, „Darm öffnen“), Kamerafahrt (Bild mitten in der Fahrt), Darm, Browser-Zurück mit Rückfahrt; dann die Adresse #darm direkt und der Zurück-Knopf
   des Atlas („← Körper“); Endzustand prüfen. uebergaenge-darm-handy: dieselbe Fahrt auf dem Handy (Bilder fahrt-darm und darm) */
MODELLE.atlas.kontexte['uebergaenge-darm'] = { opt: DESKTOP, init: [initListener], bereit: ATLAS_LUNGE_BEREIT, async ablauf(t) {
  const organ = async (n) => { await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, n, n); };
  await t.weiter(500);
  await t.js(() => window.KoerperApp.waehle('duenndarm')); await t.weiter(300); await t.bild('info-darm'); await t.klick('#iOpen'); await t.weiter(600); await t.bild('fahrt-darm'); await t.bisAdresse('#darm');
  await organ('darm'); await t.weiter(1500); await t.bild('darm');
  await t.zurueck(); await organ('koerper'); await t.weiter(1000); await t.bild('rueckfahrt-darm'); await t.weiter(1200); await t.bild('koerper-zurueck');
  const z1 = await t.js(ATLAS_ENDZUSTAND);
  await t.js(() => { location.hash = 'darm'; }); await organ('darm'); await t.weiter(1500); await t.bild('darm-adresse');   /* Zurück-Knopf zeigt „← Körper“ */
  const knopf = await t.js(() => document.getElementById('atlasZurueck').textContent.trim());
  await t.klick('#atlasZurueck'); await organ('koerper'); await t.weiter(1500); await t.bild('koerper-von-darm');
  await t.weiter(1500);   /* Rückfahrt zu Ende */
  const z2 = await t.js(ATLAS_ENDZUSTAND);
  const ok = ATLAS_ENDZUSTAND_OK(z1) && ATLAS_ENDZUSTAND_OK(z2) && /Körper/.test(knopf);
  t.erg.uebergaengeDarm = { endzustand: [z1, z2], knopf, ok };
  process.stdout.write('  uebergaenge-darm: ' + (ok ? 'Endzustand gleich (Standbild weg, keine inline-Styles), Zurück-Knopf „' + knopf + '“' : 'ABWEICHUNG Endzustand: ' + JSON.stringify([z1, z2, knopf])) + '\n');
} };
MODELLE.atlas.kontexte['uebergaenge-darm-handy'] = { opt: HANDY, init: [initListener], bereit: ATLAS_LUNGE_BEREIT, async ablauf(t) {
  const organ = async (n) => { await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, n, n); };
  await t.weiter(500);
  await t.js(() => window.KoerperApp.waehle('duenndarm')); await t.weiter(300); await t.klick('#iOpen'); await t.weiter(600); await t.bild('fahrt-darm'); await t.bisAdresse('#darm');
  await organ('darm'); await t.weiter(1500); await t.bild('darm');
} };
/* Kontext uebergaenge-zotte: der Darm (Adresse #darm, das Zotten-Modul ist im Hintergrund geladen), Knopf „Zotte“ (Kamerafahrt, Bild mitten in der Fahrt; die Infokarte ist dabei zu), Zotte (Adresse
   #darm/zotte, Zurück-Knopf „← Darm“), Browser-Zurück (Rückfahrt zum Darm); dann den Leerdarm an einem festen Punkt antippen (Mitte der Dünndarm-Mittellinie), Infokarte „Dünndarmzotte hier ansehen“ (Fahrt),
   Zotte, Zurück-Knopf des Atlas zurück zum Darm; Endzustand prüfen. uebergaenge-zotte-handy: Knopf „Zotte“ auf dem Handy (Bilder fahrt-zotte und zotte) */
const ATLAS_DARM_ZOTTE_BEREIT = () => document.getElementById('boot').classList.contains('gone') && document.getElementById('organ').className === 'organ-darm' && !!(window.DarmApp && window.DarmApp.ready) && !!Kern.Organe.zotte;
MODELLE.atlas.kontexte['uebergaenge-zotte'] = { opt: DESKTOP, adresse: '#darm', init: [initListener], bereit: ATLAS_DARM_ZOTTE_BEREIT, async ablauf(t) {
  const organ = async (n) => { await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, n, n); };
  await t.weiter(500); await t.bild('darm');
  await t.klick('#bZotte'); await t.weiter(600); await t.bild('fahrt-zotte'); await t.bisAdresse('#darm/zotte');
  await organ('zotte'); await t.bild('standbild');
  await t.weiter(1500); await t.bild('zotte');
  const knopf = await t.js(() => document.getElementById('atlasZurueck').textContent.trim());   /* „← Darm“ */
  await t.zurueck(); await organ('darm'); await t.weiter(1000); await t.bild('rueckfahrt-darm'); await t.weiter(1200); await t.bild('darm-zurueck');
  const z1 = await t.js(ATLAS_ENDZUSTAND);
  await t.warteAuf(ATLAS_DARM_ZOTTE_BEREIT);
  /* Zoomstufe: Leerdarm an einem festen Punkt antippen (Punkt im Raum der Szene = Körper-Koordinaten minus Mitte des Darms), „Dünndarmzotte hier ansehen“, Zotte, Zurück-Knopf des Atlas */
  await t.js(() => { const p = window.DarmApp.form().duenndarm().punkt(30), M = Kern.Organe.darm.mitte; window.DarmApp.waehle('leerdarm', new THREE.Vector3(p[0] - M[0], p[1] - M[1], p[2] - M[2])); });
  await t.weiter(300); await t.bild('info-leerdarm'); await t.klick('#iOpen'); await t.weiter(600); await t.bild('fahrt-zotte-punkt'); await t.bisAdresse('#darm/zotte');
  await organ('zotte'); await t.weiter(1500); await t.bild('zotte-von-darm');
  await t.klick('#atlasZurueck'); await organ('darm'); await t.weiter(1000); await t.bild('rueckfahrt-darm-punkt'); await t.weiter(1200); await t.bild('darm-von-zotte');
  const z2 = await t.js(ATLAS_ENDZUSTAND);
  /* C2a: Zöliakie im Darm wählen, Knopf „Zotte“: die Auswahl bleibt, die Zotte zeigt sie (Bild zotte-zoeliakie) */
  await t.warteAuf(ATLAS_DARM_ZOTTE_BEREIT);
  await t.js(() => window.DarmApp.szenario('zoeliakie')); await t.weiter(2500);
  await t.klick('#bZotte'); await t.weiter(600); await t.bisAdresse('#darm/zotte');
  await organ('zotte'); await t.weiter(3500); await t.bild('zotte-zoeliakie');
  const ok = ATLAS_ENDZUSTAND_OK(z1) && ATLAS_ENDZUSTAND_OK(z2) && /Darm/.test(knopf);
  t.erg.uebergaengeZotte = { endzustand: [z1, z2], knopf, ok };
  process.stdout.write('  uebergaenge-zotte: ' + (ok ? 'Endzustand gleich (Standbild weg, keine inline-Styles), Zurück-Knopf „' + knopf + '“' : 'ABWEICHUNG Endzustand: ' + JSON.stringify([z1, z2, knopf])) + '\n');
} };
MODELLE.atlas.kontexte['uebergaenge-zotte-handy'] = { opt: HANDY, adresse: '#darm', init: [initListener], bereit: ATLAS_DARM_ZOTTE_BEREIT, async ablauf(t) {
  const organ = async (n) => { await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, n, n); };
  await t.weiter(500);
  await t.klick('#bZotte'); await t.weiter(600); await t.bild('fahrt-zotte'); await t.bisAdresse('#darm/zotte');
  await organ('zotte'); await t.weiter(1500); await t.bild('zotte');
} };
/* Kontext uebergaenge-neuron: das Gehirn (das Neuron-Modul ist im Hintergrund geladen), Knopf „Neuron“ (Kamerafahrt, Bild mitten in der Fahrt), Neuron (Adresse #gehirn/neuron, Zurück-Knopf
   „← Gehirn“), Browser-Zurück (Rückfahrt); dann Verschluss der A. cerebri media rechts, Lyse, 120 min, hin (das Neuron zeigt den Zustand) und mit „← Gehirn“ zurück (Ereignis wieder da, Befund gleich);
   Endzustand prüfen. uebergaenge-neuron-handy: Knopf „Neuron“ auf dem Handy */
const ATLAS_GEHIRN_NEURON_BEREIT = () => document.getElementById('boot').classList.contains('gone') && document.getElementById('organ').className === 'organ-gehirn' && !!(window.GehirnApp && window.GehirnApp.ready) && !!Kern.Organe.neuron;
MODELLE.atlas.kontexte['uebergaenge-neuron'] = { opt: DESKTOP, adresse: '#gehirn', timeout: 300000, init: [initListener], bereit: ATLAS_GEHIRN_NEURON_BEREIT, async ablauf(t) {
  const organ = async (n) => { await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, n, n); };
  await t.weiter(1500); await t.bild('gehirn');
  await t.klick('#bNeuron'); await t.weiter(600); await t.bild('fahrt-neuron'); await t.bisAdresse('#gehirn/neuron');
  await organ('neuron'); await t.bild('standbild'); await t.weiter(1500); await t.bild('neuron');
  const knopf = await t.js(() => document.getElementById('atlasZurueck').textContent.trim());   /* „← Gehirn“ */
  await t.zurueck(); await t.echt(100); await t.warteAuf(ATLAS_GEHIRN_NEURON_BEREIT); await t.weiter(1000); await t.bild('rueckfahrt-gehirn'); await t.weiter(1500); await t.bild('gehirn-zurueck');
  const z1 = await t.js(ATLAS_ENDZUSTAND);
  const befund = () => t.js(() => { const a = document.getElementById('antikoag'); a.click(); a.click(); return document.getElementById('befund').textContent; });
  await t.js(() => { const A = window.GehirnApp; A.ausloesen('isch', A.stelle('A. cerebri media M1', 'R', 0.5)); A.zeitSchritt(60); A.massnahme('ct'); A.massnahme('lyse'); A.zeitSchritt(60); document.getElementById('startStop').click(); A.gehe('rechts'); A.stand(0); });
  await t.weiter(1500); const b1 = await befund(); await t.bild('ereignis-vorher');
  await t.klick('#bNeuron'); await t.weiter(600); await t.bisAdresse('#gehirn/neuron');
  await organ('neuron'); await t.weiter(3500); await t.bild('neuron-schlaganfall');
  const zustand = await t.js(() => { const z = window.NeuronApp.zustand(); return [z.aktiv, z.zustand]; });
  await t.klick('#atlasZurueck'); await t.echt(100); await t.warteAuf(ATLAS_GEHIRN_NEURON_BEREIT); await t.weiter(2500);
  await t.js(() => window.GehirnApp.stand(0)); await t.weiter(1500); const b2 = await befund(); await t.bild('ereignis-nachher');
  const z2 = await t.js(ATLAS_ENDZUSTAND);
  const ok = ATLAS_ENDZUSTAND_OK(z1) && ATLAS_ENDZUSTAND_OK(z2) && /Gehirn/.test(knopf) && b1 === b2 && b1.length > 0 && zustand[0] === 'schlaganfall' && zustand[1] === 2;
  t.erg.uebergaengeNeuron = { endzustand: [z1, z2], knopf, zustand, befundGleich: b1 === b2, ok };
  process.stdout.write('  uebergaenge-neuron: ' + (ok ? 'Endzustand gleich (Standbild weg, keine inline-Styles), Ereignis nach der Rückkehr gleich, Zurück-Knopf „' + knopf + '“' : 'ABWEICHUNG Endzustand: ' + JSON.stringify([z1, z2, knopf, zustand, b1 === b2])) + '\n');
} };
/* Kontext uebergaenge-parkinson: Gehirn mit Verschluss, Reiter „Krankheiten“, Parkinson (#gehirn/parkinson), mit „← Gehirn“ zurück; das Ereignis muss wieder da sein */
MODELLE.atlas.kontexte['uebergaenge-parkinson'] = { opt: DESKTOP, adresse: '#gehirn', timeout: 300000, init: [initListener], bereit: ATLAS_GEHIRN_NEURON_BEREIT, async ablauf(t) {
  const befund = () => t.js(() => { const a = document.getElementById('antikoag'); a.click(); a.click(); return document.getElementById('befund').textContent; });
  await t.weiter(1500); await t.klick('#rail [data-tab="tabSA"]'); await t.weiter(300); await t.bild('krankheiten');
  await t.js(() => { const A = window.GehirnApp; A.ausloesen('isch', A.stelle('A. cerebri media M1', 'R', 0.5)); A.zeitSchritt(60); });
  await t.weiter(1500); await t.klick('#startStop'); const b1 = await befund();
  /* seit PR 3b bleibt „Parkinson“ im 3D-Gehirn; der Klick danach öffnet gleich die eigene Ansicht (ältere Stände haben den Knopf nicht) */
  await t.js(() => { const o = document.getElementById('pkOeffnen'), b = document.querySelector('#krankheit [data-v="parkinson"]'), vorher = b.onclick; if (o) b.onclick = () => { vorher(); o.click(); }; });
  await t.klick('#krankheit [data-v="parkinson"]'); await t.bisAdresse('#gehirn/parkinson');
  await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, 'parkinson', 'parkinson'); await t.weiter(1500); await t.bild('parkinson');
  const knopf = await t.js(() => document.getElementById('atlasZurueck').textContent.trim());
  await t.klick('#atlasZurueck'); await t.echt(100); await t.warteAuf(ATLAS_GEHIRN_NEURON_BEREIT); await t.weiter(2500);
  if (await t.js(() => !!document.getElementById('pkOeffnen'))) { await t.bild('gehirn-3d-parkinson'); await t.klick('#krankheit [data-v="schlaganfall"]'); await t.weiter(1500); }   /* zurück im 3D-Gehirn: erst Parkinson, dann das Ereignis */
  const b2 = await befund(), z = await t.js(ATLAS_ENDZUSTAND), reiter = await t.js(() => !document.getElementById('tabSA').hidden);
  await t.js(() => window.GehirnApp.stand(0)); await t.weiter(1500); await t.bild('gehirn-zurueck');
  const ok = ATLAS_ENDZUSTAND_OK(z) && /Gehirn/.test(knopf) && b1 === b2 && b1.length > 0 && reiter;
  t.erg.uebergaengeParkinson = { endzustand: z, knopf, reiter, befundGleich: b1 === b2, ok };
  process.stdout.write('  uebergaenge-parkinson: ' + (ok ? 'Endzustand gleich, Ereignis nach der Rückkehr gleich, Reiter „Krankheiten“ offen' : 'ABWEICHUNG Endzustand: ' + JSON.stringify([z, knopf, reiter, b1 === b2])) + '\n');
} };
MODELLE.atlas.kontexte['uebergaenge-neuron-handy'] = { opt: HANDY, adresse: '#gehirn', timeout: 300000, init: [initListener], bereit: ATLAS_GEHIRN_NEURON_BEREIT, async ablauf(t) {
  const organ = async (n) => { await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, n, n); };
  await t.weiter(1500);
  await t.klick('#bNeuron'); await t.weiter(600); await t.bild('fahrt-neuron'); await t.bisAdresse('#gehirn/neuron');
  await organ('neuron'); await t.weiter(1500); await t.bild('neuron');
  await t.klick('#atlasZurueck'); await t.echt(100); await t.warteAuf(ATLAS_GEHIRN_NEURON_BEREIT); await t.weiter(2500); await t.bild('gehirn-zurueck');
} };
/* Kontext fehler: unbekannte Adresse, Ladefehler (Skript abgebrochen), Neuversuch; erwartete Meldungen werden gesondert gezählt */
MODELLE.atlas.kontexte.fehler = { opt: DESKTOP, adresse: '#gibtsnicht', bereit: ATLAS_FEHLER,
  erwartet: [/Unbekanntes Organ: gibtsnicht/, /konnte nicht geladen werden/, /^nicht geladen: organe\/herz\/herz\.js \(net::ERR_FAILED\)/, /^error: Failed to load resource: net::ERR_FAILED/, /^nicht geladen: organe\/herz\/herz\.css \(net::ERR_FAILED\)/],
  async ablauf(t) {
    await t.weiter(300); await t.bild('unbekannt');
    await t.blockiere('**/organe/herz/herz.js');
    await t.js(() => { location.hash = 'herz'; }); await t.echt(300);
    await t.warteAuf(() => !document.getElementById('atlasFehler').hidden && /Herz/.test(document.getElementById('atlasFehlerText').textContent));
    await t.weiter(300); await t.bild('ladefehler');
    await t.freigeben('**/organe/herz/herz.js');
    await t.klick('#atlasFehlerZurueck'); await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, 'koerper', 'koerper'); await t.weiter(500); await t.bild('koerper-nach-fehler');
    await t.js(() => { location.hash = 'herz'; }); await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, 'herz', 'herz'); await t.weiter(1500); await t.bild('herz-nach-fehler');
    /* Ladefehler nach der Kamerafahrt: die Stylesheet-Datei des Herzens wird erst beim Öffnen geladen (das Skript lädt der Körper schon) */
    await t.js(() => { location.hash = ''; }); await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, 'koerper', 'koerper'); await t.weiter(2200);
    await t.blockiere('**/organe/herz/herz.css');
    await t.js(() => window.KoerperApp.waehle('herz')); await t.weiter(300); await t.klick('#iOpen'); await t.bisAdresse('#herz');
    await t.echt(300);
    await t.warteAuf(ATLAS_FEHLER);
    await t.weiter(300); await t.bild('fehler-nach-fahrt');
    const z = await t.js(ATLAS_ENDZUSTAND);
    t.erg.fehlerNachFahrt = { endzustand: z, ok: z.standbild === 'verborgen' };
    process.stdout.write('  fehler-nach-fahrt: ' + (z.standbild === 'verborgen' ? 'Standbild verborgen' : 'ABWEICHUNG Standbild sichtbar') + '\n');
    await t.freigeben('**/organe/herz/herz.css');
    await t.klick('#atlasFehlerZurueck'); await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, 'koerper', 'koerper'); await t.weiter(500); await t.bild('koerper-nach-fahrtfehler');
  } };
/* Kontexte weiterleitung / weiterleitung-datei: die alten Adressen leiten auf die aktuellen in index.html weiter */
const WEITERLEITUNG = { async ablauf(t) {
  const faelle = [['nephron.html', 'index.html#niere/nephron', 'nephron', 'nephron'], ['atlas.html#herz', 'index.html#herz', 'herz', 'herz'], ['atlas.html', 'index.html', 'koerper', 'koerper'],
    ['index.html#nephron', 'index.html#niere/nephron', 'nephron', 'nephron-alte-adresse']];   /* alte Adresse im Atlas selbst; am Ende, damit die Bildnummern der übrigen Fälle gleich bleiben */
  const res = {}; let gleich = true;
  for (const [von, soll, organ, bild] of faelle) {
    await t.gehe(von);
    await t.warteUrl(/index\.html/);
    await t.warteAuf(ATLAS_BEREIT(organ), organ);
    await t.weiter(1500); await t.bild(bild);
    const ist = t.url(); res[von] = ist; if (ist !== soll) gleich = false;
    process.stdout.write('  ' + von + ' -> ' + ist + (ist === soll ? '' : ' (erwartet ' + soll + ')') + '\n');
  }
  t.erg.weiterleitung = Object.assign(t.erg.weiterleitung || {}, { [t.kname]: { ziele: res, gleich } });
} };
MODELLE.atlas.kontexte.weiterleitung = { opt: DESKTOP, ohneStart: true, ablauf: WEITERLEITUNG.ablauf };
MODELLE.atlas.kontexte['weiterleitung-datei'] = { opt: DESKTOP, lokal: true, ohneStart: true, ablauf: WEITERLEITUNG.ablauf };

/* Web-App: Service Worker (sw.js), Offline-Speicher, Hinweis auf neue Version (core/offline.js); alle ohne Referenz */
const swQuelle = (wurzel) => fs.readFileSync(path.join(wurzel, 'sw.js'), 'utf8');
const swDateien = (sw) => { const l = /var DATEIEN = \[([\s\S]*?)\];/.exec(sw); const r = [], re = /'([^']+)'/g; let m; while ((m = re.exec(l[1]))) r.push(m[1]); return r; };
const swVersion = (sw) => /var VERSION = '([^']*)';/.exec(sw)[1];
const UPDATE_SICHTBAR = () => { const b = document.getElementById('atlasUpdateBox'); return !!b && !b.hidden && b.getBoundingClientRect().width > 0 && getComputedStyle(b).display !== 'none'; };
/* in echter Zeit warten, bis fn() im Browser wahr ist (die virtuelle Zeit steht; Fehler beim Neuladen werden übergangen) */
async function echtWarten(t, fn, was, ms) {
  const t0 = Date.now();
  for (;;) {
    let w = false; try { w = await t.js(fn); } catch (e) { /* Seite lädt gerade */ }
    if (w) return;
    if (Date.now() - t0 > (ms || 30000)) throw new Error('Zeitüberschreitung: ' + was);
    await t.echt(100);
  }
}
const WORKER_BEREIT = (t) => t.js(async () => { await navigator.serviceWorker.ready; return true; });
const KOERPER_BEREIT = (t) => t.warteAuf(ATLAS_BEREIT('koerper'), 'koerper');
/* Gemeinsamer Anfang von update/update-handy: Worker bereit, neu laden (kontrolliert), neue Version unterschieben, Hinweis abwarten */
async function updateBisHinweis(t, s) {
  await WORKER_BEREIT(t);
  await t.neuLaden(); await KOERPER_BEREIT(t);
  s.controller = await t.js(() => !!navigator.serviceWorker.controller);
  s.hinweisAnfangs = !(await t.js(UPDATE_SICHTBAR));
  const sw = swQuelle(t.wurzel), neu = sw.replace(/var VERSION = '[^']*';/, "var VERSION = '" + swVersion(sw) + "-neu';");
  s.versionNeu = neu !== sw;
  t.swErsetzen(neu);
  await t.js(async () => { const reg = await navigator.serviceWorker.getRegistration(); await reg.update(); });
  await echtWarten(t, UPDATE_SICHTBAR, 'Hinweis auf neue Version');
  s.hinweisSichtbar = true;
  await t.weiter(300); await t.bild('hinweis');
}
/* Kontext offline: Speicher des Service Workers prüfen, ohne Netz neu laden, Körper/Herz/Nephron/Niere öffnen */
MODELLE.atlas.kontexte.offline = { opt: DESKTOP, braucht: 'sw.js', bereit: ATLAS_BEREIT('koerper'), async ablauf(t) {
  const sw = swQuelle(t.wurzel), soll = swDateien(sw), name = 'anatomie-' + swVersion(sw);
  await t.js(async () => { await navigator.serviceWorker.ready; });
  const speicher = await t.js(async () => {
    const namen = await caches.keys(), basis = location.pathname.replace(/[^/]*$/, ''), r = {};
    for (const n of namen) {
      const c = await caches.open(n), ks = await c.keys();
      r[n] = ks.map((q) => { const p = new URL(q.url).pathname; return p === basis ? './' : p.slice(basis.length); }).sort();
    }
    return { namen, eintraege: r };
  });
  const dateienOk = JSON.stringify(speicher.namen) === JSON.stringify([name]) && JSON.stringify(speicher.eintraege[name]) === JSON.stringify(soll.slice().sort());
  await t.offline(true); await t.neuLaden(); await KOERPER_BEREIT(t);
  const controller = await t.js(() => !!navigator.serviceWorker.controller);
  await t.weiter(1500); await t.bild('koerper');
  const organe = { koerper: true };
  const oeffne = async (n) => {
    await t.js((h) => { location.hash = h; }, ATLAS_ADRESSE[n]);
    await t.echt(100); await t.warteAuf(ATLAS_ORGAN_FERTIG, n, n); await t.warteAuf(ATLAS_BEREIT(n), n);
    await t.weiter(1500); await t.bild(n);
    organe[n] = await t.js(ATLAS_BEREIT(n)) === true;
  };
  await oeffne('herz'); await oeffne('nephron'); await oeffne('niere');
  await t.offline(false);
  const ok = dateienOk && controller && organe.koerper && organe.herz && organe.nephron && organe.niere;
  t.erg.offline = { speicher: { namen: speicher.namen, anzahl: (speicher.eintraege[name] || []).length, erwartet: soll.length, fehlt: soll.filter((d) => !(speicher.eintraege[name] || []).includes(d)), zuviel: (speicher.eintraege[name] || []).filter((d) => !soll.includes(d)) }, dateienOk, controller, organe, ok };
  process.stdout.write('  offline: ' + (ok ? 'Speicher ' + name + ' mit ' + soll.length + ' Dateien, offline Körper/Herz/Nephron/Niere bereit' : 'ABWEICHUNG ' + JSON.stringify(t.erg.offline)) + '\n');
} };
/* Kontext update: neue Version der sw.js unterschieben, Hinweis, Kreuz, erneutes Laden, Klick auf „neu laden“ */
MODELLE.atlas.kontexte.update = { opt: DESKTOP, braucht: 'sw.js', bereit: ATLAS_BEREIT('koerper'), async ablauf(t) {
  const s = {};
  await updateBisHinweis(t, s);
  await t.js(() => { window.__merker = 1; });
  await t.klick('#atlasUpdateZu');
  s.kreuzVerbirgt = !(await t.js(UPDATE_SICHTBAR));
  s.kreuzOhneNeuladen = (await t.js(() => window.__merker === 1));
  await t.neuLaden(); await KOERPER_BEREIT(t);
  await echtWarten(t, UPDATE_SICHTBAR, 'Hinweis nach erneutem Laden');
  s.hinweisNachNeuladen = true;
  await t.js(() => { window.__merker = 1; });
  await t.klick('#atlasUpdate');
  await echtWarten(t, () => window.__merker === undefined, 'Neuladen nach Klick');
  await KOERPER_BEREIT(t);
  const name = 'anatomie-' + swVersion(swQuelle(t.wurzel)) + '-neu';
  await echtWarten(t, async () => (await caches.keys()).length === 1, 'alter Speicher gelöscht');
  s.speicherNeu = JSON.stringify(await t.js(() => caches.keys())) === JSON.stringify([name]);
  s.hinweisWeg = !(await t.js(UPDATE_SICHTBAR));
  t.swErsetzen(null);
  const ok = Object.values(s).every((v) => v === true);
  t.erg.update = { schritte: s, ok };
  process.stdout.write('  update: ' + (ok ? 'alle Schritte in Ordnung' : 'ABWEICHUNG ' + JSON.stringify(s)) + '\n');
} };
/* Kontext update-handy: Lage des Hinweises auf dem Handy (nur bis zum Bild) */
MODELLE.atlas.kontexte['update-handy'] = { opt: HANDY, braucht: 'sw.js', bereit: ATLAS_BEREIT('koerper'), async ablauf(t) {
  const s = {};
  await updateBisHinweis(t, s);
  s.imBild = await t.js(() => { const r = document.getElementById('atlasUpdateBox').getBoundingClientRect(); return r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; });
  t.swErsetzen(null);
  const ok = Object.values(s).every((v) => v === true);
  t.erg.updateHandy = { schritte: s, ok };
  process.stdout.write('  update-handy: ' + (ok ? 'Hinweis sichtbar und im Bild' : 'ABWEICHUNG ' + JSON.stringify(s)) + '\n');
} };
/* Kontexte start, start-handy: Startbildschirm (start/start.js). Er zeigt sich in automatischen Pruefungen sonst nicht (navigator.webdriver);
   hier gibt sich die Seite als normaler Besuch aus. Bilder: Sprung, Schriftzug, App danach. Geprueft wird: Die App baut erst nach dem Schriftzug auf,
   der Startbildschirm geht von selbst zu, beim Neuladen kommt er nicht, „Überspringen“ und Taste fuehren sofort in die App (auch bei #herz).
   Beide laufen ohne Web Audio: Der Film startet dann ohne Tippen, und die Tonuhr (echte Zeit) greift nicht in die virtuelle Zeit ein.
   Kontext start-ton: mit Ton; „Tippen zum Starten“ (Bild), Start, Ton-Knopf, Escape. Danach keine Bilder, weil die Tonuhr echt laeuft. */
const initMensch = () => { Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false, configurable: true }); };
const initOhneTon = () => { window.AudioContext = window.webkitAudioContext = undefined; };
const START_DA = () => !!document.getElementById('le-intro');
const START_BEREIT = () => { const e = document.getElementById('le-intro'); return !!e && e.getAttribute('data-bereit') === '1'; };
async function startPruefen(t, kurz) {
  const s = {};
  await t.gehe('index.html'); await echtWarten(t, START_BEREIT, 'Startbildschirm');
  await t.weiter(3000); await t.bild('sprung');
  await t.weiter(4000);
  s.appWartet = await t.js(() => !(window.KoerperApp && window.KoerperApp.ready) && !!Kern.Start);
  await t.weiter(1000); await t.bild('schriftzug');
  await t.warteAuf(ATLAS_BEREIT('koerper'), 'koerper');
  await t.warteAuf(() => !document.getElementById('le-intro'));
  s.organFertig = await t.js(ATLAS_BEREIT('koerper')) === true;
  await t.weiter(1500); await t.bild('app');
  if (!kurz) {
    await t.neuLaden(); s.neuladenOhne = !(await t.js(START_DA)); await KOERPER_BEREIT(t);
    await t.gehe('index.html#herz'); await echtWarten(t, START_BEREIT, 'Startbildschirm');
    await t.weiter(1500); await t.klick('#le-weiter'); await t.weiter(700);
    s.knopf = !(await t.js(START_DA));
    await t.warteAuf(ATLAS_BEREIT('herz'), 'herz'); s.herz = true;
    await t.gehe('index.html'); await echtWarten(t, START_BEREIT, 'Startbildschirm');
    await t.weiter(500); await t.taste('Escape'); await t.weiter(700);
    s.taste = !(await t.js(START_DA));
    await KOERPER_BEREIT(t);
  }
  const ok = Object.values(s).every((v) => v === true);
  t.erg[kurz ? 'startHandy' : 'start'] = { schritte: s, ok };
  process.stdout.write('  ' + t.kname + ': ' + (ok ? 'alle Schritte in Ordnung' : 'ABWEICHUNG ' + JSON.stringify(s)) + '\n');
}
MODELLE.atlas.kontexte.start = { opt: DESKTOP, braucht: 'start/start.js', ohneStart: true, timeout: 90000, init: [initMensch, initOhneTon], ablauf: (t) => startPruefen(t) };
MODELLE.atlas.kontexte['start-handy'] = { opt: HANDY, braucht: 'start/start.js', ohneStart: true, timeout: 90000, init: [initMensch, initOhneTon], ablauf: (t) => startPruefen(t, true) };
MODELLE.atlas.kontexte['start-ton'] = { opt: HANDY, braucht: 'start/start.js', ohneStart: true, timeout: 90000, init: [initMensch], async ablauf(t) {
  const s = {}, sicht = (id) => t.js((i) => { const e = document.getElementById(i); return !!e && !e.hidden; }, id);
  await t.gehe('index.html'); await echtWarten(t, START_BEREIT, 'Startbildschirm');
  await t.weiter(2000); await t.bild('tippen');
  s.wartet = await sicht('le-los') && !(await sicht('le-ton')) && !(await t.js(() => !!window.KoerperApp));
  await t.klick('#le-los'); await echtWarten(t, () => document.getElementById('le-los').hidden, 'Tonspur');
  s.gestartet = await t.js(START_DA);
  await t.weiter(500); s.tonKnopf = await sicht('le-ton');
  await t.klick('#le-ton'); s.stumm = await t.js(() => document.getElementById('le-ton').textContent) === 'Ton an' && await t.js(START_DA);
  await t.taste('Escape'); await t.weiter(700); s.taste = !(await t.js(START_DA));
  await KOERPER_BEREIT(t);
  const ok = Object.values(s).every((v) => v === true);
  t.erg.startTon = { schritte: s, ok };
  process.stdout.write('  start-ton: ' + (ok ? 'alle Schritte in Ordnung' : 'ABWEICHUNG ' + JSON.stringify(s)) + '\n');
} };
/* Kontext offline-datei: per file:// keine Anmeldung, kein Hinweis, keine Konsolenfehler (die Konsole wird aufgezeichnet) */
MODELLE.atlas.kontexte['offline-datei'] = { opt: DESKTOP, lokal: true, bereit: ATLAS_BEREIT('koerper'), async ablauf(t) {
  await t.weiter(500);
  const z = await t.js(() => ({
    anmeldungNull: Kern.Offline.anmeldung === null,
    hinweisVerborgen: !(() => { const b = document.getElementById('atlasUpdateBox'); return !!b && !b.hidden && b.getBoundingClientRect().width > 0; })(),
    manifest: !!document.querySelector('link[rel=manifest]'),
    kontrolliert: !!(navigator.serviceWorker && navigator.serviceWorker.controller)
  }));
  const ok = z.anmeldungNull && z.hinweisVerborgen && !z.kontrolliert;
  t.erg.offlineDatei = Object.assign({ ok }, z);
  process.stdout.write('  offline-datei: ' + (ok ? 'keine Anmeldung, kein Hinweis' : 'ABWEICHUNG ' + JSON.stringify(z)) + '\n');
} };

/* =====================================================================
   3. Aufnehmen
   ===================================================================== */
const TYPEN = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary',
  '.webmanifest': 'application/manifest+json' };
const VERZOEGERUNG = +process.env.VERGLEICH_VERZOEGERUNG || 0;
let swErsatz = null;   /* Text, den der Server statt sw.js liefert (Kontext update); context.route erfasst den Abruf des Service Workers nicht */
function server(wurzel) {
  return new Promise((res) => {
    const srv = http.createServer((q, r) => {
      const url = decodeURIComponent(q.url.split('?')[0]);
      if (url === '/favicon.ico') { r.writeHead(204); r.end(); return; }
      if (swErsatz !== null && url === '/sw.js') { r.writeHead(200, { 'Content-Type': TYPEN['.js'], 'Cache-Control': 'no-cache' }); r.end(swErsatz); return; }
      const p = path.join(wurzel, url.endsWith('/') ? url + 'index.html' : url);   /* './' im Offline-Speicher */
      if (!p.startsWith(wurzel)) { r.writeHead(403); r.end(); return; }
      fs.readFile(p, (e, b) => {
        if (e) { r.writeHead(404); r.end(); return; }
        const senden = () => { r.writeHead(200, { 'Content-Type': TYPEN[path.extname(p)] || 'application/octet-stream' }); r.end(b); };
        /* Selbstprüfung: VERGLEICH_VERZOEGERUNG=<ms> lädt Skripte unter organe/ langsamer; die Bilder müssen gleich bleiben */
        if (VERZOEGERUNG && url.startsWith('/organe/') && url.endsWith('.js')) setTimeout(senden, VERZOEGERUNG); else senden();
      });
    }).listen(0, '127.0.0.1', () => res(srv));
  });
}

/* Konsolenzeilen ohne Treiberrauschen (Adressen, Performance-Hinweise von SwiftShader) */
function normLog(s) { return s.replace(/\[\.WebGL-[^\]]*\]/g, '[.WebGL]').replace(/0x[0-9a-f]{6,}/gi, '0x…'); }
const RAUSCHEN = /GPU stall due to ReadPixels|Automatic fallback to software WebGL|GroupMarkerNotSet/;

async function kontextAufnehmen(browser, ziel, basis, wurzel, mname, M, kname, K, erg) {
  swErsatz = null;
  const ctx = await browser.newContext(Object.assign({ locale: 'de-DE', timezoneId: 'Europe/Berlin', reducedMotion: 'no-preference' }, K.opt));
  await ctx.addInitScript(initZeit, { epoch: Date.UTC(2026, 0, 15, 9, 30, 0), seed: 0x2F6FB5, kerne: 8 });
  await ctx.addInitScript(initDownloads);
  await ctx.addInitScript(initLaden);
  for (const f of K.init || []) await ctx.addInitScript(f);
  const page = await ctx.newPage();
  page.setDefaultTimeout(K.timeout || 20000);   /* K.timeout: Kontexte mit sehr schwerem 3D (SwiftShader braucht für Klick und Bild dann bis zu 15 s) */
  const log = []; erg.konsole[kname] = log;
  /* erwartete Meldungen (nur Kontext fehler) werden gesondert gezählt */
  const melde = (s) => { if (K.erwartet && K.erwartet.some((re) => re.test(s))) { const x = erg.erwartet || (erg.erwartet = {}); x[kname] = (x[kname] || 0) + 1; } else log.push(s); };
  page.on('console', (m) => { const s = m.type() + ': ' + normLog(m.text()); if (!RAUSCHEN.test(s)) melde(s); });
  page.on('pageerror', (e) => melde('Seitenfehler: ' + e.message));
  page.on('requestfailed', (q) => melde('nicht geladen: ' + q.url().replace(basis, '') + ' (' + (q.failure() || {}).errorText + ')'));
  page.on('response', (r) => { if (r.status() >= 400) melde('nicht geladen: ' + r.url().replace(basis, '') + ' (' + r.status() + ')'); });

  let nr = 0;
  /* vor jedem Vorrücken in echter Zeit warten, bis keine Skripte/Stylesheets mehr laden (initLaden) */
  const laedt = () => page.evaluate(() => window.__laedt > 0).catch(() => false);   /* während einer Navigation: nicht warten */
  const ladeRuhe = async () => { const t0 = Date.now(); while (await laedt()) { if (Date.now() - t0 > 60000) break; await warte(20); } };
  const weiter = async (ms, frameMs) => { await ladeRuhe(); return page.evaluate(([a, b]) => window.__zeit.weiter(a, b), [ms, frameMs || 50]); };
  const t = {
    erg, kname, wurzel,
    offline: (an) => ctx.setOffline(an),
    neuLaden: () => page.reload(),
    route: (muster, fn) => page.context().route(muster, fn),      /* Kontext-Route: erfasst auch den Service Worker */
    unroute: (muster) => page.context().unroute(muster),
    swErsetzen: (text) => { swErsatz = text; },    /* sw.js vom Server ersetzen (null = Datei der Quelle) */
    /* ändert sich nur das Fragment (#…), wäre es eine Navigation im selben Dokument ohne Neuladen; dann erst über about:blank,
       damit die Seite frisch lädt (wie ein Lesezeichen) */
    async gehe(rel) {
      const adr = (K.lokal ? 'file://' + wurzel + '/' : basis) + rel;
      if (page.url().split('#')[0] === new URL(adr).href.split('#')[0]) await page.goto('about:blank');
      return page.goto(adr);
    },
    url: () => page.url().replace(K.lokal ? 'file://' + wurzel + '/' : basis, ''),
    warteUrl: (re) => page.waitForURL(re),
    weiter: (ms) => weiter(ms, 50),
    ruhe: (ms) => weiter(ms, 500),                 /* Zeit verstreichen lassen, wenige Frames */
    klick: (sel) => page.click(sel),
    echt: warte,                                   /* echte Zeit, die virtuelle steht (Atlas: Nachladen) */
    zurueck: () => page.goBack(),
    /* virtuelle Zeit in 50-ms-Schritten vorrücken, bis die Kamerafahrt die Adresse gesetzt hat, und sofort anhalten
       (sonst hinge die Herzphase davon ab, wie lange das Organ in echter Zeit nachlädt) */
    async bisAdresse(hash, maxMs) {
      for (let ms = 0; ms <= (maxMs || 3000); ms += 50) {
        if (await page.evaluate((h) => location.hash === h, hash)) return;
        await weiter(50, 50);
      }
      throw new Error('Adresse ' + hash + ' wurde nicht gesetzt');
    },
    blockiere: (muster) => page.route(muster, (r) => r.abort()),
    freigeben: (muster) => page.unroute(muster),
    /* warten, bis fn(arg) wahr ist; ist organ gesetzt, zuerst in echter Zeit, bis dessen Skript und CSS
       nachgeladen sind (die virtuelle Zeit steht, sonst hinge der Aufbau von der Ladezeit ab) */
    async warteAuf(fn, organ, arg) {
      const t0 = Date.now(), zu = () => { if (Date.now() - t0 > 300000) throw new Error('Seite wurde nicht fertig aufgebaut'); };
      if (organ) while (!(await page.evaluate((n) => { const l = document.querySelector('link[data-organ="' + n + '"]'); return !!(Kern.Organe[n] && l && l.getAttribute('data-geladen')); }, organ))) { zu(); await warte(20); }
      while (!(await page.evaluate(fn, arg))) { zu(); await weiter(50, 50); }
    },
    taste: (k) => page.keyboard.press(k),
    js: (fn, arg) => page.evaluate(fn, arg),
    async bild(name) {
      await page.mouse.move(1, 1);                 /* kein Hover auf dem zuletzt geklickten Knopf */
      const png = await page.screenshot({ animations: 'disabled' });
      const key = kname + '-' + String(++nr).padStart(2, '0') + '-' + name;
      fs.writeFileSync(path.join(ziel, 'bilder', mname + '-' + key + '.png'), png);
      erg.bilder[key] = sha(png);
      process.stdout.write('  ' + mname + '-' + key + '\n');
    },
    async text() { erg.text[kname] = sha(await page.evaluate(() => document.body.innerText)); },
    /* Klick, Zeit bis zum Download (nur virtuelle Timer der Seite), dann echt warten */
    async export(sel, key, virt) {
      if (K.exportPraefix) key = kname + '-' + key;
      const n0 = await page.evaluate(() => window.__downloads.length);
      await page.click(sel); await weiter(virt || 100, 50);
      const t0 = Date.now();
      while (await page.evaluate(() => window.__downloads.length) <= n0) {
        if (Date.now() - t0 > 180000) throw new Error('Export ' + key + ' kam nicht an');
        await warte(100);
      }
      await page.waitForFunction(() => !Array.from(document.querySelectorAll('#bGlbA,#bGlbS,#bStl')).some((b) => b.disabled));
      const d = await page.evaluate(async (i) => {
        const x = window.__downloads[i];
        const url = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(x.blob); });
        return { name: x.name, rel: x.rel, typ: x.blob.type, url, hinweis: document.getElementById('toast').textContent };
      }, n0);
      const buf = Buffer.from(d.url.slice(d.url.indexOf(',') + 1), 'base64');
      const datei = mname + '-' + key + path.extname(d.name || '') ;
      fs.writeFileSync(path.join(ziel, 'export', datei), buf);
      erg.exporte[key] = { name: d.name, rel: d.rel, typ: d.typ, bytes: buf.length, sha256: sha(buf), hinweis: d.hinweis };
      process.stdout.write('  ' + mname + ' Export ' + key + ': ' + (d.name || '(ohne Namen)') + ', ' + buf.length + ' Bytes\n');
    }
  };
  try {
    if (!K.ohneStart) {
      const url = (K.lokal ? 'file://' + path.join(wurzel, M.datei) : basis + M.datei) + (K.adresse || '');
      await page.goto(url);
      await t.warteAuf(K.bereit || M.bereit, K.organ);
    }
    await K.ablauf(t);
  } catch (e) {
    erg.abbruch[kname] = e.message.split('\n')[0];
    process.stdout.write('  ABBRUCH ' + mname + '-' + kname + ': ' + erg.abbruch[kname] + '\n');
    try { fs.writeFileSync(path.join(ziel, 'bilder', mname + '-' + kname + '-abbruch.png'), await page.screenshot()); } catch (e2) { /* Seite weg */ }
  }
  await ctx.close();
}

async function aufnehmen(ziel, wurzel, nur) {
  const pw = ladePlaywright();
  fs.mkdirSync(path.join(ziel, 'bilder'), { recursive: true });
  fs.mkdirSync(path.join(ziel, 'export'), { recursive: true });
  const srv = await server(wurzel), basis = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await pw.chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: CHROMIUM_ARGS });
  let erg = { quelle: wurzel, browser: browser.version(), modelle: {} };
  const [nurM, nurK] = (nur || '').split(':');
  /* mit --nur wird in ein vorhandenes Ergebnis hineingemischt (Einzelseite und Atlas getrennt aufnehmen) */
  const alt = path.join(ziel, 'ergebnis.json');
  if (nur && fs.existsSync(alt)) { erg = JSON.parse(fs.readFileSync(alt, 'utf8')); erg.quelle = wurzel; erg.browser = browser.version(); }
  /* Version des Service Workers (nur wenn die Quelle tools/version.js hat) */
  const vd = path.join(wurzel, 'tools', 'version.js');
  if ((!nurM || nurM === 'atlas') && fs.existsSync(vd) && fs.existsSync(path.join(wurzel, 'sw.js'))) {
    try {
      const v = require(vd).pruefen();
      erg.version = { ok: !!v.ok, version: v.version, erwartet: v.erwartet, fehler: v.fehler };
    } catch (e) { erg.version = { ok: false, version: null, erwartet: null, fehler: [e.message] }; }
    process.stdout.write('version.js: ' + (erg.version.ok ? 'Version ' + erg.version.version + ' aktuell' : 'ABWEICHUNG ' + JSON.stringify(erg.version)) + '\n');
  }
  try {
    for (const mname of Object.keys(MODELLE)) {
      if (nurM && nurM !== mname) continue;
      const M = MODELLE[mname];
      if (!fs.existsSync(path.join(wurzel, M.datei))) { process.stdout.write(mname + ' · übersprungen (' + M.datei + ' fehlt)\n'); continue; }
      const e = erg.modelle[mname] || (erg.modelle[mname] = { bilder: {}, exporte: {}, ar: {}, text: {}, konsole: {}, abbruch: {} });
      for (const kname of Object.keys(M.kontexte)) {
        if (nurK && nurK !== kname) continue;
        if (M.kontexte[kname].braucht && !fs.existsSync(path.join(wurzel, M.kontexte[kname].braucht))) { process.stdout.write(mname + ' · ' + kname + ' · übersprungen (' + M.kontexte[kname].braucht + ' fehlt)\n'); continue; }
        for (const k of Object.keys(e.bilder)) if (k.startsWith(kname + '-') && !Object.keys(M.kontexte).some((x) => x !== kname && x.startsWith(kname + '-') && k.startsWith(x + '-'))) delete e.bilder[k];   /* frühere Aufnahme dieses Kontexts ersetzen */
        delete e.text[kname]; delete e.abbruch[kname]; if (e.erwartet) delete e.erwartet[kname];
        process.stdout.write(mname + ' · ' + kname + '\n');
        await kontextAufnehmen(browser, ziel, basis, wurzel, mname, M, kname, M.kontexte[kname], e);
      }
      const b = e.bilder;
      if (b['datei-01-uebersicht'] && b['desktop-01-uebersicht']) e.lokalWieHttp = b['datei-01-uebersicht'] === b['desktop-01-uebersicht'];
    }
  } finally { await browser.close(); srv.close(); }
  fs.writeFileSync(path.join(ziel, 'ergebnis.json'), JSON.stringify(erg, null, 1));
  let n = 0; for (const m of Object.values(erg.modelle)) n += Object.keys(m.abbruch).length;
  console.log('Fertig: ' + path.join(ziel, 'ergebnis.json') + (n ? ' – ' + n + ' Abbrüche!' : ''));
  return n ? 1 : 0;
}

/* =====================================================================
   4. Vergleichen
   ===================================================================== */
async function pixelDiff(page, a, b) {
  return page.evaluate(async ([ua, ub]) => {
    const lade = async (u) => createImageBitmap(await (await fetch(u)).blob());
    const A = await lade(ua), B = await lade(ub);
    if (A.width !== B.width || A.height !== B.height) return { anders: -1, groesse: [A.width, A.height, B.width, B.height] };
    const W = A.width, H = A.height, ca = new OffscreenCanvas(W, H), cb = new OffscreenCanvas(W, H);
    const xa = ca.getContext('2d'), xb = cb.getContext('2d'); xa.drawImage(A, 0, 0); xb.drawImage(B, 0, 0);
    const da = xa.getImageData(0, 0, W, H), db = xb.getImageData(0, 0, W, H), o = xb.createImageData(W, H);
    let n = 0, x0 = W, x1 = -1, y0 = H, y1 = -1;      /* n = geänderte Pixel, x0..y1 = umschließendes Rechteck (einschließlich) */
    for (let i = 0; i < da.data.length; i += 4) {
      const d = da.data[i] !== db.data[i] || da.data[i + 1] !== db.data[i + 1] || da.data[i + 2] !== db.data[i + 2] || da.data[i + 3] !== db.data[i + 3];
      if (d) {
        n++;
        const px = (i >> 2) % W, py = ((i >> 2) / W) | 0;
        if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
      }
      o.data[i] = d ? 255 : db.data[i] * 0.3; o.data[i + 1] = d ? 0 : db.data[i + 1] * 0.3; o.data[i + 2] = d ? 0 : db.data[i + 2] * 0.3; o.data[i + 3] = 255;
    }
    xb.putImageData(o, 0, 0);
    const blob = await cb.convertToBlob({ type: 'image/png' });
    const url = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
    return { anders: n, gesamt: W * H, bereich: n ? { x0, x1, y0, y1 } : null, bild: url };
  }, [a, b]);
}

/* Text für die Meldung: „363 von 1024000 Pixeln anders, Bereich x 519–1182, y 18–98 (diff/…png)“ */
const anders = (d, diff) => d.anders + ' von ' + d.gesamt + ' Pixeln anders' + (d.bereich ? ', Bereich x ' + d.bereich.x0 + '–' + d.bereich.x1 + ', y ' + d.bereich.y0 + '–' + d.bereich.y1 : '') + ' (' + diff + ')';

async function vergleichen(va, vb) {
  const A = JSON.parse(fs.readFileSync(path.join(va, 'ergebnis.json'), 'utf8'));
  const B = JSON.parse(fs.readFileSync(path.join(vb, 'ergebnis.json'), 'utf8'));
  const probleme = [], ok = [];
  if (B.version) {
    if (!B.version.ok) probleme.push('Version des Service Workers veraltet oder Liste unvollständig – node tools/version.js\n    ' + JSON.stringify(B.version));
    else ok.push('Version des Service Workers: aktuell (' + B.version.version + ')');
  }
  let page = null, browser = null;
  const durl = (dir, f) => 'data:image/png;base64,' + fs.readFileSync(path.join(dir, 'bilder', f)).toString('base64');
  const diffBild = async (ka, kb, name, titel) => {   /* zwei Bilder aus <nachher> vergleichen; Diff nach diff/<name>.png */
    if (!page) { browser = await ladePlaywright().chromium.launch({ executablePath: process.env.CHROMIUM || undefined }); page = await browser.newPage(); }
    const d = await pixelDiff(page, durl(vb, ka + '.png'), durl(vb, kb + '.png'));
    if (d.anders < 0) { probleme.push(titel + ': andere Bildgröße ' + d.groesse.join('×')); return; }
    fs.mkdirSync(path.join(vb, 'diff'), { recursive: true });
    fs.writeFileSync(path.join(vb, 'diff', name + '.png'), Buffer.from(d.bild.slice(d.bild.indexOf(',') + 1), 'base64'));
    probleme.push(titel + ': ' + anders(d, 'diff/' + name + '.png'));
  };
  for (const m of new Set(Object.keys(A.modelle).concat(Object.keys(B.modelle)))) {
    const neuM = !A.modelle[m] && !!B.modelle[m];       /* Modell nur in <nachher>: keine Referenz */
    let a = A.modelle[m] || { bilder: {}, exporte: {}, ar: {}, text: {}, konsole: {}, abbruch: {} }; const b = B.modelle[m];
    if (!b) { probleme.push(m + ': fehlt in ' + vb); continue; }
    /* Kontexte, die nur in <vorher> stehen und im Werkzeug nicht mehr vorkommen: entfallen, kein Unterschied */
    if (MODELLE[m]) {
      const alle = Object.keys(a.konsole).filter((x) => !(x in MODELLE[m].kontexte)).sort((x, y) => y.length - x.length);
      const entf = (k) => alle.find((x) => k === x || k.startsWith(x + '-'));
      const fil = (o) => { const r = {}; for (const k of Object.keys(o)) if (!entf(k)) r[k] = o[k]; return r; };
      for (const x of alle.slice().sort()) ok.push(m + '-' + x + ': entfallen (nur in Referenz)');
      a = Object.assign({}, a, { bilder: fil(a.bilder), exporte: fil(a.exporte), text: fil(a.text), konsole: fil(a.konsole) });
    }
    for (const k of Object.keys(b.abbruch)) probleme.push(m + '-' + k + ': Abbruch – ' + b.abbruch[k]);
    let gleich = 0;
    for (const k of Object.keys(a.bilder)) {
      if (!(k in b.bilder)) { probleme.push(m + '-' + k + ': Bild fehlt'); continue; }
      if (a.bilder[k] === b.bilder[k]) { gleich++; continue; }
      if (!page) { browser = await ladePlaywright().chromium.launch({ executablePath: process.env.CHROMIUM || undefined }); page = await browser.newPage(); }
      const d = await pixelDiff(page, durl(va, m + '-' + k + '.png'), durl(vb, m + '-' + k + '.png'));
      if (d.anders < 0) { probleme.push(m + '-' + k + ': andere Bildgröße ' + d.groesse.join('×')); continue; }
      fs.mkdirSync(path.join(vb, 'diff'), { recursive: true });
      fs.writeFileSync(path.join(vb, 'diff', m + '-' + k + '.png'), Buffer.from(d.bild.slice(d.bild.indexOf(',') + 1), 'base64'));
      probleme.push(m + '-' + k + ': ' + anders(d, 'diff/' + m + '-' + k + '.png'));
    }
    /* Kontexte ohne Aufnahme in <vorher> (z. B. abbau, oder dort ohne Bilder aufgenommen) haben keine Referenz: nur listen */
    const kontextVon = (k) => { const n = Object.keys((MODELLE[m] || { kontexte: {} }).kontexte).filter((x) => k.startsWith(x + '-')).sort((x, y) => y.length - x.length)[0]; return n || k.split('-')[0]; };
    const neuK = (k) => !Object.keys(a.bilder).some((x) => kontextVon(x) === kontextVon(k));
    for (const k of Object.keys(b.bilder)) if (!(k in a.bilder)) { if (neuK(k)) ok.push(m + '-' + k + ': neu (keine Referenz)'); else probleme.push(m + '-' + k + ': neues Bild'); }
    if (b.uebergaenge) {
      if (b.uebergaenge.gleich === false) probleme.push(m + ' Übergänge: Messwerte unterscheiden sich\n    ' + JSON.stringify(b.uebergaenge));
      else ok.push(m + ' Übergänge: Messwerte gleich (kein Gegenstück)');
      if (b.uebergaenge.endzustandOk === false) probleme.push(m + ' Übergänge: Endzustand falsch (Standbild sichtbar oder inline-Styles)\n    ' + JSON.stringify([b.uebergaenge.m1.endzustand, b.uebergaenge.m2.endzustand]));
    }
    for (const [k, tx] of [['uebergaengeNiere', 'Übergänge Niere'], ['uebergaengeAlveole', 'Übergänge Alveole'], ['uebergaengeLeber', 'Übergänge Leber'], ['uebergaengeLaeppchen', 'Übergänge Läppchen'], ['uebergaengeMagen', 'Übergänge Magen'], ['uebergaengeDarm', 'Übergänge Darm'], ['uebergaengeNeuron', 'Übergänge Neuron'], ['uebergaengeZotte', 'Übergänge Zotte'], ['fehlerNachFahrt', 'Fehler nach Fahrt']]) {
      if (!b[k]) continue;
      if (!b[k].ok) probleme.push(m + ' ' + tx + ': Endzustand falsch\n    ' + JSON.stringify(b[k].endzustand));
      else ok.push(m + ' ' + tx + ': Endzustand stimmt');
    }
    for (const [k, w] of Object.entries(b.weiterleitung || {})) {
      if (!w.gleich) probleme.push(m + ' Weiterleitung ' + k + ': falsches Ziel\n    ' + JSON.stringify(w.ziele));
      else if (a.weiterleitung && a.weiterleitung[k] && JSON.stringify(a.weiterleitung[k].ziele) !== JSON.stringify(w.ziele)) probleme.push(m + ' Weiterleitung ' + k + ': Ziele anders');
      else ok.push(m + ' Weiterleitung ' + k + ': Ziele stimmen');
    }
    for (const [k, tx] of [['offline', 'Offline'], ['update', 'Update'], ['updateHandy', 'Update (Handy)'], ['offlineDatei', 'Offline (file://)'], ['start', 'Startbildschirm'], ['startHandy', 'Startbildschirm (Handy)']]) {
      if (!b[k]) continue;
      if (!b[k].ok) probleme.push(m + ' ' + tx + ': ' + JSON.stringify(b[k]));
      else ok.push(m + ' ' + tx + ': in Ordnung');
    }
    if (b.abbau) {
      if (b.abbau.gleich === false) probleme.push(m + ' Abbau: Messwerte unterscheiden sich\n    ' + JSON.stringify(b.abbau));
      else if (b.abbau.gleich === null) ok.push(m + ' Abbau: nicht vorhanden (alter Stand)');
      else ok.push(m + ' Abbau: Messwerte gleich (neu, keine Referenz)');
    }
    if (neuM) ok.push(m + ': neu (keine Referenz in ' + va + ')'); else ok.push(m + ': ' + gleich + ' von ' + Object.keys(a.bilder).length + ' Bildern bytegleich');
    for (const k of Object.keys(a.exporte)) {
      const x = a.exporte[k], y = b.exporte[k];
      if (!y) probleme.push(m + ' Export ' + k + ': fehlt');
      else if (x.sha256 !== y.sha256 || x.name !== y.name) probleme.push(m + ' Export ' + k + ': anders (' + x.name + ' ' + x.bytes + ' B → ' + y.name + ' ' + y.bytes + ' B)');
      else ok.push(m + ' Export ' + k + ': ' + x.name + ' bytegleich (' + x.bytes + ' Bytes)');
    }
    const vgl = (titel, x, y) => { if (JSON.stringify(x) === JSON.stringify(y)) ok.push(m + ' ' + titel + ': gleich'); else probleme.push(m + ' ' + titel + ': anders\n    vorher:  ' + JSON.stringify(x) + '\n    nachher: ' + JSON.stringify(y)); };
    vgl('AR (WebXR-Anfrage)', a.ar, b.ar);
    for (const k of Object.keys(b.atmung || {})) {   /* Werte von LungeApp.atmung(): nur gegen vorhandene Referenz */
      if (!a.atmung || !(k in a.atmung)) ok.push(m + ' Atmung ' + k + ': neu (keine Referenz)');
      else vgl('Atmung ' + k, a.atmung[k], b.atmung[k]);
    }
    for (const k of Object.keys(b.stroemung || {})) {   /* Werte von LeberApp.stroemung(): nur gegen vorhandene Referenz */
      if (!a.stroemung || !(k in a.stroemung)) ok.push(m + ' Strömung ' + k + ': neu (keine Referenz)');
      else vgl('Strömung ' + k, a.stroemung[k], b.stroemung[k]);
    }
    for (const k of Object.keys(b.szw || {})) {   /* Wirkgrößen von LeberApp.szw() und LaeppchenApp.szw(): nur gegen vorhandene Referenz */
      if (!a.szw || !(k in a.szw)) ok.push(m + ' Wirkgrößen ' + k + ': neu (keine Referenz)');
      else vgl('Wirkgrößen ' + k, a.szw[k], b.szw[k]);
    }
    const textB = {}; for (const k of Object.keys(a.text)) if (k in b.text) textB[k] = b.text[k];
    for (const k of Object.keys(b.text)) if (!(k in a.text)) ok.push(m + ' Seitentext ' + k + ': neu (keine Referenz)');
    vgl('Seitentext', a.text, textB);
    for (const k of new Set(Object.keys(a.konsole).concat(Object.keys(b.konsole)))) if (!(k in a.konsole)) { const z = (b.konsole[k] || []); if (((MODELLE[m] || { kontexte: {} }).kontexte[k] || {}).gegen) ok.push(m + ' Konsole ' + k + ': neu, Gegenstück wird gesondert geprüft'); else if (z.length) probleme.push(m + ' Konsole ' + k + ' (neu): ' + z.join(' | ')); else ok.push(m + ' Konsole ' + k + ': neu (keine Referenz), ohne Meldungen'); } else vgl('Konsole ' + k, (a.konsole[k] || []).slice().sort(), (b.konsole[k] || []).slice().sort());
    for (const k of Object.keys(b.erwartet || {})) ok.push(m + ' Konsole ' + k + ': ' + b.erwartet[k] + ' erwartete Fehlermeldungen (nicht verglichen)');
    /* Gegenstück: Atlas-Kontexte wiederholen die Einzelseiten-Abläufe und müssen innerhalb von <nachher> bytegleich sein */
    for (const [kn, K] of Object.entries((MODELLE[m] || { kontexte: {} }).kontexte)) {
      if (!K.gegen || !(kn in b.konsole)) continue;
      const g = B.modelle[K.gegen.modell], gn = K.gegen.kontext, titel = m + '-' + kn + ' ↔ ' + K.gegen.modell + '-' + gn;
      if (!g) { ok.push(titel + ': Gegenstück nicht aufgenommen'); continue; }
      const gm = K.gegen.modell;
      let n = 0, gl = 0;
      for (const k of Object.keys(b.bilder).filter((x) => x.startsWith(kn + '-'))) {
        const gk = k.slice(gm.length + 1);                   /* herz-desktop-01-x -> desktop-01-x */
        n++;
        if (!(gk in g.bilder)) { probleme.push(titel + ': Gegenstück-Bild ' + gk + ' fehlt'); continue; }
        if (g.bilder[gk] === b.bilder[k]) { gl++; continue; }
        await diffBild(gm + '-' + gk, m + '-' + k, m + '-' + k + '-gegen', titel + ' ' + k);
      }
      if (n) for (const k of Object.keys(g.bilder).filter((x) => x.startsWith(gn + '-'))) if (!((gm + '-' + k) in b.bilder)) probleme.push(titel + ': Bild ' + k + ' fehlt im Atlas');
      for (const k of Object.keys(b.exporte).filter((x) => x.startsWith(kn + '-'))) {
        const x = g.exporte[k.slice(kn.length + 1)], y = b.exporte[k];
        if (!x) probleme.push(titel + ' Export ' + k + ': Gegenstück fehlt');
        else if (x.sha256 !== y.sha256 || x.name !== y.name) probleme.push(titel + ' Export ' + k + ': anders (' + x.name + ' ' + x.bytes + ' B → ' + y.name + ' ' + y.bytes + ' B)');
        else ok.push(titel + ' Export ' + k + ': bytegleich (' + x.bytes + ' Bytes)');
      }
      if (kn in b.text) { if (g.text[gn] === b.text[kn]) ok.push(titel + ' Seitentext: gleich'); else probleme.push(titel + ' Seitentext: anders'); }
      if (kn in b.konsole) { const x = (g.konsole[gn] || []).slice().sort(), y = (b.konsole[kn] || []).slice().sort(); if (JSON.stringify(x) === JSON.stringify(y)) ok.push(titel + ' Konsole: gleich'); else probleme.push(titel + ' Konsole: anders\n    Einzelseite: ' + JSON.stringify(x) + '\n    Atlas:       ' + JSON.stringify(y)); }
      ok.push(titel + ': ' + gl + ' von ' + n + ' Bildern bytegleich');
    }
    if (b.lokalWieHttp === false) probleme.push(m + ': file:// sieht anders aus als über HTTP');
  }
  if (browser) await browser.close();
  ok.forEach((s) => console.log('  ok    ' + s));
  probleme.forEach((s) => console.log('  ANDERS ' + s));
  console.log(probleme.length ? '\n' + probleme.length + ' Unterschiede.' : '\nKeine Unterschiede.');
  return probleme.length ? 1 : 0;
}

/* =====================================================================
   5. Aufruf
   ===================================================================== */
module.exports = { initZeit, initDownloads, initQuickLook, initWebXR, MODELLE, DESKTOP, HANDY, CHROMIUM_ARGS, ladePlaywright, server, ATLAS_BEREIT };   /* auch für tools/nachweis.js */
if (require.main === module) (async () => {
  const [cmd, ...rest] = process.argv.slice(2);
  const opt = (n) => { const i = rest.indexOf(n); return i >= 0 ? rest.splice(i, 2)[1] : null; };
  const quelle = path.resolve(opt('--quelle') || path.join(__dirname, '..')), nur = opt('--nur');
  if (cmd === 'aufnehmen' && rest[0]) process.exitCode = await aufnehmen(path.resolve(rest[0]), quelle, nur);
  else if (cmd === 'vergleichen' && rest[1]) process.exitCode = await vergleichen(path.resolve(rest[0]), path.resolve(rest[1]));
  else {
    console.log('node tools/vergleich.js aufnehmen <ziel> [--quelle <ordner>] [--nur koerper|herz|niere|nephron|lunge|alveole|leber|laeppchen|magen|darm|zotte|gehirn|neuron|parkinson|skelett|knochen|atlas[:kontext]]');
    console.log('node tools/vergleich.js vergleichen <vorher> <nachher>');
    process.exitCode = 2;
  }
})().catch((e) => { console.error(e); process.exitCode = 1; });
