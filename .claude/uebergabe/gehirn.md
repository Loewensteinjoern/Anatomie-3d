# Übergabe: Gehirn mit Neuron und Synapse (Stand 26. Dezember 2026)

- Gehirn (`#gehirn`, PR #58) ist in `main`. Neue Fassung von Jörns Datei: `tools/gehirn/erzeugen.js`; Texte am Anfang von `gehirn.js`.
- PR 1 (Neuron, `#gehirn/neuron`, #59) ist in `main`; danach ein kleiner PR mit Sprungpfeilen. Texte: `docs/freigaben/neuron-1-texte.md`.
- Als Nächstes PR 2 (Synapse und Lupe als Schema). Zuerst Texte entwerfen, mit Leitlinien abgleichen, Freigabe; dann bauen.
- PR 2: Lupe an sechs Orten (e1, h1, hillock, axon, node, synapse), Reiter „Ionen“ und „Stoffe“, Wettlauf, „Verstanden?“ (7 Fragen) wörtlich aus Jörns Datei. Schalter `S.na, S.k, S.pump, S.la, S.btx` liegen in `neuron.js` schon bereit.
- Neue Daten in `organe/gehirn/` ablegen, nicht in `core/szenarien.js`: dann genügt die Auswahl aus `tools/betroffen.js` statt des vollen Laufs.
- Quellen: Jörns Dateien `neuron-reizleitung.html` (v1.0) und `parkinson-modell.html` (v2.1), im Chat hochgeladen, nicht im Repository. In einer neuen Sitzung neu hochladen lassen. Seine Texte wörtlich übernehmen.

## Entscheidungen von Jörn

- Vier PRs: 1 Neuron mit MS und Schlaganfall, 2 Synapse und Lupe als Schema mit Psyche und Schmerz, 3 Parkinson, 4 Export und AR.
- Zoom `#gehirn/neuron` startet an der primär-motorischen Rinde; allgemeine Nervenzelle (Form wie in der Datei), dazu Oligodendrozyt, Astrozyt, Kapillare.
- Längsschnitt wird das 3D-Modell mit seinen Reglern; Lupe (sechs Orte) und Wettlauf werden das Schema, Fragen kommen zu „Üben“. Reiternamen der Datei beibehalten, seine Hilfetexte nennen sie.
- Schema nur vom Neuron aus erreichbar.
- Schlaganfall im Gehirn auch am Neuron: gesund, bedroht, abgestorben.
- PR 2, Krankheitsbilder: Depression, Schizophrenie, Angststörung, bipolare Störung, Alkoholabhängigkeit, ADHS, Alzheimer-Demenz, Schmerz. Medikamente nach Wirkort: Sertralin, Venlafaxin, Mirtazapin, Haloperidol, Risperidon, Lorazepam, Lithium, Ibuprofen, Metamizol, Paracetamol, Morphin, Pregabalin, Lidocain, passende Mittel zu den drei weiteren. Lidocain an der Schmerzbahn, nicht an der Hirnzelle. Depression nicht als bloßer Serotoninmangel.
- PR 3: Parkinson-Modell ganz, auch der gehende Mensch.
- PR 4: Gehirn ganz oder im Schnitt, mit oder ohne Gefäße, und Neuron; AR mit leichter Fassung (Gehirn hat ca. 475.000 Dreiecke).
- Wasserzeichen der App bleibt. Executor darf bei größeren Schritten mitbauen.

## Beachten

- Schaufelrad der Datei neu zeichnen (gerade Schaufeln, abgeknickte Arme erinnern an verbotene Symbole). Kein Zufall bei Signalausfällen (Bildvergleich).
- Freier Platz für das Modell bei offener Karte: `neuron.js`, freier Bereich vor `camera.setViewOffset`.
- Zweite Fachperson: Zeitfenster Lyse/Thrombektomie, Blutdruckwerte, alle neuen Texte.
- Weiter offen: C2b Darm und Zotte (`pr-c.md`).
