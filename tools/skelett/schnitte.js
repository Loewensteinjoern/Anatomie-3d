/* ==========================================================================
   Knochenaufbau: Schnittmodelle aus Jörns Skelett-Datei (skelett-knochenarten.html, Version 2.0) erzeugen
   Kein Teil der App. Liest die eingebetteten Daten (Script-Elemente "m-lupe" und "d-lupe") und schreibt
     organe/skelett/knochen-daten.js  Form knochendaten: { meta, daten }
   Die Form der Modelle bleibt unverändert: gleiche Knoten, gleiche Dreiecke. Geändert ist nur die Ablage:
     - drei Teile, die in der Datei keine eigenen Dreiecke haben (Volkmann-Kanal, Kniescheibenband, Öffnung zur Nasenhöhle), stehen als letzte
       Dreiecke bei ihrem Nachbarn (meta: von = Nachbar, ab = erster Index), damit man sie einzeln anwählen kann,
     - Knoten in der Reihenfolge ihres ersten Gebrauchs, als Differenzen abgelegt (ein Drittel kleiner); ausgepackt in organe/skelett/knochen.js (Abschnitt 1).
   Aufruf: node tools/skelett/schnitte.js <skelett-knochenarten.html>
   ========================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const ZIEL = path.join(__dirname, '..', '..', 'organe', 'skelett', 'knochen-daten.js');
const ORDNUNG = ['roehre', 'osteon', 'platt', 'kurz', 'unregel', 'sesam', 'luft'];
/* Teil -> Nachbar und Bedingung am Schwerpunkt des Dreiecks (Modelleinheiten, x links, y hinten, z oben) */
const TEILE = {
  'osteon.volk': { von: 'gefaess', drin: (s) => s[0] < -0.215 },
  'sesam.band': { von: 'sehne', drin: (s) => s[2] < -2.2 },
  'luft.ostium': { von: 'schleim', drin: (s) => s[0] < -2.2 }
};

function lesen(html) {
  const meta = JSON.parse(html.match(/id="m-lupe">([^<]*)</)[1]), roh = zlib.gunzipSync(Buffer.from(html.match(/id="d-lupe">([^<]*)</)[1].replace(/\s/g, ''), 'base64'));
  const L = ORDNUNG.flatMap((s) => meta.scenes[s].layers.map((l) => ({ szene: s, l })));
  const nv = L.reduce((a, x) => a + x.l.nv, 0); let v = 0, i = nv * 6;
  L.forEach((x) => {
    x.q = Array.from({ length: x.l.nv * 3 }, (_, k) => roh.readInt16LE(v * 6 + k * 2)); v += x.l.nv;
    x.I = Array.from({ length: x.l.ni }, (_, k) => roh.readUInt16LE(i + k * 2)); i += x.l.ni * 2;
  });
  if (i !== roh.length) throw new Error('Länge der Daten passt nicht');
  return { meta, L };
}
function teilen(meta, L) {   /* Dreiecke eines Teils ans Ende des Nachbarn stellen */
  L.forEach((x) => {
    const T = TEILE[x.szene + '.' + x.l.id]; if (!T) return;
    if (x.l.nv) throw new Error(x.l.id + ' hat schon eigene Dreiecke');
    const w = L.find((y) => y.szene === x.szene && y.l.id === T.von), A = [], B = [];
    for (let k = 0; k < w.I.length; k += 3) {
      const d = w.I.slice(k, k + 3), s = [0, 1, 2].map((j) => d.reduce((a, n) => a + w.q[n * 3 + j], 0) / 3 * meta.scale);
      (T.drin(s) ? B : A).push(...d);
    }
    if (!A.length || !B.length) throw new Error('Teilung ' + x.l.id + ' ist leer');
    w.I = A.concat(B); x.l.von = T.von; x.l.ab = A.length;
    console.log(x.szene + '.' + x.l.id + ': ' + B.length / 3 + ' von ' + w.I.length / 3 + ' Dreiecken aus ' + T.von);
  });
}
/* Differenz als vorzeichenlose Zahl: 0, -1, 1, -2, 2 … -> 0, 1, 2, 3, 4 … (16 Bit) */
const falten = (d) => { d = ((d + 32768) & 65535) - 32768; return ((d << 1) ^ (d >> 15)) & 65535; };
function packen(L) {
  const P = [], D = [];
  L.forEach((x) => {
    const neu = new Map(), I = x.I.map((v) => { if (!neu.has(v)) neu.set(v, neu.size); return neu.get(v); }), R = [...neu.keys()];
    if (R.length !== x.l.nv) throw new Error(x.l.id + ': unbenutzte Knoten');
    for (let j = 0; j < 3; j++) { let a = 0; R.forEach((v) => { const w = x.q[v * 3 + j]; P.push(falten(w - a)); a = w; }); }
    let h = 0; I.forEach((k) => { D.push(h - k); if (k === h) h++; });   /* Abstand zum nächsten unbenutzten Knoten: 0 = neuer Knoten */
  });
  const W = P.concat(D), n = W.length, b = Buffer.alloc(n * 2);
  W.forEach((w, i) => { b[i] = w & 255; b[n + i] = w >> 8; });   /* erst alle unteren, dann alle oberen Bytes */
  return zlib.gzipSync(b, { level: 9 }).toString('base64');
}

const { meta, L } = lesen(fs.readFileSync(process.argv[2], 'utf8'));
teilen(meta, L);
const daten = packen(L), aus = { raster: meta.scale, ordnung: ORDNUNG, szenen: meta.scenes };
fs.writeFileSync(ZIEL,
  '/* Knochenaufbau - Schnittmodelle aus Jörns Skelett-Datei, erzeugt von tools/skelett/schnitte.js - nicht von Hand ändern, nicht lesen.\n' +
  '   Inhalt: gzip, base64; ausgepackt in organe/skelett/knochen.js (Abschnitt 1). */\n' +
  "Kern.form('knochendaten', { meta: " + JSON.stringify(aus) + ",\ndaten: '" + daten + "' });\n");
console.log('Daten: ' + daten.length + ' Zeichen, ' + L.reduce((a, x) => a + x.l.nv, 0) + ' Knoten, ' + L.reduce((a, x) => a + x.l.ni, 0) / 3 + ' Dreiecke');
