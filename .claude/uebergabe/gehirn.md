# Übergabe: Gehirn mit Neuron und Synapse (Stand 28. Dezember 2026)

- Gehirn (`#gehirn`, PR #58) ist in `main`. Neue Fassung von Jörns Datei: `tools/gehirn/erzeugen.js`; Texte am Anfang von `gehirn.js`.
- PR 1 (Neuron, `#gehirn/neuron`, #59 bis #61) ist in `main`. PR 2 (Schema mit Lupe, Wirkort, Schmerzbahn, Fragen) (#62, Signal an der Synapse #63) ist in `main`; Aufbau: `docs/dateien.md`, Abschnitt `neuron-schema.js`. Texte: `docs/freigaben/neuron-1-texte.md`, `neuron-2-texte.md`.
- PR 3 (Parkinson, `#gehirn/parkinson`, Reiter „Krankheiten“) gebaut; Aufbau: `docs/dateien.md`, Texte: `docs/freigaben/parkinson-texte.md`. Als Nächstes PR 3b: Parkinson im 3D-Gehirn (Substantia nigra wird blasser, Weg zum Striatum leuchtet); vorher Einzelheiten fragen.
- Neue Daten in `organe/gehirn/` ablegen, nicht in `core/szenarien.js`: dann genügt die Auswahl aus `tools/betroffen.js` statt des vollen Laufs.
- Quellen: Jörns Dateien `neuron-reizleitung.html` (v1.0) und `parkinson-modell.html` (v2.1), nicht im Repository; bei Bedarf neu hochladen lassen. Seine Texte wörtlich übernehmen.

## Entscheidungen von Jörn

- Vier PRs: 1 Neuron mit MS und Schlaganfall, 2 Synapse und Lupe als Schema mit Psyche und Schmerz, 3 Parkinson, 4 Export und AR.
- Zoom `#gehirn/neuron` startet an der primär-motorischen Rinde; allgemeine Nervenzelle (Form wie in der Datei), dazu Oligodendrozyt, Astrozyt, Kapillare.
- Schema nur vom Neuron aus erreichbar.
- Schlaganfall im Gehirn auch am Neuron: gesund, bedroht, abgestorben.
- Schema am PC unter der verkleinerten Zelle, am Handy an deren Stelle; die 3D-Zelle bleibt bei Psyche, Sucht, Demenz und Schmerz unverändert. Depression nicht als bloßer Serotoninmangel.
- Parkinson: eigene Ansicht, Leisten dunkel, Grafiken hell.
- PR 4: Gehirn ganz oder im Schnitt, mit oder ohne Gefäße, und Neuron; AR mit leichter Fassung (Gehirn hat ca. 475.000 Dreiecke).
- Wasserzeichen der App bleibt. Executor darf bei größeren Schritten mitbauen.

## Beachten

- Keine abgeknickten Arme an Rädern (erinnern an verbotene Symbole). Kein Zufall (Bildvergleich).
- Freier Platz für das Modell bei offener Karte: `neuron.js`, freier Bereich vor `camera.setViewOffset`.
- Zweite Fachperson: Zeitfenster Lyse/Thrombektomie, Blutdruckwerte, alle Texte aus `neuron-2-texte.md` (Prüfstand dort in Abschnitt F).
- Weiter offen: C2b Darm und Zotte (`pr-c.md`).
