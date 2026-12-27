/* ==========================================================================
   Skelett: Modelldaten aus Jörns Skelett-Datei (skelett-knochenarten.html, Version 2.0) erzeugen
   Kein Teil der App. Liest die eingebetteten Daten (Script-Elemente "m-skel" und "d-skel") und schreibt
     organe/skelett/skelett-daten.js  volle Auflösung für das Detailmodell (Daten übernommen, dazu eigenes Hüftbein, Schambeinfuge und Stege)
     organe/skelett/skelett-form.js   leichte Fassung für den Körper (KOERPER_META, KOERPER_DATEN), je Knochen vereinfacht
   Aufruf: NODE_PATH=<ordner>/node_modules node tools/skelett/erzeugen.js <skelett-knochenarten.html>
   Braucht das npm-Paket meshoptimizer 0.22.0 (MIT, nur Werkzeug, nicht in der App).
   ========================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const { MeshoptSimplifier } = require('meshoptimizer');
const { hueftbein } = require('./becken.js');
const HUEFTE = 6500;   /* Dreiecke des Hüftbeins im Detailmodell (wie in der Datei) */
const ZIEL = path.join(__dirname, '..', '..', 'organe', 'skelett');
const ANTEIL = 0.34;   /* Anteil der Dreiecke, der im Körper bleibt */

/* Gruppe der Datei -> Struktur des Körpers (koerper.js, STRUKTUREN) */
const STRUKTUR = { 'Schädel': 'schaedel', 'Wirbelsaeule': 'wirbelsaeule', 'Brustkorb': 'brustkorb', 'Schultergürtel': 'armknochen', 'Arm': 'armknochen', 'Hand': 'armknochen',
  'Becken': 'becken', 'Bein': 'beinknochen', 'Fuß': 'beinknochen' };

/* Schambeinfuge: fehlt in Jörns Datei (dort bleibt vorn zwischen den Schambeinen 1 cm frei) und wird hier ergänzt.
   Abgerundete Scheibe aus Faserknorpel; ihre Seiten stecken in den beiden Hüftbeinen. Maße in cm in den Koordinaten der Datei. */
const FUGE = { mitte: [0, -8.05, 88.75], halb: [0.5, 0.72, 1.95], ringe: 14, teile: 28 };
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
/* Stege: In Jörns Datei schweben einzelne Teile eines Knochens frei (Gelenkfortsätze, Sitzbeinstachel, Außenknöchel, Steißbein, Zähne),
   kleiner Rollhügel und Höcker des 5. Mittelfußknochens hängen nur an einem dünnen Hals. Kurze Rohre, deren Enden im Knochen stecken, schließen diese Lücken. */
