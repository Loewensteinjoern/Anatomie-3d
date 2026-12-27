/* ==========================================================================
   Hüftbein (links) als eigene Form: breite, gewölbte Beckenschaufel, Hüftpfanne, flaches Schambein, Sitzbein mit Höcker und Stachel, ovales Hüftloch.
   Ersetzt in tools/skelett/erzeugen.js das Hüftbein aus Jörns Datei (dort schmale Schaufel und Äste aus runden Stäben). Kein Teil der App.
   Von Claude nach allgemeinen anatomischen Merkmalen modelliert, keine fremde Vorlage nachgezeichnet.
   Koordinaten der Datei: cm, x = links, y = hinten, z = oben. Aufbau: Kugeln entlang von Flächen und Bögen -> Abstandsfeld -> geglättet -> Oberfläche (Surface Nets).
   ========================================================================== */
'use strict';
const KOPF = [8.8, -2.6, 92.5], PFANNE = 2.68, SCHALE = 3.35;   /* Mitte des Oberschenkelkopfs (Radius 2,4), Pfanne innen und außen */
const H = 0.2, LO = [-0.2, -10, 81.6], HI = [16.2, 10.2, 108];

const misch = function (a, b, t) { return a.map(function (w, i) { return w + (b[i] - w) * t; }); };
/* Catmull-Rom durch die Punkte, t = 0..1 */
function bogen(P, t) {
  const n = P.length - 1, x = Math.min(n - 1e-9, Math.max(0, t * n)), i = Math.floor(x), u = x - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)];
  return b.map(function (_, j) { return 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u); });
}
const glatt = function (a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function hueftbein() {
  const N = [0, 1, 2].map(function (j) { return Math.ceil((HI[j] - LO[j]) / H) + 1; }), n = N[0] * N[1] * N[2], F = new Float32Array(n).fill(1.2);
  const ix = function (i, j, k) { return i + N[0] * (j + N[1] * k); };
  const kugel = function (p) {   /* [x, y, z, r] */
    const r = p[3] + 1.2, a = [], b = [];
    for (let j = 0; j < 3; j++) { a.push(Math.max(0, Math.ceil((p[j] - r - LO[j]) / H))); b.push(Math.min(N[j] - 1, Math.floor((p[j] + r - LO[j]) / H))); }
    for (let k = a[2]; k <= b[2]; k++) for (let j = a[1]; j <= b[1]; j++) for (let i = a[0]; i <= b[0]; i++) {
      const d = Math.hypot(LO[0] + i * H - p[0], LO[1] + j * H - p[1], LO[2] + k * H - p[2]) - p[3], q = ix(i, j, k); if (d < F[q]) F[q] = d;
    }
  };
  const ast = function (P) { for (let i = 0; i <= 60; i++) kugel(bogen(P, i / 60)); };
  const flaeche = function (A, B, r, woelbung, nu, nv) {
    for (let i = 0; i <= nu; i++) { const u = i / nu, a = bogen(A, u), b = bogen(B, u); for (let j = 0; j <= nv; j++) { const v = j / nv, p = misch(a, b, v), w = woelbung ? woelbung(u, v) : [0, 0, 0]; kugel([p[0] + w[0], p[1] + w[1], p[2] + w[2], r(u, v)]); } }
  };
  /* Beckenschaufel: von der Bogenlinie (unten) bis zum Beckenkamm, innen ausgehöhlt */
  const GRUND = [[9.9, -5.9, 95], [8.6, -4, 95.7], [7.3, -1.2, 96.2], [6.6, 1.9, 96.3], [5.4, 5.1, 95.4]];
  const KAMM = [[11.9, -7, 99.5], [13.3, -5, 102.7], [13.5, -2.3, 105.5], [11.4, 0.9, 106.6], [8, 4.5, 104.6], [5.2, 7.8, 99.2]];
  flaeche(GRUND, KAMM, function (u, v) {
    const mitte = 0.3 + 0.35 * glatt(0.62, 0.85, u);
    return Math.max(mitte, 0.85 - 0.85 * glatt(0, 0.4, v), 0.62 * glatt(0.8, 1, v));
  }, function (u, v) { const w = 1.35 * 4 * v * (1 - v) * (1 - 0.75 * glatt(0.6, 0.95, u)); return [0.72 * w, 0.42 * w, -0.55 * w]; }, 110, 80);
  kugel([11.9, -7, 99.4, 0.78]);                                       /* vorderer oberer Darmbeinstachel */
  ast([[9.6, -5.4, 95.4, 1], [10.2, -6.6, 95.9, 0.8]]);                /* vorderer unterer Darmbeinstachel */
  ast([[8.6, -3.6, 95.4, 1.5], [7.6, -0.6, 95.2, 1.5], [7.3, 1, 93.4, 1.35], [7.4, 1, 91.2, 1.45]]);   /* hinterer Pfeiler */
  kugel(KOPF.concat(SCHALE));
  /* Schambein */
  ast([[6.8, -4.9, 92.6, 1.2], [4.9, -6.9, 91.5, 0.85], [3, -8, 90.7, 0.8], [1.3, -8.1, 90.3, 0.72]]);
  flaeche([[0.9, -8, 90.2], [0.9, -7.95, 88.6], [1.1, -7.7, 87.1]], [[3.1, -7.8, 90.3], [2.4, -7.6, 88.6], [2.5, -7.3, 87.2]], function (u, v) { return 0.78 - 0.2 * v; }, null, 24, 16);
  flaeche([[1.5, -7.6, 86.9], [2.9, -5.7, 84.7], [4.5, -2.7, 83.5], [6, 0.2, 83.6]], [[2.7, -7.3, 87.6], [3.8, -5.3, 85.8], [5, -2.6, 84.7], [6.2, 0, 85.2]], function () { return 0.5; }, null, 50, 12);
  /* Sitzbein mit Höcker und Stachel */
  ast([[7.5, 0.3, 91.4, 1.6], [7, 1.3, 88.4, 1.4], [6.6, 1.5, 86, 1.5], [6.3, 1.1, 84.3, 1.4]]);
  ast([[7, 1.6, 91.2, 0.95], [6, 3, 90.7, 0.55], [5.4, 3.8, 90.4, 0.32]]);
  /* Glätten: weiche Übergänge zwischen den Teilen */
  const kern = [0.06, 0.24, 0.4, 0.24, 0.06];
  const G = [F, new Float32Array(n)], schritt = [1, N[0], N[0] * N[1]];
  for (let runde = 0; runde < 2; runde++) for (let a = 0; a < 3; a++) {
    const Q = G[0], Z = G[1], s = schritt[a];
    for (let k = 0; k < N[2]; k++) for (let j = 0; j < N[1]; j++) for (let i = 0; i < N[0]; i++) {
      const q = ix(i, j, k), p = [i, j, k][a]; let w = 0;
      if (p < 2 || p > N[a] - 3) w = Q[q]; else for (let m = -2; m <= 2; m++) w += kern[m + 2] * Q[q + m * s];
      Z[q] = w;
    }
    G.reverse();
  }
  /* Hüftpfanne ausschneiden (öffnet sich nach außen, vorn und unten) und die Schambeinfläche an der Fuge gerade abschneiden */
  const W = G[0], ax = [0.8, -0.34, -0.49], l = Math.hypot(ax[0], ax[1], ax[2]);
  for (let k = 0; k < N[2]; k++) for (let j = 0; j < N[1]; j++) for (let i = 0; i < N[0]; i++) {
    const x = LO[0] + i * H, y = LO[1] + j * H, z = LO[2] + k * H, q = ix(i, j, k), dx = x - KOPF[0], dy = y - KOPF[1], dz = z - KOPF[2], r = Math.hypot(dx, dy, dz), t = (dx * ax[0] + dy * ax[1] + dz * ax[2]) / l;
    const offen = r < SCHALE + 1 ? Math.min(t - 0.75, SCHALE + 0.45 - r) : -1;   /* Rand der Pfanne */
    W[q] = Math.max(W[q], PFANNE - r, offen, 0.32 - x);
  }
  return netz(W, N, ix);
}
/* Surface Nets: je Zelle mit Vorzeichenwechsel ein Knoten, je Kante mit Wechsel ein Viereck */
function netz(W, N, ix) {
  const P = [], I = [], K = new Int32Array(W.length).fill(-1);
  for (let k = 0; k < N[2] - 1; k++) for (let j = 0; j < N[1] - 1; j++) for (let i = 0; i < N[0] - 1; i++) {
    let s = [0, 0, 0], c = 0;
    const e = [];
    for (let m = 0; m < 8; m++) e.push(W[ix(i + (m & 1), j + (m >> 1 & 1), k + (m >> 2))]);
    for (let m = 0; m < 8; m++) for (let a = 0; a < 3; a++) {
      const o = m | 1 << a; if (o === m || (e[m] < 0) === (e[o] < 0)) continue;
      const t = e[m] / (e[m] - e[o]); c++;
      for (let b = 0; b < 3; b++) s[b] += (m >> b & 1) + (a === b ? t : 0);
    }
    if (c) { K[ix(i, j, k)] = P.length / 3; P.push(LO[0] + (i + s[0] / c) * H, LO[1] + (j + s[1] / c) * H, LO[2] + (k + s[2] / c) * H); }
  }
  for (let k = 1; k < N[2] - 1; k++) for (let j = 1; j < N[1] - 1; j++) for (let i = 1; i < N[0] - 1; i++) {
    const a = W[ix(i, j, k)] < 0;
    [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach(function (d, m) {
      if (a === (W[ix(i + d[0], j + d[1], k + d[2])] < 0)) return;
      const u = [[0, 1, 0], [0, 0, 1], [1, 0, 0]][m], v = [[0, 0, 1], [1, 0, 0], [0, 1, 0]][m];
      const h = function (x, y) { return K[ix(i - x * u[0] - y * v[0], j - x * u[1] - y * v[1], k - x * u[2] - y * v[2])]; };
      const q = [h(1, 1), h(0, 1), h(0, 0), h(1, 0)]; if (!a) q.reverse();
      I.push(q[0], q[1], q[2], q[0], q[2], q[3]);
    });
  }
  return { P: P, I: I };
}
module.exports = { hueftbein: hueftbein };
