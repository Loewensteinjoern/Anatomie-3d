# Plan: AR auf Pico-Brillen (Test, dann Ausbau)

Stand: Dezember 2026. Noch nichts gebaut. Der Test wartet auf die Brillen (frühestens Januar 2027 verfügbar).

## Ziel

Die Anatomie-App läuft auf einer Pico-Brille in Augmented Reality: Organe erscheinen direkt am Körper einer Person, die Klasse sieht das Bild der Brille über einen Beamer. Am Ende möglichst als APK.

## Vorgehen

Erst ein kleiner Test, der volle Ausbau erst, wenn die Organe fertig sind. Der Test zeigt früh, ob Bildrate, Bedienung und Platzierung taugen; neue Organe kommen später über denselben AR-Baustein mit.

- [ ] Vorab klären: offene Fragen unten
- [ ] Test: eigene kleine Testseite, nur mit dem Körper-Atlas; die bestehende App bleibt unverändert
  - Start ohne Flächenerkennung, das Modell steht vor der Person mit der Brille
  - mit den Controllern greifen, verschieben, drehen, skalieren
  - einzelne Organsysteme ein- und ausblenden
  - Aufruf über die Adresse im Pico-Browser, keine APK nötig
- [ ] Auf der Brille prüfen: startet AR, Bildrate, Lesbarkeit, Genauigkeit und Halt der Platzierung am Körper, zeigt die Übertragung zum Beamer auch die echte Umgebung
- [ ] Danach entscheiden: Ausbau in `core/ar.js` für alle Organe, Bedienung, APK

## Befunde

Am Code geprüft:

- `core/ar.js` startet `immersive-ar` mit `hit-test` als Pflicht (`requiredFeatures`); fehlt die Flächenerkennung im Browser der Brille, startet AR nicht. Für die Brille nur `optionalFeatures`, mit Platzierung vor der Person als Ersatz.
- Die AR-Knöpfe liegen als HTML über dem Kamerabild (`dom-overlay`, für das Handy gemacht). Für die Brille ist eine Bedienung mit Controllern oder Händen in der 3D-Szene neu zu bauen.

Aus einer Internetsuche (Dezember 2026), nicht auf einem Gerät geprüft:

- Pico nennt für die Pico 4 Ultra WebXR mit Mixed Reality und Handeingabe im eigenen Browser (https://developer.picoxr.com/pico4-ultra/). Flächenerkennung ist nicht bestätigt.
- Die Neo3 zeigt die Umgebung laut einem Blog nur in Schwarz-Weiß.
- APK: für Pico keine bestätigte Anleitung gefunden. Eine einfache App-Hülle (WebView) reicht voraussichtlich nicht, weil WebXR darin meist nicht läuft. Vor dem Ausbau neu recherchieren.

## Grenzen

- Organe am Körper: von Hand platzieren, die Person steht still. Automatisches Mitgehen mit der Person ist schwierig und ungewiss, nicht Teil des Tests.
- Die Organe sind stilisiert (das Gehirn nach Jörns eigenem 3D-Modell genauer): Lage und Größenverhältnisse, nicht die genaue Anatomie der Person.

## Offene Fragen an Jörn

1. Welches Pico-Modell genau?
2. Beamer: zeigt er das Bild der Brille (Annahme), oder soll er die Organe direkt auf den Körper strahlen? Das Zweite ginge ohne Brille und wäre ein eigener Weg.
3. Zeitpunkt: vor oder nach dem nächsten Organ (Empfehlung: nach C2b, sobald die Brillen da sind)?
