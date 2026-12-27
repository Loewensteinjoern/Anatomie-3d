# Übergabe: Bewegungsapparat (Stand PR 1 Skelett, Dezember 2026)

Vorlage: Jörns Datei `skelett-knochenarten.html` (liegt nicht im Repository; Jörn lädt sie im Chat hoch). Von Claude ohne fremde Vorlage erstellt, Texte dürfen wörtlich übernommen werden.

## Mit Jörn abgestimmt

- Je Schritt ein PR: 1 Skelett (`#skelett`), 2 Knochenaufbau als Zoomstufe (`#skelett/knochen`, 7 Schnittmodelle, Lupen-Texte und Aufbau-Fragen der Datei), 3 Gelenke (13 Gelenke, Bewegungen, Schema, Gelenkfragen der Datei), 4 Muskel mit Sarkomer (keine Vorlage). Danach Krankheitsbilder, Medikamente, Export, AR.
- Hilfsagent (Executor) nur nach Rückfrage; PR 1 hat Claude allein gebaut.
- Das genaue Skelett steht auch im Körper; dort sind die Arme um 11° nach außen gedreht, im Skelettmodell hängen sie.
- Freigegebene Texte: `docs/freigaben/skelett-1-texte.md`.

## Technik

- Daten erzeugen: `tools/skelett/erzeugen.js`. 
- `skelett.js`: Felder `lupe` und `ex` der Knochenarten sind für PR 2 schon da; Wissensfragen (`MCQ`) nur vier von zwölf.
- Körper: `skelettBauen`, `skelettStellen` (Arme und Schädel bei der Kamerafahrt), Rückenmark folgt dem Wirbelkanal, Hülle an Kopf, Händen, Schulterblättern, Beinen und Füßen angepasst.

## Offen

- Das Lungenmodell zeigt weiter seine einfachen Rippen (kleiner Formsprung bei der Fahrt).
- Darm und Oberschenkelkopf überschneiden sich im Körper bis ca. 2 cm.
- Hilfekarten „Druckstellen“ und „Knochenbruch“ aus Fachwissen ohne Quelle.
- Auf echten Geräten testen: Ladezeit am Handy, AR des Körpers (USDZ ca. 16 MB).
