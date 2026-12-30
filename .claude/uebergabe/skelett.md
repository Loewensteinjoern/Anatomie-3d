# Übergabe: Bewegungsapparat (Stand PR 2 Knochenaufbau, Dezember 2026)

Vorlage: Jörns Datei `skelett-knochenarten.html` (nicht im Repository; Jörn lädt sie hoch). Texte dürfen wörtlich übernommen werden.

## Mit Jörn abgestimmt

- Je Schritt ein PR: 1 Skelett und 2 Knochenaufbau (`#skelett/knochen`) fertig; 3 Gelenke (13 Gelenke, Bewegungen, Schema, Gelenkfragen der Datei), 4 Muskel mit Sarkomer (keine Vorlage). Danach Krankheitsbilder, Medikamente, Export, AR.
- Hilfsagent (Executor) nur nach Rückfrage; PR 1 und 2 hat Claude allein gebaut.
- Im Körper sind die Arme um 11° nach außen gedreht, im Skelettmodell hängen sie.
- Freigegebene Texte: `docs/freigaben/skelett-1-texte.md`, `skelett-2-texte.md`.

## Technik

- Daten: `tools/skelett/erzeugen.js` (Becken, Fuge, Stege) und `schnitte.js` (Schnittmodelle); nicht durch die Vorlage ersetzen.
- Kamerafahrt als Vorbild für PR 3: `skelett.js` Abschnitt 4b (`MUSTER`, `fahrtAnlegen`, `rueckkehr`), Gegenseite `organ.laden/netze/start/wahl` in `knochen.js`.
- Wissensfragen: vier in `skelett.js`, acht in `knochen.js`, die Gelenkfragen folgen mit PR 3.

## Offen

- Das Lungenmodell zeigt weiter seine einfachen Rippen.
- Körper: Harnblase und Darm zu tief; nicht heben, Jörn baut sie in Blender neu.
- Ohne nachgeschlagene Quelle: Hilfekarten „Druckstellen“, „Knochenbruch“, bei „Belastung“ und „Umbau“ die Sätze zu Mobilisation und Reparatur.
- Auf echten Geräten testen: Ladezeit am Handy, AR des Körpers (USDZ ca. 18 MB).
