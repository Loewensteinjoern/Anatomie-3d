/* ==========================================================================
   Skelett: Modelldaten aus Jörns Skelett-Datei (skelett-knochenarten.html, Version 2.0) erzeugen
   Kein Teil der App. Liest die eingebetteten Daten (Script-Elemente "m-skel" und "d-skel") und schreibt
     organe/skelett/skelett-daten.js  volle Auflösung für das Detailmodell (Daten unverändert übernommen)
     organe/skelett/skelett-form.js   leichte Fassung für den Körper (KOERPER_META, KOERPER_DATEN), je Knochen vereinfacht
   Aufruf: NODE_PATH=<ordner>/node_modules node tools/skelett/erzeugen.js <skelett-knochenarten.html>
   Braucht das npm-Paket meshoptimizer 0.22.0 (MIT, nur Werkzeug, nicht in der App).
   ========================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const { MeshoptSimplifier } = require('meshoptimizer');
const ZIEL = path.join(__dirname, '..', '..', 'organe', 'skelett');
const ANTEIL = 0.34;   /* Anteil der Dreiecke, der im Körper bleibt */

/* Gruppe der Datei -> Struktur des Körpers (koerper.js, STRUKTUREN) */
const STRUKTUR = { 'Schädel': 'schaedel', 'Wirbelsaeule': 'wirbelsaeule', 'Brustkorb': 'brustkorb', 'Schultergürtel': 'armknochen', 'Arm': 'armknochen', 'Hand': 'armknochen',
  'Becken': 'becken', 'Bein': 'beinknochen', 'Fuß': 'beinknochen' };

(async function () {
  await MeshoptSimplifier.ready;
  const html = fs.readFileSync(process.argv[2], 'utf8');
  const meta = JSON.parse(html.match(/id="m-skel">([^<]*)</)[1]);
  const b64 = html.match(/id="d-skel">([^<]*)</)[1].replace(/\s/g, '');
  const roh = zlib.gunzipSync(Buffer.from(b64, 'base64')), buf = roh.buffer.slice(roh.byteOffset, roh.byteOffset + roh.length);
  fs.writeFileSync(path.join(ZIEL, 'skelett-daten.js'),
    '/* Skelett - Modelldaten (volle Auflösung) aus Jörns Skelett-Datei, erzeugt von tools/skelett/erzeugen.js - nicht von Hand ändern, nicht lesen.\n' +
    '   Inhalt: gzip, base64; ausgepackt von Kern.Formen.skelett.entpacken (organe/skelett/skelett-form.js). */\n' +
    "Kern.form('skelettdaten', { meta: " + JSON.stringify(meta) + ",\ndaten: '" + b64 + "' });\n");

  /* Körperfassung */
  const nv = meta.nv, q = new Uint16Array(buf, 0, nv * 3);
  let io = nv * 7; io += io % 2;
  const alle = new Uint16Array(buf, io), teile = {}, sp = [0, 1, 2].map(function (j) { return (meta.hi[j] - meta.lo[j]) / 65535; });
  let vb = 0, ib = 0, vorher = 0, nachher = 0;
  meta.objs.forEach(function (o) {
    const P = new Float32Array(o.nv * 3), I = new Uint32Array(alle.subarray(ib, ib + o.ni));
    for (let i = 0; i < o.nv; i++) for (let j = 0; j < 3; j++) P[i * 3 + j] = q[(vb + i) * 3 + j] * sp[j];
    const J = MeshoptSimplifier.simplify(I, P, 3, Math.max(60, Math.round(o.ni / 3 * ANTEIL)) * 3, 0.06, [])[0];
    vorher += I.length / 3; nachher += J.length / 3;
    const arm = /^(oberarm|speiche|elle|handwurzel|mittelhand|finger)_/.test(o.id) ? o.id.slice(-1) : '';
    const s = STRUKTUR[o.gruppe]; if (!s) throw new Error('Gruppe ' + o.gruppe);
    const k = [s, o.mat === 'bone' ? (o.id === 'schaedel' ? 'schaedel' : 'knochen') : 'knorpel', arm].join('|');
    const t = teile[k] = teile[k] || { P: [], I: [] }, neu = new Map();
    J.forEach(function (v) {
      if (!neu.has(v)) { neu.set(v, t.P.length / 3); for (let j = 0; j < 3; j++) t.P.push(q[(vb + v) * 3 + j]); }
      t.I.push(neu.get(v));
    });
    vb += o.nv; ib += o.ni;
  });
  const km = { lo: meta.lo, hi: meta.hi, teile: [] }, bl = [];
  Object.keys(teile).forEach(function (k) {
    const t = teile[k], a = k.split('|');
    if (t.P.length / 3 > 65535) throw new Error('zu viele Knoten: ' + k);
    km.teile.push({ sid: a[0], mat: a[1], arm: a[2], nv: t.P.length / 3, ni: t.I.length });
    bl.push(Buffer.from(new Uint16Array(t.P).buffer), Buffer.from(new Uint16Array(t.I).buffer));
  });
  const daten = zlib.gzipSync(Buffer.concat(bl), { level: 9 }).toString('base64');
  const datei = path.join(ZIEL, 'skelett-form.js'), alt = fs.readFileSync(datei, 'utf8');
  const neuText = alt.replace(/(var KOERPER_META = )[^\n]*(;\n)/, function (_, a, b) { return a + JSON.stringify(km) + b; }).replace(/(var KOERPER_DATEN = ')[^']*(';)/, function (_, a, b) { return a + daten + b; });
  if (neuText.indexOf(daten) < 0) throw new Error('KOERPER_DATEN in skelett-form.js nicht gefunden');
  fs.writeFileSync(datei, neuText);
  console.log('Daten: ' + b64.length + ' Zeichen, ' + meta.objs.length + ' Teile; Körper: ' + daten.length + ' Zeichen, ' + nachher + ' von ' + vorher + ' Dreiecken');
})().catch(function (e) { console.error(e); process.exit(1); });
