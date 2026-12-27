/* ==========================================================================
   Skelett: Modelldaten aus Jörns Skelett-Datei (skelett-knochenarten.html, Version 2.0) erzeugen
   Kein Teil der App. Liest die eingebetteten Daten (Script-Elemente "m-skel" und "d-skel") und schreibt
     organe/skelett/skelett-daten.js  volle Auflösung für das Detailmodell (Daten übernommen, dazu die Schambeinfuge)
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

/* Schambeinfuge: fehlt in Jörns Datei (dort bleibt vorn zwischen den Schambeinen 1 cm frei) und wird hier ergänzt.
   Abgerundete Scheibe aus Faserknorpel; ihre Seiten stecken in den beiden Hüftbeinen. Maße in cm in den Koordinaten der Datei. */
const FUGE = { mitte: [0, -8.05, 88.75], halb: [1.05, 0.82, 1.95], ringe: 14, teile: 28 };
function schambeinfuge() {
  const P = [], I = [], n = FUGE.ringe, m = FUGE.teile, e = 0.5;   /* e < 1: kantiger als ein Ellipsoid */
  const pot = function (w) { return Math.sign(w) * Math.pow(Math.abs(w), e); };
  const knoten = function (a, b) {   /* a: 0..PI entlang x, b: rundum in y/z */
    P.push(FUGE.mitte[0] - FUGE.halb[0] * pot(Math.cos(a)), FUGE.mitte[1] + FUGE.halb[1] * pot(Math.sin(a)) * Math.cos(b), FUGE.mitte[2] + FUGE.halb[2] * pot(Math.sin(a)) * Math.sin(b));
  };
  knoten(0, 0);
  for (let i = 1; i < n; i++) for (let j = 0; j < m; j++) knoten(Math.PI * i / n, 2 * Math.PI * j / m);
  knoten(Math.PI, 0);
  const k = function (i, j) { return 1 + (i - 1) * m + j % m; }, ende = P.length / 3 - 1;
  for (let j = 0; j < m; j++) {
    I.push(0, k(1, j + 1), k(1, j), ende, k(n - 1, j), k(n - 1, j + 1));
    for (let i = 1; i < n - 1; i++) I.push(k(i, j), k(i, j + 1), k(i + 1, j), k(i, j + 1), k(i + 1, j + 1), k(i + 1, j));
  }
  return { P: P, I: I };
}
/* Teil an die Daten der Datei anhängen: Knoten (3 x 16 Bit, Raster lo..hi), Merker (1 Byte je Knoten), Dreiecke (16 Bit, je Teil ab 0) */
function anhaengen(meta, roh, def, t) {
  const nv = meta.nv, n = t.P.length / 3, io = nv * 7 + nv * 7 % 2, r2 = function (w) { return Math.round(w * 100) / 100; };
  const q = Buffer.from(new Uint16Array(t.P.map(function (w, i) { const j = i % 3; return Math.round((w - meta.lo[j]) / (meta.hi[j] - meta.lo[j]) * 65535); })).buffer);
  const spalte = function (j) { return t.P.filter(function (_, i) { return i % 3 === j; }); };
  const lo = [0, 1, 2].map(function (j) { return r2(Math.min.apply(null, spalte(j))); }), hi = [0, 1, 2].map(function (j) { return r2(Math.max.apply(null, spalte(j))); });
  meta.objs.push(Object.assign({}, def, { nv: n, ni: t.I.length, c: [0, 1, 2].map(function (j) { return r2((lo[j] + hi[j]) / 2); }), lo: lo, hi: hi }));
  meta.nv = nv + n;
  return Buffer.concat([roh.subarray(0, nv * 6), q, roh.subarray(nv * 6, nv * 7), Buffer.alloc(n), Buffer.alloc(meta.nv * 7 % 2), roh.subarray(io), Buffer.from(new Uint16Array(t.I).buffer)]);
}

(async function () {
  await MeshoptSimplifier.ready;
  const html = fs.readFileSync(process.argv[2], 'utf8');
  const meta = JSON.parse(html.match(/id="m-skel">([^<]*)</)[1]);
  const quelle = zlib.gunzipSync(Buffer.from(html.match(/id="d-skel">([^<]*)</)[1].replace(/\s/g, ''), 'base64'));
  const roh = anhaengen(meta, quelle, { id: 'schambeinfuge', name: 'Schambeinfuge (Symphysis pubica)', typ: 'knorpel', gruppe: 'Becken', mat: 'cart' }, schambeinfuge());
  const b64 = zlib.gzipSync(roh, { level: 9 }).toString('base64'), buf = roh.buffer.slice(roh.byteOffset, roh.byteOffset + roh.length);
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