const FEST = {   /* [x, y, z, Radius] der linken Seite; rechts gespiegelt */
  oberschenkel: [[11, 0.35, 87.4, 0.45], [11.5, 0, 87.1, 0.85], [12.2, -0.5, 86.2, 1.1], [12.7, -0.9, 84.6, 0.95], [12.8, -1, 83, 0.5]],   /* kleiner Rollhügel */
  mittelfuss_5: [[13.4, -4.5, 1.8, 0.25], [13.05, -4.65, 1.9, 0.42], [12.6, -5, 2, 0.45], [12.4, -5.7, 2.1, 0.3]]
};
function rohr(pk) {
  const P = [], I = [], m = 16, L = [], d3 = function (a, b) { return [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; };
  const nor = function (a) { const l = Math.hypot(a[0], a[1], a[2]); return a.map(function (w) { return w / l; }); };
  const kr = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; };
  for (let i = 0; i < pk.length - 1; i++) for (let t = 0; t < 1; t += 0.25) {   /* Catmull-Rom */
    const a = pk[Math.max(0, i - 1)], b = pk[i], c = pk[i + 1], d = pk[Math.min(pk.length - 1, i + 2)];
    L.push(b.map(function (_, j) { return 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); }));
  }
  L.push(pk[pk.length - 1]);
  P.push(L[0][0], L[0][1], L[0][2]);
  L.forEach(function (p, i) {
    const t = nor(d3(L[Math.max(0, i - 1)], L[Math.min(L.length - 1, i + 1)])), u = nor(kr(Math.abs(t[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0], t)), v = kr(t, u);
    for (let j = 0; j < m; j++) { const w = 2 * Math.PI * j / m; for (let k = 0; k < 3; k++) P.push(p[k] + p[3] * (Math.cos(w) * u[k] + Math.sin(w) * v[k])); }
  });
  const z = L[L.length - 1]; P.push(z[0], z[1], z[2]);
  const k = function (i, j) { return 1 + i * m + j % m; }, n = L.length, ende = P.length / 3 - 1;
  for (let j = 0; j < m; j++) {
    I.push(0, k(0, j + 1), k(0, j), ende, k(n - 1, j), k(n - 1, j + 1));
    for (let i = 0; i < n - 1; i++) I.push(k(i, j), k(i, j + 1), k(i + 1, j), k(i, j + 1), k(i + 1, j + 1), k(i + 1, j));
  }
  return { P: P, I: I };
}
/* zusammenhängende Flächenstücke eines Teils: je Stück { k: Knoten, I: Dreiecke } */
function stuecke(P, I) {
  const n = P.length / 3, par = [], ort = new Map(), f = function (a) { while (par[a] !== a) a = par[a] = par[par[a]]; return a; };
  for (let i = 0; i < n; i++) { par.push(i); const s = [0, 1, 2].map(function (j) { return Math.round(P[i * 3 + j] * 1000); }).join(); if (ort.has(s)) par[f(i)] = f(ort.get(s)); else ort.set(s, i); }
  for (let i = 0; i < I.length; i += 3) { par[f(I[i])] = f(I[i + 1]); par[f(I[i + 1])] = f(I[i + 2]); }
  const M = new Map(), hol = function (i) { const w = f(i); if (!M.has(w)) M.set(w, { k: [], I: [] }); return M.get(w); };
  for (let i = 0; i < n; i++) hol(i).k.push([P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]);
  for (let i = 0; i < I.length; i++) hol(I[i - i % 3]).I.push([P[I[i] * 3], P[I[i] * 3 + 1], P[I[i] * 3 + 2]]);
  return Array.from(M.values()).sort(function (a, b) { return b.k.length - a.k.length; });
}
function innen(q, D) {   /* Umlaufzahl entlang +x */
  const y = q[1] + 1e-5, z = q[2] + 1e-5; let w = 0;
  for (let i = 0; i < D.length; i += 3) {
    const a = D[i], b = D[i + 1], c = D[i + 2], d = (b[1] - a[1]) * (c[2] - a[2]) - (c[1] - a[1]) * (b[2] - a[2]); if (Math.abs(d) < 1e-12) continue;
    const s = ((y - a[1]) * (c[2] - a[2]) - (c[1] - a[1]) * (z - a[2])) / d, t = ((b[1] - a[1]) * (z - a[2]) - (y - a[1]) * (b[2] - a[2])) / d;
    if (s >= 0 && t >= 0 && s + t <= 1 && a[0] + s * (b[0] - a[0]) + t * (c[0] - a[0]) > q[0]) w += Math.sign(d);
  }
  return w !== 0;
}
/* Gruppen von Stücken, die ineinander stecken; jede Gruppe außer der größten bekommt einen Steg zum nächsten Punkt der bereits verbundenen */
function stege(P, I) {
  const T = stuecke(P, I), R = []; let fest = [T[0]], offen = T.slice(1);
  const steckt = function (a, b) { return a.k.some(function (q) { return innen(q, b.I); }) || b.k.some(function (q) { return innen(q, a.I); }); };
  while (offen.length) {
    const i = offen.findIndex(function (s) { return fest.some(function (f) { return steckt(s, f); }); });
    if (i >= 0) { fest.push(offen.splice(i, 1)[0]); continue; }
    let best = null;
    offen.forEach(function (s, si) { fest.forEach(function (f) { s.k.forEach(function (a) { f.k.forEach(function (b) {
      const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (!best || d < best.d) best = { d: d, b: b, si: si }; }); }); }); });
    const s = offen.splice(best.si, 1)[0], lo = [0, 1, 2].map(function (j) { return Math.min.apply(null, s.k.map(function (q) { return q[j]; })); }), hi = [0, 1, 2].map(function (j) { return Math.max.apply(null, s.k.map(function (q) { return q[j]; })); });
    const c = lo.map(function (w, j) { return (w + hi[j]) / 2; }), r = 0.7 * Math.min(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, l = Math.hypot(best.b[0] - c[0], best.b[1] - c[1], best.b[2] - c[2]);
    const e = best.b.map(function (w, j) { return w + (w - c[j]) / l * 0.8 * r; });
    R.push({ weite: best.d, r: r, c: c, e: e }); fest.push(s);
  }
  return R;
}
/* Daten der Datei zerlegen und wieder zusammensetzen: Knoten (3 x 16 Bit, Raster lo..hi), Merker (1 Byte je Knoten), Dreiecke (16 Bit, je Teil ab 0) */
function zerlegen(meta, roh) {
  let v = 0, i = meta.nv * 7 + meta.nv * 7 % 2;
  return meta.objs.map(function (o) {
    const t = { def: o, q: Array.from({ length: o.nv * 3 }, function (_, k) { return roh.readUInt16LE(v * 6 + k * 2); }), f: Array.from(roh.subarray(meta.nv * 6 + v, meta.nv * 6 + v + o.nv)), I: Array.from({ length: o.ni }, function (_, k) { return roh.readUInt16LE(i + k * 2); }) };
    v += o.nv; i += o.ni * 2; return t;
  });
}
function anfuegen(meta, t, g) {
  const n = t.q.length / 3, r2 = function (w) { return Math.round(w * 100) / 100; }, o = t.def;
  g.P.forEach(function (w, i) { const j = i % 3; t.q.push(Math.max(0, Math.min(65535, Math.round((w - meta.lo[j]) / (meta.hi[j] - meta.lo[j]) * 65535)))); if (o.lo[j] > r2(w)) o.lo[j] = r2(w); if (o.hi[j] < r2(w)) o.hi[j] = r2(w); if (!j) t.f.push(0); });
  g.I.forEach(function (k) { t.I.push(n + k); }); o.nv = t.q.length / 3; o.ni = t.I.length;
}
function zusammensetzen(meta, T) {
  meta.objs = T.map(function (t) { return t.def; }); meta.nv = T.reduce(function (s, t) { return s + t.def.nv; }, 0);
  const u16 = function (k) { return Buffer.from(Uint16Array.from(T.flatMap(function (t) { return t[k]; })).buffer); };
  return Buffer.concat([u16('q'), Buffer.from(T.flatMap(function (t) { return t.f; })), Buffer.alloc(meta.nv * 7 % 2), u16('I')]);
}
/* Hüftbein der Datei durch die eigene Form ersetzen (becken.js), rechts gespiegelt */
function huefte(meta, t) {
  const g = hueftbein(), s = t.def.id.slice(-1) === 'r' ? -1 : 1, neu = new Map(), P = [], I = [];
  MeshoptSimplifier.simplify(Uint32Array.from(g.I), Float32Array.from(g.P), 3, HUEFTE * 3, 1, [])[0].forEach(function (v) {
    if (!neu.has(v)) { neu.set(v, P.length / 3); P.push(s * g.P[v * 3], g.P[v * 3 + 1], g.P[v * 3 + 2]); }
    I.push(neu.get(v));
  });
  if (s < 0) for (let i = 0; i < I.length; i += 3) { const a = I[i]; I[i] = I[i + 1]; I[i + 1] = a; }
  t.q = []; t.f = []; t.I = []; t.def.lo = [1e3, 1e3, 1e3]; t.def.hi = [-1e3, -1e3, -1e3];
  anfuegen(meta, t, { P: P, I: I });
}
function ergaenzen(meta, roh) {
  const T = zerlegen(meta, roh);
  T.forEach(function (t) { if (/^hueftbein_/.test(t.def.id)) huefte(meta, t); });
  const sp = [0, 1, 2].map(function (j) { return (meta.hi[j] - meta.lo[j]) / 65535; });
  T.forEach(function (t) {
    const f = FEST[t.def.id.slice(0, -2)], s = t.def.id.slice(-1) === 'r' ? -1 : 1, P = t.q.map(function (w, i) { return meta.lo[i % 3] + w * sp[i % 3]; }), S = stege(P, t.I);
    if (f) anfuegen(meta, t, rohr(f.map(function (p) { return [s * p[0], p[1], p[2], p[3]]; })));
    S.forEach(function (g) { anfuegen(meta, t, rohr([g.c.concat(g.r), g.e.concat(g.r)])); });
    if (f || S.length) console.log(t.def.id + ': ' + S.length + ' Stege' + (f ? ' und fester Steg' : '') + (S.length ? ', Lücke bis ' + Math.max.apply(null, S.map(function (g) { return g.weite; })).toFixed(2) + ' cm' : ''));
  });
  const t = { def: { id: 'schambeinfuge', name: 'Schambeinfuge (Symphysis pubica)', typ: 'knorpel', gruppe: 'Becken', mat: 'cart', nv: 0, ni: 0, c: FUGE.mitte, lo: FUGE.mitte.slice(), hi: FUGE.mitte.slice() }, q: [], f: [], I: [] };
  anfuegen(meta, t, schambeinfuge()); T.push(t);
  return zusammensetzen(meta, T);
}

(async function () {
  await MeshoptSimplifier.ready;
  const html = fs.readFileSync(process.argv[2], 'utf8');
  const meta = JSON.parse(html.match(/id="m-skel">([^<]*)</)[1]);
  const quelle = zlib.gunzipSync(Buffer.from(html.match(/id="d-skel">([^<]*)</)[1].replace(/\s/g, ''), 'base64'));
  const roh = ergaenzen(meta, quelle);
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
