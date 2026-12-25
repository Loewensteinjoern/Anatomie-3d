/* ==========================================================================
   Gehirn: Modelldaten aus Jörns Gehirn-Datei (gehirn-3d.html, Version 3.0) erzeugen
   Kein Teil der App. Liest die eingebetteten Daten (Script-Element "daten") und schreibt
     organe/gehirn/gehirn-daten.js  volle Aufloesung fuer das Detailmodell (verlustfrei)
     organe/gehirn/gehirn-form.js   leichte Fassung fuer den Koerper (weniger Dreiecke, ohne Schnittflaechen)
   Die Knoten werden nur umsortiert (kleinere Datei), keine Werte veraendert; am Ende wird das
   nachgerechnet (Dreiecke mit allen Werten sind vorher und nachher gleich).
   Aufruf: NODE_PATH=<ordner>/node_modules node tools/gehirn/erzeugen.js <gehirn-3d.html>
   Braucht das npm-Paket meshoptimizer 0.22.0 (MIT, nur Werkzeug, nicht in der App).
   ========================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto');
const { MeshoptEncoder, MeshoptSimplifier } = require('meshoptimizer');
const ZIEL = path.join(__dirname, '..', '..', 'organe', 'gehirn');
const DREIECKE_KOERPER = 48000;

(async function () {
  await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
  MeshoptSimplifier.useExperimentalFeatures = true;   /* fuer simplifyWithAttributes (Farben beachten) */
  const html = fs.readFileSync(process.argv[2], 'utf8');
  const roh = zlib.gunzipSync(Buffer.from(html.match(/id="daten">([^<]*)</)[1].replace(/\s/g, ''), 'base64'));
  const n0 = roh.readUInt32LE(0), M = JSON.parse(roh.slice(4, 4 + n0).toString('utf8')), B = 4 + n0;
  const hol = function (a, T) { return new T(roh.buffer.slice(roh.byteOffset + B + a[0], roh.byteOffset + B + a[0] + a[1])); };

  /* ---- Bloecke ---- */
  const bloecke = []; let pos = 0;
  const dazu = function (b) { b = Buffer.from(b.buffer, b.byteOffset, b.byteLength); bloecke.push(b); const r = [pos, b.length]; pos += b.length; return r; };
  /* Differenzen je Komponente, vorzeichenlos gefaltet; 16 Bit: erst alle niederen, dann alle hohen Bytes */
  const diff = function (A, k) {
    const w = A.BYTES_PER_ELEMENT, N = A.length, o = Buffer.alloc(N * w); let c = 0;
    for (let q = 0; q < k; q++) {
      let p = 0;
      for (let i = q; i < N; i += k, c++) {
        let d = A[i] - p; p = A[i];
        if (w === 2) { d = d << 16 >> 16; d = ((d << 1) ^ (d >> 15)) & 65535; o[c] = d & 255; o[N + c] = d >> 8; }
        else { d = d << 24 >> 24; o[c] = ((d << 1) ^ (d >> 7)) & 255; }
      }
    }
    return o;
  };
  /* Index: Abstand zum bisher hoechsten Knoten + 1 (nach dem Umsortieren meist klein) */
  const idxDiff = function (I) {
    const N = I.length, o = Buffer.alloc(N * 2); let hoch = 0;
    for (let i = 0; i < N; i++) { const d = hoch - I[i]; if (d < 0) throw new Error('Reihenfolge'); o[i] = d & 255; o[N + i] = d >> 8; if (I[i] === hoch) hoch++; }
    return o;
  };
  const ordne = function (I, n) {
    const J = new Uint32Array(I), r = MeshoptEncoder.reorderMesh(J, true, true), map = r[0];
    if (r[1] !== n) throw new Error('Knoten ohne Dreieck: ' + (n - r[1]));
    return { idx: J, map: map };
  };
  const um = function (A, k, map) { const o = new A.constructor(A.length); for (let i = 0; i < map.length; i++) for (let q = 0; q < k; q++) o[map[i] * k + q] = A[i * k + q]; return o; };
  const summe = function (I, felder) {   /* Pruefsumme ueber alle Dreiecke (reihenfolgeunabhaengig, Anfangsecke egal) */
    const z = [];
    for (let i = 0; i < I.length; i += 3) {
      const e = [0, 1, 2].map(function (q) { return felder.map(function (f) { return Array.prototype.slice.call(f[0], I[i + q] * f[1], (I[i + q] + 1) * f[1]).join(','); }).join(';'); });
      const m = e.indexOf(e.slice().sort()[0]); z.push(e[m] + '|' + e[(m + 1) % 3] + '|' + e[(m + 2) % 3]);
    }
    return crypto.createHash('sha256').update(z.sort().join('\n')).digest('hex');
  };
  const teil = function (p, extra) {
    const F = [['pos', Int16Array, 3], ['nor', Int8Array, 3]].concat(extra), A = {}, o = { n: p.n };
    if (p.idx32) throw new Error('32-Bit-Index');
    /* nor steht im Original vorzeichenbehaftet, nat vorzeichenlos */
    F.forEach(function (f) { A[f[0]] = hol(p[f[0]], f[1]); });
    const I = hol(p.idx, Uint16Array), r = ordne(I, p.n), vor = [], nach = [];
    F.forEach(function (f) { const u = um(A[f[0]], f[2], r.map); vor.push([A[f[0]], f[2]]); nach.push([u, f[2]]); o[f[0]] = dazu(f[2] === 3 ? diff(u, 3) : u); });
    if (summe(I, vor) !== summe(r.idx, nach)) throw new Error('Umsortieren hat Werte veraendert');
    o.idx = dazu(idxDiff(r.idx));
    return o;
  };
  const U = Uint8Array;
  const neu = {
    scale: M.scale, areas: M.areas, palette: M.palette, arteries: M.arteries, graph: M.graph,
    pieces: M.pieces.map(function (p) { return Object.assign({ key: p.key, part: p.part, side: p.side }, teil(p, [['nat', U, 3], ['lobe', U, 1], ['area', U, 1], ['terr', U, 1], ['flags', U, 1], ['dep', U, 1]])); }),
    inner: M.inner.map(function (p) { return Object.assign({ name: p.name }, teil(p, [])); })
  };
  neu.volume = { shape: M.volume.shape, origin: M.volume.origin, vs: M.volume.vs, data: dazu(hol(M.volume.data, U)) };
  neu.volT = dazu(hol(M.volT, U));
  const pack = function (meta, bl) {
    const j = Buffer.from(JSON.stringify(meta), 'utf8'), l = Buffer.alloc(4); l.writeUInt32LE(j.length, 0);
    return zlib.gzipSync(Buffer.concat([l, j].concat(bl)), { level: 9 }).toString('base64');
  };
  const daten = pack(neu, bloecke);
  fs.writeFileSync(path.join(ZIEL, 'gehirn-daten.js'),
    '/* Gehirn - Modelldaten (volle Aufloesung) aus Jörns Gehirn-Datei, erzeugt von tools/gehirn/erzeugen.js - nicht von Hand aendern, nicht lesen.\n' +
    '   Inhalt: gzip, base64; ausgepackt von Kern.Formen.gehirn.entpacken (organe/gehirn/gehirn-form.js). */\n' +
    "Kern.form('gehirndaten', { daten: '" + daten + "' });\n");

  /* ---- Koerperfassung: Teile an gleichen Punkten verschweissen, Schnittflaechen weglassen, vereinfachen ---- */
  const punkt = new Map(), P = [], C = [], T = [];
  M.pieces.forEach(function (p) {
    const po = hol(p.pos, Int16Array), na = hol(p.nat, U), fl = hol(p.flags, U), I = hol(p.idx, Uint16Array), lok = new Int32Array(p.n).fill(-1);
    const kn = function (v) {
      if (lok[v] >= 0) return lok[v];
      const k = po[v * 3] + ',' + po[v * 3 + 1] + ',' + po[v * 3 + 2];
      let i = punkt.get(k);
      if (i === undefined) { i = P.length / 3; punkt.set(k, i); P.push(po[v * 3], po[v * 3 + 1], po[v * 3 + 2]); C.push(na[v * 3], na[v * 3 + 1], na[v * 3 + 2]); }
      else if (!(fl[v] & 1)) { C[i * 3] = na[v * 3]; C[i * 3 + 1] = na[v * 3 + 1]; C[i * 3 + 2] = na[v * 3 + 2]; }
      return (lok[v] = i);
    };
    for (let i = 0; i < I.length; i += 3) {
      if (fl[I[i]] & 1 && fl[I[i + 1]] & 1 && fl[I[i + 2]] & 1) continue;
      const a = kn(I[i]), b = kn(I[i + 1]), c = kn(I[i + 2]);
      if (a !== b && b !== c && a !== c) T.push(a, b, c);
    }
  });
  const farbe = new Float32Array(C.map(function (c) { return c / 255; }));
  const s = MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(T), new Float32Array(P), 3, farbe, 3, [0.4, 0.4, 0.4], null, DREIECKE_KOERPER * 3, 1, []);
  const J = s[0], ben = new Int32Array(P.length / 3).fill(-1); let m = 0;
  for (let i = 0; i < J.length; i++) { if (ben[J[i]] < 0) ben[J[i]] = m++; J[i] = ben[J[i]]; }
  const p2 = new Int16Array(m * 3), c2 = new Uint8Array(m * 3);
  for (let v = 0; v < ben.length; v++) if (ben[v] >= 0) for (let q = 0; q < 3; q++) { p2[ben[v] * 3 + q] = P[v * 3 + q]; c2[ben[v] * 3 + q] = C[v * 3 + q]; }
  const r = ordne(J, m);
  bloecke.length = 0; pos = 0;
  const leicht = { scale: M.scale, n: m, pos: dazu(diff(um(p2, 3, r.map), 3)), nat: dazu(diff(um(c2, 3, r.map), 3)), idx: dazu(idxDiff(r.idx)), idx32: m > 65535 };
  /* Arterien: ohne die tiefen Aeste (im Koerper nicht zu sehen), jeder zweite Punkt */
  leicht.arterien = M.arteries.filter(function (a) { return a.kind !== 'tief'; }).map(function (a) {
    const f = function (_, i) { return i % 2 === 0 || i === a.pts.length - 1; };
    return { id: a.id, pts: a.pts.filter(f).map(function (q) { return q.map(function (x) { return Math.round(x * 10) / 10; }); }), r: a.pts.map(function (_, i) { return a.r[Math.min(i, a.r.length - 1)]; }).filter(f) };
  });
  const form = pack(leicht, bloecke), datei = path.join(ZIEL, 'gehirn-form.js'), alt = fs.readFileSync(datei, 'utf8');
  const neuText = alt.replace(/(var KOERPER_DATEN = ')[^']*(';)/, function (_, a, b) { return a + form + b; });
  if (neuText.indexOf(form) < 0) throw new Error('KOERPER_DATEN in gehirn-form.js nicht gefunden');
  fs.writeFileSync(datei, neuText);
  console.log('Daten: ' + daten.length + ' Zeichen; Koerper: ' + form.length + ' Zeichen, ' + J.length / 3 + ' Dreiecke, ' + m + ' Knoten, Fehler ' + s[1].toFixed(5) + ' (von ' + T.length / 3 + ' Dreiecken)');
})().catch(function (e) { console.error(e); process.exit(1); });
